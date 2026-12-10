# Automatisation des QCM — Économie S1 et Gestion S1

Ce kit ajoute deux QCM séparés. Chaque tentative affiche 10 questions choisies au hasard
dans la banque approuvée de la filière, avec 2 points par bonne réponse (note sur 20).

## Fichiers à copier dans le dépôt

Copier le contenu de ce kit à la racine du dépôt GitHub `prdrmehdaoui/courses` :
- `qcm_economie.html`
- `qcm_gestion.html`
- `questions/economie.json`
- `questions/gestion.json`
- `scripts/generate_qcm.py`
- `.github/workflows/actualiser-qcm.yml`
- `requirements.txt`

Les liens de l'index doivent pointer vers `qcm_economie.html` et `qcm_gestion.html`.

## Étape indispensable : clé API

Tu as indiqué ne pas posséder de clé API. La génération par IA ne peut pas démarrer
tant qu'une clé n'est pas créée. Une clé API OpenAI est distincte d'un abonnement ChatGPT
et peut entraîner une facturation selon l'utilisation.

1. Créer une clé sur https://platform.openai.com/api-keys
2. Dans GitHub : Settings > Secrets and variables > Actions > New repository secret.
3. Nom : `OPENAI_API_KEY`
4. Valeur : coller la clé. Ne jamais la placer dans un fichier HTML, JSON ou public.

## Validation par l'enseignant

Lorsqu'un PDF de cours/TD est modifié sur `main`, GitHub Actions génère une nouvelle
banque et ouvre une Pull Request. Les étudiants ne voient pas ces questions tant que
l'enseignant n'a pas vérifié puis fusionné la Pull Request.

Vérifier en particulier :
- conformité des questions au cours/TD de la filière ;
- exactitude de chaque calcul ;
- unicité de la bonne réponse ;
- cohérence de `correct_index` (0 = premier choix) ;
- explications et sources.

Après fusion de la Pull Request, GitHub Pages publie la banque approuvée, selon la
configuration de déploiement du dépôt.

## Test manuel

Dans GitHub > Actions > Générer les brouillons des QCM > Run workflow :
- `economie` pour Économie S1 ;
- `gestion` pour Gestion S1 ;
- `all` pour les deux.

## Remarque sur les PDF scannés

Le script extrait le texte natif des PDF. Si un document est une image scannée, il faut
lui appliquer un OCR avant la génération. Le script s'arrête volontairement si le texte
extrait est insuffisant, afin d'éviter des questions inventées.

## Sécurité et limites

- Le dépôt et les fichiers JSON sont publics si le dépôt est public.
- La clé API est uniquement dans les secrets GitHub Actions.
- Les QCM ne contiennent pas de nom d'étudiant ni de données personnelles.
- Le script crée une Pull Request de validation ; il ne publie pas directement une
  génération non vérifiée.
- Le workflow suppose que les noms de PDF ci-dessus correspondent exactement à ceux
  du dépôt. Adapter `COURSES` et les chemins `paths` si les noms réels diffèrent.
