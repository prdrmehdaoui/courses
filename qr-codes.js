/* QR codes à placer dans les polycopiés et les diapositives. Les images sont fabriquées dans le navigateur. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, M = window.PROGRESSION.modules, zone = $('qr-grille');
  var adresse = function (p) { return new URL(p, location.href.split(/[?#]/)[0]).href; };
  function carte(titre, lien) {
    var q = qrcode(0, 'M'), n, c = document.createElement('canvas'), t = 12, marge = 4, g;
    q.addData(lien); q.make(); n = q.getModuleCount();
    c.width = c.height = (n + 2 * marge) * t; g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#000';
    for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) if (q.isDark(i, j)) g.fillRect((j + marge) * t, (i + marge) * t, t, t);
    var f = document.createElement('figure'), im = new Image(), l = document.createElement('figcaption'), a = document.createElement('a'), d = document.createElement('a');
    im.src = c.toDataURL('image/png'); im.alt = 'QR code : ' + titre;
    l.textContent = titre; a.href = lien; a.textContent = lien.replace(/^https?:\/\//, ''); a.className = 'qr-lien';
    d.href = im.src; d.download = 'QR ' + titre.normalize('NFD').replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim() + '.png'; d.textContent = '⬇ Image PNG'; d.className = 'qr-png';
    f.append(im, l, a, d); return f;
  }
  function afficher() {
    var m = M[$('qr-module').value], x = [];
    fetch(m.page).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) {
      var d = new DOMParser().parseFromString(t, 'text/html'), v = $('qr-video');
      v.replaceChildren(new Option('Choisir une vidéo…', ''));
      d.querySelectorAll('.videos-chapitre').forEach(function (c) {
        var s = c.querySelector('summary').cloneNode(true), g = document.createElement('optgroup'); s.querySelector('span').remove();
        var nom = s.textContent.trim(); g.label = nom;
        x.push(['Vidéos – ' + nom, m.page + '#' + c.id]);
        c.querySelectorAll('[data-video]').forEach(function (li) { g.append(new Option(li.querySelector('strong').textContent, li.dataset.video)); });
        v.append(g);
      });
      if (m.lien) { x.push(['QCM (examen blanc) – ' + m.nom, m.lien]); x.push(['Sondage TD – ' + m.nom, m.page + '#sondage']); } else x.unshift(['Espace du module – ' + m.nom, m.page]);
      if (m.atelier) x.push(['Atelier MATLAB – ' + m.nom, m.atelier]);
      x.push(['Défis – ' + m.nom, m.page + '#defis']);
      v.closest('label').hidden = !m.videos;
      zone.replaceChildren.apply(zone, x.map(function (e) { return carte(e[0], adresse(e[1])); }));
      $('qr-une').replaceChildren();
    }).catch(function () { zone.textContent = 'Le module n’a pas pu être chargé. Actualisez la page.'; });
  }
  $('qr-module').onchange = afficher;
  $('qr-video').onchange = function () {
    var o = this.selectedOptions[0];
    $('qr-une').replaceChildren(); if (this.value) $('qr-une').append(carte('Vidéo – ' + o.textContent, adresse(M[$('qr-module').value].page + '#video-' + this.value)));
  };
  $('qr-imprimer').onclick = function () { window.print(); };
  Object.keys(M).forEach(function (k) { $('qr-module').add(new Option(M[k].nom, k)); });
  afficher();
})();
