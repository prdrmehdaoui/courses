window.VIDEO_TEXTES = {
"fonction": [
[
0,
"Qu’est-ce qu’une fonction ?"
],
[
3.0,
"Une fonction est une règle : à chaque réel x de son domaine, elle associe un seul nombre, noté f de x."
],
[
13.18,
"Prenons f de x égale x au carré moins 4 x plus 3. On remplace x par 0, on trouve 3. Par 1, on trouve 0. Par 2, on trouve moins 1, et ainsi de suite."
],
[
29.07,
"Chaque couple x, f de x est un point du plan. Tous ces points ensemble forment la courbe de la fonction."
],
[
38.84,
"Pour reconnaître une fonction, on déplace une droite verticale : elle ne doit jamais couper la courbe en deux points."
],
[
48.21,
"À retenir : à chaque x du domaine, un seul résultat f de x."
]
],
"domaine": [
[
0,
"Le domaine de définition"
],
[
3.0,
"Le domaine de définition de f est l'ensemble des réels x pour lesquels f de x existe. Pour 1 sur x, il faut exclure 0."
],
[
14.4,
"Trois règles suffisent souvent : un dénominateur non nul, une racine d'un nombre positif ou nul, un logarithme d'un nombre strictement positif."
],
[
24.58,
"Exemple : racine de x plus 1, sur x moins 2. La racine impose x supérieur ou égal à moins 1. Le dénominateur impose x différent de 2."
],
[
37.21,
"On prend l'intersection des deux conditions : tous les réels à partir de moins 1, sauf 2. La courbe n'existe que sur ce domaine."
],
[
48.21,
"À retenir : on écrit toutes les conditions, on les résout, puis on prend leur intersection."
]
],
"limite": [
[
0,
"Qu’est-ce qu’une limite ?"
],
[
3.0,
"Voici une fonction qui n'est pas définie en 2 : on obtient zéro sur zéro. Mais que fait f de x quand x s'approche de 2 ?"
],
[
15.22,
"Approchons-nous de 2 par la gauche, puis par la droite. Des deux côtés, f de x se rapproche de 4."
],
[
24.58,
"Le calcul le confirme : on factorise, on simplifie par x moins 2, il reste x plus 2, qui tend vers 4."
],
[
34.76,
"Attention : si la gauche et la droite donnent deux valeurs différentes, la fonction n'a pas de limite en ce point."
],
[
44.53,
"À retenir : la limite existe quand f de x tend vers la même valeur à gauche et à droite."
]
],
"continuite": [
[
0,
"La continuité d’une fonction"
],
[
3.0,
"Une fonction est continue sur un intervalle quand on peut tracer sa courbe sans lever le crayon."
],
[
11.14,
"Plus précisément, f est continue en a si f de a existe, si la limite en a existe, et si les deux sont égales."
],
[
22.13,
"Exemple : x au carré jusqu'à 1, puis x plus k après 1. Avec k égale 1 virgule 5, la courbe saute : la fonction est discontinue en 1."
],
[
35.17,
"Pour recoller les deux morceaux, il faut que 1 plus k soit égal à 1, donc k égale 0. La fonction devient continue."
],
[
45.76,
"À retenir : on calcule f de a, la limite à gauche, la limite à droite, puis on compare."
]
],
"derivee": [
[
0,
"Qu’est-ce que la dérivée ?"
],
[
3.0,
"La dérivée mesure la vitesse à laquelle une fonction varie. En chaque point, elle donne la pente de la courbe."
],
[
12.36,
"Pour la calculer en 1, on trace la droite passant par deux points de la courbe, puis on rapproche le second point du premier."
],
[
23.36,
"À la limite, la droite devient la tangente. Sa pente est le nombre dérivé, noté f prime de a."
],
[
32.31,
"Pour x au carré en 1, le taux d'accroissement se simplifie en x plus 1, qui tend vers 2. La dérivée vaut 2, et la tangente est y égale 2 x moins 1."
],
[
46.98,
"Attention : la valeur absolue est continue en 0, mais elle n'y est pas dérivable, car les pentes à gauche et à droite sont différentes."
],
[
58.39,
"À retenir : la dérivée en a est la pente de la tangente. Si f est dérivable en a, elle est continue en a."
]
],
"variations": [
[
0,
"Étudier les variations"
],
[
3.0,
"Le signe de la dérivée donne le sens de variation : dérivée positive, la fonction monte. Dérivée négative, elle descend."
],
[
12.36,
"Exemple : x au cube moins 3 x. Sa dérivée est 3 x au carré moins 3, que l'on factorise. Elle s'annule en moins 1 et en 1."
],
[
24.99,
"On range tout dans le tableau de variations : le signe de f prime, puis les flèches, puis les valeurs et les limites aux bornes."
],
[
36.4,
"En moins 1, la dérivée passe de plus à moins : c'est un maximum local. En 1, elle passe de moins à plus : c'est un minimum local."
],
[
49.02,
"À retenir : domaine, limites, dérivée, signe, tableau, extremums."
]
],
"branches-infinies": [
[
0,
"Les branches infinies"
],
[
3.0,
"Étudier les branches infinies, c'est voir comment la courbe part à l'infini. Ici, elle monte sans limite près de 0 : l'axe x égale 0 est asymptote verticale."
],
[
15.63,
"Quand x devient très grand, g de x se rapproche de 2 : la droite y égale 2 est asymptote horizontale."
],
[
25.4,
"Autre exemple : f de x égale x plus 1 sur x. On cherche une droite y égale a x plus b. Le quotient f de x sur x donne a égale 1, puis f de x moins x donne b égale 0."
],
[
44.15,
"La droite y égale x est asymptote oblique : l'écart entre la courbe et la droite tend vers 0."
],
[
53.11,
"À retenir : trois asymptotes possibles, verticale, horizontale ou oblique. Ce sont les limites qui décident."
]
],
"integrale": [
[
0,
"Qu’est-ce que l’intégrale ?"
],
[
3.0,
"Quand une fonction est positive, son intégrale entre 1 et 3 est l'aire située sous sa courbe, entre ces deux bornes."
],
[
12.77,
"Pour l'approcher, on découpe cette aire en rectangles. Plus ils sont nombreux et fins, plus le résultat est précis."
],
[
21.73,
"Pour la calculer exactement, on cherche une primitive F, c'est-à-dire une fonction dont la dérivée est f. L'intégrale vaut F de b moins F de a."
],
[
33.54,
"Pour x au carré, une primitive est x au cube sur 3. Entre 1 et 3, on obtient 9 moins un tiers, soit 26 sur 3, environ 8 virgule 67."
],
[
46.98,
"À retenir : trouver une primitive, puis calculer F de b moins F de a."
]
],
"composee": [
[
0,
"La fonction composée"
],
[
3.0,
"Composer deux fonctions, c'est les enchaîner : on applique d'abord g, puis on applique f au résultat."
],
[
11.14,
"Exemple : g ajoute 1, f élève au carré. L'ordre compte : f rond g et g rond f sont différentes."
],
[
20.91,
"Pour le domaine, il faut deux conditions : x est dans le domaine de g, et g de x est dans le domaine de f."
],
[
32.31,
"À retenir : la fonction écrite à droite agit en premier."
]
],
"formes-indeterminees": [
[
0,
"Lever une forme indéterminée"
],
[
3.0,
"Certaines limites ne se lisent pas directement. Ce sont les formes indéterminées : il faut transformer l'expression avant de conclure."
],
[
12.36,
"Fraction rationnelle à l'infini : on compare les degrés. À degrés égaux, la limite est le rapport des coefficients dominants."
],
[
21.73,
"Zéro sur zéro : on factorise, puis on simplifie le facteur commun."
],
[
27.82,
"Avec des racines : on multiplie par l'expression conjuguée, puis on divise par x."
],
[
34.74,
"Règle de L'Hôpital : pour zéro sur zéro ou infini sur infini, on dérive séparément le haut et le bas."
],
[
44.1,
"À retenir : on reconnaît la forme, on choisit la technique, puis on conclut."
]
],
"regles-derivation": [
[
0,
"Les règles de dérivation"
],
[
3.0,
"Voici les dérivées usuelles à connaître par cœur."
],
[
7.5,
"Pour une somme, on dérive chaque terme. Pour un produit et un quotient, il faut appliquer ces deux formules."
],
[
16.46,
"Exemple de produit : x fois exponentielle de x."
],
[
21.33,
"Fonction composée : on dérive l'extérieur, puis on multiplie par la dérivée de l'intérieur."
],
[
28.24,
"À retenir : ne jamais oublier la dérivée de l'intérieur."
]
],
"convexite": [
[
0,
"Convexité et point d’inflexion"
],
[
3.0,
"Une fonction est convexe quand sa courbe est tournée vers le haut. La corde entre deux points passe au-dessus de la courbe."
],
[
13.18,
"Une fonction est concave quand sa courbe est tournée vers le bas. La corde passe au-dessous."
],
[
20.91,
"Au point d'inflexion, la courbe change de convexité. Pour x au cube moins 3 x, la dérivée seconde 6 x change de signe en 0."
],
[
32.31,
"La dérivée seconde sert aussi à classer un point critique : positive, c'est un minimum local ; négative, un maximum local."
],
[
42.09,
"À retenir : pour un point d'inflexion, f seconde doit s'annuler et changer de signe."
]
],
"etude-complete": [
[
0,
"Étudier une fonction, étape par étape"
],
[
3.0,
"Pour étudier une fonction, on suit toujours le même ordre, en sept étapes."
],
[
9.51,
"Prenons f de x égale x au carré moins 4 x plus 3. C'est un polynôme : il est défini et continu sur tous les réels, et ses limites valent plus l'infini."
],
[
23.77,
"La dérivée 2 x moins 4 s'annule en 2. Elle passe de moins à plus : la fonction a un minimum, égal à moins 1."
],
[
35.17,
"La dérivée seconde vaut 2, elle est positive. La fonction est convexe, sans point d'inflexion."
],
[
42.49,
"On place les points importants, puis on trace la courbe."
],
[
47.78,
"À retenir : domaine, limites, continuité, dérivée, variations, dérivée seconde, courbe."
]
],
"primitive": [
[
0,
"Qu’est-ce qu’une primitive ?"
],
[
3.0,
"Chercher une primitive, c'est faire le chemin inverse de la dérivation. F est une primitive de f si la dérivée de F est f."
],
[
14.0,
"Une fonction a une infinité de primitives. Elles diffèrent toutes d'une constante : leurs courbes sont décalées verticalement."
],
[
22.54,
"Voici les primitives usuelles. Les deux dernières sont des formes composées, très utiles. Attention : la formule de x puissance alpha n'est pas valable pour alpha égal à moins 1."
],
[
35.99,
"Exemple : 2 x, sur x au carré plus 1. Le numérateur est la dérivée du dénominateur. On reconnaît la forme u prime sur u."
],
[
47.39,
"À retenir : on vérifie toujours une primitive en la dérivant."
]
],
"proprietes-integrale": [
[
0,
"Les propriétés de l’intégrale"
],
[
3.0,
"L'intégrale est linéaire : on peut séparer une somme et sortir les constantes."
],
[
9.51,
"Relation de Chasles : on peut couper l'intégrale en un point c et additionner les deux morceaux."
],
[
17.64,
"Si les deux bornes sont égales, l'intégrale est nulle. Si on échange les bornes, elle change de signe."
],
[
26.19,
"Exemple : on intègre 3 x au carré plus 1 entre 0 et 1. Chaque terme a une primitive simple, et le résultat est 2."
],
[
37.6,
"À retenir : linéarité, Chasles, et signe moins quand on échange les bornes."
]
],
"integration-par-parties": [
[
0,
"L’intégration par parties"
],
[
3.0,
"L'intégration par parties sert à intégrer un produit. On dérive u, on intègre v prime, et l'intégrale restante doit être plus simple."
],
[
13.18,
"Comment choisir u ? Avec la règle ALPES : on prend le premier type de fonction rencontré dans cet ordre."
],
[
22.54,
"Exemple : x fois exponentielle de x. Le polynôme passe avant l'exponentielle, donc u de x égale x, et v prime de x est l'exponentielle."
],
[
33.95,
"On applique la formule : l'intégrale restante est celle de l'exponentielle. Le résultat est 1."
],
[
41.27,
"Deuxième exemple : x fois logarithme de x, entre 1 et e. Ici, le logarithme passe en premier : c'est lui que l'on dérive. On trouve e au carré plus 1, sur 4."
],
[
55.94,
"À retenir : un produit de deux natures différentes, on pense à l'intégration par parties."
]
],
"changement-de-variable": [
[
0,
"Le changement de variable"
],
[
3.0,
"On utilise le changement de variable quand on reconnaît une fonction composée, multipliée par la dérivée de l'intérieur."
],
[
11.55,
"La mise en œuvre se fait en quatre étapes. Attention à ne pas oublier les bornes."
],
[
19.28,
"Exemple : on pose t égale x au carré, donc d t égale 2 x d x. Les bornes restent 0 et 1. On obtient e moins 1."
],
[
31.91,
"Deuxième exemple : on pose t égale logarithme de x. La borne 1 devient 0, la borne e devient 1. Le résultat est un demi."
],
[
43.31,
"À retenir : dans une intégrale définie, on change les bornes et on ne revient pas à x."
]
],
"choisir-methode": [
[
0,
"Quelle méthode pour une intégrale ?"
],
[
3.0,
"Première question : est-ce une fonction simple du tableau, ou une combinaison de ces fonctions ? Si oui, primitive directe."
],
[
12.36,
"Sinon, est-ce un produit de deux fonctions de natures différentes ? Si oui, intégration par parties."
],
[
20.09,
"Sinon, on cherche une fonction composée multipliée par la dérivée de l'intérieur : c'est le changement de variable."
],
[
28.64,
"Trois exemples, trois méthodes. Pour 3 x au carré plus 1 : primitive directe. Pour x sinus x : intégration par parties. Pour x sur x au carré plus 1 : changement de variable."
],
[
43.72,
"À retenir : on teste dans cet ordre, directe, par parties, puis changement de variable."
]
],
"domaine-deux-variables": [
[
0,
"Le domaine à deux variables"
],
[
3.0,
"Avec deux variables, le domaine est l'ensemble des couples x, y, pour lesquels f de x, y existe. Les conditions sont les mêmes : dénominateur non nul, racine d'un nombre positif ou nul, logarithme d'un nombre strictement positif."
],
[
19.71,
"Le domaine se dessine dans le plan. La condition x au carré plus y au carré inférieur ou égal à 4 donne un disque fermé de rayon 2 : le cercle et son intérieur."
],
[
34.79,
"S'il y a plusieurs conditions, on prend l'intersection. Avec y positif ou nul en plus, il reste le demi-disque supérieur."
],
[
44.15,
"À retenir : écrire les conditions, les dessiner, puis prendre l'intersection."
]
],
"limite-polaires": [
[
0,
"Limite en (0,0) : coordonnées polaires"
],
[
3.0,
"Avec deux variables, on peut s'approcher du point 0, 0 par une infinité de chemins. La limite doit être la même pour tous."
],
[
13.59,
"Quand l'expression contient x au carré plus y au carré, on passe en coordonnées polaires. Alors x au carré plus y au carré devient r au carré."
],
[
25.81,
"Exemple : après simplification, l'expression est majorée par r, quel que soit l'angle. Elle tend donc vers 0."
],
[
34.36,
"À retenir : la majoration ne doit pas dépendre de l'angle."
]
],
"limite-transformer": [
[
0,
"Limite en (0,0) : transformer 0/0"
],
[
3.0,
"Première technique : une identité remarquable. On factorise x au carré moins y au carré, on simplifie par x moins y, et la limite vaut 0."
],
[
14.81,
"Deuxième technique : on isole un facteur qui tend vers 0 et on majore le reste. C'est le théorème des gendarmes."
],
[
24.58,
"Troisième technique, avec une racine : on multiplie par l'expression conjuguée. La limite vaut un demi."
],
[
32.31,
"À retenir : faire apparaître un facteur à simplifier, ou un facteur qui tend vers 0."
]
],
"limite-chemins": [
[
0,
"Quand la limite en (0,0) n’existe pas"
],
[
3.0,
"Pour montrer que la limite n'existe pas, il suffit de trouver deux chemins qui donnent deux valeurs différentes."
],
[
11.55,
"Autre idée, les limites successives : on fait tendre une variable, puis l'autre. Deux résultats différents, donc pas de limite."
],
[
20.91,
"Attention : si les chemins testés donnent la même valeur, cela ne prouve pas que la limite existe."
],
[
29.46,
"À retenir : deux chemins différents suffisent pour nier, jamais pour prouver."
]
],
"derivees-partielles": [
[
0,
"Dérivées partielles et gradient"
],
[
3.0,
"Une fonction de deux variables est une surface. Pour dériver par rapport à x, on fixe y : il reste une courbe, et on prend sa pente."
],
[
15.22,
"Exemple. Pour la dérivée par rapport à x, on traite y comme un nombre. Pour la dérivée par rapport à y, on traite x comme un nombre."
],
[
27.44,
"Le gradient range les deux dérivées partielles dans une colonne."
],
[
32.72,
"À retenir : on dérive par rapport à une variable, l'autre reste constante."
]
],
"elasticite": [
[
0,
"Les élasticités partielles"
],
[
3.0,
"L'élasticité répond à une question économique : si une variable augmente de 1 pour cent, de combien de pour cent varie f ?"
],
[
13.59,
"On multiplie la dérivée partielle par la variable, puis on divise par la fonction. Il faut que f soit non nulle."
],
[
23.36,
"Exemple : x au carré fois y au cube. L'élasticité par rapport à x vaut 2 : si x augmente de 1 pour cent, f augmente d'environ 2 pour cent."
],
[
36.8,
"À retenir : l'élasticité compare des pourcentages, pas des unités."
]
],
"homogene": [
[
0,
"Les fonctions homogènes"
],
[
3.0,
"Une fonction est homogène de degré k si, quand on multiplie toutes les variables par lambda, le résultat est multiplié par lambda puissance k."
],
[
14.0,
"Méthode : on remplace, on développe, puis on met lambda en facteur. Ici, le degré est 2."
],
[
22.13,
"Dans un polynôme homogène, tous les termes ont le même degré total. x au carré plus y au cube n'est donc pas homogène."
],
[
32.72,
"En économie, le degré donne les rendements d'échelle : on double tous les facteurs, et on regarde la production."
],
[
41.68,
"À retenir : le degré k se lit sur la puissance de lambda."
]
],
"hessienne": [
[
0,
"Dérivées d’ordre 2 et hessienne"
],
[
3.0,
"On dérive une deuxième fois : chaque dérivée partielle donne deux nouvelles dérivées. On obtient quatre dérivées d'ordre 2."
],
[
11.96,
"Exemple : on calcule d'abord les deux dérivées premières, puis on dérive encore. On remarque que les deux dérivées croisées sont égales."
],
[
22.13,
"C'est le théorème de Schwarz : si ces dérivées existent et sont continues, les dérivées croisées sont égales."
],
[
30.68,
"La matrice hessienne range ces quatre dérivées dans un tableau carré."
],
[
36.37,
"À retenir : la matrice hessienne servira à classer les points critiques."
]
],
"points-critiques": [
[
0,
"Optimisation sans contrainte"
],
[
3.0,
"On cherche les sommets et les creux d'une surface. En un tel point, la surface est plate dans toutes les directions."
],
[
12.77,
"Exemple : on annule les deux dérivées partielles et on résout le système. On trouve un seul point critique, 1, 2."
],
[
22.54,
"On calcule la hessienne en ce point. Son déterminant est positif, et la dérivée seconde par rapport à x est positive : c'est un minimum local."
],
[
34.36,
"Si le déterminant est négatif, c'est un point selle : la surface monte dans une direction et descend dans l'autre."
],
[
43.72,
"À retenir : déterminant positif et dérivée seconde en x positive, minimum local. Déterminant positif et dérivée seconde en x négative, maximum local. Déterminant négatif, point selle. Déterminant nul, aucune information."
]
],
"extremum-global": [
[
0,
"Minimum ou maximum global"
],
[
3.0,
"Si la surface est convexe partout, comme un bol, alors tout point critique est un minimum global."
],
[
11.14,
"Si la surface est concave partout, comme un dôme, alors tout point critique est un maximum global."
],
[
19.28,
"Exemple : la hessienne est la même partout, et la fonction est convexe. Le minimum local est donc global."
],
[
28.23,
"À retenir : local se vérifie au point, global se vérifie sur tout le domaine."
]
],
"substitution": [
[
0,
"Sous contrainte : la substitution"
],
[
3.0,
"On veut le plus grand produit x y, mais avec une contrainte : la somme x plus y doit être égale à 10."
],
[
13.59,
"On utilise la contrainte pour exprimer y en fonction de x. Il ne reste plus qu'une seule variable."
],
[
22.13,
"On étudie cette fonction : la dérivée s'annule en 5, et la dérivée seconde est négative. C'est un maximum."
],
[
31.09,
"On revient aux deux variables : y vaut 5, et la valeur maximale est 25."
],
[
38.41,
"À retenir : isoler, remplacer, dériver, puis revenir au point."
]
],
"lagrange": [
[
0,
"Sous contrainte : la méthode de Lagrange"
],
[
3.0,
"Même problème, autre méthode. À l'optimum, la courbe de niveau touche la contrainte sans la traverser."
],
[
10.73,
"On construit le lagrangien : la fonction, moins lambda fois la contrainte."
],
[
16.83,
"On annule les trois dérivées partielles. On trouve x, y et lambda égaux à 5."
],
[
24.15,
"Pour conclure, on calcule le déterminant de la hessienne bordée. Ici il vaut 2, positif : c'est un maximum local."
],
[
33.51,
"À retenir : ici, le signe est inversé par rapport à l'habitude. Négatif, minimum ; positif, maximum."
]
],
"matrice": [
[
0,
"Qu’est-ce qu’une matrice ?"
],
[
3.0,
"Une matrice est un tableau de nombres rangés en lignes et en colonnes. Le premier indice donne la ligne, le second la colonne."
],
[
13.59,
"Pour additionner deux matrices, elles doivent avoir la même dimension. On additionne élément par élément."
],
[
20.91,
"Pour multiplier une matrice par un réel, on multiplie chacun de ses éléments."
],
[
27.42,
"À retenir : on annonce toujours les lignes, puis les colonnes."
]
],
"produit-matrices": [
[
0,
"Le produit de deux matrices"
],
[
3.0,
"Avant de multiplier, on compare les dimensions : le nombre de colonnes de A doit être égal au nombre de lignes de B."
],
[
13.59,
"On multiplie chaque ligne de A par chaque colonne de B, puis on additionne."
],
[
20.5,
"Attention : l'ordre compte. En général, A B et B A sont différentes."
],
[
27.01,
"À retenir : ligne par colonne, et on ne change jamais l'ordre des matrices."
]
],
"transposee": [
[
0,
"Transposée et matrices à connaître"
],
[
3.0,
"Pour transposer une matrice, on transforme ses lignes en colonnes."
],
[
8.28,
"Les propriétés de la transposée. Attention au produit : l'ordre s'inverse."
],
[
13.97,
"Quelques matrices à reconnaître : nulle, identité, diagonale, triangulaire supérieure et triangulaire inférieure."
],
[
20.48,
"Symétrique : la matrice est égale à sa transposée. Antisymétrique : elle est égale à l'opposé, et sa diagonale est nulle."
],
[
30.25,
"À retenir : pour transposer un produit, on inverse l'ordre."
]
],
"determinant": [
[
0,
"Le déterminant"
],
[
3.0,
"Le déterminant est un nombre associé à une matrice carrée. À l'ordre 2, on fait le produit en croix : a fois d, moins b fois c."
],
[
15.22,
"À l'ordre 3, on recopie les deux premières colonnes. Trois diagonales comptent avec un plus, trois avec un moins."
],
[
24.18,
"Les propriétés du déterminant. La plus importante : la matrice est inversible si et seulement si son déterminant est non nul."
],
[
33.95,
"À retenir : Sarrus s'utilise uniquement à l'ordre 3."
]
],
"cofacteurs": [
[
0,
"Cofacteurs et comatrice"
],
[
3.0,
"Chaque position a un signe, en damier : plus, moins, plus. Ce signe entre dans le calcul du cofacteur."
],
[
11.96,
"Pour chaque coefficient de la première ligne, on barre sa ligne et sa colonne, et on calcule le petit déterminant restant."
],
[
21.73,
"La comatrice est la matrice de tous les cofacteurs, avec leurs signes."
],
[
27.82,
"À retenir : barrer la ligne et la colonne, calculer, puis mettre le signe."
]
],
"matrice-inverse": [
[
0,
"La matrice inverse"
],
[
3.0,
"L'inverse de A est la matrice qui, multipliée par A, donne l'identité. Elle existe seulement si le déterminant est non nul. La formule : 1 sur le déterminant, fois la transposée de la comatrice."
],
[
18.08,
"À l'ordre 2 : on échange a et d, on change les signes de b et c, puis on divise par le déterminant."
],
[
28.67,
"À l'ordre 3 : on transpose la comatrice, puis on divise par le déterminant. Ici, le déterminant vaut 1."
],
[
37.62,
"À retenir : on vérifie en calculant A fois son inverse."
]
],
"systemes": [
[
0,
"Résoudre un système avec une matrice"
],
[
3.0,
"Un système d'équations s'écrit avec des matrices : les coefficients, les inconnues, puis les constantes. C'est l'écriture A X égale B."
],
[
12.77,
"Si A est inversible, il suffit de multiplier B par l'inverse de A."
],
[
19.28,
"Géométriquement, chaque équation est une droite. La solution est leur point d'intersection."
],
[
25.38,
"À retenir : si le déterminant est non nul, le système a une solution unique."
]
],
"cramer": [
[
0,
"La méthode de Cramer"
],
[
3.0,
"La méthode de Cramer utilise seulement des déterminants. On commence par le déterminant principal : il doit être non nul."
],
[
12.36,
"Pour delta x, on remplace la colonne de x par les constantes. Pour delta y, on remplace celle de y."
],
[
21.73,
"On divise par le déterminant principal, et on obtient les inconnues : x égale 8 sur 5, et y égale 9 sur 5."
],
[
32.31,
"Avec trois inconnues, c'est la même idée : on remplace successivement chaque colonne par les constantes."
],
[
40.04,
"À retenir : Cramer exige un système carré et un déterminant principal non nul."
]
]
};
