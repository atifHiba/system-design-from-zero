import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Chercher un nom dans un livre de 1 000 pages sans index, c’est lire 1 000 pages. Avec un index, c’est 3 coups d’œil.',
    en: 'Finding a name in a 1,000-page book without an index means reading 1,000 pages. With an index, it’s 3 glances.',
  },
  prerequisites: { fr: 'Leçon 09 (SQL). Savoir écrire un `SELECT … WHERE`.', en: 'Lesson 09 (SQL). Knowing how to write a `SELECT … WHERE`.' },
  objectives: [
    { fr: 'Expliquer pourquoi une requête sans index fait un **full table scan**.', en: 'Explain why a query without an index does a **full table scan**.' },
    { fr: 'Comprendre comment un **B-tree** trouve une ligne en quelques étapes.', en: 'Understand how a **B-tree** finds a row in a few steps.' },
    { fr: 'Créer un index et le vérifier avec **EXPLAIN**.', en: 'Create an index and check it with **EXPLAIN**.' },
    { fr: 'Connaître le coût d’un index et la règle des **composite indexes**.', en: 'Know the cost of an index and the rule of **composite indexes**.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Ta table `users` a 10 millions de lignes. La page de connexion exécute `SELECT * FROM users WHERE email = ?`. Sans aide, la base n’a pas le choix : elle lit **chaque ligne**, une par une, jusqu’à trouver la bonne. C’est un **full table scan** : 3 secondes pour une connexion. Avec 500 connexions par seconde, la base s’effondre.',
            en: 'Your `users` table has 10 million rows. The login page runs `SELECT * FROM users WHERE email = ?`. Without help, the database has no choice: it reads **every row**, one by one, until it finds the right one. That’s a **full table scan**: 3 seconds for one login. With 500 logins per second, the database collapses.',
          },
        },
      ],
    },
    {
      id: 'the-concept',
      title: { fr: 'Le concept', en: 'The concept' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Un **index** est une structure à part, **triée** sur une ou plusieurs colonnes, qui pointe vers les lignes de la table. Exactement comme l’index à la fin d’un livre : les mots sont triés, et chacun renvoie à un numéro de page. Comme les valeurs sont triées, la base n’a plus besoin de tout lire : elle « saute » directement au bon endroit.',
            en: 'An **index** is a separate structure, **sorted** on one or more columns, that points to the table’s rows. Exactly like the index at the end of a book: words are sorted, and each one points to a page number. Because values are sorted, the database no longer reads everything: it “jumps” straight to the right place.',
          },
        },
      ],
      sub: [
        {
          id: 'btree',
          title: { fr: 'Le B-tree', en: 'The B-tree' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'La plupart des bases (PostgreSQL, MySQL) utilisent un **B-tree** : un arbre dont chaque nœud contient des centaines de clés triées. La racine dit « les emails de a à f sont à gauche, de g à m au milieu… ». On descend de niveau en niveau jusqu’à la **feuille** qui contient la clé et l’adresse de la ligne. Avec des nœuds de ~500 clés, **3 ou 4 niveaux suffisent pour 100 millions de lignes**.',
                en: 'Most databases (PostgreSQL, MySQL) use a **B-tree**: a tree where each node holds hundreds of sorted keys. The root says “emails from a to f are on the left, g to m in the middle…”. We go down level by level to the **leaf** that holds the key and the row’s address. With nodes of ~500 keys, **3 or 4 levels are enough for 100 million rows**.',
              },
            },
            {
              kind: 'table',
              head: [{ fr: 'Lignes', en: 'Rows' }, { fr: 'Full scan (comparaisons)', en: 'Full scan (comparisons)' }, { fr: 'B-tree (niveaux lus)', en: 'B-tree (levels read)' }],
              rows: [
                [{ fr: '1 000', en: '1,000' }, { fr: '~1 000', en: '~1,000' }, { fr: '2', en: '2' }],
                [{ fr: '1 million', en: '1 million' }, { fr: '~1 000 000', en: '~1,000,000' }, { fr: '3', en: '3' }],
                [{ fr: '100 millions', en: '100 million' }, { fr: '~100 000 000', en: '~100,000,000' }, { fr: '3–4', en: '3–4' }],
              ],
            },
          ],
        },
        {
          id: 'cost',
          title: { fr: 'Le prix d’un index', en: 'The price of an index' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Un index n’est pas gratuit : c’est un **trade-off**. Il prend de la **place** sur le disque, et chaque `INSERT`, `UPDATE` ou `DELETE` doit aussi **mettre à jour tous les index** de la table. Plus d’index = lectures plus rapides, mais écritures plus lentes. On indexe donc les colonnes réellement utilisées dans les `WHERE`, `JOIN` et `ORDER BY` fréquents.',
                en: 'An index isn’t free: it’s a **trade-off**. It takes **space** on disk, and every `INSERT`, `UPDATE` or `DELETE` must also **update every index** of the table. More indexes = faster reads, but slower writes. So we index the columns really used in frequent `WHERE`, `JOIN` and `ORDER BY` clauses.',
              },
            },
          ],
        },
        {
          id: 'composite',
          title: { fr: 'Les composite indexes', en: 'Composite indexes' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Un **composite index** porte sur plusieurs colonnes, par exemple `(last_name, first_name)`. Il est trié d’abord par nom, puis par prénom. Règle du **leftmost prefix** : il aide `WHERE last_name = ?` et `WHERE last_name = ? AND first_name = ?`, mais **pas** `WHERE first_name = ?` seul, comme un annuaire trié par nom ne t’aide pas à trouver tous les « Sara ».',
                en: 'A **composite index** covers several columns, for example `(last_name, first_name)`. It’s sorted by last name first, then by first name. **Leftmost prefix** rule: it helps `WHERE last_name = ?` and `WHERE last_name = ? AND first_name = ?`, but **not** `WHERE first_name = ?` alone, just as a phone book sorted by last name doesn’t help you find every “Sara”.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : full scan contre B-tree', en: 'Playground: full scan vs B-tree' },
      blocks: [
        { kind: 'p', text: { fr: 'Cherche le même email avec les deux méthodes et compare le nombre de comparaisons.', en: 'Search the same email with both methods and compare the number of comparisons.' } },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'En vrai : EXPLAIN ANALYZE', en: 'For real: EXPLAIN ANALYZE' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'Avant l’index', en: 'Before the index' },
          language: 'sql',
          code: `EXPLAIN ANALYZE
SELECT * FROM users WHERE email = 'sara@demo.com';`,
          result: `Seq Scan on users  (rows=1)
  Filter: (email = 'sara@demo.com')
  Rows Removed by Filter: 9999999
Execution Time: 2874.311 ms`,
        },
        {
          kind: 'code',
          title: { fr: 'Après l’index', en: 'After the index' },
          language: 'sql',
          code: `CREATE INDEX idx_users_email ON users (email);

EXPLAIN ANALYZE
SELECT * FROM users WHERE email = 'sara@demo.com';`,
          result: `Index Scan using idx_users_email on users  (rows=1)
  Index Cond: (email = 'sara@demo.com')
Execution Time: 0.041 ms`,
        },
        {
          kind: 'p',
          text: {
            fr: '`Seq Scan` = full table scan (9 999 999 lignes lues pour rien). `Index Scan` = la base a utilisé l’index. Résultat : **70 000 fois plus rapide**. `EXPLAIN` est ton meilleur outil pour vérifier qu’une requête utilise bien un index.',
            en: '`Seq Scan` = full table scan (9,999,999 rows read for nothing). `Index Scan` = the database used the index. Result: **70,000 times faster**. `EXPLAIN` is your best tool to check that a query really uses an index.',
          },
        },
      ],
    },
    {
      id: 'mistakes',
      title: { fr: 'Erreurs fréquentes', en: 'Common mistakes' },
      blocks: [
        {
          kind: 'list',
          items: [
            { fr: 'Indexer toutes les colonnes « au cas où » : les écritures deviennent lentes.', en: 'Indexing every column “just in case”: writes become slow.' },
            { fr: 'Écrire `WHERE LOWER(email) = ?` : la fonction empêche d’utiliser l’index sur `email` (il faut un index sur `LOWER(email)`).', en: 'Writing `WHERE LOWER(email) = ?`: the function prevents using the index on `email` (you need an index on `LOWER(email)`).' },
            { fr: 'Indexer une colonne avec très peu de valeurs différentes (un booléen) : l’index n’élimine presque rien. On dit que sa **selectivity** est faible.', en: 'Indexing a column with very few distinct values (a boolean): the index filters almost nothing. Its **selectivity** is low.' },
          ],
        },
      ],
    },
    {
      id: 'summary',
      title: { fr: 'Résumé', en: 'Summary' },
      blocks: [
        {
          kind: 'list',
          items: [
            { fr: 'Sans index : full table scan, le temps grandit avec la table.', en: 'Without an index: full table scan, time grows with the table.' },
            { fr: 'Avec un B-tree : quelques niveaux, même pour des centaines de millions de lignes.', en: 'With a B-tree: a few levels, even for hundreds of millions of rows.' },
            { fr: 'Trade-off : lectures rapides contre écritures plus lentes et plus d’espace.', en: 'Trade-off: fast reads against slower writes and more space.' },
            { fr: 'Toujours vérifier avec `EXPLAIN`.', en: 'Always check with `EXPLAIN`.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: '`EXPLAIN` affiche `Seq Scan on orders`. Que se passe-t-il ?', en: '`EXPLAIN` shows `Seq Scan on orders`. What is happening?' },
      options: [{ fr: 'La base lit toute la table', en: 'The database reads the whole table' }, { fr: 'La base utilise un index', en: 'The database uses an index' }, { fr: 'La requête est en cache', en: 'The query is cached' }],
      answer: 0,
      explain: { fr: 'Seq Scan = lecture séquentielle de toutes les lignes : un full table scan.', en: 'Seq Scan = sequential read of every row: a full table scan.' },
    },
    {
      question: { fr: 'Index sur `(country, city)`. Quelle requête NE peut PAS l’utiliser ?', en: 'Index on `(country, city)`. Which query CANNOT use it?' },
      options: [{ fr: '`WHERE city = \'Rabat\'`', en: '`WHERE city = \'Rabat\'`' }, { fr: '`WHERE country = \'MA\'`', en: '`WHERE country = \'MA\'`' }, { fr: '`WHERE country = \'MA\' AND city = \'Rabat\'`', en: '`WHERE country = \'MA\' AND city = \'Rabat\'`' }],
      answer: 0,
      explain: { fr: 'Règle du leftmost prefix : sans `country`, l’index trié par pays n’aide pas.', en: 'Leftmost prefix rule: without `country`, the index sorted by country doesn’t help.' },
    },
    {
      question: { fr: 'Quel est le coût principal d’un index en plus ?', en: 'What is the main cost of one more index?' },
      options: [{ fr: 'Des écritures plus lentes', en: 'Slower writes' }, { fr: 'Des lectures plus lentes', en: 'Slower reads' }, { fr: 'Aucun coût', en: 'No cost' }],
      answer: 0,
      explain: { fr: 'Chaque écriture doit aussi mettre à jour l’index.', en: 'Every write must also update the index.' },
    },
  ],
  keyTerms: [
    { term: 'Index', def: { fr: 'Structure triée qui permet de trouver des lignes sans lire toute la table.', en: 'Sorted structure that finds rows without reading the whole table.' } },
    { term: 'Full table scan', def: { fr: 'Lire toutes les lignes d’une table pour en trouver quelques-unes.', en: 'Reading every row of a table to find a few.' } },
    { term: 'B-tree', def: { fr: 'Arbre équilibré de clés triées, la structure d’index la plus courante.', en: 'Balanced tree of sorted keys, the most common index structure.' } },
    { term: 'Composite index', def: { fr: 'Index sur plusieurs colonnes, utilisable de gauche à droite.', en: 'Index on several columns, usable from left to right.' } },
    { term: 'Selectivity', def: { fr: 'À quel point une colonne distingue les lignes (beaucoup de valeurs = forte).', en: 'How well a column distinguishes rows (many values = high).' } },
    { term: 'EXPLAIN', def: { fr: 'Commande SQL qui montre comment la base exécute une requête.', en: 'SQL command showing how the database runs a query.' } },
  ],
}

export default lesson
