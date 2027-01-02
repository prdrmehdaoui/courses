/* Sondage anonyme : l'exercice de TD le plus difficile.
   Le service Abacus garde un total par module, TD, exercice et semaine. Un vote par TD et par semaine sur chaque appareil.
   « td » donne le nombre d'exercices de chaque TD : à modifier si une série change. */
(function () {
  'use strict';
  var TD = {
    eco: { nom: 'Mathématiques 1 · Économie S1', page: 'mathematiques1', td: [12, 3, 6, 3] },
    ges: { nom: 'Mathématiques · Gestion S1', page: 'mathematiques-gestion', td: [9, 3, 6, 6] }
  };
  // Exercices déjà corrigés en vidéo (rubrique « Réponses à vos difficultés ») : « TD-exercice » → nom de la vidéo
  var TRAITES = { eco: { '1-2': 'td1-ex2-eco' }, ges: { '1-1': 'td1-ex1', '3-4': 'td3-ex4', '4-1': 'td4-ex1', '4-6': 'td4-ex6' } };
  function traite(m, td, ex) { return TRAITES[m] && TRAITES[m][td + '-' + ex]; }
  function requete(action, cle, essais) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 9000);
    return fetch('https://abacus.jasoncameron.dev/' + action + '/prdrmehdaoui-courses/' + cle, { cache: 'no-store', signal: c.signal }).then(function (r) {
      if (r.status === 429 && essais !== 0) return new Promise(function (ok) { setTimeout(ok, 2500 + Math.random() * 2500); }).then(function () { return requete(action, cle, essais === undefined ? 2 : essais - 1); });
      if (action === 'get' && r.status === 404) return 0;
      if (!r.ok) throw new Error('Erreur HTTP ' + r.status);
      return r.json().then(function (d) { var n = Number(d.value); if (!Number.isFinite(n) || n < 0) throw new Error('Valeur invalide'); return n; });
    }).finally(function () { clearTimeout(t); });
  }
  function semaine() { // semaine ISO, du lundi au dimanche
    var d = new Date(), j = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    j.setUTCDate(j.getUTCDate() + 4 - (j.getUTCDay() || 7));
    return j.getUTCFullYear() + 'w' + String(Math.ceil(((j - Date.UTC(j.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7)).padStart(2, '0');
  }
  function cle(m, td, ex) { return 'td-' + m + '-' + td + '-' + semaine() + '-' + ex; }
  function resultats(m, td) {
    var ex = Array.from({ length: TD[m].td[td - 1] }, function (_, i) { return i + 1; });
    return Promise.all(ex.map(function (e) { return requete('get', cle(m, td, e)); }));
  }
  function dessiner(zone, t, m, td) {
    var somme = t.reduce(function (a, b) { return a + b; }, 0), max = Math.max.apply(null, t);
    zone.innerHTML = somme ? '<p>' + somme + (somme > 1 ? ' votes' : ' vote') + ' cette semaine</p><ol class="sd-liste">' + t.map(function (n, i) { return { n: n, e: i + 1 }; }).filter(function (x) { return x.n; })
      .sort(function (a, b) { return b.n - a.n || a.e - b.e; }).map(function (x) { var v = traite(m, td, x.e); return '<li' + (v ? ' class="sd-traite"' : '') + ' style="--part:' + Math.round(100 * x.n / max) + '%"><span>' + (v ? '✅ ' : '') + 'Exercice ' + x.e + (v ? ' <a href="' + TD[m].page + '.html#video-' + v + '">Traité · voir la vidéo</a>' : zone.id === 'se-sondage' ? ' <em>À traiter</em>' : '') + '</span><strong>' + x.n + '</strong></li>'; }).join('') + '</ol>'
      : '<p>Aucun vote pour ce TD cette semaine.</p>';
  }
  window.SONDAGE = { td: TD, requete: requete, resultats: resultats, dessiner: dessiner };

  var page = location.pathname.split('/').pop().replace(/\.html$/, ''), m = Object.keys(TD).filter(function (k) { return TD[k].page === page; })[0], titre = document.getElementById('td');
  if (!m || !titre) return;
  var lire = function () { try { return JSON.parse(localStorage.getItem('sondage-td')) || {}; } catch (e) { return {}; } };
  var boite = document.createElement('div');
  boite.className = 'sd-boite'; boite.id = 'sondage';
  boite.innerHTML = '<h4>🗳️ Quel est l’exercice qui vous a bloqué le plus ?</h4><p>Vote anonyme.</p>' +
    '<div class="sd-choix"><label>TD <select class="sd-td"></select></label><label>Exercice <select class="sd-ex"></select></label><button type="button">Voter</button></div><div class="sd-resultat" aria-live="polite"></div>';
  titre.nextElementSibling.after(boite);
  var sTd = boite.querySelector('.sd-td'), sEx = boite.querySelector('.sd-ex'), b = boite.querySelector('button'), res = boite.querySelector('.sd-resultat');
  TD[m].td.forEach(function (n, i) { sTd.add(new Option('TD ' + (i + 1), i + 1)); });
  function deja() { var v = lire(); return v.semaine === semaine() && v.votes[m + sTd.value]; }
  function montrer() {
    var td = +sTd.value;
    res.innerHTML = '<p>Chargement…</p>';
    return resultats(m, td).then(function (t) { if (td === +sTd.value) dessiner(res, t, m, td); }).catch(function () { if (td === +sTd.value) res.innerHTML = '<p>Résultats momentanément indisponibles.</p>'; });
  }
  function choisir() {
    sEx.replaceChildren();
    for (var i = 1; i <= TD[m].td[sTd.value - 1]; i++) sEx.add(new Option('Exercice ' + i + (traite(m, sTd.value, i) ? ' (✅ traité)' : ''), i));
    var d = deja();
    res.innerHTML = '';
    if (d) { sEx.value = d; }
    b.disabled = sEx.disabled = !!d; b.textContent = d ? 'Vote enregistré' : 'Voter';
  }
  sTd.addEventListener('change', function () { choisir(); if (deja()) montrer(); });
  b.addEventListener('click', function () {
    var td = sTd.value, ex = +sEx.value;
    b.disabled = true;
    requete('hit', cle(m, td, ex)).then(function () {
      var v = lire(); if (v.semaine !== semaine()) v = { semaine: semaine(), votes: {} };
      v.votes[m + td] = ex;
      try { localStorage.setItem('sondage-td', JSON.stringify(v)); } catch (e) { /* stockage bloqué */ }
      if (td === sTd.value) { choisir(); montrer(); }
    }).catch(function () { b.disabled = false; res.innerHTML = '<p>Le vote n’a pas pu être envoyé. Réessayez dans un instant.</p>'; });
  });
  choisir();
  if (location.hash === '#sondage') setTimeout(function () { boite.scrollIntoView({ block: 'center' }); }, 300); // QR code
})();
