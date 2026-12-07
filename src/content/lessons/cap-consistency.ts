import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Quand le réseau se coupe entre deux datacenters, ton système doit choisir : répondre peut-être faux, ou ne pas répondre du tout.',
    en: 'When the network breaks between two datacenters, your system must choose: answer maybe wrong, or not answer at all.',
  },
  prerequisites: { fr: 'Leçons 11 (réplication) et 12 (sharding).', en: 'Lessons 11 (replication) and 12 (sharding).' },
  objectives: [
    { fr: 'Énoncer le **théorème CAP** avec tes mots.', en: 'State the **CAP theorem** in your own words.' },
    { fr: 'Comprendre pourquoi le vrai choix est **CP** ou **AP** pendant une partition.', en: 'Understand why the real choice is **CP** or **AP** during a partition.' },
    { fr: 'Comparer **strong consistency** et **eventual consistency**.', en: 'Compare **strong consistency** and **eventual consistency**.' },
    { fr: 'Utiliser les **quorums** (W + R > N).', en: 'Use **quorums** (W + R > N).' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Ta base est répliquée entre Casablanca et Paris. Soudain, le câble entre les deux est coupé : chaque datacenter fonctionne, mais ils ne peuvent plus se parler. C’est une **network partition**. Un client à Paris veut lire le nombre de likes d’un post qui vient d’être liké à Casablanca. Que doit répondre Paris ?',
            en: 'Your database is replicated between Casablanca and Paris. Suddenly, the cable between them is cut: each datacenter works, but they can’t talk anymore. That’s a **network partition**. A client in Paris wants to read the like count of a post that was just liked in Casablanca. What should Paris answer?',
          },
        },
      ],
    },
    {
      id: 'the-concept',
      title: { fr: 'Le théorème CAP', en: 'The CAP theorem' },
      blocks: [
        {
          kind: 'table',
          head: [{ fr: 'Lettre', en: 'Letter' }, { fr: 'Signification', en: 'Meaning' }],
          rows: [
            [{ fr: '**C**onsistency', en: '**C**onsistency' }, { fr: 'Chaque lecture voit la dernière écriture (ou reçoit une erreur).', en: 'Every read sees the latest write (or gets an error).' }],
            [{ fr: '**A**vailability', en: '**A**vailability' }, { fr: 'Chaque requête reçoit une réponse (pas une erreur), même si elle n’est pas la plus récente.', en: 'Every request gets a response (not an error), even if it isn’t the latest.' }],
            [{ fr: '**P**artition tolerance', en: '**P**artition tolerance' }, { fr: 'Le système continue de fonctionner malgré une coupure réseau entre ses nœuds.', en: 'The system keeps working despite a network cut between its nodes.' }],
          ],
        },
        {
          kind: 'p',
          text: {
            fr: 'Le **théorème CAP** dit qu’un système distribué ne peut pas garantir les trois en même temps. Mais attention : dans un vrai réseau, les partitions **arrivent forcément**. On ne peut donc pas « renoncer à P ». Le vrai choix se fait **pendant une partition** : rester cohérent (**CP**) ou rester disponible (**AP**).',
            en: 'The **CAP theorem** says a distributed system can’t guarantee all three at once. But careful: in a real network, partitions **will happen**. So you can’t “give up P”. The real choice happens **during a partition**: stay consistent (**CP**) or stay available (**AP**).',
          },
        },
      ],
      sub: [
        {
          id: 'cp-ap',
          title: { fr: 'CP ou AP ?', en: 'CP or AP?' },
          blocks: [
            {
              kind: 'table',
              head: [{ fr: '', en: '' }, { fr: 'CP', en: 'CP' }, { fr: 'AP', en: 'AP' }],
              rows: [
                [{ fr: 'Pendant la partition', en: 'During the partition' }, { fr: 'Le côté isolé refuse de répondre (erreur)', en: 'The isolated side refuses to answer (error)' }, { fr: 'Chaque côté répond avec ce qu’il a', en: 'Each side answers with what it has' }],
                [{ fr: 'Risque', en: 'Risk' }, { fr: 'Indisponibilité', en: 'Unavailability' }, { fr: 'Données différentes des deux côtés', en: 'Different data on each side' }],
                [{ fr: 'Pour', en: 'For' }, { fr: 'Argent, stock, réservations', en: 'Money, stock, bookings' }, { fr: 'Likes, fil d’actualité, panier', en: 'Likes, news feed, cart' }],
                [{ fr: 'Exemples', en: 'Examples' }, { fr: 'etcd, ZooKeeper, bases SQL classiques', en: 'etcd, ZooKeeper, classic SQL databases' }, { fr: 'Cassandra, DynamoDB, DNS', en: 'Cassandra, DynamoDB, DNS' }],
              ],
            },
          ],
        },
        {
          id: 'models',
          title: { fr: 'Les modèles de cohérence', en: 'Consistency models' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'La **strong consistency** garantit que toute lecture voit la dernière écriture, comme s’il n’existait qu’une seule copie. L’**eventual consistency** garantit seulement que, si on arrête d’écrire, toutes les copies **finiront** par être identiques. Entre les deux, il existe des garanties utiles comme le **read-your-writes** (leçon 11).',
                en: '**Strong consistency** guarantees every read sees the latest write, as if only one copy existed. **Eventual consistency** only guarantees that, if writes stop, all copies **will eventually** be identical. In between, there are useful guarantees like **read-your-writes** (lesson 11).',
              },
            },
            {
              kind: 'callout',
              tone: 'tip',
              title: { fr: 'PACELC : et sans partition ?', en: 'PACELC: and without a partition?' },
              text: {
                fr: 'Même quand tout va bien, il y a un trade-off : attendre que toutes les copies confirment (cohérent mais plus lent) ou répondre tout de suite (rapide mais peut-être en retard). C’est **latency contre consistency**.',
                en: 'Even when all is well, there’s a trade-off: wait for every copy to confirm (consistent but slower) or answer right away (fast but maybe stale). That’s **latency versus consistency**.',
              },
            },
          ],
        },
        {
          id: 'quorum',
          title: { fr: 'Les quorums', en: 'Quorums' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Avec **N** copies, on écrit sur **W** copies et on lit sur **R** copies. Si **W + R > N**, la lecture touche forcément au moins une copie qui a la dernière écriture. Exemple classique : N = 3, W = 2, R = 2. On peut régler le curseur : W = 1 pour des écritures ultra rapides, R = 1 pour des lectures ultra rapides, au prix de la cohérence.',
                en: 'With **N** copies, we write to **W** copies and read from **R** copies. If **W + R > N**, a read necessarily touches at least one copy holding the latest write. Classic example: N = 3, W = 2, R = 2. You can tune it: W = 1 for super fast writes, R = 1 for super fast reads, at the cost of consistency.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : coupe le réseau', en: 'Playground: cut the network' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Ajoute des likes à Casablanca et lis-les à Paris. Puis coupe le réseau, et compare le comportement CP (Paris refuse de répondre) et AP (Paris répond, mais avec une ancienne valeur). Rétablis le réseau pour voir les copies se réconcilier.',
            en: 'Add likes in Casablanca and read them in Paris. Then cut the network, and compare CP behavior (Paris refuses to answer) with AP (Paris answers, but with an old value). Heal the network to watch the copies reconcile.',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'En vrai : choisir sa cohérence par requête', en: 'For real: choosing consistency per query' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Dans Cassandra, on choisit le niveau de cohérence **pour chaque requête**. Avec 3 copies, `QUORUM` = 2.',
            en: 'In Cassandra, you choose the consistency level **for each query**. With 3 copies, `QUORUM` = 2.',
          },
        },
        {
          kind: 'code',
          title: { fr: 'CQL (Cassandra)', en: 'CQL (Cassandra)' },
          language: 'sql',
          code: `CONSISTENCY QUORUM;                      -- W = 2 and R = 2 out of N = 3
UPDATE posts SET likes = 42 WHERE id = 7;
SELECT likes FROM posts WHERE id = 7;

CONSISTENCY ONE;                         -- fastest, may be stale
SELECT likes FROM posts WHERE id = 7;`,
          result: `Consistency level set to QUORUM.
 likes
-------
    42
Consistency level set to ONE.
 likes
-------
    41      ← this replica hasn't received the last write yet`,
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
            { fr: 'Dire « mon système est CA » : un système distribué ne peut pas ignorer les partitions.', en: 'Saying “my system is CA”: a distributed system can’t ignore partitions.' },
            { fr: 'Penser qu’eventual consistency veut dire « données fausses » : elles deviennent justes, avec un peu de retard.', en: 'Thinking eventual consistency means “wrong data”: it becomes right, a little later.' },
            { fr: 'Exiger la strong consistency partout : la latence explose pour des données qui ne le méritent pas (un compteur de vues).', en: 'Requiring strong consistency everywhere: latency explodes for data that doesn’t deserve it (a view counter).' },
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
            { fr: 'Les partitions arrivent : le vrai choix est CP ou AP.', en: 'Partitions happen: the real choice is CP or AP.' },
            { fr: 'CP pour l’argent et le stock ; AP pour les likes et les fils d’actualité.', en: 'CP for money and stock; AP for likes and feeds.' },
            { fr: 'Strong = toujours la dernière valeur ; eventual = la dernière valeur, à terme.', en: 'Strong = always the latest value; eventual = the latest value, eventually.' },
            { fr: 'Quorum : W + R > N pour des lectures cohérentes.', en: 'Quorum: W + R > N for consistent reads.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Un système de virements bancaires pendant une partition doit plutôt être…', en: 'A bank transfer system during a partition should rather be…' },
      options: [{ fr: 'CP : refuser plutôt que risquer une erreur', en: 'CP: refuse rather than risk a mistake' }, { fr: 'AP : toujours répondre', en: 'AP: always answer' }],
      answer: 0,
      explain: { fr: 'Mieux vaut une erreur temporaire qu’un solde faux ou un double débit.', en: 'A temporary error is better than a wrong balance or a double charge.' },
    },
    {
      question: { fr: 'N = 3. Quelle configuration garantit des lectures à jour ?', en: 'N = 3. Which setting guarantees up-to-date reads?' },
      options: [{ fr: 'W = 2, R = 2', en: 'W = 2, R = 2' }, { fr: 'W = 1, R = 1', en: 'W = 1, R = 1' }, { fr: 'W = 1, R = 2', en: 'W = 1, R = 2' }],
      answer: 0,
      explain: { fr: '2 + 2 = 4 > 3 : la lecture touche forcément une copie à jour. 1 + 1 et 1 + 2 ne dépassent pas 3.', en: '2 + 2 = 4 > 3: the read must touch an up-to-date copy. 1 + 1 and 1 + 2 don’t exceed 3.' },
    },
    {
      question: { fr: '« Toutes les copies finiront par être identiques. » C’est…', en: '“All copies will eventually be identical.” That is…' },
      options: [{ fr: 'L’eventual consistency', en: 'Eventual consistency' }, { fr: 'La strong consistency', en: 'Strong consistency' }, { fr: 'La partition tolerance', en: 'Partition tolerance' }],
      answer: 0,
      explain: { fr: 'C’est la définition même de l’eventual consistency.', en: 'That’s the very definition of eventual consistency.' },
    },
  ],
  keyTerms: [
    { term: 'CAP theorem', def: { fr: 'Pendant une partition, il faut choisir entre cohérence et disponibilité.', en: 'During a partition, you must choose between consistency and availability.' } },
    { term: 'Network partition', def: { fr: 'Une coupure réseau qui sépare les nœuds en groupes isolés.', en: 'A network cut splitting nodes into isolated groups.' } },
    { term: 'Strong consistency', def: { fr: 'Toute lecture voit la dernière écriture.', en: 'Every read sees the latest write.' } },
    { term: 'Eventual consistency', def: { fr: 'Les copies deviennent identiques, avec un peu de retard.', en: 'Copies become identical, a little later.' } },
    { term: 'Quorum', def: { fr: 'Nombre minimal de copies pour valider une lecture ou une écriture (W + R > N).', en: 'Minimum number of copies to validate a read or write (W + R > N).' } },
    { term: 'PACELC', def: { fr: 'Sans partition, le choix devient latence contre cohérence.', en: 'Without a partition, the choice becomes latency versus consistency.' } },
  ],
}

export default lesson
