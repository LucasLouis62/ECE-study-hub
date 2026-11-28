import type { TranslatedCourse } from '../coursesFr';

export const DS_COURSES_FR: Record<string, TranslatedCourse> = {
  '01.context-and-strategy/README': {
    title: 'Chapitre 01 — Contexte et enjeux stratégiques',
    content: `# Chapitre 01 — Contexte et enjeux stratégiques

## 1. Le marché de l'IA dans le monde et en France

Chiffres clés de la course mondiale à l'intelligence artificielle (2025) :

- **1,5 T$** — Dépenses mondiales en IA en 2025 *(Gartner, 2025)*
- **5%** — Part de l'Europe dans les investissements mondiaux en IA (contre **89%** pour les États-Unis) *(EY VC Barometer, 2025)*
- **2,5 Md€** — Budget **France 2030** dédié à la stratégie nationale IA
- **3 500** — Étudiants supplémentaires formés à l'IA chaque année (objectif **SNIA**)

**Écosystème IA français :** recherche publique (**Inria, CNRS**), financement public (**Bpifrance, France 2030**) et **licornes IA**.

## 2. Pourquoi la Data Science reste essentielle à l'ère de l'IA générative

| Ce que fait bien l'IA générative (LLM) | Ce qu'elle fait mal (domaine du ML classique) |
| --- | --- |
| Langage naturel et conversation | Prédiction structurée et scoring |
| Prototypage rapide via API | Grands jeux de données tabulaires (ERP, CRM) |
| Génération et synthèse de contenus | Détection d'anomalies, prévision, optimisation |

Les données d'entreprise (**ERP, CRM, IoT, capteurs**) restent le terrain privilégié des pipelines Data Science classiques.

## 3. Comparaison stratégique : IA Générative vs ML Classique

| Critère | IA Générative (LLM) | Data Science / ML Classique |
| --- | --- | --- |
| **Coût** | Élevé : entraînement lourd, inférence récurrente | Modéré, maîtrisable en interne |
| **Faisabilité** | Prototypage rapide par API | Plus long à construire, contrôle total |
| **Transparence** | Boîte noire, difficile à auditer | Souvent interprétable (arbres, régressions) |
| **Éthique** | Biais hérités des corpus, hallucinations | Biais mesurables sur les données d'entraînement |
| **Réglementation** | AI Act : risque variable selon l'usage | Généralement moins exposé |
| **Cas d'usage** | Génération, assistance, résumé | Scoring, prévision, détection de fraude |

> **Principe clé :** Le choix dépend du **cas d'usage**, jamais d'une supériorité absolue d'une approche sur l'autre.`,
  },

  '02.how-companies-choose/README': {
    title: 'Chapitre 02 — Comment les entreprises choisissent',
    content: `# Chapitre 02 — Comment les entreprises choisissent

## 1. Quatre critères de décision réels

1. **ROI (Retour sur Investissement)** : bénéfice net mesurable supérieur au coût avant de passer à l'échelle.
2. **Time-to-Market** : délai de mise en production face à la pression concurrentielle.
3. **Gouvernance** : qualité, sécurité et conformité des données disponibles.
4. **Compétences** : maturité technique des équipes pour opérer la solution.

## 2. Approches hybrides : RAG et Agents IA

### RAG (*Retrieval-Augmented Generation*, Lewis et al., NeurIPS 2020)
\`\`\`text
Question utilisateur ──► Recherche documentaire (Retrieval) ──► LLM génératif ──► Réponse augmentée
\`\`\`
Le module de **retrieval** interroge une base de connaissances pour trouver les documents pertinents avant que le LLM ne rédige la réponse.

### Agents IA
Un **agent IA** combine un **LLM** (raisonnement, langage) et des **modèles prédictifs classiques** (scoring, calcul) pour automatiser des tâches complexes de bout en bout.

## 3. Études de cas sectorielles
- **Banque / Assurance → ML classique** : scoring crédit, fraude, conformité (explicabilité exigée par la loi).
- **Retail → Hybride** : recommandation + prévision de la demande (GenAI + ML).
- **Industrie → ML classique** : maintenance prédictive et contrôle qualité sur capteurs (fiabilité critique).

## 4. Build vs Buy

| Critère | Solution sur étagère (**Buy**) | Développement interne (**Build**) |
| --- | --- | --- |
| **Coût initial** | Faible à modéré | Élevé |
| **Délai** | Rapide (**semaines**) | Long (**mois à années**) |
| **Personnalisation** | Limitée | Totale |
| **Dépendance fournisseur** | Élevée | Faible |
| **Cas typique** | Besoin standard, budget limité | Avantage concurrentiel stratégique |`,
  },

  '03.data-science-fundamentals/README': {
    title: 'Chapitre 03 — Fondamentaux de la Data Science',
    content: `# Chapitre 03 — Fondamentaux de la Data Science

## 1. Le cycle CRISP-DM (6 phases itératives)

1. **Compréhension métier (Business Understanding)** → 2. **Compréhension des données** → 3. **Préparation des données** → 4. **Modélisation** → 5. **Évaluation** → 6. **Déploiement**.

## 2. Types de données & Qualité (« Garbage In, Garbage Out »)

- **Types :** Numérique continue (âge, revenu), Numérique discrète (quantité), Catégorielle nominale (sans ordre : couleur, pays), Catégorielle ordinale (avec ordre : note, satisfaction), Texte/non structuré (NLP), Temporelle (saisonnalité).
- **Qualité :** Valeurs manquantes (imputation moyenne/médiane/mode, suppression), **Outliers** (détection **IQR / z-score**, **winsorisation**, retrait justifié), Doublons, Formats incohérents, Classes déséquilibrées (sur/sous-échantillonnage, **SMOTE**).

## 3. Pipeline de préparation, EDA & Statistiques descriptives

\`\`\`text
Données brutes ──► Nettoyage ──► Analyse Exploratoire (EDA) ──► Feature Engineering ──► Données prêtes
\`\`\`

- **Moyenne** (sensible aux outliers) vs **Médiane** (robuste aux valeurs extrêmes) vs **Mode** (catégorielles) ; **Écart-type** ; **Quartiles Q1/Q3 (IQR)** ; **Skewness** (asymétrie → transformation log / Box-Cox).
- **Graphiques clés :** Histogramme (1 num), Box plot (dispersion/outliers), **Scatter plot** (relation entre 2 numériques), Bar chart (catégories), Heatmap de corrélation, Série temporelle.

## 4. Feature Engineering & Encodage catégoriel

| Méthode | Principe | Avantage | Limite |
| --- | --- | --- | --- |
| **One-Hot Encoding** | 1 colonne binaire par catégorie | Aucun ordre artificiel | Explosion dimensionnelle |
| **Label Encoding** | Chaque catégorie → un entier | Compact | Introduit un ordre artificiel |
| **Target Encoding** | Catégorie → moyenne de la cible | Capte le lien avec la cible | **Risque de data leakage !** |

> **Règle absolue :** Le **Target Encoding** doit toujours être calculé **uniquement sur le jeu d'entraînement**, jamais sur l'ensemble du dataset.`,
  },

  '04.supervised-ml/README': {
    title: 'Chapitre 04 — Machine Learning Supervisé',
    content: `# Chapitre 04 — Machine Learning Supervisé

## 1. Régressions Linéaire et Logistique
- **Régression linéaire** : prédit une valeur numérique continue en minimisant l'erreur quadratique moyenne (**MSE**).
- **Régression logistique** : prédit la probabilité d'appartenir à une classe (0 ou 1) via la **fonction sigmoïde** (seuil de décision 0,5).

## 2. Arbres de décision, Bagging vs Boosting

| Paradigme | Modèles | Entraînement | Prédiction |
| --- | --- | --- | --- |
| **Bagging** | **Random Forest** | Arbres indépendants **en parallèle** sur sous-échantillons aléatoires | Vote majoritaire / moyenne |
| **Boosting** | **XGBoost**, **LightGBM** | Apprentissage **séquentiel** : chaque arbre corrige les erreurs du précédent | Somme pondérée |

## 3. Métriques d'évaluation & Matrice de confusion

- **Précision** = \`TP / (TP + FP)\` (fiabilité des prédictions positives)
- **Rappel (Recall)** = \`TP / (TP + FN)\` (part des vrais positifs détectés)
- **F1-score** = \`2 · (P · R) / (P + R)\`
- **RMSE** = \`√(Σ(y − ŷ)² / n)\` (régression)
- **AUC-ROC** (courbe TPR vs FPR) : \`0,5\` = aléatoire, \`0,7–0,8\` = acceptable, \`0,8–0,9\` = bon, \`> 0,9\` = excellent.

> Un **rappel élevé** avec une **précision faible** signifie peu de faux négatifs mais **beaucoup de faux positifs**.

## 4. Surapprentissage & Validation croisée (K-Fold)

La **validation croisée 5-Fold** utilise chaque pli une fois en validation et moyenne les 5 scores pour obtenir une estimation **robuste** de la généralisation.`,
  },

  '05.deep-learning-1-neural-networks/README': {
    title: 'Chapitre 05 — Deep Learning I : Réseaux de Neurones',
    content: `# Chapitre 05 — Deep Learning I : Réseaux de Neurones

## 1. Du neurone artificiel au Perceptron Multicouche (MLP)
Un neurone calcule \`y = f(Σ(w·x) + b)\`. La fonction d'activation \`f\` introduit la **non-linéarité** indispensable : sans elle, un réseau profond resterait équivalent à une simple régression linéaire.

## 2. Fonctions d'activation
- **Sigmoïde** \`1 / (1 + e⁻ˣ)\` : sortie binaire (0 à 1), mais sujet au *vanishing gradient*.
- **Tanh** : sortie entre -1 et 1.
- **ReLU** \`max(0, x)\` : **domine les couches cachées** (rapide, évite le vanishing gradient).
- **Softmax** : sortie probabiliste pour la **classification multi-classes** (somme = 1).

## 3. Forward Pass, Rétropropagation, Optimiseurs & Pertes
- **Forward pass** : Entrée → Couches cachées → Prédiction → Perte (Loss).
- **Rétropropagation (Backpropagation)** : propage le **gradient de la perte** (\`∂L/∂w\`) via la règle de la chaîne pour mettre à jour les poids.
- **Optimiseurs :** SGD, SGD + Momentum, RMSprop, **Adam** (combine Momentum + taux adaptatif — choix par défaut).
- **Pertes :** **MSE** (régression) vs **Cross-Entropy** (classification).

## 4. Régularisation & Frameworks (Keras vs PyTorch)
- **Dropout** (désactive aléatoirement des neurones), **L1/L2** (pénalise les grands poids), **Batch Normalization**, **Early Stopping** (stoppe dès que la *val_loss* remonte).
- **TensorFlow/Keras** (déclaratif, production/mobile) vs **PyTorch** (impératif Pythonique, recherche) — interopérables via **ONNX**.`,
  },

  '06.deep-learning-2-architectures/README': {
    title: 'Chapitre 06 — Deep Learning II : CNN, RNN, Transformers',
    content: `# Chapitre 06 — Deep Learning II : Architectures avancées

## 1. Réseaux Convolutifs (CNN) — Vision par ordinateur
**Image → Convolution** (extraction de motifs locaux / *feature maps*) → **Pooling** (réduction de taille + robustesse aux translations) → **Fully Connected** → Probabilités.

## 2. RNN, LSTM et GRU — Traitement de séquences
Les **RNN** transmettent un état caché séquentiellement mais souffrent du **vanishing gradient** sur les longues séquences. Les **LSTM** résolvent ce problème via **3 portes** : **Forget** (oublier), **Input** (ajouter) et **Output** (transmettre).

## 3. Transformers et mécanisme d'Attention (*Vaswani et al., 2017*)
La **Self-Attention** pondère chaque token par rapport à tous les autres **en parallèle** (sans récurrence). Architecture Encodeur–Décodeur : base de **BERT** (encodeur seul) et **GPT** (décodeur seul).

## 4. Transfer Learning & Fine-tuning
On reprend un modèle pré-entraîné (**ResNet, EfficientNet, MobileNet, BERT**), on **gèle les premières couches** (motifs génériques) et on ne ré-entraîne que la **tête finale** avec peu de données et peu de calcul.

## 5. Deep Learning vs ML Classique
- **ML Classique** : peu de données, CPU, interprétable, feature engineering manuel → **données tabulaires structurées**.
- **Deep Learning** : grands volumes, GPU/TPU, boîte noire (XAI), features apprises automatiquement → **images, texte, audio, séquences**.`,
  },

  '07.unsupervised-mlops-ethics/README': {
    title: 'Chapitre 07 — Non supervisé, MLOps & Éthique de l\'IA',
    content: `# Chapitre 07 — Non supervisé, MLOps & Éthique de l'IA

## 1. Clustering K-Means & Réduction de dimension PCA
- **K-Means (4 étapes) :** (1) Initialiser k centroïdes → (2) Assigner chaque point au centroïde le plus proche → (3) Recalculer chaque centroïde (moyenne du cluster) → (4) Répéter jusqu'à convergence.
- **PCA :** recherche des axes orthogonaux maximisant la variance expliquée (**PC1** max variance) ; on garde assez de composantes pour expliquer **~90% de la variance**.

## 2. MLOps & Surveillance des dérives (Drift)
Cycle continu : **Entraînement → Validation → Déploiement (API REST / Docker / K8s) → Monitoring → Ré-entraînement**. Versioning : **MLflow, DVC**.

- **Data Drift** : la distribution des données d'entrée change (nouveaux profils clients).
- **Concept Drift** : la relation entre variables d'entrée et cible change (nouvelles règles métier).

## 3. Cadre réglementaire : RGPD & AI Act européen
- **RGPD :** Minimisation, Finalité, Droit d'accès/rectification/effacement, **Explicabilité** des décisions automatisées.
- **AI Act (4 niveaux de risque) :** **Inacceptable** (interdit : scoring social), **Haut risque** (audit, documentation, contrôle humain : **crédit, RH, santé**), **Risque limité** (transparence : chatbots), **Risque minimal**.

## 4. Biais algorithmiques & Audit d'équité
- **4 biais :** Sélection, Historique, Mesure, Agrégation.
- **Demographic Parity :** taux de prédictions positives égal entre groupes protégés.
- **Equal Opportunity :** taux de vrais positifs (Recall) égal entre groupes protégés.
- **Outils :** **IBM AI Fairness 360, Fairlearn, Google What-If Tool**.`,
  },
};
