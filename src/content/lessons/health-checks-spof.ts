import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Tout finit par tomber en panne. La seule question est : est-ce que tes utilisateurs le remarquent ?',
    en: 'Everything eventually fails. The only question is: do your users notice?',
  },
  prerequisites: { fr: 'Leçons 04 et 05.', en: 'Lessons 04 and 05.' },
  objectives: [
    { fr: 'Expliquer comment fonctionnent les **health checks**.', en: 'Explain how **health checks** work.' },
    { fr: 'Faire la différence entre **liveness** et **readiness**.', en: 'Tell **liveness** from **readiness**.' },
    { fr: 'Repérer un **single point of failure** (SPOF) dans un schéma.', en: 'Spot a **single point of failure** (SPOF) in a diagram.' },
    { fr: 'Calculer la disponibilité de composants en série et en parallèle.', en: 'Compute the availability of components in series and in parallel.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Le serveur 2 vient de planter. Le load balancer ne le sait pas : il continue de lui envoyer un tiers des requêtes, et un utilisateur sur trois voit une erreur. Pire : le load balancer lui-même peut tomber, et là, c’est 100 % des utilisateurs.',
            en: 'Server 2 just crashed. The load balancer doesn’t know: it keeps sending it a third of the requests, and one user out of three sees an error. Worse: the load balancer itself can fail, and then it’s 100% of users.',
          },
        },
      ],
    },
    {
      id: 'health-checks',
      title: { fr: 'Les health checks', en: 'Health checks' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Un **health check** est une petite requête que le load balancer envoie régulièrement à chaque serveur, par exemple `GET /health` toutes les 5 secondes. Si le serveur répond `200`, il est sain. S’il ne répond pas (ou répond une erreur) plusieurs fois de suite, il est retiré de la rotation. Quand il répond de nouveau, il revient.',
            en: 'A **health check** is a small request the load balancer regularly sends to each server, for example `GET /health` every 5 seconds. If the server answers `200`, it’s healthy. If it doesn’t answer (or answers an error) several times in a row, it’s removed from rotation. When it answers again, it comes back.',
          },
        },
        {
          kind: 'steps',
          items: [
            { title: { fr: 'Intervalle', en: 'Interval' }, text: { fr: 'Toutes les 5 s, le LB appelle `/health` sur chaque serveur.', en: 'Every 5 s, the LB calls `/health` on each server.' } },
            { title: { fr: 'Seuil de panne', en: 'Unhealthy threshold' }, text: { fr: '3 échecs d’affilée → le serveur est marqué **unhealthy** et ne reçoit plus de trafic.', en: '3 failures in a row → the server is marked **unhealthy** and gets no more traffic.' } },
            { title: { fr: 'Seuil de retour', en: 'Healthy threshold' }, text: { fr: '2 succès d’affilée → il redevient **healthy** et reçoit de nouveau des requêtes.', en: '2 successes in a row → it becomes **healthy** again and receives requests.' } },
          ],
        },
      ],
      sub: [
        {
          id: 'liveness-readiness',
          title: { fr: 'Liveness et readiness', en: 'Liveness and readiness' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: '**Liveness** répond à « le processus est-il vivant ? ». **Readiness** répond à « est-il prêt à recevoir du trafic ? » : la base de données est-elle joignable, le cache est-il chargé ? Un serveur qui démarre est vivant mais pas encore prêt. Le load balancer doit se baser sur la readiness.',
                en: '**Liveness** answers “is the process alive?”. **Readiness** answers “is it ready to receive traffic?”: is the database reachable, is the cache warm? A starting server is alive but not ready yet. The load balancer should rely on readiness.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'spof',
      title: { fr: 'Le single point of failure', en: 'The single point of failure' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Un **single point of failure** (SPOF) est un composant unique dont la panne arrête **tout** le système. Pour les trouver, prends ton schéma et pose une question sur chaque boîte : « si celle-ci disparaît, est-ce que le site tombe ? ». Si oui, c’est un SPOF.',
            en: 'A **single point of failure** (SPOF) is a single component whose failure stops the **whole** system. To find them, take your diagram and ask about each box: “if this one disappears, does the site go down?”. If yes, it’s a SPOF.',
          },
        },
        {
          kind: 'table',
          head: [{ fr: 'SPOF classique', en: 'Classic SPOF' }, { fr: 'La solution', en: 'The fix' }],
          rows: [
            [{ fr: 'Un seul serveur d’application', en: 'A single app server' }, { fr: 'Plusieurs serveurs derrière un LB', en: 'Several servers behind an LB' }],
            [{ fr: 'Un seul load balancer', en: 'A single load balancer' }, { fr: 'Une paire de LB : actif + passif, avec **failover**', en: 'A pair of LBs: active + passive, with **failover**' }],
            [{ fr: 'Une seule base de données', en: 'A single database' }, { fr: 'Réplicas et bascule automatique (leçon 11)', en: 'Replicas and automatic failover (lesson 11)' }],
            [{ fr: 'Un seul datacenter / une seule région', en: 'A single datacenter / region' }, { fr: 'Déployer dans plusieurs zones ou régions', en: 'Deploy across several zones or regions' }],
          ],
        },
      ],
      sub: [
        {
          id: 'redundancy',
          title: { fr: 'Redondance : actif-passif et actif-actif', en: 'Redundancy: active-passive and active-active' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'En **actif-passif**, une copie travaille et l’autre attend. Elles se surveillent mutuellement ; si l’active tombe, la passive reprend son adresse IP (une **virtual IP**) : c’est le **failover**. En **actif-actif**, les deux travaillent en même temps et se partagent la charge. Plus efficace, mais chaque copie doit pouvoir porter seule toute la charge en cas de panne de l’autre.',
                en: 'In **active-passive**, one copy works and the other waits. They watch each other; if the active one dies, the passive one takes over its IP address (a **virtual IP**): that’s **failover**. In **active-active**, both work at the same time and share the load. More efficient, but each copy must be able to carry the whole load alone if the other fails.',
              },
            },
          ],
        },
        {
          id: 'availability-math',
          title: { fr: 'Le calcul de la disponibilité', en: 'The availability math' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: '**En série** (A puis B, les deux sont nécessaires), on **multiplie** : 99,9 % × 99,9 % = **99,8 %**. Chaque composant ajouté sur le chemin fait baisser la disponibilité. **En parallèle** (A ou B suffit), on multiplie les probabilités de panne : 1 − (0,001 × 0,001) = **99,9999 %**. Voilà pourquoi la redondance est si puissante.',
                en: '**In series** (A then B, both needed), we **multiply**: 99.9% × 99.9% = **99.8%**. Every component added on the path lowers availability. **In parallel** (A or B is enough), we multiply the failure probabilities: 1 − (0.001 × 0.001) = **99.9999%**. That’s why redundancy is so powerful.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : casse le système', en: 'Playground: break the system' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Clique sur un serveur pour le faire tomber : après 3 health checks ratés, le LB l’écarte. Clique ensuite sur le load balancer principal : la paire bascule sur le LB de secours.',
            en: 'Click a server to break it: after 3 failed health checks, the LB removes it. Then click the primary load balancer: the pair fails over to the backup LB.',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'Dans le code : /health et /ready', en: 'In code: /health and /ready' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'Deux endpoints dans Express', en: 'Two endpoints in Express' },
          language: 'ts',
          code: `// liveness: the process is running
app.get('/health', (_req, res) => res.status(200).send('ok'))

// readiness: can we really serve users?
app.get('/ready', async (_req, res) => {
  try {
    await db.query('SELECT 1')   // database reachable?
    res.status(200).send('ready')
  } catch {
    res.status(503).send('not ready')
  }
})`,
          result: `$ curl -i https://10.0.0.2/ready
HTTP/1.1 503 Service Unavailable
not ready          ← the LB stops sending traffic here`,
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
            { fr: 'Un `/health` qui renvoie toujours `200`, même quand la base est inaccessible.', en: 'A `/health` that always returns `200`, even when the database is down.' },
            { fr: 'Un health check trop lourd (grosse requête SQL) appelé toutes les secondes par chaque LB.', en: 'A heavy health check (big SQL query) called every second by every LB.' },
            { fr: 'Dupliquer les serveurs mais garder un seul load balancer ou une seule base.', en: 'Duplicating servers but keeping a single load balancer or database.' },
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
            { fr: 'Health checks : le LB teste chaque serveur et écarte ceux qui échouent.', en: 'Health checks: the LB tests each server and removes those that fail.' },
            { fr: 'SPOF : tout composant unique dont la panne arrête tout.', en: 'SPOF: any single component whose failure stops everything.' },
            { fr: 'Redondance + failover : en parallèle, la disponibilité monte en flèche.', en: 'Redundancy + failover: in parallel, availability skyrockets.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Le serveur démarre et charge son cache pendant 30 s. Que doit renvoyer `/ready` pendant ce temps ?', en: 'The server starts and warms its cache for 30 s. What should `/ready` return meanwhile?' },
      options: [{ fr: '503', en: '503' }, { fr: '200', en: '200' }, { fr: '404', en: '404' }],
      answer: 0,
      explain: { fr: 'Il est vivant mais pas prêt : 503 Service Unavailable, pour que le LB attende.', en: 'It’s alive but not ready: 503 Service Unavailable, so the LB waits.' },
    },
    {
      question: { fr: 'Deux composants à 99 % en série donnent…', en: 'Two 99% components in series give…' },
      options: [{ fr: '98,01 %', en: '98.01%' }, { fr: '99 %', en: '99%' }, { fr: '99,99 %', en: '99.99%' }],
      answer: 0,
      explain: { fr: 'En série on multiplie : 0,99 × 0,99 = 0,9801.', en: 'In series we multiply: 0.99 × 0.99 = 0.9801.' },
    },
    {
      question: { fr: 'Trois serveurs, un load balancer, une base. Où sont les SPOF ?', en: 'Three servers, one load balancer, one database. Where are the SPOFs?' },
      options: [{ fr: 'Le load balancer et la base', en: 'The load balancer and the database' }, { fr: 'Les serveurs', en: 'The servers' }, { fr: 'Il n’y en a pas', en: 'There are none' }],
      answer: 0,
      explain: { fr: 'Les serveurs sont redondants. Le LB et la base sont seuls : leur panne arrête tout.', en: 'The servers are redundant. The LB and the database are alone: their failure stops everything.' },
    },
  ],
  keyTerms: [
    { term: 'Health check', def: { fr: 'Test régulier envoyé par le LB pour savoir si un serveur va bien.', en: 'Regular test sent by the LB to know whether a server is fine.' } },
    { term: 'Liveness / Readiness', def: { fr: 'Le processus est vivant / il est prêt à recevoir du trafic.', en: 'The process is alive / it is ready to receive traffic.' } },
    { term: 'SPOF', def: { fr: 'Single point of failure : composant unique dont la panne arrête tout.', en: 'Single point of failure: a single component whose failure stops everything.' } },
    { term: 'Failover', def: { fr: 'Bascule automatique vers la copie de secours.', en: 'Automatic switch to the backup copy.' } },
    { term: 'Active-passive', def: { fr: 'Une copie travaille, l’autre attend pour prendre le relais.', en: 'One copy works, the other waits to take over.' } },
  ],
}

export default lesson
