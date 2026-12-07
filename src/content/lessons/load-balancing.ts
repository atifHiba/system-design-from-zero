import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Avoir dix serveurs ne sert à rien si toutes les requêtes tombent sur le même.',
    en: 'Having ten servers is useless if every request lands on the same one.',
  },
  prerequisites: { fr: 'Leçon 04 (horizontal scaling).', en: 'Lesson 04 (horizontal scaling).' },
  objectives: [
    { fr: 'Expliquer le rôle d’un **load balancer**.', en: 'Explain the role of a **load balancer**.' },
    { fr: 'Comparer les algorithmes : **round robin**, **least connections**, **IP hash**, **weighted**…', en: 'Compare the algorithms: **round robin**, **least connections**, **IP hash**, **weighted**…' },
    { fr: 'Différencier un load balancer **L4** et **L7**.', en: 'Tell an **L4** from an **L7** load balancer.' },
    { fr: 'Configurer un load balancer simple avec Nginx.', en: 'Configure a simple load balancer with Nginx.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Leçon 04 : on a maintenant trois serveurs identiques. Mais le DNS ne renvoie qu’une IP, et le client ne sait pas qu’il existe trois machines. Qui décide vers quel serveur part chaque requête ? Et si un serveur est lent ou en panne ?',
            en: 'Lesson 04: we now have three identical servers. But DNS returns only one IP, and the client doesn’t know three machines exist. Who decides which server gets each request? And what if a server is slow or down?',
          },
        },
      ],
    },
    {
      id: 'the-concept',
      title: { fr: 'Le load balancer en 5 images', en: 'The load balancer in 5 pictures' },
      blocks: [
        {
          kind: 'story',
          id: 'load-balancer',
          steps: [
            {
              title: { fr: 'Un seul serveur, trop de monde', en: 'One server, too many people' },
              text: { fr: 'Tous les utilisateurs frappent le même serveur. Le CPU est à 100 %, les requêtes en trop reçoivent `503`.', en: 'Every user hits the same server. CPU is at 100%, extra requests get `503`.' },
            },
            {
              title: { fr: 'Le load balancer arrive', en: 'The load balancer arrives' },
              text: { fr: 'On ajoute des serveurs, et devant eux un **load balancer** (LB) : le **point d’entrée unique**. Le DNS pointe vers lui ; les serveurs restent cachés derrière.', en: 'We add servers, and in front of them a **load balancer** (LB): the **single entry point**. DNS points to it; the servers stay hidden behind.' },
            },
            {
              title: { fr: 'Round robin', en: 'Round robin' },
              text: { fr: 'L’algorithme le plus simple : **chacun son tour**, 1, 2, 3, 1, 2, 3… Parfait quand les serveurs et les requêtes se ressemblent.', en: 'The simplest algorithm: **each in turn**, 1, 2, 3, 1, 2, 3… Perfect when servers and requests are alike.' },
            },
            {
              title: { fr: 'Least connections', en: 'Least connections' },
              text: { fr: 'Le serveur 2 traite une requête lente. **Least connections** envoie les nouvelles requêtes au serveur qui a **le moins de connexions ouvertes**.', en: 'Server 2 is handling a slow request. **Least connections** sends new requests to the server with **the fewest open connections**.' },
            },
            {
              title: { fr: 'Un serveur tombe', en: 'A server goes down' },
              text: { fr: 'Le LB envoie des **health checks** (`GET /health`). Le serveur 3 ne répond plus : il est retiré automatiquement. Les utilisateurs ne voient rien.', en: 'The LB sends **health checks** (`GET /health`). Server 3 stops answering: it is removed automatically. Users notice nothing.' },
            },
          ],
        },
      ],
      sub: [
        {
          id: 'algorithms',
          title: { fr: 'Les algorithmes', en: 'The algorithms' },
          blocks: [
            {
              kind: 'table',
              head: [{ fr: 'Algorithme', en: 'Algorithm' }, { fr: 'Comment il choisit', en: 'How it chooses' }, { fr: 'Quand l’utiliser', en: 'When to use it' }],
              rows: [
                [{ fr: '**Round robin**', en: '**Round robin**' }, { fr: 'Chacun son tour : 1, 2, 3, 1, 2, 3…', en: 'Each in turn: 1, 2, 3, 1, 2, 3…' }, { fr: 'Serveurs identiques, requêtes similaires', en: 'Identical servers, similar requests' }],
                [{ fr: '**Weighted round robin**', en: '**Weighted round robin**' }, { fr: 'Chacun son tour, mais les gros serveurs reçoivent plus', en: 'In turn, but bigger servers get more' }, { fr: 'Serveurs de puissances différentes', en: 'Servers with different power' }],
                [{ fr: '**Least connections**', en: '**Least connections**' }, { fr: 'Le serveur qui a le moins de connexions actives', en: 'The server with the fewest active connections' }, { fr: 'Requêtes de durées très variables', en: 'Requests with very different durations' }],
                [{ fr: '**Least response time**', en: '**Least response time**' }, { fr: 'Le serveur qui répond le plus vite en ce moment', en: 'The server answering fastest right now' }, { fr: 'Quand la latence est la priorité', en: 'When latency is the priority' }],
                [{ fr: '**IP hash**', en: '**IP hash**' }, { fr: 'Un calcul sur l’IP du client : toujours le même serveur', en: 'A hash of the client IP: always the same server' }, { fr: 'Quand un client doit rester sur le même serveur', en: 'When a client must stay on the same server' }],
                [{ fr: '**Geographic**', en: '**Geographic**' }, { fr: 'Le serveur le plus proche du client', en: 'The server closest to the client' }, { fr: 'Services mondiaux', en: 'Global services' }],
                [{ fr: '**Consistent hashing**', en: '**Consistent hashing**' }, { fr: 'Un anneau de hash : ajouter un serveur ne déplace que peu de clients', en: 'A hash ring: adding a server moves only a few clients' }, { fr: 'Caches et bases distribuées', en: 'Distributed caches and databases' }],
              ],
            },
          ],
        },
        {
          id: 'l4-l7',
          title: { fr: 'L4 ou L7 ?', en: 'L4 or L7?' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Un LB **L4** (couche transport) ne regarde que les IP et les ports TCP/UDP : très rapide, mais « aveugle » au contenu. Un LB **L7** (couche application) lit la requête HTTP : il peut envoyer `/api/*` vers les serveurs d’API et `/images/*` vers un autre groupe, lire les cookies, réécrire des headers. Plus intelligent, un peu plus coûteux.',
                en: 'An **L4** LB (transport layer) only looks at IPs and TCP/UDP ports: very fast, but “blind” to content. An **L7** LB (application layer) reads the HTTP request: it can send `/api/*` to API servers and `/images/*` to another group, read cookies, rewrite headers. Smarter, a bit more expensive.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : compare les algorithmes', en: 'Playground: compare the algorithms' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Trois clients (A, B, C) envoient des requêtes de durées différentes. Change d’algorithme et observe les compteurs : qui reçoit quoi, et combien de connexions restent ouvertes sur chaque serveur ?',
            en: 'Three clients (A, B, C) send requests of different durations. Switch algorithms and watch the counters: who gets what, and how many connections stay open on each server?',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'En vrai : Nginx', en: 'For real: Nginx' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: '**Nginx** et **HAProxy** sont les load balancers logiciels les plus utilisés. Dans le cloud, on utilise des LB gérés : AWS ELB/ALB, Google Cloud Load Balancing, Azure Load Balancer.',
            en: '**Nginx** and **HAProxy** are the most used software load balancers. In the cloud, we use managed LBs: AWS ELB/ALB, Google Cloud Load Balancing, Azure Load Balancer.',
          },
        },
        {
          kind: 'code',
          title: { fr: 'Least connections + un serveur plus puissant', en: 'Least connections + one stronger server' },
          language: 'nginx',
          code: `upstream api {
  least_conn;                       # algorithm
  server 10.0.0.1 weight=3;         # bigger machine
  server 10.0.0.2;
  server 10.0.0.3 max_fails=3 fail_timeout=10s;
}

server {
  listen 443 ssl;                   # TLS ends here
  location /api/ {
    proxy_pass http://api;          # forward to the group
  }
}`,
          result: `$ for i in 1 2 3 4 5; do curl -s https://app.demo.com/api/whoami; done
10.0.0.1
10.0.0.1
10.0.0.2
10.0.0.1
10.0.0.3`,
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
            { fr: 'Utiliser des « sticky sessions » pour cacher des serveurs stateful : la charge devient déséquilibrée. Rends plutôt les serveurs stateless (leçon 04).', en: 'Using “sticky sessions” to hide stateful servers: load becomes unbalanced. Make servers stateless instead (lesson 04).' },
            { fr: 'Un seul load balancer : il devient lui-même le single point of failure (leçon 06).', en: 'A single load balancer: it becomes the single point of failure itself (lesson 06).' },
            { fr: 'Oublier les health checks : le LB continue d’envoyer du trafic à un serveur mort.', en: 'Forgetting health checks: the LB keeps sending traffic to a dead server.' },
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
            { fr: 'Le LB est le point d’entrée unique : il répartit, écarte les pannes et cache les serveurs.', en: 'The LB is the single entry point: it spreads load, removes failures and hides servers.' },
            { fr: 'L’algorithme dépend de la situation : round robin par défaut, least connections si les durées varient.', en: 'The algorithm depends on the situation: round robin by default, least connections when durations vary.' },
            { fr: 'L4 = rapide et simple ; L7 = lit le HTTP et route intelligemment.', en: 'L4 = fast and simple; L7 = reads HTTP and routes smartly.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Certaines requêtes durent 50 ms, d’autres 10 s. Quel algorithme ?', en: 'Some requests last 50 ms, others 10 s. Which algorithm?' },
      options: [{ fr: 'Least connections', en: 'Least connections' }, { fr: 'Round robin', en: 'Round robin' }, { fr: 'IP hash', en: 'IP hash' }],
      answer: 0,
      explain: { fr: 'Round robin ignore la durée : un serveur peut accumuler les longues requêtes. Least connections regarde la charge réelle.', en: 'Round robin ignores duration: one server can pile up long requests. Least connections looks at the real load.' },
    },
    {
      question: { fr: 'Envoyer `/images/*` vers un groupe de serveurs différent demande un LB…', en: 'Sending `/images/*` to a different server group requires an…' },
      options: [{ fr: 'L7', en: 'L7 LB' }, { fr: 'L4', en: 'L4 LB' }],
      answer: 0,
      explain: { fr: 'Il faut lire le chemin HTTP : c’est la couche application (L7).', en: 'It must read the HTTP path: that’s the application layer (L7).' },
    },
    {
      question: { fr: 'Avec IP hash, le client B envoie 5 requêtes. Elles vont…', en: 'With IP hash, client B sends 5 requests. They go to…' },
      options: [{ fr: 'Toutes sur le même serveur', en: 'The same server every time' }, { fr: 'Sur un serveur différent à chaque fois', en: 'A different server each time' }, { fr: 'Au serveur le moins chargé', en: 'The least busy server' }],
      answer: 0,
      explain: { fr: 'Le hash de la même IP donne toujours le même résultat.', en: 'Hashing the same IP always gives the same result.' },
    },
  ],
  keyTerms: [
    { term: 'Load balancer', def: { fr: 'Point d’entrée qui répartit les requêtes entre plusieurs serveurs.', en: 'Entry point that spreads requests across several servers.' } },
    { term: 'Round robin', def: { fr: 'Algorithme qui donne une requête à chaque serveur à tour de rôle.', en: 'Algorithm giving one request to each server in turn.' } },
    { term: 'Least connections', def: { fr: 'Algorithme qui choisit le serveur avec le moins de connexions actives.', en: 'Algorithm picking the server with the fewest active connections.' } },
    { term: 'IP hash', def: { fr: 'Algorithme qui envoie toujours un même client vers le même serveur.', en: 'Algorithm always sending one client to the same server.' } },
    { term: 'L4 / L7', def: { fr: 'LB transport (IP, ports) / LB application (lit le HTTP).', en: 'Transport LB (IPs, ports) / application LB (reads HTTP).' } },
    { term: 'Sticky session', def: { fr: 'Forcer un client à rester sur le même serveur.', en: 'Forcing a client to stay on the same server.' } },
  ],
}

export default lesson
