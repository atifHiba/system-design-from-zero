import { useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, Navigate, useParams } from 'react-router'
import { CONTENT, findLesson, LESSONS, phaseLabel, PHASES } from '../content/curriculum'
import type { Block } from '../content/types'
import { t, UI, useLang } from '../i18n'
import { rich } from '../lib/rich'
import { SCENES } from '../scenes'
import { useProgress } from '../progress/ProgressContext'
import { phaseColor } from '../theme'
import Sidebar from '../components/layout/Sidebar'
import Toc, { type TocItem } from '../components/layout/Toc'
import TileRail from '../components/layout/TileRail'
import { BlockView } from '../components/lesson/Blocks'
import Quiz from '../components/lesson/Quiz'
import Reveal from '../components/ui/Reveal'
import { ZelligeStar } from '../components/ui/Zellige'

/* Text blocks stay in a readable column; animated blocks get the full width. */
const width = (b: Block) => (b.kind === 'story' || b.kind === 'playground' ? 'max-w-[1180px]' : b.kind === 'code' || b.kind === 'table' ? 'max-w-[900px]' : 'max-w-[760px]')

function SectionTitle({ id, n, children, color }: { id: string; n: string; children: ReactNode; color: string }) {
  return (
    <Reveal>
      <h2 id={id} className="m-0 flex scroll-mt-24 items-center gap-3 text-[1.9rem] font-bold leading-tight sm:text-[2.2rem]">
        <ZelligeStar size={26} color={color} filled strokeWidth={8} />
        <span className="font-mono text-[0.8rem] font-semibold tracking-widest text-muted">{n}</span>
        {children}
      </h2>
    </Reveal>
  )
}

