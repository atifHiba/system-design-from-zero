import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'La requête la plus rapide est celle qu’on n’a pas besoin de refaire.',
    en: 'The fastest request is the one you don’t need to make again.',
  },
  prerequisites: { fr: 'Leçons 03 (ordres de grandeur) et 09 (bases de données) conseillées.', en: 'Lessons 03 (numbers) and 09 (databases) recommended.' },
  objectives: [
    { fr: 'Expliquer **cache hit**, **cache miss** et **hit ratio**.', en: 'Explain **cache hit**, **cache miss** and **hit ratio**.' },
    { fr: 'Appliquer la stratégie **cache-aside**.', en: 'Apply the **cache-aside** strategy.' },
    { fr: 'Choisir un **TTL** et une politique d’**eviction** (LRU).', en: 'Choose a **TTL** and an **eviction** policy (LRU).' },
    { fr: 'Connaître les pièges : données périmées, **cache stampede**.', en: 'Know the traps: stale data, **cache stampede**.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'La page d’accueil de ta boutique affiche les 20 produits populaires. Chaque visite déclenche la même requête SQL de 40 ms. Avec 3 000 visites par seconde, la base exécute 3 000 fois **exactement la même requête**, pour un résultat qui ne change que quelques fois par heure. La base sature alors que le travail est inutile.',
            en: 'Your shop’s home page shows the 20 popular products. Every visit runs the same 40 ms SQL query. At 3,000 visits per second, the database runs **exactly the same query** 3,000 times, for a result that changes a few times per hour. The database saturates on useless work.',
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
            fr: 'Un **cache** est un stockage rapide (souvent en **RAM**) qui garde une **copie** des données souvent demandées. Quand la donnée est dans le cache, c’est un **cache hit** : réponse en ~1 ms. Sinon, c’est un **cache miss** : on va la chercher à la source (la base), puis on la range dans le cache pour la prochaine fois.',
            en: 'A **cache** is fast storage (often in **RAM**) that keeps a **copy** of frequently requested data. When the data is in the cache, it’s a **cache hit**: answer in ~1 ms. Otherwise it’s a **cache miss**: we fetch it from the source (the database), then store it in the cache for next time.',
          },
        },
        {
          kind: 'p',
          text: {
            fr: 'L’indicateur clé est le **hit ratio** : le pourcentage de requêtes servies par le cache. Un hit ratio de 95 % signifie que la base ne reçoit plus que 5 % du trafic.',
            en: 'The key metric is the **hit ratio**: the percentage of requests served by the cache. A 95% hit ratio means the database now gets only 5% of the traffic.',
          },
        },
      ],
      sub: [
        {
          id: 'where',
          title: { fr: 'Où mettre un cache ?', en: 'Where to put a cache?' },
          blocks: [
            {
              kind: 'table',
              head: [{ fr: 'Niveau', en: 'Level' }, { fr: 'Exemple', en: 'Example' }],
              rows: [
                [{ fr: 'Navigateur', en: 'Browser' }, { fr: 'Header `Cache-Control` sur les images, CSS, JS', en: '`Cache-Control` header on images, CSS, JS' }],
                [{ fr: 'CDN', en: 'CDN' }, { fr: 'Fichiers servis depuis un serveur proche (leçon 08)', en: 'Files served from a nearby server (lesson 08)' }],
                [{ fr: 'Application (mémoire locale)', en: 'Application (local memory)' }, { fr: 'Une `Map` dans le processus : très rapide, mais propre à chaque serveur', en: 'A `Map` in the process: very fast, but per server' }],
                [{ fr: 'Cache distribué', en: 'Distributed cache' }, { fr: '**Redis** ou Memcached, partagé par tous les serveurs', en: '**Redis** or Memcached, shared by all servers' }],
                [{ fr: 'Base de données', en: 'Database' }, { fr: 'Le buffer cache interne de PostgreSQL', en: 'PostgreSQL’s internal buffer cache' }],
              ],
            },
          ],
        },
        {
          id: 'strategies',
          title: { fr: 'Les stratégies', en: 'The strategies' },
          blocks: [
            {
              kind: 'steps',
              items: [
                {
                  title: { fr: 'Cache-aside (lazy loading) — la plus courante', en: 'Cache-aside (lazy loading) — the most common' },
                  text: { fr: 'L’application lit le cache ; si miss, elle lit la base, puis écrit dans le cache. Le cache ne contient que ce qui est vraiment demandé.', en: 'The app reads the cache; on a miss, it reads the database, then writes to the cache. The cache only holds what is actually requested.' },
                },
                {
                  title: { fr: 'Write-through', en: 'Write-through' },
                  text: { fr: 'À chaque écriture, on écrit dans la base **et** dans le cache. Le cache est toujours à jour, mais chaque écriture est plus lente.', en: 'On every write, we write to the database **and** the cache. The cache is always fresh, but each write is slower.' },
                },
                {
                  title: { fr: 'Write-back (write-behind)', en: 'Write-back (write-behind)' },
                  text: { fr: 'On écrit d’abord dans le cache, et la base est mise à jour plus tard, en lot. Très rapide, mais on peut perdre des données si le cache tombe.', en: 'We write to the cache first, and the database is updated later, in batches. Very fast, but data can be lost if the cache dies.' },
                },
              ],
            },
          ],
        },
        {
          id: 'ttl-eviction',
          title: { fr: 'TTL et eviction', en: 'TTL and eviction' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Le **TTL** (time to live) dit combien de temps une donnée reste valide dans le cache : après, elle expire et sera relue à la source. La RAM est limitée : quand le cache est plein, il doit **évincer** une entrée. La politique la plus courante est **LRU** (least recently used) : on enlève la donnée utilisée il y a le plus longtemps.',
                en: 'The **TTL** (time to live) says how long data stays valid in the cache: afterwards, it expires and will be re-read from the source. RAM is limited: when the cache is full, it must **evict** an entry. The most common policy is **LRU** (least recently used): remove the item used longest ago.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : hit, miss et LRU', en: 'Playground: hit, miss and LRU' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Des requêtes demandent des produits (#1, #2…), certains bien plus souvent que d’autres. Observe les hits (vert, rapides) et les misses (vers la base, lents). Change la taille du cache et regarde le hit ratio et la latence moyenne évoluer.',
            en: 'Requests ask for products (#1, #2…), some much more often than others. Watch hits (green, fast) and misses (to the database, slow). Change the cache size and watch the hit ratio and average latency move.',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'Dans le code : cache-aside avec Redis', en: 'In code: cache-aside with Redis' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'Lire un produit avec un cache', en: 'Reading a product with a cache' },
          language: 'ts',
          code: `async function getProduct(id: number) {
  const key = 'product:' + id

  const cached = await redis.get(key)          // 1. try the cache
  if (cached) return JSON.parse(cached)        //    HIT

  const product = await db.product.findUnique({ where: { id } })  // 2. MISS: read the DB
  await redis.set(key, JSON.stringify(product), 'EX', 300)        // 3. store, TTL 300 s
  return product
}`,
          result: `GET /products/42   miss   41 ms   (database)
GET /products/42   hit     1 ms   (Redis)
GET /products/42   hit     1 ms   (Redis)`,
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: { fr: 'Invalider à l’écriture', en: 'Invalidate on write' },
          text: {
            fr: 'Quand le prix du produit 42 change, supprime `product:42` du cache (`redis.del`). Sinon les clients verront l’ancien prix jusqu’à la fin du TTL.',
            en: 'When product 42’s price changes, delete `product:42` from the cache (`redis.del`). Otherwise customers see the old price until the TTL ends.',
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
            { fr: 'Pas de TTL : des données périmées restent pour toujours.', en: 'No TTL: stale data stays forever.' },
            { fr: '**Cache stampede** : une clé très populaire expire, et 10 000 requêtes frappent la base en même temps. Solution : un seul processus recharge la clé (verrou), ou des TTL légèrement aléatoires.', en: '**Cache stampede**: a very popular key expires, and 10,000 requests hit the database at once. Fix: let one process reload the key (lock), or slightly random TTLs.' },
            { fr: 'Mettre en cache des données personnelles sous une clé partagée : un utilisateur voit les données d’un autre.', en: 'Caching personal data under a shared key: one user sees another user’s data.' },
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
            { fr: 'Cache = copie rapide en RAM des données souvent lues.', en: 'Cache = fast RAM copy of frequently read data.' },
            { fr: 'Cache-aside : lire le cache, sinon la base, puis remplir le cache.', en: 'Cache-aside: read the cache, else the database, then fill the cache.' },
            { fr: 'TTL pour la fraîcheur, LRU quand la mémoire est pleine.', en: 'TTL for freshness, LRU when memory is full.' },
            { fr: 'Le trade-off : la vitesse contre des données parfois un peu anciennes.', en: 'The trade-off: speed against sometimes slightly stale data.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: '1 000 requêtes, 900 servies par le cache. Le hit ratio est…', en: '1,000 requests, 900 served by the cache. The hit ratio is…' },
      options: [{ fr: '90 %', en: '90%' }, { fr: '10 %', en: '10%' }, { fr: '900 %', en: '900%' }],
      answer: 0,
      explain: { fr: '900 / 1 000 = 90 % de hits.', en: '900 / 1,000 = 90% hits.' },
    },
    {
      question: { fr: 'Le cache est plein. Avec LRU, quelle entrée part ?', en: 'The cache is full. With LRU, which entry is removed?' },
      options: [{ fr: 'Celle utilisée il y a le plus longtemps', en: 'The one used longest ago' }, { fr: 'La plus récente', en: 'The most recent' }, { fr: 'Une au hasard', en: 'A random one' }],
      answer: 0,
      explain: { fr: 'LRU = Least Recently Used.', en: 'LRU = Least Recently Used.' },
    },
    {
      question: { fr: 'Le prix change mais les clients voient l’ancien pendant 5 minutes. Pourquoi ?', en: 'The price changed but customers see the old one for 5 minutes. Why?' },
      options: [{ fr: 'La clé n’a pas été invalidée, on attend la fin du TTL', en: 'The key wasn’t invalidated, we wait for the TTL to end' }, { fr: 'La base est trop lente', en: 'The database is too slow' }, { fr: 'Le load balancer garde la réponse', en: 'The load balancer keeps the response' }],
      answer: 0,
      explain: { fr: 'Il faut supprimer ou mettre à jour la clé du cache lors de l’écriture.', en: 'The cache key must be deleted or updated on write.' },
    },
  ],
  keyTerms: [
    { term: 'Cache', def: { fr: 'Stockage rapide qui garde une copie des données souvent demandées.', en: 'Fast storage keeping a copy of frequently requested data.' } },
    { term: 'Cache hit / miss', def: { fr: 'La donnée est dans le cache / elle n’y est pas.', en: 'The data is in the cache / it isn’t.' } },
    { term: 'Hit ratio', def: { fr: 'Pourcentage de requêtes servies par le cache.', en: 'Percentage of requests served by the cache.' } },
    { term: 'Cache-aside', def: { fr: 'L’application lit le cache, sinon la source, puis remplit le cache.', en: 'The app reads the cache, else the source, then fills the cache.' } },
    { term: 'LRU', def: { fr: 'Least Recently Used : on évince l’entrée utilisée il y a le plus longtemps.', en: 'Least Recently Used: evict the entry used longest ago.' } },
    { term: 'Cache stampede', def: { fr: 'Beaucoup de requêtes rechargent la même clé expirée en même temps.', en: 'Many requests reload the same expired key at once.' } },
  ],
}

export default lesson
