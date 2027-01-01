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

  const cleNom = 'fege-voix-nom', cleVitesse = 'fege-voix-vitesse';
  const memoire = c => { try { return localStorage.getItem(c); } catch (e) { return null; } };
  const garder = (c, v) => { try { localStorage.setItem(c, v); } catch (e) {} };
  let vitesse = [0.85, 0.95, 1.1].indexOf(Number(memoire(cleVitesse))) >= 0 ? Number(memoire(cleVitesse)) : 0.95;
  const enPanne = new Set(); // voix en ligne qui n'ont pas répondu
  const enCours = [];        // garde les phrases en mémoire : sinon Chrome peut couper la voix

  const voixVoulue = () => possible && choix && choix.checked;

  // Qualité estimée d'une voix française, d'après son nom.
  function qualite(v) {
    const n = v.name;
    let q = 30;
    if (/natural|neural/i.test(n)) q = 100;                       // Microsoft Edge
    else if (/premium|siri/i.test(n)) q = 95;                     // Apple, qualité supérieure
    else if (/enhanced|améliorée|amélioré/i.test(n)) q = 85;
    else if (/google/i.test(n)) q = 75;                           // Chrome et Android
    else if (/audrey|aur[ée]lie|thomas|am[ée]lie|marie/i.test(n)) q = 60;
    else if (/eddy|flo|grand-?m|grand-?p|grandma|grandpa|reed|rocko|sandy|shelley|jacques|espeak|compact/i.test(n)) q = 5; // voix robotiques
    if (/^fr[-_]FR/i.test(v.lang)) q += 4;
    if (/denise|vivienne/i.test(n)) q += 2;
    if (enPanne.has(v.voiceURI)) q -= 200;
    return q;
  }
  const voixFr = () => synth.getVoices().filter(v => /^fr/i.test(v.lang)).sort((a, b) => qualite(b) - qualite(a));
  function voixChoisie() {
    const l = voixFr(), nom = memoire(cleNom);
    return l.find(v => v.voiceURI === nom && !enPanne.has(v.voiceURI)) || l[0];
  }

  // Petites corrections pour que les nombres et les symboles soient bien prononcés.
  function prononcer(t) {
    return t
      .replace(/(\d)[ \u00a0\u202f](?=\d{3}(?!\d))/g, '$1')                            // 100 000 → 100000
      .replace(/virgule (0+)(\d*)/g, (m, z, r) => 'virgule ' + 'zéro '.repeat(z.length) + r) // 1 virgule 05
      .replace(/Gauss-Seidel/g, 'Gauss Seidel')
      .replace(/\bQCM\b/g, 'Q C M').replace(/\bTD\b/g, 'T D').replace(/\bTP\b/g, 'T P')
      .replace(/ +([,.])/g, '$1').trim();
  }

  function taire() { jeton++; enCours.length = 0; if (possible) synth.cancel(); }

  // Lit un texte, puis appelle fin().
  function lire(texte, fin) {
    taire();
    const mien = jeton, v = voixChoisie();
    const propre = prononcer(texte);
    // Une bonne voix lit mieux le texte d'un seul tenant. Les voix Google s'arrêtent après 15 secondes : phrase par phrase.
    const phrases = v && !/google/i.test(v.name) ? [propre] : (propre.match(/[^.!?]+[.!?]*/g) || [propre]);
    let fini = false, garde = 0;
    const terminer = () => { if (!fini && mien === jeton) { fini = true; clearTimeout(garde); fin(); } };
    garde = setTimeout(terminer, 5000 + texte.split(/\s+/).length * 750 / vitesse);
    let k = 0;
    (function suivante() {
      if (mien !== jeton || fini) return;
      if (k >= phrases.length) { terminer(); return; }
      const u = new SpeechSynthesisUtterance(phrases[k].trim());
      u.lang = v ? v.lang.replace('_', '-') : 'fr-FR';
      if (v) u.voice = v;
      u.rate = vitesse;
      let clos = false;
      u.onend = () => { if (!clos) { clos = true; k++; setTimeout(suivante, 120); } };
      u.onerror = e => {
        if (clos || mien !== jeton) return;
        clos = true;
        // Voix en ligne indisponible : on reprend la phrase avec la meilleure voix suivante.
        if (v && !v.localService && !enPanne.has(v.voiceURI) && !/not-allowed|interrupted|canceled/.test(e.error || '') && voixFr().length > 1) {
          enPanne.add(v.voiceURI); clearTimeout(garde); fini = true;
          lire(phrases.slice(k).join(' '), fin);
          return;
        }
        terminer();
      };
      enCours.push(u);
      synth.speak(u);
      if (synth.paused) synth.resume();
    })();
  }

  /* ---------- Réglages : voix, vitesse, essai ---------- */
  if (possible && choix) {
    choix.closest('label').hidden = false;
    choix.checked = memoire(cle) !== 'non';
    const aide = choix.closest('p');
    const boite = document.createElement('div');
    boite.className = 'voix-reglages';
    boite.innerHTML = '<label>Voix <select id="voix-nom"></select></label>' +
      '<label>Vitesse <select id="voix-vitesse"><option value="0.85">Lente</option><option value="0.95">Normale</option><option value="1.1">Rapide</option></select></label>' +
      '<button type="button" id="voix-essai">▶ Écouter un essai</button><p id="voix-conseil" hidden></p>';
    aide.after(boite);
    const liste = boite.querySelector('#voix-nom'), rythme = boite.querySelector('#voix-vitesse');
    const conseil = boite.querySelector('#voix-conseil');
    rythme.value = String(vitesse);

    const joliNom = v => v.name.replace(/^Microsoft\s+/i, '').replace(/\s*Online\s*/i, ' ').replace(/\(Natural\)/i, '').replace(/\s+-\s+.*$/, '')
      .replace(/\s{2,}/g, ' ').trim() + (qualite(v) >= 85 ? ' ★ naturelle' : '') + (/^fr[-_]CA/i.test(v.lang) ? ' (Canada)' : /^fr[-_]BE/i.test(v.lang) ? ' (Belgique)' : /^fr[-_]CH/i.test(v.lang) ? ' (Suisse)' : '');
    const remplir = function () {
      const l = voixFr(), bonnes = l.filter(v => qualite(v) >= 30), montrer = bonnes.length ? bonnes : l;
      boite.hidden = !choix.checked;
      liste.replaceChildren(...montrer.map(v => { const o = document.createElement('option'); o.value = v.voiceURI; o.textContent = joliNom(v); return o; }));
      liste.closest('label').hidden = montrer.length < 2;
      const c = voixChoisie(); if (c) liste.value = c.voiceURI;
      const windows = /Windows/.test(navigator.userAgent), edge = /Edg\//.test(navigator.userAgent);
      const faible = !l.length || qualite(l[0]) < 75;
      conseil.hidden = !(faible || (windows && !edge && qualite(l[0]) < 85));
      conseil.textContent = windows && !edge ? '💡 Pour une voix plus naturelle, ouvrez cette page avec Microsoft Edge.'
        : !l.length ? '💡 Aucune voix française n’est installée sur cet appareil.' : '💡 Une voix plus naturelle peut être ajoutée dans les réglages de synthèse vocale de votre appareil.';
    };
    remplir();
    synth.addEventListener ? synth.addEventListener('voiceschanged', remplir) : (synth.onvoiceschanged = remplir);
    choix.addEventListener('change', remplir);
    liste.addEventListener('change', function () { enPanne.delete(liste.value); garder(cleNom, liste.value); essayer(); });
    rythme.addEventListener('change', function () { vitesse = Number(rythme.value); garder(cleVitesse, rythme.value); essayer(); });
    boite.querySelector('#voix-essai').addEventListener('click', function () { essayer(); });
  }
  function essayer() {
    seule(null); // arrête la vidéo en cours
    lire('Bonjour. Voici la voix qui lira les explications. La dérivée de x au carré est 2 x.', function () {});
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
