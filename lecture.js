/* Lecteur page par page du cours, des solutions de TD et des résumés.
   Adresse : lecture.html?m=<module>&doc=<fichier.pdf>. Seuls les documents présents sur la page du module sont ouverts.
   Une page est « lue » si elle reste affichée assez longtemps (DUREE) ; la liste des pages lues reste sur l'appareil. */
// Garder pdf.js 4.2.67 : les versions suivantes essayées (4.4 à 4.10) s'appuient sur une fonction absente de Safari (canvas filter)
// et y dessinent une barre noire à la place des ombres des blocs Beamer.
import * as pdfjs from './pdfjs/pdf-4.2.67.min.js';
pdfjs.GlobalWorkerOptions.workerSrc = new URL('./pdfjs/pdf.worker-4.2.67.min.js', import.meta.url).href;
const DUREE = { cours: 1000, autre: 3000 }; // le cours est formé de diapositives, souvent affichées par étapes
const P = window.PROGRESSION, $ = i => document.getElementById(i), q = new URLSearchParams(location.search);
const m = q.get('m'), M = Object.hasOwn(P.modules, m || '') ? P.modules[m] : null, fichier = q.get('doc') || '';
let pdf, n = 0, page = 1, zoom = 1, tache = null, minuteur = 0, tour = 0, type = 'autre';
const canvas = $('lc-canvas'), boite = $('lc-page'), message = t => { $('lc-message').textContent = t; $('lc-message').hidden = !t; canvas.hidden = !!t; };

function etat() { return P.lecture(m, fichier); }
function avancement() {
  const e = etat(), lues = [...e.p].filter(x => x === '1').length, pct = P.pourcent(lues, n);
  $('lc-barre').firstElementChild.style.width = (lues ? Math.max(1, pct) : 0) + '%'; $('lc-barre').setAttribute('aria-valuenow', pct);
  $('lc-lu').textContent = lues >= n ? '✅ Document terminé' : lues + (lues > 1 ? ' pages lues' : ' page lue') + ' · ' + P.texte(pct) + (e.p[page - 1] === '1' ? ' ✓' : '');
}
function compter() { // la page doit rester visible pendant la durée prévue
  clearTimeout(minuteur);
  if (document.hidden || etat().p[page - 1] === '1') return;
  const p = page;
  minuteur = setTimeout(() => { if (p === page && !document.hidden) { P.noterPage(m, fichier, n, p); avancement(); } }, DUREE[type] || DUREE.autre);
}
async function afficher() {
  const mien = ++tour; clearTimeout(minuteur);
  $('lc-numero').value = page; $('lc-avant').disabled = page <= 1; $('lc-apres').disabled = page >= n;
  if (tache) tache.cancel();
  try {
    const pg = await pdf.getPage(page); if (mien !== tour) return;
    const v = pg.getViewport({ scale: 1 }), L = boite.clientWidth - 20, H = boite.clientHeight - 20;
    const paysage = v.width > v.height, base = paysage ? Math.min(L / v.width, H / v.height) : Math.min(L, 900) / v.width;
    const e = Math.max(.2, base) * zoom, dpr = Math.min(window.devicePixelRatio || 1, 2), w = pg.getViewport({ scale: e * dpr });
    const c = document.createElement('canvas'); c.width = Math.round(w.width); c.height = Math.round(w.height);
    tache = pg.render({ canvasContext: c.getContext('2d'), viewport: w }); await tache.promise; if (mien !== tour) return;
    canvas.width = c.width; canvas.height = c.height; canvas.style.width = c.width / dpr + 'px'; canvas.style.height = c.height / dpr + 'px';
    canvas.getContext('2d').drawImage(c, 0, 0); canvas.setAttribute('aria-label', 'Page ' + page + ' sur ' + n); message('');
    avancement(); compter(); P.derniere(m, fichier, n, page);
    const t = await pg.getTextContent(); if (mien === tour) $('lc-texte').textContent = t.items.map(x => x.str).join(' '); // lecteurs d'écran
    if (page < n) pdf.getPage(page + 1);
  } catch (x) { if (x.name !== 'RenderingCancelledException' && mien === tour) { console.warn(x); message('Cette page n’a pas pu être affichée. Essayez la suivante ou téléchargez le PDF.'); } }
}
function aller(p) { p = Math.max(1, Math.min(n, Math.round(p) || page)); if (!pdf || p === page) { $('lc-numero').value = page; return; } page = p; boite.scrollTo(0, 0); afficher(); }

$('lc-avant').onclick = () => aller(page - 1);
$('lc-apres').onclick = () => aller(page + 1);
$('lc-numero').onchange = e => aller(+e.target.value);
$('lc-plus').onclick = () => { zoom = Math.min(3, zoom * 1.25); if (pdf) afficher(); };
$('lc-moins').onclick = () => { zoom = Math.max(.5, zoom / 1.25); if (pdf) afficher(); };
if (document.documentElement.requestFullscreen) $('lc-plein').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); else $('lc-plein').hidden = true;
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); aller(page + 1); }
  if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); aller(page - 1); }
});
let x0 = null, y0 = 0;
boite.addEventListener('touchstart', e => { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
boite.addEventListener('touchend', e => {
  if (x0 === null || boite.scrollWidth > boite.clientWidth + 4) return; // page agrandie : le doigt déplace la page
  const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > 2 * Math.abs(dy)) aller(page + (dx < 0 ? 1 : -1));
}, { passive: true });
document.addEventListener('visibilitychange', () => { if (pdf) compter(); });
let r; addEventListener('resize', () => { clearTimeout(r); r = setTimeout(() => { if (pdf) afficher(); }, 200); });

(async () => {
  try {
    if (!M) throw new Error('module inconnu');
    $('lc-retour').href = M.page + '#ma-progression';
    const html = await (await fetch(M.page)).text(), d = P.documents(new DOMParser().parseFromString(html, 'text/html')).find(x => x.fichier === fichier);
    if (!d) throw new Error('document inconnu');
    type = d.type; $('lc-titre').textContent = d.titre + ' – ' + M.nom; document.title = d.titre + ' | ' + M.nom;
    // Version du fichier demandée au serveur : un PDF corrigé remplace aussitôt celui gardé en mémoire par le navigateur.
    const version = await fetch(encodeURIComponent(fichier), { method: 'HEAD', cache: 'no-cache' }).then(r => (r.headers.get('etag') || r.headers.get('last-modified') || '').replace(/[^\w]/g, '')).catch(() => ''), adresse = encodeURIComponent(fichier) + (version ? '?v=' + version : '');
    $('lc-pdf').href = adresse; $('lc-pdf').hidden = false;
    pdf = await pdfjs.getDocument({ url: adresse, isEvalSupported: false }).promise;
    n = pdf.numPages; $('lc-total').textContent = n; $('lc-numero').max = n;
    page = Math.min(n, Math.max(1, +q.get('page') || etat().d || 1));
    afficher();
  } catch (x) {
    console.warn(x);
    message(M && !$('lc-pdf').hidden ? 'Le lecteur n’a pas pu ouvrir ce document. Vous pouvez télécharger le PDF.' : 'Document introuvable. Revenez à la page du module.');
  }
})();
