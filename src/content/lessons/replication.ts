import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Une seule base de données, c’est une seule panne entre toi et la perte de tous tes clients.',
    en: 'A single database is a single failure away from losing all your customers.',
  },
  prerequisites: { fr: 'Leçons 06 (SPOF) et 09 (bases de données).', en: 'Lessons 06 (SPOF) and 09 (databases).' },
  objectives: [
    { fr: 'Expliquer la réplication **primary-replica** (leader-follower).', en: 'Explain **primary-replica** (leader-follower) replication.' },
    { fr: 'Comparer réplication **synchrone** et **asynchrone**.', en: 'Compare **synchronous** and **asynchronous** replication.' },
    { fr: 'Comprendre le **replication lag** et le problème du **read-your-writes**.', en: 'Understand **replication lag** and the **read-your-writes** problem.' },
    { fr: 'Décrire un **failover** de base de données et son risque.', en: 'Describe a database **failover** and its risk.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Tes serveurs web sont redondants (leçon 06), mais la base de données est seule. Deux problèmes : si elle tombe, tout tombe (**SPOF**). Et elle sature : dans la plupart des applications, **~90 % des requêtes sont des lectures** (afficher des produits, des profils), et une seule machine doit toutes les servir.',
            en: 'Your web servers are redundant (lesson 06), but the database is alone. Two problems: if it dies, everything dies (**SPOF**). And it saturates: in most apps, **~90% of queries are reads** (showing products, profiles), and a single machine must serve them all.',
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
            fr: 'La **réplication**, c’est garder des **copies identiques** des données sur plusieurs machines. Le modèle le plus courant est **primary-replica** (ou leader-follower) : toutes les **écritures** vont au **primary**. Le primary enregistre chaque changement dans un journal (le **WAL** dans PostgreSQL, le **binlog** dans MySQL) et l’envoie aux **replicas**, qui rejouent les mêmes changements. Les **lectures** peuvent aller sur n’importe quelle replica.',
            en: '**Replication** means keeping **identical copies** of the data on several machines. The most common model is **primary-replica** (or leader-follower): all **writes** go to the **primary**. The primary records every change in a log (the **WAL** in PostgreSQL, the **binlog** in MySQL) and streams it to the **replicas**, which replay the same changes. **Reads** can go to any replica.',
          },
        },
        {
          kind: 'list',
          items: [
            { fr: '**Plus de lectures** : 1 primary + 4 replicas = 5 machines pour lire.', en: '**More reads**: 1 primary + 4 replicas = 5 machines to read from.' },
            { fr: '**Haute disponibilité** : si le primary tombe, on promeut une replica (failover).', en: '**High availability**: if the primary dies, a replica is promoted (failover).' },
            { fr: '**Proximité** : une replica par région, près des utilisateurs.', en: '**Locality**: one replica per region, close to users.' },
          ],
        },
      ],
      sub: [
        {
          id: 'sync-async',
          title: { fr: 'Synchrone ou asynchrone ?', en: 'Synchronous or asynchronous?' },
          blocks: [
            {
              kind: 'table',
              head: [{ fr: '', en: '' }, { fr: 'Synchrone', en: 'Synchronous' }, { fr: 'Asynchrone', en: 'Asynchronous' }],
              rows: [
                [{ fr: 'Le commit attend…', en: 'The commit waits for…' }, { fr: 'que la replica confirme', en: 'the replica to confirm' }, { fr: 'rien : il répond tout de suite', en: 'nothing: it answers at once' }],
                [{ fr: 'Vitesse d’écriture', en: 'Write speed' }, { fr: 'Plus lente', en: 'Slower' }, { fr: 'Rapide', en: 'Fast' }],
                [{ fr: 'Si le primary tombe', en: 'If the primary dies' }, { fr: 'Aucune donnée perdue', en: 'No data lost' }, { fr: 'Les dernières écritures peuvent être perdues', en: 'The last writes can be lost' }],
                [{ fr: 'Lire une replica', en: 'Reading a replica' }, { fr: 'Toujours à jour', en: 'Always up to date' }, { fr: 'Peut être en retard (**lag**)', en: 'Can be behind (**lag**)' }],
              ],
            },
            {
              kind: 'callout',
              tone: 'info',
              title: { fr: 'En pratique', en: 'In practice' },
              text: {
                fr: 'Beaucoup de systèmes sont **semi-synchrones** : une replica est synchrone (pour ne rien perdre), les autres sont asynchrones (pour la vitesse).',
                en: 'Many systems are **semi-synchronous**: one replica is synchronous (to lose nothing), the others are asynchronous (for speed).',
              },
            },
          ],
        },
        {
          id: 'lag',
          title: { fr: 'Le replication lag', en: 'Replication lag' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'En asynchrone, une replica a souvent quelques millisecondes (parfois des secondes) de retard : c’est le **replication lag**. Piège classique : Sara change sa photo de profil (écriture sur le primary), la page se recharge et lit une replica en retard… elle voit l’ancienne photo et croit que ça n’a pas marché. C’est le problème du **read-your-writes**.',
                en: 'With async replication, a replica is often a few milliseconds (sometimes seconds) behind: that’s **replication lag**. Classic trap: Sara changes her profile picture (write on the primary), the page reloads and reads a lagging replica… she sees the old picture and thinks it failed. That’s the **read-your-writes** problem.',
              },
            },
            {
              kind: 'p',
              text: {
                fr: 'Solutions : lire ses **propres** données depuis le primary pendant quelques secondes après une écriture, ou envoyer au client la position du journal et attendre que la replica l’ait atteinte.',
                en: 'Fixes: read the user’s **own** data from the primary for a few seconds after a write, or send the client the log position and wait until the replica reaches it.',
              },
            },
          ],
        },
        {
          id: 'failover',
          title: { fr: 'Le failover', en: 'Failover' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Quand le primary tombe, une replica est **promue** nouveau primary, et l’application redirige ses écritures vers elle. Si la réplication était asynchrone, les écritures que l’ancien primary n’avait pas encore envoyées sont **perdues**. C’est le prix de la vitesse.',
                en: 'When the primary dies, a replica is **promoted** to new primary, and the app sends its writes there. If replication was async, writes the old primary hadn’t sent yet are **lost**. That’s the price of speed.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : écrire, lire, casser', en: 'Playground: write, read, break' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Ajoute des « likes » (écritures sur le primary), lis tout de suite depuis une replica, et compare les modes synchrone et asynchrone. Puis fais tomber le primary juste après une écriture en mode asynchrone.',
            en: 'Add “likes” (writes on the primary), read right away from a replica, and compare sync and async modes. Then kill the primary right after a write in async mode.',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'Dans le code : router lectures et écritures', en: 'In code: routing reads and writes' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'Deux connexions, une règle', en: 'Two connections, one rule' },
          language: 'ts',
          code: `const primary = new Pool({ host: 'db-primary' })
const replica = new Pool({ host: 'db-replica-1' })

async function updateBio(userId: number, bio: string) {
  await primary.query('UPDATE users SET bio = $1 WHERE id = $2', [bio, userId])
  recentWriters.set(userId, Date.now())          // remember who just wrote
}

async function getUser(userId: number) {
  const justWrote = Date.now() - (recentWriters.get(userId) ?? 0) < 5_000
  const db = justWrote ? primary : replica       // read-your-writes
  return db.query('SELECT * FROM users WHERE id = $1', [userId])
}`,
          result: `updateBio(7)  → primary
getUser(7)    → primary   (wrote 0.3 s ago)
getUser(9)    → replica
getUser(7)    → replica   (6 s later, the replica has caught up)`,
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
            { fr: 'Croire que les replicas aident les écritures : toutes les écritures vont toujours au primary (pour ça, voir le sharding, leçon 12).', en: 'Believing replicas help writes: every write still goes to the primary (for that, see sharding, lesson 12).' },
            { fr: 'Ignorer le replication lag dans l’interface : des utilisateurs « perdent » leurs modifications.', en: 'Ignoring replication lag in the UI: users “lose” their changes.' },
            { fr: 'Confondre réplication et sauvegarde : un `DELETE` par erreur est répliqué partout en quelques millisecondes.', en: 'Confusing replication with backup: an accidental `DELETE` is replicated everywhere in milliseconds.' },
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
            { fr: 'Primary = écritures ; replicas = copies pour les lectures et le secours.', en: 'Primary = writes; replicas = copies for reads and backup.' },
            { fr: 'Synchrone = sûr mais lent ; asynchrone = rapide mais avec du lag.', en: 'Sync = safe but slow; async = fast but with lag.' },
            { fr: 'Le lag crée le problème du read-your-writes.', en: 'Lag creates the read-your-writes problem.' },
            { fr: 'Failover : on promeut une replica, au risque de perdre les dernières écritures en async.', en: 'Failover: promote a replica, at the risk of losing the last writes in async.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Ton application fait 95 % de lectures et la base sature. Première solution ?', en: 'Your app does 95% reads and the database saturates. First fix?' },
      options: [{ fr: 'Ajouter des read replicas', en: 'Add read replicas' }, { fr: 'Sharder tout de suite', en: 'Shard right away' }, { fr: 'Supprimer les index', en: 'Drop the indexes' }],
      answer: 0,
      explain: { fr: 'Les lectures peuvent être réparties sur les replicas. Le sharding est bien plus complexe.', en: 'Reads can be spread across replicas. Sharding is much more complex.' },
    },
    {
      question: { fr: 'Réplication asynchrone, le primary tombe. Quel risque ?', en: 'Async replication, the primary dies. What is the risk?' },
      options: [{ fr: 'Perdre les dernières écritures', en: 'Losing the last writes' }, { fr: 'Aucun risque', en: 'No risk' }, { fr: 'Les replicas deviennent plus lentes', en: 'Replicas become slower' }],
      answer: 0,
      explain: { fr: 'Les écritures pas encore envoyées aux replicas disparaissent avec le primary.', en: 'Writes not yet sent to replicas vanish with the primary.' },
    },
    {
      question: { fr: 'Sara modifie son profil et voit l’ancienne version. Pourquoi ?', en: 'Sara edits her profile and sees the old version. Why?' },
      options: [{ fr: 'Sa lecture est allée sur une replica en retard', en: 'Her read went to a lagging replica' }, { fr: 'Le DNS est en cache', en: 'DNS is cached' }, { fr: 'L’index est cassé', en: 'The index is broken' }],
      answer: 0,
      explain: { fr: 'C’est le replication lag : il faut lire ses propres écritures depuis le primary.', en: 'That’s replication lag: read your own writes from the primary.' },
    },
  ],
  keyTerms: [
    { term: 'Replication', def: { fr: 'Garder des copies identiques des données sur plusieurs machines.', en: 'Keeping identical copies of data on several machines.' } },
    { term: 'Primary / Replica', def: { fr: 'La machine qui reçoit les écritures / ses copies.', en: 'The machine receiving writes / its copies.' } },
    { term: 'Replication lag', def: { fr: 'Le retard d’une replica sur le primary.', en: 'How far a replica is behind the primary.' } },
    { term: 'Read-your-writes', def: { fr: 'Garantie qu’un utilisateur voit toujours ses propres modifications.', en: 'Guarantee that users always see their own changes.' } },
    { term: 'WAL', def: { fr: 'Write-ahead log : le journal de tous les changements, envoyé aux replicas.', en: 'Write-ahead log: the journal of all changes, sent to replicas.' } },
    { term: 'Promotion', def: { fr: 'Transformer une replica en nouveau primary lors d’un failover.', en: 'Turning a replica into the new primary during failover.' } },
  ],
}

export default lesson
