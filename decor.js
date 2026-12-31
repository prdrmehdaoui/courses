/* =====================================================
   DÉCORS ANIMÉS DES MODULES ET DES QCM
   data-decor sur <body>        : décor de fond de la page
   <canvas data-scene="...">    : illustration animée
   Scènes : economie, gestion, numerique,
            fonction, integrale, surface, descente
===================================================== */
(function () {
  'use strict';
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sin = Math.sin, cos = Math.cos;

  function trait(g, couleur, largeur, n, f) {
    g.strokeStyle = couleur; g.lineWidth = largeur; g.beginPath();
    for (let i = 0; i <= n; i++) { const p = f(i / n); if (p) g.lineTo(p[0], p[1]); }
    g.stroke();
  }
  function point(g, x, y, r, couleur) {
    g.fillStyle = couleur; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  const adoucir = s => s < 0 ? 0 : s > 1 ? 1 : s * s * (3 - 2 * s);

  const SCENES = {

    /* Économie : courbes d'indifférence x·y = c et droite de budget.
       Le point glisse sur la contrainte jusqu'à la tangence (optimum). */
    economie(g, w, h, t, c) {
      const X = x => w * .08 + x * w * .84, Y = y => h * .9 - y * h * .8;
      trait(g, c.fin, 1.2, 1, s => [X(s), Y(0)]);
      trait(g, c.fin, 1.2, 1, s => [X(0), Y(s)]);
      for (let k = 1; k <= 7; k++) {
        const v = k * .045;
        trait(g, c.fin, 1.1, 60, s => { const x = v + s * (1 - v); return [X(x), Y(v / x)]; });
      }
      trait(g, c.clair, 2.2, 1, s => [X(s * .9), Y(.9 - s * .9)]);
      const T = t % 9, a = adoucir(T / 5.5), cote = Math.floor(t / 9) % 2 ? 1 : -1;
      const x = .45 + cote * .36 * (1 - a) * cos(a * 5), y = .9 - x, v = x * y;
      trait(g, c.fort, 2.6, 70, s => { const u = v + s * (1 - v); return [X(u), Y(v / u)]; });
      if (a > .985) point(g, X(x), Y(y), 13 + 4 * sin(t * 4), c.halo);
      point(g, X(x), Y(y), 6, c.clair);
    },

    /* Gestion : résolution d'un système linéaire par opérations sur les lignes. */
    gestion: (function () {
      const etapes = [
        [[1, 2, 1, 8], [2, 5, 3, 19], [1, 3, 3, 14]],
        [[1, 2, 1, 8], [0, 1, 1, 3], [1, 3, 3, 14]],
        [[1, 2, 1, 8], [0, 1, 1, 3], [0, 1, 2, 6]],
        [[1, 2, 1, 8], [0, 1, 1, 3], [0, 0, 1, 3]],
        [[1, 2, 1, 8], [0, 1, 0, 0], [0, 0, 1, 3]],
        [[1, 2, 0, 5], [0, 1, 0, 0], [0, 0, 1, 3]],
        [[1, 0, 0, 5], [0, 1, 0, 0], [0, 0, 1, 3]]
      ], lignes = [-1, 1, 2, 2, 1, 0, 0];
      return function (g, w, h, t, c) {
        const T = t / 1.7 % (etapes.length + 2), k = Math.min(etapes.length - 1, Math.floor(T));
        const M = etapes[k], avant = etapes[Math.max(0, k - 1)], s = adoucir((T - k) * 2.4), fini = k === etapes.length - 1;
        const u = Math.min(w * .19, h * .25), x0 = w / 2 - u * 1.62, y0 = h / 2 - u;
        g.textAlign = 'center'; g.textBaseline = 'middle';
        if (lignes[k] >= 0 && !(fini && s >= 1)) {
          g.fillStyle = c.halo; g.fillRect(x0 - u * .5, y0 + lignes[k] * u - u * .42, u * 4.2, u * .84);
        }
        for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
          const change = M[i][j] !== avant[i][j], x = x0 + j * u + (j === 3 ? u * .25 : 0), y = y0 + i * u;
          g.globalAlpha = change ? .25 + .75 * s : 1;
          g.font = '700 ' + u * (.44 + (change ? .12 * (1 - s) : 0)) + 'px Georgia, serif';
          g.fillStyle = j === 3 ? c.clair : i === j ? c.fort : M[i][j] === 0 ? c.fin : c.moyen;
          g.fillText(change && s < .3 ? avant[i][j] : M[i][j], x, y);
        }
        g.globalAlpha = 1;
        const L = x0 - u * .58, R = x0 + u * 3.75, H = y0 - u * .55, B = y0 + u * 2.55;
        g.strokeStyle = c.fort; g.lineWidth = 2.4;
        g.beginPath(); g.moveTo(L + 10, H); g.lineTo(L, H); g.lineTo(L, B); g.lineTo(L + 10, B);
        g.moveTo(R - 10, H); g.lineTo(R, H); g.lineTo(R, B); g.lineTo(R - 10, B); g.stroke();
        trait(g, c.fin, 1.2, 1, z => [x0 + u * 2.63, H + z * (B - H)]);
      };
    })(),

    /* Analyse numérique : une méthode itérative converge vers la solution de Ax = b. */
    numerique(g, w, h, t, c) {
      const a = 1, b = 5, X = x => w * .5 + x * w * .3, Y = y => h * .5 - y * h * .36;
      for (let k = 1; k <= 7; k++) {
        const r = k * .21;
        trait(g, c.fin, 1.1, 80, s => [X(r * cos(6.2832 * s) * 1.12), Y(r * sin(6.2832 * s) * .5)]);
      }
      let x = -1.35, y = .52; const P = [[x, y]];
      for (let i = 0; i < 14; i++) {
        const gx = a * x, gy = b * y, p = (gx * gx + gy * gy) / (a * gx * gx + b * gy * gy);
        x -= p * gx; y -= p * gy; P.push([x, y]);
      }
      const T = Math.min(14, t * 1.5 % 19), n = Math.floor(T), s = adoucir(T - n);
      g.strokeStyle = c.fort; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath();
      for (let i = 0; i <= n; i++) g.lineTo(X(P[i][0]), Y(P[i][1]));
      let q = P[n];
      if (n < 14) { q = [P[n][0] + (P[n + 1][0] - P[n][0]) * s, P[n][1] + (P[n + 1][1] - P[n][1]) * s]; g.lineTo(X(q[0]), Y(q[1])); }
      g.stroke();
      for (let i = 0; i <= n; i++) point(g, X(P[i][0]), Y(P[i][1]), 3, c.fort);
      point(g, X(0), Y(0), 9 + 3 * sin(t * 3), c.halo);
      point(g, X(q[0]), Y(q[1]), 5.5, c.clair);
    },

    /* Chapitre : fonction d'une variable et sa tangente. */
    fonction(g, w, h, t, c) {
      const f = x => .5 + .3 * sin(x * 6.4 - .6) * (1 - .35 * x), d = x => (f(x + .001) - f(x - .001)) / .002;
      const X = x => w * .05 + x * w * .9, Y = y => h * .92 - y * h * .84;
      trait(g, c.fin, 1, 1, s => [X(s), Y(.02)]); trait(g, c.fin, 1, 1, s => [X(.02), Y(s)]);
      trait(g, c.fort, 2.4, 80, s => [X(s), Y(f(s))]);
      const x = .5 + .42 * sin(t * .55), m = d(x);
      trait(g, c.clair, 1.6, 1, s => { const u = (s - .5) * .34 / Math.sqrt(1 + m * m * .3); return [X(x + u), Y(f(x) + m * u)]; });
      point(g, X(x), Y(f(x)), 4.5, c.clair);
    },

    /* Chapitre : l'aire sous la courbe, approchée par des rectangles de plus en plus fins. */
    integrale(g, w, h, t, c) {
      const f = x => .32 + .42 * sin(x * 3) + .1 * sin(x * 9), X = x => w * .05 + x * w * .9, Y = y => h * .92 - y * h * .9;
      const n = [4, 7, 12, 20, 36, 70][Math.floor(t / 1.5) % 6];
      for (let i = 0; i < n; i++) {
        const x = i / n, y = Math.max(0, f((i + .5) / n));
        g.fillStyle = c.halo; g.fillRect(X(x), Y(y), w * .9 / n, Y(0) - Y(y));
        if (n < 37) { g.strokeStyle = c.fin; g.lineWidth = 1; g.strokeRect(X(x), Y(y), w * .9 / n, Y(0) - Y(y)); }
      }
      trait(g, c.fin, 1, 1, s => [X(s), Y(0)]);
      trait(g, c.fort, 2.4, 80, s => [X(s), Y(f(s))]);
    },

    /* Chapitre : surface z = f(x, y) qui tourne lentement. */
    surface(g, w, h, t, c) { maille(g, w, h, t, c, (x, y) => .55 * sin(2.4 * x) * cos(2.2 * y)); },

    /* Chapitre : optimisation, un point descend vers le minimum. */
    descente(g, w, h, t, c) {
      const f = (x, y) => .55 * (x * x + y * y) - .5, P = maille(g, w, h, t, c, f);
      const T = t % 7, r = 1.05 * Math.exp(-T * .75), a = T * 2.2, q = P(r * cos(a), r * sin(a));
      if (T > 5) point(g, q[0], q[1], 9 + 3 * sin(t * 5), c.halo);
      point(g, q[0], q[1], 5, c.clair);
    }
  };

  function maille(g, w, h, t, c, f) {
    const a = t * .16, A = cos(a), B = sin(a), e = Math.min(w * .3, h * .52);
    const P = (x, y) => { const u = x * A - y * B, v = x * B + y * A; return [w / 2 + u * e, h * .5 + v * e * .42 - f(x, y) * e * .62]; };
    for (let i = -6; i <= 6; i++) {
      trait(g, i % 3 ? c.fin : c.fort, i % 3 ? 1 : 1.5, 26, s => P(i / 6, s * 2 - 1));
      trait(g, i % 3 ? c.fin : c.fort, i % 3 ? 1 : 1.5, 26, s => P(s * 2 - 1, i / 6));
    }
    return P;
  }

  /* Couleurs : sur fond foncé (illustrations) ou sur le fond de la page. */
  const FONCE = { fin: 'rgba(200,220,238,.3)', moyen: 'rgba(230,238,246,.85)', fort: '#e6c477', clair: '#ffffff', halo: 'rgba(230,196,119,.26)' };
  const PAGE = {
    economie: { fin: 'rgba(36,84,118,.2)', moyen: 'rgba(36,84,118,.3)', fort: 'rgba(201,156,69,.6)', clair: 'rgba(36,84,118,.42)', halo: 'rgba(201,156,69,.18)' },
    gestion: { fin: 'rgba(24,134,117,.2)', moyen: 'rgba(24,134,117,.3)', fort: 'rgba(201,156,69,.6)', clair: 'rgba(24,134,117,.45)', halo: 'rgba(201,156,69,.16)' },
    numerique: { fin: 'rgba(52,123,165,.24)', moyen: 'rgba(52,123,165,.3)', fort: 'rgba(201,156,69,.62)', clair: 'rgba(23,54,83,.45)', halo: 'rgba(201,156,69,.18)' }
  };
  const PAGE_SOMBRE = { fin: 'rgba(150,185,215,.17)', moyen: 'rgba(150,185,215,.26)', fort: 'rgba(216,182,107,.5)', clair: 'rgba(215,232,247,.42)', halo: 'rgba(216,182,107,.14)' };

  /* Les raccourcis créés par script.js se placent sous le bandeau illustré. */
  document.querySelectorAll('.module-scene .module-shortcuts').forEach(r => r.closest('.module-scene').after(r));

  const zones = [];
  function ajouter(toile, dessin, visibleParDefaut) {
    const z = { toile, dessin, visible: visibleParDefaut, w: 0, h: 0 };
    z.taille = function () {
      const d = Math.min(devicePixelRatio || 1, 1.75), w = toile.clientWidth, h = toile.clientHeight;
      if (!w || !h || (w === z.w && h === z.h)) return;
      z.w = w; z.h = h; toile.width = w * d; toile.height = h * d;
      z.g = toile.getContext('2d'); z.g.setTransform(d, 0, 0, d, 0, 0); z.rendu(z.dernier || 5);
    };
    z.rendu = function (t) { if (!z.g) return; z.dernier = t; z.g.clearRect(0, 0, z.w, z.h); z.dessin(z.g, z.w, z.h, t); };
    zones.push(z); z.taille();
    if (!visibleParDefaut) {
      if ('IntersectionObserver' in window) new IntersectionObserver(e => { z.visible = e[e.length - 1].isIntersecting; }).observe(toile);
      else z.visible = true;
    }
  }

  document.querySelectorAll('canvas[data-scene]').forEach(toile => {
    const scene = SCENES[toile.dataset.scene];
    if (scene) ajouter(toile, (g, w, h, t) => scene(g, w, h, t, FONCE), false);
  });

  /* Décor de page : la même scène, discrète, de part et d'autre du contenu. */
  const nom = document.body.dataset.decor;
  if (SCENES[nom]) {
    const fond = document.createElement('canvas');
    fond.className = 'decor-fond'; fond.setAttribute('aria-hidden', 'true');
    document.body.prepend(fond);
    ajouter(fond, (g, w, h, t) => {
      const c = document.documentElement.dataset.theme === 'dark' ? PAGE_SOMBRE : PAGE[nom];
      const marge = (w - 950) / 2, m = marge > 170 ? marge : w * .8, H = Math.min(m * 1.05, h * .46);
      const cadre = (x, y, s, dt) => { g.save(); g.translate(x, y); s(g, m, H, t + dt, c); g.restore(); };
      if (marge > 170) {
        const autres = { economie: ['economie', 'surface', 'integrale', 'descente'], gestion: ['gestion', 'fonction', 'integrale', 'gestion'], numerique: ['numerique', 'gestion', 'descente', 'numerique'] }[nom];
        cadre(0, h * .05, SCENES[autres[0]], 0); cadre(w - m, h * .05, SCENES[autres[1]], 3);
        cadre(0, h * .53, SCENES[autres[2]], 2); cadre(w - m, h * .53, SCENES[autres[3]], 6);
      } else { cadre(w * .1, h * .3, SCENES[nom], 0); }
    }, true);
  }

  addEventListener('resize', () => zones.forEach(z => z.taille()));
  document.addEventListener('visibilitychange', () => { precedent = 0; });
  let precedent = 0;
  if (!calme) (function boucle(ms) {
    requestAnimationFrame(boucle);
    if (document.hidden || ms - precedent < 32) return;
    precedent = ms;
    zones.forEach(z => { if (z.visible) z.rendu(ms / 1000 + 1); });
  })(0);
})();
