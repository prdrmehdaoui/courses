"""Outils de dessin et premières notions. Voir notions.py et rendu.py."""
import re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.font_manager import FontProperties
from matplotlib.patches import FancyBboxPatch, Rectangle

ICI = Path(__file__).resolve().parent
NAVY, BLEU, OR, VERT, ROUGE = "#173653", "#347ba5", "#c99c45", "#188675", "#c0392b"
FOND, GRIS, ENCRE = "#f3f6fa", "#8795a6", "#24384d"
FPS, MOTS_S = 30, 2.3
# Une série par module : nom affiché, couleur de l'étiquette, étiquette
MODULES = {"economie": ("Mathématiques 1 – Économie S1", "#347ba5", "Économie S1"),
           "gestion": ("Mathématiques – Gestion S1", "#188675", "Gestion S1")}
MODULE = "economie"
def etiquette(ax):
    _, c, nom = MODULES[MODULE]
    ax.add_patch(FancyBboxPatch((820, 666), 150, 36, boxstyle="round,pad=0,rounding_size=18", fc=c, ec="none"))
    ax.text(895, 684, nom, fontsize=13, color="white", ha="center", va="center").set_fontproperties(_fp(GRAS, 13))
G = "/usr/share/fonts/truetype/google-fonts/ofl/"
matplotlib.rcParams["mathtext.fontset"] = "stix"

def police(src, wght, nom):
    dst = Path(tempfile.gettempdir()) / nom
    if not dst.exists():
        from fontTools.ttLib import TTFont
        from fontTools.varLib.instancer import instantiateVariableFont
        f = TTFont(src)
        axes = {a.axisTag: a.defaultValue for a in f["fvar"].axes}
        axes["wght"] = wght
        instantiateVariableFont(f, axes).save(dst)
    return FontProperties(fname=str(dst))

TXT = police(G + "dmsans/DMSans[opsz,wght].ttf", 500, "dm500.ttf")
GRAS = police(G + "dmsans/DMSans[opsz,wght].ttf", 700, "dm700.ttf")
TITRE = GRAS

def lisse(p): p = min(max(p, 0), 1); return p * p * (3 - 2 * p)
def part(p, a, b): return lisse((p - a) / (b - a))

def equilibrer(s, n):
    k = couper(s, n).count("\n")
    while n > 20 and couper(s, n - 2).count("\n") == k: n -= 2
    return couper(s, n)

def couper(s, n):
    lignes, cur, lng = [], "", 0
    for m in re.findall(r"(?:\$[^$]*\$\S*|\S+)(?: [:?;])?", s):
        l = len(re.sub(r"\\[a-zA-Z]+|[\${}\\^_]", "", m)) + 1
        if lng + l > n and cur: lignes.append(cur); cur, lng = "", 0
        cur += (" " if cur else "") + m; lng += l
    return "\n".join(lignes + [cur])

class Page:
    def __init__(s, titre, texte):
        s.fig = plt.figure(figsize=(12.8, 7.2), dpi=150, facecolor=FOND)
        s.bg = s.fig.add_axes([0, 0, 1, 1]); s.bg.set(xlim=(0, 1280), ylim=(0, 720)); s.bg.axis("off")
        s.bg.add_patch(Rectangle((0, 648), 1280, 72, color=NAVY, lw=0))
        s.bg.add_patch(Rectangle((0, 644), 1280, 4, color=OR, lw=0))
        s.t(40, 684, titre, 23, "white", TITRE)
        s.t(1240, 684, "Pr. Mohamed MEHDAOUI", 13, "#f0d18b", TXT, ha="right")
        s.bg.add_patch(Rectangle((0, 0), 1280, 104, color=NAVY, lw=0))
        s.t(640, 52, equilibrer(texte, 90), 18, "white", TXT, ha="center", linespacing=1.12)
    def t(s, x, y, txt, taille=20, c=ENCRE, f=TXT, a=1, ha="left", **k):
        if a > 0: s.bg.text(x, y, txt, fontsize=taille, color=c, alpha=a, ha=ha, va="center", **k).set_fontproperties(_fp(f, taille))
    def cadre(s, x, y, w, h, c=OR, a=1, fc="white"):
        if a > 0: s.bg.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0,rounding_size=12", fc=fc, ec=c, lw=2, alpha=a))
    def retenir(s, lignes, p, y=560):
        n = len(lignes); h = 74 + 62 * n
        s.cadre(735, y - h + 20, 505, h, OR, part(p, 0, .3), "#fffaf0")
        s.t(760, y - 14, "À retenir", 20, "#94691c", GRAS, part(p, 0, .3))
        for i, l in enumerate(lignes): s.t(760, y - 72 - 62 * i, l, 19, a=part(p, .15 + .2 * i, .4 + .2 * i))
    def graphe(s, xl, yl, rect=(40, 128, 660, 492), grad=True, xt=None, yt=None):
        x, y, w, h = rect
        s.cadre(x, y, w, h, "#dfe7ef")
        a = s.ax = s.fig.add_axes([(x + 14) / 1280, (y + 14) / 720, (w - 28) / 1280, (h - 28) / 720])
        a.set(xlim=xl, ylim=yl); a.axis("off")
        fl = dict(arrowstyle="-|>", color=GRIS, lw=1.6, shrinkA=0, shrinkB=0)
        a.annotate("", (xl[1], 0), (xl[0], 0), arrowprops=fl); a.annotate("", (0, yl[1]), (0, yl[0]), arrowprops=fl)
        dx, dy = (xl[1] - xl[0]) / 100, (yl[1] - yl[0]) / 100
        if grad:
            for v in (xt if xt is not None else range(int(np.ceil(xl[0] + .2)), int(np.floor(xl[1] - .3)) + 1)):
                if v: a.plot([v, v], [-dy, dy], c=GRIS, lw=1.4); a.text(v, -2.2 * dy, f"{v}".replace("-", "−"), fontsize=13, color=GRIS, ha="center", va="top")
            for v in (yt if yt is not None else range(int(np.ceil(yl[0] + .2)), int(np.floor(yl[1] - .3)) + 1)):
                if v: a.plot([-dx * .7, dx * .7], [v, v], c=GRIS, lw=1.4); a.text(-1.6 * dx, v, f"{v}".replace("-", "−"), fontsize=13, color=GRIS, ha="right", va="center")
        return a
    def courbe(s, f, x0, x1, p=1, c=BLEU, lw=4, **k):
        if p <= 0: return
        x = np.linspace(x0, x0 + (x1 - x0) * p, 400); s.ax.plot(x, f(x), c=c, lw=lw, solid_capstyle="round", **k)
    def pt(s, x, y, c=OR, plein=True, a=1, r=13):
        if a > 0: s.ax.plot([x], [y], "o", ms=r, mfc=c if plein else "white", mec=c, mew=3, alpha=a, zorder=6)
    def tirets(s, xs, ys, c=GRIS, a=1, lw=2):
        if a > 0: s.ax.plot(xs, ys, "--", c=c, lw=lw, alpha=a)
    def lab(s, x, y, txt, c=ENCRE, taille=18, a=1, ha="left", boite=False):
        if a > 0:
            s.ax.text(x, y, txt, color=c, alpha=a, ha=ha, va="center", zorder=8, fontproperties=_fp(TXT, taille),
                      bbox=dict(fc="white", ec="none", alpha=.85 * a, pad=2) if boite else None)

