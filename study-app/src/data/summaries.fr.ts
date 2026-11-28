import type { ChapterSummary } from '../types';

export const CHAPTER_SUMMARIES_FR: ChapterSummary[] = [
  {
    chapterId: '01.introduction-to-big-data',
    chapterNumber: 1,
    title: 'Introduction au Big Data',
    tldr: 'Les plateformes Big Data modernes remplacent les systèmes monolithiques on-premise par des architectures distribuées cloud-native et scalables horizontalement sur Kubernetes. Grâce à l\'architecture Medallion Data Lakehouse, les entreprises maîtrisent le Volume, la Vélocité et la Variété tout en composant avec les compromis fondamentaux des systèmes distribués comme le théorème CAP.',
    keyTakeaways: [
      'Un système distribué est un groupe d\'ordinateurs qui apparaît comme un système unique et cohérent à l\'utilisateur final — offrant scalabilité, disponibilité et flexibilité au prix d\'une plus grande complexité.',
      'Théorème CAP : aucun système de stockage distribué ne peut garantir simultanément plus de 2 propriétés parmi Cohérence (C), Disponibilité (A) et Tolérance au partitionnement (P). En réseau distribué, P est inévitable : on choisit CP ou AP.',
      'La scalabilité horizontale (ajouter plus de nœuds) permet l\'élasticité cloud-native ; la scalabilité verticale (plus de CPU/RAM sur une seule machine) atteint vite des limites matérielles.',
      'Les 3 V sont résolus par des briques cloud-native : S3 + Spark + K8s (Volume), Kafka + Trino/DuckDB (Vélocité), Object Storage + Iceberg + Medallion (Variété).',
      'Le Data Engineer bâtit l\'infrastructure fondamentale sur laquelle reposent les Analytics Engineers, Data Scientists et Data Analysts.',
    ],
    coreConcepts: [
      {
        heading: 'Histoire de la donnée & Systèmes d\'Information',
        points: [
          'Années 70–2000 (SGBDR / RDBMS) : données fortement typées et structurées, manipulées uniquement par des profils techniques.',
          '2000–2005 (Essor d\'Internet) : données semi-structurées (HTML/XML/JSON) et non structurées (texte, images, son) ; début du NoSQL.',
          '2005–Aujourd\'hui (Réseaux sociaux & Customer 360) : explosion des données + fin de la loi de Moore → calcul distribué horizontal.',
          'Un Système d\'Information (SI) remplit 4 fonctions : Collecter, Traiter, Stocker et Distribuer la donnée.',
        ],
      },
      {
        heading: 'Théorème CAP & Scalabilité',
        points: [
          'Cohérence (Consistency) : pour une requête donnée, tous les nœuds retournent la valeur la plus récente ou une erreur.',
          'Disponibilité (Availability) : chaque requête reçoit une réponse rapide, sans garantie que ce soit la donnée la plus récente.',
          'Tolérance au partitionnement (Partition tolerance) : le système continue de fonctionner même si certains nœuds sont déconnectés.',
          'Scalabilité verticale (scale-up) : augmenter la taille d\'un serveur (RAM/CPU/disque). Scalabilité horizontale (scale-out) : augmenter le nombre de serveurs.',
        ],
      },
      {
        heading: 'Structures de données & Les 3 V',
        points: [
          'Structurées : tables SGBDR, Excel, CSV. Semi-structurées : JSON, XML (clés variables). Non structurées : texte brut, images, audio, vidéo.',
          'Volume → scalabilité horizontale Kubernetes, stockage objet S3 illimité, calcul distribué Spark.',
          'Vélocité → streaming d\'événements Kafka, Spark Structured Streaming, moteurs basse latence (Trino, DuckDB).',
          'Variété → stockage objet multi-formats, évolution de schéma Apache Iceberg, nettoyage Medallion (Bronze → Silver → Gold).',
        ],
      },
      {
        heading: 'Rôles d\'une plateforme Data moderne',
        points: [
          'Data Engineer : conçoit et optimise les pipelines et l\'infrastructure cloud-native (Kubernetes, Docker, Spark, Kafka, NiFi/Hop/Airflow, dbt, RBAC).',
          'Analytics Engineer : fait le pont entre l\'infrastructure brute et la BI — modélisation dbt, transformations Silver/Gold, qualité des données.',
          'Data Architect : définit l\'architecture globale lakehouse, le choix des outils, la gouvernance, l\'observabilité et l\'optimisation des coûts.',
          'Data Scientist / ML Engineer : entraînement et déploiement de modèles ML, feature engineering sur des données propres.',
          'Data Analyst : requêtes SQL, dashboards BI, reporting et analyses statistiques.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Les 3 couches Medallion en un coup d\'œil',
        headers: ['Couche', 'Rôle', 'Utilisateurs principaux'],
        rows: [
          ['Bronze', 'Ingestion des données brutes telles quelles (fidélité totale)', 'Data Engineers'],
          ['Silver', 'Données nettoyées, dédupliquées, conformées et typées', 'Data Engineers, Data Scientists'],
          ['Gold', 'Données métier prêtes à l\'emploi, agrégats et modèles BI', 'Data Analysts, BI, Applications'],
        ],
      },
    ],
    examTraps: [
      'Piège CAP : Un système ne peut JAMAIS garantir plus de 2 des 3 propriétés simultanément en cas de partition réseau.',
      'Le CSV est considéré comme de la donnée structurée (colonnes fixes), alors que JSON/XML sont semi-structurés (les clés peuvent varier d\'un objet à l\'autre).',
      'Ne pas confondre Analytics Engineer (modélisation dbt Silver/Gold et tests qualité) et Data Engineer (infrastructure K8s, stockage objet, ingestion, streaming).',
    ],
  },
  {
    chapterId: '02.containerization-and-kubernetes',
    chapterNumber: 2,
    title: 'Conteneurisation & Kubernetes',
    tldr: 'Les conteneurs empaquettent une application et toutes ses dépendances via une isolation au niveau du noyau OS pour un déploiement portable et reproductible. Kubernetes orchestre ces conteneurs de manière déclarative via des objets tels que Pods, Deployments, Services, ConfigMaps, Secrets, Jobs et CronJobs.',
    keyTakeaways: [
      'Les conteneurs virtualisent CPU, mémoire, stockage et réseau au niveau de l\'OS — bien plus légers et rapides que des Machines Virtuelles (qui virtualisent un OS complet via un hyperviseur).',
      'Un Pod est la plus petite unité déployable dans Kubernetes : 1 ou plusieurs conteneurs fortement couplés partageant `localhost` et des volumes ; les Pods sont éphémères.',
      'Un Deployment gère les Pods de façon déclarative : on décrit l\'état désiré (replicas, image) et le Deployment Controller réconcilie en permanence l\'état réel vers l\'état désiré.',
      'Un Service fournit une adresse IP, un nom DNS stable et du load balancing devant des Pods éphémères sélectionnés par labels.',
      'Les ConfigMaps stockent la configuration non sensible ; les Secrets stockent les identifiants sensibles (encodés en Base64 par défaut — ce n\'est PAS du chiffrement !).',
      'Les Jobs exécutent un traitement batch jusqu\'à complétion avec retries (`backoffLimit`) ; les CronJobs planifient des Jobs via une expression cron.',
    ],
    coreConcepts: [
      {
        heading: 'Conteneurs vs VMs & Orchestration',
        points: [
          'Problèmes résolus : environnement cohérent, exécution partout (laptop, on-prem, cloud), isolation au niveau OS.',
          'Plateformes de conteneurs : Docker, Podman, LXC, rkt. Orchestrateurs : Kubernetes (standard), Docker Swarm, Docker Compose (limité à un seul hôte).',
          'Principes cloud-native : conteneurisation, microservices, infrastructure déclarative, auto-scaling, résilience.',
          'Cluster Kubernetes = Master (Control Plane qui coordonne) + Worker Nodes (qui exécutent les Pods).',
        ],
      },
      {
        heading: 'Objets Kubernetes fondamentaux',
        points: [
          'Pod : plus petite unité déployable, éphémère, partage réseau (`localhost`) et volumes entre ses conteneurs.',
          'Deployment : gestion déclarative des Pods — rollouts, rollbacks, auto-réparation et scalabilité horizontale (`replicas`).',
          'Service : abstraction réseau stable exposant un groupe de Pods ciblés par `selector`.',
          'ConfigMap vs Secret : ConfigMap = paramètres/fichiers non sensibles ; Secret = mots de passe/tokens/clés S3 (Base64, ne jamais committer dans Git).',
          'Job vs CronJob : Job s\'exécute jusqu\'à la fin (`restartPolicy: Never`, `backoffLimit`) ; CronJob déclenche des Jobs selon un planning (`0 2 * * *`).',
        ],
      },
      {
        heading: 'Réseau, Volumes & Gestion des objets',
        points: [
          '4 niveaux réseau K8s : (1) Conteneur-à-Conteneur (`localhost`), (2) Pod-à-Pod (réseau plat du cluster), (3) Pod-à-Service (Services), (4) Externe-à-Service (Ingress).',
          'Volumes Pod : `emptyDir` (éphémère, supprimé avec le Pod) vs `hostPath` (monte un répertoire du Node) vs PersistentVolumes.',
          'Minikube exécute un cluster Kubernetes local mono-nœud dans une VM pour le développement.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Techniques de gestion des objets Kubernetes',
        headers: ['Technique', 'Opère sur', 'Exemple de commande', 'Environnement recommandé'],
        rows: [
          ['Commandes impératives', 'Objets live', 'kubectl create deployment nginx --image nginx', 'Développement / tests rapides'],
          ['Config objet impérative', 'Fichiers individuels', 'kubectl create -f nginx.yaml', 'Production (opérations explicites)'],
          ['Config objet déclarative', 'Répertoires de fichiers', 'kubectl apply -f path/to/folder/', 'Production / GitOps (Recommandé)'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Commandes kubectl essentielles',
        language: 'bash',
        code: `kubectl apply -f deployment.yaml          # Déploiement déclaratif
kubectl get pods,svc,deploy -n my-ns      # Lister les objets du namespace
kubectl describe pod <pod-name>           # Diagnostiquer événements & config
kubectl logs -l job-name=data-import-job  # Consulter les logs d'un Job
kubectl scale deployment nginx --replicas=3`,
      },
    ],
    examTraps: [
      'Piège Base64 : Les Secrets Kubernetes sont uniquement encodés en Base64 par défaut — le Base64 n\'est PAS un chiffrement ! Activez le chiffrement au repos et ne committez jamais de Secrets dans Git.',
      'Un Pod est éphémère : s\'il est supprimé ou si son nœud tombe, il ne redémarre pas tout seul — c\'est le Deployment Controller qui en recrée un.',
      'Dans un manifeste Service, `port` est le port exposé par le Service tandis que `targetPort` est le port du conteneur dans le Pod.',
    ],
  },
  {
    chapterId: '03.object-storage',
    chapterNumber: 3,
    title: 'Stockage Cloud & Stockage Objet',
    tldr: 'Le Big Data cloud-native découple le calcul et le stockage afin de les scaler indépendamment. Le stockage objet (S3 / Ceph RGW) conserve des objets immuables clé-valeur dans des buckets plats pour les Data Lakes, tandis que le stockage bloc et fichier sert les workloads stateful Kubernetes via PV/PVC/CSI et que l\'erasure coding optimise durabilité et capacité.',
    keyTakeaways: [
      'Hadoop co-localise calcul et stockage (HDFS + YARN, localité des données), tandis que le cloud-native les découple (Kubernetes + S3/Ceph) pour un scaling indépendant.',
      'Le goulot d\'étranglement réseau en architecture découplée est compensé par : des réseaux rapides, des formats colonnaires (Parquet/ORC), le predicate pushdown / partition pruning, et le cache sur les nœuds de calcul.',
      'Bloc = volumes bruts basse latence (1 nœud RWO, BDD/Kafka) ; Fichier = système partagé (multi-nœuds RWX, notebooks) ; Objet = buckets plats via API HTTP S3 (Data Lake).',
      'Les objets sont immuables et stockés en clé-valeur dans un espace de noms plat (`/` n\'est qu\'un caractère de la clé, pas un vrai dossier).',
      'Limites analytiques du stockage objet : pas de renommage atomique (copie+suppression), listing lent/coûteux, problème des petits fichiers (compacter vers 100 Mo–1 Go), pas de mise à jour partielle → résolu par Apache Iceberg !',
      'L\'Erasure Coding (K blocs de données + M blocs de parité, tolère M pannes) réduit fortement le surcoût de stockage face à la réplication 3x (200% d\'overhead), au prix de calcul CPU en écriture/reconstruction.',
    ],
    coreConcepts: [
      {
        heading: 'Architecture co-localisée (Hadoop) vs découplée (Cloud-Native)',
        points: [
          'Écosystème Hadoop : HDFS (stockage) + YARN (noyau distribué) + MapReduce/Spark (calcul). Ajouter du stockage oblige à ajouter du calcul.',
          'Écosystème Cloud-native : Ceph/S3 (stockage) + Kubernetes (noyau distribué) + Spark/Flink/Trino (calcul). Le calcul inactif peut être libéré.',
          'Rook déploie Ceph sur Kubernetes et expose les 3 types : RBD (Bloc), CephFS (Fichier) et RGW (Objet S3).',
        ],
      },
      {
        heading: 'Abstractions de stockage Kubernetes',
        points: [
          'PV (PersistentVolume) : volume disponible dans le cluster. PVC (PersistentVolumeClaim) : demande de taille + mode d\'accès par une application.',
          'StorageClass : provisionnement dynamique de PV (ex: `ceph-block`). CSI : interface standard pour les pilotes de stockage.',
          'Modes d\'accès : `RWO` (ReadWriteOnce, 1 nœud, bloc), `ROX` (ReadOnlyMany), `RWX` (ReadWriteMany, multi-nœuds, fichier), `RWOP` (1 Pod).',
          'Les StatefulSets créent un PVC dédié par réplica de Pod (PostgreSQL, Kafka).',
          'Le stockage objet n\'est PAS monté en PV/PVC : accès HTTP S3 via `ObjectBucketClaim` (Rook génère Secret + ConfigMap) ou COSI.',
        ],
      },
      {
        heading: 'Anatomie d\'un objet & Styles d\'URL',
        points: [
          'Un objet contient : Data (octets opaques, jusqu\'à 5 TiB sur AWS S3), Key (nom unique dans le bucket), Metadata (système : taille/ETag/date + métadonnées utilisateur).',
          'Virtual-hosted style (défaut AWS) : `https://<bucket>.s3.<region>.amazonaws.com/<key>`.',
          'Path style (Ceph RGW, MinIO, SeaweedFS) : `https://<endpoint>/<bucket>/<key>`.',
          'Software-Defined Storage (SDS) : sépare le logiciel de stockage du matériel standardisé (IAM, réplication, erasure coding).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Réplication vs Erasure Coding (pour 1 To de données utiles)',
        headers: ['Profil', 'Capacité brute', 'Surcoût (Overhead)', 'Pannes tolérées'],
        rows: [
          ['Réplication 3x (défaut HDFS/Ceph)', '3 To', '200%', '2'],
          ['EC K=2, M=2 (défaut Ceph)', '2 To', '100%', '2'],
          ['EC K=4, M=2', '1,5 To', '50%', '2'],
          ['EC K=8, M=3', '1,375 To', '37,5%', '3'],
        ],
      },
      {
        title: 'Stockage Bloc vs Fichier vs Objet',
        headers: ['Type', 'Mode d\'accès', 'Outil K8s / Ceph', 'Cas d\'usage'],
        rows: [
          ['Bloc', 'Volume brut sur 1 nœud (RWO)', 'PVC + Ceph RBD / AWS EBS', 'BDD (PostgreSQL), brokers Kafka'],
          ['Fichier', 'Répertoires partagés multi-nœuds (RWX)', 'PVC + CephFS / NFS', 'Notebooks et librairies partagés'],
          ['Objet', 'Buckets plats via API HTTP S3', 'OBC + Ceph RGW / AWS S3', 'Data Lake (CSV, Parquet, Iceberg, backups)'],
        ],
      },
    ],
    examTraps: [
      'Le stockage objet n\'a PAS de vrais dossiers : `/` fait partie de la chaîne de clé, et « renommer un dossier » revient à copier puis supprimer chaque objet !',
      'Les profils EC avec M=1 sont déconseillés en production : une seule panne supprime toute redondance pendant la reconstruction. Les profils EC sont immuables une fois le pool créé.',
      'Un bucket S3 ne se monte pas en PV/PVC : on y accède par HTTP via des identifiants fournis par un `ObjectBucketClaim` (OBC) ou COSI.',
    ],
  },
  {
    chapterId: '04.sql-analytics',
    chapterNumber: 4,
    title: 'Analytique SQL, Parquet & DuckDB',
    tldr: 'Les workloads analytiques (OLAP) parcourent des millions de lignes sur quelques colonnes, rendant le stockage colonnaire (Parquet) et la modélisation dimensionnelle (schéma en étoile) bien plus rapides que les bases OLTP orientées lignes. DuckDB (« le SQLite de l\'analytique ») exécute du SQL OLAP vectorisé in-process directement sur des fichiers locaux ou S3.',
    keyTakeaways: [
      'Data Warehouse (structuré, schema-on-write, propriétaire, ACID) vs Data Lake (tout format, schema-on-read, peu coûteux, risque de « data swamp ») vs Data Lakehouse (fichiers ouverts sur S3 + format de table ouvert comme Iceberg = ACID + faible coût + multi-moteurs).',
      'OLTP = nombreuses transactions courtes par clé, normalisé, orienté lignes, latence en ms ; OLAP = agrégations massives sur millions de lignes, dénormalisé, colonnaire, latence en sec–min.',
      '4 grands gains du stockage colonnaire : Column pruning, Compression 3–10x (dictionnaire, RLE, delta), Exécution vectorisée (caches CPU & SIMD), et Statistiques min/max par bloc (predicate pushdown).',
      'Structure interne Parquet : Row Groups (100 Mo–1 Go, unité de parallélisme) → Column Chunks → Pages (encodage/compression) + Footer (schéma + stats lu en premier via requêtes HTTP range).',
      'DuckDB est in-process, colonnaire, vectorisé (vecteurs de 2048 valeurs), parallèle, larger-than-memory (spill sur disque), ACID/MVCC, et requête directement CSV/Parquet sur S3.',
    ],
    coreConcepts: [
      {
        heading: 'Propriétés ACID & Caractéristiques d\'un Data Warehouse',
        points: [
          'ACID : Atomicité (tout ou rien), Cohérence (état valide & contraintes respectées), Isolation (pas de lectures intermédiaires sales), Durabilité (survit aux crashs via WAL).',
          '4 caractéristiques d\'un Data Warehouse : Orienté sujet, Intégré (règles unifiées), Historisé / Time-variant (dates), Non-volatile (lecture seule / ajout uniquement).',
          'Modélisation dimensionnelle (Kimball) : Tables de faits (longues, événements mesurables + clés étrangères, ex: `orders`) & Tables de dimensions (larges, contexte descriptif, ex: `users`).',
          'Schéma en étoile (dimensions dénormalisées, moins de jointures) vs Schéma en flocon (dimensions normalisées en sous-dimensions, économise l\'espace mais plus de jointures).',
          'Slowly Changing Dimensions (SCD) : Type 1 écrase l\'ancienne valeur ; Type 2 ajoute une nouvelle ligne avec dates `valid_from` / `valid_to`.',
        ],
      },
      {
        heading: 'Optimisations de requêtes & Formats de fichiers',
        points: [
          'Projection pushdown : ne lire que les colonnes demandées. Predicate pushdown : ignorer des blocs via stats min/max. Partition pruning : ignorer les dossiers exclus par le filtre (ex: `product=cookie/`).',
          'Parquet (colonnaire sur disque, Snappy/Zstd/Gzip) vs ORC (colonnaire Hive) vs Apache Arrow (colonnaire EN MÉMOIRE, zero-copy) vs Avro (binaire orienté LIGNES, streaming).',
          'SQL analytique : `GROUP BY`, `JOIN`, CTE (`WITH`), Fonctions fenêtres (`OVER (PARTITION BY ... ORDER BY ...)` sans fusionner les lignes), `QUALIFY`, `ROLLUP`/`CUBE`, `PIVOT`.',
        ],
      },
      {
        heading: 'Architecture & limites de DuckDB',
        points: [
          'Bibliothèque embarquée dans le processus hôte (Python, CLI, WASM) avec transfert zero-copy vers Arrow/Pandas/Polars.',
          'Extensions chargées automatiquement : `httpfs` (S3/HTTP), `aws`, `iceberg`, `delta`, `postgres`, `spatial`.',
          'Friendly SQL : `FROM orders`, `GROUP BY ALL`, `SELECT * EXCLUDE (...)`, `SUMMARIZE`, `QUALIFY`, `COPY ... (FORMAT parquet, PARTITION_BY (...))`.',
          'NON adapté pour : OLTP, écritures concurrentes multi-processus sur un même fichier, serveur partagé multi-utilisateurs, ou volumes dépassant une seule machine (utiliser Spark/Trino).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Data Warehouse vs Data Lake vs Data Lakehouse',
        headers: ['Critère', 'Data Warehouse', 'Data Lake', 'Data Lakehouse'],
        rows: [
          ['Données', 'Structurées', 'Tout type, brutes', 'Tout type + tables structurées'],
          ['Schéma', 'Schema-on-write', 'Schema-on-read', 'Schema-on-write + évolution'],
          ['Stockage', 'Propriétaire', 'Formats ouverts sur S3', 'Formats ouverts sur S3'],
          ['Transactions ACID', 'Oui', 'Non', 'Oui (via Iceberg/Delta/Hudi)'],
          ['Coût', 'Élevé', 'Faible', 'Faible'],
        ],
      },
      {
        title: 'OLTP vs OLAP',
        headers: ['Critère', 'OLTP (Postgres/MySQL)', 'OLAP (DuckDB/Trino/Snowflake)'],
        rows: [
          ['Workload', 'Nombreuses transactions courtes', 'Scans et agrégations massives'],
          ['Modèle', 'Normalisé (évite redondance)', 'Dénormalisé (Schéma en étoile)'],
          ['Stockage', 'Orienté lignes', 'Orienté colonnes'],
          ['Latence', 'Millisecondes', 'Secondes à minutes'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Requête S3 DuckDB, Fonction fenêtre & Export Parquet partitionné',
        language: 'sql',
        code: `CREATE SECRET my_s3 (TYPE s3, PROVIDER credential_chain, ENDPOINT 's3.example.com', URL_STYLE 'path');

SELECT date, quantity,
       sum(quantity) OVER (ORDER BY date) AS cumulative_qty,
       rank() OVER (PARTITION BY product ORDER BY quantity DESC) AS rnk
FROM read_parquet('s3://my-bucket/orders/*.parquet');

COPY orders TO 's3://my-bucket/orders' (FORMAT parquet, PARTITION_BY (product));`,
      },
    ],
    examTraps: [
      'Les fonctions fenêtres (`OVER (...)`) ne regroupent PAS les lignes comme `GROUP BY` — chaque ligne d\'entrée reste dans le résultat avec sa valeur calculée.',
      'Parquet stocke son schéma et les statistiques min/max dans le FOOTER (à la FIN du fichier), pas dans le header !',
      'Arrow est colonnaire EN MÉMOIRE (zero-copy) ; Avro est binaire ORIENTÉ LIGNES (streaming) ; Parquet/ORC sont colonnaires SUR DISQUE.',
    ],
  },
  {
    chapterId: '05.etl-elt-and-medallion-architecture',
    chapterNumber: 5,
    title: 'ETL/ELT, Architecture Medallion & dbt',
    tldr: 'L\'ELT charge d\'abord les données brutes à bas coût dans le stockage objet puis les transforme progressivement à travers les couches Medallion (Bronze → Silver → Gold). Des pipelines fiables reposent sur l\'idempotence, les tests qualité automatisés et l\'analytics engineering avec dbt (modèles SQL, DAG, matérialisations et tests).',
    keyTakeaways: [
      'ETL transforme AVANT chargement sur un serveur dédié (schema-on-write, brut souvent jeté) ; ELT charge le brut D\'ABORD et transforme DANS le moteur cible (conserve l\'historique pour les backfills).',
      'Modes d\'extraction : Full (petites tables), Incrémentale (watermark `updated_at` — ne détecte pas les suppressions !), et CDC (lit le journal de transactions via Debezium — capture inserts, updates ET deletes).',
      'Couches Medallion : Bronze (brut, append-only, source de vérité) → Silver (nettoyé, typé, dédupliqué, PII masquées, grain entité) → Gold (KPIs métier, modèles dimensionnels, prêt pour la BI).',
      'Idempotence : réexécuter un pipeline plusieurs fois avec la même entrée produit exactement le même résultat (utiliser overwrite / merge / partition replace et une date logique — jamais un append aveugle ni `now()`).',
      'dbt gère UNIQUEMENT le « T » d\'ELT : il compile des modèles SQL/Jinja (`source()`, `ref()`) en DAG et les exécute dans DuckDB/Spark/Trino/Snowflake.',
      '`dbt build` exécute seeds, snapshots, modèles et tests dans l\'ordre du DAG — et BLOQUE les modèles Gold aval si un test Silver échoue !',
    ],
    coreConcepts: [
      {
        heading: 'Stratégies de chargement & Patterns hybrides',
        points: [
          'Chargement : Full overwrite (petites tables), Append (logs immuables — NON idempotent en cas de retry !), Upsert/Merge (entités mutables), Partition replace (lots quotidiens/backfills — idempotent).',
          'Patterns hybrides : EtLT (transformation légère « t » à l\'ingestion comme suppression PII ou conversion Parquet + gros « T » dans la plateforme), Reverse ETL (warehouse → CRM/marketing), Zero ETL (réplication gérée BDD → warehouse).',
          'Déduplication SQL : `QUALIFY row_number() OVER (PARTITION BY uuid ORDER BY _loaded_at DESC) = 1`.',
        ],
      },
      {
        heading: 'Les 6 dimensions de la qualité des données',
        points: [
          'Complétude (pas de valeurs obligatoires manquantes), Unicité (pas de doublons), Validité (types/formats/plages corrects), Cohérence (intégrité référentielle entre tables), Exactitude (reflète la réalité), Fraîcheur / Timeliness (disponible à temps).',
          'Mécanismes : tests automatisés, contrôles de volume/fraîcheur, Quarantaine (écarter les lignes invalides avec la raison sans tout planter ni les perdre silencieusement), et Data Contracts.',
        ],
      },
      {
        heading: 'Concepts & commandes dbt',
        points: [
          '`source(\'bronze\', \'raw_orders\')` référence une table brute externe déclarée en YAML ; `ref(\'stg_orders\')` référence un autre modèle dbt et construit le DAG automatiquement.',
          '4 Matérialisations : `view` (modèles Silver légers), `table` (modèles Gold lus souvent), `incremental` (grosses tables d\'événements avec `is_incremental()`), `ephemeral` (CTE inline non persistée).',
          '4 tests génériques intégrés : `unique`, `not_null`, `accepted_values`, `relationships` + tests singuliers (SQL custom retournant les lignes en échec).',
          'Autres outils : `seeds` (petits CSV), `snapshots` (SCD Type 2), `macros` (fonctions Jinja), `dbt docs generate` (site de documentation + lineage).',
          'Sélecteurs : `--select +fct_orders` (modèle + parents), `--select stg_users+` (modèle + enfants).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'ETL vs ELT',
        headers: ['Critère', 'ETL', 'ELT'],
        rows: [
          ['Lieu de transformation', 'Serveur ETL dédié avant chargement', 'Dans la cible (Warehouse/Spark/DuckDB)'],
          ['Schéma', 'Schema-on-write', 'Schema-on-read puis imposé en Silver/Gold'],
          ['Données brutes', 'Généralement supprimées', 'Conservées en Bronze (permet les backfills)'],
          ['Types de données', 'Structurées', 'Structurées, semi-structurées, non structurées'],
          ['Outils typiques', 'Informatica, Talend, Apache Hop', 'dbt, Spark SQL, SQLMesh'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Modèle incrémental dbt',
        language: 'sql',
        code: `{{ config(materialized='incremental', unique_key='order_id') }}
SELECT * FROM {{ ref('stg_orders') }}
{% if is_incremental() %}
WHERE ordered_at > (SELECT max(ordered_at) FROM {{ this }})
{% endif %}`,
      },
    ],
    examTraps: [
      'L\'extraction incrémentale par watermark (`updated_at`) NE PEUT PAS détecter les lignes supprimées (hard deletes). Utiliser le CDC (ex: Debezium) pour capter les suppressions !',
      'dbt n\'extrait PAS, ne charge PAS et ne calcule PAS les données lui-même : il compile du SQL et délègue l\'exécution au moteur cible via un adaptateur.',
      'Un `APPEND` aveugle n\'est PAS idempotent : relancer un job échoué crée des doublons. Préférer `MERGE` (upsert) ou le remplacement de partition.',
    ],
  },
  {
    chapterId: '06.spark-introduction',
    chapterNumber: 6,
    title: 'Introduction à Apache Spark & RDDs',
    tldr: 'Apache Spark est un moteur de calcul distribué, généraliste, en mémoire et exécuté sur la JVM (10 à 100x plus rapide que MapReduce en itératif). Il distingue Transformations paresseuses et Actions déclenchantes, exécute un DAG de Stages via Driver et Executors, et garantit la tolérance aux pannes par lignage (lineage) des RDDs.',
    keyTakeaways: [
      'Architecture : le Driver exécute `main()`, construit le DAG et planifie les tâches (il NE traite PAS les données) ; les Executors (processus JVM sur les workers) exécutent les tâches et mettent les données en cache ; le Cluster Manager (YARN, K8s, Mesos, Standalone) alloue les ressources.',
      'Évaluation paresseuse (Lazy evaluation) : les Transformations (`map`, `filter`, `join`, `groupBy`) construisent un plan logique sans rien exécuter tant qu\'une Action (`count`, `show`, `take`, `collect`, `save`) n\'est pas appelée.',
      'Les RDDs sont des collections distribuées immuables, partitionnées et tolérantes aux pannes. La tolérance aux pannes vient du Lineage (recalcul d\'une partition perdue), PAS de la réplication.',
      'Transformations Narrow (`map`, `filter`) : chaque partition d\'entrée alimente au plus 1 partition de sortie (PAS de shuffle). Transformations Wide (`groupByKey`, `reduceByKey`, `join`, `distinct`) : redistribution réseau (SHUFFLE) créant une nouvelle frontière de Stage.',
      '1 Stage = N Tasks, avec 1 Task exécutée sur 1 Partition. Les shuffles sont le premier goulot de performance dans Spark.',
      'Toujours préférer `reduceByKey` à `groupByKey` : `reduceByKey` pré-agrège localement sur chaque partition AVANT le shuffle, alors que `groupByKey` transfère chaque valeur brute sur le réseau.',
    ],
    coreConcepts: [
      {
        heading: 'Écosystème Spark & Structures de données',
        points: [
          'Écosystème : Spark Core (scheduling, mémoire, tolérance aux pannes, RDDs), Spark SQL (DataFrames, Catalyst), Structured Streaming, MLlib, GraphX/GraphFrames.',
          'Écrit en Scala (JVM), APIs en Scala, Python (PySpark), Java, R, SQL.',
          'RDD : bas niveau, non typé en PySpark, PAS optimisé par Catalyst. DataFrame : schéma au runtime + Catalyst. Dataset : typage statique à la compilation + Catalyst (Scala/Java UNIQUEMENT — absent de PySpark !).',
        ],
      },
      {
        heading: 'Partitions, Cache & Exécution DAG',
        points: [
          'Partitions par défaut : `textFile()` → 1 partition ≈ 1 bloc HDFS (128 Mo) ; `parallelize()` → `spark.default.parallelism` (cœurs CPU).',
          'Cycle d\'exécution : une Action déclenche le DAG → découpé en Stages à chaque Shuffle → le Driver envoie les Tasks (1 par partition) aux Executors → les Executors renvoient le statut.',
          'Persistance : `.cache()` (en mémoire) ou `.persist(storageLevel)` (mémoire + disque) évite de recalculer un RDD réutilisé plusieurs fois.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Transformations Narrow vs Wide',
        headers: ['Aspect', 'Transformation Narrow', 'Transformation Wide'],
        rows: [
          ['Dépendance de partition', '1 partition d\'entrée → ≤1 partition de sortie', 'Partitions d\'entrée → plusieurs partitions de sortie'],
          ['Shuffle réseau', 'Aucun shuffle', 'Shuffle requis sur le réseau'],
          ['Frontière de Stage', 'Reste dans le même Stage (pipeliné)', 'Démarre un nouveau Stage dans le DAG'],
          ['Exemples', 'map(), filter(), flatMap(), union()', 'groupByKey(), reduceByKey(), join(), distinct()'],
        ],
      },
      {
        title: 'RDD vs DataFrame vs Dataset',
        headers: ['Structure', 'Typage', 'Optimisé (Catalyst)', 'Disponible en PySpark ?'],
        rows: [
          ['RDD', 'Non en PySpark (générique en Scala)', 'Non', 'Oui'],
          ['DataFrame', 'Schéma au runtime', 'Oui', 'Oui (Recommandé)'],
          ['Dataset', 'À la compilation (statique)', 'Oui', 'Non (Scala/Java uniquement)'],
        ],
      },
    ],
    examTraps: [
      'Piège OOM Driver : Appeler `.collect()` sur un gros RDD/DataFrame rapatrie TOUTES les données dans la mémoire du seul Driver et le fait planter ! Utiliser `.take(n)`, `.show(n)` ou écrire sur stockage.',
      'Piège tolérance aux pannes : Les RDDs récupèrent les partitions perdues par LINEAGE (recalcul), PAS en gardant 3 copies en RAM.',
      'Les Datasets n\'existent PAS en PySpark car Python est typé dynamiquement.',
    ],
  },
  {
    chapterId: '07.sparksql-and-dataframes',
    chapterNumber: 7,
    title: 'Spark SQL & DataFrames',
    tldr: 'Les DataFrames offrent une API tabulaire haut niveau avec schéma permettant à l\'optimiseur Catalyst de réécrire et compiler les requêtes en bytecode JVM rapide — supprimant l\'écart de performance entre Python et Scala. En production, on utilise un schéma `StructType` explicite, les fonctions natives `pyspark.sql.functions` et un tuning attentif aux shuffles.',
    keyTakeaways: [
      'Les DataFrames décrivent QUOI calculer (pas COMMENT), permettant à Catalyst d\'optimiser en 4 phases : Analyse → Optimisation logique → Planification physique → Génération de code (bytecode JVM).',
      'Comme le plan DataFrame s\'exécute dans la JVM, PySpark DataFrame est aussi rapide que Scala DataFrame (~2x plus rapide qu\'un RDD Scala, bien plus rapide qu\'un RDD Python).',
      'PySpark relie Python au Driver JVM via Py4J. Éviter les UDFs Python ligne par ligne et les lambdas RDD (sérialisation vers des workers Python séparés) ; préférer `pyspark.sql.functions` ou `@pandas_udf` vectorisé (Apache Arrow).',
      'Toujours déclarer un schéma explicite `StructType` en production : `inferSchema=True` coûte un scan complet supplémentaire à chaque exécution et dérive silencieusement en cas de donnée sale.',
      'Outils clés de tuning : `broadcast(small_df)` pour les jointures petit-grand, `coalesce(n)` (sans shuffle, réduction uniquement) vs `repartition(n)` (shuffle complet, augmentation/réduction), `.cache()` et Spark UI (port 4040).',
    ],
    coreConcepts: [
      {
        heading: 'Optimiseur Catalyst (4 Phases)',
        points: [
          '1. Analyse (Analysis) : résout les noms de colonnes, tables et types contre le catalogue/schéma.',
          '2. Optimisation logique : règles de réécriture — predicate pushdown, column pruning, constant folding.',
          '3. Planification physique : choisit des stratégies concrètes (Broadcast Hash Join vs Sort-Merge Shuffle Join) selon le coût.',
          '4. Génération de code : compile le plan physique en bytecode JVM optimisé.',
          'Pourquoi les RDDs n\'en bénéficient pas : une lambda `.map()` est une boîte noire opaque sans schéma.',
        ],
      },
      {
        heading: 'Interopérabilité DataFrame & Spark SQL',
        points: [
          'Enregistrer un DataFrame en vue temporaire via `df.createOrReplaceTempView("tbl")`, interroger avec `spark.sql(...)`, puis chaîner sur le DataFrame retourné — les deux compilent vers le MÊME plan Catalyst.',
          'Limite du langage SQL : SQL seul ne peut pas exprimer d\'algorithmes itératifs (entraînement ML, parcours de graphes), mais MLlib et GraphFrames reposent sur l\'API DataFrame.',
        ],
      },
      {
        heading: 'Gestion de schéma & Tuning',
        points: [
          '`inferSchema=True` : utile UNIQUEMENT en exploration (EDA, avec `samplingRatio=0.01` sur gros fichiers) ; dangereux en production (double scan + dérive silencieuse).',
          'Schéma explicite `StructType` : une seule passe, impose un contrat ; une valeur invalide devient `null` par défaut (ajouter `.option("mode", "FAILFAST")` pour échouer immédiatement).',
          '`spark-submit --master yarn --deploy-mode cluster` vs `.master("local[*]")` (une seule JVM locale où des threads jouent le rôle d\'exécuteurs : `--num-executors` ne s\'applique pas).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'inferSchema=True vs StructType explicite',
        headers: ['Aspect', 'inferSchema=True', 'StructType explicite'],
        rows: [
          ['Coût de lecture', 'Scan complet supplémentaire à chaque run', 'Aucun — parsing direct en 1 passe'],
          ['Stabilité', 'Peut dériver silencieusement', 'Contrat fixe ; null ou FAILFAST en cas d\'erreur'],
          ['Idéal pour', 'EDA ponctuelle (+ samplingRatio)', 'Jobs de production répétés'],
        ],
      },
      {
        title: 'repartition(n) vs coalesce(n)',
        headers: ['Opération', 'Shuffle ?', 'Peut augmenter les partitions ?', 'Usage typique'],
        rows: [
          ['repartition(n)', 'Oui (shuffle complet)', 'Oui (monter ou descendre)', 'Rééquilibrer le skew ou augmenter le parallélisme'],
          ['coalesce(n)', 'Non (fusion locale)', 'Non (réduction uniquement)', 'Réduire le nombre de fichiers avant écriture à bas coût'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Schéma explicite & fonctions natives PySpark',
        language: 'python',
        code: `from pyspark.sql import functions as F
from pyspark.sql.types import StructType, StructField, StringType, IntegerType

schema = StructType([
    StructField("order_id", StringType(), nullable=False),
    StructField("quantity", IntegerType(), nullable=True),
])
df = spark.read.csv("orders.csv", header=True, schema=schema)
res = df.filter(F.col("quantity") > 1).join(F.broadcast(small_df), "id", "left")`,
      },
    ],
    examTraps: [
      'Piège UDF Python : Une UDF Python classique force Spark à sérialiser chaque ligne hors de la JVM vers des processus Python séparés. Utiliser `pyspark.sql.functions`, ou `@pandas_udf` (Arrow) si nécessaire.',
      'Par défaut avec un schéma explicite, une valeur CSV non castable devient `null` (mode PERMISSIVE), elle ne fait PAS planter le job — utiliser `.option("mode", "FAILFAST")` pour lever une erreur.',
      '`coalesce(n)` réduit uniquement le nombre de partitions sans shuffle ; il ne peut jamais l\'augmenter !',
    ],
  },
  {
    chapterId: '08.iceberg-introduction',
    chapterNumber: 8,
    title: 'Format de table Apache Iceberg',
    tldr: 'Apache Iceberg transforme un ensemble de fichiers Parquet immuables sur stockage objet en une véritable table Lakehouse ACID grâce à une hiérarchie de métadonnées en 5 niveaux. Chaque colonne ayant un ID unique et chaque commit créant un snapshot, Iceberg apporte évolution de schéma, partitionnement caché, évolution de partitions, time travel et opérations ligne par ligne.',
    keyTakeaways: [
      'Iceberg suit explicitement chaque fichier de données via ses métadonnées plutôt que de s\'appuyer sur des listings de répertoires S3 lents.',
      'Hiérarchie à 5 niveaux : Table Metadata (`.metadata.json`) → Snapshot → Manifest List (`snap-*.avro`) → Manifest (`*-m0.avro`, stats min/max par fichier) → Data Files (`.parquet` immuables).',
      'L\'évolution de schéma (ajout, renommage, suppression, réordonnancement, promotion sûre de type) est purement métadonnées car chaque colonne a un ID numérique unique permanent (le nom n\'est qu\'une étiquette).',
      'Partitionnement caché (Hidden Partitioning) : partitionnement par transformation d\'une colonne (`days(ordered_at)`, `bucket(16, id)`, `truncate(4, zip)`, `identity(col)`). L\'utilisateur filtre sur la colonne brute et Iceberg élague automatiquement.',
      'Opérations ligne par ligne (`UPDATE`/`DELETE`/`MERGE`) : Copy-on-Write (défaut : réécrit le fichier complet, lectures rapides) vs Merge-on-Read (écrit de petits fichiers delete, écritures rapides, lectures plus lentes jusqu\'à compaction).',
      'La maintenance n\'est PAS automatique — planifier les procédures Spark dans cet ordre précis : `rewrite_data_files` → `rewrite_manifests` → `expire_snapshots` → `remove_orphan_files`.',
    ],
    coreConcepts: [
      {
        heading: 'Hiérarchie des métadonnées (de haut en bas)',
        points: [
          'Table Metadata (`00000-<uuid>.metadata.json`) : schéma, specs de partition, propriétés, liste des snapshots, pointeur vers le snapshot courant.',
          'Snapshot : état complet et immuable de la table à un instant T ; permet le time travel et le rollback.',
          'Manifest List (`snap-<id>.avro`) : recense tous les manifests qui composent ce snapshot.',
          'Manifest (`<uuid>-m0.avro`) : liste les fichiers Parquet + valeurs de partition + nombre de lignes + stats min/max par colonne pour éliminer les fichiers inutiles.',
          'Data Files (`.parquet`) : stockage immuable des lignes (taille cible par défaut : 512 Mo).',
        ],
      },
      {
        heading: 'Schéma, Partitionnement & Time Travel',
        points: [
          'Garantie des IDs de colonnes : supprimer une colonne puis la recréer avec le même nom lui attribue un NOUVEL ID — les anciennes valeurs ne réapparaissent jamais.',
          'Promotions de types autorisées : `int → long`, `float → double`, précision `decimal` plus large.',
          'Évolution du partitionnement : `ALTER TABLE ... ADD/DROP PARTITION FIELD` crée une nouvelle spec pour les futurs fichiers SANS réécrire les anciens (le planificateur gère plusieurs specs).',
          'Time travel : `VERSION AS OF <snapshot_id>` ou `TIMESTAMP AS OF \'...\'` ; rollback via `CALL system.rollback_to_snapshot(...)`.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Copy-on-Write (CoW) vs Merge-on-Read (MoR)',
        headers: ['Mode', 'Fonctionnement', 'Coût écriture', 'Coût lecture', 'Cas idéal'],
        rows: [
          ['copy-on-write (défaut)', 'Réécrit les fichiers Parquet contenant les lignes modifiées', 'Élevé', 'Faible', 'Peu de mises à jour, beaucoup de lectures'],
          ['merge-on-read', 'Écrit de petits fichiers de suppression fusionnés à la lecture', 'Faible', 'Plus élevé avant compaction', 'Mises à jour fréquentes / streaming'],
        ],
      },
      {
        title: 'Procédures de maintenance Iceberg (Ordre impératif !)',
        headers: ['Étape', 'Procédure Spark', 'Effet'],
        rows: [
          ['1. Compacter données', 'rewrite_data_files', 'Regroupe les petits fichiers & applique les delete files MoR'],
          ['2. Compacter métadonnées', 'rewrite_manifests', 'Regroupe les petits manifests pour accélérer la planification'],
          ['3. Expirer l\'historique', 'expire_snapshots', 'Supprime les anciens snapshots & les fichiers qu\'eux seuls référencent'],
          ['4. Nettoyer les orphelins', 'remove_orphan_files', 'Supprime les fichiers issus d\'écritures échouées (>3 jours par défaut)'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Partitionnement caché, Time Travel & Maintenance Iceberg',
        language: 'sql',
        code: `CREATE TABLE polaris.silver.orders (order_id string, ordered_at timestamp, amount double)
USING iceberg PARTITIONED BY (days(ordered_at));

SELECT * FROM polaris.silver.orders VERSION AS OF 4348274527409163821;
CALL polaris.system.rollback_to_snapshot('silver.orders', 4348274527409163821);
CALL polaris.system.rewrite_data_files(table => 'silver.orders');
CALL polaris.system.expire_snapshots(table => 'silver.orders', older_than => TIMESTAMP '2026-09-01 00:00:00');`,
      },
    ],
    examTraps: [
      'Piège RGPD / Privacy : Un `DELETE FROM table` cache uniquement les lignes dans le snapshot courant ! Les données restent lisibles via les anciens snapshots tant que `expire_snapshots` n\'a pas été exécuté.',
      '`remove_orphan_files` ignore par défaut les fichiers de moins de 3 jours — NE PAS baisser ce seuil trop bas sous peine de supprimer les fichiers d\'une écriture en cours !',
      'Contrairement à Hive, le partitionnement caché Iceberg ne demande PAS de filtrer sur une colonne technique de partition : on filtre directement sur `ordered_at`.',
    ],
  },
  {
    chapterId: '09.polaris',
    chapterNumber: 9,
    title: 'Apache Polaris & Gouvernance des données',
    tldr: 'Apache Polaris est un catalogue REST open-source cloud-native pour Apache Iceberg permettant à plusieurs moteurs (Spark, Trino, DuckDB) de partager une vue cohérente des tables, avec coordination optimiste des commits, RBAC à deux niveaux et distribution d\'identifiants S3 temporaires (credential vending).',
    keyTakeaways: [
      'Polaris NE stocke PAS les données des tables et N\'exécute PAS de requêtes — il assure la découverte (nommage), la coordination optimiste des commits (anti-écrasement concurrent) et le contrôle d\'accès.',
      'Deux APIs : Catalog API (`/api/catalog`, spécification REST Iceberg utilisée par les moteurs) et Management API (`/api/management/v1`, création de catalogues, principals, rôles et droits).',
      'Chaîne RBAC à 2 niveaux : `Principal` (utilisateur/service) → `Principal Role` (fonction métier transverse, ex: `data_analyst`) → `Catalog Role` (droits dans 1 catalogue, ex: `gold_reader`) → `Privilèges` (`TABLE_READ_DATA`, `TABLE_WRITE_DATA`, etc.) → Objets.',
      'Credential Vending (`X-Iceberg-Access-Delegation: vended-credentials`) : les moteurs ne détiennent jamais de clés S3 statiques ; Polaris vérifie le RBAC et renvoie des identifiants STS temporaires limités à la table demandée.',
      'Authentification par flux OAuth2 `client_credentials` (`/api/catalog/v1/oauth/tokens`) retournant un token Bearer (délégué à un IdP OIDC comme Keycloak en production).',
      'La gouvernance des données repose sur 6 piliers : Contrôle d\'accès, Découverte, Lignage, Qualité, Confidentialité (Privacy) et Propriété (Ownership).',
    ],
    coreConcepts: [
      {
        heading: 'Hiérarchie du catalogue & Coordination des commits',
        points: [
          'Hiérarchie : Polaris → Catalog (unité de config stockage : base location, allowed locations, endpoint, path-style, rôle STS) → Namespace (conteneur logique comme `silver`/`gold`, pas forcément un dossier S3) → Table/View.',
          'Catalogue interne (géré par Polaris) vs Catalogue externe (fédère un catalogue tiers).',
          'Coordination des commits : un writer envoie ses modifications + préconditions ; si un autre writer a modifié la table entre-temps, Polaris rejette le commit et le writer recharge puis réessaie.',
          'Enregistrer une table Iceberg existante sans copier les données : `CALL polaris.system.register_table(...)` — ensuite, écrire UNIQUEMENT via Polaris pour éviter toute divergence !',
        ],
      },
      {
        heading: 'Séparation RBAC & Privilèges',
        points: [
          'Le propriétaire du catalogue définit ce qu\'un Catalog Role (`silver_reader`) peut faire ; l\'administrateur affecte les utilisateurs (Principals) aux Principal Roles (`data_scientist`).',
          'Héritage descendant : un privilège accordé sur un catalogue ou un namespace s\'applique à tous les objets enfants.',
          'Privilèges clés : `NAMESPACE_LIST`, `TABLE_LIST`, `TABLE_READ_PROPERTIES`, `TABLE_READ_DATA`, `TABLE_WRITE_DATA`, `TABLE_CREATE`, `CATALOG_MANAGE_CONTENT`, `CATALOG_MANAGE_ACCESS`.',
          'Ne jamais utiliser le principal `root` (créé au bootstrap) pour le travail quotidien.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Les 6 piliers de la Gouvernance des données',
        headers: ['Pilier', 'Question clé', 'Outils typiques'],
        rows: [
          ['Contrôle d\'accès', 'Qui peut lire ou écrire quoi ?', 'Rôles Polaris, credential vending, politiques bucket'],
          ['Découverte', 'Quelles données existent et où ?', 'Catalogue, OpenMetadata, DataHub'],
          ['Lignage (Lineage)', 'D\'où vient ce jeu de données ?', 'dbt docs, OpenLineage, DataHub'],
          ['Qualité', 'Puis-je lui faire confiance ?', 'dbt tests, Great Expectations, Soda'],
          ['Confidentialité (Privacy)', 'Où sont les PII et quand sont-elles effacées ?', 'Masquage en Silver, Iceberg deletes + expire_snapshots'],
          ['Propriété (Ownership)', 'Qui est responsable de ce dataset ?', 'Data contracts, documentation, stewards'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Authentification OAuth2 Polaris',
        language: 'bash',
        code: `curl -s http://polaris:8181/api/catalog/v1/oauth/tokens \\
  -d grant_type=client_credentials \\
  -d client_id=$CLIENT_ID -d client_secret=$CLIENT_SECRET \\
  -d scope=PRINCIPAL_ROLE:ALL`,
      },
    ],
    examTraps: [
      'Sans service STS pour le credential vending, les moteurs utilisent des clés S3 statiques : un utilisateur qui possède les clés du bucket peut contourner le RBAC de Polaris et lire S3 directement !',
      'Une fois une table enregistrée dans Polaris, NE JAMAIS continuer à y écrire via un autre catalogue — les deux pointeurs de métadonnées divergeraient.',
      'Un Namespace Polaris est un concept logique du catalogue : il ne correspond pas nécessairement à un répertoire physique dans S3.',
    ],
  },
  {
    chapterId: '10.trino',
    chapterNumber: 10,
    title: 'Moteur SQL distribué Trino',
    tldr: 'Trino (anciennement PrestoSQL) est un moteur de requêtes SQL ANSI distribué (MPP), open-source, écrit en Java (JVM) et sans stockage propre. Grâce à son architecture Coordinator + Workers + Connecteurs, il excelle dans l\'analytique interactive basse latence, les requêtes fédérées multi-sources et la construction de la couche Gold Iceberg via Polaris.',
    keyTakeaways: [
      'Trino n\'est PAS une base de données : il ne stocke aucune donnée et interroge les sources externes en place via des Connecteurs (Iceberg, PostgreSQL, Kafka, Delta, Hive, MongoDB).',
      'Architecture : 1 Coordinator (parse, analyse, optimise par coût, planifie les stages, ordonnance les tâches, collecte le résultat) + N Workers (exécutent les tâches sur des Splits, lisent les connecteurs, échangent en mémoire). Les clients se connectent UNIQUEMENT au Coordinator.',
      'Adressage à 3 niveaux : `catalog.schema.table` (ex: `lakehouse.silver.orders`). Un Catalog est une instance configurée d\'un Connecteur (fichier `.properties`).',
      'Exécution pipelinée en mémoire entre stages (faible latence interactive), contrairement aux shuffles stage-par-stage de Spark qui spillent sur disque.',
      'Tolérance aux pannes par défaut : la perte d\'un Worker fait ÉCHOUER la requête. Le mode Fault-Tolerant Execution (opt-in : `retry-policy=TASK` ou `QUERY`) exige un exchange manager externe (S3) pour écrire les données intermédiaires.',
      'Trino et Spark sont complémentaires : Spark pour l\'ETL lourd, le ML, le streaming et Python/Scala ; Trino pour le SQL interactif, la BI, la fédération et les transformations SQL Silver→Gold (`CTAS`).',
    ],
    coreConcepts: [
      {
        heading: 'Cycle d\'exécution d\'une requête (6 étapes)',
        points: [
          '1. Parsing et analyse SQL (tables, colonnes, types, droits).',
          '2. Plan logique et optimisation par coût (predicate pushdown, column pruning, partition pruning, réordonnancement de jointures).',
          '3. Découpage en Stages (fragments).',
          '4. Distribution en Tasks sur les Workers.',
          '5. Chaque Task traite des Splits (morceaux de données lus sur la source).',
          '6. Les résultats circulent entre stages via des Exchanges en mémoire (les shuffles réseau sont le coût principal des jointures/agrégations).',
        ],
      },
      {
        heading: 'Trino sur Iceberg & Polaris (Silver → Gold)',
        points: [
          'Configuré dans `etc/catalog/lakehouse.properties` avec `connector.name=iceberg`, `iceberg.catalog.type=rest`, OAuth2 (`PRINCIPAL_ROLE:...`), et `fs.native-s3.enabled=true`.',
          'Support complet Iceberg en SQL : écritures ACID (`INSERT`/`UPDATE`/`DELETE`/`MERGE`), `CREATE TABLE AS` (CTAS) pour la couche Gold en étoile, time travel (`FOR VERSION AS OF`), tables métadonnées (`"orders$snapshots"`, `"orders$files"`, `"orders$history"`), et maintenance (`ALTER TABLE ... EXECUTE optimize`).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Trino vs Apache Spark',
        headers: ['Critère', 'Trino', 'Apache Spark'],
        rows: [
          ['Interface', 'ANSI SQL uniquement', 'Scala, Python, R, SQL, Java'],
          ['Modèle d\'exécution', 'Pipeliné en mémoire entre stages', 'Stage par stage ; shuffles peuvent spiller sur disque'],
          ['Latence', 'Faible (interactif, secondes)', 'Plus élevée (démarrage job, orienté batch)'],
          ['Tolérance aux pannes', 'Échec par défaut (retry opt-in via S3)', 'Partitions perdues recalculées par lignage'],
          ['Idéal pour', 'BI interactive, ad-hoc SQL, fédération', 'ETL massif, ML, streaming, code custom'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Métadonnées Iceberg, Time Travel & Gold CTAS dans Trino',
        language: 'sql',
        code: `-- Snapshots d'une table (attention aux guillemets + $ dans Trino !)
SELECT snapshot_id, committed_at, operation FROM lakehouse.silver."orders$snapshots";

-- Time travel dans Trino (FOR VERSION AS OF)
SELECT count(*) FROM lakehouse.silver.orders FOR VERSION AS OF 1234567890123456789;

-- Construction d'une table Gold par CTAS
CREATE TABLE lakehouse.gold.revenue_by_country AS
SELECT u.country, date_trunc('month', o.order_date) AS month, sum(o.amount) AS revenue
FROM lakehouse.silver.orders o JOIN lakehouse.silver.users u ON u.user_id = o.user_id
GROUP BY 1, 2;`,
      },
    ],
    examTraps: [
      'Piège syntaxique ! Dans Spark SQL on écrit `silver.orders.snapshots` et `VERSION AS OF`, alors que dans Trino on écrit `lakehouse.silver."orders$snapshots"` et `FOR VERSION AS OF` !',
      'Les clients ne se connectent JAMAIS directement aux Workers Trino — ils passent toujours par le Coordinator.',
      'Le mode tolérant aux pannes (`retry-policy=TASK`) ne fonctionne PAS sans configurer un exchange manager (ex: S3) pour sauvegarder les résultats intermédiaires.',
    ],
  },
  {
    chapterId: '11.hop',
    chapterNumber: 11,
    title: 'Orchestration visuelle avec Apache Hop',
    tldr: 'Apache Hop (Hop Orchestration Platform) est une plateforme visuelle open-source pilotée par les métadonnées qui sépare la conception logique du moteur d\'exécution (local, Hop Server ou Spark/Beam). Elle distingue nettement les Pipelines de données parallèles (`.hpl`) des Workflows de contrôle séquentiels (`.hwf`).',
    keyTakeaways: [
      'Principe metadata-driven : la logique (quoi faire, versionnée dans Git) est strictement séparée de la configuration et des identifiants (où et avec quoi, stockés dans les Environments).',
      'Pipeline (`.hpl`) = DAG de Transforms reliés par des Hops tampons. TOUS les transforms démarrent ensemble et traitent les lignes en PARALLÈLE.',
      'Workflow (`.hwf`) = suite d\'Actions reliées par des Hops conditionnels (succès / échec / inconditionnel). Les actions s\'exécutent en SÉQUENCE par défaut et renvoient un code vrai/faux.',
      'Hops multi-sorties dans un Pipeline : Distribute (chaque ligne va vers UN transform aval) vs Copy (chaque ligne est dupliquée vers TOUS les transforms aval). `Filter Rows` offre des sorties True/False (idéal pour la Quarantaine !).',
      'Règle impérative : `Group By` et `Merge Join` EXIGENT une entrée triée — toujours placer un `Sort Rows` juste avant !',
      'Variables (`${S3_ENDPOINT}`, `${PROJECT_HOME}`) changent entre Environnements (dev/test/prod), tandis que les Paramètres (`${INPUT_PATH}`) changent entre exécutions.',
    ],
    coreConcepts: [
      {
        heading: 'Briques clés & Gestion de schéma',
        points: [
          'Transform (dans un Pipeline) : unité de traitement de lignes — `CSV File Input`, `Select Values` (= `df.select`), `Filter Rows` (= `df.filter`), `Sort Rows`, `Group By`, `Merge Join`, `Stream Lookup`, `Parquet File Output`.',
          'Action (dans un Workflow) : tâche d\'orchestration — lancer un pipeline, exécuter un script SQL, vérifier un fichier, envoyer un mail, appeler un sous-workflow.',
          'Projet = répertoire contenant pipelines, workflows et métadonnées. Environnement = pointe vers un projet et définit ses variables/identifiants (jamais de secrets dans les pipelines !).',
          'Schéma : chaque hop transporte un layout de ligne (noms, types, longueurs) — deviné avec `Get Fields` ou déclaré explicitement.',
          'Virtual Filesystem (VFS) : lecture/écriture directe sur S3 (`s3://bucket/path`).',
        ],
      },
      {
        heading: 'Suite d\'outils Apache Hop',
        points: [
          '`hop-gui` : concepteur desktop (créer, prévisualiser, déboguer).',
          'Hop Web : le même concepteur dans un navigateur, servi depuis un conteneur Docker/K8s.',
          '`hop-run` : outil CLI pour exécuter un pipeline ou workflow (ex: dans un Job Kubernetes).',
          '`hop-conf` : outil CLI pour gérer projets, environnements et métadonnées.',
          '`hop-server` : serveur web exécutant des pipelines/workflows soumis à distance.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Pipeline (.hpl) vs Workflow (.hwf)',
        headers: ['Critère', 'Pipeline (.hpl)', 'Workflow (.hwf)'],
        rows: [
          ['Rôle', 'Déplace et transforme des lignes (flux de données)', 'Orchestre des tâches (flux de contrôle)'],
          ['Unité de travail', 'Transform', 'Action (retourne vrai/faux)'],
          ['Exécution', 'Tous les transforms tournent en PARALLÈLE', 'Les actions tournent en SÉQUENCE (par défaut)'],
          ['Rôle d\'un Hop', 'Buffer de lignes (DAG unidirectionnel, sans boucle)', 'Condition d\'enchaînement (succès / échec / inconditionnel)'],
        ],
      },
    ],
    examTraps: [
      'Grand classique d\'examen : Oublier `Sort Rows` avant `Group By` ou `Merge Join` dans un pipeline Hop produit des agrégations ou jointures fausses !',
      'Ne pas confondre Distribute et Copy sur un hop multi-sorties : Distribute répartit les lignes (1 cible par ligne), Copy duplique chaque ligne vers TOUTES les cibles.',
      'Variables vs Paramètres : les Variables varient selon l\'Environnement (`dev` vs `prod`, ex: `${S3_ENDPOINT}`) ; les Paramètres varient selon l\'exécution (run).',
    ],
  },
];
