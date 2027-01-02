"""Réponses aux difficultés : corrigés animés d'exercices de TD (rubrique « Réponses à vos difficultés »)."""
from notions import *
import notions
from notions import _fp
RG, VT, BL, OC = ROUGE, VERT, BLEU, OCRE
def titre(g, s, y=590): g.t(640, y, s, 24, NAVY, GRAS, ha="center")

# ---------------------------------------------------------------- TD 1, exercice 1
def droite_num(g, p, y, pts, seg, xl=(-5, 7)):
    """pts : (x, étiquette, fermé) ; seg : intervalles gardés (None = infini)."""
    X0, X1 = 100, 1180; f = lambda v: X0 + (v - xl[0]) / (xl[1] - xl[0]) * (X1 - X0)
    a = part(p, 0, .15); e = part(p, .1, .9)
    if a <= 0: return
    g.bg.plot([X0, X1], [y, y], c=RG, lw=3, alpha=.55 * a, ls=(0, (2, 2)))
    g.bg.annotate("", (X1 + 30, y), (X1 - 2, y), arrowprops=dict(arrowstyle="-|>", color=GRIS, lw=2, mutation_scale=20, alpha=a))
    for u, v in seg:
        u, v = X0 if u is None else f(u), X1 if v is None else f(v)
        if e > 0: g.bg.plot([u, u + (v - u) * e], [y, y], c=VT, lw=11, solid_capstyle="butt")
    for v, l, ok in pts:
        g.bg.plot([f(v)], [y], "o", ms=15, mfc=VT if ok else "white", mec=VT if ok else RG, mew=3.5, alpha=a, zorder=6); g.t(f(v), y - 38, l, 21, VT if ok else RG, GRAS, a, ha="center")
class Dom:
    """Une fonction : la règle utilisée (couleur), le calcul, puis l'ensemble sur la droite numérique."""
    def __init__(s, n, f, regle, c, calc, res, pts, seg, xl=(-5, 7), note=""): s.__dict__.update(locals())
    def cle(s, p): return round(p * 40)
    def __call__(s, g, p):
        g.cadre(50, 320, 500, 300, s.c); g.t(75, 588, f"Fonction {s.n}", 18, "#5c6f82", GRAS); g.t(300, 490, s.f, 34, NAVY, ha="center")
        a = part(p, .05, .18); g.cadre(75, 342, 450, 62, s.c, a, "#fffaf0"); g.t(300, 373, s.regle, 19, s.c, GRAS, a, ha="center")
        n = len(s.calc); h = 205 / max(n, 1)
        for i, l in enumerate(s.calc): g.t(600, 612 - h * (i + .5), l, 26, a=part(p, .2 + .36 * i / n, .28 + .36 * i / n))
        b = part(p, .84, .95); w = larg(g, s.res, 28); g.cadre(590, 328, w + 40, 68, VT, b); g.t(610, 362, s.res, 28, VT, a=b)
        g.cadre(50, 128, 1180, 172, "#dfe7ef"); droite_num(g, part(p, .58, .85), 222, s.pts, s.seg, s.xl)
        a = part(p, .6, .7); g.bg.plot([820, 850], [284, 284], c=VT, lw=8, alpha=a); g.t(860, 284, "gardé", 14, VT, GRAS, a); g.bg.plot([960, 990], [284, 284], c=RG, lw=3, ls=(0, (2, 2)), alpha=a); g.t(1000, 284, "exclu", 14, RG, GRAS, a)
def d_regles(g, p):
    titre(g, "Trois signaux à repérer dans la formule")
    for i, (e, c, n, co) in enumerate(((r"$\dfrac{\cdots}{g(x)}$", r"$g(x)\neq 0$", "un dénominateur", RG), (r"$\sqrt{g(x)}$", r"$g(x)\geq 0$", "une racine carrée", OC), (r"$\ln(g(x))$", r"$g(x)>0$", "un logarithme", BL))):
        a = part(p, .28 * i, .28 * i + .2); x = 60 + 395 * i
        g.cadre(x, 180, 370, 350, co, a); g.t(x + 185, 490, n, 20, co, GRAS, a, ha="center"); g.t(x + 185, 390, e, 36, NAVY, a=a, ha="center"); g.t(x + 185, 255, c, 32, co, GRAS, a=a, ha="center")
    g.t(640, 150, "Aucun de ces signaux : le domaine est $\\mathbb{R}$.", 20, VT, a=part(p, .85, 1), ha="center")
def d_signe(g, p):
    titre(g, r"Fonction 10 :  $s(x)=\sqrt{\dfrac{x-1}{x+2}}$", 575); x0, x1 = 120, 1160; g.cadre(x0, 190, x1 - x0, 320, NAVY)
    for y in (430, 350, 270): g.bg.plot([x0, x1], [y, y], c=NAVY, lw=1.3)
    g.bg.plot([330, 330], [190, 510], c=NAVY, lw=1.3); xs = (370, 620, 870, 1120)
    for y, l in ((470, "$x$"), (390, "$x-1$"), (310, "$x+2$"), (230, "quotient")): g.t(225, y, l, 22, NAVY, GRAS if l == "quotient" else TXT, ha="center")
    for x, l in zip(xs, (r"$-\infty$", "$-2$", "$1$", r"$+\infty$")): g.t(x, 470, l, 22, ha="center")
    S = (("-", "-", "+"), ("-", "+", "+"), ("+", "-", "+"))
    for r, (y, l) in enumerate(zip((390, 310, 230), S)):
        for j, z in enumerate(l): g.t((xs[j] + xs[j + 1]) / 2, y, f"${z}$", 28, VT if z == "+" else RG, GRAS, part(p, .1 + .2 * r + .04 * j + (.15 if r == 2 else 0), .2 + .2 * r + .04 * j + (.15 if r == 2 else 0)), ha="center")
    g.t(xs[2], 390, "$0$", 22, a=part(p, .15, .25), ha="center"); g.t(xs[1], 310, "$0$", 22, a=part(p, .35, .45), ha="center"); a = part(p, .7, .8); g.t(xs[2], 230, "$0$", 22, VT, a=a, ha="center")
    if a:
        for d in (-4, 4): g.bg.plot([xs[1] + d] * 2, [192, 268], c=RG, lw=3, alpha=a)
    g.t(640, 150, "On garde les colonnes où le quotient est positif ou nul.", 20, VT, a=part(p, .85, 1), ha="center")
