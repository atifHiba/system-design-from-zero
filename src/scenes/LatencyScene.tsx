import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { t, type L, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'

// Orders of magnitude, in nanoseconds. "human" = the same ratio if L1 took 1 second.
const ROWS: { name: L; ns: number; real: string; human: L }[] = [
  { name: { fr: 'Cache L1 du CPU', en: 'CPU L1 cache' }, ns: 1, real: '1 ns', human: { fr: '1 seconde', en: '1 second' } },
  { name: { fr: 'RAM', en: 'RAM' }, ns: 100, real: '100 ns', human: { fr: '1 min 40 s', en: '1 min 40 s' } },
  { name: { fr: 'Lecture SSD', en: 'SSD read' }, ns: 100_000, real: '100 µs', human: { fr: '1,2 jour', en: '1.2 days' } },
  { name: { fr: 'Aller-retour datacenter', en: 'Datacenter round trip' }, ns: 500_000, real: '0.5 ms', human: { fr: '5,8 jours', en: '5.8 days' } },
  { name: { fr: 'Disque dur (seek)', en: 'Hard disk seek' }, ns: 10_000_000, real: '10 ms', human: { fr: '3,8 mois', en: '3.8 months' } },
  { name: { fr: 'Europe ↔ USA', en: 'Europe ↔ USA' }, ns: 150_000_000, real: '150 ms', human: { fr: '4,8 ans', en: '4.8 years' } },
]
const MAX = Math.log10(ROWS[ROWS.length - 1].ns)

export default function LatencyScene({ lang }: { lang: Lang }) {
  const [human, setHuman] = useState(false)
  const reduce = useReducedMotion()

  return (
    <Playground
      lang={lang}
      readout={human ? (lang === 'fr' ? 'ÉCHELLE HUMAINE' : 'HUMAN SCALE') : 'LOG SCALE'}
      controls={
        <>
          <Button onClick={() => setHuman(false)} active={!human} variant="ghost">
            {t({ fr: 'Valeurs réelles', en: 'Real values' }, lang)}
          </Button>
          <Button onClick={() => setHuman(true)} active={human} variant="ghost">
            {t({ fr: 'Échelle humaine', en: 'Human scale' }, lang)}
          </Button>
        </>
      }
      caption={t(
        human
          ? { fr: 'Si lire le cache L1 prenait 1 seconde, attendre une réponse des États-Unis prendrait presque 5 ans. Voilà pourquoi on évite les allers-retours réseau.', en: 'If reading L1 cache took 1 second, waiting for an answer from the USA would take almost 5 years. That’s why we avoid network round trips.' }
          : { fr: 'Échelle logarithmique : chaque graduation vaut ×10. Le réseau longue distance est 150 millions de fois plus lent que le cache L1.', en: 'Logarithmic scale: each step is ×10. Long-distance network is 150 million times slower than L1 cache.' },
        lang,
      )}
    >
      <div className="space-y-3 px-2 py-2">
        {ROWS.map((r, i) => {
          const pct = Math.max(3, (Math.log10(r.ns) / MAX) * 100)
          return (
            <div key={r.real} className="grid grid-cols-[150px_1fr_110px] items-center gap-3 sm:grid-cols-[200px_1fr_130px]">
              <span className="text-[0.95rem]">{t(r.name, lang)}</span>
              <div className="relative h-7 border border-ink bg-white">
                <motion.div
                  key={String(human)}
                  className={`h-full ${i >= 3 ? 'bg-blue' : 'bg-[#8ea0ff]'}`}
                  initial={{ width: reduce ? `${pct}%` : 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.8, delay: i * 0.12, ease: 'easeOut' }}
                />
                {!reduce && (
                  <motion.span
                    className="absolute top-1/2 h-2 w-2 -translate-y-1/2 bg-yellow"
                    animate={{ left: ['0%', `${pct - 1.5}%`] }}
                    transition={{ duration: 0.4 + i * 0.5, repeat: Infinity, repeatDelay: 0.6, ease: 'linear' }}
                  />
                )}
              </div>
              <motion.span key={`${human}-${i}`} className="text-right font-mono text-[0.85rem] font-semibold text-blue" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 + i * 0.12 }}>
                {human ? t(r.human, lang) : r.real}
              </motion.span>
            </div>
          )
        })}
      </div>
    </Playground>
  )
}
