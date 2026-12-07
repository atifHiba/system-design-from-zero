import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { QuizQuestion } from '../../content/types'
import { t, UI, type Lang } from '../../i18n'
import { rich } from '../../lib/rich'

/** Multiple-choice quiz with animated feedback. Calls onFinish(score) once every question is answered. */
export default function Quiz({ questions, lang, onFinish }: { questions: QuizQuestion[]; lang: Lang; onFinish: (score: number) => void }) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null))
  const answered = picked.filter((p) => p !== null).length
  const score = picked.filter((p, i) => p === questions[i].answer).length

  const choose = (qi: number, oi: number) => {
    if (picked[qi] !== null) return
    const next = picked.map((p, i) => (i === qi ? oi : p))
    setPicked(next)
    if (next.every((p) => p !== null)) onFinish(next.filter((p, i) => p === questions[i].answer).length)
  }

  return (
    <div className="space-y-6">
      {questions.map((q, qi) => {
        const p = picked[qi]
        return (
          <div key={qi} className="overflow-hidden rounded-2xl border border-line bg-white">
            <p className="prose-code m-0 border-b border-line px-5 py-3 font-semibold">
              <span className="mr-2 font-pixel text-xl text-blue">Q{qi + 1}</span>
              {rich(t(q.question, lang))}
            </p>
            <div className="grid gap-2 p-4">
              {/* show the options in a mixed order, so the right answer isn't always first */}
              {q.options
                .map((o, oi) => ({ o, oi }))
                .sort((a, b) => ((a.oi + qi + 1) % q.options.length) - ((b.oi + qi + 1) % q.options.length))
                .map(({ o, oi }, pos) => {
                const isAnswer = oi === q.answer
                const state = p === null ? 'idle' : isAnswer ? 'right' : p === oi ? 'wrong' : 'off'
                return (
                  <motion.button
                    key={oi}
                    type="button"
                    onClick={() => choose(qi, oi)}
                    disabled={p !== null}
                    whileTap={p === null ? { scale: 0.98 } : undefined}
                    animate={state === 'wrong' ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                    transition={{ duration: 0.35 }}
                    className={`prose-code flex items-center gap-3 rounded-xl border px-4 py-2.5 text-left transition-colors ${
                      state === 'idle'
                        ? 'border-line hover:border-blue hover:bg-blue-soft'
                        : state === 'right'
                          ? 'border-green bg-[#e6f4ef]'
                          : state === 'wrong'
                            ? 'border-red bg-[#fbece7]'
                            : 'border-line opacity-50'
                    }`}
                  >
                    <span className="label w-5 text-muted">{String.fromCharCode(65 + pos)}</span>
                    <span className="flex-1">{rich(t(o, lang))}</span>
                    {state === 'right' && <span className="text-green">✓</span>}
                    {state === 'wrong' && <span className="text-red">✕</span>}
                  </motion.button>
                )
              })}
            </div>
            <AnimatePresence>
              {p !== null && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="overflow-hidden">
                  <p className={`prose-code m-0 border-t px-5 py-3 ${p === q.answer ? 'border-green bg-[#e6f4ef]' : 'border-red bg-[#fbece7]'}`}>
                    <span className="label mr-2">{p === q.answer ? t(UI.correct, lang) : t(UI.wrong, lang)} —</span>
                    {rich(t(q.explain, lang))}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )
      })}
      {answered === questions.length && (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue bg-blue-soft px-5 py-4">
          <p className="m-0 font-pixel text-3xl text-blue">
            {t(UI.score, lang)} {score}/{questions.length} {score === questions.length ? '✓' : ''}
          </p>
          {score < questions.length && (
            <button type="button" onClick={() => setPicked(questions.map(() => null))} className="label rounded-full border border-blue bg-white px-4 py-2 text-blue hover:bg-blue-soft">
              ↺ {t(UI.retry, lang)}
            </button>
          )}
        </motion.div>
      )}
    </div>
  )
}
