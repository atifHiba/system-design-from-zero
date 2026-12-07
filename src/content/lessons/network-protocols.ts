import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Sous chaque requête d’API, des paquets voyagent. Choisir le bon protocole, c’est choisir entre fiabilité, vitesse et temps réel.',
    en: 'Under every API request, packets travel. Choosing the right protocol means choosing between reliability, speed and real time.',
  },
  prerequisites: { fr: 'Leçons 02 et 14.', en: 'Lessons 02 and 14.' },
  objectives: [
    { fr: 'Situer **HTTP**, **TCP** et **UDP** dans les couches réseau.', en: 'Place **HTTP**, **TCP** and **UDP** in the network layers.' },
    { fr: 'Expliquer le **three-way handshake** et la fiabilité de TCP.', en: 'Explain TCP’s **three-way handshake** and reliability.' },
    { fr: 'Savoir quand UDP est le bon choix.', en: 'Know when UDP is the right choice.' },
    { fr: 'Comparer le **polling** HTTP et les **WebSockets**.', en: 'Compare HTTP **polling** and **WebSockets**.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Trois fonctionnalités, trois besoins : un **paiement** ne doit perdre aucun octet ; un **appel vidéo** doit être instantané, quitte à perdre une image ; une **messagerie** doit recevoir les nouveaux messages sans que le client demande toutes les secondes. Un seul protocole ne peut pas tout faire au mieux.',
            en: 'Three features, three needs: a **payment** must not lose a single byte; a **video call** must be instant, even if a frame gets lost; a **chat** must receive new messages without the client asking every second. No single protocol does all of that best.',
          },
        },
      ],
    },
    {
      id: 'layers',
      title: { fr: 'Les couches', en: 'The layers' },
      blocks: [
        {
          kind: 'table',
          head: [{ fr: 'Couche', en: 'Layer' }, { fr: 'Rôle', en: 'Role' }, { fr: 'Protocoles', en: 'Protocols' }],
          rows: [
            [{ fr: '**Application**', en: '**Application**' }, { fr: 'Le format des messages entre programmes', en: 'The message format between programs' }, { fr: 'HTTP, HTTPS, WebSocket, gRPC, AMQP, DNS', en: 'HTTP, HTTPS, WebSocket, gRPC, AMQP, DNS' }],
            [{ fr: '**Transport**', en: '**Transport**' }, { fr: 'Amener les données d’un programme à un autre', en: 'Carrying data from one program to another' }, { fr: '**TCP**, **UDP**', en: '**TCP**, **UDP**' }],
            [{ fr: '**Réseau**', en: '**Network**' }, { fr: 'Trouver le chemin entre deux machines', en: 'Finding the route between two machines' }, { fr: 'IP', en: 'IP' }],
          ],
        },
        {
          kind: 'p',
          text: {
            fr: 'Quand on conçoit des APIs, on choisit surtout la couche **application** (HTTP, WebSocket…) et, indirectement, la couche **transport** qui la porte (TCP ou UDP).',
            en: 'When designing APIs, we mostly choose the **application** layer (HTTP, WebSocket…) and, indirectly, the **transport** layer under it (TCP or UDP).',
          },
        },
      ],
    },
    {
      id: 'tcp-udp',
      title: { fr: 'TCP et UDP', en: 'TCP and UDP' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: '**TCP** (Transmission Control Protocol) est **fiable** : avant d’envoyer, il ouvre une connexion avec le **three-way handshake** (`SYN` → `SYN-ACK` → `ACK`). Ensuite, chaque paquet est numéroté et confirmé : un paquet perdu est **renvoyé**, et les paquets arrivés dans le désordre sont **remis dans l’ordre**. Le prix : plus d’allers-retours, donc plus de latence. HTTP, les paiements, les emails et les bases de données utilisent TCP.',
            en: '**TCP** (Transmission Control Protocol) is **reliable**: before sending, it opens a connection with the **three-way handshake** (`SYN` → `SYN-ACK` → `ACK`). Then every packet is numbered and acknowledged: a lost packet is **resent**, and packets arriving out of order are **reordered**. The price: more round trips, so more latency. HTTP, payments, email and databases use TCP.',
          },
        },
        {
          kind: 'p',
          text: {
            fr: '**UDP** (User Datagram Protocol) envoie les paquets **sans connexion**, sans confirmation et sans renvoi. C’est rapide et léger, mais un paquet perdu est perdu. Parfait quand **l’information ancienne ne sert plus à rien** : appels vidéo, jeux en ligne, streaming en direct, DNS.',
            en: '**UDP** (User Datagram Protocol) sends packets **without a connection**, without acknowledgement and without resending. It’s fast and light, but a lost packet stays lost. Perfect when **old information is useless**: video calls, online games, live streaming, DNS.',
          },
        },
      ],
    },
    {
      id: 'http-websocket',
      title: { fr: 'HTTP, HTTPS et WebSocket', en: 'HTTP, HTTPS and WebSocket' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: '**HTTP** suit le modèle requête → réponse : le serveur ne parle que si le client demande. **HTTPS** est le même protocole chiffré avec **TLS** : les données sont illisibles en chemin et le serveur prouve son identité avec un certificat. Aujourd’hui, HTTPS est obligatoire partout.',
            en: '**HTTP** follows the request → response model: the server only speaks when the client asks. **HTTPS** is the same protocol encrypted with **TLS**: data is unreadable in transit and the server proves its identity with a certificate. Today, HTTPS is mandatory everywhere.',
          },
        },
        {
          kind: 'p',
          text: {
            fr: 'Pour une messagerie en HTTP, le client doit demander en boucle « du nouveau ? » : c’est le **polling**, avec beaucoup de réponses vides. Un **WebSocket** commence par une requête HTTP spéciale (l’**upgrade**), puis garde une connexion **ouverte dans les deux sens** : le serveur peut **pousser** un message dès qu’il arrive. Latence minimale, zéro requête inutile.',
            en: 'For a chat over HTTP, the client must keep asking “anything new?”: that’s **polling**, with many empty responses. A **WebSocket** starts with a special HTTP request (the **upgrade**), then keeps a connection **open both ways**: the server can **push** a message the moment it arrives. Minimal latency, zero useless requests.',
          },
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : voir les paquets', en: 'Playground: see the packets' },
      blocks: [
        { kind: 'p', text: { fr: 'Compare TCP et UDP quand un paquet se perd, puis le polling HTTP et un WebSocket pour recevoir des messages.', en: 'Compare TCP and UDP when a packet gets lost, then HTTP polling and a WebSocket for receiving messages.' } },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'Dans le code : un WebSocket', en: 'In code: a WebSocket' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'Côté navigateur', en: 'Browser side' },
          language: 'ts',
          code: `const ws = new WebSocket('wss://chat.demo.com/rooms/42')

ws.onopen = () => ws.send(JSON.stringify({ type: 'join', user: 'Sara' }))
ws.onmessage = (event) => {
  const msg = JSON.parse(event.data)
  console.log(msg.from + ': ' + msg.text)       // pushed by the server
}`,
          result: `GET /rooms/42  Upgrade: websocket   → 101 Switching Protocols
Bilal: salam !
Lina: who is coming tonight?`,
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
            { fr: 'Faire du polling toutes les secondes pour du temps réel : charge énorme et réponses vides.', en: 'Polling every second for real time: huge load and empty responses.' },
            { fr: 'Oublier qu’un WebSocket est une connexion longue : le load balancer et les serveurs doivent le supporter (et il faut gérer les reconnexions).', en: 'Forgetting a WebSocket is a long-lived connection: the load balancer and servers must support it (and reconnections must be handled).' },
            { fr: 'Utiliser UDP pour des données qui ne doivent pas se perdre.', en: 'Using UDP for data that must not be lost.' },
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
            { fr: 'TCP = fiable et ordonné ; UDP = rapide, sans garantie.', en: 'TCP = reliable and ordered; UDP = fast, no guarantee.' },
            { fr: 'HTTPS = HTTP + chiffrement TLS, partout.', en: 'HTTPS = HTTP + TLS encryption, everywhere.' },
            { fr: 'WebSocket = connexion ouverte dans les deux sens pour le temps réel.', en: 'WebSocket = two-way open connection for real time.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Quel est l’ordre du three-way handshake ?', en: 'What is the order of the three-way handshake?' },
      options: [{ fr: 'SYN → SYN-ACK → ACK', en: 'SYN → SYN-ACK → ACK' }, { fr: 'ACK → SYN → FIN', en: 'ACK → SYN → FIN' }, { fr: 'GET → 200 → ACK', en: 'GET → 200 → ACK' }],
      answer: 0,
      explain: { fr: 'Le client propose (SYN), le serveur accepte et propose (SYN-ACK), le client confirme (ACK).', en: 'The client proposes (SYN), the server accepts and proposes (SYN-ACK), the client confirms (ACK).' },
    },
    {
      question: { fr: 'Un jeu en ligne envoie la position des joueurs 30 fois par seconde. Quel transport ?', en: 'An online game sends player positions 30 times per second. Which transport?' },
      options: [{ fr: 'UDP', en: 'UDP' }, { fr: 'TCP', en: 'TCP' }],
      answer: 0,
      explain: { fr: 'Une ancienne position ne sert à rien : mieux vaut la suivante tout de suite que l’ancienne en retard.', en: 'An old position is useless: better the next one now than the old one late.' },
    },
    {
      question: { fr: 'Quel est l’avantage principal d’un WebSocket sur le polling ?', en: 'What is the main advantage of a WebSocket over polling?' },
      options: [{ fr: 'Le serveur peut pousser les données dès qu’elles arrivent', en: 'The server can push data as soon as it arrives' }, { fr: 'Il n’a pas besoin de TCP', en: 'It doesn’t need TCP' }, { fr: 'Il est plus facile à mettre en cache', en: 'It’s easier to cache' }],
      answer: 0,
      explain: { fr: 'La connexion reste ouverte : plus besoin de demander en boucle.', en: 'The connection stays open: no need to keep asking.' },
    },
  ],
  keyTerms: [
    { term: 'TCP', def: { fr: 'Transport fiable : connexion, accusés de réception, renvoi, ordre.', en: 'Reliable transport: connection, acknowledgements, resending, ordering.' } },
    { term: 'UDP', def: { fr: 'Transport rapide sans connexion ni garantie de livraison.', en: 'Fast transport with no connection or delivery guarantee.' } },
    { term: 'Three-way handshake', def: { fr: 'SYN, SYN-ACK, ACK : l’ouverture d’une connexion TCP.', en: 'SYN, SYN-ACK, ACK: opening a TCP connection.' } },
    { term: 'TLS', def: { fr: 'Le chiffrement qui transforme HTTP en HTTPS.', en: 'The encryption that turns HTTP into HTTPS.' } },
    { term: 'Polling', def: { fr: 'Le client redemande régulièrement s’il y a du nouveau.', en: 'The client regularly asks again whether there is something new.' } },
    { term: 'WebSocket', def: { fr: 'Connexion ouverte et bidirectionnelle entre client et serveur.', en: 'Open, two-way connection between client and server.' } },
  ],
}

export default lesson
