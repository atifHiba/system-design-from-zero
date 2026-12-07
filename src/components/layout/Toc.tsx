import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { t, UI, type L, type Lang } from '../../i18n'

export type TocItem = { id: string; title: L; level: 1 | 2 }

/** Right column: "On this page", with the section you are reading highlighted (scroll-spy). */
export default function Toc({ items, lang }: { items: TocItem[]; lang: Lang }) {
  const [active, setActive] = useState(items[0]?.id)

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e)
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]) setActive(visible[0].target.id)
      },
      { rootMargin: '-90px 0px -65% 0px' },
    )
    els.forEach((e) => obs.observe(e))
    return () => obs.disconnect()
  }, [items])

  return (
    <nav aria-label={t(UI.onThisPage, lang)}>
      <p className="label m-0 mb-4 text-blue">{t(UI.onThisPage, lang)}</p>
      <ul className="m-0 list-none border-l border-line p-0">
        {items.map((i) => (
          <li key={i.id} className="relative">
            {active === i.id && <motion.span layoutId="toc-active" className="absolute -left-px bottom-0 top-0 w-0.5 bg-blue" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
            <a
              href={`#${i.id}`}
              className={`block py-1.5 text-[0.95rem] leading-snug no-underline ${i.level === 2 ? 'pl-7' : 'pl-4'} ${active === i.id ? 'text-blue' : 'text-ink hover:text-blue'}`}
            >
              {i.title[lang]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
