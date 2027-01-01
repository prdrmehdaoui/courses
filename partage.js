/* Partage des contenus (WhatsApp, Messenger, Telegram, e-mail…) et politique de partage, sur toutes les pages.
   Un bouton « Partager » est ajouté à chaque document, vidéo, atelier et QCM. Le message envoyé contient le titre, l'auteur,
   le lien officiel et les conditions. Le texte de la politique est dans POLITIQUE ; la phrase jointe aux messages, dans MENTION. */
(function () {
  'use strict';
  var AUTEUR = 'Pr. Mohamed MEHDAOUI, Université Moulay Ismaïl';
  var MENTION = 'Contenu réservé à un usage pédagogique personnel. À partager par ce lien, sans modification ni vente.';
  var POLITIQUE =
    '<p class="pt-date">Dernière mise à jour : 1er janvier 2027</p>' +
    '<p>La présente politique précise comment partager les contenus de cet espace de ressources pédagogiques par WhatsApp, Messenger, Telegram, courrier électronique, réseaux sociaux ou tout autre moyen.</p>' +
    '<h3>1. Contenus concernés</h3><p>Elle s’applique à tous les contenus du site : syllabus, cours, fiches, travaux dirigés, solutions, examens blancs, travaux pratiques, mini-projets, vidéos, QCM et ateliers.</p>' +
    '<h3>2. Ce qui est autorisé</h3><ul><li>Partager le lien d’un contenu avec d’autres étudiant(e)s, en message privé ou dans un groupe de classe.</li><li>Télécharger et imprimer les documents pour son usage personnel.</li><li>Citer un court extrait, en indiquant l’auteur et le lien de la page.</li></ul>' +
    '<h3>3. Comment partager</h3><ul><li>Utiliser de préférence le bouton « Partager » : le message contient déjà le titre, l’auteur, le lien et les conditions.</li><li>Envoyer le lien plutôt que le fichier : les documents peuvent être corrigés ou complétés, et le lien donne toujours la dernière version.</li><li>Conserver le nom de l’auteur, le logo et les mentions qui figurent sur les documents.</li></ul>' +
    '<h3>4. Ce qui n’est pas autorisé sans accord écrit du professeur</h3><ul><li>Vendre un contenu ou en réserver l’accès à des personnes qui paient, par exemple dans un groupe ou des cours payants.</li><li>Modifier un contenu, le découper ou en retirer le nom de l’auteur.</li><li>Présenter un contenu comme son propre travail.</li><li>Déposer les fichiers ou les vidéos sur un autre site, une chaîne, une page publique ou une plateforme de documents.</li></ul>' +
    '<h3>5. Respect des personnes</h3><p>Un partage ne doit pas contenir d’informations personnelles sur un(e) autre étudiant(e), par exemple son nom ou sa note, sans son accord.</p>' +
    '<h3>6. Partage et confidentialité</h3><p>Le bouton « Partager » prépare seulement un message : l’étudiant(e) choisit l’application et les destinataires. Le site n’enregistre ni le partage, ni l’application choisie, ni les destinataires. L’application utilisée applique sa propre politique de confidentialité.</p>' +
    '<h3>7. Questions, autorisations et signalements</h3><p>Pour demander une autorisation ou signaler un contenu diffusé sans respecter cette politique, vous pouvez écrire au professeur responsable.</p>' +
    '<div class="pt-signature"><strong>Pr. Mohamed MEHDAOUI</strong><br>Faculté d’Économie et de Gestion d’Errachidia<br>Université Moulay Ismaïl<br>✉️ <a href="mailto:m.mehdaoui@umi.ac.ma">m.mehdaoui@umi.ac.ma</a></div>';

  var mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent), actuel = null;
  function fenetre(id, titre, corps) {
    var d = document.createElement('dialog');
    d.className = 'pt-fenetre'; d.id = id; d.setAttribute('aria-labelledby', id + '-titre');
    d.innerHTML = '<div class="pt-panneau"><button type="button" class="pt-fermer" aria-label="Fermer">×</button><h2 id="' + id + '-titre">' + titre + '</h2>' + corps + '</div>';
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('.pt-fermer')) d.close(); });
    document.body.append(d);
    return d;
  }
  var politique = fenetre('politique-partage', 'Politique de partage', POLITIQUE);
  var choix = fenetre('partager', '📤 Partager', '<p class="pt-contenu"></p><div class="pt-choix">' +
    [['whatsapp', '💬 WhatsApp'], ['messenger', '⚡ Messenger'], ['telegram', '✈️ Telegram'], ['email', '✉️ E-mail'], ['copier', '🔗 Copier le lien'], ['autre', '📱 Autre application']]
      .map(function (c) { return '<button type="button" data-par="' + c[0] + '">' + c[1] + '</button>'; }).join('') +
    '</div><p class="pt-etat" role="status"></p><p class="pt-regles"><strong>Conditions de partage.</strong> Partagez le lien, gardez le nom de l’auteur, ne modifiez pas et ne vendez pas le contenu. <button type="button" class="pt-lien" data-politique>Lire la politique de partage</button></p>');
  if (!navigator.share) choix.querySelector('[data-par="autre"]').remove();
  function etat(t) { choix.querySelector('.pt-etat').textContent = t; }
  function ouvrir(titre, lien) {
    actuel = { titre: titre, lien: new URL(lien, location.href).href };
    choix.querySelector('.pt-contenu').textContent = titre; etat(''); choix.showModal();
  }
  function message(avecLien) {
    return actuel.titre + '\n' + AUTEUR + (avecLien ? '\n' + actuel.lien : '') + '\n\n' + MENTION + '\nPolitique de partage : ' + new URL('index.html#partage', location.href).href;
  }
  function copier(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    var z = document.createElement('textarea'); z.value = t; choix.append(z); z.select();
    var ok = document.execCommand('copy'); z.remove();
    return ok ? Promise.resolve() : Promise.reject(new Error('copie impossible'));
  }
  var ECHEC = 'La copie n’a pas fonctionné. Le lien est : ';
  choix.addEventListener('click', function (e) {
    var b = e.target.closest('[data-par]'); if (!b) return;
    var t = encodeURIComponent(message(true)), par = b.dataset.par;
    if (par === 'whatsapp') window.open('https://wa.me/?text=' + t, '_blank', 'noopener');
    if (par === 'telegram') window.open('https://t.me/share/url?url=' + encodeURIComponent(actuel.lien) + '&text=' + encodeURIComponent(message(false)), '_blank', 'noopener');
    if (par === 'email') location.href = 'mailto:?subject=' + encodeURIComponent(actuel.titre) + '&body=' + t;
    if (par === 'copier') copier(message(true)).then(function () { etat('✅ Lien copié avec le titre et les conditions.'); }, function () { etat(ECHEC + actuel.lien); });
    if (par === 'autre') navigator.share({ title: actuel.titre, text: message(false), url: actuel.lien }).catch(function () { /* partage annulé */ });
    if (par === 'messenger') { // Messenger n'accepte pas de texte préparé : le message est copié, il reste à le coller
      copier(message(true)).then(function () { etat('✅ Message copié : collez-le dans votre conversation Messenger.'); }, function () { etat(ECHEC + actuel.lien); });
      if (mobile) location.href = 'fb-messenger://share/?link=' + encodeURIComponent(actuel.lien); else window.open('https://www.facebook.com/messages/', '_blank', 'noopener');
    }
  });

  /* ---------- Boutons ---------- */
  function bouton(titre, lien, classe, texte) { // titre et lien : fonctions, lues au moment du clic
    var b = document.createElement('button');
    b.type = 'button'; b.className = classe; b.innerHTML = texte || '<span aria-hidden="true">📤</span> Partager';
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); ouvrir(titre(), lien()); });
    return b;
  }
  function lienPolitique(texte) { var b = document.createElement('button'); b.type = 'button'; b.className = 'pt-lien'; b.dataset.politique = ''; b.textContent = texte; return b; }
  function propre(t) { return t.replace(/^[^\p{L}\p{N}«]+/u, '').replace(/\s*\(PDF\)|, PDF/g, '').replace(/\s+/g, ' ').trim(); }
  var nom = document.title.split(' | ')[0].trim(), lecteur = document.getElementById('lc-titre');
  var page = function () { return location.pathname.split('/').pop() || 'index.html'; };
  function titreDe(a) { // texte du lien, sans l'état de lecture ajouté par la progression
    var c = a.cloneNode(true); c.querySelectorAll('small, canvas').forEach(function (x) { x.remove(); });
    var f = c.querySelector('.txt > span'), fiche = !!f; if (f) f.remove(); // fiche : « Chapitre… » suivi de la mention du format
    var h = a.closest('ul, .qcm'); while (h && h.tagName !== 'H3') h = h.previousElementSibling; // rubrique : distingue TP, mini-projets et atelier
    var r = h ? (h.textContent.match(/Travaux pratiques|Mini-projets|Atelier/) || [])[0] : '';
    var t = (fiche ? 'Fiche : ' : r ? r + ' : ' : '') + propre(c.textContent).replace(/^Accéder au /, ''), n = nom.split(' – ');
    return [t].concat(t.toLowerCase().indexOf(n[0].toLowerCase()) >= 0 && /^(Syllabus|Cours|TD)/.test(t) ? n.slice(1) : n).join(' – ');
  }
  document.querySelectorAll('main li[data-video]').forEach(function (li) {
    var t = li.querySelector('strong').textContent.trim();
    li.append(bouton(function () { return 'Vidéo : ' + t + ' – ' + nom; }, function () { return page() + '#video-' + li.dataset.video; }, 'pt-bouton'));
  });
  if (page() !== 'index.html') document.querySelectorAll('main li > a[href*=".pdf"], main li > a[data-doc], main li > a[href*="atelier"], main .qcm > a[href*="qcm"]').forEach(function (a) {
    var b = bouton(function () { return titreDe(a); }, function () { return a.getAttribute('href'); }, 'pt-bouton');
    b.setAttribute('aria-label', 'Partager : ' + titreDe(a));
    a.after(b);
  });
  var barre = document.querySelector('.utility-actions'), outils = document.querySelector('.lc-outils');
  if (barre) barre.append(bouton(function () { return nom; }, page, 'utility-button'));
  if (outils) outils.insertBefore(bouton(function () { return lecteur.textContent; }, function () { var q = new URLSearchParams(location.search); return 'lecture.html?m=' + encodeURIComponent(q.get('m') || '') + '&doc=' + encodeURIComponent(q.get('doc') || ''); }, 'pt-bouton'), outils.lastElementChild);
  var droits = Array.from(document.querySelectorAll('footer .footer-sub')).filter(function (x) { return x.textContent.indexOf('©') >= 0; })[0];
  var pied = droits || Array.from(document.querySelectorAll('footer p')).pop();
  if (pied) {
    if (!droits && !outils) pied.append(' · ', bouton(function () { return nom; }, page, 'pt-lien', '📤 Partager ce QCM'));
    pied.append(' · ', lienPolitique('Politique de partage'));
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-politique]')) { choix.close(); politique.showModal(); politique.firstChild.scrollTop = 0; } });
  function adresse() { if (location.hash === '#partage' && !politique.open) politique.showModal(); }
  addEventListener('hashchange', adresse); adresse();
})();
