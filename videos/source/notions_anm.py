"""Analyse numérique matricielle (Cycle d'ingénieur, Finance et Actuariat) : 14 vidéos."""
from notions import *
import notions
VIOLET = "#6b4fa0"
RNG = np.random.default_rng(4)

# ------------------------------------------------------------ outils
def titre(g, s, y=606): g.t(640, y, s, 24, NAVY, GRAS, ha="center")
def boite(g, x, y, w, h, c, a=1, fc="white"): g.cadre(x, y, w, h, c, a, fc)
def axe(g, x, y, w, h, xl, yl, c="#dfe7ef"):
    g.cadre(x, y, w, h, c); a = g.ax = g.fig.add_axes([(x + 12) / 1280, (y + 12) / 720, (w - 24) / 1280, (h - 24) / 720]); a.set(xlim=xl, ylim=yl); a.axis("off"); return a
def img(g, x, y, w, h, z, a=1, bord=GRIS):
    if a <= 0: return
    k = g.fig.add_axes([x / 1280, y / 720, w / 1280, h / 720]); k.imshow(z, interpolation="nearest", aspect="auto", alpha=a); k.set_xticks([]); k.set_yticks([])
    for s in k.spines.values(): s.set_color(bord); s.set_linewidth(1.6); s.set_alpha(a)
def rgb(h): return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)]) / 255
def motif(m, c=BLEU, vide="#ffffff"): m = np.asarray(m, float)[..., None]; return np.clip(rgb(vide) * (1 - m) + rgb(c) * m, 0, 1)
def fleche(g, x0, y0, x1, y1, c=OR, a=1, lw=4, ms=26):
    if a > 0: g.bg.annotate("", (x1, y1), (x0, y0), arrowprops=dict(arrowstyle="-|>", color=c, lw=lw, mutation_scale=ms, alpha=a, shrinkA=0, shrinkB=0))
def barre(g, x, y, w, h, c, a=1):
    if a > 0 and h > 0: g.bg.add_patch(Rectangle((x, y), w, h, color=c, lw=0, alpha=a))
def rang(y, t, n, i): return y + (2.05 * t * n + 8) / 2 - 4 - 2.05 * t * (i + .5)
def aug(g, x, y, m, t, a=1):                # matrice augmentée : trait avant la dernière colonne
    cw, w, h = m_dim(g, m, t); mat(g, x, y, m, t, a=a); xx = x + 11 + cw * (len(m.r[0]) - 1)
    if a > 0: g.bg.plot([xx, xx], [y - h / 2 + 4, y + h / 2 - 4], c=GRIS, lw=2, alpha=a)
    return cw, w, h
def surligne(g, x, y, m, t, i, c, a=.25):
    cw, w, h = m_dim(g, m, t); g.bg.add_patch(FancyBboxPatch((x + 12, rang(y, t, len(m.r), i) - t * .95), w - 24, t * 1.9, boxstyle="round,pad=0,rounding_size=8", fc=c, ec="none", alpha=a))
class Elim:                                 # la ligne du pivot descend et modifie la ligne visée
    def __init__(s, tit, etapes, larg_=780): s.tit, s.e, s.w = tit, etapes, larg_
    def __call__(s, g, p):
        n = len(s.e); k = min(int(p * n), n - 1); q = min(p * n - k, 1); av, ap, piv, cib, op = s.e[k][:5]; t = 34
        g.cadre(40, 128, 700, 492, "#dfe7ef"); g.t(390, 582, s.tit, 22, NAVY, GRAS, ha="center"); fin = q > .72; m = M(*(ap if fin else av))
        cw, w, h = m_dim(g, M(*av), t); w2 = m_dim(g, m, t)[1]; x, y = 390 - w2 / 2, 350; col = {(piv, piv): OCRE}
        if fin: col.update({(cib, j): VERT for j in range(len(av[0]))})
        m.c = col; surligne(g, x, y, m, t, piv, OR, .28 * part(q, 0, .12)); surligne(g, x, y, m, t, cib, VERT if fin else BLEU, .2 * part(q, .1, .22)); aug(g, x, y, m, t)
        mv = part(q, .28, .68)
        if 0 < mv < 1:
            y0, y1 = rang(y, t, len(av), piv), rang(y, t, len(av), cib); yy = y0 + (y1 - y0) * mv
            g.bg.add_patch(FancyBboxPatch((x + 12, yy - 31), w2 - 24, 62, boxstyle="round,pad=0,rounding_size=8", fc="#fff3d6", ec=OR, lw=2, alpha=.93, zorder=9))
            g.bg.text(x + w2 / 2, yy, op, fontsize=26, color=OCRE, ha="center", va="center", zorder=10)
        g.t(X + 30, 582, "Opérations", 22, NAVY, GRAS)
        for i, e in enumerate(s.e[:k + 1]):
            a = 1 if i < k else part(q, .05, .2); yy = 505 - 150 * i; g.cadre(X + 20, yy - 82, 465, 122, OR if i == k else "#dfe7ef", a); g.t(X + 252, yy + 6, e[5], 24, a=a, ha="center"); g.t(X + 252, yy - 48, e[6] if len(e) > 6 else "", 18, "#5c6f82", a=a, ha="center")
def _e(*a): return a

# ------------------------------------------------------------ 1. du problème au système
def mo1(g, p):
    titre(g, "Répartir 100 000 DH entre trois actions")
    for i, (n, r) in enumerate((("Action A", "4 %"), ("Action B", "6 %"), ("Action C", "9 %"))):
        a = part(p, .12 * i, .12 * i + .2); x = 110 + 370 * i; g.cadre(x, 330, 320, 210, (BLEU, VERT, OR)[i], a); g.t(x + 160, 492, n, 24, NAVY, GRAS, a, "center"); g.t(x + 160, 432, "rendement prévu : " + r, 18, a=a, ha="center"); g.t(x + 160, 370, f"$x_{i+1}$ = ? DH", 27, ROUGE, a=part(p, .45 + .1 * i, .6 + .1 * i), ha="center")
        fleche(g, 640, 200, x + 160, 322, OR, part(p, .35 + .08 * i, .5 + .08 * i), 3)
    g.cadre(490, 140, 300, 66, NAVY, 1, NAVY); g.t(640, 173, "100 000 DH", 26, "white", GRAS, ha="center")
def mo4(g, p):
    titre(g, "La solution du système")
    for i, (v, c) in enumerate(((30000, BLEU), (30000, VERT), (40000, OR))):
        e = part(p, .1 * i, .1 * i + .45); x = 120 + 170 * i; barre(g, x, 190, 110, 8 * v / 1000 * e, c); g.t(x + 55, 190 + 8 * v / 1000 * e + 26, f"{round(v * e / 100) * 100:,}".replace(",", " "), 20, ha="center"); g.t(x + 55, 160, f"$x_{i+1}$", 25, c if c != OR else OCRE, ha="center")
    g.bg.plot([90, 600], [188, 188], c=GRIS, lw=2)
    for i, l in enumerate(("Budget : $30\\,000+30\\,000+40\\,000=100\\,000$", "Gain : $1\\,200+1\\,800+3\\,600=6\\,600$", "Choix : $x_1=x_2=30\\,000$")):
        a = part(p, .5 + .14 * i, .62 + .14 * i); g.cadre(660, 440 - 110 * i, 570, 82, VERT, a); g.t(945, 481 - 110 * i, l, 21, a=a, ha="center")
A1 = M(("1", "1", "1"), ("0{,}04", "0{,}06", "0{,}09"), ("1", "-1", "0"))

# ------------------------------------------------------------ 2. grande dimension
_n = [3, 6, 12, 25, 50, 100]
_COV = {}
for n_ in _n: z = RNG.normal(size=(n_, 6)); c_ = z @ z.T; d_ = np.sqrt(np.diag(c_)); _COV[n_] = np.abs(c_ / d_ / d_[:, None])
def esp(n): return f"{n:,}".replace(",", " ")
def gd1(g, p):
    i = min(int(p * 1.05 * len(_n)), len(_n) - 1); n = _n[i]; g.cadre(70, 128, 500, 492, "#dfe7ef"); img(g, 95, 150, 450, 450, motif(_COV[n]))
    g.t(620, 570, "Un portefeuille de $n$ actifs", 24, NAVY, GRAS); g.t(620, 480, f"$n={n}$ actifs", 34, BLEU); g.t(620, 400, f"${n}\\times {n}={esp(n*n)}$ coefficients".replace(esp(n*n), esp(n*n).replace(" ", "\\,")), 26)
    for k, l in enumerate(("Chaque case mesure le lien", "entre deux actifs : c’est la", "matrice de covariance.")): g.t(620, 310 - 44 * k, l, 21, "#5c6f82", a=part(p, .3, .5))
def gd2(g, p):
    titre(g, "Le portefeuille le moins risqué"); a = part(p, .02, .15); img(g, 130, 270, 260, 260, motif(_COV[25]), a); g.t(260, 236, r"$\Sigma$ : covariances", 20, a=a, ha="center")
    b = part(p, .15, .3); img(g, 430, 270, 26, 260, motif(np.abs(RNG.random((25, 1))) if False else np.linspace(.3, 1, 25)[:, None] * 0 + .75, ROUGE), b); g.t(443, 236, "$X$", 22, ROUGE, a=b, ha="center")
    c = part(p, .28, .42); g.t(515, 400, "=", 40, a=c, ha="center"); img(g, 570, 270, 26, 260, motif(np.ones((25, 1)) * .6, VERT), c); g.t(583, 236, r"$\mathbf{1}$", 22, VERT, a=c, ha="center")
    for i, l in enumerate(("On résout $\\Sigma X=\\mathbf{1}$,", "puis on divise $X$ par la somme", "de ses composantes.")): g.t(680, 505 - 52 * i, l, 23, a=part(p, .4 + .08 * i, .52 + .08 * i))
    d = part(p, .72, .86); g.cadre(675, 255, 520, 100, OR, d, "#fffaf0"); g.t(935, 305, "1 000 actifs : 1 000 équations", 24, OCRE, GRAS, d, "center")
def gd3(g, p):
    titre(g, "Un modèle d’assurance : une inconnue par case")
    for i, (n, l, c) in enumerate(((80, "âges", BLEU), (10, "catégories de risque", VERT), (20, "années", OR))):
        a = part(p, .14 * i, .14 * i + .15); x = 90 + 390 * i; g.cadre(x, 410, 320, 145, c, a); g.t(x + 160, 505, str(round(n * max(a, .01))), 44, c if c != OR else OCRE, GRAS, a, "center"); g.t(x + 160, 442, l, 20, a=a, ha="center")
        if i: g.t(x - 35, 482, r"$\times$", 34, GRIS, a=a, ha="center")
    a = part(p, .5, .6); e = part(p, .5, .85); g.cadre(340, 175, 600, 165, NAVY, a, NAVY); g.t(640, 280, esp(int(round(16000 * e, -2))), 50, "#f0d18b", GRAS, a, "center"); g.t(640, 212, "inconnues à calculer", 22, "white", a=a, ha="center")
