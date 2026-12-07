import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Avant de savoir ce qu’un utilisateur a le droit de faire, il faut savoir qui il est.',
    en: 'Before knowing what a user may do, you must know who they are.',
  },
  prerequisites: { fr: 'Leçons 14 et 16.', en: 'Lessons 14 and 16.' },
  objectives: [
    { fr: 'Distinguer **authentication** (qui es-tu ?) et **authorization** (que peux-tu faire ?).', en: 'Tell **authentication** (who are you?) from **authorization** (what may you do?).' },
    { fr: 'Comparer **sessions** côté serveur et **JWT**.', en: 'Compare server-side **sessions** and **JWT**.' },
    { fr: 'Comprendre **access token** et **refresh token**.', en: 'Understand **access token** and **refresh token**.' },
    { fr: 'Situer API keys, **OAuth 2.0**, **OpenID Connect** et **SSO**.', en: 'Place API keys, **OAuth 2.0**, **OpenID Connect** and **SSO**.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'HTTP est **stateless** (sans mémoire) : chaque requête arrive seule, le serveur ne se souvient pas de la précédente. Si Sara se connecte, comment la requête suivante prouve-t-elle que c’est encore Sara, sans renvoyer son mot de passe à chaque fois ? Et avec 10 serveurs derrière un load balancer, comment chacun le sait-il ?',
            en: 'HTTP is **stateless**: every request arrives alone, the server doesn’t remember the previous one. If Sara logs in, how does the next request prove it’s still Sara, without sending her password every time? And with 10 servers behind a load balancer, how does each one know?',
          },
        },
        {
          kind: 'callout',
          tone: 'info',
          title: { fr: 'AuthN ≠ AuthZ', en: 'AuthN ≠ AuthZ' },
          text: {
            fr: '**Authentication** (AuthN) = prouver **qui** tu es (mot de passe, token, empreinte). **Authorization** (AuthZ) = décider **ce que** tu as le droit de faire. Cette leçon couvre AuthN ; la suivante, AuthZ.',
            en: '**Authentication** (AuthN) = proving **who** you are (password, token, fingerprint). **Authorization** (AuthZ) = deciding **what** you may do. This lesson covers AuthN; the next one, AuthZ.',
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
            fr: 'Le principe est toujours le même : on vérifie le mot de passe **une seule fois** (stocké en base sous forme de **hash** avec bcrypt ou argon2, jamais en clair), puis le serveur remet une **preuve** que le client renvoie à chaque requête. Deux grandes façons de faire cette preuve :',
            en: 'The principle is always the same: the password is checked **once** (stored in the database as a **hash** with bcrypt or argon2, never in plain text), then the server hands out a **proof** that the client sends back on every request. Two main ways to build that proof:',
          },
        },
      ],
      sub: [
        {
          id: 'sessions',
          title: { fr: 'Sessions (stateful)', en: 'Sessions (stateful)' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Le serveur crée une **session** (`sess_a91f → user 7`) et la stocke **côté serveur**, en général dans **Redis** pour que tous les serveurs la voient. Le client reçoit seulement l’identifiant dans un **cookie** `HttpOnly`. À chaque requête, le serveur cherche la session dans Redis. Avantage : on peut **déconnecter** quelqu’un immédiatement en supprimant la session. Coût : une lecture Redis par requête.',
                en: 'The server creates a **session** (`sess_a91f → user 7`) and stores it **server-side**, usually in **Redis** so every server sees it. The client only receives the id in an `HttpOnly` **cookie**. On each request, the server looks the session up in Redis. Benefit: you can **log someone out** immediately by deleting the session. Cost: one Redis read per request.',
              },
            },
          ],
        },
        {
          id: 'jwt',
          title: { fr: 'JWT (stateless)', en: 'JWT (stateless)' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Un **JWT** (JSON Web Token) contient lui-même les informations : `header.payload.signature`. Le payload dit `{ "sub": 7, "role": "editor", "exp": … }` et la **signature** est calculée avec une clé secrète du serveur. N’importe quel serveur peut **vérifier la signature** sans base de données. Attention : le payload est seulement **encodé en base64, pas chiffré** : tout le monde peut le lire, personne ne peut le modifier.',
                en: 'A **JWT** (JSON Web Token) carries the information itself: `header.payload.signature`. The payload says `{ "sub": 7, "role": "editor", "exp": … }` and the **signature** is computed with a server secret key. Any server can **verify the signature** without a database. Careful: the payload is only **base64-encoded, not encrypted**: anyone can read it, no one can change it.',
              },
            },
            {
              kind: 'p',
              text: {
                fr: 'Problème : un JWT valide reste valide jusqu’à son expiration, même si on veut révoquer l’accès. Solution classique : un **access token** court (15 min) + un **refresh token** long (7 jours) stocké en base. Quand l’access token expire, le client échange le refresh token contre un nouveau. Pour déconnecter quelqu’un, on révoque son refresh token.',
                en: 'Problem: a valid JWT stays valid until it expires, even if you want to revoke access. Classic fix: a short **access token** (15 min) + a long **refresh token** (7 days) stored in the database. When the access token expires, the client trades the refresh token for a new one. To log someone out, revoke their refresh token.',
              },
            },
          ],
        },
        {
          id: 'other-methods',
          title: { fr: 'Les autres méthodes', en: 'Other methods' },
          blocks: [
            {
              kind: 'table',
              head: [{ fr: 'Méthode', en: 'Method' }, { fr: 'Principe', en: 'How it works' }, { fr: 'Usage', en: 'Use case' }],
              rows: [
                [{ fr: '**Basic auth**', en: '**Basic auth**' }, { fr: 'Login:mot de passe en base64 à chaque requête', en: 'Login:password in base64 on every request' }, { fr: 'Outils internes, jamais sans HTTPS', en: 'Internal tools, never without HTTPS' }],
                [{ fr: '**API key**', en: '**API key**' }, { fr: 'Une clé secrète longue dans un header', en: 'A long secret key in a header' }, { fr: 'Machine → API (Stripe, OpenAI)', en: 'Machine → API (Stripe, OpenAI)' }],
                [{ fr: '**OAuth 2.0**', en: '**OAuth 2.0**' }, { fr: 'Une app reçoit un token pour agir **à ta place**, sans ton mot de passe', en: 'An app gets a token to act **on your behalf**, without your password' }, { fr: '« Autoriser cette app à lire ton Google Drive »', en: '“Allow this app to read your Google Drive”' }],
                [{ fr: '**OpenID Connect**', en: '**OpenID Connect**' }, { fr: 'OAuth 2.0 + un **ID token** qui dit qui tu es', en: 'OAuth 2.0 + an **ID token** saying who you are' }, { fr: '« Se connecter avec Google / Microsoft »', en: '“Sign in with Google / Microsoft”' }],
                [{ fr: '**SSO**', en: '**SSO**' }, { fr: 'Une seule connexion pour toutes les apps de l’entreprise', en: 'One login for every app of the company' }, { fr: 'Microsoft Entra ID, Okta', en: 'Microsoft Entra ID, Okta' }],
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : session ou JWT', en: 'Playground: session or JWT' },
      blocks: [
        { kind: 'p', text: { fr: 'Suis les deux flux étape par étape : login, requête suivante, puis déconnexion. Regarde qui doit interroger Redis, et décode le JWT.', en: 'Follow both flows step by step: login, next request, then logout. See who must query Redis, and decode the JWT.' } },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'Dans le code : login JWT', en: 'In code: JWT login' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'Express + bcrypt + jsonwebtoken', en: 'Express + bcrypt + jsonwebtoken' },
          language: 'ts',
          code: `app.post('/v1/auth/login', async (req, res) => {
  const user = await db.user.findUnique({ where: { email: req.body.email } })
  const ok = user && await bcrypt.compare(req.body.password, user.passwordHash)
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' })

  const accessToken = jwt.sign({ sub: user.id, role: user.role }, SECRET, { expiresIn: '15m' })
  res.json({ accessToken })
})

function requireAuth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '')
  try { req.user = jwt.verify(token, SECRET); next() }
  catch { res.status(401).json({ error: 'Not authenticated' }) }
}`,
          result: `POST /v1/auth/login → 200 { "accessToken": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOjcs..." }
GET /v1/me  (Authorization: Bearer eyJ...) → 200 { "id": 7, "role": "editor" }
GET /v1/me  (no token)                     → 401 Not authenticated`,
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: { fr: 'Même message d’erreur', en: 'Same error message' },
          text: {
            fr: 'On répond « identifiants invalides » que l’email existe ou non : sinon un attaquant peut deviner quels emails ont un compte.',
            en: 'Answer “invalid credentials” whether or not the email exists: otherwise an attacker can guess which emails have an account.',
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
            { fr: 'Stocker les mots de passe en clair ou avec un hash rapide (MD5, SHA-1).', en: 'Storing passwords in plain text or with a fast hash (MD5, SHA-1).' },
            { fr: 'Mettre des données secrètes dans le payload d’un JWT : il est lisible par tous.', en: 'Putting secret data in a JWT payload: anyone can read it.' },
            { fr: 'Des JWT valides 30 jours sans refresh token : impossible de révoquer.', en: 'JWTs valid for 30 days without a refresh token: impossible to revoke.' },
            { fr: 'Stocker les tokens dans `localStorage` : un script XSS peut les voler (préférer un cookie `HttpOnly`).', en: 'Storing tokens in `localStorage`: an XSS script can steal them (prefer an `HttpOnly` cookie).' },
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
            { fr: 'AuthN = qui es-tu ; AuthZ = que peux-tu faire.', en: 'AuthN = who are you; AuthZ = what may you do.' },
            { fr: 'Session = état côté serveur, révocation facile.', en: 'Session = server-side state, easy revocation.' },
            { fr: 'JWT = token signé autonome ; access court + refresh long.', en: 'JWT = self-contained signed token; short access + long refresh.' },
            { fr: 'OAuth 2.0 = déléguer un accès ; OIDC = se connecter avec un fournisseur.', en: 'OAuth 2.0 = delegate access; OIDC = sign in with a provider.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Le payload d’un JWT est…', en: 'A JWT payload is…' },
      options: [{ fr: 'Lisible par tous, mais infalsifiable grâce à la signature', en: 'Readable by anyone, but tamper-proof thanks to the signature' }, { fr: 'Chiffré, donc secret', en: 'Encrypted, so secret' }, { fr: 'Stocké dans Redis', en: 'Stored in Redis' }],
      answer: 0,
      explain: { fr: 'Base64 n’est pas du chiffrement. La signature empêche seulement la modification.', en: 'Base64 isn’t encryption. The signature only prevents changes.' },
    },
    {
      question: { fr: 'Il faut pouvoir bannir un utilisateur immédiatement. Quel choix est le plus simple ?', en: 'You must be able to ban a user immediately. Which option is simplest?' },
      options: [{ fr: 'Sessions côté serveur', en: 'Server-side sessions' }, { fr: 'JWT valides 30 jours', en: 'JWTs valid for 30 days' }],
      answer: 0,
      explain: { fr: 'On supprime la session dans Redis : la requête suivante est refusée.', en: 'Delete the session in Redis: the next request is refused.' },
    },
    {
      question: { fr: '« Se connecter avec Google » utilise…', en: '“Sign in with Google” uses…' },
      options: [{ fr: 'OpenID Connect', en: 'OpenID Connect' }, { fr: 'Basic auth', en: 'Basic auth' }, { fr: 'Une API key', en: 'An API key' }],
      answer: 0,
      explain: { fr: 'OIDC ajoute à OAuth 2.0 un ID token qui prouve l’identité.', en: 'OIDC adds to OAuth 2.0 an ID token that proves identity.' },
    },
  ],
  keyTerms: [
    { term: 'Authentication', def: { fr: 'Prouver qui on est.', en: 'Proving who you are.' } },
    { term: 'Session', def: { fr: 'État de connexion stocké côté serveur, référencé par un cookie.', en: 'Login state stored server-side, referenced by a cookie.' } },
    { term: 'JWT', def: { fr: 'Token signé header.payload.signature, vérifiable sans base de données.', en: 'Signed token header.payload.signature, verifiable without a database.' } },
    { term: 'Refresh token', def: { fr: 'Token long qui sert à obtenir un nouvel access token.', en: 'Long-lived token used to get a new access token.' } },
    { term: 'OAuth 2.0', def: { fr: 'Protocole pour déléguer un accès sans donner son mot de passe.', en: 'Protocol to delegate access without sharing your password.' } },
    { term: 'SSO', def: { fr: 'Une seule connexion pour plusieurs applications.', en: 'One login for several applications.' } },
  ],
}

export default lesson