_c = {}
def _fp(f, t):
    if (id(f), t) not in _c: g = f.copy(); g.set_size(t); _c[id(f), t] = g
    return _c[id(f), t]

def nb(v, d=2): return f"{v:.{d}f}".replace(".", "{,}").replace("-", "-")
X = 735  # bord gauche du panneau de droite

# ---------------------------------------------------------------- 1 fonction
q = lambda x: x**2 - 4 * x + 3
def fo1(g, p):
    g.cadre(480, 290, 320, 170, BLEU); g.t(640, 390, "fonction $f$", 28, NAVY, GRAS, ha="center"); g.t(640, 335, "la règle de calcul", 16, GRIS, ha="center")
    for x0, x1 in ((330, 470), (810, 950)): g.bg.annotate("", (x1, 375), (x0, 375), arrowprops=dict(arrowstyle="-|>", color=OR, lw=4, mutation_scale=28))
    u = part(p, .1, .5); v = part(p, .55, .95)
    g.t(230 + 280 * u, 435, "$x$", 34, BLEU, a=part(p, .02, .12) * (1 - part(p, .42, .5)), ha="center")
    g.t(230, 375, "$x$", 44, BLEU, a=.999, ha="center"); g.t(230, 300, "un réel du domaine", 16, GRIS, ha="center")
    g.t(1050, 375, "$f(x)$", 44, VERT, a=v, ha="center"); g.t(1050, 300, "un seul résultat", 16, GRIS, a=v, ha="center")
def fo2(g, p, tout=False):
    g.graphe((-1.2, 5.2), (-2, 5))
    g.t(X, 580, "$f(x)=x^2-4x+3$", 27, NAVY)
    for i, x in enumerate((0, 1, 2, 3, 4)):
        a = 1 if tout else part(p, .18 * i, .18 * i + .15)
        g.pt(x, q(x), a=a); g.t(X + 10, 505 - 58 * i, f"$f({x})={q(x)}$", 24, a=a)
        if not tout and .02 < a < 1: g.tirets([x, x], [0, q(x)], BLEU)
def fo3(g, p): fo2(g, 1, True); g.courbe(q, -.4, 4.4, lisse(p))
def fo4(g, p):
    g.graphe((-1.2, 5.2), (-2, 5)); g.courbe(q, -.4, 4.4)
    x = -.3 + 4.6 * lisse(p); g.tirets([x, x], [-1.9, 4.8], ROUGE, lw=2.5); g.pt(x, q(x), ROUGE)
    g.t(X, 570, "Test de la droite verticale", 22, NAVY, GRAS)
    g.t(X, 505, "Chaque droite verticale coupe\nla courbe au plus une fois.", 20, linespacing=1.12)
    a = part(p, .35, .6); s = g.fig.add_axes([X / 1280, 150 / 720, 250 / 1280, 250 / 720]); s.set(xlim=(-1.5, 1.5), ylim=(-1.5, 1.5)); s.axis("off")
    if a:
        th = np.linspace(0, 6.284, 200); s.plot(np.cos(th), np.sin(th), c=GRIS, lw=4, alpha=a); s.plot([.5, .5], [-1.4, 1.4], "--", c=ROUGE, lw=2.5, alpha=a)
        s.plot([.5, .5], [.866, -.866], "o", ms=12, c=ROUGE, alpha=a); g.t(X + 260, 275, "Deux points :\nce cercle n’est pas\nla courbe d’une\nfonction.", 17, a=a, linespacing=1.12)
def fo5(g, p):
    g.graphe((-1.2, 5.2), (-2, 5)); g.courbe(q, -.4, 4.4)
    g.retenir(["À chaque $x$ du domaine,", "un seul nombre $f(x)$.", "Courbe : les points $(x\\,;\\,f(x))$."], p)

# ---------------------------------------------------------------- 2 domaine
dm = lambda x: np.sqrt(x + 1) / (x - 2)
def do1(g, p):
    g.graphe((-3.5, 3.5), (-4, 4)); f = lambda x: 1 / x
    g.courbe(f, -3.4, -.26, part(p, 0, .4)); g.courbe(f, .26, 3.4, part(p, .4, .8)); a = part(p, .7, 1)
    if a: g.ax.axvline(0, c=ROUGE, lw=3, ls="--", alpha=a); g.pt(0, 0, ROUGE, False, a)
    g.t(X, 560, r"$f(x)=\dfrac{1}{x}$", 30, NAVY); g.t(X, 450, "En $0$, la division est impossible :\n$f(0)$ n’existe pas.", 20, a=a, linespacing=1.12)
    g.t(X, 340, r"$D_f=\mathbb{R}\setminus\{0\}$", 27, VERT, a=a)
