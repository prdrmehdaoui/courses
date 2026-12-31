/* =====================================================
   OUTILS DES QCM
   - ajoute les questions supplémentaires à la banque
   - protège les signes < > & dans les formules, sinon le
     navigateur les prend pour du code et coupe la formule
   - tirage : 4 questions supplémentaires de thèmes différents
     (d'abord celles que l'étudiant n'a pas encore vues) + 6 autres
===================================================== */
(function () {
  'use strict';
  const plus = window.QUESTIONS_PLUS || [];
  const proteger = s => s.replace(/&(?!amp;|lt;|gt;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  plus.forEach(q => BANQUE_QUESTIONS.push(q));
  BANQUE_QUESTIONS.forEach(q => {
    q.question = proteger(q.question);
    q.options = q.options.map(proteger);
    q.explication = proteger(q.explication);
  });
  if (!plus.length) return;

  const CLE = 'qcm_vues_' + (document.body.dataset.qcm || 'qcm');
  window.tirerQuestions = function () {
    let vues = [];
    try { vues = JSON.parse(localStorage.getItem(CLE)) || []; } catch (e) {}
    if (vues.length >= plus.length) vues = [];
    const ordre = melanger(plus.map((q, i) => i)).sort((a, b) => vues.includes(a) - vues.includes(b));
    const themes = new Set(), choix = [];
    ordre.forEach(i => {
      if (choix.length < 4 && !themes.has(plus[i].theme)) { themes.add(plus[i].theme); choix.push(i); }
    });
    try { localStorage.setItem(CLE, JSON.stringify([...new Set(vues.concat(choix))])); } catch (e) {}
    const autres = BANQUE_QUESTIONS.filter(q => !q.theme);
    return melanger(choix.map(i => plus[i]).concat(melanger(autres).slice(0, 6)));
  };
})();
