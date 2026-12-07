import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { t, type Lang, type L } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Label } from '../components/diagram/Diagram'

const TOTAL = 45
const PHASES: { from: number; to: number; title: L; color: string; items: L[] }[] = [
  {
    from: 0,
    to: 10,
    title: { fr: 'Exigences', en: 'Requirements' },
    color: COLOR.blue,
    items: [
      { fr: 'Lister les fonctionnalités (fonctionnel)', en: 'List the features (functional)' },
      { fr: 'Échelle, latence, disponibilité (non fonctionnel)', en: 'Scale, latency, availability (non-functional)' },
      { fr: 'Lecture ou écriture dominante ?', en: 'Read- or write-heavy?' },
      { fr: 'Estimer req/s et stockage', en: 'Estimate req/s and storage' },
      { fr: 'Fixer ce qui est hors périmètre', en: 'Set what is out of scope' },
    ],
  },
  {
    from: 10,
    to: 25,
    title: { fr: 'Haut niveau', en: 'High level' },
    color: COLOR.green,
    items: [
      { fr: 'Définir les APIs principales', en: 'Define the main APIs' },
      { fr: 'Modèle de données (tables, clés)', en: 'Data model (tables, keys)' },
      { fr: 'Schéma client → LB → serveurs → base', en: 'Diagram client → LB → servers → DB' },
      { fr: 'Suivre une requête de bout en bout', en: 'Walk one request end to end' },
    ],
  },
  {
    from: 25,
    to: 40,
    title: { fr: 'Approfondir', en: 'Deep dive' },
    color: '#c98a1e',
    items: [
      { fr: 'Choisir 1–2 parties difficiles', en: 'Pick 1–2 hard parts' },
      { fr: 'Cache, sharding, réplication, queue…', en: 'Cache, sharding, replication, queue…' },
      { fr: 'Dire le trade-off de chaque choix', en: 'State the trade-off of each choice' },
      { fr: 'Vérifier avec l’estimation', en: 'Check against the estimate' },
    ],
  },
  {
    from: 40,
    to: 45,
    title: { fr: 'Conclure', en: 'Wrap up' },
    color: COLOR.red,
    items: [
      { fr: 'Points de défaillance (SPOF)', en: 'Failure points (SPOF)' },
      { fr: 'Monitoring et alertes', en: 'Monitoring and alerts' },
      { fr: 'Et à ×10 utilisateurs ?', en: 'And at ×10 users?' },
    ],
  },
]

const X0 = 40
const W = 820
const xOf = (min: number) => X0 + (min / TOTAL) * W

export default function MethodScene({ lang }: { lang: Lang }) {
  const [minute, setMinute] = useState(0)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    if (!playing) return
    const id = window.setInterval(() => setMinute((m) => (m >= TOTAL ? 0 : m + 0.5)), 200)
    return () => window.clearInterval(id)
  }, [playing])

  const idx = Math.max(0, PHASES.findIndex((p) => minute >= p.from && minute < p.to))
  const phase = minute >= TOTAL ? PHASES[3] : PHASES[idx]
  const progress = Math.min(1, (minute - phase.from) / (phase.to - phase.from))
  const checked = Math.floor(progress * phase.items.length + 0.001)

  return (
    <Playground
      lang={lang}
      readout={`MIN ${String(Math.floor(minute)).padStart(2, '0')} / ${TOTAL}`}
      controls={
        <>
          {PHASES.map((p, k) => (
            <Button key={k} onClick={() => { setMinute(p.from); setPlaying(false) }} active={p === phase} variant="ghost">
              {k + 1} · {t(p.title, lang)}
            </Button>
          ))}
          <span className="ml-auto" />
          <Button onClick={() => setPlaying((x) => !x)} variant="outline">
            {playing ? '❚❚ Pause' : '▶ Play'}
          </Button>
        </>
      }
      caption={
        <span>
          {t({ fr: 'Environ 45 minutes : ', en: 'About 45 minutes: ' }, lang)}
          <strong className="font-mono text-blue">10 + 15 + 15 + 5</strong>
          {t({ fr: '. La moitié du temps va à comprendre et à poser un design simple qui marche.', en: '. Half the time goes to understanding and laying down a simple design that works.' }, lang)}
        </span>
      }
    >
      <svg viewBox="0 0 900 120" className="h-auto w-full" role="img" aria-label="45-minute timeline">
        {PHASES.map((p, k) => (
          <g key={k} style={{ cursor: 'pointer' }} onClick={() => { setMinute(p.from); setPlaying(false) }}>
            <rect x={xOf(p.from)} y={30} width={xOf(p.to) - xOf(p.from) - 3} height={42} fill={p === phase ? p.color : COLOR.white} stroke={p.color} strokeWidth={1.5} />
            <Label x={(xOf(p.from) + xOf(p.to)) / 2} y={56} size={p.to - p.from < 8 ? 10 : 12.5} weight={600} color={p === phase ? COLOR.white : p.color}>
              {p.to - p.from < 8 ? `${k + 1}` : `${k + 1} · ${t(p.title, lang)}`}
            </Label>
            <Label x={xOf(p.from)} y={92} size={10.5} color={COLOR.muted} anchor="start">
              {`${p.from}′`}
            </Label>
          </g>
        ))}
        <Label x={xOf(TOTAL)} y={92} size={10.5} color={COLOR.muted} anchor="end">
          45′
        </Label>
        <motion.g animate={{ x: xOf(Math.min(minute, TOTAL)) }} transition={{ duration: 0.2, ease: 'linear' }}>
          <rect x={-1.5} y={18} width={3} height={66} fill={COLOR.ink} />
          <rect x={-7} y={12} width={14} height={8} fill={COLOR.ink} />
        </motion.g>
      </svg>

      <AnimatePresence mode="wait">
        <motion.div key={phase.from} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="mx-2 mt-2 border border-line bg-white p-4" style={{ boxShadow: `4px 4px 0 ${phase.color}` }}>
          <div className="mb-3 flex items-baseline justify-between">
            <span className="font-pixel text-3xl leading-none" style={{ color: phase.color }}>
              {PHASES.indexOf(phase) + 1} · {t(phase.title, lang)}
            </span>
            <span className="label text-muted">
              {phase.from}′ → {phase.to}′
            </span>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2">
            {phase.items.map((it, k) => (
              <li key={k} className="flex items-center gap-2 font-mono text-[0.85rem]">
                <motion.span
                  animate={{ backgroundColor: k < checked ? phase.color : '#ffffff' }}
                  className="inline-flex h-5 w-5 shrink-0 items-center justify-center border text-[0.7rem] text-white"
                  style={{ borderColor: phase.color }}
                >
                  {k < checked ? '✓' : ''}
                </motion.span>
                <span className={k < checked ? 'text-ink' : 'text-muted'}>{t(it, lang)}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      </AnimatePresence>
    </Playground>
  )
}
