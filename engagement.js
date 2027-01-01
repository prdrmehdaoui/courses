/* Classement anonyme du temps de travail du jour.
   Sur chaque page d'activité (module avec ses vidéos et ses défis, atelier, QCM), le temps actif est mesuré sur l'appareil.
   Chaque jour et pour chaque filière, le service Abacus garde seulement le nombre d'appareils ayant atteint
   chaque palier (par exemple 15 min, 30 min, 1 h). La filière est celle du module ouvert ; elle n'est pas demandée. Aucun nom ni aucune durée exacte n'est transmis.
   Pour changer les paliers, modifiez la liste PALIERS (en minutes). */
(function () {
  'use strict';
  var PALIERS = [5, 15, 30, 45, 60, 90, 120, 180], LIGNES = 5; // LIGNES : nombre maximal d'étudiant(e)s affiché(e)s
  // Filière : [identifiant, nom affiché, pages, modules du lecteur]
  var FILIERES = [
    ['ecos1', 'Économie S1', /^(mathematiques1|qcm_economie.*)$/, 'economie'],
    ['gess1', 'Gestion S1', /^(mathematiques-gestion|qcm_gestion.*)$/, 'gestion'],
    ['ecos2', 'Économie S2', /^mathematiques2$/, 'economie2'],
    ['gess2', 'Gestion S2', /^statistique-descriptive$/, 'statistique'],
    ['ifa', 'Cycle Ingénieur IFA', /^(analysenumeriquematricielle|atelier)$/, 'anm'],
    ['ecms6', 'Économétrie S6', /^theorie-sondage$/, 'sondage'],
    ['ias2', 'Informatique Appliquée S2', /^(analyse2|atelier-analyse2)$/, 'analyse2'],
    ['ias4', 'Informatique Appliquée S4', /^(analyse-numerique|atelier-analyse-numerique)$/, 'numerique']
  ];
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
    return e && e.jour === jour() ? e : { jour: jour(), secondes: 0, filieres: {}, envoyes: [] };
  }
  function garder(e) { memoire = e; try { localStorage.setItem(CLE, JSON.stringify(e)); } catch (x) { /* stockage bloqué */ } }
  function minutes(e) { return Math.floor((e.secondes || 0) / 60); }
  function minutesDe(e, f) { return Math.floor(((e.filieres || {})[f] || 0) / 60); }
  function requete(action, j, filiere, palier, essais) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 9000);
    return fetch('https://abacus.jasoncameron.dev/' + action + '/prdrmehdaoui-courses/temps-' + filiere + '-' + j + '-' + palier, { cache: 'no-store', signal: c.signal, keepalive: action === 'hit' })
      .then(function (r) {
        if (r.status === 429 && essais !== 0) // salle partagée : on patiente
          return new Promise(function (ok) { setTimeout(ok, 2500 + Math.random() * 2500); })
            .then(function () { return requete(action, j, filiere, palier, essais === undefined ? 2 : essais - 1); });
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
    var e = etat(), suite = null;
    Object.keys(e.filieres || {}).some(function (f) {
      var p = PALIERS.filter(function (x) { return minutesDe(e, f) >= x && e.envoyes.indexOf(f + x) < 0; })[0];
      if (p) suite = [f, p];
      return p;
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

  /* ---------- Mesure sur les pages d'activité ---------- */
  var tableau = document.getElementById('activite');
  if (!tableau) {
    var page = location.pathname.split('/').pop().replace(/\.html$/, ''), m = new URLSearchParams(location.search).get('m');
    var filiere = FILIERES.filter(function (f) { return page === 'lecture' ? f[3] === m : f[2].test(page); })[0];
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
      var s = Math.min(ecart, 2 * PAS) / 1000;
      e.secondes = (e.secondes || 0) + s;
      if (filiere) { if (!e.filieres) e.filieres = {}; e.filieres[filiere[0]] = (e.filieres[filiere[0]] || 0) + s; }
      garder(e); envoyer();
    }, PAS);

    envoyer();
    return;
  }

  /* ---------- Affichage sur la page d'accueil : deux colonnes ---------- */
  var corps = tableau.querySelector('tbody'), moi = tableau.querySelector('.act-moi');
  function duree(m) { return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + String(m % 60).padStart(2, '0') : ''); }
  function message(t) { corps.innerHTML = '<tr><td colspan="2">' + t + '</td></tr>'; }
  var bouton = tableau.querySelector('.act-tout'), liste = [], choixFiliere = '';
  function afficher(tous) { // tous : pour chaque filière, le nombre d'étudiant(e)s ayant atteint chaque palier
    var e = etat(), i;
    liste = [];
    tous.forEach(function (ge) { for (i = ge.length - 2; i >= 0; i--) ge[i] = Math.max(ge[i], ge[i + 1]); });
    for (i = PALIERS.length - 1; i >= 0; i--) {
      var texte = i === PALIERS.length - 1 ? duree(PALIERS[i]) + ' et plus' : duree(PALIERS[i]) + ' à ' + duree(PALIERS[i + 1]);
      FILIERES.forEach(function (f, x) {
        var n = tous[x][i] - (tous[x][i + 1] || 0), m = minutesDe(e, f[0]), ici = m >= PALIERS[i] && !(m >= PALIERS[i + 1]);
        for (var k = 0; k < n; k++) liste.push({ filiere: f[1], palier: i, temps: texte, moi: ici && k === 0 }); // à égalité de palier, l'ordre ne compte pas
      });
    }
    bouton.hidden = !liste.length;
    if (!liste.length) { message('Personne au classement pour le moment aujourd’hui.'); return; }
    bouton.textContent = '👆 Cliquez pour voir tout le classement (' + liste.length + ')';
    corps.innerHTML = liste.slice(0, LIGNES).map(function (l, k) {
      return '<tr' + (l.moi ? ' class="moi"' : '') + '><td>Étudiant(e) ' + (k + 1) + (l.moi ? ' (vous)' : '') + '<small>' + l.filiere + '</small></td><td>' + l.temps + '</td></tr>';
    }).join('');
  }

  /* ---------- Classement complet, dans une fenêtre ---------- */
  var fenetre = document.getElementById('temps-modal');
  function complet() {
    var noms = FILIERES.map(function (f) { return f[1]; }).filter(function (f) { return liste.some(function (l) { return l.filiere === f; }); });
    if (noms.indexOf(choixFiliere) < 0) choixFiliere = '';
    var l = liste.filter(function (x) { return !choixFiliere || x.filiere === choixFiliere; }), rang = 0;
    fenetre.querySelector('.temps-total').textContent = l.length + (l.length > 1 ? ' étudiant(e)s' : ' étudiant(e)') + ' au classement aujourd’hui. Même rang pour un même palier de temps.';
    fenetre.querySelector('.temps-filtres').innerHTML = (noms.length > 1 ? [''].concat(noms) : []).map(function (f) {
      return '<button type="button" data-filiere="' + f + '" aria-pressed="' + (f === choixFiliere) + '">' + (f || 'Toutes les filières') + '</button>';
    }).join('');
    fenetre.querySelector('tbody').innerHTML = l.map(function (x, k) {
      if (!k || x.palier !== l[k - 1].palier) rang = k + 1; // même palier : même rang
      return '<tr' + (x.moi ? ' class="moi"' : '') + '><td>' + (rang === 1 ? '1er' : rang + 'e') + '</td><td>' + x.filiere + (x.moi ? ' (vous)' : '') + '</td><td>' + x.temps + '</td></tr>';
    }).join('');
  }
  document.addEventListener('click', function (e) { // les copies de la carte défilante ouvrent aussi la fenêtre
    if (e.target.closest('.act-tout')) { choixFiliere = ''; complet(); document.getElementById('temps-ouvrir').click(); return; }
    var b = e.target.closest('.temps-filtres button');
    if (b) { choixFiliere = b.dataset.filiere; complet(); var s = fenetre.querySelector('.temps-filtres [aria-pressed="true"]'); if (s) s.focus(); }
  });
  // Pour ménager le service : d'abord le premier palier de chaque filière, puis la suite seulement s'il y a du monde.
  function totaux(j, f) {
    var ge = PALIERS.map(function () { return 0; });
    return (function suite(i) {
      if (i >= PALIERS.length) return Promise.resolve(ge);
      return requete('get', j, f, PALIERS[i]).then(function (n) { ge[i] = n; return n ? suite(i + 1) : ge; });
    })(0);
  }
  function charger() {
    var j = jour(), m = minutes(etat());
    moi.textContent = 'Votre temps de travail aujourd’hui : ' + duree(m) + (m < PALIERS[0] ? '. Vous entrez au classement à partir de ' + PALIERS[0] + ' min.' : '');
    envoyer().then(function () { return Promise.all(FILIERES.map(function (f) { return totaux(j, f[0]); })); })
      .then(afficher).catch(function (x) { console.warn('Activité du jour :', x); message('Le classement est momentanément indisponible.'); });
  }
  message('Chargement…');
  if ('IntersectionObserver' in window) {
    var o = new IntersectionObserver(function (v) { if (v.some(function (x) { return x.isIntersecting; })) { o.disconnect(); charger(); } });
    o.observe(tableau);
  } else charger();
  window.addEventListener('pageshow', function (x) { if (x.persisted) charger(); }); // retour arrière
})();
