import type { LessonContent } from '../types'

const lesson: LessonContent = {
  hook: {
    fr: 'Un bon design ne commence jamais par dessiner des boîtes. Il commence par des questions.',
    en: 'A good design never starts by drawing boxes. It starts with questions.',
  },
  prerequisites: { fr: 'Toutes les leçons précédentes.', en: 'All previous lessons.' },
  objectives: [
    { fr: 'Suivre une méthode en **4 étapes** pour tout problème de system design.', en: 'Follow a **4-step** method for any system design problem.' },
    { fr: 'Séparer **exigences fonctionnelles** et **non fonctionnelles**.', en: 'Separate **functional** and **non-functional requirements**.' },
    { fr: 'Faire une **estimation** rapide (back-of-the-envelope).', en: 'Do a quick **estimation** (back-of-the-envelope).' },
    { fr: 'Justifier chaque choix par un **trade-off**.', en: 'Justify every choice with a **trade-off**.' },
  ],
  sections: [
    {
      id: 'the-problem',
      title: { fr: 'Le problème', en: 'The problem' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: '« Conçois Instagram. » Face à un sujet aussi large, l’erreur classique est de dessiner tout de suite un load balancer, Kafka et dix microservices. Résultat : on résout un problème que personne n’a posé, et on manque de temps pour l’essentiel. En entretien comme en entreprise, on a environ **45 minutes** : il faut une méthode.',
            en: '“Design Instagram.” Facing such a broad topic, the classic mistake is to immediately draw a load balancer, Kafka and ten microservices. Result: you solve a problem nobody asked, and run out of time for what matters. In interviews as at work, you have about **45 minutes**: you need a method.',
          },
        },
      ],
    },
    {
      id: 'the-method',
      title: { fr: 'La méthode en 4 étapes', en: 'The 4-step method' },
      blocks: [
        {
          kind: 'steps',
          items: [
            {
              title: { fr: '1. Exigences (≈ 5–10 min)', en: '1. Requirements (≈ 5–10 min)' },
              text: {
                fr: '**Fonctionnelles** : que fait le système ? (publier une photo, voir un fil). **Non fonctionnelles** : combien d’utilisateurs, quelle latence, disponibilité ou cohérence, lecture ou écriture dominante ? Puis une **estimation** : requêtes par seconde, stockage, bande passante.',
                en: '**Functional**: what does the system do? (post a photo, see a feed). **Non-functional**: how many users, what latency, availability or consistency, read- or write-heavy? Then an **estimation**: requests per second, storage, bandwidth.',
              },
            },
            {
              title: { fr: '2. Design de haut niveau (≈ 10–15 min)', en: '2. High-level design (≈ 10–15 min)' },
              text: {
                fr: 'Les **APIs** principales (`POST /photos`, `GET /feed`), le **modèle de données**, puis un schéma simple : client → load balancer → serveurs → base + cache + stockage objet. Il doit fonctionner de bout en bout avant d’être optimisé.',
                en: 'The main **APIs** (`POST /photos`, `GET /feed`), the **data model**, then a simple diagram: client → load balancer → servers → database + cache + object storage. It must work end to end before being optimized.',
              },
            },
            {
              title: { fr: '3. Approfondir (≈ 10–15 min)', en: '3. Deep dive (≈ 10–15 min)' },
              text: {
                fr: 'Choisir 1 ou 2 parties difficiles et les creuser : comment générer le fil de 500 millions d’utilisateurs ? Quel sharding ? Quel cache ? Pour chaque choix, dire le **trade-off**.',
                en: 'Pick 1 or 2 hard parts and dig in: how to build the feed for 500 million users? Which sharding? Which cache? For every choice, state the **trade-off**.',
              },
            },
            {
              title: { fr: '4. Conclure (≈ 5 min)', en: '4. Wrap up (≈ 5 min)' },
              text: {
                fr: 'Identifier les **points de défaillance**, le **monitoring** (métriques, alertes), et ce qu’on améliorerait avec plus de temps ou ×10 utilisateurs.',
                en: 'Identify **failure points**, **monitoring** (metrics, alerts), and what you would improve with more time or ×10 users.',
              },
            },
          ],
        },
      ],
    },
    {
      id: 'estimation',
      title: { fr: 'Estimer en 2 minutes', en: 'Estimate in 2 minutes' },
      blocks: [
        {
          kind: 'p',
          text: {
            fr: 'Une estimation n’a pas besoin d’être exacte, seulement du **bon ordre de grandeur**. Retiens : **1 jour ≈ 100 000 secondes** (86 400 en vrai).',
            en: 'An estimate doesn’t need to be exact, only the **right order of magnitude**. Remember: **1 day ≈ 100,000 seconds** (86,400 really).',
          },
        },
        {
          kind: 'code',
          title: { fr: 'Exemple : une app photo', en: 'Example: a photo app' },
          language: 'text',
          code: `10 M daily active users, each posts 0.2 photo and views 50 photos per day

Writes : 10 M × 0.2  = 2 M / day   → 2 M / 100 k s   ≈ 20 writes/s  (peak ×3 ≈ 60)
Reads  : 10 M × 50   = 500 M / day → 500 M / 100 k s ≈ 5,000 reads/s
Ratio  : 250 reads for 1 write → read-heavy → cache + CDN + read replicas
Storage: 2 M × 2 MB  = 4 TB / day  → ≈ 1.5 PB / year → object storage (S3)`,
          result: `Conclusion: the hard part is serving reads and storing images, not writes.`,
        },
      ],
    },
    {
      id: 'playground',
      title: { fr: 'Playground : la frise des 45 minutes', en: 'Playground: the 45-minute timeline' },
      blocks: [
        { kind: 'p', text: { fr: 'Lance le chrono ou clique une étape : la checklist de chaque phase s’affiche, avec le temps à y consacrer.', en: 'Start the clock or click a step: each phase’s checklist appears, with the time to spend on it.' } },
        { kind: 'playground' },
      ],
    },
    {
      id: 'questions',
      title: { fr: 'Les bonnes questions à poser', en: 'Good questions to ask' },
      blocks: [
        {
          kind: 'list',
          items: [
            { fr: 'Combien d’utilisateurs actifs par jour ? Quelle croissance ?', en: 'How many daily active users? What growth?' },
            { fr: 'Plus de lectures ou d’écritures ?', en: 'More reads or writes?' },
            { fr: 'Quelle latence est acceptable ? Le temps réel est-il nécessaire ?', en: 'What latency is acceptable? Is real time needed?' },
            { fr: 'Une donnée un peu ancienne est-elle acceptable (cohérence éventuelle) ?', en: 'Is slightly stale data acceptable (eventual consistency)?' },
            { fr: 'Quelles fonctionnalités sont hors périmètre ?', en: 'Which features are out of scope?' },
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
            { fr: 'Commencer à dessiner sans poser de questions.', en: 'Starting to draw without asking questions.' },
            { fr: 'Ajouter des technologies sans dire pourquoi (« on met Kafka »).', en: 'Adding technologies without saying why (“let’s add Kafka”).' },
            { fr: 'Optimiser une partie avant que le design complet fonctionne.', en: 'Optimizing one part before the full design works.' },
            { fr: 'Présenter un choix comme parfait : tout choix a un coût.', en: 'Presenting a choice as perfect: every choice has a cost.' },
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
            { fr: 'Exigences → haut niveau → approfondir → conclure.', en: 'Requirements → high level → deep dive → wrap up.' },
            { fr: 'Estimer l’ordre de grandeur : il guide toute l’architecture.', en: 'Estimate the order of magnitude: it guides the whole architecture.' },
            { fr: 'Chaque choix = un trade-off expliqué.', en: 'Every choice = an explained trade-off.' },
          ],
        },
      ],
    },
  ],
  quiz: [
    {
      question: { fr: 'Quelle est la première étape ?', en: 'What is the first step?' },
      options: [{ fr: 'Clarifier les exigences', en: 'Clarify the requirements' }, { fr: 'Choisir la base de données', en: 'Choose the database' }, { fr: 'Dessiner le load balancer', en: 'Draw the load balancer' }],
      answer: 0,
      explain: { fr: 'Sans exigences, on ne sait pas quel problème on résout.', en: 'Without requirements, you don’t know which problem you are solving.' },
    },
    {
      question: { fr: '« Le système doit répondre en moins de 200 ms » est une exigence…', en: '“The system must answer in under 200 ms” is a…' },
      options: [{ fr: 'Non fonctionnelle', en: 'Non-functional requirement' }, { fr: 'Fonctionnelle', en: 'Functional requirement' }],
      answer: 0,
      explain: { fr: 'Elle décrit une qualité (performance), pas une fonctionnalité.', en: 'It describes a quality (performance), not a feature.' },
    },
    {
      question: { fr: '500 M de lectures par jour, environ combien par seconde ?', en: '500 M reads per day, roughly how many per second?' },
      options: [{ fr: '≈ 5 000', en: '≈ 5,000' }, { fr: '≈ 500', en: '≈ 500' }, { fr: '≈ 50 000', en: '≈ 50,000' }],
      answer: 0,
      explain: { fr: '500 000 000 / 100 000 s ≈ 5 000 par seconde.', en: '500,000,000 / 100,000 s ≈ 5,000 per second.' },
    },
  ],
  keyTerms: [
    { term: 'Functional requirement', def: { fr: 'Ce que le système doit faire.', en: 'What the system must do.' } },
    { term: 'Non-functional requirement', def: { fr: 'Comment il doit le faire : échelle, latence, disponibilité.', en: 'How it must do it: scale, latency, availability.' } },
    { term: 'Back-of-the-envelope', def: { fr: 'Estimation rapide d’ordre de grandeur.', en: 'Quick order-of-magnitude estimation.' } },
    { term: 'Deep dive', def: { fr: 'Approfondir une partie difficile du design.', en: 'Digging into a hard part of the design.' } },
    { term: 'Trade-off', def: { fr: 'Ce qu’on gagne et ce qu’on paie avec un choix.', en: 'What you gain and what you pay with a choice.' } },
  ],
}

export default lesson
