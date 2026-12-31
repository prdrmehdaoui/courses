/* MODE SOMBRE PAR DÉFAUT, mode clair au choix du visiteur.
   Chargé dans <head> pour que la page s'ouvre directement dans la bonne couleur.
   Les pages sans bouton (QCM) en reçoivent un ici ; les autres utilisent script.js. */
(function () {
  'use strict';
  var racine = document.documentElement, cle = 'fege-theme-preference', choix = 'dark';
  try { if (localStorage.getItem(cle) === 'light') choix = 'light'; } catch (e) {}
  racine.setAttribute('data-theme', choix);

  document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('theme-toggle')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'theme-bouton';
    function libelle() {
      var sombre = racine.getAttribute('data-theme') === 'dark';
      b.textContent = sombre ? '☀️ Mode clair' : '🌙 Mode sombre';
    }
    b.addEventListener('click', function () {
      var suivant = racine.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      racine.setAttribute('data-theme', suivant);
      try { localStorage.setItem(cle, suivant); } catch (e) {}
      libelle();
    });
    libelle();
    document.body.insertBefore(b, document.body.firstChild);
  });
})();
