/* PARCOURS DES CONSEILS
   Transforme la liste numérotée « .conseils ol » en étapes cliquables.
   Pour modifier un conseil, changez simplement la liste dans index.html. */
(function () {
  'use strict';
  const bloc = document.querySelector('.conseils'), liste = bloc && bloc.querySelector('ol');
  if (!liste) return;
  const icones = ['📖', '✍️', '✅', '🎯', '🔁'];
  const etapes = Array.from(liste.children).map((li, i) => {
    const fort = li.querySelector('strong'), titre = fort.textContent.replace(/\s*:\s*$/, '');
    const texte = li.textContent.slice(li.textContent.indexOf(fort.textContent) + fort.textContent.length).trim();
    return { titre, texte, icone: icones[i] || '⭐' };
  });

  const parcours = document.createElement('div');
  parcours.className = 'parcours';
  const rail = document.createElement('div');
  rail.className = 'parcours-rail'; rail.setAttribute('role', 'tablist'); rail.setAttribute('aria-label', 'Les étapes de la démarche');
  rail.style.setProperty('--n', etapes.length);
  const panneau = document.createElement('div');
  panneau.className = 'parcours-panneau'; panneau.id = 'parcours-panneau'; panneau.setAttribute('role', 'tabpanel');
  panneau.innerHTML = '<h3></h3><p></p><button type="button"></button>';
  const [h, p, suite] = panneau.children;

  const boutons = etapes.map((e, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'etape-' + (i + 1); b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', panneau.id);
    b.innerHTML = '<span class="rond" aria-hidden="true">' + e.icone + '</span><span class="nom"></span>';
    b.querySelector('.nom').textContent = e.titre;
    b.setAttribute('aria-label', 'Étape ' + (i + 1) + ' : ' + e.titre);
    b.onclick = () => montrer(i);
    rail.append(b); return b;
  });
  rail.addEventListener('keydown', ev => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (!d) return;
    ev.preventDefault(); montrer((actif + d + etapes.length) % etapes.length); boutons[actif].focus();
  });
  let actif = 0;
  function montrer(i) {
    actif = i;
    boutons.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; b.classList.toggle('passee', k < i); });
    rail.style.setProperty('--fait', i / (etapes.length - 1));
    panneau.setAttribute('aria-labelledby', boutons[i].id);
    h.textContent = 'Étape ' + (i + 1) + ' : ' + etapes[i].titre; p.textContent = etapes[i].texte;
    suite.textContent = i < etapes.length - 1 ? 'Étape suivante →' : '↺ Revoir depuis le début';
    panneau.classList.remove('entre'); void panneau.offsetWidth; panneau.classList.add('entre');
  }
  suite.onclick = () => montrer((actif + 1) % etapes.length);
  parcours.append(rail, panneau); liste.replaceWith(parcours); montrer(0);
})();
