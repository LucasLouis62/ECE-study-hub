// Static French translations for Modules 04, 05, 06
export const COURSES_FR_PART2: Record<string, { title: string; content: string }> = {
  '04.sql-analytics/README': {
    title: 'Analytique SQL',
    content: `# Analytique SQL

Les applications opérationnelles enregistrent des événements un par un : une commande est passée, un utilisateur met à jour son adresse, un paiement est accepté. L'analytique pose des questions très différentes sur ces mêmes données : combien de croissants ont été vendus le mois dernier, quels clients achètent le plus, comment évoluent les ventes dans le temps ? Répondre à ces questions implique de parcourir et d'agréger des millions d'enregistrements — un workload doté de ses propres architectures de stockage, formats de fichiers et moteurs de requêtes.

Le **SQL** demeure le langage commun de l'analytique, quel que soit le moteur : data warehouse, moteur distribué (Spark, Trino) ou moteur embarqué (DuckDB).

## Architectures de stockage analytique

Trois grandes architectures existent pour stocker les données analytiques d'une organisation :

- **Data Warehouse (Entrepôt de données)**  
  Base centralisée dédiée à l'analytique. Les données sont nettoyées, intégrées et structurées avant chargement (**schema-on-write**). Requêtes SQL rapides, transactions ACID et contrôle d'accès fin, mais stockage et calcul propriétaires, coûteux et peu adaptés au non structuré. Exemples : Teradata, Oracle Exadata, Snowflake, BigQuery, Redshift.
- **Data Lake (Lac de données)**  
  Vaste dépôt stockant les données brutes de tout type dans leur format d'origine (CSV, JSON, logs, images, Parquet). Historiquement HDFS, aujourd'hui stockage objet. Stockage peu coûteux et scalable, structure appliquée à la lecture (**schema-on-read**). Sans transactions ni gouvernance, il dérive vite en « **data swamp** » (marécage de données).
- **Data Lakehouse**  
  Combine les deux mondes : données en formats ouverts sur stockage objet + format de table ouvert (**Apache Iceberg**, Delta Lake, Apache Hudi) et catalogue apportant transactions ACID, évolution de schéma et time travel. Plusieurs moteurs (Spark, Trino, DuckDB) interrogent les mêmes tables.

| Caractéristique | Data Warehouse | Data Lake | Data Lakehouse |
| --- | --- | --- | --- |
| Données | Structurées | Tout type, brutes | Tout type, tables structurées |
| Schéma | À l'écriture (on-write) | À la lecture (on-read) | À l'écriture, avec évolution |
| Stockage | Propriétaire | Formats ouverts, stockage objet | Formats ouverts, stockage objet |
| Transactions | Oui | Non | Oui, via le format de table |
| Coût | Élevé | Faible | Faible |
| Utilisateurs principaux | Business analysts, BI | Data engineers, data scientists | Tous |

## Bases de données : OLTP vs OLAP

![Base de données](/course-assets/04.sql-analytics/assets/database.png)

Exécuter de lourdes requêtes analytiques directement sur la base opérationnelle d'une application la ralentit pour ses utilisateurs, et chaque application ne détient qu'une fraction de l'information globale.

![OLTP vs OLAP](/course-assets/04.sql-analytics/assets/oltp-olap.png)

- **OLTP (Online Transaction Processing)**  
  Workload des applications opérationnelles : très grand nombre de transactions courtes lisant ou modifiant quelques lignes par clé. Latence en millisecondes, cohérence critique, modèle **normalisé** pour éviter redondance et anomalies. Exemples : PostgreSQL, MySQL, Oracle.
- **OLAP (Online Analytical Processing)**  
  Workload d'analyse et reporting : moins de requêtes, mais elles scannent des millions de lignes sur quelques colonnes pour agréger (sommes, moyennes, comptages). Données ajoutées en masse, rarement modifiées, modèle souvent **dénormalisé** pour éviter des jointures coûteuses. Exemples : Snowflake, BigQuery, ClickHouse, DuckDB.

| Caractéristique | OLTP | OLAP |
| --- | --- | --- |
| Requête typique | Qui a acheté le produit X ? | Combien de personnes ont acheté X ? |
| Lignes par requête | Quelques-unes, par clé | Millions, parcourues |
| Opérations | Insert, update, delete | Lecture, agrégation, chargement en masse |
| Modèle de données | Normalisé | Dénormalisé |
| Volume | État courant (Go) | Historique (To à Po) |
| Latence | Millisecondes | Secondes à minutes |
| Stockage | Orienté lignes | Orienté colonnes |

Un processus ETL déplace les données des systèmes OLTP vers le système OLAP.

## Stockage orienté lignes vs orienté colonnes

![Stockage lignes vs colonnes](/course-assets/04.sql-analytics/assets/row-column-oriented-storage.png)

Une table est bidimensionnelle mais le disque et la mémoire sont linéaires (1D).

- Le stockage **orienté lignes** place toutes les valeurs d'une même ligne côte à côte : idéal pour lire ou écrire un enregistrement complet en OLTP, mais inefficace pour sommer une seule colonne sur un million de lignes.
- Le stockage **orienté colonnes** stocke toutes les valeurs d'une même colonne ensemble, apportant 4 avantages majeurs pour l'analytique :
  - **Column pruning (élagage de colonnes)** : seules les colonnes demandées sont lues (2 colonnes sur 100 = ~2% des données lues).
  - **Compression** : valeurs homogènes très compressibles (encodage par dictionnaire, RLE / run-length, delta) réduisant la taille d'un facteur 3 à 10.
  - **Exécution vectorisée** : traitement par lots de valeurs d'une même colonne, exploitant pleinement les caches CPU et instructions SIMD.
  - **Statistiques par bloc** : valeurs min/max par bloc permettant d'ignorer des blocs entiers qui ne peuvent pas satisfaire un filtre.

En contrepartie, insérer ou modifier une ligne unique touche toutes les colonnes et reste lent : les systèmes colonnaires privilégient les chargements en masse.

## Propriétés ACID

![Propriétés ACID](/course-assets/04.sql-analytics/assets/acid-data.png)

Une transaction garantit 4 propriétés :

- **Atomicité (Atomicity)** : toutes les opérations réussissent ou aucune n'est appliquée.
- **Cohérence (Consistency)** : la transaction fait passer la base d'un état valide à un autre (respect des clés et contraintes).
- **Isolation** : les transactions concurrentes ne voient pas leurs états intermédiaires.
- **Durabilité (Durability)** : une fois validée, la transaction survit aux pannes (souvent via un write-ahead log / WAL).

ACID est indispensable en OLTP mais aussi crucial en analytique pour qu'un dashboard ne lise jamais une table en cours de réécriture.

## Data Warehouse & Modélisation dimensionnelle

![Data Warehouse](/course-assets/04.sql-analytics/assets/data-warehouse.png)

Un Data Warehouse possède 4 caractéristiques fondamentales :

- **Orienté sujet (Subject-oriented)** : organise les données autour de sujets métier (ventes, marketing...) pour la prise de décision.
- **Intégré (Integrated)** : unifie des sources multiples avec des règles homogènes (noms, formats de dates...).
- **Historisé (Time-variant)** : chaque enregistrement porte une notion temporelle pour le suivi long terme.
- **Non-volatile** : lecture seule / ajout incrémental, les anciennes données ne sont pas effacées.

### Modélisation dimensionnelle (Ralph Kimball)

- **Tables de faits (Fact tables)** : enregistrent des événements métier mesurables (commande, paiement) avec des mesures numériques (\`quantity\`, \`amount\`) et des clés étrangères vers les dimensions. Tables longues (1 ligne par événement).
- **Tables de dimensions (Dimension tables)** : décrivent le contexte (qui, quoi, où, quand : utilisateur, produit, calendrier). Tables larges et plus courtes.
- **Schéma en étoile (Star schema)** : la table de faits au centre pointe vers des dimensions dénormalisées.
- **Schéma en flocon (Snowflake schema)** : normalise les dimensions en sous-dimensions (gain d'espace au prix de jointures supplémentaires).
- **Slowly Changing Dimensions (SCD)** : gestion de l'historique d'une dimension qui change — **Type 1** écrase la valeur, **Type 2** ajoute une nouvelle ligne avec dates de validité (\`valid_from\`, \`valid_to\`).

## SQL pour l'analytique

\`\`\`sql
-- Agrégation
SELECT product, count(*) AS orders, sum(quantity) AS quantity
FROM orders
GROUP BY product
ORDER BY quantity DESC;

-- Jointure faits + dimensions
SELECT u.name, sum(o.quantity) AS quantity
FROM orders o
JOIN users u ON o.user_uuid = u.uuid
GROUP BY u.name;

-- CTE (Common Table Expression)
WITH monthly AS (
  SELECT date_trunc('month', date) AS month, sum(quantity) AS quantity
  FROM orders
  GROUP BY month
)
SELECT avg(quantity) FROM monthly;

-- Fonctions fenêtres (Window functions) : calcul par fenêtre SANS fusionner les lignes
SELECT
  date,
  quantity,
  sum(quantity) OVER (ORDER BY date) AS cumulative_quantity,
  rank() OVER (PARTITION BY product ORDER BY quantity DESC) AS rank_in_product
FROM orders;
\`\`\`

Autres constructions courantes : \`CASE WHEN\`, \`GROUPING SETS\`, \`ROLLUP\`, \`CUBE\` et \`PIVOT\`.

## Moteurs de requêtes analytiques

- **Cloud Data Warehouses** (Snowflake, BigQuery, Redshift) : services managés.
- **Moteurs SQL distribués** (Trino, Spark SQL, Impala) : interrogent des fichiers sur Data Lake/Lakehouse en parallèle jusqu'au pétaoctet.
- **Bases OLAP temps réel** (ClickHouse, Druid, Pinot) : ingestion de flux et tableaux de bord très basse latence.
- **Moteurs embarqués (Embedded)** (DuckDB, chDB, Polars) : s'exécutent dans le processus applicatif sur une seule machine, sans serveur. En dessous de quelques centaines de Go, une seule machine moderne est souvent plus rapide et plus simple qu'un cluster distribué.

Optimisations communes sur stockage objet :

- **Projection pushdown** : ne lire que les colonnes nécessaires.
- **Predicate pushdown** : évaluer les filtres à la lecture grâce aux statistiques des fichiers.
- **Partition pruning** : ignorer les répertoires exclus par le filtre (ex. \`product=cookie/\`).

## Formats de fichiers colonnaires : Apache Parquet

Contrairement au CSV/JSON (texte orienté lignes, non typé, mal compressé), **Apache Parquet** est le format colonnaire de référence du Big Data :

- **Row groups** : partitions horizontales des lignes (100 Mo à 1 Go), unité de parallélisme.
- **Column chunks** : valeurs d'une colonne regroupées dans un row group.
- **Pages** : découpage d'un column chunk, unité d'encodage et de compression (Snappy, Zstandard, Gzip).
- **Footer** : en fin de fichier, contient le schéma, les offsets des column chunks et les statistiques (min, max, nombre de nulls).

Sur S3, un moteur lit d'abord le footer puis récupère uniquement les column chunks utiles via des **requêtes HTTP range** : il peut ne lire que quelques Mo d'un fichier de plusieurs Go.

Autres formats : **Apache ORC** (colonnaire, Hive), **Apache Arrow** (colonnaire **en mémoire** pour échange zero-copy entre processus), **Apache Avro** (binaire **orienté lignes**, streaming).

## DuckDB

**DuckDB** est une base analytique open-source embarquée (*in-process*), souvent appelée « **le SQLite de l'analytique** » : aucun serveur à installer, stockage dans un fichier unique, mais conçu pour l'**OLAP** (colonnaire) contrairement à SQLite (OLTP orienté lignes).

### Architecture de DuckDB

- **In-process** : librairie liée à l'application (CLI, Python, Java, WebAssembly), transfert zero-copy vers Arrow, Pandas et Polars.
- **Colonnaire et vectorisé** : traite les colonnes par vecteurs de **2048 valeurs**.
- **Parallèle** : exploite tous les cœurs CPU de la machine.
- **Larger than memory** : les opérateurs (joins, agrégations, tris) débordent (spill) sur disque si la RAM ne suffit pas.
- **Transactionnel** : transactions ACID avec MVCC (1 processus en lecture-écriture ou plusieurs en lecture seule).
- **Extensible** : extensions chargées à la demande (\`httpfs\` pour S3/HTTP, \`aws\`, \`postgres\`, \`mysql\`, \`iceberg\`, \`delta\`, \`spatial\`).

### Interroger directement des fichiers & Friendly SQL

\`\`\`sql
SELECT count(*) FROM 'orders.csv';

SELECT product, sum(quantity)
FROM read_parquet('s3://my-bucket/orders/*.parquet')
GROUP BY product;

CREATE SECRET my_s3 (
  TYPE s3,
  PROVIDER credential_chain,
  ENDPOINT 's3.example.com',
  URL_STYLE 'path'
);

COPY orders TO 's3://my-bucket/orders' (FORMAT parquet, PARTITION_BY (product));
\`\`\`

Extensions SQL ergonomiques (« Friendly SQL ») : \`FROM orders\` en premier, \`GROUP BY ALL\`, \`ORDER BY ALL\`, \`SELECT * EXCLUDE (...)\`, \`SELECT * REPLACE (...)\`, \`DESCRIBE\`, \`SUMMARIZE\`, \`QUALIFY\` (filtre les fonctions fenêtres), \`PIVOT\` / \`UNPIVOT\`.

### Cas d'usage et limites de DuckDB

- **Idéal pour** : exploration interactive, pipelines mono-nœud avec dbt, datasets jusqu'à quelques centaines de Go, analytique embarquée.
- **Non adapté pour** : workloads OLTP, écritures concurrentes multi-processus sur un même fichier, serveur multi-utilisateurs partagé, ou volumes dépassant une machine (utiliser Spark ou Trino).`,
  },

  '05.etl-elt-and-medallion-architecture/README': {
    title: 'ETL/ELT & Architecture Medallion',
    content: `# ETL/ELT & Architecture Medallion

Avant d'être analysée ou utilisée pour le Machine Learning, la donnée doit être déplacée depuis ses sources vers un dépôt centralisé (Data Warehouse ou Data Lake). Le moment et le lieu où la transformation s'effectue définissent les deux grands paradigmes : **ETL** et **ELT**. L'**architecture Medallion** organise ensuite la donnée par niveau de qualité croissant, et l'**analytics engineering** (avec **dbt**) industrialise ces transformations.

## Pipelines de données

Un pipeline de données enchaîne : **Sources** (BDD opérationnelles, APIs SaaS, fichiers, logs, files de messages) → **Ingestion** → **Stockage** → **Transformation** → **Serving** (BI, ML, APIs) → **Orchestration & Monitoring**.

Deux modes d'exécution :

- **Batch** : traitement par lots bornés selon un calendrier (toutes les heures, chaque nuit). Simple à tester et rejouer ; latence de quelques minutes à un jour.
- **Streaming** : traitement continu événement par événement ou en micro-batches. Latence de la milliseconde à quelques secondes, mais complexité accrue (état, ordre, événements tardifs).

## Extract, Transform, Load

![ETL vs ELT](/course-assets/05.etl-elt-and-medallion-architecture/assets/etl-vs-elt.png)

### Extract (Extraction)

- **Extraction complète (Full)** : lit tout le jeu de données à chaque exécution. Simple et cohérent, adapté aux petites tables de référence.
- **Extraction incrémentale** : ne lit que les lignes créées/modifiées depuis le dernier run via un *watermark* monotone (\`updated_at\` ou ID). **Limites :** ne détecte pas les suppressions (deletes) ni les modifications qui ne mettent pas à jour la colonne watermark.
- **Change Data Capture (CDC)** : lit les changements (inserts, updates, deletes) directement dans le journal de transactions de la BDD (ex. **Debezium**) avec un faible impact sur la source.

Défis : limites de taux API (rate limits), pagination, rotation des identifiants, fuseaux horaires et **schema drift** (évolution imprévue du schéma source).

### Transform (Transformation)

Nettoyage, standardisation (dates, devises, codes, fuseaux), typage, déduplication, intégration (jointures inter-sources), enrichissement, règles métier (KPIs), agrégation/modélisation (faits/dimensions) et confidentialité (masquage/hachage des **PII**).

### Load (Chargement)

| Stratégie | Description | Usage typique |
| --- | --- | --- |
| Full overwrite | Remplace toute la table | Petites tables, recalcul complet |
| Append | Ajoute les nouvelles lignes en gardant l'existant | Événements immuables, logs, commandes |
| Upsert (merge) | Insère les nouvelles lignes, met à jour les existantes par clé | Entités évolutives (utilisateurs) |
| Partition replace | Écrase uniquement les partitions touchées par le run | Lots quotidiens, backfills |

Un \`append\` naïf crée des doublons en cas de réessai ; **upsert** et **partition replace** sont privilégiés car **idempotents**.

## ETL vs ELT

### ETL (Extract, Transform, Load)

Transformation **avant** chargement sur un serveur dédié (Informatica, DataStage, Talend, Apache Hop) selon un schéma prédéfini (*schema-on-write*).

- **Avantages** : données déjà propres à l'arrivée, adapté aux environnements réglementés (filtrage PII avant stockage), réduit stockage/calcul sur la cible.
- **Limites** : fort effort initial avant de connaître tous les usages, inadapté au non-structuré/semi-structuré, données brutes souvent jetées (retraitement difficile), le serveur ETL devient un goulot d'étranglement.

### ELT (Extract, Load, Transform)

Les données brutes sont chargées **d'abord** (*schema-on-read*), puis transformées **dans le système cible** (Snowflake, BigQuery, Spark, Trino, DuckDB). Devenu dominant dans les années 2010 grâce au stockage objet peu coûteux et au calcul cloud élastique.

- **Avantages** : données brutes conservées intactes (retraitements et backfills faciles), chargement rapide, gère tous les types de données, rend possible l'architecture Medallion.
- **Limites** : nécessite gouvernance et contrôle d'accès strict (qui lit Bronze vs Gold ?), risque de logique métier dispersée, conformité RGPD sur les données brutes.

| Caractéristique | ETL | ELT |
| --- | --- | --- |
| Transformation | Avant chargement, moteur dédié | Après chargement, dans la cible |
| Schéma | On-write | On-read, puis imposé en Silver/Gold |
| Données brutes | Souvent jetées | Conservées |
| Types de données | Structurées | Structurées, semi-structurées, non structurées |
| Retraitement | Ré-extraire depuis les sources | Rejouer depuis le brut (Bronze) |
| Outils typiques | Informatica, DataStage, Talend, Hop | dbt, Spark SQL, SQLMesh |

### Patterns hybrides

- **EtLT** : transformation légère (« t ») à l'ingestion (suppression PII, aplatissement JSON, conversion Parquet) puis transformations métier (« T ») dans la plateforme.
- **Reverse ETL** : pousse des données modélisées du warehouse vers des outils opérationnels (CRM, marketing).
- **Zero ETL** : réplication managée d'une BDD opérationnelle vers un entrepôt analytique sans pipeline custom (ex. Aurora → Redshift).

## L'architecture Medallion

\`\`\`text
 Sources ──► Bronze ──────────► Silver ──────────────► Gold ──────────────► Consommateurs
             brut, tel quel     nettoyé, conformé      prêt pour le métier   BI, ML, APIs
\`\`\`

- **Bronze** : données brutes telles qu'extraites (y compris erreurs et doublons), format d'origine ou Parquet sans perte, *append-only* avec métadonnées d'ingestion, longue rétention (« single source of truth »). Accès restreint aux Data Engineers.
- **Silver** : données nettoyées, typées, dédupliquées, standardisées, intégrées et **PII gérées**, au grain des entités source, en format colonnaire/transactionnel (Parquet, Iceberg). Explorable par les Data Scientists et base unique pour Gold.
- **Gold** : jeux de données métier orientés consommation (modèles dimensionnels faits/dimensions, tables larges, KPIs calculés une seule fois), matérialisés en tables optimisées pour la BI, les dashboards et APIs.

| Caractéristique | Bronze | Silver | Gold |
| --- | --- | --- | --- |
| Contenu | Données brutes | Entités nettoyées et conformées | Agrégats et modèles métier |
| Schéma | Source ou absent | Imposé, typé | Modélisé pour un cas d'usage |
| Qualité | Non validée | Validée, dédupliquée | Règles métier testées |
| Grain | Tel qu'ingéré | 1 ligne par entité ou événement | Agrégé ou dimensionnel |
| Chargement | Append | Upsert, incrémental | Overwrite, incrémental |
| Utilisateurs | Data engineers | Data engineers, scientists | Analystes, métier, apps |

## Concevoir des transformations fiables

- **Idempotence** : exécuter plusieurs fois avec la même entrée donne toujours le même résultat. Privilégier overwrite / merge / partition replace, paramétrer par période logique (\`2020-01-01\`) plutôt que \`now()\`, et rendre les tris/déduplications déterministes.
- **Full refresh vs Incrémental** : commencer par du *full refresh* (simple et toujours juste), passer à l'*incrémental* uniquement quand le temps ou le coût devient problématique (gérer données tardives, mises à jour, suppressions).
- **Déduplication SQL** :
\`\`\`sql
SELECT *
FROM bronze_users
QUALIFY row_number() OVER (PARTITION BY uuid ORDER BY _loaded_at DESC) = 1;
\`\`\`
- **Backfills & Historique** : possibles uniquement si Bronze conserve le brut et si les pipelines sont idempotents. Les *snapshots* implémentent les SCD Type 2 (\`valid_from\`, \`valid_to\`).

## Qualité des données

6 dimensions : **Complétude**, **Unicité**, **Validité**, **Cohérence**, **Exactitude**, **Fraîcheur (Timeliness)**.

Contrôles automatisés dans le pipeline : tests (\`not_null\`, \`unique\`, \`accepted_values\`, \`relationships\`, assertions SQL), contrôles de volumétrie/fraîcheur, **Quarantaine** (isoler les lignes invalides avec la raison), et **Data contracts**. Un test en échec sur Silver doit bloquer la construction de Gold.

## Analytics Engineering & dbt

L'**Analytics Engineer** applique les bonnes pratiques logicielles (Git, revues de code, modularité, tests, CI/CD, lignage) au code analytique.

**dbt (data build tool)** gère exclusivement le **« T »** de l'ELT : il ne fait ni extraction, ni chargement, ni calcul propre — il compile des modèles SQL/Jinja et les exécute dans la plateforme cible (DuckDB, Spark, Trino, Snowflake...) via un adaptateur.

### Modèles, \`source()\` et \`ref()\`

\`\`\`sql
-- models/staging/stg_orders.sql
SELECT
  cast(uuid AS uuid) AS order_id,
  cast(user_uuid AS uuid) AS user_id,
  cast(date AS timestamp) AS ordered_at,
  cast(quantity AS integer) AS quantity,
  product
FROM {{ source('bronze', 'raw_orders') }}
\`\`\`

- \`source()\` pointe vers une table brute déclarée en YAML.
- \`ref()\` référence un autre modèle dbt et construit automatiquement le **DAG** d'exécution et le lignage.

### Matérialisations dbt

| Matérialisation | Comportement | Usage |
| --- | --- | --- |
| \`view\` | Crée une vue évaluée à la lecture | Modèles Silver légers |
| \`table\` | Reconstruit une table à chaque run | Modèles Gold lus fréquemment |
| \`incremental\` | Insère/fusionne uniquement les nouvelles lignes | Grosses tables d'événements |
| \`ephemeral\` | Non persisté, injecté en CTE dans les modèles aval | Logique intermédiaire réutilisable |

### Commandes dbt essentielles

| Commande | Description |
| --- | --- |
| \`dbt init\` | Créer un nouveau projet |
| \`dbt debug\` | Valider la configuration et la connexion |
| \`dbt run\` | Construire les modèles |
| \`dbt test\` | Exécuter les tests de données |
| \`dbt build\` | Exécuter seeds, snapshots, modèles et tests dans l'ordre du DAG (stoppe l'aval si un test échoue) |
| \`dbt compile\` | Compiler le Jinja en SQL pur (\`target/compiled/\`) |
| \`dbt docs generate\` | Générer la documentation et le graphe de lignage |

L'option \`--select\` cible une partie du DAG : \`--select +fct_orders\` (modèle + parents), \`--select stg_users+\` (modèle + enfants).`,
  },

  '06.spark-introduction/README': {
    title: 'Introduction à Apache Spark',
    content: `# Introduction à Apache Spark

## Spark dans les écosystèmes Hadoop & Databricks

![Écosystème Hadoop](/course-assets/06.spark-introduction/assets/hadoop_ecosystem.png)

![Écosystème Databricks](/course-assets/06.spark-introduction/assets/databricks_ecosystem.png)

## Qu'est-ce qu'Apache Spark ?

- Moteur de **calcul distribué en cluster**, rapide (**en mémoire**), parallèle et généraliste
- Projet **Open Source** de l'Apache Software Foundation
- Écrit en **Scala** → s'exécute sur la **JVM** (Java Virtual Machine)
- Langages supportés : **Scala, Python, R, SQL, Java**
- Transforme votre code en **tâches (tasks)** exécutées sur les nœuds du cluster
- Typiquement **10 à 100x plus rapide** que Hadoop MapReduce sur les workloads itératifs, principalement car les résultats intermédiaires restent **en mémoire** au lieu d'être réécrits sur disque entre chaque étape.

## Cas d'usage & Écosystème Spark

![Écosystème Spark](/course-assets/06.spark-introduction/assets/spark_ecosystem.png)

Analyse, transformation et Machine Learning sur de très grands datasets (ETL), flux temps réel (streaming) et graphes, sur données structurées, semi-structurées ou non structurées.

- **Spark Core** : moteur de base (ordonnancement, gestion mémoire, tolérance aux pannes, RDDs)
- **Spark SQL** : DataFrames, requêtes SQL, optimiseur Catalyst
- **Spark Streaming / Structured Streaming** : traitement micro-batch et continu
- **MLlib** : algorithmes et pipelines de Machine Learning distribués
- **GraphX / GraphFrames** : calcul parallèle sur graphes

## Architecture interne

Spark se connecte à un **Cluster Manager** qui alloue les ressources (RAM, CPU) : **Hadoop YARN**, **Apache Mesos**, **Kubernetes** ou **Spark Standalone**.

Lorsqu'une application est soumise :

1. Spark demande des ressources pour créer le **Driver** et les **Executors**
2. Transforme le code en **tasks**
3. Le **Driver** envoie les **tasks** aux **Executors**
4. Les **Executors** renvoient leur statut au **Driver**

![Architecture interne Spark](/course-assets/06.spark-introduction/assets/spark_internals.png)

- Le **Driver** exécute \`main()\`, construit le DAG et planifie le travail — il ne traite **pas** les données lui-même.
- Les **Executors** sont des processus JVM sur les nœuds workers qui exécutent les tâches et mettent les données en cache.
- Le **SparkContext** (ou \`SparkSession\` dans Spark moderne) est le point d'entrée du Driver vers le cluster manager.

## Structures de données

![Structures de données Spark](/course-assets/06.spark-introduction/assets/spark_data_structures.PNG)

| Structure | Typée | Optimisée (Catalyst) | Idéal pour |
| --- | --- | --- | --- |
| **RDD** | Non en PySpark (objets génériques) | Non | Contrôle bas niveau, données non structurées |
| **DataFrame** | Au runtime (schéma) | Oui | Données tabulaires/structurées style SQL |
| **Dataset** | À la compilation (Scala/Java uniquement) | Oui | Données structurées type-safe (absent en PySpark) |

> En PySpark, on travaille principalement avec des **DataFrames** ; les Datasets n'existent pas en Python car le langage est typé dynamiquement.

## Opérations & Évaluation paresseuse (Lazy Evaluation)

Deux types d'opérations :

- **Transformations** : transforment un DataFrame/RDD en un nouveau DataFrame/RDD (ex. \`orderBy()\`, \`groupBy()\`, \`filter()\`, \`select()\`, \`join()\`).
- **Actions** : déclenchent le calcul et renvoient un résultat (ex. \`show()\`, \`take(10)\`, \`count()\`, \`collect()\`, \`save()\`).

**Évaluation paresseuse :** rien ne s'exécute tant qu'une action n'est pas appelée. Spark construit d'abord un **plan logique** afin d'optimiser toute la chaîne d'un seul coup (predicate pushdown, column pruning, fusion de filtres).

> **Piège classique :** appeler \`.collect()\` sur un immense DataFrame rapatrie **toutes** les données dans la mémoire du Driver → risque de crash OutOfMemory !

## Resilient Distributed Datasets (RDDs)

- Collection **immuable**, **partitionnée** sur les nœuds du cluster et **tolérante aux pannes**.
- Transformations par lambdas (\`map()\`, \`filter()\`, ...) et opérations sur **pair RDDs** clé-valeur (\`reduceByKey()\`, \`groupByKey()\`, \`join()\`).
- Persistance possible en mémoire (\`.cache()\`) ou mémoire+disque (\`.persist(storageLevel)\`) pour éviter de recalculer le lignage en cas de réutilisation.
- Partitionnement par défaut :
  - Lecture fichier (\`textFile()\`) : **1 partition ≈ 1 bloc HDFS** (128 Mo par défaut)
  - Collection en mémoire (\`parallelize()\`) : \`spark.default.parallelism\` (nombre de cœurs CPU)
  - **1 task** s'exécute sur **1 partition**.
- **Tolérance aux pannes par lignage (lineage)** : Spark mémorise la chaîne de transformations ; une partition perdue est simplement **recalculée**, pas répliquée.

### DAG, Stages et Shuffles

\`\`\`python
rdd = sc.wholeTextFiles('hdfs://text/file/path') \\
    .map(lambda x: x.split(',')) \\      # transformation
    .flatMap(...) \\                     # transformation
    .groupByKey(...)                    # transformation
rdd.take(10)                            # action
\`\`\`

Lorsqu'une action est déclenchée : Spark construit un **DAG** de **stages** ; 1 stage = X tasks (1 par partition) ; chaque **shuffle** marque la fin d'un stage et le début d'un nouveau.

![Spark DAG](/course-assets/06.spark-introduction/assets/spark_dag.png)

### Transformations Narrow vs Wide

![Transformations Narrow vs Wide](/course-assets/06.spark-introduction/assets/narrow_wide_transformations.png)

- **Narrow** : chaque partition d'entrée contribue à **au plus une** partition de sortie (ex. \`map()\`, \`filter()\`) → **pas de shuffle**.
- **Wide** : les partitions d'entrée contribuent à **plusieurs** partitions de sortie (ex. \`groupByKey()\`, \`join()\`, \`distinct()\`) → nécessite un **shuffle** réseau et crée une frontière de **stage**.
- Les shuffles sont le principal coût de performance dans Spark : les minimiser est un objectif majeur du tuning.

## Points clés à retenir

- Spark est un moteur distribué en mémoire généraliste — bien plus qu'un « Hadoop plus rapide ».
- Les transformations sont **paresseuses** ; les actions déclenchent l'exécution après optimisation Catalyst.
- Préférer l'**API DataFrame** aux RDDs bruts pour les données structurées.
- En PySpark, privilégier les fonctions natives DataFrame pour bénéficier des performances JVM.`,
  },
};
