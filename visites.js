/* Les visites du jour.
   Un total anonyme par jour (service Abacus), augmenté de un à la première ouverture de la page d'accueil
   sur un appareil. Le symbole Σ se remplit avec les visites ; il est complet à 100. */
(function () {
  var bloc = document.getElementById('visites');
  if (!bloc) return;
  var svg = document.getElementById('visites-sigma'), total = document.getElementById('visites-nombre'), mot = document.getElementById('visites-mot');
  var j = new Date(), deux = function (n) { return String(n).padStart(2, '0'); };
  var jour = j.getFullYear() + '-' + deux(j.getMonth() + 1) + '-' + deux(j.getDate());
  var BUT = 100, TRACE = [[270, 62], [270, 20], [30, 20], [160, 120], [30, 220], [270, 220], [270, 178]];

  function lire(c) { try { return localStorage.getItem(c); } catch (e) { return null; } }
  function ecrire(c, v) { try { localStorage.setItem(c, v); } catch (e) { /* stockage bloqué */ } }

  function el(nom, attrs) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', nom);
    for (var a in attrs) e.setAttribute(a, attrs[a]);
    return svg.appendChild(e);
  }
  var segments = [], longueur = 0, points = [], lignes = [], i;
  for (i = 1; i < TRACE.length; i++) {
    var d = Math.hypot(TRACE[i][0] - TRACE[i - 1][0], TRACE[i][1] - TRACE[i - 1][1]);
    segments.push({ a: TRACE[i - 1], b: TRACE[i], s: longueur, d: d });
    longueur += d;
  }
  for (i = 0; i < BUT; i++) {
    var s = longueur * i / (BUT - 0.99), g = segments.filter(function (q) { return s <= q.s + q.d; })[0] || segments[segments.length - 1], u = (s - g.s) / g.d;
    points.push({ x: g.a[0] + (g.b[0] - g.a[0]) * u, y: g.a[1] + (g.b[1] - g.a[1]) * u });
  }
  for (i = 1; i < BUT; i++) lignes.push(el('line', { 'class': 'visites-l', x1: points[i - 1].x, y1: points[i - 1].y, x2: points[i].x, y2: points[i].y }));
  points.forEach(function (p) { p.e = el('circle', { 'class': 'visites-p', cx: p.x, cy: p.y, r: 3.8 }); });

  var visites = 0, visible = false;
  function dessiner() {
    if (!visible) return;
    points.forEach(function (p, k) { p.e.style.setProperty('--d', k * 0.014 + 's'); p.e.classList.toggle('on', k < visites); });
    lignes.forEach(function (l, k) { l.style.setProperty('--d', k * 0.014 + 0.1 + 's'); l.classList.toggle('on', k + 1 < visites); });
  }
  function requete(action) {
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 8000);
    return fetch('https://abacus.jasoncameron.dev/' + action + '/prdrmehdaoui-courses/visiteurs-' + jour, { cache: 'no-store', signal: c.signal })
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
  var marque = 'visite-abacus-' + jour, deja = lire(marque) === '1';
  requete(deja ? 'get' : 'hit').then(function (n) {
    if (deja && !n) { deja = false; return requete('hit'); }
    return n;
  }).then(function (n) {
    if (!deja) ecrire(marque, '1');
    visites = n;
    total.textContent = n.toLocaleString('fr-FR');
    mot.textContent = n === 1 ? 'visite aujourd’hui' : 'visites aujourd’hui';
    dessiner();
  }).catch(function (e) {
    console.warn('Visites du jour :', e);
    mot.textContent = 'Compteur momentanément indisponible';
  });

  if ('IntersectionObserver' in window) {
    var o = new IntersectionObserver(function (v) {
      if (v.some(function (x) { return x.isIntersecting; })) { visible = true; o.disconnect(); dessiner(); }
    }, { threshold: 0.25 });
    o.observe(svg);
  } else visible = true;
})();
