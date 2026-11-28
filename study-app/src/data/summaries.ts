import type { ChapterSummary } from '../types';

export const CHAPTER_SUMMARIES: ChapterSummary[] = [
  {
    chapterId: '01.introduction-to-big-data',
    chapterNumber: 1,
    title: 'Introduction to Big Data',
    tldr: 'Modern big data platforms replace monolithic on-prem systems with cloud-native, horizontally scalable distributed architectures on Kubernetes. Using the Medallion Data Lakehouse pattern, organizations tackle Volume, Velocity, and Variety while navigating fundamental distributed systems trade-offs like the CAP theorem.',
    keyTakeaways: [
      'A distributed system is a group of computers appearing as a single coherent system — trading architectural complexity for scalability, availability, and flexibility.',
      'CAP Theorem: no distributed data store can simultaneously guarantee more than 2 of Consistency, Availability, and Partition tolerance (in distributed networks, P is unavoidable, so you choose CP or AP).',
      'Horizontal scaling (adding more nodes) enables cloud-native elasticity; vertical scaling (bigger CPU/RAM on one server) hits hardware limits.',
      'The 3 Vs (Volume, Velocity, Variety) are solved by cloud-native building blocks: S3 + Spark + K8s (Volume), Kafka + Trino/DuckDB (Velocity), Object Storage + Iceberg + Medallion (Variety).',
      'Data Engineers build the foundational infrastructure on which Analytics Engineers, Data Scientists, and Data Analysts depend.',
    ],
    coreConcepts: [
      {
        heading: 'Evolution of Data & Information Systems',
        points: [
          '1970s–2000s (RDBMS): strongly typed, structured data used mostly by technical teams.',
          '2000–2005 (Rise of Internet): semi-structured (HTML/XML/JSON) & unstructured (text, images, audio) data emerge; birth of NoSQL.',
          '2005–Today (Social Networks & Customer 360): data explosion + end of Moore\'s Law → horizontal distributed computing.',
          'An Information System (IS) has 4 core functions: Collect, Process, Store, and Distribute data.',
        ],
      },
      {
        heading: 'CAP Theorem & Scaling',
        points: [
          'Consistency (C): every node returns the most recent write or an error.',
          'Availability (A): every request gets a non-error response quickly, without guaranteeing the latest data.',
          'Partition Tolerance (P): the system continues operating despite network splits between nodes.',
          'Vertical scaling (scale-up): add RAM/CPU/disk to one machine. Horizontal scaling (scale-out): add more machines to a cluster.',
        ],
      },
      {
        heading: 'Data Structures & The 3 Vs',
        points: [
          'Structured: fixed schema tables (RDBMS, CSV, Excel). Semi-structured: flexible tags/keys (JSON, XML). Unstructured: raw text, images, audio, video.',
          'Volume → K8s horizontal scaling, S3 object storage, Spark distributed compute.',
          'Velocity → Kafka streaming, Spark Structured Streaming, Trino/DuckDB low-latency queries.',
          'Variety → Object storage for any format, Apache Iceberg schema evolution, Medallion cleansing (Bronze → Silver → Gold).',
        ],
      },
      {
        heading: 'Modern Data Platform Roles',
        points: [
          'Data Engineer: builds pipelines, cloud storage, streaming, orchestration, security/governance (K8s, Docker, Spark, Kafka, dbt, Hop).',
          'Analytics Engineer: bridges raw infrastructure and BI — owns dbt modeling, Silver/Gold transformations, and data quality.',
          'Data Architect: designs overall lakehouse strategy, tool selection, governance, observability, and cost optimization.',
          'Data Scientist / ML Engineer: trains/deploys ML models & feature engineering on clean data.',
          'Data Analyst: SQL querying, BI dashboards, reporting, and statistical insights.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Medallion Layers at a Glance',
        headers: ['Layer', 'Purpose', 'Primary Users'],
        rows: [
          ['Bronze', 'Raw data ingestion as-is (full fidelity)', 'Data Engineers'],
          ['Silver', 'Cleaned, deduplicated, conformed, schema-enforced', 'Data Engineers, Data Scientists'],
          ['Gold', 'Business-ready, curated aggregates & dimensional models', 'Data Analysts, BI, Apps'],
        ],
      },
    ],
    examTraps: [
      'CAP Theorem trap: A system can guarantee at most 2 of 3 properties — NEVER all 3 simultaneously during a network partition.',
      'CSV is considered structured data (tabular fixed columns), whereas JSON/XML are semi-structured (records can have different keys).',
      'Don\'t confuse Analytics Engineer (owns dbt Silver/Gold models & testing) with Data Engineer (owns ingestion, storage, K8s/Spark/Kafka infrastructure).',
    ],
  },
  {
    chapterId: '02.containerization-and-kubernetes',
    chapterNumber: 2,
    title: 'Containerization & Kubernetes',
    tldr: 'Containers package applications with their dependencies using OS-level virtualization for consistent, portable execution. Kubernetes orchestrates containers at scale declaratively via objects like Pods, Deployments, Services, ConfigMaps, Secrets, Jobs, and CronJobs.',
    keyTakeaways: [
      'Containers isolate CPU, memory, storage, and network at the OS kernel level — far lighter and faster than Virtual Machines (which virtualize a full guest OS via a hypervisor).',
      'A Pod is the smallest deployable unit in Kubernetes: 1+ tightly coupled containers sharing localhost & volumes; Pods are ephemeral and disposable.',
      'Deployments manage Pods declaratively: you declare the desired state (replicas, image) and the Deployment Controller continuously reconciles actual state to desired state.',
      'Services provide a stable DNS name, IP address, and load balancing in front of ephemeral Pods selected via labels.',
      'ConfigMaps store non-sensitive configuration; Secrets store sensitive credentials (base64-encoded by default — NOT encrypted unless encryption at rest is enabled!).',
      'Jobs run batch tasks to completion with retries (`backoffLimit`); CronJobs schedule Jobs on a cron expression.',
    ],
    coreConcepts: [
      {
        heading: 'Containers vs VMs & Orchestration',
        points: [
          'Developer problems solved: consistent environments, run anywhere (laptop/on-prem/cloud), OS-level isolation.',
          'Container runtimes/platforms: Docker, Podman, LXC, rkt. Orchestrators: Kubernetes (industry standard), Docker Swarm, Docker Compose (limited, single host).',
          'Cloud-native principles: containerization, microservices, declarative infrastructure, auto-scaling, resilience.',
          'Kubernetes cluster = Master (Control Plane: coordinates cluster) + Worker Nodes (run Pods/applications).',
        ],
      },
      {
        heading: 'Core Kubernetes Objects',
        points: [
          'Pod: smallest deployable unit, ephemeral, shares network (`localhost`) & storage volumes across its containers.',
          'Deployment: declarative Pod management — handles rolling updates, rollbacks, self-healing, and horizontal scaling (`replicas`).',
          'Service: stable network abstraction over a dynamic set of Pods matched by `selector` labels.',
          'ConfigMap vs Secret: ConfigMap = plain settings/files; Secret = passwords/tokens/keys (base64 encoded, never commit to Git).',
          'Job vs CronJob: Job runs once to completion (`restartPolicy: Never`, `backoffLimit`); CronJob triggers Jobs on a schedule (e.g. `0 2 * * *`).',
        ],
      },
      {
        heading: 'Networking, Volumes & Object Management',
        points: [
          '4 K8s networking layers: (1) Container-to-Container (`localhost` in Pod), (2) Pod-to-Pod (flat cluster network), (3) Pod-to-Service (Services), (4) External-to-Service (Ingress).',
          'Pod volumes: `emptyDir` (ephemeral, dies with Pod) vs `hostPath` (mounts Node directory) vs PersistentVolumes.',
          'Minikube runs a single-node Kubernetes cluster locally inside a VM/container for development.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Kubernetes Object Management Techniques',
        headers: ['Technique', 'Operates On', 'Command Example', 'Recommended For'],
        rows: [
          ['Imperative commands', 'Live objects', 'kubectl create deployment nginx --image nginx', 'Development / quick tests'],
          ['Imperative object config', 'Individual files', 'kubectl create -f nginx.yaml', 'Production (explicit file ops)'],
          ['Declarative object config', 'Directories of files', 'kubectl apply -f path/to/folder/', 'Production / GitOps (Best Practice)'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Essential kubectl Commands',
        language: 'bash',
        code: `kubectl apply -f deployment.yaml          # Declaratively create/update
kubectl get pods,svc,deploy -n my-ns      # Inspect cluster objects
kubectl describe pod <pod-name>           # Debug events & config
kubectl logs -l job-name=data-import-job  # Inspect container logs
kubectl scale deployment nginx --replicas=3`,
      },
    ],
    examTraps: [
      'Secret Base64 trap: Kubernetes Secrets are ONLY base64-encoded by default — base64 is encoding, NOT encryption! Enable encryption at rest and never commit Secrets to Git.',
      'A Pod is ephemeral: if a node fails or a Pod is deleted, it does NOT come back on its own — a Deployment/ReplicaSet controller recreates it.',
      'In a Service YAML, `port` is the port exposed by the Service, while `targetPort` is the container port on the Pod.',
    ],
  },
  {
    chapterId: '03.object-storage',
    chapterNumber: 3,
    title: 'Cloud & Object Storage',
    tldr: 'Cloud-native big data disaggregates compute and storage so each scales independently. Object storage (S3 / Ceph RGW) stores immutable key-value objects in flat buckets for data lakes, while block and file storage serve stateful Kubernetes workloads via PV/PVC/CSI and erasure coding optimizes durability vs capacity.',
    keyTakeaways: [
      'Hadoop co-locates compute & storage (HDFS + YARN, data locality), whereas cloud-native disaggregates them (Kubernetes + S3/Ceph) so compute & storage scale independently.',
      'Network overhead in disaggregated architectures is mitigated by fast networks, columnar formats (Parquet/ORC), predicate pushdown & partition pruning, and compute-node caching.',
      'Block storage = low-latency raw volumes (1 node, DBs/Kafka); File storage = shared directory hierarchy (multi-node RWX, notebooks); Object storage = flat buckets over HTTP S3 API (data lakes).',
      'Objects are immutable key-value pairs in a flat namespace (`/` is just a character in the key, not a real directory).',
      'Object storage analytics limits: no atomic rename (copy+delete), slow/costly listing, small files problem (compact to 100 MB–1 GB), no partial in-place updates → solved by Apache Iceberg!',
      'Erasure coding (K data + M parity chunks, tolerates M failures) drastically reduces storage overhead compared to 3x replication (200% overhead), at the cost of CPU/recovery compute.',
    ],
    coreConcepts: [
      {
        heading: 'Co-located (Hadoop) vs Disaggregated (Cloud-Native)',
        points: [
          'Hadoop stack: HDFS (storage) + YARN (distributed kernel) + MapReduce/Spark (compute). Adding storage forces adding compute.',
          'Cloud-native stack: Ceph/S3 (storage) + Kubernetes (distributed kernel) + Spark/Flink/Trino (compute). Idle compute can be released without losing data.',
          'Rook deploys Ceph on Kubernetes exposing all 3 storage modes: RBD (Block), CephFS (File), RGW (S3 Object Storage).',
        ],
      },
      {
        heading: 'Kubernetes Storage Abstractions',
        points: [
          'PV (PersistentVolume): cluster storage resource. PVC (PersistentVolumeClaim): app request for size + access mode.',
          'StorageClass: enables dynamic PV provisioning (e.g., `ceph-block`). CSI: standard storage driver interface for volumes.',
          'Access Modes: `RWO` (ReadWriteOnce, 1 node, block), `ROX` (ReadOnlyMany), `RWX` (ReadWriteMany, multi-node, file), `RWOP` (1 Pod).',
          'StatefulSets create one dedicated PVC per Pod replica (used by PostgreSQL, Kafka).',
          'Object storage is NOT mounted via PV/PVC — apps connect via S3 HTTP API using Rook `ObjectBucketClaim` (OBC → Secret + ConfigMap) or COSI.',
        ],
      },
      {
        heading: 'Object Anatomy & Addressing',
        points: [
          'Every object has: Data (opaque bytes, up to 5 TiB on AWS S3), Key (unique name in bucket), Metadata (system: size/ETag/content-type + user-defined tags/version ID).',
          'Virtual-hosted style URL (AWS default): `https://<bucket>.s3.<region>.amazonaws.com/<key>`.',
          'Path-style URL (Ceph RGW, MinIO, SeaweedFS): `https://<endpoint>/<bucket>/<key>`.',
          'Software-Defined Storage (SDS) decouples storage software from commodity hardware, handling IAM, replication, and erasure coding.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Replication vs Erasure Coding (for 1 TB logical data)',
        headers: ['Profile', 'Raw Capacity', 'Storage Overhead', 'Failures Tolerated'],
        rows: [
          ['3x Replication (default HDFS/Ceph)', '3 TB', '200%', '2'],
          ['EC K=2, M=2 (Ceph default)', '2 TB', '100%', '2'],
          ['EC K=4, M=2', '1.5 TB', '50%', '2'],
          ['EC K=8, M=3', '1.375 TB', '37.5%', '3'],
        ],
      },
      {
        title: 'Block vs File vs Object Storage',
        headers: ['Type', 'Access Pattern', 'K8s / Ceph Tool', 'Best Use Case'],
        rows: [
          ['Block', 'Raw volume attached to 1 node (RWO)', 'PVC + Ceph RBD / AWS EBS', 'Databases (Postgres), Kafka brokers'],
          ['File', 'Shared directories across nodes (RWX)', 'PVC + CephFS / NFS / EFS', 'Shared notebooks, shared libraries'],
          ['Object', 'Flat buckets via HTTP S3 API', 'OBC + Ceph RGW / AWS S3', 'Data lake (CSV, Parquet, Iceberg, backups)'],
        ],
      },
    ],
    examTraps: [
      'Object storage has NO real folders: `/` is just part of the object key string, and "renaming a folder" is actually an expensive copy + delete of every object!',
      'EC profiles with M=1 are discouraged in production: losing 1 OSD leaves zero redundancy during recovery. Also, EC profiles are immutable once a pool is created.',
      'Object storage is NOT mounted as a Kubernetes PV/PVC — it is accessed over HTTP via S3 credentials provisioned by an ObjectBucketClaim (OBC) or COSI.',
    ],
  },
  {
    chapterId: '04.sql-analytics',
    chapterNumber: 4,
    title: 'SQL Analytics, Parquet & DuckDB',
    tldr: 'Analytical workloads (OLAP) scan millions of rows across few columns, making columnar storage (Parquet) and dimensional modeling (Star Schema) dramatically faster than row-oriented OLTP databases. DuckDB ("SQLite for analytics") brings vectorized, in-process OLAP SQL directly to local and S3 files without a cluster.',
    keyTakeaways: [
      'Data Warehouse (structured, schema-on-write, proprietary, ACID) vs Data Lake (any data, schema-on-read, cheap, risks "data swamp") vs Data Lakehouse (open files on S3 + open table format like Iceberg = ACID + low cost + multi-engine).',
      'OLTP = many short row-level read/writes, normalized, row-oriented, ms latency; OLAP = fewer heavy aggregations over millions of rows, denormalized, columnar, sec–min latency.',
      'Columnar storage gives 4 huge wins: Column pruning, 3–10x Compression (dictionary, RLE, delta), Vectorized execution (CPU caches + SIMD), and Block min/max Statistics (predicate pushdown).',
      'Parquet internal layout: Row Groups (100 MB–1 GB, unit of parallelism) → Column Chunks → Pages (unit of encoding/compression) + Footer (schema + column stats read first via HTTP range requests).',
      'DuckDB is in-process, columnar, vectorized (2048-value vectors), parallel across cores, larger-than-memory (spills to disk), ACID/MVCC, and reads S3 CSV/Parquet directly without loading.',
    ],
    coreConcepts: [
      {
        heading: 'ACID & Data Warehouse Characteristics',
        points: [
          'ACID: Atomicity (all or nothing), Consistency (valid state & constraints), Isolation (no dirty intermediate reads), Durability (survives crash via WAL).',
          'Inmon Data Warehouse traits: Subject-oriented, Integrated, Time-variant (history with dates), Non-volatile (read-only / append-only).',
          'Dimensional Modeling (Kimball): Fact tables (long, measurable events + foreign keys, e.g., `orders`) & Dimension tables (wide, descriptive context, e.g., `users`).',
          'Star schema (denormalized dimensions, fewer joins) vs Snowflake schema (normalized sub-dimensions, saves space, more joins).',
          'Slowly Changing Dimensions (SCD): Type 1 overwrites old value; Type 2 adds a new row with `valid_from` / `valid_to` dates.',
        ],
      },
      {
        heading: 'Query Optimizations & File Formats',
        points: [
          'Projection pushdown: read only referenced columns. Predicate pushdown: skip row groups via min/max stats. Partition pruning: skip directories like `product=cookie/`.',
          'Parquet (columnar disk format, immutable, Snappy/Zstd/Gzip) vs ORC (columnar, Hive) vs Apache Arrow (columnar in-memory, zero-copy) vs Avro (row-oriented binary, streaming).',
          'Analytical SQL essentials: `GROUP BY`, `JOIN`, CTE (`WITH`), Window functions (`OVER (PARTITION BY ... ORDER BY ...)` without collapsing rows), `QUALIFY`, `ROLLUP`/`CUBE`, `PIVOT`.',
        ],
      },
      {
        heading: 'DuckDB Architecture & Limits',
        points: [
          'Runs inside the host process (Python, CLI, WASM) with zero-copy transfer to Arrow/Pandas/Polars.',
          'Extensions auto-loaded on demand: `httpfs` (S3/HTTP), `aws`, `iceberg`, `delta`, `postgres`, `spatial`.',
          'Friendly SQL: `FROM orders`, `GROUP BY ALL`, `SELECT * EXCLUDE (...)`, `SUMMARIZE`, `QUALIFY`, `COPY ... (FORMAT parquet, PARTITION_BY (...))`.',
          'NOT suited for: OLTP, multi-process concurrent writes to one DB file, multi-user shared server, or datasets larger than one machine (use Spark/Trino instead).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Warehouse vs Data Lake vs Data Lakehouse',
        headers: ['Feature', 'Data Warehouse', 'Data Lake', 'Data Lakehouse'],
        rows: [
          ['Data', 'Structured', 'Any type, raw', 'Any type + structured tables'],
          ['Schema', 'Schema-on-write', 'Schema-on-read', 'Schema-on-write + evolution'],
          ['Storage', 'Proprietary', 'Open formats on object store', 'Open formats on object store'],
          ['ACID Transactions', 'Yes', 'No', 'Yes (via Iceberg/Delta/Hudi)'],
          ['Cost', 'High', 'Low', 'Low'],
        ],
      },
      {
        title: 'OLTP vs OLAP',
        headers: ['Criteria', 'OLTP (Postgres/MySQL)', 'OLAP (DuckDB/Trino/Snowflake)'],
        rows: [
          ['Workload', 'High concurrency short txns', 'Complex scans & aggregations'],
          ['Model', 'Normalized (avoid anomalies)', 'Denormalized (Star schema)'],
          ['Storage Layout', 'Row-oriented', 'Column-oriented'],
          ['Latency', 'Milliseconds', 'Seconds to minutes'],
        ],
      },
    ],
    snippets: [
      {
        title: 'DuckDB S3 Query, Window Function & Partitioned Export',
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
      'Window functions (`OVER (...)`) do NOT collapse rows like `GROUP BY` — every input row remains in the output with its computed window value.',
      'Parquet stores its schema and column chunk min/max statistics in the FOOTER (at the end of the file), NOT the header!',
      'Arrow is columnar IN-MEMORY (zero-copy exchange); Avro is ROW-oriented binary (streaming); Parquet/ORC are columnar ON-DISK.',
    ],
  },
  {
    chapterId: '05.etl-elt-and-medallion-architecture',
    chapterNumber: 5,
    title: 'ETL/ELT, Medallion & dbt',
    tldr: 'ELT loads raw data cheaply into cloud object storage first and transforms it progressively through Medallion layers (Bronze → Silver → Gold). Reliable pipelines rely on idempotency, automated quality checks, and analytics engineering with dbt (SQL models, DAG lineage, materializations, and tests).',
    keyTakeaways: [
      'ETL transforms BEFORE loading (dedicated server, schema-on-write, raw data often discarded); ELT loads raw FIRST and transforms INSIDE the target engine (preserves raw history for reprocessing/backfills).',
      'Extraction modes: Full (small tables), Incremental (high watermark like `updated_at` — misses hard deletes!), and CDC (reads DB transaction log via Debezium — captures inserts, updates, AND deletes).',
      'Medallion layers: Bronze (raw, append-only, single source of truth) → Silver (cleaned, typed, deduplicated, PII handled, entity grain) → Gold (business KPIs, dimensional models, BI-ready).',
      'Idempotency means running a pipeline multiple times with the same input gives the exact same output (use overwrite / merge / partition replace and logical date parameters — never blind append or `now()`).',
      'dbt handles ONLY the "T" in ELT: it compiles Jinja+SQL models (`source()`, `ref()`) into a DAG and executes them inside DuckDB/Spark/Trino/Snowflake.',
      '`dbt build` runs seeds, snapshots, models, and tests in DAG order — and STOPS downstream Gold models if a Silver test fails!',
    ],
    coreConcepts: [
      {
        heading: 'Load Strategies & Hybrid Patterns',
        points: [
          'Load strategies: Full overwrite (small tables), Append (immutable logs — NOT idempotent on retry!), Upsert/Merge (changing entities), Partition replace (daily batches/backfills — idempotent).',
          'Hybrid patterns: EtLT (light transform like PII drop or Parquet conversion during ingestion + heavy T later), Reverse ETL (warehouse → CRM/marketing tools), Zero ETL (managed DB → warehouse replication).',
          'Deduplication pattern in SQL: `QUALIFY row_number() OVER (PARTITION BY uuid ORDER BY _loaded_at DESC) = 1`.',
        ],
      },
      {
        heading: '6 Dimensions of Data Quality',
        points: [
          'Completeness (no missing mandatory values/lost rows), Uniqueness (no duplicates), Validity (correct types/formats/ranges), Consistency (referential integrity across tables), Accuracy (matches reality/source), Timeliness (fresh when needed).',
          'Enforcement: automated tests, row count/freshness checks, Quarantine (route bad rows aside instead of silently dropping or crashing), and Data Contracts.',
        ],
      },
      {
        heading: 'dbt Core Concepts & Commands',
        points: [
          '`source(\'bronze\', \'raw_orders\')` references raw external data; `ref(\'stg_orders\')` references another dbt model and builds the DAG automatically.',
          '4 Materializations: `view` (light Silver), `table` (frequently queried Gold), `incremental` (large event tables using `is_incremental()`), `ephemeral` (inlined CTE, not persisted).',
          '4 built-in Generic tests: `unique`, `not_null`, `accepted_values`, `relationships`. Plus Singular tests (custom SQL returning failing rows).',
          'Extras: `seeds` (small CSVs), `snapshots` (SCD Type 2), `macros` (reusable Jinja), `dbt docs generate` (lineage website).',
          'Selectors: `--select +fct_orders` (model + parents), `--select stg_users+` (model + children).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'ETL vs ELT',
        headers: ['Dimension', 'ETL', 'ELT'],
        rows: [
          ['Where Transform runs', 'Dedicated ETL server before load', 'Inside target (Warehouse/Spark/DuckDB)'],
          ['Schema', 'Schema-on-write', 'Schema-on-read → enforced in Silver/Gold'],
          ['Raw Data', 'Usually discarded', 'Preserved in Bronze (enables backfills)'],
          ['Data Types', 'Structured', 'Structured, semi-structured, unstructured'],
          ['Tools', 'Informatica, Talend, Apache Hop', 'dbt, Spark SQL, SQLMesh'],
        ],
      },
    ],
    snippets: [
      {
        title: 'dbt Incremental Model & CLI',
        language: 'sql',
        code: `{{ config(materialized='incremental', unique_key='order_id') }}
SELECT * FROM {{ ref('stg_orders') }}
{% if is_incremental() %}
WHERE ordered_at > (SELECT max(ordered_at) FROM {{ this }})
{% endif %}`,
      },
    ],
    examTraps: [
      'Incremental extraction with an `updated_at` watermark CANNOT detect hard-deleted rows (and misses edits that don\'t bump the watermark). Use CDC (e.g. Debezium) to capture deletes!',
      'dbt does NOT extract data, does NOT load data, and does NOT process data itself — it only compiles SQL and delegates execution to the target engine via an adapter.',
      'Blind `APPEND` is NOT idempotent: retrying a failed job creates duplicate rows. Prefer `MERGE` (upsert) or partition replacement.',
    ],
  },
  {
    chapterId: '06.spark-introduction',
    chapterNumber: 6,
    title: 'Apache Spark Introduction & RDDs',
    tldr: 'Apache Spark is a distributed, in-memory, JVM-based cluster computing engine (10–100x faster than MapReduce on iterative jobs). It separates lazy Transformations from eager Actions, executes a DAG of Stages across Driver and Executors, and recovers lost partitions via RDD lineage.',
    keyTakeaways: [
      'Architecture: Driver runs `main()`, builds the DAG, and schedules tasks (does NOT process data); Executors are JVM processes on worker nodes that execute tasks and cache data; Cluster Manager (YARN, K8s, Mesos, Standalone) allocates resources.',
      'Lazy evaluation: Transformations (`map`, `filter`, `join`, `groupBy`) build a logical plan and execute NOTHING until an Action (`count`, `show`, `take`, `collect`, `save`) is called.',
      'RDDs are immutable, partitioned, fault-tolerant distributed collections. Fault tolerance comes from Lineage (recomputing lost partitions from their transformation graph), NOT data replication.',
      'Narrow transformations (`map`, `filter`) map each input partition to ≤1 output partition (NO shuffle). Wide transformations (`groupByKey`, `reduceByKey`, `join`, `distinct`) redistribute data across partitions (SHUFFLE) and define Stage boundaries.',
      '1 Stage = N Tasks, where 1 Task runs on 1 Partition. Shuffles are the #1 performance bottleneck in Spark.',
      'Always prefer `reduceByKey` over `groupByKey`: `reduceByKey` combines values locally on each partition BEFORE shuffling, whereas `groupByKey` shuffles every raw record across the network.',
    ],
    coreConcepts: [
      {
        heading: 'Spark Ecosystem & Data Structures',
        points: [
          'Ecosystem: Spark Core (scheduling, memory, fault recovery, RDDs), Spark SQL (DataFrames, Catalyst), Structured Streaming, MLlib, GraphX/GraphFrames.',
          'Written in Scala (runs on JVM), APIs in Scala, Python (PySpark), Java, R, SQL.',
          'RDD: low-level, untyped in PySpark, NOT Catalyst-optimized. DataFrame: runtime schema, Catalyst-optimized. Dataset: compile-time type-safe + Catalyst (Scala/Java ONLY — NOT in PySpark!).',
        ],
      },
      {
        heading: 'Partitions, Caching & DAG Execution',
        points: [
          'Default partitions: `textFile()` → 1 partition ≈ 1 HDFS block (128 MB); `parallelize()` → `spark.default.parallelism` (CPU cores).',
          'Execution flow: Action triggers DAG creation → split into Stages at every Shuffle (wide transformation) → Driver sends Tasks (1 per partition) to Executors → Executors report status.',
          'Persistence: `.cache()` (in memory) or `.persist(storageLevel)` (memory + disk) prevents recomputing an RDD lineage reused multiple times.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Narrow vs Wide Transformations',
        headers: ['Aspect', 'Narrow Transformation', 'Wide Transformation'],
        rows: [
          ['Partition mapping', '1 input partition → ≤1 output partition', 'Input partitions → multiple output partitions'],
          ['Network Shuffle', 'No shuffle', 'Requires Shuffle across network'],
          ['DAG Stage Boundary', 'Stays in same stage (pipelined)', 'Creates a new Stage boundary'],
          ['Examples', 'map(), filter(), flatMap(), union()', 'groupByKey(), reduceByKey(), join(), distinct()'],
        ],
      },
      {
        title: 'RDD vs DataFrame vs Dataset',
        headers: ['Structure', 'Typed', 'Catalyst Optimized', 'Available in PySpark?'],
        rows: [
          ['RDD', 'No (in PySpark; generic in Scala)', 'No', 'Yes'],
          ['DataFrame', 'Runtime schema', 'Yes', 'Yes (Preferred)'],
          ['Dataset', 'Compile-time type-safe', 'Yes', 'No (Scala/Java only)'],
        ],
      },
    ],
    examTraps: [
      'Driver OOM trap: Calling `.collect()` on a huge RDD/DataFrame pulls ALL data from executors to the single Driver\'s memory and crashes it! Use `.take(n)`, `.show(n)`, or write to storage.',
      'Fault tolerance trap: RDDs achieve fault tolerance through LINEAGE (recomputation), NOT by storing 3 replicas of every partition in memory.',
      'Datasets do NOT exist in PySpark because Python is dynamically typed.',
    ],
  },
  {
    chapterId: '07.sparksql-and-dataframes',
    chapterNumber: 7,
    title: 'Spark SQL & DataFrames',
    tldr: 'DataFrames provide a high-level tabular API with a schema so the Catalyst optimizer can rewrite and compile queries into fast JVM bytecode — eliminating the Python-vs-Scala performance gap. Production PySpark jobs use explicit `StructType` schemas, built-in `pyspark.sql.functions`, and shuffle-aware tuning.',
    keyTakeaways: [
      'DataFrames declare WHAT to compute (not HOW), enabling Catalyst to optimize across 4 phases: Analysis → Logical Optimization → Physical Planning → Code Generation (JVM bytecode).',
      'Because DataFrame plans execute inside the JVM, PySpark DataFrames match Scala DataFrames in speed (~2x faster than Scala RDDs, far faster than Python RDDs).',
      'PySpark uses Py4J to bridge Python driver ↔ JVM driver. Avoid Python row-by-row UDFs and RDD lambdas (they serialize data to external Python worker processes); use `pyspark.sql.functions` or vectorized `@pandas_udf` (Apache Arrow).',
      'Always use an explicit `StructType` schema in production: `inferSchema=True` costs an extra full file scan on every run and can silently drift types if one bad row appears.',
      'Key tuning tools: `broadcast(small_df)` for small-large joins, `coalesce(n)` (no shuffle, shrink only) vs `repartition(n)` (full shuffle, increase or decrease), `.cache()`, and Spark UI (port 4040).',
    ],
    coreConcepts: [
      {
        heading: 'Catalyst Optimizer (4 Phases)',
        points: [
          '1. Analysis: resolve column names, table names, and types against the catalog/schema.',
          '2. Logical Optimization: rule-based rewrites — predicate pushdown, column pruning, constant folding.',
          '3. Physical Planning: choose concrete strategies (e.g., Broadcast Hash Join vs Sort-Merge Shuffle Join) using cost estimates.',
          '4. Code Generation: compile the physical plan into optimized JVM bytecode.',
          'Why RDDs cannot use Catalyst: Python/Scala lambdas inside `.map()` are opaque black boxes with no schema.',
        ],
      },
      {
        heading: 'DataFrame API & Spark SQL Interop',
        points: [
          'Register any DataFrame as a temp view via `df.createOrReplaceTempView("tbl")`, query with `spark.sql(...)`, and chain DataFrame methods on the returned DataFrame — both produce the EXACT same Catalyst plan.',
          'SQL limitation: SQL as a language cannot express iterative algorithms (ML training, graph traversal), though MLlib and GraphFrames are built atop DataFrames.',
        ],
      },
      {
        heading: 'Schema Management & Tuning',
        points: [
          '`inferSchema=True`: good ONLY for quick EDA (use `samplingRatio=0.01` on large files); bad for prod (extra scan + silent drift).',
          'Explicit `StructType`: single pass, enforces data contract; unparseable values become `null` by default (set `.option("mode", "FAILFAST")` to fail loudly).',
          '`spark-submit --master yarn --deploy-mode cluster` vs `.master("local[*]")` (single JVM where threads act as executors, so `--num-executors` does not apply).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'inferSchema=True vs Explicit StructType',
        headers: ['Aspect', 'inferSchema=True', 'Explicit StructType'],
        rows: [
          ['Read Cost', 'Full extra scan of file every run', 'None — single direct parse'],
          ['Stability', 'Silently drifts on unexpected values', 'Fixed contract; null or FAILFAST on mismatch'],
          ['Best For', 'One-off EDA (+ samplingRatio)', 'Production pipelines'],
        ],
      },
      {
        title: 'repartition(n) vs coalesce(n)',
        headers: ['Operation', 'Triggers Shuffle?', 'Can Increase Partitions?', 'Typical Use'],
        rows: [
          ['repartition(n)', 'Yes (full shuffle)', 'Yes (up or down)', 'Rebalance skewed data or increase parallelism'],
          ['coalesce(n)', 'No (merges local partitions)', 'No (decrease only)', 'Reduce output file count cheaply before writing'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Explicit Schema & Built-in PySpark Functions',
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
      'Python UDF trap: A plain Python UDF forces Spark to serialize rows out of the JVM into separate Python worker processes on every executor. Always use `pyspark.sql.functions`, or `@pandas_udf` (Arrow) if custom Python is unavoidable.',
      'Default behavior with an explicit schema on a bad CSV value is setting it to `null` (PERMISSIVE mode), NOT crashing — you must specify `.option("mode", "FAILFAST")` to error immediately.',
      '`coalesce(n)` only reduces partitions without a shuffle; it cannot increase partitions!',
    ],
  },
  {
    chapterId: '08.iceberg-introduction',
    chapterNumber: 8,
    title: 'Apache Iceberg Table Format',
    tldr: 'Apache Iceberg turns a collection of immutable Parquet files on object storage into a full ACID lakehouse table via a 5-level metadata hierarchy. Because every column has a unique ID and every commit creates a snapshot, Iceberg unlocks safe schema evolution, hidden partitioning, partition evolution, time travel, and row-level updates.',
    keyTakeaways: [
      'Iceberg tracks individual data files explicitly in metadata rather than relying on slow S3 directory listings.',
      '5-level hierarchy: Table Metadata (`.metadata.json`) → Snapshot → Manifest List (`snap-*.avro`) → Manifest (`*-m0.avro`, stores per-file column min/max stats) → Data Files (immutable `.parquet`).',
      'Schema Evolution (add, rename, drop, reorder, safe type promotion) is metadata-only because every column has a permanent unique numeric ID (names are just labels).',
      'Hidden Partitioning uses transforms (`days(ts)`, `bucket(16, id)`, `truncate(4, zip)`, `identity(col)`) so users filter on the raw column and Iceberg prunes partitions automatically.',
      'Row-level mutations (`UPDATE`/`DELETE`/`MERGE`): Copy-on-Write (default: rewrites whole file, fast reads, slow writes) vs Merge-on-Read (writes small delete files, fast writes, slower reads until compaction).',
      'Table Maintenance is NOT automatic — schedule Spark procedures in order: `rewrite_data_files` → `rewrite_manifests` → `expire_snapshots` → `remove_orphan_files`.',
    ],
    coreConcepts: [
      {
        heading: 'Metadata Hierarchy (Top to Bottom)',
        points: [
          'Table Metadata (`00000-<uuid>.metadata.json`): schema, partition specs, table properties, snapshot list, current snapshot pointer.',
          'Snapshot: immutable point-in-time state of the entire table; enables time travel and rollback.',
          'Manifest List (`snap-<id>.avro`): lists all manifests belonging to a snapshot (with partition summaries).',
          'Manifest (`<uuid>-m0.avro`): lists data files + partition values + record counts + column min/max stats for file skipping.',
          'Data Files (`.parquet`): immutable row storage (target size ~512 MB to avoid small-files overhead).',
        ],
      },
      {
        heading: 'Schema, Partitioning & Time Travel',
        points: [
          'Column ID guarantee: dropping a column and re-adding one with the same name assigns a NEW ID, so old data never resurfaces.',
          'Allowed safe type promotions: `int → long`, `float → double`, wider `decimal` precision.',
          'Partition layout evolution: `ALTER TABLE ... ADD/DROP PARTITION FIELD` updates the spec for future writes WITHOUT rewriting old files (planner handles multiple specs).',
          'Time travel: `VERSION AS OF <snapshot_id>` or `TIMESTAMP AS OF \'...\'`; rollback via `CALL system.rollback_to_snapshot(...)`.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Copy-on-Write (CoW) vs Merge-on-Read (MoR)',
        headers: ['Mode', 'Mechanism', 'Write Cost', 'Read Cost', 'Best For'],
        rows: [
          ['copy-on-write (default)', 'Rewrites entire affected Parquet files', 'High', 'Low (no merge at read)', 'Few updates, heavy reads'],
          ['merge-on-read', 'Writes small delete/delta files merged at read', 'Low', 'Higher until compacted', 'Frequent updates/streaming'],
        ],
      },
      {
        title: 'Iceberg Table Maintenance Procedures (Order Matters!)',
        headers: ['Step', 'Procedure', 'Purpose'],
        rows: [
          ['1. Compact data', 'rewrite_data_files', 'Merge small files & apply MoR delete files'],
          ['2. Compact metadata', 'rewrite_manifests', 'Merge small manifests to speed up planning'],
          ['3. Expire history', 'expire_snapshots', 'Remove old snapshots & unreferenced files'],
          ['4. Clean orphans', 'remove_orphan_files', 'Delete files left by failed writes (>3 days old default)'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Iceberg Hidden Partitioning, Time Travel & Maintenance',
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
      'GDPR / Privacy trap: Running `DELETE FROM table` ONLY hides rows in the current snapshot! Old data files stay readable via older snapshots until you run `expire_snapshots` (and remove old files).',
      '`remove_orphan_files` defaults to ignoring files younger than 3 days — NEVER set that threshold too low or you could delete files from an active write in progress!',
      'In Hive partitioning, forgetting the explicit partition column causes a full scan. In Iceberg hidden partitioning, you filter on the original timestamp column (`ordered_at`) directly.',
    ],
  },
  {
    chapterId: '09.polaris',
    chapterNumber: 9,
    title: 'Apache Polaris & Data Governance',
    tldr: 'Apache Polaris is an open-source, cloud-native Iceberg REST Catalog that gives multiple engines (Spark, Trino, DuckDB) a single consistent view of tables, optimistic commit coordination, 2-level RBAC, and short-lived S3 credential vending to enforce data governance.',
    keyTakeaways: [
      'Polaris does NOT store table data and does NOT execute queries — it manages table discovery (naming), optimistic commit coordination (preventing concurrent overwrites), and access control.',
      'Two APIs: Catalog API (`/api/catalog`, Iceberg REST spec used by engines) and Management API (`/api/management/v1`, creates catalogs, principals, roles, grants).',
      '2-level RBAC chain: `Principal` (user/service) → `Principal Role` (cross-catalog job function, e.g. `data_analyst`) → `Catalog Role` (privileges inside 1 catalog, e.g. `gold_reader`) → `Privileges` (`TABLE_READ_DATA`, `TABLE_WRITE_DATA`, etc.) → Securable objects (Catalog/Namespace/Table/View).',
      'Credential Vending (`X-Iceberg-Access-Delegation: vended-credentials`): engines never hold static S3 bucket keys; Polaris checks RBAC and returns short-lived, table-scoped S3 credentials via STS.',
      'Authentication uses OAuth2 client credentials flow (`/api/catalog/v1/oauth/tokens`) returning a Bearer token (or OIDC via Keycloak in production).',
      'Data Governance has 6 pillars: Access Control, Discovery, Lineage, Quality, Privacy, Ownership — an organizational practice first, enforced by tools.',
    ],
    coreConcepts: [
      {
        heading: 'Catalog Hierarchy & Commit Coordination',
        points: [
          'Hierarchy: Polaris → Catalog (storage config unit: base location, allowed locations, endpoint, path-style, STS role) → Namespace (logical schema like `silver`/`gold`, NOT necessarily an S3 folder) → Table/View.',
          'Internal catalog (owned by Polaris) vs External catalog (federates an external catalog).',
          'Commit coordination: writers submit changes + validity preconditions; if another writer modified the table concurrently, Polaris rejects the commit so the writer refreshes and retries (optimistic concurrency control).',
          'Register existing Iceberg tables without copying data via `CALL polaris.system.register_table(table => ..., metadata_file => ...)` — once registered, write ONLY through Polaris to prevent divergence!',
        ],
      },
      {
        heading: 'RBAC Separation of Concerns & Privileges',
        points: [
          'Catalog owners define what a Catalog Role (`silver_reader`) can do inside their catalog; platform admins assign users (Principals) to Principal Roles (`data_scientist`).',
          'Privileges inherit downwards: grants on a catalog or namespace apply to all objects inside it.',
          'Key privileges: `NAMESPACE_LIST`, `TABLE_LIST`, `TABLE_READ_PROPERTIES`, `TABLE_READ_DATA`, `TABLE_WRITE_DATA`, `TABLE_CREATE`, `CATALOG_MANAGE_CONTENT`, `CATALOG_MANAGE_ACCESS`.',
          'Never use the bootstrapped `root` principal for daily work — only for initial setup of catalogs/roles.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'The 6 Pillars of Data Governance',
        headers: ['Pillar', 'Key Question', 'Typical Tools'],
        rows: [
          ['Access Control', 'Who can read or write what?', 'Polaris RBAC, credential vending, bucket policies'],
          ['Discovery', 'What data exists, and where?', 'Catalog, OpenMetadata, DataHub'],
          ['Lineage', 'Where does this dataset come from?', 'dbt docs, OpenLineage, DataHub'],
          ['Quality', 'Can I trust this data?', 'dbt tests, Great Expectations, Soda'],
          ['Privacy', 'Where is PII & when is it erased?', 'Silver masking, Iceberg deletes + expire_snapshots'],
          ['Ownership', 'Who answers for this dataset?', 'Data contracts, documentation, stewards'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Polaris OAuth2 Token & Table Registration',
        language: 'bash',
        code: `curl -s http://polaris:8181/api/catalog/v1/oauth/tokens \\
  -d grant_type=client_credentials \\
  -d client_id=$CLIENT_ID -d client_secret=$CLIENT_SECRET \\
  -d scope=PRINCIPAL_ROLE:ALL`,
      },
    ],
    examTraps: [
      'Without an STS-compatible service for credential vending, engines need static S3 keys — meaning a user with bucket keys can bypass catalog RBAC and read S3 files directly!',
      'Once an existing Iceberg table is registered in Polaris, NEVER keep writing to it via another catalog — the two metadata pointers will diverge and corrupt/lose commits.',
      'A Polaris Namespace is a logical catalog concept; it does NOT necessarily correspond 1-to-1 to a directory prefix in S3.',
    ],
  },
  {
    chapterId: '10.trino',
    chapterNumber: 10,
    title: 'Trino Distributed SQL Engine',
    tldr: 'Trino (formerly PrestoSQL) is an open-source, Java/JVM-based Massively Parallel Processing (MPP) ANSI SQL query engine with zero storage of its own. Using a Coordinator + Workers + pluggable Connectors architecture, it excels at low-latency interactive analytics, cross-source federated queries, and serving Gold Iceberg tables through Polaris.',
    keyTakeaways: [
      'Trino is NOT a database — it stores NO data of its own and queries external sources in place through Connectors (Iceberg, PostgreSQL, Kafka, Delta, Hive, MongoDB).',
      'Architecture: 1 Coordinator (parses, analyzes, cost-based optimizes, plans stages, schedules tasks, collects results) + N Workers (execute tasks on Splits, read connectors, exchange intermediate rows in memory). Clients ONLY talk to the Coordinator.',
      '3-level addressing: `catalog.schema.table` (e.g. `lakehouse.silver.orders` or `postgres_prod.public.orders`). A Catalog is a configured Connector instance (`.properties` file).',
      'Execution is pipelined in memory between stages (fast interactive latency) — unlike Spark\'s stage-by-stage disk-spillable shuffles.',
      'Default fault tolerance: if a worker crashes, the entire query FAILS and must be re-run. Opt-in Fault-Tolerant Execution (`retry-policy=TASK` or `QUERY`) requires an external exchange manager (e.g. S3) to spool intermediate data.',
      'Trino + Spark are complementary: Spark for heavy batch ETL, ML, streaming & Python/Scala; Trino for fast ad-hoc SQL, BI dashboards, federation, and SQL Silver→Gold transforms (`CTAS`).',
    ],
    coreConcepts: [
      {
        heading: 'Query Execution Pipeline (6 Steps)',
        points: [
          '1. Parse & analyze SQL (tables, columns, types, permissions).',
          '2. Build logical plan + optimize with Cost-Based Optimizer (predicate pushdown, column pruning, partition pruning, join reordering).',
          '3. Split plan into Stages (fragments).',
          '4. Distribute Stages as Tasks across Worker nodes.',
          '5. Tasks process Splits (chunks of data read from source connectors).',
          '6. Intermediate data flows between stages via in-memory Exchanges (network shuffles = main cost of joins/aggregations).',
        ],
      },
      {
        heading: 'Trino on Iceberg & Polaris (Silver → Gold)',
        points: [
          'Configured in `etc/catalog/lakehouse.properties` with `connector.name=iceberg`, `iceberg.catalog.type=rest`, OAuth2 credentials (`PRINCIPAL_ROLE:...`), and `fs.native-s3.enabled=true`.',
          'Supports full Iceberg SQL: ACID `INSERT`/`UPDATE`/`DELETE`/`MERGE`, `CREATE TABLE AS` (CTAS) for Gold star schemas, time travel (`FOR VERSION AS OF`), metadata tables (`"orders$snapshots"`, `"orders$files"`, `"orders$history"`), and maintenance (`ALTER TABLE ... EXECUTE optimize`).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Trino vs Apache Spark',
        headers: ['Criteria', 'Trino', 'Apache Spark'],
        rows: [
          ['Interface', 'ANSI SQL only', 'Scala, Python, R, SQL, Java'],
          ['Execution Model', 'Pipelined in-memory between stages', 'Stage-by-stage; shuffles spill to disk'],
          ['Latency', 'Low (interactive, seconds)', 'Higher (job startup, batch-oriented)'],
          ['Fault Tolerance', 'Query fails by default (opt-in retry via S3)', 'Lost partitions recomputed from lineage'],
          ['Best For', 'Interactive BI, ad-hoc SQL, federation', 'Heavy ETL, ML, streaming, custom code'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Trino Iceberg Metadata, Time Travel & Gold CTAS',
        language: 'sql',
        code: `-- Inspect Iceberg snapshots (note the double quotes + $ syntax in Trino!)
SELECT snapshot_id, committed_at, operation FROM lakehouse.silver."orders$snapshots";

-- Time travel in Trino (uses FOR VERSION AS OF)
SELECT count(*) FROM lakehouse.silver.orders FOR VERSION AS OF 1234567890123456789;

-- Build Gold table with CTAS
CREATE TABLE lakehouse.gold.revenue_by_country AS
SELECT u.country, date_trunc('month', o.order_date) AS month, sum(o.amount) AS revenue
FROM lakehouse.silver.orders o JOIN lakehouse.silver.users u ON u.user_id = o.user_id
GROUP BY 1, 2;`,
      },
    ],
    examTraps: [
      'Syntax difference trap! In Spark SQL, Iceberg metadata tables use `silver.orders.snapshots` and `VERSION AS OF`; in Trino, they use `lakehouse.silver."orders$snapshots"` and `FOR VERSION AS OF`!',
      'Clients NEVER connect directly to Trino Workers — they always submit queries to the Coordinator.',
      'Trino fault-tolerant execution (`retry-policy=TASK`) does NOT work out of the box without configuring an exchange manager (like S3) to spool intermediate stage data.',
    ],
  },
  {
    chapterId: '11.hop',
    chapterNumber: 11,
    title: 'Apache Hop Visual Orchestration',
    tldr: 'Apache Hop (Hop Orchestration Platform) is a metadata-driven, visual data engineering and orchestration platform that separates pipeline design from the execution engine (local, Hop Server, or Spark/Beam). It cleanly distinguishes parallel data-flowing Pipelines (`.hpl`) from sequential control-flow Workflows (`.hwf`).',
    keyTakeaways: [
      'Metadata-driven principle: logic (what to do, saved in Git) is strictly separated from configuration & credentials (where/with what, kept in Environments).',
      'Pipeline (`.hpl`) = DAG of Transforms connected by data-buffering Hops. ALL transforms start together and process rows in PARALLEL.',
      'Workflow (`.hwf`) = sequence of Actions connected by conditional Hops (success / failure / unconditional). Actions run SEQUENTIALLY by default and return true/false exit codes.',
      'Pipeline multi-output hops: Distribute (round-robin: each row goes to 1 downstream transform) vs Copy (each row is sent to ALL downstream transforms). Special transforms like `Filter Rows` route to True/False outputs (used for Quarantine!).',
      'Essential rule: `Group By` and `Merge Join` REQUIRE sorted input — always place a `Sort Rows` transform immediately before them!',
      'Variables (`${S3_ENDPOINT}`, `${PROJECT_HOME}`) change between Environments (dev/test/prod), while Parameters (`${INPUT_PATH}`) change between individual runs.',
    ],
    coreConcepts: [
      {
        heading: 'Core Building Blocks & Tools',
        points: [
          'Transform (in Pipeline): unit of data work — e.g. `CSV File Input`, `Select Values` (= `df.select`), `Filter Rows` (= `df.filter`), `Sort Rows`, `Group By`, `Merge Join`, `Stream Lookup`, `Parquet File Output`.',
          'Action (in Workflow): orchestration task — run a pipeline, run SQL, check file exists, send email, call another workflow.',
          'Project = folder of pipelines, workflows, metadata. Environment = points to a project & sets environment-specific variables/credentials (never commit credentials in pipelines!).',
          'Schema management: every hop carries a typed row layout (field names, types, lengths) — guessed with `Get Fields` or explicitly declared.',
          'Virtual Filesystem (VFS): read/write directly to object storage (`s3://bucket/path`).',
        ],
      },
      {
        heading: 'Apache Hop Tool Suite',
        points: [
          '`hop-gui`: desktop visual designer (build, preview, debug).',
          'Hop Web: browser-based visual designer served from a Docker/Kubernetes container.',
          '`hop-run`: CLI runner for executing pipelines/workflows (e.g., inside a Kubernetes Job or scheduler).',
          '`hop-conf`: CLI to manage projects, environments, and metadata.',
          '`hop-server`: web server executing remotely submitted pipelines/workflows.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Pipeline (.hpl) vs Workflow (.hwf)',
        headers: ['Dimension', 'Pipeline (.hpl)', 'Workflow (.hwf)'],
        rows: [
          ['Purpose', 'Moves and transforms rows (data flow)', 'Orchestrates tasks (control flow)'],
          ['Unit of work', 'Transform', 'Action (returns true/false exit code)'],
          ['Execution order', 'All transforms run in PARALLEL', 'Actions run in SEQUENCE (by default)'],
          ['What a Hop carries', 'Buffered rows (uni-directional DAG, no loops)', 'Execution condition (success / failure / unconditional)'],
        ],
      },
    ],
    examTraps: [
      'Exam classic: Forgetting `Sort Rows` before `Group By` or `Merge Join` in a Hop pipeline produces wrong/incomplete grouping or join results!',
      'Don\'t mix up Distribute vs Copy on a pipeline hop with multiple targets: Distribute splits rows across downstream transforms (each row goes to ONE), Copy duplicates every row to ALL targets.',
      'Variables vs Parameters: Variables vary per Environment (`dev` vs `prod`, e.g., `${S3_ENDPOINT}`); Parameters vary per Run (e.g., `${INPUT_PATH}` or run date).',
    ],
  },
];

export const SUMMARY_BY_CHAPTER = Object.fromEntries(
  CHAPTER_SUMMARIES.map((s) => [s.chapterId, s])
);
