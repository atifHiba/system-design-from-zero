import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Écrire du code qui marche, c’est une chose. Construire un système qui tient quand un million de personnes l’utilisent, c’en est une autre.',
    en: 'Writing code that works is one thing. Building a system that holds when a million people use it is another.',
  },
  prerequisites: { fr: 'Savoir ce qu’est un site web et une base de données.', en: 'Knowing what a website and a database are.' },
  objectives: [
    { fr: 'Définir le **system design** avec tes propres mots.', en: 'Define **system design** in your own words.' },
    { fr: 'Faire la différence entre exigences **fonctionnelles** et **non fonctionnelles**.', en: 'Tell **functional** from **non-functional** requirements.' },
    { fr: 'Comprendre pourquoi chaque choix est un **trade-off**.', en: 'Understand why every choice is a **trade-off**.' },
    { fr: 'Lire la carte du système que l’on va construire pendant le cours.', en: 'Read the map of the system we build during the course.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Sur ton laptop, ton application a un seul utilisateur : toi. Le serveur ne tombe jamais, la base de données contient 50 lignes et tout répond en quelques millisecondes.',
            en: 'On your laptop, your app has one user: you. The server never crashes, the database holds 50 rows and everything answers in a few milliseconds.',
          },
        },
        {
          kind: 'p',
          text: {
            fr: 'En production, les questions changent complètement. Que se passe-t-il si le trafic est multiplié par 100 un soir de promotion ? Si un serveur tombe à 3 h du matin ? Si la base passe de 50 lignes à 500 millions ? Si tes utilisateurs sont à Casablanca, Paris et Tokyo ?',
            en: 'In production, the questions are completely different. What happens if traffic is multiplied by 100 on a sale night? If a server dies at 3 a.m.? If the database grows from 50 rows to 500 million? If your users are in Casablanca, Paris and Tokyo?',
          },
        },
        {
          kind: 'callout',
          tone: 'info',
          title: { fr: 'L’idée clé', en: 'The key idea' },
          text: {
            fr: 'Le code répond à la question « est-ce que ça marche ? ». Le system design répond à « est-ce que ça marche encore quand tout devient plus gros, plus lent ou cassé ? ».',
            en: 'Code answers “does it work?”. System design answers “does it still work when everything gets bigger, slower or broken?”.',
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
            fr: 'Le **system design**, c’est l’art de choisir les **composants** d’un système (serveurs, bases de données, caches, load balancers, files de messages…) et la façon dont ils **communiquent**, pour respecter des **exigences** précises.',
            en: '**System design** is the craft of choosing the **components** of a system (servers, databases, caches, load balancers, message queues…) and how they **communicate**, so that it meets precise **requirements**.',
          },
        },
      ],
      sub: [
        {
          id: 'requirements',
          title: { fr: 'Deux familles d’exigences', en: 'Two kinds of requirements' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Les exigences **fonctionnelles** disent **ce que** le système fait : « un utilisateur peut publier une photo », « un client peut payer sa commande ». Les exigences **non fonctionnelles** disent **comment bien** il le fait. Ce sont elles qui guident le design.',
                en: '**Functional** requirements say **what** the system does: “a user can post a photo”, “a customer can pay for an order”. **Non-functional** requirements say **how well** it does it. They are the ones that drive the design.',
              },
            },
            {
              kind: 'table',
              head: [
                { fr: 'Exigence', en: 'Requirement' },
                { fr: 'La question', en: 'The question' },
                { fr: 'Comment on la mesure', en: 'How we measure it' },
              ],
              rows: [
                [{ fr: '**Scalability**', en: '**Scalability**' }, { fr: 'Peut-on servir 10× plus d’utilisateurs ?', en: 'Can we serve 10× more users?' }, { fr: 'Requêtes par seconde (RPS)', en: 'Requests per second (RPS)' }],
                [{ fr: '**Availability**', en: '**Availability**' }, { fr: 'Le service est-il en ligne ?', en: 'Is the service up?' }, { fr: '% du temps : 99,9 % = 8 h 45 de panne par an', en: '% of time: 99.9% = 8h45 of downtime per year' }],
                [{ fr: '**Latency**', en: '**Latency**' }, { fr: 'Combien de temps attend l’utilisateur ?', en: 'How long does the user wait?' }, { fr: 'Millisecondes (p50, p99)', en: 'Milliseconds (p50, p99)' }],
                [{ fr: '**Consistency**', en: '**Consistency**' }, { fr: 'Tout le monde voit-il la même donnée ?', en: 'Does everyone see the same data?' }, { fr: 'Forte ou « à terme » (eventual)', en: 'Strong or eventual' }],
                [{ fr: '**Durability**', en: '**Durability**' }, { fr: 'Une donnée enregistrée peut-elle se perdre ?', en: 'Can saved data be lost?' }, { fr: 'Copies, sauvegardes', en: 'Copies, backups' }],
              ],
            },
            {
              kind: 'callout',
              tone: 'tip',
              title: { fr: 'Les « neuf »', en: 'The “nines”' },
              text: {
                fr: '99 % = 3,65 jours de panne par an. 99,9 % = 8 h 45. 99,99 % = 52 minutes. 99,999 % = 5 minutes. Chaque « 9 » en plus coûte beaucoup plus cher.',
                en: '99% = 3.65 days of downtime per year. 99.9% = 8h45. 99.99% = 52 minutes. 99.999% = 5 minutes. Every extra “9” costs a lot more.',
              },
            },
          ],
        },
        {
          id: 'trade-offs',
          title: { fr: 'Tout est trade-off', en: 'Everything is a trade-off' },
          blocks: [
            {
              kind: 'p',
              text: {
                fr: 'Il n’existe pas de design parfait. Chaque décision gagne quelque chose et en perd une autre : c’est un **trade-off**. Ajouter un cache rend les lectures plus rapides, mais les données peuvent être un peu anciennes. Copier la base dans trois pays améliore la disponibilité, mais rend la cohérence plus difficile.',
                en: 'There is no perfect design. Every decision wins something and loses something else: that is a **trade-off**. Adding a cache makes reads faster, but data can be slightly stale. Copying the database to three countries improves availability, but makes consistency harder.',
              },
            },
            {
              kind: 'p',
              text: {
                fr: 'Un bon ingénieur ne dit pas « on utilise Kafka ». Il dit : « on a besoin de X, donc on choisit Y, et on accepte l’inconvénient Z ».',
                en: 'A good engineer doesn’t say “we use Kafka”. They say: “we need X, so we choose Y, and we accept the downside Z”.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'La carte du cours', en: 'The course map' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Voici le système complet que l’on va construire, brique par brique. Chaque bloc porte le numéro de la leçon qui l’explique. Les petits carrés bleus sont des requêtes qui voyagent en direct.',
            en: 'Here is the complete system we will build, block by block. Each block carries the number of the lesson that explains it. The small blue squares are requests travelling live.',
          },
        },
        { kind: 'playground' },
      ],
    },
    {
      id: 'how-to-learn',
      title: { fr: 'Comment suivre ce cours', en: 'How to follow this course' },
      blocks: [
        {
          kind: 'steps',
          items: [
            { title: { fr: 'Le problème', en: 'The problem' }, text: { fr: 'Chaque leçon commence par une situation réelle qui casse.', en: 'Every lesson starts with a real situation that breaks.' } },
            { title: { fr: 'Le concept', en: 'The concept' }, text: { fr: 'L’idée qui résout le problème, avec les mots techniques expliqués.', en: 'The idea that solves it, with the technical words explained.' } },
            { title: { fr: 'Le playground', en: 'The playground' }, text: { fr: 'Une animation que tu manipules pour voir le concept en action.', en: 'An animation you play with to see the concept in action.' } },
            { title: { fr: 'Le code', en: 'The code' }, text: { fr: 'Un exemple réel et son résultat.', en: 'A real example and its result.' } },
            { title: { fr: 'Le quiz', en: 'The quiz' }, text: { fr: 'Trois questions pour vérifier que c’est bien compris.', en: 'Three questions to check you got it.' } },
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
            { fr: 'Commencer par la technologie (« microservices + Kafka ») avant de connaître les besoins.', en: 'Starting with technology (“microservices + Kafka”) before knowing the needs.' },
            { fr: 'Concevoir pour 100 millions d’utilisateurs quand on en a 100 : la complexité a un coût.', en: 'Designing for 100 million users when you have 100: complexity has a cost.' },
            { fr: 'Parler de « rapide » ou « disponible » sans chiffres.', en: 'Saying “fast” or “available” without numbers.' },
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
            { fr: 'System design = choisir les composants et leurs connexions pour respecter des exigences.', en: 'System design = choosing components and their connections to meet requirements.' },
            { fr: 'Les exigences non fonctionnelles (scalability, availability, latency…) guident le design.', en: 'Non-functional requirements (scalability, availability, latency…) drive the design.' },
            { fr: 'Chaque choix est un trade-off : on le dit clairement.', en: 'Every choice is a trade-off: we say it clearly.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: '« Un utilisateur peut réinitialiser son mot de passe » est une exigence…', en: '“A user can reset their password” is a…' },
      options: [{ fr: 'Fonctionnelle', en: 'Functional requirement' }, { fr: 'Non fonctionnelle', en: 'Non-functional requirement' }],
      answer: 0,
      explain: { fr: 'Elle décrit CE QUE le système fait, pas comment bien il le fait.', en: 'It describes WHAT the system does, not how well it does it.' },
    },
    {
      question: { fr: 'Une disponibilité de 99,99 % autorise environ…', en: '99.99% availability allows about…' },
      options: [
        { fr: '52 minutes de panne par an', en: '52 minutes of downtime per year' },
        { fr: '8 heures de panne par an', en: '8 hours of downtime per year' },
        { fr: '3 jours de panne par an', en: '3 days of downtime per year' },
      ],
      answer: 0,
      explain: { fr: '0,01 % d’une année (525 600 minutes) ≈ 52,6 minutes.', en: '0.01% of a year (525,600 minutes) ≈ 52.6 minutes.' },
    },
    {
      question: { fr: 'Ajouter un cache améliore la latence. Quel est le trade-off ?', en: 'Adding a cache improves latency. What is the trade-off?' },
      options: [
        { fr: 'Les données peuvent être un peu anciennes', en: 'Data can be slightly stale' },
        { fr: 'Il n’y a aucun inconvénient', en: 'There is no downside' },
        { fr: 'Le serveur devient plus lent', en: 'The server gets slower' },
      ],
      answer: 0,
      explain: { fr: 'Le cache garde une copie : si la source change, la copie peut être en retard.', en: 'The cache keeps a copy: if the source changes, the copy can lag behind.' },
    },
  ],
  keyTerms: [
    { term: 'System design', def: { fr: 'Choisir les composants d’un système et leurs connexions pour respecter des exigences.', en: 'Choosing a system’s components and connections to meet requirements.' } },
    { term: 'Scalability', def: { fr: 'Capacité à servir plus de charge en ajoutant des ressources.', en: 'Ability to handle more load by adding resources.' } },
    { term: 'Availability', def: { fr: 'Pourcentage du temps où le service répond.', en: 'Percentage of time the service answers.' } },
    { term: 'Latency', def: { fr: 'Temps entre la demande et la réponse.', en: 'Time between the request and the response.' } },
    { term: 'Trade-off', def: { fr: 'Un choix qui gagne quelque chose et en perd une autre.', en: 'A choice that wins something and loses something else.' } },
  ],
}

export default lesson
