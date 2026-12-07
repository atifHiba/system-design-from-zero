import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Tu tapes une adresse, tu appuies sur Entrée, la page s’affiche. Entre les deux, une dizaine de machines ont travaillé pour toi.',
    en: 'You type an address, press Enter, and the page appears. In between, a dozen machines worked for you.',
  },
  prerequisites: { fr: 'Leçon 01.', en: 'Lesson 01.' },
  objectives: [
    { fr: 'Expliquer le modèle **client-serveur**.', en: 'Explain the **client-server** model.' },
    { fr: 'Décrire comment le **DNS** transforme un nom en **IP address**.', en: 'Describe how **DNS** turns a name into an **IP address**.' },
    { fr: 'Lire une **HTTP request** et une **HTTP response**.', en: 'Read an **HTTP request** and an **HTTP response**.' },
    { fr: 'Dire pourquoi un seul serveur ne suffit pas en production.', en: 'Say why a single server is not enough in production.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Toute l’architecture que l’on va construire (load balancers, caches, réplicas…) existe pour une seule chose : répondre à des requêtes. Avant d’optimiser ce chemin, il faut le connaître parfaitement, de bout en bout.',
            en: 'Every piece of architecture we will build (load balancers, caches, replicas…) exists for one thing: answering requests. Before optimizing that path, you need to know it perfectly, end to end.',
          },
        },
      ],
    },
    {
      id: 'the-concept',
      title: { fr: 'Le voyage d’une requête', en: 'The journey of a request' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Le web repose sur le modèle **client-serveur** : le **client** (navigateur, app) **demande**, le **serveur** **répond**. Fais défiler : le schéma suit chaque étape.',
            en: 'The web is built on the **client-server** model: the **client** (browser, app) **asks**, the **server** **answers**. Scroll: the diagram follows every step.',
          },
        },
        {
          kind: 'story',
          id: 'request-journey',
          steps: [
            {
              title: { fr: 'Tu tapes shop.com', en: 'You type shop.com' },
              text: { fr: 'Le navigateur a un **nom**. Mais sur Internet, une machine se trouve par son **IP address** (ex. `93.184.216.34`). Il faut traduire.', en: 'The browser has a **name**. But on the Internet, a machine is found by its **IP address** (e.g. `93.184.216.34`). It must be translated.' },
            },
            {
              title: { fr: 'Les caches locaux', en: 'The local caches' },
              text: { fr: 'D’abord, le navigateur puis le système d’exploitation regardent s’ils connaissent déjà l’IP. Ici : **cache miss**, on ne sait pas.', en: 'First, the browser then the operating system check whether they already know the IP. Here: **cache miss**, we don’t know.' },
            },
            {
              title: { fr: 'Le DNS cherche l’IP', en: 'DNS finds the IP' },
              text: { fr: 'Le **DNS resolver** demande au serveur **root**, puis au **TLD** `.com`, puis au serveur **autoritaire** de shop.com. Réponse : un **A record** avec un **TTL** (durée de cache).', en: 'The **DNS resolver** asks the **root** server, then the `.com` **TLD**, then shop.com’s **authoritative** server. Answer: an **A record** with a **TTL** (cache duration).' },
            },
            {
              title: { fr: 'La connexion s’ouvre', en: 'The connection opens' },
              text: { fr: 'Avec l’IP, le navigateur ouvre une connexion **TCP** (SYN, SYN-ACK, ACK), puis **TLS** la chiffre : c’est le 🔒 de HTTPS.', en: 'With the IP, the browser opens a **TCP** connection (SYN, SYN-ACK, ACK), then **TLS** encrypts it: that’s the 🔒 of HTTPS.' },
            },
            {
              title: { fr: 'La HTTP request', en: 'The HTTP request' },
              text: { fr: 'Le navigateur envoie une **HTTP request** : une **méthode** (`GET`), un **chemin** (`/`), des **headers**. Le serveur lit ce qu’il faut dans la base de données.', en: 'The browser sends an **HTTP request**: a **method** (`GET`), a **path** (`/`), **headers**. The server reads what it needs from the database.' },
            },
            {
              title: { fr: 'La réponse et la page', en: 'The response and the page' },
              text: { fr: 'Le serveur renvoie une **HTTP response** : un **status code** (`200 OK`), des headers et un body (HTML, ou **JSON** pour une app). Le navigateur dessine la page.', en: 'The server sends back an **HTTP response**: a **status code** (`200 OK`), headers and a body (HTML, or **JSON** for an app). The browser draws the page.' },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : suivre une requête', en: 'Playground: follow a request' },
      blocks: [
        { kind: 'p', text: { fr: 'Lance l’animation et suis le paquet : chaque étape s’écrit dans le terminal, comme le ferait `curl`.', en: 'Run the animation and follow the packet: each step is written in the terminal, like `curl` would.' } },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'En vrai, dans le terminal', en: 'For real, in the terminal' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'Étape 1 : demander l’IP au DNS', en: 'Step 1: ask DNS for the IP' },
          language: 'bash',
          code: `dig +short app.demo.com`,
          result: `15.125.23.214`,
        },
        {
          kind: 'code',
          title: { fr: 'Étape 2 : envoyer la HTTP request', en: 'Step 2: send the HTTP request' },
          language: 'bash',
          code: `curl -i https://app.demo.com/products/42`,
          result: `HTTP/2 200
content-type: application/json
cache-control: max-age=60

{ "id": 42, "name": "Crayon box", "price": 9.99 }`,
        },
        {
          kind: 'p',
          text: {
            fr: 'Ligne par ligne : `HTTP/2 200` = la version du protocole et le status code (succès). `content-type` dit que le body est du JSON. `cache-control: max-age=60` autorise à garder la réponse 60 secondes. Puis vient le body.',
            en: 'Line by line: `HTTP/2 200` = protocol version and status code (success). `content-type` says the body is JSON. `cache-control: max-age=60` allows keeping the response 60 seconds. Then comes the body.',
          },
        },
      ],
    },
    {
      id: 'single-server',
      title: { fr: 'Le setup à un seul serveur', en: 'The single-server setup' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Au début, tout tourne sur **une seule machine** : le code de l’application, la base de données, les fichiers. C’est parfait pour démarrer : simple, pas cher, facile à comprendre.',
            en: 'At first, everything runs on **one machine**: the app code, the database, the files. It’s perfect to start: simple, cheap, easy to understand.',
          },
        },
        {
          kind: 'table',
          head: [{ fr: 'Limite', en: 'Limit' }, { fr: 'Ce qui se passe', en: 'What happens' }, { fr: 'Leçon qui la résout', en: 'Lesson that solves it' }],
          rows: [
            [{ fr: 'Capacité', en: 'Capacity' }, { fr: 'CPU et RAM saturent quand le trafic grandit.', en: 'CPU and RAM saturate as traffic grows.' }, { fr: '04 · Scaling', en: '04 · Scaling' }],
            [{ fr: 'Panne', en: 'Failure' }, { fr: 'La machine tombe, tout le site tombe : **single point of failure**.', en: 'The machine dies, the whole site dies: **single point of failure**.' }, { fr: '06 · SPOF', en: '06 · SPOF' }],
            [{ fr: 'Concurrence', en: 'Contention' }, { fr: 'L’application et la base se battent pour les mêmes ressources.', en: 'The app and the database fight for the same resources.' }, { fr: '09 · Données', en: '09 · Data' }],
          ],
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
            { fr: 'Croire que le DNS est appelé à chaque requête : la réponse est mise en cache selon son TTL.', en: 'Thinking DNS is called on every request: the answer is cached according to its TTL.' },
            { fr: 'Changer l’IP d’un serveur sans baisser le TTL avant : les clients gardent l’ancienne IP pendant des heures.', en: 'Changing a server’s IP without lowering the TTL first: clients keep the old IP for hours.' },
            { fr: 'Renvoyer `200 OK` avec un message d’erreur dans le body : le status code doit dire la vérité.', en: 'Returning `200 OK` with an error message in the body: the status code must tell the truth.' },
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
            { fr: 'Le client demande, le serveur répond.', en: 'The client asks, the server answers.' },
            { fr: 'DNS : nom → IP, avec un cache contrôlé par le TTL.', en: 'DNS: name → IP, with caching controlled by the TTL.' },
            { fr: 'HTTP : méthode + chemin → status code + body.', en: 'HTTP: method + path → status code + body.' },
            { fr: 'Un seul serveur : simple pour démarrer, fragile en production.', en: 'A single server: simple to start, fragile in production.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Quel composant transforme `app.demo.com` en `15.125.23.214` ?', en: 'Which component turns `app.demo.com` into `15.125.23.214`?' },
      options: [{ fr: 'Le DNS', en: 'DNS' }, { fr: 'Le load balancer', en: 'The load balancer' }, { fr: 'La base de données', en: 'The database' }],
      answer: 0,
      explain: { fr: 'Le DNS est l’annuaire nom → IP.', en: 'DNS is the name → IP directory.' },
    },
    {
      question: { fr: 'À quoi sert le TTL d’une réponse DNS ?', en: 'What is the TTL of a DNS answer for?' },
      options: [
        { fr: 'Dire combien de temps la garder en cache', en: 'Saying how long to keep it in cache' },
        { fr: 'Chiffrer la réponse', en: 'Encrypting the answer' },
        { fr: 'Choisir le serveur le moins chargé', en: 'Choosing the least busy server' },
      ],
      answer: 0,
      explain: { fr: 'TTL = Time To Live : la durée de vie de la réponse en cache.', en: 'TTL = Time To Live: how long the answer lives in cache.' },
    },
    {
      question: { fr: 'Le produit 42 n’existe pas. Quel status code renvoyer ?', en: 'Product 42 doesn’t exist. Which status code should we return?' },
      options: [{ fr: '404', en: '404' }, { fr: '200', en: '200' }, { fr: '500', en: '500' }],
      answer: 0,
      explain: { fr: '404 Not Found : la ressource demandée n’existe pas. 500 serait une erreur du serveur.', en: '404 Not Found: the requested resource doesn’t exist. 500 would be a server error.' },
    },
  ],
  keyTerms: [
    { term: 'Client-server', def: { fr: 'Modèle où le client demande et le serveur répond.', en: 'Model where the client asks and the server answers.' } },
    { term: 'IP address', def: { fr: 'L’adresse unique d’une machine sur le réseau.', en: 'The unique address of a machine on the network.' } },
    { term: 'DNS', def: { fr: 'Système qui traduit un nom de domaine en IP address.', en: 'System that translates a domain name into an IP address.' } },
    { term: 'TTL', def: { fr: 'Durée pendant laquelle une réponse peut rester en cache.', en: 'How long an answer may stay in cache.' } },
    { term: 'HTTP request', def: { fr: 'Message du client : méthode, chemin, headers, body.', en: 'Client message: method, path, headers, body.' } },
    { term: 'Status code', def: { fr: 'Code de résultat : 2xx succès, 4xx erreur client, 5xx erreur serveur.', en: 'Result code: 2xx success, 4xx client error, 5xx server error.' } },
  ],
}

export default lesson
