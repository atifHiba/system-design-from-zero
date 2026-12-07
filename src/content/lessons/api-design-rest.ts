import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'La meilleure API est celle qu’un développeur comprend sans lire la documentation.',
    en: 'The best API is the one a developer understands without reading the docs.',
  },
  prerequisites: { fr: 'Leçon 02 (HTTP).', en: 'Lesson 02 (HTTP).' },
  objectives: [
    { fr: 'Expliquer ce qu’est une **API** et son rôle de **contrat**.', en: 'Explain what an **API** is and its role as a **contract**.' },
    { fr: 'Modéliser des **ressources** REST avec des noms au pluriel.', en: 'Model REST **resources** with plural nouns.' },
    { fr: 'Utiliser les bonnes **méthodes HTTP** et les bons **status codes**.', en: 'Use the right **HTTP methods** and **status codes**.' },
    { fr: 'Ajouter **pagination**, **filtres**, **tri** et **versioning**.', en: 'Add **pagination**, **filtering**, **sorting** and **versioning**.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Ton application mobile, ton site web et deux partenaires parlent à ton backend. Si chaque endpoint suit ses propres règles (`/getProducts`, `/product_delete?id=4`, une erreur qui renvoie `200`…), chaque client devient un casse-tête, et chaque changement casse quelqu’un.',
            en: 'Your mobile app, your website and two partners talk to your backend. If each endpoint follows its own rules (`/getProducts`, `/product_delete?id=4`, an error that returns `200`…), every client becomes a headache, and every change breaks someone.',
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
            fr: 'Une **API** (Application Programming Interface) est un **contrat** : quelles requêtes on peut faire, avec quels paramètres, et quelles réponses on reçoit. Elle **cache l’implémentation** : le client ne sait pas (et n’a pas besoin de savoir) comment le serveur stocke les données. **REST** est le style d’API le plus courant : on manipule des **ressources** avec les méthodes standard de HTTP, et chaque requête est **stateless** (elle contient tout ce qu’il faut pour être traitée).',
            en: 'An **API** (Application Programming Interface) is a **contract**: which requests you can make, with which parameters, and which responses you get. It **hides the implementation**: the client doesn’t know (and doesn’t need to) how the server stores data. **REST** is the most common API style: you handle **resources** with HTTP’s standard methods, and every request is **stateless** (it carries everything needed to process it).',
          },
        },
      ],
      sub: [
        {
          id: 'resources',
          title: { fr: 'Des ressources, pas des verbes', en: 'Resources, not verbs' },
          blocks: [
            {
              kind: 'table',
              head: [{ fr: 'Méthode + URL', en: 'Method + URL' }, { fr: 'Action', en: 'Action' }, { fr: 'Succès', en: 'Success' }],
              rows: [
                [{ fr: '`GET /v1/products`', en: '`GET /v1/products`' }, { fr: 'Lister les produits', en: 'List products' }, { fr: '`200 OK`', en: '`200 OK`' }],
                [{ fr: '`GET /v1/products/42`', en: '`GET /v1/products/42`' }, { fr: 'Lire un produit', en: 'Read one product' }, { fr: '`200 OK`', en: '`200 OK`' }],
                [{ fr: '`POST /v1/products`', en: '`POST /v1/products`' }, { fr: 'Créer un produit', en: 'Create a product' }, { fr: '`201 Created`', en: '`201 Created`' }],
                [{ fr: '`PUT /v1/products/42`', en: '`PUT /v1/products/42`' }, { fr: 'Remplacer tout le produit', en: 'Replace the whole product' }, { fr: '`200 OK`', en: '`200 OK`' }],
                [{ fr: '`PATCH /v1/products/42`', en: '`PATCH /v1/products/42`' }, { fr: 'Modifier une partie', en: 'Update part of it' }, { fr: '`200 OK`', en: '`200 OK`' }],
                [{ fr: '`DELETE /v1/products/42`', en: '`DELETE /v1/products/42`' }, { fr: 'Supprimer', en: 'Delete' }, { fr: '`204 No Content`', en: '`204 No Content`' }],
                [{ fr: '`GET /v1/products/42/reviews`', en: '`GET /v1/products/42/reviews`' }, { fr: 'Ressource imbriquée : les avis du produit 42', en: 'Nested resource: product 42’s reviews' }, { fr: '`200 OK`', en: '`200 OK`' }],
              ],
            },
            {
              kind: 'callout',
              tone: 'info',
              title: { fr: 'Idempotence', en: 'Idempotency' },
              text: {
                fr: 'Une requête est **idempotente** si la répéter donne le même résultat. `GET`, `PUT` et `DELETE` le sont ; `POST` ne l’est pas (deux `POST` créent deux produits). C’est important quand le réseau coupe et que le client renvoie la requête.',
                en: 'A request is **idempotent** if repeating it gives the same result. `GET`, `PUT` and `DELETE` are; `POST` isn’t (two `POST`s create two products). It matters when the network drops and the client retries.',
              },
            },
          ],
        },
        {
          id: 'status-codes',
          title: { fr: 'Les status codes', en: 'Status codes' },
          blocks: [
            {
              kind: 'table',
              head: [{ fr: 'Famille', en: 'Family' }, { fr: 'Sens', en: 'Meaning' }, { fr: 'Exemples', en: 'Examples' }],
              rows: [
                [{ fr: '**2xx**', en: '**2xx**' }, { fr: 'Succès', en: 'Success' }, { fr: '`200` OK, `201` Created, `204` No Content', en: '`200` OK, `201` Created, `204` No Content' }],
                [{ fr: '**3xx**', en: '**3xx**' }, { fr: 'Redirection', en: 'Redirection' }, { fr: '`301` Moved Permanently, `304` Not Modified', en: '`301` Moved Permanently, `304` Not Modified' }],
                [{ fr: '**4xx**', en: '**4xx**' }, { fr: 'Erreur du client', en: 'Client error' }, { fr: '`400` Bad Request, `401`, `403`, `404` Not Found, `429` Too Many Requests', en: '`400` Bad Request, `401`, `403`, `404` Not Found, `429` Too Many Requests' }],
                [{ fr: '**5xx**', en: '**5xx**' }, { fr: 'Erreur du serveur', en: 'Server error' }, { fr: '`500` Internal Server Error, `503` Service Unavailable', en: '`500` Internal Server Error, `503` Service Unavailable' }],
              ],
            },
          ],
        },
        {
          id: 'pagination',
          title: { fr: 'Pagination, filtres, tri, versioning', en: 'Pagination, filtering, sorting, versioning' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'On ne renvoie jamais 100 000 produits d’un coup. Les **query parameters** (après le `?`) contrôlent la réponse : `?category=books&in_stock=true` (filtre), `?sort=-price` (tri décroissant), `?page=2&limit=20` (pagination). Pour les très grandes listes, on préfère la **cursor pagination** (`?after=abc123`), plus stable quand des éléments sont ajoutés. Enfin, le préfixe `/v1/` permet de publier une `/v2/` sans casser les anciens clients : c’est le **versioning**.',
                en: 'Never return 100,000 products at once. **Query parameters** (after the `?`) shape the response: `?category=books&in_stock=true` (filter), `?sort=-price` (descending sort), `?page=2&limit=20` (pagination). For very large lists, prefer **cursor pagination** (`?after=abc123`), more stable when items get added. Finally, the `/v1/` prefix lets you publish a `/v2/` without breaking old clients: that’s **versioning**.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : une console d’API', en: 'Playground: an API console' },
      blocks: [
        { kind: 'p', text: { fr: 'Envoie des requêtes à une vraie petite API de produits et regarde le status code et la réponse JSON de chacune.', en: 'Send requests to a small product API and watch each one’s status code and JSON response.' } },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'Dans le code : Express', en: 'In code: Express' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'Deux endpoints propres', en: 'Two clean endpoints' },
          language: 'ts',
          code: `app.get('/v1/products', async (req, res) => {
  const page = Number(req.query.page ?? 1)
  const limit = Math.min(Number(req.query.limit ?? 20), 100)   // never unlimited
  const items = await db.product.findMany({ skip: (page - 1) * limit, take: limit })
  res.json({ data: items, page, limit })
})

app.post('/v1/products', async (req, res) => {
  if (!req.body.name) return res.status(400).json({ error: 'name is required' })
  const product = await db.product.create({ data: req.body })
  res.status(201).location('/v1/products/' + product.id).json(product)
})`,
          result: `POST /v1/products  {}                    → 400 { "error": "name is required" }
POST /v1/products  { "name": "Pencil" }  → 201 Location: /v1/products/43
GET  /v1/products?page=2&limit=2         → 200 { "data": [...2 items], "page": 2 }`,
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
            { fr: 'Des verbes dans l’URL : `/getUsers`, `/deleteProduct`. La méthode HTTP est déjà le verbe.', en: 'Verbs in the URL: `/getUsers`, `/deleteProduct`. The HTTP method is already the verb.' },
            { fr: 'Renvoyer `200` avec `{ "error": … }` : les clients et les outils de monitoring ne voient pas l’erreur.', en: 'Returning `200` with `{ "error": … }`: clients and monitoring tools don’t see the error.' },
            { fr: 'Pas de limite maximale sur `limit` : quelqu’un demande `?limit=1000000` et la base tombe.', en: 'No maximum on `limit`: someone asks `?limit=1000000` and the database falls over.' },
            { fr: 'Mélanger `camelCase` et `snake_case` : la cohérence vaut plus que le style choisi.', en: 'Mixing `camelCase` and `snake_case`: consistency matters more than the chosen style.' },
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
            { fr: 'Une API est un contrat stable entre client et serveur.', en: 'An API is a stable contract between client and server.' },
            { fr: 'REST : ressources au pluriel + méthodes HTTP + status codes honnêtes.', en: 'REST: plural resources + HTTP methods + honest status codes.' },
            { fr: 'Pagination, filtres et tri dans les query parameters ; `/v1/` pour évoluer.', en: 'Pagination, filters and sorting in query parameters; `/v1/` to evolve.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Quel est le bon endpoint pour supprimer la commande 7 ?', en: 'What is the right endpoint to delete order 7?' },
      options: [{ fr: '`DELETE /v1/orders/7`', en: '`DELETE /v1/orders/7`' }, { fr: '`POST /v1/deleteOrder?id=7`', en: '`POST /v1/deleteOrder?id=7`' }, { fr: '`GET /v1/orders/7/delete`', en: '`GET /v1/orders/7/delete`' }],
      answer: 0,
      explain: { fr: 'La ressource est dans l’URL, l’action est la méthode HTTP.', en: 'The resource is in the URL, the action is the HTTP method.' },
    },
    {
      question: { fr: 'Un produit vient d’être créé. Quel status code ?', en: 'A product was just created. Which status code?' },
      options: [{ fr: '`201 Created`', en: '`201 Created`' }, { fr: '`200 OK`', en: '`200 OK`' }, { fr: '`204 No Content`', en: '`204 No Content`' }],
      answer: 0,
      explain: { fr: '201 dit explicitement qu’une ressource a été créée, avec son adresse dans le header `Location`.', en: '201 explicitly says a resource was created, with its address in the `Location` header.' },
    },
    {
      question: { fr: 'Quelle méthode n’est PAS idempotente ?', en: 'Which method is NOT idempotent?' },
      options: [{ fr: '`POST`', en: '`POST`' }, { fr: '`PUT`', en: '`PUT`' }, { fr: '`DELETE`', en: '`DELETE`' }],
      answer: 0,
      explain: { fr: 'Deux `POST` identiques créent deux ressources.', en: 'Two identical `POST`s create two resources.' },
    },
  ],
  keyTerms: [
    { term: 'API', def: { fr: 'Le contrat qui définit comment des logiciels communiquent.', en: 'The contract defining how software components communicate.' } },
    { term: 'REST', def: { fr: 'Style d’API basé sur des ressources et les méthodes HTTP.', en: 'API style based on resources and HTTP methods.' } },
    { term: 'Resource', def: { fr: 'Une chose manipulée par l’API, nommée au pluriel : `/products`.', en: 'A thing handled by the API, named in plural: `/products`.' } },
    { term: 'Idempotent', def: { fr: 'Répéter la requête donne le même résultat.', en: 'Repeating the request gives the same result.' } },
    { term: 'Pagination', def: { fr: 'Renvoyer une liste par morceaux (page + limit, ou cursor).', en: 'Returning a list in chunks (page + limit, or cursor).' } },
    { term: 'Versioning', def: { fr: 'Préfixer l’API (`/v1/`) pour évoluer sans casser les clients.', en: 'Prefixing the API (`/v1/`) to evolve without breaking clients.' } },
  ],
}

export default lesson
