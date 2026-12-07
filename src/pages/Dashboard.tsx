import { Link, useNavigate } from 'react-router'
import { motion, useReducedMotion } from 'motion/react'
import { allKeyTerms, isReady, LESSONS, lessonsOf, phaseLabel, PHASES } from '../content/curriculum'
import { t, UI, useLang, type Lang } from '../i18n'
import { useProgress } from '../progress/ProgressContext'
import { phaseColor } from '../theme'
import PixelAvatar from '../components/ui/PixelAvatar'
import Reveal from '../components/ui/Reveal'
import CountUp from '../components/ui/CountUp'
import ProgressRing from '../components/ui/ProgressRing'
import CourseMap from '../components/diagram/CourseMap'
import { ZelligeStar } from '../components/ui/Zellige'

/* ---------- the mosaic: 22 lesson tiles + 2 decorative tiles ---------- */
function Mosaic({ lang, nextSlug }: { lang: Lang; nextSlug: string }) {
  const navigate = useNavigate()
  const { status } = useProgress()
  const reduce = useReducedMotion()
  const cells = [...LESSONS.map((l) => ({ l })), { l: null }, { l: null }]

  return (
    <div className="rounded-[28px] bg-ink p-2.5 shadow-[0_30px_60px_-30px_rgba(27,26,46,0.7)] sm:p-3">
      <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
        {cells.map(({ l }, i) => {
          if (!l)
            return (
              <motion.div key={`deco-${i}`} className="flex aspect-square items-center justify-center rounded-xl bg-[#2a2840]" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.03 }}>
                <ZelligeStar size={30} color="#f2a93b" spin={!reduce} strokeWidth={7} />
              </motion.div>
            )
          const color = phaseColor(l.phase)
          const done = status(l.slug).done
          const here = l.slug === nextSlug
          return (
            <motion.button
              key={l.slug}
              type="button"
              title={`${String(l.number).padStart(2, '0')} · ${t(l.title, lang)}`}
              onClick={() => navigate(`/${lang}/learn/${l.slug}`)}
              className="group relative flex aspect-square items-center justify-center rounded-xl"
              style={{ background: done ? color : '#fbf6ec' }}
              initial={{ scale: 0, rotate: -90 }}
              animate={{ scale: 1, rotate: 0 }}
              whileHover={{ y: -4, scale: 1.06 }}
              transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.3 + i * 0.03 }}
            >
              <span className="transition-transform duration-500 group-hover:rotate-90">
                <ZelligeStar size={34} color={done ? '#fbf6ec' : color} filled={done} strokeWidth={7} />
              </span>
              <span className="absolute left-1.5 top-1 font-pixel text-[0.95rem] leading-none" style={{ color: done ? '#fbf6ec' : color }}>
                {String(l.number).padStart(2, '0')}
              </span>
              {here && (
                <span className="pointer-events-none absolute -right-2 -top-5 z-10">
                  <PixelAvatar size={30} framed={false} />
                </span>
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

export default function Dashboard() {
  const lang = useLang()
  const navigate = useNavigate()
  const { status } = useProgress()
  const reduce = useReducedMotion()

  const ready = LESSONS.filter((l) => isReady(l.slug))
  const doneCount = LESSONS.filter((l) => status(l.slug).done).length
  const nextLesson = ready.find((l) => !status(l.slug).done) ?? ready[0]
  const minutes = ready.reduce((sum, l) => sum + l.minutes, 0)
  const terms = allKeyTerms()
  const termOfDay = terms[Math.floor(Date.now() / 86_400_000) % terms.length]
  const started = LESSONS.some((l) => status(l.slug).checks > 0 || status(l.slug).quizPassed)
  const nextColor = phaseColor(nextLesson.phase)

  return (
    <div className="mx-auto max-w-[1240px] px-5">
      {/* ===== TITLE BAR ===== */}
      <section className="flex flex-wrap items-center justify-between gap-4 pt-10">
        <div className="flex items-center gap-4">
          <motion.div className="rounded-2xl border border-line bg-white p-1.5" initial={{ rotate: -8, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring' }}>
            <PixelAvatar size={56} framed={false} />
          </motion.div>
          <div>
            <p className="label m-0 text-muted">{t(UI.badge, lang)}</p>
            <h1 className="m-0 mt-1 text-[2.2rem] font-extrabold leading-none sm:text-[2.9rem]">
              <span className="text-blue">{t(UI.heroTitle1, lang)}</span>{' '}
              <span className="relative inline-block">
                {t(UI.heroTitle2, lang)}
                <svg viewBox="0 0 300 20" className="absolute -bottom-2.5 left-0 h-3.5 w-full" preserveAspectRatio="none" aria-hidden>
                  <motion.path d="M4 14 Q 75 2 150 10 T 296 8" fill="none" stroke="#f2a93b" strokeWidth="6" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.4, duration: 0.8 }} />
                </svg>
              </span>
            </h1>
          </div>
        </div>
        <p className="label m-0 text-muted">{t(UI.author, lang)}</p>
      </section>

      {/* ===== DASHBOARD: next lesson · progress · term of the day ===== */}
      <section className="mt-8 grid gap-4 lg:grid-cols-[1.3fr_1fr_1fr]">
        <Reveal>
          <Link to={`/${lang}/learn/${nextLesson.slug}`} className="group relative flex h-full flex-col items-start gap-5 overflow-hidden rounded-3xl bg-ink p-6 text-white no-underline sm:flex-row sm:items-center sm:gap-6">
            <span className="absolute -bottom-16 -right-16 opacity-15">
              <ZelligeStar size={220} color={nextColor} strokeWidth={3} spin={!reduce} />
            </span>
            <span className="relative flex h-24 w-24 shrink-0 items-center justify-center transition-transform duration-700 group-hover:rotate-45">
              <ZelligeStar size={96} color={nextColor} filled hole={false} strokeWidth={3} className="absolute inset-0" />
              <span className="relative font-pixel text-[2.6rem] leading-none text-white transition-transform duration-700 group-hover:-rotate-45">{String(nextLesson.number).padStart(2, '0')}</span>
            </span>
            <span className="relative">
              <span className="label block text-yellow">{started ? t(UI.continue, lang) : t(UI.nextLesson, lang)}</span>
              <span className="mt-1 block font-display text-[1.6rem] font-bold leading-tight">{t(nextLesson.title, lang)}</span>
              <span className="label mt-2 block text-white/60">
                {t(PHASES[nextLesson.phase].title, lang)} · ~{nextLesson.minutes} {t(UI.minutes, lang)}
              </span>
              <span className="label mt-4 inline-block rounded-full bg-yellow px-4 py-2 text-ink transition-transform group-hover:translate-x-1">
                {started ? t(UI.continue, lang) : t(UI.start, lang)} →
              </span>
            </span>
          </Link>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="h-full rounded-3xl border border-line bg-white p-6">
            <p className="label m-0 text-blue">◔ {t(UI.progress, lang)}</p>
            <div className="mt-3 flex items-center gap-5">
              <ProgressRing value={doneCount / LESSONS.length} size={110}>
                <span className="font-pixel text-[2.2rem] leading-none text-blue">
                  <CountUp to={doneCount} />
                  <span className="text-muted">/{LESSONS.length}</span>
                </span>
              </ProgressRing>
              <p className="m-0 text-[1rem] text-muted">{t(UI.lessonsDone, lang)}</p>
            </div>
            <div className="mt-4 space-y-1.5">
              {[
                [ready.length, t(UI.available, lang), '#5b4bdb'],
                [minutes, t(UI.minutesOfCourse, lang), '#f2a93b'],
                [terms.length, t(UI.termsCount, lang), '#c8553d'],
              ].map(([v, l, c]) => (
                <div key={String(l)} className="flex items-center justify-between rounded-xl bg-paper px-3 py-1.5">
                  <span className="label text-muted">{l}</span>
                  <span className="font-pixel text-[1.7rem] leading-none" style={{ color: c as string }}>
                    <CountUp to={Number(v)} />
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        {termOfDay && (
          <Reveal delay={0.16}>
            <Link to={`/${lang}/learn/${termOfDay.lesson.slug}`} className="flex h-full flex-col rounded-3xl border border-line bg-[#fdf1dc] p-6 text-ink no-underline transition-transform hover:-translate-y-1">
              <p className="label m-0 flex items-center gap-2 text-[#b5701a]">
                <ZelligeStar size={14} color="#f2a93b" filled strokeWidth={9} /> {t(UI.termOfDay, lang)}
              </p>
              <p className="m-0 mt-3 font-display text-[1.6rem] font-bold leading-tight">{termOfDay.term}</p>
              <p className="m-0 mt-2 flex-1 text-[1rem] leading-relaxed">{t(termOfDay.def, lang)}</p>
              <span className="label mt-3 text-muted">
                {t(UI.lesson, lang)} {String(termOfDay.lesson.number).padStart(2, '0')} →
              </span>
            </Link>
          </Reveal>
        )}
      </section>

      {/* ===== DASHBOARD: mosaic · progress by phase ===== */}
      <section className="mt-4 grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <Reveal>
          <div className="h-full rounded-3xl border border-line bg-white p-5">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <p className="label m-0 text-blue">◆ {t(UI.mosaicLabel, lang)}</p>
              <p className="label m-0 text-muted">
                {doneCount}/{LESSONS.length} {t(UI.tilesPlaced, lang)}
              </p>
            </div>
            <Mosaic lang={lang} nextSlug={nextLesson.slug} />
            <p className="m-0 mt-3 text-[0.95rem] text-muted">{t(UI.mosaicText, lang)}</p>
          </div>
        </Reveal>

        <Reveal delay={0.08}>
          <div className="h-full rounded-3xl border border-line bg-white p-6">
            <p className="label m-0 text-blue">▤ {t(UI.phasesProgress, lang)}</p>
            <div className="mt-4 space-y-4">
              {PHASES.map((p, i) => {
                const list = lessonsOf(p.number)
                const done = list.filter((l) => status(l.slug).done).length
                const color = phaseColor(p.number)
                return (
                  <a key={p.number} href={`#phase-${p.number}`} className="group block text-ink no-underline">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="flex items-center gap-2 font-display text-[1.08rem] font-semibold">
                        <span className="inline-block h-3 w-3 rotate-45 rounded-[3px] transition-transform group-hover:rotate-[135deg]" style={{ background: color }} />
                        {t(p.title, lang)}
                      </span>
                      <span className="label text-muted">
                        {done}/{list.length}
                      </span>
                    </div>
                    <div className="mt-1.5 flex gap-1">
                      {list.map((l, k) => (
                        <motion.span
                          key={l.slug}
                          className="h-2.5 flex-1 rounded-full"
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: i * 0.08 + k * 0.05 }}
                          style={{ originX: 0, background: status(l.slug).done ? color : `${color}26` }}
                        />
                      ))}
                    </div>
                  </a>
                )
              })}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ===== COURSE MAP ===== */}
      <Reveal>
        <section className="mt-16 overflow-hidden rounded-3xl border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <span className="label flex items-center gap-2 text-blue">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-blue" />
              {t(UI.mapLabel, lang)}
            </span>
            <span className="label rounded-full bg-[#e6f4ef] px-2 py-0.5 text-green">live</span>
          </div>
          <div className="bg-[radial-gradient(#e9e1d2_1px,transparent_1px)] bg-[#fffdf8] [background-size:18px_18px] px-2 py-4 sm:px-6">
            <CourseMap onOpen={(slug) => navigate(`/${lang}/learn/${slug}`)} />
          </div>
          <p className="m-0 border-t border-line bg-blue-soft/60 px-5 py-3 text-[0.98rem]">{t(UI.mapText, lang)}</p>
        </section>
      </Reveal>

      {/* ===== PROGRAM ===== */}
      <section id="program" className="scroll-mt-24 pt-16">
        <h2 className="m-0 text-[2.4rem] font-extrabold sm:text-[3rem]">{t(UI.program, lang)}</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {PHASES.map((p, pi) => {
            const list = lessonsOf(p.number)
            const done = list.filter((l) => status(l.slug).done).length
            const color = phaseColor(p.number)
            return (
              <Reveal key={p.number} delay={(pi % 2) * 0.08}>
                <div id={`phase-${p.number}`} className="h-full scroll-mt-24 overflow-hidden rounded-3xl border border-line bg-white">
                  <div className="relative overflow-hidden px-6 py-5" style={{ background: `${color}14` }}>
                    <span className="absolute -right-6 -top-6 opacity-30">
                      <ZelligeStar size={110} color={color} strokeWidth={4} spin={!reduce} />
                    </span>
                    <p className="label m-0" style={{ color }}>
                      {t(phaseLabel(p.number), lang)}
                    </p>
                    <p className="m-0 mt-1 font-display text-[1.45rem] font-bold">{t(p.title, lang)}</p>
                    <p className="m-0 text-[0.98rem] text-muted">{t(p.description, lang)}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-white">
                        <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} whileInView={{ width: `${(done / list.length) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9 }} />
                      </div>
                      <span className="label text-muted">
                        {done}/{list.length}
                      </span>
                    </div>
                  </div>
                  <ul className="m-0 list-none p-0">
                    {list.map((l) => {
                      const st = status(l.slug)
                      return (
                        <li key={l.slug} className="border-t border-line">
                          <Link to={`/${lang}/learn/${l.slug}`} className="group flex items-center gap-4 px-6 py-3 text-ink no-underline transition-colors hover:bg-paper">
                            <span className="font-pixel text-2xl leading-none" style={{ color }}>
                              {String(l.number).padStart(2, '0')}
                            </span>
                            <span className="flex-1">{t(l.title, lang)}</span>
                            <span className={`label text-[0.62rem] ${st.done ? 'text-green' : 'text-muted'}`}>{st.done ? '✓' : `${l.minutes} ${t(UI.minutes, lang)}`}</span>
                            <span className="opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" style={{ color }}>
                              →
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </Reveal>
            )
          })}
        </div>
      </section>
    </div>
  )
}
