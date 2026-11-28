import type { TranslatedCourse } from '../../types';

export const DB_COURSES_FR: Record<string, TranslatedCourse> = {
  '01.db-relational-model-ddl/README': {
    title: 'Module 01 : Modèle Relationnel, DDL, Clés, Vues et Modifications DML',
    content: `# Module 01 : Modèle Relationnel, DDL, Clés, Vues et Modifications DML

> Basé sur le Cours 1 (*The Relational Model of Data and Database Modification*, Jeffrey D. Ullman) et la Fiche de révision 01.

## 1. Fondations du modèle relationnel

Un **modèle de données** comprend trois éléments :
1. **Représentation mathématique des données** (modèle relationnel = tables ; semi-structuré = arbres/graphes).
2. **Opérations sur les données** (requêtes et modifications).
3. **Contraintes** (règles que le SGBD doit faire respecter).

| Terme | Signification | Exemple |
| :--- | :--- | :--- |
| **Relation** | Table représentant un ensemble de tuples | \`Beers\`, \`Student\` |
| **Attribut** | Colonne nommée avec un type | \`name\`, \`manf\`, \`student_ID\` |
| **Tuple** | Ligne d'une relation | \`('Bud Lite', 'Anheuser-Busch')\` |
| **Schéma de relation** | Nom + liste d'attributs (+ types/contraintes) | \`Beers(name: string, manf: string)\` |
| **Instance de relation** | Ensemble des tuples présents à un instant donné | Lignes actuelles de \`Beers\` |

> **Nuance examen :** En théorie relationnelle, une relation est un **ensemble** (sans doublons, non ordonné). En SQL, une table sans clé peut contenir des doublons (sac) et aucun ordre n'est garanti sans \`ORDER BY\`.

---

## 2. DDL vs DML et types de données SQL

- **DDL (Data Definition Language)** modifie le **schéma** : \`CREATE TABLE\`, \`ALTER TABLE\`, \`DROP TABLE\`, \`CREATE VIEW\`, \`DROP VIEW\`.
- **DML (Data Manipulation Language)** lit ou modifie l'**instance** : \`SELECT\`, \`INSERT\`, \`UPDATE\`, \`DELETE\`.
- **Types clés :** \`INT\`/\`INTEGER\`, \`REAL\`/\`FLOAT\`, \`DECIMAL(n,p)\` (\`n\` chiffres au total dont \`p\` après la virgule : \`DECIMAL(4,2)\` accepte \`12.34\` mais pas \`123.45\`), \`CHAR(n)\` (fixe), \`VARCHAR(n)\` (variable), \`DATE 'yyyy-mm-dd'\`, \`TIME 'hh:mm:ss'\`, \`BOOLEAN\`, \`BLOB\`/\`CLOB\`.
- **Apostrophes :** Doubler l'apostrophe interne : \`'Joe''s Bar'\`.
- **\`NULL\` :** Valeur **manquante/inconnue** ou **non applicable** (distincte de \`0\` et de \`''\`).

---

## 3. Clés primaires, UNIQUE, clés étrangères et ordre des scripts

- **\`PRIMARY KEY\` :** Une seule par table, **aucun attribut ne peut être \`NULL\`**. Pour une clé composée \`PRIMARY KEY (bar, beer)\`, c'est le **couple** qui est unique.
- **\`UNIQUE\` :** Plusieurs par table possibles ; \`NULL\` autorisé (y compris plusieurs lignes \`NULL\` en SQL standard).
- **\`FOREIGN KEY\` :** Les valeurs non \`NULL\` doivent exister dans les attributs référencés du parent, qui **doivent** être déclarés \`PRIMARY KEY\` ou \`UNIQUE\`.
- **\`DEFAULT\` :** Utilisé uniquement quand la colonne est **omise** à l'insertion ; un \`NULL\` explicite écrase \`DEFAULT\`.
- **Ordre des scripts :** \`CREATE\` / \`INSERT\` **parents avant enfants** ; \`DROP\` / \`DELETE\` **enfants (et vues) avant parents**. En cas de cycle de FK, créer les tables puis ajouter les FK avec \`ALTER TABLE ... ADD CONSTRAINT\`.

---

## 4. Vues (tables virtuelles)

\`\`\`sql
CREATE VIEW CanDrink AS
SELECT drinker, beer FROM Frequents, Sells WHERE Frequents.bar = Sells.bar;
\`\`\`

- Le SGBD traduit la vue en algèbre relationnelle et la **greffe** dans l'arbre de la requête appelante (optimisation : sélection poussée avant la jointure).
- Une vue simple sur une seule table peut être modifiable selon le SGBD (PostgreSQL/MySQL oui, SQLite non) ; \`DROP VIEW\` ne touche pas aux tables de base.

---

## 5. Modifications DML et sémantique du \`DELETE\` en deux phases

\`\`\`sql
-- Supprime TOUTES les bières d'un fabricant ayant au moins 2 bières
DELETE FROM Beers b
WHERE EXISTS (
  SELECT name FROM Beers WHERE manf = b.manf AND name <> b.name
);
\`\`\`

Si Anheuser-Busch ne produit que \`Bud\` et \`Bud Lite\`, **les deux sont supprimées** ! SQL exécute \`DELETE\` en **deux phases** :
1. **Marquer** tous les tuples satisfaisant \`WHERE\` sur l'état initial.
2. **Supprimer** ensemble tous les tuples marqués.`,
  },
  '01.db-relational-model-ddl/lab-1-school-schema': {
    title: 'TP 1 : Création d\'une Base École, Contraintes et Vues',
    content: `# TP 1 : Création d'une Base École, Contraintes et Vues

> Basé sur \`Lab 1/LAB1-sujet.pdf\` et la Fiche 01.

## 1. Comparaison des deux modèles relationnels

- **Modèle A (noms comme clés) :** \`Student(Fname, Sname, school_year)\`, \`Course(name, school_year, duration)\`, \`Enrollment(#Fname, #Sname, #course_name, final_grade)\`.
- **Modèle B (identifiants/codes — recommandé) :** \`Student(student_ID, Fname, Sname, school_year)\`, \`Course(code, name, school_year, duration)\`, \`Enrollment(#student_ID, #course_code, final_grade)\`.
- **Avantages du Modèle B :** clés plus compactes, gère les homonymes, et renommer \`Databases\` en \`Advanced Databases\` se fait par un simple \`UPDATE Course SET name = ...\` sans toucher aux FK d'\`Enrollment\`.

## 2. Script idempotent (\`school.sql\`) et évolution du schéma

- Supprimer d'abord les vues, puis \`Enrollment\`, puis \`Course\` et \`Student\`.
- Créer et remplir \`Student\` et \`Course\`, puis \`Enrollment\`.
- Ajouter la note de contrôle continu sans recréer la table : \`ALTER TABLE Enrollment ADD COLUMN course_work_grade INT;\` (vaut \`NULL\` pour les lignes existantes sans \`DEFAULT\`).
- Avant de restaurer une PK/FK supprimée, détecter doublons (\`GROUP BY ... HAVING COUNT(*) > 1\`), \`IS NULL\` et orphelins (\`NOT EXISTS\`).`,
  },
  '02.db-advanced-sql-algebra/README': {
    title: 'Module 02 : Requêtes SQL Avancées et Algèbre Relationnelle',
    content: `# Module 02 : Requêtes SQL Avancées et Algèbre Relationnelle

> Basé sur le Cours 2 (\`pres C2.pdf\`, \`relationalAlgebra.pdf\`) et la Fiche 02.

## 1. Ordre d'écriture vs ordre logique d'exécution

\`FROM / JOIN\` → \`WHERE\` → \`GROUP BY\` → \`HAVING\` → \`SELECT\` → \`DISTINCT\` → \`ORDER BY\`.
\`LIKE\` utilise \`%\` (0..N caractères) et \`_\` (1 caractère exact). \`AND\` est prioritaire sur \`OR\`.

## 2. Logique à trois valeurs (3VL) et \`NULL\`

Toute comparaison (\`=\`, \`<>\`, \`<\`, \`>\`) impliquant \`NULL\` retourne **\`UNKNOWN\`**.
- \`TRUE OR UNKNOWN = TRUE\` | \`FALSE AND UNKNOWN = FALSE\` | \`NOT UNKNOWN = UNKNOWN\`.
- \`WHERE\` ne conserve **que \`TRUE\`** : \`WHERE price < 2.00 OR price >= 2.00\` élimine les lignes où \`price IS NULL\` (le tiers exclu échoue !).
- Utiliser \`IS [NOT] NULL\` et \`COALESCE(COMM, 0)\` (car \`SAL + NULL = NULL\`).

## 3. Jointures SQL92 et Anti-Jointures

- \`CROSS JOIN\` (produit cartésien), \`[INNER] JOIN ... ON\`, \`JOIN ... USING(col)\`, \`NATURAL JOIN\`, \`LEFT / RIGHT / FULL OUTER JOIN\`.
- **Auto-jointure ordonnée :** \`b1.manf = b2.manf AND b1.name < b2.name\` évite \`(Bud, Bud)\` et les symétriques.
- **Anti-jointure :** \`DEPT d LEFT JOIN EMP e ON e.DID = d.DID WHERE e.EID IS NULL\`. Attention : un filtre sur la table droite dans \`WHERE\` transforme un \`LEFT JOIN\` en \`INNER JOIN\` — le placer dans \`ON\` !

## 4. Sous-requêtes et Division Relationnelle

- **Autonome** (testable seule) vs **Corrélée** (dépend d'un alias externe, ex. max par bar).
- **Pièges :**
  - Sous-requête vide : \`ANY(∅) = FALSE\`, \`ALL(∅) = TRUE\`, \`NOT IN(∅) = TRUE\`.
  - **Piège mortel \`NOT IN\` + \`NULL\` :** si la sous-requête contient un seul \`NULL\`, \`x NOT IN (...)\` ne vaut **jamais \`TRUE\`** (0 ligne renvoyée) ! Préférer \`NOT EXISTS\` ou filtrer \`IS NOT NULL\`.
- **Division relationnelle (« POUR TOUT ») :** Double \`NOT EXISTS\` (il n'existe aucune ville où l'employé n'a pas de mission) ou comparaison de \`COUNT(DISTINCT m.MLOC)\`.

## 5. Opérateurs ensemblistes, Sacs, Agrégation et Algèbre Relationnelle

- \`SELECT\` = sémantique **sac** (\`DISTINCT\` pour ensemble) ; \`UNION / INTERSECT / EXCEPT\` = **ensemble** par défaut (\`ALL\` pour sac).
- Multiplicités sur sacs : Union \`nR + nS\`, Intersection \`min(nR, nS)\`, Différence \`max(nR - nS, 0)\`. \`S ∪ S = S\` échoue sur les sacs !
- Agrégats : \`SUM/AVG/MIN/MAX\` ignorent \`NULL\` (renvoient \`NULL\` si vide) ; \`COUNT\` renvoie \`0\`. Dans \`GROUP BY\`, les \`NULL\` forment **un groupe distinct**.
- Règle \`ONLY_FULL_GROUP_BY\` : toute colonne dans \`SELECT\`/\`HAVING\` hors sous-requête doit être dans \`GROUP BY\` ou agrégée.
- Algèbre étendue : \`σ\` (WHERE), \`π\` (SELECT DISTINCT), \`ρ\` (alias), \`⋈_C = σ_C(R × S)\`, \`δ\` (DISTINCT), \`τ\` (ORDER BY → **liste**, ni ensemble ni sac), \`γ\` (GROUP BY).`,
  },
  '02.db-advanced-sql-algebra/lab-2-advanced-sql': {
    title: 'TP 2 & Révision TP Noté : Requêtes SQL Avancées',
    content: `# TP 2 & Révision TP Noté : Requêtes SQL Avancées (\`company.sql\` & \`orders\`)

> Pièges plantés par le professeur dans \`company.sql\` et corrigés des requêtes difficiles.

## 1. Pièges cachés dans \`company.sql\`

1. **Deux employés nommés \`SMITH\`** (EID 8000 MANAGER et EID 7369 CLERK) → toujours \`GROUP BY e.EID, e.ENAME\` !
2. **Département vide :** \`40 OPERATIONS (BOSTON)\` n'a aucun employé.
3. **\`KING\` (7839)** a \`MGR = NULL\` **et** \`DID = NULL\` → piège fatal pour \`NOT IN (SELECT MGR FROM EMP)\` !
4. **\`TURNER\`** a \`COMM = 0.00\` (spécifiée, non \`NULL\`).
5. **\`BLAKE\`** a fait **2 missions à \`CHICAGO\`** → \`COUNT(DISTINCT MLOC)\` indispensable !

## 2. Requêtes incontournables d'examen

- **Salaire maximal par jointure SQL92 pure (sans \`MAX\`) :** \`EMP e LEFT JOIN EMP h ON h.SAL > e.SAL WHERE h.EID IS NULL\`.
- **Départements avec ≥ 5 employés et aucun salaire < 900 :** \`HAVING COUNT(e.EID) >= 5 AND MIN(e.SAL) >= 900\` (ne surtout pas filtrer \`SAL >= 900\` dans \`WHERE\` !).
- **Quatre nuances sur \`SAL < 1000\` :**
  - *Aucun employé < 1000* : \`NOT EXISTS (... AND SAL < 1000)\` (inclut \`OPERATIONS\`).
  - *Seulement des employés < 1000* : tous les employés du dept gagnent < 1000.
  - *Tous les employés de l'entreprise < 1000* : inclusion inverse (\`NOT EXISTS\` d'un emp < 1000 hors de ce dept).
- **Matrice Département × Métier avec zéros :** \`DEPT CROSS JOIN (SELECT DISTINCT JOB FROM EMP) LEFT JOIN EMP ON ...\`.
- **Révision TP noté (Q4) :** Produits commandés par tous les clients français via \`GROUP BY p.pid, p.pname HAVING COUNT(DISTINCT c.cid) = (SELECT COUNT(cid) FROM customers WHERE residence = 'France')\`.`,
  },
  '03.db-constraints-triggers/README': {
    title: 'Module 03 : Contraintes, Assertions et Triggers',
    content: `# Module 03 : Contraintes, Assertions et Triggers

> Basé sur le Cours 3 (*Constraints and Triggers*, Ullman) et la Fiche 03.

## 1. Politiques d'intégrité référentielle (Clés étrangères)

Pour un enfant \`R(#B)\` référençant un parent \`S(B)\` :
- **\`INSERT\` / \`UPDATE\` sur l'enfant \`R\`** avec un \`B\` absent de \`S\` : **TOUJOURS REJETÉ** (aucune politique ne crée le parent !).
- **\`DELETE\` / \`UPDATE\` sur le parent \`S\` :**
  - **Défaut (\`RESTRICT\`) :** rejette la modification s'il existe des enfants.
  - **\`CASCADE\` :** supprime ou met à jour les lignes enfants.
  - **\`SET NULL\` :** met \`R.B = NULL\` (impossible si \`R.B\` est \`NOT NULL\` ou dans la PK !).

## 2. \`CHECK\` (colonne / ligne) et \`CREATE ASSERTION\`

- **Piège majeur :** Une contrainte \`CHECK\` est satisfaite par \`TRUE\` **et par \`UNKNOWN\`** (seul \`FALSE\` la viole). Ainsi \`CHECK (SAL > 0)\` accepte \`SAL = NULL\` sans \`NOT NULL\` !
- Un \`CHECK\` avec sous-requête n'est vérifié qu'à l'écriture sur sa propre table (pas lors d'un \`DELETE\` sur l'autre table) ; MySQL interdit d'ailleurs sous-requêtes et \`CURRENT_DATE\` dans \`CHECK\` et ne supporte pas \`CREATE ASSERTION\`.
- **Piège de la moyenne (\`AVG(SAL) <= 5000\`) :** Il faut contrôler \`INSERT\`, \`UPDATE\` (sur \`OLD.DID\` **et** \`NEW.DID\` en cas de transfert) **et \`DELETE\`** (supprimer un salaire bas augmente la moyenne !).

## 3. Triggers (Règles ECA : Événement–Condition–Action)

- **Moment :** \`BEFORE\` (valider/normaliser \`NEW\`), \`AFTER\` (journaliser/propager — s'exécute dans la transaction, **jamais** « après COMMIT »), \`INSTEAD OF\` (vues, absent de MySQL).
- **Granularité :** \`FOR EACH ROW\` (seul mode en MySQL) vs \`FOR EACH STATEMENT\`.
- **\`OLD\` / \`NEW\` :** \`INSERT\` → \`NEW\` ; \`DELETE\` → \`OLD\` ; \`UPDATE\` → \`OLD\` (lecture seule) et \`NEW\`.
- **MySQL :** \`DELIMITER $$\`, condition par \`IF\`, rejet par \`SIGNAL SQLSTATE '45000'\`, comparaison NULL-safe \`NOT (NEW.SAL <=> OLD.SAL)\`. Attention : les cascades FK natives MySQL ne déclenchent **pas** les triggers enfants !`,
  },
  '03.db-constraints-triggers/lab-3-constraints-triggers': {
    title: 'TP 3 : Émulation de Clés, CHECK et Triggers MySQL',
    content: `# TP 3 : Émulation de Clés, CHECK et Triggers MySQL

> Basé sur \`Lab 3/lab3.pdf\`, \`Revision TP noté/P2.sql\` et la Fiche 03.

- **Ex 1 (Émuler PK sur \`R(A,B)\`) :** Opérations risquées = \`INSERT\` et \`UPDATE A\` (jamais \`DELETE\`). En \`BEFORE UPDATE\`, ne tester le doublon que si \`A\` change.
- **Ex 2 (Émuler FK \`R → S\`) :** Rejeter sur \`R\` (\`BEFORE INSERT/UPDATE\`) ; propager sur \`S\` (\`DELETE\`/\`UPDATE\`) selon \`SET NULL\`, \`CASCADE\` ou \`RESTRICT\`.
- **Ex 3–6 (Règles \`EMP\`) :** \`SAL > 0\`, \`HIRED <= CURRENT_DATE\` (obligatoirement via trigger en MySQL), \`ENAME\` en majuscules (validation sensible à la casse vs normalisation \`SET NEW.ENAME = UPPER(NEW.ENAME)\`), \`CHECK (MGR IS NULL OR SAL < 7500)\`, et invariant \`AVG(SAL) <= 5000\` (\`N' = 0 OR T' <= 5000 * N'\`).
- **Ex 7 (Historique \`SALHIST\`) :** 3 triggers \`AFTER INSERT\`, \`AFTER UPDATE\` (avec \`NOT (NEW.SAL <=> OLD.SAL)\`) et \`AFTER DELETE\` (insérant \`SAL = NULL\`). Ne surtout pas mettre \`ON DELETE CASCADE\` sur \`SALHIST\` !`,
  },
  '04.db-transactions-isolation/README': {
    title: 'Module 04 : Transactions, Niveaux d\'Isolation, Deadlocks et JDBC',
    content: `# Module 04 : Transactions, Niveaux d'Isolation, Deadlocks et JDBC

> Basé sur le Cours 4 (\`Transactions.pdf\`, \`Isolation level.pdf\`) et le TP 4.

## 1. Propriétés ACID et TCL

- **Atomicité :** Tout ou rien (protège contre les **pannes**).
- **Cohérence :** Préservation des invariants métier (responsabilité du **programmeur** + contraintes).
- **Isolation :** Exécution concurrente équivalente à une exécution **sérielle** (protège contre les **accès concurrents**).
- **Durabilité :** Les effets d'un \`COMMIT\` survivent à toute panne.
- **TCL :** \`SET autocommit = 0\`, \`START TRANSACTION\`, \`COMMIT\`, \`ROLLBACK\`.
- **Cycle implicite :** \`CREATE TABLE\` (DDL) ou un nouveau \`START TRANSACTION\` provoquent un **\`COMMIT\` implicite** ; une déconnexion brutale ou erreur grave provoque un **\`ROLLBACK\` implicite**.

## 2. Phénomènes de lecture et 4 niveaux d'isolation

| Niveau | Dirty Read | Non-Repeatable (Fuzzy) Read | Phantom Read |
| :--- | :---: | :---: | :---: |
| \`READ UNCOMMITTED\` | Possible | Possible | Possible |
| \`READ COMMITTED\` | Impossible | Possible | Possible |
| \`REPEATABLE READ\` *(défaut InnoDB)* | Impossible | Impossible | Possible *(std SQL)* |
| \`SERIALIZABLE\` | Impossible | Impossible | Impossible |

- \`SET TRANSACTION ISOLATION LEVEL ...\` doit précéder la **1re requête** de la transaction.
- **Choix personnel :** votre niveau contrôle ce que **vous** voyez, jamais ce que voient les autres transactions.

## 3. Deadlocks et JDBC

- **Deadlock (Error 1213) :** \`T1\` bloque \`pid=1\` puis veut \`pid=2\` ; \`T2\` bloque \`pid=2\` puis veut \`pid=1\`. **Prévention :** verrouiller les ressources dans le **même ordre global**.
- **JDBC :** Ne jamais passer \`COMMIT\`, \`ROLLBACK\`, \`START TRANSACTION\` ou \`SET TRANSACTION ISOLATION LEVEL\` à \`executeUpdate()\`. Utiliser \`conn.setAutoCommit(false)\`, \`conn.setTransactionIsolation(...)\`, \`conn.commit()\` et \`conn.rollback()\` dans \`catch (SQLException)\`.`,
  },
  '04.db-transactions-isolation/lab-4-transactions': {
    title: 'TP 4 & Révision TP Noté : Transactions, Isolation et Deadlocks',
    content: `# TP 4 & Révision TP Noté : Transactions, Isolation et Deadlocks

> Basé sur \`Lab 4/Transaction-Lab.pdf\` et \`Revision TP noté/P3-T1.sql\` + \`P3-T2.sql\`.

- **Moteur InnoDB** obligatoire et \`autocommit = 0\`.
- **Panne client :** Fermer l'onglet ou tuer Workbench avant \`COMMIT\` annule l'insertion (\`ROLLBACK\` implicite).
- **Dirty Read (\`P3-T1.sql\`) :** Sous \`READ UNCOMMITTED\`, la Session 2 lit \`999.00\` avant le \`ROLLBACK\` de la Session 1. Passer la **Session 2 (lectrice)** en \`READ COMMITTED\` bloque le Dirty Read.
- **\`SERIALIZABLE\` :** Les \`SELECT\` deviennent verrouillants et la Session 2 se met en attente tant que la Session 1 n'a pas validé/annulé.
- **Deadlock (\`P3-T2.sql\`) :** Accès croisé \`(pid=1→2)\` vs \`(pid=2→1)\` → MySQL déclenche l'erreur 1213. Correction : accès séquentiel \`(pid=1→2)\` dans les deux sessions.`,
  },
  '05.db-sql-psm-procedures/README': {
    title: 'Module 05 : SQL/PSM — Procédures Stockées, Fonctions et Curseurs',
    content: `# Module 05 : SQL/PSM — Procédures Stockées, Fonctions et Curseurs

> Basé sur le Cours 5 (\`psm-1.pdf\`), \`Q - C5.txt\` et le TP 5.

## 1. Procédures vs Fonctions et Modes de Paramètres

- **Procédure :** \`CREATE PROCEDURE nom (mode nom type, ...)\` — appelée par \`CALL nom(...);\`.
- **Fonction :** \`CREATE FUNCTION nom (...) RETURNS type\` — appelée directement dans une expression SQL.
- **Modes :** \`IN\` (entrée seule), \`OUT\` (sortie seule), \`INOUT\` (entrée + sortie).
- **Piège PSM standard :** \`RETURN expr\` définit la valeur retournée mais ne **termine pas** immédiatement la fonction !

## 2. Variables, Contrôle de flux et Requêtes

- \`DECLARE x INT;\`, \`SET x = expr;\`, \`IF ... THEN ... ELSEIF ... ELSE ... END IF;\`, \`LOOP ... LEAVE label; END LOOP;\`, \`WHILE ... DO ... END WHILE;\`, \`REPEAT ... UNTIL ... END REPEAT;\`.
- Les \`SELECT\` libres sont interdits en PSM standard → 3 solutions : affectation scalaire \`SET p = (SELECT ...)\`, \`SELECT ... INTO p\`, ou **Curseurs**.

## 3. Curseurs et \`SQLSTATE\`

- \`SQLSTATE\` est un code à 5 caractères : \`'00000'\` (OK), \`'02000'\` (**aucun tuple trouvé**), \`'45000'\` (erreur utilisateur).
- Cycle : \`DECLARE c CURSOR FOR <query>\` → \`OPEN c\` → boucle \`FETCH c INTO ...;\` suivi **immédiatement** du test \`IF NotFound THEN LEAVE ...\` → \`CLOSE c\`.
- **Ordre strict MySQL dans \`BEGIN...END\` :** 1) Variables → 2) Curseurs → 3) Handlers (\`DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_finished = 1;\`).`,
  },
  '05.db-sql-psm-procedures/lab-5-mysql-psm': {
    title: 'TP 5 : Procédures, Fonctions, Curseurs et Handlers MySQL',
    content: `# TP 5 : Procédures, Fonctions, Curseurs et Handlers MySQL

> Basé sur \`Lab 5/Lab - PSM-1.pdf\` et le rapport TP 5.

- **\`add_employee\` :** Vérifie l'existence de \`p_MGR\` via \`SELECT COUNT(*) INTO v_mgr_count\` et rejette via \`SIGNAL SQLSTATE '45000'\` s'il n'existe pas.
- **\`total_department_salary\` & \`mission_status\` :** Fonctions \`READS SQL DATA\` utilisant \`IFNULL(SUM(SAL), 0)\` (renvoie \`0\` pour le département 40 vide) et \`WHERE ENDD IS NULL\`.
- **\`employee_status\` :** Combine \`IF\` (existence) et \`CASE v_job WHEN 'MANAGER' ... WHEN 'CLERK' ... ELSE 'Operations' END CASE\`.
- **\`department_salary_report\` :** Curseur sur \`DEPT\` + deux \`CONTINUE HANDLER\` (\`NOT FOUND\` pour arrêter la boucle, et \`SQLSTATE '45000'\` pour intercepter un département vide et afficher 0).`,
  },
  '06.db-oracle-plsql/README': {
    title: 'Module 06 : Oracle PL/SQL — Triggers, Blocs, %TYPE et Curseurs',
    content: `# Module 06 : Oracle PL/SQL — Triggers, Blocs, %TYPE et Curseurs

> Basé sur le Cours 6 (\`plsql.pdf\`) et le TP 6.

## 1. Triggers Oracle et restriction de mutation (chaîne de FK)

- Pas de clause \`REFERENCING\` : Oracle fournit automatiquement \`NEW\`/\`OLD\` (et \`newtable\`/\`oldtable\`).
- **Règle des deux-points :** écrire **\`:NEW.col\` / \`:OLD.col\`** dans le corps de l'action PL/SQL, mais **SANS deux-points** dans une condition \`WHEN\`. Terminer par \`/\`.
- **Limite Oracle anti-boucle infinie :** Un trigger sur \`R\` ne peut modifier **ni \`R\`**, **ni aucune table reliée à \`R\` par une chaîne de clés étrangères** (ex. si \`R.a → S.b\` et \`T.c → S.b\`, impossible de modifier \`S\` ou \`T\` !).

## 2. Blocs anonymes et différences clés avec SQL/PSM

- **Bloc anonyme :** \`[DECLARE ...] BEGIN ... END; /\` exécutable directement dans \`sqlplus\` / Oracle Live SQL.
- **Paramètres :** ordre **\`nom mode type\`** (\`b IN Sells.beer%TYPE\`), mode bidirectionnel **\`IN OUT\`** (deux mots), mot-clé **\`AS\`** avant les déclarations locales (sans \`DECLARE\`).
- **Syntaxe :** affectation **\`:=\`** (sans \`SET\`), **\`ELSIF\`** (pas \`ELSEIF\`), types **\`NUMBER\`**, **\`R.x%TYPE\`**, **\`R%ROWTYPE\`** (table ou curseur).
- **Curseurs :** \`CURSOR c IS <query>;\`, boucle terminée par **\`EXIT WHEN c%NOTFOUND;\`**.`,
  },
  '06.db-oracle-plsql/lab-6-oracle-plsql': {
    title: 'TP 6 : Migration MySQL → Oracle PL/SQL',
    content: `# TP 6 : Migration MySQL → Oracle PL/SQL

> Basé sur \`Lab 6/Lab-PLSQL.pdf\`.

- **Script \`Company_Oracle\` :** Types \`NUMBER\` / \`VARCHAR2\`, pas de \`ENGINE=InnoDB\`. La FK auto-référencée \`EMP.MGR → EMP.EID\` est ajoutée via \`ALTER TABLE\` et les employés insérés en deux vagues (managers d'abord) pour éviter les violations de FK immédiates.
- **Trigger \`SALHIST\` unifié :** Un seul trigger Oracle \`AFTER INSERT OR UPDATE OF SAL OR DELETE ON EMP\` utilisant les prédicats \`INSERTING\`, \`UPDATING\`, \`DELETING\` et \`:NEW\` / \`:OLD\`.
- **Procédures & Fonctions :** \`CREATE OR REPLACE PROCEDURE ... AS\`, \`CREATE OR REPLACE FUNCTION ... RETURN VARCHAR2 AS\` (singulier \`RETURN\`), affichage par \`DBMS_OUTPUT.PUT_LINE\`, exceptions \`WHEN NO_DATA_FOUND\` / \`RAISE e_no_emps\`, appel par \`EXEC proc(...)\` ou \`BEGIN proc(...); END; /\`.`,
  },
};
