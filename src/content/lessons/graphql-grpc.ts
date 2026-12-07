import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'REST n’est pas la seule façon de parler à un serveur. Chaque style d’API répond à un problème différent.',
    en: 'REST isn’t the only way to talk to a server. Each API style answers a different problem.',
  },
  prerequisites: { fr: 'Leçon 14 (REST).', en: 'Lesson 14 (REST).' },
  objectives: [
    { fr: 'Comprendre l’**over-fetching** et l’**under-fetching** de REST.', en: 'Understand REST’s **over-fetching** and **under-fetching**.' },
    { fr: 'Écrire une **query** et une **mutation** GraphQL.', en: 'Write a GraphQL **query** and **mutation**.' },
    { fr: 'Expliquer **gRPC** et les **protocol buffers**.', en: 'Explain **gRPC** and **protocol buffers**.' },
    { fr: 'Choisir entre REST, GraphQL et gRPC.', en: 'Choose between REST, GraphQL and gRPC.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'L’écran « profil » de ton app mobile affiche le nom de Sara, les titres de ses 3 derniers posts et les noms de ses abonnés. En REST, il faut **3 requêtes** (`/users/1`, `/users/1/posts`, `/users/1/followers`) : c’est l’**under-fetching**. Et chaque réponse contient des dizaines de champs inutiles (adresse, date de création, images…) : c’est l’**over-fetching**. Sur un réseau mobile lent, l’écran met des secondes à s’afficher.',
            en: 'Your mobile app’s “profile” screen shows Sara’s name, her last 3 post titles and her followers’ names. With REST, that’s **3 requests** (`/users/1`, `/users/1/posts`, `/users/1/followers`): that’s **under-fetching**. And each response carries dozens of useless fields (address, creation date, images…): that’s **over-fetching**. On a slow mobile network, the screen takes seconds to appear.',
          },
        },
      ],
    },
    {
      id: 'graphql',
      title: { fr: 'GraphQL', en: 'GraphQL' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: '**GraphQL** (créé par Facebook) a **un seul endpoint**, souvent `/graphql`. Le client envoie une **query** qui décrit **exactement** la forme de la réponse voulue, et le serveur renvoie ces champs, et seulement eux, en **une seule requête**. Les lectures sont des **queries**, les écritures des **mutations**, et le temps réel passe par des **subscriptions**. Un **schema** typé est le contrat entre client et serveur.',
            en: '**GraphQL** (created by Facebook) has **a single endpoint**, often `/graphql`. The client sends a **query** describing **exactly** the shape of the response it wants, and the server returns those fields, and only those, in **one request**. Reads are **queries**, writes are **mutations**, and real time goes through **subscriptions**. A typed **schema** is the contract between client and server.',
          },
        },
        {
          kind: 'code',
          title: { fr: 'Une query = un écran', en: 'One query = one screen' },
          language: 'graphql',
          code: `query Profile {
  user(id: 1) {
    name
    posts(last: 3) { title }
    followers { name }
  }
}`,
          result: `{
  "data": {
    "user": {
      "name": "Sara",
      "posts": [{ "title": "CAP in 5 min" }, { "title": "Why B-trees" }, { "title": "My first shard" }],
      "followers": [{ "name": "Bilal" }, { "name": "Lina" }]
    }
  }
}`,
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: { fr: 'Les pièges de GraphQL', en: 'GraphQL’s traps' },
          text: {
            fr: 'Les erreurs reviennent souvent avec un `200` et un champ `errors`. Les requêtes très imbriquées peuvent écraser le serveur : on limite la **profondeur**. Et le cache HTTP classique marche moins bien qu’en REST (une seule URL), on cache donc côté application.',
            en: 'Errors often come back with a `200` and an `errors` field. Deeply nested queries can crush the server: limit the **depth**. And classic HTTP caching works less well than with REST (a single URL), so caching happens in the application.',
          },
        },
      ],
    },
    {
      id: 'grpc',
      title: { fr: 'gRPC', en: 'gRPC' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: '**gRPC** (créé par Google) fait des **appels de procédure à distance** (RPC) : le client appelle `GetUser(1)` comme une fonction locale. Les messages sont décrits dans un fichier `.proto` et encodés en **protocol buffers**, un format **binaire** bien plus compact et rapide que le JSON. gRPC utilise **HTTP/2** et permet le **streaming** dans les deux sens. Il est idéal **entre microservices**, moins pour un navigateur.',
            en: '**gRPC** (created by Google) makes **remote procedure calls** (RPC): the client calls `GetUser(1)` like a local function. Messages are described in a `.proto` file and encoded with **protocol buffers**, a **binary** format much more compact and faster than JSON. gRPC uses **HTTP/2** and supports **streaming** both ways. It’s ideal **between microservices**, less so for a browser.',
          },
        },
        {
          kind: 'code',
          title: { fr: 'Le contrat gRPC : user.proto', en: 'The gRPC contract: user.proto' },
          language: 'protobuf',
          code: `syntax = "proto3";

service UserService {
  rpc GetUser (GetUserRequest) returns (User);
  rpc WatchUser (GetUserRequest) returns (stream User);  // server streaming
}

message GetUserRequest { int64 id = 1; }
message User { int64 id = 1; string name = 2; }`,
          result: `JSON  {"id":1,"name":"Sara"}   → 22 bytes
proto 08 01 12 04 53 61 72 61   →  8 bytes`,
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : 3 requêtes ou 1 seule', en: 'Playground: 3 requests or just 1' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Choisis les champs dont l’écran a besoin. Compare le nombre d’allers-retours et le poids des réponses en REST et en GraphQL.',
            en: 'Pick the fields the screen needs. Compare the number of round trips and the response weight in REST and in GraphQL.',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'how-to-choose',
      title: { fr: 'Comment choisir', en: 'How to choose' },
      blocks: [
        {
          kind: 'table',
          head: [{ fr: '', en: '' }, { fr: 'REST', en: 'REST' }, { fr: 'GraphQL', en: 'GraphQL' }, { fr: 'gRPC', en: 'gRPC' }],
          rows: [
            [{ fr: 'Idéal pour', en: 'Best for' }, { fr: 'APIs publiques, CRUD, web et mobile', en: 'Public APIs, CRUD, web and mobile' }, { fr: 'Écrans complexes, plusieurs clients différents', en: 'Complex screens, many different clients' }, { fr: 'Microservices internes', en: 'Internal microservices' }],
            [{ fr: 'Format', en: 'Format' }, { fr: 'JSON', en: 'JSON' }, { fr: 'JSON', en: 'JSON' }, { fr: 'Binaire (protobuf)', en: 'Binary (protobuf)' }],
            [{ fr: 'Cache HTTP', en: 'HTTP caching' }, { fr: 'Excellent', en: 'Excellent' }, { fr: 'Difficile', en: 'Hard' }, { fr: 'Non', en: 'No' }],
            [{ fr: 'Navigateur', en: 'Browser' }, { fr: 'Oui', en: 'Yes' }, { fr: 'Oui', en: 'Yes' }, { fr: 'Avec un proxy (gRPC-Web)', en: 'Through a proxy (gRPC-Web)' }],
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
            { fr: 'Choisir GraphQL pour une API CRUD simple : complexité sans bénéfice.', en: 'Choosing GraphQL for a simple CRUD API: complexity without benefit.' },
            { fr: 'Le problème **N+1** en GraphQL : 1 requête pour les posts, puis 1 requête SQL par auteur. On regroupe avec un **DataLoader**.', en: 'The **N+1** problem in GraphQL: 1 query for posts, then 1 SQL query per author. Batch them with a **DataLoader**.' },
            { fr: 'Exposer gRPC directement aux navigateurs sans proxy.', en: 'Exposing gRPC directly to browsers without a proxy.' },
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
            { fr: 'GraphQL : un endpoint, le client choisit les champs, une requête par écran.', en: 'GraphQL: one endpoint, the client picks fields, one request per screen.' },
            { fr: 'gRPC : appels de fonctions à distance, binaire, HTTP/2, parfait entre services.', en: 'gRPC: remote function calls, binary, HTTP/2, perfect between services.' },
            { fr: 'REST reste le meilleur choix par défaut pour une API publique.', en: 'REST remains the best default for a public API.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Un écran doit faire 4 requêtes REST pour s’afficher. C’est…', en: 'A screen needs 4 REST requests to display. That’s…' },
      options: [{ fr: 'De l’under-fetching', en: 'Under-fetching' }, { fr: 'De l’over-fetching', en: 'Over-fetching' }, { fr: 'Du caching', en: 'Caching' }],
      answer: 0,
      explain: { fr: 'Chaque réponse ne contient pas assez : il faut plusieurs allers-retours.', en: 'Each response doesn’t contain enough: several round trips are needed.' },
    },
    {
      question: { fr: 'Créer un post en GraphQL se fait avec…', en: 'Creating a post in GraphQL is done with a…' },
      options: [{ fr: 'Une mutation', en: 'Mutation' }, { fr: 'Une query', en: 'Query' }, { fr: 'Une subscription', en: 'Subscription' }],
      answer: 0,
      explain: { fr: 'Les mutations modifient des données, les queries les lisent.', en: 'Mutations change data, queries read it.' },
    },
    {
      question: { fr: 'Deux microservices internes échangent des millions de messages. Quel choix ?', en: 'Two internal microservices exchange millions of messages. Which choice?' },
      options: [{ fr: 'gRPC', en: 'gRPC' }, { fr: 'GraphQL', en: 'GraphQL' }, { fr: 'REST avec du XML', en: 'REST with XML' }],
      answer: 0,
      explain: { fr: 'Binaire, compact, HTTP/2 et contrat typé : gRPC est fait pour ça.', en: 'Binary, compact, HTTP/2 and a typed contract: gRPC is made for that.' },
    },
  ],
  keyTerms: [
    { term: 'Over-fetching', def: { fr: 'Recevoir plus de données que nécessaire.', en: 'Receiving more data than needed.' } },
    { term: 'Under-fetching', def: { fr: 'Devoir faire plusieurs requêtes pour avoir toutes les données.', en: 'Needing several requests to get all the data.' } },
    { term: 'GraphQL', def: { fr: 'Langage de requête où le client décrit exactement la réponse voulue.', en: 'Query language where the client describes exactly the response it wants.' } },
    { term: 'Mutation', def: { fr: 'Opération GraphQL qui modifie des données.', en: 'GraphQL operation that changes data.' } },
    { term: 'gRPC', def: { fr: 'Framework d’appels de procédure à distance, binaire, sur HTTP/2.', en: 'Binary remote procedure call framework over HTTP/2.' } },
    { term: 'Protocol buffers', def: { fr: 'Format binaire compact décrit dans des fichiers `.proto`.', en: 'Compact binary format described in `.proto` files.' } },
  ],
}

export default lesson