def do2(g, p):
    g.t(640, 590, "Trois conditions à connaître", 25, NAVY, GRAS, ha="center")
    for i, (e, c, n) in enumerate(((r"$\dfrac{f(x)}{g(x)}$", r"$g(x)\neq 0$", "dénominateur non nul"), (r"$\sqrt{g(x)}$", r"$g(x)\geq 0$", "sous la racine : positif ou nul"), (r"$\ln(g(x))$", r"$g(x)>0$", "strictement positif"))):
        a = part(p, .3 * i, .3 * i + .25); x = 60 + 395 * i
        g.cadre(x, 180, 370, 350, (BLEU, OR, VERT)[i], a); g.t(x + 185, 445, e, 34, NAVY, a=a, ha="center"); g.t(x + 185, 320, c, 30, (BLEU, "#94691c", VERT)[i], a=a, ha="center"); g.t(x + 185, 235, n, 16, a=a, ha="center")
def do3(g, p):
    g.t(640, 535, r"$f(x)=\dfrac{\sqrt{x+1}}{x-2}$", 40, NAVY, ha="center")
    for i, (a_, b, c) in enumerate((("La racine impose", r"$x+1\geq 0$", r"$x\geq{-1}$"), ("Le dénominateur impose", r"$x-2\neq 0$", r"$x\neq 2$"))):
        y = 370 - 120 * i; k = .45 * i
        g.t(170, y, a_, 21, a=part(p, k, k + .15)); g.t(560, y, b, 28, BLEU, a=part(p, k + .1, k + .25)); g.t(790, y, "donc", 20, a=part(p, k + .25, k + .35)); g.t(910, y, c, 30, VERT, a=part(p, k + .25, k + .4))
def do4(g, p):
    g.graphe((-3.2, 6.2), (-5, 5), (40, 270, 660, 350)); ax = g.ax
    g.courbe(dm, -1, 1.64, part(p, .35, .65)); g.courbe(dm, 2.42, 6, part(p, .65, .95)); g.tirets([2, 2], [-5, 5], ROUGE, part(p, .3, .4), 2.5); g.pt(-1, 0, BLEU, a=part(p, .35, .4))
    g.cadre(40, 128, 660, 126, "#dfe7ef"); s = g.fig.add_axes([54 / 1280, 138 / 720, 632 / 1280, 106 / 720]); s.set(xlim=(-3.2, 6.2), ylim=(-1, 1)); s.axis("off")
    s.annotate("", (6.2, 0), (-3.2, 0), arrowprops=dict(arrowstyle="-|>", color=GRIS, lw=1.6)); e = part(p, 0, .35)
    if e: s.plot([-1, -1 + 7 * e], [0, 0], c=VERT, lw=8, solid_capstyle="butt")
    s.plot([-1], [0], "o", ms=14, c=VERT, zorder=5)
    if e > .5: s.plot([2], [0], "o", ms=14, mfc="white", mec=ROUGE, mew=3, zorder=6)
    s.text(-1, -.7, "−1", ha="center", va="center", fontsize=15); s.text(2, -.7, "2", ha="center", va="center", fontsize=15, color=ROUGE)
    g.t(X, 570, "On prend l’intersection", 22, NAVY, GRAS); g.t(X, 505, r"$x\geq{-1}$   et   $x\neq 2$", 26, a=part(p, 0, .2)); g.t(X, 425, r"$D_f=[-1\,,\,2[\;\cup\;]2\,,{+\infty}[$", 25, VERT, a=part(p, .3, .5))
def do5(g, p): 
    g.graphe((-3.2, 6.2), (-5, 5)); g.courbe(dm, -1, 1.64); g.courbe(dm, 2.42, 6); g.tirets([2, 2], [-5, 5], ROUGE); g.pt(-1, 0, BLEU)
    g.retenir(["1.  Écrire toutes les conditions.", "2.  Résoudre chacune d’elles.", "3.  Prendre leur intersection."], p)

# ---------------------------------------------------------------- 3 limite
ligne = lambda x: x + 2
def li_g(g): g.graphe((-1, 5), (-1, 7)); g.courbe(ligne, -.9, 4.7); g.pt(2, 4, BLEU, False)
def li1(g, p):
    li_g(g); g.t(X, 550, r"$f(x)=\dfrac{x^2-4}{x-2}$", 30, NAVY); a = part(p, .3, .6)
    g.t(X, 435, r"en $2$ :   $\dfrac{0}{0}$", 28, ROUGE, a=a); g.t(X, 345, "$f$ n’est pas définie en $2$.\nMais près de $2$, que fait $f(x)$ ?", 20, a=part(p, .6, .9), linespacing=1.12)
def li2(g, p):
    li_g(g); g.t(X, 575, "On s’approche de $2$", 22, NAVY, GRAS); e = .05 ** lisse(p)
    for sg, c, n, y in ((-1, VERT, "par la gauche", 470), (1, OR, "par la droite", 340)):
        x = 2 + sg * 2 * e; g.tirets([x, x, 0], [0, x + 2, x + 2], c); g.pt(x, x + 2, c)
        g.t(X, y + 38, n, 18, c if sg < 0 else "#94691c", GRAS); g.t(X, y - 10, f"$x={nb(x)}$     $f(x)={nb(x + 2)}$", 23)
