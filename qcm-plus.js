/* =====================================================
   ENCOURAGEMENTS PENDANT LES QCM
   - barre d'ascension : un pas par question répondue
   - messages et voix en français (bouton pour la couper)
   - bilan : progression par rapport aux essais précédents
   Aucune bonne ou mauvaise réponse n'est révélée avant la validation.
   Tout reste dans le navigateur de l'étudiant.
===================================================== */
(function () {
  'use strict';
  const conteneur = document.getElementById('quiz-container');
  if (!conteneur || typeof window.validerQCM !== 'function') return;
  const filiere = document.body.dataset.decor || 'qcm';
  const CLE = 'qcm_plus_' + (document.body.dataset.qcm || filiere), CLE_VOIX = 'qcm_plus_voix';
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lire = (c, d) => { try { return JSON.parse(localStorage.getItem(c)) ?? d; } catch (e) { return d; } };
  const ecrire = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch (e) {} };

  /* ---------- Textes ---------- */
  const PAS = [
    ['C’est parti ! Un premier pas de fait.', 'Bon départ ! Continuez à votre rythme.', 'La première est lancée, le plus dur est de commencer.'],
    ['Deuxième question, vous êtes dans le rythme.', 'Prenez le temps de bien lire chaque énoncé.'],
    ['Trois réponses déjà. Restez concentré.', 'Un calcul au brouillon vaut mieux qu’une intuition.'],
    ['Vous avancez bien. Gardez ce calme.', 'Pensez aux exemples vus en TD.'],
    ['Vous êtes à mi-chemin. Bravo pour votre persévérance !', 'La moitié est faite ! On continue.'],
    ['Plus de la moitié du chemin est derrière vous.', 'Le sommet se rapproche.'],
    ['Encore trois questions. Vous tenez bon !', 'Votre effort compte, continuez.'],
    ['Plus que deux ! Restez attentif.', 'Presque au sommet, gardez votre concentration.'],
    ['Une dernière question, donnez le meilleur de vous-même.', 'Plus qu’une ! Vous y êtes presque.'],
    ['Vous avez répondu à tout. Relisez-vous, puis validez.', 'Toutes les réponses sont là. Un dernier coup d’œil, puis validez.']
  ];
  const A_VOIX_HAUTE = [1, 5, 9, 10];
  const PAUSE = ['Prenez votre temps. Relisez l’énoncé calmement.', 'Une hésitation ? Passez à la suivante, vous y reviendrez.', 'Reprenez la définition du cours, elle contient souvent la clé.'];
  const BILAN = {
    parfait: ['Vingt sur vingt, c’est parfait ! Quel travail !'],
    haut: ['Bravo ! Votre travail porte ses fruits.', 'Excellent ! Vous pouvez être fier de vous.'],
    moyen: ['Bien joué ! Vous êtes sur la bonne voie.', 'De bonnes bases ! Quelques révisions et vous irez encore plus loin.'],
    bas: ['Ne vous découragez pas. Chaque erreur corrigée est une notion gagnée.', 'C’est en s’exerçant qu’on progresse. Lisez les explications, puis réessayez.']
  };
  const auHasard = t => t[Math.floor(Math.random() * t.length)];

  /* ---------- Voix (synthèse vocale du navigateur) ---------- */
  const synthese = 'speechSynthesis' in window ? window.speechSynthesis : null;
  let voixActive = lire(CLE_VOIX, true);
  const voixFr = () => {
    const v = synthese ? synthese.getVoices().filter(x => /^fr/i.test(x.lang)) : [];
    return v.find(x => /fr[-_]FR/i.test(x.lang) && /natural|google|premium|enhanced/i.test(x.name)) || v.find(x => /fr[-_]FR/i.test(x.lang)) || v[0];
  };
  if (synthese) synthese.getVoices();
  function dire(texte) {
    if (!synthese || !voixActive) return;
    const v = voixFr();
    if (!v && synthese.getVoices().length) return; // pas de voix française sur cet appareil
    synthese.cancel();
    const m = new SpeechSynthesisUtterance(texte);
    m.lang = 'fr-FR'; if (v) m.voice = v; m.rate = .98; m.pitch = 1.04; m.volume = .9;
    synthese.speak(m);
  }
  addEventListener('pagehide', () => synthese && synthese.cancel());

  /* ---------- Barre d'ascension ---------- */
  const W = 600, H = 64, crete = x => {
    const s = x / W; return H - 8 - (H - 22) * (s * s * .35 + s * .65) - 5 * Math.sin(s * 17) * (1 - s);
  };
  let chemin = ''; for (let x = 0; x <= W; x += 6) chemin += (x ? 'L' : 'M') + x + ' ' + crete(x).toFixed(1);
  const barre = document.createElement('div');
  barre.className = 'ascension';
  barre.innerHTML =
    '<div class="ascension-int">' +
      '<div class="ascension-haut"><p class="ascension-msg" aria-live="polite"></p>' +
      '<span class="ascension-nb"></span>' +
      '<button type="button" class="ascension-voix"></button></div>' +
      '<div class="ascension-piste"><svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">' +
        '<path class="mont" d="' + chemin + 'L' + W + ' ' + H + 'L0 ' + H + 'Z"/>' +
        '<path class="voie" d="' + chemin + '"/><path class="fait" d="' + chemin + '" pathLength="100"/></svg>' +
        '<i class="drapeau" aria-hidden="true">⚑</i><i class="grimpeur" aria-hidden="true"></i></div>' +
    '</div>';
  document.querySelector('main').before(barre);
  const msg = barre.querySelector('.ascension-msg'), nb = barre.querySelector('.ascension-nb'),
    fait = barre.querySelector('.fait'), grimpeur = barre.querySelector('.grimpeur'), bouton = barre.querySelector('.ascension-voix');

  function majBouton() {
    bouton.textContent = (voixActive ? '🔊' : '🔇') + ' '; const mot = document.createElement('span');
    mot.textContent = voixActive ? 'Voix activée' : 'Voix coupée'; bouton.append(mot);
    bouton.setAttribute('aria-pressed', String(voixActive));
    bouton.setAttribute('aria-label', voixActive ? 'Couper la voix d’encouragement' : 'Activer la voix d’encouragement');
  }
  if (!synthese) bouton.hidden = true;
  bouton.onclick = () => {
    voixActive = !voixActive; ecrire(CLE_VOIX, voixActive); majBouton();
    if (voixActive) dire('La voix est activée. Bon courage !'); else synthese.cancel();
  };
  majBouton();

  let total = 10, repondues = 0, minuterie;
  function placer(n) {
    const s = total ? n / total : 0, x = 12 + s * (W - 44);
    grimpeur.style.left = x / W * 100 + '%'; grimpeur.style.top = crete(x) / H * 100 + '%';
    const L = 100 * x / W; fait.style.strokeDasharray = L + ' 200';
    nb.textContent = n + ' / ' + total;
  }
  function message(t) {
    msg.classList.remove('entre'); void msg.offsetWidth; msg.textContent = t; msg.classList.add('entre');
  }
  function attente() {
    clearTimeout(minuterie);
    minuterie = setTimeout(() => { if (!barre.classList.contains('fini') && !document.hidden) message(auHasard(PAUSE)); }, 75000);
  }

  function nouveauQCM() {
    const cartes = conteneur.querySelectorAll('.card');
    if (!cartes.length) return;
    total = cartes.length; repondues = 0; barre.classList.remove('fini');
    const bilan = document.getElementById('bilan-plus'); if (bilan) bilan.remove();
    const h = lire(CLE, []);
    message(h.length ? 'Content de vous revoir ! Votre meilleure note : ' + Math.max(...h) + ' / 20. À vous de jouer.'
                     : 'Bienvenue ! Prenez une feuille, respirez, et répondez à votre rythme.');
    placer(0); attente();
  }
  new MutationObserver(nouveauQCM).observe(conteneur, { childList: true });
  nouveauQCM();

  conteneur.addEventListener('change', e => {
    if (!e.target.matches('input[type=radio]') || barre.classList.contains('fini')) return;
    const carte = e.target.closest('.card');
    carte.querySelectorAll('.option').forEach(o => o.classList.toggle('choisie', o.contains(e.target)));
    carte.classList.add('repondue');
    const n = conteneur.querySelectorAll('input[type=radio]:checked').length;
    if (n > repondues) {
      repondues = n; placer(n);
      const k = total === 10 ? n : Math.max(1, Math.round(n / total * 10));
      const t = auHasard(PAS[k - 1]); message(t);
      if (A_VOIX_HAUTE.includes(k)) dire(t);
    }
    attente();
  });

  /* ---------- Bilan après validation ---------- */
  const validerOriginal = window.validerQCM;
  window.validerQCM = function () {
    const dejaFini = barre.classList.contains('fini');
    const r = validerOriginal.apply(this, arguments);
    const m = document.getElementById('score-affiche').textContent.match(/(\d+)\s*\/\s*20/);
    if (dejaFini || !m) return r;
    barre.classList.add('fini'); clearTimeout(minuterie);
    const note = +m[1], h = lire(CLE, []), avant = h[h.length - 1], record = h.length ? Math.max(...h) : null;
    ecrire(CLE, h.concat(note).slice(-20));
    const t = auHasard(note === 20 ? BILAN.parfait : note >= 16 ? BILAN.haut : note >= 10 ? BILAN.moyen : BILAN.bas);
    let suite = '';
    if (record !== null && note > record) suite = 'Nouveau record personnel : ' + note + ' / 20 !';
    else if (avant !== undefined && note > avant) suite = 'Vous gagnez ' + (note - avant) + ' points par rapport à votre dernier essai.';
    else if (record !== null) suite = 'Votre meilleure note reste ' + record + ' / 20. Vous pouvez la dépasser.';
    message(t);
    // Une note faible n'est jamais annoncée à voix haute.
    dire((note >= 10 ? 'Votre note est de ' + note + ' sur vingt. ' : '') + t + (suite.startsWith('Nouveau') ? ' Nouveau record personnel !' : ''));

    const b = document.createElement('div');
    b.id = 'bilan-plus';
    const passe = h.concat(note).slice(-8);
    b.innerHTML =
      '<svg class="anneau" viewBox="0 0 120 120" role="img" aria-label="' + note + ' sur 20"><circle cx="60" cy="60" r="50"/>' +
      '<circle class="arc" cx="60" cy="60" r="50" pathLength="100" style="--part:' + note * 5 + '"/>' +
      '<text x="60" y="66">' + note + '</text><text class="sur" x="60" y="84">sur 20</text></svg>' +
      '<div class="bilan-txt"><strong>' + t + '</strong>' + (suite ? '<p>' + suite + '</p>' : '') +
      (passe.length > 1 ? '<div class="histo" role="img" aria-label="Vos dernières notes : ' + passe.join(', ') + '">' +
        passe.map((v, i) => '<i class="' + (i === passe.length - 1 ? 'ici' : '') + '" style="height:' + Math.max(8, v * 5) + '%"><b>' + v + '</b></i>').join('') +
        '</div><small>Vos dernières notes, gardées sur cet appareil seulement</small>' : '') + '</div>';
    document.getElementById('resultat-box').prepend(b);
    if (note >= 16) confettis(note === 20 ? 170 : 100);
    return r;
  };

  function confettis(n) {
    if (calme) return;
    const c = document.createElement('canvas'); c.className = 'confettis'; c.setAttribute('aria-hidden', 'true');
    document.body.append(c); c.width = innerWidth; c.height = innerHeight;
    const g = c.getContext('2d'), signes = ['∫', '∑', 'π', '√', '∂', '∞', '+', '='], teintes = ['#c99c45', '#188675', '#347ba5', '#e6c477', '#d9694a'];
    const P = Array.from({ length: n }, () => ({ x: innerWidth * Math.random(), y: -30 - Math.random() * innerHeight * .6, v: 2.4 + Math.random() * 3, d: Math.random() * 6, s: auHasard(signes), c: auHasard(teintes), t: 15 + Math.random() * 17 }));
    const debut = performance.now();
    (function tombe(t) {
      const a = t - debut; g.clearRect(0, 0, c.width, c.height); g.globalAlpha = Math.max(0, Math.min(1, (5200 - a) / 1200));
      P.forEach(p => { p.y += p.v; p.x += Math.sin(p.y / 45 + p.d); g.save(); g.translate(p.x, p.y); g.rotate(Math.sin(p.y / 60 + p.d) * .8); g.font = '700 ' + p.t + 'px Georgia, serif'; g.fillStyle = p.c; g.fillText(p.s, 0, 0); g.restore(); });
      if (a < 5200) requestAnimationFrame(tombe); else c.remove();
    })(debut);
  }
})();
