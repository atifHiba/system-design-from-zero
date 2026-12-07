import { useEffect, useMemo, useState } from 'react'
import { t, type L, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

type Algo = 'rr' | 'weighted' | 'least' | 'iphash'

const CLIENTS = ['A', 'B', 'C']
const CLIENT_COLOR = [COLOR.blue, '#e09400', COLOR.green]
const CLIENT_Y = [80, 180, 280]
const SERVER_Y = [80, 180, 280]
// A fixed stream of requests: who sends it, and how long it keeps the server busy (in ticks).
const PATTERN = [0, 1, 0, 2, 1, 0, 2, 0, 1, 2]
const DURATION = [4, 1, 2, 6, 1, 3, 1, 5, 2, 1]
const WEIGHTED = [0, 0, 0, 1, 2] // server 1 has weight 3
const IP_HASH = [0, 2, 1] // hash(client) -> server

const INFO: Record<Algo, { label: string; caption: L }> = {
  rr: { label: 'Round robin', caption: { fr: 'Chacun son tour : 1, 2, 3, 1, 2, 3… Simple et équitable en nombre, mais il ignore la durée des requêtes : regarde les connexions actives s’accumuler.', en: 'Each in turn: 1, 2, 3, 1, 2, 3… Simple and fair in count, but it ignores request duration: watch active connections pile up.' } },
  weighted: { label: 'Weighted', caption: { fr: 'Le serveur 1 est 3× plus puissant (weight 3) : il reçoit 3 requêtes sur 5.', en: 'Server 1 is 3× more powerful (weight 3): it gets 3 requests out of 5.' } },
  least: { label: 'Least connections', caption: { fr: 'Chaque requête va au serveur qui a le moins de connexions actives : la charge réelle reste équilibrée.', en: 'Each request goes to the server with the fewest active connections: the real load stays balanced.' } },
  iphash: { label: 'IP hash', caption: { fr: 'Le hash de l’IP du client décide : A va toujours sur S1, B sur S3, C sur S2. Utile pour garder un client au même endroit.', en: 'The hash of the client IP decides: A always goes to S1, B to S3, C to S2. Useful to keep a client in one place.' } },
}

/** Replays the request stream and returns which server got each request. */
function simulate(algo: Algo, upTo: number) {
  const assigned: number[] = []
  for (let k = 0; k <= upTo; k++) {
    const client = PATTERN[k % PATTERN.length]
    let s = 0
    if (algo === 'rr') s = k % 3
    else if (algo === 'weighted') s = WEIGHTED[k % WEIGHTED.length]
    else if (algo === 'iphash') s = IP_HASH[client]
    else {
      const active = [0, 0, 0]
      for (let j = 0; j < k; j++) if (j + DURATION[j % DURATION.length] > k) active[assigned[j]]++
      s = active.indexOf(Math.min(...active))
    }
    assigned.push(s)
  }
  return assigned
}

export default function LoadBalancingScene({ lang }: { lang: Lang }) {
  const [algo, setAlgo] = useState<Algo>('rr')
  const [tick, setTick] = useState(0)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setTick((x) => (x >= 400 ? 0 : x + 1)), 900)
    return () => clearInterval(id)
  }, [playing])

  const assigned = useMemo(() => simulate(algo, tick), [algo, tick])
  const active = [0, 1, 2].map((s) => {
    const list: number[] = []
    assigned.forEach((srv, j) => {
      if (srv === s && j + DURATION[j % DURATION.length] > tick) list.push(PATTERN[j % PATTERN.length])
    })
    return list
  })
  const totals = [0, 1, 2].map((s) => assigned.filter((x) => x === s).length)

  const client = PATTERN[tick % PATTERN.length]
  const server = assigned[tick]
  const path: Pt[] = [[160, CLIENT_Y[client]], [250, CLIENT_Y[client]], [250, 180], [305, 180], [455, 180], [520, 180], [520, SERVER_Y[server]], [590, SERVER_Y[server]]]

  const pick = (a: Algo) => {
    setAlgo(a)
    setTick(0)
  }

  return (
    <Playground
      lang={lang}
      readout={INFO[algo].label.toUpperCase()}
      controls={
        <>
          {(Object.keys(INFO) as Algo[]).map((a) => (
            <Button key={a} onClick={() => pick(a)} active={a === algo} variant="ghost">
              {INFO[a].label}
            </Button>
          ))}
          <span className="ml-auto" />
          <Button onClick={() => setPlaying((p) => !p)} variant="outline">
            {playing ? '❚❚ Pause' : '▶ Play'}
          </Button>
        </>
      }
      caption={t(INFO[algo].caption, lang)}
    >
      <svg viewBox="0 0 900 340" className="h-auto w-full" role="img" aria-label={INFO[algo].label}>
        {CLIENT_Y.map((y) => (
          <Flow key={`c${y}`} points={[[160, y], [250, y], [250, 180], [305, 180]]} />
        ))}
        {SERVER_Y.map((y, s) => (
          <Flow key={`s${y}`} points={[[455, 180], [520, 180], [520, y], [590, y]]} flowing={server === s} />
        ))}
        {CLIENTS.map((c, i) => (
          <g key={c}>
            <Node x={95} y={CLIENT_Y[i]} w={130} h={56} icon="user" title={`CLIENT ${c}`} sub={i === 0 ? 'IP .11' : i === 1 ? 'IP .27' : 'IP .42'} active={client === i} />
            <rect x={30} y={CLIENT_Y[i] - 28} width={6} height={56} fill={CLIENT_COLOR[i]} />
          </g>
        ))}
        <Node x={380} y={180} w={150} icon="balancer" title="LOAD BAL." sub={INFO[algo].label.toLowerCase()} active />
        {SERVER_Y.map((y, s) => (
          <g key={s}>
            <Node x={690} y={y} w={200} h={64} icon="server" title={`S${s + 1}${algo === 'weighted' && s === 0 ? ' ×3' : ''}`} sub={`${t({ fr: 'total', en: 'total' }, lang)} ${totals[s]}`} status="up" active={server === s} />
            {active[s].slice(0, 6).map((c, i) => (
              <rect key={i} x={716 + i * 12} y={y + 12} width={9} height={9} fill={CLIENT_COLOR[c]} />
            ))}
            <Label x={800} y={y + 4} anchor="start" size={11} color={COLOR.muted}>
              {`${active[s].length} ${t({ fr: 'actives', en: 'active' }, lang)}`}
            </Label>
          </g>
        ))}
        <Packet key={`${algo}-${tick}`} path={path} duration={0.8} color={CLIENT_COLOR[client]} label={`${CLIENTS[client]} → S${server + 1}`} />
      </svg>
    </Playground>
  )
}