def li3(g, p):
    li_g(g); g.t(X, 575, "On factorise, puis on simplifie", 22, NAVY, GRAS)
    g.t(X, 480, r"$\dfrac{x^2-4}{x-2}=\dfrac{(x-2)(x+2)}{x-2}$", 25, a=part(p, 0, .3)); g.t(X, 390, r"$=x+2$   pour $x\neq 2$", 25, a=part(p, .35, .6))
    a = part(p, .7, 1); g.cadre(X, 235, 440, 95, VERT, a); g.t(X + 220, 283, r"$\lim_{x\to 2}\,f(x)=4$", 29, VERT, a=a, ha="center"); g.tirets([2, 2, 0], [0, 4, 4], VERT, a)
def li4(g, p):
    g.graphe((-1, 5), (-1, 6)); g.courbe(lambda x: .5 * x + 1, -.9, 2); g.courbe(lambda x: .5 * x + 3, 2, 4.7); g.pt(2, 2, BLEU); g.pt(2, 4, BLEU, False)
    e = 1.8 * (1 - lisse(p)) + .06; g.pt(2 - e, .5 * (2 - e) + 1, VERT); g.pt(2 + e, .5 * (2 + e) + 3, OR)
    g.t(X, 575, "Quand il n’y a pas de limite", 22, NAVY, GRAS); g.t(X, 490, r"$\lim_{x\to 2^-}\,f(x)=2$", 27, VERT, a=part(p, .4, .7)); g.t(X, 400, r"$\lim_{x\to 2^+}\,f(x)=4$", 27, "#94691c", a=part(p, .5, .8))
    g.t(X, 300, "Deux valeurs différentes :\npas de limite en $2$.", 21, ROUGE, a=part(p, .8, 1), linespacing=1.12)
def li5(g, p): li_g(g); g.tirets([2, 2, 0], [0, 4, 4], VERT); g.retenir([r"$\lim_{x\to a}\,f(x)=L$  signifie :", "à gauche et à droite de $a$,", "$f(x)$ tend vers la même valeur $L$."], p)

# ---------------------------------------------------------------- 4 continuité
cu = lambda x: .25 * (x - 2) ** 3 - .75 * (x - 2) + 2.5
def co1(g, p):
    g.graphe((-1, 5), (-1, 6)); g.courbe(cu, -.1, 4.3, lisse(p)); x = -.1 + 4.4 * lisse(p); g.pt(x, cu(x), OR, r=17)
    g.t(X, 570, "L’image à garder", 22, NAVY, GRAS); g.t(X, 490, "On trace la courbe\nsans lever le crayon.", 23, linespacing=1.12)
def co2(g, p):
    g.graphe((-1, 5), (-1, 6), grad=False); g.courbe(cu, -.1, 4.3); a = 3; e = 1.4 * (1 - lisse(p)) + .001
    for s, c in ((-1, VERT), (1, OR)): x = a + s * e; g.tirets([x, x], [0, cu(x)], c); g.pt(x, cu(x), c)
    g.pt(a, cu(a), BLEU); g.lab(a, -.4, "$a$", taille=22, ha="center"); g.lab(-.2, cu(a), "$f(a)$", taille=20, ha="right"); g.tirets([a, a, 0], [0, cu(a), cu(a)])
    g.t(X, 575, "$f$ est continue en $a$ si :", 22, NAVY, GRAS); g.t(X, 500, "1.  $f(a)$ existe", 22, a=part(p, .1, .3)); g.t(X, 435, "2.  la limite en $a$ existe", 22, a=part(p, .4, .6)); g.t(X, 370, "3.  les deux sont égales", 22, a=part(p, .7, .85))
    b = part(p, .8, 1); g.cadre(X, 225, 440, 95, VERT, b); g.t(X + 220, 273, r"$\lim_{x\to a}\,f(x)=f(a)$", 28, VERT, a=b, ha="center")
def co_k(g, k):
    g.graphe((-2, 4), (-1, 5.4)); g.courbe(lambda x: x**2, -1.9, 1); g.courbe(lambda x: x + k, 1, 3.6, c=OR); g.pt(1, 1 + k, OR, k < .01); g.pt(1, 1, BLEU)
    g.t(X, 575, "Exemple : recoller deux morceaux", 21, NAVY, GRAS); g.t(X, 510, r"$f(x)=x^2$   si $x\leq 1$", 24, BLEU); g.t(X, 455, "$f(x)=x+k$   si $x>1$", 24, "#94691c")
def co3(g, p):
    co_k(g, 1.5); a = part(p, .2, .5)
    if a: g.ax.annotate("", (1, 2.35), (1, 1.15), arrowprops=dict(arrowstyle="<->", color=ROUGE, lw=3, alpha=a)); g.lab(1.15, 1.7, "saut", ROUGE, 18, a)
    g.t(X, 370, "À gauche :  $f(1)=1$", 22, a=part(p, .3, .5)); g.t(X, 310, "À droite :  la limite vaut $1+k$", 22, a=part(p, .6, .8)); g.t(X, 235, "Ici $k=1{,}5$ : discontinue en $1$.", 21, ROUGE, a=part(p, .8, 1))
def co4(g, p):
    k = 1.5 * (1 - part(p, .1, .7)); co_k(g, k); g.t(X, 370, f"$k={nb(k)}$", 30, NAVY)
    a = part(p, .65, .85); g.t(X, 300, "$1+k=1$   donc   $k=0$", 25, a=a); g.t(X, 230, "Les morceaux se rejoignent :\n$f$ est continue en $1$.", 20, VERT, a=part(p, .8, 1), linespacing=1.12)
def co5(g, p):
    g.graphe((-2, 4), (-1, 5.4)); g.courbe(lambda x: x**2, -1.9, 1); g.courbe(lambda x: x, 1, 3.6, c=OR); g.pt(1, 1, BLEU)
    g.retenir([r"$\lim_{x\to a^-}\,f(x)=\lim_{x\to a^+}\,f(x)=f(a)$", "Calculer $f(a)$, puis la limite à", "gauche et à droite, et comparer."], p)

