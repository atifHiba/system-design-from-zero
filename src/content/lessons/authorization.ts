import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Être connecté ne veut pas dire avoir le droit de tout faire.',
    en: 'Being logged in doesn’t mean being allowed to do everything.',
  },
  prerequisites: { fr: 'Leçon 18.', en: 'Lesson 18.' },
  objectives: [
    { fr: 'Distinguer `401 Unauthorized` et `403 Forbidden`.', en: 'Tell `401 Unauthorized` from `403 Forbidden`.' },
    { fr: 'Concevoir un modèle **RBAC** (rôles et permissions).', en: 'Design an **RBAC** model (roles and permissions).' },
    { fr: 'Comprendre **ABAC** et les **ACL**.', en: 'Understand **ABAC** and **ACLs**.' },
    { fr: 'Appliquer le **principe du moindre privilège**.', en: 'Apply the **principle of least privilege**.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Dans un blog d’entreprise, Sara (admin) gère les comptes, Bilal (éditeur) écrit et publie des articles, Lina (lectrice) lit seulement. Tous trois sont authentifiés. Si l’API vérifie seulement « es-tu connecté ? », Lina peut supprimer tous les articles avec un simple `DELETE`.',
            en: 'In a company blog, Sara (admin) manages accounts, Bilal (editor) writes and publishes posts, Lina (viewer) only reads. All three are authenticated. If the API only checks “are you logged in?”, Lina can delete every post with a simple `DELETE`.',
          },
        },
        {
          kind: 'table',
          head: [{ fr: 'Code', en: 'Code' }, { fr: 'Sens', en: 'Meaning' }],
          rows: [
            [{ fr: '`401 Unauthorized`', en: '`401 Unauthorized`' }, { fr: 'Je ne sais pas **qui** tu es (pas de token, token invalide ou expiré).', en: 'I don’t know **who** you are (no token, invalid or expired token).' }],
            [{ fr: '`403 Forbidden`', en: '`403 Forbidden`' }, { fr: 'Je sais qui tu es, mais tu **n’as pas le droit**.', en: 'I know who you are, but you are **not allowed**.' }],
          ],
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
            fr: 'L’autorisation répond à une question : **ce sujet** peut-il faire **cette action** sur **cette ressource** ? Trois modèles classiques :',
            en: 'Authorization answers one question: can **this subject** do **this action** on **this resource**? Three classic models:',
          },
        },
      ],
      sub: [
        {
          id: 'rbac',
          title: { fr: 'RBAC : par rôle', en: 'RBAC: by role' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: '**Role-Based Access Control** : on donne des **permissions** à des **rôles** (`post:delete` → admin), puis des rôles aux utilisateurs. Pour un nouvel employé, on lui donne un rôle, pas 40 permissions une par une. C’est le modèle le plus utilisé.',
                en: '**Role-Based Access Control**: **permissions** are given to **roles** (`post:delete` → admin), then roles are given to users. For a new employee, you assign a role, not 40 permissions one by one. It’s the most used model.',
              },
            },
          ],
        },
        {
          id: 'abac',
          title: { fr: 'ABAC : par attributs', en: 'ABAC: by attributes' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: '**Attribute-Based Access Control** : la règle regarde des **attributs** de l’utilisateur, de la ressource et du contexte. Exemple : « un éditeur peut modifier un article **s’il en est l’auteur** et que l’article **n’est pas publié** ». Plus fin que RBAC, mais plus complexe.',
                en: '**Attribute-Based Access Control**: the rule looks at **attributes** of the user, the resource and the context. Example: “an editor may edit a post **if they are its author** and the post **isn’t published**”. Finer than RBAC, but more complex.',
              },
            },
          ],
        },
        {
          id: 'acl',
          title: { fr: 'ACL : par ressource', en: 'ACL: per resource' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Une **Access Control List** est attachée à **une ressource** : « ce document : Sara peut éditer, Bilal peut commenter ». C’est le modèle du partage Google Drive.',
                en: 'An **Access Control List** is attached to **one resource**: “this document: Sara may edit, Bilal may comment”. It’s the Google Drive sharing model.',
              },
            },
            {
              kind: 'callout',
              tone: 'tip',
              title: { fr: 'Moindre privilège', en: 'Least privilege' },
              text: {
                fr: 'Chaque utilisateur, service ou clé d’API reçoit **le minimum** de droits nécessaire. Si un compte est volé, les dégâts restent limités.',
                en: 'Every user, service or API key gets **the minimum** rights it needs. If an account is stolen, the damage stays limited.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : la matrice RBAC', en: 'Playground: the RBAC matrix' },
      blocks: [
        { kind: 'p', text: { fr: 'Choisis un utilisateur et une action : la requête passe par le middleware d’autorisation qui répond 200, 401 ou 403.', en: 'Pick a user and an action: the request goes through the authorization middleware, which answers 200, 401 or 403.' } },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'Dans le code : un middleware', en: 'In code: a middleware' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'RBAC dans Express', en: 'RBAC in Express' },
          language: 'ts',
          code: `const PERMISSIONS = {
  admin:  ['post:read', 'post:create', 'post:publish', 'post:delete', 'user:manage'],
  editor: ['post:read', 'post:create', 'post:publish'],
  viewer: ['post:read'],
} as const

const can = (permission) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Not authenticated' })
  if (!PERMISSIONS[req.user.role].includes(permission))
    return res.status(403).json({ error: 'Forbidden' })
  next()
}

app.delete('/v1/posts/:id', requireAuth, can('post:delete'), deletePost)`,
          result: `DELETE /v1/posts/12  (Sara, admin)   → 204 No Content
DELETE /v1/posts/12  (Lina, viewer)  → 403 Forbidden
DELETE /v1/posts/12  (no token)      → 401 Not authenticated`,
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: { fr: 'Toujours côté serveur', en: 'Always server-side' },
          text: {
            fr: 'Cacher le bouton « Supprimer » dans l’interface n’est **pas** une sécurité : n’importe qui peut appeler l’API directement avec curl. La vérification doit être dans l’API.',
            en: 'Hiding the “Delete” button in the UI is **not** security: anyone can call the API directly with curl. The check must live in the API.',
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
            { fr: 'Vérifier seulement dans le frontend.', en: 'Checking only in the frontend.' },
            { fr: 'Vérifier le rôle mais pas la propriété : `GET /orders/43` renvoie la commande d’un autre client (faille **IDOR**).', en: 'Checking the role but not ownership: `GET /orders/43` returns another customer’s order (**IDOR** flaw).' },
            { fr: 'Donner le rôle admin « pour aller plus vite ».', en: 'Granting the admin role “to go faster”.' },
            { fr: 'Confondre 401 et 403.', en: 'Mixing up 401 and 403.' },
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
            { fr: '401 = qui es-tu ? ; 403 = tu n’as pas le droit.', en: '401 = who are you?; 403 = you’re not allowed.' },
            { fr: 'RBAC = permissions par rôle ; ABAC = règles sur attributs ; ACL = droits par ressource.', en: 'RBAC = permissions per role; ABAC = rules on attributes; ACL = rights per resource.' },
            { fr: 'Moindre privilège, et vérification toujours côté serveur.', en: 'Least privilege, and always check server-side.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Lina est connectée mais n’a pas le droit de supprimer. Quel code ?', en: 'Lina is logged in but may not delete. Which code?' },
      options: [{ fr: '`403 Forbidden`', en: '`403 Forbidden`' }, { fr: '`401 Unauthorized`', en: '`401 Unauthorized`' }, { fr: '`404 Not Found`', en: '`404 Not Found`' }],
      answer: 0,
      explain: { fr: 'On sait qui elle est : c’est un refus de droit, donc 403.', en: 'We know who she is: it’s a rights refusal, so 403.' },
    },
    {
      question: { fr: '« Un éditeur peut modifier un article seulement s’il en est l’auteur. » Quel modèle ?', en: '“An editor may edit a post only if they are its author.” Which model?' },
      options: [{ fr: 'ABAC', en: 'ABAC' }, { fr: 'RBAC seul', en: 'RBAC alone' }],
      answer: 0,
      explain: { fr: 'La règle dépend d’un attribut de la ressource (son auteur).', en: 'The rule depends on a resource attribute (its author).' },
    },
    {
      question: { fr: 'Cacher un bouton dans l’interface suffit-il ?', en: 'Is hiding a button in the UI enough?' },
      options: [{ fr: 'Non, l’API doit vérifier', en: 'No, the API must check' }, { fr: 'Oui', en: 'Yes' }],
      answer: 0,
      explain: { fr: 'L’API peut être appelée sans l’interface.', en: 'The API can be called without the UI.' },
    },
  ],
  keyTerms: [
    { term: 'Authorization', def: { fr: 'Décider ce qu’un utilisateur authentifié a le droit de faire.', en: 'Deciding what an authenticated user may do.' } },
    { term: 'RBAC', def: { fr: 'Permissions attribuées à des rôles, rôles attribués aux utilisateurs.', en: 'Permissions given to roles, roles given to users.' } },
    { term: 'ABAC', def: { fr: 'Règles d’accès basées sur des attributs (auteur, statut, heure…).', en: 'Access rules based on attributes (author, status, time…).' } },
    { term: 'ACL', def: { fr: 'Liste de droits attachée à une ressource précise.', en: 'List of rights attached to one specific resource.' } },
    { term: 'Least privilege', def: { fr: 'Donner le minimum de droits nécessaire.', en: 'Granting the minimum rights needed.' } },
    { term: 'IDOR', def: { fr: 'Accéder à la ressource d’un autre en changeant un id dans l’URL.', en: 'Accessing someone else’s resource by changing an id in the URL.' } },
  ],
}

export default lesson
