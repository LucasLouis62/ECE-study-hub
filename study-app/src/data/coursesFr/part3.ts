// Static French translations for Modules 07, 08, 09
export const COURSES_FR_PART3: Record<string, { title: string; content: string }> = {
  '07.sparksql-and-dataframes/README': {
    title: 'SparkSQL & DataFrames',
    content: `# SparkSQL & DataFrames

## RDDs : Avantages et Inconvénients

- **Avantages**
  - Contrôle bas niveau de l'exécution
  - Fonctionne sur **tout** type de donnée sans schéma requis (objets arbitraires, non structuré)
  - Contrôle fin du partitionnement et pipelines custom
- **Inconvénients**
  - Pour le développeur : plus verbeux, plus difficile à lire et à maintenir pour les opérations courantes (jointures, agrégations, déduplication)
  - Pour Spark : les fonctions lambda sont **opaques** (aucune optimisation possible) et l'absence de schéma empêche la vérification de types ou l'élagage de colonnes.

## DataFrames

- Jeu de données structuré : table distribuée en mémoire, colonnes nommées et typées (**schéma**), collection de **Rows**.
- Sources supportées : CSV, JSON, Parquet, tables Iceberg, tables Hive, SGBDR (MySQL, PostgreSQL), RDDs.
- API haut niveau déclarative.

## RDDs vs DataFrames

### Code

![Code RDD vs DataFrame](/course-assets/07.sparksql-and-dataframes/assets/rdd_dataframe_code.PNG)

La version DataFrame/SQL est non seulement plus courte, elle exprime le **quoi** (grouper par X, sommer Y) en laissant le **comment** à l'optimiseur Catalyst, alors que le RDD impose une suite littérale d'étapes que Spark ne peut pas réécrire.

### Performance

![Performance RDD vs DataFrame](/course-assets/07.sparksql-and-dataframes/assets/rdd_df_performance.PNG)

Les RDDs Python sont de loin les plus lents (chaque lambda \`.map()\` paie le coût de sérialisation Py4J). Les RDDs Scala sont plus rapides car ils restent dans la JVM. Les DataFrames/SQL sont encore plus rapides (~2x plus rapides que les RDDs Scala) — **quel que soit le langage** — car Catalyst compile le plan en bytecode JVM optimisé, supprimant totalement l'écart Python/Scala.

### Optimiseur Catalyst

![Optimiseur Catalyst](/course-assets/07.sparksql-and-dataframes/assets/catalyst_optimizer.png)

Catalyst transforme une requête DataFrame/SQL en plan exécutable en **4 phases** :

1. **Analyse (Analysis)** : résout les noms de colonnes et de tables à partir du schéma/catalogue.
2. **Optimisation logique (Logical optimization)** : applique des règles de réécriture — *predicate pushdown*, *constant folding*, *column pruning*.
3. **Planification physique (Physical planning)** : sélectionne les stratégies d'exécution concrètes (ex. *broadcast join* vs *shuffle join*) selon leur coût.
4. **Génération de code (Code generation)** : compile le plan retenu en **bytecode JVM**.

Rien de tout cela ne s'applique aux RDDs car une lambda Python est opaque pour Catalyst.

## Travailler avec les DataFrames & Spark SQL

\`\`\`python
# Chaînage API DataFrame
df.select(...).filter(...)

# Requêtes SQL
df.createOrReplaceTempView("table")
spark.sql("SELECT * FROM table")
\`\`\`

Les deux approches sont totalement interopérables et compilent exactement vers le **même plan Catalyst**.

**Limite de SQL :** le langage SQL seul ne peut pas exprimer d'algorithmes itératifs (entraînement ML, parcours de graphes), mais MLlib et GraphFrames sont eux-mêmes bâtis au-dessus de l'API DataFrame.

## Gestion de schéma dans Spark

Spark doit connaître le schéma (noms, types, nullabilité) avant de planifier une requête : soit deviné (\`inferSchema\`), soit déclaré explicitement (\`StructType\`).

### \`inferSchema=True\`

Spark parcourt le fichier une première fois pour deviner les types, puis une seconde fois pour le charger.

\`\`\`python
df = spark.read.csv("orders.csv", header=True, inferSchema=True)
df.printSchema()
# En EDA sur gros fichier, échantillonner :
spark.read.csv("large.csv", header=True, inferSchema=True, samplingRatio=0.01)
\`\`\`

- Pratique en exploration, mais **coûte un scan complet supplémentaire** à chaque exécution.
- **Instable** : une seule cellule inattendue (ex. \`"N/A"\` dans une colonne numérique) peut élargir silencieusement le type en chaîne de caractères sans erreur.

### Schéma explicite avec \`StructType\`

\`\`\`python
from pyspark.sql.types import StructType, StructField, StringType, IntegerType, TimestampType

schema = StructType([
    StructField("order_id", StringType(), nullable=False),
    StructField("user_id", StringType(), nullable=False),
    StructField("ordered_at", TimestampType(), nullable=True),
    StructField("quantity", IntegerType(), nullable=True),
])

df = spark.read.csv("orders.csv", header=True, schema=schema)
\`\`\`

- **Une seule passe** sur le fichier, contrat fixe.
- Par défaut, une valeur non castable devient \`null\` ; ajouter \`.option("mode", "FAILFAST")\` pour provoquer une erreur immédiate.

| Critère | \`inferSchema=True\` | \`StructType\` explicite |
| --- | --- | --- |
| Coût | Scan complet du fichier à chaque run | Aucun — parsing direct |
| Stabilité | Peut dériver silencieusement | Fixe, détecte les écarts immédiatement |
| Recommandé pour | Exploration ponctuelle (EDA + \`samplingRatio\`) | Jobs de production répétés |

## PySpark sous le capot

- Spark tourne dans la **JVM** ; PySpark utilise **Py4J** pour permettre au driver Python d'appeler le driver JVM.
- Pour le code **DataFrame**, Python se contente de construire le plan de requête ; l'exécution se fait dans la JVM (performances quasi identiques à Scala).
- Pour les **UDFs Python** et les lambdas RDD, les données doivent être **sérialisées vers un processus worker Python séparé** sur chaque exécuteur → fort surcoût. Préférer \`pyspark.sql.functions\` (importé en \`F\`), ou une **Pandas UDF** (\`@pandas_udf\`, vectorisée via Apache Arrow) si une UDF est inévitable.

\`\`\`python
from pyspark.sql import functions as F

df.select("name", "age")
df.filter(F.col("age") > 30)
df.withColumn("bonus", F.col("salary") * 0.1)
df.groupBy("dept").agg(F.avg("salary").alias("avg_salary"))
df.join(other_df, on="id", how="left")
df.write.mode("overwrite").parquet("out/clean_sales")
\`\`\`

## Exécution et tuning d'un job PySpark

\`\`\`bash
spark-submit --master yarn --deploy-mode cluster \\
  --num-executors 10 --executor-memory 4g --executor-cores 2 \\
  my_job.py
\`\`\`

En mode local (\`.master("local[*]")\`), driver et executors partagent une seule JVM via des threads : les options \`--num-executors\`, \`--executor-memory\` et \`--executor-cores\` ne s'appliquent pas.

Bonnes pratiques de tuning :

- Éviter \`.collect()\` sur de gros volumes — utiliser \`.show(n)\`, \`.take(n)\` ou écrire sur stockage.
- \`df.cache()\` / \`df.persist()\` si un DataFrame est réutilisé plusieurs fois.
- \`broadcast(small_df)\` pour éviter de shuffler une grande table lors d'une jointure avec une petite.
- \`repartition(n)\` (shuffle complet, monte ou descend) vs \`coalesce(n)\` (peu coûteux, réduit les partitions sans shuffle).
- La **Spark UI** (port \`4040\` par défaut) affiche stages, tasks, volumes de shuffle et *skew* — premier réflexe de diagnostic.`,
  },

  '08.iceberg-introduction/README': {
    title: 'Introduction à Apache Iceberg',
    content: `# Introduction à Apache Iceberg

**Apache Iceberg** ajoute un format de table au-dessus des fichiers Parquet, apportant transactions ACID, historique et évolution de schéma. Un catalogue tel qu'Apache Polaris se place au-dessus des tables pour indiquer à chaque moteur où elles se trouvent et qui a le droit de les lire ou écrire.

## Limites d'un simple dossier de fichiers Parquet

Une collection de fichiers Parquet sur S3 ne constitue pas une vraie table :

- Quels fichiers appartiennent réellement à la table et à sa version courante ?
- À quoi ressemblait la table hier ?
- Que se passe-t-il si deux jobs écrivent en même temps ?
- Comment faire évoluer le schéma ou le partitionnement sans tout réécrire ?
- Comment mettre à jour ou supprimer des lignes individuellement ?
- Quels fichiers ignorer avant même de les ouvrir ?

## Architecture d'Apache Iceberg

Une table Iceberg associe **fichiers de données + fichiers de métadonnées** :

\`\`\`text
s3://lakehouse/silver/users/
├── metadata/                             # décrit la table et ses versions
│   ├── 00000-<uuid>.metadata.json
│   ├── snap-<id>-<uuid>.avro
│   └── <uuid>-m0.avro
└── data/                                 # contient les lignes réelles
    ├── 00000-<uuid>.parquet
    └── 00001-<uuid>.parquet
\`\`\`

Iceberg suit chaque fichier individuellement dans ses métadonnées au lieu de dépendre du listing de répertoires S3.

## La hiérarchie des métadonnées

![Vue d'ensemble des métadonnées Iceberg](/course-assets/08.iceberg-introduction/assets/iceberg-metadata.png)

\`\`\`text
Table metadata (.metadata.json)
      │
      ▼
  Snapshot
      │
      ▼
Manifest list (snap-*.avro)
      │
      ▼
  Manifests (*-m0.avro)
      │
      ▼
 Data files (.parquet)
\`\`\`

- **Table metadata** : schéma, spécification de partition, propriétés de table, liste des snapshots et pointeur vers le snapshot courant.
- **Snapshot** : état complet et immuable de la table à un instant donné. Chaque écriture crée un nouveau snapshot tout en conservant les précédents (permettant le *time travel*).
- **Manifest list** : liste les manifests qui composent un snapshot.
- **Manifest** : décrit un groupe de fichiers de données (chemin, valeurs de partition, nombre de lignes, **statistiques min/max par colonne**, statut), permettant d'éliminer des fichiers avant même de les lire.
- **Data files** : fichiers Parquet immuables. Une modification crée de nouveaux fichiers (ou des fichiers de suppression) puis valide un nouvel état atomiquement.

## Partitionnement & Stratégie

- Partitionner sur les colonnes fréquemment filtrées (souvent temporelles).
- Utiliser \`bucket\` au lieu de \`identity\` pour les colonnes à forte cardinalité (comme \`user_id\`).
- Éviter le sur-partitionnement qui engendre trop de petits fichiers (taille cible par défaut : **512 Mo** ; une petite table n'a pas besoin d'être partitionnée).

## Fonctionnalités clés

Toutes ces fonctionnalités reposent sur des changements de métadonnées, sans réécrire les fichiers de données existants :

### Évolution de schéma (Schema evolution)

Ajout, renommage, suppression, réordonnancement de colonnes et promotion sûre de types (\`int → long\`, \`float → double\`, \`decimal\` plus large) sans réécriture des données :

\`\`\`sql
ALTER TABLE polaris.silver.orders ADD COLUMN currency string;
ALTER TABLE polaris.silver.orders RENAME COLUMN amount TO total;
ALTER TABLE polaris.silver.orders DROP COLUMN currency;
ALTER TABLE polaris.silver.orders ALTER COLUMN total TYPE decimal(12, 2);
\`\`\`

**Mécanisme :** chaque colonne possède un **ID numérique unique** stocké dans les métadonnées et dans les fichiers Parquet ; le nom n'est qu'une étiquette. Une colonne supprimée puis recréée avec le même nom reçoit un nouvel ID, évitant tout retour d'anciennes valeurs.

### Partitionnement caché (Hidden partitioning)

Dans Hive, la partition est une colonne explicite à connaître dans chaque \`WHERE\`. Dans Iceberg, la table est partitionnée par une **transformation** d'une colonne existante ; l'utilisateur filtre sur la colonne brute et Iceberg élague automatiquement :

| Transformation | Exemple | Usage typique |
| --- | --- | --- |
| \`identity(col)\` | \`identity(country)\` | Colonne à faible cardinalité |
| \`year\`, \`month\`, \`day\`, \`hour\` | \`days(ordered_at)\` | Horodatages (timestamps) |
| \`bucket(N, col)\` | \`bucket(16, user_id)\` | Clés à forte cardinalité |
| \`truncate(W, col)\` | \`truncate(4, zip_code)\` | Préfixe de chaîne ou nombre |

\`\`\`sql
CREATE TABLE polaris.silver.orders (
  order_id string, user_id string, ordered_at timestamp, amount double
) USING iceberg
PARTITIONED BY (days(ordered_at));

SELECT * FROM polaris.silver.orders WHERE ordered_at >= TIMESTAMP '2026-10-01 00:00:00';
\`\`\`

### Time travel et rollback de version

\`\`\`sql
SELECT * FROM polaris.silver.orders VERSION AS OF 4348274527409163821;
SELECT * FROM polaris.silver.orders TIMESTAMP AS OF '2026-10-01 12:00:00';
SELECT snapshot_id, committed_at, operation FROM polaris.silver.orders.snapshots;

CALL polaris.system.rollback_to_snapshot('silver.orders', 4348274527409163821);
CALL polaris.system.rollback_to_timestamp('silver.orders', TIMESTAMP '2026-10-01 12:00:00');
\`\`\`

### Évolution du partitionnement (Partition layout evolution)

\`\`\`sql
ALTER TABLE polaris.silver.orders ADD PARTITION FIELD bucket(16, user_id);
ALTER TABLE polaris.silver.orders DROP PARTITION FIELD days(ordered_at);
\`\`\`

Les anciens fichiers conservent l'ancienne spec (spec 0) sans être réécrits ; les nouveaux utilisent la nouvelle spec (spec 1) et le planificateur gère les deux.

### Opérations ligne par ligne (Copy-on-Write vs Merge-on-Read)

\`\`\`sql
MERGE INTO polaris.silver.users t
USING updates s ON t.user_id = s.user_id
WHEN MATCHED THEN UPDATE SET *
WHEN NOT MATCHED THEN INSERT *;
\`\`\`

| Mode | Fonctionnement | Coût écriture | Coût lecture | Adapté à |
| --- | --- | --- | --- | --- |
| \`copy-on-write\` (défaut) | Réécrit les fichiers contenant les lignes modifiées | Élevé | Faible | Peu de mises à jour, beaucoup de lectures |
| \`merge-on-read\` | Écrit de petits fichiers delete appliqués à la lecture | Faible | Plus élevé avant compaction | Mises à jour fréquentes |

## Maintenance de table

La maintenance n'est **pas automatique** ; elle s'exécute via des procédures Spark planifiées **dans cet ordre** (compacter → expirer → nettoyer les orphelins) :

| Problème | Procédure Spark | Effet |
| --- | --- | --- |
| Nombreux petits fichiers | \`rewrite_data_files\` | Compacte en gros fichiers et applique les delete files |
| Nombreux petits manifests | \`rewrite_manifests\` | Regroupe les manifests pour accélérer la planification |
| Accumulation de snapshots | \`expire_snapshots\` | Supprime les anciens snapshots et leurs fichiers exclusifs |
| Fichiers d'écritures échouées | \`remove_orphan_files\` | Supprime les fichiers non référencés (ignore < 3 jours par défaut) |

> **Attention RGPD :** un \`DELETE\` masque seulement les lignes dans le snapshot courant. Les données restent lisibles dans les anciens snapshots tant que \`expire_snapshots\` n'a pas été exécuté !`,
  },

  '09.polaris/README': {
    title: 'Apache Polaris',
    content: `# Apache Polaris

**Apache Polaris** est un catalogue open-source cloud-native pour **Apache Iceberg** implémentant la spécification **Iceberg REST Catalog**. Il permet à plusieurs moteurs (Spark, Trino, DuckDB) de partager une vue cohérente du Lakehouse avec un modèle de sécurité centralisé (RBAC fin et *credential vending*).

![Vue d'ensemble Apache Polaris](/course-assets/09.polaris/assets/polaris-overview.svg)

Polaris expose deux APIs :

- **Catalog API** (\`/api/catalog\`) : spécification Iceberg REST utilisée par les moteurs de calcul.
- **Management API** (\`/api/management/v1\`) : administration des catalogues, principals, rôles et privilèges.

## Concepts clés & Entités

![Structure d'un catalogue Polaris](/course-assets/09.polaris/assets/sample-catalog-structure.svg)

Le catalogue ne stocke **pas** les données et n'exécute **pas** de requêtes. Il remplit 3 rôles :

1. **Nommage (Naming)** : associe un nom logique (\`silver.orders\`) à la table Iceberg et à ses métadonnées courantes.
2. **Coordination des commits** : vérifie les préconditions d'un writer face à l'état courant ; si un autre writer a modifié la table entre-temps, le commit est rejeté afin que le client rafraîchisse et réessaie (empêche les écrasements silencieux).
3. **Contrôle d'accès** : authentifie les clients, applique les politiques RBAC et contrôle l'accès au stockage objet sous-jacent.

\`\`\`text
Polaris
└── Catalog: lakehouse
    ├── Namespace: silver
    │   ├── Table: users
    │   └── Table: orders
    └── Namespace: gold
        └── Table: sales_by_state_month
\`\`\`

- **Catalog** : conteneur racine et unité de configuration stockage (interne géré par Polaris ou externe fédéré).
- **Namespace** : conteneur logique regroupant tables et vues (équivalent d'un schéma, sans correspondre nécessairement à un dossier S3).
- **Principal** : identité (utilisateur ou service applicatif).
- **Principal Role** : fonction métier transverse assignée à un principal (\`data_engineer\`, \`data_analyst\`).
- **Catalog Role** : ensemble nommé de privilèges défini à l'intérieur d'un catalogue (\`silver_reader\`, \`gold_reader\`).
- **Policy & Privilege** : permissions granulaires sur les ressources.

## Configuration du stockage & Credential Vending

Chaque catalogue définit : \`Base location\`, \`Allowed locations\`, \`Endpoint\`, \`Path-style access\` et \`Role / STS\`.

Sans catalogue sécurisé, chaque moteur détient des clés S3 donnant accès à tout le bucket, permettant de contourner toute règle d'accès. Avec le **credential vending** (en-tête \`X-Iceberg-Access-Delegation: vended-credentials\`), les moteurs n'ont plus de clés S3 statiques :

\`\`\`text
Spark ── 1. demande table silver.users avec token ──────────► Polaris (vérifie RBAC)
Spark ◄─ 2. emplacement métadonnées + clés S3 temporaires ───┘
Spark ── 3. lit métadonnées et fichiers Parquet ────────────► S3
\`\`\`

Le stockage objet doit fournir un service compatible **STS** pour délivrer ces identifiants temporaires.

## Authentification & RBAC à deux niveaux

Les principals s'authentifient via le flux **OAuth2 client credentials** (ou via Keycloak/OIDC en production) :

\`\`\`bash
curl -s http://polaris:8181/api/catalog/v1/oauth/tokens \\
  -d grant_type=client_credentials \\
  -d client_id=$CLIENT_ID \\
  -d client_secret=$CLIENT_SECRET \\
  -d scope=PRINCIPAL_ROLE:ALL
\`\`\`

Le compte \`root\` créé au bootstrap sert uniquement à la configuration initiale, jamais au travail quotidien.

\`\`\`text
Principal ──► Principal role ──► Catalog role ──► Privileges ──► Catalog / Namespace / Table
 (utilisateur    (fonction         (droits dans     TABLE_READ_DATA
  ou service)     multi-catalogs)   1 catalogue)    TABLE_WRITE_DATA
\`\`\`

![Modèle RBAC Polaris](/course-assets/09.polaris/assets/rbac-model.svg)

| Principal role | Catalog role | Privilèges | Cible |
| --- | --- | --- | --- |
| \`data_engineer\` | \`layers_writer\` | Création, lecture, écriture | \`silver\`, \`gold\` |
| \`data_scientist\` | \`silver_reader\` | Lister, lire | \`silver\` |
| \`data_analyst\` | \`gold_reader\` | Lister, lire | \`gold\` |

## Enregistrer une table existante & Multi-moteurs

\`\`\`sql
CREATE NAMESPACE IF NOT EXISTS polaris.silver;
CALL polaris.system.register_table(
  table => 'silver.users',
  metadata_file => 's3://lakehouse/silver/users/metadata/00002-<uuid>.metadata.json'
);
\`\`\`

> Une fois enregistrée dans Polaris, **n'écrivez dans cette table que via Polaris** afin d'éviter toute divergence de métadonnées entre catalogues.

\`\`\`text
 Spark ──┐                                  ┌── Silver: users, orders
         ├──► Polaris (RBAC, credentials) ──┤
 Trino ──┘            │                     └── Gold: sales_by_state_month
                      ▼
                  S3 (fichiers de données et métadonnées Iceberg)
\`\`\`

## Gouvernance des données (6 piliers)

La gouvernance est avant tout une pratique organisationnelle, appliquée par des outils :

| Pilier | Question | Outils typiques |
| --- | --- | --- |
| Contrôle d'accès | Qui peut lire ou écrire quoi ? | Rôles Polaris, credential vending, politiques S3 |
| Découverte | Quelles données existent et où ? | Catalogue, OpenMetadata, DataHub |
| Lignage (Lineage) | D'où provient ce dataset ? | dbt docs, OpenLineage, DataHub |
| Qualité | Puis-je lui faire confiance ? | dbt tests, Great Expectations, Soda |
| Confidentialité | Où sont les PII et quand sont-elles effacées ? | Masquage en Silver, deletes Iceberg + expire_snapshots |
| Propriété | Qui répond de ce dataset ? | Data contracts, documentation, stewards |`,
  },
};
