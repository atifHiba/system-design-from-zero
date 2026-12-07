import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'La question n’est pas « quelle base est la meilleure ? », mais « quelle forme ont mes données, et comment vais-je les lire ? ».',
    en: 'The question isn’t “which database is best?”, but “what shape is my data, and how will I read it?”.',
  },
  prerequisites: { fr: 'Leçons 01 à 04. Avoir déjà écrit une requête SQL aide.', en: 'Lessons 01 to 04. Having written a SQL query helps.' },
  objectives: [
    { fr: 'Expliquer le modèle **relationnel** : tables, clés, **JOIN**.', en: 'Explain the **relational** model: tables, keys, **JOIN**.' },
    { fr: 'Comprendre les garanties **ACID** d’une transaction.', en: 'Understand the **ACID** guarantees of a transaction.' },
    { fr: 'Reconnaître les 4 familles **NoSQL** et leur usage.', en: 'Recognize the 4 **NoSQL** families and their use cases.' },
    { fr: 'Choisir une base à partir des besoins, pas de la mode.', en: 'Pick a database from the needs, not the hype.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Ton application grandit. Première décision : sortir la base de données du serveur web. On sépare le **web tier** (le code qui répond au trafic) et le **data tier** (les données). Chacun peut alors grandir selon sa propre charge. Deuxième décision, plus importante : **quel type** de base de données ?',
            en: 'Your app is growing. First decision: move the database out of the web server. We split the **web tier** (the code that handles traffic) from the **data tier** (the data). Each can then grow with its own load. Second decision, a bigger one: **which kind** of database?',
          },
        },
      ],
    },
    {
      id: 'relational',
      title: { fr: 'SQL : les bases relationnelles', en: 'SQL: relational databases' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Une base **relationnelle** (RDBMS) range les données dans des **tables** : des **columns** (les champs, avec un type) et des **rows** (les enregistrements). Chaque ligne a une **primary key** unique. Une table pointe vers une autre avec une **foreign key**. Le **schéma** (la structure) est défini à l’avance. Exemples : PostgreSQL, MySQL, Oracle, SQLite.',
            en: 'A **relational** database (RDBMS) stores data in **tables**: **columns** (typed fields) and **rows** (records). Each row has a unique **primary key**. A table points to another one with a **foreign key**. The **schema** (the structure) is defined upfront. Examples: PostgreSQL, MySQL, Oracle, SQLite.',
          },
        },
      ],
      sub: [
        {
          id: 'join',
          title: { fr: 'Le JOIN', en: 'The JOIN' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Grâce aux clés, on stocke chaque information **une seule fois** et on la recombine à la lecture avec un **JOIN**. Le client « Sara » existe une fois dans `customers` ; ses commandes dans `orders` pointent vers elle.',
                en: 'Thanks to keys, each piece of information is stored **once** and recombined at read time with a **JOIN**. Customer “Sara” exists once in `customers`; her orders in `orders` point to her.',
              },
            },
            {
              kind: 'code',
              title: { fr: 'Qui a commandé quoi ?', en: 'Who ordered what?' },
              language: 'sql',
              code: `SELECT c.name, p.name AS product
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN products  p ON p.id = o.product_id;`,
              result: ` name  | product
-------+------------
 Sara  | Crayon box
 Bilal | Notebook`,
            },
          ],
        },
        {
          id: 'acid',
          title: { fr: 'Les transactions ACID', en: 'ACID transactions' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Une **transaction** regroupe plusieurs opérations en une seule unité. L’exemple classique est le virement : retirer 100 du compte A **et** ajouter 100 au compte B. Les bases SQL garantissent **ACID** :',
                en: 'A **transaction** groups several operations into one unit. The classic example is a transfer: remove 100 from account A **and** add 100 to account B. SQL databases guarantee **ACID**:',
              },
            },
            {
              kind: 'table',
              head: [{ fr: 'Lettre', en: 'Letter' }, { fr: 'Garantie', en: 'Guarantee' }, { fr: 'Dans le virement', en: 'In the transfer' }],
              rows: [
                [{ fr: '**A**tomicity', en: '**A**tomicity' }, { fr: 'Tout ou rien', en: 'All or nothing' }, { fr: 'Jamais d’argent retiré sans être ajouté', en: 'Money is never removed without being added' }],
                [{ fr: '**C**onsistency', en: '**C**onsistency' }, { fr: 'D’un état valide à un autre', en: 'From one valid state to another' }, { fr: 'Le solde ne devient jamais négatif si c’est interdit', en: 'Balance never goes negative if forbidden' }],
                [{ fr: '**I**solation', en: '**I**solation' }, { fr: 'Les transactions ne se gênent pas', en: 'Transactions don’t interfere' }, { fr: 'Deux virements simultanés ne s’écrasent pas', en: 'Two simultaneous transfers don’t overwrite each other' }],
                [{ fr: '**D**urability', en: '**D**urability' }, { fr: 'Ce qui est validé reste', en: 'What is committed stays' }, { fr: 'Même si le serveur s’éteint juste après', en: 'Even if the server shuts down right after' }],
              ],
            },
            {
              kind: 'code',
              title: { fr: 'Un virement en SQL', en: 'A transfer in SQL' },
              language: 'sql',
              code: `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE id = 'A';
UPDATE accounts SET balance = balance + 100 WHERE id = 'B';
COMMIT;  -- both lines, or none (ROLLBACK)`,
              result: `BEGIN
UPDATE 1
UPDATE 1
COMMIT`,
            },
          ],
        },
      ],
    },
    {
      id: 'nosql',
      title: { fr: 'NoSQL : quatre familles', en: 'NoSQL: four families' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: '**NoSQL** regroupe les bases **non relationnelles**. Elles abandonnent une partie des garanties ou de la flexibilité des requêtes pour gagner en **vitesse**, en **flexibilité de schéma** ou en **capacité à grandir** sur beaucoup de machines.',
            en: '**NoSQL** groups the **non-relational** databases. They give up some guarantees or query flexibility to gain **speed**, **schema flexibility** or the **ability to grow** across many machines.',
          },
        },
        {
          kind: 'table',
          head: [{ fr: 'Famille', en: 'Family' }, { fr: 'Comment elle range', en: 'How it stores' }, { fr: 'Idéale pour', en: 'Great for' }, { fr: 'Exemples', en: 'Examples' }],
          rows: [
            [{ fr: '**Document**', en: '**Document**' }, { fr: 'Des documents JSON, avec données imbriquées', en: 'JSON documents, with nested data' }, { fr: 'Catalogues, profils, contenus', en: 'Catalogs, profiles, content' }, { fr: 'MongoDB', en: 'MongoDB' }],
            [{ fr: '**Key-value**', en: '**Key-value**' }, { fr: 'Clé → valeur, souvent en RAM', en: 'Key → value, often in RAM' }, { fr: 'Cache, sessions, compteurs', en: 'Cache, sessions, counters' }, { fr: 'Redis, Memcached', en: 'Redis, Memcached' }],
            [{ fr: '**Wide-column**', en: '**Wide-column**' }, { fr: 'Lignes avec des colonnes dynamiques', en: 'Rows with dynamic columns' }, { fr: 'Énormes volumes, beaucoup d’écritures', en: 'Huge volumes, heavy writes' }, { fr: 'Cassandra, ScyllaDB', en: 'Cassandra, ScyllaDB' }],
            [{ fr: '**Graph**', en: '**Graph**' }, { fr: 'Des nœuds et des relations', en: 'Nodes and relationships' }, { fr: 'Réseaux sociaux, recommandations, fraude', en: 'Social networks, recommendations, fraud' }, { fr: 'Neo4j', en: 'Neo4j' }],
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : les mêmes données, 5 façons', en: 'Playground: the same data, 5 ways' },
      blocks: [
        { kind: 'p', text: { fr: 'Clique sur chaque onglet : ce sont les mêmes clients et produits, rangés par cinq types de bases différents.', en: 'Click each tab: it’s the same customers and products, stored by five different kinds of database.' } },
        { kind: 'playground' },
      ],
    },
    {
      id: 'how-to-choose',
      title: { fr: 'Comment choisir', en: 'How to choose' },
      blocks: [
        {
          kind: 'table',
          head: [{ fr: 'Si…', en: 'If…' }, { fr: 'Alors…', en: 'Then…' }],
          rows: [
            [{ fr: 'Les données ont des relations claires (clients, commandes, factures)', en: 'Data has clear relationships (customers, orders, invoices)' }, { fr: 'SQL', en: 'SQL' }],
            [{ fr: 'Tu as besoin de transactions fiables (argent, stock)', en: 'You need reliable transactions (money, stock)' }, { fr: 'SQL', en: 'SQL' }],
            [{ fr: 'Il faut une latence de l’ordre de la milliseconde', en: 'You need millisecond latency' }, { fr: 'Key-value (souvent en complément)', en: 'Key-value (often alongside)' }],
            [{ fr: 'La structure change souvent, données semi-structurées', en: 'Structure changes often, semi-structured data' }, { fr: 'Document', en: 'Document' }],
            [{ fr: 'Des milliards d’écritures (logs, capteurs, activité)', en: 'Billions of writes (logs, sensors, activity)' }, { fr: 'Wide-column', en: 'Wide-column' }],
            [{ fr: 'La valeur est dans les relations entre éléments', en: 'The value is in the relationships' }, { fr: 'Graph', en: 'Graph' }],
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: { fr: 'Le bon réflexe', en: 'The right reflex' },
          text: {
            fr: 'Dans le doute, commence par PostgreSQL. Ajoute une autre base seulement quand un besoin précis l’exige. La plupart des grands systèmes utilisent plusieurs bases à la fois (on appelle ça la **polyglot persistence**).',
            en: 'When in doubt, start with PostgreSQL. Add another database only when a specific need requires it. Most large systems use several databases at once (this is called **polyglot persistence**).',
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
            { fr: '« NoSQL est plus rapide » : faux en général. Ça dépend de la requête et de la forme des données.', en: '“NoSQL is faster”: false in general. It depends on the query and the data shape.' },
            { fr: '« Schemaless » ne veut pas dire « sans schéma » : le schéma est juste caché dans le code de l’application.', en: '“Schemaless” doesn’t mean “no schema”: the schema just hides in the application code.' },
            { fr: 'Mettre des données très relationnelles dans une base document, puis recoder des JOIN à la main.', en: 'Putting highly relational data in a document store, then re-coding JOINs by hand.' },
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
            { fr: 'SQL = tables, clés, JOIN, transactions ACID.', en: 'SQL = tables, keys, JOIN, ACID transactions.' },
            { fr: 'NoSQL = document, key-value, wide-column, graph.', en: 'NoSQL = document, key-value, wide-column, graph.' },
            { fr: 'On choisit selon la forme des données et la façon de les lire.', en: 'Choose based on the data shape and how you read it.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Un virement doit retirer ET ajouter de l’argent, ou ne rien faire. Quelle propriété ?', en: 'A transfer must remove AND add money, or do nothing. Which property?' },
      options: [{ fr: 'Atomicity', en: 'Atomicity' }, { fr: 'Durability', en: 'Durability' }, { fr: 'Isolation', en: 'Isolation' }],
      answer: 0,
      explain: { fr: 'Atomicity = tout ou rien.', en: 'Atomicity = all or nothing.' },
    },
    {
      question: { fr: 'Tu veux stocker les sessions avec une latence d’une milliseconde. Quelle famille ?', en: 'You want to store sessions with 1 ms latency. Which family?' },
      options: [{ fr: 'Key-value', en: 'Key-value' }, { fr: 'Graph', en: 'Graph' }, { fr: 'Wide-column', en: 'Wide-column' }],
      answer: 0,
      explain: { fr: 'Une clé (l’ID de session) → une valeur, en RAM : Redis.', en: 'One key (the session ID) → one value, in RAM: Redis.' },
    },
    {
      question: { fr: '« Les amis de mes amis qui aiment ce produit » : quelle base est la plus naturelle ?', en: '“Friends of my friends who like this product”: which database is most natural?' },
      options: [{ fr: 'Graph', en: 'Graph' }, { fr: 'Key-value', en: 'Key-value' }, { fr: 'Document', en: 'Document' }],
      answer: 0,
      explain: { fr: 'La valeur est dans les relations : c’est exactement ce que fait une base graph.', en: 'The value is in the relationships: exactly what a graph database does.' },
    },
  ],
  keyTerms: [
    { term: 'RDBMS', def: { fr: 'Base relationnelle : tables liées par des clés.', en: 'Relational database: tables linked by keys.' } },
    { term: 'Primary key', def: { fr: 'Identifiant unique d’une ligne.', en: 'Unique identifier of a row.' } },
    { term: 'Foreign key', def: { fr: 'Colonne qui pointe vers la primary key d’une autre table.', en: 'Column pointing to another table’s primary key.' } },
    { term: 'JOIN', def: { fr: 'Combiner les lignes de plusieurs tables à la lecture.', en: 'Combining rows from several tables at read time.' } },
    { term: 'ACID', def: { fr: 'Atomicity, Consistency, Isolation, Durability.', en: 'Atomicity, Consistency, Isolation, Durability.' } },
    { term: 'NoSQL', def: { fr: 'Bases non relationnelles : document, key-value, wide-column, graph.', en: 'Non-relational databases: document, key-value, wide-column, graph.' } },
    { term: 'Polyglot persistence', def: { fr: 'Utiliser plusieurs types de bases dans un même système.', en: 'Using several kinds of databases in one system.' } },
  ],
}

export default lesson
