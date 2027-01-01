/* Progression personnelle, gardée uniquement sur l'appareil (localStorage) :
   - QCM : questions réussies ou ratées, bouton « Refaire mes questions ratées »
   - chaque module : pages lues du cours, des solutions de TD et des résumés (lecture.js), QCM, vidéos, badges et défis (defis.js).
   Tout se cumule depuis la première utilisation, sans remise à zéro. */
(function () {
  'use strict';
  var MODULES = {
    economie: { nom: 'Mathématiques 1 · Économie S1', page: 'mathematiques1.html', qcm: 'economie20', lien: 'qcm_economie_20_versions.html', videos: 30,
      chapitres: ['Fonction d’une variable réelle', 'Intégration', 'Fonctions de plusieurs variables', 'Optimisation à plusieurs variables'] },
    gestion: { nom: 'Mathématiques · Gestion S1', page: 'mathematiques-gestion.html', qcm: 'gestion20', lien: 'qcm_gestion_20_versions.html', videos: 35,
      chapitres: ['Fonction d’une variable réelle', 'Intégration', 'Optimisation à plusieurs variables', 'Calcul matriciel et systèmes linéaires'] },
    economie2: { nom: 'Mathématiques 2 · Économie S2', page: 'mathematiques2.html' },
    statistique: { nom: 'Statistique descriptive · Gestion S2', page: 'statistique-descriptive.html' },
    anm: { nom: 'Analyse Numérique Matricielle', page: 'analysenumeriquematricielle.html', videos: 14, atelier: 'atelier.html', tp: 'tp', nomTp: 'Valider les 6 TP de l’atelier' },
    sondage: { nom: 'Théorie de sondage', page: 'theorie-sondage.html' },
    analyse2: { nom: 'Analyse 2', page: 'analyse2.html', atelier: 'atelier-analyse2.html', tp: 'an2_act', nomTp: 'Valider les 6 activités de l’atelier' },
    numerique: { nom: 'Analyse Numérique', page: 'analyse-numerique.html', atelier: 'atelier-analyse-numerique.html', tp: 'ann_act', nomTp: 'Valider les 6 activités de l’atelier' }
  };
  var OBJECTIF = 12; // questions différentes à réussir pour atteindre 100 % d'un chapitre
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
  function videosVues(m) { return lire('videos-vues', []).filter(function (v) { return v.indexOf(m + '/') === 0 && v.indexOf('/td') < 0; }); } // les réponses aux difficultés (td…) ne comptent pas dans les vidéos du cours
  // Un chiffre après la virgule au début, pour voir avancer un long document dès la première page
  function pourcent(a, b) { var x = b ? 100 * a / b : 0; return x < 10 ? Math.floor(10 * x) / 10 : Math.floor(x); }
  function texte(p) { return String(p).replace('.', ',') + ' %'; }
  function ligne(nom, detail, pct, debut) {
    return '<li><span class="pg-nom">' + nom + '<small>' + detail + '</small></span>' +
      '<span class="pg-barre" role="progressbar" aria-label="' + nom.replace(/<[^>]+>/g, '') + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></span>' +
      '<span class="pg-pct">' + (pct >= 100 ? '✅ Terminé' : debut ? texte(pct) : 'À commencer') + '</span></li>';
  }
  function lignes(m) { // QCM par chapitre
    var M = MODULES[m];
    return M.chapitres.map(function (nom, i) {
      var x = maitrise(M.qcm, i + 1);
      return ligne('Chapitre ' + (i + 1) + ' : ' + nom, '<a href="' + M.lien + '?chapitre=' + (i + 1) + '">📝 ' + (x.vues ? 'Continuer' : 'Commencer') + ' les questions</a>' + (x.vues ? ' (' + pl(x.ok, 'réussie') + ' sur ' + x.vues + ')' : ''), x.pct, x.vues);
    }).join('');
  }

  /* ---------- Documents lus page par page ---------- */
  // Les documents sont trouvés sur la page du module, d'après le titre de leur rubrique.
  function documents(doc) {
    var l = [], type = '';
    (doc.querySelector('main') || doc).querySelectorAll('h3, a[href*=".pdf"], a[data-doc]').forEach(function (e) {
      if (e.tagName === 'H3') { var t = e.textContent; type = /Cours magistral/i.test(t) ? 'cours' : /Solutions/i.test(t) ? 'solution' : /Travaux dirigés/i.test(t) ? 'td' : /Fiches|Résumé/i.test(t) ? 'resume' : /Travaux pratiques/i.test(t) ? 'tp' : /Mini-projets/i.test(t) ? 'projet' : /Examen blanc/i.test(t) ? 'examen' : ''; return; }
      if (!type || e.closest('.pg-carte')) return;
      var f = e.dataset.doc || decodeURIComponent(e.getAttribute('href')).replace(/^\.\//, '');
      if (/[\/:?#]/.test(f) || l.some(function (d) { return d.fichier === f; })) return;
      var c = e.closest('li'), chap = type === 'resume' && c && (c.textContent.match(/Chapitre \d+/) || [])[0];
      l.push({ type: type, fichier: f, lien: e, titre: chap ? 'Résumé du ' + chap.toLowerCase() : (e.firstChild && e.dataset.titre || e.textContent).replace(/[^\p{L}\p{N}«(]*([\s\S]*)/u, '$1').replace(/\s*\(PDF\)/, '').replace(/\s+/g, ' ').trim() });
    });
    if (l.some(function (d) { return d.type === 'solution'; })) l.forEach(function (d) { if (d.type === 'td') d.type = 'enonce'; }); // la progression suit alors les solutions ; sans solution, elle suit l'énoncé
    l.forEach(function (d) { var p = { enonce: 'Énoncé : ', tp: 'Travaux pratiques : ', projet: 'Mini-projets : ' }[d.type]; if (p) d.titre = p + d.titre; });
    return l;
  }
  function lecture(m, f) { var e = lire('lecture-' + m, {})[f] || {}; return { n: e.n || (window.PAGES || {})[f] || 0, p: e.p || '', d: e.d || 0 }; } // n : pages, p : « 1 » pour chaque page lue, d : dernière page ouverte
  function modifier(m, f, n, g) { var t = lire('lecture-' + m, {}), e = t[f] || {}; e.n = n; e.p = (e.p || '').slice(0, n).padEnd(n, '0'); g(e); t[f] = e; ecrire('lecture-' + m, t); debuter(m); }
  function noterPage(m, f, n, p) { modifier(m, f, n, function (e) { e.p = e.p.slice(0, p - 1) + '1' + e.p.slice(p); }); }
  function derniere(m, f, n, p) { modifier(m, f, n, function (e) { e.d = p; }); }
  function debuter(m) { if (!existe('progres-depuis-' + m)) ecrire('progres-depuis-' + m, new Date().toISOString().slice(0, 10)); }
  function lues(m, l) { var x = { lu: 0, n: 0, ouvert: false }; l.forEach(function (d) { var e = lecture(m, d.fichier); x.n += e.n; x.lu += e.p.split('1').length - 1; if (e.d) x.ouvert = true; }); x.pct = pourcent(x.lu, x.n); return x; }
  window.PROGRESSION = { lire: lire, ecrire: ecrire, modules: MODULES, documents: documents, lecture: lecture, noterPage: noterPage, pourcent: pourcent, texte: texte, derniere: derniere };

  /* ---------- Modules : carte de progression, vidéos vues, liens directs ---------- */
  var page = location.pathname.split('/').pop() || 'index.html', module = null;
  Object.keys(MODULES).forEach(function (m) { if (MODULES[m].page === page || MODULES[m].page === page + '.html') module = m; });
  if (module) {
    var M = MODULES[module], DEFIS = (window.DEFIS || {})[module] || [], carte = document.createElement('section');
    carte.className = 'pg-carte'; carte.id = 'ma-progression'; carte.setAttribute('aria-label', 'Ma progression dans ce module');
    var reussis = function () { return lire('defis-reussis', []).filter(function (d) { return d.indexOf(module + '/') === 0; }); };
    var badges = function () { // [icône, nom, condition, acquis, objectif]
      var l = [];
      if (M.qcm) {
        var notes = lire('qcm_plus_' + M.qcm, []), max = notes.length ? Math.max.apply(null, notes) : 0;
        var solides = M.chapitres.filter(function (c, i) { return maitrise(M.qcm, i + 1).pct >= 80; }).length;
        l.push(['🚀', 'Premier pas', 'Valider un QCM', Math.min(1, notes.length), 1], ['⭐', 'Très bon niveau', 'Obtenir 16/20 à un QCM', Math.min(max, 16), 16],
          ['🏆', 'Sans-faute', 'Obtenir 20/20 à un QCM', max, 20], ['🧱', 'Chapitre solide', 'Maîtriser un chapitre à 80 %', Math.min(1, solides), 1],
          ['🔁', 'Persévérance', 'Corriger 10 questions ratées', Math.min(10, lire('erreurs-corrigees-' + M.qcm, 0)), 10]);
      }
      var fini = function (types) { var x = lues(module, DOCS.filter(function (d) { return types.indexOf(d.type) >= 0; })); return Math.floor(x.pct); };
      if (DOCS.some(function (d) { return d.type === 'cours'; })) l.push(['📖', 'Cours parcouru', 'Lire tout le cours (en %)', fini(['cours']), 100]);
      if (DOCS.some(function (d) { return d.type === 'solution' || d.type === 'td'; })) l.push(['✍️', 'TD étudiés', 'Lire tous les documents de TD suivis (en %)', fini(['solution', 'td']), 100]);
      if (M.tp) l.push(['⌨️', 'Pilote MATLAB', M.nomTp, [1, 2, 3, 4, 5, 6].filter(function (i) { return existe('fege-atelier-' + M.tp + i + '-ok'); }).length, 6]);
      if (M.videos) l.push(['🎬', 'Marathon vidéo', 'Regarder les ' + M.videos + ' vidéos', videosVues(module).length, M.videos]);
      var d = reussis().length;
      l.push(['🔎', 'Première trouvaille', 'Réussir un défi', Math.min(1, d), 1], ['🕵️', 'Œil de lynx', 'Réussir les ' + DEFIS.length + ' défis du module', d, DEFIS.length]);
      return l;
    };
    var DOCS = documents(document), adresse = function (d) { return 'lecture.html?m=' + module + '&doc=' + encodeURIComponent(d.fichier); };
    DOCS.forEach(function (d) { // les liens de la page ouvrent le lecteur
      d.lien.dataset.doc = d.fichier; d.lien.href = adresse(d); d.lien.removeAttribute('target');
      d.etat = document.createElement('small'); d.etat.className = 'pg-lu'; d.lien.append(d.etat);
    });
    var ouvert = false, ouvertQcm = false;
    var rubrique = function (type, icone, nom) {
      var l = DOCS.filter(function (d) { return type.indexOf(d.type) >= 0; });
      if (!l.length) return null;
      var x = lues(module, l), detail = pl(x.lu, 'page') + (x.lu > 1 ? ' lues' : ' lue') + ' sur ' + x.n + ' · ';
      detail += l.length === 1 ? '<a href="' + adresse(l[0]) + '">' + (x.ouvert ? 'Continuer' : 'Commencer') + ' la lecture</a>'
        : l.map(function (d, i) { return '<a href="' + adresse(d) + '">' + (type[0] === 'resume' ? 'Chapitre ' + (i + 1) : 'TD ' + (i + 1)) + '</a> ' + texte(lues(module, [d]).pct); }).join(' · ');
      return { pct: x.pct, html: ligne(icone + ' ' + nom, detail, x.pct, x.lu > 0) };
    };
    var remplir = function () {
      var r = M.qcm ? ratees(M.qcm).length : 0, b = badges(), n = b.filter(function (x) { return x[3] >= x[4]; }).length, liens = [];
      var R = [rubrique(['cours'], '📖', 'Cours'), rubrique(['solution', 'td'], '✍️', DOCS.some(function (d) { return d.type === 'solution'; }) ? 'Solutions des TD' : 'Travaux dirigés'), rubrique(['tp'], '💻', 'Travaux pratiques'), rubrique(['resume'], '📝', 'Résumés')].filter(Boolean);
      if (M.qcm) {
        var q = M.chapitres.map(function (c, i) { return maitrise(M.qcm, i + 1); }), moy = Math.round(q.reduce(function (a, x) { return a + x.pct; }, 0) / q.length);
        R.push({ pct: moy, html: ligne('🎯 QCM (examen blanc)', '<a href="' + M.lien + '">Faire un QCM</a>' + (r ? ' · <a href="' + M.lien + '?revision=1">🔁 ' + (r > 1 ? 'Refaire mes ' + r + ' questions ratées' : 'Refaire ma question ratée') + '</a>' : ''), moy, q.some(function (x) { return x.vues; })) });
        if (q.some(function (x) { return x.vues; })) debuter(module);
      }
      var total = pourcent(R.reduce(function (a, x) { return a + x.pct; }, 0), 100 * R.length), depuis = lire('progres-depuis-' + module, '');
      DOCS.forEach(function (d) { var x = lues(module, [d]); d.etat.textContent = x.lu ? ' ' + (x.pct >= 100 ? '✅ lu' : texte(x.pct) + ' lu') : ''; });
      if (M.videos) liens.push('🎬 <a href="#videos">' + videosVues(module).length + ' / ' + M.videos + ' vidéos vues</a>');
      liens.push('🕵️ <a href="#defis">' + reussis().length + ' / ' + DEFIS.length + ' défis réussis</a>');
      if (M.atelier) liens.push('⌨️ <a href="' + M.atelier + '">Atelier MATLAB</a>');
      var jourLong = function (d) { return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); };
      carte.innerHTML = '<h3>🎯 S’entraîner et progresser</h3><p class="pg-titre">' + M.nom + ' · ' + jourLong(new Date()) + '</p>' +
        (R.length ? '<p class="pg-total"><strong>Ma progression dans ce module : ' + texte(total) + '</strong>' + (depuis ? '<br><small>Depuis le ' + jourLong(new Date(depuis + 'T12:00')) + '</small>' : '') + '</p><ul class="pg-liste">' + R.map(function (x) { return x.html; }).join('') + '</ul>' : '') +
        (M.qcm ? '<details class="pg-plus pg-qcm"' + (ouvertQcm ? ' open' : '') + '><summary>🎯 QCM par chapitre</summary><ul class="pg-liste">' + lignes(module) + '</ul></details>' : '') + '<p>' + liens.join(' · ') + '</p>' +
        '<details class="pg-plus pg-medailles"' + (ouvert ? ' open' : '') + '><summary>🏅 Mes badges dans ce module : ' + n + ' / ' + b.length + '</summary><ul class="pg-badges">' + b.map(function (x) {
          var ok = x[3] >= x[4];
          return '<li class="' + (ok ? 'obtenu' : '') + '"><span class="pg-icone" aria-hidden="true">' + x[0] + '</span><strong>' + x[1] + '</strong><span>' + x[2] + '</span><em>' + (ok ? '✓ Obtenu' : x[3] + ' / ' + x[4]) + '</em></li>';
        }).join('') + '</ul><div class="pg-actions"><button type="button" data-action="imprimer">🖨️ Imprimer ou enregistrer en PDF</button><button type="button" class="leger" data-action="effacer">Effacer ma progression</button></div></details>' +
        '<p class="pg-note">Gardée sur cet appareil seulement, sans remise à zéro.' + (DOCS.length ? ' Une page est comptée quand elle reste affichée quelques secondes dans le lecteur.' : '') + (M.qcm ? ' Pour les QCM, un chapitre atteint 100 % avec ' + OBJECTIF + ' questions différentes réussies et aucune erreur restante.' : '') + '</p>';
      carte.querySelector('.pg-medailles').addEventListener('toggle', function () { ouvert = this.open; });
      if (M.qcm) carte.querySelector('.pg-qcm').addEventListener('toggle', function () { ouvertQcm = this.open; });
    };
    carte.addEventListener('click', function (x) {
      var a = x.target.closest('[data-action]');
      if (!a) return;
      if (a.dataset.action === 'imprimer') { document.body.classList.add('pg-impression'); window.print(); return; }
      if (!confirm('Effacer votre progression dans ce module sur cet appareil ? Vos notes et vos programmes ne sont pas effacés.')) return;
      if (M.qcm) ['progres-qcm-', 'erreurs-corrigees-'].forEach(function (c) { try { localStorage.removeItem(c + M.qcm); } catch (e) { /* rien */ } });
      ['videos-vues', 'defis-reussis'].forEach(function (c) { ecrire(c, lire(c, []).filter(function (i) { return i.indexOf(module + '/') !== 0; })); });
      ['lecture-', 'progres-depuis-'].forEach(function (c) { try { localStorage.removeItem(c + module); } catch (e) { /* rien */ } });
      remplir();
      zone.querySelectorAll('.deja').forEach(function (c) { c.classList.remove('deja'); });
    });
    window.addEventListener('afterprint', function () { document.body.classList.remove('pg-impression'); });
    remplir();

    /* Défis du module */
    var zone = document.createElement('details');
    zone.className = 'df-zone'; zone.id = 'defis';
    zone.innerHTML = '<summary>🕵️ Trouvez l’erreur : ' + DEFIS.length + ' défis de ce module</summary><p>Chaque raisonnement ou programme contient une erreur. Trouvez la première ligne fausse, puis lisez la correction.</p><div class="df-grille"></div>';
    DEFIS.forEach(function (d, k) {
      var id = module + '/' + d[0], s = document.createElement('section');
      s.className = 'df-carte' + (d[7] ? ' df-code' : '') + (reussis().indexOf(id) >= 0 ? ' deja' : '');
      s.innerHTML = '<p class="df-theme"></p><h4></h4><ol></ol><p class="df-retour" aria-live="polite"></p>';
      s.querySelector('.df-theme').textContent = 'Défi ' + (k + 1) + ' · ' + d[1];
      s.querySelector('h4').textContent = d[2];
      var ol = s.querySelector('ol'), retour = s.querySelector('.df-retour');
      d[3].forEach(function (l, i) {
        var li = document.createElement('li'), b = document.createElement('button');
        b.type = 'button'; b.textContent = l;
        b.addEventListener('click', function () {
          if (i + 1 !== d[4]) { b.classList.add('non'); retour.textContent = i + 1 < d[4] ? 'Cette ligne est correcte. Cherchez encore.' : 'Une erreur s’est glissée plus haut. Cherchez encore.'; return; }
          b.classList.add('oui');
          ol.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
          var f = document.createElement('strong'), c = document.createElement(d[7] ? 'code' : 'span'), e = document.createElement('span');
          f.textContent = '✅ Trouvé ! Il fallait écrire : '; c.textContent = d[5]; c.className = 'df-juste'; e.textContent = d[6]; e.className = 'df-expl';
          retour.replaceChildren(f, c, e);
          var r = lire('defis-reussis', []); if (r.indexOf(id) < 0) { r.push(id); ecrire('defis-reussis', r); }
          s.classList.add('deja'); remplir();
        });
        li.append(b); ol.append(li);
      });
      zone.querySelector('.df-grille').append(s);
    });
    var titre = document.querySelector('.module-scene') || document.querySelector('.jump-links');
    if (titre) titre.after(carte, zone);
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
    var revision = false, chapitre = 0, suivant = window.validerQCM; // revision : série hors classement ; chapitre : son numéro, ou 0
    var bouton = document.createElement('button');
    bouton.type = 'button'; bouton.className = 'btn btn-secondary'; bouton.id = 'btn-revision';
    var autre = document.createElement('button');
    autre.type = 'button'; autre.className = 'btn btn-secondary'; autre.hidden = true;
    document.querySelector('.actions').append(bouton, autre);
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
      if (corrigees) ecrire('erreurs-corrigees-' + QCM, lire('erreurs-corrigees-' + QCM, 0) + corrigees);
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
      var justes = questionsActuelles.filter(function (q, i) { var c = document.querySelector('input[name="q' + i + '"]:checked'); return c && +c.value === q.correct; }).length;
      var n = noter(), reste = ratees(QCM).length, boite = document.getElementById('resultat-box');
      if (chapitre) {
        document.getElementById('score-affiche').textContent = 'Chapitre ' + chapitre + ' : ' + justes + ' / ' + questionsActuelles.length + (justes > 1 ? ' réponses justes' : ' réponse juste');
        document.getElementById('mention-affiche').textContent = 'Maîtrise du chapitre : ' + maitrise(QCM, chapitre).pct + ' %. Lisez les explications, puis continuez avec une autre série.';
      } else {
        document.getElementById('score-affiche').textContent = 'Révision : ' + n + ' / ' + questionsActuelles.length + (n > 1 ? ' erreurs corrigées' : ' erreur corrigée');
        document.getElementById('mention-affiche').textContent = reste ? 'Encore ' + pl(reste, 'question') + ' à revoir. Lisez les explications, puis réessayez.' : 'Bravo, il ne reste aucune question ratée !';
      }
      boite.style.display = 'block';
      document.getElementById('btn-valider').style.display = 'none';
      var b = document.querySelector('.ascension'); if (b) b.classList.add('fini');
      actualiserMathJax();
      boite.scrollIntoView({ block: 'center' });
    };
    var genererRevision = function () {
      chapitre = 0;
      var cles = ratees(QCM), liste = melanger(BANQUE_QUESTIONS.filter(function (q) { return cles.indexOf(empreinte(q.question)) >= 0; })).slice(0, 10);
      if (!liste.length) { ecrire('progres-qcm-' + QCM, Object.fromEntries(Object.entries(suivi(QCM)).filter(function (e) { return e[1][1]; }))); majBouton(); return; }
      poser(liste, '🔁 Révision : ' + pl(liste.length, 'question') + ' à corriger (hors classement)');
    };
    var genererChapitre = function (n) { // d'abord les questions ratées ou jamais vues
      var s = suivi(QCM), rang = function (q) { var x = s[empreinte(q.question)]; return x && x[1] ? 1 : 0; };
      var liste = melanger(BANQUE_QUESTIONS.filter(function (q) { return q.chapitre.indexOf('Chapitre ' + n + ' ') === 0; })).sort(function (a, b) { return rang(a) - rang(b); }).slice(0, 10);
      if (!liste.length) return;
      chapitre = n;
      poser(liste, '📝 ' + liste[0].chapitre + ' (hors classement)');
    };
    var poser = function (liste, texte) {
      revision = true;
      autre.hidden = !chapitre; autre.textContent = '📝 Autre série du chapitre ' + chapitre;
      qcmValide = false;
      demarrerChronometre();
      document.getElementById('resultat-box').style.display = 'none';
      ['bilan-plus', 'cl-place'].forEach(function (i) { var e = document.getElementById(i); if (e) e.remove(); });
      document.getElementById('btn-valider').style.display = 'inline-block';
      document.getElementById('progression-qcm').textContent = texte;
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
    autre.addEventListener('click', function () { genererChapitre(chapitre); });
    document.getElementById('btn-nouveau').addEventListener('click', function () { revision = false; autre.hidden = true; }, true);
    document.querySelector('[onclick="reinitialiserSerieQCM()"]').addEventListener('click', function () { if (revision) setTimeout(function () { if (!/hors classement/.test(document.getElementById('progression-qcm').textContent)) { revision = false; autre.hidden = true; } }, 0); });
    majBouton();
    var demande = +((location.search.match(/[?&]chapitre=([1-9])/) || [])[1] || 0);
    if (demande || (/[?&]revision=1/.test(location.search) && ratees(QCM).length)) {
      // La version tirée à l'ouverture de la page n'est pas décomptée des vingt versions.
      var cles = ['qcm_' + QCM.replace('20', '') + '_versions_v1', 'qcm_vues_' + QCM], avant = cles.map(function (c) { return lire(c, null); });
      window.addEventListener('DOMContentLoaded', function () {
        cles.forEach(function (c, i) { if (avant[i]) ecrire(c, avant[i]); else try { localStorage.removeItem(c); } catch (e) { /* rien */ } });
        var b = document.getElementById('btn-nouveau');
        if (!b.disabled) b.textContent = '🔄 Passer à un nouveau QCM';
        if (demande) genererChapitre(demande); else genererRevision();
      });
    }
  }
})();