export default function Lesson() {
  const { slug } = useParams()
  const lang = useLang()
  const meta = findLesson(slug)
  const content = slug ? CONTENT[slug] : undefined
  const { status, toggleCheck, saveQuiz, state } = useProgress()
  const [menuOpen, setMenuOpen] = useState(false)

  const toc = useMemo<TocItem[]>(() => {
    if (!content) return []
    const items: TocItem[] = content.sections.flatMap((s) => [
      { id: s.id, title: s.title, level: 1 as const },
      ...(s.sub ?? []).map((x) => ({ id: x.id, title: x.title, level: 2 as const })),
    ])
    return [...items, { id: 'quiz', title: UI.quiz, level: 1 }, { id: 'key-terms', title: UI.keyTerms, level: 1 }]
  }, [content])

  if (!meta) return <Navigate to={`/${lang}`} replace />

  const index = LESSONS.indexOf(meta)
  const prev = LESSONS[index - 1]
  const next = LESSONS[index + 1]
  const Scene = SCENES[meta.slug]
  const st = status(meta.slug)
  const checked = state.checks[meta.slug] ?? []
  const color = phaseColor(meta.phase)
  const num = String(meta.number).padStart(2, '0')

  const blocks = (list: Block[]) =>
    list.map((b, i) => (
      <div key={i} className={`mx-auto ${width(b)}`}>
        <BlockView block={b} lang={lang} Scene={Scene} color={color} />
      </div>
    ))

  return (
    <div className="px-5 pb-10">
      {/* ===== lesson header ===== */}
      <header className="mx-auto max-w-[1180px] pt-8">
        <TileRail lang={lang} current={meta.slug} />

        <div className="mt-10 grid items-center gap-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-10">
          <motion.div
            className="relative flex h-32 w-32 items-center justify-center sm:h-40 sm:w-40"
            initial={{ rotate: -90, scale: 0.6, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 120, damping: 14 }}
          >
            <ZelligeStar size={160} color={color} filled spin hole={false} strokeWidth={3} className="absolute inset-0 h-full w-full opacity-90" />
            <span className="relative font-pixel text-[3.4rem] leading-none text-white sm:text-[4.2rem]" style={{ textShadow: '0 2px 0 rgba(0,0,0,0.15)' }}>
              {num}
            </span>
          </motion.div>
          <div>
            <p className="label m-0" style={{ color }}>
              {t(phaseLabel(meta.phase), lang)} · {t(PHASES[meta.phase].title, lang)}
            </p>
            <motion.h1
              className="m-0 mt-2 text-[2.5rem] font-extrabold leading-[1.02] sm:text-[3.6rem]"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              {t(meta.title, lang)}
            </motion.h1>
            <motion.div className="mt-4 h-1.5 rounded-full" style={{ background: `linear-gradient(90deg, ${color}, #f2a93b)` }} initial={{ width: 0 }} animate={{ width: 160 }} transition={{ delay: 0.35, duration: 0.7 }} />
            {content && (
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="label rounded-full border border-line bg-white px-3 py-1.5">⏱ ~{meta.minutes} {t(UI.minutes, lang)}</span>
                <span className="label rounded-full border border-line bg-white px-3 py-1.5">
                  {t(UI.prereq, lang)} · {t(content.prerequisites, lang)}
                </span>
                <span className={`label rounded-full border px-3 py-1.5 ${st.quizPassed ? 'border-green bg-[#e6f4ef] text-green' : 'border-line bg-white text-muted'}`}>
                  {st.quizPassed ? '✓ ' + t(UI.quizPassed, lang) : t(UI.quizNotPassed, lang)}
                </span>
              </div>
            )}
          </div>
        </div>
      </header>

      {!content ? (
        <div className="mx-auto mt-10 max-w-[760px] rounded-2xl border border-line bg-white px-6 py-8">
          <p className="label m-0 text-blue">{t(UI.soonTitle, lang)}</p>
          <p className="m-0 mt-3 text-[1.08rem]">{t(UI.soonText, lang)}</p>
        </div>
      ) : (
        <>
          {/* hook */}
          <Reveal>
            <blockquote className="relative mx-auto mt-12 max-w-[860px] px-8 text-center font-display text-[1.45rem] font-medium leading-snug sm:text-[1.75rem]">
              <span className="absolute -top-6 left-0 font-display text-[5rem] leading-none" style={{ color: '#f2a93b' }}>
                “
              </span>
              {t(content.hook, lang)}
            </blockquote>
          </Reveal>

          {/* objectives = checklist tiles */}
          <section className="mx-auto mt-12 max-w-[900px]">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="label m-0" style={{ color }}>
                ◆ {t(UI.objectives, lang)}
              </p>
              <p className="label m-0 text-muted">
                {st.checks}/{st.totalChecks} · {t(UI.checklistHelp, lang)}
              </p>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {content.objectives.map((o, i) => {
                const on = checked.includes(i)
                return (
                  <motion.label
                    key={i}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                    whileHover={{ y: -3 }}
                    className="prose-code flex cursor-pointer items-start gap-3 rounded-2xl border bg-white px-4 py-3.5"
                    style={{ borderColor: on ? color : '#e6decf', background: on ? `${color}12` : '#ffffff' }}
                  >
                    <input type="checkbox" checked={on} onChange={() => toggleCheck(meta.slug, i)} className="sr-only" />
                    <motion.span
                      className="mt-1 flex h-5 w-5 shrink-0 rotate-45 items-center justify-center rounded-[4px] border-2"
                      animate={{ background: on ? color : '#ffffff', rotate: on ? 225 : 45 }}
                      style={{ borderColor: color }}
                    >
                      <span className="-rotate-45 text-[0.7rem] leading-none text-white">{on ? '✓' : ''}</span>
                    </motion.span>
                    <span className="text-[1.02rem] leading-snug">{rich(t(o, lang))}</span>
                  </motion.label>
                )
              })}
            </div>
          </section>

          {/* sections */}
          {content.sections.map((s, si) => (
            <section key={s.id} className="mt-20">
              <div className="mx-auto max-w-[760px]">
                <SectionTitle id={s.id} n={String(si + 1).padStart(2, '0')} color={color}>
                  {t(s.title, lang)}
                </SectionTitle>
              </div>
              {blocks(s.blocks)}
              {s.sub?.map((x) => (
                <div key={x.id} className="mt-12">
                  <div className="mx-auto max-w-[760px]">
                    <h3 id={x.id} className="m-0 scroll-mt-24 text-[1.45rem] font-bold">
                      <span className="mr-2" style={{ color }}>
                        ◆
                      </span>
                      {t(x.title, lang)}
                    </h3>
                  </div>
                  {blocks(x.blocks)}
                </div>
              ))}
            </section>
          ))}

          {/* quiz */}
          <section className="mx-auto mt-20 max-w-[760px]">
            <SectionTitle id="quiz" n="?" color={color}>
              {t(UI.quiz, lang)}
            </SectionTitle>
            <p className="my-4 text-muted">{t(UI.quizIntro, lang)}</p>
            <Quiz key={meta.slug} questions={content.quiz} lang={lang} onFinish={(score) => saveQuiz(meta.slug, score)} />
          </section>

          {/* key terms as tiles */}
          <section className="mx-auto mt-20 max-w-[900px]">
            <SectionTitle id="key-terms" n="#" color={color}>
              {t(UI.keyTerms, lang)}
            </SectionTitle>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {content.keyTerms.map((k, i) => (
                <motion.div
                  key={k.term}
                  initial={{ opacity: 0, rotateX: -40 }}
                  whileInView={{ opacity: 1, rotateX: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="rounded-2xl border border-line bg-white px-5 py-4"
                  style={{ borderTop: `4px solid ${color}` }}
                >
                  <p className="m-0 font-mono text-[0.88rem] font-semibold" style={{ color }}>
                    {k.term}
                  </p>
                  <p className="m-0 mt-1 text-[1rem] leading-snug">{t(k.def, lang)}</p>
                </motion.div>
              ))}
            </div>
          </section>

          {st.done && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto mt-12 flex max-w-[760px] items-center gap-4 rounded-2xl border border-green bg-[#e6f4ef] px-5 py-4">
              <ZelligeStar size={36} color="#1f9d7a" filled spin />
              <p className="label m-0 text-green">{t(UI.done, lang)}</p>
            </motion.div>
          )}
        </>
      )}

      {/* prev / next */}
      <nav className="mx-auto mt-16 grid max-w-[900px] gap-3 sm:grid-cols-2">
        {prev ? (
          <Link to={`/${lang}/learn/${prev.slug}`} className="group rounded-2xl border border-line bg-white px-5 py-4 text-ink no-underline transition-all hover:-translate-y-1 hover:border-blue">
            <span className="label block text-blue">← {t(UI.prev, lang)}</span>
            <span className="mt-1 block font-display text-[1.1rem] font-bold">{t(prev.title, lang)}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/${lang}/learn/${next.slug}`} className="group rounded-2xl border border-blue bg-blue px-5 py-4 text-right text-white no-underline transition-all hover:-translate-y-1">
            <span className="label block text-yellow">{t(UI.next, lang)} →</span>
            <span className="mt-1 block font-display text-[1.1rem] font-bold">{t(next.title, lang)}</span>
          </Link>
        )}
      </nav>

      {/* menu: lessons + sections, in a drawer */}
      <button
        type="button"
        onClick={() => setMenuOpen(true)}
        className="label fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full border border-blue bg-white px-4 py-3 text-blue shadow-[0_10px_24px_-10px_rgba(91,75,219,0.6)] transition-transform hover:-translate-y-0.5"
      >
        <ZelligeStar size={16} color="#5b4bdb" filled strokeWidth={9} /> {t(UI.lessonsMenu, lang)}
      </button>
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-ink/40" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMenuOpen(false)} />
            <motion.aside
              className="fixed bottom-0 left-0 top-0 z-50 w-[88%] max-w-[380px] overflow-y-auto rounded-r-3xl border-r border-line bg-paper px-5 py-6"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            >
              <button type="button" onClick={() => setMenuOpen(false)} className="label mb-4 rounded-full border border-line bg-white px-3 py-1.5 text-muted hover:text-ink">
                ✕
              </button>
              <Sidebar lang={lang} current={meta.slug} phase={meta.phase} onNavigate={() => setMenuOpen(false)} />
              {content && (
                <div className="mt-8 border-t border-line pt-6" onClick={() => setMenuOpen(false)}>
                  <Toc items={toc} lang={lang} />
                </div>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
