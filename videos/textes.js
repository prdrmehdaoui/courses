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
],
"anm-modeliser": [
[
0,
"Du problème financier au système linéaire"
],
[
3.0,
"Un investisseur veut répartir 100 000 dirhams entre trois actions. Combien doit-il placer dans chacune ? Voilà nos trois inconnues."
],
[
12.36,
"Chaque exigence devient une équation. Le budget total est de 100 000 dirhams. Le gain annuel souhaité est de 6 600 dirhams. Et l'on place le même montant dans les actions A et B."
],
[
27.44,
"On range les coefficients dans une matrice A, les inconnues dans un vecteur X, et les données dans un vecteur B. Le problème s'écrit alors : A X égale B."
],
[
40.89,
"La résolution donne 30 000 dirhams dans l'action A, 30 000 dans l'action B, et 40 000 dans l'action C. Les trois exigences sont bien respectées."
],
[
52.7,
"À retenir : chaque exigence donne une ligne, chaque inconnue donne une colonne, et tout le problème tient dans A X égale B."
]
],
"anm-grande-dimension": [
[
0,
"Pourquoi des systèmes de grande dimension ?"
],
[
3.0,
"Avec trois actifs, la matrice de covariance est toute petite. Mais un vrai portefeuille contient des centaines d'actifs. Avec 100 actifs seulement, il y a déjà 10 000 coefficients."
],
[
16.04,
"Pour trouver le portefeuille le moins risqué, on résout un système construit avec la matrice de covariance. On divise ensuite la solution par la somme de ses composantes. Avec 1 000 actifs, cela fait 1 000 équations."
],
[
32.34,
"En actuariat, un modèle croise plusieurs critères. Par exemple, 80 âges, 10 catégories de risque et 20 années. En comptant une inconnue par case, on arrive à 16 000 inconnues."
],
[
45.78,
"Pour calculer le prix d'une option, on découpe les prix possibles de l'actif en petits pas. Chaque point donne une équation, qui ne fait intervenir que ses deux voisins. La matrice est grande, mais presque vide."
],
[
61.68,
"À retenir : en finance et en actuariat, le nombre d'inconnues se compte vite en milliers. Il faut donc des méthodes de calcul adaptées à la machine."
]
],
"anm-cout": [
[
0,
"Mémoire et temps : le prix de la dimension"
],
[
3.0,
"Un coefficient occupe huit octets en mémoire. Une matrice pleine de taille 1 000 demande 8 mégaoctets. Pour une taille de 100 000, il en faut 80 gigaoctets, plus que la mémoire d'un ordinateur ordinaire."
],
[
18.49,
"Que se passe-t-il quand la dimension double ? La mémoire est multipliée par 4. Et le nombre de calculs de la méthode de Gauss est multiplié par 8."
],
[
31.11,
"La méthode de Gauss demande environ deux tiers de n au cube opérations. Pour 1 000 inconnues, c'est instantané. Pour 10 000, environ une minute. Pour 100 000, plus de 18 heures."
],
[
45.38,
"Et la règle de Cramer ? Avec le développement des déterminants, un système de 20 équations demanderait plus de 160 ans de calcul. La méthode de Gauss le résout en moins d'un millionième de seconde."
],
[
60.86,
"À retenir : la mémoire augmente comme n au carré, et le temps de Gauss comme n au cube. Le choix de la méthode est donc décisif."
]
],
"anm-directe-iterative": [
[
0,
"Méthode directe ou méthode itérative ?"
],
[
3.0,
"Il existe deux grandes familles. Une méthode directe arrive à la solution en un nombre fini d'étapes, aux erreurs d'arrondi près. Une méthode itérative part d'une approximation et l'améliore peu à peu."
],
[
17.26,
"Une matrice creuse contient surtout des zéros. Avec 100 000 lignes et 5 coefficients non nuls par ligne, il suffit d'environ 4 mégaoctets pour les valeurs, au lieu de 80 gigaoctets."
],
[
31.11,
"Mais une méthode directe peut détruire cet avantage. En éliminant la première colonne de cette matrice, on crée partout de nouveaux coefficients non nuls. C'est le remplissage."
],
[
43.33,
"Une méthode itérative utilise la matrice sans la modifier. À chaque étape, seuls les coefficients non nuls servent. Il n'y a donc aucun remplissage."
],
[
54.33,
"À retenir : on préfère en général une méthode directe pour une matrice petite ou moyenne, et une méthode itérative pour une matrice très grande et creuse, à condition qu'elle converge."
]
],
"anm-triangulaires": [
[
0,
"Résoudre un système triangulaire"
],
[
3.0,
"Un système triangulaire est facile à résoudre. Si la matrice est triangulaire inférieure, on descend. Si elle est triangulaire supérieure, on remonte."
],
[
13.18,
"Voici une descente. La première ligne donne x 1 égale 2. On remplace dans la deuxième ligne : x 2 égale 1. Puis dans la troisième : x 3 égale 1."
],
[
27.03,
"Voici une remontée. La dernière ligne donne x 3 égale 2. On remonte : x 2 égale quatre tiers. Enfin, x 1 égale onze sixièmes."
],
[
38.44,
"Chaque ligne utilise les inconnues déjà trouvées. Au total, il faut environ n au carré opérations. C'est très peu, même pour 10 000 inconnues."
],
[
49.43,
"À retenir : on descend ou on remonte, à condition que la diagonale ne contienne aucun zéro. Le coût est d'environ n au carré opérations."
]
],
"anm-gauss": [
[
0,
"L’élimination de Gauss"
],
[
3.0,
"L'idée de Gauss est de créer des zéros sous la diagonale, colonne par colonne. Le pivot, en doré, sert à annuler les coefficients placés en dessous. À la fin, le système est triangulaire."
],
[
17.67,
"Le premier pivot vaut 2. À la ligne 2, on ajoute une fois et demie la ligne 1. À la ligne 3, on ajoute la ligne 1. La première colonne est prête."
],
[
31.93,
"Le deuxième pivot vaut 0 virgule 5. À la ligne 3, on retranche quatre fois la ligne 2. La matrice est maintenant triangulaire supérieure."
],
[
42.93,
"Il reste la remontée. La dernière ligne donne x 3 égale moins 1. Puis x 2 égale 3. Enfin, x 1 égale 2. Le système est résolu."
],
[
55.15,
"À retenir : on élimine colonne par colonne, puis on remonte. Le coût est d'environ deux tiers de n au cube opérations."
]
],
"anm-pivotage": [
[
0,
"Pourquoi choisir le bon pivot ?"
],
[
3.0,
"Si le pivot est égal à zéro, le multiplicateur n'existe pas, car on ne peut pas diviser par zéro. On échange alors deux lignes du système. La solution ne change pas."
],
[
16.85,
"Un pivot très petit est aussi dangereux. La solution de ce système est proche de x égale 1 et y égale 1. Mais si la machine arrondit à trois chiffres, l'élimination donne y égale 1 et x égale 0. C'est complètement faux."
],
[
35.2,
"Échangeons les deux lignes. Le pivot vaut maintenant 1. Après l'élimination et les mêmes arrondis, on trouve y égale 1, et x égale 1. Le résultat est correct."
],
[
47.82,
"La règle du pivotage partiel est simple. Dans la colonne, on compare les valeurs absolues, à partir du pivot et en dessous. La plus grande est ici 3. On remonte sa ligne, puis on élimine."
],
[
63.31,
"À retenir : à chaque étape, on choisit le plus grand coefficient de la colonne en valeur absolue. On évite ainsi la division par zéro, et on limite les erreurs d'arrondi."
]
],
"anm-lu": [
[
0,
"La factorisation LU"
],
[
3.0,
"La factorisation L U écrit la matrice A comme un produit de deux matrices triangulaires. L est triangulaire inférieure, avec des 1 sur la diagonale. U est la matrice obtenue à la fin de l'élimination de Gauss."
],
[
19.3,
"Reprenons l'exemple de Gauss. U est la matrice triangulaire obtenue. L contient simplement les multiplicateurs utilisés : moins 1 virgule 5, moins 1, et 4. On ne perd rien du travail déjà fait."
],
[
33.97,
"Pour résoudre A X égale B, on fait d'abord une descente, qui donne Y égale 8, 1, 1. Puis une remontée, qui donne la solution : 2, 3, moins 1."
],
[
47.42,
"Voici le grand intérêt en finance. Pour tester 100 scénarios de marché, le second membre change, mais la matrice reste la même. Avec L U, le gros du travail n'est fait qu'une seule fois."
],
[
62.49,
"À retenir : on factorise une seule fois, puis chaque second membre ne coûte qu'une descente et une remontée."
]
],
"anm-cholesky": [
[
0,
"La factorisation de Cholesky"
],
[
3.0,
"La méthode de Cholesky demande deux conditions. La matrice doit être symétrique, et définie positive. C'est le cas des matrices de covariance inversibles, très utilisées en finance."
],
[
15.22,
"Une seule matrice triangulaire suffit. A est égale à L, multipliée par la transposée de L. Voici un exemple."
],
[
24.18,
"On calcule L colonne par colonne. Première colonne : la racine de 4 donne 2, puis on divise. Deuxième colonne : la racine de 9 donne 3. Troisième colonne : la racine de 4 donne 2. C'est terminé."
],
[
40.89,
"Cholesky demande deux fois moins de calculs que la factorisation L U, et une seule matrice à garder. Il n'y a pas besoin de pivotage. Et si une racine carrée est impossible, c'est que la matrice n'est pas définie positive."
],
[
58.41,
"À retenir : quand la matrice est symétrique définie positive, on choisit Cholesky. On résout ensuite avec une descente et une remontée."
]
],
"anm-idee-iterative": [
[
0,
"L’idée des méthodes itératives"
],
[
3.0,
"Une méthode itérative part d'un point quelconque. Un calcul simple donne un point meilleur. On recommence, et la suite de points s'approche de la solution."
],
[
14.4,
"On décompose la matrice A en M moins N, où M est facile à inverser. Le système prend alors une nouvelle forme, qui permet de calculer chaque approximation à partir de la précédente. T s'appelle la matrice d'itération."
],
[
31.11,
"Que devient l'erreur ? À chaque étape, elle est multipliée par la matrice T. Après k étapes, elle est multipliée par T puissance k. Si ces puissances tendent vers zéro, l'erreur disparaît."
],
[
45.38,
"On découpe A en trois morceaux : la diagonale D, la partie inférieure L, et la partie supérieure U. Si M est la diagonale, on obtient Jacobi. Si M est D plus L, on obtient Gauss-Seidel. Attention, ce L et ce U ne sont pas ceux de la factorisation L U."
],
[
67.39,
"À retenir : on construit une suite d'approximations. Elle est facile à calculer, mais il faut vérifier qu'elle converge."
]
],
"anm-jacobi": [
[
0,
"La méthode de Jacobi"
],
[
3.0,
"Première étape : dans chaque équation, on isole une inconnue. De la première équation, on tire x. De la deuxième, y. De la troisième, z."
],
[
14.4,
"On part de zéro. On remplace dans les trois formules. On trouve 0 virgule 6, puis 2 virgule 27, puis moins 1 virgule 1. Toutes ces valeurs sont calculées à partir des anciennes."
],
[
29.07,
"On recommence avec les valeurs obtenues. On trouve 1 virgule 05, puis 2 virgule 23, puis moins 0 virgule 99. L'approximation s'améliore."
],
[
39.25,
"Itération après itération, l'erreur diminue régulièrement. Après 12 itérations, elle est déjà inférieure à un millionième."
],
[
46.98,
"À retenir : avec Jacobi, toutes les composantes sont calculées à partir des anciennes valeurs. On peut donc les calculer en même temps, sur plusieurs processeurs."
]
],
"anm-gauss-seidel": [
[
0,
"La méthode de Gauss-Seidel"
],
[
3.0,
"Gauss-Seidel change une seule chose. Pour calculer la deuxième composante, Jacobi utilise les anciennes valeurs. Gauss-Seidel utilise déjà la nouvelle valeur de x, qui est en général meilleure."
],
[
15.63,
"Reprenons le même système. x vaut 0 virgule 6. Cette nouvelle valeur sert aussitôt pour calculer y : 2 virgule 33. Puis x et y servent pour calculer z : moins 0 virgule 99."
],
[
30.71,
"Avec deux inconnues, on peut dessiner les deux méthodes. En bleu, Jacobi change les deux composantes en même temps. En doré, Gauss-Seidel change une composante à la fois, et avance en escalier d'une droite à l'autre."
],
[
46.6,
"Comparons les erreurs sur le système de trois équations. Pour une erreur inférieure à un millionième, il faut 11 itérations avec Jacobi, et 6 avec Gauss-Seidel. C'est fréquent, mais ce n'est pas une règle générale."
],
[
62.09,
"À retenir : avec Gauss-Seidel, les nouvelles valeurs remplacent aussitôt les anciennes. Un seul vecteur suffit en mémoire, mais le calcul parallèle est plus difficile."
]
],
"anm-convergence": [
[
0,
"La méthode converge-t-elle ?"
],
[
3.0,
"Attention : une méthode itérative ne converge pas toujours. À gauche, la suite s'approche de la solution. À droite, elle s'en éloigne à chaque étape."
],
[
14.4,
"Tout dépend du rayon spectral de la matrice d'itération, c'est-à-dire de la plus grande de ses valeurs propres, en module. La méthode converge, quel que soit le point de départ, si et seulement si ce rayon est strictement inférieur à 1."
],
[
32.34,
"En pratique, on commence par un test simple : la dominance diagonale stricte. Ligne 1 : 10 est plus grand que 3. Ligne 2 : 11 est plus grand que 2. Ligne 3 : 10 est plus grand que 3. Les deux méthodes convergent donc."
],
[
51.91,
"Si la diagonale est strictement dominante, Jacobi et Gauss-Seidel convergent. Si la matrice est symétrique définie positive, Gauss-Seidel converge, mais Jacobi n'est pas garantie. Dans les autres cas, il faut étudier le rayon spectral."
],
[
66.98,
"À retenir : la méthode converge si et seulement si le rayon spectral est inférieur à 1. Plus il est petit, plus la convergence est rapide."
]
],
"anm-arret": [
[
0,
"Quand arrêter les itérations ?"
],
[
3.0,
"Comment savoir quand s'arrêter, puisque la solution exacte est inconnue ? On regarde l'écart entre deux approximations successives. Quand les points se resserrent, on est en général proche de la solution."
],
[
16.85,
"On fixe une tolérance, notée epsilon. On peut contrôler l'écart entre deux approximations, cet écart comparé à la taille de la solution, ou encore le résidu, qui indique si le système est presque vérifié."
],
[
31.93,
"L'algorithme est court. On choisit un point de départ, une tolérance, et un nombre maximal d'itérations. On calcule, on teste le critère, et on recommence si nécessaire. Le nombre maximal évite une boucle sans fin."
],
[
47.42,
"Pour choisir, comparons. Gauss-Seidel est souvent plus rapide et demande moins de mémoire. Jacobi est plus facile à répartir sur plusieurs processeurs."
],
[
57.6,
"À retenir : on fixe une tolérance et un nombre maximal d'itérations. Et à la fin, on contrôle toujours le résidu. À vous de pratiquer dans l'atelier de programmation."
]
],
"td1-ex2-eco": [
[
0,
"TD 1, exercice 2 : images et antécédents"
],
[
3.0,
"Voici la correction de l'exercice 2 du TD 1. La fonction est x au carré moins 4 x plus 3. Il ne faut pas confondre deux questions. Pour trouver l'image d'un nombre, on remplace x par ce nombre, et on calcule. Pour trouver les antécédents d'un nombre, on résout une équation. Un nombre a une seule image, mais il peut avoir plusieurs antécédents."
],
[
29.91,
"Question 1 : le domaine de définition. f est un polynôme. Il n'y a ni dénominateur, ni racine, ni logarithme. On peut donc calculer f de x pour n'importe quel réel. Le domaine est l'ensemble des réels."
],
[
46.22,
"Question 2 : on remplace x par chaque valeur, partout où x apparaît. f de 0 égale 3. f de 1 : 1 moins 4 plus 3, égale 0. f de 2 : 4 moins 8 plus 3, égale moins 1. f de 3 : 9 moins 12 plus 3, égale 0."
],
[
68.64,
"Question 3 : l'image de moins 1. C'est ici que l'on se trompe souvent : il faut écrire des parenthèses. Moins 1 au carré égale 1. Et moins 4 fois moins 1 égale plus 4. On obtient 1 plus 4 plus 3, égale 8. Pour 4, on calcule 16 moins 16 plus 3, égale 3."
],
[
92.29,
"Plaçons ces six résultats sur un graphique. Pour chaque point, x se lit sur l'axe horizontal, et son image se lit sur l'axe vertical. En reliant les points, on obtient une parabole. Elle va nous aider à comprendre les antécédents."
],
[
109.82,
"Pour lire l'image de moins 1, on part de moins 1 sur l'axe horizontal, on rejoint la courbe, et on lit 8 sur l'axe vertical. Pour lire les antécédents de 3, on fait le chemin inverse. On part de 3 sur l'axe vertical, on rejoint la courbe, et on redescend vers l'axe horizontal. Ici, on trouve deux valeurs."
],
[
134.69,
"Question 4 : les antécédents de 0. On résout f de x égale 0. Le discriminant vaut 16 moins 12, c'est-à-dire 4. Sa racine est 2. On trouve deux solutions, 1 et 3. La fonction se factorise donc en x moins 1, multiplié par x moins 3. Les antécédents de 0 sont 1 et 3."
],
[
158.34,
"On vérifie sur le graphique. La courbe coupe l'axe horizontal en deux points : 1 et 3. C'est cohérent avec la question 2, où l'on a trouvé f de 1 égale 0, et f de 3 égale 0."
],
[
175.05,
"Question 5 : les antécédents de 3. On résout f de x égale 3. Les deux 3 se simplifient, il reste x au carré moins 4 x égale 0. On factorise par x : x, multiplié par x moins 4, égale 0. Donc x égale 0, ou x égale 4. Attention : si l'on divise par x, on perd la solution 0."
],
[
201.56,
"Sur le graphique, on trace la droite horizontale de hauteur 3. Elle coupe la courbe en deux points, pour x égale 0 et pour x égale 4. C'est encore cohérent avec les images déjà calculées."
],
[
217.04,
"Question 6 : on cherche l'ensemble de toutes les images. On écrit la forme canonique. x au carré moins 4 x, c'est x moins 2, au carré, moins 4. Donc f de x égale x moins 2, au carré, moins 1. Un carré est toujours positif ou nul. Donc f de x est supérieur ou égal à moins 1. Et cette valeur est atteinte pour x égale 2."
],
[
246.0,
"Il reste à vérifier que toutes les valeurs au-dessus de moins 1 sont atteintes. La fonction est continue, et elle tend vers plus l'infini. D'après le théorème des valeurs intermédiaires, aucune valeur n'est oubliée. En vert, sur l'axe vertical, on lit la réponse : l'intervalle qui commence à moins 1, inclus, et qui va jusqu'à plus l'infini."
],
[
270.46,
"À retenir : une image se calcule, en remplaçant x, avec des parenthèses si le nombre est négatif. Un antécédent se cherche, en résolvant une équation. On factorise, et on ne divise jamais par x. Enfin, pour l'ensemble des images, la forme canonique donne la plus petite valeur."
]
],
"td1-ex1": [
[
0,
"TD 1, exercice 1 : domaines de définition"
],
[
3.0,
"Voici la correction de l'exercice 1 du TD 1. On cherche les valeurs de x pour lesquelles f de x existe. Trois signaux imposent une condition. Un dénominateur doit être différent de zéro. Ce qui est sous une racine carrée doit être positif ou nul. Ce qui est dans un logarithme doit être strictement positif."
],
[
26.65,
"Première fonction : 3 x au carré moins 5 x plus 2. C'est un polynôme. Il n'y a ni dénominateur, ni racine, ni logarithme. On peut donc choisir n'importe quel réel : le domaine est l'ensemble des réels."
],
[
43.36,
"Deuxième fonction : il y a un dénominateur, x moins 4. Il doit être différent de zéro, donc x est différent de 4. Le numérateur, lui, ne pose aucun problème. On garde tous les réels, sauf 4."
],
[
59.66,
"Troisième fonction : racine de x moins 3. Il faut x moins 3 positif ou nul, donc x supérieur ou égal à 3. La valeur 3 est gardée, car la racine de zéro existe : elle vaut zéro. Le crochet est donc fermé en 3."
],
[
79.23,
"Quatrième fonction : racine de 5 moins 2 x. Il faut 5 moins 2 x positif ou nul, donc moins 2 x supérieur ou égal à moins 5. Attention, c'est ici que l'on se trompe souvent : on divise par moins 2, un nombre négatif, donc le sens de l'inégalité change. On obtient x inférieur ou égal à 5 sur 2."
],
[
105.33,
"Cinquième fonction : la racine est au dénominateur. La racine impose x plus 2 positif ou nul. Le dénominateur impose que x plus 2 soit différent de zéro. Les deux ensemble donnent x plus 2 strictement positif, donc x strictement supérieur à moins 2. Cette fois, moins 2 est exclu."
],
[
126.93,
"Sixième fonction : il y a deux conditions. La racine est au numérateur, et elle impose x supérieur ou égal à moins 1. Le dénominateur impose x différent de 2. On prend l'intersection : on part de moins 1, qui est gardé, et on enlève 2."
],
[
146.91,
"Septième fonction : logarithme de x moins 1. Il faut x moins 1 strictement positif, donc x strictement supérieur à 1. La valeur 1 est exclue, car le logarithme de zéro n'existe pas."
],
[
161.58,
"Huitième fonction : le dénominateur est x au carré moins 9. On le factorise : x moins 3, multiplié par x plus 3. Il s'annule pour deux valeurs, 3 et moins 3. N'oubliez pas la valeur négative ! Le domaine est l'ensemble des réels, sauf moins 3 et 3."
],
[
182.78,
"Neuvième fonction : logarithme de 4 moins x au carré. Il faut x au carré strictement inférieur à 4. Attention, cela ne donne pas seulement x inférieur à 2. Par exemple, moins 5 au carré vaut 25, c'est trop grand. Il faut x compris entre moins 2 et 2, et les deux bornes sont exclues."
],
[
206.43,
"Dixième fonction : la racine contient un quotient. Il faut ce quotient positif ou nul, et x différent de moins 2. On fait un tableau de signes. x moins 1 est négatif avant 1, puis positif. x plus 2 est négatif avant moins 2, puis positif. On divise les signes : le quotient est positif avant moins 2, négatif entre moins 2 et 1, et positif après 1."
],
[
235.38,
"On garde les zones où le quotient est positif ou nul. Moins 2 est exclu, car il annule le dénominateur. 1 est gardé, car le quotient vaut zéro et la racine de zéro existe. Le domaine est donc la réunion de deux intervalles."
],
[
254.13,
"Voici les dix réponses réunies. Arrêtez la vidéo et comparez avec votre copie."
],
[
260.64,
"À retenir : on repère les dénominateurs, les racines et les logarithmes. On écrit toutes les conditions, on les résout, puis on prend leur intersection. Et on vérifie chaque borne : est-elle gardée ou exclue ?"
]
],
"td3-ex4": [
[
0,
"TD 3, exercice 4 : optimisation sans contrainte"
],
[
3.0,
"Voici la correction de l'exercice 4 du TD 3. On cherche les extrema locaux d'une fonction de deux variables. La méthode a trois étapes. Un : on annule les deux dérivées partielles, pour trouver les points critiques. Deux : on calcule la matrice hessienne. Trois : on classe chaque point."
],
[
24.61,
"Première étape. On dérive par rapport à x, en considérant y comme une constante. On obtient 3 x au carré moins 3. Puis on dérive par rapport à y, en considérant x comme une constante. On obtient 3 y au carré moins 12. La constante 20 disparaît dans les deux cas."
],
[
46.62,
"On annule les deux dérivées. 3 x au carré moins 3 égale zéro donne x au carré égale 1, donc x égale 1 ou moins 1. 3 y au carré moins 12 égale zéro donne y au carré égale 4, donc y égale 2 ou moins 2. Attention à ne pas oublier les solutions négatives."
],
[
70.27,
"On combine chaque valeur de x avec chaque valeur de y. En bleu, les deux valeurs de x. En doré, les deux valeurs de y. Leurs croisements donnent quatre points critiques, et pas seulement deux. C'est un oubli fréquent."
],
[
87.39,
"Deuxième étape. On dérive encore. La dérivée de 3 x au carré moins 3 par rapport à x est 6 x. La dérivée de 3 y au carré moins 12 par rapport à y est 6 y. Les dérivées croisées sont nulles. Le déterminant de la hessienne vaut donc 36 x y."
],
[
109.82,
"Troisième étape : la règle de classement. Si le déterminant est positif, c'est un extremum. On regarde alors la dérivée seconde par rapport à x : positive, c'est un minimum ; négative, c'est un maximum. Si le déterminant est négatif, c'est un point selle, donc ni un minimum, ni un maximum."
],
[
131.83,
"Premier point : x égale 1, y égale 2. On remplace : 6 fois 1 donne 6, et 6 fois 2 donne 12. Le déterminant vaut 72, il est positif. Et 6 est positif. C'est un minimum local. Sa valeur est 2."
],
[
150.18,
"Deuxième point : x égale moins 1, y égale moins 2. On obtient moins 6 et moins 12. Le produit de deux nombres négatifs est positif : le déterminant vaut encore 72. Mais cette fois, moins 6 est négatif. C'est un maximum local. Sa valeur est 38."
],
[
170.56,
"Troisième point : x égale 1, y égale moins 2. On obtient 6 et moins 12. Le déterminant vaut moins 72. Il est négatif : c'est un point selle. On s'arrête là, il n'y a pas d'extremum."
],
[
186.86,
"Quatrième point : x égale moins 1, y égale 2. On obtient moins 6 et 12. Le déterminant vaut encore moins 72. C'est aussi un point selle."
],
[
199.08,
"En conclusion, la fonction a un minimum local au point 1, 2, et un maximum local au point moins 1, moins 2. Les deux autres points sont des points selles. Attention : ces extrema sont seulement locaux, car x au cube peut devenir aussi grand ou aussi petit que l'on veut."
],
[
221.1,
"À retenir : on annule les deux dérivées, et on combine toutes les solutions. On calcule le déterminant en chaque point. Positif, c'est un extremum. Négatif, c'est un point selle. Puis le signe de la dérivée seconde par rapport à x donne la nature : minimum ou maximum."
]
],
"td4-ex6": [
[
0,
"TD 4, exercice 6 : méthode de la matrice inverse"
],
[
3.0,
"Voici la correction de l'exercice 6 du TD 4. On veut résoudre un système de deux équations avec la matrice inverse. Il y a quatre étapes : écrire le système avec des matrices, vérifier que le déterminant n'est pas nul, calculer la matrice inverse, puis calculer la solution."
],
[
23.79,
"Première étape. En bleu, les coefficients de x : 1 et 2. Ils forment la première colonne. En doré, les coefficients de y : 1 et 3. Ils forment la deuxième colonne. En vert, les constantes : 5 et 12. Quand aucun nombre n'est écrit devant une inconnue, son coefficient est 1. Le système s'écrit A X égale B."
],
[
49.07,
"Deuxième étape. Une matrice carrée est inversible si et seulement si son déterminant est différent de zéro. En bleu, le produit de la diagonale : 1 fois 3. En rouge, le produit de l'autre diagonale : 1 fois 2. 3 moins 2 égale 1. Ce n'est pas zéro, donc la matrice est inversible, et le système a une solution unique."
],
[
74.76,
"Troisième étape : l'inverse. Pour une matrice d'ordre 2, il y a une formule simple. Un : on échange les deux nombres de la diagonale, en bleu. Deux : on change le signe des deux autres, en rouge, mais on ne les échange pas. Trois : on divise tout par le déterminant."
],
[
97.19,
"On applique la formule. 1 et 3 sont échangés. Les deux autres deviennent moins 1 et moins 2. Le déterminant vaut 1, donc la division ne change rien. On peut vérifier : A multipliée par son inverse donne bien la matrice identité."
],
[
115.53,
"Pourquoi cela donne-t-il la solution ? On part de A X égale B. On multiplie les deux côtés, à gauche, par l'inverse de A. L'inverse de A multipliée par A donne l'identité, et il reste X. Attention à l'ordre : l'inverse se place à gauche de B, car le produit de matrices n'est pas commutatif."
],
[
139.18,
"Quatrième étape : le calcul. Première ligne : 3 fois 5, moins 1 fois 12, c'est-à-dire 15 moins 12, égale 3. Deuxième ligne : moins 2 fois 5, plus 1 fois 12, c'est-à-dire moins 10 plus 12, égale 2. Donc x égale 3, et y égale 2."
],
[
159.56,
"On vérifie dans les deux équations. 3 plus 2 égale 5 : c'est juste. 2 fois 3, plus 3 fois 2, égale 12 : c'est juste aussi. Sur le graphique, chaque équation est une droite, et la solution est leur point de croisement."
],
[
178.31,
"À retenir : on écrit A X égale B. On vérifie que le déterminant est différent de zéro. On calcule l'inverse, puis on la multiplie par B, dans cet ordre. Et on contrôle toujours la solution dans chaque équation."
]
],
"td4-ex1": [
[
0,
"TD 4, exercice 1 : transposée d’une matrice"
],
[
3.0,
"Voici la correction de l'exercice 1 du TD 4. On a deux matrices, A et B. On demande leurs dimensions, puis leurs transposées. Ensuite, on transpose une deuxième fois. Enfin, on rappelle la propriété de la transposée d'une somme. Il y a une seule idée à comprendre : échanger les lignes et les colonnes."
],
[
26.24,
"Question 1 : les dimensions. On donne toujours le nombre de lignes, puis le nombre de colonnes. La matrice A a 2 lignes, en bleu et en doré, et 3 colonnes. Sa dimension est 2 fois 3. La matrice B a 2 lignes et 2 colonnes. Sa dimension est 2 fois 2 : c'est une matrice carrée."
],
[
50.71,
"Avant de calculer, voici la règle. Pour transposer une matrice, chaque ligne devient une colonne. La première ligne devient la première colonne. La deuxième ligne devient la deuxième colonne. Les nombres gardent leur ordre. Donc une matrice à 2 lignes et 3 colonnes devient une matrice à 3 lignes et 2 colonnes."
],
[
73.13,
"Question 2 : la transposée de A. On prend la ligne bleue : 1, 2, moins 1. On l'écrit de haut en bas, dans la première colonne. On prend ensuite la ligne dorée : 3, 0, 4. On l'écrit de haut en bas, dans la deuxième colonne. Le résultat a 3 lignes et 2 colonnes."
],
[
96.78,
"On fait la même chose pour B. La ligne bleue, 2 et moins 1, devient la première colonne. La ligne dorée, 0 et 3, devient la deuxième colonne. Comme B est carrée, la dimension reste la même. Et les nombres de la diagonale, 2 et 3, ne changent pas de place. Attention : le signe moins reste avec le nombre 1."
],
[
122.88,
"Question 3 : on transpose une deuxième fois. Les lignes sont devenues des colonnes. En recommençant, les colonnes redeviennent des lignes. On retrouve donc la matrice A. C'est la même chose pour B. La transposée de la transposée est toujours la matrice de départ."
],
[
142.04,
"Question 4 : la propriété de la somme. Si deux matrices ont les mêmes dimensions, la transposée de leur somme est égale à la somme de leurs transposées. La condition est importante. Ici, par exemple, on ne peut pas additionner A et B, car elles n'ont pas les mêmes dimensions."
],
[
163.64,
"Vérifions avec un exemple. On prend la matrice B et une autre matrice carrée d'ordre 2. Premier chemin : on additionne, puis on transpose. Deuxième chemin : on transpose chaque matrice, puis on additionne. On obtient le même résultat, en vert."
],
[
181.58,
"À retenir : pour la dimension, on compte d'abord les lignes, ensuite les colonnes. Pour transposer, chaque ligne devient une colonne, sans changer l'ordre ni les signes. Transposer deux fois redonne la matrice de départ. Et la transposée d'une somme est la somme des transposées."
]
]
};
