/* Vidéos explicatives : titre cliquable sur l'image et voix enregistrée, étape par étape.
   Les sons sont dans videos/voix/<voix>/<vidéo>-<étape>.mp3 ; les instants des étapes dans textes.js. */
(function () {
  'use strict';
  const textes = window.VIDEO_TEXTES || {};
  const choix = document.getElementById('voix-active');
  const cle = 'fege-voix-videos', cleVoix = 'fege-voix-id', cleRythme = 'fege-voix-rythme';
  const VOIX = [['f1', 'Féminine 1'], ['f2', 'Féminine 2'], ['h1', 'Masculine 1'], ['h2', 'Masculine 2']];
  const RYTHMES = { lente: 0.88, normale: 1, rapide: 1.2 };
  const dossier = new URL('voix/', document.currentScript.src).href;
  const memoire = c => { try { return localStorage.getItem(c); } catch (e) { return null; } };
  const garder = (c, v) => { try { localStorage.setItem(c, v); } catch (e) {} };
  let voix = VOIX.some(v => v[0] === memoire(cleVoix)) ? memoire(cleVoix) : VOIX[0][0];
  let rythme = RYTHMES[memoire(cleRythme)] ? memoire(cleRythme) : 'normale';
  let active = null; // lecteur en cours
  const lecteurs = [];

  // Une seule vidéo à la fois : arrête l'image et la voix de toutes les autres.
  function seule(v) {
    lecteurs.forEach(function (l) { if (l.v !== v) l.stop(); });
    active = v;
  }

  /* Un seul lecteur de son : les téléphones l'autorisent pour toute la page après le premier clic. */
  const son = new Audio(), suivant = new Audio();
  suivant.preload = 'auto';
  let jeton = 0, garde = 0, voulue = false; // voulue : la voix doit être en train de parler
  const adresse = (video, k) => dossier + voix + '/' + video + '-' + k + '.mp3?v=1';
  const voixVoulue = () => !!(choix && choix.checked);

  function taire() { jeton++; voulue = false; clearTimeout(garde); son.pause(); }
  function suspendre() { voulue = false; son.pause(); } // pause demandée par l'étudiant(e)
  function reprendreVoix() { voulue = true; son.play().catch(function () {}); }

  // Lit l'enregistrement de l'étape k, puis appelle fin().
  function lire(video, k, fin) {
    taire();
    const mien = jeton;
    let fini = false;
    const terminer = () => { if (!fini && mien === jeton) { fini = true; clearTimeout(garde); fin(); } };
    /* La voix est bloquée par l'appareil (appel en cours, autre application, connexion coupée) :
       la vidéo continue sans elle au lieu de rester en pause. */
    const abandonner = () => { if (mien !== jeton || fini) return; if (voulue) { terminer(); taire(); } else surveiller(); };
    const surveiller = () => { clearTimeout(garde); garde = setTimeout(abandonner, 5000); };
    voulue = true;
    son.onpause = () => setTimeout(() => { if (son.paused && !son.ended && voulue) abandonner(); }, 250);
    son.onended = terminer;
    son.onerror = terminer;
    son.ontimeupdate = surveiller;
    son.src = adresse(video, k);
    son.preservesPitch = true;
    son.defaultPlaybackRate = son.playbackRate = RYTHMES[rythme];
    surveiller();
    const p = son.play();
    if (p) p.catch(function (e) { if (e.name !== 'AbortError') terminer(); else abandonner(); });
    if ((textes[video] || [])[k + 1]) suivant.src = adresse(video, k + 1);
  }

  /* ---------- Réglages : voix, vitesse, essai ---------- */
  if (choix) {
    choix.closest('label').hidden = false;
    choix.checked = memoire(cle) !== 'non';
    const boite = document.createElement('div');
    boite.className = 'voix-reglages';
    boite.innerHTML = '<label>Voix de synthèse <select id="voix-nom"></select></label>' +
      '<label>Vitesse <select id="voix-vitesse"><option value="lente">Lente</option><option value="normale">Normale</option><option value="rapide">Rapide</option></select></label>' +
      '<button type="button" id="voix-essai">▶ Écouter un essai</button>';
    choix.closest('p').after(boite);
    const liste = boite.querySelector('#voix-nom'), vitesse = boite.querySelector('#voix-vitesse');
    VOIX.forEach(v => liste.add(new Option(v[1], v[0])));
    liste.value = voix; vitesse.value = rythme;
    boite.hidden = !choix.checked;
    const essayer = function () { seule(null); lire('derivee', 1, function () {}); };
    choix.addEventListener('change', function () { boite.hidden = !choix.checked; if (!choix.checked) taire(); garder(cle, choix.checked ? 'oui' : 'non'); });
    liste.addEventListener('change', function () { voix = liste.value; garder(cleVoix, voix); essayer(); });
    vitesse.addEventListener('change', function () {
      rythme = vitesse.value; garder(cleRythme, rythme);
      lecteurs.forEach(l => { l.v.playbackRate = RYTHMES[rythme] * 1.1; });
      essayer();
    });
    boite.querySelector('#voix-essai').addEventListener('click', essayer);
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
    v.muted = true; // l'image n'a pas de son : elle ne dépend pas de la voix
    v.defaultPlaybackRate = v.playbackRate = RYTHMES[rythme] * 1.1;

    const index = () => { let k = 0; etapes.forEach((e, i) => { if (v.currentTime >= e[0] - 0.02) k = i; }); return k; };

    function dire(k) {
      etape = k;
      if (!voixVoulue() || !etapes[k]) { parle = false; return; }
      parle = true;
      lire(li.dataset.video, k, function () {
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
      // Clic sur lecture pendant que l'image attend la voix : on avance tout de suite.
      if (attente && parle) { taire(); parle = false; attente = false; return; }
      attente = false;
      if (parle) { if (son.paused && !son.ended) reprendreVoix(); return; } // reprise après une pause
      const k = index();
      if (k !== etape) dire(k);
    });
    v.addEventListener('pause', function () {
      if (attente || v.ended || v.seeking) return;
      if (parle) suspendre();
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

  window.addEventListener('pagehide', taire);
})();
