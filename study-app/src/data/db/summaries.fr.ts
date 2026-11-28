import type { ChapterSummary } from '../../types';

export const DB_SUMMARIES_FR: ChapterSummary[] = [
  {
    chapterId: '01.db-relational-model-ddl',
    chapterNumber: 1,
    title: 'Modèle Relationnel, DDL, Clés, Vues et Modifications DML',
    tldr: 'Maîtriser schéma vs instance, DDL vs DML, PRIMARY KEY vs UNIQUE vs FOREIGN KEY, l\'ordre parents-enfants des scripts, les vues virtuelles et la suppression SQL en deux phases.',
    keyTakeaways: [
      'Le schéma d\'une relation (structure) diffère de son instance (lignes actuelles) ; en SQL, une table sans clé est un sac (multiensemble) sans ordre garanti sans ORDER BY.',
      'PRIMARY KEY : une seule par table et NULL strictement interdit ; UNIQUE : plusieurs possibles et NULL autorisé en SQL standard.',
      'Les colonnes référencées par une FOREIGN KEY doivent impérativement être PRIMARY KEY ou UNIQUE dans la table parente.',
      'CREATE et INSERT : parents AVANT enfants ; DROP et DELETE : enfants (et vues dépendantes) AVANT parents ; un cycle de FK exige ALTER TABLE ADD CONSTRAINT.',
      'DELETE SQL opère en DEUX PHASES : marquer tous les tuples vérifiant WHERE sur l\'état initial, puis les supprimer tous ensemble.',
    ],
    coreConcepts: [
      {
        heading: 'Schéma, Types SQL et Sémantique de NULL',
        points: [
          'DECIMAL(4,2) : 4 chiffres au total dont 2 décimales (max 99.99, PAS 123.45). CHAR(n) longueur fixe ; VARCHAR(n) variable.',
          'Chaînes entre apostrophes simples ; apostrophe interne doublée (\'Joe\'\'s Bar\'). Dates : DATE \'yyyy-mm-dd\'.',
          'NULL = valeur inconnue ou non applicable (différent de 0 et \'\'). Omettre une colonne applique DEFAULT (sinon NULL) ; un NULL explicite contourne DEFAULT.',
        ],
      },
      {
        heading: 'Vues et Modifiabilité',
        points: [
          'Une vue est une table virtuelle définie par SELECT : le SGBD greffe son arbre algébrique dans la requête externe et peut pousser les sélections avant les jointures.',
          'Une vue simple sur une table peut être modifiable (PostgreSQL/MySQL), contrairement aux vues avec jointures ou aux vues ordinaires sous SQLite.',
          'DROP VIEW supprime uniquement la définition ; les tables de base restent intactes.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Clés par Noms vs Identifiants / Codes (TP 1)',
        headers: ['Critère', 'Clés par Noms', 'Clés par ID / Code'],
        rows: [
          ['Stockage', 'Répète les chaînes dans Enrollment', 'Identifiants compacts'],
          ['Renommer un cours', 'Modifie une PK référencée → impacte les FK', 'Simple UPDATE Course.name ; FK stables'],
          ['Homonymes', 'Interdits (collision de PK)', 'Gérés proprement via student_ID'],
        ],
      },
    ],
    snippets: [
      {
        title: 'DELETE corrélé en deux phases (supprime Bud ET Bud Lite !)',
        language: 'sql',
        code: `DELETE FROM Beers b
WHERE EXISTS (
  SELECT name FROM Beers
  WHERE manf = b.manf AND name <> b.name
);`,
      },
    ],
    examTraps: [
      'DELETE FROM T vide toutes les lignes mais garde la structure ; DROP TABLE T détruit données ET schéma.',
      'Insérer explicitement NULL dans une colonne avec DEFAULT stocke NULL (DEFAULT ne joue que si la colonne est omise).',
      'SQLite peut accepter NULL dans une PK sans NOT NULL et désactive les FK par défaut (PRAGMA foreign_keys = ON) : toujours donner la règle du SQL standard à l\'examen !',
    ],
  },
  {
    chapterId: '02.db-advanced-sql-algebra',
    chapterNumber: 2,
    title: 'Requêtes SQL Avancées et Algèbre Relationnelle',
    tldr: 'Le cœur de l\'examen SQL : logique à 3 valeurs (TRUE/FALSE/UNKNOWN), jointures & anti-jointures SQL92, sous-requêtes corrélées, division relationnelle, ONLY_FULL_GROUP_BY et algèbre sur ensembles/sacs.',
    keyTakeaways: [
      'Ordre logique d\'exécution : FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY.',
      'Toute comparaison avec NULL vaut UNKNOWN ; WHERE ne garde que TRUE : (price < 2 OR price >= 2) exclut NULL et NOT IN (sous-requête contenant NULL) renvoie 0 ligne !',
      'Anti-jointure : LEFT JOIN R ON ... WHERE R.pk IS NULL. Filtrer la table droite dans WHERE transforme silencieusement le LEFT JOIN en INNER JOIN !',
      'Division relationnelle (« TOUS ») : double NOT EXISTS (« aucun contre-exemple ») OU COUNT(DISTINCT x) = (SELECT COUNT(DISTINCT x) ...).',
      'Sous ONLY_FULL_GROUP_BY, chaque colonne de SELECT/HAVING (hors sous-requête) doit être dans GROUP BY ou agrégée ; toujours grouper par (EID, ENAME) car il y a deux SMITH dans company.sql !',
    ],
    coreConcepts: [
      {
        heading: 'Cas Limites des Sous-Requêtes (Scalaire, IN, EXISTS, ANY, ALL)',
        points: [
          'Sous-requête vide : x op ANY(∅) = FALSE, x op ALL(∅) = TRUE (vérité par vacuité !), IN(∅) = FALSE, NOT IN(∅) = TRUE.',
          'Piège NULL : x NOT IN (10, NULL) équivaut à (x<>10 AND x<>NULL) → jamais TRUE ! Filtrer WHERE col IS NOT NULL ou utiliser NOT EXISTS.',
          'Distinction à 4 niveaux (TP 2 partie 5) : « aucun emp < 1000 » (inclut dept vide), « au moins un < 1000 », « SEULEMENT des emps < 1000 », vs « TOUS les emps de l\'entreprise < 1000 » (inclusion inverse !).',
        ],
      },
      {
        heading: 'Algèbre Relationnelle Classique et Étendue (Sacs)',
        points: [
          'Opérateurs : σ (sélection), π (projection), ρ (renommage), × (produit), ⋈_C (thêta-jointure = σ_C(R × S)), ⋈ (naturelle). Priorité : [σ,π,ρ] > [×,⋈] > ∩ > [∪,-].',
          'Sacs (multiensembles) : Union = nR + nS, Intersection = min(nR, nS), Différence = max(nR - nS, 0). L\'idempotence (S ∪ S = S) ÉCHOUE sur les sacs !',
          'Opérateurs étendus : δ (DISTINCT), τ (ORDER BY — renvoie une LISTE, ni ensemble ni sac !), γ (GROUP BY + agrégats ; les NULL forment un groupe distinct).',
        ],
      },
    ],
    comparisons: [
      {
        title: 'COUNT(*) vs COUNT(col) vs AVG(col) vs AVG(COALESCE(col,0))',
        headers: ['Expression', 'Comportement sur NULL', 'Sur ensemble vide'],
        rows: [
          ['COUNT(*)', 'Compte TOUTES les lignes (y compris padding LEFT JOIN)', '0'],
          ['COUNT(col)', 'Compte uniquement les valeurs non NULL', '0'],
          ['SUM / AVG / MIN / MAX', 'Ignore les NULL', 'NULL'],
          ['AVG(COALESCE(col, 0))', 'Compte les NULL comme 0 dans la moyenne', 'NULL'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Division relationnelle (Employés ayant fait une mission dans TOUTES les villes)',
        language: 'sql',
        code: `SELECT e.*
FROM EMP e
WHERE NOT EXISTS (
  SELECT 1 FROM MISSION cities
  WHERE NOT EXISTS (
    SELECT 1 FROM MISSION m
    WHERE m.EID = e.EID AND m.MLOC = cities.MLOC
  )
);`,
      },
    ],
    examTraps: [
      'WHERE EID NOT IN (SELECT MGR FROM EMP) renvoie ZÉRO LIGNE car KING a MGR = NULL ! Corriger avec WHERE MGR IS NOT NULL ou NOT EXISTS.',
      'Interdit d\'écrire WHERE AVG(SAL) > 2000 ou MAX(AVG(SAL)) : utiliser HAVING et une sous-requête dans FROM ou >= ALL.',
      'Pour « au moins 5 employés et aucun salaire < 900 », filtrer WHERE SAL >= 900 est FAUX : il faut garder toutes les lignes et écrire HAVING COUNT(*) >= 5 AND MIN(SAL) >= 900 !',
      'COUNT(m.MLOC) sans DISTINCT échoue la division relationnelle si un employé a 2 missions dans la même ville (ex. BLAKE à CHICAGO).',
    ],
  },
  {
    chapterId: '03.db-constraints-triggers',
    chapterNumber: 3,
    title: 'Contraintes, Assertions et Triggers',
    tldr: 'Garantir l\'intégrité avec les politiques de clés étrangères (RESTRICT/CASCADE/SET NULL), les CHECK colonne/ligne, les Assertions globales et les Triggers ECA (SQL standard vs MySQL).',
    keyTakeaways: [
      'Un INSERT/UPDATE enfant avec une clé étrangère inexistante dans le parent est TOUJOURS rejeté quelle que soit la politique ON DELETE / ON UPDATE.',
      'Les politiques ON DELETE et ON UPDATE sont indépendantes ; SET NULL est incompatible avec une colonne NOT NULL ou faisant partie de la PK.',
      'Une contrainte CHECK passe sur TRUE ET sur UNKNOWN (seul FALSE viole CHECK !) → CHECK(SAL > 0) n\'interdit PAS NULL !',
      'Un DELETE peut violer AVG(SAL) <= 5000 en retirant un petit salaire ; un UPDATE changeant DID menace OLD.DID ET NEW.DID.',
      'Les triggers sont des règles ECA : BEFORE (valider/normaliser NEW) vs AFTER (journaliser/propager ; exécuté dans la même transaction, PAS après COMMIT).',
    ],
    coreConcepts: [
      {
        heading: 'CHECK et Assertions vs Limites MySQL',
        points: [
          'Un CHECK avec sous-requête (ex. beer IN (SELECT name FROM Beers)) n\'est vérifié qu\'à l\'écriture sur Sells, PAS lors d\'un DELETE dans Beers (moins fort qu\'une FK).',
          'MySQL interdit les sous-requêtes, références externes et fonctions non déterministes (CURRENT_DATE) dans CHECK, et ne supporte pas CREATE ASSERTION → émuler par triggers.',
          'Analyse minimale des assertions : FewBar (COUNT(Bars) <= COUNT(Drinkers)) n\'est menacée que par INSERT Bars et DELETE Drinkers.',
        ],
      },
      {
        heading: 'Triggers : SQL Standard vs MySQL',
        points: [
          'Disponibilité : INSERT → NEW ; DELETE → OLD ; UPDATE → OLD (lecture seule) et NEW (modifiable en BEFORE via SET NEW.col = ...).',
          'MySQL n\'a que FOR EACH ROW (pas FOR EACH STATEMENT ni INSTEAD OF), utilise IF + SIGNAL SQLSTATE \'45000\' et DELIMITER $$.',
          'Table d\'historique SALHIST : ne PAS mettre ON DELETE CASCADE et utiliser NOT (NEW.SAL <=> OLD.SAL) pour comparer les NULL en sécurité.',
        ],
      },
    ],
    snippets: [
      {
        title: 'Trigger MySQL BEFORE INSERT (Validation + Normalisation)',
        language: 'sql',
        code: `DELIMITER $$
CREATE TRIGGER emp_guard_ins
BEFORE INSERT ON EMP FOR EACH ROW
BEGIN
  IF NEW.SAL IS NULL OR NEW.SAL <= 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Salaire positif requis';
  END IF;
  IF NEW.HIRED > CURRENT_DATE THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Embauche future interdite';
  END IF;
  SET NEW.ENAME = UPPER(NEW.ENAME);
END$$
DELIMITER ;`,
      },
    ],
    examTraps: [
      'CHECK(SAL > 0) accepte SAL = NULL car NULL > 0 vaut UNKNOWN et CHECK ne rejette que FALSE !',
      'AFTER ne signifie JAMAIS « après COMMIT » : le trigger s\'exécute dans la même transaction et est annulé en cas de ROLLBACK.',
      'Les cascades FK natives de MySQL (ON DELETE CASCADE) ne déclenchent PAS les triggers des tables enfants !',
      'Un trigger MySQL ne couvre qu\'un seul événement : il faut créer BEFORE INSERT ET BEFORE UPDATE (et BEFORE DELETE pour une moyenne).',
    ],
  },
  {
    chapterId: '04.db-transactions-isolation',
    chapterNumber: 4,
    title: 'Transactions, Niveaux d\'Isolation, Deadlocks et JDBC',
    tldr: 'Maîtriser ACID, les commits/rollbacks implicites, les 3 phénomènes de lecture (Dirty/Fuzzy/Phantom), la matrice des 4 niveaux d\'isolation, les interblocages et l\'API JDBC.',
    keyTakeaways: [
      'ACID : Atomicité protège des pannes, Isolation protège de la concurrence, Durabilité survit aux crashs, Cohérence relève du programmeur + contraintes.',
      'Les instructions DDL (CREATE/ALTER/DROP TABLE) et un nouveau START TRANSACTION déclenchent un COMMIT IMPLICITE ; un crash/déconnexion déclenche un ROLLBACK IMPLICITE.',
      'Le niveau d\'isolation se fixe AVANT la 1re requête de la transaction et est un choix PERSONNEL : il contrôle ce que VOUS voyez, pas ce que voient les autres.',
      '4 niveaux : READ UNCOMMITTED (3 phénomènes), READ COMMITTED (bloque Dirty Read), REPEATABLE READ (bloque Dirty+Fuzzy ; défaut InnoDB), SERIALIZABLE (tout bloqué + équivalence sérielle).',
      'En JDBC, ne JAMAIS passer COMMIT/ROLLBACK/START TRANSACTION à executeUpdate() : utiliser conn.setAutoCommit(false), setTransactionIsolation(), commit() et rollback() dans catch(SQLException).',
    ],
    coreConcepts: [
      {
        heading: 'Les 3 Phénomènes de Lecture & Interleaving Sally/Joe',
        points: [
          'Dirty Read (lecture sale) : lire une modification non validée qui peut être annulée par ROLLBACK.',
          'Non-Repeatable / Fuzzy Read : relire la même ligne et obtenir une valeur différente suite à un UPDATE validé.',
          'Phantom Read (lecture fantôme) : réexécuter la même requête de plage et obtenir un nombre différent de lignes suite à un INSERT/DELETE validé.',
          'Sally (max)(min) + Joe (del)(ins) : en READ COMMITTED, (max)(del)(ins)(min) fait voir MAX(3.00) < MIN(3.50) !',
        ],
      },
      {
        heading: 'Deadlocks et Compromis Concurrence / Isolation',
        points: [
          'Pessimiste (verrous) vs Optimiste (estampilles) : monter le niveau d\'isolation réduit le débit concurrent.',
          'Deadlock (MySQL Error 1213) : T1 verrouille pid=1 et attend pid=2 pendant que T2 verrouille pid=2 et attend pid=1.',
          'Prévention : acquérir les verrous dans un ordre global identique pour toutes les transactions.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Matrice SQL Standard : Niveaux d\'Isolation vs Phénomènes',
        headers: ['Niveau d\'Isolation', 'Dirty Read', 'Fuzzy Read', 'Phantom Read'],
        rows: [
          ['READ UNCOMMITTED', 'Possible', 'Possible', 'Possible'],
          ['READ COMMITTED', 'Impossible', 'Possible', 'Possible'],
          ['REPEATABLE READ (défaut InnoDB)', 'Impossible', 'Impossible', 'Possible (std SQL)'],
          ['SERIALIZABLE', 'Impossible', 'Impossible', 'Impossible'],
        ],
      },
    ],
    examTraps: [
      'Si T1 tourne en SERIALIZABLE et T2 en READ UNCOMMITTED, T2 peut quand même faire un Dirty Read sur T1 !',
      'Exécuter CREATE TABLE dans une transaction ouverte valide (COMMIT) silencieusement toutes les écritures précédentes !',
      'SERIALIZABLE est PLUS fort que la simple absence des 3 phénomènes : il garantit une exécution équivalente à un ordre sériel.',
      'Sous MySQL, les transactions exigent le moteur ENGINE=InnoDB.',
    ],
  },
  {
    chapterId: '05.db-sql-psm-procedures',
    chapterNumber: 5,
    title: 'SQL/PSM : Procédures Stockées, Fonctions et Curseurs',
    tldr: 'Programmer côté serveur en SQL/PSM et MySQL : modes IN/OUT/INOUT, IF/ELSEIF/CASE, LOOP/WHILE/REPEAT, SELECT INTO, curseurs, SQLSTATE \'02000\' et handlers MySQL.',
    keyTakeaways: [
      'Procédures : CREATE PROCEDURE, appelées par CALL ; Fonctions : CREATE FUNCTION ... RETURNS <type>, utilisées dans les expressions SQL.',
      'Paramètres SQL/PSM : (mode nom type) avec IN (lecture), OUT (écriture), INOUT (les deux).',
      'Particularité SQL/PSM standard : RETURN <expr> fixe la valeur de retour SANS arrêter immédiatement la fonction (contrairement au C/MySQL).',
      'Un SELECT libre est interdit en PSM standard : utiliser (1) SET v = (sous-requête scalaire), (2) SELECT ... INTO v, ou (3) un Curseur.',
      'Cycle curseur : DECLARE c CURSOR FOR ... → OPEN c → LOOP { FETCH c INTO ...; IF NotFound THEN LEAVE; } → CLOSE c (SQLSTATE \'02000\' = fin).',
    ],
    coreConcepts: [
      {
        heading: 'Contrôle de Flux et Ordre Strict des Déclarations MySQL',
        points: [
          'Branches : IF ... THEN ... ELSEIF ... ELSE ... END IF; et CASE ... WHEN ... ELSE ... END CASE;',
          'Boucles : label: LOOP ... LEAVE label; END LOOP; | WHILE cond DO ... END WHILE; | REPEAT ... UNTIL cond END REPEAT;',
          'Ordre obligatoire dans MySQL BEGIN...END : 1. Variables locales → 2. Curseurs → 3. Handlers (CONTINUE HANDLER FOR NOT FOUND).',
        ],
      },
    ],
    snippets: [
      {
        title: 'Modèle Curseur + Handler NOT FOUND (MySQL)',
        language: 'sql',
        code: `DECLARE v_done INT DEFAULT 0;
DECLARE v_dname VARCHAR(20);
DECLARE cur CURSOR FOR SELECT DNAME FROM DEPT;
DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_done = 1;

OPEN cur;
read_loop: LOOP
  FETCH cur INTO v_dname;
  IF v_done = 1 THEN LEAVE read_loop; END IF;
  -- traiter v_dname
END LOOP;
CLOSE cur;`,
      },
    ],
    examTraps: [
      'Tester IF v_done = 1 APRÈS le traitement au lieu d\'IMMÉDIATEMENT après FETCH traite la dernière ligne DEUX FOIS !',
      'SQLSTATE \'00000\' = OK, \'02000\' = Aucun tuple trouvé, \'45000\' = erreur utilisateur (SIGNAL).',
      'Déclarer une variable après un CURSOR ou un HANDLER provoque une erreur de syntaxe en MySQL.',
    ],
  },
  {
    chapterId: '06.db-oracle-plsql',
    chapterNumber: 6,
    title: 'Oracle PL/SQL : Triggers, %TYPE, %ROWTYPE et Curseurs',
    tldr: 'Maîtriser le dialecte Oracle PL/SQL : règles de :NEW/:OLD, interdiction de mutation sur chaîne de FK, paramètres nom-mode-type, :=, ELSIF, %TYPE/%ROWTYPE et EXIT WHEN c%NOTFOUND.',
    keyTakeaways: [
      'Triggers Oracle : pas de REFERENCING, utilisation automatique de :NEW / :OLD avec deux-points dans le corps (SANS deux-points dans WHEN !), terminés par "/".',
      'Restriction Oracle anti-boucle infinie : un trigger sur R ne peut modifier ni R, ni AUCUNE table reliée à R par une chaîne de clés étrangères !',
      'Paramètres PL/SQL : (nom mode type) avec IN OUT (deux mots), mot-clé AS après les paramètres, pas de DECLARE devant chaque variable locale.',
      'Affectation par := (sans SET), ELSIF (sans second E), types NUMBER/VARCHAR2, types ancrés R.x%TYPE et R%ROWTYPE (ou curseur%ROWTYPE).',
      'Curseurs : CURSOR c IS <requête>; et sortie par EXIT WHEN c%NOTFOUND; — exécution via EXEC proc(...) ou BEGIN proc(...); END; /.',
    ],
    coreConcepts: [
      {
        heading: 'Blocs Anonymes et Exceptions',
        points: [
          'Un bloc anonyme ([DECLARE ...] BEGIN ... END; /) s\'exécute directement dans sqlplus / Oracle Live SQL.',
          'Les fonctions utilisent RETURN <type> AS (au singulier, pas RETURNS) et affichent avec DBMS_OUTPUT.PUT_LINE(...).',
          'Gestion d\'erreur par EXCEPTION WHEN NO_DATA_FOUND THEN ... ou exception personnalisée RAISE e_no_emps.',
        ],
      },
    ],
    comparisons: [
      {
        title: 'Différences clés : SQL/PSM (MySQL) vs Oracle PL/SQL',
        headers: ['Élément', 'SQL/PSM / MySQL', 'Oracle PL/SQL'],
        rows: [
          ['Paramètres', 'IN b CHAR(20) / INOUT', 'b IN Sells.beer%TYPE / IN OUT'],
          ['Affectation', 'SET x = y;', 'x := y;'],
          ['Sinon Si', 'ELSEIF', 'ELSIF'],
          ['Curseur', 'DECLARE c CURSOR FOR ...;', 'CURSOR c IS ...;'],
          ['Sortie boucle', 'IF NotFound THEN LEAVE lbl;', 'EXIT WHEN c%NOTFOUND;'],
          ['En-tête fonction', 'RETURNS type', 'RETURN type AS'],
          ['Trigger NEW/OLD', 'NEW.col / OLD.col', ':NEW.col / :OLD.col (corps)'],
        ],
      },
    ],
    snippets: [
      {
        title: 'Procédure PL/SQL avec Curseur et %ROWTYPE',
        language: 'sql',
        code: `CREATE OR REPLACE PROCEDURE JoeGouge AS
  CURSOR c IS SELECT beer, price FROM Sells WHERE bar = 'Joe''s Bar';
  bp c%ROWTYPE;
BEGIN
  OPEN c;
  LOOP
    FETCH c INTO bp;
    EXIT WHEN c%NOTFOUND;
    IF bp.price < 3.00 THEN
      UPDATE Sells SET price = bp.price + 1.00
      WHERE bar = 'Joe''s Bar' AND beer = bp.beer;
    END IF;
  END LOOP;
  CLOSE c;
END;
/`,
      },
    ],
    examTraps: [
      'Dans un trigger Oracle, :NEW et :OLD prennent « : » dans BEGIN...END, mais PAS dans la clause WHEN (...) !',
      'Si R.a → S.b et T.c → S.b, un trigger Oracle sur R ne peut modifier NI R, NI S, NI T !',
      'L\'affectation PL/SQL utilise := (sans SET), mais un UPDATE SQL à l\'intérieur garde bien UPDATE ... SET col = val !',
      'Oublier le « / » seul sur la dernière ligne empêche Oracle de compiler ou d\'exécuter le bloc.',
    ],
  },
];
