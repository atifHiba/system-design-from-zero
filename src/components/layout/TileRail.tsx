import { motion } from 'motion/react'
import { Link } from 'react-router'
import { LESSONS } from '../../content/curriculum'
import { t, type Lang } from '../../i18n'
import { useProgress } from '../../progress/ProgressContext'
import { phaseColor } from '../../theme'

/** The whole course as a row of small tiles: filled = done, outlined = to do, big = you are here. */
export default function TileRail({ lang, current }: { lang: Lang; current: string }) {
  const { status } = useProgress()
  return (
    <nav aria-label="Course" className="flex flex-wrap items-center gap-1.5">
      {LESSONS.map((l, i) => {
        const color = phaseColor(l.phase)
        const here = l.slug === current
        const done = status(l.slug).done
        const newPhase = i > 0 && LESSONS[i - 1].phase !== l.phase
        return (
          <span key={l.slug} className={`flex items-center ${newPhase ? 'ml-2' : ''}`}>
            <Link to={`/${lang}/learn/${l.slug}`} title={`${String(l.number).padStart(2, '0')} · ${t(l.title, lang)}`} className="block">
              <motion.span
                className="block rotate-45 rounded-[3px] border-2"
                initial={{ scale: 0 }}
                animate={{ scale: here ? 1.25 : 1 }}
                whileHover={{ scale: 1.5, rotate: 90 }}
                transition={{ type: 'spring', stiffness: 400, damping: 20, delay: i * 0.015 }}
                style={{
                  width: 12,
                  height: 12,
                  borderColor: color,
                  background: done || here ? color : 'transparent',
                  boxShadow: here ? `0 0 0 3px #fbf6ec, 0 0 0 5px ${color}` : undefined,
                }}
              />
            </Link>
          </span>
        )
      })}
    </nav>
  )
}