# ---------------------------------------------------------------- 5 dérivée
ca = lambda x: x**2
def de_g(g): g.graphe((-1.6, 3.6), (-1.6, 8)); g.courbe(ca, -1.2, 2.75)
def droite(g, a, m, c, x0=-1.5, x1=3.5, al=1): 
    x = np.array([x0, x1]); g.ax.plot(x, a * a + m * (x - a), c=c, lw=3, alpha=al)
def de1(g, p):
    de_g(g); x = -.9 + 3.2 * lisse(p); m = 2 * x; w = .9 / np.hypot(1, m * .54); g.ax.plot([x - w, x + w], [x * x - m * w, x * x + m * w], c=OR, lw=5); g.pt(x, x * x, NAVY)
    g.t(X, 570, "Une vitesse de variation", 22, NAVY, GRAS); g.t(X, 490, "La pente de la courbe\nchange d’un point à l’autre.", 21, linespacing=1.12); g.t(X, 380, f"pente $={nb(m, 1)}$", 28, "#94691c")
def de2(g, p):
    de_g(g); x = 2.6 - 1.58 * lisse(p); m = x + 1; droite(g, 1, m, OR); g.tirets([1, x, x], [1, 1, x * x], VERT); g.pt(1, 1, NAVY); g.pt(x, x * x, OR)
    g.t(X, 570, "La droite entre deux points", 22, NAVY, GRAS); g.t(X, 480, r"pente $=\dfrac{f(x)-f(1)}{x-1}$", 26); g.t(X, 375, f"$x={nb(x)}$", 26); g.t(X, 310, f"pente $={nb(m)}$", 28, "#94691c")
def de3(g, p):
    de_g(g); droite(g, 1, 2, VERT); g.pt(1, 1, NAVY); g.lab(2.25, 2.7, "tangente", VERT, 18)
    g.t(X, 575, "La dérivée de $f$ en $a$", 22, NAVY, GRAS); g.cadre(X, 410, 490, 125, VERT); g.t(X + 245, 473, r"$f\,'(a)=\lim_{x\to a}\,\dfrac{f(x)-f(a)}{x-a}$", 26, VERT, ha="center")
    g.t(X, 345, "si cette limite existe et est finie.", 19, a=part(p, .2, .5)); g.t(X, 270, "C’est le coefficient directeur\nde la tangente en $a$.", 21, a=part(p, .5, .9), linespacing=1.12)
def de4(g, p):
    de_g(g); droite(g, 1, 2, VERT); g.pt(1, 1, NAVY); g.t(X, 580, "Exemple : $f(x)=x^2$ en $a=1$", 22, NAVY, GRAS)
    g.t(X, 495, r"$\dfrac{x^2-1}{x-1}=\dfrac{(x-1)(x+1)}{x-1}=x+1$", 23, a=part(p, 0, .25)); g.t(X, 400, r"$f\,'(1)=\lim_{x\to 1}\,(x+1)=2$", 25, VERT, a=part(p, .3, .55))
    g.t(X, 320, "Tangente :  $y=1+2(x-1)$", 23, a=part(p, .6, .8)); g.t(X, 265, "soit  $y=2x-1$", 23, a=part(p, .75, .95))
def de5(g, p):
    g.graphe((-3, 3), (-1, 4)); g.courbe(lambda x: -x, -2.8, 0, part(p, 0, .3)); g.courbe(lambda x: x, 0, 2.8, part(p, .3, .6)); g.pt(0, 0, ROUGE, a=part(p, .6, .8))
    g.lab(-1.55, 2.6, "pente $-1$", VERT, 20, part(p, .3, .5), "left"); g.lab(1.35, 2.6, "pente $+1$", "#94691c", 20, part(p, .6, .8), "right")
    g.t(X, 570, "Attention :  $f(x)=|x|$ en $0$", 22, NAVY, GRAS); g.t(X, 480, "Continue en $0$…", 22, VERT, a=part(p, .5, .7)); g.t(X, 400, "mais deux pentes différentes :\nnon dérivable en $0$.", 21, ROUGE, a=part(p, .8, 1), linespacing=1.12)
def de6(g, p): de_g(g); droite(g, 1, 2, VERT); g.pt(1, 1, NAVY); g.retenir(["$f\\,'(a)$ : la pente de la tangente en $a$.", "Tangente : $y=f(a)+f\\,'(a)(x-a)$", "Dérivable en $a$ ⟹ continue en $a$.".replace("⟹", r"$\Rightarrow$")], p)

# ---------------------------------------------------------------- 6 variations
cb = lambda x: x**3 - 3 * x
def va_g(g, p=1):
    g.graphe((-2.6, 2.6), (-3.6, 3.6))
    for a, b, c in ((-2.12, -1, VERT), (-1, 1, ROUGE), (1, 2.12, VERT)): g.courbe(cb, a, b, min(max((-2.12 + 4.24 * p - a) / (b - a), 0), 1), c)
def va1(g, p):
    e = lisse(p); va_g(g, max(e, .01)); x = -2.12 + 4.24 * e; m = 3 * x * x - 3; w = .55 / np.hypot(1, m * .54); g.ax.plot([x - w, x + w], [cb(x) - m * w, cb(x) + m * w], c=OR, lw=5); g.pt(x, cb(x), NAVY)
    g.t(X, 575, "Le signe de la dérivée", 22, NAVY, GRAS); g.t(X, 495, "$f\\,'(x)>0$ :  $f$ croissante", 24, VERT); g.t(X, 435, "$f\\,'(x)<0$ :  $f$ décroissante", 24, ROUGE)
    g.t(X, 340, f"$f\\,'(x)={nb(m, 1)}$", 28, "#94691c")
