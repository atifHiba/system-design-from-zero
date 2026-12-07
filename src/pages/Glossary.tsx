import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router'
import { allKeyTerms } from '../content/curriculum'
import { t, UI, useLang } from '../i18n'

export default function Glossary() {
  const lang = useLang()
  const [q, setQ] = useState('')
  const terms = allKeyTerms()
    .filter((k) => (k.term + ' ' + t(k.def, lang)).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => a.term.localeCompare(b.term))

  return (
    <div className="mx-auto max-w-[960px] px-5 pt-12">
      <h1 className="m-0 text-[3.2rem] font-extrabold leading-none text-blue sm:text-[4.2rem]">{t(UI.navGlossary, lang)}</h1>
      <div className="mt-5 h-1.5 w-40 rounded-full bg-gradient-to-r from-blue to-yellow" />
      <p className="mt-5 text-[1.15rem]">{t(UI.glossaryText, lang)}</p>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t(UI.search, lang)}
        className="mt-4 w-full rounded-full border border-ink bg-white px-5 py-3 font-mono text-[0.95rem] outline-none focus:border-blue focus:shadow-[0_0_0_4px_#efecfb]"
      />
      <div className="mt-6 overflow-hidden rounded-3xl border border-line bg-white">
        <AnimatePresence initial={false}>
          {terms.map((k) => (
            <motion.div
              key={k.term + k.lesson.slug}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid gap-1 border-b border-line px-5 py-3 last:border-b-0 sm:grid-cols-[210px_1fr_auto] sm:items-baseline sm:gap-6"
            >
              <span className="font-mono text-[0.88rem] font-semibold text-blue">{k.term}</span>
              <span>{t(k.def, lang)}</span>
              <Link to={`/${lang}/learn/${k.lesson.slug}`} className="label whitespace-nowrap text-muted no-underline hover:text-blue">
                {String(k.lesson.number).padStart(2, '0')} →
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
