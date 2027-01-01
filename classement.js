/* Classement anonyme du jour aux QCM.
   Pour chaque QCM et chaque jour, le service Abacus garde sept totaux : le nombre d'étudiant(e)s
   dont la meilleure note du jour atteint 0 (participants), 10, 12, 14, 16, 18 et 20.
   Ces totaux ne font qu'augmenter : si un(e) étudiant(e) progresse de 12 à 16, on ajoute 1 aux seuils 14 et 16.
   Rang = nombre d'étudiant(e)s au-dessus + 1. Aucun nom n'est demandé ni transmis. */
(function () {
  'use strict';
  var SEUILS = [0, 10, 12, 14, 16, 18, 20];
  var lire = function (c) { try { return JSON.parse(localStorage.getItem(c)); } catch (e) { return null; } };
  var ecrire = function (c, v) { try { localStorage.setItem(c, JSON.stringify(v)); } catch (e) { /* stockage bloqué */ } };
  function jour(recul) {
    var d = new Date(); d.setDate(d.getDate() - recul);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function requete(action, qcm, j, seuil, essais) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 9000);
    return fetch('https://abacus.jasoncameron.dev/' + action + '/prdrmehdaoui-courses/note-' + qcm + '-' + j + '-' + seuil, { cache: 'no-store', signal: c.signal })
      .then(function (r) {
        if (r.status === 429 && essais !== 0) // trop de demandes en même temps (salle partagée) : on patiente
          return new Promise(function (ok) { setTimeout(ok, 2500 + Math.random() * 2500); })
            .then(function () { return requete(action, qcm, j, seuil, essais === undefined ? 2 : essais - 1); });
        if (action === 'get' && r.status === 404) return 0;
        if (!r.ok) throw new Error('Erreur HTTP ' + r.status);
        return r.json().then(function (d) {
          var n = Number(d.value);
          if (!Number.isFinite(n) || n < 0) throw new Error('Valeur invalide');
          return n;
        });
      }).finally(function () { clearTimeout(t); });
  }
  var nb = function (n) { return n.toLocaleString('fr-FR'); };
  var pl = function (n, mot) { return nb(n) + ' ' + mot + (n > 1 ? 's' : ''); };
  var rangTexte = function (n) { return n === 1 ? '1re' : nb(n) + 'e'; };

  /* ---------- Accueil : meilleure note du jour de chaque QCM ---------- */
  var records = document.querySelectorAll('[data-record]');
  function record(a) {
    var qcm = a.dataset.record, note = a.querySelector('.records-note'), txt = a.querySelector('small'), j = jour(0);
    requete('get', qcm, j, 0).then(function (p) {
      if (!p) { txt.textContent = 'Aucun QCM validé pour le moment aujourd’hui. La première place est à prendre !'; return; }
      var i = SEUILS.length - 1;
      return (function descendre() {
        if (i === 0) return 0;
        return requete('get', qcm, j, SEUILS[i]).then(function (n) { if (n) return SEUILS[i]; i--; return descendre(); });
      })().then(function (m) {
        note.textContent = m ? m + '/20' : '🎯';
        txt.textContent = (m ? 'Meilleure note du jour · ' : 'La première place est à prendre · ') + pl(p, 'participant(e)');
      });
    }).catch(function (e) { txt.textContent = 'Entraînez-vous et entrez au classement.'; console.warn('Classement :', e); });
  }
  if (records.length) {
    if ('IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (v) { v.forEach(function (x) { if (x.isIntersecting) { o.unobserve(x.target); record(x.target); } }); });
      records.forEach(function (a) { o.observe(a); });
    } else records.forEach(record);
  }

  /* ---------- Page de QCM ---------- */
  var conteneur = document.getElementById('quiz-container');
  if (!conteneur || typeof window.validerQCM !== 'function') return;
  var QCM = document.body.dataset.qcm;
  var cle = function (j) { return 'classement-' + QCM + '-' + j; };
  var moi = function (j) { return lire(cle(j)) || { note: null, comptes: [] }; };

  var resume = document.createElement('div');
  resume.className = 'cl-resume';
  resume.innerHTML = '<span>🏆 Classement anonyme du jour</span> <a href="#classement">Voir le classement ↓</a>';
  conteneur.before(resume);
  var carte = document.createElement('section');
  carte.className = 'cl-carte'; carte.id = 'classement'; carte.setAttribute('aria-labelledby', 'cl-titre');
  carte.innerHTML = '<h2 id="cl-titre">🏆 Classement du jour</h2><p class="cl-sous"></p>' +
    '<div class="cl-jours"><button type="button" data-recul="0" aria-pressed="true">Aujourd’hui</button><button type="button" data-recul="1" aria-pressed="false">Hier</button><button type="button" data-recul="2" aria-pressed="false">Avant-hier</button></div>' +
    '<div class="cl-corps"></div>' +
    '<p class="cl-pied">Classement anonyme : seule votre meilleure note du jour compte, sans nom. Il recommence chaque jour à minuit.</p>';
  // Arrivée par « Entrer au classement » : le classement est placé en haut et affiché tout de suite.
  var direct = location.hash === '#classement';
  if (direct) {
    document.querySelector('main').prepend(carte);
    var bouge = false, aller = function () { if (!bouge) carte.scrollIntoView({ block: 'start', behavior: 'instant' }); };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (n) { addEventListener(n, function () { bouge = true; }, { once: true, passive: true }); });
    addEventListener('DOMContentLoaded', function () { [0, 150, 500, 1000].forEach(function (d) { setTimeout(aller, d); }); });
    addEventListener('load', function () { setTimeout(aller, 50); });
  } else document.querySelector('main').append(carte);
  var corps = carte.querySelector('.cl-corps'), sous = carte.querySelector('.cl-sous'), recul = 0, dernier = 0;

  function groupes(ge) { // de la meilleure note à 10
    var g = [];
    for (var i = SEUILS.length - 1; i > 0; i--) {
      var dessus = i + 1 < SEUILS.length ? ge[i + 1] : 0;
      if (ge[i] > dessus) g.push({ note: SEUILS[i], n: ge[i] - dessus, rang: dessus + 1 });
    }
    return g;
  }
  function normaliser(ge) { for (var i = ge.length - 2; i >= 0; i--) ge[i] = Math.max(ge[i], ge[i + 1]); return ge; }
  function afficher(ge, r) {
    var g = groupes(ge), p = ge[0], m = moi(jour(r)).note;
    sous.textContent = p ? pl(p, 'participant(e)') : '';
    if (!g.length) {
      corps.innerHTML = '<p class="cl-vide">' + (r ? 'Aucune note au classement ce jour-là.' : p ? 'La première place est à prendre : elle s’ouvre dès 10/20.' : 'Aucun QCM validé pour le moment aujourd’hui.<br><strong>La première place est à prendre !</strong>') + '</p>';
    } else {
      var max = Math.max.apply(null, g.map(function (x) { return x.n; }));
      corps.innerHTML = '<ol class="cl-liste">' + g.map(function (x, i) {
        var ici = x.note === m;
        return '<li class="' + (ici ? 'moi' : '') + '" style="--part:' + Math.round(x.n / max * 100) + '%;--i:' + i + '">' +
          '<span class="cl-rang' + (i < 3 ? ' medaille" role="img" aria-label="' + rangTexte(x.rang) + ' place' : '') + '">' + (i < 3 ? ['🥇', '🥈', '🥉'][i] : rangTexte(x.rang)) + '</span>' +
          '<span class="cl-note">' + x.note + '/20</span><span class="cl-nb">' + pl(x.n, 'étudiant(e)') + '</span>' + (ici ? '<span class="cl-vous">Vous</span>' : '') + '</li>';
      }).join('') + '</ol>';
    }
    if (!r) resume.firstChild.textContent = '🏆 ' + (g.length ? 'Meilleure note du jour : ' + g[0].note + '/20 · ' + pl(p, 'participant(e)') : 'La première place du jour est à prendre');
  }
  function charger(r, note) {
    var j = jour(r), tour = ++dernier, garde = r ? lire('classement-passe-' + QCM + '-' + j) : null;
    if (garde) { afficher(garde, r); return Promise.resolve(garde); }
    var etat = moi(j);
    return Promise.all(SEUILS.map(function (s) {
      var ajouter = note !== undefined && note >= s && etat.comptes.indexOf(s) < 0;
      return requete(ajouter ? 'hit' : 'get', QCM, j, s).then(function (n) {
        if (ajouter) { etat.comptes.push(s); ecrire(cle(j), etat); }
        return n;
      });
    })).then(function (ge) {
      normaliser(ge);
      if (r) ecrire('classement-passe-' + QCM + '-' + j, ge);
      if (tour === dernier) afficher(ge, r);
      return ge;
    });
  }
  function indisponible(e) {
    console.warn('Classement :', e);
    corps.innerHTML = '<p class="cl-vide">Le classement est momentanément indisponible. Votre note, elle, est bien enregistrée sur cet appareil.</p>';
  }
  function choisir(r) {
    recul = r;
    carte.querySelectorAll('.cl-jours button').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.recul === r)); });
    carte.querySelector('h2').textContent = '🏆 ' + ['Classement du jour', 'Classement d’hier', 'Classement d’avant-hier'][r];
  }
  carte.querySelector('.cl-jours').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    choisir(+b.dataset.recul); charger(recul).catch(indisponible);
  });
  charger(0).catch(indisponible);

  var suivant = window.validerQCM, file = Promise.resolve();
  window.validerQCM = function () {
    var bouton = document.getElementById('btn-valider'), premiere = bouton.style.display !== 'none';
    var reponses = conteneur.querySelectorAll('input[type=radio]:checked').length;
    var retour = suivant.apply(this, arguments);
    var m = document.getElementById('score-affiche').textContent.match(/(\d+)\s*\/\s*20/);
    if (!premiere || !m) return retour;
    var ancien = document.getElementById('cl-place'); if (ancien) ancien.remove();
    if (!reponses) return retour; // QCM validé sans aucune réponse : il ne compte pas
    var j = jour(0), etat = moi(j), note = Math.max(+m[1], etat.note === null ? 0 : etat.note);
    etat.note = note; ecrire(cle(j), etat);
    var place = document.createElement('p');
    place.className = 'cl-place'; place.id = 'cl-place'; place.setAttribute('aria-live', 'polite');
    place.textContent = '🏆 Calcul de votre place…';
    document.getElementById('mention-affiche').before(place);
    choisir(0);
    file = file.then(function () { return charger(0, note); }).then(function (ge) {
      var i = SEUILS.indexOf(note);
      if (i < 1) { place.textContent = '🏆 Vous entrez au classement dès 10/20. Encore un essai !'; return; }
      var dessus = i + 1 < ge.length ? ge[i + 1] : 0, egaux = ge[i] - dessus;
      place.innerHTML = '🏆 ' + (ge[0] < 2 ? 'Vous ouvrez le classement du jour avec ' + note + '/20 !'
        : 'Vous êtes à la ' + rangTexte(dessus + 1) + ' place' + (egaux > 1 ? ' ex æquo' : '') + ' sur ' + nb(ge[0]) + ' aujourd’hui' + (+m[1] < note ? ', avec votre meilleure note : ' + note + '/20' : '')) +
        ' <a href="#classement" style="color:inherit">Voir le classement</a>';
    }).catch(function (e) { place.remove(); indisponible(e); });
    return retour;
  };
})();
