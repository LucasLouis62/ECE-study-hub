import type { ChapterSummary } from '../../types';

export const DS_SUMMARIES_FR: ChapterSummary[] = [
  {
    chapterId: '01.context-and-strategy',
    chapterNumber: 1,
    title: 'Contexte & Enjeux Stratégiques de l\'IA',
    tldr: 'Même à l\'ère de l\'IA générative (1 500 Md$ de dépenses mondiales en 2025), la Data Science et le Machine Learning classique restent essentiels pour les données structurées d\'entreprise (ERP, CRM, IoT, scoring, prévision, fraude). Le choix dépend toujours du Coût, de la Faisabilité, de la Transparence, de l\'Éthique et de la Réglementation.',
    keyTakeaways: [
      'Chiffres clés 2025 : 1,5 T$ de dépenses IA mondiales (Gartner) ; Europe = 5% des investissements VC IA contre 89% pour les États-Unis (EY) ; 2,5 Md€ pour France 2030 ; 3 500 étudiants IA supplémentaires/an (SNIA).',
      'Écosystème IA français : recherche publique (Inria, CNRS), financements publics (Bpifrance, France 2030) et licornes IA.',
      'L\'IA générative excelle en langage naturel, prototypage rapide via API, génération et résumé — mais PAS sur les données tabulaires structurées, le scoring ou la détection d\'anomalies sur capteurs.',
      'Le ML classique domine le scoring crédit (explicabilité légale obligatoire) et la maintenance prédictive (peu coûteux et fiable sur flux capteurs) ; la GenAI brille pour un assistant client multilingue 24/7.',
    ],
    coreConcepts: [
      {
        heading: 'IA Générative vs Machine Learning Classique',
        points: [
          'Coût : GenAI coûteux (entraînement lourd + facturation par token) ; ML classique modéré et maîtrisable en interne.',
          'Transparence : GenAI = boîte noire sujette aux hallucinations ; ML classique (arbres, régressions) = auditable et interprétable.',
          'Éthique : GenAI hérite des biais de corpus massifs ; ML classique permet de mesurer directement les biais sur les données d\'entraînement.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'IA Générative (LLM) vs ML Classique',
        headers: ['Critère', 'IA Générative (LLM)', 'Data Science / ML Classique'],
        rows: [
          ['Coût', 'Élevé (entraînement lourd, inférence par token)', 'Modéré, maîtrisable en interne'],
          ['Faisabilité', 'Prototypage rapide par API', 'Construction plus longue, contrôle total'],
          ['Transparence', 'Boîte noire, difficile à auditer', 'Souvent interprétable (arbres, régressions)'],
          ['Cas d\'usage', 'Chatbots, génération, synthèse', 'Scoring crédit, prévision, fraude, capteurs'],
        ],
      },
    ],
    examTraps: [
      'Ne jamais affirmer que la GenAI remplace le ML classique : sur du tabulaire structuré ou des capteurs IoT continus, le ML classique surclasse les LLMs en coût, précision et auditabilité.',
      'Retenir les chiffres 2025 : 1,5 T$ mondial, 5% Europe vs 89% USA, 2,5 Md€ France 2030, 3 500 étudiants/an SNIA.',
    ],
  },
  {
    chapterId: '02.how-companies-choose',
    chapterNumber: 2,
    title: 'Comment les entreprises choisissent (RAG, Agents, Build vs Buy)',
    tldr: 'Les entreprises évaluent un projet IA selon 4 filtres (ROI, Time-to-Market, Gouvernance, Compétences) et combinent souvent GenAI + ML classique via le RAG et les Agents IA, tout en arbitrant Build vs Buy selon la criticité stratégique.',
    keyTakeaways: [
      '4 filtres de décision : ROI (bénéfice net > coût), Time-to-Market (délai de déploiement), Gouvernance (qualité/sécurité/conformité), Compétences (maturité des équipes).',
      'RAG (Retrieval-Augmented Generation, Lewis et al. NeurIPS 2020) : Question → Recherche de documents pertinents (Retrieval) → LLM génératif → Réponse ancrée.',
      'Agents IA : orchestrent un LLM (raisonnement/langage) et un modèle ML prédictif (scoring/calcul) — ex. Lab 2 Santé : le ML détecte & score → la GenAI explique → le médecin décide !',
      'Priorités sectorielles : Banque/Assurance & Industrie = ML classique (conformité/fiabilité) ; Retail = Hybride (recommandation + prévision).',
      'Build vs Buy : Buy = rapide (semaines), coût initial faible, dépendance éditeur élevée ; Build = long (mois/années), coût élevé, personnalisation et propriété intellectuelle totales.',
    ],
    coreConcepts: [
      {
        heading: 'Architecture Hybride Santé (Lab 2)',
        points: [
          'Entrée : constantes vitales (FC, tension, SpO₂, température), bilans sanguins, antécédents, wearables.',
          'ML Classique : détecte les anomalies et calcule un score de risque explicable (faible/moyen/élevé).',
          'GenAI : résume le dossier pour le médecin et vulgarise pour le patient — NE diagnostique JAMAIS et NE prescrit JAMAIS !',
          'Humain dans la boucle : le médecin reste souverain sur la décision finale.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Solution sur étagère (Buy) vs Développement interne (Build)',
        headers: ['Critère', 'Buy (Sur étagère)', 'Build (Interne)'],
        rows: [
          ['Coût initial', 'Faible à modéré', 'Élevé'],
          ['Délai', 'Rapide (semaines)', 'Long (mois à années)'],
          ['Personnalisation', 'Limitée', 'Totale'],
          ['Dépendance fournisseur', 'Élevée', 'Faible'],
          ['Cas typique', 'Besoin standard, budget limité', 'Avantage concurrentiel stratégique'],
        ],
      },
    ],
    examTraps: [
      'Piège RAG : Le composant *retrieval* NE génère PAS le texte — il **recherche les documents pertinents** dans la base de connaissances AVANT la génération par le LLM.',
      'Un Agent IA combinant LLM + modèle de scoring prédictif illustre une **approche hybride GenAI + ML** (pas un pur RAG).',
    ],
  },
  {
    chapterId: '03.data-science-fundamentals',
    chapterNumber: 3,
    title: 'Fondamentaux Data Science & Feature Engineering',
    tldr: 'Un projet Data Science suit les 6 phases itératives de CRISP-DM en commençant par la compréhension métier. Selon le principe « Garbage In, Garbage Out », nettoyage (IQR/winsorisation, SMOTE), EDA et Feature Engineering sans fuite de données (One-Hot, Label, Target Encoding) conditionnent toute la performance.',
    keyTakeaways: [
      'Cycle CRISP-DM (6 phases itératives) : (1) Compréhension métier → (2) Compréhension données → (3) Préparation → (4) Modélisation → (5) Évaluation → (6) Déploiement.',
      '6 types de données : Numérique continue, Numérique discrète, Catégorielle nominale (sans ordre), Catégorielle ordinale (avec ordre), Texte/non structuré, Temporelle.',
      'Qualité des données : Valeurs manquantes (imputation/suppression), Outliers (détection IQR/z-score + **winsorisation** ou retrait justifié), Doublons, Formats incohérents, Classes déséquilibrées (**SMOTE**).',
      'Stats descriptives (`df.describe()`) : la **Médiane** est la mesure la plus robuste aux valeurs extrêmes (la Moyenne y est sensible) ; IQR (`Q3 - Q1`) repère les outliers ; Skewness guide les transformations log/Box-Cox.',
      'Graphiques EDA : Histogramme (1 num), Boxplot (dispersion/outliers), **Scatter plot** (relation entre 2 numériques), Bar chart (1 catégorielle), Heatmap de corrélation, Série temporelle.',
      'Encodage : One-Hot (sans ordre, explosion dimensionnelle), Label (compact, ordre artificiel), Target Encoding (capte la relation à la cible, **risque de Data Leakage** → calculer uniquement sur Train !).',
    ],
    coreConcepts: [
      {
        heading: 'Feature Engineering & Prévention du Data Leakage',
        points: [
          'Sélection : filtrage par corrélation, importance des variables.',
          'Transformation : normalisation (Min-Max), standardisation (z-score), log/Box-Cox.',
          'RÈGLE CRITIQUE : Toujours séparer Train/Test AVANT, puis ajuster (`fit`) TargetEncoder / StandardScaler UNIQUEMENT sur `X_train`.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Méthodes d\'encodage catégoriel',
        headers: ['Méthode', 'Principe', 'Avantage', 'Limite'],
        rows: [
          ['One-Hot Encoding', '1 colonne binaire par catégorie', 'Aucun ordre implicite', 'Explosion dimensionnelle'],
          ['Label Encoding', 'Catégorie → entier', 'Compact', 'Introduit un ordre artificiel'],
          ['Target Encoding', 'Catégorie → moyenne de la cible y', 'Capte le lien avec y', 'Risque de data leakage (fit sur train seul !)'],
        ],
      },
    ],
    examTraps: [
      'Piège Data Leakage : Calculer le Target Encoding sur tout le dataset avant le split fait fuiter la cible du test dans l\'entraînement !',
      'Médiane vs Moyenne : Toujours choisir la **Médiane** face aux valeurs aberrantes (outliers).',
      'La 1ʳᵉ étape de CRISP-DM est TOUJOURS la **Compréhension métier (Business Understanding)**.',
    ],
  },
  {
    chapterId: '04.supervised-ml',
    chapterNumber: 4,
    title: 'Machine Learning Supervisé, Métriques & Explicabilité DALEX',
    tldr: 'Le ML supervisé couvre les modèles interprétables (Régression linéaire/logistique, Arbres de décision) et les ensembles performants (Bagging/Random Forest vs Boosting/XGBoost). On les évalue via Matrice de confusion, AUC-ROC et Validation croisée K-Fold, puis on les audite avec DALEX (explicabilité globale et locale).',
    keyTakeaways: [
      'Régression linéaire : prédit une valeur continue en minimisant la **MSE** ; Régression logistique : prédit une probabilité binaire via la **sigmoïde** (seuil 0,5).',
      'Bagging (**Random Forest**) : arbres indépendants entraînés **en parallèle** sur échantillons aléatoires (vote majoritaire/moyenne). Boosting (**XGBoost, LightGBM**) : entraînement **séquentiel** où chaque arbre corrige les erreurs du précédent.',
      'Métriques : Précision = `TP/(TP+FP)`, Rappel (Recall) = `TP/(TP+FN)`, F1 = `2·P·R/(P+R)`, RMSE = `√(Σ(y−ŷ)²/n)`, AUC-ROC (`0,5` aléatoire, `0,7–0,8` acceptable, `0,8–0,9` bon, `>0,9` excellent).',
      'Rappel élevé + Précision faible = peu de Faux Négatifs, mais **beaucoup de Faux Positifs**.',
      'Validation croisée K-Fold : moyenne le score sur K découpages pour estimer la performance de façon robuste.',
      'DALEX XAI (Lab 4) : **Global** = `model_performance()`, `model_parts()` (importance par permutation), `model_profile()` (PDP) ; **Local** = `predict_parts(type="break_down")` (ticket de caisse), `predict_profile()` (Ceteris Paribus « Et si… ? »).',
    ],
    coreConcepts: [
      {
        heading: 'Leçon clé du TP DALEX (Appartements de Varsovie)',
        points: [
          'Importance par permutation (`model_parts`) : on mélange une colonne ; plus l\'erreur explose, plus elle compte (`district` +718, `surface` +333, `floor` +210).',
          'Angle mort détecté : la régression linéaire montre `construction_year` comme inutile (courbe plate), mais les prix réels forment un **U** (1920–1940 et 2000+ chers, 1960–1980 moins chers). Une droite ne capte pas une forme en U !',
          'Règle d\'or XAI : Une explication décrit **ce que le modèle a appris, PAS forcément la réalité**.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Outils DALEX : Global vs Local',
        headers: ['Méthode DALEX', 'Portée', 'Question répondue'],
        rows: [
          ['model_performance()', 'Global', 'Le modèle est-il fiable globalement ? (MAE, RMSE)'],
          ['model_parts()', 'Global', 'Quelles variables comptent le plus ? (Permutation)'],
          ['model_profile()', 'Global', 'Comment une variable fait-elle varier le prix en moyenne ? (PDP)'],
          ['predict_parts(break_down)', 'Local', 'Pourquoi CE prix pour CE client ? (Ticket de caisse)'],
          ['predict_profile()', 'Local', 'Et si on change une seule variable pour CE client ?'],
        ],
      },
    ],
    examTraps: [
      'Bagging vs Boosting : Bagging = parallèle et indépendant ; Boosting = séquentiel pour corriger les erreurs précédentes.',
      'Erreurs Type I / II : **FP** = erreur Type I (baisse la Précision) ; **FN** = erreur Type II (baisse le Recall).',
      'DALEX : `model_parts()` est GLOBAL (tout le modèle) ; `predict_parts()` est LOCAL (un client précis).',
    ],
  },
  {
    chapterId: '05.deep-learning-1-neural-networks',
    chapterNumber: 5,
    title: 'Deep Learning I : Réseaux de Neurones & MLP',
    tldr: 'Un neurone artificiel calcule `f(Σ w·x + b)` où l\'activation non linéaire (ReLU en couches cachées, Softmax/Sigmoïde en sortie) permet au MLP d\'apprendre des frontières courbes. L\'entraînement combine Forward Pass + Rétropropagation (règle de la chaîne) avec Adam, régularisé par Dropout et Early Stopping sous Keras ou PyTorch (interopérables via ONNX).',
    keyTakeaways: [
      'Sans fonction d\'activation non linéaire, empiler des couches équivaut à une simple régression linéaire (impossible de séparer `make_moons` !).',
      'Activations : **ReLU** (`max(0, x)`) domine les couches cachées (rapide + évite le vanishing gradient) ; **Sigmoïde** `(0,1)` en sortie binaire ; **Softmax** en classification multi-classes ; **Tanh** `(-1,1)`.',
      'La rétropropagation (backpropagation) propage le **gradient de la perte ($\\partial L / \\partial w$)** couche par couche via la règle de la chaîne.',
      'Optimiseurs : SGD → Momentum → RMSprop → **Adam** (combine Momentum + taux adaptatif RMSprop — choix par défaut). Pertes : **MSE** (régression) vs **Cross-Entropy** (classification).',
      'Régularisation (signal d\'overfitting : train loss baisse, val loss remonte) : **Dropout** (désactive aléatoirement des neurones), **L1/L2**, **BatchNorm**, **Early Stopping**.',
      'Calcul des paramètres d\'une couche Dense : `nb_entrées × nb_sorties + nb_sorties (biais)` — ex. MLP `2 → 16 → 16 → 1` = `48 + 272 + 17 = 337` paramètres !',
    ],
    coreConcepts: [
      {
        heading: 'Keras vs PyTorch & Bilan sur données tabulaires (Lab 5b)',
        points: [
          'Keras/TensorFlow : API déclarative haut niveau, production industrielle (TF Serving, TFLite).',
          'PyTorch : API impérative Pythonique, dominant en recherche et prototypage (TorchServe). Interopérabilité via **ONNX**.',
          'Lab 5b (Varsovie) : MLP Base (AUC 0,9769) < MLP Régularisé Dropout+EarlyStopping (0,9863) ≈ Random Forest (0,9868) < **XGBoost (0,9959)** — les ensembles d\'arbres dominent encore les petits datasets tabulaires !',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Optimiseurs & Régularisation',
        headers: ['Technique', 'Rôle', 'Principe'],
        rows: [
          ['Adam', 'Optimiseur', 'Combine inertie (Momentum) + taux adaptatif (RMSprop)'],
          ['Dropout', 'Régularisation', 'Désactive aléatoirement une fraction de neurones à chaque itération'],
          ['BatchNorm', 'Régularisation', 'Normalise les activations entre couches pour stabiliser l\'entraînement'],
          ['Early Stopping', 'Régularisation', 'Arrête l\'entraînement dès que la validation loss ne s\'améliore plus'],
        ],
      },
    ],
    examTraps: [
      'Calcul du nombre de paramètres (Lab 5a) : NE JAMAIS oublier les **biais** (+1 par neurone de sortie) ! `(2×16+16) + (16×16+16) + (16×1+1) = 337` (et NON 304).',
      'Un réseau plus grand ne donne pas toujours une meilleure précision : `(2,)` sous-apprend (underfitting), `(64, 64)` peut sur-apprendre le bruit (overfitting).',
    ],
  },
  {
    chapterId: '06.deep-learning-2-architectures',
    chapterNumber: 6,
    title: 'Deep Learning II : CNN, LSTM, Transformers',
    tldr: 'Chaque architecture avancée cible une modalité : les CNN (Convolution + Pooling) pour les images, les LSTM/GRU (3 portes résolvant le vanishing gradient) pour les séquences, et les Transformers (Self-Attention en parallèle — BERT encodeur, GPT décodeur) pour le langage. Le Transfer Learning gèle les premières couches pré-entraînées pour apprendre avec peu de données.',
    keyTakeaways: [
      'CNN (Vision) : **Convolution** extrait les motifs locaux (feature maps) → **Pooling** réduit la dimension et apporte de la robustesse aux translations → **Fully Connected** donne les probabilités.',
      'Les RNN souffrent du **vanishing gradient** sur les longues séquences → les **LSTM** résolvent ce problème via **3 portes** : **Forget** (oublier), **Input** (ajouter), **Output** (transmettre).',
      'Transformers (*Vaswani et al., 2017*) : la **Self-Attention** pondère chaque token par rapport à tous les autres **en parallèle** (plus de récurrence !). **BERT** = Encodeur seul ; **GPT** = Décodeur seul.',
      'Transfer Learning : reprendre un modèle pré-entraîné (ResNet, EfficientNet, MobileNet, BERT), **geler les premières couches** (motifs génériques) et ré-entraîner uniquement la **tête finale** avec peu de données/GPU.',
      'Deep Learning vs ML Classique : le DL exige beaucoup de données + GPU/TPU, apprend automatiquement les features et excelle sur **images, texte, audio, séquences** ; le ML classique excelle sur petit tabulaire CPU.',
    ],
    coreConcepts: [
      {
        heading: 'Quelle architecture pour quelle donnée ?',
        points: [
          'Données tabulaires structurées → ML Classique (XGBoost / Random Forest).',
          'Images / Vision → CNN (ResNet, MobileNet) + Transfer Learning.',
          'Séries temporelles / Audio / Séquences → RNN / LSTM / GRU (ou Transformers).',
          'NLP & IA Générative → Transformers (BERT compréhension, GPT génération).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'ML Classique vs Deep Learning',
        headers: ['Critère', 'ML Classique', 'Deep Learning'],
        rows: [
          ['Volume de données', 'Fonctionne avec peu de données', 'Exige de gros volumes (sauf Transfer Learning)'],
          ['Coût de calcul', 'Faible à modéré (CPU)', 'Élevé (GPU / TPU)'],
          ['Feature Engineering', 'Manuel (expertise métier)', 'Appris automatiquement'],
          ['Interprétabilité', 'Souvent interprétable', 'Boîte noire (XAI requis)'],
          ['Modalités clés', 'Données tabulaires structurées', 'Images, texte, audio, séquences'],
        ],
      },
    ],
    examTraps: [
      'BERT vs GPT : **BERT** est **Encodeur uniquement** (compréhension) ; **GPT** est **Décodeur uniquement** (génération).',
      'Atout majeur de l\'Attention des Transformers : traitement **en parallèle** de toute la séquence (contrairement au RNN strictement séquentiel).',
      'Transfer Learning : on **gèle** les premières couches pré-entraînées et on ré-entraîne uniquement la tête finale.',
    ],
  },
  {
    chapterId: '07.unsupervised-mlops-ethics',
    chapterNumber: 7,
    title: 'Apprentissage Non Supervisé, MLOps, RGPD & AI Act',
    tldr: 'L\'apprentissage non supervisé découvre des structures sans étiquettes via K-Means et la réduction de dimension PCA. En production, MLOps boucle en continu pour détecter Data Drift et Concept Drift, dans le respect du RGPD, de l\'AI Act européen (4 niveaux de risque) et des audits d\'équité (Demographic Parity vs Equal Opportunity).',
    keyTakeaways: [
      'K-Means (4 étapes) : (1) Choisir k centroïdes aléatoires → (2) Assigner chaque point au centroïde le plus proche → (3) Recalculer chaque centroïde (**moyenne du cluster**) → (4) Répéter jusqu\'à convergence.',
      'PCA : axes orthogonaux maximisant la variance expliquée (**PC1** = variance max) ; conserver les composantes expliquant **~90% de la variance totale**.',
      'Cycle MLOps continu : Entraînement → Validation → Déploiement (API REST / Docker / K8s) → Monitoring → Ré-entraînement. Versioning : **MLflow, DVC**.',
      '**Data Drift** = la distribution des variables d\'entrée ($X$) change ; **Concept Drift** = la relation entre variables et cible ($X \\to y$) change !',
      'RGPD (4 principes) : Minimisation, Finalité, Droits d\'accès/rectification/effacement, **Explicabilité** des décisions automatisées.',
      'AI Act européen (4 niveaux) : **Inacceptable** (interdit : scoring social), **Haut risque** (audit + supervision humaine : **crédit, RH, santé**), **Risque limité** (transparence : chatbots), **Risque minimal**.',
      '4 types de biais : Sélection, Historique, Mesure, Agrégation. Équité : **Demographic Parity** (même taux de prédictions positives entre groupes) vs **Equal Opportunity** (même taux de Vrais Positifs / Recall). Outils : **Fairlearn, IBM AI Fairness 360, What-If Tool**.',
    ],
    coreConcepts: [
      {
        heading: 'Biais algorithmiques & Mesures d\'équité',
        points: [
          'Biais de sélection → échantillon non représentatif (remède : rééquilibrage, collecte diversifiée).',
          'Biais historique → discriminations passées reproduites (remède : audit des labels, contraintes d\'équité).',
          'Biais de mesure → mauvais proxy de la vraie cible (remède : revoir les variables).',
          'Biais d\'agrégation → modèle unique sur sous-groupes hétérogènes (remède : modèles ou seuils par groupe).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Les 4 niveaux de risque de l\'AI Act européen',
        headers: ['Niveau de risque', 'Obligations', 'Exemples'],
        rows: [
          ['Inacceptable', 'Interdit', 'Scoring social, manipulation cognitive'],
          ['Haut risque', 'Audit, documentation, supervision humaine', 'Scoring crédit, recrutement RH, santé'],
          ['Risque limité', 'Obligation de transparence', 'Chatbots, médias synthétiques'],
          ['Risque minimal', 'Aucune obligation spécifique', 'Filtres anti-spam, jeux vidéo'],
        ],
      },
    ],
    examTraps: [
      'Data Drift vs Concept Drift : Changement de distribution des entrées $X$ = **Data Drift** ; changement de la relation $X \\to y$ = **Concept Drift** !',
      'Demographic Parity vs Equal Opportunity : Demographic Parity égalise le **taux de prédictions positives** ; Equal Opportunity égalise le **taux de vrais positifs (Recall)** entre groupes protégés.',
      'Le scoring crédit et le recrutement sont classés **Haut risque** par l\'AI Act (et NON Inacceptable — le scoring social est Inacceptable).',
    ],
  },
];
