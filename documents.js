/* Documents suivis par la progression : nombre de pages et module.
   Un document ajouté sur la page d'un module est suivi même s'il manque ici : ses pages sont comptées à la première ouverture.
   Si un PDF de la liste change de nombre de pages, mettre le nombre à jour. */
window.PAGES = {
 "COURS_FINAL_Mathematiques1_Economie.pdf": 284,
 "Fiche_Mathematiques_1_Economie_Chapitre_1.pdf": 2,
 "Fiche_Mathematiques1_Economie_Chapitre_2.pdf": 2,
 "Fiche_Mathematiques1_Economie_Chapitre_3.pdf": 4,
 "Fiche_Mathematiques1_Economie_Chapitre_4.pdf": 2,
 "TD1_Mathématiques1_Economie.pdf": 4,
 "TD2_Mathematiques1_Economie.pdf": 2,
 "TD3_Mathematiques1_Economie.pdf": 2,
 "TD4_Mathematiques1_Economie.pdf": 1,
 "Corrige_TD1_Mathematiques1.pdf": 7,
 "Corrige_TD2_Mathematiques1.pdf": 4,
 "Corrige_TD3_Mathematiques1.pdf": 7,
 "Corrige_TD4_Mathematiques1.pdf": 3,
 "COURS_FINAL_Mathematiques_GESTION_S1.pdf.pdf": 320,
 "Fiche_Mathematiques_Gestion_Chapitre_1.pdf": 2,
 "Fiche_Mathematiques_Gestion_Chapitre_2.pdf": 2,
 "Fiche_Mathematiques_Gestion_Chapitre_3.pdf": 4,
 "Fiche_Mathematiques_Gestion_Chapitre_4.pdf": 4,
 "TD1_Mathématiques.pdf": 3,
 "TD2_Mathematiques.pdf": 2,
 "TD3_Mathematiques.pdf": 2,
 "TD4_Mathematiques.pdf": 2,
 "Corrige_TD1_Mathematiques.pdf": 6,
 "Corrige_TD2_Mathematiques.pdf": 4,
 "Corrige_TD3_Mathematiques.pdf": 6,
 "Corrige_TD4_Mathematiques.pdf": 6,
 "Cours_ANM_IFA.pdf": 218,
 "TD_IFA.pdf": 6,
 "Corrige_TD_IFA.pdf": 16,
 "Examen_blanc_ANM_IFA.pdf": 2,
 "TP_IFA.pdf": 8,
 "Miniprojets_IFA.pdf": 8,
 "Cours_Theorie_Sondage_Archive_2025_2026.pdf": 134,
 "Resume_Theorie_Sondage_Archive_2025_2026.pdf": 1,
 "TD_Theorie_Sondage_Archive_2025_2026.pdf": 3,
 "Cours_Analyse2_Archive_2025_2026.pdf": 136,
 "TD_Analyse2_Archive_2025_2026.pdf": 3,
 "Cours_Analyse_Numerique_Archive_2025_2026.pdf": 85,
 "TD_Analyse_Numerique_Archive_2025_2026.pdf": 2
};
(function () {
  'use strict';
  var MODULE = {
 "COURS_FINAL_Mathematiques1_Economie.pdf": "economie",
 "Fiche_Mathematiques_1_Economie_Chapitre_1.pdf": "economie",
 "Fiche_Mathematiques1_Economie_Chapitre_2.pdf": "economie",
 "Fiche_Mathematiques1_Economie_Chapitre_3.pdf": "economie",
 "Fiche_Mathematiques1_Economie_Chapitre_4.pdf": "economie",
 "TD1_Mathématiques1_Economie.pdf": "economie",
 "TD2_Mathematiques1_Economie.pdf": "economie",
 "TD3_Mathematiques1_Economie.pdf": "economie",
 "TD4_Mathematiques1_Economie.pdf": "economie",
 "Corrige_TD1_Mathematiques1.pdf": "economie",
 "Corrige_TD2_Mathematiques1.pdf": "economie",
 "Corrige_TD3_Mathematiques1.pdf": "economie",
 "Corrige_TD4_Mathematiques1.pdf": "economie",
 "COURS_FINAL_Mathematiques_GESTION_S1.pdf.pdf": "gestion",
 "Fiche_Mathematiques_Gestion_Chapitre_1.pdf": "gestion",
 "Fiche_Mathematiques_Gestion_Chapitre_2.pdf": "gestion",
 "Fiche_Mathematiques_Gestion_Chapitre_3.pdf": "gestion",
 "Fiche_Mathematiques_Gestion_Chapitre_4.pdf": "gestion",
 "TD1_Mathématiques.pdf": "gestion",
 "TD2_Mathematiques.pdf": "gestion",
 "TD3_Mathematiques.pdf": "gestion",
 "TD4_Mathematiques.pdf": "gestion",
 "Corrige_TD1_Mathematiques.pdf": "gestion",
 "Corrige_TD2_Mathematiques.pdf": "gestion",
 "Corrige_TD3_Mathematiques.pdf": "gestion",
 "Corrige_TD4_Mathematiques.pdf": "gestion",
 "Cours_ANM_IFA.pdf": "anm",
 "TD_IFA.pdf": "anm",
 "Corrige_TD_IFA.pdf": "anm",
 "Examen_blanc_ANM_IFA.pdf": "anm",
 "TP_IFA.pdf": "anm",
 "Miniprojets_IFA.pdf": "anm",
 "Cours_Theorie_Sondage_Archive_2025_2026.pdf": "sondage",
 "Resume_Theorie_Sondage_Archive_2025_2026.pdf": "sondage",
 "TD_Theorie_Sondage_Archive_2025_2026.pdf": "sondage",
 "Cours_Analyse2_Archive_2025_2026.pdf": "analyse2",
 "TD_Analyse2_Archive_2025_2026.pdf": "analyse2",
 "Cours_Analyse_Numerique_Archive_2025_2026.pdf": "numerique",
 "TD_Analyse_Numerique_Archive_2025_2026.pdf": "numerique"
};
  // Partout sur le site (accueil, recherche, modules), un lien vers un de ces PDF ouvre le lecteur page par page.
  function ouvrir(e) {
    var a = e.target.closest && e.target.closest('a[href*=".pdf"]');
    if (!a || a.hasAttribute('download') || a.pathname.indexOf('lecture.html') >= 0) return;
    var f = decodeURIComponent(a.pathname.split('/').pop());
    if (MODULE[f]) a.href = 'lecture.html?m=' + MODULE[f] + '&doc=' + encodeURIComponent(f);
  }
  document.addEventListener('click', ouvrir, true);
  document.addEventListener('auxclick', ouvrir, true);
})();
