// Static French translations for Modules 10, 11
export const COURSES_FR_PART4: Record<string, { title: string; content: string }> = {
  '10.trino/README': {
    title: 'Introduction à Trino',
    content: `# Introduction à Trino

## Qu'est-ce que Trino ?

- **Moteur de requêtes SQL distribué** (parallèle) et rapide pour l'analytique
- Open Source (Apache License 2.0), créé à l'origine chez Facebook (Presto, 2012), forké et renommé **Trino** en 2020 par ses créateurs originaux
- Écrit en **Java** → tourne sur la **JVM**
- Un seul langage : **ANSI SQL** (clients CLI, JDBC/ODBC, Python, outils BI)
- Architecture **MPP (Massively Parallel Processing)** : découpe les requêtes en tâches exécutées en parallèle sur les workers
- **Pas une base de données** : ne stocke aucune donnée propre ; les données restent dans les sources externes
- Conçu pour l'**analytique interactive** (secondes à minutes), pas pour l'OLTP

## Cas d'usage

- Analytique interactive sur de très gros datasets stockés sur S3 ou HDFS
- **Requêtes fédérées** : joindre des sources hétérogènes en une seule requête SQL (Iceberg, PostgreSQL, Kafka...)
- ETL/ELT en SQL : \`CREATE TABLE AS\`, \`INSERT\`, \`MERGE\` pour construire Silver et Gold
- Couche de requêtage Lakehouse pour la BI et les Data Analysts sur tables Iceberg

## Trino vs Spark

| Critère | Trino | Spark |
| --- | --- | --- |
| Interface principale | SQL | Scala, Python, R, SQL, Java |
| Modèle d'exécution | Pipeliné, en mémoire entre stages | Stage par stage, shuffle pouvant spiller sur disque |
| Latence | Faible (interactif) | Plus élevée (démarrage job, orienté batch) |
| Tolérance aux pannes | Échec par défaut (mode retry opt-in) | Partitions perdues recalculées via lignage |
| Idéal pour | Ad-hoc, BI, fédération, transforms SQL | ETL massif, ML, streaming, code custom |

> Les deux moteurs sont **complémentaires** : Spark pour les transformations lourdes et le ML, Trino pour un accès SQL rapide aux résultats.

## Architecture Trino

![Architecture Trino](/course-assets/10.trino/assets/Figure_4-1_Trino_architecture.png)

Un cluster Trino se compose d'un **Coordinator** et de plusieurs **Workers**.

- **Coordinator** : reçoit la requête SQL, la parse, l'analyse, crée le plan optimisé, localise les tables, ordonnance les tâches sur les workers, collecte le résultat final et communique en REST. Il n'effectue généralement pas le traitement lourd des données.
- **Workers** : exécutent les tâches assignées, lisent les données des sources via les connecteurs et échangent les résultats intermédiaires entre eux.
- **Clients** (CLI, JDBC/ODBC, outils BI, Python) : se connectent **uniquement au Coordinator**, jamais directement aux Workers.

## Catalogues, schémas et tables

Trino adresse toute table via un **namespace à 3 niveaux** :

\`\`\`text
catalog.schema.table
\`\`\`

- **Connecteur (Connector)** : plugin sachant lire (et parfois écrire) un type de source (Iceberg, Hive, Delta Lake, PostgreSQL, MySQL, Kafka, MongoDB, TPC-H).
- **Catalogue (Catalog)** : instance configurée d'un connecteur via un fichier \`.properties\`.
- **Schéma (Schema)** : ensemble de tables dans un catalogue (schéma PostgreSQL ou namespace Iceberg).
- **Table** : données exposées en lignes et colonnes.

\`\`\`sql
SHOW CATALOGS;
SHOW SCHEMAS FROM postgres_prod;
SHOW TABLES FROM postgres_prod.public;
SELECT * FROM postgres_prod.public.orders LIMIT 10;
\`\`\`

## Exécution d'une requête & Tolérance aux pannes

1. Parse et analyse le SQL (tables, colonnes, types, permissions)
2. Construit le plan logique et l'optimise (*Cost-Based Optimizer* : predicate pushdown, column pruning, partition pruning, join reordering)
3. Découpe le plan en **stages** (fragments)
4. Distribue chaque stage en **tasks** sur les workers
5. Les tasks traitent des **splits** (morceaux de données lus sur la source)
6. Les résultats circulent entre stages via des **exchanges** en mémoire (les shuffles réseau sont le coût principal des jointures/agrégations)

### Tolérance aux pannes

- **Par défaut** : la panne d'un worker fait **échouer toute la requête** (à relancer depuis le début).
- **Exécution tolérante aux pannes (opt-in)** : \`retry-policy=TASK\` ou \`retry-policy=QUERY\` — nécessite un **exchange manager** sauvegardant les données intermédiaires sur un stockage externe (S3).

## Trino sur Iceberg via Polaris (Silver → Gold)

\`\`\`properties
# etc/catalog/lakehouse.properties
connector.name=iceberg
iceberg.catalog.type=rest
iceberg.rest-catalog.uri=<polaris_catalog_uri>
iceberg.rest-catalog.warehouse=<polaris_catalog_name>
iceberg.rest-catalog.security=OAUTH2
iceberg.rest-catalog.oauth2.credential=<client_id>:<client_secret>
iceberg.rest-catalog.oauth2.scope=PRINCIPAL_ROLE:<principal_role>
fs.native-s3.enabled=true
s3.endpoint=<s3_endpoint>
s3.path-style-access=true
s3.region=<s3_region>
\`\`\`

Trino s'authentifie à Polaris en OAuth2, lit/écrit directement dans S3 et expose les fonctionnalités Iceberg en SQL :

\`\`\`sql
-- Métadonnées Iceberg (noter les guillemets et le $)
SELECT snapshot_id, committed_at, operation
FROM lakehouse.silver."orders$snapshots";

-- Time travel dans Trino
SELECT count(*)
FROM lakehouse.silver.orders FOR VERSION AS OF 1234567890123456789;

-- Construire une table Gold par CTAS
CREATE SCHEMA IF NOT EXISTS lakehouse.gold;

CREATE TABLE lakehouse.gold.revenue_by_country AS
SELECT
  u.country,
  date_trunc('month', o.order_date) AS month,
  count(*)                          AS orders,
  sum(o.amount)                     AS revenue
FROM lakehouse.silver.orders AS o
JOIN lakehouse.silver.users  AS u ON u.user_id = o.user_id
GROUP BY 1, 2;
\`\`\``,
  },

  '11.hop/README': {
    title: 'Apache Hop',
    content: `# Apache Hop

## Qu'est-ce qu'Apache Hop ?

**Apache Hop** (*Hop Orchestration Platform*) est une plateforme open-source visuelle d'ingénierie et d'orchestration de données pilotée par les métadonnées. Elle permet de concevoir des pipelines et workflows sans écrire de code, en **séparant la logique de conception du moteur d'exécution** (exécution locale, sur Hop Server ou via Apache Spark/Beam).

## Concepts fondamentaux

### Métadonnées (Metadata)

Tout repose sur les métadonnées : la logique (quoi faire) est strictement séparée de la configuration (où et avec quoi).

### Transform

- Unité de travail d'un **pipeline** (lecture fichiers/BDD, jointures, nettoyage, écriture).
- **Tous les transforms d'un pipeline démarrent ensemble et traitent les lignes en parallèle.**
- Exemples : \`CSV File Input\`, \`Select Values\`, \`Filter Rows\`, \`Group By\`, \`Parquet File Output\`.

### Action

- Opération exécutée dans un **workflow** (archiver des données, envoyer un mail, lancer un pipeline, gérer des erreurs).
- Retourne un code de sortie **vrai ou faux**.
- Les actions s'exécutent **en séquence par défaut** (exécution parallèle en option).
- Lancer un pipeline est lui-même une action : c'est ainsi qu'un workflow orchestre des pipelines.

### Hop (Lien)

Relie deux transforms dans un pipeline ou deux actions dans un workflow, mais avec un comportement très différent :

| Dans un Pipeline | Dans un Workflow |
| --- | --- |
| Transfère des lignes de données entre transforms | Décide de la suite selon le code de sortie |
| Met en tampon (buffer) et passe les lignes | Porte une condition (succès, échec, inconditionnel) |
| Unidirectionnel, sans boucle : un pipeline est un **DAG** | Pas de flux de données, uniquement du contrôle |
| Plusieurs sorties : mode **Distribute** ou **Copy** | Un hop par résultat possible |

- **Distribute** : envoie chaque ligne vers **un seul** transform aval (répartition).
- **Copy** : envoie **chaque ligne à tous** les transforms aval (duplication).
- Certains transforms produisent des hops spéciaux : \`Filter Rows\` possède une sortie **True** et une sortie **False** (idéal pour router les lignes invalides en **quarantaine**).

### Pipeline (\`.hpl\`) vs Workflow (\`.hwf\`)

![Pipeline Apache Hop](/course-assets/11.hop/assets/pipeline.png)

![Workflow Apache Hop](/course-assets/11.hop/assets/workflow.png)

| Pipeline (\`.hpl\`) | Workflow (\`.hwf\`) |
| --- | --- |
| Déplace et transforme des lignes | Orchestre des tâches |
| Les transforms tournent en **parallèle** | Les actions tournent en **séquence** |
| Hop = flux de données (buffer) | Hop = ordre et condition |
| Unité de travail : un **transform** | Unité de travail : une **action** |

### Projets, Environnements, Variables et Paramètres

- **Projet** : dossier contenant pipelines, workflows et métadonnées.
- **Environnement** : pointe vers un projet et définit ses variables par contexte (\`dev\`, \`test\`, \`prod\`).
- **Variables** (\`\${PROJECT_HOME}\`, \`\${S3_ENDPOINT}\`) : changent entre environnements.
- **Paramètres** (\`\${INPUT_PATH}\`) : changent entre exécutions (runs).
- **Sécurité :** aucun identifiant dans les pipelines versionnés dans Git — les credentials vivent dans l'environnement.

## Architecture et outils

![Architecture Apache Hop](/course-assets/11.hop/assets/apache-hop-architecture.png)

| Outil | Rôle |
| --- | --- |
| \`hop-gui\` | Concepteur desktop : créer, prévisualiser, déboguer |
| **Hop Web** | Le même concepteur dans le navigateur, servi depuis un conteneur |
| \`hop-run\` | Exécuter un pipeline ou workflow en ligne de commande (CLI / K8s Job) |
| \`hop-conf\` | Gérer projets, environnements et métadonnées en ligne de commande |
| \`hop-server\` | Serveur web exécutant des pipelines/workflows soumis à distance |

Flux type : concevoir dans Hop GUI / Hop Web, committer dans Git, exécuter avec \`hop-run\` (ou \`hop-server\`) depuis un ordonnanceur ou un Job Kubernetes.

## Transforms essentiels

| Catégorie | Transforms |
| --- | --- |
| Entrée (Input) | \`CSV File Input\`, \`Table Input\`, \`Parquet File Input\`, \`Generate Rows\`, \`Data Grid\` |
| Sortie (Output) | \`Table Output\`, \`Parquet File Output\`, \`Text File Output\` |
| Nettoyage | \`Select Values\`, \`Filter Rows\`, \`Replace in String\`, \`Value Mapper\`, \`Calculator\` |
| Remodelage | \`Sort Rows\`, \`Group By\`, \`Row Denormaliser\`, \`Split Fields\` |
| Combinaison | \`Merge Join\`, \`Stream Lookup\`, \`Database Lookup\`, \`Append Streams\` |
| Routage | \`Switch / Case\`, \`Filter Rows\`, \`Dummy\` (ne fait rien) |

- \`Select Values\` : choisir, renommer, réordonner, changer les types (équivalent de \`df.select(...)\`).
- \`Filter Rows\` : orienter les lignes selon une condition vrai/faux (équivalent de \`df.filter(...)\`).
- **Règle essentielle :** \`Group By\` et \`Merge Join\` exigent une entrée triée → **toujours placer un \`Sort Rows\` avant eux !**
- Accès natif S3 via le système de fichiers virtuel (VFS) : \`s3://bucket/path\`.

## Gestion de schéma dans Hop

Chaque hop transporte un layout de ligne (noms, types, longueurs). Un transform d'entrée produit ce schéma soit automatiquement avec **Get Fields**, soit par déclaration explicite.`,
  },
};
