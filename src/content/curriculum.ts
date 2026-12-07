import type { L } from '../i18n'
import type { KeyTerm, LessonContent, LessonMeta, Phase } from './types'
import intro from './lessons/what-is-system-design'
import clientServer from './lessons/client-server-dns'
import scaling from './lessons/scaling'
import databases from './lessons/sql-vs-nosql'
import latency from './lessons/latency-numbers'
import loadBalancing from './lessons/load-balancing'
import healthChecks from './lessons/health-checks-spof'
import caching from './lessons/caching'
import cdn from './lessons/cdn'
import indexes from './lessons/indexes'
import replication from './lessons/replication'
import sharding from './lessons/sharding'
import cap from './lessons/cap-consistency'
import apiDesign from './lessons/api-design-rest'
import graphqlGrpc from './lessons/graphql-grpc'
import protocols from './lessons/network-protocols'
import queues from './lessons/message-queues'
import authentication from './lessons/authentication'
import authorization from './lessons/authorization'
import apiSecurity from './lessons/api-security'
import interviewMethod from './lessons/interview-method'
import urlShortener from './lessons/case-url-shortener'

/* The full course: 6 phases, 22 lessons. One source of truth for titles and order. */

export const PHASES: Phase[] = [
  { number: 0, title: { fr: 'Les bases', en: 'Foundations' }, description: { fr: 'Comment une requête voyage, et ce que « bien concevoir » veut dire.', en: 'How a request travels, and what “good design” means.' } },
  { number: 1, title: { fr: 'Scaler l’application', en: 'Scaling the app' }, description: { fr: 'Servir plus d’utilisateurs sans tomber.', en: 'Serving more users without falling over.' } },
  { number: 2, title: { fr: 'Les données', en: 'Data' }, description: { fr: 'Stocker, répliquer et partager les données.', en: 'Storing, replicating and splitting data.' } },
  { number: 3, title: { fr: 'Communication', en: 'Communication' }, description: { fr: 'Comment les services se parlent.', en: 'How services talk to each other.' } },
  { number: 4, title: { fr: 'Sécurité', en: 'Security' }, description: { fr: 'Savoir qui appelle, et ce qu’il a le droit de faire.', en: 'Knowing who is calling, and what they may do.' } },
  { number: 5, title: { fr: 'En pratique', en: 'In practice' }, description: { fr: 'Concevoir un système complet de A à Z.', en: 'Designing a complete system from A to Z.' } },
]

const m = (slug: string, number: number, phase: number, fr: string, en: string, minutes: number): LessonMeta => ({
  slug,
  number,
  phase,
  title: { fr, en },
  minutes,
})

export const LESSONS: LessonMeta[] = [
  m('what-is-system-design', 1, 0, 'C’est quoi le system design ?', 'What is system design?', 12),
  m('client-server-dns', 2, 0, 'Client, serveur et DNS', 'Client, server and DNS', 20),
  m('latency-numbers', 3, 0, 'Latence, débit et ordres de grandeur', 'Latency, throughput and numbers', 15),
  m('vertical-horizontal-scaling', 4, 1, 'Scaling vertical et horizontal', 'Vertical and horizontal scaling', 20),
  m('load-balancing', 5, 1, 'Load balancing', 'Load balancing', 20),
  m('health-checks-spof', 6, 1, 'Health checks et SPOF', 'Health checks and SPOF', 15),
  m('caching', 7, 1, 'Le caching', 'Caching', 20),
  m('cdn', 8, 1, 'CDN', 'CDN', 12),
  m('sql-vs-nosql', 9, 2, 'SQL ou NoSQL ?', 'SQL or NoSQL?', 25),
  m('indexes', 10, 2, 'Les index', 'Indexes', 15),
  m('replication', 11, 2, 'La réplication', 'Replication', 20),
  m('sharding', 12, 2, 'Le sharding', 'Sharding', 20),
  m('cap-consistency', 13, 2, 'CAP et cohérence', 'CAP and consistency', 20),
  m('api-design-rest', 14, 3, 'API design et REST', 'API design and REST', 25),
  m('graphql-grpc', 15, 3, 'GraphQL et gRPC', 'GraphQL and gRPC', 20),
  m('network-protocols', 16, 3, 'TCP, UDP, HTTP, WebSocket', 'TCP, UDP, HTTP, WebSocket', 20),
  m('message-queues', 17, 3, 'Les message queues', 'Message queues', 20),
  m('authentication', 18, 4, 'Authentication', 'Authentication', 25),
  m('authorization', 19, 4, 'Authorization', 'Authorization', 15),
  m('api-security', 20, 4, 'Sécuriser une API', 'Securing an API', 20),
  m('interview-method', 21, 5, 'La méthode en 4 étapes', 'The 4-step method', 15),
  m('case-url-shortener', 22, 5, 'Étude de cas : un raccourcisseur d’URL', 'Case study: a URL shortener', 30),
]

/** Written lessons. A lesson without content is shown as "in preparation". */
export const CONTENT: Record<string, LessonContent> = {
  'what-is-system-design': intro,
  'client-server-dns': clientServer,
  'latency-numbers': latency,
  'vertical-horizontal-scaling': scaling,
  'load-balancing': loadBalancing,
  'health-checks-spof': healthChecks,
  caching,
  cdn,
  'sql-vs-nosql': databases,
  indexes,
  replication,
  sharding,
  'cap-consistency': cap,
  'api-design-rest': apiDesign,
  'graphql-grpc': graphqlGrpc,
  'network-protocols': protocols,
  'message-queues': queues,
  authentication,
  authorization,
  'api-security': apiSecurity,
  'interview-method': interviewMethod,
  'case-url-shortener': urlShortener,
}

export const findLesson = (slug: string | undefined) => LESSONS.find((l) => l.slug === slug)
export const lessonsOf = (phase: number) => LESSONS.filter((l) => l.phase === phase)
export const isReady = (slug: string) => slug in CONTENT

/** Every key term of every written lesson, for the glossary and the "term of the day". */
export function allKeyTerms(): (KeyTerm & { lesson: LessonMeta })[] {
  return LESSONS.flatMap((l) => (CONTENT[l.slug]?.keyTerms ?? []).map((k) => ({ ...k, lesson: l })))
}

export const phaseLabel = (n: number): L => ({ fr: `Phase ${String(n).padStart(2, '0')}`, en: `Phase ${String(n).padStart(2, '0')}` })
