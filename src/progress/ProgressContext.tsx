import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { CONTENT } from '../content/curriculum'

/*
 * The learner's progress, kept in the browser (localStorage).
 * checks[slug] = indexes of the objectives the learner ticked
 * quiz[slug]   = best quiz score
 */
type State = { checks: Record<string, number[]>; quiz: Record<string, number> }

const KEY = 'sdfz:progress:v1'
const EMPTY: State = { checks: {}, quiz: {} }

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY
  } catch {
    return EMPTY
  }
}

type Ctx = {
  state: State
  toggleCheck: (slug: string, index: number) => void
  saveQuiz: (slug: string, score: number) => void
  status: (slug: string) => { checks: number; totalChecks: number; quizPassed: boolean; done: boolean }
}

const ProgressContext = createContext<Ctx | null>(null)

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage can be unavailable (private mode): progress just isn't saved */
    }
  }, [state])

  const toggleCheck = useCallback((slug: string, index: number) => {
    setState((s) => {
      const list = s.checks[slug] ?? []
      const next = list.includes(index) ? list.filter((i) => i !== index) : [...list, index]
      return { ...s, checks: { ...s.checks, [slug]: next } }
    })
  }, [])

  const saveQuiz = useCallback((slug: string, score: number) => {
    setState((s) => ({ ...s, quiz: { ...s.quiz, [slug]: Math.max(score, s.quiz[slug] ?? 0) } }))
  }, [])

  const status = useCallback(
    (slug: string) => {
      const content = CONTENT[slug]
      const totalChecks = content?.objectives.length ?? 0
      const checks = state.checks[slug]?.length ?? 0
      const quizPassed = !!content && (state.quiz[slug] ?? 0) >= content.quiz.length
      return { checks, totalChecks, quizPassed, done: !!content && quizPassed && checks >= totalChecks }
    },
    [state],
  )

  return <ProgressContext.Provider value={{ state, toggleCheck, saveQuiz, status }}>{children}</ProgressContext.Provider>
}

export function useProgress() {
  const ctx = useContext(ProgressContext)
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>')
  return ctx
}
