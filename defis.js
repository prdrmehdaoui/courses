/* Mini-défis « Trouvez l'erreur ».
   Pour ajouter un défi : lignes = le raisonnement, faux = numéro de la première ligne fausse (à partir de 1).
   Si le nombre de défis change, mettre à jour NB_DEFIS dans progression.js. */
(function () {
  'use strict';
  var DEFIS = [
    { id: 'ln', theme: 'Dérivée', titre: 'Dériver f(x) = ln(x² + 1)', lignes: ['On pose u(x) = x² + 1', 'u′(x) = 2x', 'f′(x) = 1 / u(x)', 'f′(x) = 1 / (x² + 1)'], faux: 3, juste: 'f′(x) = u′(x) / u(x) = 2x / (x² + 1)', pourquoi: 'La dérivée de ln(u) est u′/u : on a oublié u′.' },
    { id: 'limite', theme: 'Limite', titre: 'Limite de (x² − 4)/(x − 2) quand x → 2', lignes: ['x² − 4 → 0 et x − 2 → 0', 'C’est la forme indéterminée 0/0', 'Donc la limite n’existe pas'], faux: 3, juste: '(x² − 4)/(x − 2) = x + 2 → 4', pourquoi: 'Une forme indéterminée ne permet pas de conclure : il faut transformer l’expression, ici en factorisant.' },
    { id: 'ipp', theme: 'Intégration', titre: 'Calculer I = ∫₀¹ x eˣ dx par parties', lignes: ['u = x et v′ = eˣ', 'u′ = 1 et v = eˣ', 'I = [x eˣ]₀¹ + ∫₀¹ eˣ dx', 'I = e + (e − 1) = 2e − 1'], faux: 3, juste: 'I = [x eˣ]₀¹ − ∫₀¹ eˣ dx = e − (e − 1) = 1', pourquoi: 'Dans la formule d’intégration par parties, l’intégrale restante est précédée du signe moins.' },
    { id: 'domaine', theme: 'Domaine', titre: 'Domaine de f(x) = ln(6 − 2x)', lignes: ['Il faut 6 − 2x > 0', '−2x > −6', 'x > 3', 'D = ]3, +∞['], faux: 3, juste: 'x < 3, donc D = ]−∞, 3[', pourquoi: 'En divisant une inégalité par un nombre négatif, on change son sens.' },
    { id: 'elasticite', theme: 'Économie', titre: 'Élasticité-prix de q(p) = 100 − 2p en p = 20', lignes: ['q(20) = 100 − 40 = 60', 'q′(p) = −2', 'E = q′(p) × q / p', 'E = −2 × 60 / 20 = −6'], faux: 3, juste: 'E = q′(p) × p / q = −2 × 20 / 60 = −2/3', pourquoi: 'L’élasticité est q′(p) multiplié par p/q, et non par q/p.' },
    { id: 'partielles', theme: 'Deux variables', titre: 'Dérivées de f(x, y) = x²y + 3y²', lignes: ['∂f/∂x = 2xy', '∂f/∂y = x² + 6y', '∂²f/∂x² = 2y', '∂²f/∂x∂y = 2x + 6'], faux: 4, juste: '∂²f/∂x∂y = 2x', pourquoi: 'On dérive ∂f/∂y = x² + 6y par rapport à x : le terme 6y est alors constant, sa dérivée est 0.' },
    { id: 'selle', theme: 'Optimisation', titre: 'Extremum de f(x, y) = x² − y²', lignes: ['Le seul point critique est (0, 0)', 'r = 2, s = 0, t = −2', 'rt − s² = −4', 'rt − s² < 0, donc (0, 0) est un maximum local'], faux: 4, juste: 'rt − s² < 0, donc (0, 0) est un point selle', pourquoi: 'Quand rt − s² est négatif, il n’y a ni maximum ni minimum local.' },
    { id: 'determinant', theme: 'Matrices', titre: 'A a pour lignes (2, 3) et (4, 1)', lignes: ['det(A) = 2 × 1 − 3 × 4 = −10', 'det(A) ≠ 0, donc A est inversible', 'det(2A) = 2 × det(A) = −20'], faux: 3, juste: 'det(2A) = 2² × det(A) = −40', pourquoi: 'Pour une matrice d’ordre n, det(kA) = kⁿ det(A), car chaque ligne est multipliée par k.' },
    { id: 'carre', code: 1, theme: 'MATLAB', titre: 'Tracer y = x² sur [0, 1]', lignes: ['x = linspace(0, 1, 50);', 'y = x^2;', 'plot(x, y)', 'grid on'], faux: 2, juste: 'y = x.^2;', pourquoi: 'x est un vecteur : le point est nécessaire pour élever chaque élément au carré.' },
    { id: 'moyenne', code: 1, theme: 'MATLAB', titre: 'Moyenne des éléments de x', lignes: ['n = length(x);', 's = 0;', 'for i = 1:n', '    s = x(i);', 'end', 'm = s / n'], faux: 4, juste: '    s = s + x(i);', pourquoi: 'Sans « s + », la somme est remplacée à chaque tour : il ne reste que le dernier élément.' },
    { id: 'remontee', code: 1, theme: 'MATLAB', titre: 'Résoudre Ux = y, avec U triangulaire supérieure', lignes: ['n = length(y);', 'x = zeros(n,1);', 'for i = 1:n', '    x(i) = (y(i) - U(i,i+1:n)*x(i+1:n)) / U(i,i);', 'end'], faux: 3, juste: 'for i = n:-1:1', pourquoi: 'x(i) dépend de x(i+1), …, x(n) : on commence par la dernière équation et on remonte.' },
    { id: 'arret', code: 1, theme: 'MATLAB', titre: 'Approcher √2 par itérations', lignes: ['x = 1;  tol = 1e-6;', 'err = 1;', 'while err < tol', '    xn = (x + 2/x) / 2;', '    err = abs(xn - x);', '    x = xn;', 'end'], faux: 3, juste: 'while err > tol', pourquoi: 'On continue tant que l’erreur est trop grande. Ici, err = 1 au départ : la boucle ne serait jamais exécutée.' },
    { id: 'jacobi', code: 1, theme: 'MATLAB', titre: 'Une itération de Jacobi pour Ax = b', lignes: ['for i = 1:n', '    s = A(i,:)*x - A(i,i)*x(i);', '    xn(i) = (b(i) + s) / A(i,i);', 'end', 'x = xn;'], faux: 3, juste: '    xn(i) = (b(i) - s) / A(i,i);', pourquoi: 's regroupe les autres termes de la ligne : en les passant à droite de l’égalité, ils changent de signe.' }
  ];
  var P = window.PROGRESSION, zone = document.getElementById('defis'), etat = document.getElementById('defis-etat');
  function reussis() { return P.lire('defis-reussis', []); }
  function compter() {
    var n = reussis().length;
    etat.textContent = n + ' / ' + DEFIS.length + (n > 1 ? ' défis réussis' : ' défi réussi') + (n === DEFIS.length ? ' · Badge « Œil de lynx » obtenu ! 🕵️' : '');
  }
  DEFIS.forEach(function (d, k) {
    var s = document.createElement('section');
    s.className = 'df-carte' + (d.code ? ' df-code' : ''); s.id = 'defi-' + d.id;
    s.innerHTML = '<p class="df-theme"></p><h3></h3><p>Touchez la première ligne fausse.</p><ol></ol><p class="df-retour" aria-live="polite"></p>';
    s.querySelector('.df-theme').textContent = 'Défi ' + (k + 1) + ' · ' + d.theme;
    s.querySelector('h3').textContent = d.titre;
    var ol = s.querySelector('ol'), retour = s.querySelector('.df-retour');
    if (reussis().indexOf(d.id) >= 0) s.classList.add('deja');
    d.lignes.forEach(function (l, i) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.textContent = l;
      b.addEventListener('click', function () {
        if (i + 1 !== d.faux) { b.classList.add('non'); retour.textContent = i + 1 < d.faux ? 'Cette ligne est correcte. Cherchez encore.' : 'Une erreur s’est glissée plus haut. Cherchez encore.'; return; }
        b.classList.add('oui');
        ol.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
        retour.textContent = '';
        var f = document.createElement('strong'), c = document.createElement(d.code ? 'code' : 'span'), e = document.createElement('span');
        f.textContent = '✅ Trouvé ! Il fallait écrire : '; c.textContent = d.juste.trim(); e.textContent = ' ' + d.pourquoi;
        c.className = 'df-juste'; retour.append(f, c, e);
        var r = reussis(); if (r.indexOf(d.id) < 0) { r.push(d.id); P.ecrire('defis-reussis', r); }
        s.classList.add('deja'); compter();
      });
      li.append(b); ol.append(li);
    });
    zone.append(s);
  });
  compter();
})();
