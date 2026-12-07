import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { t, type L, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

type Mode = 'CP' | 'AP'
type Flight = { id: number; path: Pt[]; color: string; label: string }

const LEFT: Pt = [230, 190]
const RIGHT: Pt = [670, 190]
const LINK: Pt[] = [[320, 190], [580, 190]]

export default function CapScene({ lang }: { lang: Lang }) {
  const [mode, setMode] = useState<Mode>('CP')
  const [partition, setPartition] = useState(false)
  const [casa, setCasa] = useState(10)
  const [paris, setParis] = useState(10)
  const [response, setResponse] = useState<{ text: string; ok: boolean } | null>(null)
  const [flights, setFlights] = useState<Flight[]>([])
  const nextId = useRef(1)
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))
  const fly = (path: Pt[], color: string, label: string) => {
    const id = nextId.current++
    setFlights((f) => [...f, { id, path, color, label }])
    later(() => setFlights((f) => f.filter((x) => x.id !== id)), 1100)
  }

  const likeCasablanca = () => {
    fly([[230, 40], [230, 158]], COLOR.blue, '+1')
    setCasa((v) => v + 1)
    if (!partition) {
      later(() => fly(LINK, COLOR.muted, 'replicate'), 400)
      later(() => setParis((v) => v + 1), 1300)
    }
    setResponse(null)
  }

  const likeParis = () => {
    if (partition && mode === 'CP') {
      fly([[670, 40], [670, 158]], COLOR.red, '+1')
      setResponse({ text: t({ fr: 'Paris : 503 — pas de quorum', en: 'Paris: 503 — no quorum' }, lang), ok: false })
      return
    }
    fly([[670, 40], [670, 158]], COLOR.blue, '+1')
    setParis((v) => v + 1)
    if (!partition) {
      later(() => fly([...LINK].reverse(), COLOR.muted, 'replicate'), 400)
      later(() => setCasa((v) => v + 1), 1300)
    }
    setResponse(null)
  }

  const readParis = () => {
    if (partition && mode === 'CP') {
      fly([[670, 40], [670, 158]], COLOR.red, 'GET likes')
      setResponse({ text: t({ fr: 'Paris : 503 Service Unavailable', en: 'Paris: 503 Service Unavailable' }, lang), ok: false })
      return
    }
    fly([[670, 40], [670, 158]], COLOR.green, 'GET likes')
    const stale = paris !== casa
    setResponse({ text: `${t({ fr: 'Paris : likes = ', en: 'Paris: likes = ' }, lang)}${paris}${stale ? ' (≠ Casablanca)' : ''}`, ok: !stale })
  }

  const cut = () => {
    setPartition(true)
    setResponse(null)
  }
  const heal = () => {
    setPartition(false)
    setResponse(null)
    // reconcile: each side sends what the other missed (for a counter, we can merge the increments)
    later(() => fly(LINK, COLOR.green, 'sync'), 100)
    later(() => fly([...LINK].reverse(), COLOR.green, 'sync'), 300)
    later(() => {
      const base = 10
      const merged = base + (casa - base) + (paris - base)
      setCasa(merged)
      setParis(merged)
    }, 1200)
  }
  const reset = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setPartition(false)
    setCasa(10)
    setParis(10)
    setResponse(null)
    setFlights([])
  }

  const diverged = casa !== paris
  const readout = partition ? (mode === 'CP' ? 'PARIS UNAVAILABLE' : diverged ? `DIVERGED ${casa} ≠ ${paris}` : 'AVAILABLE') : diverged ? 'SYNCING…' : 'CONSISTENT ✓'

  let caption: L = { fr: 'Le réseau fonctionne : chaque like est répliqué de l’autre côté. Les deux villes voient la même valeur.', en: 'The network works: every like is replicated to the other side. Both cities see the same value.' }
  if (partition && mode === 'CP')
    caption = { fr: 'Partition en mode CP : Paris est isolée et ne peut pas savoir si sa valeur est à jour. Elle refuse de répondre (503) plutôt que de risquer une réponse fausse.', en: 'Partition in CP mode: Paris is isolated and can’t know whether its value is current. It refuses to answer (503) rather than risk a wrong answer.' }
  if (partition && mode === 'AP')
    caption = { fr: 'Partition en mode AP : les deux villes continuent d’accepter des likes. Le service reste disponible, mais les valeurs divergent. Rétablis le réseau pour les réconcilier.', en: 'Partition in AP mode: both cities keep accepting likes. The service stays available, but values diverge. Heal the network to reconcile them.' }

  return (
    <Playground
      lang={lang}
      readout={readout}
      controls={
        <>
          <Button onClick={() => { reset(); setMode('CP') }} active={mode === 'CP'} variant="ghost">
            CP
          </Button>
          <Button onClick={() => { reset(); setMode('AP') }} active={mode === 'AP'} variant="ghost">
            AP
          </Button>
          <span className="ml-auto" />
          <Button onClick={likeCasablanca} variant="primary">
            ♥ Casablanca
          </Button>
          <Button onClick={likeParis} variant="primary">
            ♥ Paris
          </Button>
          <Button onClick={readParis} variant="outline">
            {t({ fr: 'Lire à Paris', en: 'Read in Paris' }, lang)}
          </Button>
          {partition ? (
            <Button onClick={heal} variant="outline">
              ⚡ {t({ fr: 'Rétablir le réseau', en: 'Heal the network' }, lang)}
            </Button>
          ) : (
            <Button onClick={cut} variant="outline">
              ✂ {t({ fr: 'Couper le réseau', en: 'Cut the network' }, lang)}
            </Button>
          )}
        </>
      }
      caption={t(caption, lang)}
    >
      <svg viewBox="0 0 900 320" className="h-auto w-full" role="img" aria-label="CAP: two datacenters">
        {/* the link between the two datacenters */}
        <line x1={LINK[0][0]} y1={190} x2={LINK[1][0]} y2={190} stroke={partition ? COLOR.line : COLOR.blue} strokeWidth={2} strokeDasharray="6 6" />
        {partition && (
          <motion.g initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
            <rect x={420} y={170} width={60} height={40} fill={COLOR.white} />
            <path d="M432 178 L468 202 M468 178 L432 202" stroke={COLOR.red} strokeWidth={4} />
            <Label x={450} y={232} size={11} color={COLOR.red} weight={600}>
              PARTITION
            </Label>
          </motion.g>
        )}
        <Label x={230} y={30} size={11} color={COLOR.muted}>
          {t({ fr: 'clients Casablanca', en: 'Casablanca clients' }, lang)}
        </Label>
        <Label x={670} y={30} size={11} color={COLOR.muted}>
          {t({ fr: 'clients Paris', en: 'Paris clients' }, lang)}
        </Label>
        <Node x={LEFT[0]} y={LEFT[1]} w={180} h={64} icon="database" title="CASABLANCA" sub={`likes = ${casa}`} status="up" active />
        <Node
          x={RIGHT[0]}
          y={RIGHT[1]}
          w={180}
          h={64}
          icon="database"
          title="PARIS"
          sub={partition && mode === 'CP' ? 'isolated · 503' : `likes = ${paris}`}
          status={partition && mode === 'CP' ? 'down' : 'up'}
          active={!(partition && mode === 'CP')}
          dimmed={partition && mode === 'CP'}
        />
        {response && (
          <g>
            <rect x={530} y={262} width={280} height={28} fill={response.ok ? COLOR.green : COLOR.red} />
            <Label x={670} y={281} size={11.5} color={COLOR.white} weight={600}>
              {response.text}
            </Label>
          </g>
        )}
        {flights.map((f) => (
          <Packet key={f.id} path={f.path} duration={0.9} color={f.color} label={f.label} />
        ))}
      </svg>
    </Playground>
  )
}
