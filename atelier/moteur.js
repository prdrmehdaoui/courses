/* =====================================================================
   ATELIER DE PROGRAMMATION – moteur de calcul
   Interprète la syntaxe MATLAB la plus courante, directement dans le
   navigateur (aucun serveur, aucun compte). Ce n'est pas le logiciel MATLAB.
   Utilisé dans un « Web Worker » : la page reste fluide et l'étudiant peut
   arrêter une boucle infinie.
===================================================================== */
(function (racine) {
'use strict';

/* ---------- Erreurs ---------- */
function Erreur(message, ligne) { this.message = message; this.ligne = ligne || 0; }
Erreur.prototype = Object.create(Error.prototype);
const echec = m => { throw new Erreur(m); };

/* ---------- Valeurs : matrices rangées par colonnes ---------- */
function M(r, c, d, l) { this.r = r; this.c = c; this.d = d || new Array(r * c).fill(0); this.l = !!l; }
function Txt(s) { this.s = s; }
function Fct(params, corps, nom, portee) { this.params = params; this.corps = corps; this.nom = nom; this.portee = portee; }
const sc = x => new M(1, 1, [x]);
const bool = b => new M(1, 1, [b ? 1 : 0], true);
const ligne = a => new M(1, a.length, a);
const colonne = a => new M(a.length, 1, a);
const DEUX_POINTS = { deuxPoints: true };
const taille = v => v instanceof Txt ? [v.s.length ? 1 : 0, v.s.length] : v instanceof Fct ? [1, 1] : [v.r, v.c];

function num(v, quoi) {
  if (v instanceof M) { if (v.im) echec('Les nombres complexes ne sont pas pris en charge dans ce calcul. Utilisez abs(...), real(...) ou imag(...).'); return v; }
  if (v instanceof Txt) return ligne(Array.from(v.s, c => c.charCodeAt(0)));
  if (v instanceof Fct) echec('Une fonction ne peut pas être utilisée comme un nombre. Avez-vous oublié les parenthèses, par exemple f(2) ?');
  return echec((quoi || 'Cette expression') + ' ne donne pas de valeur.');
}
function scal(v, quoi) {
  const m = num(v); if (m.r * m.c !== 1) echec((quoi || 'Une valeur') + ' doit être un seul nombre, pas une matrice ' + m.r + '×' + m.c + '.');
  return m.d[0];
}
function entier(v, quoi) { const x = scal(v, quoi); if (x !== Math.floor(x)) echec((quoi || 'Cette valeur') + ' doit être un nombre entier.'); return x; }
function texte(v, quoi) { if (!(v instanceof Txt)) echec((quoi || 'Cet argument') + ' doit être un texte entre apostrophes.'); return v.s; }
function vrai(v) {
  if (v instanceof Txt) return v.s.length > 0;
  const m = num(v); return m.d.length > 0 && m.d.every(x => x !== 0);
}

/* ---------- Analyse lexicale ---------- */
const MOTS = new Set(['if', 'elseif', 'else', 'end', 'for', 'while', 'break', 'continue', 'return', 'function', 'switch', 'case', 'otherwise', 'try', 'catch', 'do', 'until', 'global']);
const FINS = { endif: 1, endfor: 1, endwhile: 1, endfunction: 1, endswitch: 1, end_try_catch: 1 };
const COMMANDES = new Set(['hold', 'grid', 'format', 'close', 'clear', 'clc', 'axis', 'more', 'pkg', 'warning', 'clearvars', 'box']);

function lire(source) {
  const J = [], pile = [], s = source.replace(/\r\n?/g, '\n') + '\n';
  let i = 0, L = 1, debut = true;
  const dernier = () => J[J.length - 1];
  const finValeur = t => t && (t.k === 'nb' || t.k === 'id' || t.k === 'txt' || t.k === 'fin' || t.v === ')' || t.v === ']' || t.v === "'" || t.v === ".'");
  const pousser = (k, v, esp) => { J.push({ k, v, L, esp }); debut = false; };
  while (i < s.length) {
    const c = s[i]; let esp = false, a = i;
    while (s[i] === ' ' || s[i] === '\t' || s[i] === '\u00a0') i++;
    esp = i > a;
    const ch = s[i], enCrochet = pile[pile.length - 1] === '[';
    if (ch === undefined) break;
    /* commentaires et suites de ligne */
    if (ch === '%' || ch === '#') {
      if (s[i + 1] === '{' && /^[ \t]*[%#]\{[ \t]*$/.test(ligneDe(s, i))) {
        let n = 1; i = s.indexOf('\n', i);
        while (n && i < s.length - 1) {
          i++; L++; const f = s.indexOf('\n', i), t = s.slice(i, f).trim();
          if (t === '%{' || t === '#{') n++; if (t === '%}' || t === '#}') n--;
          i = f;
        }
        continue;
      }
      while (s[i] !== '\n') i++;
      continue;
    }
    if (s.startsWith('...', i)) { while (s[i] !== '\n') i++; i++; L++; continue; }
    if (ch === '\n') {
      if (enCrochet) { if (dernier() && dernier().v !== ';' && dernier().v !== '[') pousser('op', ';'); }
      else if (!pile.length) { pousser('sep', '\n'); debut = true; }
      i++; L++; continue;
    }
    /* séparateur implicite entre deux éléments d'une matrice : [1 2 -3] */
    if (enCrochet && esp && finValeur(dernier())) {
      const deb = /[A-Za-z0-9_("'\[@]/.test(ch) || (ch === '.' && /\d/.test(s[i + 1])) || ((ch === '-' || ch === '+') && !/[\s=]/.test(s[i + 1])) || (/[~!]/.test(ch) && s[i + 1] !== '=');
      if (deb) pousser('op', ',');
    }
    /* commandes sans parenthèses : hold on, format long, clc… */
    if (debut && !pile.length) {
      const m = /^([A-Za-z]\w*)(?:[ \t]+([A-Za-z][^\n;,%=(]*))?[ \t]*(?=[\n;,%])/.exec(s.slice(i, i + 200));
      if (m && COMMANDES.has(m[1])) { pousser('cmd', [m[1]].concat((m[2] || '').trim().split(/\s+/).filter(Boolean))); i += m[0].length; continue; }
    }
    let m;
    if (/[A-Za-z_]/.test(ch)) {
      m = /^\w+/.exec(s.slice(i))[0]; i += m.length;
      if (m === 'end' && pile.length) { pousser('fin', 'end', esp); continue; }
      if (FINS[m]) { pousser('mot', 'end', esp); continue; }
      if (MOTS.has(m) && !pile.length) { pousser('mot', m, esp); debut = /^(else|try|do|otherwise)$/.test(m); continue; }
      pousser('id', m, esp); continue;
    }
    if (/\d/.test(ch) || (ch === '.' && /\d/.test(s[i + 1]))) {
      m = /^(?:\d+(?:\.(?![*\/\\^'])\d*)?|\.\d+)(?:[eEdD][+-]?\d+)?/.exec(s.slice(i))[0]; i += m.length;
      if (/[ij]/.test(s[i] || '') && !/\w/.test(s[i + 1] || '')) throw new Erreur('Les nombres complexes (' + m + s[i] + ') ne sont pas pris en charge ici.', L);
      if (/[A-Za-z_]/.test(s[i] || '')) throw new Erreur('« ' + m + /^\w+/.exec(s.slice(i))[0] + ' » n’est pas correct : il manque peut-être le signe * entre le nombre et la variable.', L);
      pousser('nb', parseFloat(m.replace(/[dD]/, 'e')), esp); continue;
    }
    if (ch === "'" && finValeur(dernier()) && !(esp && enCrochet) && !(debut)) { i++; pousser('op', "'", esp); continue; }
    if (ch === "'" || ch === '"') {
      let t = '', j = i + 1;
      for (;; j++) {
        if (s[j] === '\n' || s[j] === undefined) throw new Erreur('Texte non fermé : il manque ' + (ch === "'" ? 'une apostrophe' : 'un guillemet') + '.', L);
        if (s[j] === ch) { if (s[j + 1] === ch) { t += ch; j++; continue; } break; }
        if (ch === '"' && s[j] === '\\') { const e = { n: '\n', t: '\t', '\\': '\\', '"': '"' }[s[j + 1]]; if (e) { t += e; j++; continue; } }
        t += s[j];
      }
      i = j + 1; pousser('txt', t, esp); continue;
    }
    m = /^(?:\.\^'|\.\*|\.\/|\.\\|\.\^|\.'|==|~=|!=|<=|>=|&&|\|\||\+\+|--|\+=|-=|\*=|\/=)/.exec(s.slice(i));
    if (m && (m[0] === '++' || m[0] === '--') && !(/^\s*[;,\n]/.test(s.slice(i + 2)) && !pile.length)) m = null;
    let o = m ? m[0] : ch;
    if (!m && !/[-+*\/\\^()\[\],;:=<>&|~!@{}.]/.test(ch)) throw new Erreur('Le caractère « ' + ch + ' » n’est pas reconnu.' + (/[’‘“”]/.test(ch) ? ' Utilisez les apostrophes droites du clavier : \'texte\'.' : ''), L);
    if (o === '{' || o === '}') throw new Erreur('Les tableaux de cellules { } ne sont pas pris en charge dans cet atelier.', L);
    i += o.length;
    if (o === '(' || o === '[') pile.push(o);
    if (o === ')' || o === ']') {
      const ouvert = pile.pop();
      if (!ouvert || (o === ')') !== (ouvert === '(')) throw new Erreur('Le symbole « ' + o + ' » ne correspond à aucune ouverture.', L);
    }
    if (o === '!=') o = '~='; if (o === '!') o = '~';
    if ((o === ';' || o === ',') && !pile.length) { pousser('sep', o); debut = true; continue; }
    pousser('op', o, esp);
  }
  if (pile.length) throw new Erreur('Il manque une fermeture : « ' + (pile.pop() === '(' ? ')' : ']') + ' ».', L - 1);
  J.push({ k: 'eof', L });
  return J;
}
function ligneDe(s, i) { return s.slice(s.lastIndexOf('\n', i - 1) + 1, s.indexOf('\n', i)); }

/* ---------- Analyse syntaxique ---------- */
function analyser(source) {
  const J = lire(source), fonctions = {}; let p = 0;
  const t = () => J[p], est = (k, v) => J[p].k === k && (v === undefined || J[p].v === v);
  const nomDe = x => x.k === 'eof' ? 'la fin du programme' : x.v === '\n' ? 'la fin de la ligne' : '« ' + x.v + ' »';
  const erreur = (m, x) => { throw new Erreur(m, (x || t()).L); };
  const prendre = (k, v, m) => { if (!est(k, v)) erreur(m || 'Symbole attendu : « ' + v + ' », mais on trouve ' + nomDe(t()) + '.'); return J[p++]; };
  const passer = () => { while (t().k === 'sep') p++; };

  function bloc(fins) {
    const B = [];
    for (;;) {
      passer();
      if (t().k === 'eof') return B;
      if (t().k === 'mot' && (fins.includes(t().v) || t().v === 'function')) return B;
      B.push(instruction());
    }
  }
  function fermer(debut) {
    if (!est('mot', 'end')) throw new Erreur('Il manque « end » pour fermer « ' + debut.v + ' » (ouvert à la ligne ' + debut.L + ').', debut.L);
    p++;
  }
  function silence() {
    if (est('sep', ';')) { p++; return true; }
    if (t().k === 'sep') { p++; return false; }
    if (t().k === 'eof') return false;
    return erreur(nomDe(t()).replace(/^la /, 'La ') + ' n’est pas attendu ici.' + (est('op', '=') ? ' Pour comparer deux valeurs, utilisez == .' : ' Vérifiez les parenthèses et les opérateurs.'));
  }
  function instruction() {
    const d = t(), L = d.L;
    if (d.k === 'cmd') { p++; return { n: 'cmd', a: d.v, L }; }
    if (d.k === 'mot') {
      p++;
      switch (d.v) {
        case 'if': {
          const cas = []; let sinon = null, c = expr();
          cas.push([c, bloc(['elseif', 'else', 'end'])]);
          while (est('mot', 'elseif')) { p++; c = expr(); cas.push([c, bloc(['elseif', 'else', 'end'])]); }
          if (est('mot', 'else')) {
            p++;
            if (est('mot', 'if')) { const x = instruction(); sinon = [x].concat(bloc(['end'])); } else sinon = bloc(['end']);
          }
          fermer(d); return { n: 'si', cas, sinon, L };
        }
        case 'while': { const c = expr(), b = bloc(['end']); fermer(d); return { n: 'tant', c, b, L }; }
        case 'do': { const b = bloc(['until']); prendre('mot', 'until', 'Il manque « until » pour fermer « do ».'); return { n: 'faire', b, c: expr(), L }; }
        case 'for': {
          const par = est('op', '(') && J[p + 1].k === 'id' && J[p + 2].v === '='; if (par) p++;
          const v = prendre('id', undefined, 'Après « for », on attend une variable, par exemple : for k = 1:n').v;
          prendre('op', '=', 'Il manque « = » dans la boucle : for ' + v + ' = 1:n');
          const e = expr(); if (par) prendre('op', ')');
          const b = bloc(['end']); fermer(d); return { n: 'pour', v, e, b, L };
        }
        case 'switch': {
          const e = expr(), cas = []; let sinon = null; passer();
          while (est('mot', 'case')) { p++; const c = expr(); cas.push([c, bloc(['case', 'otherwise', 'end'])]); }
          if (est('mot', 'otherwise')) { p++; sinon = bloc(['end']); }
          fermer(d); return { n: 'choix', e, cas, sinon, L };
        }
        case 'try': {
          const b = bloc(['catch', 'end']); let v = null, r = [];
          if (est('mot', 'catch')) { p++; if (t().k === 'id' && t().L === J[p - 1].L) v = J[p++].v; r = bloc(['end']); }
          fermer(d); return { n: 'essai', b, v, r, L };
        }
        case 'break': case 'continue': case 'return': return { n: d.v, L };
        case 'global': { while (t().k === 'id') p++; return erreur('« global » n’est pas pris en charge : passez les variables en arguments de la fonction.', d); }
        case 'function': p--; return definition();
        default: return erreur('« ' + d.v + ' » n’est pas attendu ici.' + (d.v === 'end' ? ' Il y a peut-être un « end » en trop.' : ''), d);
      }
    }
    /* [a, b] = f(...) */
    if (est('op', '[')) {
      let j = p, n = 0; do { if (J[j].v === '[' && J[j].k === 'op') n++; if (J[j].v === ']' && J[j].k === 'op') n--; j++; } while (n);
      if (J[j].k === 'op' && J[j].v === '=') {
        const c = []; p++;
        while (!est('op', ']')) {
          if (est('op', ',')) { p++; continue; }
          if (est('op', '~')) { p++; c.push(null); continue; }
          c.push(cible(postfixe()));
        }
        p += 2; const e = expr(); return { n: 'multi', c, e, L, q: silence() };
      }
    }
    const e = expr();
    if (est('op', '=')) { p++; const c = cible(e), v = expr(); return { n: 'aff', c, v, L, q: silence() }; }
    if (t().k === 'op' && /^[-+*\/]=$/.test(t().v)) { const o = J[p++].v[0], c = cible(e), v = expr(); return { n: 'aff', c, v: { n: 'bin', o, a: e, b: v, L }, L, q: silence() }; }
    if (est('op', '++') || est('op', '--')) { const o = J[p++].v[0], c = cible(e); return { n: 'aff', c, v: { n: 'bin', o, a: e, b: { n: 'nb', v: 1 }, L }, L, q: silence() }; }
    return { n: 'expr', e, L, q: silence() };
  }
  function cible(e) {
    if (e.n === 'id') return { v: e.v };
    if (e.n === 'appel' && e.f.n === 'id') return { v: e.f.v, i: e.a };
    return erreur('On ne peut pas affecter une valeur à cette expression. À gauche de « = », mettez une variable, par exemple x ou x(2).');
  }
  function definition() {
    const d = prendre('mot', 'function'); let sorties = [], nom;
    if (est('op', '[')) {
      p++; while (!est('op', ']')) { if (est('op', ',')) p++; else sorties.push(prendre('id', undefined, 'Nom de variable attendu.').v); }
      p++; prendre('op', '='); nom = prendre('id', undefined, 'Il manque le nom de la fonction.').v;
    } else {
      nom = prendre('id', undefined, 'Il manque le nom de la fonction.').v;
      if (est('op', '=')) { p++; sorties = [nom]; nom = prendre('id', undefined, 'Il manque le nom de la fonction.').v; }
    }
    const params = [];
    if (est('op', '(')) {
      p++; while (!est('op', ')')) { if (est('op', ',')) p++; else if (est('op', '~')) { p++; params.push('~'); } else params.push(prendre('id', undefined, 'Nom de paramètre attendu.').v); }
      p++;
    }
    const corps = bloc(['end']); if (est('mot', 'end')) p++;
    fonctions[nom] = { nom, params, sorties, corps, L: d.L };
    return { n: 'rien', L: d.L };
  }

  /* Expressions, par priorité croissante */
  const gauche = (suiv, ops) => function () {
    let a = suiv();
    while (t().k === 'op' && ops.includes(t().v)) { const o = J[p++]; a = { n: 'bin', o: o.v, a, b: suiv(), L: o.L }; }
    return a;
  };
  const expr = () => ouC();
  const mult = gauche(() => unaire(), ['*', '/', '\\', '.*', './', '.\\']);
  const add = gauche(mult, ['+', '-']);
  function plage() {
    let a = add();
    if (est('op', ':') && !(J[p + 1].k === 'op' && (J[p + 1].v === ')' || J[p + 1].v === ','))) {
      const L = J[p++].L; let b = add(), c = null;
      if (est('op', ':')) { p++; c = add(); }
      a = c ? { n: 'plage', a, pas: b, b: c, L } : { n: 'plage', a, pas: null, b, L };
    }
    return a;
  }
  const comp = gauche(plage, ['==', '~=', '<', '<=', '>', '>=']);
  const etE = gauche(comp, ['&']), ouE = gauche(etE, ['|']), etC = gauche(ouE, ['&&']), ouC = gauche(etC, ['||']);
  function unaire() {
    if (t().k === 'op' && ['-', '+', '~'].includes(t().v)) { const o = J[p++]; return { n: 'un', o: o.v, a: unaire(), L: o.L }; }
    return puissance();
  }
  function puissance() {
    let a = postfixe();
    while (est('op', '^') || est('op', '.^')) {
      const o = J[p++]; let b;
      if (t().k === 'op' && ['-', '+', '~'].includes(t().v)) { const u = J[p++]; b = { n: 'un', o: u.v, a: puissExp(), L: u.L }; } else b = postfixe();
      a = { n: 'bin', o: o.v, a, b, L: o.L };
    }
    return a;
  }
  const puissExp = () => t().k === 'op' && ['-', '+'].includes(t().v) ? unaire() : postfixe();
  function postfixe() {
    let a = primaire();
    for (;;) {
      if (est('op', '(') && !(t().esp && crochet > 0)) {
        const L = J[p++].L, args = [], av = crochet; crochet = 0;
        while (!est('op', ')')) {
          if (est('op', ',')) { p++; continue; }
          if (est('op', ':') && (J[p + 1].v === ')' || J[p + 1].v === ',')) { p++; args.push({ n: 'tout' }); continue; }
          args.push(expr());
          if (!est('op', ')') && !est('op', ',')) erreur('Dans les parenthèses, ' + nomDe(t()) + ' n’est pas attendu. Séparez les arguments par des virgules.');
        }
        p++; crochet = av; a = { n: 'appel', f: a, a: args, L };
      } else if (est('op', "'") || est('op', ".'")) { p++; a = { n: 'transp', a, L: t().L }; }
      else if (est('op', '.') && J[p + 1].k === 'id') {
        const L = J[p++].L, c = J[p++].v; a = { n: 'champ', a, c, L };
      } else return a;
    }
  }
  let crochet = 0;
  function primaire() {
    const x = t(); p++;
    if (x.k === 'nb') return { n: 'nb', v: x.v, L: x.L };
    if (x.k === 'txt') return { n: 'txt', v: x.v, L: x.L };
    if (x.k === 'id') return { n: 'id', v: x.v, L: x.L };
    if (x.k === 'fin') return { n: 'fin', L: x.L };
    if (x.k === 'op' && x.v === '(') { const av = crochet; crochet = 0; const e = expr(); prendre('op', ')', 'Il manque une parenthèse fermante « ) ».'); crochet = av; return { n: 'par', e, L: x.L }; }
    if (x.k === 'op' && x.v === '[') {
      const lignes = [[]], av = crochet; crochet = 1;
      while (!est('op', ']')) {
        if (est('op', ',')) { p++; continue; }
        if (est('op', ';')) { p++; lignes.push([]); continue; }
        lignes[lignes.length - 1].push(expr());
        if (!est('op', ']') && !est('op', ',') && !est('op', ';')) erreur('Dans la matrice, ' + nomDe(t()) + ' n’est pas attendu.');
      }
      p++; crochet = av; return { n: 'mat', l: lignes.filter(l => l.length), L: x.L };
    }
    if (x.k === 'op' && x.v === '@') {
      if (t().k === 'id') return { n: 'poignee', v: J[p++].v, L: x.L };
      prendre('op', '(', 'Après @, écrivez par exemple : f = @(x) x.^2'); const params = [];
      while (!est('op', ')')) { if (est('op', ',')) p++; else params.push(prendre('id', undefined, 'Nom de variable attendu après @( .').v); }
      p++; const av = crochet; crochet = 0; const e = expr(); crochet = av; return { n: 'anonyme', params, e, L: x.L };
    }
    p--; return erreur(x.k === 'eof' || x.v === '\n' || x.v === ';' ? 'L’instruction est incomplète : il manque une valeur.' : nomDe(x) + ' n’est pas attendu ici.' + (x.v === '=' ? ' Pour comparer deux valeurs, utilisez == .' : ''), x);
  }
  const programme = [];
  while (t().k !== 'eof') { programme.push(...bloc([])); if (est('mot', 'function')) definition(); else if (t().k !== 'eof') instruction(); }
  return { programme, fonctions };
}

/* ---------- Algèbre linéaire ---------- */
const transp = a => { const d = new Array(a.r * a.c); for (let i = 0; i < a.r; i++) for (let j = 0; j < a.c; j++) d[j + i * a.c] = a.d[i + j * a.r]; const m = new M(a.c, a.r, d, a.l); if (a.im) m.im = transp(new M(a.r, a.c, a.im)).d.map(x => -x); return m; };
const eye = (r, c) => { const m = new M(r, c); for (let i = 0; i < Math.min(r, c); i++) m.d[i + i * r] = 1; return m; };
const copie = a => new M(a.r, a.c, a.d.slice(), a.l);
const dim = a => a.r + '×' + a.c;
function produit(a, b) {
  if (a.r * a.c === 1 || b.r * b.c === 1) return terme(a, b, (x, y) => x * y, '.*');
  if (a.c !== b.r) echec('Produit impossible : ' + dim(a) + ' par ' + dim(b) + '. Le nombre de colonnes de la première matrice (' + a.c + ') doit être égal au nombre de lignes de la seconde (' + b.r + '). Pour multiplier terme à terme, utilisez .*');
  const m = new M(a.r, b.c);
  for (let j = 0; j < b.c; j++) for (let k = 0; k < a.c; k++) { const x = b.d[k + j * b.r]; for (let i = 0; i < a.r; i++) m.d[i + j * a.r] += a.d[i + k * a.r] * x; }
  return m;
}
function terme(a, b, f, o, l) {
  const r = a.r === b.r ? a.r : a.r === 1 ? b.r : b.r === 1 ? a.r : -1, c = a.c === b.c ? a.c : a.c === 1 ? b.c : b.c === 1 ? a.c : -1;
  if (r < 0 || c < 0) echec('Les tailles ne correspondent pas pour l’opération ' + o + ' : ' + dim(a) + ' et ' + dim(b) + '.');
  const m = new M(r, c, new Array(r * c), l), ar = a.r === 1 ? 0 : 1, ac = a.c === 1 ? 0 : a.r, br = b.r === 1 ? 0 : 1, bc = b.c === 1 ? 0 : b.r;
  for (let j = 0; j < c; j++) for (let i = 0; i < r; i++) m.d[i + j * r] = f(a.d[i * ar + j * ac], b.d[i * br + j * bc]);
  return m;
}
const carree = (a, quoi) => { if (a.r !== a.c) echec(quoi + ' demande une matrice carrée ; celle-ci est ' + dim(a) + '.'); return a.r; };
function decLU(a) {
  const n = a.r, m = a.c, u = copie(a), P = Array.from({ length: n }, (_, i) => i); let signe = 1;
  for (let k = 0; k < Math.min(n, m); k++) {
    let q = k; for (let i = k + 1; i < n; i++) if (Math.abs(u.d[i + k * n]) > Math.abs(u.d[q + k * n])) q = i;
    if (q !== k) { for (let j = 0; j < m; j++) { const x = u.d[k + j * n]; u.d[k + j * n] = u.d[q + j * n]; u.d[q + j * n] = x; } const x = P[k]; P[k] = P[q]; P[q] = x; signe = -signe; }
    if (u.d[k + k * n] === 0) continue;
    for (let i = k + 1; i < n; i++) { const f = u.d[i + k * n] /= u.d[k + k * n]; if (f) for (let j = k + 1; j < m; j++) u.d[i + j * n] -= f * u.d[k + j * n]; }
  }
  return { lu: u, P, signe };
}
function normeM(a, p) {
  if (p === 'fro') return Math.sqrt(a.d.reduce((s, x) => s + x * x, 0));
  if (a.r === 1 || a.c === 1) {
    if (p === Infinity) return a.d.reduce((s, x) => Math.max(s, Math.abs(x)), 0);
    if (p === -Infinity) return a.d.reduce((s, x) => Math.min(s, Math.abs(x)), Infinity);
    if (p === 1) return a.d.reduce((s, x) => s + Math.abs(x), 0);
    if (p === 2) { const m = a.d.reduce((s, x) => Math.max(s, Math.abs(x)), 0); return m && isFinite(m) ? m * Math.sqrt(a.d.reduce((s, x) => s + x / m * (x / m), 0)) : m; }
    return Math.pow(a.d.reduce((s, x) => s + Math.pow(Math.abs(x), p), 0), 1 / p);
  }
  if (!a.d.length) return 0;
  let m = 0;
  if (p === 1) { for (let j = 0; j < a.c; j++) { let s = 0; for (let i = 0; i < a.r; i++) s += Math.abs(a.d[i + j * a.r]); m = Math.max(m, s); } return m; }
  if (p === Infinity) { for (let i = 0; i < a.r; i++) { let s = 0; for (let j = 0; j < a.c; j++) s += Math.abs(a.d[i + j * a.r]); m = Math.max(m, s); } return m; }
  if (p === 2) return valSing(a)[0];
  return echec('Pour une matrice, norm accepte 1, 2, inf ou \'fro\'.');
}
/* Valeurs singulières (Jacobi unilatéral) */
function valSing(a0) {
  const a = a0.r >= a0.c ? copie(a0) : transp(a0), m = a.r, n = a.c;
  if (!a.d.every(isFinite)) echec('La matrice contient Inf ou NaN : calcul impossible.');
  for (let t = 0; t < 60; t++) {
    let fini = true;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      let x = 0, y = 0, z = 0;
      for (let i = 0; i < m; i++) { const u = a.d[i + p * m], v = a.d[i + q * m]; x += u * u; y += v * v; z += u * v; }
      if (Math.abs(z) <= 1e-16 * Math.sqrt(x * y) || z === 0) continue;
      fini = false; const k = (y - x) / (2 * z), w = (k >= 0 ? 1 : -1) / (Math.abs(k) + Math.sqrt(1 + k * k)), c = 1 / Math.sqrt(1 + w * w), s = c * w;
      for (let i = 0; i < m; i++) { const u = a.d[i + p * m], v = a.d[i + q * m]; a.d[i + p * m] = c * u - s * v; a.d[i + q * m] = s * u + c * v; }
    }
    if (fini) break;
  }
  const S = []; for (let j = 0; j < n; j++) { let s = 0; for (let i = 0; i < m; i++) s += a.d[i + j * m] ** 2; S.push(Math.sqrt(s)); }
  return S.sort((x, y) => y - x);
}
const symetrique = a => { if (a.r !== a.c) return false; for (let i = 0; i < a.r; i++) for (let j = 0; j < i; j++) if (a.d[i + j * a.r] !== a.d[j + i * a.r]) return false; return true; };
function vpSym(a0) {
  const n = a0.r, a = copie(a0), v = eye(n, n), A = (i, j) => a.d[i + j * n];
  for (let t = 0; t < 100; t++) {
    let hors = 0, tot = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = A(i, j) ** 2; tot += x; if (i !== j) hors += x; }
    if (hors <= 1e-32 * tot || !hors) break;
    for (let p = 0; p < n - 1; p++) for (let q = p + 1; q < n; q++) {
      const g = A(p, q); if (!g) continue;
      const k = (A(q, q) - A(p, p)) / (2 * g), w = (k >= 0 ? 1 : -1) / (Math.abs(k) + Math.sqrt(1 + k * k)), c = 1 / Math.sqrt(1 + w * w), s = c * w;
      for (let i = 0; i < n; i++) { const x = A(i, p), y = A(i, q); a.d[i + p * n] = c * x - s * y; a.d[i + q * n] = s * x + c * y; }
      for (let i = 0; i < n; i++) { const x = A(p, i), y = A(q, i); a.d[p + i * n] = c * x - s * y; a.d[q + i * n] = s * x + c * y; }
      for (let i = 0; i < n; i++) { const x = v.d[i + p * n], y = v.d[i + q * n]; v.d[i + p * n] = c * x - s * y; v.d[i + q * n] = s * x + c * y; }
    }
  }
  const o = Array.from({ length: n }, (_, i) => i).sort((x, y) => A(x, x) - A(y, y)), V = new M(n, n);
  o.forEach((k, j) => { let s = 1; for (let i = 0; i < n; i++) V.d[i + j * n] = s * v.d[i + k * n]; });
  return { w: o.map(k => A(k, k)), V };
}
/* Valeurs propres d'une matrice quelconque : Hessenberg puis QR (double décalage) */
function vpGen(a0) {
  const n = a0.r, a = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => a0.d[i + j * n])), wr = new Array(n).fill(0), wi = new Array(n).fill(0);
  if (!a0.d.every(isFinite)) echec('La matrice contient Inf ou NaN : calcul impossible.');
  for (let m = 1; m < n - 1; m++) {
    let x = 0, i = m; for (let j = m; j < n; j++) if (Math.abs(a[j][m - 1]) > Math.abs(x)) { x = a[j][m - 1]; i = j; }
    if (i !== m) { for (let j = m - 1; j < n; j++) { const y = a[i][j]; a[i][j] = a[m][j]; a[m][j] = y; } for (let j = 0; j < n; j++) { const y = a[j][i]; a[j][i] = a[j][m]; a[j][m] = y; } }
    if (x) for (i = m + 1; i < n; i++) { let y = a[i][m - 1]; if (y) { y /= x; a[i][m - 1] = y; for (let j = m; j < n; j++) a[i][j] -= y * a[m][j]; for (let j = 0; j < n; j++) a[j][m] += y * a[j][i]; } }
  }
  for (let i = 2; i < n; i++) for (let j = 0; j < i - 1; j++) a[i][j] = 0;
  let an = 0; for (let i = 0; i < n; i++) for (let j = Math.max(i - 1, 0); j < n; j++) an += Math.abs(a[i][j]);
  let nn = n - 1, t = 0, p = 0, q = 0, r = 0, s = 0, x, y, z, w;
  while (nn >= 0) {
    let its = 0, l;
    do {
      for (l = nn; l >= 1; l--) { s = Math.abs(a[l - 1][l - 1]) + Math.abs(a[l][l]); if (s === 0) s = an; if (Math.abs(a[l][l - 1]) <= 2.3e-16 * s) { a[l][l - 1] = 0; break; } }
      if (l < 0) l = 0;
      x = a[nn][nn];
      if (l === nn) { wr[nn] = x + t; wi[nn--] = 0; }
      else {
        y = a[nn - 1][nn - 1]; w = a[nn][nn - 1] * a[nn - 1][nn];
        if (l === nn - 1) {
          p = .5 * (y - x); q = p * p + w; z = Math.sqrt(Math.abs(q)); x += t;
          if (q >= 0) { z = p + (p >= 0 ? Math.abs(z) : -Math.abs(z)); wr[nn - 1] = wr[nn] = x + z; if (z) wr[nn] = x - w / z; wi[nn - 1] = wi[nn] = 0; }
          else { wr[nn - 1] = wr[nn] = x + p; wi[nn - 1] = z; wi[nn] = -z; }
          nn -= 2;
        } else {
          if (its === 100) echec('Le calcul des valeurs propres ne converge pas pour cette matrice.');
          if (its % 10 === 0 && its) { t += x; for (let i = 0; i <= nn; i++) a[i][i] -= x; s = Math.abs(a[nn][nn - 1]) + Math.abs(a[nn - 1][nn - 2]); y = x = .75 * s; w = -.4375 * s * s; }
          ++its; let m;
          for (m = nn - 2; m >= l; m--) {
            z = a[m][m]; r = x - z; s = y - z; p = (r * s - w) / a[m + 1][m] + a[m][m + 1]; q = a[m + 1][m + 1] - z - r - s; r = a[m + 2][m + 1];
            s = Math.abs(p) + Math.abs(q) + Math.abs(r); p /= s; q /= s; r /= s; if (m === l) break;
            const u = Math.abs(a[m][m - 1]) * (Math.abs(q) + Math.abs(r)), v = Math.abs(p) * (Math.abs(a[m - 1][m - 1]) + Math.abs(z) + Math.abs(a[m + 1][m + 1])); if (u <= 2.3e-16 * v) break;
          }
          for (let i = m + 2; i <= nn; i++) { a[i][i - 2] = 0; if (i !== m + 2) a[i][i - 3] = 0; }
          for (let k = m; k <= nn - 1; k++) {
            if (k !== m) { p = a[k][k - 1]; q = a[k + 1][k - 1]; r = 0; if (k !== nn - 1) r = a[k + 2][k - 1]; if ((x = Math.abs(p) + Math.abs(q) + Math.abs(r)) !== 0) { p /= x; q /= x; r /= x; } }
            const g = Math.sqrt(p * p + q * q + r * r); s = p >= 0 ? g : -g;
            if (s !== 0) {
              if (k === m) { if (l !== m) a[k][k - 1] = -a[k][k - 1]; } else a[k][k - 1] = -s * x;
              p += s; x = p / s; y = q / s; z = r / s; q /= p; r /= p;
              for (let j = k; j <= nn; j++) { p = a[k][j] + q * a[k + 1][j]; if (k !== nn - 1) { p += r * a[k + 2][j]; a[k + 2][j] -= p * z; } a[k + 1][j] -= p * y; a[k][j] -= p * x; }
              const mm = nn < k + 3 ? nn : k + 3;
              for (let i = l; i <= mm; i++) { p = x * a[i][k] + y * a[i][k + 1]; if (k !== nn - 1) { p += z * a[i][k + 2]; a[i][k + 2] -= p * r; } a[i][k + 1] -= p * q; a[i][k] -= p; }
            }
          }
        }
      }
    } while (l < nn - 1);
  }
  const o = wr.map((_, i) => i); return { re: o.map(i => wr[i]), im: o.map(i => wi[i]) };
}
/* QR de Householder (moindres carrés et fonction qr) */
function decQR(a) {
  const m = a.r, n = a.c, R = copie(a), Q = eye(m, m);
  for (let k = 0; k < Math.min(m - 1, n); k++) {
    let s = 0; for (let i = k; i < m; i++) s += R.d[i + k * m] ** 2; s = Math.sqrt(s); if (!s) continue;
    const v = []; for (let i = k; i < m; i++) v.push(R.d[i + k * m]); v[0] += v[0] >= 0 ? s : -s;
    const h = v.reduce((x, y) => x + y * y, 0); if (!h) continue;
    for (let j = 0; j < n; j++) { let z = 0; v.forEach((x, i) => { z += x * R.d[k + i + j * m]; }); z *= 2 / h; v.forEach((x, i) => { R.d[k + i + j * m] -= z * x; }); }
    for (let i = 0; i < m; i++) { let z = 0; v.forEach((x, j) => { z += x * Q.d[i + (k + j) * m]; }); z *= 2 / h; v.forEach((x, j) => { Q.d[i + (k + j) * m] -= z * x; }); }
    for (let i = k + 1; i < m; i++) R.d[i + k * m] = 0;
  }
  return { Q, R };
}

/* ---------- Exécution ---------- */
function Machine(sortie) {
  let ecrit = 0, format = 'short', t0 = Date.now(), graine = Date.now() % 2147483647, profondeur = 0, cadres = [], fonctions = {}, figs = [], fig = null, tenir = false, L = 0;
  const FIN = {}, SUITE = {}, RETOUR = {};
  function dire(s) { ecrit += s.length; if (ecrit > 400000) echec('Trop d’affichage : ajoutez des points-virgules (;) à la fin des lignes de votre boucle.'); sortie(s); }
  const avertir = s => dire('Attention : ' + s + '\n');
  const alea = () => { graine = graine * 48271 % 2147483647; return graine / 2147483647; };
  const gauss = () => Math.sqrt(-2 * Math.log(alea())) * Math.cos(2 * Math.PI * alea());

  /* Affichage des valeurs */
  const inf = x => x === Infinity ? 'Inf' : x === -Infinity ? '-Inf' : 'NaN';
  const exp = (x, d) => x.toExponential(d).replace(/e([+-])(\d)$/, 'e$10$2');
  function nbre(x) {
    if (!isFinite(x)) return inf(x);
    if (x === Math.floor(x) && Math.abs(x) < 1e10) return String(x === 0 ? 0 : x);
    const a = Math.abs(x), long = format === 'long';
    if (format === 'shorte') return exp(x, 4); if (format === 'longe') return exp(x, 15);
    if (a >= 1e-3 && a < 1e3) return x.toFixed(long ? Math.max(0, 15 - Math.max(0, Math.floor(Math.log10(a)))) : 4);
    return exp(x, long ? 15 : 4);
  }
  function corps(v) {
    if (v instanceof Txt) return v.s + '\n';
    if (v instanceof Fct) return descr(v) + '\n';
    if (v.im) return v.d.map((x, k) => '   ' + nbre(x) + (v.im[k] < 0 ? ' - ' : ' + ') + nbre(Math.abs(v.im[k])) + 'i\n').join('');
    if (v.r * v.c === 1) return '    ' + (v.d[0] < 0 ? '' : ' ') + nbre(v.d[0]) + '\n';
    const f = v.d.filter(isFinite), ent = f.every(x => x === Math.floor(x)), mx = f.reduce((s, x) => Math.max(s, Math.abs(x)), 0); let ech = 1, tete = '', ec, larg;
    if (ent && mx < 1e10) { ec = x => isFinite(x) ? String(x === 0 ? 0 : x) : inf(x); larg = Math.max(...v.d.map(x => ec(x).length)) + 3; larg = Math.max(larg, 6); }
    else {
      const dec = format === 'long' ? 15 : 4;
      if (/e$/.test(format)) { ec = x => isFinite(x) ? exp(x, format === 'longe' ? 15 : 4) : inf(x); larg = (format === 'longe' ? 15 : 4) + 10; }
      else {
        if (mx >= 1e3 || mx < 1e-3) { const e = Math.floor(Math.log10(mx)); ech = Math.pow(10, e); tete = '   1.0e' + (e < 0 ? '-' : '+') + String(Math.abs(e)).padStart(2, '0') + ' *\n\n'; }
        ec = x => !isFinite(x) ? inf(x) : x === 0 ? '0' : (x / ech).toFixed(dec); larg = Math.max(...v.d.map(x => ec(x).length)) + 3; larg = Math.max(larg, dec + 6);
      }
    }
    const parBloc = Math.max(1, Math.floor(54 / larg)); let s = tete;
    const lig = Math.min(v.r, 200);
    for (let j0 = 0; j0 < v.c && j0 < 200; j0 += parBloc) {
      const j1 = Math.min(v.c, j0 + parBloc);
      if (v.c > parBloc) s += (j0 ? '\n' : '') + '  Colonnes ' + (j0 + 1) + ' à ' + j1 + '\n\n';
      for (let i = 0; i < lig; i++) { for (let j = j0; j < j1; j++) s += ec(v.d[i + j * v.r]).padStart(larg); s += '\n'; }
    }
    return s + (v.r > 200 ? '   … (' + v.r + ' lignes au total)\n' : '');
  }
  const descr = f => f.corps ? '@(' + f.params.join(',') + ') ' + ecrire(f.corps) : '@' + f.nom;
  function ecrire(e) {
    switch (e.n) {
      case 'nb': return String(e.v); case 'txt': return "'" + e.v + "'"; case 'id': return e.v; case 'par': return '(' + ecrire(e.e) + ')'; case 'tout': return ':'; case 'fin': return 'end';
      case 'bin': return ecrire(e.a) + e.o + ecrire(e.b); case 'un': return e.o + ecrire(e.a); case 'transp': return ecrire(e.a) + "'"; case 'appel': return ecrire(e.f) + '(' + e.a.map(ecrire).join(',') + ')';
      case 'mat': return '[' + e.l.map(l => l.map(ecrire).join(',')).join(';') + ']'; case 'plage': return ecrire(e.a) + ':' + (e.pas ? ecrire(e.pas) + ':' : '') + ecrire(e.b); case 'poignee': return '@' + e.v; case 'anonyme': return '@(' + e.params.join(',') + ') ' + ecrire(e.e);
      default: return '…';
    }
  }
  function montrer(nom, v) {
    if (v === undefined) return;
    if (v instanceof Txt) return dire(nom + " =\n\n    '" + v.s + "'\n\n");
    if (v instanceof M && !v.d.length) return dire(nom + ' =\n\n     []  (matrice vide ' + dim(v) + ')\n\n');
    dire(nom + ' =\n\n' + (v instanceof Fct ? '    ' : '') + corps(v) + '\n');
  }

  /* Indices */
  function indices(a, n, quoi) {
    if (a === DEUX_POINTS) return Array.from({ length: n }, (_, i) => i);
    const m = num(a);
    if (m.l) { if (m.d.length > n && m.d.slice(n).some(Boolean)) echec('Le test logique utilisé comme indice est trop long pour ' + quoi + '.'); const r = []; m.d.forEach((x, i) => { if (x) r.push(i); }); return r; }
    return m.d.map(x => {
      if (x !== Math.floor(x)) echec('L’indice ' + nbre(x) + ' de ' + quoi + ' n’est pas un nombre entier.');
      if (x < 1) echec('L’indice ' + x + ' de ' + quoi + ' n’est pas valable : en MATLAB, les indices commencent à 1.');
      return x - 1;
    });
  }
  function lireIndice(v, args, nom) {
    if (v instanceof Txt) { const r = lireIndice(num(v), args, nom); return new Txt(r.d.map(x => String.fromCharCode(x)).join('')); }
    const quoi = nom || 'cette matrice';
    if (!args.length) return v;
    if (args.length === 1) {
      const a = args[0], n = v.r * v.c, I = indices(a, n, quoi), trop = I.find(i => i >= n);
      if (trop !== undefined) echec('L’indice ' + (trop + 1) + ' dépasse la taille de ' + quoi + ', qui contient ' + n + ' élément' + (n > 1 ? 's' : '') + ' (' + dim(v) + ').');
      const d = I.map(i => v.d[i]); let r, c;
      if (a === DEUX_POINTS) { r = n; c = 1; } else if (a.l && !(a.r === 1 || a.c === 1)) { r = d.length; c = 1; }
      else if ((v.r === 1 || v.c === 1) && v.r * v.c !== 1 && (a.r === 1 || a.c === 1)) { if (v.r === 1) { r = 1; c = d.length; } else { r = d.length; c = 1; } }
      else if (a.l) { if (a.r === 1) { r = 1; c = d.length; } else { r = d.length; c = 1; } } else { const t = taille(a); r = t[0]; c = t[1]; }
      const m = new M(r, c, d, v.l); if (v.im) { const im = I.map(i => v.im[i]); if (im.some(Boolean)) m.im = im; } return m;
    }
    if (args.length > 2) { args.slice(2).forEach(a => { if (a !== DEUX_POINTS && scal(a) !== 1) echec('Les tableaux à plus de deux dimensions ne sont pas pris en charge.'); }); }
    const I = indices(args[0], v.r, quoi), J = indices(args[1], v.c, quoi), ti = I.find(i => i >= v.r), tj = J.find(j => j >= v.c);
    if (ti !== undefined) echec('La ligne ' + (ti + 1) + ' n’existe pas : ' + quoi + ' est de taille ' + dim(v) + '.');
    if (tj !== undefined) echec('La colonne ' + (tj + 1) + ' n’existe pas : ' + quoi + ' est de taille ' + dim(v) + '.');
    const m = new M(I.length, J.length, new Array(I.length * J.length), v.l);
    for (let j = 0; j < J.length; j++) for (let i = 0; i < I.length; i++) m.d[i + j * I.length] = v.d[I[i] + J[j] * v.r];
    return m;
  }
  function ecrireIndice(v0, args, x, nom, vide) {
    const estTexte = v0 instanceof Txt; let v = v0 === undefined ? new M(0, 0) : copie(num(v0));
    if (vide) {
      if (args.length === 1) { const n = v.d.length, S = new Set(indices(args[0], n, nom)); if (v.r !== 1 && v.c !== 1) echec('Pour supprimer dans une matrice, indiquez une ligne ou une colonne entière, par exemple ' + nom + '(2,:) = [].'); const d = v.d.filter((_, i) => !S.has(i)); v = v.r === 1 ? ligne(d) : colonne(d); }
      else {
        const parL = args[1] === DEUX_POINTS, S = new Set(indices(args[parL ? 0 : 1], parL ? v.r : v.c, nom)); if (!parL && args[0] !== DEUX_POINTS) echec('Pour supprimer, il faut une ligne ou une colonne entière, par exemple ' + nom + '(2,:) = [].');
        const K = Array.from({ length: parL ? v.r : v.c }, (_, i) => i).filter(i => !S.has(i)), k = ligne(K.map(i => i + 1)); v = lireIndice(v, parL ? [k, DEUX_POINTS] : [DEUX_POINTS, k], nom);
      }
      return estTexte ? new Txt(v.d.map(c => String.fromCharCode(c)).join('')) : v;
    }
    const w = num(x), un = w.d.length === 1; if (!w.l) v.l = false;
    const agrandir = (r, c) => { if (r <= v.r && c <= v.c) return; const m = new M(Math.max(r, v.r), Math.max(c, v.c)); for (let j = 0; j < v.c; j++) for (let i = 0; i < v.r; i++) m.d[i + j * m.r] = v.d[i + j * v.r]; v = m; };
    if (args.length === 1) {
      const n = v.d.length, I = indices(args[0], n, nom);
      if (!un && I.length !== w.d.length) echec('On ne peut pas ranger ' + w.d.length + ' valeurs dans ' + I.length + ' case' + (I.length > 1 ? 's' : '') + ' de ' + nom + '.');
      const mx = I.reduce((a, b) => Math.max(a, b + 1), 0);
      if (mx > n) { if (!n) agrandir(1, mx); else if (v.r === 1) agrandir(1, mx); else if (v.c === 1) agrandir(mx, 1); else echec('L’indice ' + mx + ' dépasse la taille de ' + nom + ' (' + dim(v) + '). Utilisez deux indices : ' + nom + '(ligne, colonne).'); }
      I.forEach((i, k) => { v.d[i] = w.d[un ? 0 : k]; });
    } else {
      const nl = args[0] === DEUX_POINTS && !v.r ? w.r : v.r, nc = args[1] === DEUX_POINTS && !v.c ? w.c : v.c, I = indices(args[0], nl, nom), J = indices(args[1], nc, nom);
      if (!un && !(w.r === I.length && w.c === J.length) && !(w.d.length === I.length * J.length && (w.r === 1 || w.c === 1) && (I.length === 1 || J.length === 1))) echec('Les tailles ne correspondent pas : on ne peut pas ranger une matrice ' + dim(w) + ' dans une zone ' + I.length + '×' + J.length + ' de ' + nom + '.');
      agrandir(I.reduce((a, b) => Math.max(a, b + 1), 0), J.reduce((a, b) => Math.max(a, b + 1), 0));
      for (let j = 0; j < J.length; j++) for (let i = 0; i < I.length; i++) v.d[I[i] + J[j] * v.r] = w.d[un ? 0 : i + j * I.length];
    }
    return estTexte && x instanceof Txt ? new Txt(v.d.map(c => String.fromCharCode(c)).join('')) : v;
  }

  /* Opérateurs */
  const REL = { '==': (x, y) => +(x === y), '~=': (x, y) => +(x !== y), '<': (x, y) => +(x < y), '<=': (x, y) => +(x <= y), '>': (x, y) => +(x > y), '>=': (x, y) => +(x >= y), '&': (x, y) => +(!!x && !!y), '|': (x, y) => +(!!x || !!y) };
  const pow = (x, y) => { const z = Math.pow(x, y); if (z !== z && x === x && y === y) echec('La puissance ' + nbre(x) + '^' + nbre(y) + ' donne un nombre complexe, non pris en charge ici.'); return z; };
  function resoudre(a, b) {
    if (a.d.length === 1) return terme(b, a, (x, y) => x / y, '\\');
    if (a.r !== b.r) echec('Système impossible : A a ' + a.r + ' lignes mais b en a ' + b.r + '.');
    if (a.r !== a.c) {
      const { Q, R } = decQR(a), y = produit(transp(Q), b), n = a.c; if (a.r < n) echec('Le système a moins d’équations que d’inconnues : non pris en charge ici.');
      const x = new M(n, b.c); for (let j = 0; j < b.c; j++) for (let i = n - 1; i >= 0; i--) { let s = y.d[i + j * y.r]; for (let k = i + 1; k < n; k++) s -= R.d[i + k * R.r] * x.d[k + j * n]; x.d[i + j * n] = s / R.d[i + i * R.r]; } return x;
    }
    const n = a.r, { lu, P } = decLU(a), x = new M(n, b.c); let mn = Infinity, mx = 0;
    for (let i = 0; i < n; i++) { const p = Math.abs(lu.d[i + i * n]); mn = Math.min(mn, p); mx = Math.max(mx, p); }
    if (!mn) avertir('la matrice est singulière (déterminant nul).'); else if (mn / mx < 1e-15) avertir('la matrice est presque singulière : le résultat peut être imprécis.');
    for (let j = 0; j < b.c; j++) {
      for (let i = 0; i < n; i++) { let s = b.d[P[i] + j * n]; for (let k = 0; k < i; k++) s -= lu.d[i + k * n] * x.d[k + j * n]; x.d[i + j * n] = s; }
      for (let i = n - 1; i >= 0; i--) { let s = x.d[i + j * n]; for (let k = i + 1; k < n; k++) s -= lu.d[i + k * n] * x.d[k + j * n]; x.d[i + j * n] = s / lu.d[i + i * n]; }
    }
    return x;
  }
  function binaire(o, a, b) {
    if (o === '==' && a instanceof Txt && b instanceof Txt && a.s.length !== b.s.length) echec('Pour comparer deux textes, utilisez strcmp(a, b).');
    a = num(a, 'La valeur à gauche de ' + o); b = num(b, 'La valeur à droite de ' + o);
    switch (o) {
      case '+': return terme(a, b, (x, y) => x + y, '+'); case '-': return terme(a, b, (x, y) => x - y, '-');
      case '.*': return terme(a, b, (x, y) => x * y, '.*'); case './': return terme(a, b, (x, y) => x / y, './'); case '.\\': return terme(a, b, (x, y) => y / x, '.\\'); case '.^': return terme(a, b, pow, '.^');
      case '*': return produit(a, b); case '\\': return resoudre(a, b);
      case '/': if (b.d.length === 1) return terme(a, b, (x, y) => x / y, '/'); if (a.c !== b.c) echec('Division impossible : ' + dim(a) + ' par ' + dim(b) + '. Pour diviser terme à terme, utilisez ./'); return transp(resoudre(transp(b), transp(a)));
      case '^': {
        if (a.d.length === 1 && b.d.length === 1) return sc(pow(a.d[0], b.d[0])); if (b.d.length !== 1) echec('L’exposant doit être un nombre.'); if (a.r !== a.c) echec('A^n demande une matrice carrée ; celle-ci est ' + dim(a) + '. Pour élever chaque élément à une puissance, utilisez .^');
        let n = b.d[0]; if (n !== Math.floor(n)) echec('L’exposant d’une matrice doit être un entier.'); let x = n < 0 ? resoudre(a, eye(a.r, a.r)) : a, r = eye(a.r, a.r); n = Math.abs(n); while (n) { if (n % 2) r = produit(r, x); x = produit(x, x); n = Math.floor(n / 2); } return r;
      }
      default: return terme(a, b, REL[o], o, true);
    }
  }
  function plage(a, pas, b) {
    if (pas === 0 || !(isFinite(a) && isFinite(b))) return new M(1, 0); const n = Math.floor((b - a) / pas * (1 + 1e-15) + 1e-10); if (n < 0) return new M(1, 0);
    if (n > 5e6) echec('Cette plage contient trop de valeurs.'); return ligne(Array.from({ length: n + 1 }, (_, k) => a + k * pas));
  }
  function assembler(lignes) {
    if (lignes.some(l => l.some(v => v instanceof Fct))) echec('Une matrice ne peut pas contenir une fonction.');
    if (lignes.length === 1 && lignes[0].some(v => v instanceof Txt)) return new Txt(lignes[0].map(v => v instanceof Txt ? v.s : num(v).d.map(x => String.fromCharCode(x)).join('')).join(''));
    const L = lignes.map(l => {
      const v = l.map(x => num(x)).filter(m => m.d.length || (m.r && l.length === 1)); if (!v.length) return new M(0, 0); const r = v[0].r;
      v.forEach(m => { if (m.r !== r) echec('Sur une même ligne, les blocs doivent avoir le même nombre de lignes (ici ' + r + ' et ' + m.r + ').'); });
      return new M(r, v.reduce((s, m) => s + m.c, 0), [].concat(...v.map(m => m.d)), v.every(m => m.l));
    }).filter(m => m.d.length);
    if (!L.length) return new M(0, 0); if (L.length === 1) return L[0]; const c = L[0].c;
    L.forEach((m, k) => { if (m.c !== c) echec('Toutes les lignes de la matrice doivent avoir la même longueur : la première a ' + c + ' colonnes, la ligne ' + (k + 1) + ' en a ' + m.c + '.'); });
    const r = L.reduce((s, m) => s + m.r, 0), R = new M(r, c, new Array(r * c), L.every(m => m.l)); let o = 0;
    L.forEach(m => { for (let j = 0; j < c; j++) for (let i = 0; i < m.r; i++) R.d[o + i + j * r] = m.d[i + j * m.r]; o += m.r; }); return R;
  }

  /* Évaluation */
  function val(e, P) { const r = vals(e, P, 1); if (r[0] === undefined) echec(e.n === 'appel' || e.n === 'id' ? '« ' + ecrire(e.f || e) + ' » ne renvoie aucune valeur.' : 'Valeur manquante.'); return r[0]; }
  function vals(e, P, ns) {
    if (e.L) L = e.L;
    switch (e.n) {
      case 'nb': return [sc(e.v)]; case 'txt': return [new Txt(e.v)]; case 'par': return [val(e.e, P)];
      case 'id': {
        if (Object.prototype.hasOwnProperty.call(P.v, e.v)) return [P.v[e.v]];
        return appeler(e.v, [], ns, P);
      }
      case 'fin': { const f = P.fin[P.fin.length - 1]; if (!f) echec('« end » ne peut être utilisé que dans un indice, par exemple x(end).'); const t = taille(f.v); return [sc(f.n === 1 ? t[0] * t[1] : f.k === 0 ? t[0] : f.k === 1 ? t[1] : 1)]; }
      case 'un': { const a = val(e.a, P); L = e.L; if (e.o === '~') { const m = num(a); return [new M(m.r, m.c, m.d.map(x => x ? 0 : 1), true)]; } const m = num(a); return [e.o === '-' ? new M(m.r, m.c, m.d.map(x => -x)) : m]; }
      case 'bin': {
        if (e.o === '&&') return [bool(vrai(val(e.a, P)) && vrai(val(e.b, P)))]; if (e.o === '||') return [bool(vrai(val(e.a, P)) || vrai(val(e.b, P)))];
        const a = val(e.a, P), b = val(e.b, P); L = e.L; return [binaire(e.o, a, b)];
      }
      case 'transp': { const a = val(e.a, P); return [a instanceof Txt ? transp(num(a)) : a instanceof Fct ? echec('On ne peut pas transposer une fonction.') : transp(a)]; }
      case 'plage': { const a = scal(val(e.a, P), 'Le début de la plage'), h = e.pas ? scal(val(e.pas, P), 'Le pas') : 1, b = scal(val(e.b, P), 'La fin de la plage'); return [plage(a, h, b)]; }
      case 'mat': { const r = e.l.map(l => l.map(x => val(x, P))); L = e.L; return [assembler(r)]; }
      case 'poignee': { const f = fonctions[e.v] || BASE[e.v]; if (!f) echec('La fonction « ' + e.v + ' » n’existe pas.'); return [new Fct(null, null, e.v)]; }
      case 'anonyme': return [new Fct(e.params, e.e, null, Object.assign({}, P.v))];
      case 'champ': { const a = val(e.a, P); if (a && a.erreur !== undefined && e.c === 'message') return [new Txt(a.erreur)]; return echec('Les structures (variable.champ) ne sont pas prises en charge dans cet atelier.'); }
      case 'appel': {
        if (e.f.n === 'id' && !Object.prototype.hasOwnProperty.call(P.v, e.f.v)) { const a = arguments_(e.a, null, P); L = e.L; return appeler(e.f.v, a, ns, P); }
        const f = val(e.f, P); if (f instanceof Fct) { const a = arguments_(e.a, null, P); L = e.L; return poignee(f, a, ns); }
        const a = arguments_(e.a, f, P); L = e.L; return [lireIndice(f, a, e.f.n === 'id' ? e.f.v : null)];
      }
      case 'tout': return [new Txt(':')];
      default: return echec('Expression non reconnue.');
    }
  }
  function arguments_(A, v, P) {
    return A.map((x, k) => { if (x.n === 'tout') return v ? DEUX_POINTS : new Txt(':'); if (v) P.fin.push({ v, k, n: A.length }); else P.fin.push(null); try { return val(x, P); } finally { P.fin.pop(); } });
  }
  function poignee(f, a, ns) {
    if (!f.corps) return appeler(f.nom, a, ns);
    if (a.length > f.params.length) echec('Trop d’arguments : cette fonction en attend ' + f.params.length + '.');
    const v = Object.assign({}, f.portee); f.params.forEach((p, i) => { if (i < a.length) v[p] = a[i]; }); const l = L, r = vals(f.corps, { v, fin: [] }, ns); L = l; return r;
  }
  function appeler(nom, a, ns, P) {
    const f = fonctions[nom];
    if (f) {
      if (a.length > f.params.length) echec('Trop d’arguments pour ' + nom + ' : ' + a.length + ' donnés, ' + f.params.length + ' attendus.');
      if (ns > Math.max(1, f.sorties.length)) echec('La fonction ' + nom + ' renvoie ' + f.sorties.length + ' résultat' + (f.sorties.length > 1 ? 's' : '') + ', pas ' + ns + '.');
      if (++profondeur > 200) { profondeur = 0; echec('Trop d’appels imbriqués : la fonction ' + nom + ' s’appelle sans fin.'); }
      const v = {}; f.params.forEach((p, i) => { if (i < a.length && p !== '~') v[p] = a[i]; }); const Q = { v, fin: [], na: a.length, ns, f }, l = L;
      try { executer(f.corps, Q); } catch (s) { if (s !== RETOUR) throw s; }
      profondeur--; L = l;
      return f.sorties.slice(0, Math.max(1, ns)).map((s, i) => { if (v[s] === undefined && (i < ns || i === 0) && ns > 0) echec('Dans la fonction ' + nom + ', la variable de sortie « ' + s + ' » n’a pas reçu de valeur.'); return v[s]; });
    }
    if (nom === 'nargin' && P && P.f) return [sc(P.na)]; if (nom === 'nargout' && P && P.f) return [sc(P.ns)];
    if (nom === 'exist') return [sc(P.v[texte(a[0])] !== undefined ? 1 : fonctions[texte(a[0])] ? 2 : 0)];
    if (nom === 'who' || nom === 'whos') { Object.keys(P.v).forEach(k => dire('  ' + k.padEnd(12) + taille(P.v[k]).join('×') + '\n')); return []; }
    const b = Object.prototype.hasOwnProperty.call(BASE, nom) && BASE[nom];
    if (!b) echec('« ' + nom + ' » n’est pas défini.' + proche(nom, P)); const r = b(a, ns); return r === undefined ? [] : Array.isArray(r) ? r : [r];
  }
  function proche(nom, P) {
    const tous = Object.keys(P ? P.v : {}).concat(Object.keys(fonctions), Object.keys(BASE)), bas = nom.toLowerCase(), t = tous.find(x => x !== nom && x.toLowerCase() === bas) || tous.find(x => x.length > 3 && dist(x, nom) === 1);
    return t ? ' Vouliez-vous écrire « ' + t + ' » ? (MATLAB distingue les majuscules et les minuscules.)' : ' Donnez-lui une valeur avant de l’utiliser, ou vérifiez l’orthographe.';
  }
  function dist(a, b) { if (Math.abs(a.length - b.length) > 1) return 9; let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; return Math.max(a.length, b.length) - i - j; }

  function executer(B, P) {
    for (const e of B) {
      L = e.L;
      switch (e.n) {
        case 'expr': {
          const estVar = e.e.n === 'id' && P.v[e.e.v] !== undefined, r = vals(e.e, P, estVar ? 1 : 0)[0];
          if (r !== undefined) { if (!estVar) P.v.ans = r; if (!e.q) montrer(estVar ? e.e.v : 'ans', r); } break;
        }
        case 'aff': {
          const vide = e.c.i && e.v.n === 'mat' && !e.v.l.length; affecter(e.c, vide ? null : val(e.v, P), P, vide); L = e.L; if (!e.q) montrer(e.c.v, P.v[e.c.v]); break;
        }
        case 'multi': {
          const r = vals(e.e, P, e.c.length); L = e.L; e.c.forEach((c, i) => { if (!c) return; if (r[i] === undefined) echec('L’expression de droite ne renvoie pas assez de résultats (' + r.filter(x => x !== undefined).length + ' au lieu de ' + e.c.length + ').'); affecter(c, r[i], P); if (!e.q) montrer(c.v, P.v[c.v]); }); break;
        }
        case 'si': { let ok = false; for (const [c, b] of e.cas) if (vrai(val(c, P))) { executer(b, P); ok = true; break; } if (!ok && e.sinon) executer(e.sinon, P); break; }
        case 'tant': while (vrai(val(e.c, P))) if (tour(e.b, P)) break; break;
        case 'faire': do { if (tour(e.b, P)) break; } while (!vrai(val(e.c, P))); break;
        case 'pour': {
          const m = num(val(e.e, P)); if (!m.r) break;
          for (let j = 0; j < m.c; j++) { P.v[e.v] = m.r === 1 ? sc(m.d[j]) : new M(m.r, 1, m.d.slice(j * m.r, (j + 1) * m.r)); if (tour(e.b, P)) break; } break;
        }
        case 'choix': {
          const x = val(e.e, P), eg = y => x instanceof Txt || y instanceof Txt ? x instanceof Txt && y instanceof Txt && x.s === y.s : num(y).d.includes(scal(x)); let ok = false;
          for (const [c, b] of e.cas) if (eg(val(c, P))) { executer(b, P); ok = true; break; } if (!ok && e.sinon) executer(e.sinon, P); break;
        }
        case 'essai': {
          const pr = profondeur; try { executer(e.b, P); } catch (x) { if (!(x instanceof Erreur)) throw x; profondeur = pr; P.fin = []; if (e.v) P.v[e.v] = { erreur: x.message }; executer(e.r, P); } break;
        }
        case 'break': throw FIN; case 'continue': throw SUITE; case 'return': throw RETOUR; case 'cmd': commande(e.a, P); break; default:
      }
    }
  }
  function tour(b, P) { try { executer(b, P); } catch (s) { if (s === FIN) return true; if (s !== SUITE) throw s; } return false; }
  function affecter(c, v, P, vide) {
    if (!c.i) { P.v[c.v] = v; return; } const av = P.v[c.v]; if (av instanceof Fct) echec('« ' + c.v + ' » est une fonction : on ne peut pas modifier une de ses cases.');
    if (v instanceof Fct) echec('On ne peut pas ranger une fonction dans une case de matrice.');
    const a = arguments_(c.i, av === undefined ? new M(0, 0) : av, P); if (vide && av === undefined) echec('« ' + c.v + ' » n’est pas défini.'); P.v[c.v] = ecrireIndice(av, a, v, c.v, vide);
  }
  function commande(a, P) {
    const c = a[0], o = a.slice(1);
    if (c === 'format') format = o.length > 1 && /^e/i.test(o[1]) ? o[0].toLowerCase() + 'e' : { long: 'long', longe: 'longe', shorte: 'shorte' }[(o[0] || 'short').toLowerCase()] || 'short';
    else if (c === 'clear' || c === 'clearvars') { if (!o.length || o[0] === 'all') P.v = Object.assign(P.v, {}), Object.keys(P.v).forEach(k => delete P.v[k]); else o.forEach(k => delete P.v[k]); }
    else if (c === 'hold') tenir = o[0] ? o[0] === 'on' : !tenir; else if (c === 'grid') { tracer(); fig.grille = o[0] !== 'off'; } else if (c === 'close') { figs.length = 0; fig = null; tenir = false; }
    else if (c === 'clc') sortie('\f');
  }

  /* Graphiques */
  function tracer() { if (!fig) { fig = { series: [], legende: [] }; figs.push(fig); } return fig; }
  function courbes(a, lx, ly) {
    a = a.slice(); tracer(); if (!tenir) { fig.series = []; fig.legende = []; } fig.logx = lx || (tenir && fig.logx); fig.logy = ly || (tenir && fig.logy);
    while (a.length) {
      let x, y, s = {}; const p = num(a.shift());
      if (a.length && a[0] instanceof M) { x = p; y = num(a.shift()); } else { y = p; x = null; }
      if (a.length && a[0] instanceof Txt && !/^(linewidth|color|marker|markersize|linestyle|displayname|markerfacecolor|markeredgecolor)$/i.test(a[0].s)) s = style(a.shift().s);
      while (a.length && a[0] instanceof Txt) { const k = a.shift().s.toLowerCase(), v = a.shift(); if (v === undefined) echec('Il manque une valeur après \'' + k + '\' dans le graphique.'); if (k === 'linewidth') s.ep = scal(v); if (k === 'displayname') s.nom = texte(v); if (k === 'color' && v instanceof Txt) s.couleur = style(v.s).couleur; if (k === 'marker') s.marque = texte(v); if (k === 'linestyle') s.trait = texte(v); }
      if (y.r !== 1 && y.c !== 1) { if (!x) x = colonne(Array.from({ length: y.r }, (_, i) => i + 1)); } else { const n = y.d.length; y = colonne(y.d); if (!x) x = colonne(Array.from({ length: n }, (_, i) => i + 1)); }
      if (x.d.length !== y.r) echec('Dans le graphique, x et y n’ont pas la même longueur (' + x.d.length + ' et ' + y.r + ').');
      for (let j = 0; j < y.c; j++) fig.series.push(Object.assign({ x: x.d.slice(), y: y.d.slice(j * y.r, (j + 1) * y.r) }, s));
    }
  }
  function style(s) { const r = {}, c = /[rgbkmcy]/.exec(s), m = /[o+*.xsd^v]/.exec(s.replace('-.', '')), t = /--|-\.|:|-/.exec(s); if (c) r.couleur = c[0]; if (m) r.marque = m[0]; r.trait = t ? t[0] : m ? 'aucun' : '-'; return r; }

  /* Mise en forme de fprintf / sprintf */
  function formater(f, args) {
    f = f.replace(/\\(n|t|r|\\|')/g, (_, c) => ({ n: '\n', t: '\t', r: '', '\\': '\\', "'": "'" })[c]);
    const V = []; args.forEach(a => { if (a instanceof Txt) V.push(a.s); else if (a instanceof Fct) V.push(descr(a)); else num(a).d.forEach(x => V.push(x)); });
    const M_ = f.match(/%%|%[-+ 0#]*(?:\*|\d+)?(?:\.\d+)?[diufeEgGsxcX]|%|[^%]+/g) || [], nb = M_.filter(m => /^%./.test(m) && m !== '%%').length; let k = 0, s = '';
    do {
      for (const m of M_) {
        if (m === '%%') { s += '%'; continue; } if (m[0] !== '%' || m === '%') { s += m; continue; } if (V.length && k >= V.length) return s;
        const [, dr, l, , pr, t] = /^%([-+ 0#]*)(\*|\d+)?(\.(\d+))?(\w)$/.exec(m); let x = V.length ? V[k++] : undefined, y;
        if (x === undefined) y = ''; else if (typeof x === 'string') { if (/[sc]/.test(t)) y = pr !== undefined ? x.slice(0, +pr) : x; else if (x.length === 1) { y = String(x.charCodeAt(0)); } else y = x; }
        else if (!isFinite(x)) y = inf(x); else if (/[diuxX]/.test(t)) y = x === Math.floor(x) ? (/[xX]/.test(t) ? x.toString(16) : String(x === 0 ? 0 : x)) : exp(x, 6);
        else if (t === 'f') y = x.toFixed(pr === undefined ? 6 : Math.min(100, +pr)); else if (/[eE]/.test(t)) y = exp(x, pr === undefined ? 6 : Math.min(100, +pr));
        else if (/[gG]/.test(t)) y = gen(x, pr === undefined ? 6 : +pr || 1); else y = t === 'c' ? String.fromCharCode(x) : gen(x, 5);
        if (/\+/.test(dr) && typeof x === 'number' && x >= 0) y = '+' + y; else if (/ /.test(dr) && typeof x === 'number' && x >= 0) y = ' ' + y;
        if (l && l !== '*') y = /-/.test(dr) ? y.padEnd(+l) : /0/.test(dr) && typeof x === 'number' && isFinite(x) ? (/^[-+]/.test(y) ? y[0] + y.slice(1).padStart(+l - 1, '0') : y.padStart(+l, '0')) : y.padStart(+l); s += y;
      }
    } while (nb && k < V.length);
    return s;
  }
  function gen(x, p) { if (x === 0) return '0'; if (!isFinite(x)) return inf(x); const e = Math.floor(Math.log10(Math.abs(+x.toExponential(p - 1)))); return e < -5 || e >= p ? exp(+x, p - 1).replace(/\.?0+e/, 'e') : x.toFixed(Math.max(0, p - 1 - e)).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, ''); }

  /* Fonctions disponibles */
  const chaque = (f, nom) => a => { if (!a.length) echec('Il manque un argument, par exemple ' + nom + '(x).'); const m = num(a[0]); return new M(m.r, m.c, m.d.map(x => { const y = f(x); if (y !== y && x === x) echec(nom + '(' + nbre(x) + ') n’est pas un nombre réel.'); return y; })); };
  const dims = (a, quoi) => { if (a.length && a[a.length - 1] instanceof Txt) a = a.slice(0, -1); if (!a.length) return [1, 1]; const m = num(a[0]); const [r, c] = a.length > 1 ? [entier(a[0], 'Le nombre de lignes'), entier(a[1], 'Le nombre de colonnes')] : m.d.length === 2 ? m.d : [entier(a[0], 'La taille'), m.d[0]]; if (r * c > 4e6) echec('Cette matrice est trop grande pour l’atelier (' + r + '×' + c + ').'); return [Math.max(0, r), Math.max(0, c)]; };
  const remplir = f => a => { const [r, c] = dims(a); return new M(r, c, Array.from({ length: r * c }, f)); };
  const parDim = (m, d) => d || (m.r === 1 ? 2 : 1);
  function reduire(m, d, f, l) {
    if (!m.r && !m.c) return new M(1, 1, [f([])], l); d = parDim(m, d); const n = d === 1 ? m.c : m.r, R = [];
    for (let k = 0; k < n; k++) { const v = []; if (d === 1) for (let i = 0; i < m.r; i++) v.push(m.d[i + k * m.r]); else for (let j = 0; j < m.c; j++) v.push(m.d[k + j * m.r]); R.push(f(v)); } return d === 1 ? new M(1, n, R, l) : new M(n, 1, R, l);
  }
  const red = (f, l) => a => reduire(num(a[0]), a[1] && entier(a[1], 'La dimension'), f, l);
  function cumul(m, d, f, x0) { d = parDim(m, d); const R = copie(m); R.l = false; if (d === 1) for (let j = 0; j < m.c; j++) { let s = x0; for (let i = 0; i < m.r; i++) R.d[i + j * m.r] = s = f(s, m.d[i + j * m.r]); } else for (let i = 0; i < m.r; i++) { let s = x0; for (let j = 0; j < m.c; j++) R.d[i + j * m.r] = s = f(s, m.d[i + j * m.r]); } return R; }
  const extr = (mieux, nom) => (a, ns) => {
    if (a.length === 2 && num(a[1]).d.length) return terme(num(a[0]), num(a[1]), (x, y) => y !== y || mieux(x, y) || x === y ? x : y, nom); const m = num(a[0]); if (!m.d.length) return [new M(0, 0), new M(0, 0)];
    const pos = v => { let k = -1; v.forEach((x, i) => { if (x === x && (k < 0 || mieux(x, v[k]))) k = i; }); return k < 0 ? 0 : k; }, d = a[2] && entier(a[2]); return [reduire(m, d, v => v[pos(v)]), reduire(m, d, v => pos(v) + 1)];
  };
  const triang = (f) => a => { const m = num(a[0]), k = a[1] ? entier(a[1]) : 0, R = copie(m); for (let j = 0; j < m.c; j++) for (let i = 0; i < m.r; i++) if (!f(i, j, k)) R.d[i + j * m.r] = 0; return R; };
  const somme = v => v.reduce((x, y) => x + y, 0), moy = v => somme(v) / v.length, vari = v => { const m = moy(v); return v.length < 2 ? 0 : somme(v.map(x => (x - m) ** 2)) / (v.length - 1); };
  const med = v => { const w = v.slice().sort((x, y) => x - y), n = w.length; return n ? n % 2 ? w[(n - 1) / 2] : (w[n / 2 - 1] + w[n / 2]) / 2 : NaN; };
  const egal = (x, y) => x instanceof Txt || y instanceof Txt ? x instanceof Txt && y instanceof Txt && x.s === y.s : x.r === y.r && x.c === y.c && x.d.every((v, i) => v === y.d[i]);
  const test = f => a => bool(f(a[0], taille(a[0])));
  const graph = k => a => { tracer(); fig[k] = a[0] instanceof Txt ? a[0].s : ''; };
  const appelF = (f, a, ns) => f instanceof Txt ? appeler(f.s, a, ns) : f instanceof Fct ? poignee(f, a, ns) : echec('Le premier argument doit être une fonction, par exemple @(x) x.^2 ou @sin.');
  const absent = m => () => echec(m);

  const BASE = {
    pi: () => sc(Math.PI), Inf: a => a.length ? remplir(() => Infinity)(a) : sc(Infinity), inf: a => BASE.Inf(a), NaN: a => a.length ? remplir(() => NaN)(a) : sc(NaN), nan: a => BASE.NaN(a),
    eps: a => sc(a.length ? (x => { x = Math.abs(x); return x ? Math.pow(2, Math.floor(Math.log2(x)) - 52) : 4.9407e-324; })(scal(a[0])) : 2 ** -52), realmax: () => sc(Number.MAX_VALUE), realmin: () => sc(2.2250738585072014e-308),
    true: a => { const m = remplir(() => 1)(a); m.l = true; return m; }, false: a => { const m = remplir(() => 0)(a); m.l = true; return m; },
    zeros: remplir(() => 0), ones: remplir(() => 1), eye: a => eye(...dims(a)), rand: a => a[0] instanceof Txt ? undefined : remplir(alea)(a), randn: a => a[0] instanceof Txt ? undefined : remplir(gauss)(a), rng: a => { graine = a[0] instanceof M ? (Math.abs(scal(a[0])) * 7919 + 12345) % 2147483646 + 1 : 12345; },
    randi: a => { const b = num(a[0]).d, lo = b.length > 1 ? b[0] : 1, hi = b[b.length - 1]; return remplir(() => lo + Math.floor(alea() * (hi - lo + 1)))(a.slice(1)); },
    magic: a => { const n = entier(a[0]), m = new M(n, n); if (n % 2) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) m.d[i + j * n] = n * ((i + j + 2 - (n + 3) / 2 + n) % n) + (i + 2 * j + 1) % n + 1; else if (n % 4 === 0) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * n + j + 1; m.d[i + j * n] = (i % 4 === j % 4 || i % 4 + j % 4 === 3) ? n * n + 1 - x : x; } else echec('magic(n) est disponible ici pour n impair ou multiple de 4.'); return m; },
    hilb: a => { const n = entier(a[0]), m = new M(n, n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) m.d[i + j * n] = 1 / (i + j + 1); return m; },
    linspace: a => { const x = scal(a[0]), y = scal(a[1]), n = a[2] ? entier(a[2]) : 100; return ligne(Array.from({ length: n }, (_, k) => k === n - 1 ? y : x + (y - x) * k / (n - 1))); },
    logspace: a => { const x = scal(a[0]), y = scal(a[1]), n = a[2] ? entier(a[2]) : 50; return ligne(Array.from({ length: n }, (_, k) => Math.pow(10, x + (y - x) * k / (n - 1)))); }, colon: a => a.length > 2 ? plage(scal(a[0]), scal(a[1]), scal(a[2])) : plage(scal(a[0]), 1, scal(a[1])),
    size: (a, ns) => { if (!a.length) echec('Il manque la matrice : size(A).'); const t = taille(a[0]); return a[1] ? sc(t[entier(a[1]) - 1] === undefined ? 1 : t[entier(a[1]) - 1]) : ns > 1 ? [sc(t[0]), sc(t[1])] : ligne(t); },
    length: a => { const t = taille(a[0]); return sc(t[0] * t[1] ? Math.max(...t) : 0); }, numel: a => { const t = taille(a[0]); return sc(t[0] * t[1]); }, ndims: () => sc(2), rows: a => sc(taille(a[0])[0]), columns: a => sc(taille(a[0])[1]),
    diag: a => { const m = num(a[0]), k = a[1] ? entier(a[1]) : 0; if (m.r === 1 || m.c === 1) { const n = m.d.length + Math.abs(k), R = new M(n, n); m.d.forEach((x, i) => { R.d[i + Math.max(0, -k) + (i + Math.max(0, k)) * n] = x; }); return R; } const v = []; for (let i = 0; i < m.r; i++) if (i + k >= 0 && i + k < m.c) v.push(m.d[i + (i + k) * m.r]); return colonne(v); },
    tril: triang((i, j, k) => j - i <= k), triu: triang((i, j, k) => j - i >= k), trace: a => { const m = num(a[0]), n = carree(m, 'trace'); let s = 0; for (let i = 0; i < n; i++) s += m.d[i + i * n]; return sc(s); },
    transpose: a => transp(num(a[0])), det: a => { const m = num(a[0]), n = carree(m, 'det'), { lu, signe } = decLU(m); let d = signe; for (let i = 0; i < n; i++) d *= lu.d[i + i * n]; return sc(d); },
    inv: a => { const m = num(a[0]); carree(m, 'inv'); return resoudre(m, eye(m.r, m.r)); }, rank: a => { const m = num(a[0]); if (!m.d.length) return sc(0); const s = valSing(m), t = a[1] ? scal(a[1]) : Math.max(m.r, m.c) * s[0] * 2 ** -52; return sc(s.filter(x => x > t).length); },
    svd: a => colonne(valSing(num(a[0]))), cond: a => { const m = num(a[0]); if (a[1]) { const p = a[1] instanceof Txt ? 'fro' : scal(a[1]); if (p !== 2) { carree(m, 'cond'); return sc(normeM(m, p) * normeM(resoudre(m, eye(m.r, m.r)), p)); } } const s = valSing(m); return sc(s[s.length - 1] ? s[0] / s[s.length - 1] : Infinity); },
    norm: a => sc(normeM(num(a[0]), a[1] === undefined ? 2 : a[1] instanceof Txt ? /^inf$/i.test(a[1].s) ? Infinity : /^fro$/i.test(a[1].s) ? 'fro' : echec('norm accepte 1, 2, inf ou \'fro\'.') : scal(a[1]))),
    lu: (a, ns) => { const m = num(a[0]), { lu, P } = decLU(m), n = m.r, k = Math.min(n, m.c), Lo = new M(n, k), U = new M(k, m.c); for (let i = 0; i < n; i++) for (let j = 0; j < m.c; j++) { const x = lu.d[i + j * n]; if (i > j) { if (j < k) Lo.d[i + j * n] = x; } else if (i < k) U.d[i + j * k] = x; if (i === j && j < k) Lo.d[i + j * n] = 1; } const Pm = new M(n, n); P.forEach((p, i) => { Pm.d[i + p * n] = 1; }); return ns < 2 ? lu : ns < 3 ? [produit(transp(Pm), Lo), U] : [Lo, U, Pm]; },
    chol: (a, ns) => { const m = num(a[0]), n = carree(m, 'chol'), R = new M(n, n); for (let j = 0; j < n; j++) { let s = m.d[j + j * n]; for (let k = 0; k < j; k++) s -= R.d[k + j * n] ** 2; if (!(s > 0)) { if (ns > 1) return [R, sc(j + 1)]; echec('La matrice n’est pas définie positive : la factorisation de Cholesky est impossible.'); } const p = R.d[j + j * n] = Math.sqrt(s); for (let i = j + 1; i < n; i++) { let q = m.d[j + i * n]; for (let k = 0; k < j; k++) q -= R.d[k + j * n] * R.d[k + i * n]; R.d[j + i * n] = q / p; } } return [a[1] instanceof Txt && a[1].s === 'lower' ? transp(R) : R, sc(0)]; },
    qr: (a, ns) => { const { Q, R } = decQR(num(a[0])); return ns < 2 ? R : [Q, R]; },
    eig: (a, ns) => {
      const m = num(a[0]), n = carree(m, 'eig'); if (!n) return new M(0, 1); const D = w => { const R = new M(n, n); w.forEach((x, i) => { R.d[i + i * n] = x; }); return R; };
      if (symetrique(m)) { const { w, V } = vpSym(m); return ns > 1 ? [V, D(w)] : colonne(w); } const { re, im } = vpGen(m), v = colonne(re); if (im.some(Boolean)) { v.im = im; if (ns > 1) echec('Les vecteurs propres complexes ne sont pas pris en charge ici.'); return v; } if (ns < 2) return v;
      const V = new M(n, n); re.forEach((l, k) => { const B = copie(m), h = 1e-10 * (normeM(m, Infinity) || 1); for (let i = 0; i < n; i++) B.d[i + i * n] -= l + h; const { lu, P } = decLU(B); let x = Array.from({ length: n }, (_, i) => 1 + .1 * i); for (let t = 0; t < 4; t++) { const y = []; for (let i = 0; i < n; i++) { let s = x[P[i]]; for (let j = 0; j < i; j++) s -= lu.d[i + j * n] * y[j]; y[i] = s; } for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let j = i + 1; j < n; j++) s -= lu.d[i + j * n] * y[j]; y[i] = s / (lu.d[i + i * n] || 1e-300); } const q = Math.hypot(...y); x = y.map(z => z / q); } x.forEach((z, i) => { V.d[i + k * n] = z; }); }); return [V, D(re)];
    },
    sum: red(somme), prod: red(v => v.reduce((x, y) => x * y, 1)), mean: red(moy), median: red(med), var: a => reduire(num(a[0]), 0, vari), std: a => reduire(num(a[0]), 0, v => Math.sqrt(vari(v))), any: red(v => +v.some(Boolean), true), all: red(v => +v.every(Boolean), true), nnz: a => sc(num(a[0]).d.filter(Boolean).length),
    cumsum: a => cumul(num(a[0]), a[1] && entier(a[1]), (s, x) => s + x, 0), cumprod: a => cumul(num(a[0]), a[1] && entier(a[1]), (s, x) => s * x, 1), max: extr((x, y) => x > y, 'max'), min: extr((x, y) => x < y, 'min'),
    diff: a => { const m = num(a[0]); if (m.r === 1) return ligne(m.d.slice(1).map((x, i) => x - m.d[i])); const R = new M(Math.max(0, m.r - 1), m.c); for (let j = 0; j < m.c; j++) for (let i = 0; i < R.r; i++) R.d[i + j * R.r] = m.d[i + 1 + j * m.r] - m.d[i + j * m.r]; return R; },
    abs: a => { const m = a[0]; if (m instanceof M && m.im) return new M(m.r, m.c, m.d.map((x, i) => Math.hypot(x, m.im[i]))); return chaque(Math.abs, 'abs')(a); }, real: a => new M(a[0].r, a[0].c, a[0].d.slice()), imag: a => new M(a[0].r, a[0].c, a[0].im ? a[0].im.slice() : undefined), isreal: a => bool(!a[0].im),
    sqrt: chaque(Math.sqrt, 'sqrt'), exp: chaque(Math.exp, 'exp'), log: chaque(Math.log, 'log'), log10: chaque(Math.log10, 'log10'), log2: chaque(Math.log2, 'log2'), sin: chaque(Math.sin, 'sin'), cos: chaque(Math.cos, 'cos'), tan: chaque(Math.tan, 'tan'), asin: chaque(Math.asin, 'asin'), acos: chaque(Math.acos, 'acos'), atan: chaque(Math.atan, 'atan'), sinh: chaque(Math.sinh, 'sinh'), cosh: chaque(Math.cosh, 'cosh'), tanh: chaque(Math.tanh, 'tanh'),
    atan2: a => terme(num(a[0]), num(a[1]), Math.atan2, 'atan2'), hypot: a => terme(num(a[0]), num(a[1]), Math.hypot, 'hypot'), floor: chaque(Math.floor, 'floor'), ceil: chaque(Math.ceil, 'ceil'), fix: chaque(Math.trunc, 'fix'), sign: chaque(Math.sign, 'sign'), round: a => { const f = a[1] ? Math.pow(10, entier(a[1])) : 1; return chaque(x => isFinite(x) ? Math.sign(x) * Math.round(Math.abs(x) * f) / f : x, 'round')(a); },
    mod: a => terme(num(a[0]), num(a[1]), (x, y) => y === 0 ? x : x - Math.floor(x / y) * y, 'mod'), rem: a => terme(num(a[0]), num(a[1]), (x, y) => y === 0 ? x : x - Math.trunc(x / y) * y, 'rem'), power: a => binaire('.^', a[0], a[1]), times: a => binaire('.*', a[0], a[1]), mtimes: a => binaire('*', a[0], a[1]), plus: a => binaire('+', a[0], a[1]), minus: a => binaire('-', a[0], a[1]), rdivide: a => binaire('./', a[0], a[1]), mldivide: a => binaire('\\', a[0], a[1]), not: a => { const m = num(a[0]); return new M(m.r, m.c, m.d.map(x => +!x), true); }, and: a => binaire('&', a[0], a[1]), or: a => binaire('|', a[0], a[1]), xor: a => terme(num(a[0]), num(a[1]), (x, y) => +(!!x !== !!y), 'xor', true),
    factorial: chaque(n => { let r = 1; for (let k = 2; k <= n; k++) r *= k; return r; }, 'factorial'), nchoosek: a => { const n = entier(a[0]), k = entier(a[1]); let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return sc(Math.round(r)); }, gcd: a => terme(num(a[0]), num(a[1]), function g(x, y) { return y ? g(y, x % y) : Math.abs(x); }, 'gcd'), isprime: a => { const m = num(a[0]); return new M(m.r, m.c, m.d.map(n => { if (n < 2) return 0; for (let i = 2; i * i <= n; i++) if (n % i === 0) return 0; return 1; }), true); },
    find: (a, ns) => { const m = num(a[0]); let I = []; m.d.forEach((x, i) => { if (x) I.push(i); }); if (a[1]) I = I.slice(0, entier(a[1])); const f = v => m.r === 1 && m.c !== 1 ? ligne(v) : colonne(v); return ns > 1 ? [f(I.map(i => i % m.r + 1)), f(I.map(i => Math.floor(i / m.r) + 1))] : f(I.map(i => i + 1)); },
    sort: (a, ns) => { const m = num(a[0]), de = a.some(x => x instanceof Txt && /^desc/i.test(x.s)), R = copie(m), I = new M(m.r, m.c), par = m.r === 1, n = par ? m.c : m.r; for (let k = 0; k < (par ? 1 : m.c); k++) { const o = par ? 0 : k * m.r, v = m.d.slice(o, o + n).map((x, i) => [x, i]).sort((x, y) => (de ? y[0] - x[0] : x[0] - y[0]) || x[1] - y[1]); v.forEach((x, i) => { R.d[o + i] = x[0]; I.d[o + i] = x[1] + 1; }); } return [R, I]; },
    unique: a => { const m = num(a[0]), v = Array.from(new Set(m.d)).sort((x, y) => x - y); return m.r === 1 && m.c > 1 ? ligne(v) : colonne(v); }, fliplr: a => { const m = num(a[0]); return lireIndice(m, [DEUX_POINTS, plage(m.c, -1, 1)]); }, flipud: a => { const m = num(a[0]); return lireIndice(m, [plage(m.r, -1, 1), DEUX_POINTS]); }, flip: a => num(a[0]).r === 1 ? BASE.fliplr(a) : BASE.flipud(a),
    reshape: a => { const m = num(a[0]); let [r, c] = a.length > 2 ? [num(a[1]).d[0], num(a[2]).d[0]] : num(a[1]).d; if (r === undefined) r = m.d.length / c; if (c === undefined) c = m.d.length / r; if (r * c !== m.d.length) echec('reshape : ' + m.d.length + ' éléments ne peuvent pas former une matrice ' + r + '×' + c + '.'); return new M(r, c, m.d.slice(), m.l); },
    repmat: a => { const [r, c] = dims(a.slice(1)); return assembler(Array.from({ length: r }, () => Array.from({ length: c }, () => a[0]))); }, horzcat: a => assembler([a]), vertcat: a => assembler(a.map(x => [x])), cat: a => entier(a[0]) === 1 ? BASE.vertcat(a.slice(1)) : BASE.horzcat(a.slice(1)), kron: a => { const x = num(a[0]), y = num(a[1]); return assembler(Array.from({ length: x.r }, (_, i) => Array.from({ length: x.c }, (_, j) => produit(sc(x.d[i + j * x.r]), y)))); },
    dot: a => { const x = num(a[0]), y = num(a[1]); if (x.d.length !== y.d.length) echec('dot : les deux vecteurs doivent avoir la même longueur.'); return sc(somme(x.d.map((v, i) => v * y.d[i]))); }, cross: a => { const x = num(a[0]), y = num(a[1]), u = x.d, v = y.d; if (u.length !== 3 || v.length !== 3) echec('cross demande deux vecteurs de longueur 3.'); return new M(x.r, x.c, [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]); },
    polyval: a => { const p = num(a[0]).d; return chaque(x => p.reduce((s, c) => s * x + c, 0), 'polyval')([a[1]]); }, polyfit: a => { const x = num(a[0]), y = num(a[1]), n = entier(a[2]), V = new M(x.d.length, n + 1); x.d.forEach((v, i) => { for (let j = 0; j <= n; j++) V.d[i + j * V.r] = Math.pow(v, n - j); }); return transp(resoudre(V, colonne(y.d))); },
    isempty: test((v, t) => !(t[0] * t[1])), isscalar: test((v, t) => t[0] === 1 && t[1] === 1), isvector: test((v, t) => (t[0] === 1 || t[1] === 1) && t[0] * t[1] >= 1), isrow: test((v, t) => t[0] === 1), iscolumn: test((v, t) => t[1] === 1), ismatrix: test(() => true), issquare: test((v, t) => t[0] === t[1]), isnumeric: test(v => v instanceof M && !v.l), ischar: test(v => v instanceof Txt), islogical: test(v => v instanceof M && v.l),
    isequal: a => bool(a.slice(1).every(x => egal(a[0], x))), issymmetric: a => bool(symetrique(num(a[0]))), isdiag: a => { const m = num(a[0]); return bool(m.d.every((x, k) => !x || k % m.r === Math.floor(k / m.r))); }, istril: a => { const m = num(a[0]); return bool(m.d.every((x, k) => !x || k % m.r >= Math.floor(k / m.r))); }, istriu: a => { const m = num(a[0]); return bool(m.d.every((x, k) => !x || k % m.r <= Math.floor(k / m.r))); },
    isnan: a => { const m = num(a[0]); return new M(m.r, m.c, m.d.map(x => +(x !== x)), true); }, isinf: a => { const m = num(a[0]); return new M(m.r, m.c, m.d.map(x => +(Math.abs(x) === Infinity)), true); }, isfinite: a => { const m = num(a[0]); return new M(m.r, m.c, m.d.map(x => +isFinite(x)), true); }, isa: a => bool(a[0] instanceof M && /^(double|numeric|float)$/.test(texte(a[1]))),
    double: a => { const m = num(a[0]); return new M(m.r, m.c, m.d.slice()); }, single: a => BASE.double(a), full: a => a[0], sparse: a => a.length === 1 ? a[0] : echec('Ici, sparse(A) accepte seulement une matrice.'), logical: a => { const m = num(a[0]); return new M(m.r, m.c, m.d.map(x => +!!x), true); }, int32: a => BASE.round([a[0]]), char: a => a[0] instanceof Txt ? a[0] : new Txt(num(a[0]).d.map(x => String.fromCharCode(x)).join('')),
    disp: a => { const v = a[0]; if (v === undefined) echec('Il manque la valeur à afficher : disp(x).'); dire(v instanceof M && v.r * v.c === 1 && !v.im ? nbre(v.d[0]).padStart(6) + '\n' : v instanceof M && !v.d.length ? '\n' : corps(v)); }, display: a => montrer('ans', a[0]), fprintf: a => { if (!a.length) return; if (!(a[0] instanceof Txt)) a = a.slice(1); if (!a.length) return; dire(formater(texte(a[0], 'Le format de fprintf'), a.slice(1))); }, printf: a => BASE.fprintf(a), sprintf: a => new Txt(formater(texte(a[0], 'Le format de sprintf'), a.slice(1))),
    num2str: a => { const v = a[0]; if (v instanceof Txt) return v; const m = num(v); if (a[1] instanceof Txt) return new Txt(formater(a[1].s, [v])); const p = a[1] ? entier(a[1]) : 0, f = x => !isFinite(x) ? inf(x) : p ? gen(x, p) : x === Math.floor(x) ? String(x) : gen(x, Math.max(Math.floor(Math.log10(Math.abs(x))) + 5, 5)); return new Txt(Array.from({ length: m.r }, (_, i) => Array.from({ length: m.c }, (_, j) => f(m.d[i + j * m.r])).join('  ')).join('\n')); }, int2str: a => BASE.num2str([BASE.round(a)]),
    mat2str: a => { const m = num(a[0]), p = a[1] ? entier(a[1]) : 15, L = Array.from({ length: m.r }, (_, i) => Array.from({ length: m.c }, (_, j) => m.l ? (m.d[i + j * m.r] ? 'true' : 'false') : gen(m.d[i + j * m.r], p)).join(' ')); return new Txt(m.d.length === 1 ? L[0] : '[' + L.join(';') + ']'); }, str2num: a => sc(parseFloat(texte(a[0]))), str2double: a => sc(parseFloat(texte(a[0]))), strcat: a => new Txt(a.map(x => texte(x)).join('')), strcmp: a => bool(a[0] instanceof Txt && a[1] instanceof Txt && a[0].s === a[1].s), strcmpi: a => bool(texte(a[0]).toLowerCase() === texte(a[1]).toLowerCase()), upper: a => new Txt(texte(a[0]).toUpperCase()), lower: a => new Txt(texte(a[0]).toLowerCase()), strtrim: a => new Txt(texte(a[0]).trim()), newline: () => new Txt('\n'), blanks: a => new Txt(' '.repeat(entier(a[0]))),
    error: a => echec(a.length ? formater(a.length > 1 && /^[\w]+(:[\w]+)+$/.test(texte(a[0])) ? texte(a[1]) : texte(a[0]), a.slice(/^[\w]+(:[\w]+)+$/.test(a[0].s) && a.length > 1 ? 2 : 1)) : 'Erreur.'), warning: a => { if (a.length && !/^(on|off)$/.test(a[0].s)) avertir(formater(texte(a[0]), a.slice(1))); }, assert: a => { if (!vrai(a[0])) echec(a[1] ? formater(texte(a[1]), a.slice(2)) : 'La condition de assert est fausse.'); }, input: absent('« input » n’est pas disponible ici : donnez directement la valeur dans le programme, par exemple n = 5;'),
    tic: (a, ns) => { t0 = heure(); return ns ? sc(t0) : undefined; }, toc: (a, ns) => { const d = (heure() - t0) / 1000; if (ns) return sc(d); dire('Temps écoulé : ' + d.toFixed(6) + ' secondes.\n'); }, clock: () => { const d = new Date(); return ligne([d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()]); }, cputime: () => sc(heure() / 1000), pause: () => undefined, drawnow: () => undefined, exit: () => { throw RETOUR; }, quit: () => { throw RETOUR; },
    feval: (a, ns) => appelF(a[0], a.slice(1), ns), func2str: a => new Txt(descr(a[0])), arrayfun: a => { const m = num(a[1]); return new M(m.r, m.c, m.d.map(x => scal(appelF(a[0], [sc(x)], 1)[0], 'Le résultat de arrayfun'))); }, fzero: a => { const f = x => scal(appelF(a[0], [sc(x)], 1)[0]), b = num(a[1]).d; let u = b[0], v = b[1], fu, fv; if (v === undefined) { let h = Math.max(.1, Math.abs(u) * .1); v = u; do { u -= h; v += h; h *= 1.6; fu = f(u); fv = f(v); } while (fu * fv > 0 && h < 1e8); } else { fu = f(u); fv = f(v); } if (fu * fv > 0) echec('fzero : la fonction doit changer de signe sur l’intervalle.'); for (let k = 0; k < 200 && Math.abs(v - u) > 1e-15 * Math.max(1, Math.abs(u)); k++) { const m = (u + v) / 2, fm = f(m); if (fm === 0) return sc(m); if (fu * fm < 0) v = m; else { u = m; fu = fm; } } return sc((u + v) / 2); },
    plot: a => courbes(a), semilogy: a => courbes(a, false, true), semilogx: a => courbes(a, true, false), loglog: a => courbes(a, true, true), bar: a => { tracer(); if (!tenir) { fig.series = []; fig.legende = []; } fig.logx = fig.logy = false; const y = num(a[a.length > 1 && a[1] instanceof M ? 1 : 0]), x = a.length > 1 && a[1] instanceof M ? num(a[0]).d : y.d.map((_, i) => i + 1); fig.series.push({ x, y: y.d.slice(), barres: true }); }, stem: a => courbes(a.concat(new Txt('o'))),
    figure: () => { if (!fig || fig.series.length) { fig = { series: [], legende: [] }; figs.push(fig); } tenir = false; }, subplot: () => { fig = { series: [], legende: [] }; figs.push(fig); tenir = false; }, xlabel: graph('xl'), ylabel: graph('yl'), title: graph('titre'), legend: a => { tracer(); const i = a.findIndex(x => x instanceof Txt && /^location$/i.test(x.s)); fig.legende = (i < 0 ? a : a.slice(0, i)).filter(x => x instanceof Txt).map(x => x.s); }, grid: a => { tracer(); fig.grille = !a.length || a[0].s !== 'off'; }, hold: a => { tenir = !a.length || a[0].s === 'on'; }, xlim: a => { tracer(); fig.xlim = num(a[0]).d.slice(); }, ylim: a => { tracer(); fig.ylim = num(a[0]).d.slice(); }, axis: a => { if (a[0] instanceof M && a[0].d.length >= 4) { tracer(); fig.xlim = a[0].d.slice(0, 2); fig.ylim = a[0].d.slice(2, 4); } }, yline: () => undefined, xline: () => undefined, set: () => undefined, gca: () => sc(1), gcf: () => sc(1), clf: () => { if (fig) { fig.series = []; } }, close: () => { figs.length = 0; fig = null; }, clc: () => { sortie('\f'); },
    save: absent('« save » n’est pas disponible : utilisez le bouton Télécharger.'), load: absent('« load » n’est pas disponible dans l’atelier.'), cell: absent('Les tableaux de cellules ne sont pas pris en charge dans cet atelier.'), struct: absent('Les structures ne sont pas prises en charge dans cet atelier.')
  };
  const heure = () => typeof performance !== 'undefined' ? performance.now() : Date.now();

  this.lancer = function (source, tests) {
    let P = { v: {}, fin: [] }; const res = { ok: true, tests: [] };
    try { const a = analyser(source); fonctions = a.fonctions; try { executer(a.programme, P); } catch (s) { if (s !== RETOUR && s !== FIN && s !== SUITE) throw s; } }
    catch (x) { res.ok = false; if (x instanceof Erreur) { res.erreur = x.message; res.ligne = x.ligne || L; } else if (x instanceof RangeError) { res.erreur = 'Le programme demande trop de mémoire ou s’appelle sans fin.'; res.ligne = L; } else { res.erreur = 'Erreur interne de l’atelier : ' + x.message; res.ligne = L; } }
    res.figures = figs.filter(f => f.series.length); res.variables = Object.keys(P.v).filter(k => k !== 'ans' && P.v[k] instanceof M).map(k => ({ nom: k, taille: dim(P.v[k]) }));
    /* Contrôles automatiques du TP, écrits dans la même syntaxe */
    const vraieSortie = sortie; sortie = () => {}; ecrit = 0;
    (tests || []).forEach(t => { let r = false; try { const a = analyser('essai__ = ' + t + ';'); const Q = { v: Object.assign({}, P.v), fin: [] }; profondeur = 0; executer(a.programme, Q); r = vrai(Q.v.essai__); } catch (x) { r = false; } res.tests.push(r); });
    sortie = vraieSortie; return res;
  };
  this.fonctions = Object.keys(BASE);
}

racine.Atelier = { Machine, analyser, Erreur };

/* Dans un Web Worker : reçoit le programme, renvoie l'affichage puis le résultat. */
if (typeof importScripts === 'function') {
  let tampon = '', dernier = 0;
  const vider = () => { if (tampon) { postMessage({ sortie: tampon }); tampon = ''; } dernier = Date.now(); };
  onmessage = e => {
    const m = new Machine(s => { tampon += s; if (tampon.length > 4000 || Date.now() - dernier > 100) vider(); });
    const r = m.lancer(e.data.code, e.data.tests); vider(); postMessage({ fini: r });
  };
}
if (typeof module !== 'undefined') module.exports = racine.Atelier;
})(typeof self !== 'undefined' ? self : this);
