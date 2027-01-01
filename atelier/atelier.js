/* ATELIER DE PROGRAMMATION – page : éditeur, exécution, graphiques, contrôle des TP */
(function () {
'use strict';
const VERSION = '1';
const A4 = 'A = [10 -1 2 0; -1 11 -1 3; 2 -1 10 -1; 0 3 -1 8];\nb = [6; 25; -11; 15];\n';
const A4T = '[10 -1 2 0;-1 11 -1 3;2 -1 10 -1;0 3 -1 8]', B4T = '[6;25;-11;15]';
/* Chaque TP : un point de départ à compléter, puis des contrôles écrits dans la même syntaxe.
   Les noms de variables attendus sont ceux de la feuille de TP. */
let SUJETS = [
{ id: 'libre', nom: 'Essai libre', titre: 'Premiers pas', aide: 'Modifiez ce programme, puis cliquez sur « Exécuter ». Sans point-virgule à la fin d’une ligne, le résultat s’affiche.',
  code: `% Bienvenue dans l'atelier !
A = [4 1; 2 3]          % une matrice 2 x 2
b = [1; 2];             % un vecteur colonne (le ; cache l'affichage)

% Accéder à un élément, à une ligne, à la taille
A(1,2)
A(2,:)
n = size(A,1);

% Une boucle et une condition
for i = 1:n
    if A(i,i) ~= 0
        fprintf('Pivot %d : %g\\n', i, A(i,i));
    end
end

% Une fonction et un graphique
f = @(x) x.^2 - 2;
x = linspace(-2, 2, 100);
plot(x, f(x), 'LineWidth', 2)
grid on
title('f(x) = x^2 - 2')
xlabel('x')
`, tests: [] },
{ id: 'tp1', nom: 'TP 1', titre: 'Élimination de Gauss', aide: 'Complétez la fonction Gauss, puis vérifiez le résidu r = b − Ax.',
  code: `% TP 01 - Elimination de Gauss
A = [2 1 -1; -3 -1 2; -2 1 2];
b = [8; -11; -3];

x = Gauss(A, b)
r = b - A*x

function x = Gauss(A, b)
    n = length(b);
    M = [A b];              % matrice augmentee [A|b]

    % --- Elimination : a completer ---
    for k = 1:n-1
        for i = k+1:n
            % m = ...
            % M(i,:) = ...
        end
    end

    % --- Substitution arriere : a completer ---
    x = zeros(n,1);
    % x(n) = ...
end
`, tests: [['La variable x est un vecteur colonne de taille 3', 'isequal(size(x),[3 1]) && any(x)'], ['x est la solution du système Ax = b', 'norm([8;-11;-3]-[2 1 -1;-3 -1 2;-2 1 2]*x,inf)<1e-6'], ['Le résidu r est (presque) nul', 'numel(r)==3 && norm(r,inf)<1e-6']] },
{ id: 'tp2', nom: 'TP 2', titre: 'Factorisation LU', aide: 'Calculez L et U, vérifiez A = LU, puis résolvez LY = b et UX = Y.',
  code: `% TP 02 - Factorisation LU
A = [2 1 1; 4 -6 0; -2 7 2];
b = [7; -8; 18];

[L, U] = FactLU(A)
E = norm(A - L*U, inf)      % erreur de factorisation

% Resolution : L*y = b, puis U*x = y (a completer)
% x = ResolutionLU(A, b)

function [L, U] = FactLU(A)
    n = size(A,1);
    L = eye(n);
    U = zeros(n);
    % --- A completer ---
end
`, tests: [['L est triangulaire inférieure avec des 1 sur la diagonale', 'istril(L) && isequal(diag(L),ones(3,1)) && any(any(U))'], ['U est triangulaire supérieure', 'istriu(U) && any(any(U))'], ['Le produit L*U redonne A', 'norm([2 1 1;4 -6 0;-2 7 2]-L*U,inf)<1e-6'], ['x est la solution du système Ax = b', 'norm([7;-8;18]-[2 1 1;4 -6 0;-2 7 2]*x(:),inf)<1e-6']] },
{ id: 'tp3', nom: 'TP 3', titre: 'Factorisation de Cholesky', aide: 'Vérifiez les hypothèses sur A, calculez L telle que A = L Lᵀ, puis résolvez le système.',
  code: `% TP 03 - Factorisation de Cholesky
A = [4 2 2; 2 5 1; 2 1 3];
b = [6; 11; 1];

symetrique = isequal(A, A')
valeurs_propres = eig(A)    % toutes strictement positives ?

L = Cholesky(A)
E = norm(A - L*L', inf)     % erreur de factorisation

% Resolution : L*y = b, puis L'*x = y (a completer)
% x = ...

function L = Cholesky(A)
    n = size(A,1);
    L = zeros(n);
    % --- A completer ---
end
`, tests: [['L est triangulaire inférieure, à diagonale positive', 'istril(L) && all(diag(L)>0)'], ['Le produit L*L\' redonne A', "norm([4 2 2;2 5 1;2 1 3]-L*L',inf)<1e-6"], ['x est la solution du système Ax = b', 'norm([6;11;1]-[4 2 2;2 5 1;2 1 3]*x(:),inf)<1e-6']] },
{ id: 'tp4', nom: 'TP 4', titre: 'Méthode de Jacobi', aide: 'Complétez une itération de Jacobi. Le graphique montre l’erreur entre deux itérations.',
  code: `% TP 04 - Methode de Jacobi
${A4}X0 = zeros(4,1);
tol = 1e-6;
Nmax = 100;

[X, k, err] = Jacobi(A, b, X0, tol, Nmax)
residu = norm(b - A*X, inf)

semilogy(1:length(err), err, '-o', 'LineWidth', 2)
grid on
xlabel('Iteration')
ylabel('Erreur')
title('Convergence de la methode de Jacobi')

function [X, k, err] = Jacobi(A, b, X0, tol, Nmax)
    n = length(b);
    X = X0;
    err = [];
    for k = 1:Nmax
        Xn = X;
        for i = 1:n
            % --- A completer : calculer Xn(i) avec les anciennes valeurs X ---
        end
        err(k) = norm(Xn - X, inf);
        X = Xn;
        if err(k) < tol
            break
        end
    end
end
`, tests: [['X est la solution du système AX = b', `norm(${B4T}-${A4T}*X(:),inf)<1e-4`], ['L’erreur finale est inférieure à 10⁻⁶', 'numel(err)>1 && err(end)<1e-6'], ['Le nombre d’itérations est cohérent avec Jacobi', 'k==numel(err) && k>=12 && k<=25']] },
{ id: 'tp5', nom: 'TP 5', titre: 'Méthode de Gauss-Seidel', aide: 'Même système que le TP 4 : utilisez les nouvelles valeurs dès qu’elles sont calculées.',
  code: `% TP 05 - Methode de Gauss-Seidel
${A4}X0 = zeros(4,1);
tol = 1e-6;
Nmax = 100;

[X, k, err] = GaussSeidel(A, b, X0, tol, Nmax)
residu = norm(b - A*X, inf)

semilogy(1:length(err), err, '-o', 'LineWidth', 2)
grid on
xlabel('Iteration')
ylabel('Erreur')
title('Convergence de la methode de Gauss-Seidel')

function [X, k, err] = GaussSeidel(A, b, X0, tol, Nmax)
    n = length(b);
    X = X0;
    err = [];
    for k = 1:Nmax
        Xa = X;             % ancienne iteration
        for i = 1:n
            % --- A completer : calculer X(i) ---
        end
        err(k) = norm(X - Xa, inf);
        if err(k) < tol
            break
        end
    end
end
`, tests: [['X est la solution du système AX = b', `norm(${B4T}-${A4T}*X(:),inf)<1e-4`], ['L’erreur finale est inférieure à 10⁻⁶', 'numel(err)>1 && err(end)<1e-6'], ['Le nombre d’itérations est cohérent avec Gauss-Seidel', 'k==numel(err) && k>=4 && k<=11']] },
{ id: 'tp6', nom: 'TP 6', titre: 'Étude comparative', aide: 'Recopiez vos fonctions des TP 1 à 5, puis comparez les solutions, les résidus et les temps de calcul.',
  code: `% TP 06 - Etude comparative des methodes
${A4}
% Solution de reference (pour verifier seulement)
x_ref = A\\b;

% --- A completer avec vos fonctions des TP precedents ---
% x_gauss    = Gauss(A, b);
% x_lu       = ResolutionLU(A, b);
% x_cholesky = ...
% x_jacobi   = Jacobi(A, b, zeros(4,1), 1e-6, 100);
% x_seidel   = GaussSeidel(A, b, zeros(4,1), 1e-6, 100);

fprintf('Methode        Residu\\n');
fprintf('Reference      %.2e\\n', norm(b - A*x_ref, inf));
`, tests: ['gauss', 'lu', 'cholesky', 'jacobi', 'seidel'].map(m => ['x_' + m + ' est une solution correcte', `norm(${B4T}-${A4T}*x_${m}(:),inf)<1e-4`]) }
];

/* Une page de module peut fournir ses propres activités (window.ATELIER) */
if (window.ATELIER) SUJETS = window.ATELIER.sujets;
const DERNIER = window.ATELIER ? 'dernier-' + window.ATELIER.id : 'dernier';

const $ = id => document.getElementById(id), zone = $('code'), peinture = $('peinture'), numeros = $('numeros'), sortie = $('sortie'), figures = $('figures'), etat = $('etat');
const cle = id => 'fege-atelier-' + id, lire = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, garder = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
let sujet = SUJETS[0], ouvrier = null, texte = '', ligneErreur = 0, minuteur;

/* ----- Éditeur : couleurs et numéros ----- */
const ech = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const MOTIF = /([%#][^\n]*)|((?<![\w)\]'.])'(?:[^'\n]|'')*'|"[^"\n]*")|\b(if|elseif|else|end|for|while|break|continue|return|function|switch|case|otherwise|try|catch)\b|\b(\d+\.?\d*(?:[eE][+-]?\d+)?)\b/g;
function peindre() {
  const s = zone.value; let h = '', p = 0;
  s.replace(MOTIF, (m, com, txt, mot, nb, i) => { h += ech(s.slice(p, i)) + '<i class="' + (com ? 'c' : txt ? 't' : mot ? 'm' : 'n') + '">' + ech(m) + '</i>'; p = i + m.length; return m; });
  peinture.innerHTML = h + ech(s.slice(p)) + '\n';
  const n = s.split('\n').length; numeros.innerHTML = Array.from({ length: n }, (_, k) => '<b' + (k + 1 === ligneErreur ? ' class="faute"' : '') + '>' + (k + 1) + '</b>').join('');
  const feuille = zone.parentNode; feuille.style.width = zone.style.height = 'auto';
  feuille.style.width = Math.max(feuille.clientWidth, peinture.scrollWidth + 8) + 'px'; zone.style.height = Math.max(320, zone.scrollHeight) + 'px';
}
function remplacer(t) { zone.focus(); if (!document.execCommand('insertText', false, t)) { zone.setRangeText(t, zone.selectionStart, zone.selectionEnd, 'end'); zone.dispatchEvent(new Event('input')); } }
zone.addEventListener('input', () => { ligneErreur = 0; peindre(); clearTimeout(minuteur); minuteur = setTimeout(() => garder(cle(sujet.id), zone.value), 300); });
let sortirTab = false;
zone.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); executer(); return; }
  if (e.key === 'Escape') { sortirTab = true; return; }
  if (e.key === 'Tab' && !sortirTab && !e.shiftKey) { e.preventDefault(); remplacer('    '); }
  if (e.key === 'Enter' && !e.ctrlKey) { const l = zone.value.slice(zone.value.lastIndexOf('\n', zone.selectionStart - 1) + 1, zone.selectionStart), r = /^\s*/.exec(l)[0] + (/^\s*(if|for|while|else|elseif|function|switch|case|otherwise|try|catch)\b/.test(l) && !/\bend\s*;?\s*$/.test(l) ? '    ' : ''); if (r) { e.preventDefault(); remplacer('\n' + r); } }
  sortirTab = false;
});
/* Garder le curseur visible dans les lignes longues */
zone.addEventListener('keyup', () => { const b = zone.closest('.editeur'), l = zone.value.slice(0, zone.selectionStart).split('\n').pop().replace(/\t/g, '    ').length, x = l * 8 + 60; if (l < 30) b.scrollLeft = 0; else if (x > b.scrollLeft + b.clientWidth - 40) b.scrollLeft = x - b.clientWidth + 80; });