def va2(g, p):
    va_g(g); g.t(X, 575, "Exemple : $f(x)=x^3-3x$", 23, NAVY, GRAS)
    g.t(X, 495, r"$f\,'(x)=3x^2-3$", 26, a=part(p, 0, .25)); g.t(X, 435, r"$f\,'(x)=3(x-1)(x+1)$", 26, a=part(p, .3, .55)); g.t(X, 350, "$f\\,'(x)=0$   pour   $x=-1$  et  $x=1$", 23, "#94691c", a=part(p, .65, .9))
    for x in (-1, 1): g.pt(x, cb(x), OR, a=part(p, .65, .9)); g.tirets([x - .6, x + .6], [cb(x)] * 2, OR, part(p, .65, .9), 3)
def va3(g, p):
    x0, x1, y0, y1 = 130, 1150, 150, 600; g.cadre(x0, y0, x1 - x0, y1 - y0, NAVY)
    for y in (520, 420): g.bg.plot([x0, x1], [y, y], c=NAVY, lw=1.5)
    g.bg.plot([290, 290], [y0, y1], c=NAVY, lw=1.5); 
    for y, s in ((560, "$x$"), (470, "$f\\,'(x)$"), (285, "$f(x)$")): g.t(210, y, s, 25, NAVY, ha="center")
    xs = (345, 580, 830, 1090)
    for x, s in zip(xs, (r"$-\infty$", "$-1$", "$1$", r"$+\infty$")): g.t(x, 560, s, 23, ha="center")
    for i, (s, c) in enumerate((("$+$", VERT), ("$-$", ROUGE), ("$+$", VERT))): g.t((xs[i] + xs[i + 1]) / 2, 470, s, 30, c, a=part(p, .1 * i, .1 * i + .15), ha="center")
    for x in xs[1:3]: g.t(x, 470, "$0$", 22, a=part(p, .2, .3), ha="center")
    ys = (195, 370, 195, 370)
    for i, (s, c) in enumerate(((r"$-\infty$", ENCRE), ("$2$", VERT), ("$-2$", ROUGE), (r"$+\infty$", ENCRE))): g.t(xs[i], ys[i], s, 25, c, a=part(p, .35 + .15 * i, .5 + .15 * i), ha="center")
    for i in range(3):
        a = part(p, .4 + .15 * i, .55 + .15 * i); dy = 25 if ys[i + 1] > ys[i] else -25
        if a: g.bg.annotate("", (xs[i + 1] - 45, ys[i + 1] - dy), (xs[i] + 45, ys[i] + dy), arrowprops=dict(arrowstyle="-|>", color=(VERT, ROUGE, VERT)[i], lw=3.5, mutation_scale=24, alpha=a))
def va4(g, p):
    va_g(g); a, b = part(p, .1, .3), part(p, .5, .7); g.pt(-1, 2, OR, a=a); g.pt(1, -2, OR, a=b); g.lab(-1, 2.6, "maximum local", VERT, 18, a, "center"); g.lab(1, -2.6, "minimum local", ROUGE, 18, b, "center")
    g.t(X, 575, "Les extremums", 22, NAVY, GRAS); g.t(X, 490, "$f\\,'$ passe de $+$ à $-$ en $-1$ :\nmaximum local  $f(-1)=2$", 21, a=a, linespacing=1.12); g.t(X, 370, "$f\\,'$ passe de $-$ à $+$ en $1$ :\nminimum local  $f(1)=-2$", 21, a=b, linespacing=1.12)
def va5(g, p): va_g(g); g.pt(-1, 2); g.pt(1, -2); g.retenir(["1.  Domaine et limites aux bornes.", "2.  Calculer $f\\,'$ et étudier son signe.", "3.  Dresser le tableau de variations.", "4.  Lire les extremums."], p)

# ---------------------------------------------------------------- 7 branches infinies
hy = lambda x: 2 + 1 / x
ob = lambda x: x + 1 / x
def br1(g, p):
    g.graphe((-5, 5), (-4, 8)); g.courbe(hy, -4.8, -.19, 1, "#b9cfdf"); g.courbe(hy, .185, 4.8, 1, "#b9cfdf"); e = part(p, 0, .8)
    x = 3 * (1 - e) + .19 * e; g.courbe(hy, 3, .185, e); g.courbe(hy, -3, -.19, e); g.ax.axvline(0, c=ROUGE, ls="--", lw=3); g.pt(3 + (.185 - 3) * e, hy(3 + (.185 - 3) * e), OR)
    g.t(X, 565, r"$g(x)=\dfrac{2x+1}{x}$", 28, NAVY); g.t(X, 470, "Asymptote verticale", 22, ROUGE, GRAS); g.t(X, 385, r"$\lim_{x\to 0^+}\,g(x)=+\infty$", 26, a=part(p, .3, .6)); g.t(X, 295, "Droite d’équation  $x=0$", 23, ROUGE, a=part(p, .7, 1))
def br2(g, p):
    g.graphe((-1, 11), (-1, 6), xt=range(2, 11, 2)); x1 = .25 + 10 * lisse(p); g.courbe(hy, .25, 10.4, 1, "#b9cfdf"); g.courbe(hy, .25, x1); g.pt(x1, hy(x1), OR); g.tirets([-1, 10.8], [2, 2], VERT, lw=3); g.ax.plot([x1, x1], [2, hy(x1)], c=ROUGE, lw=3)
    g.t(X, 565, r"$g(x)=2+\dfrac{1}{x}$", 28, NAVY); g.t(X, 470, "Asymptote horizontale", 22, VERT, GRAS); g.t(X, 385, r"$\lim_{x\to \pm\infty}\,g(x)=2$", 26, a=part(p, .4, .7)); g.t(X, 295, "Droite d’équation  $y=2$", 23, VERT, a=part(p, .7, 1))
def br_o(g, asy=1): 
    g.graphe((-5, 5), (-6, 6)); g.courbe(ob, -4.8, -.18); g.courbe(ob, .18, 4.8)
    if asy: g.ax.plot([-5, -5 + 10 * asy], [-5, -5 + 10 * asy], "--", c=OR, lw=3)