def gd4(g, p):
    n = 24; e = int(round(n * part(p, .1, .7))); m = np.zeros((n, n))
    for i in range(e):
        for j in (i - 1, i, i + 1):
            if 0 <= j < n: m[i, j] = 1 if i == j else .6
    a = axe(g, 40, 128, 600, 492, (-.05, 1.08), (-.12, 1.1)); s = np.linspace(0, 1, 200); f = lambda s: 1.5 * .1 * np.log1p(np.exp((s - .45) / .1))
    for v in np.linspace(0, 1, n + 1): a.plot([v, v], [0, 1], c="#d5e0ea", lw=1)
    a.plot([0, 1.04], [0, 0], c=GRIS, lw=2); a.plot([0, 0], [0, 1.05], c=GRIS, lw=2); a.plot(s, f(s), c=BLEU, lw=4); xs = (np.arange(n) + .5) / n; a.plot(xs[:e], f(xs[:e]), "o", ms=8, c=OR); g.lab(.5, -.07, "prix de l’actif", GRIS, 17, ha="center"); g.lab(.04, 1.0, "prix de l’option", BLEU, 18, boite=True)
    g.cadre(680, 128, 560, 492, "#dfe7ef"); g.t(960, 585, "Une équation par point", 22, NAVY, GRAS, ha="center"); img(g, 770, 180, 380, 380, motif(m)); g.t(960, 152, "matrice presque vide : elle est dite creuse", 17, "#5c6f82", ha="center")

# ------------------------------------------------------------ 3. coût
def co1(g, p):
    titre(g, r"Mémoire d’une matrice pleine : $8n^2$ octets")
    L = ((1000, "8 Mo", .10), (10000, "800 Mo", .34), (20000, "3,2 Go", .55), (100000, "80 Go", 1))
    for i, (n, m, h) in enumerate(L):
        a = part(p, .2 * i, .2 * i + .22); x = 130 + 280 * i; barre(g, x, 200, 180, 300 * h * a, ROUGE if i == 3 else BLEU); g.t(x + 90, 200 + 300 * h * a + 30, m, 26, ROUGE if i == 3 else NAVY, GRAS, a, "center"); g.t(x + 90, 168, f"$n=$ {esp(n)}", 20, ha="center")
    g.bg.plot([90, 1190], [198, 198], c=GRIS, lw=2); g.t(90, 135, "Hauteurs non proportionnelles", 14, GRIS)