/* ----- Exécution ----- */
function occupe(oui) { $('executer').hidden = oui; $('arreter').hidden = !oui; etat.classList.toggle('actif', oui); }
function executer() {
  if (ouvrier) arreter(true);
  texte = ''; sortie.textContent = ''; figures.replaceChildren(); ligneErreur = 0; peindre(); garder(cle(sujet.id), zone.value); occupe(true); etat.textContent = 'Calcul en cours…';
  document.dispatchEvent(new CustomEvent('atelier-execution', { detail: sujet.id })); // voir engagement.js
  const d = performance.now(); ouvrier = new Worker('atelier/moteur.js?v=' + VERSION);
  ouvrier.onmessage = e => {
    if (e.data.sortie) { texte += e.data.sortie; const k = texte.lastIndexOf('\f'); if (k >= 0) texte = texte.slice(k + 1); sortie.textContent = texte; sortie.scrollTop = sortie.scrollHeight; return; }
    const r = e.data.fini; ouvrier.terminate(); ouvrier = null; occupe(false);
    if (r.ok) { etat.textContent = 'Terminé en ' + Math.max(1, Math.round(performance.now() - d)) + ' ms.'; if (!texte && !r.figures.length) sortie.textContent = 'Le programme s’est exécuté sans rien afficher.\nRetirez un point-virgule ou utilisez disp(x) pour voir un résultat.'; }
    else { ligneErreur = r.ligne; peindre(); etat.textContent = 'Erreur à la ligne ' + r.ligne + '.'; const p = document.createElement('div'); p.className = 'erreur'; p.textContent = '❌ Ligne ' + r.ligne + ' : ' + r.erreur; sortie.append(p); sortie.scrollTop = sortie.scrollHeight; }
    r.figures.forEach(f => figures.append(dessiner(f))); controles(r.tests);
  };
  ouvrier.onerror = () => { ouvrier = null; occupe(false); etat.textContent = 'L’atelier n’a pas pu démarrer. Actualisez la page.'; };
  ouvrier.postMessage({ code: zone.value, tests: sujet.tests.map(t => t[1]) });
}
function arreter(muet) { if (!ouvrier) return; ouvrier.terminate(); ouvrier = null; occupe(false); if (muet !== true) etat.textContent = 'Programme arrêté.'; }
function controles(r) {
  const z = $('controles'); z.hidden = !sujet.tests.length; if (z.hidden) return;
  const ul = $('liste-controles'); ul.replaceChildren(...sujet.tests.map((t, i) => { const li = document.createElement('li'); li.className = r && r[i] ? 'bon' : ''; li.textContent = (r ? r[i] ? '✅ ' : '⬜ ' : '⬜ ') + t[0]; return li; }));
  const tous = r && r.length && r.every(Boolean); $('bravo').hidden = !tous; if (tous) { garder(cle(sujet.id) + '-ok', '1'); onglets(); }
}

