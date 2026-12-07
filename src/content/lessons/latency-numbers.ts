import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Sans chiffres, un design n’est qu’une opinion. Avec des ordres de grandeur, il devient une décision.',
    en: 'Without numbers, a design is just an opinion. With orders of magnitude, it becomes a decision.',
  },
  prerequisites: { fr: 'Leçons 01 et 02.', en: 'Lessons 01 and 02.' },
  objectives: [
    { fr: 'Faire la différence entre **latency** et **throughput**.', en: 'Tell **latency** from **throughput**.' },
    { fr: 'Lire des percentiles : **p50**, **p95**, **p99**.', en: 'Read percentiles: **p50**, **p95**, **p99**.' },
    { fr: 'Connaître les ordres de grandeur : RAM, SSD, réseau.', en: 'Know the orders of magnitude: RAM, SSD, network.' },
    { fr: 'Faire une **estimation rapide** (back-of-the-envelope) de trafic et de stockage.', en: 'Do a **quick estimate** (back-of-the-envelope) of traffic and storage.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: '« On va ajouter un cache, ce sera plus rapide. » Plus rapide de combien ? Est-ce que ça vaut la complexité ? Combien de serveurs faut-il pour 10 millions d’utilisateurs ? Sans chiffres, impossible de répondre. Un ingénieur n’a pas besoin des valeurs exactes : il a besoin des **ordres de grandeur**.',
            en: '“Let’s add a cache, it will be faster.” Faster by how much? Is it worth the complexity? How many servers do we need for 10 million users? Without numbers, you can’t answer. An engineer doesn’t need exact values: they need **orders of magnitude**.',
          },
        },
      ],
    },
    {
      id: 'the-concept',
      title: { fr: 'Le concept', en: 'The concept' },
      blocks: [],
      sub: [
        {
          id: 'latency-throughput',
          title: { fr: 'Latency et throughput', en: 'Latency and throughput' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'La **latency** est le temps que met **une** requête pour obtenir sa réponse (en millisecondes). Le **throughput** est le **nombre** de requêtes traitées par seconde (**RPS**, requests per second). Les deux sont différents : une autoroute peut être rapide pour une voiture (latence faible) mais saturée aux heures de pointe (throughput maximal atteint).',
                en: '**Latency** is how long **one** request takes to get its answer (in milliseconds). **Throughput** is **how many** requests are handled per second (**RPS**, requests per second). They are different: a highway can be fast for one car (low latency) yet saturated at rush hour (max throughput reached).',
              },
            },
          ],
        },
        {
          id: 'percentiles',
          title: { fr: 'Les percentiles : p50, p99', en: 'Percentiles: p50, p99' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'On ne mesure jamais la latence avec une **moyenne** : quelques requêtes très lentes sont cachées dedans. On utilise des **percentiles**. **p50** = 50 % des requêtes sont plus rapides que cette valeur (la médiane). **p99** = 99 % sont plus rapides : c’est l’expérience de tes utilisateurs les plus malchanceux.',
                en: 'We never measure latency with an **average**: a few very slow requests hide inside it. We use **percentiles**. **p50** = 50% of requests are faster than this value (the median). **p99** = 99% are faster: it’s the experience of your unluckiest users.',
              },
            },
            {
              kind: 'callout',
              tone: 'info',
              title: { fr: 'Pourquoi le p99 compte', en: 'Why p99 matters' },
              text: {
                fr: 'Si une page appelle 10 services, la probabilité qu’au moins un soit dans son « 1 % lent » est d’environ 10 %. Le p99 d’un service devient vite le p50 de la page.',
                en: 'If a page calls 10 services, the chance that at least one is in its “slow 1%” is about 10%. One service’s p99 quickly becomes the page’s p50.',
              },
            },
          ],
        },
        {
          id: 'numbers',
          title: { fr: 'Les chiffres à connaître', en: 'The numbers to know' },
          blocks: [
            {
              kind: 'table',
              head: [{ fr: 'Opération', en: 'Operation' }, { fr: 'Ordre de grandeur', en: 'Order of magnitude' }],
              rows: [
                [{ fr: 'Lire le cache L1 du CPU', en: 'Read CPU L1 cache' }, { fr: '~1 ns', en: '~1 ns' }],
                [{ fr: 'Lire la **RAM**', en: 'Read **RAM**' }, { fr: '~100 ns', en: '~100 ns' }],
                [{ fr: 'Lecture aléatoire sur **SSD**', en: 'Random read on **SSD**' }, { fr: '~100 µs (0,1 ms)', en: '~100 µs (0.1 ms)' }],
                [{ fr: 'Aller-retour dans le même datacenter', en: 'Round trip inside the same datacenter' }, { fr: '~0,5 ms', en: '~0.5 ms' }],
                [{ fr: 'Positionnement sur un disque dur (HDD)', en: 'Hard disk (HDD) seek' }, { fr: '~10 ms', en: '~10 ms' }],
                [{ fr: 'Aller-retour Europe ↔ États-Unis', en: 'Round trip Europe ↔ United States' }, { fr: '~100–150 ms', en: '~100–150 ms' }],
              ],
            },
            {
              kind: 'p',
              text: {
                fr: 'Les conclusions à retenir : la **mémoire est ~1 000 fois plus rapide que le SSD**, le SSD est ~100 fois plus rapide que le disque dur, et traverser un océan coûte plus cher que presque tout le reste. C’est pour ça qu’on met des données en RAM (cache, leçon 07) et des serveurs près des utilisateurs (CDN, leçon 08).',
                en: 'The takeaways: **memory is ~1,000× faster than SSD**, SSD is ~100× faster than a hard disk, and crossing an ocean costs more than almost anything else. That’s why we keep data in RAM (cache, lesson 07) and servers close to users (CDN, lesson 08).',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : ressentir les ordres de grandeur', en: 'Playground: feel the orders of magnitude' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Les nanosecondes ne parlent à personne. Active l’« échelle humaine » : si lire le cache L1 prenait 1 seconde, combien de temps prendrait le reste ?',
            en: 'Nanoseconds mean nothing to anyone. Turn on the “human scale”: if reading L1 cache took 1 second, how long would the rest take?',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'estimation',
      title: { fr: 'L’estimation back-of-the-envelope', en: 'Back-of-the-envelope estimation' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Une **estimation back-of-the-envelope** (« au dos d’une enveloppe ») est un calcul rapide, arrondi, qui donne l’ordre de grandeur du trafic et du stockage. Elle dit si on a besoin d’1 serveur ou de 100.',
            en: 'A **back-of-the-envelope estimate** is a quick, rounded calculation that gives the order of magnitude of traffic and storage. It tells you whether you need 1 server or 100.',
          },
        },
        {
          kind: 'steps',
          items: [
            { title: { fr: 'Utilisateurs actifs', en: 'Active users' }, text: { fr: '10 millions de **DAU** (daily active users).', en: '10 million **DAU** (daily active users).' } },
            { title: { fr: 'Requêtes par jour', en: 'Requests per day' }, text: { fr: '20 requêtes par utilisateur → 200 millions par jour.', en: '20 requests per user → 200 million per day.' } },
            { title: { fr: 'Requêtes par seconde', en: 'Requests per second' }, text: { fr: '200 M ÷ 86 400 s ≈ **2 300 RPS** en moyenne.', en: '200 M ÷ 86,400 s ≈ **2,300 RPS** on average.' } },
            { title: { fr: 'Le pic', en: 'The peak' }, text: { fr: 'Le trafic n’est pas régulier : on prévoit ×2 à ×3 → **~6 000 RPS** au pic.', en: 'Traffic isn’t flat: plan ×2 to ×3 → **~6,000 RPS** at peak.' } },
            { title: { fr: 'Le stockage', en: 'Storage' }, text: { fr: '1 million de photos par jour × 500 Ko = 500 Go/jour ≈ **180 To par an**.', en: '1 million photos per day × 500 KB = 500 GB/day ≈ **180 TB per year**.' } },
          ],
        },
        {
          kind: 'code',
          title: { fr: 'Le même calcul en code', en: 'The same calculation in code' },
          language: 'ts',
          code: `const dau = 10_000_000
const requestsPerUser = 20
const secondsPerDay = 86_400

const avgRps = (dau * requestsPerUser) / secondsPerDay
const peakRps = avgRps * 3
const storagePerYearTB = (1_000_000 * 500 * 365) / 1_000_000_000 // KB -> TB

console.log({ avgRps: Math.round(avgRps), peakRps: Math.round(peakRps), storagePerYearTB })`,
          result: `{ avgRps: 2315, peakRps: 6944, storagePerYearTB: 182.5 }`,
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: { fr: 'Astuce de calcul', en: 'Math trick' },
          text: {
            fr: 'Arrondis une journée à 100 000 secondes : 200 M ÷ 100 000 = 2 000 RPS. L’erreur est faible et le calcul se fait de tête.',
            en: 'Round a day to 100,000 seconds: 200 M ÷ 100,000 = 2,000 RPS. The error is small and you can do it in your head.',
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
            { fr: 'Surveiller la latence moyenne au lieu du p95/p99.', en: 'Watching average latency instead of p95/p99.' },
            { fr: 'Confondre « plus de requêtes par seconde » (throughput) et « des requêtes plus rapides » (latency).', en: 'Confusing “more requests per second” (throughput) with “faster requests” (latency).' },
            { fr: 'Chercher la précision : 2 315 ou 2 000 RPS, ça mène au même design.', en: 'Chasing precision: 2,315 or 2,000 RPS leads to the same design.' },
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
            { fr: 'Latency = temps d’une requête ; throughput = requêtes par seconde.', en: 'Latency = time of one request; throughput = requests per second.' },
            { fr: 'On mesure avec des percentiles, surtout le p99.', en: 'Measure with percentiles, especially p99.' },
            { fr: 'RAM ≪ SSD ≪ HDD ≪ réseau longue distance.', en: 'RAM ≪ SSD ≪ HDD ≪ long-distance network.' },
            { fr: 'Une estimation rapide suffit pour choisir l’architecture.', en: 'A quick estimate is enough to choose the architecture.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: '99 % des requêtes répondent en moins de 300 ms. C’est le…', en: '99% of requests answer in under 300 ms. That is the…' },
      options: [{ fr: 'p99', en: 'p99' }, { fr: 'p50', en: 'p50' }, { fr: 'throughput', en: 'throughput' }],
      answer: 0,
      explain: { fr: 'Le p99 est la valeur sous laquelle se trouvent 99 % des mesures.', en: 'p99 is the value under which 99% of measurements fall.' },
    },
    {
      question: { fr: 'Lequel est le plus rapide ?', en: 'Which is the fastest?' },
      options: [{ fr: 'Lire la RAM', en: 'Reading RAM' }, { fr: 'Lire un SSD', en: 'Reading an SSD' }, { fr: 'Un aller-retour dans le datacenter', en: 'A round trip in the datacenter' }],
      answer: 0,
      explain: { fr: 'RAM ~100 ns, SSD ~100 µs (1 000× plus lent), réseau ~500 µs.', en: 'RAM ~100 ns, SSD ~100 µs (1,000× slower), network ~500 µs.' },
    },
    {
      question: { fr: '50 millions de requêtes par jour, c’est environ…', en: '50 million requests per day is about…' },
      options: [{ fr: '500 RPS', en: '500 RPS' }, { fr: '50 RPS', en: '50 RPS' }, { fr: '5 000 RPS', en: '5,000 RPS' }],
      answer: 0,
      explain: { fr: '50 M ÷ ~100 000 s ≈ 500 requêtes par seconde.', en: '50 M ÷ ~100,000 s ≈ 500 requests per second.' },
    },
  ],
  keyTerms: [
    { term: 'Throughput', def: { fr: 'Nombre de requêtes traitées par seconde.', en: 'Number of requests handled per second.' } },
    { term: 'RPS', def: { fr: 'Requests per second : l’unité du throughput.', en: 'Requests per second: the unit of throughput.' } },
    { term: 'Percentile (p99)', def: { fr: 'Valeur sous laquelle se trouvent 99 % des mesures.', en: 'Value under which 99% of measurements fall.' } },
    { term: 'DAU', def: { fr: 'Daily active users : utilisateurs actifs par jour.', en: 'Daily active users.' } },
    { term: 'Back-of-the-envelope', def: { fr: 'Estimation rapide et arrondie pour trouver un ordre de grandeur.', en: 'Quick rounded estimate to find an order of magnitude.' } },
  ],
}

export default lesson
