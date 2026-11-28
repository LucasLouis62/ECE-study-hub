import type { TranslatedCourse } from '../coursesFr';

export const BI_COURSES_FR: Record<string, TranslatedCourse> = {
  '01.bi-fundamentals/README': {
    title: 'Fondamentaux de la Business Intelligence',
    content: `# Fondamentaux de la Business Intelligence

## Objectifs du cours

- Analyser les enjeux de la Business Intelligence (BI) dans l'entreprise
- Comparer les approches **OLTP** vs **OLAP**
- Évaluer l'écosystème des outils BI

## Introduction : L'explosion des données

Les entreprises génèrent et collectent aujourd'hui des volumes massifs de données : transactions et ventes, réseaux sociaux, sites web/applications, capteurs IoT, ERP/CRM et open data.

- **Le défi :** données dispersées, hétérogènes et difficiles à exploiter à l'état brut.
- **L'opportunité :** anticiper les besoins, optimiser l'efficacité opérationnelle, mieux cibler les clients et stimuler l'innovation.
- **Le rôle de la BI :** transformer les données brutes en informations exploitables, accélérer la prise de décision et maximiser le **ROI** (Retour sur Investissement).

## Définition et enjeux de la BI

### BI vs BA (Business Analytics)

- **BI (Business Intelligence / Informatique décisionnelle)** : délivre les faits opérationnels (**qui, quoi, quand, combien**) via tableaux de bord, rapports et requêtes ad hoc.
- **BA (Business Analytics)** : s'appuie sur la BI pour fournir des analyses plus profondes expliquant le **pourquoi** et prédisant les résultats futurs.

### Pourquoi construire un système BI ?

Les systèmes de production (OLTP) ne peuvent pas répondre aux questions décisionnelles complexes (ex. *ventes par gamme, vendeur, région et magasin pour la 2ᵉ semaine de septembre dernier*) car : les sources sont trop complexes, les requêtes analytiques sont coûteuses, la production ne doit pas être ralentie, il n'y a pas d'historique et les données sont éclatées en silos.

D'où **3 exigences fondamentales** :

1. **Historisation** (conserver l'historique dans le temps)
2. **Centralisation** (unifier Achats, Ventes, CRM, ERP...)
3. **Analyse** (exploration multidimensionnelle, DataPrep & DataViz)

### Histoire de la Business Intelligence

- **1865 :** Premier usage du terme par *Richard Millar Devens*.
- **1958 :** *Hans Peter Luhn* (IBM) pose les bases de l'automatisation de l'analyse.
- **1960–1970 :** Systèmes d'aide à la décision (DSS), prémices d'OLAP et des Data Warehouses.
- **1990 :** Essor en entreprise mais forte dépendance aux équipes IT.
- **2000 :** **Self-Service BI** et outils de DataViz (Tableau, QlikView).
- **2010 :** Ère Big Data & **Cloud BI** + intégration IA/ML (Power BI, Tableau, Qlik, Looker).
- **2020–2025 :** **Analytique augmentée (IA)**, BI temps réel (streaming, IoT) et plateformes unifiées gouvernées.

### Avantages et inconvénients de la BI

| Avantages | Inconvénients |
| --- | --- |
| Tableaux de bord clairs et interactifs | Coûts élevés (licences, infra, maintenance) |
| Décisions basées sur les faits (data-driven) | Complexité technique et besoin de compétences rares |
| Consolidation de sources internes et externes | Dépendance à la qualité des données |
| Détection des goulots d'étranglement | Temps de mise en œuvre long (mois à années) |
| Décisions plus rapides et meilleur ROI | Résistance au changement, surcharge d'info, risques sécurité |

## Principaux outils BI

- **Microsoft Power BI** : modélisation robuste, intégration Office 365, IA intégrée, partage cloud.
- **Tableau** : référence DataViz drag-and-drop, forte communauté, connectivité multi-sources.
- **Qlik Sense** : découverte self-service basée sur un **modèle de données associatif**.
- **Looker (Google Cloud)** : plateforme web temps réel avec langage de modélisation **LookML**.
- **SAP BusinessObjects** : suite complète intégrée à l'écosystème entreprise SAP.
- **Domo** : plateforme cloud collaborative temps réel au design **mobile-first**.

## BI et ROI (Retour sur Investissement)

La BI accroît le ROI en **réduisant les coûts** (optimisation des stocks), en **augmentant les revenus** (offres personnalisées), en **accélérant les décisions** (dashboards temps réel) et en **réduisant les risques** (faits au lieu d'intuition).

## Architecture BI en 4 composants

1. **Collecte de données** : ERP, bases opérationnelles, archives historiques, tableurs internes, flux externes.
2. **Processus ETL** :
   - *Extraction* depuis les sources hétérogènes
   - *Transformation* : nettoyage, standardisation, fusion/découpage, attribution de **clés de substitution (surrogate keys)**
   - *Chargement* : **initial** (premier chargement) et **incrémental** (ajouts périodiques)
3. **Stockage** : **Data Warehouse** (entreprise, >100 Go–To, stratégique, >100 k$, ≥1 an) et **Data Marts** (1 département, <100 Go, tactique, ~10 k$+, 3–6 mois).
4. **Analyse et présentation** : Reporting, Dashboards, Cubes OLAP, Data Mining.

## Analyse comparative : OLTP vs OLAP

| Critère | OLAP (Analytique) | OLTP (Transactionnel) |
| --- | --- | --- |
| Objectif | Analyser les agrégats et tendances pour décider | Traiter les transactions quotidiennes en temps réel |
| Utilisateurs | Managers, analystes, décideurs | Personnel opérationnel, clients |
| Modèle | Multidimensionnel (cubes, dimensions, mesures) | Relationnel normalisé |
| Workload | Orienté lecture (historique massif) | Orienté écriture (INSERT/UPDATE/DELETE fréquents) |
| Latence | Secondes/minutes à heures (batch périodique) | Millisecondes (temps réel) |
| Volume | Téraoctets à pétaoctets | Gigaoctets |
| Décisions | Stratégiques / Tactiques | Opérationnelles quotidiennes |`,
  },

  '02.data-warehouse-fundamentals/README': {
    title: 'Fondamentaux du Data Warehouse (DW)',
    content: `# Fondamentaux du Data Warehouse (DW)

## Qu'est-ce qu'un Data Warehouse ?

Un **Data Warehouse (DW)** est un référentiel centralisé collectant et unifiant les données issues de sources multiples (BDD, ERP, CRM, fichiers, APIs, IoT) pour l'analyse OLAP et le reporting.

### Les 4 caractéristiques fondamentales (Inmon)

1. **Orienté sujet (Subject-Oriented)** : organisé autour des grands thèmes métier (clients, produits, ventes) plutôt que des transactions quotidiennes.
2. **Intégré (Integrated)** : unifie noms, formats et unités entre systèmes hétérogènes pour créer une **source unique de vérité**.
3. **Non-volatile** : une fois stockée, la donnée n'est ni modifiée ni supprimée — uniquement chargée et interrogée (traçabilité totale).
4. **Historisé (Historical / Time-Variant)** : chaque enregistrement est rattaché à une dimension temporelle pour analyser l'évolution sur le long terme.

## Architecture en 4 couches logiques

### 1. Couche Sources de données
BDD opérationnelles (MySQL, PostgreSQL, Oracle), applications SaaS/ERP (Salesforce, SAP), fichiers plats (CSV, JSON, XML), APIs et flux streaming (Kafka, IoT).

### 2. Couche Staging (Transformation)
Zone intermédiaire de nettoyage et préparation (non consultée par les métiers) :

- **Staging temporaire (non persistant)** : vidé/tronqué après chaque chargement batch.
- **Staging persistant** : conservé pour l'audit, le débogage, les SCD et les retraitements.

**8 étapes clés du Staging :** Extraction → Profilage → Nettoyage → Transformation → Validation → Intégration → Stockage intermédiaire → Chargement.

### 3. Couche Stockage (ODS, DW & Data Marts)
- **ODS (Operational Data Store)** : données opérationnelles intégrées **courantes** en quasi temps réel (suivi opérationnel immédiat, pas d'historique long terme).
- **Data Warehouse (DW)** : vision globale entreprise, historique complet.
- **Data Mart (DM)** : vue zoomée dédiée à un département (Ventes, Marketing, Finance).

### 4. Couche Présentation
Outils BI (dashboards, reporting), data mining et requêtes SQL ad hoc — c'est la seule interface visible pour les équipes métier.

## Métadonnées & Gouvernance des données

- **Métadonnées (« données sur les données »)** : *Techniques* (schémas, ETL, lignage) et *Métier* (KPIs, règles de calcul, glossaire).
- **Gouvernance** : qualité (exactitude, cohérence, complétude), sécurité & conformité (RGPD, audit) et responsabilités (**owners, stewards, custodians**).

## Stratégies de déploiement : Top-Down, Bottom-Up et Hybride

| Critère | Top-Down (Bill Inmon) | Bottom-Up (Ralph Kimball) | Hybride |
| --- | --- | --- | --- |
| Priorité initiale | Construire l'EDW normalisé puis les Data Marts dépendants | Construire des Data Marts en étoile puis intégrer en DW | Développer EDW et Data Marts en parallèle |
| Vitesse de valeur | Plus lente | Rapide (quick wins) | Modérée |
| Gouvernance | Forte et centralisée | Décentralisée (risque de silos) | Équilibrée |
| Coût / Ressources | Investissement initial élevé, équipe experte | Coût initial moindre, itératif | Investissement échelonné |
| Idéal pour | Vision entreprise unifiée, besoins changeants | Résultats rapides, budget limité, besoins stables | Concilier agilité métier et gouvernance globale |`,
  },

  '03.dimensional-modeling-and-scd/README': {
    title: 'Modélisation dimensionnelle avancée & SCD',
    content: `# Modélisation dimensionnelle avancée

## Composants d'un schéma décisionnel

- **Table de Faits (Fact table)** : au centre du modèle, stocke les **mesures quantitatives** agrégeables (\`SUM\`, \`AVG\`, \`COUNT\`) et les **clés étrangères** vers les dimensions, à une **granularité** précise (transaction, jour, mois).
- **Table de Dimensions (Dimension table)** : attributs descriptifs enrichissant les mesures, identifiés par une **clé de substitution (surrogate key)** et organisés en **hiérarchies** (\`Ville → Pays\`, \`Jour → Mois → Année\`) pour le *roll-up* et le *drill-down*.

## Les 3 grands schémas de Data Warehouse

| Schéma | Tables de faits | Dimensions | Performances | Stockage / Redondance |
| --- | --- | --- | --- | --- |
| **Étoile (Star)** | Unique | Dénormalisées | Très rapides (peu de jointures) | Plus de redondance |
| **Flocon (Snowflake)** | Unique | Normalisées en sous-tables | Un peu plus lentes (plus de jointures) | Stockage optimisé, redondance minimale |
| **Constellation (Galaxie)** | Multiples | Partagées (conformées) | Rapides sur les axes partagés | Plus complexe et volumineux |

## Slowly Changing Dimensions (SCD)

Les **SCD** définissent comment suivre dans le temps l'évolution des attributs d'une dimension (client, produit, enseignant) dont la **clé naturelle** reste inchangée.

| Type SCD | Stratégie | Historique | Exemple / Usage |
| --- | --- | --- | --- |
| **Type 0** | Attributs fixes | Initial uniquement | Date de naissance, date de lancement |
| **Type 1** | Écrasement (Overwrite) | Aucun | Email actuel, renommage de cours, correction de faute |
| **Type 2** | Nouvelle ligne + nouvelle surrogate key + \`valid_from\`/\`valid_to\`/\`is_current\` | Complet | Déménagement client, changement de spécialité ou tarif |
| **Type 3** | Colonne supplémentaire sur la même ligne (\`current_*\`, \`previous_*\`) | Actuel + 1 précédent | Comparaison état actuel vs état précédent uniquement |
| **Type 4** | Table courante + table d'historique séparée | Piste d'audit complète | Performances maximales sur le courant + audit complet |

## Implémentation SCD en 5 étapes & Techniques

1. **Auditer** les dimensions existantes (clés naturelles, attributs évolutifs)
2. **Prioriser** les dimensions à fort impact KPI
3. **Choisir** le type SCD selon fréquence de changement et besoin d'historique
4. **Traiter l'existant** (repartir de zéro ou *backfill* historique)
5. **Implémenter dans l'ETL/ELT** : détection par **hachage** des colonnes suivies + gestion des métadonnées (\`surrogate_key\`, \`valid_from\`, \`valid_to\`, \`is_current\`).

**Techniques :** **ETL Batch** (gros volumes, planifié), **CDC** (temps réel pour mises à jour fréquentes Type 2) et **Effective Dating** (\`valid_from\`/\`valid_to\`, en évitant trous et chevauchements).`,
  },

  '04.etl-to-olap/README': {
    title: 'De l\'ETL à l\'OLAP : Construire un Data Warehouse fiable',
    content: `# De l'ETL à l'OLAP : Construire un Data Warehouse fiable

## Partie 1 : Alimentation du DW & Qualité des données (ETL)

### Extraction
Un extracteur (via **ODBC / JDBC**) sélectionne uniquement les données pertinentes pour la décision et les convertit vers un format commun :

- **Extraction complète** : chargement initial ou rafraîchissement complet après refonte source.
- **Extraction incrémentale** : capture uniquement les ajouts/modifications (en **temps réel** ou **différée/périodique**).

### Nettoyage et Qualité des données
Des études montrent que **5% à 30% des données sources** comportent des erreurs :

| Problème | Définition | Techniques & Exemples |
| --- | --- | --- |
| **Données manquantes** | Valeurs nulles ou absentes | Ignorer, saisie manuelle, constante (\`"unknown"\`), moyenne ou valeur la plus probable |
| **Données bruitées** | Erreurs aléatoires, fautes, outliers | **Lissage** : *Binning* (moyenne/médiane/bornes), *Clustering* (suppression d'outliers), *Régression* |
| **Conflits** | Incohérences inter-sources | **Structurels** (\`âge\` vs \`date de naissance\`) ; **Représentation** (\`YYYY-MM-DD\` vs \`MM/DD/YY\`) |
| **Conversion** | Formats multiples pour un attribut | Harmonisation des dates (\`"24 FEB 2011"\` vs \`"24/02/2011"\`) |
| **Décodage de champs** | Noms ou codes hétérogènes | Unifier noms (\`num-client\` vs \`client-id\`), valeurs (\`M/F\` vs \`1/2\`), codes (\`AC\`, \`IN\`, \`SU\`) |
| **Doublons / Champs composites** | Redondances ou champs fusionnés | **Découpage** (\`nom complet\` → prénom, nom) et **Fusion** multi-sources |

## Partie 2 : Opérations OLAP sur Cube multidimensionnel

| Famille | Opérations | Objectif |
| --- | --- | --- |
| **Restructuration** | Rotate/Pivot, Switch, Split, Nest, Push | Observer le cube sous un autre angle |
| **Granularité** | Roll-up, Drill-down | Changer de niveau de détail dans les hiérarchies |
| **Ensemblistes** | Slice, Dice, Join (Drill-across) | Filtrer ou croiser des sous-ensembles de données |

### 1. Opérations de restructuration
1. **Rotate / Pivot** : fait pivoter le cube autour d'un axe pour exposer d'autres faces (ex. passer d'une vue par Année à une vue par Produit).
2. **Switch (Permutation)** : réordonne les membres au sein d'une dimension sans modifier les valeurs.
3. **Split (Division)** : éclate un cube 3D en plusieurs tableaux 2D selon une dimension (ex. un tableau par région).
4. **Nest (Imbrication)** : regroupe plusieurs dimensions dans un unique tableau 2D imbriqué.
5. **Push** : intègre des membres de dimension directement dans le contenu des cellules avec les mesures.

### 2. Opérations de granularité
- **Roll-up (Agrégation)** : remonte dans la hiérarchie pour synthétiser (ex. ventes journalières → mensuelles → annuelles).
- **Drill-down (Forage descendant)** : opération inverse du Roll-up — descend vers plus de détail (ex. Régions → Villes, ou ajout de la dimension Week-end/Semaine) pour expliquer une anomalie.

### 3. Opérations ensemblistes
- **Slice (Tranche)** : fixe **une seule dimension** à une valeur unique pour obtenir une tranche **2D** (ex. \`Année = 2023\`).
- **Dice (Sous-cube)** : filtre sur **plusieurs dimensions** (plages/listes) pour extraire un **sous-cube** (ex. \`2022–2023\` × \`Europe\` × \`Électronique\`).
- **Join (Drill-across)** : croise des mesures issues de plusieurs cubes partageant des dimensions communes.`,
  },

  '05.visualization-and-kpis/README': {
    title: 'Création de rapports avancés et Visualisation',
    content: `# Création de rapports avancés et Visualisation

## Partie 1 : Principes de conception des Dashboards

Un **tableau de bord (dashboard)** regroupe sur une interface unique les visuels essentiels pour suivre les KPIs et décider « d'un seul coup d'œil » *(les entreprises exploitant bien les dashboards ont 2× plus de chances d'améliorer leurs décisions et observent +24% de chiffre d'affaires selon Dresner Advisory Services)*.

### Les 4 types de Dashboards

| Type | Horizon | Public cible | Rôle & Exemple |
| --- | --- | --- | --- |
| **1. Analytique** | Historique / multi-années | Analystes | Comprendre le « pourquoi » des tendances (courbes, nuages de points ; saisonnalité des ventes) |
| **2. Opérationnel** | Temps réel / quotidien | Managers opérationnels | Pilotage immédiat (tickets support ouverts, temps de réponse, production en cours) |
| **3. Stratégique** | Long terme (« macro ») | Direction / dirigeants | Synthèse épurée des KPIs globaux (CA trimestriel, marge, parts de marché) |
| **4. Tactique** | Court / moyen terme | Managers intermédiaires | Relie stratégie et terrain sur un domaine ciblé (campagne marketing, CAC, conversion) |

### 4 erreurs de conception à éviter
1. **Surcharge d'information** (trop de chiffres et graphiques sur un seul écran)
2. **Absence de hiérarchie visuelle** (les KPIs critiques ne ressortent pas immédiatement)
3. **Visuels incohérents ou trompeurs** (même couleur pour positif/négatif, 3D illisible, axe tronqué)
4. **Ignorer le profil utilisateur** (un directeur commercial et un chef de produit n'ont pas les mêmes besoins)

### 3 qualités clés d'un dashboard performant
- **Clarté** (hiérarchie forte, bon graphique, zéro bruit)
- **Flexibilité** (filtres interactifs, segments, exploration)
- **Réactivité (Responsiveness)** (adapté PC, tablette, mobile)

## Partie 2 : Choisir le bon graphique

| Graphique | Forces | Limites | Cas d'usage |
| --- | --- | --- | --- |
| **Histogramme** | Distribution de fréquences claire | Sensible à la taille des classes | Répartition par âge |
| **Heatmap** | Révèle densités et corrélations | Surchargée si trop de points | Activité UX/UI e-commerce |
| **Courbe (Line)** | Idéal pour tendances temporelles | Illisible avec trop de courbes | Cours boursiers, ventes mensuelles |
| **Barres (Bar)** | Comparaisons précises et polyvalentes | Moins adapté à trop de catégories | Ventes annuelles par région |
| **Camembert (Pie)** | Proportions d'un tout | Difficile de comparer de petites parts | Parts de marché (peu d'acteurs) |
| **Treemap** | Hiérarchies et proportions compactes | Complexe si trop de niveaux | Répartition budgétaire / marges |
| **Aires (Area)** | Tendances cumulées dans le temps | Trompeur si l'axe Y ≠ 0 | Émissions CO₂, revenus cumulés |
| **Entonnoir (Funnel)** | Identifie les points de décrochage | Uniquement données séquentielles | Pipeline de ventes / conversion |
| **Nuage de mots** | Termes fréquents mis en avant | Faible précision analytique | Avis clients |
| **Jauge (Gauge)** | Lecture instantanée d'un statut | Une seule valeur affichée | Maintenance industrielle |

**Tendances futures :** Data Storytelling, analytique augmentée par IA, visualisation temps réel, Self-Service BI, mobile-first et **visualisation éthique** (accessibilité daltonisme, échelles honnêtes).

## Partie 3 : Indicateurs Clés de Performance (KPIs / KSIs)

Les **KPIs** traduisent la stratégie en objectifs mesurables pour détecter tôt les dérives et aligner les équipes :

| Type de KPI | Description | Exemples |
| --- | --- | --- |
| **Stratégique** | Performance globale long terme | ROI, marge nette, CA total, part de marché |
| **Opérationnel** | Suivi court terme quotidien/mensuel | Ventes journalières, churn mensuel, production |
| **Fonctionnel** | Spécifique à un département | Marketing : taux de conversion ; Finance : liquidité ; RH : turnover |
| **Avancé (Leading)** | **Prédit** la performance future (signaux faibles) | Leads générés, demandes clients, heures supplémentaires |
| **Retardé (Lagging)** | Mesure les résultats **déjà réalisés** | Marge bénéficiaire, CA trimestriel, taux de rétention |

**Limites des KPIs :** coût de collecte/nettoyage, maintenance continue, **risque de manipulation** s'ils sont trop liés aux primes, et oubli du contexte qualitatif.`,
  },
};
