import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Une API publique reçoit aussi des requêtes de gens qui veulent la casser.',
    en: 'A public API also receives requests from people who want to break it.',
  },
  prerequisites: { fr: 'Leçons 18 et 19.', en: 'Lessons 18 and 19.' },
  objectives: [
    { fr: 'Protéger une API avec le **rate limiting**.', en: 'Protect an API with **rate limiting**.' },
    { fr: 'Empêcher l’**injection SQL** avec des requêtes paramétrées.', en: 'Prevent **SQL injection** with parameterized queries.' },
    { fr: 'Comprendre **CORS**, **CSRF** et **XSS**.', en: 'Understand **CORS**, **CSRF** and **XSS**.' },
    { fr: 'Situer HTTPS, firewall, **WAF** et VPN.', en: 'Place HTTPS, firewall, **WAF** and VPN.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Une API correctement authentifiée et autorisée peut encore tomber : un bot envoie 10 000 tentatives de login par minute, un champ de recherche exécute du SQL envoyé par l’attaquant, un site piégé fait agir le navigateur de la victime à sa place. La sécurité est une série de **couches** : chacune arrête un type d’attaque.',
            en: 'A correctly authenticated and authorized API can still fall: a bot sends 10,000 login attempts per minute, a search field runs SQL sent by the attacker, a trap site makes the victim’s browser act on their behalf. Security is a series of **layers**: each one stops one kind of attack.',
          },
        },
      ],
    },
    {
      id: 'rate-limiting',
      title: { fr: 'Rate limiting', en: 'Rate limiting' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Le **rate limiting** limite le nombre de requêtes par client (IP, user, API key) sur une période. L’algorithme le plus courant est le **token bucket** : chaque client a un seau de N jetons ; chaque requête consomme un jeton ; le seau se remplit à vitesse constante. Seau vide → `429 Too Many Requests` avec un header `Retry-After`. Il accepte les petites rafales mais bloque les abus. Les compteurs sont stockés dans **Redis** pour être partagés entre serveurs.',
            en: '**Rate limiting** caps the number of requests per client (IP, user, API key) over a period. The most common algorithm is the **token bucket**: each client has a bucket of N tokens; each request uses one token; the bucket refills at a steady rate. Empty bucket → `429 Too Many Requests` with a `Retry-After` header. It allows small bursts but blocks abuse. Counters live in **Redis** so all servers share them.',
          },
        },
      ],
    },
    {
      id: 'injection',
      title: { fr: 'Injection SQL', en: 'SQL injection' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Si on **concatène** une saisie utilisateur dans une requête SQL, l’utilisateur peut écrire du SQL. Avec le nom `' + "x' OR '1'='1" + '`, la requête `WHERE name = \'…\'` devient vraie pour **toutes** les lignes. La règle : **ne jamais concaténer**, toujours utiliser des **requêtes paramétrées** (`$1`) ou un ORM comme Prisma : la saisie est envoyée comme **donnée**, jamais comme du code.',
            en: 'If you **concatenate** user input into a SQL query, the user can write SQL. With the name `' + "x' OR '1'='1" + '`, the query `WHERE name = \'…\'` becomes true for **every** row. The rule: **never concatenate**, always use **parameterized queries** (`$1`) or an ORM like Prisma: the input is sent as **data**, never as code.',
          },
        },
      ],
    },
    {
      id: 'browser',
      title: { fr: 'CORS, CSRF et XSS', en: 'CORS, CSRF and XSS' },
      blocks: [
        {
          kind: 'table',
          head: [{ fr: 'Sujet', en: 'Topic' }, { fr: 'Ce que c’est', en: 'What it is' }, { fr: 'Défense', en: 'Defense' }],
          rows: [
            [{ fr: '**CORS**', en: '**CORS**' }, { fr: 'Une règle du navigateur : quels **autres sites** ont le droit d’appeler ton API en JavaScript', en: 'A browser rule: which **other sites** may call your API from JavaScript' }, { fr: 'Liste blanche précise des origines, jamais `*` avec des cookies', en: 'Precise allowlist of origins, never `*` with cookies' }],
            [{ fr: '**CSRF**', en: '**CSRF**' }, { fr: 'Un site piégé fait envoyer au navigateur de la victime une requête avec **ses cookies**', en: 'A trap site makes the victim’s browser send a request with **their cookies**' }, { fr: 'Cookies `SameSite=Lax/Strict`, token CSRF', en: '`SameSite=Lax/Strict` cookies, CSRF token' }],
            [{ fr: '**XSS**', en: '**XSS**' }, { fr: 'L’attaquant fait exécuter **son JavaScript** dans ta page (via un commentaire, un nom…)', en: 'The attacker gets **their JavaScript** running in your page (via a comment, a name…)' }, { fr: 'Échapper l’affichage (React le fait), CSP, cookies `HttpOnly`', en: 'Escape output (React does it), CSP, `HttpOnly` cookies' }],
          ],
        },
      ],
    },
    {
      id: 'network',
      title: { fr: 'Les couches réseau', en: 'Network layers' },
      blocks: [
        {
          kind: 'list',
          items: [
            { fr: '**HTTPS partout** : chiffrement TLS, y compris entre services internes si possible.', en: '**HTTPS everywhere**: TLS encryption, including between internal services when possible.' },
            { fr: '**Firewall** : seuls les ports nécessaires sont ouverts ; la base de données n’est jamais accessible depuis Internet.', en: '**Firewall**: only needed ports are open; the database is never reachable from the Internet.' },
            { fr: '**WAF** (Web Application Firewall) : filtre devant l’API qui bloque les attaques connues (injections, bots) ; Cloudflare, AWS WAF.', en: '**WAF** (Web Application Firewall): filter in front of the API blocking known attacks (injections, bots); Cloudflare, AWS WAF.' },
            { fr: '**VPN** : les outils internes (admin, monitoring) ne sont accessibles que depuis le réseau de l’entreprise.', en: '**VPN**: internal tools (admin, monitoring) are only reachable from the company network.' },
            { fr: '**Validation des entrées** : vérifier type, taille et format de tout ce qui arrive (Zod, Joi).', en: '**Input validation**: check type, size and format of everything that comes in (Zod, Joi).' },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : deux attaques', en: 'Playground: two attacks' },
      blocks: [
        { kind: 'p', text: { fr: 'Onglet 1 : bombarde l’API et regarde le token bucket se vider puis renvoyer 429. Onglet 2 : envoie une injection SQL contre une requête concaténée, puis contre une requête paramétrée.', en: 'Tab 1: flood the API and watch the token bucket empty and return 429. Tab 2: send a SQL injection against a concatenated query, then against a parameterized one.' } },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'Dans le code', en: 'In code' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'Concaténé ou paramétré', en: 'Concatenated or parameterized' },
          language: 'ts',
          code: `// ❌ vulnerable
const rows = await db.query("SELECT * FROM users WHERE name = '" + req.query.name + "'")

// ✅ safe: the value travels separately from the SQL
const rows = await db.query('SELECT * FROM users WHERE name = $1', [req.query.name])

// ✅ rate limit + CORS + security headers
app.use(helmet())
app.use(cors({ origin: ['https://app.demo.com'], credentials: true }))
app.use('/v1/auth', rateLimit({ windowMs: 60_000, limit: 5 }))`,
          result: `?name=x' OR '1'='1   ❌ → 1,204 rows returned (every user)
?name=x' OR '1'='1   ✅ → 0 rows (no user has that exact name)
6th login in 1 min      → 429 Too Many Requests  Retry-After: 42`,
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
            { fr: 'Pas de rate limit sur `/login` : brute force des mots de passe.', en: 'No rate limit on `/login`: password brute force.' },
            { fr: '`Access-Control-Allow-Origin: *` « pour que ça marche ».', en: '`Access-Control-Allow-Origin: *` “to make it work”.' },
            { fr: 'Renvoyer la stack trace complète dans les erreurs 500.', en: 'Returning the full stack trace in 500 errors.' },
            { fr: 'Des secrets (clés API, mots de passe DB) commités dans Git.', en: 'Secrets (API keys, DB passwords) committed to Git.' },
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
            { fr: 'Rate limiting (token bucket) → 429.', en: 'Rate limiting (token bucket) → 429.' },
            { fr: 'Requêtes paramétrées contre l’injection SQL.', en: 'Parameterized queries against SQL injection.' },
            { fr: 'CORS précis, cookies SameSite + HttpOnly, sortie échappée.', en: 'Precise CORS, SameSite + HttpOnly cookies, escaped output.' },
            { fr: 'HTTPS, firewall, WAF, VPN : la défense en profondeur.', en: 'HTTPS, firewall, WAF, VPN: defense in depth.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Quel code renvoie un rate limiter ?', en: 'Which code does a rate limiter return?' },
      options: [{ fr: '`429 Too Many Requests`', en: '`429 Too Many Requests`' }, { fr: '`403 Forbidden`', en: '`403 Forbidden`' }, { fr: '`503 Service Unavailable`', en: '`503 Service Unavailable`' }],
      answer: 0,
      explain: { fr: '429 dit au client de ralentir, souvent avec Retry-After.', en: '429 tells the client to slow down, often with Retry-After.' },
    },
    {
      question: { fr: 'Quelle est la vraie défense contre l’injection SQL ?', en: 'What is the real defense against SQL injection?' },
      options: [{ fr: 'Les requêtes paramétrées', en: 'Parameterized queries' }, { fr: 'Supprimer les apostrophes à la main', en: 'Removing quotes by hand' }, { fr: 'HTTPS', en: 'HTTPS' }],
      answer: 0,
      explain: { fr: 'La valeur est envoyée séparément du SQL : elle ne peut jamais devenir du code.', en: 'The value is sent separately from the SQL: it can never become code.' },
    },
    {
      question: { fr: 'Un site piégé déclenche un virement avec les cookies de la victime. C’est…', en: 'A trap site triggers a transfer with the victim’s cookies. That’s…' },
      options: [{ fr: 'CSRF', en: 'CSRF' }, { fr: 'XSS', en: 'XSS' }, { fr: 'CORS', en: 'CORS' }],
      answer: 0,
      explain: { fr: 'Cross-Site Request Forgery : la requête est forgée depuis un autre site. SameSite bloque ça.', en: 'Cross-Site Request Forgery: the request is forged from another site. SameSite blocks it.' },
    },
  ],
  keyTerms: [
    { term: 'Rate limiting', def: { fr: 'Limiter le nombre de requêtes par client et par période.', en: 'Capping the number of requests per client per period.' } },
    { term: 'Token bucket', def: { fr: 'Seau de jetons qui se remplit à vitesse constante ; une requête = un jeton.', en: 'Bucket of tokens refilled at a steady rate; one request = one token.' } },
    { term: 'SQL injection', def: { fr: 'Faire exécuter du SQL via une saisie concaténée.', en: 'Getting SQL executed through concatenated input.' } },
    { term: 'CORS', def: { fr: 'Règle du navigateur sur les origines autorisées à appeler une API.', en: 'Browser rule on which origins may call an API.' } },
    { term: 'CSRF', def: { fr: 'Requête forgée depuis un autre site avec les cookies de la victime.', en: 'Request forged from another site with the victim’s cookies.' } },
    { term: 'XSS', def: { fr: 'Injection de JavaScript dans une page.', en: 'Injecting JavaScript into a page.' } },
    { term: 'WAF', def: { fr: 'Pare-feu applicatif qui filtre les requêtes HTTP malveillantes.', en: 'Application firewall filtering malicious HTTP requests.' } },
  ],
}

export default lesson
