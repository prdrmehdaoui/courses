/* Défilement horizontal automatique des classements de l'accueil, comme les annonces, avec un bouton Pause.
   Les cartes sont copiées pour tourner sans fin ; les copies suivent les mises à jour des classements. */
(function () {
  'use strict';
  var bloc = document.getElementById('classements');
  if (!bloc) return;
  var piste = bloc.querySelector('.cls-piste'), pause = bloc.querySelector('.cls-pause'), cartes = Array.from(piste.children);
  var VITESSE = 45; // pixels par seconde
  var arrete = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var survol = false, focus = false, doigt = false, visible = true, pos = 0, avant = 0, reprise, copies = [];

  function nettoyer(c) {
    c.querySelectorAll('[id],[data-record],[aria-live]').forEach(function (e) { ['id', 'data-record', 'aria-live'].forEach(function (a) { e.removeAttribute(a); }); });
    c.querySelectorAll('a,button').forEach(function (a) { a.tabIndex = -1; });
  }
  function tourComplet() { return copies.length ? copies[0].offsetLeft - cartes[0].offsetLeft : 0; }
  function copier() { // assez de copies pour remplir toute la largeur, même sur un grand écran
    var besoin = 1;
    do {
      while (copies.length < besoin * cartes.length) {
        var c = cartes[copies.length % cartes.length].cloneNode(true);
        c.removeAttribute('id'); c.classList.add('cls-copie'); c.setAttribute('aria-hidden', 'true'); nettoyer(c);
        piste.appendChild(c); copies.push(c);
      }
      besoin++;
    } while (besoin < 8 && tourComplet() > 0 && piste.scrollWidth < tourComplet() + piste.clientWidth + 5);
  }
  copier();
  addEventListener('resize', copier);
  cartes.forEach(function (carte, i) {
    new MutationObserver(function () {
      copies.forEach(function (c, k) { if (k % cartes.length === i) { c.innerHTML = carte.innerHTML; nettoyer(c); } });
    }).observe(carte, { childList: true, subtree: true, characterData: true });
  });

  function libelle() { pause.textContent = arrete ? '▶ Reprendre' : '⏸ Pause'; pause.setAttribute('aria-label', arrete ? 'Reprendre le défilement des classements' : 'Mettre en pause le défilement des classements'); }
  libelle(); pause.hidden = false;
  pause.addEventListener('click', function () { arrete = !arrete; libelle(); });
  piste.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') survol = true; });
  piste.addEventListener('pointerleave', function () { survol = false; });
  piste.addEventListener('focusin', function (e) { focus = e.target.matches(':focus-visible'); });
  piste.addEventListener('focusout', function () { focus = false; });
  piste.addEventListener('touchstart', function () { clearTimeout(reprise); doigt = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(function (n) { piste.addEventListener(n, function () { clearTimeout(reprise); reprise = setTimeout(function () { doigt = false; }, 2500); }); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; }).observe(piste);

  requestAnimationFrame(function avancer(t) {
    requestAnimationFrame(avancer);
    var ecart = Math.min(t - avant, 100), tour = tourComplet(); avant = t;
    if (arrete || survol || focus || doigt || !visible) return;
    if (Math.abs(piste.scrollLeft - pos) > 2) pos = piste.scrollLeft; // déplacé à la main
    pos += VITESSE * ecart / 1000;
    if (tour > 0 && pos >= tour) pos -= tour;
    piste.scrollLeft = pos;
  });
})();
