export interface ConceptFlowItem {
  id: string;
  category:
    | 'foundations'
    | 'storage'
    | 'medallion-dbt'
    | 'spark-iceberg'
    | 'polaris-trino'
    | 'hop';
  moduleRef: string;
  concept: string;
  conceptSub: string;
  goalWhy: string;
  consequenceResult: string;
  examScenario: string;
}

export interface LabPipelineItem {
  id: string;
  stepNumber: number;
  labName: string;
  moduleRef: string;
  medallionStage: string;
  surface: 'coral' | 'forest' | 'navy' | 'cream' | 'mint' | 'peach';
  input: string;
  whatToolDoes: string[];
  output: string;
  whenToChoose: string;
}

export interface CodeSnippetDrill {
  id: string;
  tool: 'aws-s3' | 'sql' | 'dbt' | 'pyspark' | 'iceberg' | 'hop';
  toolLabel: string;
  title: string;
  language: string;
  code: string;
  whatItDoes: string;
  whenItRuns: string;
  whatItReturns: string;
  examTrap: string;
}

export const EXAM_SCOPE_SUMMARY = {
  format: [
    '40 questions total (single choice & multiple choice)',
    'Closed book — no notes, no writing code from memory',
    'Scenario-based application: explain WHY we use a concept, not just its definition',
    'Short code-reading snippets: explain what it does, when it runs, what it returns',
  ],
  inScopeTools: ['S3 (aws s3)', 'SQL', 'dbt', 'Spark & PySpark', 'Iceberg SQL', 'Apache Hop'],
  outOfScope: [
    'ALL Kubernetes (Pods, Deployments, Services, Helm, kubectl, minikube, ConfigMaps, Secrets, Jobs, CronJobs)',
    'Kubernetes Storage in Module 03 (PV, PVC, StorageClass, Rook, ObjectBucketClaim)',
    'Lab "Questions", "Exercises", and "Advanced" sections',
    'Shell / CLI commands (kubectl, helm, curl, Linux bash) — EXCEPT aws s3 commands',
  ],
};

