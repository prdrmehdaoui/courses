/* Le ciel de la promotion.
   Deux compteurs anonymes par jour (service Abacus) : les visites et les étudiants qui déclarent avoir travaillé. */
(function () {
  var bloc = document.getElementById('ciel');
  if (!bloc) return;
  var $ = function (id) { return document.getElementById(id); };
  var svg = $('ciel-dessin'), boutons = [].slice.call(bloc.querySelectorAll('.ciel-boutons button'));
  var j = new Date(), deux = function (n) { return String(n).padStart(2, '0'); };
  var jour = j.getFullYear() + '-' + deux(j.getMonth() + 1) + '-' + deux(j.getDate());
  var BUT = 100;

  // Une figure différente chaque jour (lignes brisées dans un cadre 640 × 270).
  var FIGURES = [
    { nom: 'la toque', fini: 'complète', l: [[[320, 25], [530, 100], [320, 175], [110, 100], [320, 25]], [[200, 133], [200, 200], [255, 229], [320, 237], [385, 229], [440, 200], [440, 133]], [[320, 100], [490, 125], [490, 215]]] },
    { nom: 'le livre', fini: 'complet', l: [[[320, 70], [265, 45], [195, 38], [110, 52], [110, 205], [195, 191], [265, 200], [320, 228], [375, 200], [445, 191], [530, 205], [530, 52], [445, 38], [375, 45], [320, 70], [320, 228]], [[150, 95], [210, 87], [275, 98]], [[150, 140], [210, 132], [275, 143]], [[365, 98], [430, 87], [490, 95]], [[365, 143], [430, 132], [490, 140]]] },
    { nom: 'la courbe', fini: 'complète', l: [[[120, 25], [120, 235], [540, 235]], [[105, 45], [120, 25], [135, 45]], [[520, 220], [540, 235], [520, 250]], [[120, 215], [190, 208], [250, 192], [305, 165], [350, 132], [390, 95], [430, 62], [470, 42], [525, 30]], [[390, 95], [390, 235]]] },
    { nom: 'le symbole Σ', fini: 'complet', l: [[[450, 75], [450, 30], [190, 30], [330, 132], [190, 235], [450, 235], [450, 190]]] }
  ];
  var figure = FIGURES[Math.floor(Date.UTC(j.getFullYear(), j.getMonth(), j.getDate()) / 864e5) % FIGURES.length];

  function lire(c) { try { return localStorage.getItem(c); } catch (e) { return null; } }
  function ecrire(c, v) { try { localStorage.setItem(c, v); } catch (e) { /* stockage bloqué */ } }

  /* ---------- Dessin ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function el(parent, nom, attrs) {
    var e = document.createElementNS(NS, nom);
    for (var a in attrs) e.setAttribute(a, attrs[a]);
    return parent.appendChild(e);
  }
  var segments = [], longueur = 0;
  figure.l.forEach(function (p, k) {
    for (var i = 1; i < p.length; i++) {
      var d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
      segments.push({ k: k, a: p[i - 1], b: p[i], s: longueur, d: d });
      longueur += d;
    }
  });
  var loin = el(svg, 'g', {}), dessin = el(svg, 'g', { 'class': 'ciel-figure' });
  var points = [], lignes = [], i;
  for (i = 0; i < BUT; i++) {
    var s = longueur * i / (BUT - 0.99), g = segments.filter(function (q) { return s <= q.s + q.d; })[0] || segments[segments.length - 1], u = (s - g.s) / g.d;
    points.push({ k: g.k, x: g.a[0] + (g.b[0] - g.a[0]) * u, y: g.a[1] + (g.b[1] - g.a[1]) * u, rang: (i * 37 + 11) % BUT });
  }
  for (i = 1; i < BUT; i++) if (points[i].k === points[i - 1].k)
    lignes.push({ r: Math.max(points[i].rang, points[i - 1].rang), e: el(dessin, 'line', { 'class': 'ciel-l', x1: points[i - 1].x, y1: points[i - 1].y, x2: points[i].x, y2: points[i].y }) });
  points.forEach(function (p) { p.e = el(dessin, 'circle', { 'class': 'ciel-e', cx: p.x, cy: p.y, r: 3.6 }); });
  // Au-delà de 100 visites, les étoiles suivantes remplissent le fond du ciel.
  for (i = 0; i < 100; i++) {
    var x = 12 + (i * 0.618034 % 1) * 616, y = 8 + (i * 0.754878 % 1) * 254;
    points.push({ x: x, y: y, rang: BUT + i, e: el(loin, 'circle', { 'class': 'ciel-e loin', cx: x, cy: y, r: 3 }) });
  }
  var parRang = {};
  points.forEach(function (p) { parRang[p.rang] = p; });
  var moi = el(svg, 'g', { 'class': 'ciel-moi' });
  el(moi, 'circle', { 'class': 'ciel-moi-halo', r: 13 });
  var halo = moi.firstChild, corps = el(moi, 'path', { 'class': 'ciel-moi-corps', d: 'M0-9 2.4-3.1 8.6-2.8 3.8 1.2 5.3 7.3 0 3.9-5.3 7.3-3.8 1.2-8.6-2.8-2.4-3.1Z' });

  var visites = 0, travail = null, rang = 0, visible = false;
  var faits = (lire('ciel-faits-' + jour) || '').split(',').filter(Boolean);

  function dessiner() {
    if (!visible) return;
    var actifs = Math.min(travail || 0, visites);
    points.forEach(function (p) {
      p.e.style.setProperty('--d', (Math.min(p.rang, 140) * 0.018) + 's');
      p.e.classList.toggle('on', p.rang < visites);
      p.e.classList.toggle('fort', p.rang < actifs);
    });
    lignes.forEach(function (l) {
      l.e.style.setProperty('--d', (l.r * 0.018 + 0.3) + 's');
      l.e.classList.toggle('on', l.r < visites);
    });
    if (rang) {
      var p = parRang[(rang - 1) % 200];
      moi.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ')');
      moi.classList.add('on');
    }
    corps.style.transform = 'scale(' + (1 + 0.45 * faits.length) + ')';
    halo.setAttribute('r', 13 + 5 * faits.length);
    bloc.classList.toggle('complet', visites >= BUT);
  }
  function nb(n) { return n.toLocaleString('fr-FR'); }
  function textes() {
    if (visites) {
      $('ciel-nombre').textContent = nb(visites);
      $('ciel-mot').textContent = visites === 1 ? 'visite aujourd’hui' : 'visites aujourd’hui';
      var numero = Number(lire('ciel-rang-' + jour));
      $('ciel-rang').textContent = !numero ? 'Votre étoile brille déjà dans le ciel du jour' : numero === 1 ? 'Vous avez allumé la première étoile du jour !' : 'Vous avez allumé la ' + nb(numero) + 'e étoile du jour';
      var reste = BUT - visites, nom = figure.nom;
      $('ciel-reste').textContent = reste > 0
        ? 'Encore ' + reste + (reste > 1 ? ' étoiles' : ' étoile') + ' et ' + nom + ' sera ' + figure.fini + '. Chacun fait sa part.'
        : nom.charAt(0).toUpperCase() + nom.slice(1) + ' est ' + figure.fini + ' : bravo à tous ! Chaque nouvelle visite illumine le ciel.';
      svg.setAttribute('aria-label', 'Ciel étoilé : ' + visites + ' étoiles allumées aujourd’hui');
    }
    var fait = faits.length > 0, t = travail || 0;
    bloc.classList.toggle('fait', fait);
    boutons.forEach(function (b) { b.setAttribute('aria-pressed', faits.indexOf(b.dataset.activite) >= 0 ? 'true' : 'false'); });
    $('ciel-appel').textContent = fait ? 'Votre travail d’aujourd’hui' : 'Cliquez ici si vous avez travaillé aujourd’hui';
    $('ciel-bilan').textContent = faits.length === 3 ? 'Cours, TD et QCM : journée complète, bravo !'
      : fait ? 'Bravo, vous avez fait votre part !'
      : t >= 5 ? nb(t) + ' étudiants ont déjà travaillé aujourd’hui' : 'Soyez parmi les premiers à travailler aujourd’hui';
    $('ciel-suite').textContent = !fait ? 'Et vous ? Faites grandir votre étoile.'
      : t >= 5 ? 'Vous êtes ' + nb(t) + ' à avoir travaillé aujourd’hui.' : 'Votre étoile a grandi. Vous montrez le chemin aux autres.';
  }
  function maj() { textes(); dessiner(); }

  /* ---------- Compteurs ---------- */
  function requete(action, cle) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 8000);
    return fetch('https://abacus.jasoncameron.dev/' + action + '/prdrmehdaoui-courses/' + cle + '-' + jour, { cache: 'no-store', signal: c.signal })
      .then(function (r) {
        if (action === 'get' && r.status === 404) return 0;
        if (!r.ok) throw new Error('Erreur HTTP ' + r.status);
        return r.json().then(function (d) {
          var n = Number(d.value);
          if (!Number.isFinite(n) || n < 0) throw new Error('Valeur invalide');
          return n;
        });
      }).finally(function () { clearTimeout(t); });
  }
  function compterVisite() {
    var marque = 'visite-abacus-' + jour, deja = lire(marque) === '1';
    return requete(deja ? 'get' : 'hit', 'visiteurs').then(function (n) {
      if (deja && !n) { deja = false; return requete('hit', 'visiteurs'); }
      return n;
    }).then(function (n) {
      if (!deja) { ecrire(marque, '1'); ecrire('ciel-rang-' + jour, n); }
      visites = n;
      rang = Number(lire('ciel-rang-' + jour)) || n;
    });
  }
  var envoi = false;
  function compterTravail() {
    var marque = 'ciel-travail-' + jour;
    if (envoi) return Promise.resolve();
    var nouveau = faits.length > 0 && lire(marque) !== '1';
    envoi = nouveau;
    return requete(nouveau ? 'hit' : 'get', 'travail').then(function (n) {
      if (nouveau) ecrire(marque, '1');
      travail = Math.max(travail || 0, n);
    }).finally(function () { if (nouveau) envoi = false; });
  }
  function panne(e) { console.warn('Ciel de la promotion :', e); }

  boutons.forEach(function (b) {
    b.addEventListener('click', function () {
      if (faits.indexOf(b.dataset.activite) >= 0) return;
      faits.push(b.dataset.activite);
      ecrire('ciel-faits-' + jour, faits.join(','));
      maj();
      if (faits.length === 1) compterTravail().catch(panne).then(maj);
    });
  });

  textes();
  compterVisite().catch(function (e) {
    panne(e);
    $('ciel-rang').textContent = 'Bienvenue sous le ciel de la promotion';
    $('ciel-reste').textContent = 'Le compteur est momentanément indisponible.';
  }).then(maj);
  compterTravail().catch(panne).then(maj);

  // Les étoiles s'allument quand le ciel arrive à l'écran.
  if ('IntersectionObserver' in window) {
    var o = new IntersectionObserver(function (v) {
      if (v.some(function (x) { return x.isIntersecting; })) { visible = true; o.disconnect(); dessiner(); }
    }, { threshold: 0.25 });
    o.observe(svg);
  } else visible = true;
})();
