import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Tout n’a pas besoin d’être fait pendant que l’utilisateur attend.',
    en: 'Not everything has to happen while the user waits.',
  },
  prerequisites: { fr: 'Leçons 04, 06 et 16.', en: 'Lessons 04, 06 and 16.' },
  objectives: [
    { fr: 'Expliquer la communication **synchrone** et **asynchrone**.', en: 'Explain **synchronous** and **asynchronous** communication.' },
    { fr: 'Décrire **producer**, **queue**, **consumer** et **acknowledgement**.', en: 'Describe **producer**, **queue**, **consumer** and **acknowledgement**.' },
    { fr: 'Comprendre les **retries** et la **dead-letter queue**.', en: 'Understand **retries** and the **dead-letter queue**.' },
    { fr: 'Distinguer une **queue** d’un modèle **pub/sub**.', en: 'Tell a **queue** from a **pub/sub** model.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Quand un client passe une commande, l’API doit : enregistrer la commande, débiter la carte, mettre à jour le stock, générer la facture PDF, envoyer l’email et un SMS. En **synchrone**, le client attend 6 secondes, et si le service d’email est en panne, toute la commande échoue. Et le soir du Black Friday, 50 000 commandes arrivent en une minute : les services derrière s’écroulent.',
            en: 'When a customer places an order, the API must: save the order, charge the card, update stock, generate the PDF invoice, send the email and an SMS. **Synchronously**, the customer waits 6 seconds, and if the email service is down, the whole order fails. And on Black Friday night, 50,000 orders arrive in one minute: the services behind collapse.',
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
            fr: 'Une **message queue** (file de messages) découple ceux qui **produisent** le travail de ceux qui le **font**. Le **producer** (l’API) dépose un message « commande 42 créée » dans la **queue** et répond tout de suite au client. Des **consumers** (workers) prennent les messages **à leur rythme** et font le travail lent. La queue est stockée par un **message broker** : RabbitMQ, Kafka, Amazon SQS, ou BullMQ sur Redis.',
            en: 'A **message queue** decouples those who **produce** work from those who **do** it. The **producer** (the API) drops a message “order 42 created” into the **queue** and answers the customer right away. **Consumers** (workers) take messages **at their own pace** and do the slow work. The queue is stored by a **message broker**: RabbitMQ, Kafka, Amazon SQS, or BullMQ on Redis.',
          },
        },
        {
          kind: 'list',
          items: [
            { fr: '**Réponse rapide** : le client n’attend plus le travail lent.', en: '**Fast response**: the customer no longer waits for slow work.' },
            { fr: '**Amortir les pics** : la queue absorbe 50 000 messages, les workers les traitent à vitesse constante.', en: '**Absorb spikes**: the queue holds 50,000 messages, workers process them at a steady pace.' },
            { fr: '**Résilience** : si un service est en panne, les messages attendent dans la queue au lieu d’être perdus.', en: '**Resilience**: if a service is down, messages wait in the queue instead of being lost.' },
            { fr: '**Scaling indépendant** : on ajoute des workers sans toucher à l’API.', en: '**Independent scaling**: add workers without touching the API.' },
          ],
        },
      ],
      sub: [
        {
          id: 'ack',
          title: { fr: 'Acknowledgement, retries et dead-letter queue', en: 'Acknowledgement, retries and dead-letter queue' },
          blocks: [
            {
              kind: 'steps',
              items: [
                { title: { fr: 'Prendre', en: 'Take' }, text: { fr: 'Le consumer prend un message. Il devient invisible pour les autres, mais il n’est pas supprimé.', en: 'The consumer takes a message. It becomes invisible to others, but it isn’t deleted.' } },
                { title: { fr: 'Ack', en: 'Ack' }, text: { fr: 'Travail réussi → le consumer envoie un **ack** et le broker supprime le message.', en: 'Work succeeded → the consumer sends an **ack** and the broker deletes the message.' } },
                { title: { fr: 'Pas d’ack', en: 'No ack' }, text: { fr: 'Le consumer plante → pas d’ack → le message **revient dans la queue** pour un autre consumer. Rien n’est perdu.', en: 'The consumer crashes → no ack → the message **returns to the queue** for another consumer. Nothing is lost.' } },
                { title: { fr: 'Dead-letter queue', en: 'Dead-letter queue' }, text: { fr: 'Après N échecs (par exemple 3), le message va dans une **DLQ** pour être analysé par un humain, au lieu de bloquer la file.', en: 'After N failures (e.g. 3), the message goes to a **DLQ** for a human to inspect, instead of blocking the queue.' } },
              ],
            },
            {
              kind: 'callout',
              tone: 'warn',
              title: { fr: 'At-least-once', en: 'At-least-once' },
              text: {
                fr: 'Un message peut être traité **deux fois** (le consumer a fini le travail mais a planté juste avant l’ack). Les consumers doivent donc être **idempotents** : traiter deux fois la même commande ne doit pas débiter deux fois.',
                en: 'A message can be processed **twice** (the consumer finished the work but crashed right before the ack). So consumers must be **idempotent**: processing the same order twice must not charge twice.',
              },
            },
          ],
        },
        {
          id: 'pubsub',
          title: { fr: 'Queue ou pub/sub ?', en: 'Queue or pub/sub?' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Dans une **queue**, chaque message est traité par **un seul** consumer (partage du travail). En **pub/sub** (publish/subscribe), un message publié sur un **topic** est reçu par **tous les abonnés** : « commande créée » va à la fois au service facture, au service email et au service analytics. Kafka est construit autour de ce modèle.',
                en: 'In a **queue**, each message is handled by **one** consumer (work sharing). In **pub/sub** (publish/subscribe), a message published on a **topic** is received by **every subscriber**: “order created” goes to the invoice service, the email service and the analytics service at once. Kafka is built around this model.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : un pic de commandes', en: 'Playground: an order spike' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Envoie un pic de commandes, ajoute ou retire des workers, et fais planter un worker en plein travail : regarde le message revenir dans la queue. Certains messages sont « empoisonnés » et finissent dans la DLQ après 3 essais.',
            en: 'Send an order spike, add or remove workers, and crash a worker mid-task: watch the message return to the queue. Some messages are “poisoned” and end up in the DLQ after 3 tries.',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'build-it',
      title: { fr: 'Dans le code : BullMQ', en: 'In code: BullMQ' },
      blocks: [
        {
          kind: 'code',
          title: { fr: 'Producer (API) et worker', en: 'Producer (API) and worker' },
          language: 'ts',
          code: `// API: enqueue and answer right away
const orders = new Queue('orders', { connection })
app.post('/v1/orders', async (req, res) => {
  const order = await db.order.create({ data: req.body })
  await orders.add('order-created', { orderId: order.id }, { attempts: 3, backoff: { type: 'exponential', delay: 1000 } })
  res.status(202).json({ id: order.id, status: 'processing' })
})

// Worker: does the slow work, at its own pace
new Worker('orders', async (job) => {
  await sendInvoiceEmail(job.data.orderId)      // throw = retry, then failed set
}, { connection, concurrency: 5 })`,
          result: `POST /v1/orders → 202 Accepted  { "id": 42, "status": "processing" }   (35 ms)
[worker] job 42 completed  (2.4 s later)`,
        },
        {
          kind: 'p',
          text: {
            fr: 'Le status `202 Accepted` dit honnêtement au client : « reçu, le travail est en cours ». Le client peut ensuite consulter le statut ou être prévenu par WebSocket ou email.',
            en: 'The `202 Accepted` status honestly tells the client: “received, work in progress”. The client can then check the status or be notified by WebSocket or email.',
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
            { fr: 'Des consumers non idempotents : un retry débite le client deux fois.', en: 'Non-idempotent consumers: a retry charges the customer twice.' },
            { fr: 'Pas de DLQ : un seul message cassé est retenté à l’infini.', en: 'No DLQ: a single broken message is retried forever.' },
            { fr: 'Ne pas surveiller la longueur de la queue : elle grossit pendant des heures sans que personne ne le voie.', en: 'Not monitoring queue length: it grows for hours without anyone noticing.' },
            { fr: 'Mettre en asynchrone ce que l’utilisateur doit voir tout de suite (le résultat d’un paiement).', en: 'Making async what the user must see immediately (a payment result).' },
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
            { fr: 'Queue = le producer dépose, les consumers traitent à leur rythme.', en: 'Queue = the producer drops, consumers process at their pace.' },
            { fr: 'Ack = message supprimé ; pas d’ack = message rendu ; trop d’échecs = DLQ.', en: 'Ack = message deleted; no ack = message returned; too many failures = DLQ.' },
            { fr: 'At-least-once : des consumers idempotents.', en: 'At-least-once: idempotent consumers.' },
            { fr: 'Queue = un consumer par message ; pub/sub = tous les abonnés.', en: 'Queue = one consumer per message; pub/sub = every subscriber.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Un worker plante avant d’envoyer son ack. Le message…', en: 'A worker crashes before sending its ack. The message…' },
      options: [{ fr: 'Revient dans la queue', en: 'Returns to the queue' }, { fr: 'Est perdu', en: 'Is lost' }, { fr: 'Est supprimé', en: 'Is deleted' }],
      answer: 0,
      explain: { fr: 'Sans ack, le broker considère que le travail n’est pas fait.', en: 'Without an ack, the broker considers the work not done.' },
    },
    {
      question: { fr: '« Commande créée » doit aller au service facture ET au service email. Quel modèle ?', en: '“Order created” must reach the invoice service AND the email service. Which model?' },
      options: [{ fr: 'Pub/sub', en: 'Pub/sub' }, { fr: 'Une seule queue partagée', en: 'A single shared queue' }],
      answer: 0,
      explain: { fr: 'Dans une queue, un seul consumer recevrait le message. Pub/sub le donne à tous les abonnés.', en: 'In a queue, only one consumer would get it. Pub/sub gives it to every subscriber.' },
    },
    {
      question: { fr: 'Quel status code renvoyer quand le travail continue en arrière-plan ?', en: 'Which status code to return when work continues in the background?' },
      options: [{ fr: '`202 Accepted`', en: '`202 Accepted`' }, { fr: '`200 OK`', en: '`200 OK`' }, { fr: '`201 Created`', en: '`201 Created`' }],
      answer: 0,
      explain: { fr: '202 = la demande est acceptée, mais pas encore terminée.', en: '202 = the request is accepted, but not finished yet.' },
    },
  ],
  keyTerms: [
    { term: 'Message queue', def: { fr: 'File qui stocke des messages en attendant qu’un consumer les traite.', en: 'Queue storing messages until a consumer processes them.' } },
    { term: 'Producer / Consumer', def: { fr: 'Celui qui dépose les messages / celui qui les traite.', en: 'The one who drops messages / the one who processes them.' } },
    { term: 'Message broker', def: { fr: 'Le logiciel qui gère les queues : RabbitMQ, Kafka, SQS…', en: 'The software managing queues: RabbitMQ, Kafka, SQS…' } },
    { term: 'Ack', def: { fr: 'Confirmation qu’un message a bien été traité.', en: 'Confirmation that a message was processed.' } },
    { term: 'Dead-letter queue', def: { fr: 'File où vont les messages qui échouent trop souvent.', en: 'Queue where messages that fail too often go.' } },
    { term: 'Pub/sub', def: { fr: 'Un message publié sur un topic est reçu par tous les abonnés.', en: 'A message published on a topic reaches every subscriber.' } },
  ],
}

export default lesson