export const CONCEPT_FLOWS: ConceptFlowItem[] = [
  // ---- FOUNDATIONS & CLOUD-NATIVE ----
  {
    id: 'cf-4vs-scaling',
    category: 'foundations',
    moduleRef: 'M01 · Intro Big Data',
    concept: 'Horizontal Scaling (Scale-Out) vs. Vertical Scaling',
    conceptSub: 'Adding commodity nodes instead of buying one giant server',
    goalWhy:
      'Handle Big Data (Volume, Velocity, Variety) when a single machine hits CPU, RAM, or disk ceilings and becomes prohibitively expensive.',
    consequenceResult:
      'Near-linear capacity growth & fault tolerance across nodes — BUT introduces distributed complexity: network latency, data shuffling, partial node failures, and eventual consistency.',
    examScenario:
      'If a dataset grows from 50 GB to 50 TB, upgrading RAM on one server (scale-up) hits a physical limit; you must scale out with distributed compute (Spark/Trino) + object storage (S3).',
  },
  {
    id: 'cf-cloud-native',
    category: 'foundations',
    moduleRef: 'M02 · Cloud-Native (NO K8s)',
    concept: 'Containers & Microservices (Cloud-Native)',
    conceptSub: 'Packaging an app + its exact dependencies into an isolated, portable image',
    goalWhy:
      'Eliminate "works on my machine" drift, start services in seconds, and let teams deploy/scale independent services (microservices) separately.',
    consequenceResult:
      'Lightweight isolation sharing the host OS kernel (far faster & denser than VMs), reproducible runs across dev/prod, and independent scaling — remember: Kubernetes objects are OUT of scope.',
    examScenario:
      'A Python data pipeline fails on a colleague’s laptop due to library versions → containerize it (or lock with uv) rather than provisioning a full Virtual Machine.',
  },
  {
    id: 'cf-storage-types',
    category: 'storage',
    moduleRef: 'M03 · Object Storage',
    concept: 'Block vs. File vs. Object Storage',
    conceptSub: 'Choosing the right storage abstraction per workload',
    goalWhy:
      'Match access pattern to storage physics: raw low-latency I/O (Block), shared hierarchical folders (File/NFS), or massive cheap scalable blobs over HTTP (Object/S3).',
    consequenceResult:
      'Block → OS disks & transactional OLTP databases; File → shared POSIX folders/home dirs; Object (S3) → data lakes, backups, analytics Parquet/Iceberg files at petabyte scale.',
    examScenario:
      'Never run a live OLTP PostgreSQL database directly on S3 object storage (no random in-place byte writes); store Bronze/Silver/Gold lakehouse datasets on S3 instead.',
  },
  {
    id: 'cf-object-limits',
    category: 'storage',
    moduleRef: 'M03 · Object Storage',
    concept: 'Object Storage Properties & Analytical Limits',
    conceptSub: 'Flat key namespace, immutable objects, HTTP REST API, decoupled compute/storage',
    goalWhy:
      'Store virtually unlimited raw & processed data cheaply, durably, and independently of compute clusters (scale storage and compute separately).',
    consequenceResult:
      'Objects are IMMUTABLE (no in-place row update/append — must rewrite whole object), "folders" are just key prefixes, listing millions of small files is slow, and there are no multi-file ACID transactions → that is WHY we need Apache Iceberg!',
    examScenario:
      'Updating 1 single row in a 10 GB CSV on S3 requires rewriting the entire object; Iceberg solves this via immutable Parquet files + metadata snapshots.',
  },
  {
    id: 'cf-repl-vs-ec',
    category: 'storage',
    moduleRef: 'M03 · Object Storage',
    concept: 'Replication vs. Erasure Coding (EC)',
    conceptSub: 'Two durability mechanisms in distributed object storage',
    goalWhy:
      'Guarantee data durability even when disks or entire storage nodes fail simultaneously.',
    consequenceResult:
      'Replication (e.g., 3× copies): 200% storage overhead, simple & very fast reads/rebuilds (good for hot/small data). Erasure Coding (e.g., k data + m parity chunks): much lower storage overhead (~1.3–1.5×), higher CPU & network cost on writes/rebuilds (good for large/cold analytical data).',
    examScenario:
      'To cut petabyte cold-archive storage bills in half while tolerating 2 simultaneous node failures → choose Erasure Coding over 3× replication.',
  },
  {
    id: 'cf-parquet-columnar',
    category: 'storage',
    moduleRef: 'M03–M04 · Formats & Analytics',
    concept: 'Row-Oriented (CSV/JSON) vs. Columnar (Parquet)',
    conceptSub: 'Storing values column-by-column in row groups with embedded schema & stats',
    goalWhy:
      'Analytical queries usually aggregate 2–3 columns across millions of rows (e.g., SUM(quantity) by product), not every column of one row.',
    consequenceResult:
      'Parquet enables (1) Column Pruning (read only needed columns), (2) High Compression (similar values together → RLE/Dictionary), (3) Predicate Pushdown (skip whole row groups via min/max stats) → 10–100× faster & smaller than CSV.',
    examScenario:
      'Why convert Bronze CSV to Silver Parquet? Reading 2 columns from a 50-column Parquet file skips 96% of I/O and preserves strict data types.',
  },
  {
    id: 'cf-oltp-olap-duckdb',
    category: 'medallion-dbt',
    moduleRef: 'M04 · SQL Analytics',
    concept: 'OLTP vs. OLAP & Embedded DuckDB',
    conceptSub: 'Transactional row databases vs. analytical columnar engines',
    goalWhy:
      'Separate fast concurrent single-row inserts/updates (OLTP) from heavy multi-million-row aggregations (OLAP) so analytics never slow down production apps.',
    consequenceResult:
      'DuckDB runs in-process (zero server to deploy), executes vectorized columnar SQL directly on local or S3 CSV/Parquet files, and acts as the fast local compute engine behind dbt in our lab.',
    examScenario:
      'Dataset fits on a single node (MBs to tens of GBs) and you want fast ad-hoc SQL on S3 Parquet without spinning up a Spark cluster → DuckDB.',
  },
  {
    id: 'cf-etl-elt-medallion',
    category: 'medallion-dbt',
    moduleRef: 'M05 · ETL/ELT & Medallion',
    concept: 'ETL vs. ELT & Medallion Architecture (Bronze → Silver → Gold)',
    conceptSub: 'Staging raw data first, then progressively refining quality & business shape',
    goalWhy:
      'Avoid losing source truth during transformation, isolate messy raw ingestion from BI consumers, and allow full replay if cleaning rules change.',
    consequenceResult:
      'Bronze = raw immutable source copy (audit/replay); Silver = typed, cleaned, deduplicated, parsed entities (+ Quarantine for invalid rows); Gold = business aggregates or Star Schema ready for BI/dashboards.',
    examScenario:
      'A bug is found in a Silver cleaning rule 2 weeks later → because Bronze is immutable & untouched, you fix the rule and re-run Bronze → Silver without re-fetching source systems.',
  },
  {
    id: 'cf-dbt-role',
    category: 'medallion-dbt',
    moduleRef: 'M05 · dbt Lab',
    concept: 'dbt (Data Build Tool) — SQL-Only "T" in ELT',
    conceptSub: 'Compiles modular Jinja+SQL SELECT models and pushes execution to DuckDB/Warehouse',
    goalWhy:
      'Bring software engineering discipline (Git version control, modularity, automated data tests, DAG lineage, docs) to SQL transformations.',
    consequenceResult:
      'dbt does NOT ingest files and does NOT process data itself — it compiles SQL and delegates execution to DuckDB. `source()` points to raw Bronze; `ref()` automatically builds the execution DAG order.',
    examScenario:
      'If model B uses `{{ ref("stg_orders") }}`, dbt guarantees `stg_orders` runs BEFORE model B without manual orchestration scripts.',
  },
  {
    id: 'cf-dbt-tests-build',
    category: 'medallion-dbt',
    moduleRef: 'M05 · dbt Lab',
    concept: 'dbt Tests (Generic vs. Singular) & `dbt build`',
    conceptSub: 'Automated data quality gates embedded directly in the pipeline',
    goalWhy:
      'Catch broken primary keys, unexpected NULLs, orphan foreign keys, or business-rule violations BEFORE bad data reaches Gold dashboards.',
    consequenceResult:
      'Generic tests (`not_null`, `unique`, `accepted_values`, `relationships`) live in YAML; Singular tests are custom SQL queries that FAIL if they return ≥ 1 row. `dbt build` runs models + tests in DAG order and halts downstream models if an upstream test fails.',
    examScenario:
      'An order references a deleted `user_id` → the `relationships` generic test on `stg_orders.user_id` catches it immediately during `dbt build`.',
  },
  {
    id: 'cf-spark-lazy',
    category: 'spark-iceberg',
    moduleRef: 'M06–M07 · Spark',
    concept: 'Spark Architecture & Lazy Evaluation (Transformations vs. Actions)',
    conceptSub: 'Driver builds logical/physical DAG → Executors process partitions in parallel',
    goalWhy:
      'Optimize an entire chain of operations holistically (Catalyst Optimizer) instead of executing each step blindly and wasting RAM/I/O.',
    consequenceResult:
      'Transformations (`filter`, `select`, `withColumn`, `groupBy`, `join`) return a new DataFrame and execute NOTHING immediately. Only an Action (`show`, `count`, `collect`, `write`) triggers the job — Catalyst pushes filters down to storage first!',
    examScenario:
      'A snippet chains `.read.csv()`, `.filter()`, `.select()` with NO action at the end → NOTHING executes yet and zero bytes are written!',
  },
  {
    id: 'cf-spark-shuffle',
    category: 'spark-iceberg',
    moduleRef: 'M06–M07 · Spark',
    concept: 'Narrow vs. Wide Transformations (Shuffle)',
    conceptSub: 'Partition-local execution vs. cross-node network redistribution',
    goalWhy:
      'Predict and minimize the #1 performance bottleneck in distributed Spark jobs: network I/O and disk spill during Shuffles.',
    consequenceResult:
      'Narrow (`filter`, `select`, `withColumn`, `map`): each output partition depends on 1 input partition → pipelined in memory, ultra-fast. Wide (`groupBy`, `join`, `distinct`, `orderBy`, `repartition`): triggers a Shuffle across executors → creates a new Stage boundary.',
    examScenario:
      'Filtering early BEFORE a `groupBy` or `join` shrinks the shuffled data; broadcasting a tiny `users` table (50 rows) avoids shuffling the giant `orders` table.',
  },
  {
    id: 'cf-spark-s3a',
    category: 'spark-iceberg',
    moduleRef: 'M07 · PySpark Silver Lab',
    concept: 'Spark S3A Connector & Temporary STS Credentials',
    conceptSub: '`S3AFileSystem` + `TemporaryAWSCredentialsProvider` + `path.style.access`',
    goalWhy:
      'Let distributed Spark executors read/write S3-compatible object storage (Onyxia / Ceph / MinIO) using short-lived session tokens.',
    consequenceResult:
      'Without `TemporaryAWSCredentialsProvider`, Spark ignores `AWS_SESSION_TOKEN` and fails with `AccessDenied`. Setting `multiLine=True` on CSV reads prevents 2-line quoted `address` fields from breaking into corrupted rows.',
    examScenario:
      'In the Silver lab, reading `users.csv` without `multiLine=True` splits every user’s 2-line address across two broken rows!',
  },
  {
    id: 'cf-iceberg-tree',
    category: 'spark-iceberg',
    moduleRef: 'M08 · Apache Iceberg',
    concept: 'Apache Iceberg Open Table Format & Metadata Tree',
    conceptSub: '`vN.metadata.json` → Manifest List (`snap-*.avro`) → Manifest File (`*-m0.avro`) → Parquet Data Files',
    goalWhy:
      'Bring warehouse-grade ACID transactions, schema safety, and fast file pruning to cheap immutable object storage (S3) without vendor lock-in.',
    consequenceResult:
      'Every write creates new immutable Parquet files + a new Snapshot, then atomically swaps the catalog metadata pointer. Readers never see half-written files, engines skip irrelevant files via manifest min/max bounds (no expensive S3 `LIST` calls!), and multiple engines (Spark, Trino, DuckDB) share the exact same table.',
    examScenario:
      'Plain Parquet directory breaks if a Spark job crashes mid-overwrite (corrupted partial files); Iceberg simply keeps pointing to the previous clean snapshot.',
  },
  {
    id: 'cf-iceberg-features',
    category: 'spark-iceberg',
    moduleRef: 'M08 · Apache Iceberg',
    concept: 'Iceberg Time Travel, Hidden Partitioning & Schema Evolution',
    conceptSub: 'Querying historical snapshots, column-ID schemas, and transparent partition pruning',
    goalWhy:
      'Audit/reproduce past reports, evolve schemas safely as business requirements change, and prune partitions without forcing analysts to remember partition columns.',
    consequenceResult:
      'Time travel (`VERSION AS OF` / `TIMESTAMP AS OF`) reads old snapshots instantaneously; schema evolution (add/rename/drop/widen) updates metadata column IDs WITHOUT rewriting Parquet files; hidden partitioning derives partitions (e.g. `days(ordered_at)`) automatically from timestamp filters.',
    examScenario:
      'An accidental `DELETE` wipes rows in `silver.orders` → query the previous snapshot ID from `"orders$snapshots"` or roll back immediately.',
  },
  {
    id: 'cf-polaris-catalog',
    category: 'polaris-trino',
    moduleRef: 'M09 · Apache Polaris',
    concept: 'Iceberg REST Catalog (Apache Polaris) vs. Hadoop Catalog',
    conceptSub: 'Centralized open REST catalog service replacing folder-based Hadoop catalogs',
    goalWhy:
      'Enable multi-engine interoperability (Spark writes Silver → Trino reads Silver & writes Gold) with atomic commits and centralized governance.',
    consequenceResult:
      'Spark’s `hadoop` catalog is just a bucket directory — Trino CANNOT read it and concurrent writes risk corruption. Polaris exposes the standard Iceberg REST API, lets you register existing tables WITHOUT copying Parquet data, and decouples catalog names (`lakehouse` in Trino vs `polaris` in Spark).',
    examScenario:
      'Why couldn’t Trino query the Silver Iceberg tables right after the Spark lab? Because Spark wrote them to a `hadoop` catalog; registering them in Polaris exposes them to Trino.',
  },
  {
    id: 'cf-polaris-rbac',
    category: 'polaris-trino',
    moduleRef: 'M09 · Apache Polaris',
    concept: 'Polaris RBAC Chain & Enforcement Boundary',
    conceptSub: 'Principal → Principal Role → Catalog Role → Privileges (`dev` vs `analyst`)',
    goalWhy:
      'Enforce least-privilege governance so engineers (`dev`) can create/modify tables while analysts (`analyst`) have strictly read-only access.',
    consequenceResult:
      '`dev` → `data_engineer` → `catalog_contributor` (`CATALOG_MANAGE_*`); `analyst` → `data_analyst` → `catalog_reader` (`TABLE_READ_DATA`). CRITICAL LIMIT: without credential vending (unsupported on Onyxia Ceph RGW), Polaris blocks `analyst` at the catalog API, NOT if the user directly runs `aws s3` with their own S3 keys!',
    examScenario:
      'An `analyst` gets `Forbidden` running `CREATE TABLE` via Polaris, yet can still `aws s3 ls` the bucket — why? Because Polaris governs the catalog API, while S3 access used static S3A keys instead of vended credentials.',
  },
  {
    id: 'cf-trino-engine',
    category: 'polaris-trino',
    moduleRef: 'M10 · Trino',
    concept: 'Trino Distributed SQL Engine (Storage-Agnostic MPP)',
    conceptSub: 'Coordinator (parses/plans) + Workers (pipelined in-memory execution) · `catalog.schema.table`',
    goalWhy:
      'Run fast interactive BI/SQL analytics and federated joins across multiple data sources (Iceberg via Polaris, Postgres, Kafka, S3) without storing or moving data.',
    consequenceResult:
      'Trino owns NO storage — it connects via connectors (`lakehouse.silver.orders`). Unlike Spark’s disk-checkpointed batch fault tolerance, Trino streams stages in memory for low-latency SQL. In Python `trino`, `execute()` is lazy — you MUST call `fetchall()` for statements (even `CREATE TABLE`) to complete!',
    examScenario:
      'Choose Trino for fast interactive SQL / BI dashboards / multi-source federated SQL; choose Spark for complex Python/ML transformations or massive fault-tolerant batch ETL.',
  },
  {
    id: 'cf-star-schema',
    category: 'polaris-trino',
    moduleRef: 'M10 · Star Schema Lab',
    concept: 'Star Schema (`fact_orders` + `dim_*`) vs. Pre-Aggregated Gold Tables',
    conceptSub: 'Event-grain Fact table surrounded by descriptive Dimension tables',
    goalWhy:
      'Answer ANY new business question by joining one clean Fact table to the needed Dimensions instead of building a brand-new Gold table for every single KPI.',
    consequenceResult:
      'Grain decided first (1 row = 1 order). Dimensions (`dim_user`, `dim_product`, `dim_date`) use surrogate keys (`row_number()`, `YYYYMMDD`) and exclude unnecessary PII (`email`, `street`). Fact uses `LEFT JOIN` lookups so orphan orders stay with `NULL` key (never silently dropped!) and keeps `order_id` as a **degenerate dimension**.',
    examScenario:
      'Why use `LEFT JOIN` instead of `INNER JOIN` when populating `fact_orders`? An `INNER JOIN` silently drops orders whose user/product lookup fails, corrupting total revenue/order counts!',
  },
  {
    id: 'cf-hop-pipelines-workflows',
    category: 'hop',
    moduleRef: 'M11 · Apache Hop',
    concept: 'Apache Hop — Pipelines (`.hpl`) vs. Workflows (`.hwf`)',
    conceptSub: 'Visual low-code ETL: parallel row-streaming transforms vs. sequential orchestration',
    goalWhy:
      'Build maintainable, visual data transformations and orchestrate multi-step jobs (run users first, then orders, send alerts on failure) without writing Spark boilerplate.',
    consequenceResult:
      'In a **Pipeline (`.hpl`)**, ALL transforms start simultaneously and stream rows in parallel through hops (data flow). In a **Workflow (`.hwf`)**, actions execute sequentially one after another based on success/failure (control flow).',
    examScenario:
      'Why must `silver-users.hpl` run BEFORE `silver-orders.hpl`? Because `silver-orders` validates `user_id` against the Silver users Parquet output — you sequence them inside a **Workflow (`.hwf`)**!',
  },
  {
    id: 'cf-hop-vars-quarantine',
    category: 'hop',
    moduleRef: 'M11 · Apache Hop Lab',
    concept: 'Hop Variables vs. Parameters & Quarantine Pattern',
    conceptSub: 'Environment config (`${LAB_BUCKET_NAME}`) vs. run config (`${DATA_ROOT}`) + TRUE/FALSE split',
    goalWhy:
      'Keep pipelines portable across dev/prod environments (no hardcoded bucket names or credentials) and isolate invalid records without crashing the whole pipeline.',
    consequenceResult:
      'Variables live in the Environment JSON (`hop-project-env.json`, e.g., `AWS_S3_ENDPOINT`); Parameters live on the Pipeline (`DATA_ROOT = onyxia://${LAB_BUCKET_NAME}`). `Filter rows` sends valid rows (TRUE hop) to Silver Parquet and invalid rows (FALSE hop) to `${DATA_ROOT}/quarantine/users` ("Do not create file at start" avoids empty files!).',
    examScenario:
      'Why choose `Text file input` over `CSV File Input` in Hop? Because `address` contains a newline inside quotes and `Text file input` supports `"Allow breaks in enclosed fields"`.',
  },
];

