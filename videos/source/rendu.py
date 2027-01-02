"""python3 rendu.py controle | textes | apercu | rendu [slug ...]
Sortie : ../economie/*.mp4, ../gestion/*.mp4 et ../textes.js (texte lu par la voix)."""
import json, sys, subprocess
from multiprocessing import Pool
from notions import *
import notions_anm
from notions_td import REPONSES
def modules(slug): return [m for m in PLAN if chapitre(m, slug)] or [m for m in REPONSES if slug in [v[0] for _, v in REPONSES[m]]]
COUL = {"economie": ("Mathématiques 1 – Économie S1", "#347ba5", "Économie S1"), "gestion": ("Mathématiques – Gestion S1", "#188675", "Gestion S1"), "anm": ("Analyse Numérique Matricielle – Finance et Actuariat", "#6b4fa0", "ANM")}
V = ICI.parent
def ouverture(mod, slug, p):
    g = Page.__new__(Page); g.fig = plt.figure(figsize=(12.8, 7.2), dpi=150, facecolor=NAVY); g.bg = g.fig.add_axes([0, 0, 1, 1]); g.bg.set(xlim=(0, 1280), ylim=(0, 720)); g.bg.axis("off")
    ti = TOUT[slug][1]; z = chapitre(mod, slug); g.t(640, 500, ("Partie" if mod == "anm" else "Chapitre") + f" {z[0]} : {z[1]}" if z else "Réponses à vos difficultés", 21, "#f0d18b", GRAS, ha="center"); g.t(640, 395, ti, 46 if len(ti) < 32 else 37, "white", GRAS, ha="center")
    w = 160 * lisse(p); g.bg.plot([640 - w, 640 + w], [315, 315], c=OR, lw=4); g.t(640, 250, COUL[mod][0], 20, "#dce7f0", ha="center"); g.t(640, 200, "Pr. Mohamed MEHDAOUI", 20, "#f0d18b", ha="center"); return g
def pix(g): g.fig.canvas.draw(); b = np.asarray(g.fig.canvas.buffer_rgba())[:, :, :3].copy(); plt.close(g.fig); return b
ZX, ZY = slice(1215, 1470), slice(15, 90)
def badge(mod):
    g = Page("", ""); _, c, n = COUL[mod]; g.bg.add_patch(FancyBboxPatch((820, 666), 150, 36, boxstyle="round,pad=0,rounding_size=18", fc=c, ec="none")); g.t(895, 684, n, 13, "white", GRAS, ha="center"); return pix(g)[ZY, ZX]
