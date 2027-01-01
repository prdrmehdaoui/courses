"""Toutes les notions des fiches de synthèse, une vidéo par notion."""
from dessin import *
import dessin
OCRE = "#94691c"

# ------------------------------------------------------------ mise en page
class M:                                   # matrice (parenthèses) ou déterminant (barres)
    def __init__(s, *rows, barres=False, c=None): s.r, s.b, s.c = rows, barres, c or {}
def Det(*r, c=None): return M(*r, barres=True, c=c)
_l = {}
class K(str):                             # morceau de ligne en couleur
    def __new__(k, s, c): o = str.__new__(k, s); o.c = c; return o
def larg(g, txt, t, f=TXT):
    if (txt, t, id(f)) not in _l:
        o = g.fig.text(0, 0, txt); o.set_fontproperties(_fp(f, t)); b = o.get_window_extent(g.fig.canvas.get_renderer()); o.remove()
        _l[txt, t, id(f)] = b.width / 1.5
    return _l[txt, t, id(f)]
from dessin import _fp
def m_dim(g, m, t):
    cw = max(larg(g, f"${x}$", t) for r in m.r for x in r) + 26; return cw, cw * len(m.r[0]) + 22, 2.05 * t * len(m.r) + 8
def mat(g, x, y, m, t=24, c=ENCRE, a=1):
    cw, w, h = m_dim(g, m, t)
    if a <= 0: return w
    if m.b:
        for xx in (x + 4, x + w - 4): g.bg.plot([xx, xx], [y - h / 2, y + h / 2], c=c, lw=2.4, alpha=a)
    else:
        th = np.linspace(-1, 1, 40)
        for xx, sg in ((x + 2, 1), (x + w - 2, -1)): g.bg.plot(xx + sg * 11 * th**2, y + th * h / 2, c=c, lw=2.4, alpha=a, solid_capstyle="round")
    for i, r in enumerate(m.r):
        for j, v in enumerate(r): g.t(x + 11 + cw * (j + .5), y + h / 2 - 4 - 2.05 * t * (i + .5), f"${v}$", t, m.c.get((i, j), c), a=a, ha="center")
    return w
def en_ligne(g, x, y, its, t, c, a, centre):
    ws = [m_dim(g, i, t)[1] if isinstance(i, M) else larg(g, i, t) for i in its]; tot = sum(ws) + 12 * (len(its) - 1)
    if centre: x -= tot / 2
    for i, w in zip(its, ws):
        mat(g, x, y, i, t, c, a) if isinstance(i, M) else g.t(x, y, i, t, getattr(i, "c", c), a=a); x += w + 12
    return tot
def poids(l):
    if isinstance(l, tuple): return max([poids(i) for i in l if isinstance(i, str)] + [.55 + .72 * len(i.r) for i in l if isinstance(i, M)])
    return 1.75 if any(k in l for k in ("dfrac", r"\int", r"\lim")) else 1.0
def moment(i, n): d = .88 / n; return i * d, i * d + min(.12, d)
def lignes(g, p, ls, x, haut, bas, t, centre=False, xmax=1240):
    w = [poids(l[1:] if isinstance(l, str) and l[0] in "!~" else l) for l in ls]; u = min((haut - bas) / sum(w), 74); y = haut - ((haut - bas) - u * sum(w)) / 2 * (1 if centre else .35)
    for i, (l, wi) in enumerate(zip(ls, w)):
        a = round(part(p, *moment(i, len(ls))), 1); y -= u * wi / 2; c, tt = ENCRE, t
        if isinstance(l, str) and l[0] == "!":
            l = l[1:]; c = VERT; lg = larg(g, l, t); h = min(u * wi * .92, 54 if wi < 1.5 else 104)
            g.cadre((x - lg / 2 if centre else x) - 18 * centre, y - h / 2, lg + 36, h, VERT, a); xx = x if centre else x + 18
        elif isinstance(l, str) and l[0] == "~": l = l[1:]; c, tt, xx = "#5c6f82", t - 4, x
        else: xx = x
        en_ligne(g, xx, y, l if isinstance(l, tuple) else (l,), tt, c, a, centre); y -= u * wi / 2
def cle(n, p): return tuple(round(part(p, *moment(i, n)), 1) for i in range(n))
class T:                                   # tableau pleine largeur, lignes successives
    def __init__(s, titre, *ls, t=25): s.titre, s.ls, s.t = titre, ls, t
    def cle(s, p): return cle(len(s.ls), p)
    def __call__(s, g, p):
        g.cadre(60, 128, 1160, 492, "#dfe7ef"); g.t(640, 580, s.titre, 24, NAVY, GRAS, ha="center"); lignes(g, p, s.ls, 640, 545, 140, s.t, True)
class R:                                   # à retenir
    def __init__(s, *ls, t=24): s.ls, s.t = ls, t
    def cle(s, p): return cle(len(s.ls), p)
    def __call__(s, g, p):
        g.cadre(110, 135, 1060, 480, OR, 1, "#fffaf0"); g.t(640, 568, "À retenir", 27, OCRE, GRAS, ha="center"); lignes(g, p, s.ls, 640, 530, 150, s.t, True)
class GT:                                  # graphique à gauche, lignes à droite
    def __init__(s, graphe, titre, *ls, t=21): s.gr, s.titre, s.ls, s.t = graphe, titre, ls, t
    def __call__(s, g, p): s.gr(g, p); g.t(X, 580, s.titre, 21, NAVY, GRAS); lignes(g, p, s.ls, X, 545, 135, s.t)
