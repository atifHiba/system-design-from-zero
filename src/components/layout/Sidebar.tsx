import { useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router'
import { isReady, lessonsOf, phaseLabel, PHASES } from '../../content/curriculum'
import { t, UI, type Lang } from '../../i18n'
import { useProgress } from '../../progress/ProgressContext'

/** Left menu: the lessons of one phase, with a checkbox per lesson. */
export default function Sidebar({ lang, current, phase, onNavigate }: { lang: Lang; current: string; phase: number; onNavigate?: () => void }) {
  const [shown, setShown] = useState(phase)
  const { status } = useProgress()
  const prev = PHASES[shown - 1]
  const next = PHASES[shown + 1]
  const p = PHASES[shown]

  return (
    <nav aria-label={t(UI.lessonsMenu, lang)}>
      <div className="space-y-2">
        {prev && (
          <button type="button" onClick={() => setShown(shown - 1)} className="label block text-left text-blue hover:underline">
            ← {t(phaseLabel(prev.number), lang)} : {t(prev.title, lang)}
          </button>
        )}
        {next && (
          <button type="button" onClick={() => setShown(shown + 1)} className="label block text-left text-blue hover:underline">
            {t(phaseLabel(next.number), lang)} : {t(next.title, lang)} →
          </button>
        )}
      </div>

      <p className="label mb-2 mt-7 text-muted">
        {t(phaseLabel(p.number), lang)} · {t(p.title, lang)}
      </p>
      <motion.ul key={shown} className="m-0 list-none p-0" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }}>
        {lessonsOf(shown).map((l) => {
          const active = l.slug === current
          const done = status(l.slug).done
          const ready = isReady(l.slug)
          return (
            <li key={l.slug} className="relative">
              {active && <motion.span layoutId="sidebar-active" className="absolute inset-0 rounded-xl bg-blue-soft" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              <Link
                to={`/${lang}/learn/${l.slug}`}
                onClick={onNavigate}
                className={`relative flex items-start gap-3 px-3 py-3 text-[1.02rem] leading-snug no-underline ${active ? 'text-blue' : ready ? 'text-ink hover:text-blue' : 'text-muted'}`}
              >
                <span
                  className={`mt-[0.35em] flex h-3 w-3 shrink-0 rotate-45 items-center justify-center rounded-[2px] border text-[0.55rem] leading-none ${
                    done ? 'border-blue bg-blue text-white' : active ? 'border-blue' : 'border-muted'
                  }`}
                >
                  {done ? '✓' : ''}
                </span>
                <span>
                  {l.title[lang]}
                  {!ready && <span className="label ml-2 text-[0.6rem] text-muted">{t(UI.soon, lang)}</span>}
                </span>
              </Link>
            </li>
          )
        })}
      </motion.ul>
    </nav>
  )
}