def co2(g, p):
    titre(g, "Quand la dimension double")
    a = part(p, .05, .2); b = part(p, .25, .45); s = 105
    g.cadre(60, 150, 560, 420, "#dfe7ef"); g.t(340, 530, r"Mémoire : $n^2$", 24, BLEU, GRAS, ha="center"); barre(g, 110, 270, s, s, BLEU, a); fleche(g, 240, 322, 320, 322, OR, b)
    for i in range(4):
        k = part(p, .3 + .05 * i, .38 + .05 * i); barre(g, 350 + (s + 5) * (i % 2), 215 + (s + 5) * (i // 2), s, s, BLEU, k)
    g.t(340, 180, "4 fois plus", 28, ROUGE, GRAS, part(p, .5, .6), "center")
    g.cadre(660, 150, 560, 420, "#dfe7ef"); g.t(940, 530, r"Calculs de Gauss : $n^3$", 24, VERT, GRAS, ha="center")
    def cube(x, y, c, al):
        if al <= 0: return
        d = c * .38
        for P, q in ((((x, y), (x + c, y), (x + c, y + c), (x, y + c)), .95), (((x, y + c), (x + c, y + c), (x + c + d, y + c + d), (x + d, y + c + d)), .65), (((x + c, y), (x + c + d, y + d), (x + c + d, y + c + d), (x + c, y + c)), .8)): g.bg.add_patch(plt.Polygon(P, fc=tuple(rgb(VERT) * q + (1 - q) * .9), ec="white", lw=1.5, alpha=al))
    cube(700, 270, 80, a); fleche(g, 830, 322, 905, 322, OR, b); o = 0
    for z in (1, 0):
        for yy in (0, 1):
            for xx in (0, 1): cube(935 + 84 * xx + 32 * z, 215 + 84 * yy + 32 * z, 80, part(p, .55 + .03 * o, .62 + .03 * o)); o += 1
    g.t(940, 180, "8 fois plus", 28, ROUGE, GRAS, part(p, .82, .92), "center")
def co3(g, p):
    titre(g, "Temps de l’élimination de Gauss"); g.t(640, 556, "pour 10 milliards d’opérations par seconde", 18, "#5c6f82", ha="center")
    for i, (n, o, t, c) in enumerate((("1 000", r"$6{,}7\times 10^{8}$", "0,07 seconde", VERT), ("10 000", r"$6{,}7\times 10^{11}$", "environ 1 minute", OR), ("100 000", r"$6{,}7\times 10^{14}$", "plus de 18 heures", ROUGE))):
        a = part(p, .25 * i, .25 * i + .15); y = 410 - 125 * i; g.cadre(110, y, 1060, 104, c, a); g.t(260, y + 52, "$n=$ " + n, 26, NAVY, a=a, ha="center"); g.t(600, y + 52, o + " opérations", 24, a=a, ha="center"); g.t(970, y + 52, t, 26, c if c != OR else OCRE, GRAS, part(p, .25 * i + .12, .25 * i + .24), "center")
def co4(g, p):
    titre(g, "Et la règle de Cramer ?"); g.t(640, 535, "Un système de seulement 20 équations", 24, ha="center"); a = part(p, .1, .25); g.t(640, 455, r"plus de $21!\approx 5\times 10^{19}$ opérations", 30, a=a, ha="center")
    e = part(p, .35, .8); g.cadre(200, 310, 880, 70, "#dfe7ef"); barre(g, 206, 316, 868 * e, 58, ROUGE); g.t(640, 255, f"{int(160*e)} ans de calcul", 36, ROUGE, GRAS, part(p, .35, .4), "center"); b = part(p, .85, .97); g.t(640, 175, "Avec Gauss : moins d’un millionième de seconde", 25, VERT, GRAS, b, "center")

# ------------------------------------------------------------ 4. directe ou itérative
def di1(g, p):
    g.cadre(40, 128, 590, 492, BLEU); g.cadre(650, 128, 590, 492, VERT); g.t(335, 582, "Méthode directe", 25, BLEU, GRAS, ha="center"); g.t(945, 582, "Méthode itérative", 25, VERT, GRAS, ha="center"); q = 5 * lisse(p)
    for i in range(5):
        a = min(max(q - i, 0), 1); x, y = 80 + 88 * i, 235 + 52 * i; barre(g, x, y, 84, 48, BLEU, a); g.t(x + 42, y + 24, str(i + 1), 20, "white", GRAS, a, "center")
    g.t(560, 520, "$X$", 34, ROUGE, a=part(p, .88, 1), ha="center"); g.t(335, 168, "un nombre fini d’étapes", 21, ha="center")
    c = (945, 370); th = 2.5; P_ = [(c[0] + 230 * .55**k * np.cos(2.2 + 1.9 * k), c[1] + 190 * .55**k * np.sin(2.2 + 1.9 * k)) for k in range(8)]
    for r in (170, 110, 60, 25): g.bg.add_patch(plt.Circle(c, r, fc="none", ec="#cfe3dc", lw=2))
    k = 7 * lisse(p); m = int(k); pts = P_[:m + 1]
    if m < 7: f = k - m; pts = pts + [(P_[m][0] + (P_[m + 1][0] - P_[m][0]) * f, P_[m][1] + (P_[m + 1][1] - P_[m][1]) * f)]
    g.bg.plot(*zip(*pts), c=OR, lw=3); g.bg.plot(*zip(*P_[:m + 1]), "o", c=VERT, ms=11); g.bg.plot([c[0]], [c[1]], "*", c=ROUGE, ms=22); g.t(945, 168, "on s’approche de la solution", 21, ha="center")
_cr = np.eye(40)
for k_ in (1, 7):
    for i_ in range(40 - k_): _cr[i_, i_ + k_] = _cr[i_ + k_, i_] = .7
_pl = .35 + .65 * RNG.random((40, 40))
def di2(g, p):
    a = part(p, 0, .15); b = part(p, .3, .45)
    for x, m, n, l, k, c in ((120, _pl, "Matrice pleine", "80 Go", a, ROUGE), (740, _cr, "Matrice creuse", "4 Mo", b, VERT)):
        g.cadre(x - 60, 128, 540, 492, "#dfe7ef"); g.t(x + 210, 588, n, 23, NAVY, GRAS, ha="center"); img(g, x + 50, 235, 320, 320, motif(m), k); g.t(x + 210, 205, "$n=$ 100 000", 19, "#5c6f82", a=k, ha="center"); g.t(x + 210, 162, l, 32, c, GRAS, part(p, .18 if x < 300 else .6, .28 if x < 300 else .72), "center")
def di3(g, p):
    n = 12; m0 = np.eye(n); m0[0] = m0[:, 0] = 1; e = part(p, .4, .8); z = motif(m0); k = int(round(e * (n - 1)))
    for i in range(1, k + 1): z[i, 0] = 1; z[i, 1:] = np.where((np.arange(1, n) == i)[:, None], rgb(BLEU), rgb(ROUGE) * .75 + .25)
    g.cadre(60, 128, 560, 492, "#dfe7ef"); img(g, 140, 160, 400, 400, z); g.t(340, 590, "Élimination de la première colonne", 20, NAVY, GRAS, ha="center"); g.t(680, 560, "Le remplissage", 25, NAVY, GRAS)
    for i, (l, c) in enumerate((("Au départ, presque tous", ENCRE), ("les coefficients sont nuls.", ENCRE), ("Gauss crée de nouveaux", ROUGE), ("coefficients non nuls (rouge) :", ROUGE), ("la matrice se remplit.", ROUGE))): g.t(680, 480 - 50 * i - (20 if i > 1 else 0), l, 22, c, a=1 if i < 2 else part(p, .4, .55))
def di4(g, p):
    titre(g, "Une itération : un seul produit matrice par vecteur"); a = part(p, 0, .1); k = int(round(40 * part(p, .12, .8))); z = motif(_cr); 
    if k < 40: z[k] = z[k] * .3 + rgb(OR) * .7
    img(g, 150, 200, 340, 340, z, a); v = motif(np.full((40, 1), .75), VERT); img(g, 540, 200, 30, 340, v, a); g.t(620, 370, "=", 36, ha="center"); r = np.zeros((40, 1)); r[:k] = .8; img(g, 670, 200, 30, 340, motif(r, ROUGE), 1)
    g.t(320, 170, "matrice creuse", 18, "#5c6f82", ha="center"); g.t(555, 170, "$X^{(k)}$", 20, VERT, ha="center")
    for i, l in enumerate(("Seuls les coefficients", "non nuls sont utilisés.", "La matrice ne change pas :", "aucun remplissage.")): g.t(770, 480 - 56 * i, l, 23, VERT if i > 1 else ENCRE, a=part(p, .25 + .15 * i, .38 + .15 * i))

# ------------------------------------------------------------ 5. systèmes triangulaires
def tr1(g, p):
    n = 9; e = part(p, .05, .6); d = np.add.outer(np.arange(n), np.arange(n)) / (2 * n - 2) <= e + 1e-9
    for x, m, t1, t2, c in ((70, np.tril(np.ones((n, n))), "Triangulaire inférieure", "on descend : de $x_1$ à $x_n$", BLEU), (680, np.triu(np.ones((n, n))), "Triangulaire supérieure", "on remonte : de $x_n$ à $x_1$", VERT)):
        g.cadre(x, 128, 530, 492, "#dfe7ef"); g.t(x + 265, 588, t1, 23, c, GRAS, ha="center"); img(g, x + 100, 220, 330, 330, motif(m * d * .8, c)); a = part(p, .65, .85); g.t(x + 265, 170, t2, 21, a=a, ha="center")
        yy = (535, 235) if c == BLEU else (235, 535); fleche(g, x + 60, yy[0], x + 60, yy[0] + (yy[1] - yy[0]) * max(a, .02), OR, a)
class Subst:
    def __init__(s, tit, eqs, calc, ordre, c): s.tit, s.eqs, s.calc, s.o, s.c = tit, eqs, calc, ordre, c
    def __call__(s, g, p):
        g.cadre(40, 128, 560, 492, "#dfe7ef"); g.t(320, 582, s.tit, 22, NAVY, GRAS, ha="center"); k = min(int(p * 3.2), 2)
        for i, e in enumerate(s.eqs):
            y = 485 - 115 * i; act = s.o[k] == i
            if act: g.cadre(70, y - 44, 500, 88, OR, 1, "#fff6e0")
            g.t(320, y, e, 29, NAVY if act else ENCRE, ha="center")
        for j, l in enumerate(s.calc):
            a = part(p, .31 * j + .04, .31 * j + .2); y = 505 - 150 * j; g.cadre(660, y - 66, 560, 128, s.c, a); g.t(940, y - 2, l, 28, a=a, ha="center")
def tr4(g, p):
    n = 14; k = int(round(n * part(p, .05, .7))); a = axe(g, 60, 128, 520, 492, (-.8, n - .2), (n - .2, -.8)); i, j = np.nonzero(np.tril(np.ones((n, n)))); o = i < k; a.plot(j[o], i[o], "o", ms=13, c=BLEU); a.plot(j[~o], i[~o], "o", ms=13, mfc="none", mec="#c7d5e2", mew=1.5)
    g.t(640, 560, "Combien de calculs ?", 25, NAVY, GRAS); g.t(640, 480, "Ligne $i$ : une opération de plus", 22); g.t(640, 436, "à chaque inconnue déjà connue.", 22); b = part(p, .7, .85); g.cadre(640, 260, 560, 110, VERT, b); g.t(920, 315, r"environ $n^2$ opérations", 30, VERT, GRAS, b, "center"); g.t(640, 200, "Pour $n=$ 10 000 : un centième de seconde.", 20, "#5c6f82", a=part(p, .86, .97))

# ------------------------------------------------------------ 6. Gauss
def ga1(g, p):
    n = 8; z = np.full((n, n), .75); q = part(p, .1, .85) * (n - 1); k = int(q); 
    for c in range(n - 1): z[c + 1:, c] *= max(0, 1 - max(0, min(1, q - c)))
    im = motif(z); 
    for c in range(min(k + 1, n)): im[c, c] = rgb(OR)
    g.cadre(60, 128, 520, 492, "#dfe7ef"); img(g, 120, 170, 400, 400, im)
    g.t(640, 560, "Le but : des zéros sous la diagonale", 24, NAVY, GRAS)
    for i, l in enumerate(("On avance colonne par colonne.", "Le coefficient doré s’appelle le pivot :", "il sert à annuler ceux du dessous.", "À la fin, le système est triangulaire.")): g.t(640, 475 - 62 * i, l, 22, VERT if i == 3 else ENCRE, a=part(p, .08 + .24 * i, .2 + .24 * i))
G0 = (("2", "1", "-1", "8"), ("-3", "-1", "2", "-11"), ("-2", "1", "2", "-3")); G1 = (G0[0], ("0", "0{,}5", "0{,}5", "1"), G0[2]); G2 = (*G1[:2], ("0", "2", "1", "5")); G3 = (*G1[:2], ("0", "0", "-1", "1"))

# ------------------------------------------------------------ 7. pivotage
def echange(m, i, j):
    def d(g, p, x, y, t):
        q = part(p, .45, .8); vis = max(0, 1 - 1.4 * np.sin(np.pi * q)); cw, w, h = m_dim(g, M(*m), t); n = len(m)
        for k, r in enumerate(m):
            c = {i: j, j: i}.get(k, k); yy = rang(y, t, n, k) + (rang(y, t, n, c) - rang(y, t, n, k)) * q; dx = 105 * np.sin(np.pi * q) * (1 if k == i else -1)
            if k in (i, j): g.bg.add_patch(FancyBboxPatch((x + 12 + dx, yy - t * .95), w - 24, t * 1.9, boxstyle="round,pad=0,rounding_size=8", fc=OR if k == j else BLEU, ec="none", alpha=.25))
            for b, v in enumerate(r): g.t(x + 11 + dx + cw * (b + .5), yy, f"${v}$", t, ROUGE if (k, b) == (i, 0) else (VERT if (k, b) == (j, 0) else ENCRE), ha="center")
        th = np.linspace(-1, 1, 40)
        for xx, sg in ((x + 2, 1), (x + w - 2, -1)): g.bg.plot(xx + sg * 11 * th**2, y + th * h / 2, c=ENCRE, lw=2.4, alpha=vis)
        xx = x + 11 + cw * (len(m[0]) - 1); g.bg.plot([xx, xx], [y - h / 2 + 4, y + h / 2 - 4], c=GRIS, lw=2, alpha=vis)
    return d
def pi1(g, p):
    g.cadre(60, 128, 520, 492, "#dfe7ef"); g.t(320, 580, "Un pivot égal à 0", 23, NAVY, GRAS, ha="center"); m = (("0", "2", "4"), ("1", "3", "7")); cw, w, h = m_dim(g, M(*m), 38); echange(m, 0, 1)(g, p, 320 - w / 2, 370, 38)
    g.t(640, 520, r"Multiplicateur : $\dfrac{1}{0}$", 27, ROUGE, a=part(p, .08, .2)); g.t(640, 435, "La division est impossible.", 23, ROUGE, a=part(p, .2, .32)); g.t(640, 320, "On échange les deux lignes :", 23, VERT, a=part(p, .42, .55)); g.t(640, 270, "la solution ne change pas.", 23, VERT, a=part(p, .8, .92))
class Col2:
    def __init__(s, ta, a, tb, b, ca, cb, t=23): s.x = (ta, a, ca, 40), (tb, b, cb, 650); s.t = t
    def __call__(s, g, p):
        for k, (ti, ls, c, x) in enumerate(s.x): g.cadre(x, 128, 590, 492, c); g.t(x + 295, 582, ti, 22, c if c != OR else OCRE, GRAS, ha="center"); lignes(g, min(max(p * 2 - k, 0), 1), ls, x + 295, 545, 140, s.t, True)
def pi4(g, p):
    v = ("1", "-3", "2", "0{,}5"); n = len(v); g.cadre(60, 128, 520, 492, "#dfe7ef"); g.t(320, 580, "Colonne du pivot", 23, NAVY, GRAS, ha="center"); q = min(int(p / .55 * n), n - 1)
    for i, x in enumerate(v):
        y = 480 - 98 * i; f = p > .6 and i == 1; g.cadre(210, y - 40, 220, 80, VERT if f else (OR if i == q and p < .6 else "#dfe7ef"), 1, "#e6f4f0" if f else ("#fff6e0" if i == q and p < .6 else "white")); g.t(320, y, f"${x}$", 32, VERT if f else ENCRE, ha="center")
    g.t(640, 550, "Le pivotage partiel", 25, NAVY, GRAS)
    for i, (l, c) in enumerate((("On compare les valeurs absolues", ENCRE), ("de la colonne : $1,\\ 3,\\ 2,\\ 0{,}5$.", ENCRE), ("La plus grande est $3$.", VERT), ("On remonte sa ligne, puis on élimine.", VERT), ("Tous les multiplicateurs sont", "#5c6f82"), ("entre $-1$ et $1$.", "#5c6f82"))): g.t(640, 480 - 54 * i, l, 22, c, a=part(p, (0, .1, .58, .68, .8, .8)[i], (.1, .2, .68, .78, .92, .92)[i]))

# ------------------------------------------------------------ 8. LU
def lu1(g, p):
    n = 8; titre(g, "$A=LU$ : deux matrices triangulaires", 596); u = np.full((n, n), .75)
    for x, m, l, c, k in ((90, u, "$A$", BLEU, 0), (490, np.tril(u), "$L$ : des 1 sur la diagonale", OR, .25), (890, np.triu(u), "$U$ : le résultat de Gauss", VERT, .5)):
        a = part(p, k, k + .2); z = motif(m, c)
        if c == OR:
            for i in range(n): z[i, i] = rgb(NAVY)
        img(g, x, 220, 300, 300, z, a); g.t(x + 150, 180, l, 21, a=a, ha="center")
    g.t(440, 370, "=", 40, a=part(p, .25, .4), ha="center"); g.t(840, 370, r"$\times$", 36, a=part(p, .5, .65), ha="center")
L_ = M(("1", "0", "0"), ("-1{,}5", "1", "0"), ("-1", "4", "1"), c={(1, 0): OCRE, (2, 0): OCRE, (2, 1): OCRE}); U_ = M(("2", "1", "-1"), ("0", "0{,}5", "0{,}5"), ("0", "0", "-1")); A_ = M(*[r[:3] for r in G0])
def lu3(g, p):
    titre(g, "Résoudre $AX=B$ en deux étapes faciles", 596)
    for i, (h, f, m, v, c) in enumerate((("1. Descente", "$LY=B$", L_, M(("8",), ("1",), ("1",)), OR), ("2. Remontée", "$UX=Y$", U_, M(("2",), ("3",), ("-1",)), VERT))):
        a = part(p, .4 * i, .4 * i + .15); x = 50 + 610 * i; g.cadre(x, 135, 570, 420, c, a); g.t(x + 285, 510, h + " : " + f, 24, c if c != OR else OCRE, GRAS, a, "center")
        b = part(p, .4 * i + .12, .4 * i + .25); mat(g, x + 30, 340, m, 25, a=b); w = m_dim(g, m, 25)[1]; q = part(p, .4 * i + .25, .4 * i + .38); n = "Y" if i == 0 else "X"; g.t(x + 50 + w, 340, f"${n}=$", 26, a=q); mat(g, x + 50 + w + 62, 340, v, 25, ROUGE, q); g.t(x + 285, 190, "avec $B=(8,\\,-11,\\,-3)$" if i == 0 else "la solution du système", 20, "#5c6f82", a=q, ha="center")
def lu4(g, p):
    titre(g, "100 scénarios de marché : 100 seconds membres $B$", 596); n = int(round(100 * part(p, .15, .8)))
    for y, l, c, v, m in ((400, "Gauss à chaque fois", ROUGE, n, 100), (230, "Une factorisation $LU$, puis des descentes et remontées", VERT, 1 + .015 * n, 100)):
        g.t(100, y + 78, l, 22, NAVY); g.cadre(100, y - 28, 1080, 72, "#dfe7ef"); barre(g, 106, y - 22, 1068 * v / m, 60, c)
    g.t(1180, 478, f"{n} éliminations", 22, ROUGE, GRAS, ha="right"); g.t(1180, 158, "le gros du travail n’est fait qu’une fois", 21, VERT, GRAS, part(p, .82, .95), "right"); g.t(100, 158, f"scénarios traités : {n}", 20, "#5c6f82")

# ------------------------------------------------------------ 9. Cholesky
def ch1(g, p):
    g.cadre(60, 128, 520, 492, "#dfe7ef"); n = 25; z = motif(_COV[n]); e = part(p, .1, .5); i, j = np.indices((n, n)); s = np.abs(i - j) == int(round(e * 14)); z[s & (e > 0) & (e < 1)] = rgb(OR); z[i == j] = rgb(NAVY); img(g, 120, 165, 400, 400, z); g.t(320, 592, "Matrice de covariance", 21, NAVY, GRAS, ha="center"); g.t(640, 560, "Deux conditions sur $A$", 25, NAVY, GRAS)
    for k, (l, c) in enumerate((("Symétrique : $A^T=A$", BLEU), ("Définie positive : $X^TAX>0$ si $X\\neq 0$", VERT))): a = part(p, .2 + .25 * k, .35 + .25 * k); g.cadre(640, 420 - 115 * k, 580, 90, c, a); g.t(930, 465 - 115 * k, l, 24, a=a, ha="center")
    g.t(640, 240, "C’est le cas des matrices de covariance", 21, "#5c6f82", a=part(p, .75, .88)); g.t(640, 200, "inversibles, très utilisées en finance.", 21, "#5c6f82", a=part(p, .75, .88))
CA = M(("4", "2", "-2"), ("2", "10", "2"), ("-2", "2", "6")); CL = M(("2", "0", "0"), ("1", "3", "0"), ("-1", "1", "2")); CT = M(("2", "1", "-1"), ("0", "3", "1"), ("0", "0", "2"))
def ch3(g, p):
    k = min(int(p * 3.15), 2); cv = [["2", "", ""], ["1", "3", ""], ["-1", "1", "2"]]; vu = lambda i, j: j < k or (j == k and p * 3.15 - k > .35 + .12 * (i - j)); m = M(*[[cv[i][j] if j <= i and vu(i, j) else ("0" if j > i else r"\cdot") for j in range(3)] for i in range(3)]); m.c = {(i, k): VERT for i in range(k, 3)}
    g.cadre(40, 128, 480, 492, "#dfe7ef"); g.t(280, 580, "La matrice $L$", 23, NAVY, GRAS, ha="center"); cw, w, h = m_dim(g, m, 38); x = 280 - w / 2; g.bg.add_patch(FancyBboxPatch((x + 13 + cw * k, 350 - h / 2 + 4), cw - 4, h - 8, boxstyle="round,pad=0,rounding_size=8", fc=OR, ec="none", alpha=.22)); mat(g, x, 350, m, 38)
    for i, (a_, b) in enumerate(((r"$\ell_{11}=\sqrt{4}=2$", r"$\ell_{21}=2/2=1,\quad \ell_{31}=-2/2=-1$"), (r"$\ell_{22}=\sqrt{10-1^2}=3$", r"$\ell_{32}=(2-(-1)\times 1)/3=1$"), (r"$\ell_{33}=\sqrt{6-(-1)^2-1^2}=2$", "terminé !"))): a = part(p, .32 * i + .02, .32 * i + .14); y = 478 - 158 * i; g.cadre(560, y - 5, 670, 138, OR if i == k else "#dfe7ef", a); g.t(895, y + 98 - 8, a_, 25, a=a, ha="center"); g.t(895, y + 34, b, 22, VERT if i == 2 else ENCRE, a=a, ha="center")
def ch4(g, p):
    titre(g, "Deux fois moins de calculs", 590)
    for i, (l, f, h, c) in enumerate((("Gauss ou $LU$", r"$\dfrac{2}{3}n^3$", 1, ROUGE), ("Cholesky", r"$\dfrac{1}{3}n^3$", .5, VERT))): a = part(p, .25 * i, .25 * i + .3); x = 150 + 260 * i; barre(g, x, 200, 160, 270 * h * a, c); g.t(x + 80, 200 + 270 * h * a + 46, f, 25, a=a, ha="center"); g.t(x + 80, 168, l, 20, ha="center")
    g.bg.plot([110, 610], [198, 198], c=GRIS, lw=2)
    for i, l in enumerate(("Une seule matrice à garder : $L$.", "Pas besoin de pivotage.", "Si une racine est impossible,", "$A$ n’est pas définie positive.")): g.t(690, 470 - 66 * i, l, 23, ROUGE if i > 1 else ENCRE, a=part(p, .5 + .1 * i, .62 + .1 * i))

# ------------------------------------------------------------ 10. idée itérative
AJ = np.array([[10., -1, 2], [-1, 11, -1], [2, -1, 10]]); BJ = np.array([6., 25, -11]); XS = np.linalg.solve(AJ, BJ)
def suite(A, B, gs, n):
    x = np.zeros(len(B)); H = [x.copy()]
    for _ in range(n):
        y = x.copy(); s = x if gs else y
        for i in range(len(B)): x[i] = (B[i] - sum(A[i, j] * (x if gs else y)[j] for j in range(len(B)) if j != i)) / A[i, i]
        H.append(x.copy())
    return np.array(H)
HJ, HG = suite(AJ, BJ, False, 25), suite(AJ, BJ, True, 25); EJ, EG = np.abs(HJ - XS).max(1), np.abs(HG - XS).max(1)
A2, B2 = np.array([[2., 1], [1, 2]]), np.array([6., 6.]); D2 = np.array([[2., 1], [1, 3]]), np.array([5., 5.])
def droites(g, p, tout=False):
    a = axe(g, 40, 128, 660, 492, (-.5, 4.2), (-.6, 3.6)); xx = np.linspace(-.5, 4.2, 10); a.plot(xx, 5 - 2 * xx, c=BLEU, lw=3); a.plot(xx, (5 - xx) / 3, c=VERT, lw=3); a.plot([-.5, 4.2], [0, 0], c="#cfd9e3", lw=1.5, zorder=0); a.plot([0, 0], [-.6, 3.6], c="#cfd9e3", lw=1.5, zorder=0); return a
def chemin(a, P_, q, c, ms=10, lw=3, **k):
    m = min(int(q), len(P_) - 1); pts = [tuple(v) for v in P_[:m + 1]]
    if m < len(P_) - 1: f = q - m; pts.append(tuple(np.array(P_[m]) + (np.array(P_[m + 1]) - np.array(P_[m])) * f))
    a.plot(*zip(*pts), c=c, lw=lw, **k); a.plot(*zip(*P_[:m + 1]), "o", c=c, ms=ms); a.plot(*pts[-1], "o", c=c, ms=ms * 1.3, mec="white", mew=2)
def it1(g, p):
    a = droites(g, p); H = suite(*D2, False, 8); chemin(a, H, 8 * lisse(p), OR); a.plot(2, 1, "*", ms=24, c=ROUGE, zorder=9); g.lab(2.15, 1.25, "$X^*$", ROUGE, 24); g.lab(.1, -.3, "$X^{(0)}$", OCRE, 22)
    g.t(X, 575, "Deviner, puis corriger", 25, NAVY, GRAS)
    for i, l in enumerate(("On part d’un point quelconque.", "Un calcul simple donne", "un point meilleur.", "On recommence, jusqu’à être", "assez près de la solution.")): g.t(X, 490 - 54 * i, l, 22, a=part(p, (.02, .2, .2, .55, .55)[i], (.14, .34, .34, .7, .7)[i]))
def it3(g, p):
    a = axe(g, 40, 128, 660, 492, (0, 12.6), (-6.6, .8)); a.plot([.6, .6], [-6.2, .6], c=GRIS, lw=2); a.plot([.6, 12.3], [-6.2, -6.2], c=GRIS, lw=2); n = 11; q = n * lisse(p); m = int(q); y = np.log10(.45 ** np.arange(n + 1)) + .3
    for k in range(m + 1): a.plot([k + 1] * 2, [-6.2, y[k]], c=BLEU, lw=16, solid_capstyle="butt")
    g.lab(6.3, -6.45, "itérations", GRIS, 17, ha="center"); g.lab(6.5, .3, "taille de l’erreur (échelle logarithmique)", BLEU, 17, ha="center")
    g.t(X, 575, "L’erreur à chaque étape", 25, NAVY, GRAS)
    for i, l in enumerate(("$e^{(k)}=X^{(k)}-X^*$", "!$e^{(k+1)}=T\\,e^{(k)}$", "$e^{(k)}=T^k\\,e^{(0)}$")):
        c = l[0] == "!"; b = part(p, .1 + .25 * i, .25 + .25 * i); yy = 475 - 105 * i
        if c: g.cadre(X, yy - 40, 480, 80, VERT, b)
        g.t(X + 240, yy, l.strip("!"), 28, VERT if c else ENCRE, a=b, ha="center")

# ------------------------------------------------------------ 11, 12. Jacobi, Gauss-Seidel
def f4(v): return f"{v:.4f}".replace(".", "{,}")
def f3(v): return f"{v:.3f}".replace(".", "{,}")
class Calc:                                  # une itération, composante par composante
    def __init__(s, tit, av, ap, gs, k): s.tit, s.av, s.ap, s.gs, s.k = tit, av, ap, gs, k
    def __call__(s, g, p):
        q = p * 3.3; g.t(640, 616, s.tit, 22, NAVY, GRAS, ha="center")
        for j, (n, v, x, c) in enumerate(((f"$X^{{({s.k})}}$", s.av, 60, BLEU), (f"$X^{{({s.k+1})}}$", s.ap, 1010, VERT))):
            g.cadre(x, 135, 210, 440, c); g.t(x + 105, 535, n, 26, c, ha="center")
            for i in range(3):
                a = 1 if j == 0 else part(q, i + .55, i + .85); g.t(x + 105, 450 - 125 * i, f"${f4(v[i])}$", 24, a=a if j else 1, ha="center")
        F = [("6", "+", 1, "-2", 2, 10, "x"), ("25", "+", 0, "+", 2, 11, "y"), ("-11", "-2", 0, "+", 1, 10, "z")]; N = "xyz"
        for i, (b, s1, j1, s2, j2, d, n) in enumerate(F):
            a = part(q, i, i + .3); y = 450 - 125 * i; g.cadre(330, y - 52, 620, 104, OR if i <= q < i + 1 else "#dfe7ef", a); neuf = lambda j: s.gs and j < i
            w = 0; morceaux = [(f"${n}=($", ENCRE), (f"${b}$", ENCRE), (f"${s1}\\,{N[j1]}$", VERT if neuf(j1) else BLEU), (f"${s2}\\,{N[j2]}$", VERT if neuf(j2) else BLEU), (f"$)\\,/\\,{d}$", ENCRE)]; tot = sum(larg(g, m, 27) + 10 for m, _ in morceaux); xx = 640 - tot / 2
            for m, c in morceaux: g.t(xx, y, m, 27, c, a=a); xx += larg(g, m, 27) + 10
            for jj in (j1, j2):
                b_ = part(q, i + .15, i + .5); src = neuf(jj); y0 = 450 - 125 * jj
                if 0 < b_ < 1: fleche(g, 1005 if src else 275, y0, 955 if src else 325, y0 + (y - y0) * b_, VERT if src else BLEU, 1, 3, 20)
def ja1(g, p):
    titre(g, "On isole une inconnue par équation", 596)
    for i, (a_, b) in enumerate((("$10x-y+2z=6$", "$x=(6+y-2z)\\,/\\,10$"), ("$-x+11y-z=25$", "$y=(25+x+z)\\,/\\,11$"), ("$2x-y+10z=-11$", "$z=(-11-2x+y)\\,/\\,10$"))): a = part(p, .1 * i, .1 * i + .12); c = part(p, .4 + .18 * i, .55 + .18 * i); y = 460 - 135 * i; g.cadre(70, y - 50, 500, 100, BLEU, a); g.t(320, y, a_, 28, a=a, ha="center"); fleche(g, 585, y, 660, y, OR, c); g.cadre(675, y - 50, 535, 100, VERT, c); g.t(942, y, b, 28, a=c, ha="center")
def courbes_err(g, p, deux):
    n = 12; a = axe(g, 40, 128, 690, 492, (-1.6, n + .6), (-9.6, 1.1)); a.plot([0, 0], [-9, .8], c=GRIS, lw=2); a.plot([0, n + .4], [-9, -9], c=GRIS, lw=2)
    for e in range(0, -9, -2): a.plot([0, n + .3], [e, e], c="#e6edf3", lw=1.3, zorder=0); g.lab(-.2, e, f"$10^{{{e}}}$", GRIS, 16, ha="right")
    g.lab(n / 2, -9.35, "itérations", GRIS, 16, ha="center"); q = n * lisse(p); k = np.arange(n + 1); chemin(a, list(zip(k, np.log10(EJ[:n + 1]))), q, BLEU, 9)
    if deux: K = [v for v in zip(k, np.log10(np.maximum(EG[:n + 1], 1e-30))) if v[1] > -8.9]; chemin(a, K, min(q, len(K) - 1), VERT, 9)
    g.lab(8.2, -3.1 if deux else -3.4, "Jacobi", BLEU, 21, part(p, .7, .8)); 
    if deux: g.lab(.5, -7.6, "Gauss-Seidel", VERT, 21, part(p, .5, .6))
def ja4(g, p):
    courbes_err(g, p, False); g.t(770, 575, "L’erreur diminue", 25, NAVY, GRAS)
    for i, l in enumerate((f"$X^{{(5)}}=({f3(HJ[5][0])};\\,{f3(HJ[5][1])};\\,{f3(HJ[5][2])})$", "$X^*\\approx(%s;\\,%s;\\,%s)$" % tuple(f3(v) for v in XS), "Chaque itération divise l’erreur", "par un facteur presque constant.")): g.t(770, 480 - 72 * i + (22 if i == 3 else 0), l, 22, VERT if i == 1 else ENCRE, a=part(p, .2 + .18 * i, .35 + .18 * i))
def gs1(g, p):
    titre(g, "Pour calculer la deuxième composante $y^{(k+1)}$", 596)
    for i, (n, c, l, k) in enumerate((("Jacobi", BLEU, ("$x^{(k)}$ ancien", "$z^{(k)}$ ancien"), 0), ("Gauss-Seidel", VERT, ("$x^{(k+1)}$ nouveau", "$z^{(k)}$ ancien"), .45))):
        x = 50 + 610 * i; a = part(p, k, k + .12); g.cadre(x, 140, 570, 410, c, a); g.t(x + 285, 508, n, 26, c, GRAS, a, "center")
        for j, s in enumerate(l): b = part(p, k + .1 + .08 * j, k + .2 + .08 * j); cc = VERT if "nouveau" in s else BLEU; g.cadre(x + 25, 365 - 130 * j, 250, 90, cc, b); g.t(x + 150, 410 - 130 * j, s, 21, cc, a=b, ha="center"); fleche(g, x + 285, 410 - 130 * j, x + 375, 355 - 20 * j, OR, part(p, k + .25, k + .35), 3)
        b = part(p, k + .33, k + .45); g.cadre(x + 385, 295, 160, 90, OR, b, "#fff6e0"); g.t(x + 465, 340, "$y^{(k+1)}$", 25, OCRE, a=b, ha="center")
def gs3(g, p):
    a = droites(g, p); H = suite(*D2, False, 7); s = [np.zeros(2)]
    for v in suite(*D2, True, 5)[1:]: s += [np.array([v[0], s[-1][1]]), v]
    chemin(a, H, 7 * lisse(min(p * 2, 1)), BLEU, 8, 2.5, alpha=1)
    if p > .5: chemin(a, s, (len(s) - 1) * lisse(p * 2 - 1), OR, 8, 3.5)
    a.plot(2, 1, "*", ms=24, c=ROUGE, zorder=9); g.t(X, 575, "Dans le plan, avec 2 inconnues", 23, NAVY, GRAS)
    for i, (l, c, k) in enumerate((("Jacobi (bleu) : les deux composantes", BLEU, .03), ("changent en même temps.", BLEU, .03), ("Gauss-Seidel (doré) : une composante", OCRE, .52), ("à la fois, donc un escalier", OCRE, .52), ("d’une droite à l’autre.", OCRE, .52))): g.t(X, 490 - 50 * i - (25 if i > 1 else 0), l, 20, c, a=part(p, k, k + .12))
def gs4(g, p):
    courbes_err(g, p, True); g.t(770, 575, "Sur le même système", 25, NAVY, GRAS); nj, ng = int(np.argmax(EJ < 1e-6)), int(np.argmax(EG < 1e-6))
    for i, (n, k, c) in enumerate((("Jacobi", nj, BLEU), ("Gauss-Seidel", ng, VERT))): b = part(p, .55 + .15 * i, .7 + .15 * i); g.cadre(770, 400 - 130 * i, 450, 105, c, b); g.t(995, 452 - 130 * i, f"{n} : {k} itérations", 22, c, GRAS, b, "center")
    g.t(770, 205, "pour une erreur inférieure à $10^{-6}$", 20, "#5c6f82", a=part(p, .7, .85))

# ------------------------------------------------------------ 13. convergence
def cv1(g, p):
    for x, m, n, c, r in ((40, .72, "La suite converge", VERT, 1), (650, 1.16, "La suite s’éloigne", ROUGE, .34)):
        g.cadre(x, 128, 590, 492, c); g.t(x + 295, 582, n, 24, c, GRAS, ha="center"); k = 11 * lisse(p); P_ = [(x + 295 + 235 * r * m**i * np.cos(.6 + 1.15 * i), 335 + 175 * r * m**i * np.sin(.6 + 1.15 * i)) for i in range(12)]; chemin(g.bg, P_, k if m < 1 else min(k, 7.6), OR, 9); g.bg.plot([x + 295], [335], "*", c=ROUGE if m < 1 else NAVY, ms=22)
def cv2(g, p):
    a = axe(g, 40, 128, 520, 492, (-1.5, 1.5), (-1.5, 1.5)); th = np.linspace(0, 6.284, 200); a.fill(np.cos(th), np.sin(th), color=VERT, alpha=.13); a.plot(np.cos(th), np.sin(th), c=VERT, lw=3); a.plot([-1.4, 1.4], [0, 0], c=GRIS, lw=1.5); a.plot([0, 0], [-1.4, 1.4], c=GRIS, lw=1.5); a.set_aspect("equal"); g.lab(1.06, -.14, "$1$", GRIS, 19)
    for i, (u, v) in enumerate(((.62, 0), (-.25, .35), (-.25, -.35))): b = part(p, .1 + .1 * i, .2 + .1 * i); g.pt(u * 1, v, BLEU, a=b)
    b = part(p, .42, .6); r = .62
    if b: a.plot(r * np.cos(th * b), r * np.sin(th * b), "--", c=OR, lw=3); g.lab(.68, .2, r"$\rho(T)$", OCRE, 23, b)
    g.t(610, 575, "Le rayon spectral", 25, NAVY, GRAS)
    for i, l in enumerate(("Les points bleus : les valeurs propres", "de la matrice d’itération $T$.", r"$\rho(T)$ : la plus grande distance à $0$.")): g.t(610, 505 - 48 * i, l, 22, a=part(p, (.1, .1, .42)[i], (.25, .25, .57)[i]))
    b = part(p, .65, .8); g.cadre(610, 240, 610, 110, VERT, b); g.t(915, 295, r"convergence $\Leftrightarrow\ \rho(T)<1$", 31, VERT, a=b, ha="center"); g.t(610, 190, "quel que soit le point de départ $X^{(0)}$", 20, "#5c6f82", a=part(p, .82, .94))
def cv3(g, p):
    titre(g, "Un test simple : la diagonale domine", 596); m = [("10", "-1", "2"), ("-1", "11", "-1"), ("2", "-1", "10")]; k = min(int(p * 3.4), 3); mm = M(*m, c={(i, i): OCRE for i in range(3)}); t = 36; cw, w, h = m_dim(g, mm, t); g.cadre(60, 135, 520, 420, "#dfe7ef"); x = 320 - w / 2
    if k < 3: surligne(g, x, 345, mm, t, k, OR, .3)
    mat(g, x, 345, mm, t)
    for i, l in enumerate(("$10>|-1|+|2|=3$", "$11>|-1|+|-1|=2$", "$10>|2|+|-1|=3$")): a = part(p, .29 * i + .06, .29 * i + .2); y = 470 - 115 * i; g.cadre(640, y - 45, 580, 92, VERT, a); g.t(910, y, l, 28, a=a, ha="center"); g.t(1175, y, "oui", 20, VERT, GRAS, a, "center")
    g.t(930, 165, "Jacobi et Gauss-Seidel convergent", 23, VERT, GRAS, part(p, .88, .98), "center")

# ------------------------------------------------------------ 14. arrêt
def ar1(g, p):
    a = droites(g, p); H = suite(*D2, True, 7); k = 7 * lisse(p); chemin(a, H, k, OR, 9); a.plot(2, 1, "*", ms=22, c=ROUGE, zorder=9); m = min(int(k), 6); d = np.abs(H[m + 1] - H[m]).max(); g.t(X, 575, "Quand s’arrêter ?", 25, NAVY, GRAS); g.t(X, 490, "La solution exacte est inconnue.", 22); g.t(X, 444, "On regarde l’écart entre deux points.", 22)
    g.cadre(X, 270, 480, 115, OR, 1, "#fffaf0"); g.t(X + 240, 350, f"Étape {m + 1} : écart maximal", 18, "#5c6f82", ha="center"); g.t(X + 240, 303, f"${f4(d)}$", 30, OCRE, ha="center"); g.t(X, 210, "Les points se resserrent : on est proche.", 20, VERT, a=part(p, .75, .9))
class Tab:
    def __init__(s, tit, tete, *ls): s.tit, s.te, s.ls = tit, tete, ls
    def cle(s, p): return cle(len(s.ls), p)
    def __call__(s, g, p):
        titre(g, s.tit, 612); xs = (240, 625, 1010); n = len(s.ls); h = 420 / (n + 1); barre(g, 50, 580 - h, 1180, h, NAVY); 
        for x, v in zip(xs, s.te): g.t(x, 580 - h / 2, v, 22, "white", GRAS, ha="center")
        for i, r in enumerate(s.ls):
            a = round(part(p, *moment(i, n)), 1); y = 580 - h * (i + 1.5); barre(g, 50, y - h / 2 + 2, 1180, h - 4, "#ffffff" if i % 2 else "#e8eff6", a)
            for x, v, c in zip(xs, r, (NAVY, BLEU, VERT)): g.t(x, y, v, min(20, 20 * 350 / max(larg(g, v, 20), 1)) if v else 20, c, a=a, ha="center")

ANM = [
("anm-modeliser", "Du problème financier au système linéaire", [
 ("Un investisseur répartit 100 000 DH entre trois actions. Combien placer dans chacune ? Il y a trois inconnues.", mo1, "Un investisseur veut répartir 100 000 dirhams entre trois actions. Combien doit-il placer dans chacune ? Voilà nos trois inconnues."),
 ("Chaque exigence devient une équation : le budget, le gain annuel souhaité, et la même somme dans A et B.", T("Trois exigences, trois équations", "$x_1+x_2+x_3=100\\,000$", "~budget total", "$0{,}04\\,x_1+0{,}06\\,x_2+0{,}09\\,x_3=6\\,600$", "~gain annuel souhaité", "$x_1-x_2=0$", "~même montant dans A et B", t=29), "Chaque exigence devient une équation. Le budget total est de 100 000 dirhams. Le gain annuel souhaité est de 6 600 dirhams. Et l'on place le même montant dans les actions A et B."),
 ("On range les coefficients dans une matrice $A$, les inconnues dans $X$ et les données dans $B$ : c’est $AX=B$.", T("La forme matricielle", (A1, M(("x_1",), ("x_2",), ("x_3",)), "=", M(("100\\,000",), ("6\\,600",), ("0",))), "!$AX=B$", t=30), "On range les coefficients dans une matrice A, les inconnues dans un vecteur X, et les données dans un vecteur B. Le problème s'écrit alors : A X égale B."),
 ("La résolution donne 30 000, 30 000 et 40 000 DH. On vérifie les trois exigences.", mo4, "La résolution donne 30 000 dirhams dans l'action A, 30 000 dans l'action B, et 40 000 dans l'action C. Les trois exigences sont bien respectées."),
 ("À retenir : une exigence par ligne, une inconnue par colonne.", R("Une exigence $\\rightarrow$ une ligne de $A$", "Une inconnue $\\rightarrow$ une colonne de $A$", "!$AX=B$"), "À retenir : chaque exigence donne une ligne, chaque inconnue donne une colonne, et tout le problème tient dans A X égale B.")]),
("anm-grande-dimension", "Pourquoi des systèmes de grande dimension ?", [
 ("Avec 3 actifs, la matrice de covariance est petite. Avec 100 actifs, elle a déjà 10 000 coefficients.", gd1, "Avec trois actifs, la matrice de covariance est toute petite. Mais un vrai portefeuille contient des centaines d'actifs. Avec 100 actifs seulement, il y a déjà 10 000 coefficients."),
 ("Chercher le portefeuille le moins risqué conduit à un système : autant d’équations que d’actifs.", gd2, "Pour trouver le portefeuille le moins risqué, on résout un système construit avec la matrice de covariance. On divise ensuite la solution par la somme de ses composantes. Avec 1 000 actifs, cela fait 1 000 équations."),
 ("En actuariat, on croise les âges, les catégories de risque et les années : 16 000 inconnues ici.", gd3, "En actuariat, un modèle croise plusieurs critères. Par exemple, 80 âges, 10 catégories de risque et 20 années. En comptant une inconnue par case, on arrive à 16 000 inconnues."),
 ("Pour évaluer une option, on découpe les prix possibles en petits pas : chaque point donne une équation.", gd4, "Pour calculer le prix d'une option, on découpe les prix possibles de l'actif en petits pas. Chaque point donne une équation, qui ne fait intervenir que ses deux voisins. La matrice est grande, mais presque vide."),
 ("À retenir : en pratique, $n$ se compte en milliers. La résolution à la main est impossible.", R("Portefeuilles, assurances, options :", "$n$ se compte en milliers, parfois en millions.", "Beaucoup de grandes matrices sont creuses.", "!Il faut des méthodes adaptées à la machine."), "À retenir : en finance et en actuariat, le nombre d'inconnues se compte vite en milliers. Il faut donc des méthodes de calcul adaptées à la machine.")]),
("anm-cout", "Mémoire et temps : le prix de la dimension", [
 ("Chaque coefficient occupe 8 octets. Une matrice pleine de taille 100 000 demande 80 Go de mémoire.", co1, "Un coefficient occupe huit octets en mémoire. Une matrice pleine de taille 1 000 demande 8 mégaoctets. Pour une taille de 100 000, il en faut 80 gigaoctets, plus que la mémoire d'un ordinateur ordinaire."),
 ("Si $n$ double, la mémoire est multipliée par 4 et le temps de Gauss par 8.", co2, "Que se passe-t-il quand la dimension double ? La mémoire est multipliée par 4. Et le nombre de calculs de la méthode de Gauss est multiplié par 8."),
 ("Gauss demande environ $\\frac{2}{3}n^3$ opérations : de moins d’une seconde à plus de 18 heures.", co3, "La méthode de Gauss demande environ deux tiers de n au cube opérations. Pour 1 000 inconnues, c'est instantané. Pour 10 000, environ une minute. Pour 100 000, plus de 18 heures."),
 ("La règle de Cramer, avec le développement des déterminants, est inutilisable dès 20 équations.", co4, "Et la règle de Cramer ? Avec le développement des déterminants, un système de 20 équations demanderait plus de 160 ans de calcul. La méthode de Gauss le résout en moins d'un millionième de seconde."),
 ("À retenir : le choix de la méthode compte plus que la puissance de la machine.", R("Mémoire d’une matrice pleine : $8n^2$ octets", "Élimination de Gauss : environ $\\dfrac{2}{3}n^3$ opérations", "!Le choix de la méthode est décisif."), "À retenir : la mémoire augmente comme n au carré, et le temps de Gauss comme n au cube. Le choix de la méthode est donc décisif.")]),
("anm-directe-iterative", "Méthode directe ou méthode itérative ?", [
 ("Une méthode directe atteint la solution en un nombre fini d’étapes. Une méthode itérative s’en approche peu à peu.", di1, "Il existe deux grandes familles. Une méthode directe arrive à la solution en un nombre fini d'étapes, aux erreurs d'arrondi près. Une méthode itérative part d'une approximation et l'améliore peu à peu."),
 ("Une matrice creuse contient surtout des zéros : on ne garde que les autres coefficients.", di2, "Une matrice creuse contient surtout des zéros. Avec 100 000 lignes et 5 coefficients non nuls par ligne, il suffit d'environ 4 mégaoctets pour les valeurs, au lieu de 80 gigaoctets."),
 ("Une méthode directe peut remplir la matrice : des zéros deviennent des coefficients non nuls.", di3, "Mais une méthode directe peut détruire cet avantage. En éliminant la première colonne de cette matrice, on crée partout de nouveaux coefficients non nuls. C'est le remplissage."),
 ("Une méthode itérative utilise seulement des produits matrice par vecteur : la matrice reste creuse.", di4, "Une méthode itérative utilise la matrice sans la modifier. À chaque étape, seuls les coefficients non nuls servent. Il n'y a donc aucun remplissage."),
 ("À retenir : la taille et la structure de la matrice guident le choix.", Tab("Quelle méthode choisir ?", ("", "Directe", "Itérative"), ("Matrice", "petite, moyenne ou pleine", "très grande et creuse"), ("Résultat", "nombre fini d’étapes", "approché, précision choisie"), ("Attention à", "la mémoire, le remplissage", "la convergence"), ("Exemples", "Gauss, LU, Cholesky", "Jacobi, Gauss-Seidel")), "À retenir : on préfère en général une méthode directe pour une matrice petite ou moyenne, et une méthode itérative pour une matrice très grande et creuse, à condition qu'elle converge.")]),
("anm-triangulaires", "Résoudre un système triangulaire", [
 ("Un système triangulaire est facile : une première inconnue est donnée tout de suite, puis on avance de ligne en ligne.", tr1, "Un système triangulaire est facile à résoudre. Si la matrice est triangulaire inférieure, on descend. Si elle est triangulaire supérieure, on remonte."),
 ("La descente : la première ligne donne $x_1$, puis on remplace dans les lignes suivantes.", Subst("Substitution avant", ("$2x_1=4$", "$3x_1+2x_2=8$", "$x_1-x_2+3x_3=4$"), ("$x_1=4/2=2$", "$x_2=(8-3\\times 2)/2=1$", "$x_3=(4-2+1)/3=1$"), (0, 1, 2), BLEU), "Voici une descente. La première ligne donne x 1 égale 2. On remplace dans la deuxième ligne : x 2 égale 1. Puis dans la troisième : x 3 égale 1."),
 ("La remontée : la dernière ligne donne $x_3$, puis on remonte.", Subst("Substitution arrière", ("$2x_1+x_2-x_3=3$", "$3x_2+2x_3=8$", "$2x_3=4$"), ("$x_3=4/2=2$", "$x_2=(8-2\\times 2)/3=4/3$", "$x_1=(3-4/3+2)/2=11/6$"), (2, 1, 0), VERT), "Voici une remontée. La dernière ligne donne x 3 égale 2. On remonte : x 2 égale quatre tiers. Enfin, x 1 égale onze sixièmes."),
 ("Le nombre d’opérations est d’environ $n^2$ : c’est très rapide.", tr4, "Chaque ligne utilise les inconnues déjà trouvées. Au total, il faut environ n au carré opérations. C'est très peu, même pour 10 000 inconnues."),
 ("À retenir : les coefficients de la diagonale doivent être non nuls.", R("Inférieure : descente, de $x_1$ à $x_n$", "Supérieure : remontée, de $x_n$ à $x_1$", "Diagonale sans zéro", "!Coût : environ $n^2$ opérations"), "À retenir : on descend ou on remonte, à condition que la diagonale ne contienne aucun zéro. Le coût est d'environ n au carré opérations.")]),
("anm-gauss", "L’élimination de Gauss", [
 ("L’idée : transformer le système en un système triangulaire, sans changer sa solution.", ga1, "L'idée de Gauss est de créer des zéros sous la diagonale, colonne par colonne. Le pivot, en doré, sert à annuler les coefficients placés en dessous. À la fin, le système est triangulaire."),
 ("Première colonne : le pivot est 2. On modifie la ligne 2, puis la ligne 3.", Elim("Matrice augmentée $(A\\,|\\,B)$", (_e(G0, G1, 0, 1, r"$+\,1{,}5\times L_1$", r"$L_2\leftarrow L_2+1{,}5\,L_1$", "car $-3+1{,}5\\times 2=0$"), _e(G1, G2, 0, 2, r"$+\,L_1$", r"$L_3\leftarrow L_3+L_1$", "car $-2+2=0$"))), "Le premier pivot vaut 2. À la ligne 2, on ajoute une fois et demie la ligne 1. À la ligne 3, on ajoute la ligne 1. La première colonne est prête."),
 ("Deuxième colonne : le pivot est 0,5. On retranche 4 fois la ligne 2 à la ligne 3.", Elim("Matrice augmentée $(A\\,|\\,B)$", (_e(G2, G3, 1, 2, r"$-\,4\times L_2$", r"$L_3\leftarrow L_3-4\,L_2$", "car $2-4\\times 0{,}5=0$"),)), "Le deuxième pivot vaut 0 virgule 5. À la ligne 3, on retranche quatre fois la ligne 2. La matrice est maintenant triangulaire supérieure."),
 ("Il reste la remontée : on trouve $x_3$, puis $x_2$, puis $x_1$.", Subst("La remontée", ("$2x_1+x_2-x_3=8$", "$0{,}5\\,x_2+0{,}5\\,x_3=1$", "$-x_3=1$"), ("$x_3=-1$", "$x_2=(1+0{,}5)/0{,}5=3$", "$x_1=(8-3-1)/2=2$"), (2, 1, 0), VERT), "Il reste la remontée. La dernière ligne donne x 3 égale moins 1. Puis x 2 égale 3. Enfin, x 1 égale 2. Le système est résolu."),
 ("À retenir : éliminer, puis remonter.", R("Multiplicateur : $m_{ik}=\\dfrac{a_{ik}}{a_{kk}}$", "$L_i\\leftarrow L_i-m_{ik}\\,L_k$", "Puis on résout par remontée.", "!Coût : environ $\\dfrac{2}{3}n^3$ opérations"), "À retenir : on élimine colonne par colonne, puis on remonte. Le coût est d'environ deux tiers de n au cube opérations.")]),
("anm-pivotage", "Pourquoi choisir le bon pivot ?", [
 ("Si le pivot est nul, on ne peut pas diviser. On échange alors deux lignes.", pi1, "Si le pivot est égal à zéro, le multiplicateur n'existe pas, car on ne peut pas diviser par zéro. On échange alors deux lignes du système. La solution ne change pas."),
 ("Un pivot très petit est dangereux. Ici, la machine arrondit à 3 chiffres.", Col2("Le système", ("$0{,}0001\\,x+y=1$", "$x+y=2$", "~solution exacte :", "!$x\\approx 1$  et  $y\\approx 1$"), "Sans échange", ("$L_2-10\\,000\\,L_1$ :", "$-9\\,999\\,y=-9\\,998$", "~arrondi à 3 chiffres :", "$-10\\,000\\,y=-10\\,000$", "$y=1$, puis $x=0$ : faux !"), BLEU, ROUGE), "Un pivot très petit est aussi dangereux. La solution de ce système est proche de x égale 1 et y égale 1. Mais si la machine arrondit à trois chiffres, l'élimination donne y égale 1 et x égale 0. C'est complètement faux."),
 ("On échange les deux lignes : le pivot devient 1 et le résultat est correct.", Col2("Après échange", ("$x+y=2$", "$0{,}0001\\,x+y=1$", "~le pivot vaut maintenant 1"), "Élimination", ("$0{,}9999\\,y=0{,}9998$", "~arrondi à 3 chiffres :", "$y=1$", "!$x=2-1=1$ : correct"), BLEU, VERT), "Échangeons les deux lignes. Le pivot vaut maintenant 1. Après l'élimination et les mêmes arrondis, on trouve y égale 1, et x égale 1. Le résultat est correct."),
 ("Pivotage partiel : on prend comme pivot le coefficient le plus grand en valeur absolue dans la colonne.", pi4, "La règle du pivotage partiel est simple. Dans la colonne, on compare les valeurs absolues, à partir du pivot et en dessous. La plus grande est ici 3. On remonte sa ligne, puis on élimine."),
 ("À retenir : le pivotage évite la division par zéro et limite les erreurs d’arrondi.", R("Pivot nul : échange obligatoire", "Pivot très petit : erreurs d’arrondi", "!Pivotage partiel : le plus grand $|a_{ik}|$ de la colonne"), "À retenir : à chaque étape, on choisit le plus grand coefficient de la colonne en valeur absolue. On évite ainsi la division par zéro, et on limite les erreurs d'arrondi.")]),
("anm-lu", "La factorisation LU", [
 ("On écrit $A$ comme le produit d’une matrice triangulaire inférieure $L$ et d’une matrice supérieure $U$.", lu1, "La factorisation L U écrit la matrice A comme un produit de deux matrices triangulaires. L est triangulaire inférieure, avec des 1 sur la diagonale. U est la matrice obtenue à la fin de l'élimination de Gauss."),
 ("$U$ est le résultat de Gauss. $L$ contient les multiplicateurs : $-1{,}5$, $-1$ et $4$.", T("Le même exemple que pour Gauss", (A_, "=", L_, U_), "~multiplicateurs : $m_{21}=-1{,}5$,  $m_{31}=-1$,  $m_{32}=4$", "!$A=LU$", t=25), "Reprenons l'exemple de Gauss. U est la matrice triangulaire obtenue. L contient simplement les multiplicateurs utilisés : moins 1 virgule 5, moins 1, et 4. On ne perd rien du travail déjà fait."),
 ("Pour résoudre : une descente donne $Y$, puis une remontée donne $X$.", lu3, "Pour résoudre A X égale B, on fait d'abord une descente, qui donne Y égale 8, 1, 1. Puis une remontée, qui donne la solution : 2, 3, moins 1."),
 ("Si $B$ change et que $A$ reste la même, on garde $L$ et $U$ : le gain est énorme.", lu4, "Voici le grand intérêt en finance. Pour tester 100 scénarios de marché, le second membre change, mais la matrice reste la même. Avec L U, le gros du travail n'est fait qu'une seule fois."),
 ("À retenir : factoriser une fois, résoudre autant de fois que nécessaire.", R("$A=LU$ : environ $\\dfrac{2}{3}n^3$ opérations, une fois", "$LY=B$, puis $UX=Y$ : environ $2n^2$ à chaque fois", "!Idéal pour plusieurs seconds membres"), "À retenir : on factorise une seule fois, puis chaque second membre ne coûte qu'une descente et une remontée.")]),
("anm-cholesky", "La factorisation de Cholesky", [
 ("Elle s’applique aux matrices symétriques définies positives, comme les matrices de covariance inversibles.", ch1, "La méthode de Cholesky demande deux conditions. La matrice doit être symétrique, et définie positive. C'est le cas des matrices de covariance inversibles, très utilisées en finance."),
 ("Une seule matrice suffit : $A=LL^T$, où $L$ est triangulaire inférieure.", T("Un exemple", (CA, "=", CL, CT), "~la deuxième matrice est la transposée de la première", "!$A=LL^T$", t=28), "Une seule matrice triangulaire suffit. A est égale à L, multipliée par la transposée de L. Voici un exemple."),
 ("On calcule $L$ colonne par colonne : une racine carrée sur la diagonale, puis des divisions.", ch3, "On calcule L colonne par colonne. Première colonne : la racine de 4 donne 2, puis on divise. Deuxième colonne : la racine de 9 donne 3. Troisième colonne : la racine de 4 donne 2. C'est terminé."),
 ("Cholesky demande deux fois moins de calculs que $LU$, et une seule matrice à garder.", ch4, "Cholesky demande deux fois moins de calculs que la factorisation L U, et une seule matrice à garder. Il n'y a pas besoin de pivotage. Et si une racine carrée est impossible, c'est que la matrice n'est pas définie positive."),
 ("À retenir : si $A$ est symétrique définie positive, on choisit Cholesky.", R("$A$ symétrique et définie positive", "$A=LL^T$,  avec $\\ell_{ii}>0$", "$LY=B$, puis $L^TX=Y$", "!Coût : environ $\\dfrac{1}{3}n^3$ opérations"), "À retenir : quand la matrice est symétrique définie positive, on choisit Cholesky. On résout ensuite avec une descente et une remontée.")]),
("anm-idee-iterative", "L’idée des méthodes itératives", [
 ("On part d’une approximation $X^{(0)}$ et on l’améliore étape après étape.", it1, "Une méthode itérative part d'un point quelconque. Un calcul simple donne un point meilleur. On recommence, et la suite de points s'approche de la solution."),
 ("On écrit $A=M-N$, avec $M$ facile à inverser. Le système devient $X=TX+C$.", T("De $AX=B$ à une suite", "$A=M-N$", "$MX=NX+B$", "$X=M^{-1}N\\,X+M^{-1}B$", "!$X^{(k+1)}=T\\,X^{(k)}+C$", "~avec  $T=M^{-1}N$  et  $C=M^{-1}B$", t=30), "On décompose la matrice A en M moins N, où M est facile à inverser. Le système prend alors une nouvelle forme, qui permet de calculer chaque approximation à partir de la précédente. T s'appelle la matrice d'itération."),
 ("L’erreur est multipliée par $T$ à chaque étape : si $T^k$ tend vers 0, elle disparaît.", it3, "Que devient l'erreur ? À chaque étape, elle est multipliée par la matrice T. Après k étapes, elle est multipliée par T puissance k. Si ces puissances tendent vers zéro, l'erreur disparaît."),
 ("Le choix de $M$ donne la méthode. On utilise la diagonale $D$ et les parties triangulaires $L$ et $U$.", T("Deux choix de $M$", (M(("4", "-1", "2"), ("3", "5", "-2"), ("1", "2", "6"), c={**{(i, i): OCRE for i in range(3)}, (1, 0): BLEU, (2, 0): BLEU, (2, 1): BLEU, (0, 1): VERT, (0, 2): VERT, (1, 2): VERT}), "$=D+L+U$"), "Jacobi :  $M=D$", "Gauss-Seidel :  $M=D+L$", t=28), "On découpe A en trois morceaux : la diagonale D, la partie inférieure L, et la partie supérieure U. Si M est la diagonale, on obtient Jacobi. Si M est D plus L, on obtient Gauss-Seidel. Attention, ce L et ce U ne sont pas ceux de la factorisation L U."),
 ("À retenir : une suite simple à calculer, qui doit converger vers la solution.", R("$X^{(k+1)}=T\\,X^{(k)}+C$", "$e^{(k)}=T^k\\,e^{(0)}$", "!Il faut vérifier la convergence."), "À retenir : on construit une suite d'approximations. Elle est facile à calculer, mais il faut vérifier qu'elle converge.")]),
("anm-jacobi", "La méthode de Jacobi", [
 ("Dans l’équation $i$, on isole l’inconnue $x_i$ : le coefficient diagonal passe au dénominateur.", ja1, "Première étape : dans chaque équation, on isole une inconnue. De la première équation, on tire x. De la deuxième, y. De la troisième, z."),
 ("On part de zéro. Chaque nouvelle valeur utilise seulement les anciennes.", Calc("Première itération", HJ[0], HJ[1], False, 0), "On part de zéro. On remplace dans les trois formules. On trouve 0 virgule 6, puis 2 virgule 27, puis moins 1 virgule 1. Toutes ces valeurs sont calculées à partir des anciennes."),
 ("On recommence avec les valeurs obtenues : l’approximation s’améliore.", Calc("Deuxième itération", HJ[1], HJ[2], False, 1), "On recommence avec les valeurs obtenues. On trouve 1 virgule 05, puis 2 virgule 23, puis moins 0 virgule 99. L'approximation s'améliore."),
 ("Après quelques itérations, l’erreur devient très petite.", ja4, "Itération après itération, l'erreur diminue régulièrement. Après 12 itérations, elle est déjà inférieure à un millionième."),
 ("À retenir : toutes les composantes sont calculées avec les anciennes valeurs.", R("$x_i^{(k+1)}=\\dfrac{1}{a_{ii}}\\left(b_i-\\sum_{j\\neq i}a_{ij}\\,x_j^{(k)}\\right)$", "$T_J=-D^{-1}(L+U)$", "!Composantes indépendantes : calcul parallèle facile", t=26), "À retenir : avec Jacobi, toutes les composantes sont calculées à partir des anciennes valeurs. On peut donc les calculer en même temps, sur plusieurs processeurs.")]),
("anm-gauss-seidel", "La méthode de Gauss-Seidel", [
 ("Une seule différence avec Jacobi : on utilise tout de suite les nouvelles valeurs déjà calculées.", gs1, "Gauss-Seidel change une seule chose. Pour calculer la deuxième composante, Jacobi utilise les anciennes valeurs. Gauss-Seidel utilise déjà la nouvelle valeur de x, qui est en général meilleure."),
 ("On reprend le même système. En vert, les valeurs nouvelles, utilisées aussitôt.", Calc("Première itération de Gauss-Seidel", HG[0], HG[1], True, 0), "Reprenons le même système. x vaut 0 virgule 6. Cette nouvelle valeur sert aussitôt pour calculer y : 2 virgule 33. Puis x et y servent pour calculer z : moins 0 virgule 99."),
 ("Avec deux inconnues, Gauss-Seidel avance en escalier d’une droite à l’autre.", gs3, "Avec deux inconnues, on peut dessiner les deux méthodes. En bleu, Jacobi change les deux composantes en même temps. En doré, Gauss-Seidel change une composante à la fois, et avance en escalier d'une droite à l'autre."),
 ("Sur cet exemple, Gauss-Seidel est nettement plus rapide que Jacobi.", gs4, f"Comparons les erreurs sur le système de trois équations. Pour une erreur inférieure à un millionième, il faut {int(np.argmax(EJ<1e-6))} itérations avec Jacobi, et {int(np.argmax(EG<1e-6))} avec Gauss-Seidel. C'est fréquent, mais ce n'est pas une règle générale."),
 ("À retenir : les nouvelles valeurs remplacent aussitôt les anciennes.", R("$x_i^{(k+1)}=\\dfrac{1}{a_{ii}}\\left(b_i-\\sum_{j<i}a_{ij}\\,x_j^{(k+1)}-\\sum_{j>i}a_{ij}\\,x_j^{(k)}\\right)$", "$T_{GS}=-(D+L)^{-1}U$", "!Un seul vecteur à garder en mémoire", t=25), "À retenir : avec Gauss-Seidel, les nouvelles valeurs remplacent aussitôt les anciennes. Un seul vecteur suffit en mémoire, mais le calcul parallèle est plus difficile.")]),
("anm-convergence", "La méthode converge-t-elle ?", [
 ("Une méthode itérative ne converge pas toujours : la suite peut s’éloigner de la solution.", cv1, "Attention : une méthode itérative ne converge pas toujours. À gauche, la suite s'approche de la solution. À droite, elle s'en éloigne à chaque étape."),
 ("Tout dépend du rayon spectral de $T$ : la plus grande valeur propre, en module.", cv2, "Tout dépend du rayon spectral de la matrice d'itération, c'est-à-dire de la plus grande de ses valeurs propres, en module. La méthode converge, quel que soit le point de départ, si et seulement si ce rayon est strictement inférieur à 1."),
 ("Un test simple : chaque coefficient diagonal est plus grand que la somme des autres de sa ligne.", cv3, "En pratique, on commence par un test simple : la dominance diagonale stricte. Ligne 1 : 10 est plus grand que 3. Ligne 2 : 11 est plus grand que 2. Ligne 3 : 10 est plus grand que 3. Les deux méthodes convergent donc."),
 ("Deux conditions suffisantes : si elles ne sont pas vérifiées, on calcule $\\rho(T)$.", Tab("Quand la convergence est-elle garantie ?", ("Matrice $A$", "Jacobi", "Gauss-Seidel"), ("diagonale strictement dominante", "converge", "converge"), ("symétrique définie positive", "pas de garantie", "converge"), ("autre cas", "étudier $\\rho(T_J)$", "étudier $\\rho(T_{GS})$")), "Si la diagonale est strictement dominante, Jacobi et Gauss-Seidel convergent. Si la matrice est symétrique définie positive, Gauss-Seidel converge, mais Jacobi n'est pas garantie. Dans les autres cas, il faut étudier le rayon spectral."),
 ("À retenir : le rayon spectral décide, la dominance diagonale suffit.", R("Convergence $\\Leftrightarrow\\ \\rho(T)<1$", "Diagonale strictement dominante $\\Rightarrow$ convergence", "Plus $\\rho(T)$ est petit, plus c’est rapide.", "!Toujours vérifier avant de lancer le calcul"), "À retenir : la méthode converge si et seulement si le rayon spectral est inférieur à 1. Plus il est petit, plus la convergence est rapide.")]),
("anm-arret", "Quand arrêter les itérations ?", [
 ("On ne connaît pas la solution exacte : on surveille l’écart entre deux approximations successives.", ar1, "Comment savoir quand s'arrêter, puisque la solution exacte est inconnue ? On regarde l'écart entre deux approximations successives. Quand les points se resserrent, on est en général proche de la solution."),
 ("On fixe une tolérance $\\varepsilon$, par exemple $10^{-6}$, et on choisit un critère.", T("Trois critères possibles", "$\\|X^{(k+1)}-X^{(k)}\\|_\\infty<\\varepsilon$", "~écart entre deux approximations", "$\\|X^{(k+1)}-X^{(k)}\\|_\\infty<\\varepsilon\\,\\|X^{(k)}\\|_\\infty$", "~écart relatif à la taille de la solution", "$\\|B-AX^{(k)}\\|_\\infty<\\varepsilon$", "~résidu : le système est-il presque vérifié ?", t=28), "On fixe une tolérance, notée epsilon. On peut contrôler l'écart entre deux approximations, cet écart comparé à la taille de la solution, ou encore le résidu, qui indique si le système est presque vérifié."),
 ("On prévoit aussi un nombre maximal d’itérations, au cas où la méthode ne converge pas.", T("L’algorithme", "Choisir $X^{(0)}$, $\\varepsilon$ et $N_{max}$", "Calculer $X^{(k+1)}$", "Si le critère est vérifié : arrêter", "Si $k=N_{max}$ : arrêter et prévenir", "~sinon, recommencer", t=27), "L'algorithme est court. On choisit un point de départ, une tolérance, et un nombre maximal d'itérations. On calcule, on teste le critère, et on recommence si nécessaire. Le nombre maximal évite une boucle sans fin."),
 ("Jacobi et Gauss-Seidel en un coup d’œil.", Tab("Jacobi ou Gauss-Seidel ?", ("", "Jacobi", "Gauss-Seidel"), ("Valeurs utilisées", "anciennes", "nouvelles dès que possible"), ("Vitesse", "souvent plus lente", "souvent plus rapide"), ("Mémoire", "deux vecteurs", "un seul vecteur"), ("Calcul parallèle", "facile", "plus difficile")), "Pour choisir, comparons. Gauss-Seidel est souvent plus rapide et demande moins de mémoire. Jacobi est plus facile à répartir sur plusieurs processeurs."),
 ("À retenir : une tolérance, un nombre maximal d’itérations, puis on contrôle le résidu.", R("Une tolérance $\\varepsilon$ adaptée au problème", "Un nombre maximal d’itérations", "!À la fin, on contrôle le résidu $B-AX$."), "À retenir : on fixe une tolérance et un nombre maximal d'itérations. Et à la fin, on contrôle toujours le résidu. À vous de pratiquer dans l'atelier de programmation.")]),
]
for v_ in ANM: notions.TOUT[v_[0]] = v_
S_ = [v_[0] for v_ in ANM]
notions.PLAN["anm"] = [("Problèmes de grande dimension en finance et en actuariat", S_[:4]), ("Méthodes directes", S_[4:9]), ("Méthodes itératives", S_[9:])]
