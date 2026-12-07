import type { ReactNode } from 'react'
import { t, UI, type Lang } from '../../i18n'

/**
 * The frame around every animated scene:
 * title bar, the drawing, then controls and an explanation line.
 */
export default function Playground({
  lang,
  readout,
  children,
  controls,
  caption,
}: {
  lang: Lang
  readout?: ReactNode
  children: ReactNode
  controls?: ReactNode
  caption?: ReactNode
}) {
  return (
    <section className="my-10 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_10px_30px_-18px_rgba(27,26,46,0.35)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <span className="label flex items-center gap-2 text-blue">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-blue" />
          {t(UI.playground, lang)}
        </span>
        {readout && <span className="font-pixel text-2xl leading-none text-blue">{readout}</span>}
      </div>
      <div className="bg-[radial-gradient(#e9e1d2_1px,transparent_1px)] bg-[#fffdf8] [background-size:18px_18px] px-2 py-4 sm:px-6">{children}</div>
      {controls && <div className="flex flex-wrap items-center gap-2 border-t border-line px-4 py-3">{controls}</div>}
      {caption && <div className="border-t border-line bg-blue-soft/60 px-4 py-3 text-[0.98rem]">{caption}</div>}
    </section>
  )
}
