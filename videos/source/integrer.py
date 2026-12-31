"""Écrit la rubrique vidéo dans les deux pages de module, à partir de notions.py."""
import re
from notions import PLAN, TOUT
import notions_anm
from pathlib import Path
R = Path(__file__).resolve().parents[2]
PAGES = {"economie": ("mathematiques1.html", "Économie S1"), "gestion": ("mathematiques-gestion.html", "Gestion S1"), "anm": ("analysenumeriquematricielle.html", "Analyse Numérique Matricielle")}
for m, (f, nom) in PAGES.items():
    b = f'''    <h3 id="videos">🎬 Petites vidéos explicatives – {nom}</h3>

    <p class="videos-aide">Choisissez {'une partie' if m == 'anm' else 'un chapitre'}, puis cliquez sur une vidéo.
        <label class="voix-choix" hidden><input type="checkbox" id="voix-active" checked> 🔊 Voix qui lit les explications</label>
    </p>

'''
    for i, (ch, l) in enumerate(PLAN[m]):
        b += f'''    <details class="videos-chapitre" id="videos-chapitre-{i+1}"{" open" if i == 0 else ""}>
        <summary>{'Partie' if m == 'anm' else 'Chapitre'} {i+1} : {ch} <span>{len(l)} vidéos</span></summary>
        <ul class="videos">
'''
        for s in l:
            t = TOUT[s][1]; b += f'''            <li data-video="{s}">
                <video controls preload="none" playsinline poster="./videos/{m}/{s}.jpg" src="./videos/{m}/{s}.mp4" aria-label="{t}"></video>
                <strong>{t}</strong>
            </li>
'''
        b += "        </ul>\n    </details>\n\n"
    p = R / f; raw = p.read_bytes(); crlf = b"\r\n" in raw; h = raw.decode().replace("\r\n", "\n")
    z = re.search(r'[ \t]*<h3 id="recueil-td">' if m == "anm" else r'[ \t]*<h3 id="fiches">', h).start(); a = h.find('    <h3 id="videos">'); h = h[:a if a >= 0 else z] + b + h[z:]
    if "videos/lecteur.js" not in h: h = h.replace('<script src="decor.js', '<script src="videos/textes.js"></script>\n<script src="videos/lecteur.js?v=2"></script>\n<script src="decor.js')
    p.write_bytes((h.replace("\n", "\r\n") if crlf else h).encode())
