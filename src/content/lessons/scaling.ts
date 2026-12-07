import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Ton application devient populaire. Bonne nouvelle… jusqu’à ce que le serveur atteigne 100 % de CPU.',
    en: 'Your app becomes popular. Good news… until the server hits 100% CPU.',
  },
  prerequisites: { fr: 'Leçons 01 et 02.', en: 'Lessons 01 and 02.' },
  objectives: [
    { fr: 'Expliquer le **vertical scaling** (scale up) et ses limites.', en: 'Explain **vertical scaling** (scale up) and its limits.' },
    { fr: 'Expliquer le **horizontal scaling** (scale out) et ce qu’il exige.', en: 'Explain **horizontal scaling** (scale out) and what it requires.' },
    { fr: 'Comprendre pourquoi les serveurs doivent être **stateless**.', en: 'Understand why servers must be **stateless**.' },
    { fr: 'Choisir la bonne approche selon la situation.', en: 'Pick the right approach for a situation.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Lundi, 1 000 utilisateurs. Vendredi, une vidéo devient virale : 100 000 utilisateurs. Le CPU monte à 100 %, les requêtes font la queue, la **latence** passe de 80 ms à 6 secondes, puis le serveur ne répond plus. Il faut plus de puissance. Il y a exactement deux façons de l’obtenir.',
            en: 'Monday, 1,000 users. Friday, a video goes viral: 100,000 users. CPU climbs to 100%, requests queue up, **latency** goes from 80 ms to 6 seconds, then the server stops answering. We need more power. There are exactly two ways to get it.',
          },
        },
      ],
    },
    {
      id: 'vertical',
      title: { fr: 'Vertical scaling : une machine plus grosse', en: 'Vertical scaling: a bigger machine' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'On garde **un seul serveur**, mais on le remplace par un plus puissant : plus de **CPU**, plus de **RAM**, des disques plus rapides. Le code ne change pas du tout. C’est pour ça que c’est souvent le premier réflexe.',
            en: 'We keep **one server**, but replace it with a more powerful one: more **CPU**, more **RAM**, faster disks. The code doesn’t change at all. That’s why it’s often the first move.',
          },
        },
        {
          kind: 'table',
          head: [{ fr: 'Avantages', en: 'Pros' }, { fr: 'Inconvénients', en: 'Cons' }],
          rows: [
            [{ fr: 'Simple : aucune modification du code', en: 'Simple: no code change' }, { fr: '**Plafond matériel** : la plus grosse machine existe, et elle a une limite', en: '**Hardware ceiling**: the biggest machine exists, and it has a limit' }],
            [{ fr: 'Pas de problème de données partagées', en: 'No shared-data problems' }, { fr: 'Le prix monte plus vite que la puissance', en: 'Price grows faster than power' }],
            [{ fr: 'Idéal pour un trafic faible ou moyen', en: 'Great for low or medium traffic' }, { fr: '**Pas de redondance** : si elle tombe, tout tombe', en: '**No redundancy**: if it dies, everything dies' }],
          ],
        },
      ],
    },
    {
      id: 'horizontal',
      title: { fr: 'Horizontal scaling : plus de machines', en: 'Horizontal scaling: more machines' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'On **ajoute des serveurs identiques** qui se partagent le travail. Besoin de plus de capacité ? On en ajoute un. Un serveur tombe ? Les autres continuent : c’est la **fault tolerance**. C’est ainsi que fonctionnent tous les grands services.',
            en: 'We **add identical servers** that share the work. Need more capacity? Add one. A server dies? The others keep going: that is **fault tolerance**. This is how every large service works.',
          },
        },
        {
          kind: 'p',
          text: {
            fr: 'Mais ça a un prix : il faut un composant devant les serveurs pour distribuer les requêtes, le **load balancer** (leçon 05). Et le code doit respecter une règle importante.',
            en: 'But it has a price: we need a component in front of the servers to distribute requests, the **load balancer** (lesson 05). And the code must follow one important rule.',
          },
        },
      ],
      sub: [
        {
          id: 'stateless',
          title: { fr: 'La règle d’or : des serveurs stateless', en: 'The golden rule: stateless servers' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Un serveur est **stateless** quand il ne garde **aucune donnée d’utilisateur en mémoire** entre deux requêtes. Pourquoi ? Parce que la requête 1 peut arriver sur le serveur A et la requête 2 sur le serveur B. Si la session de l’utilisateur est dans la mémoire de A, B ne la connaît pas : l’utilisateur se retrouve déconnecté.',
                en: 'A server is **stateless** when it keeps **no user data in memory** between two requests. Why? Because request 1 may land on server A and request 2 on server B. If the user’s session lives in A’s memory, B doesn’t know it: the user is suddenly logged out.',
              },
            },
            {
              kind: 'callout',
              tone: 'tip',
              title: { fr: 'La solution', en: 'The fix' },
              text: {
                fr: 'Sortir l’état des serveurs : les sessions vont dans un stockage partagé (Redis, la base de données) ou dans un token signé côté client (JWT, leçon 18). Tous les serveurs deviennent interchangeables.',
                en: 'Move state out of the servers: sessions go to a shared store (Redis, the database) or into a signed client-side token (JWT, lesson 18). All servers become interchangeable.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : fais grandir le trafic', en: 'Playground: grow the traffic' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Déplace le curseur jusqu’à 250 000 utilisateurs. En mode Vertical, regarde la machine grossir puis saturer. En mode Horizontal, clique sur un serveur pour le mettre en panne et observe la charge se répartir.',
            en: 'Move the slider up to 250,000 users. In Vertical mode, watch the machine grow then saturate. In Horizontal mode, click a server to break it and watch the load spread.',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'Dans le code : stateful vs stateless', en: 'In code: stateful vs stateless' },
      blocks: [
        {
          kind: 'code',
          title: { fr: '❌ Session en mémoire : impossible à scaler', en: '❌ In-memory session: cannot scale' },
          language: 'ts',
          code: `// Express — the session lives in THIS server's RAM
const sessions = new Map<string, User>()

app.get('/me', (req, res) => {
  const user = sessions.get(req.cookies.sid)
  if (!user) return res.status(401).end()
  res.json(user)
})`,
          result: `request 1 → server A  → 200 { "name": "Sara" }
request 2 → server B  → 401 Unauthorized   ← B has no session`,
        },
        {
          kind: 'code',
          title: { fr: '✅ Session dans Redis : tous les serveurs la voient', en: '✅ Session in Redis: every server sees it' },
          language: 'ts',
          code: `// The session lives in a shared store
app.get('/me', async (req, res) => {
  const raw = await redis.get('session:' + req.cookies.sid)
  if (!raw) return res.status(401).end()
  res.json(JSON.parse(raw))
})`,
          result: `request 1 → server A  → 200 { "name": "Sara" }
request 2 → server B  → 200 { "name": "Sara" }`,
        },
      ],
    },
    {
      id: 'how-to-choose',
      title: { fr: 'Comment choisir', en: 'How to choose' },
      blocks: [
        {
          kind: 'table',
          head: [{ fr: 'Situation', en: 'Situation' }, { fr: 'Choix', en: 'Choice' }],
          rows: [
            [{ fr: 'Petit trafic, petite équipe, besoin d’aller vite', en: 'Low traffic, small team, need to move fast' }, { fr: 'Vertical', en: 'Vertical' }],
            [{ fr: 'Trafic qui grandit, besoin de haute disponibilité', en: 'Growing traffic, need for high availability' }, { fr: 'Horizontal', en: 'Horizontal' }],
            [{ fr: 'Une base de données relationnelle', en: 'A relational database' }, { fr: 'Souvent vertical d’abord, puis réplicas (leçon 11)', en: 'Often vertical first, then replicas (lesson 11)' }],
          ],
        },
        {
          kind: 'p',
          text: {
            fr: 'En pratique, on combine les deux : des machines de taille raisonnable (vertical), en plusieurs exemplaires (horizontal).',
            en: 'In practice, we combine both: reasonably sized machines (vertical), in several copies (horizontal).',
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
            { fr: 'Ajouter des serveurs alors que les sessions sont en mémoire : déconnexions aléatoires.', en: 'Adding servers while sessions are in memory: random logouts.' },
            { fr: 'Enregistrer les fichiers uploadés sur le disque local d’un serveur : les autres ne les voient pas. Utiliser un stockage partagé (S3…).', en: 'Saving uploaded files on one server’s local disk: the others can’t see them. Use shared storage (S3…).' },
            { fr: 'Scaler les serveurs web alors que le vrai goulot d’étranglement est la base de données.', en: 'Scaling web servers when the real bottleneck is the database.' },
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
            { fr: 'Vertical = une machine plus grosse : simple, mais plafonnée et fragile.', en: 'Vertical = a bigger machine: simple, but capped and fragile.' },
            { fr: 'Horizontal = plus de machines : presque illimité et tolérant aux pannes.', en: 'Horizontal = more machines: almost unlimited and fault tolerant.' },
            { fr: 'Horizontal exige un load balancer et des serveurs stateless.', en: 'Horizontal requires a load balancer and stateless servers.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Passer de 8 Go à 64 Go de RAM sur le même serveur, c’est…', en: 'Going from 8 GB to 64 GB of RAM on the same server is…' },
      options: [{ fr: 'Du vertical scaling', en: 'Vertical scaling' }, { fr: 'Du horizontal scaling', en: 'Horizontal scaling' }],
      answer: 0,
      explain: { fr: 'Même machine, plus de ressources : scale up.', en: 'Same machine, more resources: scale up.' },
    },
    {
      question: { fr: 'Pourquoi les utilisateurs sont-ils déconnectés au hasard après l’ajout de serveurs ?', en: 'Why are users randomly logged out after adding servers?' },
      options: [
        { fr: 'Les sessions sont stockées dans la mémoire de chaque serveur', en: 'Sessions are stored in each server’s memory' },
        { fr: 'Le DNS est trop lent', en: 'DNS is too slow' },
        { fr: 'La base de données est pleine', en: 'The database is full' },
      ],
      answer: 0,
      explain: { fr: 'Les serveurs ne sont pas stateless : la requête suivante arrive sur un serveur qui ne connaît pas la session.', en: 'The servers aren’t stateless: the next request lands on a server that doesn’t know the session.' },
    },
    {
      question: { fr: 'Quel composant devient indispensable avec le horizontal scaling ?', en: 'Which component becomes essential with horizontal scaling?' },
      options: [{ fr: 'Un load balancer', en: 'A load balancer' }, { fr: 'Un CDN', en: 'A CDN' }, { fr: 'Un serveur DNS privé', en: 'A private DNS server' }],
      answer: 0,
      explain: { fr: 'Il faut distribuer les requêtes entre les serveurs : c’est le rôle du load balancer.', en: 'Requests must be distributed across servers: that’s the load balancer’s job.' },
    },
  ],
  keyTerms: [
    { term: 'Vertical scaling', def: { fr: 'Rendre une machine plus puissante (scale up).', en: 'Making one machine more powerful (scale up).' } },
    { term: 'Horizontal scaling', def: { fr: 'Ajouter plus de machines identiques (scale out).', en: 'Adding more identical machines (scale out).' } },
    { term: 'Fault tolerance', def: { fr: 'Le système continue de fonctionner malgré une panne.', en: 'The system keeps working despite a failure.' } },
    { term: 'Redundancy', def: { fr: 'Avoir des copies de secours d’un composant.', en: 'Having backup copies of a component.' } },
    { term: 'Stateless', def: { fr: 'Un serveur qui ne garde aucune donnée d’utilisateur en mémoire entre deux requêtes.', en: 'A server that keeps no user data in memory between requests.' } },
    { term: 'Bottleneck', def: { fr: 'Le composant le plus lent, qui limite tout le système.', en: 'The slowest component, which limits the whole system.' } },
  ],
}

export default lesson
