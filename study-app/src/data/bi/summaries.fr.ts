import type { ChapterSummary } from '../../types';

export const BI_SUMMARIES_FR: ChapterSummary[] = [
  {
    chapterId: '01.bi-fundamentals',
    chapterNumber: 1,
    title: 'Fondamentaux de la Business Intelligence',
    tldr: 'La Business Intelligence (BI / informatique décisionnelle) transforme des données opérationnelles dispersées et hétérogènes en informations exploitables générant du Retour sur Investissement (ROI). Une architecture BI relie Collecte, ETL, Data Warehouse/Marts et Visualisation tout en séparant les opérations temps réel (OLTP) de l\'analyse historique (OLAP).',
    keyTakeaways: [
      'La BI fournit les faits opérationnels (qui, quoi, quand, combien) via dashboards et rapports ; la Business Analytics (BA) s\'appuie sur la BI pour expliquer le « pourquoi » et prédire l\'avenir.',
      'Les systèmes OLTP de production ne suffisent pas (silos complexes, requêtes lourdes, pas d\'interruption possible, absence d\'historique) → 3 exigences BI : Historisation, Centralisation, Analyse.',
      'L\'architecture BI comprend 4 briques : (1) Collecte de données, (2) ETL (Extraction, Transformation + clés de substitution / surrogate keys, Chargement initial/incrémental), (3) Stockage (DW & Data Marts), (4) Analyse & Présentation.',
      'ROI = ((Gains − Coût) / Coût) × 100. La BI améliore le ROI en réduisant les coûts (stocks), augmentant le chiffre d\'affaires (ciblage), accélérant les décisions et réduisant les risques.',
      '6 outils BI clés : Power BI (Office 365/DAX), Tableau (DataViz drag-and-drop), Qlik Sense (modèle associatif), Looker (Google Cloud + LookML), SAP BO (écosystème SAP), Domo (cloud/mobile-first).',
    ],
    coreConcepts: [
      {
        heading: 'Histoire de la BI & Avantages / Limites',
        points: [
          'Repères : 1865 Devens (premier usage) → 1958 Luhn/IBM → 1960–70 DSS/OLAP → 1990 BI dépendante de l\'IT → 2000 Self-Service BI → 2010 Cloud & Big Data BI → 2020–2025 Analytique augmentée (IA) & BI temps réel.',
          'Avantages : décisions data-driven, vue consolidée, détection de goulots, reporting rapide, meilleur ROI.',
          'Inconvénients : coûts élevés, complexité technique, dépendance à la qualité des données, longs délais de déploiement, résistance au changement, surcharge d\'information, risques de sécurité.',
        ],
      },
      {
        heading: 'Data Warehouse vs Data Mart & OLTP vs OLAP',
        points: [
          'Data Warehouse : échelle entreprise (>100 Go à To+), décisions stratégiques, brut + métadonnées + résumés, >100 k$, ≥1 an on-premise.',
          'Data Mart : un seul domaine fonctionnel (<100 Go), décisions tactiques, données agrégées, ~10 k$+, 3–6 mois.',
          'OLTP : orienté écritures, relationnel normalisé, latence ms, état courant (Go), opérationnels.',
          'OLAP : orienté lectures, cubes multidimensionnels, chargements batch périodiques, historique (To–Po), managers/analystes.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'OLTP vs OLAP',
        headers: ['Critère', 'OLTP (Transactionnel)', 'OLAP (Analytique)'],
        rows: [
          ['Objectif', 'Traiter les transactions quotidiennes de façon fiable', 'Analyser les tendances agrégées pour décider'],
          ['Modèle', 'Tables relationnelles normalisées', 'Multidimensionnel (cubes, dimensions, mesures)'],
          ['Workload', 'Orienté écriture (INSERT/UPDATE/DELETE)', 'Orienté lecture (scans et agrégations complexes)'],
          ['Performance', 'Millisecondes (temps réel)', 'Secondes/minutes à heures (lots périodiques)'],
          ['Volume', 'Gigaoctets (état actuel)', 'Téraoctets–Pétaoctets (historique)'],
        ],
      },
    ],
    examTraps: [
      'Piège calcul ROI (Lab 1 FreshMart) : Ne pas oublier de SOUSTRAIRE le coût d\'investissement avant de diviser ! Gains 500 k€ − Coût 400 k€ = 100 k€ net → 100 / 400 = 25% de ROI (et NON 125% !).',
      'Le point fort distinctif de Qlik Sense est son **modèle de données associatif** ; le langage de modélisation de Looker est **LookML**.',
      'La BI répond au « quoi / combien » (faits & KPIs) ; la BA s\'appuie sur la BI pour expliquer le « pourquoi » et prédire.',
    ],
  },
  {
    chapterId: '02.data-warehouse-fundamentals',
    chapterNumber: 2,
    title: 'Fondamentaux du Data Warehouse (DW)',
    tldr: 'Un Data Warehouse est Orienté Sujet, Intégré, Non-Volatile et Historisé. Il s\'organise en 4 couches logiques (Sources → Staging → Stockage [ODS/DW/Data Marts] → Présentation), gouvernées par les Métadonnées, et se déploie en Top-Down (Inmon), Bottom-Up (Kimball) ou Hybride.',
    keyTakeaways: [
      '4 caractéristiques Inmon : Orienté sujet, Intégré (version unique de la vérité), Non-volatile (aucune modification/suppression sur place : uniquement chargement et lecture) et Historisé (lié au temps).',
      'Zone de Staging (intermédiaire, non accessible aux métiers) : Temporaire (vidée après chaque lot) vs Persistante (conservée pour audit, debug, SCD et retraitement).',
      'L\'ODS (Operational Data Store) stocke les données opérationnelles intégrées COURANTES en quasi temps réel (paniers actifs, fraude, capteurs IoT), contrairement au DW qui stocke l\'historique long terme.',
      'Métadonnées = Techniques (schémas, ETL, lignage) + Métier (KPIs, règles de calcul). Gouvernance = qualité, conformité RGPD et rôles (Owners, Stewards, Custodians).',
      'Inmon (Top-Down) construit d\'abord un EDW normalisé puis des Data Marts dépendants (forte gouvernance, ROI lent). Kimball (Bottom-Up) construit d\'abord des Data Marts en étoile puis intègre via des dimensions conformées (quick wins, risque de silos). Hybride combine les deux.',
    ],
    coreConcepts: [
      {
        heading: 'Les 4 couches logiques & 8 étapes du Staging',
        points: [
          '1. Couche Sources : BDD OLTP, ERP/CRM, fichiers plats (CSV/JSON/XML), APIs/Kafka/IoT.',
          '2. Couche Staging (8 étapes) : Extraction → Profilage → Nettoyage → Transformation → Validation → Intégration → Stockage intermédiaire → Chargement.',
          '3. Couche Stockage : ODS (temps réel courant) + EDW (historique entreprise) + Data Marts (vue zoomée par département).',
          '4. Couche Présentation : Outils BI, data mining, requêtes SQL — la seule couche visible par les utilisateurs métier.',
        ],
      },
      {
        heading: 'Choisir Inmon vs Kimball vs Hybride',
        points: [
          'Choisir Inmon (Top-Down) si : gouvernance globale prioritaire, besoins de reporting très évolutifs (un modèle normalisé s\'adapte mieux), équipe experte et vision long terme.',
          'Choisir Kimball (Bottom-Up) si : besoin de résultats rapides (quick wins), reporting départemental stable, petite équipe et budget initial limité.',
          'Choisir Hybride si : besoin simultané de quick wins métiers et d\'un EDW central gouverné.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Top-Down (Inmon) vs Bottom-Up (Kimball) vs Hybride',
        headers: ['Critère', 'Top-Down (Inmon)', 'Bottom-Up (Kimball)', 'Hybride'],
        rows: [
          ['Ordre de construction', 'EDW global → Data Marts dépendants', 'Data Marts métiers → Intégration DW', 'EDW + Data Marts en parallèle'],
          ['Modélisation', 'EDW normalisé (3FN)', 'Schémas en étoile + dimensions conformées', 'EDW normalisé + Marts dimensionnels'],
          ['Vitesse de valeur', 'Plus lente', 'Rapide (quick wins)', 'Modérée'],
          ['Gouvernance', 'Forte et centralisée', 'Décentralisée (risque de silos)', 'Équilibrée'],
          ['Coût initial', 'Élevé', 'Plus faible / itératif', 'Échelonné'],
        ],
      },
    ],
    examTraps: [
      'Piège ODS vs DW : L\'ODS contient les données opérationnelles **récentes / courantes** en quasi temps réel ; le DW conserve l\'**historique long terme** !',
      'Staging Temporaire vs Persistant : Temporaire = vidé après chargement ; Persistant = conservé pour audit, debug, SCD et reprise.',
      'Inmon = Top-Down (EDW d\'abord, normalisé) ; Kimball = Bottom-Up (Data Marts d\'abord, étoile). Ne jamais inverser les deux noms !',
    ],
  },
  {
    chapterId: '03.dimensional-modeling-and-scd',
    chapterNumber: 3,
    title: 'Modélisation dimensionnelle avancée & SCD',
    tldr: 'La modélisation dimensionnelle organise les données en Tables de Faits (mesures + clés étrangères à une granularité précise) et Tables de Dimensions (hiérarchies descriptives + clés de substitution). On choisit entre schéma en Étoile, Flocon ou Constellation, et on historise les changements d\'attributs via les SCD (Types 0 à 4).',
    keyTakeaways: [
      'Table de Faits = mesures numériques agrégeables (SUM, AVG, COUNT) + clés étrangères à une Granularité donnée. Table de Dimension = attributs descriptifs, hiérarchies (Ville → Pays) et Clés de substitution (Surrogate Keys).',
      'Schéma en Étoile = 1 table de faits + dimensions dénormalisées (requêtes les plus rapides, peu de jointures). Flocon = 1 fait + dimensions normalisées (moins de redondance, plus de jointures). Constellation (Galaxie) = PLUSIEURS tables de faits partageant des dimensions conformées.',
      'SCD Type 0 = attributs fixes ; Type 1 = écrasement (aucun historique) ; Type 2 = nouvelle ligne + nouvelle surrogate key + `valid_from`/`valid_to`/`is_current` (historique complet) ; Type 3 = colonne `previous_*` ajoutée (historique limité à 1 état précédent) ; Type 4 = table d\'historique séparée.',
      'Les tables de faits doivent TOUJOURS référencer la **clé de substitution (`sk_`)** et NON la clé naturelle (`nk_`), pour que les faits passés restent liés à la bonne version historique en SCD Type 2 !',
      'Implémentation SCD en 5 étapes : Audit → Prioriser les dimensions critiques → Choisir le type SCD → Traiter l\'historique (fresh vs backfill) → Détecter les changements en ETL (hachage) + métadonnées.',
    ],
    coreConcepts: [
      {
        heading: 'Faits, Clés de substitution & Choix de schéma',
        points: [
          'La granularité définit exactement ce que représente une ligne de la table de faits (ex : une vente, un total journalier, une interaction TV).',
          'Clé de substitution (`sk_student`) : entier généré par le DW, indépendant des systèmes sources et unique pour chaque version SCD Type 2.',
          'Schéma en Constellation (Galaxie) : indispensable quand plusieurs processus métier coexistent (ex : `Fact_Grades`, `Fact_TeachingHours` et `Fact_DischargeHours` partageant `Dim_Course` et `Dim_Teacher`).',
        ],
      },
      {
        heading: 'Techniques de gestion des SCD',
        points: [
          'ETL Batch : chargements planifiés, adapté aux gros volumes et audits, pas temps réel.',
          'CDC (Change Data Capture) : capture temps réel des mises à jour fréquentes pour SCD Type 2.',
          'Effective Dating : plages `valid_from` / `valid_to` — attention aux trous ou chevauchements de dates !',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Les 5 types de SCD (0 à 4)',
        headers: ['Type', 'Mécanisme', 'Historique conservé', 'Exemple'],
        rows: [
          ['Type 0', 'Attribut fixe immuable', 'Valeur initiale uniquement', 'Date de naissance, date de lancement'],
          ['Type 1', 'Écrasement sur place', 'Aucun', 'Renommage d\'un cours, correction faute'],
          ['Type 2', 'Nouvelle ligne + nouvelle surrogate key + dates/flag', 'Historique complet', 'Spécialité enseignant, déménagement étudiant'],
          ['Type 3', 'Ajout d\'une colonne `previous_*` sur la même ligne', 'Actuel + 1 précédent', 'Ville actuelle et ville précédente'],
          ['Type 4', 'Table courante + table d\'historique séparée', 'Piste d\'audit complète', 'Requêtes courantes rapides + audit'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Mise à jour SCD Type 2 en SQL (Lab 4 — Alice Paris → Lyon)',
        language: 'sql',
        code: `-- 1. Clôturer la version active (sk_student = 1, Paris)
UPDATE Dim_Student
SET date_end = '2023-01-01', is_current = FALSE
WHERE nk_student = 101 AND is_current = TRUE;

-- 2. Insérer la nouvelle version (sk_student = 3, Lyon) — les notes 2022 restent liées à sk_student = 1 !
INSERT INTO Dim_Student (sk_student, nk_student, last_name, first_name, address, date_start, date_end, is_current)
VALUES (3, 101, 'Dupont', 'Alice', 'Lyon', '2023-01-01', NULL, TRUE);`,
      },
    ],
    examTraps: [
      'Piège clé naturelle vs clé de substitution (Lab 4) : Si `Fact_Grades` pointait sur `nk_student = 101`, une jointure avec une dimension SCD Type 2 dupliquerait les lignes (Paris + Lyon) ! Toujours joindre sur `sk_student`.',
      'Ne pas confondre SCD Type 2 (ajoute une NOUVELLE LIGNE = historique complet) et SCD Type 3 (ajoute une NOUVELLE COLONNE = 1 seule valeur précédente).',
      'Constellation de faits = Schéma en Galaxie = PLUSIEURS tables de faits partageant des dimensions communes.',
    ],
  },
  {
    chapterId: '04.etl-to-olap',
    chapterNumber: 4,
    title: 'De l\'ETL à l\'OLAP & Qualité des données',
    tldr: 'Un Data Warehouse fiable exige un nettoyage ETL rigoureux (corriger les 5 à 30% de données sources erronées : manquantes, bruitées, conflictuelles ou dupliquées, ex. sous Talend `tMap`) suivi d\'opérations OLAP multidimensionnelles regroupées en 3 familles : Restructuration, Granularité et Ensemblistes.',
    keyTakeaways: [
      'Extraction : Complète (chargement initial / refresh complet) vs Incrémentale (temps réel ou différée périodique) via connecteurs JDBC/ODBC.',
      '5% à 30% des données sources contiennent des erreurs : Manquantes (ignorer, constante, moyenne/mode), Bruitées (lissage par binning, clustering anti-outliers, régression), Conflits (Structurels : âge vs date de naissance ; Représentation : formats de dates), Décodage de champs (`M`/`F` vs `1`/`2` ; `AC`/`IN`/`SU`), Doublons (découpage / fusion).',
      'ETL Talend (Labs 5–6) : `tFileInputDelimited` → `tMap` (Inner Join + `InnerJoinReject = true` pour router les rejets vers un XML de quarantaine) → `tFileOutputDelimited` / `tFileOutputXML` / `tAggregateRow` / `tSendMail`.',
      'Restructuration OLAP (5 opérations) : **Rotate/Pivot** (rotation des axes), **Switch** (permuter l\'ordre des membres), **Split** (cube 3D → plusieurs tables 2D), **Nest** (imbriquer dans une vue 2D), **Push** (placer des membres dans les cellules).',
      'Granularité OLAP : **Roll-up** (agréger VERS LE HAUT de la hiérarchie, ex : Jour → Mois) vs **Drill-down** (descendre vers plus de détail, ex : Région → Ville).',
      'Ensemblistes OLAP : **Slice** (fixer UNE dimension à UNE valeur → tranche 2D) vs **Dice** (filtrer PLUSIEURS dimensions → sous-cube) vs **Join / Drill-across**.',
    ],
    coreConcepts: [
      {
        heading: 'Nettoyage de données & Types de conflits',
        points: [
          'Conflit structurel : deux systèmes modélisent la même réalité avec des attributs différents (`age` vs `birthdate`).',
          'Conflit de représentation : même attribut dans des formats différents (`YYYY-MM-DD` vs `MM/DD/YY`).',
          'Lissage des données bruitées : Binning (moyenne/médiane de classe), Clustering (détection d\'outliers), Régression.',
          'Décodage de champs : unifier les noms (`num-client` vs `client-id`) et traduire les codes cryptiques (`AC`, `IN`, `SU`).',
        ],
      },
      {
        heading: 'Synthèse des opérations sur Cube OLAP',
        points: [
          'Rotate/Pivot sélectionne d\'autres *faces* (axes) du cube, sans filtrer les membres.',
          'Switch réorganise uniquement l\'ordre d\'affichage des membres au sein d\'une dimension.',
          'Roll-up synthétise (moins de détail) ; Drill-down détaille (ou ajoute une nouvelle dimension pour expliquer une anomalie).',
          'Slice = 1 seule valeur fixée sur 1 dimension ; Dice = plages/ensembles de valeurs sur ≥2 dimensions.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Les 3 familles d\'opérations OLAP',
        headers: ['Famille', 'Opérations', 'Objectif'],
        rows: [
          ['Restructuration', 'Rotate/Pivot, Switch, Split, Nest, Push', 'Modifier la perspective/présentation du cube'],
          ['Granularité', 'Roll-up, Drill-down', 'Monter (synthèse) ou descendre (détail) dans les hiérarchies'],
          ['Ensemblistes', 'Slice, Dice, Join (Drill-across)', 'Extraire une tranche 2D, un sous-cube ou croiser des cubes'],
        ],
      },
    ],
    examTraps: [
      'Piège Slice vs Dice : **Slice** fixe **UNE** dimension à une valeur unique (tranche 2D) ; **Dice** applique des filtres sur **PLUSIEURS** dimensions (sous-cube) !',
      'Conflit structurel vs représentation : `age` vs `birthdate` = **Structurel** ; `24/02/2011` vs `02/24/2011` = **Représentation**.',
      'Dans Talend `tMap` (Lab 5), `Join Model = Inner Join` + `InnerJoinReject = true` sur un second flux de sortie permet de capturer proprement les lignes rejetées !',
    ],
  },
  {
    chapterId: '05.visualization-and-kpis',
    chapterNumber: 5,
    title: 'Visualisation avancée, Power BI & KPIs',
    tldr: 'Les tableaux de bord transforment des données préparées en décisions immédiates sur 4 niveaux (Analytique, Opérationnel, Stratégique, Tactique). Une visualisation efficace exige Clarté, Flexibilité, Réactivité, le bon type de graphique, l\'absence de surcharge visuelle et un suivi équilibré de KPIs avancés (Leading) et retardés (Lagging), illustré dans Power BI (Power Query + DAX).',
    keyTakeaways: [
      '4 types de Dashboards : **Analytique** (historique « pourquoi », analystes), **Opérationnel** (suivi temps réel quotidien), **Stratégique** (vue macro long terme simple pour dirigeants), **Tactique** (pont court terme pour managers intermédiaires, ex : campagnes marketing).',
      '3 qualités d\'un dashboard performant : **Clarté** (hiérarchie visuelle, bon graphique, zéro surcharge), **Flexibilité** (filtres/segments interactifs, drill-down), **Réactivité / Responsiveness** (PC, tablette, mobile).',
      '4 erreurs classiques : Surcharge d\'information, absence de hiérarchie visuelle, visuels incohérents ou trompeurs (même couleur pour bon/mauvais, 3D, axe tronqué), ignorer le contexte utilisateur.',
      'Choix du graphique : Courbe/Line (tendances temporelles), Barres (comparaisons), Histogramme (distribution de fréquences), Heatmap (densité/corrélations), Treemap (proportions hiérarchiques), Entonnoir/Funnel (étapes séquentielles), Jauge/Gauge (1 seul KPI), Camembert/Pie (peu de parts).',
      'KPIs : Stratégiques (ROI, marge), Opérationnels (ventes/jour, churn mensuel), Fonctionnels (turnover RH, taux de conversion), **Leading** (indicateurs prédictifs avancés : leads, demandes clients) vs **Lagging** (résultats passés : CA trimestriel, rétention).',
      'Flux Power BI (Lab 7) : Obtenir les données → **Transformer les données** (Power Query : diviser colonnes, en-têtes, types) → Fermer et appliquer → **Mesures DAX** (`Revenue = SUM(...)`) → Visuels + Segments + Mise en forme conditionnelle dégradée + Storytelling.',
    ],
    coreConcepts: [
      {
        heading: 'Pièges de visualisation & Éthique',
        points: [
          'Un graphique en aires (Area) est trompeur si l\'axe vertical ne démarre pas à 0.',
          'Un Funnel chart ne s\'applique QU\'aux données séquentielles (pipeline de conversion).',
          'Les camemberts (Pie) deviennent illisibles dès qu\'il y a trop de petites parts → préférer les barres.',
          'Penser à l\'accessibilité (daltonisme) et à l\'éthique visuelle (échelles honnêtes).',
        ],
      },
      {
        heading: 'Avantages/Limites des KPIs & DAX Power BI',
        points: [
          'Risques des KPIs : préparation coûteuse, suivi continu requis, **manipulation/triche** si trop liés aux bonus (mauvaises incitations), perte du contexte qualitatif.',
          'KPIs commerciaux : **CLV** (Customer Lifetime Value) & **CAC** (Customer Acquisition Cost).',
          'Dans Power BI (Lab 7), créer des **Mesures DAX** dynamiques plutôt que d\'utiliser des colonnes brutes ; agréger une courbe par Mois (et non par Jour) pour lisser l\'effet « électrocardiogramme ».',
        ],
      },
    ],
    comparisons: [
      {
        title: 'KPIs Avancés (Leading) vs Retardés (Lagging)',
        headers: ['Type', 'Orientation', 'Rôle', 'Exemples'],
        rows: [
          ['Leading KPI', 'Tourné vers le futur (prédictif)', 'Signaux précoces de performance future', 'Nombre de leads générés, demandes clients, heures sup'],
          ['Lagging KPI', 'Tourné vers le passé (résultat)', 'Mesure les résultats déjà réalisés', 'Marge bénéficiaire, CA trimestriel, taux de rétention'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Mesures DAX Power BI (Lab 7)',
        language: 'sql',
        code: `Revenue = SUM(Feuil1[Ventes])
Total Margin = SUM(Feuil1[Profit])
-- Mise en forme conditionnelle Treemap : Min = Rouge (pertes), Centre = 0 (gris), Max = Vert (profits)`,
      },
    ],
    examTraps: [
      'Piège Leading vs Lagging : Le chiffre d\'affaires trimestriel et la rétention client sont des **Lagging KPIs** (résultats passés) ; le nombre de leads générés est un **Leading KPI** (signal prédictif) !',
      'Dashboard Tactique vs Opérationnel : Opérationnel = temps réel quotidien (tickets ouverts à l\'instant) ; Tactique = pilotage court terme reliant stratégie et terrain (campagne marketing).',
      'Dans Power BI (Lab 7), toujours cliquer sur **Transformer les données** (Power Query) AVANT Charger pour corriger séparateurs, en-têtes et types !',
    ],
  },
];
