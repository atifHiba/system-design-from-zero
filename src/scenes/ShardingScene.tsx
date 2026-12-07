import { useMemo, useState } from 'react'
import { LayoutGroup, motion } from 'motion/react'
import { t, type L, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR } from '../components/diagram/Diagram'

type Strategy = 'range' | 'hash' | 'consistent'

// 24 users. Many names start with M or S: real data is rarely evenly spread.
const USERS = ['Adam', 'Bilal', 'Driss', 'Hamza', 'Imane', 'Karim', 'Lina', 'Malak', 'Mehdi', 'Meryem', 'Mohamed', 'Mouad', 'Nora', 'Omar', 'Salma', 'Samir', 'Sara', 'Soufiane', 'Tarik', 'Walid', 'Yasmine', 'Yassine', 'Zineb', 'Zakaria']

const RANGES: Record<number, string[]> = { 3: ['A', 'I', 'S'], 4: ['A', 'H', 'N', 'T'] } // first letter of each range
const RING = [30, 150, 270, 210] // position of shard 1, 2, 3, 4 on a 360° ring (shard 4 lands between 2 and 3)

/** A small deterministic hash of a name. */
function hash(name: string) {
  let h = 7
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 100_003
  return h
}

function shardOf(name: string, strategy: Strategy, n: number) {
  if (strategy === 'range') {
    const starts = RANGES[n]
    let s = 0
    starts.forEach((letter, i) => {
      if (name[0] >= letter) s = i
    })
    return s
  }
  if (strategy === 'hash') return hash(name) % n
  // consistent hashing: first shard clockwise from the key's position
  const pos = hash(name) % 360
  const ring = RING.slice(0, n)
    .map((p, id) => ({ p, id }))
    .sort((a, b) => a.p - b.p)
  const next = ring.find((r) => r.p >= pos) ?? ring[0]
  return next.id
}

const INFO: Record<Strategy, { label: string; caption: L }> = {
  range: { label: 'Range', caption: { fr: 'Par plage de lettres : simple, mais les shards ne sont pas égaux (beaucoup de noms en M et en S). C’est un hot spot.', en: 'By letter range: simple, but shards are uneven (many names start with M and S). That’s a hot spot.' } },
  hash: { label: 'Hash % N', caption: { fr: '`hash(nom) % N` répartit bien. Mais ajoute un 4e shard : presque tous les utilisateurs changent de place !', en: '`hash(name) % N` spreads evenly. But add a 4th shard: almost every user moves!' } },
  consistent: { label: 'Consistent hashing', caption: { fr: 'Les clés et les shards sont sur un anneau. Ajouter un shard ne vole que les clés juste avant lui : peu de déplacements.', en: 'Keys and shards sit on a ring. Adding a shard only takes the keys right before it: few moves.' } },
}

export default function ShardingScene({ lang }: { lang: Lang }) {
  const [strategy, setStrategy] = useState<Strategy>('hash')
  const [n, setN] = useState(3)
  const [prev, setPrev] = useState<Record<string, number> | null>(null)

  const assign = useMemo(() => Object.fromEntries(USERS.map((u) => [u, shardOf(u, strategy, n)])), [strategy, n])
  const moved = prev ? USERS.filter((u) => prev[u] !== assign[u]) : []

  const changeN = (next: number) => {
    setPrev(assign)
    setN(next)
  }
  const pick = (s: Strategy) => {
    setStrategy(s)
    setN(3)
    setPrev(null)
  }

  return (
    <Playground
      lang={lang}
      readout={prev ? `MOVED ${moved.length}/${USERS.length}` : `${n} SHARDS`}
      controls={
        <>
          {(Object.keys(INFO) as Strategy[]).map((s) => (
            <Button key={s} onClick={() => pick(s)} active={s === strategy} variant="ghost">
              {INFO[s].label}
            </Button>
          ))}
          <span className="ml-auto" />
          <Button onClick={() => changeN(n === 3 ? 4 : 3)} variant="primary">
            {n === 3 ? t({ fr: '+ ajouter un shard', en: '+ add a shard' }, lang) : t({ fr: '− retirer le shard 4', en: '− remove shard 4' }, lang)}
          </Button>
        </>
      }
      caption={
        <span className="prose-code">
          {t(INFO[strategy].caption, lang)}
          {prev && ` ${t({ fr: `→ ${moved.length} utilisateurs sur 24 ont dû être déplacés.`, en: `→ ${moved.length} users out of 24 had to be moved.` }, lang)}`}
        </span>
      }
    >
      <div className="flex gap-4">
        <LayoutGroup>
          <div className="grid flex-1 gap-3" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
            {Array.from({ length: n }, (_, s) => {
              const list = USERS.filter((u) => assign[u] === s)
              return (
                <motion.div layout key={s} className="border border-ink bg-white">
                  <div className="flex items-center justify-between border-b border-line bg-blue-soft px-3 py-2">
                    <span className="label text-blue">Shard {s + 1}</span>
                    <span className="font-pixel text-xl leading-none text-blue">{list.length}</span>
                  </div>
                  {strategy === 'range' && (
                    <p className="label m-0 px-3 pt-2 text-[0.6rem] text-muted">
                      {RANGES[n][s]}–{RANGES[n][s + 1] ? String.fromCharCode(RANGES[n][s + 1].charCodeAt(0) - 1) : 'Z'}
                    </p>
                  )}
                  <div className="flex min-h-[120px] flex-wrap content-start gap-1.5 p-3">
                    {list.map((u) => (
                      <motion.span
                        layout
                        layoutId={u}
                        key={u}
                        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                        className={`border px-2 py-0.5 font-mono text-[0.72rem] ${moved.includes(u) ? 'border-ink bg-yellow' : 'border-line bg-white'}`}
                      >
                        {u}
                      </motion.span>
                    ))}
                  </div>
                  <div className="h-1.5 bg-line">
                    <motion.div className="h-full" style={{ background: list.length > 24 / n + 2 ? COLOR.red : COLOR.blue }} animate={{ width: `${(list.length / USERS.length) * 100}%` }} />
                  </div>
                </motion.div>
              )
            })}
          </div>
        </LayoutGroup>

        {strategy === 'consistent' && (
          <svg viewBox="-110 -110 220 220" className="hidden w-[190px] shrink-0 md:block" role="img" aria-label="Hash ring">
            <circle r={80} fill="none" stroke={COLOR.ink} strokeWidth={1.5} />
            {USERS.map((u) => {
              const a = ((hash(u) % 360) - 90) * (Math.PI / 180)
              return <circle key={u} cx={80 * Math.cos(a)} cy={80 * Math.sin(a)} r={3} fill={moved.includes(u) ? COLOR.yellow : COLOR.muted} />
            })}
            {RING.slice(0, n).map((p, i) => {
              const a = (p - 90) * (Math.PI / 180)
              return (
                <g key={p}>
                  <rect x={80 * Math.cos(a) - 9} y={80 * Math.sin(a) - 9} width={18} height={18} fill={COLOR.blue} />
                  <text x={98 * Math.cos(a)} y={98 * Math.sin(a) + 4} textAnchor="middle" fontSize={11} fontFamily="JetBrains Mono, monospace" fill={COLOR.blue}>
                    {`S${i + 1}`}
                  </text>
                </g>
              )
            })}
          </svg>
        )}
      </div>
    </Playground>
  )
}
