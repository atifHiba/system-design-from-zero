import { useEffect, useRef, useState, type ComponentType } from 'react'
import { motion } from 'motion/react'
import { t, type L, type Lang } from '../../i18n'
import { rich } from '../../lib/rich'

export type StoryProps = { step: number; lang: Lang }

/**
 * Scroll story: the scene stays fixed on screen (position: sticky) while the short steps scroll by.
 * An IntersectionObserver tells which step crosses the middle of the screen: that step becomes
 * `active`, and the scene animates to that state.
 */
export default function StoryScroller({ steps, lang, Scene, color = '#5b4bdb' }: { steps: { title: L; text: L }[]; lang: Lang; Scene: ComponentType<StoryProps>; color?: string }) {
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.step))
        })
      },
      { rootMargin: '-55% 0px -40% 0px' }, // a thin band a bit below the middle of the screen
    )
    refs.current.forEach((el) => el && obs.observe(el))
    return () => obs.disconnect()
  }, [steps.length])

  const goTo = (i: number) => refs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  return (
    <div className="relative my-12 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
      {/* the scene: sticky on top (mobile) or on the right (desktop) */}
      <div className="sticky top-[62px] z-10 lg:order-2 lg:top-[84px] lg:flex lg:h-[calc(100vh-110px)] lg:items-center">
        <div className="w-full overflow-hidden rounded-2xl border border-line bg-[#fffdf8] shadow-[0_18px_40px_-24px_rgba(27,26,46,0.45)]">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-white px-4 py-2">
            <span className="label flex items-center gap-2" style={{ color }}>
              <span className="inline-block h-2 w-2 animate-pulse rounded-full" style={{ background: color }} />
              Story · {active + 1}/{steps.length}
            </span>
            <span className="flex gap-1.5">
              {steps.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`${i + 1}`}
                  className="h-2.5 rounded-full transition-all"
                  style={{ width: i === active ? 22 : 10, background: i <= active ? color : '#e6decf' }}
                />
              ))}
            </span>
          </div>
          <div className="px-2 py-2 [&_svg]:max-h-[42vh] [&_svg]:w-full lg:[&_svg]:max-h-[62vh]">
            <Scene step={active} lang={lang} />
          </div>
        </div>
      </div>

      {/* the steps */}
      <div className="lg:order-1">
        {steps.map((s, i) => (
          <div
            key={i}
            ref={(el) => {
              refs.current[i] = el
            }}
            data-step={i}
            className={`flex items-end pb-[12vh] lg:items-center lg:pb-0 ${i === 0 ? 'min-h-[55vh] lg:min-h-[70vh]' : 'min-h-[70vh] lg:min-h-[85vh]'}`}
          >
            <motion.div
              animate={{ opacity: i === active ? 1 : 0.35, scale: i === active ? 1 : 0.97 }}
              transition={{ duration: 0.35 }}
              className="relative w-full rounded-2xl border bg-white/95 p-5 shadow-[0_10px_30px_-22px_rgba(27,26,46,0.5)] backdrop-blur sm:p-6"
              style={{ borderColor: i === active ? color : '#e6decf' }}
            >
              <span className="label" style={{ color }}>
                {String(i + 1).padStart(2, '0')} / {String(steps.length).padStart(2, '0')}
              </span>
              <h3 className="m-0 mt-1 text-[1.35rem] font-bold leading-tight">{t(s.title, lang)}</h3>
              <p className="prose-code m-0 mt-2 text-[1.04rem] leading-relaxed">{rich(t(s.text, lang))}</p>
            </motion.div>
          </div>
        ))}
      </div>
    </div>
  )
}
