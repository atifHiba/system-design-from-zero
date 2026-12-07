import { useEffect, useMemo, useState } from 'react'
import { motion } from 'motion/react'
import { t, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Label } from '../components/diagram/Diagram'

// The table as it is stored: rows in insertion order (not sorted).
const HEAP = ['mehdi', 'alice', 'sara', 'karim', 'fatima', 'omar', 'bilal', 'youssef', 'imane', 'chaima', 'nora', 'driss', 'rania', 'amine', 'hamza', 'lina']
// The B-tree: a root with 3 separators, and 4 sorted leaves.
const ROOT = ['driss', 'karim', 'omar']
const LEAVES = [
  ['alice', 'amine', 'bilal', 'chaima'],
  ['driss', 'fatima', 'hamza', 'imane'],
  ['karim', 'lina', 'mehdi', 'nora'],
  ['omar', 'rania', 'sara', 'youssef'],
]
const TARGETS = ['lina', 'chaima', 'youssef']
type Mode = 'scan' | 'btree'
type Step = { where: 'root' | 'leaf'; leaf?: number; i: number }

/** The comparisons a B-tree search makes, in order. */
function btreeSteps(target: string): Step[] {
  const steps: Step[] = []
  let leaf = ROOT.length
  for (let i = 0; i < ROOT.length; i++) {
    steps.push({ where: 'root', i })
    if (target < ROOT[i]) {
      leaf = i
      break
    }
  }
  const keys = LEAVES[leaf]
  for (let i = 0; i < keys.length; i++) {
    steps.push({ where: 'leaf', leaf, i })
    if (keys[i] === target) break
  }
  return steps
}

export default function IndexScene({ lang }: { lang: Lang }) {
  const [mode, setMode] = useState<Mode>('scan')
  const [target, setTarget] = useState('lina')
  const [step, setStep] = useState(-1)

  const scanTotal = HEAP.indexOf(target) + 1
  const bSteps = useMemo(() => btreeSteps(target), [target])
  const total = mode === 'scan' ? scanTotal : bSteps.length
  const done = step >= total - 1

  useEffect(() => {
    if (step < 0 || done) return
    const id = setTimeout(() => setStep((s) => s + 1), mode === 'scan' ? 260 : 520)
    return () => clearTimeout(id)
  }, [step, done, mode])

  const run = (m: Mode, tg = target) => {
    setMode(m)
    setTarget(tg)
    setStep(0)
  }
  const current = mode === 'btree' && step >= 0 ? bSteps[Math.min(step, bSteps.length - 1)] : null

  return (
    <Playground
      lang={lang}
      readout={step < 0 ? 'READY' : `${t({ fr: 'COMPARAISONS', en: 'COMPARISONS' }, lang)} ${Math.min(step + 1, total)}`}
      controls={
        <>
          <span className="label text-muted">{t({ fr: 'Chercher', en: 'Search' }, lang)}</span>
          {TARGETS.map((tg) => (
            <Button key={tg} onClick={() => run(mode, tg)} active={tg === target} variant="ghost">
              {tg}@
            </Button>
          ))}
          <span className="ml-auto" />
          <Button onClick={() => run('scan')} active={mode === 'scan' && step >= 0} variant="outline">
            ▶ Full scan
          </Button>
          <Button onClick={() => run('btree')} active={mode === 'btree' && step >= 0} variant="outline">
            ▶ B-tree
          </Button>
        </>
      }
      caption={t(
        {
          fr: `Full scan : ${scanTotal} comparaisons pour trouver ${target}. B-tree : ${bSteps.length}. Sur 16 lignes l’écart est petit ; sur 100 millions de lignes, c’est ~100 000 000 contre ~30.`,
          en: `Full scan: ${scanTotal} comparisons to find ${target}. B-tree: ${bSteps.length}. On 16 rows the gap is small; on 100 million rows, it’s ~100,000,000 versus ~30.`,
        },
        lang,
      )}
    >
      <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
        {/* the table, unsorted */}
        <div>
          <p className="label m-0 mb-2 text-muted">users · {t({ fr: 'ordre d’insertion', en: 'insertion order' }, lang)}</p>
          <div className="border border-ink bg-white font-mono text-[0.8rem]">
            {HEAP.map((name, i) => {
              const scanned = mode === 'scan' && step >= 0 && i <= step
              const found = scanned && name === target && i === step
              return (
                <motion.div
                  key={name}
                  className={`flex justify-between border-b border-line px-3 py-[3px] last:border-b-0 ${found ? 'bg-[#e6f4ef] font-semibold text-green' : scanned && i === step ? 'bg-yellow' : scanned ? 'text-muted line-through' : ''}`}
                  animate={scanned && i === step ? { x: [0, 4, 0] } : { x: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <span>{i + 1}</span>
                  <span>{name}@demo.com</span>
                </motion.div>
              )
            })}
          </div>
        </div>

        {/* the B-tree */}
        <svg viewBox="0 0 620 330" className="h-auto w-full" role="img" aria-label="B-tree index">
          <Label x={310} y={18} size={11} color={COLOR.muted}>
            {`INDEX idx_users_email (B-tree)`}
          </Label>
          {LEAVES.map((_, li) => (
            <line key={li} x1={310} y1={92} x2={80 + li * 153} y2={170} stroke={current?.where === 'leaf' && current.leaf === li ? COLOR.blue : COLOR.line} strokeWidth={current?.where === 'leaf' && current.leaf === li ? 2.5 : 1.5} />
          ))}
          {ROOT.map((k, i) => {
            const on = current?.where === 'root' && current.i === i
            const seen = mode === 'btree' && step >= 0 && bSteps.findIndex((s) => s.where === 'root' && s.i === i) <= step && bSteps.some((s) => s.where === 'root' && s.i === i)
            return (
              <g key={k}>
                <rect x={180 + i * 88} y={40} width={84} height={50} fill={on ? COLOR.yellow : seen ? COLOR.blueSoft : COLOR.white} stroke={COLOR.ink} strokeWidth={1.5} />
                <Label x={222 + i * 88} y={70} size={12.5} weight={600}>
                  {`< ${k}`}
                </Label>
              </g>
            )
          })}
          <Label x={310} y={110} size={10.5} color={COLOR.muted}>
            root
          </Label>
          {LEAVES.map((keys, li) => (
            <g key={li}>
              {keys.map((k, ki) => {
                const on = current?.where === 'leaf' && current.leaf === li && current.i === ki
                const found = on && k === target && done
                return (
                  <g key={k}>
                    <rect x={20 + li * 153} y={172 + ki * 34} width={120} height={30} fill={found ? '#e6f4ef' : on ? COLOR.yellow : COLOR.white} stroke={found ? COLOR.green : COLOR.ink} strokeWidth={found ? 2 : 1.2} />
                    <Label x={80 + li * 153} y={192 + ki * 34} size={11.5} weight={found ? 600 : 400} color={found ? COLOR.green : COLOR.ink}>
                      {k}
                    </Label>
                  </g>
                )
              })}
              <Label x={80 + li * 153} y={322} size={10} color={COLOR.muted}>
                {`leaf ${li + 1}`}
              </Label>
            </g>
          ))}
        </svg>
      </div>
    </Playground>
  )
}