def br3(g, p):
    br_o(g, 0); g.t(X, 580, "Asymptote oblique", 22, "#94691c", GRAS); g.t(X, 495, r"$f(x)=\dfrac{x^2+1}{x}=x+\dfrac{1}{x}$", 26, NAVY)
    g.t(X, 380, r"$a=\lim_{x\to\pm\infty}\,\dfrac{f(x)}{x}=1$", 25, a=part(p, .2, .5)); g.t(X, 275, r"$b=\lim_{x\to\pm\infty}\,(f(x)-x)=0$", 25, a=part(p, .6, .9))
def br4(g, p):
    br_o(g, part(p, 0, .3)); x = .9 + 3.8 * part(p, .3, 1); g.ax.plot([x, x], [x, ob(x)], c=ROUGE, lw=4); g.pt(x, ob(x), BLEU); g.pt(x, x, OR)
    g.t(X, 570, "Droite d’équation  $y=x$", 24, "#94691c", GRAS); g.t(X, 485, "L’écart entre la courbe et la droite\nest $1/x$ : il tend vers $0$.", 20, linespacing=1.12); g.t(X, 375, f"$x={nb(x, 1)}$", 25); g.t(X, 315, f"écart $={nb(1 / x)}$", 27, ROUGE)
def br5(g, p): br_o(g); g.retenir(["Verticale $x=a$ : limite infinie en $a$.", r"Horizontale $y=b$ : $f(x)\to b$ en $\pm\infty$.", r"Oblique $y=ax+b$ :", r"$f(x)-(ax+b)\to 0$ en $\pm\infty$."], p)

# ---------------------------------------------------------------- 8 intégrale
def in_g(g, aire=1, c=BLEU):
    g.graphe((-.6, 4), (-1, 11), yt=range(2, 11, 2))
    if aire > 0: x = np.linspace(1, 1 + 2 * aire, 200); g.ax.fill_between(x, x * x, color=c, alpha=.28, lw=0)
    g.courbe(ca, -.5, 3.25); g.tirets([1, 1], [0, 1]); g.tirets([3, 3], [0, 9])
def in1(g, p):
    in_g(g, part(p, .1, .8)); g.t(X, 575, "Une aire sous une courbe", 22, NAVY, GRAS); g.t(X, 490, r"$\int_1^3 x^2\,dx$", 36, BLEU, a=part(p, .3, .6)); g.t(X, 350, "L’aire entre la courbe de $x^2$,\nl’axe des abscisses,\net les droites $x=1$ et $x=3$.", 20, a=part(p, .5, .8), linespacing=1.12)
def in2(g, p):
    N = (4, 8, 16, 32, 64); n = N[min(int(p * 5), 4)]; g.graphe((-.6, 4), (-1, 11), yt=range(2, 11, 2)); h = 2 / n; x = 1 + h * np.arange(n)
    g.ax.bar(x, x**2, h, align="edge", color=OR, alpha=.45, ec="#94691c", lw=1.4 if n < 40 else .5); g.courbe(ca, -.5, 3.25)
    g.t(X, 575, "On découpe en rectangles", 22, NAVY, GRAS); g.t(X, 485, f"{n} rectangles", 25); g.t(X, 420, f"aire totale $={nb((x**2).sum() * h)}$", 27, "#94691c"); g.t(X, 325, "Plus ils sont fins, plus on\ns’approche de l’aire exacte.", 20, linespacing=1.12)
def in3(g, p):
    in_g(g); g.t(X, 580, "Pour calculer : une primitive", 22, NAVY, GRAS); g.t(X, 510, "$F$ est une primitive de $f$ si  $F\\,'=f$", 20, a=part(p, 0, .25))
    a = part(p, .35, .6); g.cadre(X, 360, 490, 105, VERT, a); g.t(X + 245, 413, r"$\int_a^b f(x)\,dx=F(b)-F(a)$", 26, VERT, a=a, ha="center"); g.t(X, 295, "Formule de Newton–Leibniz,\npour $f$ continue sur $[a\\,,\\,b]$.", 19, a=part(p, .65, .9), linespacing=1.12)
def in4(g, p):
    in_g(g, 1, VERT); g.t(X, 580, "Exemple : $f(x)=x^2$ entre $1$ et $3$", 21, NAVY, GRAS); g.t(X, 500, r"Primitive :  $F(x)=\dfrac{x^3}{3}$", 25, a=part(p, 0, .2))
    g.t(X, 385, r"$\int_1^3 x^2\,dx=\left[\dfrac{x^3}{3}\right]_1^3=9-\dfrac{1}{3}$", 27, a=part(p, .3, .55)); a = part(p, .7, .95); g.cadre(X, 185, 400, 105, VERT, a); g.t(X + 200, 238, r"$=\dfrac{26}{3}\approx 8{,}67$", 27, VERT, a=a, ha="center")
def in5(g, p): in_g(g, 1, VERT); g.retenir([r"Si $f\geq 0$ : l’intégrale est une aire.", "1.  Trouver une primitive $F$.", "2.  Calculer $F(b)-F(a)$."], p)


