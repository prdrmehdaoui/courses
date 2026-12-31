/* Atelier – activités du module Analyse 2 */
window.ATELIER = { id: 'analyse2', sujets: [
{ id: 'an2_libre', nom: 'Essai libre', titre: 'Premiers pas', aide: 'Modifiez ce programme, puis cliquez sur « Exécuter ». Sans point-virgule à la fin d’une ligne, le résultat s’affiche.',
  code: `% Bienvenue dans l'atelier d'Analyse 2 !
f = @(x) x.^2;           % une fonction (le point : calcul terme a terme)
f(3)

x = linspace(0, 1, 5)    % 5 points de 0 a 1
y = f(x)
somme = sum(y)           % somme des valeurs

% Une boucle
S = 0;
for k = 1:10
    S = S + k;
end
fprintf('1 + 2 + ... + 10 = %d\\n', S);

% Un graphique
t = linspace(0, 1, 100);
plot(t, f(t), 'LineWidth', 2)
grid on
title('f(x) = x^2')
xlabel('x')
`, tests: [] },
{ id: 'an2_act1', nom: 'Activité 1', titre: 'Partition uniforme d’un intervalle', aide: 'Partagez [2, 9] en n = 6 sous-intervalles de même longueur : calculez le pas h, puis les points x₀, …, xₙ.',
  code: `% Activite 1 - Partition uniforme de [a,b]
a = 2;
b = 9;
n = 6;

% --- A completer : le pas de la partition ---
% h = ...

% --- A completer : les points x_i = a + i*h, pour i = 0,...,n ---
x = zeros(1, n+1);
for i = 0:n
    % x(i+1) = ...      % en MATLAB, les indices commencent a 1
end
x
`, tests: [['Le pas h est correct', 'abs(h-7/6)<1e-9'], ['Le premier point est a et le dernier est b', 'abs(x(1)-2)<1e-9 && abs(x(end)-9)<1e-9'], ['Les 7 points de la partition sont corrects', 'numel(x)==7 && norm(x(:)-(2+(0:6)*7/6)\',inf)<1e-9']] },
{ id: 'an2_act2', nom: 'Activité 2', titre: 'Sommes de Riemann à gauche et à droite', aide: 'Approchez l’intégrale de x² sur [0, 1] par des rectangles. La valeur exacte est 1/3. Changez ensuite n et observez la figure.',
  code: `% Activite 2 - Sommes de Riemann
f = @(x) x.^2;
a = 0;
b = 1;
n = 10;
h = (b-a)/n;
x = a:h:b;              % les n+1 points de la partition

% --- A completer ---
G = 0;                  % somme a gauche
D = 0;                  % somme a droite
for i = 1:n
    % G = G + ...
    % D = D + ...
end
G
D

% Figure : la courbe et les rectangles a gauche
X = [];
Y = [];
for i = 1:n
    X = [X x(i) x(i) x(i+1) x(i+1)];
    Y = [Y 0 f(x(i)) f(x(i)) 0];
end
plot(X, Y)
hold on
t = linspace(a, b, 200);
plot(t, f(t), 'LineWidth', 2)
grid on
legend('Rectangles a gauche', 'f')
title('Aire approchee par des rectangles')
`, tests: [['La somme à gauche G est correcte', 'abs(G-h*sum(((0:n-1)*h).^2))<1e-9 && n>1'], ['La somme à droite D est correcte', 'abs(D-h*sum(((1:n)*h).^2))<1e-9 && n>1'], ['La valeur exacte 1/3 est comprise entre G et D', 'G<1/3 && 1/3<D']] },
{ id: 'an2_act3', nom: 'Activité 3', titre: 'Convergence des sommes de Riemann', aide: 'Calculez l’erreur |Dₙ − 1/3| pour plusieurs valeurs de n. Que devient l’erreur quand on double n ?',
  code: `% Activite 3 - L'erreur diminue quand n augmente
f = @(x) x.^2;
exacte = 1/3;
N = [10 20 40 80 160];
err = zeros(1, length(N));

for k = 1:length(N)
    D = SommeDroite(f, 0, 1, N(k));
    % --- A completer : l'erreur absolue ---
    % err(k) = ...
end
err

loglog(N, err, '-o', 'LineWidth', 2)
grid on
xlabel('n')
ylabel('Erreur')
title('Erreur de la somme de Riemann a droite')

function S = SommeDroite(f, a, b, n)
    h = (b-a)/n;
    S = 0;
    % --- A completer : ajouter les n rectangles a droite ---
end
`, tests: [['Les cinq erreurs sont calculées', 'numel(err)==5 && all(err>0)'], ['La première erreur (n = 10) est correcte', 'abs(err(1)-0.0516666666667)<1e-8'], ['L’erreur est environ divisée par 2 quand n double', 'all(abs(err(1:4)./err(2:5)-2)<0.1)']] },
{ id: 'an2_act4', nom: 'Activité 4', titre: 'Critère d’arrêt', aide: 'En pratique, la valeur exacte est inconnue. On double n jusqu’à ce que deux sommes successives soient assez proches.',
  code: `% Activite 4 - Critere d'arret : integrale de exp(-x^2) sur [0,1]
f = @(x) exp(-x.^2);
tol = 1e-4;
n = 10;

ancienne = SommeDroite(f, 0, 1, n);
ecart = 1;
while ecart > tol
    n = 2*n;
    % --- A completer ---
    % nouvelle = ...
    % ecart = ...
    % ancienne = nouvelle;
    if n > 1e5
        break            % securite : evite une boucle trop longue
    end
end
I = ancienne
n
ecart

function S = SommeDroite(f, a, b, n)
    h = (b-a)/n;
    x = a + (1:n)*h;
    S = h*sum(f(x));
end
`, tests: [['L’écart final est inférieur à la tolérance', 'ecart<=tol && tol<=1e-4 && ecart>0'], ['I est une bonne approximation de l’intégrale', 'abs(I-0.746824132812)<2e-4'], ['Le nombre de rectangles a bien été doublé jusqu’à l’arrêt', 'n>=2560 && n<1e5']] },
{ id: 'an2_act5', nom: 'Activité 5', titre: 'Théorème fondamental de l’analyse', aide: 'Donnez une primitive F de f(x) = 1/x sur [1, 2], puis comparez F(2) − F(1) avec une somme de Riemann.',
  code: `% Activite 5 - Formule de Newton-Leibniz
f = @(x) 1./x;
a = 1;
b = 2;

% --- A completer : une primitive de f ---
% F = @(x) ...
J = NaN;                % a remplacer par F(b) - F(a)

% Verification par une somme de Riemann
n = 1000;
h = (b-a)/n;
x = a + (1:n)*h;
S = h*sum(f(x))

fprintf('Integrale exacte : %.6f\\n', J);
fprintf('Somme de Riemann : %.6f\\n', S);
`, tests: [['F est une primitive de f (on contrôle sa dérivée)', 'all(abs((F([1.2 1.5 1.8]+1e-5)-F([1.2 1.5 1.8]-1e-5))/2e-5-1./[1.2 1.5 1.8])<1e-5)'], ['J est la valeur exacte de l’intégrale', 'abs(J-log(2))<1e-9']] },
{ id: 'an2_act6', nom: 'Activité 6', titre: 'Vérifier un calcul fait à la main', aide: 'Calculez J₁ par parties et K₁ par changement de variable (exercices 2 et 3 du TD), écrivez vos résultats, puis vérifiez-les.',
  code: `% Activite 6 - Verifier ses calculs du TD
% J1 = integrale de x*exp(x) sur [0,1]       (par parties)
% K1 = integrale de x*(x^2+1)^3 sur [0,1]    (changement de variable)

% --- A completer avec vos resultats (remplacer NaN) ---
J1 = NaN;
K1 = NaN;

% Valeurs approchees (sommes de Riemann au milieu)
n = 1000;
h = 1/n;
m = ((1:n) - 0.5)*h;
J1_approchee = h*sum(m.*exp(m));
K1_approchee = h*sum(m.*(m.^2+1).^3);

fprintf('J1 : a la main %.6f, approchee %.6f\\n', J1, J1_approchee);
fprintf('K1 : a la main %.6f, approchee %.6f\\n', K1, K1_approchee);
`, tests: [['J1 est correcte', 'abs(J1-J1_approchee)<1e-4 && abs(J1_approchee-1)<1e-3'], ['K1 est correcte', 'abs(K1-K1_approchee)<1e-4 && abs(K1_approchee-1.875)<1e-3']] }
] };
