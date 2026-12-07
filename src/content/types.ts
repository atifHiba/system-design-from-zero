import type { L } from '../i18n'

/*
 * The shape of the course content.
 * A lesson is a list of sections; a section is a list of blocks.
 * Pages never contain text themselves: everything comes from these objects.
 */

export type Block =
  | { kind: 'p'; text: L }
  | { kind: 'list'; items: L[]; ordered?: boolean }
  | { kind: 'callout'; tone: 'info' | 'tip' | 'warn'; title: L; text: L }
  | { kind: 'code'; title: L; language: string; code: string; result?: string }
  | { kind: 'table'; head: L[]; rows: L[][] }
  | { kind: 'steps'; items: { title: L; text: L }[] }
  | { kind: 'playground' }
  /** A scroll story: short steps on one side, an animated scene (src/stories) that follows the step you read. */
  | { kind: 'story'; id: string; steps: { title: L; text: L }[] }

export type Section = {
  id: string
  title: L
  blocks: Block[]
  sub?: { id: string; title: L; blocks: Block[] }[]
}

export type QuizQuestion = {
  question: L
  options: L[]
  answer: number // index of the right option
  explain: L
}

export type KeyTerm = { term: string; def: L }

export type LessonContent = {
  hook: L // one-line quote at the top
  prerequisites: L
  objectives: L[]
  sections: Section[]
  quiz: QuizQuestion[]
  keyTerms: KeyTerm[]
}

export type LessonMeta = {
  slug: string
  number: number
  phase: number
  title: L
  minutes: number
}

export type Phase = { number: number; title: L; description: L }
