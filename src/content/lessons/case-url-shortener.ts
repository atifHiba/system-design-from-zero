import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Un problème simple en apparence, qui utilise presque tout le cours.',
    en: 'A problem that looks simple, and uses almost the whole course.',
  },
  prerequisites: { fr: 'Leçon 21 (la méthode).', en: 'Lesson 21 (the method).' },
  objectives: [
    { fr: 'Appliquer la méthode en 4 étapes à un vrai système.', en: 'Apply the 4-step method to a real system.' },
    { fr: 'Générer des codes courts uniques avec le **base62**.', en: 'Generate unique short codes with **base62**.' },
    { fr: 'Choisir entre redirection **301** et **302**.', en: 'Choose between **301** and **302** redirects.' },
    { fr: 'Dimensionner cache, base et sharding avec une estimation.', en: 'Size cache, database and sharding from an estimate.' },
  ],
  sections: [
    {
      id: 'requirements',
      title: { fr: '1. Exigences', en: '1. Requirements' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'On conçoit un service comme bit.ly : `https://sho.rt/aZ3k9Q` redirige vers une URL longue.',
            en: 'We design a service like bit.ly: `https://sho.rt/aZ3k9Q` redirects to a long URL.',
          },
        },
        {
          kind: 'table',
          head: [{ fr: 'Type', en: 'Type' }, { fr: 'Exigence', en: 'Requirement' }],
          rows: [
            [{ fr: 'Fonctionnelle', en: 'Functional' }, { fr: 'Créer un lien court à partir d’une URL longue', en: 'Create a short link from a long URL' }],
            [{ fr: 'Fonctionnelle', en: 'Functional' }, { fr: 'Visiter le lien court → redirection vers l’URL longue', en: 'Visit the short link → redirect to the long URL' }],
            [{ fr: 'Non fonctionnelle', en: 'Non-functional' }, { fr: '**Redirection très rapide** (< 50 ms) et **très disponible**', en: '**Very fast redirect** (< 50 ms) and **highly available**' }],
            [{ fr: 'Non fonctionnelle', en: 'Non-functional' }, { fr: 'Codes **uniques**, courts, non devinables en séquence', en: '**Unique**, short codes, not guessable in sequence' }],
          ],
        },
        {
          kind: 'code',
          title: { fr: 'Estimation', en: 'Estimation' },
          language: 'text',
          code: `100 M new links / month  → 100 M / (30 × 100 k s) ≈ 35 writes/s
Read:write = 100:1       → ≈ 3,500 redirects/s  (peak ≈ 10,000/s)
Storage: 100 M × 12 months × 5 years = 6 B links × 500 bytes ≈ 3 TB
Code length: 62^7 ≈ 3.5 trillion combinations  → 7 characters is plenty`,
          result: `Read-heavy, small data, huge number of keys → key-value lookups + cache.`,
        },
      ],
    },
    {
      id: 'high-level',
      title: { fr: '2. Design de haut niveau', en: '2. High-level design' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'APIs', en: 'APIs' },
          language: 'http',
          code: `POST /v1/links        { "url": "https://www.example.com/very/long/path?x=1" }
→ 201 Created         { "code": "aZ3k9Q", "short": "https://sho.rt/aZ3k9Q" }

GET /aZ3k9Q
→ 302 Found           Location: https://www.example.com/very/long/path?x=1`,
        },
        {
          kind: 'p',
          text: {
            fr: 'Modèle de données : une table `links(code PK, long_url, user_id, created_at, expires_at)`. Le seul accès fréquent est « trouver `long_url` par `code` » : une recherche par clé primaire, idéale pour une base **key-value** (DynamoDB, Cassandra) ou PostgreSQL avec index.',
            en: 'Data model: a `links(code PK, long_url, user_id, created_at, expires_at)` table. The only frequent access is “find `long_url` by `code`”: a primary-key lookup, ideal for a **key-value** store (DynamoDB, Cassandra) or PostgreSQL with an index.',
          },
        },
        {
          kind: 'p',
          text: {
            fr: 'Architecture : client → **load balancer** → serveurs API stateless → **cache Redis** (cache-aside) → base de données. Les liens populaires sont lus des milliers de fois : avec un cache, l’immense majorité des redirections ne touche jamais la base.',
            en: 'Architecture: client → **load balancer** → stateless API servers → **Redis cache** (cache-aside) → database. Popular links are read thousands of times: with a cache, the vast majority of redirects never touch the database.',
          },
        },
      ],
    },
    {
      id: 'deep-dive',
      title: { fr: '3. Approfondir', en: '3. Deep dive' },
      blocks: [],
      sub: [
        {
          id: 'code-generation',
          title: { fr: 'Générer le code court', en: 'Generating the short code' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Option retenue : un **compteur unique** (un ID numérique : 125, 126…) converti en **base62** (`0-9`, `a-z`, `A-Z`). Pas de collision possible, codes courts. Pour éviter un compteur unique comme SPOF, chaque serveur réserve des **plages** d’IDs (serveur A : 1 à 1 000 000, serveur B : 1 000 001 à 2 000 000…). Pour que les codes ne soient pas devinables en séquence, on peut mélanger l’ID avant l’encodage.',
                en: 'Chosen option: a **unique counter** (a numeric ID: 125, 126…) converted to **base62** (`0-9`, `a-z`, `A-Z`). No possible collision, short codes. To avoid a single counter being a SPOF, each server reserves **ranges** of IDs (server A: 1 to 1,000,000, server B: 1,000,001 to 2,000,000…). To keep codes from being guessable in sequence, the ID can be shuffled before encoding.',
              },
            },
            {
              kind: 'code',
              title: { fr: 'Encodage base62', en: 'Base62 encoding' },
              language: 'ts',
              code: `const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'

function toBase62(id: number): string {
  let code = ''
  while (id > 0) {
    code = ALPHABET[id % 62] + code
    id = Math.floor(id / 62)
  }
  return code || '0'
}

console.log(toBase62(125))
console.log(toBase62(56_800_235_584))`,
              result: `21
1000000`,
            },
            {
              kind: 'callout',
              tone: 'info',
              title: { fr: 'L’autre option : un hash', en: 'The other option: a hash' },
              text: {
                fr: 'Prendre les 7 premiers caractères d’un hash (MD5) de l’URL. Simple, mais des **collisions** sont possibles : il faut vérifier en base et réessayer. Le compteur évite ce problème.',
                en: 'Take the first 7 characters of a hash (MD5) of the URL. Simple, but **collisions** can happen: you must check the database and retry. The counter avoids that problem.',
              },
            },
          ],
        },
        {
          id: 'redirect',
          title: { fr: '301 ou 302 ?', en: '301 or 302?' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: '**301 Moved Permanently** : le navigateur met la redirection en cache et ne revient plus chez nous → moins de charge, mais **plus de statistiques** de clics. **302 Found** : chaque clic repasse par notre service → on peut compter les clics (analytics), au prix de plus de trafic. Un service comme bit.ly, qui vend des statistiques, choisit 302.',
                en: '**301 Moved Permanently**: the browser caches the redirect and never comes back → less load, but **no more click statistics**. **302 Found**: every click goes through our service → clicks can be counted (analytics), at the cost of more traffic. A service like bit.ly, which sells statistics, picks 302.',
              },
            },
          ],
        },
        {
          id: 'scale',
          title: { fr: 'Passer à l’échelle', en: 'Scaling it' },
          blocks: [
            {
              kind: 'list',
              items: [
                { fr: '**Cache** : 20 % des liens font 80 % des clics → un cache Redis de quelques Go absorbe la majorité des lectures.', en: '**Cache**: 20% of links get 80% of clicks → a Redis cache of a few GB absorbs most reads.' },
                { fr: '**Sharding** : 3 To et des milliards de clés → sharding par hash du `code`.', en: '**Sharding**: 3 TB and billions of keys → shard by hash of `code`.' },
                { fr: '**Réplicas** : plusieurs copies de chaque shard pour la disponibilité.', en: '**Replicas**: several copies of each shard for availability.' },
                { fr: '**Analytics asynchrone** : chaque clic publie un événement dans une queue ; la redirection ne l’attend pas.', en: '**Async analytics**: every click publishes an event to a queue; the redirect doesn’t wait for it.' },
                { fr: '**Sécurité** : rate limit sur la création, vérification des URLs malveillantes.', en: '**Security**: rate limit on creation, checking for malicious URLs.' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : créer et visiter', en: 'Playground: create and visit' },
      blocks: [
        { kind: 'p', text: { fr: 'Raccourcis une URL : regarde l’ID devenir un code base62. Puis visite des liens courts : premier passage = cache miss, ensuite = cache hit.', en: 'Shorten a URL: watch the ID become a base62 code. Then visit short links: first visit = cache miss, then = cache hit.' } },
        { kind: 'playground' },
      ],
    },
    {
      id: 'wrap-up',
      title: { fr: '4. Conclure', en: '4. Wrap up' },
      blocks: [
        {
          kind: 'list',
          items: [
            { fr: '**Points de défaillance** : le cache tombe → la base reçoit tout le trafic ; d’où les réplicas et un cache en cluster.', en: '**Failure points**: the cache goes down → the database gets all the traffic; hence replicas and a clustered cache.' },
            { fr: '**Monitoring** : latence p99 des redirections, hit ratio du cache, taux de 404.', en: '**Monitoring**: p99 redirect latency, cache hit ratio, 404 rate.' },
            { fr: '**Ensuite** : liens personnalisés, expiration, un CDN pour les redirections les plus populaires.', en: '**Next**: custom aliases, expiration, a CDN for the most popular redirects.' },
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
            { fr: 'Lecture très dominante → cache-aside devant une base key-value.', en: 'Read-heavy → cache-aside in front of a key-value store.' },
            { fr: 'ID unique + base62 = codes courts sans collision.', en: 'Unique ID + base62 = short codes without collisions.' },
            { fr: '302 si on veut les statistiques, 301 pour réduire la charge.', en: '302 for statistics, 301 to reduce load.' },
            { fr: 'Sharding, réplicas, queue et rate limiting : le cours entier en un système.', en: 'Sharding, replicas, queue and rate limiting: the whole course in one system.' },
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: { fr: 'Bravo !', en: 'Well done!' },
          text: {
            fr: 'Tu as terminé le parcours. Refais ce design de mémoire sur une feuille, puis essaie avec un autre système : un chat, un fil d’actualité, un service de paiement.',
            en: 'You finished the path. Redo this design from memory on paper, then try another system: a chat, a news feed, a payment service.',
          },
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Pourquoi 7 caractères en base62 suffisent ?', en: 'Why are 7 base62 characters enough?' },
      options: [{ fr: '62^7 ≈ 3 500 milliards de codes', en: '62^7 ≈ 3.5 trillion codes' }, { fr: 'Parce que les URLs sont courtes', en: 'Because URLs are short' }, { fr: 'Parce que le cache est petit', en: 'Because the cache is small' }],
      answer: 0,
      explain: { fr: 'Largement plus que les 6 milliards de liens prévus sur 5 ans.', en: 'Far more than the 6 billion links expected over 5 years.' },
    },
    {
      question: { fr: 'On veut compter chaque clic. Quelle redirection ?', en: 'We want to count every click. Which redirect?' },
      options: [{ fr: '302 Found', en: '302 Found' }, { fr: '301 Moved Permanently', en: '301 Moved Permanently' }],
      answer: 0,
      explain: { fr: 'Avec 301, le navigateur garde la redirection et ne repasse plus par le service.', en: 'With 301, the browser keeps the redirect and no longer goes through the service.' },
    },
    {
      question: { fr: 'Quel est l’avantage du compteur + base62 sur un hash ?', en: 'What is the advantage of counter + base62 over a hash?' },
      options: [{ fr: 'Pas de collision', en: 'No collisions' }, { fr: 'Codes plus longs', en: 'Longer codes' }, { fr: 'Pas besoin de base de données', en: 'No database needed' }],
      answer: 0,
      explain: { fr: 'Chaque ID est unique, donc chaque code aussi.', en: 'Every ID is unique, so every code is too.' },
    },
  ],
  keyTerms: [
    { term: 'Base62', def: { fr: 'Encodage avec 62 caractères (0-9, a-z, A-Z) pour des codes courts.', en: 'Encoding with 62 characters (0-9, a-z, A-Z) for short codes.' } },
    { term: '301 / 302', def: { fr: 'Redirection permanente (mise en cache) / temporaire (repasse par le serveur).', en: 'Permanent (cached) / temporary (goes through the server) redirect.' } },
    { term: 'Key-value store', def: { fr: 'Base optimisée pour lire une valeur par sa clé.', en: 'Database optimized for reading a value by its key.' } },
    { term: 'ID range', def: { fr: 'Plage d’identifiants réservée par un serveur pour éviter les collisions.', en: 'Block of identifiers reserved by a server to avoid collisions.' } },
    { term: 'Collision', def: { fr: 'Deux entrées différentes qui donnent le même code.', en: 'Two different inputs producing the same code.' } },
  ],
}

export default lesson
