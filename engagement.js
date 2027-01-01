/* Classement anonyme de l'activité du jour : temps passé, participations, plus longue activité.
   Sur chaque page d'activité (module, vidéos, atelier, QCM), le temps actif est mesuré sur l'appareil.
   Pour chaque critère et chaque jour, le service Abacus garde seulement le nombre d'appareils ayant atteint
   chaque palier (par exemple 15 min, 30 min, 1 h). Aucun nom ni aucune durée exacte n'est transmis.
   Pour changer les paliers, modifiez les listes « paliers » ci-dessous (temps en minutes). */
(function () {
  'use strict';
  var CRITERES = {
    temps: { nom: 'Temps passé', paliers: [5, 15, 30, 60, 90, 120, 180] },
    participations: { nom: 'Participations', paliers: [1, 2, 3, 5, 10, 15, 20] },
    longue: { nom: 'Plus longue activité', paliers: [5, 10, 20, 30, 45, 60, 90] }
  };
  var CLE = 'engagement-jour', PAUSE = 180000, PAS = 5000; // 3 min sans aucun geste : le temps ne compte plus
  var memoire = null;
  function jour() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  // L'état est relu à chaque fois (plusieurs onglets possibles) et repart de zéro chaque jour.
  function etat() {
    var e = memoire;
    try { e = JSON.parse(localStorage.getItem(CLE)) || e; } catch (x) { /* stockage bloqué */ }
    return e && e.jour === jour() ? e : { jour: jour(), pages: {}, faits: 0, vus: [], envoyes: [] };
  }
  function garder(e) { memoire = e; try { localStorage.setItem(CLE, JSON.stringify(e)); } catch (x) { /* stockage bloqué */ } }
  function valeurs(e) {
    var t = Object.keys(e.pages).map(function (p) { return e.pages[p]; });
    return {
      temps: Math.floor(t.reduce(function (a, b) { return a + b; }, 0) / 60),
      participations: e.faits,
      longue: Math.floor(Math.max.apply(null, t.concat(0)) / 60)
    };
  }
  function requete(action, j, critere, palier, essais) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 9000);
    return fetch('https://abacus.jasoncameron.dev/' + action + '/prdrmehdaoui-courses/activite-' + critere + '-' + j + '-' + palier, { cache: 'no-store', signal: c.signal, keepalive: action === 'hit' })
      .then(function (r) {
        if (r.status === 429 && essais !== 0) // salle partagée : on patiente
          return new Promise(function (ok) { setTimeout(ok, 2500 + Math.random() * 2500); })
            .then(function () { return requete(action, j, critere, palier, essais === undefined ? 2 : essais - 1); });
        if (action === 'get' && r.status === 404) return 0;
        if (!r.ok) throw new Error('Erreur HTTP ' + r.status);
        return r.json().then(function (d) {
          var n = Number(d.value);
          if (!Number.isFinite(n) || n < 0) throw new Error('Valeur invalide');
          return n;
        });
      }).finally(function () { clearTimeout(t); });
  }

  /* ---------- Envoi des paliers atteints, une seule fois par appareil et par jour ---------- */
  var enCours = null, reprise = 0;
  function envoyer() {
    if (enCours) return enCours;
    if (Date.now() < reprise) return Promise.resolve();
    var e = etat(), v = valeurs(e), suite = null;
    Object.keys(CRITERES).some(function (c) {
      return CRITERES[c].paliers.some(function (p) {
        if (v[c] >= p && e.envoyes.indexOf(c + p) < 0) { suite = [c, p]; return true; }
        return false;
      });
    });
    if (!suite) return Promise.resolve();
    var marque = suite[0] + suite[1], j = e.jour;
    e.envoyes.push(marque); garder(e); // noté avant l'envoi : un autre onglet ne le recompte pas
    enCours = requete('hit', j, suite[0], suite[1]).then(function () { enCours = null; return envoyer(); }, function (x) {
      enCours = null; reprise = Date.now() + 60000 + Math.random() * 30000;
      var f = etat();
      if (f.jour === j) { f.envoyes = f.envoyes.filter(function (m) { return m !== marque; }); garder(f); }
      console.warn('Activité du jour :', x);
    });
    return enCours;
  }
  function participer(id) { // avec un identifiant, la même activité ne compte qu'une fois par jour
    var e = etat();
    if (id) { if (e.vus.indexOf(id) >= 0) return; e.vus.push(id); }
    e.faits++; garder(e); envoyer();
  }

  /* ---------- Mesure sur les pages d'activité ---------- */
  var tableau = document.getElementById('activite');
  var page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  if (!tableau) {
    var geste = Date.now(), avant = Date.now();
    var bouge = function () { geste = Date.now(); };
    ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'scroll', 'input', 'timeupdate'].forEach(function (n) {
      document.addEventListener(n, bouge, { capture: true, passive: true }); // timeupdate : vidéo en lecture
    });
    document.addEventListener('visibilitychange', function () { avant = geste = Date.now(); });
    setInterval(function () {
      var t = Date.now(), ecart = t - avant; avant = t;
      if (document.hidden || t - geste > PAUSE || ecart <= 0) return;
      var e = etat();
      e.pages[page] = (e.pages[page] || 0) + Math.min(ecart, 2 * PAS) / 1000;
      garder(e); envoyer();
    }, PAS);

    // Une vidéo regardée jusqu'à la fin
    document.addEventListener('ended', function (x) {
      var li = x.target.closest && x.target.closest('[data-video]');
      if (li && x.target.tagName === 'VIDEO') participer('video-' + li.dataset.video);
    }, true);
    // Un programme exécuté dans l'atelier (signal envoyé par atelier.js)
    document.addEventListener('atelier-execution', function (x) { participer(page + '-' + x.detail); });
    // Un QCM validé avec au moins une réponse
    var conteneur = document.getElementById('quiz-container');
    if (conteneur && typeof window.validerQCM === 'function') {
      var suivant = window.validerQCM;
      window.validerQCM = function () {
        var premiere = document.getElementById('btn-valider').style.display !== 'none';
        var reponses = conteneur.querySelectorAll('input[type=radio]:checked').length;
        var retour = suivant.apply(this, arguments);
        if (premiere && reponses && document.getElementById('btn-valider').style.display === 'none') participer();
        return retour;
      };
    }
    var simple = document.getElementById('qcm'), corriger = document.getElementById('ok'), nouveau = document.getElementById('new');
    if (simple && corriger && nouveau) { // qcm.html
      var corrige = false;
      corriger.addEventListener('click', function () {
        if (!corrige && simple.querySelector('input:checked')) { corrige = true; participer(); }
      });
      nouveau.addEventListener('click', function () { corrige = false; });
    }
    envoyer();
    return;
  }

  /* ---------- Affichage sur la page d'accueil ---------- */
  var nb = function (n) { return n.toLocaleString('fr-FR'); };
  var pl = function (n, mot) { return nb(n) + ' ' + mot + (n > 1 ? 's' : ''); };
  var place = function (n) { return n === 1 ? '1re' : nb(n) + 'e'; };
  function duree(m) { return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''); }
  function libelle(c, i) {
    var p = CRITERES[c].paliers, a = p[i], b = p[i + 1];
    if (c !== 'participations') return b ? duree(a) + ' à ' + duree(b) : duree(a) + ' et plus';
    return !b ? a + ' fois et plus' : b === a + 1 ? a + ' fois' : b === a + 2 ? a + ' ou ' + (a + 1) + ' fois' : a + ' à ' + (b - 1) + ' fois';
  }
  var corps = tableau.querySelector('.act-corps'), moi = tableau.querySelector('.act-moi'), critere = 'temps', dernier = 0;
  function vide(t) { corps.innerHTML = '<p class="cl-vide">' + t + '</p>'; }
  function mienne() {
    var v = valeurs(etat());
    moi.textContent = v.temps || v.participations
      ? 'Vous, aujourd’hui : ' + duree(v.temps) + ' · ' + pl(v.participations, 'participation') + ' · plus longue activité : ' + duree(v.longue)
      : 'Vous, aujourd’hui : ouvrez un module, une vidéo, un atelier ou un QCM pour entrer au classement.';
  }
  function afficher(c, ge) {
    var p = CRITERES[c].paliers, v = valeurs(etat())[c], m = -1, g = [], i;
    for (i = ge.length - 2; i >= 0; i--) ge[i] = Math.max(ge[i], ge[i + 1]);
    for (i = 0; i < p.length; i++) if (v >= p[i]) m = i;
    for (i = p.length - 1; i >= 0; i--) {
      var dessus = ge[i + 1] || 0;
      if (ge[i] > dessus) g.push({ i: i, n: ge[i] - dessus, rang: dessus + 1 });
    }
    if (!g.length) { vide('Personne au classement pour le moment aujourd’hui.<br><strong>La première place est à prendre !</strong>'); return; }
    var max = Math.max.apply(null, g.map(function (x) { return x.n; }));
    corps.innerHTML = '<ol class="cl-liste">' + g.map(function (x, k) {
      var ici = x.i === m;
      return '<li class="' + (ici ? 'moi' : '') + '" style="--part:' + Math.round(x.n / max * 100) + '%;--i:' + k + '">' +
        '<span class="cl-rang' + (k < 3 ? ' medaille" role="img" aria-label="' + place(x.rang) + ' place' : '') + '">' + (k < 3 ? ['🥇', '🥈', '🥉'][k] : place(x.rang)) + '</span>' +
        '<span class="cl-note">' + libelle(c, x.i) + '</span><span class="cl-nb">' + pl(x.n, 'étudiant(e)') + '</span>' + (ici ? '<span class="cl-vous">Vous</span>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  function charger() {
    var c = critere, tour = ++dernier, j = jour();
    mienne(); vide('Chargement…');
    envoyer().then(function () {
      return Promise.all(CRITERES[c].paliers.map(function (p) { return requete('get', j, c, p); }));
    }).then(function (ge) { if (tour === dernier) afficher(c, ge); })
      .catch(function (x) { console.warn('Activité du jour :', x); if (tour === dernier) vide('Le classement est momentanément indisponible.'); });
  }
  tableau.querySelector('.cl-jours').addEventListener('click', function (x) {
    var b = x.target.closest('button');
    if (!b) return;
    critere = b.dataset.critere;
    tableau.querySelectorAll('.cl-jours button').forEach(function (k) { k.setAttribute('aria-pressed', String(k === b)); });
    charger();
  });
  mienne();
  if ('IntersectionObserver' in window) {
    var o = new IntersectionObserver(function (v) { if (v.some(function (x) { return x.isIntersecting; })) { o.disconnect(); charger(); } });
    o.observe(tableau);
  } else charger();
  window.addEventListener('pageshow', function (x) { if (x.persisted) charger(); }); // retour arrière
})();
