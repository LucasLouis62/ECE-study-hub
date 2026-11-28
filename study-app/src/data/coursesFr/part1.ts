// Static French translations for Syllabus + Modules 01, 02, 03
export const COURSES_FR_PART1: Record<string, { title: string; content: string }> = {
  README: {
    title: 'Syllabus Big Data Framework - ECE 2026 Automne',
    content: `# Syllabus Big Data Framework - ECE 2026 Automne

## Introduction

Ce cours présente l'architecture Big Data cloud-native moderne entièrement construite sur Kubernetes. Les étudiants acquièrent une expérience pratique de bout en bout des systèmes distribués, du stockage et traitement de données cloud-native, de l'architecture Medallion Data Lakehouse, des pipelines ETL/ELT, des moteurs de calcul et de la gouvernance des données.

## Modules

### Module 1 : Fondamentaux du Big Data

Cours :

- Concepts des systèmes distribués
- Changement de paradigme cloud-native
- Plan de contrôle Kubernetes, Pods, Deployments, Services et ConfigMaps

Lab :

- Mettre en place un cluster distribué local avec minikube
- Exécuter les commandes \`kubectl\` fondamentales
- Déployer une application de test conteneurisée
- Exposer une application via un Service Kubernetes

### Module 2 : Conteneurisation et Kubernetes

Cours :

- Concepts des systèmes distribués
- Changement de paradigme cloud-native
- Plan de contrôle Kubernetes, Pods, Deployments, Services et ConfigMaps

Lab :

- Mettre en place un cluster distribué local avec minikube
- Exécuter les commandes \`kubectl\` fondamentales
- Déployer une application de test conteneurisée
- Exposer une application via un Service Kubernetes

### Module 3 : Essentiels du stockage Cloud & Stockage Objet Ceph

Cours :

- Paradigmes de stockage Bloc vs Fichier vs Objet
- Architecture Ceph
- RADOS Gateway (RGW) et compatibilité API S3

Lab :

- Provisionner des buckets compatibles S3 sur Ceph RGW
- Configurer les clés d'accès
- Vérifier les opérations CRUD sur le endpoint

### Module 4 : Analytique SQL

Cours :

- Architectures Data Warehouse, Data Lake et Data Lakehouse
- OLTP vs OLAP, stockage orienté lignes vs colonnes
- Modélisation dimensionnelle et SQL analytique
- Parquet et DuckDB

Lab :

- Requêter des datasets CSV sur S3 avec DuckDB
- Écrire des agrégations, jointures, fonctions fenêtres et pivots
- Exporter vers du Parquet partitionné et comparer avec le CSV
- Exécuter DuckDB depuis Python

### Module 5 : Architecture Medallion & Flux ETL/ELT (dbt)

Cours :

- ETL vs ELT
- Architecture Medallion (Bronze, Silver, Gold)
- Idempotence, traitement incrémental et qualité des données
- Analytics engineering avec dbt

Lab :

- Configurer un projet dbt sur DuckDB
- Déclarer les fichiers CSV S3 comme sources Bronze
- Construire des modèles Silver nettoyés
- Ajouter des tests de données et corriger les échecs
- Exporter la couche Silver en Parquet

### Module 6 : Introduction à Spark

Cours :

- Architecture Spark : driver, executors, cluster managers
- RDDs, DataFrames et Datasets
- Évaluation paresseuse (lazy evaluation), DAG et stages
- Transformations narrow vs wide et shuffles

Lab :

- Construire et partitionner des RDDs depuis les datasets Bronze
- Observer l'évaluation paresseuse dans la Spark UI
- Comparer \`reduceByKey\` et \`groupByKey\`
- Dédupliquer et joindre des RDDs clé-valeur

### Module 7 : Spark SQL & DataFrames

Cours :

- Limites des RDDs et avantages des DataFrames
- Optimiseur Catalyst
- Gestion de schéma : inféré vs explicite
- Fonctionnement interne de PySpark, UDFs et tuning

Lab :

- Lire les CSV Bronze depuis S3 avec PySpark
- Construire la couche Silver avec l'API DataFrame et Spark SQL
- Écrire la couche Silver en Parquet et en tables Iceberg
- Comparer les résultats avec le lab dbt

### Module 8 : Introduction à Apache Iceberg

Cours :

- Format de table Iceberg et hiérarchie des métadonnées
- Partitionnement et partitionnement caché (hidden partitioning)
- Évolution de schéma, time travel et opérations ligne par ligne
- Maintenance de table

Lab :

- Inspecter les fichiers et métadonnées d'une table Iceberg
- Ajouter des données et explorer les snapshots
- Interroger des versions précédentes avec le time travel
- Faire évoluer le schéma
- Comparer Iceberg avec un simple répertoire Parquet

### Module 9 : Apache Polaris

Cours :

- Catalogue REST Iceberg et APIs Polaris
- Catalogues, namespaces, principals et rôles
- RBAC et credential vending
- Piliers de la gouvernance des données

Lab :

- Connecter Spark à Polaris via l'API REST
- Enregistrer une table Iceberg existante dans Polaris
- Créer et modifier des tables en tant que principal \`dev\`
- Vérifier l'accès en lecture seule en tant que principal \`analyst\`

### Module 10 : Trino

Cours :

- Architecture Trino : coordinator, workers, connecteurs
- Trino vs Spark
- Exécution de requêtes et tolérance aux pannes
- Trino sur Iceberg via Polaris

Lab :

- Interroger la couche Silver depuis Python via Polaris
- Inspecter les métadonnées Iceberg et les plans de requête
- Construire et valider les tables Gold avec CTAS
- Modéliser la couche Gold en schéma en étoile

### Module 11 : Apache Hop

Cours :

- Concepts Hop : transforms, actions, hops
- Pipelines vs workflows
- Projets, environnements et variables
- Outils Hop et transforms essentiels

Lab :

- Lancer Hop Web dans Docker et créer un projet
- Construire visuellement le pipeline Silver users
- Router les lignes invalides vers un fichier de quarantaine
- Exécuter le pipeline Silver orders fourni

### Module 12 : Apache Hop avancé

Cours :

- Gestion d'erreurs et quarantaine
- Workflows et orchestration
- Variables, paramètres et configurations d'exécution
- Exécution et tuning des jobs Hop

Lab :

- Construire la table Gold avec un pipeline Hop
- Enchaîner les pipelines dans un workflow
- Mettre en quarantaine les commandes d'utilisateurs inconnus
- Exécuter le workflow sur S3 en tant que Job Kubernetes
- Vérifier l'idempotence lors d'une réexécution

### Module 13 : Migration Cloud

Cours :

- On-premise vs Cloud
- Modèles de services Cloud (IaaS, PaaS, SaaS)
- Stratégies de migration (les 7 R)`,
  },

  '01.introduction-to-big-data/README': {
    title: 'Introduction au Big Data',
    content: `# Introduction au Big Data

La donnée est le fondement de l'innovation dans les entreprises modernes. Les organisations génèrent des données en continu — depuis les applications, les capteurs, les interactions utilisateurs et les systèmes externes. Le défi n'est pas seulement de stocker, mais de concevoir des architectures scalables et résilientes capables d'ingérer, traiter et exposer la donnée en temps réel comme en batch.

Les plateformes de données actuelles reposent sur les **principes cloud-native** : conteneurisation, orchestration Kubernetes et microservices composables. Plutôt que des entrepôts de données monolithiques ou des clusters on-premise rigides, les organisations modernes déploient des systèmes distribués sur Kubernetes combinant streaming temps réel (Kafka), calcul distribué (Spark), stockage cloud (stockage objet) et moteurs de requêtes SQL fédérés (Trino).

L'**architecture Medallion Data Lakehouse** unifie la flexibilité des Data Lakes (stockage de données brutes et hétérogènes) avec la gouvernance et la performance des Data Warehouses (données curées prêtes pour le métier), le tout adossé à un stockage cloud-native et à des formats de table ouverts (Apache Iceberg, Delta Lake).

## Histoire de la donnée

**Années 70 – 2000 : SGBDR (RDBMS)**

- Données créées et utilisées uniquement par des profils techniques (via des langages de programmation)
- Non lisibles directement par l'humain
- Fortement typées => **données structurées**

**2000 – 2005 : Essor d'Internet**

- Accès généralisé à la donnée
- Données lisibles => **données semi-structurées** (HTML) et **données non structurées** (texte, images, son)
- Début du NoSQL

**2005 – aujourd'hui : Réseaux sociaux**, vision client 360

- Explosion du volume de données
- Données créées et consommées par tout le monde
- Fin de la loi de Moore

## Qui a besoin du Big Data ?

- Pas seulement les GAFAM
- Toutes les entreprises « classiques » (dont la donnée n'est pas le cœur historique du métier) :
  - Extraire de la valeur de leurs données
  - Construire des « Data Lakes » : rassembler les données de toute l'entreprise (+ sources externes)

## Systèmes d'Information (SI)

Qu'est-ce qu'un Système d'Information (SI) ?

- Collecter la donnée
- La traiter
- La stocker
- La distribuer

## Systèmes distribués

Un système distribué est un groupe d'ordinateurs qui apparaît comme un système unique et cohérent pour l'utilisateur final.

- **Avantages :**
  - Scalabilité
  - Disponibilité
  - Flexibilité

- **Inconvénients :**
  - Plus difficile à concevoir (architecturer)
  - Plus difficile à utiliser
  - Plus difficile à maintenir

## Le théorème CAP

- **Cohérence (Consistency)** : pour une requête donnée, tous les nœuds retournent la valeur la plus récente ou une erreur
- **Disponibilité (Availability)** : chaque requête reçoit une réponse rapide, sans garantie qu'il s'agisse de la valeur la plus récente
- **Tolérance au partitionnement (Partition tolerance)** : le système continue de fonctionner même si certains nœuds sont déconnectés
- Aucun système de stockage ne peut garantir plus de **2 de ces 3 propriétés** en même temps
- [En savoir plus](https://mwhittaker.github.io/blog/an_illustrated_proof_of_the_cap_theorem/)

![Théorème CAP](/course-assets/01.introduction-to-big-data/assets/cap_theorem.png)

## Scalabilité horizontale vs verticale

- **Scalabilité verticale (scale-up) :** augmenter la puissance des serveurs existants = plus de RAM, CPU plus rapides, plus d'espace disque, etc.
- **Scalabilité horizontale (scale-out) :** augmenter le nombre de serveurs plutôt que leur taille. Fonctionne pour les systèmes distribués.

## Structure des données

- **Structurées :** tables SGBDR, feuilles Excel, CSV
  \`\`\`csv
  firstname,lastname,address
  Dark,Vador,lava planet of Mustafar
  \`\`\`
- **Semi-structurées :** JSON, XML

  \`\`\`json
  [
    {
      "firstname": "Dark",
      "lastname": "Vador",
      "alias": "Anakin Skywalker"
    },
    {
      "firstname": "Anakin",
      "lastname": "Skywalker",
      "spouse": "Padmé Amidala"
    }
  ]
  \`\`\`

- **Non structurées :** texte brut, images, son

## Les 3 V

- Volume
- Vélocité (Velocity)
- Variété (Variety)
- ... et leurs extensions (5 V, 7 V selon le contexte)

Les plateformes de données modernes répondent aux défis classiques des « 3 V » grâce à l'architecture cloud-native.

### Volume

- Défi : des jeux de données de l'ordre du pétaoctet ne tiennent pas sur une seule machine ou une base de données traditionnelle.
- Solution Cloud-Native :
  - Scalabilité horizontale sur Kubernetes : ajouter plus de nœuds workers
  - Le stockage objet (compatible S3) offre une capacité quasi illimitée
  - Le traitement distribué (Spark) parallélise les calculs sur plusieurs nœuds

### Vélocité (Velocity)

- Défi : les données arrivent en continu (capteurs IoT, applications, bases de données). Les insights temps réel sont critiques.
- Solution Cloud-Native :
  - Streaming d'événements (Kafka) pour l'ingestion temps réel
  - Spark Structured Streaming traite des flux non bornés
  - Des moteurs basse latence (Trino, DuckDB) alimentent les dashboards instantanément

### Variété (Variety)

- Défi : les données sont structurées (bases de données), semi-structurées (JSON, logs) et non structurées (images, texte).
- Solution Cloud-Native :
  - Le stockage objet accepte tous les formats
  - Les formats de table ouverts (Iceberg) gèrent l'évolution de schéma
  - L'architecture Medallion nettoie et standardise cette diversité dans les couches Bronze → Silver
  - Les moteurs de requêtes lisent plusieurs formats et sources de manière transparente

## Architecture Medallion Data Lakehouse

L'architecture Medallion organise les données en trois couches, chacune ayant un rôle précis :

- **Couche Bronze** : ingestion des données brutes
- **Couche Silver** : données nettoyées, dédupliquées et conformées
- **Couche Gold** : données métier curées prêtes pour l'analytique

## Rôles d'une plateforme Data moderne

La hiérarchie d'une plateforme reflète l'approche *infrastructure-first* : avant d'analyser, il faut des systèmes fiables et scalables.

- **Data Engineer**  
  Conçoit, construit et optimise les pipelines et l'infrastructure cloud-native.
  - Compétences : Kubernetes, Docker, Spark, Kafka, NiFi/Hop/Airflow, dbt, SQL, Python
  - Responsabilités :
    - Pipelines d'ingestion (CDC, ETL/ELT)
    - Architecture de stockage cloud (stockage objet, Ceph)
    - Streaming temps réel (topics Kafka, schémas d'événements)
    - Orchestration (planifier, surveiller, scaler)
    - Sécurité & gouvernance (RBAC, lignage de données)

- **Data Scientist / Machine Learning Engineer**  
  Applique des modèles de ML et des analyses avancées (nécessite des données propres fournies par les Data Engineers).
  - Entraînement et déploiement de modèles
  - Feature engineering
  - Python / R

- **Data Analyst**  
  Interprète les données et crée des tableaux de bord et indicateurs.
  - Requêtage SQL et visualisation
  - Business Intelligence et reporting
  - Analyse statistique

- **Data Architect**  
  Définit et maintient la stratégie globale de gestion des données, en garantissant scalabilité, sécurité et alignement métier.
  - Conception d'architecture Medallion / Lakehouse
  - Choix et déploiement des outils
  - Cadres de gouvernance et qualité des données
  - Observabilité, optimisation des coûts et stratégies de scaling

- **Analytics Engineer**  
  Fait le pont entre l'infrastructure de données brutes et l'analyse métier en nettoyant, modélisant et transformant les données pour les utilisateurs finaux.
  - Modélisation et tests avec dbt
  - Transformations Silver / Gold
  - Responsabilité de la qualité des données
  - Analytique et reporting SQL

<figure style="text-align: center">
  <img src="/course-assets/01.introduction-to-big-data/assets/ds-hierarchy.png" alt="Hiérarchie Data Science" width="40%" />
  <figcaption>Hiérarchie Data Science</figcaption>
</figure>

**Idée clé :** Tout travail sur la donnée repose sur l'infrastructure bâtie par le Data Engineer. Vous construisez les fondations.`,
  },

  '02.containerization-and-kubernetes/README': {
    title: 'Conteneurisation et Kubernetes',
    content: `# Conteneurisation et Kubernetes

Les conteneurs offrent un mécanisme d'empaquetage logique qui abstrait les applications de l'environnement dans lequel elles s'exécutent réellement. Ce découplage permet de déployer des applications conteneurisées de manière identique, que la cible soit un datacenter privé, le cloud public ou le poste personnel d'un développeur. La conteneurisation apporte une séparation claire des responsabilités : les développeurs se concentrent sur la logique métier et les dépendances, tandis que les équipes d'exploitation gèrent le déploiement et la supervision sans se soucier des détails internes de l'application.

La portabilité et la reproductibilité d'un processus conteneurisé permettent de déplacer et faire passer à l'échelle les applications entre clouds et datacenters. Pour automatiser la maintenance à grande échelle — remplacer automatiquement les conteneurs défaillants, gérer les mises à jour progressives et les reconfigurations — on utilise des **orchestrateurs**.

## Les problèmes rencontrés par les développeurs

- **Environnement cohérent**  
  Capacité à créer des environnements prédictibles et isolés des autres applications.
- **Exécuter partout (Run anywhere)**  
  Capacité à tourner pratiquement n'importe où : Linux, Windows, macOS ; sur machine virtuelle ou bare metal ; sur un poste développeur, on-premise ou dans le cloud public.
- **Isolation**  
  Virtualisation du CPU, de la mémoire, du stockage et du réseau au niveau du système d'exploitation, offrant une vue cloisonnée de l'OS.

## Définition d'un conteneur

- Unité logicielle standardisée permettant d'isoler une application de son environnement.
- Empaquette le code et toutes ses dépendances afin que l'application s'exécute rapidement et de manière fiable d'un environnement à un autre.
- Plateformes de conteneurs :
  - **Docker**
  - LXC (Linux Containers)
  - rkt (CoreOS Rocket)
  - podman

## Conteneurs vs Machines Virtuelles vs Bare metal

![Évolution du déploiement](/course-assets/02.containerization-and-kubernetes/assets/container_evolution.jpg)

## Exigences des applications basées sur des conteneurs

- Gérer le cycle de vie des conteneurs
- Garantir l'absence d'interruption de service (exigence SLA)

## Services fournis par un orchestrateur

- Déploiement
- Gestion (management)
- Mise à l'échelle (scaling)
- Réseau (networking)

## Complexité de gestion des conteneurs à grande échelle

- Provisionnement et déploiement
- Configuration et ordonnancement (scheduling)
- Allocation des ressources
- Disponibilité des conteneurs
- Ajout/suppression de conteneurs selon la charge sur l'infrastructure
- Load balancing et routage du trafic
- Surveillance de l'état de santé (health monitoring)
- Configuration dynamique des applications
- Sécurisation des échanges entre conteneurs

## Outils d'orchestration de conteneurs

- **Kubernetes**
- Docker Compose (fonctionnalités limitées, mono-hôte)
- Docker Swarm
- LXD / Incus

## Cloud-native et Kubernetes

Le **cloud-native** est une approche moderne exploitant l'infrastructure cloud : conteneurisation, microservices, infrastructure déclarative, auto-scaling et résilience.

**Kubernetes** est un système open-source automatisant le déploiement, le scaling et la gestion des applications conteneurisées.

## Fonctionnalités de Kubernetes

- Déploiements progressifs (rollouts) et retours arrière (rollbacks) automatisés
- Surveillance de santé et auto-réparation des services
- Scaling automatique
- Gestion déclarative
- Déploiement partout, y compris en hybride
- Orchestration du stockage

## Cluster Kubernetes

- **Master (Control Plane)** : coordonne le cluster
- **Nodes (Workers)** : exécutent les applications

![Cluster Kubernetes](/course-assets/02.containerization-and-kubernetes/assets/kubernetes_cluster.jpg)

## Exemple de stack Data Platform Cloud-Native moderne

- **Couche d'orchestration : Kubernetes**
  - Runtime de conteneurs et ordonnancement des Pods
  - CustomResourceDefinitions (CRDs) pour les opérateurs spécialisés
  - RBAC, politiques réseau, gestion des secrets

- **Couche de stockage : Stockage Objet (compatible S3)** *(bloc et système de fichiers également disponibles)*
  - Cloud public (Azure Blob, AWS S3, GCP Cloud Storage)
  - On-premise : Ceph avec RADOS Gateway (RGW)
  - Immuable, économique, accessible globalement

- **Couche de calcul : Traitement distribué**
  - Batch : Apache Spark (via Spark Operator sur Kubernetes)
  - Streaming temps réel : Apache Kafka + Spark Structured Streaming
  - Orchestration de pipelines de données : Apache NiFi / Apache Hop

- **Couche Lakehouse / Catalogue : Formats ouverts & Fédération**
  - Format de table : Apache Iceberg (ACID, time travel, évolution de schéma)
  - Catalogue : Apache Polaris (gestion de métadonnées via API REST)
  - Moteurs de requêtes : Trino, Spark SQL, DuckDB (accès fédéré multi-moteurs)

- **Transformation & Analytique : dbt (Data Build Tool)**
  - Implémentation de l'architecture Medallion (Bronze → Silver → Gold)
  - Versioning Git, documentation et tests pour le code analytique

- **Change Data Capture (CDC) : Debezium**
  - Diffuse en temps réel les changements de bases de données via Kafka

## Définitions des objets Kubernetes

Les **objets Kubernetes** sont des entités persistantes représentant l'état désiré du cluster : conteneurs en cours d'exécution, ressources disponibles et politiques.

Objets principaux : **Pod**, **Deployment**, **Service**, etc.

### Objets Kubernetes : Pods

Les **Pods** sont (une abstraction au-dessus des conteneurs) :

- La **plus petite unité déployable** de calcul
- Un groupe d'un ou plusieurs conteneurs fortement couplés
- Peuvent être *répliqués* (scalés horizontalement)
- Des entités **éphémères et jetables** (un Pod vit jusqu'à la fin de son exécution, sa suppression, son éviction par manque de ressources ou la panne du nœud)

Exemple de fichier \`.yaml\` :

\`\`\`yaml
apiVersion: v1
kind: Pod
metadata:
  name: redis
spec:
  containers:
    - name: redis
      image: redis
      volumeMounts:
        - name: redis-storage
          mountPath: /data/redis
  volumes:
    - name: redis-storage
      emptyDir: {}
\`\`\`

### Objets Kubernetes : Deployment

Fournit des mises à jour **déclaratives** pour les Pods (abstraction au-dessus des Pods).

Vous décrivez un **état désiré (desired state)** dans un Deployment, et le Deployment Controller fait converger l'état réel vers l'état désiré.

\`\`\`yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: nginx-deployment
spec:
  selector:
    matchLabels:
      app: nginx
  replicas: 2 # demande 2 Pods correspondant au template
  template:
    metadata:
      labels:
        app: nginx
    spec:
      containers:
        - name: nginx
          image: nginx:1.14.2
          ports:
            - containerPort: 80
\`\`\`

### Objets Kubernetes : Service

Abstraction réseau exposant une application tournant sur un ensemble de Pods **en tant que service réseau stable**.

Kubernetes attribue une IP aux Pods ainsi qu'un nom DNS unique et un load balancer via le Service, sélectionnés par labels (\`selector\`).

\`\`\`yaml
apiVersion: v1
kind: Service
metadata:
  name: my-service
spec:
  selector:
    app: nginx
  ports:
    - protocol: TCP
      port: 80
      targetPort: 9376
\`\`\`

## Gestion des objets Kubernetes

| Technique de gestion | Opère sur | Environnement recommandé |
| --- | --- | --- |
| Commandes impératives | Objets actifs (live) | Projets de développement |
| Configuration objet impérative | Fichiers individuels | Projets de production |
| Configuration objet déclarative | Répertoires de fichiers | Projets de production (GitOps) |

Exemples :

\`\`\`bash
# Commandes impératives
kubectl create deployment nginx --image nginx

# Configuration objet impérative
kubectl create -f nginx.yaml
kubectl delete -f nginx.yaml -f redis.yaml

# Configuration objet déclarative
kubectl apply -f path/to/folder/
\`\`\`

## Stockage des Pods

Volumes Kubernetes (similaires aux volumes Docker) :

- \`emptyDir\` : éphémère (existe tant que le Pod tourne sur ce Node)
- \`hostPath\` : monte un répertoire directement depuis le Node hôte
- ... et de nombreux autres types (PersistentVolumes)

## Réseau (Networking)

4 types de communications dans Kubernetes :

1. **Conteneur-à-Conteneur (fortement couplés)** : résolu par les Pods via \`localhost\`
2. **Pod-à-Pod** : tout Pod sur un nœud peut communiquer avec tout Pod sur tous les nœuds
3. **Pod-à-Service** : géré par les Services
4. **Externe-à-Service** : géré par l'Ingress

## minikube

- Outil facilitant l'exécution locale de Kubernetes
- Lance un cluster Kubernetes mono-nœud dans une machine virtuelle (ou conteneur)
- Idéal pour débuter ou développer localement`,
  },

  '03.object-storage/README': {
    title: 'Stockage Cloud et Stockage Objet',
    content: `# Stockage Cloud et Stockage Objet

## Calcul (Compute) vs Stockage (Storage)

Le matériel d'une machine est composé de ressources : **CPU**, **Mémoire**, **Disque** et **GPU**. Le CPU, la mémoire et le GPU fournissent le **calcul (compute)** ; les disques fournissent le **stockage (storage)**.

Un cluster fonctionne de manière analogue en distribuant ces ressources sur plusieurs nœuds. Sur une machine unique, le noyau OS (kernel Linux) valide et alloue les ressources aux processus. Dans un système distribué, il existe un stockage distribué et un calcul distribué :

- **Écosystème Hadoop :** stockage distribué = **HDFS** ; noyau distribué = **YARN** ; moteur historique = **MapReduce** (+ Spark et Flink).
- **Écosystème Cloud-native :** stockage distribué flexible (ex. **Ceph**) ; noyau distribué = **Kubernetes** ; moteurs distribués multiples (Spark, Flink, Trino).

## Architecture co-localisée vs découplée (disaggregated)

L'architecture **Hadoop co-localise** stockage et calcul : le traitement est envoyé sur les nœuds hébergeant la donnée (*data locality*). Cela maximise le débit local mais coupler les deux impose d'ajouter du calcul dès qu'on ajoute du stockage, et inversement.

Les architectures **cloud-native découplent** calcul et stockage : les nœuds de stockage sont séparés des nœuds de calcul. Chacun peut scaler indépendamment et le calcul inactif peut être libéré. Le réseau devient le principal goulot d'étranglement, atténué par :

- Des réseaux très rapides entre calcul et stockage
- Les **formats de fichiers colonnaires** (Parquet, ORC) qui ne lisent que les colonnes nécessaires
- Le **predicate pushdown** et le **partition pruning** qui ignorent les fichiers non pertinents
- Le **cache** sur les nœuds de calcul

## Types de stockage Cloud

- **Stockage Bloc (Block storage)** : volumes bruts attachés à une seule machine, formatés avec un système de fichiers par l'OS. Très basse latence, utilisé pour les bases de données et brokers de messages.
- **Stockage Fichier (File storage)** : système de fichiers partagé avec arborescence de répertoires, accessible simultanément par plusieurs machines via NFS ou CephFS.
- **Stockage Objet (Object storage)** : objets stockés dans des buckets plats et accessibles via une API HTTP (S3). Massivement scalable et peu coûteux, utilisé pour les Data Lakes.

### Comparaison des formats de stockage Cloud

![Formats de stockage Cloud](/course-assets/03.object-storage/assets/cloud_storage_formats.png)

### Offre de stockage AWS

![Offre AWS](/course-assets/03.object-storage/assets/aws_storage.png)

### Offre de stockage Azure

![Offre Azure](/course-assets/03.object-storage/assets/azure_storage.png)

## Stockage Cloud-Native

Il n'existe pas un seul stockage cloud-native. Une plateforme Data sur Kubernetes combine les trois types :

- **Stockage Objet** pour le Data Lake : fichiers bruts, fichiers Parquet, tables Iceberg, sauvegardes
  - API compatible S3, volumes immenses, abordable, assez rapide pour l'analytique, distribué/résilient/HA, **stockage et calcul découplés**.
- **Stockage Bloc** pour les services stateful dans Kubernetes : brokers Kafka, PostgreSQL, catalogues.
- **Stockage Fichier** lorsque plusieurs Pods doivent partager les mêmes fichiers : notebooks, bibliothèques partagées.

**Rook** déploie Ceph sur Kubernetes et expose les trois modes : **RBD** (bloc), **CephFS** (fichier) et **RGW** (stockage objet S3).

## Abstractions de stockage Kubernetes

Les conteneurs sont éphémères : tout fichier écrit dans un conteneur est perdu au redémarrage. Kubernetes découple donc les applications de l'implémentation du stockage :

- **PersistentVolume (PV)** : portion de stockage disponible dans le cluster (statique ou dynamique).
- **PersistentVolumeClaim (PVC)** : demande de stockage par une application (taille + mode d'accès), liée par Kubernetes à un PV compatible.
- **StorageClass** : décrit une classe de stockage (ex. \`ceph-block\`, \`fast-ssd\`) permettant le provisionnement dynamique d'un PV.
- **CSI (Container Storage Interface)** : interface standard implémentée par les pilotes de stockage (Ceph, disques cloud, NFS).

Modes d'accès :

- \`ReadWriteOnce\` (RWO) : monté en lecture-écriture par un seul nœud (typique du stockage bloc)
- \`ReadOnlyMany\` (ROX) : monté en lecture seule par plusieurs nœuds
- \`ReadWriteMany\` (RWX) : monté en lecture-écriture par plusieurs nœuds (nécessite du stockage fichier)
- \`ReadWriteOncePod\` (RWOP) : monté en lecture-écriture par un seul Pod

\`\`\`yaml
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: postgres-data
spec:
  accessModes:
    - ReadWriteOnce
  storageClassName: ceph-block
  resources:
    requests:
      storage: 20Gi
\`\`\`

Les **StatefulSets** créent un PVC dédié par Pod à partir d'un modèle, ce qui donne un volume propre à chaque réplica Kafka ou PostgreSQL.

Le **stockage objet** n'est **pas** monté en tant que volume : les applications accèdent aux buckets via l'API S3 sur le réseau. Les buckets sont provisionnés hors modèle PV/PVC :

- Via un objet spécifique à un opérateur, comme \`ObjectBucketClaim\` (OBC) de Rook
- Via **COSI** (Container Object Storage Interface), équivalent standard de CSI pour les buckets
- Par une plateforme comme Onyxia qui crée un bucket par utilisateur

Flux Rook avec un \`ObjectBucketClaim\` :

1. Le manifeste applicatif déclare un \`ObjectBucketClaim\` (OBC).
2. L'opérateur Rook crée le bucket dans Ceph RGW.
3. Rook génère un **Secret** (identifiants) et un **ConfigMap** (endpoint, nom du bucket).
4. Le Pod reçoit ces informations en variables d'environnement.
5. L'application lit et écrit avec n'importe quel client S3.

\`\`\`yaml
apiVersion: objectbucket.io/v1alpha1
kind: ObjectBucketClaim
metadata:
  name: bronze-bucket
spec:
  generateBucketName: bronze
  storageClassName: rook-ceph-bucket
\`\`\`

## Stockage Objet en détail

### Qu'est-ce qu'un objet ?

- **Données (data)** : séquence opaque d'octets lue et écrite d'un bloc (structurées, semi-structurées ou non structurées ; taille max 5 TiB sur AWS S3, ~190 TiB sur Azure block blobs).
- **Clé (key)** : nom unique de l'objet dans son bucket, ex. \`bronze/users.csv\`. Adressée par URL :
  - *Virtual-hosted style* (défaut AWS) : \`https://<bucket-name>.s3.<region>.amazonaws.com/<key>\`
  - *Path style* (Ceph RGW, MinIO, SeaweedFS) : \`https://<endpoint>/<bucket-name>/<key>\`
- **Métadonnées (metadata)** : métadonnées système (taille, content-type, date, ETag) + métadonnées utilisateur (paires clé-valeur, classe de stockage, version ID, tags).

### Comment est stocké un objet ?

- Stocké sous forme de **paires clé-valeur dans un espace de noms plat** : \`/\` est un simple caractère de la clé, pas un véritable séparateur de répertoire.
- **Immuable** : un objet est remplacé intégralement, il ne peut pas être modifié sur place ni complété (append).

![Azure Blob Storage vs AWS S3](/course-assets/03.object-storage/assets/azure_aws_storage.png)

### Limites du stockage objet pour l'analytique

Les object stores ne sont pas des systèmes de fichiers POSIX :

- **Pas de renommage atomique** : renommer = copier puis supprimer (lent et risqué pour valider un job).
- **Listing lent et coûteux** : lister un préfixe de millions de clés demande de nombreuses requêtes paginées.
- **Problème des petits fichiers** : multiplier les petits objets surcharge les requêtes et métadonnées ; il faut les compacter (100 Mo à 1 Go).
- **Pas de mise à jour partielle** : modifier une seule ligne oblige à réécrire tout le fichier.

Les formats de table ouverts comme **Apache Iceberg** résolvent ces 4 problèmes grâce à une couche de métadonnées (commits atomiques, lecture sans listing S3, compaction).

## Stockage virtualisé & Software-Defined Storage (SDS)

![SDS](/course-assets/03.object-storage/assets/sds.png)

- **Stockage virtualisé** : découple le matériel de la capacité ; regroupe plusieurs disques en un grand pool partagé.
- **Software-Defined Storage (SDS)** : sépare le logiciel de stockage du matériel standardisé (commodity hardware), gère sécurité, IAM, tolérance aux pannes (réplication, erasure coding) et peut exposer blocs, fichiers et objets (ex. Ceph).

## Réplication vs Erasure Coding

### Réplication

Les données sont stockées en plusieurs copies complètes sur différents nœuds. Par défaut : **3 réplicas** (tolère la perte de 2 copies).

- **Surcoût** : 1 To utile consomme 3 To bruts (**200% d'overhead**).
- **Performance** : lectures sur n'importe quel réplica, écritures simples et récupération rapide sans calcul de parité.
- **Idéal pour** : workloads sensibles à la latence.

### Erasure Coding (EC)

Découpe les données en **K blocs de données** et calcule **M blocs de parité** stockés sur des disques différents. La donnée est reconstruite tant que **K blocs parmi K+M** restent disponibles. **M** détermine le nombre de pannes d'OSD tolérées.

Plus économe en espace, mais plus coûteux en CPU (calcul de parité à l'écriture et reconstruction à la lecture/récupération). Les profils EC sont immuables une fois créés.

| Profil | Capacité brute pour 1 To | Surcoût (Overhead) | Pannes tolérées |
| --- | --- | --- | --- |
| Réplication 3x | 3 To | 200% | 2 |
| EC K=2, M=2 (défaut Ceph) | 2 To | 100% | 2 |
| EC K=4, M=2 | 1,5 To | 50% | 2 |
| EC K=8, M=3 | 1,375 To | 37,5% | 3 |

Les profils avec **M=1** sont déconseillés en production : une seule panne laisse la donnée sans aucune redondance pendant la reconstruction. L'EC est idéal pour les gros objets froids / append-only (buckets S3/RGW, sauvegardes, archives).`,
  },
};