ANCIENS = [
 ("fonction", "Qu’est-ce qu’une fonction ?", [
  ("Une fonction est une règle : à chaque réel $x$ de son domaine, elle associe un seul nombre, noté $f(x)$.", fo1),
  ("Prenons $f(x)=x^2-4x+3$. On remplace $x$ par $0$, on trouve $3$. Par $1$, on trouve $0$. Par $2$, on trouve $-1$, et ainsi de suite.", fo2),
  ("Chaque couple $(x\\,;\\,f(x))$ est un point du plan. Tous ces points ensemble forment la courbe de la fonction.", fo3),
  ("Pour reconnaître une fonction, on déplace une droite verticale : elle ne doit jamais couper la courbe en deux points.", fo4),
  ("À retenir : à chaque $x$ du domaine, un seul résultat $f(x)$.", fo5)]),
 ("domaine", "Le domaine de définition", [
  ("Le domaine de définition de $f$ est l’ensemble des réels $x$ pour lesquels $f(x)$ existe. Pour $1/x$, il faut exclure $0$.", do1),
  ("Trois règles suffisent souvent : un dénominateur non nul, une racine d’un nombre positif ou nul, un logarithme d’un nombre strictement positif.", do2),
  ("Exemple : racine de $x+1$, sur $x-2$. La racine impose $x$ supérieur ou égal à $-1$. Le dénominateur impose $x$ différent de $2$.", do3),
  ("On prend l’intersection des deux conditions : tous les réels à partir de $-1$, sauf $2$. La courbe n’existe que sur ce domaine.", do4),
  ("À retenir : on écrit toutes les conditions, on les résout, puis on prend leur intersection.", do5)]),
 ("limite", "Qu’est-ce qu’une limite ?", [
  ("Voici une fonction qui n’est pas définie en $2$ : on obtient zéro sur zéro. Mais que fait $f(x)$ quand $x$ s’approche de $2$ ?", li1),
  ("Approchons-nous de $2$ par la gauche, puis par la droite. Des deux côtés, $f(x)$ se rapproche de $4$.", li2),
  ("Le calcul le confirme : on factorise, on simplifie par $x-2$, il reste $x+2$, qui tend vers $4$.", li3),
  ("Attention : si la gauche et la droite donnent deux valeurs différentes, la fonction n’a pas de limite en ce point.", li4),
  ("À retenir : la limite existe quand $f(x)$ tend vers la même valeur à gauche et à droite.", li5)]),
 ("continuite", "La continuité d’une fonction", [
  ("Une fonction est continue sur un intervalle quand on peut tracer sa courbe sans lever le crayon.", co1),
  ("Plus précisément, $f$ est continue en $a$ si $f(a)$ existe, si la limite en $a$ existe, et si les deux sont égales.", co2),
  ("Exemple : $x^2$ jusqu’à $1$, puis $x+k$ après $1$. Avec $k=1{,}5$, la courbe saute : la fonction est discontinue en $1$.", co3),
  ("Pour recoller les deux morceaux, il faut que $1+k$ soit égal à $1$, donc $k=0$. La fonction devient continue.", co4),
  ("À retenir : on calcule $f(a)$, la limite à gauche, la limite à droite, puis on compare.", co5)]),
 ("derivee", "Qu’est-ce que la dérivée ?", [
  ("La dérivée mesure la vitesse à laquelle une fonction varie. En chaque point, elle donne la pente de la courbe.", de1),
  ("Pour la calculer en $1$, on trace la droite passant par deux points de la courbe, puis on rapproche le second point du premier.", de2),
  ("À la limite, la droite devient la tangente. Sa pente est le nombre dérivé, noté $f\\,'(a)$.", de3),
  ("Pour $x^2$ en $1$, le taux d’accroissement se simplifie en $x+1$, qui tend vers $2$. La dérivée vaut $2$, et la tangente est $y=2x-1$.", de4),
  ("Attention : la valeur absolue est continue en $0$, mais elle n’y est pas dérivable, car les pentes à gauche et à droite sont différentes.", de5),
  ("À retenir : la dérivée en $a$ est la pente de la tangente. Si $f$ est dérivable en $a$, elle est continue en $a$.", de6)]),
 ("variations", "Étudier les variations", [
  ("Le signe de la dérivée donne le sens de variation : dérivée positive, la fonction monte. Dérivée négative, elle descend.", va1),
  ("Exemple : $x^3-3x$. Sa dérivée est $3x^2-3$, que l’on factorise. Elle s’annule en $-1$ et en $1$.", va2),
  ("On range tout dans le tableau de variations : le signe de $f\\,'$, puis les flèches, puis les valeurs et les limites aux bornes.", va3),
  ("En $-1$, la dérivée passe de plus à moins : c’est un maximum local. En $1$, elle passe de moins à plus : c’est un minimum local.", va4),
  ("À retenir : domaine, limites, dérivée, signe, tableau, extremums.", va5)]),
 ("branches-infinies", "Les branches infinies", [
  ("Étudier les branches infinies, c’est voir comment la courbe part à l’infini. Ici, elle monte sans limite près de $0$ : l’axe $x=0$ est asymptote verticale.", br1),
  ("Quand $x$ devient très grand, $g(x)$ se rapproche de $2$ : la droite $y=2$ est asymptote horizontale.", br2),
  ("Autre exemple : $f(x)=x+1/x$. On cherche une droite $y=ax+b$. Le quotient $f(x)/x$ donne $a=1$, puis $f(x)-x$ donne $b=0$.", br3),
  ("La droite $y=x$ est asymptote oblique : l’écart entre la courbe et la droite tend vers $0$.", br4),
  ("À retenir : trois asymptotes possibles, verticale, horizontale ou oblique. Ce sont les limites qui décident.", br5)]),
 ("integrale", "Qu’est-ce que l’intégrale ?", [
  ("Quand une fonction est positive, son intégrale entre $1$ et $3$ est l’aire située sous sa courbe, entre ces deux bornes.", in1),
  ("Pour l’approcher, on découpe cette aire en rectangles. Plus ils sont nombreux et fins, plus le résultat est précis.", in2),
  ("Pour la calculer exactement, on cherche une primitive $F$, c’est-à-dire une fonction dont la dérivée est $f$. L’intégrale vaut $F(b)-F(a)$.", in3),
  ("Pour $x^2$, une primitive est $x^3$ sur $3$. Entre $1$ et $3$, on obtient $9$ moins un tiers, soit $26$ sur $3$, environ $8{,}67$.", in4),
  ("À retenir : trouver une primitive, puis calculer $F(b)-F(a)$.", in5)]),
]