export const LAB_PIPELINE_ITEMS: LabPipelineItem[] = [
  {
    id: 'lab-uv-s3',
    stepNumber: 1,
    labName: 'uv & S3 Object Storage',
    moduleRef: 'Module 03',
    medallionStage: 'Raw → Bronze (S3)',
    surface: 'coral',
    input: 'Local Python project (`pyproject.toml` + `uv.lock`) & dataset generator CLI (`dataset-users`, `dataset-orders`)',
    whatToolDoes: [
      '`uv` manages reproducible Python virtual environments & locked dependencies (`uv add`, `uv run`).',
      'Generates raw synthetic datasets `users.csv` (50 users, 2-line quoted addresses) and `orders.csv` (5,000 orders).',
      '`aws s3 cp` (or parallel `s5cmd cp`) uploads raw CSV files to S3 object storage (`--profile default`); `aws s3api` inspects object metadata/versioning.',
    ],
    output: 'Immutable raw files in Bronze layer: `s3://<bucket>/bronze/users.csv` & `s3://<bucket>/bronze/orders.csv`.',
    whenToChoose: 'Use `aws s3` for standard object CLI ops, `s5cmd` for massive parallel transfers, and `aws s3api` for bucket/object metadata API calls.',
  },
  {
    id: 'lab-dbt',
    stepNumber: 2,
    labName: 'dbt + DuckDB',
    moduleRef: 'Module 05',
    medallionStage: 'Bronze → Silver (SQL ELT)',
    surface: 'forest',
    input: 'S3 Bronze CSVs (`bronze/users.csv`, `bronze/orders.csv`) declared as dbt `source()` (read-only; Bronze stays untouched).',
    whatToolDoes: [
      'dbt compiles Jinja + SQL models (`stg_users`, `stg_orders`) and sends SQL execution to embedded DuckDB.',
      'Casts types, trims/normalizes strings, parses addresses, deduplicates rows, and tracks lineage via `{{ ref(...) }}`.',
      'Runs generic YAML tests (`not_null`, `unique`, `accepted_values`, `relationships`) + singular SQL tests via `dbt build`.',
    ],
    output: 'Cleaned, typed, tested Silver models (`stg_users`, `stg_orders`) materialized in DuckDB / Silver Parquet.',
    whenToChoose: 'Best when transformations are pure SQL, data fits single-node DuckDB (or a cloud warehouse), and you want built-in DAG lineage + data tests.',
  },
  {
    id: 'lab-pyspark-silver',
    stepNumber: 3,
    labName: 'PySpark Silver + Iceberg',
    moduleRef: 'Modules 07 & 08',
    medallionStage: 'Bronze → Silver (Distributed + Iceberg)',
    surface: 'navy',
    input: 'S3 Bronze CSVs read via Spark S3A connector (`TemporaryAWSCredentialsProvider`, `multiLine=True` for 2-line addresses).',
    whatToolDoes: [
      'Builds the exact same Silver cleaning logic as dbt using PySpark DataFrame API & Spark SQL (lazy DAG + Catalyst).',
      'Writes Silver twice to compare: plain Parquet directory AND managed **Apache Iceberg tables** (`stg_orders.writeTo("lab.silver.orders")`).',
      'Inspects Iceberg metadata tree (`v1.metadata.json`, `snap-*.avro`, `*-m0.avro`), schema evolution, and time travel.',
    ],
    output: 'Silver Iceberg tables (`lab.silver.users`, `lab.silver.orders`) in a `hadoop` catalog at `s3a://<bucket>/warehouse/silver/`.',
    whenToChoose: 'Best for distributed large-scale ETL, complex Python/ML logic, or writing ACID Iceberg tables at scale.',
  },
  {
    id: 'lab-polaris',
    stepNumber: 4,
    labName: 'Apache Polaris REST Catalog',
    moduleRef: 'Module 09',
    medallionStage: 'Governance & Multi-Engine Catalog',
    surface: 'cream',
    input: 'Existing Iceberg metadata files in `s3://<bucket>/warehouse/silver/` created by Spark’s `hadoop` catalog.',
    whatToolDoes: [
      'Registers existing Iceberg tables in Polaris REST Catalog via Spark **without copying any Parquet data**.',
      'Enforces RBAC chain (`Principal → Principal Role → Catalog Role → Privileges`): `dev` (`data_engineer` / `catalog_contributor`) vs `analyst` (`data_analyst` / `catalog_reader`).',
      'Exposes the governed Silver tables over the open Iceberg REST API so Trino (which cannot read `hadoop` catalogs!) can query them.',
    ],
    output: 'Governed Iceberg tables registered under Polaris catalog `<client-id>` with OAuth2 client-credentials & RBAC separation.',
    whenToChoose: 'Essential whenever multiple engines (Spark + Trino + DuckDB) share Iceberg tables or need centralized RBAC metadata governance.',
  },
  {
    id: 'lab-trino-gold',
    stepNumber: 5,
    labName: 'Trino Gold & Star Schema',
    moduleRef: 'Module 10',
    medallionStage: 'Silver → Gold (Analytics & Star Schema)',
    surface: 'mint',
    input: 'Governed Silver Iceberg tables (`lakehouse.silver.users`, `lakehouse.silver.orders`) discovered through Polaris.',
    whatToolDoes: [
      'Connects from Python (`trino` client — lazy `execute()`, must call `fetchall()`), explores `catalog.schema.table` & `"orders$snapshots"`, inspects `EXPLAIN ANALYZE`.',
      'First builds pre-aggregated Gold tables via `CREATE TABLE AS SELECT` (CTAS).',
      'Then models a **Star Schema**: `dim_user` (surrogate key, drops PII), `dim_product`, `dim_date` (`UNNEST(sequence(...))`), and `fact_orders` (1 row/order, `LEFT JOIN` lookups, degenerate dim `order_id`).',
    ],
    output: 'Gold Iceberg Star Schema tables in `lakehouse.gold.*` (`fact_orders`, `dim_user`, `dim_product`, `dim_date`) ready for flexible BI slicing.',
    whenToChoose: 'Best for fast interactive SQL analytics, ad-hoc BI queries, and federated SQL across heterogeneous catalogs without moving data.',
  },
  {
    id: 'lab-hop',
    stepNumber: 6,
    labName: 'Apache Hop Visual ETL',
    moduleRef: 'Module 11',
    medallionStage: 'Bronze → Silver + Quarantine (GUI ETL)',
    surface: 'peach',
    input: 'S3 Bronze CSVs accessed through Hop VFS S3 connection (`onyxia://${LAB_BUCKET_NAME}/bronze/*.csv`).',
    whatToolDoes: [
      'Builds `silver-users.hpl` visually: `Text file input` (allows multiline quoted address) → `String operations` (trim/case) → `Select values` (rename) → `Regex evaluation` (4 capture groups) → `Filter rows`.',
      'Splits stream on `Filter rows`: valid rows (TRUE) → `Parquet file output` (`silver/hop/users`); invalid rows (FALSE) → `Text file output` (`quarantine/users`).',
      'Runs `silver-orders.hpl` after users to also validate referential integrity against Silver users (like dbt `relationships`).',
    ],
    output: 'Cleaned Silver Parquet (`silver/hop/users`, `silver/hop/orders`) + isolated invalid records in `quarantine/users`.',
    whenToChoose: 'Best when teams prefer visual, low-code GUI pipelines & workflows with built-in branching/quarantine and portable env variables.',
  },
];

