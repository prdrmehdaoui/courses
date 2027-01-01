/* Classement anonyme du temps de travail du jour.
   Sur chaque page d'activité (module avec ses vidéos et ses défis, atelier, QCM), le temps actif est mesuré sur l'appareil.
   Chaque jour, le service Abacus garde seulement le nombre d'appareils ayant atteint chaque palier
   (par exemple 15 min, 30 min, 1 h). Aucun nom ni aucune durée exacte n'est transmis.
   Pour changer les paliers, modifiez la liste PALIERS (en minutes). */
(function () {
  'use strict';
  var PALIERS = [5, 15, 30, 45, 60, 90, 120, 180], LIGNES = 10; // LIGNES : nombre maximal d'étudiant(e)s affiché(e)s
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
    return e && e.jour === jour() ? e : { jour: jour(), secondes: 0, envoyes: [] };
  }
  function garder(e) { memoire = e; try { localStorage.setItem(CLE, JSON.stringify(e)); } catch (x) { /* stockage bloqué */ } }
  function minutes(e) { return Math.floor((e.secondes || 0) / 60); }
  function requete(action, j, palier, essais) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 9000);
    return fetch('https://abacus.jasoncameron.dev/' + action + '/prdrmehdaoui-courses/activite-temps-' + j + '-' + palier, { cache: 'no-store', signal: c.signal, keepalive: action === 'hit' })
      .then(function (r) {
        if (r.status === 429 && essais !== 0) // salle partagée : on patiente
          return new Promise(function (ok) { setTimeout(ok, 2500 + Math.random() * 2500); })
            .then(function () { return requete(action, j, palier, essais === undefined ? 2 : essais - 1); });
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
    var e = etat(), m = minutes(e), p = PALIERS.filter(function (x) { return m >= x && e.envoyes.indexOf('temps' + x) < 0; })[0];
    if (!p) return Promise.resolve();
    var marque = 'temps' + p, j = e.jour;
    e.envoyes.push(marque); garder(e); // noté avant l'envoi : un autre onglet ne le recompte pas
    enCours = requete('hit', j, p).then(function () { enCours = null; return envoyer(); }, function (x) {
      enCours = null; reprise = Date.now() + 60000 + Math.random() * 30000;
      var f = etat();
      if (f.jour === j) { f.envoyes = f.envoyes.filter(function (m) { return m !== marque; }); garder(f); }
      console.warn('Activité du jour :', x);
    });
    return enCours;
  }

  /* ---------- Mesure sur les pages d'activité ---------- */
  var tableau = document.getElementById('activite');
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
      e.secondes = (e.secondes || 0) + Math.min(ecart, 2 * PAS) / 1000;
      garder(e); envoyer();
    }, PAS);

    envoyer();
    return;
  }

  /* ---------- Affichage sur la page d'accueil : deux colonnes ---------- */
  var corps = tableau.querySelector('tbody'), moi = tableau.querySelector('.act-moi');
  function duree(m) { return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''); }
  function message(t) { corps.innerHTML = '<tr><td colspan="2">' + t + '</td></tr>'; }
  function afficher(ge) {
    var m = minutes(etat()), mien = -1, lignes = [], i, k;
    for (i = ge.length - 2; i >= 0; i--) ge[i] = Math.max(ge[i], ge[i + 1]);
    for (i = 0; i < PALIERS.length; i++) if (m >= PALIERS[i]) mien = i;
    for (i = PALIERS.length - 1; i >= 0; i--) {
      var n = ge[i] - (ge[i + 1] || 0), texte = i === PALIERS.length - 1 ? duree(PALIERS[i]) + ' et plus' : duree(PALIERS[i]) + ' à ' + duree(PALIERS[i + 1]);
      for (k = 0; k < n && lignes.length < LIGNES; k++) {
        var ici = i === mien && k === 0; // à égalité de palier, l'ordre ne compte pas
        lignes.push('<tr' + (ici ? ' class="moi"' : '') + '><td>Étudiant(e) ' + (lignes.length + 1) + (ici ? ' (vous)' : '') + '</td><td>' + texte + '</td></tr>');
      }
    }
    if (!lignes.length) { message('Personne au classement pour le moment aujourd’hui.'); return; }
    if (ge[0] > lignes.length) lignes.push('<tr><td colspan="2">et ' + (ge[0] - lignes.length) + ' autre' + (ge[0] - lignes.length > 1 ? 's' : '') + '</td></tr>');
    corps.innerHTML = lignes.join('');
  }
  function charger() {
    var j = jour(), m = minutes(etat());
    moi.textContent = 'Votre temps de travail aujourd’hui : ' + duree(m) + (m < PALIERS[0] ? '. Vous entrez au classement à partir de ' + PALIERS[0] + ' min.' : '');
    envoyer().then(function () { return Promise.all(PALIERS.map(function (p) { return requete('get', j, p); })); })
      .then(afficher).catch(function (x) { console.warn('Activité du jour :', x); message('Le classement est momentanément indisponible.'); });
  }
  message('Chargement…');
  if ('IntersectionObserver' in window) {
    var o = new IntersectionObserver(function (v) { if (v.some(function (x) { return x.isIntersecting; })) { o.disconnect(); charger(); } });
    o.observe(tableau);
  } else charger();
  window.addEventListener('pageshow', function (x) { if (x.persisted) charger(); }); // retour arrière
})();
