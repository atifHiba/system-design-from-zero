import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'La lumière dans la fibre ne va pas plus vite pour toi. Pour aller plus vite, il faut rapprocher les données.',
    en: 'Light in fiber won’t go faster for you. To be faster, you have to move the data closer.',
  },
  prerequisites: { fr: 'Leçons 03 et 07.', en: 'Lessons 03 and 07.' },
  objectives: [
    { fr: 'Expliquer ce qu’est un **CDN** et ses **edge servers**.', en: 'Explain what a **CDN** and its **edge servers** are.' },
    { fr: 'Décrire le chemin d’une requête : **edge hit** ou **origin fetch**.', en: 'Describe a request’s path: **edge hit** or **origin fetch**.' },
    { fr: 'Contrôler le cache avec `Cache-Control` et des fichiers **versionnés**.', en: 'Control caching with `Cache-Control` and **versioned** files.' },
    { fr: 'Savoir quoi mettre (ou ne pas mettre) sur un CDN.', en: 'Know what to put (or not) on a CDN.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Ton serveur est en Virginie (États-Unis). Une utilisatrice à Casablanca ouvre ta page : 60 fichiers (images, CSS, JavaScript), et chaque aller-retour traverse l’Atlantique (~120 ms). Même avec un serveur ultra rapide, la page met plusieurs secondes à s’afficher. Le problème n’est pas le serveur : c’est la **distance**.',
            en: 'Your server is in Virginia (USA). A user in Casablanca opens your page: 60 files (images, CSS, JavaScript), and each round trip crosses the Atlantic (~120 ms). Even with a super fast server, the page takes seconds to show. The problem isn’t the server: it’s the **distance**.',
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
            fr: 'Un **CDN** (Content Delivery Network) est un réseau de serveurs répartis dans le monde, appelés **edge servers** ou **PoP** (points of presence). Ils gardent en cache une copie de tes fichiers. L’utilisatrice de Casablanca est servie par un edge à quelques dizaines de kilomètres, pas par ton serveur d’origine. Exemples : Cloudflare, Amazon CloudFront, Fastly, Akamai.',
            en: 'A **CDN** (Content Delivery Network) is a network of servers spread around the world, called **edge servers** or **PoPs** (points of presence). They cache a copy of your files. The user in Casablanca is served by an edge a few dozen kilometers away, not by your **origin** server. Examples: Cloudflare, Amazon CloudFront, Fastly, Akamai.',
          },
        },
        {
          kind: 'steps',
          items: [
            { title: { fr: 'Le DNS choisit l’edge', en: 'DNS picks the edge' }, text: { fr: '`cdn.demo.com` est résolu vers l’edge le plus proche de l’utilisateur.', en: '`cdn.demo.com` resolves to the edge closest to the user.' } },
            { title: { fr: 'Edge hit', en: 'Edge hit' }, text: { fr: 'Si l’edge a déjà le fichier, il répond directement : ~10–20 ms.', en: 'If the edge already has the file, it answers directly: ~10–20 ms.' } },
            { title: { fr: 'Origin fetch', en: 'Origin fetch' }, text: { fr: 'Sinon (miss), l’edge le demande une fois à l’**origin**, le garde en cache, puis répond. Les utilisateurs suivants auront un hit.', en: 'Otherwise (miss), the edge asks the **origin** once, caches it, then answers. Following users get a hit.' } },
          ],
        },
      ],
      sub: [
        {
          id: 'push-pull',
          title: { fr: 'Pull ou push ?', en: 'Pull or push?' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Un **pull CDN** va chercher le fichier à l’origine au premier miss (le cas le plus courant). Un **push CDN** reçoit les fichiers à l’avance : tu les envoies toi-même lors du déploiement. Le push convient aux gros fichiers rarement modifiés, comme des vidéos.',
                en: 'A **pull CDN** fetches the file from the origin on the first miss (the most common case). A **push CDN** gets files in advance: you upload them yourself at deploy time. Push suits large, rarely changed files, like videos.',
              },
            },
          ],
        },
        {
          id: 'what-to-cache',
          title: { fr: 'Quoi mettre sur un CDN ?', en: 'What to put on a CDN?' },
          blocks: [
            {
              kind: 'table',
              head: [{ fr: 'Oui', en: 'Yes' }, { fr: 'Non (ou avec prudence)', en: 'No (or carefully)' }],
              rows: [
                [{ fr: 'Images, vidéos, polices', en: 'Images, videos, fonts' }, { fr: 'Pages personnelles (panier, compte)', en: 'Personal pages (cart, account)' }],
                [{ fr: 'Fichiers CSS et JavaScript', en: 'CSS and JavaScript files' }, { fr: 'Réponses d’API qui changent à chaque seconde', en: 'API responses changing every second' }],
                [{ fr: 'Pages publiques identiques pour tous', en: 'Public pages identical for everyone' }, { fr: 'Tout ce qui dépend d’un cookie de session', en: 'Anything depending on a session cookie' }],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : avec et sans CDN', en: 'Playground: with and without a CDN' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Trois utilisatrices, à Casablanca, Paris et Tokyo, chargent la même image. Compare la latence sans CDN (tout va à l’origine aux États-Unis), puis active le CDN : le premier chargement est un miss, les suivants sont des hits tout proches.',
            en: 'Three users, in Casablanca, Paris and Tokyo, load the same image. Compare latency without a CDN (everything goes to the US origin), then turn the CDN on: the first load is a miss, the next ones are nearby hits.',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'En vrai : Cache-Control et fichiers versionnés', en: 'For real: Cache-Control and versioned files' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Le serveur d’origine dit au CDN (et au navigateur) combien de temps garder un fichier avec le header `Cache-Control`. L’astuce des pros : mettre une **empreinte** (hash) dans le nom du fichier. C’est exactement ce que fait Vite quand tu lances `npm run build` sur ce site.',
            en: 'The origin tells the CDN (and the browser) how long to keep a file with the `Cache-Control` header. The pro trick: put a **fingerprint** (hash) in the file name. That’s exactly what Vite does when you run `npm run build` on this very site.',
          },
        },
        {
          kind: 'code',
          title: { fr: 'Le build de Vite : des noms qui changent quand le contenu change', en: 'Vite’s build: names that change when content changes' },
          language: 'bash',
          code: `npm run build`,
          result: `dist/index.html                  0.81 kB   ← Cache-Control: no-cache
dist/assets/index-D4fA2c.js    190.33 kB   ← Cache-Control: public, max-age=31536000, immutable
dist/assets/index-YKDuWV.css    20.07 kB   ← Cache-Control: public, max-age=31536000, immutable`,
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: { fr: 'Pourquoi ça marche', en: 'Why it works' },
          text: {
            fr: 'Les fichiers avec hash peuvent rester un an en cache (`immutable`) : si le code change, le nom change, donc c’est un nouveau fichier. Seul `index.html` n’est jamais mis en cache longtemps, car c’est lui qui pointe vers les nouveaux noms. Plus besoin de « vider le cache » du CDN.',
            en: 'Hashed files can stay cached for a year (`immutable`): if the code changes, the name changes, so it’s a new file. Only `index.html` is never cached for long, because it points to the new names. No need to “purge” the CDN anymore.',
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
            { fr: 'Mettre un long `max-age` sur `app.js` sans hash dans le nom : les utilisateurs gardent l’ancienne version.', en: 'Setting a long `max-age` on `app.js` without a hash in the name: users keep the old version.' },
            { fr: 'Laisser le CDN mettre en cache une page qui affiche le nom de l’utilisateur connecté.', en: 'Letting the CDN cache a page showing the logged-in user’s name.' },
            { fr: 'Oublier que le premier visiteur d’une région subit toujours un miss.', en: 'Forgetting that a region’s first visitor always gets a miss.' },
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
            { fr: 'CDN = des caches près des utilisateurs, partout dans le monde.', en: 'CDN = caches close to users, all over the world.' },
            { fr: 'Edge hit = rapide ; miss = un seul aller-retour vers l’origine.', en: 'Edge hit = fast; miss = a single trip to the origin.' },
            { fr: '`Cache-Control` + fichiers versionnés = cache long et sans risque.', en: '`Cache-Control` + versioned files = long, safe caching.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Un CDN réduit surtout…', en: 'A CDN mostly reduces…' },
      options: [{ fr: 'La latence due à la distance', en: 'Latency caused by distance' }, { fr: 'La taille de la base de données', en: 'The database size' }, { fr: 'Le nombre de bugs', en: 'The number of bugs' }],
      answer: 0,
      explain: { fr: 'Il rapproche les fichiers des utilisateurs, donc moins de distance à parcourir.', en: 'It brings files closer to users, so less distance to travel.' },
    },
    {
      question: { fr: 'Pourquoi `index-D4fA2c.js` peut-il être mis en cache un an ?', en: 'Why can `index-D4fA2c.js` be cached for a year?' },
      options: [{ fr: 'Si le code change, le nom du fichier change', en: 'If the code changes, the file name changes' }, { fr: 'Le JavaScript ne change jamais', en: 'JavaScript never changes' }, { fr: 'Le CDN le met à jour tout seul chaque minute', en: 'The CDN updates it every minute' }],
      answer: 0,
      explain: { fr: 'Le hash dans le nom dépend du contenu : nouveau contenu = nouveau fichier.', en: 'The hash in the name depends on the content: new content = new file.' },
    },
    {
      question: { fr: 'Quelle page ne doit PAS être en cache sur un CDN public ?', en: 'Which page must NOT be cached on a public CDN?' },
      options: [{ fr: 'Mon panier', en: 'My cart' }, { fr: 'Le logo du site', en: 'The site logo' }, { fr: 'La page « À propos »', en: 'The “About” page' }],
      answer: 0,
      explain: { fr: 'Le panier est personnel : un autre utilisateur pourrait voir le tien.', en: 'The cart is personal: another user could see yours.' },
    },
  ],
  keyTerms: [
    { term: 'CDN', def: { fr: 'Content Delivery Network : réseau de serveurs de cache proches des utilisateurs.', en: 'Content Delivery Network: network of cache servers close to users.' } },
    { term: 'Edge server (PoP)', def: { fr: 'Un serveur du CDN situé près des utilisateurs.', en: 'A CDN server located near users.' } },
    { term: 'Origin', def: { fr: 'Ton propre serveur, la source des fichiers.', en: 'Your own server, the source of the files.' } },
    { term: 'Cache-Control', def: { fr: 'Header HTTP qui dit combien de temps garder une réponse.', en: 'HTTP header saying how long to keep a response.' } },
    { term: 'Fingerprinting', def: { fr: 'Mettre un hash du contenu dans le nom du fichier.', en: 'Putting a hash of the content in the file name.' } },
  ],
}

export default lesson