def mots(s): return len(s.split())
def durees(slug): return [3.0] + [max(4.5, mots(dit(e)) / 2.45 + 1.2) for e in TOUT[slug][2]]
def rendre(slug):
    _, titre, etapes = TOUT[slug]; mods = modules(slug); ds = durees(slug); ffs = []
    for m in mods:
        (V / m).mkdir(exist_ok=True); ffs.append(subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", "1920x1080", "-r", "30", "-i", "-", "-threads", "1", "-c:v", "libx264", "-crf", "24", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(V / m / f"{slug}.tmp.mp4")], stdin=subprocess.PIPE))
    bs = [badge(m) for m in mods]
    for k, d in enumerate(ds):
        n = round(d * 30); act = max(1, round((d - 1.0) * 30)) if k else 30; prec = None
        for j in range(n):
            if j <= act:
                p = j / act
                if k == 0: fr = [pix(ouverture(m, slug, p)).tobytes() for m in mods]
                else:
                    f = etapes[k - 1][1]; c = f.cle(p) if hasattr(f, "cle") else (j if j == act else j // 2)
                    if c != prec:
                        prec = c; g = Page(titre, etapes[k - 1][0]); f(g, p); b = pix(g); fr = []
                        for z in bs: b[ZY, ZX] = z; fr.append(b.tobytes())
            for ff, x in zip(ffs, fr): ff.stdin.write(x)
    for m, ff in zip(mods, ffs):
        ff.stdin.close(); assert ff.wait() == 0; (V / m / f"{slug}.tmp.mp4").rename(V / m / f"{slug}.mp4")
    aff = {"fonction": 3, "domaine": 4, "limite": 3, "continuite": 2, "derivee": 3, "variations": 4, "branches-infinies": 4, "etude-complete": 5, "primitive": 2, "proprietes-integrale": 2, "choisir-methode": 3, "domaine-deux-variables": 3, "homogene": 4, "produit-matrices": 2, "determinant": 2, "cofacteurs": 2, "systemes": 3, "convexite": 3, "regles-derivation": 1, "cramer": 2, "matrice-inverse": 2, "limite-polaires": 2, "anm-grande-dimension": 1, "anm-cout": 2, "anm-gauss": 2, "anm-pivotage": 4, "anm-lu": 1, "anm-cholesky": 3, "anm-jacobi": 2, "anm-gauss-seidel": 3, "anm-convergence": 2, "anm-triangulaires": 2, "td1-ex1": 7, "td3-ex4": 11, "td4-ex6": 2, "td4-ex1": 4, "td1-ex2-eco": 6}.get(slug, 1)
    g = Page(titre, ""); etapes[aff - 1][1](g, 1); g.fig.savefig(f"/tmp/{slug}.png", dpi=75); plt.close(g.fig)
    for m in mods: subprocess.check_call(["ffmpeg", "-y", "-v", "error", "-i", f"/tmp/{slug}.png", "-vf", "crop=960:406:0:56,pad=960:540:0:0:0x173653,scale=720:-2", "-q:v", "5", str(V / m / f"{slug}.jpg")])
    print(slug, f"{sum(ds):.0f} s", flush=True)
def controle(slug):
    out = []
    for i, e in enumerate(TOUT[slug][2]):
        g = Page(TOUT[slug][1], e[0]); e[1](g, 1); g.fig.canvas.draw(); r = g.fig.canvas.get_renderer(); bb = []
        for tx in g.bg.texts:
            if not tx.get_text().strip() or (tx.get_alpha() or 1) < .1: continue
            b = tx.get_window_extent(r); s = tx.get_text()[:38]; x0, x1, y0, y1 = b.x0 / 1.5, b.x1 / 1.5, b.y0 / 1.5, b.y1 / 1.5
            if x0 < 8 or x1 > 1272 or y0 < 3 or y1 > 717 or (y1 > 118 and y0 < 104): out.append(f"{slug}#{i+1} BORD {s!r} x{x0:.0f}-{x1:.0f} y{y0:.0f}-{y1:.0f}")
            for (s2, a0, a1, c0, c1) in bb:
                if min(x1, a1) - max(x0, a0) > 4 and min(y1, c1) - max(y0, c0) > 7: out.append(f"{slug}#{i+1} CHOC {s!r} / {s2!r} {min(y1,c1)-max(y0,c0):.0f}px")
            bb.append((s, x0, x1, y0, y1))
        if equilibrer(e[0], 90).count("\n") > 1: out.append(f"{slug}#{i+1} LEGENDE 3 lignes")
        g.fig.savefig(f"/tmp/ap/{slug}_{i+1}.png", dpi=50); plt.close(g.fig)
    return out
if __name__ == "__main__":
    mode, ch = sys.argv[1], sys.argv[2:] or list(TOUT)
    if mode == "controle":
        Path("/tmp/ap").mkdir(exist_ok=True)
        with Pool(2) as P: print("\n".join(sum(P.map(controle, ch), [])))
    elif mode == "textes":
        for s in ch: print("##", s, *[f"\n  {dit(e)}" for e in TOUT[s][2]])
    else:
        d = {}
        for s in TOUT:
            t = 0; l = []
            for x, y in zip(durees(s), [TOUT[s][1]] + [dit(e) for e in TOUT[s][2]]): l.append([round(t, 2), y]); t += x
            d[s] = l
        (V / "textes.js").write_text("window.VIDEO_TEXTES = " + json.dumps(d, ensure_ascii=False, indent=0) + ";\n")
        if mode == "rendu":
            ch = [c for c in ch if sys.argv[2:] or not all((V / m / f"{c}.jpg").exists() for m in modules(c))]  # reprend où on s’est arrêté
            with Pool(3) as P: P.map(rendre, ch, chunksize=1)
