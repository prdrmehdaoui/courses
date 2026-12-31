/* =====================================================
   DÉCORS ANIMÉS DES MODULES ET DES QCM
   data-decor sur <body>        : décor de fond de la page
   <canvas data-scene="...">    : illustration animée
   Scènes : economie, gestion, numerique,
            fonction, integrale, surface, descente,
            vecteurs, matrice, statistique, population,
            batons, classes, forme, regression, indices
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
    },

    /* Mathématiques 2 : le vecteur w = a·u + b·v, construit bout à bout. */
    vecteurs(g, w, h, t, c) {
      const e = Math.min(w * .105, h * .16), O = [w * .28, h * .76], P = (x, y) => [O[0] + x * e, O[1] - y * e];
      const u = [1.5, .35], v = [.35, 1.25], a = 1.75 + 1.05 * sin(t * .5), b = 1.6 + 1.0 * sin(t * .73 + 1);
      for (let k = -2; k <= 5; k++) {
        trait(g, c.fin, 1, 1, s => P(k * u[0] + (s * 7 - 2) * v[0], k * u[1] + (s * 7 - 2) * v[1]));
        trait(g, c.fin, 1, 1, s => P(k * v[0] + (s * 7 - 2) * u[0], k * v[1] + (s * 7 - 2) * u[1]));
      }
      const A = P(a * u[0], a * u[1]), B = P(b * v[0], b * v[1]), W = P(a * u[0] + b * v[0], a * u[1] + b * v[1]);
      g.fillStyle = c.halo; g.beginPath(); [O, A, W, B].forEach(p => g.lineTo(p[0], p[1])); g.fill();
      fleche(g, O, A, c.moyen, 2.2); fleche(g, O, B, c.moyen, 2.2);
      trait(g, c.moyen, 1.2, 1, s => s ? W : A); trait(g, c.moyen, 1.2, 1, s => s ? W : B);
      fleche(g, O, W, c.fort, 3.2); point(g, O[0], O[1], 4, c.clair);
    },

    /* Chapitre : une matrice transforme le carré unité ; l'aire obtenue est le déterminant. */
    matrice(g, w, h, t, c) {
      const e = Math.min(w * .16, h * .3), T = t % 8, s = adoucir(T < 5 ? T / 2.6 : (8 - T) / 1.6);
      const m = [[1 + .75 * s, .55 * s], [.3 * s, 1 + .25 * s]], O = [w / 2 - e * .8, h * .8];
      const P = (x, y) => [O[0] + (m[0][0] * x + m[0][1] * y) * e, O[1] - (m[1][0] * x + m[1][1] * y) * e];
      for (let k = -4; k <= 6; k++) {
        trait(g, c.fin, 1, 1, z => P(k / 2, z * 5 - 2)); trait(g, c.fin, 1, 1, z => P(z * 5 - 2, k / 2));
      }
      g.fillStyle = c.halo; g.beginPath(); [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(p => g.lineTo(...P(...p))); g.fill();
      trait(g, c.clair, 1.4, 1, z => z ? P(1, 1) : P(1, 0)); trait(g, c.clair, 1.4, 1, z => z ? P(1, 1) : P(0, 1));
      fleche(g, P(0, 0), P(1, 0), c.fort, 2.8); fleche(g, P(0, 0), P(0, 1), c.fort, 2.8);
    },

    /* Statistique : les observations tombent une à une et forment une distribution. */
    statistique(g, w, h, t, c) {
      const N = [1, 2, 4, 6, 7, 6, 4, 2, 1], total = 33, u = Math.min(w * .085, h * .098), T = t * 3 % (total + 12);
      const x0 = w / 2 - 4 * u, y0 = h * .86, n = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      trait(g, c.moyen, 1.6, 1, s => [x0 - u + s * 10 * u, y0 + u * .55]);
      for (let i = 0, k = 0; k < total; i++) {
        const j = (i * 5 + 4) % 9; if (n[j] >= N[j]) continue;
        const haut = n[j]++, s = T - k++; if (s < 0) break;
        const y = y0 - haut * u, z = Math.min(1, s / 1.6), Yb = -u + (y + u) * z * z;
        point(g, x0 + j * u, Yb, u * .38, z < 1 ? c.clair : c.fort);
      }
      const f = adoucir((T - total - 1) / 3);
      if (f > 0) trait(g, c.clair, 2.4, 60, s => { const x = -5 + 10 * s * f; return [x0 + 4 * u + x * u, y0 + u * .4 - 7.2 * u * Math.exp(-x * x / 6.4)]; });
    },

    /* Chapitre : une population dont les individus se rangent par modalité. */
    population(g, w, h, t, c) {
      const T = t % 9, s = adoucir(T < 6 ? (T - 1.2) / 2.2 : (9 - T) / 1.8), C = [c.fort, c.clair, c.moyen], q = Math.min(w, h * 1.6);
      for (let i = 0; i < 27; i++) {
        const a = i * 2.4, r = Math.sqrt(i / 27) * .34 * h, k = i % 3, l = Math.floor(i / 3);
        const x1 = w / 2 + r * 1.7 * cos(a + t * .08), y1 = h / 2 + r * 1.15 * sin(a + t * .08);
        const x2 = w / 2 + (k - 1) * q * .28 + (l % 3 - 1) * q * .062, y2 = h / 2 + (Math.floor(l / 3) - 1) * q * .075;
        point(g, x1 + (x2 - x1) * s, y1 + (y2 - y1) * s, q * .021, C[k]);
      }
      g.globalAlpha = s; g.strokeStyle = c.fin; g.lineWidth = 1.4;
      for (let k = -1; k < 2; k++) g.strokeRect(w / 2 + k * q * .28 - q * .115, h / 2 - q * .13, q * .23, q * .26);
      g.globalAlpha = 1;
    },

    /* Chapitre : diagramme en bâtons et moyenne, point d'équilibre de la série. */
    batons(g, w, h, t, c) {
      const X = i => w * .16 + i * w * .136, y0 = h * .84; let S = 0, M = 0;
      trait(g, c.moyen, 1.4, 1, s => [w * .07 + s * w * .86, y0]);
      for (let i = 0; i < 6; i++) {
        const n = .42 + .3 * sin(t * .6 + i * 1.15) + .12 * sin(t * .37 + i * 2.6), y = y0 - n * h * .82;
        S += n; M += n * i;
        trait(g, c.fort, 4, 1, s => [X(i), s ? y : y0]); point(g, X(i), y, 5, c.fort);
      }
      const x = X(M / S);
      trait(g, c.clair, 1.4, 1, s => [x, s ? h * .1 : y0]);
      g.fillStyle = c.clair; g.beginPath(); g.moveTo(x, y0 + 3); g.lineTo(x - 7, y0 + 14); g.lineTo(x + 7, y0 + 14); g.fill();
    },

    /* Chapitre : histogramme, les classes s'affinent ; les données ne changent pas. */
    classes(g, w, h, t, c) {
      const f = x => .95 * Math.exp(-Math.pow((x - .42) / .2, 2)) + .22 * Math.exp(-Math.pow((x - .78) / .1, 2));
      const X = x => w * .07 + x * w * .86, y0 = h * .86, n = [5, 8, 12, 18][Math.floor(t / 2.2) % 4], s = adoucir(t % 2.2 * 1.8);
      for (let i = 0; i < n; i++) {
        const y = y0 - f((i + .5) / n) * h * .74 * (.55 + .45 * s);
        g.fillStyle = c.halo; g.fillRect(X(i / n), y, w * .86 / n, y0 - y);
        g.strokeStyle = c.fort; g.lineWidth = 1.5; g.strokeRect(X(i / n), y, w * .86 / n, y0 - y);
      }
      trait(g, c.clair, 1.8, 80, z => [X(z), y0 - f(z) * h * .74]);
    },

    /* Chapitre : la distribution se penche, le diagramme en boîte suit ses quartiles. */
    forme(g, w, h, t, c) {
      const a = 3.6 + 1.9 * sin(t * .6), b = 7.2 - a, X = x => w * .07 + x * w * .86, y0 = h * .64, n = 90, D = [];
      let S = 0, m = 0;
      for (let i = 0; i <= n; i++) { const x = i / n, d = Math.pow(x, a - 1) * Math.pow(1 - x, b - 1); D.push(d); S += d; m = Math.max(m, d); }
      const Q = p => { let r = 0; for (let i = 0; i <= n; i++) { r += D[i]; if (r >= p * S) return i / n - (r - p * S) / D[i] / n; } return 1; };
      const q = [Q(.02), Q(.25), Q(.5), Q(.75), Q(.98)].map(X), y = h * .82, k = h * .075;
      trait(g, c.fin, 1.2, 1, s => [X(s), y0]);
      g.fillStyle = c.halo; g.beginPath(); g.moveTo(X(0), y0); D.forEach((d, i) => g.lineTo(X(i / n), y0 - d / m * h * .5)); g.lineTo(X(1), y0); g.fill();
      trait(g, c.fort, 2.4, n, s => [X(s), y0 - D[Math.round(s * n)] / m * h * .5]);
      trait(g, c.clair, 1.6, 1, s => [s ? q[1] : q[0], y]); trait(g, c.clair, 1.6, 1, s => [s ? q[4] : q[3], y]);
      g.strokeStyle = c.clair; g.lineWidth = 1.8; g.strokeRect(q[1], y - k, q[3] - q[1], 2 * k);
      trait(g, c.fort, 2.8, 1, s => [q[2], s ? y + k : y - k]);
    },

    /* Chapitre : la droite pivote autour du point moyen jusqu'aux moindres carrés. */
    regression(g, w, h, t, c) {
      const P = [[.06, .2], [.14, .34], [.22, .22], [.3, .42], [.38, .36], [.47, .55], [.55, .44], [.64, .68], [.72, .58], [.81, .8], [.9, .74]];
      const X = x => w * .07 + x * w * .86, Y = y => h * .92 - y * h * .84, n = P.length;
      let mx = 0, my = 0, xy = 0, xx = 0; P.forEach(p => { mx += p[0] / n; my += p[1] / n; });
      P.forEach(p => { xy += (p[0] - mx) * (p[1] - my); xx += (p[0] - mx) * (p[0] - mx); });
      const T = t % 9, a = xy / xx - .95 * Math.exp(-T * .7) * cos(T * 2.1), d = x => my + a * (x - mx);
      trait(g, c.fin, 1.2, 1, s => [X(s), Y(0)]); trait(g, c.fin, 1.2, 1, s => [X(0), Y(s)]);
      P.forEach(p => trait(g, c.moyen, 1.1, 1, s => [X(p[0]), Y(s ? d(p[0]) : p[1])]));
      trait(g, c.clair, 2.4, 1, s => [X(s * .98), Y(d(s * .98))]);
      P.forEach(p => point(g, X(p[0]), Y(p[1]), 4.2, c.fort));
      point(g, X(mx), Y(my), 5.5, c.clair);
    },

    /* Analyse Numérique : le polynôme d'interpolation passe par tous les nœuds. */
    interpolation(g, w, h, t, c) {
      const X = [.04, .27, .5, .73, .96], V = X.map((_, i) => .5 + .27 * sin(t * .55 + i * 2.1)), n = X.length;
      const P = x => { let s = 0; for (let i = 0; i < n; i++) { let l = V[i]; for (let j = 0; j < n; j++) if (j !== i) l *= (x - X[j]) / (X[i] - X[j]); s += l; } return s; };
      const px = x => w * .06 + x * w * .88, py = y => h * .92 - y * h * .84;
      trait(g, c.fin, 1.2, 1, s => [px(s), py(0)]); trait(g, c.fin, 1.2, 1, s => [px(0), py(s)]);
      X.forEach((x, i) => trait(g, c.fin, 1.2, 1, s => [px(x), py(s * V[i])]));
      trait(g, c.fort, 2.6, 90, s => { const x = X[0] + s * (X[n - 1] - X[0]); return [px(x), py(P(x))]; });
      X.forEach((x, i) => point(g, px(x), py(V[i]), 5, c.clair));
    },

    /* Chapitre : un indice, base 100, suivi période après période. */
    indices(g, w, h, t, c) {
      const V = [100, 104, 102, 109, 115, 112, 121, 128], X = i => w * .09 + i * w * .11, Y = v => h * .8 - (v - 100) * h * .021;
      const T = Math.min(7, t * 1.1 % 11), k = Math.floor(T), s = T - k, v = k < 7 ? V[k] + (V[k + 1] - V[k]) * s : V[7];
      g.setLineDash([5, 5]); trait(g, c.moyen, 1.2, 1, z => [X(0) + z * w * .82, Y(100)]); g.setLineDash([]);
      g.strokeStyle = c.fort; g.lineWidth = 2.6; g.lineJoin = 'round'; g.beginPath();
      for (let i = 0; i <= k; i++) g.lineTo(X(i), Y(V[i]));
      g.lineTo(X(T), Y(v)); g.stroke();
      for (let i = 0; i <= k; i++) point(g, X(i), Y(V[i]), 3.4, c.fort);
      point(g, X(T), Y(v), 5.5, c.clair);
      g.fillStyle = c.clair; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = '700 ' + Math.max(12, h * .11) + 'px Georgia, serif';
      g.fillText(Math.round(v), X(T), Y(v) - 13);
    }
  };

  function fleche(g, A, B, couleur, l) {
    const a = Math.atan2(B[1] - A[1], B[0] - A[0]), r = 5 + l * 2.4;
    trait(g, couleur, l, 1, s => s ? [B[0] - r * .7 * cos(a), B[1] - r * .7 * sin(a)] : A);
    g.fillStyle = couleur; g.beginPath(); g.moveTo(B[0], B[1]);
    g.lineTo(B[0] - r * cos(a - .42), B[1] - r * sin(a - .42)); g.lineTo(B[0] - r * cos(a + .42), B[1] - r * sin(a + .42)); g.fill();
  }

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
  PAGE.vecteurs = PAGE.economie; PAGE.statistique = PAGE.gestion; PAGE.integrale = PAGE.interpolation = PAGE.numerique;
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
        const autres = { economie: ['economie', 'surface', 'integrale', 'descente'], gestion: ['gestion', 'fonction', 'integrale', 'gestion'], numerique: ['numerique', 'gestion', 'descente', 'numerique'], vecteurs: ['vecteurs', 'matrice', 'gestion', 'vecteurs'], statistique: ['statistique', 'regression', 'forme', 'classes'], integrale: ['integrale', 'fonction', 'fonction', 'integrale'], interpolation: ['interpolation', 'integrale', 'fonction', 'interpolation'] }[nom];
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