/* ----- Graphiques (SVG) ----- */
const PALETTE = ['#4fb3ff', '#f0b64a', '#5fd3a0', '#ff8a80', '#c39bff', '#7fe0e6'], NOMS = { r: '#ff8a80', g: '#5fd3a0', b: '#4fb3ff', k: '#e5edf6', m: '#e79be6', c: '#7fe0e6', y: '#f0d060' };
function el(n, a, t) { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); if (t !== undefined) e.textContent = t; return e; }
function graduer(a, b, log) {
  if (log) { const r = []; const x = Math.floor(a), y = Math.ceil(b), pas = Math.max(1, Math.ceil((y - x) / 7)); for (let k = x; k <= y; k += pas) r.push(k); return r; }
  const p = Math.pow(10, Math.floor(Math.log10((b - a) / 6))), q = (b - a) / 6 / p, h = p * (q < 1.5 ? 1 : q < 3.5 ? 2 : q < 7.5 ? 5 : 10), r = []; for (let k = Math.ceil(a / h - 1e-9); k * h <= b + h * 1e-9; k++) r.push(+(k * h).toPrecision(12)); return r;
}
function dessiner(f) {
  const W = 640, H = 400, g = 74, d = 18, h = f.titre ? 42 : 18, bas = f.xl ? 58 : 40, fx = f.logx ? Math.log10 : x => x, fy = f.logy ? Math.log10 : x => x, X = [], Y = [];
  f.series.forEach(s => { s.p = s.x.map((x, i) => [fx(x), fy(s.y[i])]).filter(p => isFinite(p[0]) && isFinite(p[1])); s.p.forEach(p => { X.push(p[0]); Y.push(p[1]); }); if (s.barres) { Y.push(0); X.push(Math.min(...s.x) - .6, Math.max(...s.x) + .6); } });
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'Graphique' + (f.titre ? ' : ' + f.titre : '') }), pmin = t => t.reduce((a, b) => Math.min(a, b), Infinity), pmax = t => t.reduce((a, b) => Math.max(a, b), -Infinity);
  const boite = document.createElement('figure'); boite.append(svg);
  if (!X.length) { svg.append(el('text', { x: W / 2, y: H / 2, 'text-anchor': 'middle' }, 'Aucun point à tracer (valeurs nulles, infinies ou NaN).')); return boite; }
  let x0 = f.xlim ? fx(f.xlim[0]) : pmin(X), x1 = f.xlim ? fx(f.xlim[1]) : pmax(X), y0 = f.ylim ? fy(f.ylim[0]) : pmin(Y), y1 = f.ylim ? fy(f.ylim[1]) : pmax(Y);
  if (x0 === x1) { x0 -= 1; x1 += 1; } if (y0 === y1) { y0 -= 1; y1 += 1; } if (f.logy && !f.ylim) { y0 = Math.floor(y0); y1 = Math.ceil(y1); } else if (!f.ylim) { const m = (y1 - y0) * .05; if (!(f.series.some(s => s.barres) && y0 === 0)) y0 -= m; y1 += m; }
  const px = x => g + (x - x0) / (x1 - x0) * (W - g - d), py = y => H - bas - (y - y0) / (y1 - y0) * (H - h - bas), aff = (v, log) => log ? '10' + String(v).replace(/[-\d]/g, c => ({ '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[c]) : Math.abs(v) >= 1e5 || (v && Math.abs(v) < 1e-3) ? v.toExponential(1).replace('e', ' e') : String(v).replace('.', ',');
  graduer(x0, x1, f.logx).forEach(v => { if (v < x0 - 1e-9 || v > x1 + 1e-9) return; if (f.grille) svg.append(el('line', { x1: px(v), x2: px(v), y1: h, y2: H - bas, class: 'gr' })); svg.append(el('text', { x: px(v), y: H - bas + 18, 'text-anchor': 'middle' }, aff(v, f.logx))); });
  graduer(y0, y1, f.logy).forEach(v => { if (v < y0 - 1e-9 || v > y1 + 1e-9) return; if (f.grille) svg.append(el('line', { x1: g, x2: W - d, y1: py(v), y2: py(v), class: 'gr' })); svg.append(el('text', { x: g - 8, y: py(v) + 4, 'text-anchor': 'end' }, aff(v, f.logy))); });
  const id = 'zone' + Math.random().toString(36).slice(2), cp = el('clipPath', { id }); cp.append(el('rect', { x: g - 5, y: h - 5, width: W - g - d + 10, height: H - h - bas + 10 })); svg.append(cp); const G = el('g', { 'clip-path': `url(#${id})` }); svg.append(G);
  f.series.forEach((s, k) => {
    const c = s.couleur ? NOMS[s.couleur] : PALETTE[k % PALETTE.length]; s.c = c;
    if (s.barres) { const l = Math.min(60, (px(1) - px(0)) * .75); s.p.forEach(p => G.append(el('rect', { x: px(p[0]) - l / 2, width: l, y: Math.min(py(p[1]), py(0)), height: Math.abs(py(p[1]) - py(0)), fill: c }))); return; }
    if (s.trait !== 'aucun' && s.trait !== 'none' && s.p.length > 1) G.append(el('polyline', { points: s.p.map(p => px(p[0]).toFixed(1) + ',' + py(p[1]).toFixed(1)).join(' '), fill: 'none', stroke: c, 'stroke-width': Math.max(1.6, s.ep || 1.6), 'stroke-linejoin': 'round', 'stroke-dasharray': { '--': '9 6', ':': '2 5', '-.': '9 5 2 5' }[s.trait] || '' }));
    if (s.marque || s.p.length === 1) s.p.slice(0, 2000).forEach(p => { const x = px(p[0]), y = py(p[1]), m = s.marque || 'o'; if (/[+*x]/.test(m)) G.append(el('path', { d: m === '+' ? `M${x - 5} ${y}h10M${x} ${y - 5}v10` : `M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8`, stroke: c, 'stroke-width': 1.8 })); else if (m === 's') G.append(el('rect', { x: x - 4, y: y - 4, width: 8, height: 8, fill: c })); else G.append(el('circle', { cx: x, cy: y, r: m === '.' ? 2.5 : 4, fill: c })); });
  });
  svg.append(el('rect', { x: g, y: h, width: W - g - d, height: H - h - bas, class: 'cadre' }));
  if (f.titre) svg.append(el('text', { x: g + (W - g - d) / 2, y: 26, 'text-anchor': 'middle', class: 'titre' }, f.titre)); if (f.xl) svg.append(el('text', { x: g + (W - g - d) / 2, y: H - 12, 'text-anchor': 'middle' }, f.xl)); if (f.yl) svg.append(el('text', { x: 0, y: 0, transform: `translate(16 ${h + (H - h - bas) / 2}) rotate(-90)`, 'text-anchor': 'middle' }, f.yl));
  const leg = f.series.map((s, i) => [f.legende[i] || s.nom, s.c]).filter(l => l[0]);
  if (leg.length) { const p = document.createElement('figcaption'); leg.forEach(l => { const s = document.createElement('span'), r = document.createElement('i'); r.style.background = l[1]; s.append(r, l[0]); p.append(s); }); boite.append(p); }
  return boite;
}

/* ----- Choix du TP, fichiers ----- */
function onglets() {
  $('choix-tp').replaceChildren(...SUJETS.map(s => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s.nom + (lire(cle(s.id) + '-ok') ? ' ✓' : ''); b.setAttribute('aria-pressed', String(s === sujet)); b.onclick = () => ouvrir(s); return b; }));
}
function ouvrir(s) {
  arreter(true); sujet = s; $('titre-tp').textContent = s.titre; $('aide-tp').textContent = s.aide; zone.value = lire(cle(s.id)) || s.code; ligneErreur = 0; peindre(); sortie.textContent = 'Le résultat s’affichera ici.'; figures.replaceChildren(); etat.textContent = 'Prêt.'; controles(null); onglets(); garder(cle(DERNIER), s.id);
}
$('executer').onclick = executer; $('arreter').onclick = arreter;
$('recommencer').onclick = () => { if (zone.value !== sujet.code && !confirm('Revenir au programme de départ ? Votre programme actuel pour « ' + sujet.nom + ' » sera effacé.')) return; garder(cle(sujet.id), sujet.code); ouvrir(sujet); };
$('telecharger').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([zone.value], { type: 'text/plain' })); a.download = sujet.id === 'libre' ? 'essai.m' : sujet.id + '.m'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
$('ouvrir').onclick = () => $('fichier').click();
$('fichier').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { zone.value = t; garder(cle(sujet.id), t); ligneErreur = 0; peindre(); etat.textContent = 'Fichier « ' + f.name + ' » ouvert.'; }); e.target.value = ''; };
addEventListener('resize', peindre);
const veut = new URLSearchParams(location.search).get('tp'); ouvrir(SUJETS.find(s => s.id === veut) || SUJETS.find(s => s.id === lire(cle(DERNIER))) || SUJETS[0]);
window.SUJETS_ATELIER = SUJETS;
})();
