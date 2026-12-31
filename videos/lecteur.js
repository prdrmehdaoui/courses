/* Vidéos explicatives : titre cliquable sur l'image et voix de synthèse française
   du navigateur, qui lit le texte de chaque étape (voir textes.js). */
(function () {
  'use strict';
  const textes = window.VIDEO_TEXTES || {};
  const synth = window.speechSynthesis;
  const possible = !!(synth && window.SpeechSynthesisUtterance);
  const choix = document.getElementById('voix-active');
  const cle = 'fege-voix-videos';
  let active = null; // lecteur en cours
  const lecteurs = [];

  // Une seule vidéo à la fois : arrête l'image et la voix de toutes les autres.
  function seule(v) {
    lecteurs.forEach(function (l) { if (l.v !== v) l.stop(); });
    active = v;
  }
  let jeton = 0;

  if (possible && choix) {
    choix.closest('label').hidden = false;
    try { choix.checked = localStorage.getItem(cle) !== 'non'; } catch (e) {}
    synth.getVoices();
  }
  const voixVoulue = () => possible && choix && choix.checked;

  function voixFr() {
    const l = synth.getVoices().filter(v => /^fr/i.test(v.lang));
    const note = v => (/natural|enhanced|premium|google|online/i.test(v.name) ? 2 : 0) + (/^fr[-_]FR/i.test(v.lang) ? 1 : 0);
    return l.sort((a, b) => note(b) - note(a))[0];
  }

  function taire() { jeton++; if (possible) synth.cancel(); }

  // Lit un texte phrase par phrase, puis appelle fin().
  function lire(texte, fin) {
    taire();
    const mien = jeton;
    const phrases = texte.match(/[^.!?]+[.!?]*/g) || [texte];
    let fini = false;
    const terminer = () => { if (!fini && mien === jeton) { fini = true; clearTimeout(garde); fin(); } };
    const garde = setTimeout(terminer, 5000 + texte.split(/\s+/).length * 750);
    phrases.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p.trim());
      u.lang = 'fr-FR';
      const v = voixFr(); if (v) u.voice = v;
      if (i === phrases.length - 1) u.onend = terminer;
      u.onerror = terminer;
      synth.speak(u);
    });
  }

  document.querySelectorAll('[data-video]').forEach(function (li) {
    const v = li.querySelector('video');
    const etapes = textes[li.dataset.video] || [];
    const titre = li.querySelector('strong').textContent;
    let etape = -1, parle = false, attente = false;

    const bouton = document.createElement('button');
    bouton.type = 'button';
    bouton.className = 'video-titre';
    bouton.innerHTML = '<i aria-hidden="true"></i><b></b>';
    bouton.querySelector('b').textContent = titre;
    bouton.setAttribute('aria-label', 'Lire la vidéo : ' + titre);
    const cadre = document.createElement('div');
    cadre.className = 'video-cadre';
    v.replaceWith(cadre);
    cadre.append(v, bouton);
    li.classList.add('avec-titre');
    v.controls = false;

    const index = () => { let k = 0; etapes.forEach((e, i) => { if (v.currentTime >= e[0] - 0.02) k = i; }); return k; };

    function dire(k) {
      etape = k;
      if (!voixVoulue() || !etapes[k]) { parle = false; return; }
      parle = true;
      lire(etapes[k][1], function () {
        parle = false;
        if (attente) { attente = false; v.play().catch(function () {}); }
      });
    }

    lecteurs.push({ v: v, stop: function () {
      if (v.paused && !parle && !attente) return;
      // L'état est remis à zéro avant la pause, pour ne pas couper la voix de la nouvelle vidéo.
      if (parle) taire();
      parle = false; attente = false; etape = -1;
      v.pause();
    } });

    bouton.addEventListener('click', function () {
      bouton.hidden = true;
      v.controls = true;
      seule(v);
      v.currentTime = 0;
      dire(0); // dans le clic : exigé par les téléphones
      v.play().catch(function () {});
      v.focus();
    });

    v.addEventListener('play', function () {
      seule(v);
      attente = false;
      if (!parle) { const k = index(); if (k !== etape || v.dataset.repris) { delete v.dataset.repris; dire(k); } }
    });
    v.addEventListener('pause', function () {
      if (attente || v.ended || v.seeking) return;
      if (parle) { taire(); parle = false; v.dataset.repris = '1'; }
    });
    v.addEventListener('seeked', function () {
      if (v.paused && !attente) { taire(); parle = false; etape = -1; return; }
      const k = index();
      if (k !== etape) { const reprendre = attente; attente = false; dire(k); if (reprendre) v.play().catch(function () {}); }
    });
    v.addEventListener('timeupdate', function () {
      if (v.paused || v.seeking) return;
      const suite = etapes[etape + 1];
      // La voix n'a pas fini : l'image attend avant de changer d'étape.
      if (parle && suite && v.currentTime >= suite[0] - 0.45) { attente = true; v.pause(); return; }
      const k = index();
      if (k !== etape) dire(k);
    });
    v.addEventListener('ended', function () { etape = -1; });
    if (choix) choix.addEventListener('change', function () {
      if (active !== v) return;
      if (!choix.checked) { taire(); parle = false; if (attente) { attente = false; v.play().catch(function () {}); } }
      else if (!v.paused) dire(index());
    });
  });

  if (choix) choix.addEventListener('change', function () { try { localStorage.setItem(cle, choix.checked ? 'oui' : 'non'); } catch (e) {} });
  window.addEventListener('pagehide', taire);
})();
