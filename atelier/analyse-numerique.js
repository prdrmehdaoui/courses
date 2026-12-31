/* Atelier – activités du module Analyse Numérique (archive) */
window.ATELIER = { id: 'analyse-numerique', sujets: [
{ id: 'ann_libre', nom: 'Essai libre', titre: 'Premiers pas', aide: 'Modifiez ce programme, puis cliquez sur « Exécuter ». Sans point-virgule à la fin d’une ligne, le résultat s’affiche.',
  code: `% Bienvenue dans l'atelier d'Analyse Numerique !
X = [0 1 2 3];           % les noeuds
Y = [1 3 2 5];           % les valeurs
X(1)                     % en MATLAB, les indices commencent a 1
n = length(X)

% Une boucle : le produit (4-X(1))*(4-X(2))*...
p = 1;
for j = 1:n
    p = p*(4 - X(j));
end
p

% Une fonction et un graphique
f = @(x) 1./(1 + 25*x.^2);
x = linspace(-1, 1, 200);
plot(x, f(x), 'LineWidth', 2)
grid on
title('f(x) = 1/(1+25x^2)')
xlabel('x')
`, tests: [] },
{ id: 'ann_act1', nom: 'Activité 1', titre: 'Interpolation de Lagrange', aide: 'Complétez la fonction Lagr, puis estimez f(1,5) à partir des quatre points de l’exercice 1 du TD.',
  code: `% Activite 1 - Interpolation de Lagrange
X = [0 1 2 3];
Y = [1 3 2 5];

P = @(x) Interpole(x, X, Y);
estimation = P(1.5)

x = linspace(0, 3, 200);
plot(x, P(x), 'LineWidth', 2)
hold on
plot(X, Y, 'o')
grid on
legend('Polynome P', 'Points donnes')
title('Interpolation de Lagrange')

function y = Interpole(x, X, Y)
    y = zeros(size(x));
    for i = 1:length(X)
        y = y + Y(i)*Lagr(x, i, X);
    end
end

function L = Lagr(x, i, X)
    % i-eme polynome de Lagrange, evalue en x
    L = ones(size(x));
    for j = 1:length(X)
        if j ~= i
            % --- A completer ---
            % L = L .* ...
        end
    end
end
`, tests: [['Le polynôme passe par les quatre points', 'norm(P([0 1 2 3])-[1 3 2 5],inf)<1e-9'], ['L’estimation de f(1,5) est correcte', 'abs(estimation-2.4375)<1e-9']] },
{ id: 'ann_act2', nom: 'Activité 2', titre: 'Différences divisées de Newton', aide: 'Complétez le tableau des différences divisées. Sa première ligne donne les coefficients de la forme de Newton.',
  code: `% Activite 2 - Forme de Newton
X = [0 1 2 3];
Y = [1 3 2 5];
n = length(X);

% T(i,j) : difference divisee d'ordre j-1 qui commence en X(i)
T = zeros(n);
T(:,1) = Y';
for j = 2:n
    for i = 1:n-j+1
        % --- A completer ---
        % T(i,j) = ...
    end
end
T
d = T(1,:)               % coefficients de Newton

% Valeur du polynome en 1.5
% P(x) = d1 + d2(x-x0) + d3(x-x0)(x-x1) + ...
x = 1.5;
p = d(1);
produit = 1;
for k = 2:n
    produit = produit*(x - X(k-1));
    p = p + d(k)*produit;
end
p
`, tests: [['Les différences divisées d’ordre 1 sont correctes', 'norm(T(1:3,2)-[2;-1;3],inf)<1e-9'], ['Les coefficients de Newton sont corrects', 'norm(d-[1 2 -1.5 7/6],inf)<1e-9'], ['On retrouve la valeur obtenue avec Lagrange', 'abs(p-2.4375)<1e-9']] },
{ id: 'ann_act3', nom: 'Activité 3', titre: 'Phénomène de Runge', aide: 'Interpolez f(x) = 1/(1+25x²) avec des nœuds équidistants. Que devient l’erreur quand n augmente ?',
  code: `% Activite 3 - Phenomene de Runge
f = @(x) 1./(1 + 25*x.^2);
x = linspace(-1, 1, 401);
N = [5 10 15];
erreur_max = zeros(1, 3);

plot(x, f(x), 'LineWidth', 3)
hold on
for k = 1:3
    n = N(k);
    X = linspace(-1, 1, n+1);     % n+1 noeuds equidistants
    P = Interpole(x, X, f(X));
    plot(x, P)
    % --- A completer : le maximum de |f(x) - P(x)| ---
    % erreur_max(k) = ...
end
grid on
ylim([-2 2.5])
legend('f', 'n = 5', 'n = 10', 'n = 15')
title('Phenomene de Runge')
erreur_max

function y = Interpole(x, X, Y)
    y = zeros(size(x));
    for i = 1:length(X)
        L = ones(size(x));
        for j = 1:length(X)
            if j ~= i
                L = L .* (x - X(j))/(X(i) - X(j));
            end
        end
        y = y + Y(i)*L;
    end
end
`, tests: [['Les trois erreurs maximales sont calculées', 'numel(erreur_max)==3 && all(erreur_max>0)'], ['Les valeurs sont correctes', 'abs(erreur_max(1)-0.4327)<0.002 && abs(erreur_max(2)-1.9156)<0.01'], ['L’erreur augmente avec n', 'erreur_max(1)<erreur_max(2) && erreur_max(2)<erreur_max(3)']] },
{ id: 'ann_act4', nom: 'Activité 4', titre: 'Dérivation numérique', aide: 'Approchez f′(1) pour f(x) = eˣ par les trois formules, puis comparez les erreurs quand h diminue.',
  code: `% Activite 4 - Differences avant, arriere et centree
f = @(x) exp(x);
x0 = 1;
exacte = exp(1);

H = [0.5 0.1 0.05 0.01];
avant = zeros(1,4);
arriere = zeros(1,4);
centree = zeros(1,4);
for k = 1:length(H)
    h = H(k);
    % --- A completer ---
    % avant(k)   = ...
    % arriere(k) = ...
    % centree(k) = ...
end

e_avant   = abs(avant - exacte)
e_arriere = abs(arriere - exacte)
e_centree = abs(centree - exacte)

loglog(H, e_avant, '-o', H, e_arriere, '-s', H, e_centree, '-x')
grid on
legend('Avant', 'Arriere', 'Centree')
xlabel('h')
ylabel('Erreur')
title('Erreur de derivation numerique')
`, tests: [['La différence avant est correcte', 'norm(avant-(exp(1+H)-exp(1))./H,inf)<1e-9'], ['La différence arrière est correcte', 'norm(arriere-(exp(1)-exp(1-H))./H,inf)<1e-9'], ['La différence centrée est correcte', 'norm(centree-(exp(1+H)-exp(1-H))./(2*H),inf)<1e-9']] },
{ id: 'ann_act5', nom: 'Activité 5', titre: 'Intégration numérique', aide: 'Approchez l’intégrale de eˣ sur [0, 2] par les rectangles et les trapèzes (exercice 3 du TD), puis augmentez n.',
  code: `% Activite 5 - Rectangles et trapezes
f = @(x) exp(x);
a = 0;
b = 2;
n = 4;
h = (b-a)/n;
x = a:h:b;
y = f(x);
exacte = exp(2) - 1

% --- A completer (remplacer NaN) ---
Rp = NaN;               % rectangles progressifs (points de gauche)
Rr = NaN;               % rectangles retrogrades (points de droite)
T  = NaN;               % trapezes

fprintf('Methode       Valeur      Erreur\\n');
fprintf('Progressifs   %.4f      %.4f\\n', Rp, abs(Rp - exacte));
fprintf('Retrogrades   %.4f      %.4f\\n', Rr, abs(Rr - exacte));
fprintf('Trapezes      %.4f      %.4f\\n', T, abs(T - exacte));
`, tests: [['Les rectangles progressifs sont corrects', 'abs(Rp-(2/n)*sum(exp((0:n-1)*2/n)))<1e-9'], ['Les rectangles rétrogrades sont corrects', 'abs(Rr-(2/n)*sum(exp((1:n)*2/n)))<1e-9'], ['La méthode des trapèzes est correcte', 'abs(T-(1/n)*(sum(exp((0:n-1)*2/n))+sum(exp((1:n)*2/n))))<1e-9']] },
{ id: 'ann_act6', nom: 'Activité 6', titre: 'Schémas d’Euler explicite et implicite', aide: 'Résolvez y′ = y − t² + 1, y(0) = 0,5 sur [0, 1] (exercice 4 du TD), puis comparez à la solution exacte.',
  code: `% Activite 6 - Euler explicite et implicite
h = 0.2;
t = 0:h:1;
n = length(t);

ye = zeros(1, n);        % Euler explicite
yi = zeros(1, n);        % Euler implicite
ye(1) = 0.5;
yi(1) = 0.5;

for k = 1:n-1
    % --- A completer ---
    % ye(k+1) = ...
    % yi(k+1) = ...      % isoler y(k+1) a la main avant de programmer
end
ye
yi

y = @(t) (t+1).^2 - 0.5*exp(t);     % solution exacte
s = linspace(0, 1, 100);
plot(s, y(s), 'LineWidth', 2)
hold on
plot(t, ye, 'o-', t, yi, 's-')
grid on
legend('Solution exacte', 'Euler explicite', 'Euler implicite')
xlabel('t')
title('Comparaison des schemas d''Euler')
`, tests: [['Euler explicite vérifie la relation de récurrence', 'n>2 && norm(ye(2:n)-ye(1:n-1)-h*(ye(1:n-1)-t(1:n-1).^2+1),inf)<1e-9'], ['Euler implicite vérifie la relation de récurrence', 'n>2 && norm(yi(2:n)-yi(1:n-1)-h*(yi(2:n)-t(2:n).^2+1),inf)<1e-9']] }
] };
