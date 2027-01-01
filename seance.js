/* Page à projeter en début de séance : une question du site, les meilleures notes du jour et le sondage des TD. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, S = window.SONDAGE;
  var MOD = { eco: { qcm: 'economie20', q: window.QUESTIONS_ECO }, ges: { qcm: 'gestion20', q: window.QUESTIONS_GES } };
  var vues = [], actuelle, bonne, compte;
  function melanger(t) { t = t.slice(); for (var i = t.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = t[i]; t[i] = t[j]; t[j] = x; } return t; }
  function proteger(s) { return s.replace(/&(?!amp;|lt;|gt;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function formules() { if (window.MathJax && MathJax.typesetPromise) MathJax.startup.promise.then(function () { return MathJax.typesetPromise([$('se-question')]); }).catch(function () {}); }
  function module() { return $('se-module').value; }
  function chapitres() {
    var noms = Array.from(new Set(MOD[module()].q.map(function (q) { return q.chapitre; }))).sort();
    $('se-chapitre').replaceChildren(new Option('Tous les chapitres', ''));
    noms.forEach(function (n) { $('se-chapitre').add(new Option(n, n)); });
  }
  function question() {
    clearInterval(compte); $('se-temps').textContent = '';
    var c = $('se-chapitre').value, liste = MOD[module()].q.filter(function (q) { return !c || q.chapitre === c; });
    var reste = liste.filter(function (q) { return vues.indexOf(q) < 0; });
    if (!reste.length) { vues = vues.filter(function (q) { return liste.indexOf(q) < 0; }); reste = liste; }
    actuelle = melanger(reste)[0]; vues.push(actuelle);
    bonne = actuelle.options[actuelle.correct];
    $('se-question').innerHTML = '<p class="se-chap">' + proteger(actuelle.chapitre) + '</p><p class="se-enonce">' + proteger(actuelle.question) + '</p><ol>' +
      melanger(actuelle.options).map(function (o) { return '<li' + (o === bonne ? ' data-bonne' : '') + '>' + proteger(o) + '</li>'; }).join('') + '</ol><p class="se-expl" hidden><strong>Explication :</strong> ' + proteger(actuelle.explication) + '</p>';
    formules();
  }
  function reveler() { clearInterval(compte); $('se-temps').textContent = ''; $('se-question').classList.add('vu'); document.querySelectorAll('[data-bonne]').forEach(function (l) { l.classList.add('bonne'); }); $('se-question').querySelector('.se-expl').hidden = false; }
  $('se-suivante').onclick = function () { $('se-question').classList.remove('vu'); question(); };
  $('se-reponse').onclick = reveler;
  $('se-chrono').onclick = function () {
    var n = 60; clearInterval(compte); $('se-temps').textContent = '60 s';
    compte = setInterval(function () { n--; $('se-temps').textContent = n > 0 ? n + ' s' : 'Temps écoulé'; if (n <= 0) clearInterval(compte); }, 1000);
  };
  $('se-plein').onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); };

  function jour() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function classement() {
    var m = module(), seuils = [0, 10, 12, 14, 16, 18, 20], z = $('se-classement');
    z.innerHTML = '<p>Chargement…</p>';
    Promise.all(seuils.map(function (s) { return S.requete('get', 'note-' + MOD[m].qcm + '-' + jour() + '-' + s); })).then(function (g) {
      if (m !== module()) return;
      for (var i = 5; i >= 0; i--) g[i] = Math.max(g[i], g[i + 1]);
      var l = []; for (i = 6; i > 0; i--) { var n = g[i] - (g[i + 1] || 0); if (n) l.push({ note: seuils[i], n: n }); }
      var max = Math.max.apply(null, l.map(function (x) { return x.n; }).concat(1));
      z.innerHTML = l.length ? '<p>' + g[0] + (g[0] > 1 ? ' participant(e)s' : ' participant(e)') + ' aujourd’hui</p><ol class="sd-liste">' + l.map(function (x) { return '<li style="--part:' + Math.round(100 * x.n / max) + '%"><span>' + x.note + '/20</span><strong>' + x.n + (x.n > 1 ? ' étudiant(e)s' : ' étudiant(e)') + '</strong></li>'; }).join('') + '</ol>' : '<p>Pas encore de note au classement aujourd’hui.</p>';
    }).catch(function () { if (m === module()) z.innerHTML = '<p>Classement momentanément indisponible.</p>'; });
  }
  function tds() { $('se-td').replaceChildren(); S.td[module()].td.forEach(function (n, i) { $('se-td').add(new Option('TD ' + (i + 1), i + 1)); }); }
  function sondage() {
    var m = module(), td = +$('se-td').value, z = $('se-sondage');
    z.innerHTML = '<p>Chargement…</p>';
    S.resultats(m, td).then(function (t) { if (m === module() && td === +$('se-td').value) S.dessiner(z, t, m, td); }).catch(function () { z.innerHTML = '<p>Sondage momentanément indisponible.</p>'; });
  }
  $('se-module').onchange = function () { $('se-question').classList.remove('vu'); chapitres(); question(); classement(); tds(); sondage(); };
  $('se-chapitre').onchange = $('se-suivante').onclick;
  $('se-td').onchange = sondage;
  $('se-actualiser').onclick = function () { classement(); sondage(); };
  chapitres(); question(); classement(); tds(); sondage();
  window.addEventListener('load', formules);
})();
