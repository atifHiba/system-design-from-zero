import { useEffect, useMemo, useState } from 'react'
import { t, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

// Product IDs requested over time: #1 is very popular, #6-#8 are rare (like real traffic).
const SEQ = [1, 2, 1, 3, 1, 4, 2, 1, 5, 1, 2, 3, 1, 6, 2, 1, 4, 1, 2, 7, 1, 3, 2, 1, 5, 1, 2, 8, 1, 3]
const HIT_MS = 1
const MISS_MS = 40

/** Replays the requests through an LRU cache of `size` slots. */
function simulate(size: number, upTo: number) {
  let cache: number[] = [] // most recent first
  const log: { key: number; hit: boolean }[] = []
  for (let k = 0; k <= upTo; k++) {
    const key = SEQ[k % SEQ.length]
    const hit = cache.includes(key)
    cache = [key, ...cache.filter((x) => x !== key)].slice(0, size)
    log.push({ key, hit })
  }
  return { cache, log }
}

export default function CachingScene({ lang }: { lang: Lang }) {
  const [size, setSize] = useState(3)
  const [tick, setTick] = useState(0)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setTick((x) => (x >= 300 ? 0 : x + 1)), 1300)
    return () => clearInterval(id)
  }, [playing])

  const { cache, log } = useMemo(() => simulate(size, tick), [size, tick])
  const last = log[log.length - 1]
  const hits = log.filter((l) => l.hit).length
  const ratio = Math.round((hits / log.length) * 100)
  const avg = Math.round((hits * HIT_MS + (log.length - hits) * MISS_MS) / log.length)

  const toCache: Pt[] = [[175, 230], [260, 230], [260, 95], [320, 95]]
  const missPath: Pt[] = [...toCache, [640, 95], [700, 95], [700, 230], [740, 230]]
  const path = last.hit ? [...toCache, ...[...toCache].reverse().slice(1)] : [...missPath, ...[...missPath].reverse().slice(1)]

  return (
    <Playground
      lang={lang}
      readout={`HIT RATIO ${ratio}%`}
      controls={
        <>
          <span className="label text-muted">{t({ fr: 'Taille du cache', en: 'Cache size' }, lang)}</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <Button
              key={n}
              onClick={() => {
                setSize(n)
                setTick(0)
              }}
              active={n === size}
              variant="ghost"
            >
              {n}
            </Button>
          ))}
          <span className="ml-auto" />
          <Button onClick={() => setPlaying((p) => !p)} variant="outline">
            {playing ? '❚❚ Pause' : '▶ Play'}
          </Button>
        </>
      }
      caption={
        <span>
          {t({ fr: 'Latence moyenne :', en: 'Average latency:' }, lang)} <strong className="font-mono text-blue">{avg} ms</strong> · hit = {HIT_MS} ms · miss = {MISS_MS} ms ·{' '}
          {t({ fr: 'requêtes :', en: 'requests:' }, lang)} {log.length}
        </span>
      }
    >
      <svg viewBox="0 0 900 330" className="h-auto w-full" role="img" aria-label="Cache-aside with LRU">
        <Flow points={toCache} flowing />
        <Flow points={[[640, 95], [700, 95], [700, 230], [740, 230]]} flowing={!last.hit} />
        <Node x={105} y={230} w={140} icon="server" title="APP" sub="cache-aside" active />

        {/* the cache with its slots, most recent on the left */}
        <rect x={324} y={39} width={320} height={120} fill={COLOR.ink} />
        <rect x={320} y={35} width={320} height={120} fill={COLOR.white} stroke={COLOR.ink} strokeWidth={1.5} />
        <Label x={336} y={58} anchor="start" weight={600}>
          CACHE · RAM
        </Label>
        <Label x={624} y={58} anchor="end" size={11} color={COLOR.muted}>
          {`LRU · ${size} slot${size > 1 ? 's' : ''}`}
        </Label>
        {Array.from({ length: 5 }, (_, i) => {
          const key = cache[i]
          const enabled = i < size
          const fresh = i === 0 && key === last.key
          return (
            <g key={i} opacity={enabled ? 1 : 0.2}>
              <rect x={336 + i * 60} y={74} width={52} height={52} fill={fresh ? (last.hit ? '#e6f4ef' : COLOR.blueSoft) : COLOR.white} stroke={fresh ? (last.hit ? COLOR.green : COLOR.blue) : COLOR.line} strokeWidth={fresh ? 2 : 1} />
              <Label x={362 + i * 60} y={106} size={15} weight={600} color={key ? COLOR.ink : COLOR.line}>
                {key ? `#${key}` : '—'}
              </Label>
            </g>
          )
        })}
        <Label x={336} y={144} anchor="start" size={10.5} color={COLOR.muted}>
          {t({ fr: '← plus récent', en: '← most recent' }, lang)}
        </Label>
        <Label x={624} y={144} anchor="end" size={10.5} color={COLOR.muted}>
          {t({ fr: 'évincé en premier →', en: 'evicted first →' }, lang)}
        </Label>

        <Node x={810} y={230} w={140} icon="database" title="DATABASE" sub={`~${MISS_MS} ms`} active={!last.hit} />

        {/* recent requests */}
        {log.slice(-8).map((l, i, arr) => (
          <g key={log.length - arr.length + i}>
            <rect x={330 + i * 52} y={262} width={46} height={38} fill={l.hit ? '#e6f4ef' : '#fbece7'} stroke={l.hit ? COLOR.green : COLOR.red} />
            <Label x={353 + i * 52} y={279} size={12} weight={600}>
              {`#${l.key}`}
            </Label>
            <Label x={353 + i * 52} y={293} size={9.5} color={l.hit ? COLOR.green : COLOR.red}>
              {l.hit ? 'HIT' : 'MISS'}
            </Label>
          </g>
        ))}

        <Packet key={`${size}-${tick}`} path={path} duration={last.hit ? 0.8 : 1.15} color={last.hit ? COLOR.green : COLOR.blue} label={`#${last.key} ${last.hit ? 'HIT' : 'MISS'}`} />
      </svg>
    </Playground>
  )
}