export const CODE_SNIPPET_DRILLS: CodeSnippetDrill[] = [
  {
    id: 'snip-aws-s3',
    tool: 'aws-s3',
    toolLabel: 'S3 (aws s3 / s3api)',
    title: 'Inspecting, Copying & Checking Object Metadata on S3',
    language: 'bash',
    code: `aws s3 --profile default ls "s3://$LAB_BUCKET_NAME/bronze/"
aws s3 --profile default cp users.csv "s3://$LAB_BUCKET_NAME/bronze/users.csv"
aws s3api --profile default head-object \\
  --bucket "$LAB_BUCKET_NAME" --key "bronze/users.csv"`,
    whatItDoes:
      '1) Lists objects under the `bronze/` key prefix; 2) Uploads local `users.csv` as an immutable S3 object; 3) Fetches only the object’s metadata (size, ETag, ContentType, LastModified) via `s3api` without downloading the file body.',
    whenItRuns:
      'Immediately when executed in CLI (imperative). `--profile default` ensures Onyxia’s up-to-date temporary credentials are used instead of stale env vars.',
    whatItReturns:
      '`ls` prints object timestamps/sizes/names; `cp` prints upload confirmation; `head-object` returns a JSON metadata dictionary (zero file payload downloaded).',
    examTrap:
      '`aws s3` is for high-level file ops (`ls`, `cp`, `mv`, `rm`, `sync`); `aws s3api` is required for API-level metadata/versioning/policy ops (`head-object`, `list-object-versions`).',
  },
  {
    id: 'snip-dbt',
    tool: 'dbt',
    toolLabel: 'dbt (SQL + Jinja)',
    title: 'Staging Model with `source()` & Downstream Model with `ref()`',
    language: 'sql',
    code: `-- models/silver/stg_orders.sql
SELECT
  TRIM(uuid)               AS order_id,
  TRIM(user_uuid)          AS user_id,
  CAST(date AS TIMESTAMP)  AS ordered_at,
  CAST(quantity AS INT)    AS quantity,
  LOWER(TRIM(product))     AS product
FROM {{ source('bronze', 'orders') }}
WHERE uuid IS NOT NULL`,
    whatItDoes:
      'Defines a Silver staging model (`stg_orders`) that reads raw Bronze `orders` via `source()`, cleans strings, casts types, and drops NULL IDs — WITHOUT modifying the raw Bronze CSV on S3.',
    whenItRuns:
      'When you execute `dbt run` or `dbt build`. dbt compiles the Jinja `{{ source(...) }}` into DuckDB SQL (`read_csv(...)`) and delegates execution to DuckDB.',
    whatItReturns:
      'Creates/replaces the `stg_orders` table or view in the Silver schema. Any downstream model calling `{{ ref("stg_orders") }}` is automatically scheduled AFTER this model in the DAG.',
    examTrap:
      'A singular dbt test (`tests/*.sql`) PASSES when it returns **0 rows** and FAILS when it returns ≥ 1 row (each returned row is a failing record!).',
  },
  {
    id: 'snip-pyspark',
    tool: 'pyspark',
    toolLabel: 'Spark & PySpark',
    title: 'Lazy DataFrame Cleaning + Iceberg Write',
    language: 'python',
    code: `raw_users = (
    spark.read
    .option("header", True)
    .option("multiLine", True)
    .csv(f"s3a://{BUCKET}/bronze/users.csv")
)
stg_users = (
    raw_users
    .withColumn("email", F.lower(F.trim("mail")))
    .filter(F.col("uuid").isNotNull())
)
# Nothing has executed yet!
stg_users.writeTo("lab.silver.users").createOrReplace()`,
    whatItDoes:
      'Reads Bronze `users.csv` from S3 (keeping 2-line quoted addresses intact via `multiLine=True`), normalizes `email`, filters null IDs, and writes the result as an ACID Iceberg table.',
    whenItRuns:
      '`read.csv`, `withColumn`, and `filter` are LAZY transformations (only build the logical plan). Execution starts ONLY at `.createOrReplace()` (the Action)!',
    whatItReturns:
      'Creates Parquet data files + Iceberg metadata (`v1.metadata.json`, manifest list, manifest) under `s3a://<bucket>/warehouse/silver/users/`.',
    examTrap:
      'If `.createOrReplace()` (or `.show()`/`.count()`) is missing, Spark does ZERO work! Also: `filter` & `withColumn` are **narrow** transformations (no shuffle).',
  },
  {
    id: 'snip-iceberg',
    tool: 'iceberg',
    toolLabel: 'Iceberg SQL',
    title: 'Metadata Table Inspection & Time Travel Query',
    language: 'sql',
    code: `-- 1. Inspect snapshot history (note double quotes in Trino!)
SELECT snapshot_id, committed_at, operation
FROM lakehouse.silver."orders$snapshots"
ORDER BY committed_at;

-- 2. Query table state at a previous snapshot
SELECT count(*) FROM lakehouse.silver.orders
FOR VERSION AS OF 3142678218950516150;`,
    whatItDoes:
      'Query 1 reads the hidden Iceberg `$snapshots` metadata table to list every atomic commit; Query 2 time-travels to read the exact row count that existed at an older snapshot.',
    whenItRuns:
      'At query time — reads only metadata Avro/JSON files for Query 1 (instant, zero Parquet scan!) and reads the older snapshot’s immutable Parquet files for Query 2.',
    whatItReturns:
      'Query 1 returns one row per commit (`append`, `overwrite`, `delete`); Query 2 returns the historical count as of that exact snapshot — unaffected by later inserts/deletes.',
    examTrap:
      'Old snapshots remain queryable ONLY until snapshot expiration (`expire_snapshots`) cleans up unreferenced files.',
  },
  {
    id: 'snip-sql-trino',
    tool: 'sql',
    toolLabel: 'SQL (Trino Star Schema)',
    title: 'Building `fact_orders` with Surrogate Key Lookups',
    language: 'sql',
    code: `CREATE TABLE lakehouse.gold.fact_orders AS
SELECT
  o.order_id,
  u.user_key,
  p.product_key,
  CAST(date_format(o.ordered_at, '%Y%m%d') AS integer) AS date_key,
  o.ordered_at,
  o.quantity
FROM lakehouse.silver.orders AS o
LEFT JOIN lakehouse.gold.dim_user    AS u ON u.user_id = o.user_id
LEFT JOIN lakehouse.gold.dim_product AS p ON p.product = o.product;`,
    whatItDoes:
      'Materializes the Gold fact table at order grain (1 row = 1 order), replacing natural keys with integer surrogate keys (`user_key`, `product_key`, `date_key`) while keeping `order_id` (degenerate dimension) and measure `quantity`.',
    whenItRuns:
      'In Trino Python client (`cur.execute(...)`), it is ONLY guaranteed to finish once `cur.fetchall()` returns! Dimensions (`dim_user`, `dim_product`, `dim_date`) MUST be built first.',
    whatItReturns:
      'Creates `lakehouse.gold.fact_orders` with the exact same row count as `silver.orders` (5,000 rows). Any unmatched user/product gets `NULL` for its key instead of vanishing.',
    examTrap:
      'Why `LEFT JOIN` instead of `INNER JOIN`? To prevent silently dropping orders with missing dimension matches! And `order_id` is a **degenerate dimension**.',
  },
  {
    id: 'snip-hop',
    tool: 'hop',
    toolLabel: 'Apache Hop (Pipeline)',
    title: 'Users Silver Pipeline (`silver-users.hpl`) Transform Flow',
    language: 'text',
    code: `[Text file input]  (\${DATA_ROOT}/bronze/users.csv, Allow breaks in enclosed fields)
        │
        ▼
[String operations] (trim both; sex -> UPPER; mail -> lower)
        │
        ▼
[Select values]     (rename uuid -> user_id, mail -> email)
        │
        ▼
[Regex evaluation]  (address -> street, city [optional], state, zip_code)
        │
        ▼
[Filter rows]       (user_id IS NOT NULL AND email CONTAINS '@')
   ├── TRUE  ──▶ [Parquet file output]  (\${DATA_ROOT}/silver/hop/users)
   └── FALSE ──▶ [Text file output]     (\${DATA_ROOT}/quarantine/users)`,
    whatItDoes:
      'Streams Bronze CSV rows through parallel transforms in a Hop Pipeline (`.hpl`), cleans/renames columns, extracts address components via regex (handling city-less military `DPO`/`APO` addresses), and routes valid vs invalid rows.',
    whenItRuns:
      'All transforms start simultaneously when the pipeline runs; rows stream concurrently along hops. Must run BEFORE `silver-orders.hpl` (sequenced via a Workflow `.hwf`).',
    whatItReturns:
      'Valid rows land in `${DATA_ROOT}/silver/hop/users*.parquet` (50 users, 44 with city); bad rows are isolated in `${DATA_ROOT}/quarantine/users` (no empty file created if 0 errors).',
    examTrap:
      '`${DATA_ROOT}` is a pipeline **Parameter** (per-run), while `${LAB_BUCKET_NAME}` & `${AWS_S3_ENDPOINT}` are environment **Variables** (per-environment).',
  },
];