class Grille:                              # tableau 3 x 3 de formules
    def __init__(s, titre, cel): s.titre, s.cel = titre, cel
    def cle(s, p): return cle(len(s.cel), p)
    def __call__(s, g, p):
        g.t(640, 612, s.titre, 22, NAVY, GRAS, ha="center")
        for i, (a_, b) in enumerate(s.cel):
            x, y = 50 + 400 * (i % 3), 432 - 156 * (i // 3); a = round(part(p, *moment(i, len(s.cel))), 1); g.cadre(x, y, 380, 144, (BLEU, VERT, OR)[i % 3], a)
            g.t(x + 105, y + 72, a_, 25, a=a, ha="center"); g.t(x + 190, y + 72, r"$\rightarrow$", 24, GRIS, a=a, ha="center"); g.t(x + 280, y + 72, b, 25, VERT, a=a, ha="center")

# ------------------------------------------------------------ graphiques
def g_conv(sg):
    def d(g, p):
        g.graphe((-2.6, 2.6), (-1, 5)); f = (lambda x: .8 * x * x + .2) if sg > 0 else (lambda x: 4.2 - .8 * x * x); g.courbe(f, -2.2, 2.2)
        a = -1.9 + .6 * lisse(p); b = 1.2 + .7 * lisse(p); g.ax.plot([a, b], [f(a), f(b)], c=OR, lw=4); g.pt(a, f(a)); g.pt(b, f(b))
    return d
def g_infl(g, p):
    g.graphe((-2.6, 2.6), (-3.6, 3.6)); g.courbe(cb, -2.12, 0, min(p * 2, 1), ROUGE); g.courbe(cb, 0, 2.12, max(min(p * 2 - 1, 1), 0), VERT); a = part(p, .5, .6); g.pt(0, 0, a=a)
    g.lab(-1.5, 2.75, "concave", ROUGE, 18, part(p, .2, .4), "center"); g.lab(1.35, -2.75, "convexe", VERT, 18, part(p, .7, .9), "center")
def g_final(g, p): g.graphe((-1.2, 5.2), (-2, 5)); g.courbe(q, -.4, 4.4, lisse(p)); a = part(p, .5, .7); g.pt(2, -1, ROUGE, a=a); g.lab(2, -1.55, "minimum", ROUGE, 17, a, "center"); g.pt(1, 0, a=part(p, .3, .4)); g.pt(3, 0, a=part(p, .75, .85)); g.pt(0, 3, a=part(p, .1, .2))
def g_famille(g, p):
    g.graphe((-3, 3), (-2.6, 5)); 
    for i, k in enumerate((0, 1, 2, -1, -2)): 
        a = part(p, .15 * i, .15 * i + .15)
        if a: x = np.linspace(-2.6, 2.6, 200); y = x * x / 2 + k; y[y > 4.8] = np.nan; g.ax.plot(x, y, c=BLEU if k == 0 else OR, lw=4 if k == 0 else 2.5, alpha=a)
def g_chasles(g, p):
    g.graphe((-.6, 5.4), (-1, 5), grad=False); f = lambda x: 1.4 + .9 * np.sin(1.1 * x) + .28 * x
    for a, b, c, k in ((.7, 2.6, BLEU, 0), (2.6, 4.7, OR, .4)):
        e = part(p, k, k + .4); x = np.linspace(a, a + (b - a) * e, 100)
        if e: g.ax.fill_between(x, f(x), color=c, alpha=.4, lw=0)
    g.courbe(f, .1, 5.1)
    for x, s in ((.7, "a"), (2.6, "c"), (4.7, "b")): g.tirets([x, x], [0, f(x)]); g.lab(x, -.42, f"${s}$", taille=22, ha="center")
def g_alg(g, p):                            # aire signée
    in_g(g, 1)
TH = np.linspace(0, 2 * np.pi, 300)
def g_disque(demi):
    def d(g, p):
        g.graphe((-3.2, 3.2), (-2.6, 2.6)); e = part(p, 0, .5); r = 2 * e
        if demi:
            a = part(p, .4, .7); g.ax.fill(2 * np.cos(TH), 2 * np.sin(TH), color=BLEU, alpha=.18 * (1 - .75 * a)); th = TH[:150]; g.ax.fill(2 * np.cos(th), 2 * np.sin(th), color=VERT, alpha=.45 * a)
            g.ax.plot(2 * np.cos(TH), 2 * np.sin(TH), c=GRIS, lw=1.5); g.ax.plot(2 * np.cos(th), 2 * np.sin(th), c=VERT, lw=4, alpha=a); g.ax.plot([-2, 2], [0, 0], c=VERT, lw=4, alpha=a)
        else: g.ax.fill(r * np.cos(TH), r * np.sin(TH), color=BLEU, alpha=.3); g.ax.plot(r * np.cos(TH), r * np.sin(TH), c=BLEU, lw=4); g.pt(0, 0, NAVY, r=8)
        g.ax.set_aspect("equal")
    return d
def g_chemins(noms):
    def d(g, p):
        g.graphe((-2.6, 2.6), (-2.1, 2.1), grad=False); e = 1 - .93 * lisse(p); s = np.linspace(2, 2 * e, 80)
        L = ((s, 0 * s, BLEU, "$y=0$", (1.7, -.3)), (s * .9, s * .9, OR, "$y=x$", (.75, 1.45)), (-s, -(s**2) * .4, VERT, "", (0, 0)), (0 * s, s * .9, ROUGE, "$x=0$", (.12, 1.5)), (-s * .8, s * .8 + .3 * np.sin(3 * s) * s / 2, NAVY, "", (0, 0)))
        for x, y, c, n, z in (L[:2] if noms else L):
            g.ax.plot(x, y, c=c, lw=3.5); g.ax.plot(x[-1], y[-1], "o", ms=11, c=c)
            if n: g.lab(*z, n, c if c != OR else OCRE, 18)
        g.pt(0, 0, NAVY, False, r=14)
    return d
def g_pol(g, p):
    g.graphe((-1.4, 3.2), (-.9, 2.7), grad=False); th = .3 + .6 * lisse(p); r = 2.4; x, y = r * np.cos(th), r * np.sin(th)
    g.ax.plot([0, x], [0, y], c=OR, lw=4); g.tirets([x, x], [0, y]); g.tirets([0, x], [y, y]); g.pt(x, y, BLEU); t = np.linspace(0, th, 40); g.ax.plot(.6 * np.cos(t), .6 * np.sin(t), c=VERT, lw=3)
    g.lab(.72 * np.cos(th / 2), .72 * np.sin(th / 2), r"$\theta$", VERT, 22); g.lab(x / 2 - .12, y / 2 + .2, "$r$", OCRE, 24, ha="right"); g.lab(x, -.25, "$x$", taille=20, ha="center"); g.lab(-.15, y, "$y$", taille=20, ha="right")
def surf(f, zl, pt=None, coupe=False, tourne=True, coul="Blues", lim=2):
    def d(g, p):
        g.cadre(40, 128, 660, 492, "#dfe7ef"); a = g.fig.add_axes([44 / 1280, 134 / 720, 652 / 1280, 480 / 720], projection="3d", computed_zorder=False); a.patch.set_alpha(0)
        x = np.linspace(-lim, lim, 25); xx, yy = np.meshgrid(x, x); a.plot_surface(xx, yy, f(xx, yy), cmap=coul, alpha=.72, lw=.3, edgecolor="#ffffff", vmin=zl[0] - (zl[1] - zl[0]) * .6, zorder=1)
        a.view_init(24, -60 + (28 * lisse(p) if tourne else 0)); a.set_zlim(*zl); a.set_xlabel("x", fontsize=15); a.set_ylabel("y", fontsize=15); a.set_xticklabels([]); a.set_yticklabels([]); a.set_zticklabels([]); a.set_box_aspect((1, 1, .75), zoom=1.12)
        if pt is not None: a.plot([pt[0]], [pt[1]], [f(*pt)], "o", ms=13, c=ROUGE, zorder=5)
        if coupe: 
            y0 = -.6; a.plot(x, 0 * x + y0, f(x, 0 * x + y0), c=ROUGE, lw=5, zorder=5); t = -1.7 + 3.2 * lisse(p); a.plot([t], [y0], [f(t, y0)], "o", ms=13, c=NAVY, zorder=6)
        g.ax = a
    return d
bol = lambda x, y: x**2 + y**2
dome = lambda x, y: 8 - x**2 - y**2
selle = lambda x, y: x**2 - y**2
def g_contrainte(g, p):
    g.graphe((-1.2, 12), (-1.2, 11.5), xt=(5, 10), yt=(5, 10)); x = np.linspace(.8, 11.4, 300)
    k = 6 + 19 * lisse(p)
    for v, c, w, al in ((9, GRIS, 1.6, .6), (16, GRIS, 1.6, .6), (36, GRIS, 1.6, .6), (k, OR, 4, 1)): y = v / x; y[y > 11] = np.nan; g.ax.plot(x, y, c=c, lw=w, alpha=al)
    g.ax.plot([0, 10], [10, 0], c=BLEU, lw=4); g.pt(5, 5, ROUGE, a=part(p, .85, 1)); g.lab(6.9, 4.6, "$x+y=10$", BLEU, 18, boite=True); g.lab(6.4, 8.3, f"$xy={nb(k, 0)}$", OCRE, 20)
def g_parab(g, p): g.graphe((-1.2, 11.5), (-4, 30), xt=(5, 10), yt=(10, 20)); F = lambda x: 10 * x - x * x; g.courbe(F, 0, 10, part(p, 0, .6)); a = part(p, .6, .8); g.tirets([5, 5, 0], [0, 25, 25], a=a); g.pt(5, 25, ROUGE, a=a); g.lab(5, 27.6, "maximum", ROUGE, 18, a, "center")
def g_droites(g, p):
    g.graphe((-1.2, 5), (-1.2, 5.4)); g.courbe(lambda x: 5 - 2 * x, 0, 2.9, part(p, 0, .35)); g.courbe(lambda x: (7 - x) / 3, -1, 4.6, part(p, .3, .65), OR); a = part(p, .65, .8); g.tirets([1.6, 1.6, 0], [0, 1.8, 1.8], a=a); g.pt(1.6, 1.8, ROUGE, a=a)
    g.lab(.75, 4.4, "$2x+y=5$", BLEU, 18, part(p, .2, .35)); g.lab(3.1, 1.95, "$x+3y=7$", OCRE, 18, part(p, .5, .65))
def g_echelle(g, p):
    g.cadre(40, 128, 660, 492, "#dfe7ef"); e = lisse(p); g.t(370, 590, "On double toutes les quantités", 18, "#5c6f82", ha="center")
    for i, (h, n, c) in enumerate(((1, "avant", GRIS), (2**.5, "$k=0{,}5$", ROUGE), (2, "$k=1$", BLEU), (2**1.5, "$k=1{,}5$", VERT))):
        H = 120 * (1 + (h - 1) * e); x = 90 + 150 * i; g.bg.add_patch(Rectangle((x, 195), 100, H, color=c, lw=0)); g.t(x + 50, 168, n, 17, ha="center"); g.t(x + 50, 195 + H + 20, f"$\\times\\,{nb(1 + (h - 1) * e)}$" if i else "$1$", 17, c, ha="center")
def g_arbre(g, p):
    N = {"f": (370, 540, "$f$"), "x": (210, 390, "$f_x$"), "y": (530, 390, "$f_y$"), "xx": (125, 230, "$f_{xx}$"), "xy": (290, 230, "$f_{xy}$"), "yx": (450, 230, "$f_{yx}$"), "yy": (615, 230, "$f_{yy}$")}
    g.cadre(40, 128, 660, 492, "#dfe7ef")
    for i, (a, b) in enumerate((("f", "x"), ("f", "y"), ("x", "xx"), ("x", "xy"), ("y", "yx"), ("y", "yy"))):
        al = part(p, .12 * i, .12 * i + .12); u, v = N[a], N[b]
        if al: g.bg.plot([u[0], v[0]], [u[1] - 28, v[1] + 30], c=(BLEU, OR)[b[-1] == "y"], lw=3, alpha=al)
        g.t((u[0] + v[0]) / 2 + (-22 if v[0] < u[0] else 22), (u[1] + v[1]) / 2 + 8, f"${b[-1]}$", 18, (BLEU, OCRE)[b[-1] == "y"], a=al, ha="center"); g.t(v[0], v[1], v[2], 28, NAVY if len(b) == 1 else (VERT if b in ("xy", "yx") else NAVY), a=al, ha="center")
    g.t(*N["f"][:2], "$f$", 32, NAVY, ha="center"); g.cadre(245, 193, 250, 74, VERT, part(p, .8, 1), "none")

# ------------------------------------------------------------ schémas
def machine2(g, p):
    for x, n, c in ((330, "$g$", BLEU), (760, "$f$", VERT)): g.cadre(x, 310, 170, 150, c); g.t(x + 85, 385, n, 44, c, ha="center")
    for x0, x1 in ((190, 320), (510, 750), (940, 1040)): g.bg.annotate("", (x1, 385), (x0, 385), arrowprops=dict(arrowstyle="-|>", color=OR, lw=4, mutation_scale=26))
    g.t(140, 385, "$x$", 40, ha="center"); g.t(630, 430, "$g(x)$", 32, BLEU, a=part(p, .3, .5), ha="center"); g.t(1130, 385, "$f(g(x))$", 34, VERT, a=part(p, .7, .9), ha="center")
    g.t(640, 560, r"$(f\circ g)(x)=f(g(x))$", 36, NAVY, ha="center"); g.t(415, 260, "d’abord $g$", 19, "#5c6f82", a=part(p, .2, .4), ha="center"); g.t(845, 260, "puis $f$", 19, "#5c6f82", a=part(p, .6, .8), ha="center")
def arbre_int(n):
    def d(g, p):
        for i, (qn, rep, c) in enumerate((("Une fonction simple du tableau ?", "primitive directe", BLEU), ("Un produit de deux natures différentes ?", "intégration par parties (ALPES)", OCRE), (r"Une forme $\varphi\,'(x)\,f(\varphi(x))$ ?", "changement de variable", VERT))):
            y = 505 - 150 * i; a = 1 if i < n else (part(p, 0, .3) if i == n else 0); b = 1 if i < n else (part(p, .4, .7) if i == n else 0)
            g.cadre(60, y, 580, 100, c, a); g.t(350, y + 50, qn, 20, a=a, ha="center"); g.t(700, y + 68, "oui", 16, "#5c6f82", a=b, ha="center")
            if b: g.bg.annotate("", (765, y + 50), (645, y + 50), arrowprops=dict(arrowstyle="-|>", color=c, lw=3, mutation_scale=22, alpha=b))
            g.cadre(775, y, 450, 100, c, b, "#fffaf0"); g.t(1000, y + 50, rep, 19, c, GRAS, b, ha="center")
            if i and a: g.bg.annotate("", (350, y + 103), (350, y + 147), arrowprops=dict(arrowstyle="-|>", color=GRIS, lw=2.5, alpha=a)); g.t(385, y + 125, "non", 15, "#5c6f82", a=a)
    return d
def lire_aij(g, p):
    g.t(640, 590, "Une matrice : des lignes et des colonnes", 24, NAVY, GRAS, ha="center"); a, b = part(p, .15, .35), part(p, .4, .6); m = M("123", "456", "789"); cw, w, h = m_dim(g, m, 42); x, y = 180, 360
    if a: g.bg.add_patch(Rectangle((x + 6, y - 43), w - 12, 86, color=BLEU, alpha=.18 * a, lw=0))
    if b: g.bg.add_patch(Rectangle((x + 11 + 2 * cw, y - h / 2), cw, h, color=OR, alpha=.25 * b, lw=0))
    mat(g, x, y, M("123", "456", "789", c={(1, 2): ROUGE} if p > .6 else {}), 42); g.t(640, 460, "ligne $i=2$", 25, BLEU, a=a); g.t(640, 390, "colonne $j=3$", 25, OCRE, a=b); c = part(p, .65, .85); g.cadre(630, 240, 270, 90, ROUGE, c); g.t(765, 285, "$a_{23}=6$", 34, ROUGE, a=c, ha="center"); g.t(x + w / 2, 190, "dimension $3\\times 3$", 19, "#5c6f82", ha="center")
def produit(g, p):
    A, B, C = ((1, 2), (2, 1)), ((1, 3), (0, 2)), ((1, 7), (2, 8)); k = min(int(p * 4.4), 4); fin = k == 4; i, j = divmod(min(k, 3), 2); hl = {} if fin else 1
    ca_ = {(i, 0): ROUGE, (i, 1): ROUGE} if not fin else {}; cb_ = {(0, j): BLEU, (1, j): BLEU} if not fin else {}
    vis = 4 if fin else k + (p * 4.4 - k > .55); r = [["?" if 2 * a + b >= vis else C[a][b] for b in (0, 1)] for a in (0, 1)]
    g.t(640, 590, "Chaque ligne de $A$ par chaque colonne de $B$", 24, NAVY, GRAS, ha="center")
    en_ligne(g, 640, 420, (M(*A, c=ca_), r"$\times$", M(*B, c=cb_), "$=$", M(*r, c={(a, b): VERT for a in (0, 1) for b in (0, 1) if 2 * a + b < vis})), 38, ENCRE, 1, True)
    if fin: g.t(640, 230, "Les quatre éléments sont calculés.", 23, VERT, ha="center")
    else: g.t(640, 230, f"${A[i][0]}\\times {B[0][j]}+{A[i][1]}\\times {B[1][j]}={C[i][j]}$", 34, OCRE, ha="center")
def transpo(g, p):
    g.t(640, 590, "Les lignes deviennent des colonnes", 24, NAVY, GRAS, ha="center"); c = {(0, j): BLEU for j in range(3)} | {(1, j): OCRE for j in range(3)}
    w = mat(g, 180, 380, M("123", "456", c=c), 40); g.t(180 + w / 2, 230, "$A$ : dimension $2\\times 3$", 20, "#5c6f82", ha="center"); x0, yt, xb, yb = 750, 380, 180, 380; m = M("14", "25", "36"); cw, W, H = m_dim(g, m, 40); cwa, _, h = m_dim(g, M("123", "456"), 40)
    for i in (0, 1):
        for j in range(3):
            e = part(p, .1 + .3 * i, .5 + .3 * i); xs, ys = xb + 11 + cwa * (j + .5), yb + h / 2 - 4 - 82 * (i + .5); xe, ye = x0 + 11 + cw * (i + .5), yt + H / 2 - 4 - 82 * (j + .5)
            if e: g.t(xs + (xe - xs) * e, ys + (ye - ys) * e, f"${3*i+j+1}$", 40, (BLEU, OCRE)[i], ha="center")
    th = np.linspace(-1, 1, 40)
    for xx, sg in ((x0 + 2, 1), (x0 + W - 2, -1)): g.bg.plot(xx + sg * 11 * th**2, yt + th * H / 2, c=ENCRE, lw=2.4)
    g.t(x0 + W / 2, 220, "$A^T$ : dimension $3\\times 2$", 20, "#5c6f82", ha="center"); g.t(600, 380, r"$\rightarrow$", 40, GRIS, ha="center")
S3 = ((1, 2, 3), (0, 1, 4), (5, 6, 0))
def sarrus(g, p):
    g.t(640, 600, "Ordre 3 : la règle de Sarrus", 24, NAVY, GRAS, ha="center"); X0, dx, Y0, dy = 330, 150, 525, 85; pos = lambda i, j: (X0 + dx * j, Y0 - dy * i)
    for n in range(6):
        e = part(p, .15 + .1 * n, .25 + .1 * n)
        if e:
            j = n % 3; pts = [pos(i, j + i) for i in range(3)] if n < 3 else [pos(2 - i, j + i) for i in range(3)]; (x0, y0), (x1, y1) = pts[0], pts[2]; g.bg.plot([x0 - 25, x0 - 25 + (x1 - x0 + 50) * e], [y0 + (14 if n < 3 else -14), y0 + (14 if n < 3 else -14) + (y1 - y0 - (28 if n < 3 else -28)) * e], c=VERT if n < 3 else ROUGE, lw=6, alpha=.35, solid_capstyle="round")
    for i in range(3):
        for j in range(5): g.t(*pos(i, j), f"${S3[i][j % 3]}$", 34, ENCRE if j < 3 else GRIS, a=1 if j < 3 else part(p, 0, .15), ha="center")
    for x in (X0 - 60, X0 + 2 * dx + 60): g.bg.plot([x, x], [Y0 - 2 * dy - 38, Y0 + 38], c=ENCRE, lw=2.4)
    g.t(640, 262, r"$+\,(1{\times}1{\times}0)+(2{\times}4{\times}5)+(3{\times}0{\times}6)=40$", 24, VERT, a=part(p, .4, .5), ha="center"); g.t(640, 208, r"$-\,(5{\times}1{\times}3)-(6{\times}4{\times}1)-(0{\times}0{\times}2)=-39$", 24, ROUGE, a=part(p, .75, .85), ha="center"); g.t(640, 148, r"$\det(A)=40-39=1$", 28, NAVY, a=part(p, .88, 1), ha="center")
def cofac(g, p):
    g.t(640, 600, "On développe selon la première ligne", 24, NAVY, GRAS, ha="center"); k = min(int(p * 3.6), 3)
    for n in range(3):
        x0 = 100 + 400 * n; a = 1 if n < k else (part(p * 3.6 - k, 0, .3) if n == k else 0); X0, dx, Y0, dy = x0 + 60, 95, 510, 72; c = (VERT, ROUGE, VERT)[n]
        if not a: continue
        g.bg.add_patch(Rectangle((X0 - 40, Y0 - 32), 2 * dx + 80, 64, color=GRIS, alpha=.22 * a, lw=0)); g.bg.add_patch(Rectangle((X0 + dx * n - 38, Y0 - 2 * dy - 32), 76, 2 * dy + 64, color=GRIS, alpha=.22 * a, lw=0))
        for i in range(3):
            for j in range(3): g.t(X0 + dx * j, Y0 - dy * i, f"${S3[i][j]}$", 28, c if (i, j) == (0, n) else (GRIS if i == 0 or j == n else NAVY), a=a, ha="center")
        g.t(x0 + 155, 290, ("$+1\\times(0-24)$", "$-2\\times(0-20)$", "$+3\\times(0-5)$")[n], 23, c, a=a, ha="center"); g.t(x0 + 155, 240, ("$=-24$", "$=+40$", "$=-15$")[n], 25, c, a=a, ha="center")
    g.t(640, 165, r"$\det(A)=-24+40-15=1$", 29, NAVY, a=part(p, .86, 1), ha="center")

F0 = r"\dfrac{0}{0}"
N3 = "$\\nabla f(x,y)=$"
def E(l): return dict((k, v) for k, v in l)

NOUVEAUX = [
("composee", "La fonction composée", [
 ("Composer deux fonctions, c’est les enchaîner : on applique d’abord $g$, puis on applique $f$ au résultat.", machine2),
 ("Exemple : $g$ ajoute $1$, $f$ élève au carré. L’ordre compte : $f$ rond $g$ et $g$ rond $f$ sont différentes.", T("Exemple", "$g(x)=x+1$     et     $f(x)=x^2$", r"$(f\circ g)(x)=f(x+1)=(x+1)^2$", r"$(g\circ f)(x)=g(x^2)=x^2+1$", r"!En général,  $f\circ g\neq g\circ f$")),
 ("Pour le domaine, il faut deux conditions : $x$ est dans le domaine de $g$, et $g(x)$ est dans le domaine de $f$.", T("Domaine de la composée", r"$D_{f\circ g}=\{x\in D_g\;|\;g(x)\in D_f\}$", r"Exemple :  $f(x)=\sqrt{x}$   et   $g(x)=x-3$", r"$g(x)\geq 0$   donc   $x\geq 3$", r"!$D_{f\circ g}=[3\,,{+\infty}[$")),
 ("À retenir : la fonction écrite à droite agit en premier.", R(r"$(f\circ g)(x)=f(g(x))$", "On applique d’abord $g$, puis $f$.", "Vérifier que $g(x)$ appartient au domaine de $f$."))]),
("formes-indeterminees", "Lever une forme indéterminée", [
 ("Certaines limites ne se lisent pas directement. Ce sont les formes indéterminées : il faut transformer l’expression avant de conclure.", T("Les formes indéterminées", r"$\dfrac{0}{0}$        $\dfrac{\infty}{\infty}$        $\infty-\infty$        $0\times\infty$        $1^{\infty}$", "On transforme l’expression, puis on calcule.", t=30)),
 ("Fraction rationnelle à l’infini : on compare les degrés. À degrés égaux, la limite est le rapport des coefficients dominants.", T("Fraction rationnelle à l’infini", r"$\lim_{x\to\infty}\,\dfrac{3x^2+1}{2x^2-5}=\dfrac{3}{2}$", "degré du haut plus petit : la limite est $0$", "degrés égaux : rapport des coefficients dominants", "degré du haut plus grand : étudier les termes dominants")),
 ("Zéro sur zéro : on factorise, puis on simplifie le facteur commun.", T("Factoriser", r"$\lim_{x\to 2}\,\dfrac{x^2-4}{x-2}=\lim_{x\to 2}\,\dfrac{(x-2)(x+2)}{x-2}$", r"!$\lim_{x\to 2}\,(x+2)=4$")),
 ("Avec des racines : on multiplie par l’expression conjuguée, puis on divise par $x$.", T("Multiplier par le conjugué", r"$\lim_{x\to +\infty}\,(\sqrt{x^2+3x}-x)$", r"$=\lim_{x\to +\infty}\,\dfrac{3x}{\sqrt{x^2+3x}+x}$", r"!$=\dfrac{3}{2}$")),
 ("Règle de L’Hôpital : pour zéro sur zéro ou infini sur infini, on dérive séparément le haut et le bas.", T("Règle de L’Hôpital", r"$\lim_{x\to a}\,\dfrac{f(x)}{g(x)}=\lim_{x\to a}\,\dfrac{f\,'(x)}{g\,'(x)}$", r"$\lim_{x\to 0}\,\dfrac{e^x-1}{x}=\lim_{x\to 0}\,\dfrac{e^x}{1}$", "!$=1$")),
 ("À retenir : on reconnaît la forme, on choisit la technique, puis on conclut.", R("Fraction à l’infini : comparer les degrés.", r"$\dfrac{0}{0}$ : factoriser, ou règle de L’Hôpital.", "Racines : expression conjuguée."))]),
("regles-derivation", "Les règles de dérivation", [
 ("Voici les dérivées usuelles à connaître par cœur.", Grille("Dérivées usuelles", (("$c$", "$0$"), ("$x^n$", "$n\\,x^{n-1}$"), (r"$\dfrac{1}{x}$", r"$-\dfrac{1}{x^2}$"), (r"$\sqrt{x}$", r"$\dfrac{1}{2\sqrt{x}}$"), ("$e^x$", "$e^x$"), (r"$\ln x$", r"$\dfrac{1}{x}$"), (r"$\sin x$", r"$\cos x$"), (r"$\cos x$", r"$-\sin x$"), (r"$\tan x$", r"$\dfrac{1}{\cos^2 x}$")))),
 ("Pour une somme, on dérive chaque terme. Pour un produit et un quotient, il faut appliquer ces deux formules.", T("Opérations", "$(u+v)'=u'+v'$          $(ku)'=k\\,u'$", "$(uv)'=u'v+uv'$", r"$\left(\dfrac{u}{v}\right)'=\dfrac{u'v-uv'}{v^2}$", t=28)),
 ("Exemple de produit : $x$ fois exponentielle de $x$.", T("Exemple : un produit", "$f(x)=x\\,e^x$", "$u=x$,   $u'=1$          $v=e^x$,   $v'=e^x$", "$f\\,'(x)=1\\times e^x+x\\,e^x$", "!$f\\,'(x)=(1+x)\\,e^x$")),
 ("Fonction composée : on dérive l’extérieur, puis on multiplie par la dérivée de l’intérieur.", T("Exemple : une composée", "$f(x)=\\sin(3x^2+1)$", "intérieur :  $u=3x^2+1$   et   $u'=6x$", "!$f\\,'(x)=6x\\,\\cos(3x^2+1)$")),
 ("À retenir : ne jamais oublier la dérivée de l’intérieur.", R("$(u^n)'=n\\,u'\\,u^{n-1}$          $(e^u)'=u'\\,e^u$", r"$(\ln u)'=\dfrac{u'}{u}$          $(\sqrt{u})'=\dfrac{u'}{2\sqrt{u}}$", r"$(\sin u)'=u'\cos u$          $(\cos u)'=-u'\sin u$"))]),
("convexite", "Convexité et point d’inflexion", [
 ("Une fonction est convexe quand sa courbe est tournée vers le haut. La corde entre deux points passe au-dessus de la courbe.", GT(g_conv(1), "Fonction convexe", "La corde est au-dessus\nde la courbe.", "!$f\\,''(x)>0$", "~strictement convexe")),
 ("Une fonction est concave quand sa courbe est tournée vers le bas. La corde passe au-dessous.", GT(g_conv(-1), "Fonction concave", "La corde est au-dessous\nde la courbe.", "!$f\\,''(x)<0$", "~strictement concave")),
 ("Au point d’inflexion, la courbe change de convexité. Pour $x^3-3x$, la dérivée seconde $6x$ change de signe en $0$.", GT(g_infl, "Point d’inflexion", "$f(x)=x^3-3x$", "$f\\,''(x)=6x$", "$f\\,''$ change de signe en $0$", "!inflexion en $x=0$")),
 ("La dérivée seconde sert aussi à classer un point critique : positive, c’est un minimum local ; négative, un maximum local.", T("Test de la dérivée seconde", "Si $f\\,'(a)=0$ :", "$f\\,''(a)>0$ :  minimum local strict", "$f\\,''(a)<0$ :  maximum local strict", "$f\\,''(a)=0$ :  le test ne permet pas de conclure", "~Ici $f\\,''(1)=6$ : minimum local, et $f\\,''(-1)=-6$ : maximum local.")),
 ("À retenir : pour un point d’inflexion, $f\\,''$ doit s’annuler et changer de signe.", R("$f\\,''>0$ : convexe          $f\\,''<0$ : concave", "Inflexion : $f\\,''$ change de signe.", "$f\\,''(a)=0$ ne suffit pas à lui seul."))]),
("etude-complete", "Étudier une fonction, étape par étape", [
 ("Pour étudier une fonction, on suit toujours le même ordre, en sept étapes.", T("Les sept étapes", "1.  Domaine de définition", "2.  Limites aux bornes du domaine", "3.  Continuité et asymptotes", "4.  Dérivée et signe de la dérivée", "5.  Tableau de variations et extremums", "6.  Dérivée seconde, convexité, inflexion", "7.  Tracé de la courbe", t=23)),
 ("Prenons $f(x)=x^2-4x+3$. C’est un polynôme : il est défini et continu sur tous les réels, et ses limites valent plus l’infini.", T("$f(x)=x^2-4x+3$", r"$D_f=\mathbb{R}$   et $f$ est continue sur $\mathbb{R}$", r"$\lim_{x\to -\infty}\,f(x)=+\infty$          $\lim_{x\to +\infty}\,f(x)=+\infty$", "pas d’asymptote")),
 ("La dérivée $2x-4$ s’annule en $2$. Elle passe de moins à plus : la fonction a un minimum, égal à $-1$.", T("Dérivée et variations", "$f\\,'(x)=2x-4$", "$f\\,'(x)=0$   pour   $x=2$", "avant $2$ : décroissante          après $2$ : croissante", "!minimum :  $f(2)=-1$")),
 ("La dérivée seconde vaut $2$, elle est positive. La fonction est convexe, sans point d’inflexion.", T("Convexité", "$f\\,''(x)=2>0$", "!$f$ est strictement convexe", "pas de point d’inflexion")),
 ("On place les points importants, puis on trace la courbe.", GT(g_final, "Le tracé", "$f(0)=3$", "$f(1)=0$   et   $f(3)=0$", "minimum  $f(2)=-1$")),
 ("À retenir : domaine, limites, continuité, dérivée, variations, dérivée seconde, courbe.", R(r"domaine $\rightarrow$ limites $\rightarrow$ continuité", r"$\rightarrow$ dérivée $\rightarrow$ variations", r"$\rightarrow$ dérivée seconde $\rightarrow$ courbe"))]),
("primitive", "Qu’est-ce qu’une primitive ?", [
 ("Chercher une primitive, c’est faire le chemin inverse de la dérivation. $F$ est une primitive de $f$ si la dérivée de $F$ est $f$.", T("Définition", "$F$ est une primitive de $f$ sur $I$ si", "!$F\\,'(x)=f(x)$  pour tout $x$ de $I$", r"Exemple :  $F(x)=\dfrac{x^3}{3}$   donne   $F\,'(x)=x^2$")),
 ("Une fonction a une infinité de primitives. Elles diffèrent toutes d’une constante : leurs courbes sont décalées verticalement.", GT(g_famille, "Une famille de primitives", "$f(x)=x$", r"$F(x)=\dfrac{x^2}{2}+C$", "~$C$ : constante quelconque", r"!$\int f(x)\,dx=F(x)+C$")),
 ("Voici les primitives usuelles. Pour $x^{\\alpha}$, il faut que $\\alpha$ soit différent de $-1$. Les deux dernières sont des formes composées.", Grille("Primitives usuelles", (("$k$", "$k\\,x$"), (r"$x^{\alpha}$", r"$\dfrac{x^{\alpha+1}}{\alpha+1}$"), (r"$\dfrac{1}{x}$", r"$\ln|x|$"), ("$e^x$", "$e^x$"), (r"$\sin x$", r"$-\cos x$"), (r"$\cos x$", r"$\sin x$"), (r"$\dfrac{1}{\cos^2 x}$", r"$\tan x$"), (r"$\dfrac{u'}{u}$", r"$\ln|u|$"), ("$u'e^u$", "$e^u$"))), "Voici les primitives usuelles. Les deux dernières sont des formes composées, très utiles. Attention : la formule de x puissance alpha n'est pas valable pour alpha égal à moins 1."),
 ("Exemple : $2x$ sur $x^2+1$. Le numérateur est la dérivée du dénominateur : on reconnaît la forme $u'/u$.", T("Exemple", r"$\int\dfrac{2x}{x^2+1}\,dx$", "$u=x^2+1$   et   $u'=2x$", r"!$\ln(x^2+1)+C$"), "Exemple : 2 x, sur x au carré plus 1. Le numérateur est la dérivée du dénominateur. On reconnaît la forme u prime sur u."),
 ("À retenir : on vérifie toujours une primitive en la dérivant.", R("$F\\,'=f$", "Toutes les primitives : $F(x)+C$", "Pour vérifier : dériver $F$."))]),
("proprietes-integrale", "Les propriétés de l’intégrale", [
 ("L’intégrale est linéaire : on peut séparer une somme et sortir les constantes.", T("Linéarité", r"$\int_a^b(\lambda f(x)+\mu g(x))\,dx=\lambda\int_a^b f(x)\,dx+\mu\int_a^b g(x)\,dx$")),
 ("Relation de Chasles : on peut couper l’intégrale en un point $c$ et additionner les deux morceaux.", GT(g_chasles, "Relation de Chasles", r"$\int_a^b f(x)\,dx=$", r"$\int_a^c f(x)\,dx+\int_c^b f(x)\,dx$", "~aire totale = aire bleue + aire dorée")),
 ("Si les deux bornes sont égales, l’intégrale est nulle. Si on échange les bornes, elle change de signe.", T("Les bornes", r"$\int_a^a f(x)\,dx=0$", r"$\int_b^a f(x)\,dx=-\int_a^b f(x)\,dx$")),
 ("Exemple : on intègre $3x^2+1$ entre $0$ et $1$. Chaque terme a une primitive simple, et le résultat est $2$.", T("Exemple", r"$\int_0^1(3x^2+1)\,dx=\left[\,x^3+x\,\right]_0^1$", "$=(1+1)-0$", "!$=2$")),
 ("À retenir : linéarité, Chasles, et signe moins quand on échange les bornes.", R("Linéarité : séparer et sortir les constantes.", "Chasles : couper en un point $c$.", "Échanger les bornes : changer le signe."))]),
("integration-par-parties", "L’intégration par parties", [
 ("L’intégration par parties sert à intégrer un produit. On dérive $u$, on intègre $v'$, et l’intégrale restante doit être plus simple.", T("La formule", r"$\int_a^b u(x)\,v'(x)\,dx=\left[\,u(x)\,v(x)\,\right]_a^b-\int_a^b u'(x)\,v(x)\,dx$", "on dérive $u$          on intègre $v'$")),
 ("Comment choisir $u$ ? Avec la règle ALPES : on prend le premier type de fonction rencontré dans cet ordre.", T("La règle ALPES", "A :  Arc", "L :  Logarithme", "P :  Polynôme", "E :  Exponentielle", "S :  Sinus et cosinus", "!$u$ est le premier rencontré, le reste est $v'$")),
 ("Exemple : $x$ fois exponentielle de $x$. Le polynôme passe avant l’exponentielle, donc $u$ égale $x$.", T("Exemple 1", r"$\int_0^1 x\,e^x\,dx$", "$u(x)=x$          $v'(x)=e^x$", "$u'(x)=1$          $v(x)=e^x$"), "Exemple : x fois exponentielle de x. Le polynôme passe avant l'exponentielle, donc u de x égale x, et v prime de x est l'exponentielle."),
 ("On applique la formule : l’intégrale restante est celle de l’exponentielle. Le résultat est $1$.", T("Exemple 1 : le calcul", r"$=\left[\,x\,e^x\,\right]_0^1-\int_0^1 e^x\,dx$", "$=e-(e-1)$", "!$=1$")),
 ("Deuxième exemple : $x$ fois logarithme de $x$. Ici, le logarithme passe en premier : c’est lui que l’on dérive.", T("Exemple 2", r"$\int_1^e x\,\ln x\,dx$     avec   $u=\ln x$   et   $v'=x$", r"$=\left[\,\dfrac{x^2}{2}\ln x\,\right]_1^e-\int_1^e\dfrac{x}{2}\,dx$", r"!$=\dfrac{e^2+1}{4}$"), "Deuxième exemple : x fois logarithme de x, entre 1 et e. Ici, le logarithme passe en premier : c'est lui que l'on dérive. On trouve e au carré plus 1, sur 4."),
 ("À retenir : un produit de deux natures différentes, on pense à l’intégration par parties.", R("Choisir $u$ avec la règle ALPES.", "Dériver $u$, intégrer $v'$.", "Vérifier que l’intégrale restante est plus simple."))]),
("changement-de-variable", "Le changement de variable", [
 ("On utilise le changement de variable quand on reconnaît une fonction composée, multipliée par la dérivée de l’intérieur.", T("La formule", r"$\int_a^b\varphi\,'(x)\,f(\varphi(x))\,dx=\int_{\varphi(a)}^{\varphi(b)}f(t)\,dt$", r"en posant   $t=\varphi(x)$", t=28)),
 ("La mise en œuvre se fait en quatre étapes. Attention à ne pas oublier les bornes.", T("Quatre étapes", r"1.  Poser $t=\varphi(x)$", r"2.  Remplacer $\varphi\,'(x)\,dx$ par $dt$", "3.  Changer les bornes", r"4.  Calculer l’intégrale de $f(t)$")),
 ("Exemple : on pose $t=x^2$, donc $dt=2x\\,dx$. Les bornes restent $0$ et $1$. On obtient $e-1$.", T("Exemple 1", r"$\int_0^1 2x\,e^{x^2}\,dx$", "$t=x^2$          $dt=2x\\,dx$          $0\\to 0$          $1\\to 1$", r"!$=\int_0^1 e^t\,dt=e-1$"), "Exemple : on pose t égale x au carré, donc d t égale 2 x d x. Les bornes restent 0 et 1. On obtient e moins 1."),
 ("Deuxième exemple : on pose $t=\\ln x$. La borne $1$ devient $0$, la borne $e$ devient $1$. Le résultat est un demi.", T("Exemple 2", r"$\int_1^e\dfrac{\ln x}{x}\,dx$", r"$t=\ln x$          $dt=\dfrac{1}{x}\,dx$          $1\to 0$          $e\to 1$", r"!$=\int_0^1 t\,dt=\dfrac{1}{2}$")),
 ("À retenir : dans une intégrale définie, on change les bornes et on ne revient pas à $x$.", R(r"Reconnaître $\varphi\,'(x)\,f(\varphi(x))$.", "Intégrale définie : changer les bornes.", "Intégrale indéfinie : revenir à $x$ à la fin."))]),
("choisir-methode", "Quelle méthode pour une intégrale ?", [
 ("Première question : est-ce une fonction simple du tableau, ou une combinaison de ces fonctions ? Si oui, primitive directe.", arbre_int(0)),
 ("Sinon, est-ce un produit de deux fonctions de natures différentes ? Si oui, intégration par parties.", arbre_int(1)),
 ("Sinon, on cherche une fonction composée multipliée par la dérivée de l’intérieur : c’est le changement de variable.", arbre_int(2)),
 ("Trois exemples, trois méthodes.", T("À vous de reconnaître", r"$\int_0^1(3x^2+1)\,dx$ :   primitive directe", r"$\int_0^{\pi}x\,\sin x\,dx$ :   intégration par parties", r"$\int_0^1\dfrac{x}{x^2+1}\,dx$ :   changement de variable"), "Trois exemples, trois méthodes. Pour 3 x au carré plus 1 : primitive directe. Pour x sinus x : intégration par parties. Pour x sur x au carré plus 1 : changement de variable."),
 ("À retenir : on teste dans cet ordre, directe, par parties, puis changement de variable.", R("1.  Primitive directe", "2.  Intégration par parties", "3.  Changement de variable"))]),
("domaine-deux-variables", "Le domaine à deux variables", [
 ("Avec deux variables, le domaine est l’ensemble des couples $(x\\,,\\,y)$ pour lesquels $f(x,y)$ existe. Les conditions sont les mêmes.", T("Conditions usuelles", r"$D_f=\{(x,y)\in\mathbb{R}^2 : f(x,y)$ existe$\}$", r"$\dfrac{1}{g(x,y)}$ :   $g(x,y)\neq 0$", r"$\sqrt{g(x,y)}$ :   $g(x,y)\geq 0$", r"$\ln(g(x,y))$ :   $g(x,y)>0$", r"$\dfrac{1}{\sqrt{g(x,y)}}$ :   $g(x,y)>0$", t=23), "Avec deux variables, le domaine est l'ensemble des couples x, y, pour lesquels f de x, y existe. Les conditions sont les mêmes : dénominateur non nul, racine d'un nombre positif ou nul, logarithme d'un nombre strictement positif."),
 ("Le domaine se dessine dans le plan. La condition $x^2+y^2\\leq 4$ donne un disque fermé de rayon $2$ : le cercle et son intérieur.", GT(g_disque(0), "Un disque", r"$x^2+y^2\leq R^2$ : disque fermé", "$x^2+y^2<R^2$ : cercle exclu", "$x^2+y^2=R^2$ : cercle seul", "~ici $R=2$")),
 ("S’il y a plusieurs conditions, on prend l’intersection. Avec $y$ positif ou nul en plus, il reste le demi-disque supérieur.", GT(g_disque(1), "Une intersection", r"$x^2+y^2\leq 4$   et   $y\geq 0$", "!demi-disque supérieur", r"~$y\geq ax+b$ : au-dessus de la droite", r"~$y\leq ax+b$ : au-dessous de la droite")),
 ("À retenir : écrire les conditions, les dessiner, puis prendre l’intersection.", R("1.  Écrire toutes les conditions.", "2.  Dessiner chaque région du plan.", "3.  Garder l’intersection."))]),
("limite-polaires", "Limite en (0,0) : coordonnées polaires", [
 ("Avec deux variables, on peut s’approcher du point $(0,0)$ par une infinité de chemins. La limite doit être la même pour tous.", GT(g_chemins(0), "Une infinité de chemins", r"$\lim_{(x,y)\to(0,0)}\,f(x,y)$", "La même valeur est exigée\nsur tous les chemins.")),
 ("Quand l’expression contient $x^2+y^2$, on passe en coordonnées polaires. Alors $x^2+y^2$ devient $r^2$.", GT(g_pol, "Coordonnées polaires", r"$x=r\cos\theta$     $y=r\sin\theta$", "!$x^2+y^2=r^2$", r"$(x,y)\to(0,0)$  devient  $r\to 0^+$")),
 ("Exemple : après simplification, l’expression est majorée par $r$, quel que soit l’angle. Elle tend donc vers $0$.", T("Exemple", r"$f(x,y)=\dfrac{x^2y}{x^2+y^2}=r\,\cos^2\theta\,\sin\theta$", r"$|\,r\,\cos^2\theta\,\sin\theta\,|\leq r$", r"!$\lim_{(x,y)\to(0,0)}\,f(x,y)=0$")),
 ("À retenir : la majoration ne doit pas dépendre de l’angle.", R("Repérer $x^2+y^2$.", "Passer en polaires et simplifier.", r"Majorer sans dépendre de $\theta$, puis $r\to 0$."))]),
("limite-transformer", "Limite en (0,0) : transformer 0/0", [
 ("Première technique : une identité remarquable. On factorise $x^2-y^2$, on simplifie par $x-y$, et la limite vaut $0$.", T("Factoriser", r"$\lim_{(x,y)\to(0,0)}\,\dfrac{x^2-y^2}{x-y}=\lim_{(x,y)\to(0,0)}\,\dfrac{(x-y)(x+y)}{x-y}$", r"!$\lim_{(x,y)\to(0,0)}\,(x+y)=0$")),
 ("Deuxième technique : on isole un facteur qui tend vers $0$ et on majore le reste. C’est le théorème des gendarmes.", T("Majorer", r"$\dfrac{x^2y+xy^2}{x^2+y^2}=\dfrac{xy\,(x+y)}{x^2+y^2}$     avec   $2|xy|\leq x^2+y^2$", r"$\left|\dfrac{xy\,(x+y)}{x^2+y^2}\right|\leq\dfrac{|x+y|}{2}$", "!la limite vaut $0$")),
 ("Troisième technique, avec une racine : on multiplie par l’expression conjuguée. La limite vaut un demi.", T("Utiliser le conjugué", r"$\dfrac{\sqrt{1+x^2+y^2}-1}{x^2+y^2}=\dfrac{1}{\sqrt{1+x^2+y^2}+1}$", r"!la limite vaut  $\dfrac{1}{2}$")),
 ("À retenir : faire apparaître un facteur à simplifier, ou un facteur qui tend vers $0$.", R("Identité remarquable : simplifier.", "Facteur commun : majorer, puis gendarmes.", "Racines : expression conjuguée."))]),
("limite-chemins", "Quand la limite en (0,0) n’existe pas", [
 ("Pour montrer que la limite n’existe pas, il suffit de trouver deux chemins qui donnent deux valeurs différentes.", GT(g_chemins(1), "Tester des chemins", r"$f(x,y)=\dfrac{xy}{x^2+y^2}$", "$y=0$ :   $f(x,0)=0$", r"$y=x$ :   $f(x,x)=\dfrac{1}{2}$", "!la limite n’existe pas")),
 ("Autre idée, les limites successives : on fait tendre une variable, puis l’autre. Deux résultats différents, donc pas de limite.", T("Limites successives", r"$f(x,y)=\dfrac{x^2-y^2}{x^2+y^2}$", r"d’abord $x\to 0$, puis $y\to 0$ :   $L_1=-1$", r"d’abord $y\to 0$, puis $x\to 0$ :   $L_2=1$", "!$L_1\\neq L_2$ : la limite n’existe pas")),
 ("Attention : si les chemins testés donnent la même valeur, cela ne prouve pas que la limite existe.", T("Attention", "Deux valeurs différentes : la limite n’existe pas.", "Deux valeurs égales : on ne peut pas conclure.", "~Pour prouver l’existence, il faut un encadrement ou une simplification.")),
 ("À retenir : deux chemins différents suffisent pour nier, jamais pour prouver.", R(r"Chemins utiles :  $y=0$,  $x=0$,  $y=x$,  $y=x^2$", "Existence : preuve par encadrement.", "Non-existence : deux chemins différents."))]),
("derivees-partielles", "Dérivées partielles et gradient", [
 ("Une fonction de deux variables est une surface. Pour dériver par rapport à $x$, on fixe $y$ : il reste une courbe, et on prend sa pente.", GT(surf(lambda x, y: .5 * x**2 - .3 * y**2 + .3 * x * y, (-3, 3.5), coupe=True, tourne=False), "On fixe une variable", r"$f_x=\dfrac{\partial f}{\partial x}$ :  $y$ est constant", r"$f_y=\dfrac{\partial f}{\partial y}$ :  $x$ est constant")),
 ("Exemple. Pour $f_x$, on traite $y$ comme un nombre. Pour $f_y$, on traite $x$ comme un nombre.", T("Exemple", "$f(x,y)=3x^2y+5xy^2+4y$", "$f_x=6xy+5y^2$", "$f_y=3x^2+10xy+4$", t=29), "Exemple. Pour la dérivée par rapport à x, on traite y comme un nombre. Pour la dérivée par rapport à y, on traite x comme un nombre."),
 ("Le gradient range les deux dérivées partielles dans une colonne.", T("Le gradient", "$f(x,y)=x^2+3xy+y^2$", (N3, M(("f_x",), ("f_y",)), "$=$", M(("2x+3y",), ("3x+2y",))), t=28)),
 ("À retenir : on dérive par rapport à une variable, l’autre reste constante.", R("$f_x$ : dériver en $x$, avec $y$ constant.", "$f_y$ : dériver en $y$, avec $x$ constant.", r"Gradient $\nabla f$ : la colonne $f_x$, $f_y$."))]),
("elasticite", "Les élasticités partielles", [
 ("L’élasticité répond à une question économique : si une variable augmente de $1$ %, de combien de pour cent varie $f$ ?", T("La question", "$x$ augmente de $1$ %,  $y$ ne change pas.", "De combien de pour cent varie $f(x,y)$ ?", "!C’est l’élasticité partielle par rapport à $x$.")),
 ("On multiplie la dérivée partielle par la variable, puis on divise par la fonction. Il faut que $f$ soit non nulle.", T("Les formules", r"$E_{f|x}=\dfrac{\partial f}{\partial x}\times\dfrac{x}{f}$          $E_{f|y}=\dfrac{\partial f}{\partial y}\times\dfrac{y}{f}$", r"~définies lorsque  $f(x,y)\neq 0$", t=30)),
 ("Exemple : $x^2$ fois $y^3$. L’élasticité par rapport à $x$ vaut $2$ : si $x$ augmente de $1$ %, $f$ augmente d’environ $2$ %.", T("Exemple :  $f(x,y)=x^2y^3$", r"$E_{f|x}=2xy^3\times\dfrac{x}{x^2y^3}=2$", r"$E_{f|y}=3x^2y^2\times\dfrac{y}{x^2y^3}=3$", r"!$x$ augmente de $1$ %  $\Rightarrow$  $f$ augmente d’environ $2$ %")),
 ("À retenir : l’élasticité compare des pourcentages, pas des unités.", R("Dérivée partielle $\\times$ variable $\\div$ fonction.".replace("$\\div$", r"$\div$"), "Une variation en pourcentage, sans unité.", "L’autre variable reste constante."))]),
("homogene", "Les fonctions homogènes", [
 ("Une fonction est homogène de degré $k$ si, quand on multiplie toutes les variables par $\\lambda$, le résultat est multiplié par $\\lambda^k$.", T("Définition", r"Pour tout $\lambda>0$ :", r"!$f(\lambda x,\lambda y)=\lambda^k f(x,y)$", "$k$ est le degré d’homogénéité", t=28), "Une fonction est homogène de degré k si, quand on multiplie toutes les variables par lambda, le résultat est multiplié par lambda puissance k."),
 ("Méthode : on remplace, on développe, puis on met $\\lambda$ en facteur. Ici, le degré est $2$.", T("Exemple", "$f(x,y)=x^2+3xy+y^2$", r"$f(\lambda x,\lambda y)=(\lambda x)^2+3(\lambda x)(\lambda y)+(\lambda y)^2$", r"$=\lambda^2(x^2+3xy+y^2)=\lambda^2f(x,y)$", "!homogène de degré $2$")),
 ("Dans un polynôme homogène, tous les termes ont le même degré total. $x^2+y^3$ n’est donc pas homogène.", T("Vérification rapide", "$x^2+3xy+y^2$ :   degrés $2$, $2$, $2$", "$x^2+y^3$ :   degrés $2$ et $3$", "!$x^2+y^3$ n’est pas homogène")),
 ("En économie, le degré donne les rendements d’échelle : on double tous les facteurs, et on regarde la production.", GT(g_echelle, "Rendements d’échelle", "$k>1$ :  croissants", "$k=1$ :  constants", "$0<k<1$ :  décroissants")),
 ("À retenir : le degré $k$ se lit sur la puissance de $\\lambda$.", R(r"$f(\lambda x,\lambda y)=\lambda^k f(x,y)$", "Remplacer, développer, factoriser.", "$k>1$ : rendements croissants."))]),
("hessienne", "Dérivées d’ordre 2 et hessienne", [
 ("On dérive une deuxième fois : chaque dérivée partielle donne deux nouvelles dérivées. On obtient quatre dérivées d’ordre $2$.", GT(g_arbre, "Quatre dérivées", "$f_{xx}$ :  $f_x$ dérivée en $x$", "$f_{xy}$ :  $f_x$ dérivée en $y$", "$f_{yx}$ :  $f_y$ dérivée en $x$", "$f_{yy}$ :  $f_y$ dérivée en $y$")),
 ("Exemple : on calcule d’abord $f_x$ et $f_y$, puis on dérive encore. On remarque que les deux dérivées croisées sont égales.", T("Exemple :  $f(x,y)=x^3y^2+2x^2y$", "$f_x=3x^2y^2+4xy$          $f_y=2x^3y+2x^2$", "$f_{xx}=6xy^2+4y$          $f_{yy}=2x^3$", "$f_{xy}=6x^2y+4x$          $f_{yx}=6x^2y+4x$"), "Exemple : on calcule d'abord les deux dérivées premières, puis on dérive encore. On remarque que les deux dérivées croisées sont égales."),
 ("C’est le théorème de Schwarz : si ces dérivées existent et sont continues, les dérivées croisées sont égales.", T("Théorème de Schwarz", "Dérivées d’ordre $1$ et $2$ continues :", "!$f_{xy}=f_{yx}$", t=30)),
 ("La matrice hessienne range ces quatre dérivées dans un tableau carré.", T("La matrice hessienne", ("$H_f(x,y)=$", M(("f_{xx}", "f_{xy}"), ("f_{yx}", "f_{yy}"))), ("$H_f(x,y)=$", M(("6xy^2+4y", "6x^2y+4x"), ("6x^2y+4x", "2x^3"))))),
 ("À retenir : la hessienne servira à classer les points critiques.", R("Quatre dérivées : $f_{xx}$, $f_{xy}$, $f_{yx}$, $f_{yy}$", "Schwarz : $f_{xy}=f_{yx}$", "Hessienne : le tableau de ces dérivées."), "À retenir : la matrice hessienne servira à classer les points critiques.")]),
("points-critiques", "Optimisation sans contrainte", [
 ("On cherche les sommets et les creux d’une surface. En un tel point, la surface est plate dans toutes les directions.", GT(surf(bol, (0, 8), (0, 0)), "Un creux : le minimum", "En ce point, les pentes en $x$\net en $y$ sont nulles.", r"!$\nabla f(a,b)=0$", "~condition nécessaire, pas suffisante")),
 ("Exemple : on annule les deux dérivées partielles et on résout le système. On trouve un seul point critique, $(1\\,,\\,2)$.", T("Trouver les points critiques", "$f(x,y)=x^2+y^2-2x-4y+5$", "$f_x=2x-2=0$   donc   $x=1$", "$f_y=2y-4=0$   donc   $y=2$", "!point critique :  $(1,2)$")),
 ("On calcule la hessienne en ce point. Son déterminant est positif et $f_{xx}$ est positive : c’est un minimum local.", T("Classer le point", ("$H_f(1,2)=$", M("20", "02")), r"$\det H_f=2\times 2-0^2=4>0$     et     $f_{xx}=2>0$", "!minimum local :  $f(1,2)=0$"), "On calcule la hessienne en ce point. Son déterminant est positif, et la dérivée seconde par rapport à x est positive : c'est un minimum local."),
 ("Si le déterminant est négatif, c’est un point selle : la surface monte dans une direction et descend dans l’autre.", GT(surf(selle, (-4, 4), (0, 0), coul="Oranges"), "Le point selle", "$f(x,y)=x^2-y^2$", ("$H_f=$", M(("2", "0"), ("0", "-2"))), r"$\det H_f=-4<0$", "!ni maximum, ni minimum")),
 ("À retenir : le tableau de classification.", R(r"$\det H_f>0$  et  $f_{xx}>0$ :   minimum local", r"$\det H_f>0$  et  $f_{xx}<0$ :   maximum local", r"$\det H_f<0$ :   point selle", r"$\det H_f=0$ :   aucune information"), "À retenir : déterminant positif et dérivée seconde en x positive, minimum local. Déterminant positif et dérivée seconde en x négative, maximum local. Déterminant négatif, point selle. Déterminant nul, aucune information.")]),
("extremum-global", "Minimum ou maximum global", [
 ("Si la surface est convexe partout, comme un bol, alors tout point critique est un minimum global.", GT(surf(bol, (0, 8), (0, 0)), "Fonction convexe", r"$f_{xx}\geq 0$  et  $\det H_f\geq 0$", "~pour tout $(x,y)$ du domaine", "!minimum global")),
 ("Si la surface est concave partout, comme un dôme, alors tout point critique est un maximum global.", GT(surf(dome, (0, 8), (0, 0), coul="Greens"), "Fonction concave", r"$f_{xx}\leq 0$  et  $\det H_f\geq 0$", "~pour tout $(x,y)$ du domaine", "!maximum global")),
 ("Exemple : la hessienne est la même partout, et la fonction est convexe. Le minimum local est donc global.", T("Exemple", "$f(x,y)=x^2+y^2-2x-4y+5$", r"$f_{xx}=2\geq 0$     et     $\det H_f=4\geq 0$     partout", "!$f(1,2)=0$ est le minimum global")),
 ("À retenir : local se vérifie au point, global se vérifie sur tout le domaine.", R("Local : hessienne au point critique.", "Global : signe sur tout le domaine.", "Convexe : minimum.     Concave : maximum."))]),
("substitution", "Sous contrainte : la substitution", [
 ("On veut le plus grand produit $xy$, mais avec une contrainte : la somme $x+y$ doit être égale à $10$.", GT(g_contrainte, "Le problème", "maximiser  $f(x,y)=xy$", "sous la contrainte  $x+y=10$", "~en doré : les points où $xy$\n~est constant".replace("\n~", "\n"))),
 ("On utilise la contrainte pour exprimer $y$ en fonction de $x$. Il ne reste plus qu’une seule variable.", T("Se ramener à une variable", "$x+y=10$   donc   $y=10-x$", "$F(x)=f(x,10-x)=x(10-x)$", "!$F(x)=10x-x^2$")),
 ("On étudie cette fonction : la dérivée s’annule en $5$, et la dérivée seconde est négative. C’est un maximum.", GT(g_parab, "Étudier $F$", "$F\\,'(x)=10-2x=0$", "donc  $x_0=5$", "$F\\,''(x)=-2<0$", "!maximum")),
 ("On revient aux deux variables : $y$ vaut $5$, et la valeur maximale est $25$.", T("Conclure", "$y_0=10-5=5$", "point optimal :  $(5,5)$", r"!valeur maximale :  $f(5,5)=25$")),
 ("À retenir : isoler, remplacer, dériver, puis revenir au point.", R(r"1.  Isoler :  $y=\varphi(x)$", r"2.  Étudier  $F(x)=f(x,\varphi(x))$", r"3.  Retrouver  $y_0=\varphi(x_0)$  et la valeur optimale."))]),
("lagrange", "Sous contrainte : la méthode de Lagrange", [
 ("Même problème, autre méthode. À l’optimum, la courbe de niveau touche la contrainte sans la traverser.", GT(g_contrainte, "L’idée géométrique", "maximiser  $xy$", "sous la contrainte  $x+y=10$", "~au point optimal, les deux\ncourbes sont tangentes")),
 ("On construit le lagrangien : la fonction, moins lambda fois la contrainte.", T("Le lagrangien", r"$L(x,y,\lambda)=f(x,y)-\lambda\,(g(x,y)-b)$", r"!$L(x,y,\lambda)=xy-\lambda\,(x+y-10)$", t=28)),
 ("On annule les trois dérivées partielles. On trouve $x$, $y$ et $\\lambda$ égaux à $5$.", T("Résoudre le système", r"$L_x=y-\lambda=0$", r"$L_y=x-\lambda=0$", r"$L_{\lambda}=-(x+y-10)=0$", r"!$x=y=\lambda=5$")),
 ("Pour conclure, on calcule le déterminant de la hessienne bordée. Ici il vaut $2$, positif : c’est un maximum local.", T("La hessienne bordée", ("$H=$", M(("0", "g_x", "g_y"), ("g_x", "L_{xx}", "L_{xy}"), ("g_y", "L_{yx}", "L_{yy}")), "$=$", M("011", "101", "110")), r"$\det H=2>0$", "!maximum local sous la contrainte :  $f(5,5)=25$")),
 ("À retenir : ici, le signe est inversé par rapport à l’habitude. Négatif, minimum ; positif, maximum.", R(r"$\det H<0$ :   minimum local sous la contrainte", r"$\det H>0$ :   maximum local sous la contrainte", r"$\det H=0$ :   aucune information"))]),
("matrice", "Qu’est-ce qu’une matrice ?", [
 ("Une matrice est un tableau de nombres rangés en lignes et en colonnes. Le premier indice donne la ligne, le second la colonne.", lire_aij),
 ("Pour additionner deux matrices, elles doivent avoir la même dimension. On additionne élément par élément.", T("Addition", (M("12", "34"), "$+$", M("51", "23"), "$=$", M("63", "57")), r"$(A+B)_{ij}=a_{ij}+b_{ij}$", t=32)),
 ("Pour multiplier une matrice par un réel, on multiplie chacun de ses éléments.", T("Multiplication par un réel", ("$3$", M("12", "34"), "$=$", M(("3", "6"), ("9", "12"))), r"$(\lambda A)_{ij}=\lambda\,a_{ij}$", t=32)),
 ("À retenir : on annonce toujours les lignes, puis les colonnes.", R(r"Dimension $m\times n$ :  $m$ lignes, $n$ colonnes.", "$a_{ij}$ :  ligne $i$, colonne $j$.", "Addition : mêmes dimensions."))]),
("produit-matrices", "Le produit de deux matrices", [
 ("Avant de multiplier, on compare les dimensions : le nombre de colonnes de $A$ doit être égal au nombre de lignes de $B$.", T("Le produit est-il possible ?", r"$A\;(n\times m)$     $\times$     $B\;(m\times p)$     $=$     $AB\;(n\times p)$", "dimensions intérieures : elles doivent être égales", "dimensions extérieures : celles du résultat", t=26)),
 ("On multiplie chaque ligne de $A$ par chaque colonne de $B$, puis on additionne.", produit),
 ("Attention : l’ordre compte. En général, $AB$ et $BA$ sont différentes.", T("Le produit n’est pas commutatif", ("$AB=$", M("17", "28"), "          $BA=$", M("75", "42")), r"!$AB\neq BA$", t=30)),
 ("À retenir : ligne par colonne, et on ne change jamais l’ordre.", R("$A(BC)=(AB)C$", "$A(B+C)=AB+AC$          $(A+B)C=AC+BC$", r"En général  $AB\neq BA$"), "À retenir : ligne par colonne, et on ne change jamais l'ordre des matrices.")]),
("transposee", "Transposée et matrices à connaître", [
 ("Pour transposer une matrice, on transforme ses lignes en colonnes.", transpo),
 ("Les propriétés de la transposée. Attention au produit : l’ordre s’inverse.", T("Propriétés", "$(A^T)^T=A$", "$(A+B)^T=A^T+B^T$", "!$(AB)^T=B^TA^T$", t=30)),
 ("Quelques matrices à reconnaître : nulle, identité, diagonale, triangulaire supérieure et triangulaire inférieure.", T("Matrices à connaître", ("nulle", M("00", "00"), "      identité", M("10", "01"), "      diagonale", M("30", "05")), ("triangulaire supérieure", M("23", "05"), "      triangulaire inférieure", M("20", "35")), t=22)),
 ("Symétrique : la matrice est égale à sa transposée. Antisymétrique : elle est égale à l’opposé, et sa diagonale est nulle.", T("Symétrique et antisymétrique", (M("23", "35"), "$A^T=A$ :  symétrique"), (M(("0", "2"), ("-2", "0")), "$A^T=-A$ :  antisymétrique"), t=27)),
 ("À retenir : pour transposer un produit, on inverse l’ordre.", R(r"$m\times n$  devient  $n\times m$", "$(AB)^T=B^TA^T$", "Symétrique :  $A^T=A$"))]),
("determinant", "Le déterminant", [
 ("Le déterminant est un nombre associé à une matrice carrée. À l’ordre $2$, on fait le produit en croix : $ad-bc$.", T("Ordre 2", ("$\\det$", Det("ab", "cd"), "$=ad-bc$"), ("$\\det$", Det("23", "14"), r"$=2\times 4-3\times 1=5$"), t=30), "Le déterminant est un nombre associé à une matrice carrée. À l'ordre 2, on fait le produit en croix : a fois d, moins b fois c."),
 ("À l’ordre $3$, on recopie les deux premières colonnes. Trois diagonales comptent avec un plus, trois avec un moins.", sarrus),
 ("Les propriétés du déterminant. La plus importante : la matrice est inversible si et seulement si son déterminant est non nul.", T("Propriétés", r"$\det(A^T)=\det(A)$          $\det(AB)=\det(A)\,\det(B)$", r"$\det(I_n)=1$          $\det(\lambda A)=\lambda^n\det(A)$", r"!$\det(A)\neq 0$  $\Leftrightarrow$  $A$ est inversible", t=26)),
 ("À retenir : Sarrus s’utilise uniquement à l’ordre $3$.", R("Ordre $2$ :  $ad-bc$", "Ordre $3$ :  règle de Sarrus", r"$\det(A)\neq 0$ :  $A$ est inversible"))]),
("cofacteurs", "Cofacteurs et comatrice", [
 ("Chaque position a un signe, en damier : plus, moins, plus. Ce signe entre dans le calcul du cofacteur.", T("Le damier des signes", (M("+-+", "-+-", "+-+"),), t=40)),
 ("Pour chaque coefficient de la première ligne, on barre sa ligne et sa colonne, et on calcule le petit déterminant restant.", cofac),
 ("La comatrice est la matrice de tous les cofacteurs, avec leurs signes.", T("La comatrice", ("$A=$", M(*S3), r"     $\rightarrow$     $Com(A)=$", M(("-24", "20", "-5"), ("18", "-15", "4"), ("5", "-4", "1"))), "~première ligne : les cofacteurs que l’on vient de calculer", t=28)),
 ("À retenir : barrer la ligne et la colonne, calculer, puis mettre le signe.", R("1.  Barrer la ligne et la colonne.", "2.  Calculer le déterminant restant.", "3.  Appliquer le signe du damier."))]),
("matrice-inverse", "La matrice inverse", [
 ("L’inverse de $A$ est la matrice qui, multipliée par $A$, donne l’identité. Elle existe seulement si le déterminant est non nul.", T("Définition", "$A\\,A^{-1}=A^{-1}A=I_n$", r"existe seulement si  $\det(A)\neq 0$", r"!$A^{-1}=\dfrac{1}{\det(A)}\,Com(A)^T$", t=28), "L'inverse de A est la matrice qui, multipliée par A, donne l'identité. Elle existe seulement si le déterminant est non nul. La formule : 1 sur le déterminant, fois la transposée de la comatrice."),
 ("À l’ordre $2$ : on échange $a$ et $d$, on change les signes de $b$ et $c$, puis on divise par le déterminant.", T("Ordre 2", ("$A=$", M("ab", "cd"), r"     $A^{-1}=\dfrac{1}{ad-bc}$", M(("d", "-b"), ("-c", "a"))), ("$A=$", M("21", "13"), r"     $A^{-1}=\dfrac{1}{5}$", M(("3", "-1"), ("-1", "2"))), t=29)),
 ("À l’ordre $3$ : on transpose la comatrice, puis on divise par le déterminant. Ici, le déterminant vaut $1$.", T("Ordre 3", ("$Com(A)=$", M(("-24", "20", "-5"), ("18", "-15", "4"), ("5", "-4", "1")), "     $A^{-1}=$", M(("-24", "18", "5"), ("20", "-15", "-4"), ("-5", "4", "1"))), r"~avec  $\det(A)=1$", t=27)),
 ("À retenir : on vérifie en calculant $A$ fois son inverse.", R(r"Condition :  $\det(A)\neq 0$", "Comatrice, transposée, puis division.", "Vérification :  $A\\,A^{-1}=I_n$"))]),
("systemes", "Résoudre un système avec une matrice", [
 ("Un système d’équations s’écrit avec des matrices : les coefficients, les inconnues, puis les constantes.", T("Écriture  $AX=B$", "$2x+y=5$     et     $x+3y=7$", (M("21", "13"), M("x", "y"), "$=$", M("5", "7")), t=30), "Un système d'équations s'écrit avec des matrices : les coefficients, les inconnues, puis les constantes. C'est l'écriture A X égale B."),
 ("Si $A$ est inversible, il suffit de multiplier $B$ par l’inverse de $A$.", T("Solution  $X=A^{-1}B$", (r"$X=\dfrac{1}{5}$", M(("3", "-1"), ("-1", "2")), M("5", "7"), r"$=\dfrac{1}{5}$", M("8", "9")), r"!$x=\dfrac{8}{5}$     et     $y=\dfrac{9}{5}$", t=29)),
 ("Géométriquement, chaque équation est une droite. La solution est leur point d’intersection.", GT(g_droites, "Deux droites, un point", r"$x=\dfrac{8}{5}=1{,}6$", r"$y=\dfrac{9}{5}=1{,}8$")),
 ("À retenir : si le déterminant est non nul, le système a une solution unique.", R("$AX=B$", r"$\det(A)\neq 0$ :  $X=A^{-1}B$", "Vérifier en remplaçant dans les équations."))]),
("cramer", "La méthode de Cramer", [
 ("La méthode de Cramer utilise seulement des déterminants. On commence par le déterminant principal : il doit être non nul.", T("Le déterminant principal", "$2x+y=5$     et     $x+3y=7$", (r"$\Delta=$", Det("21", "13"), r"$=2\times 3-1\times 1=5\neq 0$"), t=28)),
 ("Pour $\\Delta_x$, on remplace la colonne de $x$ par les constantes. Pour $\\Delta_y$, on remplace celle de $y$.", T("Remplacer une colonne", (r"$\Delta_x=$", Det("51", "73", c={(0, 0): ROUGE, (1, 0): ROUGE}), "$=8$", r"          $\Delta_y=$", Det("25", "17", c={(0, 1): ROUGE, (1, 1): ROUGE}), "$=9$"), "~en rouge : la colonne des constantes", t=30), "Pour delta x, on remplace la colonne de x par les constantes. Pour delta y, on remplace celle de y."),
 ("On divise par le déterminant principal, et on obtient les inconnues.", T("Les solutions", r"$x=\dfrac{\Delta_x}{\Delta}=\dfrac{8}{5}$          $y=\dfrac{\Delta_y}{\Delta}=\dfrac{9}{5}$", t=30), "On divise par le déterminant principal, et on obtient les inconnues : x égale 8 sur 5, et y égale 9 sur 5."),
 ("Avec trois inconnues, c’est la même idée : on remplace successivement chaque colonne par les constantes.", T("Trois inconnues", r"$x=\dfrac{\Delta_x}{\Delta}$          $y=\dfrac{\Delta_y}{\Delta}$          $z=\dfrac{\Delta_z}{\Delta}$", "trois déterminants d’ordre $3$, avec la règle de Sarrus", t=28)),
 ("À retenir : Cramer exige un système carré et un déterminant principal non nul.", R(r"Calculer $\Delta$ et vérifier $\Delta\neq 0$.", "Remplacer la colonne de l’inconnue cherchée.", r"Diviser par $\Delta$."))]),
]
TOUT = {v[0]: v for v in dessin.ANCIENS + NOUVEAUX}

C1 = "fonction domaine composee limite formes-indeterminees continuite derivee regles-derivation variations convexite branches-infinies etude-complete".split()
C2 = "primitive integrale proprietes-integrale integration-par-parties changement-de-variable choisir-methode".split()
LIM = "limite-polaires limite-transformer limite-chemins".split()
C3 = "derivees-partielles elasticite homogene hessienne".split()
OPT = "points-critiques extremum-global substitution lagrange".split()
MAT = "matrice produit-matrices transposee determinant cofacteurs matrice-inverse systemes cramer".split()
PLAN = {
 "economie": [("Fonction d’une variable réelle", C1), ("Intégration et primitives", C2), ("Fonctions de plusieurs variables réelles", ["domaine-deux-variables"] + LIM + C3), ("Optimisation de plusieurs variables réelles", OPT)],
 "gestion": [("Étude d’une fonction d’une variable réelle", C1), ("Intégration d’une fonction d’une variable réelle", C2), ("Optimisation d’une fonction de plusieurs variables réelles", ["domaine-deux-variables"] + C3 + OPT), ("Matrices réelles et systèmes linéaires", MAT)]}
def chapitre(module, slug):
    for i, (n, l) in enumerate(PLAN[module]):
        if slug in l: return i + 1, n

# ------------------------------------------------------------ texte parlé
def dire_math(m):
    s = m.replace(r"\,", " ").replace(r"\;", " ").replace("{,}", " virgule ").replace(r"\infty", " l'infini ").replace(r"\lambda", " lambda ").replace(r"\Delta", " delta ").replace(r"\ln", " logarithme de ").replace(r"\leq", " inférieur ou égal à ").replace(r"\geq", " supérieur ou égal à ").replace(r"\neq", " différent de ").replace("''", " seconde ").replace("'", " prime ")
    s = s.replace("^2", " au carré ").replace("^3", " au cube ").replace("^k", " puissance k "); s = re.sub(r"_\{?(\w+)\}?", lambda k: " " + " ".join(k[1]), s)
    s = re.sub(r"\b([fgF])((?:\s+(?:prime|seconde)\s+)?)\s*\(([^()]*)\)", r"\1\2 de \3 ", s); s = s.replace("(", " ").replace(")", " ").replace(",", ", ").replace(";", ", ")
    s = re.sub(r"(\d)([a-zA-Z])", r"\1 \2", s); s = re.sub(r"\b([axyAB])([xyb AB])(?![a-zé'])", r"\1 \2", s)
    for a, b in (("/", " sur "), ("=", " égale "), ("+", " plus "), ("-", " moins ")): s = s.replace(a, b)
    return re.sub(r"\s+", " ", s).strip()
def dit(e):
    s = e[2] if len(e) > 2 else re.sub(r"\$([^$]*)\$", lambda m: dire_math(m[1]), e[0])
    return re.sub(r"\s+([,.])", r"\1", s.replace("’", "'").replace(" %", " pour cent")).strip()