class Bilan:
    def __init__(s, l): s.l = l
    def cle(s, p): return cle(len(s.l), p)
    def __call__(s, g, p):
        g.t(640, 618, "Les dix domaines de définition", 22, NAVY, GRAS, ha="center")
        for i, (f, d, c) in enumerate(s.l):
            x, y = 45 + 605 * (i // 5), 516 - 97 * (i % 5); a = round(part(p, *moment(i, len(s.l))), 1); g.cadre(x, y, 585, 84, c, a); g.t(x + 20, y + 42, f"{i+1}.", 17, c, GRAS, a); g.t(x + 60, y + 42, f, 20, NAVY, a=a); g.t(x + 570, y + 42, d, 20, VT, a=a, ha="right")
PL, MI = r"{+\infty}", r"{-\infty}"
REG = {"d": ("Dénominateur : non nul", RG), "r": ("Racine : positif ou nul", OC), "l": ("Logarithme : strictement positif", BL)}
TD1 = ("td1-ex1", "TD 1, exercice 1 : domaines de définition", [
 ("On cherche les valeurs de $x$ pour lesquelles $f(x)$ existe. Trois signaux imposent une condition.", d_regles,
  "Voici la correction de l'exercice 1 du TD 1. On cherche les valeurs de x pour lesquelles f de x existe. Trois signaux imposent une condition. Un dénominateur doit être différent de zéro. Ce qui est sous une racine carrée doit être positif ou nul. Ce qui est dans un logarithme doit être strictement positif."),
 ("Un polynôme se calcule pour tout réel $x$ : il n’y a aucune condition.",
  Dom(1, "$f(x)=3x^2-5x+2$", "Polynôme : aucune condition", VT, ["Pas de dénominateur,", "pas de racine,", "pas de logarithme."], r"$D_f=\mathbb{R}$", [], [(None, None)]),
  "Première fonction : 3 x au carré moins 5 x plus 2. C'est un polynôme. Il n'y a ni dénominateur, ni racine, ni logarithme. On peut donc choisir n'importe quel réel : le domaine est l'ensemble des réels."),
 ("Un dénominateur ne doit jamais être nul : on exclut la valeur qui l’annule.",
  Dom(2, r"$g(x)=\dfrac{2x+1}{x-4}$", *REG["d"], [r"$x-4\neq 0$", r"$x\neq 4$"], rf"$D_g=]{MI},\,4[\;\cup\;]4,\,{PL}[$", [(4, "4", 0)], [(None, 4), (4, None)]),
  "Deuxième fonction : il y a un dénominateur, x moins 4. Il doit être différent de zéro, donc x est différent de 4. Le numérateur, lui, ne pose aucun problème. On garde tous les réels, sauf 4."),
 ("Sous une racine carrée, il faut un nombre positif ou nul. Ici, la borne $3$ est gardée.",
  Dom(3, r"$h(x)=\sqrt{x-3}$", *REG["r"], [r"$x-3\geq 0$", r"$x\geq 3$"], rf"$D_h=[3,\,{PL}[$", [(3, "3", 1)], [(3, None)]),
  "Troisième fonction : racine de x moins 3. Il faut x moins 3 positif ou nul, donc x supérieur ou égal à 3. La valeur 3 est gardée, car la racine de zéro existe : elle vaut zéro. Le crochet est donc fermé en 3."),
 ("Attention : on divise par un nombre négatif, donc le sens de l’inégalité change.",
  Dom(4, r"$u(x)=\sqrt{5-2x}$", *REG["r"], [r"$5-2x\geq 0$", r"$-2x\geq{-5}$", r"$x\leq \frac{5}{2}$"], rf"$D_u=]{MI},\,\frac{{5}}{{2}}]$", [(2.5, "5/2", 1)], [(None, 2.5)]),
  "Quatrième fonction : racine de 5 moins 2 x. Il faut 5 moins 2 x positif ou nul, donc moins 2 x supérieur ou égal à moins 5. Attention, c'est ici que l'on se trompe souvent : on divise par moins 2, un nombre négatif, donc le sens de l'inégalité change. On obtient x inférieur ou égal à 5 sur 2."),
 ("La racine est au dénominateur : les deux conditions ensemble donnent strictement positif.",
  Dom(5, r"$v(x)=\dfrac{1}{\sqrt{x+2}}$", "Racine au dénominateur", RG, [r"$x+2\geq 0$  et  $x+2\neq 0$", r"$x+2>0$", r"$x>-2$"], rf"$D_v=]{{-2}},\,{PL}[$", [(-2, "−2", 0)], [(-2, None)]),
  "Cinquième fonction : la racine est au dénominateur. La racine impose x plus 2 positif ou nul. Le dénominateur impose que x plus 2 soit différent de zéro. Les deux ensemble donnent x plus 2 strictement positif, donc x strictement supérieur à moins 2. Cette fois, moins 2 est exclu."),
 ("Deux conditions à la fois : on les écrit toutes les deux, puis on prend l’intersection.",
  Dom(6, r"$w(x)=\dfrac{\sqrt{x+1}}{x-2}$", "Racine et dénominateur", OC, [r"Racine :  $x+1\geq 0$,  donc  $x\geq{-1}$", r"Dénominateur :  $x-2\neq 0$,  donc  $x\neq 2$"], rf"$D_w=[{{-1}},\,2[\;\cup\;]2,\,{PL}[$", [(-1, "−1", 1), (2, "2", 0)], [(-1, 2), (2, None)]),
  "Sixième fonction : il y a deux conditions. La racine est au numérateur, et elle impose x supérieur ou égal à moins 1. Le dénominateur impose x différent de 2. On prend l'intersection : on part de moins 1, qui est gardé, et on enlève 2."),
 ("Dans un logarithme, il faut un nombre strictement positif : la borne $1$ est exclue.",
  Dom(7, r"$p(x)=\ln(x-1)$", *REG["l"], [r"$x-1>0$", r"$x>1$"], rf"$D_p=]1,\,{PL}[$", [(1, "1", 0)], [(1, None)]),
  "Septième fonction : logarithme de x moins 1. Il faut x moins 1 strictement positif, donc x strictement supérieur à 1. La valeur 1 est exclue, car le logarithme de zéro n'existe pas."),
 ("On cherche les valeurs qui annulent $x^2-9$ : il y en a deux, $-3$ et $3$.",
  Dom(8, r"$q(x)=\dfrac{1}{x^2-9}$", *REG["d"], [r"$x^2-9=(x-3)(x+3)$", r"$(x-3)(x+3)\neq 0$", r"$x\neq 3$   et   $x\neq{-3}$"], r"$D_q=\mathbb{R}\setminus\{-3,\,3\}$", [(-3, "−3", 0), (3, "3", 0)], [(None, -3), (-3, 3), (3, None)]),
  "Huitième fonction : le dénominateur est x au carré moins 9. On le factorise : x moins 3, multiplié par x plus 3. Il s'annule pour deux valeurs, 3 et moins 3. N'oubliez pas la valeur négative ! Le domaine est l'ensemble des réels, sauf moins 3 et 3."),
 ("On résout $x^2<4$ : la solution est un intervalle entre deux valeurs, et non $x<2$ seulement.",
  Dom(9, r"$r(x)=\ln(4-x^2)$", *REG["l"], [r"$4-x^2>0$", r"$x^2<4$", r"$-2<x<2$"], r"$D_r=]{-2},\,2[$", [(-2, "−2", 0), (2, "2", 0)], [(-2, 2)]),
  "Neuvième fonction : logarithme de 4 moins x au carré. Il faut x au carré strictement inférieur à 4. Attention, cela ne donne pas seulement x inférieur à 2. Par exemple, moins 5 au carré vaut 25, c'est trop grand. Il faut x compris entre moins 2 et 2, et les deux bornes sont exclues."),
 ("Une racine qui contient un quotient : on étudie le signe du quotient avec un tableau.", d_signe,
  "Dixième fonction : la racine contient un quotient. Il faut ce quotient positif ou nul, et x différent de moins 2. On fait un tableau de signes. x moins 1 est négatif avant 1, puis positif. x plus 2 est négatif avant moins 2, puis positif. On divise les signes : le quotient est positif avant moins 2, négatif entre moins 2 et 1, et positif après 1."),
 ("On garde les zones positives : $-2$ est exclu, $1$ est gardé.",
  Dom(10, r"$s(x)=\sqrt{\dfrac{x-1}{x+2}}$", "Racine et dénominateur", OC, [r"$\dfrac{x-1}{x+2}\geq 0$   et   $x\neq{-2}$", r"$x<-2$   ou   $x\geq 1$"], rf"$D_s=]{MI},\,{{-2}}[\;\cup\;[1,\,{PL}[$", [(-2, "−2", 0), (1, "1", 1)], [(None, -2), (1, None)]),
  "On garde les zones où le quotient est positif ou nul. Moins 2 est exclu, car il annule le dénominateur. 1 est gardé, car le quotient vaut zéro et la racine de zéro existe. Le domaine est donc la réunion de deux intervalles."),
 ("Les dix réponses : en rouge les dénominateurs, en doré les racines, en bleu les logarithmes.",
  Bilan([("$3x^2-5x+2$", r"$\mathbb{R}$", VT), (r"$\dfrac{2x+1}{x-4}$", r"$\mathbb{R}\setminus\{4\}$", RG), (r"$\sqrt{x-3}$", rf"$[3,\,{PL}[$", OC), (r"$\sqrt{5-2x}$", rf"$]{MI},\,\frac{{5}}{{2}}]$", OC), (r"$\dfrac{1}{\sqrt{x+2}}$", rf"$]{{-2}},\,{PL}[$", RG),
         (r"$\dfrac{\sqrt{x+1}}{x-2}$", rf"$[{{-1}},\,2[\,\cup\,]2,\,{PL}[$", OC), (r"$\ln(x-1)$", rf"$]1,\,{PL}[$", BL), (r"$\dfrac{1}{x^2-9}$", r"$\mathbb{R}\setminus\{-3,\,3\}$", RG), (r"$\ln(4-x^2)$", "$]{-2},\\,2[$", BL), (r"$\sqrt{\dfrac{x-1}{x+2}}$", rf"$]{MI},\,{{-2}}[\,\cup\,[1,\,{PL}[$", OC)]),
  "Voici les dix réponses réunies. Arrêtez la vidéo et comparez avec votre copie."),
 ("À retenir : repérer les signaux, écrire les conditions, les résoudre, puis prendre l’intersection.",
  R("1.  Repérer : dénominateur, racine, logarithme.", "2.  Écrire toutes les conditions.", "3.  Les résoudre, puis prendre l’intersection.", "~Crochet fermé : la borne est gardée.  Crochet ouvert : elle est exclue.", t=25),
  "À retenir : on repère les dénominateurs, les racines et les logarithmes. On écrit toutes les conditions, on les résout, puis on prend leur intersection. Et on vérifie chaque borne : est-elle gardée ou exclue ?")])

# ---------------------------------------------------------------- TD 3, exercice 4
FE = lambda x, y: x**3 + y**3 - 3 * x - 12 * y + 20
PC = {(1, 2): ("minimum", VT), (-1, -2): ("maximum", RG), (1, -2): ("selle", OC), (-1, 2): ("selle", OC)}
def plan4(montre, classe=(), fond=False):
    def d(g, p):
        g.graphe((-3, 3.2), (-3.8, 3.9), xt=(-2, -1, 1, 2), yt=(-3, -2, -1, 1, 2, 3))
        if fond:
            x, y = np.meshgrid(np.linspace(-2.7, 2.7, 200), np.linspace(-3.5, 3.5, 200)); g.ax.contour(x, y, FE(x, y), levels=[3, 6, 10, 15, 20, 25, 30, 34, 37], cmap="viridis", linewidths=1.6, alpha=.65)
        a = part(p, 0, .3) if montre == "droites" else .5
        if montre:
            for v in (1, -1): g.ax.plot([v, v], [-3.6, 3.6], "--", c=BL, lw=2.5, alpha=a)
            b = part(p, .3, .6) if montre == "droites" else .5
            for v in (2, -2): g.ax.plot([-2.8, 2.8], [v, v], "--", c=OC, lw=2.5, alpha=b)
        for i, (k, (n, c)) in enumerate(PC.items()):
            a = part(p, .6 + .08 * i, .68 + .08 * i) if montre == "droites" else 1; f = k in classe; g.pt(*k, c if f else NAVY, a=a, r=16)
            g.lab(k[0] + (.18 if k[0] > 0 else -.18), k[1] + (.48 if k[1] > 0 else -.5), n if f else f"$({k[0]}\\,;\\,{{{k[1]}}})$", c if f else NAVY, 17, a, "left" if k[0] > 0 else "right", True)
    return d
class Pt4:
    """Classement d'un point critique : valeurs remplacées dans la hessienne."""
    def __init__(s, k, a, b, det, test, concl, val, c, deja): s.k, s.a, s.b, s.det, s.test, s.concl, s.val, s.c, s.deja = k, a, b, det, test, concl, val, c, deja
    def __call__(s, g, p):
        plan4(None, s.deja + ((s.k,) if p > .7 else ()), True)(g, p); g.pt(*s.k, s.c, False, r=26); g.t(X, 590, f"Le point $({s.k[0]}\\,;\\,{{{s.k[1]}}})$", 23, NAVY, GRAS)
        en_ligne(g, X, 510, (f"$H_f=$", M((s.a, "0"), ("0", s.b), c={(0, 0): BL, (1, 1): OC})), 25, ENCRE, part(p, 0, .15), False)
        g.t(X, 425, s.det, 23, a=part(p, .2, .35)); g.t(X, 365, s.test, 23, a=part(p, .4, .55)); a = part(p, .62, .75); g.cadre(X, 268, 490, 66, s.c, a); g.t(X + 245, 301, s.concl, 22, s.c, GRAS, a, ha="center"); g.t(X, 200, s.val, 21, a=part(p, .78, .9))
HX = M(("f_{xx}", "f_{xy}"), ("f_{yx}", "f_{yy}"), c={(0, 0): BL, (1, 1): OC})
TD3 = ("td3-ex4", "TD 3, exercice 4 : optimisation sans contrainte", [
 ("On cherche les extrema locaux de $f(x,y)=x^3+y^3-3x-12y+20$, en trois étapes.",
  T("La méthode, en trois étapes", "$f(x,y)=x^3+y^3-3x-12y+20$", "1.  Annuler les deux dérivées partielles : points critiques", "2.  Calculer la matrice hessienne", "3.  Classer chaque point avec le déterminant", t=26),
  "Voici la correction de l'exercice 4 du TD 3. On cherche les extrema locaux d'une fonction de deux variables. La méthode a trois étapes. Un : on annule les deux dérivées partielles, pour trouver les points critiques. Deux : on calcule la matrice hessienne. Trois : on classe chaque point."),
 ("Pour dériver par rapport à $x$, on considère $y$ comme une constante, et inversement.",
  T("Étape 1 : les dérivées partielles", ("$f_x(x,y)=$", "$3x^2-3$"), "~$y^3$ et $-12y$ sont des constantes : leur dérivée est nulle", ("$f_y(x,y)=$", "$3y^2-12$"), "~$x^3$ et $-3x$ sont des constantes : leur dérivée est nulle", t=30),
  "Première étape. On dérive par rapport à x, en considérant y comme une constante. On obtient 3 x au carré moins 3. Puis on dérive par rapport à y, en considérant x comme une constante. On obtient 3 y au carré moins 12. La constante 20 disparaît dans les deux cas."),
 ("On annule les deux dérivées. Chaque équation ne contient qu’une seule inconnue.",
  T("Les points critiques", r"$3x^2-3=0\;\;\Leftrightarrow\;\;x^2=1\;\;\Leftrightarrow\;\;x=1$  ou  $x=-1$", r"$3y^2-12=0\;\;\Leftrightarrow\;\;y^2=4\;\;\Leftrightarrow\;\;y=2$  ou  $y=-2$", "~on n’oublie pas les solutions négatives", t=28),
  "On annule les deux dérivées. 3 x au carré moins 3 égale zéro donne x au carré égale 1, donc x égale 1 ou moins 1. 3 y au carré moins 12 égale zéro donne y au carré égale 4, donc y égale 2 ou moins 2. Attention à ne pas oublier les solutions négatives."),
 ("Deux valeurs de $x$ et deux valeurs de $y$ : on les combine, et on obtient quatre points.",
  GT(plan4("droites"), "Quatre points critiques", "en bleu :  $x=1$  et  $x=-1$", "en doré :  $y=2$  et  $y=-2$", "!$(1\\,;\\,2)$     $(1\\,;\\,{-2})$", "!$(-1\\,;\\,2)$     $(-1\\,;\\,{-2})$", t=22),
  "On combine chaque valeur de x avec chaque valeur de y. En bleu, les deux valeurs de x. En doré, les deux valeurs de y. Leurs croisements donnent quatre points critiques, et pas seulement deux. C'est un oubli fréquent."),
 ("On dérive une deuxième fois, et on range les quatre résultats dans la matrice hessienne.",
  T("Étape 2 : la matrice hessienne", "$f_{xx}=6x$          $f_{yy}=6y$          $f_{xy}=f_{yx}=0$", ("$H_f(x,y)=$", HX, "$=$", M(("6x", "0"), ("0", "6y"), c={(0, 0): BL, (1, 1): OC})), r"!$\det H_f(x,y)=6x\times 6y-0\times 0=36xy$", t=28),
  "Deuxième étape. On dérive encore. La dérivée de 3 x au carré moins 3 par rapport à x est 6 x. La dérivée de 3 y au carré moins 12 par rapport à y est 6 y. Les dérivées croisées sont nulles. Le déterminant de la hessienne vaut donc 36 x y."),
 ("Le signe du déterminant décide. S’il est positif, on regarde ensuite le signe de $f_{xx}$.",
  T("Étape 3 : la règle de classement", r"$\det H_f>0$   et   $f_{xx}>0$  :   minimum local", r"$\det H_f>0$   et   $f_{xx}<0$  :   maximum local", r"$\det H_f<0$  :   point selle, pas d’extremum", r"~$\det H_f=0$  :   on ne peut pas conclure", t=28),
  "Troisième étape : la règle de classement. Si le déterminant est positif, c'est un extremum. On regarde alors la dérivée seconde par rapport à x : positive, c'est un minimum ; négative, c'est un maximum. Si le déterminant est négatif, c'est un point selle, donc ni un minimum, ni un maximum."),
 ("En $(1\\,;\\,2)$ : déterminant positif et $f_{xx}$ positive. C’est un minimum local.",
  Pt4((1, 2), "6", "12", r"$\det H_f=6\times 12=72>0$", "$f_{xx}=6>0$", "minimum local", "$f(1,2)=1+8-3-24+20=2$", VT, ()),
  "Premier point : x égale 1, y égale 2. On remplace : 6 fois 1 donne 6, et 6 fois 2 donne 12. Le déterminant vaut 72, il est positif. Et 6 est positif. C'est un minimum local. Sa valeur est 2."),
 ("En $(-1\\,;\\,{-2})$ : déterminant positif et $f_{xx}$ négative. C’est un maximum local.",
  Pt4((-1, -2), "-6", "-12", r"$\det H_f=(-6)\times(-12)=72>0$", "$f_{xx}=-6<0$", "maximum local", "$f(-1,{-2})=-1-8+3+24+20=38$", RG, ((1, 2),)),
  "Deuxième point : x égale moins 1, y égale moins 2. On obtient moins 6 et moins 12. Le produit de deux nombres négatifs est positif : le déterminant vaut encore 72. Mais cette fois, moins 6 est négatif. C'est un maximum local. Sa valeur est 38."),
 ("En $(1\\,;\\,{-2})$ : déterminant négatif. C’est un point selle.",
  Pt4((1, -2), "6", "-12", r"$\det H_f=6\times(-12)=-72<0$", "inutile de regarder $f_{xx}$", "point selle", "ni minimum, ni maximum", OC, ((1, 2), (-1, -2))),
  "Troisième point : x égale 1, y égale moins 2. On obtient 6 et moins 12. Le déterminant vaut moins 72. Il est négatif : c'est un point selle. On s'arrête là, il n'y a pas d'extremum."),
 ("En $(-1\\,;\\,2)$ : même conclusion, le déterminant est négatif.",
  Pt4((-1, 2), "-6", "12", r"$\det H_f=(-6)\times 12=-72<0$", "inutile de regarder $f_{xx}$", "point selle", "ni minimum, ni maximum", OC, ((1, 2), (-1, -2), (1, -2))),
  "Quatrième point : x égale moins 1, y égale 2. On obtient moins 6 et 12. Le déterminant vaut encore moins 72. C'est aussi un point selle."),
 ("Conclusion : un minimum local, un maximum local et deux points selles.",
  GT(plan4(None, tuple(PC), True), "Conclusion de l’exercice", "$(1\\,;\\,2)$ : minimum local,  $f=2$", "$(-1\\,;\\,{-2})$ : maximum local,  $f=38$", "$(1\\,;\\,{-2})$  et  $(-1\\,;\\,2)$ : points selles", "~ces extrema sont locaux, pas globaux :", "~$f$ prend des valeurs aussi grandes", "~ou aussi petites que l’on veut", t=21),
  "En conclusion, la fonction a un minimum local au point 1, 2, et un maximum local au point moins 1, moins 2. Les deux autres points sont des points selles. Attention : ces extrema sont seulement locaux, car x au cube peut devenir aussi grand ou aussi petit que l'on veut."),
 ("À retenir : dériver, annuler, combiner toutes les solutions, puis classer chaque point.",
  R("1.  $f_x=0$ et $f_y=0$ : tous les points critiques.", r"2.  Hessienne, puis $\det H_f$ en chaque point.", r"3.  $\det H_f>0$ : extremum.   $\det H_f<0$ : point selle.", "4.  Le signe de $f_{xx}$ : minimum ou maximum.", t=25),
  "À retenir : on annule les deux dérivées, et on combine toutes les solutions. On calcule le déterminant en chaque point. Positif, c'est un extremum. Négatif, c'est un point selle. Puis le signe de la dérivée seconde par rapport à x donne la nature : minimum ou maximum.")])

# ---------------------------------------------------------------- TD 4, exercice 6
CA_ = {(0, 0): BL, (1, 0): BL, (0, 1): OC, (1, 1): OC}
MA = M("11", "23", c=CA_); MX = M(("x",), ("y",), c={(0, 0): BL, (1, 0): OC}); MB = M(("5",), ("12",), c={(0, 0): VT, (1, 0): VT})
MI_ = M(("3", "-1"), ("-2", "1"))
def s_ecrire(g, p):
    titre(g, "Étape 1 : du système à la matrice")
    for i, its in enumerate((((BL, "$1$"), (ENCRE, "$x+$"), (OC, "$1$"), (ENCRE, "$y=$"), (VT, "$5$")), ((BL, "$2$"), (ENCRE, "$x+$"), (OC, "$3$"), (ENCRE, "$y=$"), (VT, "$12$")))):
        x = 500
        for c, s in its: g.t(x, 505 - 65 * i, s, 34, c, GRAS); x += larg(g, s, 34) + 10
    for i, (c, s) in enumerate(((BL, "coefficients de $x$"), (OC, "coefficients de $y$"), (VT, "constantes"))): g.t((250, 640, 1030)[i], 375, s, 20, c, GRAS, part(p, .1 + .12 * i, .2 + .12 * i), ha="center")
    a = part(p, .45, .6); en_ligne(g, 640, 270, (MA, MX, "$=$", MB), 36, ENCRE, a, True); g.t(640, 160, "$A\\;X=B$", 30, NAVY, a=part(p, .75, .9), ha="center")
def s_det(g, p):
    titre(g, r"Étape 2 : $A$ est-elle inversible ?"); g.t(640, 530, r"Une matrice carrée est inversible si et seulement si  $\det(A)\neq 0$.", 22, a=part(p, 0, .15), ha="center")
    m = Det("11", "23", c={(0, 0): BL, (1, 1): BL, (0, 1): RG, (1, 0): RG}); cw, w, h = m_dim(g, m, 48); x, y = 190, 360
    for (i0, j0), (i1, j1), c, a in (((0, 0), (1, 1), BL, part(p, .25, .4)), ((1, 0), (0, 1), RG, part(p, .45, .6))):
        P = lambda i, j: (x + 11 + cw * (j + .5), y + h / 2 - 4 - 2.05 * 48 * (i + .5)); (u, v), (s, t) = P(i0, j0), P(i1, j1)
        if a: g.bg.plot([u, u + (s - u) * a], [v, v + (t - v) * a], c=c, lw=26, alpha=.18, solid_capstyle="round")
    mat(g, x, y, m, 48); g.t(520, 400, r"$1\times 3$", 36, BL, a=part(p, .3, .4)); g.t(665, 400, "$-$", 36, a=part(p, .45, .5)); g.t(715, 400, r"$1\times 2$", 36, RG, a=part(p, .5, .6)); g.t(860, 400, "$=3-2=1$", 36, a=part(p, .65, .75))
    a = part(p, .8, .92); g.cadre(520, 265, 560, 76, VT, a); g.t(800, 303, r"$\det(A)=1\neq 0$ : $A$ est inversible", 25, VT, a=a, ha="center"); g.t(640, 180, "Le système a donc une solution unique.", 21, a=part(p, .9, 1), ha="center")
def s_formule(g, p):
    titre(g, r"Étape 3 : l’inverse d’une matrice $2\times 2$"); m0 = M("ab", "cd", c={(0, 0): BL, (1, 1): BL, (0, 1): RG, (1, 0): RG}); a = part(p, .25, .4)
    en_ligne(g, 640, 460, (m0, "$^{-1}$", "$=$", r"$\dfrac{1}{ad-bc}$", M(("d", "-b"), ("-c", "a"), c={(0, 0): BL, (1, 1): BL, (0, 1): RG, (1, 0): RG})), 36, ENCRE, 1, True)
    for i, (c, s) in enumerate(((BL, "1.  Sur la diagonale, on échange $a$ et $d$."), (RG, "2.  Sur l’autre diagonale, on change les signes, sans échanger."), (OC, "3.  On divise tout par le déterminant."))): g.t(250, 320 - 62 * i, s, 23, c, GRAS, part(p, .25 + .22 * i, .38 + .22 * i))
def s_appli(g, p):
    titre(g, "On applique la formule à $A$"); c = {(0, 0): BL, (1, 1): BL, (0, 1): RG, (1, 0): RG}
    en_ligne(g, 640, 490, ("$A=$", M("11", "23", c=c), r"$\longrightarrow$", r"$A^{-1}=\dfrac{1}{1}$", M(("3", "-1"), ("-2", "1"), c=c)), 34, ENCRE, 1, True) if p > .3 else en_ligne(g, 640, 490, ("$A=$", M("11", "23", c=c)), 34, ENCRE, 1, True)
    g.t(330, 370, "$1$ et $3$ sont échangés", 20, BL, GRAS, part(p, .32, .45), ha="center"); g.t(900, 370, "$1$ et $2$ deviennent $-1$ et $-2$", 20, RG, GRAS, part(p, .45, .58), ha="center")
    a = part(p, .7, .85); g.t(190, 235, "Vérification :", 21, NAVY, GRAS, a); en_ligne(g, 400, 235, ("$A\\,A^{-1}=$", M("11", "23"), M(("3", "-1"), ("-2", "1")), "$=$", M("10", "01", c={(i, j): VT for i in (0, 1) for j in (0, 1)})), 28, ENCRE, a, False)
def s_calcul(g, p):
    titre(g, r"Étape 4 : $X=A^{-1}B$"); k = 0 if p < .5 else 1; c = {(k, 0): RG, (k, 1): RG}; fin = p > .93
    en_ligne(g, 640, 460, (MX, "$=$", M(("3", "-1"), ("-2", "1"), c={} if fin else c), M(("5",), ("12",), c={(0, 0): VT, (1, 0): VT}), "$=$", M(("3" if p > .38 else "?",), ("2" if p > .85 else "?",), c={(0, 0): VT, (1, 0): VT})), 36, ENCRE, 1, True)
    g.t(640, 300, r"ligne 1 :   $3\times 5+(-1)\times 12=15-12=3$", 29, OC if k else RG, a=part(p, .1, .25), ha="center"); g.t(640, 225, r"ligne 2 :   $(-2)\times 5+1\times 12=-10+12=2$", 29, RG if not fin else OC, a=part(p, .55, .7), ha="center")
def g_sys(g, p):
    g.graphe((-1.2, 7), (-1.2, 6.2)); g.courbe(lambda x: 5 - x, -.9, 5.9, part(p, 0, .3)); g.courbe(lambda x: (12 - 2 * x) / 3, -.9, 6.7, part(p, .15, .45), OR); a = part(p, .45, .6); g.tirets([3, 3, 0], [0, 2, 2], a=a); g.pt(3, 2, VT, a=a, r=17)
    g.lab(.25, 5.35, "$x+y=5$", BL, 18, part(p, .2, .3), boite=True); g.lab(4.2, 1.9, "$2x+3y=12$", OC, 18, part(p, .35, .45), boite=True); g.lab(3.15, 2.55, r"$(3\,;\,2)$", VT, 20, a, boite=True)
TD4 = ("td4-ex6", "TD 4, exercice 6 : méthode de la matrice inverse", [
 ("On veut résoudre un système de deux équations avec la matrice inverse, en quatre étapes.",
  T("La méthode, en quatre étapes", "$x+y=5$          $2x+3y=12$", "1.  Écrire le système sous la forme $AX=B$", r"2.  Vérifier que $\det(A)\neq 0$", "3.  Calculer l’inverse $A^{-1}$", "4.  Calculer $X=A^{-1}B$", t=26),
  "Voici la correction de l'exercice 6 du TD 4. On veut résoudre un système de deux équations avec la matrice inverse. Il y a quatre étapes : écrire le système avec des matrices, vérifier que le déterminant n'est pas nul, calculer la matrice inverse, puis calculer la solution."),
 ("Les coefficients de $x$ forment la première colonne, ceux de $y$ la deuxième.", s_ecrire,
  "Première étape. En bleu, les coefficients de x : 1 et 2. Ils forment la première colonne. En doré, les coefficients de y : 1 et 3. Ils forment la deuxième colonne. En vert, les constantes : 5 et 12. Quand aucun nombre n'est écrit devant une inconnue, son coefficient est 1. Le système s'écrit A X égale B."),
 ("On calcule le déterminant : il doit être différent de zéro.", s_det,
  "Deuxième étape. Une matrice carrée est inversible si et seulement si son déterminant est différent de zéro. En bleu, le produit de la diagonale : 1 fois 3. En rouge, le produit de l'autre diagonale : 1 fois 2. 3 moins 2 égale 1. Ce n'est pas zéro, donc la matrice est inversible, et le système a une solution unique."),
 ("Une formule simple, pour les matrices d’ordre 2 seulement.", s_formule,
  "Troisième étape : l'inverse. Pour une matrice d'ordre 2, il y a une formule simple. Un : on échange les deux nombres de la diagonale, en bleu. Deux : on change le signe des deux autres, en rouge, mais on ne les échange pas. Trois : on divise tout par le déterminant."),
 ("On échange $1$ et $3$, on change les signes de $1$ et $2$, et on divise par $1$.", s_appli,
  "On applique la formule. 1 et 3 sont échangés. Les deux autres deviennent moins 1 et moins 2. Le déterminant vaut 1, donc la division ne change rien. On peut vérifier : A multipliée par son inverse donne bien la matrice identité."),
 ("On multiplie les deux côtés par $A^{-1}$, toujours à gauche.",
  T("Pourquoi $X=A^{-1}B$ ?", "$A\\,X=B$", "$A^{-1}A\\,X=A^{-1}B$", "$I\\,X=A^{-1}B$", "!$X=A^{-1}B$", "~l’ordre est important : $A^{-1}$ est à gauche de $B$", t=30),
  "Pourquoi cela donne-t-il la solution ? On part de A X égale B. On multiplie les deux côtés, à gauche, par l'inverse de A. L'inverse de A multipliée par A donne l'identité, et il reste X. Attention à l'ordre : l'inverse se place à gauche de B, car le produit de matrices n'est pas commutatif."),
 ("Chaque ligne de $A^{-1}$ est multipliée par la colonne $B$.", s_calcul,
  "Quatrième étape : le calcul. Première ligne : 3 fois 5, moins 1 fois 12, c'est-à-dire 15 moins 12, égale 3. Deuxième ligne : moins 2 fois 5, plus 1 fois 12, c'est-à-dire moins 10 plus 12, égale 2. Donc x égale 3, et y égale 2."),
 ("On vérifie toujours dans les deux équations. La solution est le croisement des deux droites.",
  GT(g_sys, "Vérification", "$3+2=5$", r"$2\times 3+3\times 2=12$", "!solution :  $(3\\,;\\,2)$", t=26),
  "On vérifie dans les deux équations. 3 plus 2 égale 5 : c'est juste. 2 fois 3, plus 3 fois 2, égale 12 : c'est juste aussi. Sur le graphique, chaque équation est une droite, et la solution est leur point de croisement."),
 ("À retenir : écrire $AX=B$, vérifier le déterminant, inverser, multiplier, puis contrôler.",
  R("$AX=B$", r"$\det(A)\neq 0$ : $A$ est inversible.", "$X=A^{-1}B$,  avec $A^{-1}$ à gauche.", "!Vérifier la solution dans chaque équation.", t=27),
  "À retenir : on écrit A X égale B. On vérifie que le déterminant est différent de zéro. On calcule l'inverse, puis on la multiplie par B, dans cet ordre. Et on contrôle toujours la solution dans chaque équation.")])
assert np.allclose(np.linalg.inv([[1, 1], [2, 3]]), [[3, -1], [-2, 1]]) and np.allclose(np.linalg.solve([[1, 1], [2, 3]], [5, 12]), [3, 2])
assert [FE(*k) for k in PC] == [2, 38, 34, 6]
# ---------------------------------------------------------------- Économie, TD 1, exercice 2
FQ = lambda x: x * x - 4 * x + 3
def plan2(mode):
    """x en bleu (axe horizontal), images en doré (axe vertical), antécédents et réponse en vert."""
    def d(g, p):
        g.graphe((-1.9, 5.9), (-2.1, 9.4), xt=(-1, 1, 2, 3, 4, 5), yt=(-1, 3, 8)); pts = (-1, 0, 1, 2, 3, 4)
        if mode == "points":
            for i, x in enumerate(pts):
                a = part(p, .09 * i, .09 * i + .08); g.tirets([x, x, 0], [0, FQ(x), FQ(x)], OC, .5 * a); g.pt(x, FQ(x), OR, a=a)
            g.courbe(FQ, -1.15, 5.15, part(p, .6, .95), NAVY)
        elif mode == "lire":
            g.courbe(FQ, -1.15, 5.15, 1, NAVY); a, b = part(p, .05, .2), part(p, .2, .4)
            g.pt(-1, 0, BL, a=a); g.tirets([-1, -1], [0, 8 * b], BL, a, 4); g.tirets([-1, -1 + part(p, .35, .5)], [8, 8], OC, part(p, .35, .4), 4); g.pt(-1, 8, OR, a=part(p, .35, .4)); g.lab(.3, 8, "image de $-1$", OC, 18, part(p, .42, .5), boite=True)
            c, e = part(p, .55, .65), part(p, .6, .78); g.pt(0, 3, OR, a=c); g.tirets([0, 4 * e], [3, 3], OC, c, 4); h = part(p, .75, .88); g.tirets([4, 4], [3, 3 - 3 * h], VT, h, 4)
            for x in (0, 4): g.pt(x, 3, VT, a=h); g.pt(x, 0, VT, a=part(p, .85, .92))
            g.lab(1, 3.65, "antécédents de $3$", VT, 18, part(p, .85, .95), boite=True)
        elif mode in (0, 3):
            g.courbe(FQ, -1.15, 5.15, 1, NAVY); a = part(p, .1, .35); g.ax.plot([-1.6, -1.6 + 7 * a], [mode, mode], "--", c=OC, lw=3.5, alpha=a)
            for i, x in enumerate((1, 3) if mode == 0 else (0, 4)):
                b = part(p, .45 + .15 * i, .57 + .15 * i); g.pt(x, mode, VT, a=b, r=17); g.tirets([x, x], [mode, 0], VT, b, 3); g.lab(x + (.55 if x > 2 else .2), mode + .75, f"$x={x}$", VT, 20, b, boite=True)
            g.lab(4.6 if mode else -1.55, mode + (.6 if mode == 0 else -.65), f"$y={mode}$", OC, 19, a, boite=True)
        else:
            g.courbe(FQ, -1.15, 5.15, 1, NAVY); a = part(p, .05, .2); g.ax.plot([-1.6, 5.5], [-1, -1], "--", c=RG, lw=2.5, alpha=a); g.pt(2, -1, RG, a=a, r=16); g.lab(2, -1.6, r"sommet $(2\,;\,{-1})$", RG, 18, a, "center", True)
            b = part(p, .3, .8)
            if b > 0: g.ax.plot([0, 0], [-1, -1 + 10 * b], c=VT, lw=11, alpha=.8, solid_capstyle="butt", zorder=4); g.pt(0, -1, VT, r=15)
            g.lab(.3, 7, r"$[{-1},\,{+\infty}[$", VT, 22, part(p, .7, .85), boite=True)
    return d
TE2 = ("td1-ex2-eco", "TD 1, exercice 2 : images et antécédents", [
 ("Image : on connaît $x$, on calcule $f(x)$. Antécédent : on connaît $f(x)$, on cherche $x$.",
  T("Deux questions à ne pas confondre", "$f(x)=x^2-4x+3$", (K("Image de $a$ :", OC), "on remplace $x$ par $a$, et on calcule $f(a)$"), (K("Antécédents de $b$ :", VT), "on résout l’équation $f(x)=b$"), "~une seule image, mais zéro, un ou plusieurs antécédents", t=27),
  "Voici la correction de l'exercice 2 du TD 1. La fonction est x au carré moins 4 x plus 3. Il ne faut pas confondre deux questions. Pour trouver l'image d'un nombre, on remplace x par ce nombre, et on calcule. Pour trouver les antécédents d'un nombre, on résout une équation. Un nombre a une seule image, mais il peut avoir plusieurs antécédents."),
 ("Question 1 : $f$ est un polynôme, donc il n’y a aucune condition sur $x$.",
  T("Question 1 : le domaine de définition", "$f(x)=x^2-4x+3$", "pas de dénominateur, pas de racine, pas de logarithme", r"!$D_f=\mathbb{R}$", t=29),
  "Question 1 : le domaine de définition. f est un polynôme. Il n'y a ni dénominateur, ni racine, ni logarithme. On peut donc calculer f de x pour n'importe quel réel. Le domaine est l'ensemble des réels."),
 ("Question 2 : on remplace $x$ par chaque valeur, dans toute la formule.",
  T("Question 2 : quatre images", (K("$f(0)$", BL), r"$=0^2-4\times 0+3=$", K("$3$", OC)), (K("$f(1)$", BL), r"$=1^2-4\times 1+3=1-4+3=$", K("$0$", OC)), (K("$f(2)$", BL), r"$=2^2-4\times 2+3=4-8+3=$", K("$-1$", OC)), (K("$f(3)$", BL), r"$=3^2-4\times 3+3=9-12+3=$", K("$0$", OC)), t=30),
  "Question 2 : on remplace x par chaque valeur, partout où x apparaît. f de 0 égale 3. f de 1 : 1 moins 4 plus 3, égale 0. f de 2 : 4 moins 8 plus 3, égale moins 1. f de 3 : 9 moins 12 plus 3, égale 0."),
 ("Question 3 : avec un nombre négatif, on écrit toujours des parenthèses.",
  T("Question 3 : les images de $-1$ et de $4$", r"$f(-1)=(-1)^2-4\times(-1)+3$", (K("$f(-1)$", BL), r"$=1+4+3=$", K("$8$", OC)), (K("$f(4)$", BL), r"$=4^2-4\times 4+3=16-16+3=$", K("$3$", OC)), "!L’image de $-1$ est $8$.   L’image de $4$ est $3$.", t=29),
  "Question 3 : l'image de moins 1. C'est ici que l'on se trompe souvent : il faut écrire des parenthèses. Moins 1 au carré égale 1. Et moins 4 fois moins 1 égale plus 4. On obtient 1 plus 4 plus 3, égale 8. Pour 4, on calcule 16 moins 16 plus 3, égale 3."),
 ("On place les six points calculés : ils sont sur une parabole.",
  GT(plan2("points"), "Les points sur la courbe", "chaque point :  $(x\\,;\\,f(x))$", "$(-1\\,;\\,8)$     $(0\\,;\\,3)$", "$(1\\,;\\,0)$     $(2\\,;\\,{-1})$", "$(3\\,;\\,0)$     $(4\\,;\\,3)$", "~$x$ se lit en bas, l’image se lit à gauche", t=23),
  "Plaçons ces six résultats sur un graphique. Pour chaque point, x se lit sur l'axe horizontal, et son image se lit sur l'axe vertical. En reliant les points, on obtient une parabole. Elle va nous aider à comprendre les antécédents."),
 ("Image : on part de l’axe horizontal. Antécédent : on part de l’axe vertical.",
  GT(plan2("lire"), "Lire une image, lire un antécédent", "Image de $-1$ :", "on part de $x=-1$, on trouve $8$", "Antécédents de $3$ :", "on part de $3$ sur l’axe vertical,", "on trouve deux valeurs de $x$", t=22),
  "Pour lire l'image de moins 1, on part de moins 1 sur l'axe horizontal, on rejoint la courbe, et on lit 8 sur l'axe vertical. Pour lire les antécédents de 3, on fait le chemin inverse. On part de 3 sur l'axe vertical, on rejoint la courbe, et on redescend vers l'axe horizontal. Ici, on trouve deux valeurs."),
 ("Question 4 : les antécédents de $0$ sont les solutions de $f(x)=0$.",
  T("Question 4 : les antécédents de $0$", "$x^2-4x+3=0$", r"$\Delta=(-4)^2-4\times 1\times 3=16-12=4$,   donc  $\sqrt{\Delta}=2$", (r"$x=\dfrac{4-2}{2}=$", K("$1$", VT), "   ou   ", r"$x=\dfrac{4+2}{2}=$", K("$3$", VT)), "$f(x)=(x-1)(x-3)$", "!Les antécédents de $0$ sont $1$ et $3$.", t=27),
  "Question 4 : les antécédents de 0. On résout f de x égale 0. Le discriminant vaut 16 moins 12, c'est-à-dire 4. Sa racine est 2. On trouve deux solutions, 1 et 3. La fonction se factorise donc en x moins 1, multiplié par x moins 3. Les antécédents de 0 sont 1 et 3."),
 ("Sur le graphique : la courbe coupe l’axe horizontal en deux points.",
  GT(plan2(0), "Vérification sur le graphique", "$f(1)=0$   et   $f(3)=0$", "ce sont les résultats", "de la question 2", "!antécédents de $0$ :  $1$ et $3$", t=23),
  "On vérifie sur le graphique. La courbe coupe l'axe horizontal en deux points : 1 et 3. C'est cohérent avec la question 2, où l'on a trouvé f de 1 égale 0, et f de 3 égale 0."),
 ("Question 5 : on factorise par $x$. Il ne faut pas diviser par $x$, sinon on perd la solution $0$.",
  T("Question 5 : les antécédents de $3$", "$x^2-4x+3=3$", "$x^2-4x=0$", "$x(x-4)=0$", (K("$x=0$", VT), "  ou  ", K("$x=4$", VT)), "!Les antécédents de $3$ sont $0$ et $4$.", t=29),
  "Question 5 : les antécédents de 3. On résout f de x égale 3. Les deux 3 se simplifient, il reste x au carré moins 4 x égale 0. On factorise par x : x, multiplié par x moins 4, égale 0. Donc x égale 0, ou x égale 4. Attention : si l'on divise par x, on perd la solution 0."),
 ("La droite $y=3$ coupe la courbe en deux points : $x=0$ et $x=4$.",
  GT(plan2(3), "Vérification sur le graphique", "$f(0)=3$   et   $f(4)=3$", "résultats des questions 2 et 3", "!antécédents de $3$ :  $0$ et $4$", t=23),
  "Sur le graphique, on trace la droite horizontale de hauteur 3. Elle coupe la courbe en deux points, pour x égale 0 et pour x égale 4. C'est encore cohérent avec les images déjà calculées."),
 ("Question 6 : la forme canonique montre la plus petite valeur de $f$.",
  T("Question 6 : l’ensemble des images", "$x^2-4x=(x-2)^2-4$", "$f(x)=(x-2)^2-4+3=(x-2)^2-1$", (r"$(x-2)^2\geq 0$,   donc  ", K(r"$f(x)\geq{-1}$", RG)), "~égalité pour $x=2$ : la valeur $-1$ est bien atteinte", t=29),
  "Question 6 : on cherche l'ensemble de toutes les images. On écrit la forme canonique. x au carré moins 4 x, c'est x moins 2, au carré, moins 4. Donc f de x égale x moins 2, au carré, moins 1. Un carré est toujours positif ou nul. Donc f de x est supérieur ou égal à moins 1. Et cette valeur est atteinte pour x égale 2."),
 ("Toutes les valeurs à partir de $-1$ sont atteintes : on les lit sur l’axe vertical.",
  GT(plan2("image"), "Toutes les valeurs atteintes", "$f$ est continue", r"$f(x)\to{+\infty}$  quand  $x\to\pm\infty$", "par le TVI, toutes les valeurs", "au-dessus de $-1$ sont atteintes", r"!$f(D_f)=[{-1},\,{+\infty}[$", t=23),
  "Il reste à vérifier que toutes les valeurs au-dessus de moins 1 sont atteintes. La fonction est continue, et elle tend vers plus l'infini. D'après le théorème des valeurs intermédiaires, aucune valeur n'est oubliée. En vert, sur l'axe vertical, on lit la réponse : l'intervalle qui commence à moins 1, inclus, et qui va jusqu'à plus l'infini."),
 ("À retenir : une image se calcule, un antécédent se cherche avec une équation.",
  R("1.  Image de $a$ : on calcule $f(a)$, avec des parenthèses.", "2.  Antécédents de $b$ : on résout $f(x)=b$.", "3.  On factorise, on ne divise pas par $x$.", "4.  $f(D_f)$ : forme canonique, puis continuité.", t=26),
  "À retenir : une image se calcule, en remplaçant x, avec des parenthèses si le nombre est négatif. Un antécédent se cherche, en résolvant une équation. On factorise, et on ne divise jamais par x. Enfin, pour l'ensemble des images, la forme canonique donne la plus petite valeur.")])
assert [FQ(x) for x in (-1, 0, 1, 2, 3, 4)] == [8, 3, 0, -1, 0, 3]
# ---------------------------------------------------------------- Gestion, TD 4, exercice 1
L1, L2 = {(0, j): BL for j in range(3)}, {(1, j): OC for j in range(3)}; LIG = {**L1, **L2}; COLO = {(j, i): c for (i, j), c in LIG.items()}
AT_, BT_ = (("1", "2", "-1"), ("3", "0", "4")), (("2", "-1"), ("0", "3"))
def tr(m): return tuple(zip(*m))
def montre(m, n): return tuple(tuple(v if j * len(m) + i < n else r"\cdot" for j, v in enumerate(r)) for i, r in enumerate(m))
def s_dim(g, p):
    titre(g, "Question 1 : les dimensions"); g.t(640, 535, "nombre de lignes  ×  nombre de colonnes", 23, a=part(p, 0, .12), ha="center")
    for x, nom, m, d, q in ((330, "A", AT_, r"2\times 3", .15), (950, "B", BT_, r"2\times 2", .55)):
        en_ligne(g, x, 400, (f"${nom}=$", M(*m, c=LIG)), 38, ENCRE, 1, True); n = len(m[0])
        g.t(x, 285, "2 lignes : bleue et dorée", 21, a=part(p, q, q + .1), ha="center"); g.t(x, 240, f"{n} colonnes", 21, a=part(p, q + .1, q + .2), ha="center")
        a = part(p, q + .22, q + .34); g.cadre(x - 165, 148, 330, 62, VT, a); g.t(x, 179, rf"$\dim({nom})={d}$", 27, VT, a=a, ha="center")
def s_regle(g, p):
    titre(g, "La règle : chaque ligne devient une colonne"); a, b = part(p, .1, .25), part(p, .4, .55)
    for i, (c, t1, t2, q) in enumerate(((BL, "1re ligne", "1re colonne", a), (OC, "2e ligne", "2e colonne", b))):
        y = 490 - 105 * i; g.cadre(250, y - 32, 270, 64, c, q); g.t(385, y, t1, 25, c, GRAS, q, ha="center"); g.t(640, y, r"$\longrightarrow$", 32, a=q, ha="center"); g.cadre(760, y - 32, 270, 64, c, q); g.t(895, y, t2, 25, c, GRAS, q, ha="center")
    g.t(640, 275, "Les nombres gardent leur ordre.", 23, a=part(p, .65, .75), ha="center"); g.t(640, 205, r"Une matrice $2\times 3$ devient une matrice $3\times 2$.", 23, VT, GRAS, part(p, .8, .92), ha="center")
def transpose(nom, m, note):
    N = len(m) * len(m[0])
    def d(g, p):
        t = tr(m); k = int(min(1, max(0, (p - .15) / .6)) * N + 1e-9); nl = len(m[0])
        titre(g, f"Question 2 : la transposée de ${nom}$"); en_ligne(g, 640, 415, (f"${nom}=$", M(*m, c=LIG), r"$\longrightarrow$", f"${nom}^T=$", M(*montre(t, k), c=COLO)), 37, ENCRE, 1, True)
        g.t(330, 245, "ligne bleue : " + " ; ".join(f"${v}$" for v in m[0]), 22, BL, GRAS, part(p, .15, .25), ha="center"); g.t(950, 245, "ligne dorée : " + " ; ".join(f"${v}$" for v in m[1]), 22, OC, GRAS, part(p, .45, .55), ha="center"); g.t(640, 175, note, 22, VT, GRAS, part(p, .82, .94), ha="center")
    d.cle = lambda p: (int(min(1, max(0, (p - .15) / .6)) * N + 1e-9), round(part(p, .15, .25), 1), round(part(p, .45, .55), 1), round(part(p, .82, .94), 1)); return d
def s_double(g, p):
    titre(g, "Question 3 : on transpose deux fois"); a, b = part(p, .12, .28), part(p, .5, .65)
    en_ligne(g, 640, 470, (M(*AT_, c=LIG), r"$\rightarrow$", M(*tr(AT_), c=COLO)), 26, ENCRE, 1, True) if p < .28 else en_ligne(g, 640, 470, (M(*AT_, c=LIG), r"$\rightarrow$", M(*tr(AT_), c=COLO), r"$\rightarrow$", M(*AT_, c=LIG), K("$=A$", VT)), 26, ENCRE, 1, True)
    if b: en_ligne(g, 640, 290, (M(*BT_, c=LIG), r"$\rightarrow$", M(*tr(BT_), c=COLO), r"$\rightarrow$", M(*BT_, c=LIG), K("$=B$", VT)), 26, ENCRE, b, True)
    q = part(p, .8, .92); g.cadre(330, 145, 620, 64, VT, q); g.t(640, 177, r"$(A^T)^T=A$     et     $(B^T)^T=B$", 28, VT, a=q, ha="center")
NN = (("1", "4"), ("2", "0"))
def s_somme(g, p):
    titre(g, "Un exemple pour vérifier la propriété"); a, b, q = part(p, .05, .15), part(p, .45, .55), part(p, .85, .95); V4 = {(i, j): VT for i in (0, 1) for j in (0, 1)}
    g.t(110, 540, "On additionne, puis on transpose :", 21, BL, GRAS, a); g.t(110, 348, "On transpose, puis on additionne :", 21, OC, GRAS, b)
    if a: en_ligne(g, 640, 455, (M(*BT_), "$+$", M(*NN), "$=$", M(("3", "3"), ("2", "3"))) + ((r"$\longrightarrow$", M(("3", "2"), ("3", "3"), c=V4)) if p > .28 else ()), 26, ENCRE, a, True)
    if b: en_ligne(g, 640, 262, (M(*tr(BT_)), "$+$", M(*tr(NN))) + (("$=$", M(("3", "2"), ("3", "3"), c=V4)) if p > .68 else ()), 26, ENCRE, b, True)
    g.t(640, 165, "Les deux résultats sont égaux.", 24, VT, GRAS, q, ha="center")
TD41 = ("td4-ex1", "TD 4, exercice 1 : transposée d’une matrice", [
 ("Deux matrices, et une seule idée : échanger les lignes et les colonnes.",
  T("L’énoncé", ("$A=$", M(*AT_), "      $B=$", M(*BT_)), "1.  Donner les dimensions de $A$ et de $B$", "2.  Calculer $A^T$ et $B^T$", "3.  Vérifier que $(A^T)^T=A$ et $(B^T)^T=B$", "4.  Rappeler la transposée d’une somme", t=26),
  "Voici la correction de l'exercice 1 du TD 4. On a deux matrices, A et B. On demande leurs dimensions, puis leurs transposées. Ensuite, on transpose une deuxième fois. Enfin, on rappelle la propriété de la transposée d'une somme. Il y a une seule idée à comprendre : échanger les lignes et les colonnes."),
 ("On compte d’abord les lignes, ensuite les colonnes, toujours dans cet ordre.", s_dim,
  "Question 1 : les dimensions. On donne toujours le nombre de lignes, puis le nombre de colonnes. La matrice A a 2 lignes, en bleu et en doré, et 3 colonnes. Sa dimension est 2 fois 3. La matrice B a 2 lignes et 2 colonnes. Sa dimension est 2 fois 2 : c'est une matrice carrée."),
 ("La transposée échange les lignes et les colonnes.", s_regle,
  "Avant de calculer, voici la règle. Pour transposer une matrice, chaque ligne devient une colonne. La première ligne devient la première colonne. La deuxième ligne devient la deuxième colonne. Les nombres gardent leur ordre. Donc une matrice à 2 lignes et 3 colonnes devient une matrice à 3 lignes et 2 colonnes."),
 ("La ligne bleue devient la première colonne, la ligne dorée devient la deuxième.", transpose("A", AT_, r"$A$ est $2\times 3$, donc $A^T$ est $3\times 2$"),
  "Question 2 : la transposée de A. On prend la ligne bleue : 1, 2, moins 1. On l'écrit de haut en bas, dans la première colonne. On prend ensuite la ligne dorée : 3, 0, 4. On l'écrit de haut en bas, dans la deuxième colonne. Le résultat a 3 lignes et 2 colonnes."),
 ("Pour une matrice carrée, la dimension ne change pas, et la diagonale reste en place.", transpose("B", BT_, "La diagonale, $2$ et $3$, ne bouge pas."),
  "On fait la même chose pour B. La ligne bleue, 2 et moins 1, devient la première colonne. La ligne dorée, 0 et 3, devient la deuxième colonne. Comme B est carrée, la dimension reste la même. Et les nombres de la diagonale, 2 et 3, ne changent pas de place. Attention : le signe moins reste avec le nombre 1."),
 ("Échanger deux fois les lignes et les colonnes, c’est revenir au point de départ.", s_double,
  "Question 3 : on transpose une deuxième fois. Les lignes sont devenues des colonnes. En recommençant, les colonnes redeviennent des lignes. On retrouve donc la matrice A. C'est la même chose pour B. La transposée de la transposée est toujours la matrice de départ."),
 ("La transposée d’une somme est la somme des transposées.",
  T("Question 4 : la transposée d’une somme", "$M$ et $N$ : deux matrices de mêmes dimensions", "!$(M+N)^T=M^T+N^T$", "~Ici, on ne peut pas calculer $A+B$ :", r"~$A$ est $2\times 3$ et $B$ est $2\times 2$.", t=30),
  "Question 4 : la propriété de la somme. Si deux matrices ont les mêmes dimensions, la transposée de leur somme est égale à la somme de leurs transposées. La condition est importante. Ici, par exemple, on ne peut pas additionner A et B, car elles n'ont pas les mêmes dimensions."),
 ("Deux chemins différents, le même résultat.", s_somme,
  "Vérifions avec un exemple. On prend la matrice B et une autre matrice carrée d'ordre 2. Premier chemin : on additionne, puis on transpose. Deuxième chemin : on transpose chaque matrice, puis on additionne. On obtient le même résultat, en vert."),
 ("À retenir : chaque ligne devient une colonne, dans le même ordre.",
  R("1.  Dimension : lignes d’abord, colonnes ensuite.", "2.  Transposer : chaque ligne devient une colonne.", r"3.  $(A^T)^T=A$", "4.  $(M+N)^T=M^T+N^T$, avec les mêmes dimensions", t=26),
  "À retenir : pour la dimension, on compte d'abord les lignes, ensuite les colonnes. Pour transposer, chaque ligne devient une colonne, sans changer l'ordre ni les signes. Transposer deux fois redonne la matrice de départ. Et la transposée d'une somme est la somme des transposées.")])
_b, _n = np.array([[2, -1], [0, 3]]), np.array([[1, 4], [2, 0]]); assert (_b + _n).T.tolist() == [[3, 2], [3, 3]] == (_b.T + _n.T).tolist()
REPONSES = {"economie": [("TD 1, exercice 2", TE2)], "gestion": [("TD 1, exercice 1", TD1), ("TD 3, exercice 4", TD3), ("TD 4, exercice 6", TD4), ("TD 4, exercice 1", TD41)]}
for l_ in REPONSES.values():
    for _, v_ in l_: notions.TOUT[v_[0]] = v_
