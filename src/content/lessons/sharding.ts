import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Quand une seule base ne peut plus tout porter, on ne l’agrandit plus : on la découpe.',
    en: 'When one database can no longer carry everything, you stop growing it: you split it.',
  },
  prerequisites: { fr: 'Leçons 10 (index) et 11 (réplication).', en: 'Lessons 10 (indexes) and 11 (replication).' },
  objectives: [
    { fr: 'Expliquer le **sharding** (horizontal partitioning).', en: 'Explain **sharding** (horizontal partitioning).' },
    { fr: 'Comparer **range**, **hash** et **consistent hashing**.', en: 'Compare **range**, **hash** and **consistent hashing**.' },
    { fr: 'Choisir une bonne **shard key**.', en: 'Choose a good **shard key**.' },
    { fr: 'Connaître le prix du sharding et quand l’éviter.', en: 'Know the price of sharding and when to avoid it.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Tu as déjà des index (leçon 10), un cache (07) et des replicas (11). Mais ta table `messages` fait 8 To et reçoit 60 000 **écritures** par seconde. Les replicas n’aident pas : chaque écriture passe toujours par l’unique primary, et ses disques sont pleins. Il faut répartir **les données elles-mêmes** sur plusieurs machines.',
            en: 'You already have indexes (lesson 10), a cache (07) and replicas (11). But your `messages` table is 8 TB and receives 60,000 **writes** per second. Replicas don’t help: every write still goes through the single primary, and its disks are full. You need to spread **the data itself** across several machines.',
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
            fr: 'Le **sharding** (ou **horizontal partitioning**) découpe une table en morceaux par **lignes** : chaque morceau, appelé **shard**, vit sur sa propre base de données. Les utilisateurs 1 à 1 million sur le shard 1, les suivants sur le shard 2, etc. Chaque shard a moins de données et reçoit une partie des écritures. Une **shard key** (par exemple `user_id`) décide où va chaque ligne.',
            en: '**Sharding** (or **horizontal partitioning**) splits a table into pieces by **rows**: each piece, called a **shard**, lives on its own database. Users 1 to 1 million on shard 1, the next ones on shard 2, and so on. Each shard has less data and gets part of the writes. A **shard key** (for example `user_id`) decides where each row goes.',
          },
        },
        {
          kind: 'callout',
          tone: 'info',
          title: { fr: 'À ne pas confondre', en: 'Not to be confused with' },
          text: {
            fr: 'Le **vertical partitioning** découpe par **colonnes ou par tables** (les commandes sur une base, les produits sur une autre). Le sharding découpe une même table par **lignes**.',
            en: '**Vertical partitioning** splits by **columns or tables** (orders on one database, products on another). Sharding splits the same table by **rows**.',
          },
        },
      ],
      sub: [
        {
          id: 'strategies',
          title: { fr: 'Les stratégies', en: 'The strategies' },
          blocks: [
            {
              kind: 'table',
              head: [{ fr: 'Stratégie', en: 'Strategy' }, { fr: 'Comment', en: 'How' }, { fr: 'Point fort', en: 'Strength' }, { fr: 'Point faible', en: 'Weakness' }],
              rows: [
                [{ fr: '**Range**', en: '**Range**' }, { fr: 'Par plages : noms A–H, I–P, Q–Z', en: 'By ranges: names A–H, I–P, Q–Z' }, { fr: 'Simple, requêtes par plage faciles', en: 'Simple, easy range queries' }, { fr: '**Hot spots** : certaines plages sont bien plus remplies', en: '**Hot spots**: some ranges are much fuller' }],
                [{ fr: '**Hash**', en: '**Hash**' }, { fr: '`hash(user_id) % N`', en: '`hash(user_id) % N`' }, { fr: 'Répartition très équilibrée', en: 'Very even distribution' }, { fr: 'Changer N déplace presque toutes les données', en: 'Changing N moves almost all data' }],
                [{ fr: '**Consistent hashing**', en: '**Consistent hashing**' }, { fr: 'Clés et shards placés sur un anneau', en: 'Keys and shards placed on a ring' }, { fr: 'Ajouter un shard ne déplace qu’une petite partie', en: 'Adding a shard moves only a small part' }, { fr: 'Plus complexe à mettre en place', en: 'More complex to set up' }],
                [{ fr: '**Directory**', en: '**Directory**' }, { fr: 'Une table de correspondance clé → shard', en: 'A lookup table key → shard' }, { fr: 'Totalement flexible', en: 'Fully flexible' }, { fr: 'La table devient un point critique', en: 'The table becomes a critical point' }],
              ],
            },
          ],
        },
        {
          id: 'shard-key',
          title: { fr: 'Choisir la shard key', en: 'Choosing the shard key' },
          blocks: [
            {
              kind: 'list',
              items: [
                { fr: '**Beaucoup de valeurs différentes** (high cardinality) : `user_id` oui, `country` non.', en: '**Many distinct values** (high cardinality): `user_id` yes, `country` no.' },
                { fr: '**Répartition égale** : pas une clé où 80 % des lignes ont la même valeur.', en: '**Even distribution**: not a key where 80% of rows share the same value.' },
                { fr: '**Alignée sur les requêtes** : les requêtes fréquentes doivent toucher **un seul** shard. Si on cherche toujours « les messages d’un utilisateur », on shard par `user_id`.', en: '**Aligned with queries**: frequent queries must hit **one** shard. If we always look for “a user’s messages”, we shard by `user_id`.' },
              ],
            },
            {
              kind: 'callout',
              tone: 'warn',
              title: { fr: 'Le problème de la célébrité', en: 'The celebrity problem' },
              text: {
                fr: 'Même avec une bonne clé, un compte avec 50 millions d’abonnés peut surcharger son shard : c’est une **hot key**. Les grands réseaux sociaux traitent ces comptes à part.',
                en: 'Even with a good key, an account with 50 million followers can overload its shard: that’s a **hot key**. Big social networks handle those accounts separately.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : répartir et ajouter un shard', en: 'Playground: distribute and add a shard' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Choisis une stratégie et regarde comment les utilisateurs se répartissent. Puis ajoute un 4e shard : avec `hash % N`, presque tout bouge ; avec le consistent hashing, seule une petite partie se déplace.',
            en: 'Pick a strategy and watch how users are distributed. Then add a 4th shard: with `hash % N`, almost everything moves; with consistent hashing, only a small part moves.',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'Dans le code : router vers le bon shard', en: 'In code: routing to the right shard' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'Hash sharding sur user_id', en: 'Hash sharding on user_id' },
          language: 'ts',
          code: `const shards = [db0, db1, db2]                 // 3 databases

function shardFor(userId: number) {
  const h = murmurHash(String(userId))           // spread the ids evenly
  return shards[h % shards.length]
}

async function getMessages(userId: number) {
  return shardFor(userId).query(
    'SELECT * FROM messages WHERE user_id = $1 ORDER BY sent_at DESC LIMIT 50',
    [userId],
  )                                              // one query, one shard
}`,
          result: `user 7     → shard 1
user 42    → shard 0
user 1337  → shard 2
user 7     → shard 1   (always the same shard)`,
        },
      ],
    },
    {
      id: 'price',
      title: { fr: 'Le prix du sharding', en: 'The price of sharding' },
      blocks: [
        {
          kind: 'list',
          items: [
            { fr: 'Les **JOIN** entre shards deviennent très coûteux : il faut interroger plusieurs bases et assembler dans le code.', en: '**JOINs** across shards become very expensive: you query several databases and assemble in code.' },
            { fr: 'Les **transactions** sur plusieurs shards perdent les garanties ACID simples.', en: '**Transactions** across several shards lose simple ACID guarantees.' },
            { fr: 'Le **resharding** (passer de 4 à 8 shards) est une opération longue et risquée.', en: '**Resharding** (going from 4 to 8 shards) is a long, risky operation.' },
            { fr: 'Les IDs auto-incrémentés se chevauchent : on utilise des **UUID** ou des IDs générés globalement.', en: 'Auto-increment IDs collide: we use **UUIDs** or globally generated IDs.' },
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: { fr: 'Dans quel ordre ?', en: 'In what order?' },
          text: {
            fr: 'Index → cache → vertical scaling → read replicas → et seulement ensuite, sharding. C’est le dernier recours, pas le premier.',
            en: 'Indexes → cache → vertical scaling → read replicas → and only then, sharding. It’s the last resort, not the first.',
          },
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
            { fr: 'Sharding = découper une table par lignes sur plusieurs bases.', en: 'Sharding = splitting a table by rows across several databases.' },
            { fr: 'La shard key décide de tout : nombreuses valeurs, bien réparties, alignées sur les requêtes.', en: 'The shard key decides everything: many values, evenly spread, aligned with queries.' },
            { fr: 'Consistent hashing : ajouter un shard déplace peu de données.', en: 'Consistent hashing: adding a shard moves little data.' },
            { fr: 'Puissant mais coûteux : à faire en dernier.', en: 'Powerful but costly: do it last.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Avec `hash(id) % 3`, on passe à 4 shards. Que se passe-t-il ?', en: 'With `hash(id) % 3`, we move to 4 shards. What happens?' },
      options: [{ fr: 'La plupart des clés changent de shard', en: 'Most keys change shard' }, { fr: 'Aucune clé ne bouge', en: 'No key moves' }, { fr: 'Seules les nouvelles clés vont sur le shard 4', en: 'Only new keys go to shard 4' }],
      answer: 0,
      explain: { fr: 'Le modulo change pour presque toutes les clés : ~75 % doivent être déplacées.', en: 'The modulo changes for almost every key: ~75% must be moved.' },
    },
    {
      question: { fr: 'Quelle shard key est la meilleure pour une messagerie ?', en: 'Which shard key is best for a messaging app?' },
      options: [{ fr: '`user_id`', en: '`user_id`' }, { fr: '`country`', en: '`country`' }, { fr: '`is_read` (booléen)', en: '`is_read` (boolean)' }],
      answer: 0,
      explain: { fr: 'Beaucoup de valeurs, bien réparties, et les requêtes cherchent les messages d’un utilisateur.', en: 'Many values, evenly spread, and queries look for one user’s messages.' },
    },
    {
      question: { fr: 'Les read replicas suffisent-elles à absorber 60 000 écritures par seconde ?', en: 'Can read replicas absorb 60,000 writes per second?' },
      options: [{ fr: 'Non, les écritures passent toutes par le primary', en: 'No, all writes go through the primary' }, { fr: 'Oui, chaque replica prend des écritures', en: 'Yes, each replica takes writes' }],
      answer: 0,
      explain: { fr: 'Les replicas multiplient les lectures, pas les écritures. Pour les écritures, il faut sharder.', en: 'Replicas multiply reads, not writes. For writes, you need sharding.' },
    },
  ],
  keyTerms: [
    { term: 'Sharding', def: { fr: 'Découper une table par lignes sur plusieurs bases de données.', en: 'Splitting a table by rows across several databases.' } },
    { term: 'Shard key', def: { fr: 'La colonne qui décide dans quel shard va une ligne.', en: 'The column deciding which shard a row goes to.' } },
    { term: 'Consistent hashing', def: { fr: 'Placer clés et shards sur un anneau pour ne déplacer que peu de clés.', en: 'Placing keys and shards on a ring so few keys move.' } },
    { term: 'Hot spot / hot key', def: { fr: 'Un shard ou une clé qui reçoit beaucoup plus de trafic que les autres.', en: 'A shard or key receiving far more traffic than the others.' } },
    { term: 'Resharding', def: { fr: 'Redistribuer les données quand on change le nombre de shards.', en: 'Redistributing data when the number of shards changes.' } },
  ],
}

export default lesson
