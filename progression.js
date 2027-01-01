/* Progression personnelle, gardée uniquement sur l'appareil (localStorage) :
   - QCM : questions réussies ou ratées, bouton « Refaire mes questions ratées »
   - modules : maîtrise par chapitre et vidéos vues
   - page « Ma progression » : badges et récapitulatif */
(function () {
  'use strict';
  var MODULES = {
    economie: { nom: 'Mathématiques 1 · Économie S1', page: 'mathematiques1.html', qcm: 'economie20', lien: 'qcm_economie_20_versions.html', videos: 30,
      chapitres: ['Fonction d’une variable réelle', 'Intégration', 'Fonctions de plusieurs variables', 'Optimisation à plusieurs variables'] },
    gestion: { nom: 'Mathématiques · Gestion S1', page: 'mathematiques-gestion.html', qcm: 'gestion20', lien: 'qcm_gestion_20_versions.html', videos: 35,
      chapitres: ['Fonction d’une variable réelle', 'Intégration', 'Optimisation à plusieurs variables', 'Calcul matriciel et systèmes linéaires'] },
    anm: { nom: 'Analyse Numérique Matricielle', page: 'analysenumeriquematricielle.html', videos: 14, chapitres: [] }
  };
  var OBJECTIF = 12; // questions différentes à réussir pour atteindre 100 % d'un chapitre
  var NB_DEFIS = 13;
  function lire(c, d) { try { var v = JSON.parse(localStorage.getItem(c)); return v === null ? d : v; } catch (e) { return d; } }
  function ecrire(c, v) { try { localStorage.setItem(c, JSON.stringify(v)); } catch (e) { /* stockage bloqué */ } }
  function existe(c) { try { return localStorage.getItem(c) !== null; } catch (e) { return false; } }
  var pl = function (n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); };
  function empreinte(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function suivi(qcm) { return lire('progres-qcm-' + qcm, {}); } // { empreinte: [chapitre, réussie 1 ou ratée 0] }
  function ratees(qcm) { var s = suivi(qcm); return Object.keys(s).filter(function (k) { return !s[k][1]; }); }
  function maitrise(qcm, chapitre) {
    var s = suivi(qcm), vues = 0, ok = 0;
    Object.keys(s).forEach(function (k) { if (s[k][0] === chapitre) { vues++; ok += s[k][1]; } });
    return { vues: vues, ok: ok, pct: Math.round(100 * ok / Math.max(OBJECTIF, vues)) };
  }
  function videosVues(m) { return lire('videos-vues', []).filter(function (v) { return v.indexOf(m + '/') === 0; }); }
  function lignes(m) {
    var M = MODULES[m];
    return M.chapitres.map(function (nom, i) {
      var x = maitrise(M.qcm, i + 1);
      return '<li><span class="pg-nom">Chapitre ' + (i + 1) + ' : ' + nom + '</span>' +
        '<span class="pg-barre" role="progressbar" aria-label="Chapitre ' + (i + 1) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + x.pct + '"><i style="width:' + x.pct + '%"></i></span>' +
        '<span class="pg-pct">' + (x.vues ? x.pct + ' % maîtrisé' : 'À commencer') + '</span></li>';
    }).join('');
  }
  window.PROGRESSION = { lire: lire, ecrire: ecrire, modules: MODULES };

  /* ---------- Modules : carte de progression, vidéos vues, liens directs ---------- */
  var page = location.pathname.split('/').pop() || 'index.html', module = null;
  Object.keys(MODULES).forEach(function (m) { if (MODULES[m].page === page || MODULES[m].page === page + '.html') module = m; });
  if (module) {
    var M = MODULES[module], carte = document.createElement('section');
    carte.className = 'pg-carte'; carte.setAttribute('aria-label', 'Ma progression dans ce module');
    var remplir = function () {
      var r = M.qcm ? ratees(M.qcm).length : 0, v = videosVues(module).length;
      carte.innerHTML = '<h3>📈 Ma progression</h3>' + (M.qcm ? '<ul class="pg-liste">' + lignes(module) + '</ul>' : '') +
        '<p>🎬 ' + v + ' / ' + M.videos + ' vidéos vues' + (M.qcm ? ' · <a href="' + M.lien + '">Faire un QCM</a>' : '') +
        (r ? ' · <a href="' + M.lien + '?revision=1">🔁 ' + (r > 1 ? 'Refaire mes ' + r + ' questions ratées' : 'Refaire ma question ratée') + '</a>' : '') +
        ' · <a href="progression.html">Badges et récapitulatif</a></p>' +
        '<p class="pg-note">Gardée sur cet appareil seulement.' + (M.qcm ? ' Un chapitre atteint 100 % avec ' + OBJECTIF + ' questions différentes réussies et aucune erreur restante.' : '') + '</p>';
    };
    remplir();
    var titre = document.querySelector('.module-scene') || document.querySelector('section.cours .section-title');
    if (titre) titre.after(carte);
    document.addEventListener('ended', function (x) {
      var li = x.target.tagName === 'VIDEO' && x.target.closest('[data-video]');
      if (!li) return;
      var vues = lire('videos-vues', []), id = module + '/' + li.dataset.video;
      if (vues.indexOf(id) < 0) { vues.push(id); ecrire('videos-vues', vues); remplir(); }
    }, true);
    window.addEventListener('pageshow', function (x) { if (x.persisted) remplir(); });
    window.addEventListener('focus', remplir); // retour depuis l'onglet du QCM
    // QR codes : le lien ouvre le bon chapitre et montre la bonne vidéo
    document.querySelectorAll('[data-video]').forEach(function (li) { li.id = 'video-' + li.dataset.video; });
    var ouvrir = function () {
      var c = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (!c) return;
      var d = c.closest('details');
      if (!d) return;
      d.open = true;
      setTimeout(function () { c.scrollIntoView({ block: c === d ? 'start' : 'center' }); if (c !== d) c.classList.add('pg-cible'); }, 300);
    };
    window.addEventListener('hashchange', ouvrir); ouvrir();
  }

  /* ---------- QCM : mémoire des réponses et révision des erreurs ---------- */
  var conteneur = document.getElementById('quiz-container'), QCM = document.body.dataset.qcm;
  if (conteneur && /20$/.test(QCM || '') && typeof window.validerQCM === 'function') {
    var revision = false, suivant = window.validerQCM;
    var bouton = document.createElement('button');
    bouton.type = 'button'; bouton.className = 'btn btn-secondary'; bouton.id = 'btn-revision';
    document.querySelector('.actions').append(bouton);
    var majBouton = function () {
      var n = ratees(QCM).length;
      bouton.hidden = !n;
      bouton.textContent = '🔁 Refaire uniquement mes questions ratées (' + n + ')';
    };
    var noter = function () {
      var s = suivi(QCM), corrigees = 0;
      questionsActuelles.forEach(function (q, i) {
        var c = document.querySelector('input[name="q' + i + '"]:checked');
        if (!c) return; // sans réponse : ni réussie ni ratée
        var k = empreinte(q.question), ok = +c.value === q.correct ? 1 : 0;
        if (ok && s[k] && !s[k][1]) corrigees++;
        s[k] = [+((q.chapitre.match(/Chapitre (\d+)/) || [])[1] || 0), ok];
      });
      ecrire('progres-qcm-' + QCM, s);
      if (corrigees) ecrire('erreurs-corrigees', lire('erreurs-corrigees', 0) + corrigees);
      majBouton();
      return corrigees;
    };
    window.validerQCM = function () {
      if (qcmValide) return;
      if (!revision) { var r = suivant.apply(this, arguments); if (qcmValide) noter(); return r; }
      qcmValide = true;
      arreterChronometre();
      questionsActuelles.forEach(function (q, i) {
        var c = document.querySelector('input[name="q' + i + '"]:checked');
        document.querySelectorAll('input[name="q' + i + '"]').forEach(function (x) { x.disabled = true; });
        document.getElementById('label-' + i + '-' + q.correct).classList.add('correct');
        if (c && +c.value !== q.correct) document.getElementById('label-' + i + '-' + c.value).classList.add('incorrect');
        document.getElementById('exp-' + i).style.display = 'block';
      });
      var n = noter(), reste = ratees(QCM).length, boite = document.getElementById('resultat-box');
      document.getElementById('score-affiche').textContent = 'Révision : ' + n + ' / ' + questionsActuelles.length + (n > 1 ? ' erreurs corrigées' : ' erreur corrigée');
      document.getElementById('mention-affiche').textContent = reste ? 'Encore ' + pl(reste, 'question') + ' à revoir. Lisez les explications, puis réessayez.' : 'Bravo, il ne reste aucune question ratée !';
      boite.style.display = 'block';
      document.getElementById('btn-valider').style.display = 'none';
      var b = document.querySelector('.ascension'); if (b) b.classList.add('fini');
      actualiserMathJax();
      boite.scrollIntoView({ block: 'center' });
    };
    var genererRevision = function () {
      var cles = ratees(QCM), liste = melanger(BANQUE_QUESTIONS.filter(function (q) { return cles.indexOf(empreinte(q.question)) >= 0; })).slice(0, 10);
      if (!liste.length) { ecrire('progres-qcm-' + QCM, Object.fromEntries(Object.entries(suivi(QCM)).filter(function (e) { return e[1][1]; }))); majBouton(); return; }
      revision = true; qcmValide = false;
      demarrerChronometre();
      document.getElementById('resultat-box').style.display = 'none';
      ['bilan-plus', 'cl-place'].forEach(function (i) { var e = document.getElementById(i); if (e) e.remove(); });
      document.getElementById('btn-valider').style.display = 'inline-block';
      document.getElementById('progression-qcm').textContent = '🔁 Révision : ' + pl(liste.length, 'question') + ' à corriger (hors classement)';
      if (window.MathJax && MathJax.typesetClear) MathJax.typesetClear([conteneur]);
      questionsActuelles = liste.map(function (q) {
        var o = melanger(q.options);
        return { chapitre: q.chapitre, question: q.question, options: o, correct: o.indexOf(q.options[q.correct]), explication: q.explication };
      });
      conteneur.innerHTML = questionsActuelles.map(function (q, i) {
        return '<div class="card" id="card-' + i + '"><span class="badge">' + q.chapitre + '</span>' +
          '<div class="question-titre">Question ' + (i + 1) + ' / ' + liste.length + ' : ' + q.question + '</div><div class="options">' +
          q.options.map(function (o, k) { return '<label class="option" id="label-' + i + '-' + k + '"><input type="radio" name="q' + i + '" value="' + k + '"><span>' + o + '</span></label>'; }).join('') +
          '</div><div class="explication" id="exp-' + i + '"><strong>Explication :</strong> ' + q.explication + '</div></div>';
      }).join('');
      actualiserMathJax();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    bouton.addEventListener('click', genererRevision);
    document.getElementById('btn-nouveau').addEventListener('click', function () { revision = false; }, true);
    document.querySelector('[onclick="reinitialiserSerieQCM()"]').addEventListener('click', function () { if (revision) setTimeout(function () { if (!/Révision/.test(document.getElementById('progression-qcm').textContent)) revision = false; }, 0); });
    majBouton();
    if (/[?&]revision=1/.test(location.search) && ratees(QCM).length) {
      // La version tirée à l'ouverture de la page n'est pas décomptée des vingt versions.
      var cles = ['qcm_' + QCM.replace('20', '') + '_versions_v1', 'qcm_vues_' + QCM], avant = cles.map(function (c) { return lire(c, null); });
      window.addEventListener('DOMContentLoaded', function () {
        cles.forEach(function (c, i) { if (avant[i]) ecrire(c, avant[i]); else try { localStorage.removeItem(c); } catch (e) { /* rien */ } });
        var b = document.getElementById('btn-nouveau');
        if (!b.disabled) b.textContent = '🔄 Passer à un nouveau QCM';
        genererRevision();
      });
    }
  }

  /* ---------- Page « Ma progression » ---------- */
  var zone = document.getElementById('ma-progression');
  if (!zone) return;
  function badges() {
    var notes = ['economie20', 'gestion20', 'economie', 'gestion'].reduce(function (t, q) { return t.concat(lire('qcm_plus_' + q, [])); }, []);
    var tp = function (ids) { return ids.filter(function (i) { return existe('fege-atelier-' + i + '-ok'); }).length; };
    var six = function (p) { return [1, 2, 3, 4, 5, 6].map(function (i) { return p + i; }); };
    var chap = 0;
    ['economie', 'gestion'].forEach(function (m) { MODULES[m].chapitres.forEach(function (c, i) { if (maitrise(MODULES[m].qcm, i + 1).pct >= 80) chap++; }); });
    var max = notes.length ? Math.max.apply(null, notes) : 0;
    return [
      ['🚀', 'Premier pas', 'Valider un QCM', Math.min(1, notes.length), 1],
      ['⭐', 'Très bon niveau', 'Obtenir 16/20 à un QCM', Math.min(max, 16), 16],
      ['🏆', 'Sans-faute', 'Obtenir 20/20 à un QCM', max, 20],
      ['🧱', 'Chapitre solide', 'Maîtriser un chapitre à 80 %', Math.min(1, chap), 1],
      ['🔁', 'Persévérance', 'Corriger 10 questions ratées', Math.min(10, lire('erreurs-corrigees', 0)), 10],
      ['🕵️', 'Œil de lynx', 'Réussir tous les défis « Trouvez l’erreur »', Math.min(NB_DEFIS, lire('defis-reussis', []).length), NB_DEFIS],
      ['⌨️', 'Pilote MATLAB', 'Valider les 6 TP d’Analyse Numérique Matricielle', tp(six('tp')), 6],
      ['∫', 'Pilote Analyse 2', 'Valider les 6 activités de l’atelier Analyse 2', tp(six('an2_act')), 6],
      ['📐', 'Pilote Analyse Numérique', 'Valider les 6 activités de l’atelier Analyse Numérique', tp(six('ann_act')), 6],
      ['🎬', 'Marathon Économie S1', 'Regarder les 30 vidéos', videosVues('economie').length, 30],
      ['🎬', 'Marathon Gestion S1', 'Regarder les 35 vidéos', videosVues('gestion').length, 35],
      ['🎬', 'Marathon Analyse Numérique Matricielle', 'Regarder les 14 vidéos', videosVues('anm').length, 14]
    ];
  }
  function afficher() {
    var b = badges(), n = b.filter(function (x) { return x[3] >= x[4]; }).length;
    zone.innerHTML = ['economie', 'gestion'].map(function (m) {
      return '<h3>' + MODULES[m].nom + '</h3><ul class="pg-liste">' + lignes(m) + '</ul>';
    }).join('') + '<h3>Mes badges : ' + n + ' / ' + b.length + '</h3><ul class="pg-badges">' + b.map(function (x) {
      var ok = x[3] >= x[4];
      return '<li class="' + (ok ? 'obtenu' : '') + '"><span class="pg-icone" aria-hidden="true">' + x[0] + '</span><strong>' + x[1] + '</strong><span>' + x[2] + '</span><em>' + (ok ? '✓ Obtenu' : x[3] + ' / ' + x[4]) + '</em></li>';
    }).join('') + '</ul>';
  }
  afficher();
  document.getElementById('pg-date').textContent = 'Récapitulatif du ' + new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  document.getElementById('pg-imprimer').addEventListener('click', function () { window.print(); });
  document.getElementById('pg-effacer').addEventListener('click', function () {
    if (!confirm('Effacer la maîtrise par chapitre, les vidéos vues et les défis réussis sur cet appareil ? Vos notes et vos programmes ne sont pas effacés.')) return;
    ['progres-qcm-economie20', 'progres-qcm-gestion20', 'videos-vues', 'defis-reussis', 'erreurs-corrigees'].forEach(function (c) { try { localStorage.removeItem(c); } catch (e) { /* rien */ } });
    afficher();
  });
})();
