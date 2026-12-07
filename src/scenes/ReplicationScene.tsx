import { useEffect, useRef, useState } from 'react'
import { t, type L, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

type Mode = 'async' | 'sync'
type Flight = { id: number; path: Pt[]; duration: number; color: string; label: string }

const TO_PRIMARY: Pt[] = [[165, 170], [315, 170]]
const TO_R: Pt[][] = [
  [[485, 170], [560, 170], [560, 90], [640, 90]],
  [[485, 170], [560, 170], [560, 250], [640, 250]],
]
const READ_R1: Pt[] = [[100, 138], [100, 30], [730, 30], [730, 58]]
const LAG = [2500, 3600] // async replication lag of each replica, in ms
const SYNC_ACK = 900

export default function ReplicationScene({ lang }: { lang: Lang }) {
  const [mode, setMode] = useState<Mode>('async')
  const [primary, setPrimary] = useState(5)
  const [replicas, setReplicas] = useState([5, 5])
  const [waiting, setWaiting] = useState(false)
  const [primaryDown, setPrimaryDown] = useState(false)
  const [promoted, setPromoted] = useState(false)
  const [lost, setLost] = useState(0)
  const [lastRead, setLastRead] = useState<{ value: number; stale: boolean } | null>(null)
  const [writeMs, setWriteMs] = useState<number | null>(null)
  const [flights, setFlights] = useState<Flight[]>([])
  const timers = useRef<number[]>([])
  const nextId = useRef(1)

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const fly = (path: Pt[], duration: number, color: string, label: string) => {
    const id = nextId.current++
    setFlights((f) => [...f, { id, path, duration, color, label }])
    later(() => setFlights((f) => f.filter((x) => x.id !== id)), duration * 1000 + 200)
  }

  const write = () => {
    if (primaryDown && !promoted) return
    if (promoted) {
      // after failover, replica 1 is the new primary
      setReplicas((r) => [r[0] + 1, r[1]])
      fly([[165, 170], [230, 170], [230, 90], [640, 90]], 0.9, COLOR.blue, '+1 like')
      return
    }
    fly(TO_PRIMARY, 0.7, COLOR.blue, '+1 like')
    if (mode === 'async') {
      setPrimary((p) => p + 1)
      setWriteMs(5)
      TO_R.forEach((path, i) => {
        later(() => fly(path, LAG[i] / 1000, COLOR.muted, 'WAL'), 600)
        later(() => setReplicas((r) => r.map((v, j) => (j === i ? v + 1 : v))), 600 + LAG[i])
      })
    } else {
      setWaiting(true)
      setWriteMs(SYNC_ACK)
      TO_R.forEach((path) => later(() => fly(path, SYNC_ACK / 1000 - 0.2, COLOR.muted, 'WAL'), 600))
      later(() => {
        setPrimary((p) => p + 1)
        setReplicas((r) => r.map((v) => v + 1))
        setWaiting(false)
      }, 600 + SYNC_ACK)
    }
  }

  const read = () => {
    const value = replicas[0]
    setLastRead({ value, stale: !promoted && !primaryDown && value < primary })
    fly(READ_R1, 0.7, COLOR.green, 'SELECT likes')
    later(() => fly([...READ_R1].reverse(), 0.7, COLOR.green, `likes = ${value}`), 750)
  }

  const kill = () => {
    if (primaryDown) return
    setPrimaryDown(true)
    later(() => {
      setPromoted(true)
      setReplicas((r) => {
        setLost(Math.max(0, primary - r[0]))
        return r
      })
    }, 1200)
  }

  const reset = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setPrimary(5)
    setReplicas([5, 5])
    setWaiting(false)
    setPrimaryDown(false)
    setPromoted(false)
    setLost(0)
    setLastRead(null)
    setWriteMs(null)
    setFlights([])
  }

  let caption: L =
    mode === 'async'
      ? { fr: 'Asynchrone : le primary répond tout de suite, les replicas suivent avec un peu de retard (replication lag). Lis la replica 1 juste après un like.', en: 'Async: the primary answers at once, replicas follow a bit later (replication lag). Read replica 1 right after a like.' }
      : { fr: 'Synchrone : l’écriture attend que les replicas confirment. Plus lent, mais les replicas sont toujours à jour.', en: 'Sync: the write waits for replicas to confirm. Slower, but replicas are always up to date.' }
  if (lastRead?.stale) caption = { fr: `Lecture périmée ! La replica 1 répond ${lastRead.value} alors que le primary a ${primary}. C’est le replication lag.`, en: `Stale read! Replica 1 answers ${lastRead.value} while the primary has ${primary}. That’s replication lag.` }
  if (primaryDown && !promoted) caption = { fr: 'Le primary est tombé… failover en cours.', en: 'The primary is down… failover in progress.' }
  if (promoted)
    caption =
      lost > 0
        ? { fr: `Replica 1 promue nouveau primary. ⚠ ${lost} like(s) perdu(s) : ils n’avaient pas encore été répliqués (mode asynchrone).`, en: `Replica 1 promoted to new primary. ⚠ ${lost} like(s) lost: they weren’t replicated yet (async mode).` }
        : { fr: 'Replica 1 promue nouveau primary, sans perte de données. Les écritures vont maintenant vers elle.', en: 'Replica 1 promoted to new primary, with no data loss. Writes now go to it.' }

  const lag = !promoted && !primaryDown ? Math.max(primary - replicas[0], primary - replicas[1]) : 0

  return (
    <Playground
      lang={lang}
      readout={promoted ? 'FAILOVER ✓' : waiting ? 'WAITING ACK…' : lag > 0 ? `LAG ${lag}` : 'IN SYNC ✓'}
      controls={
        <>
          <Button onClick={() => { reset(); setMode('async') }} active={mode === 'async'} variant="ghost">
            Async
          </Button>
          <Button onClick={() => { reset(); setMode('sync') }} active={mode === 'sync'} variant="ghost">
            Sync
          </Button>
          <span className="ml-auto" />
          <Button onClick={write} variant="primary">
            ♥ {t({ fr: '+1 like (écriture)', en: '+1 like (write)' }, lang)}
          </Button>
          <Button onClick={read} variant="outline">
            {t({ fr: 'Lire la replica 1', en: 'Read replica 1' }, lang)}
          </Button>
          <Button onClick={kill} variant="outline">
            ✕ {t({ fr: 'Tuer le primary', en: 'Kill primary' }, lang)}
          </Button>
          <Button onClick={reset} variant="ghost">
            ↺
          </Button>
        </>
      }
      caption={t(caption, lang)}
    >
      <svg viewBox="0 0 900 320" className="h-auto w-full" role="img" aria-label="Primary-replica replication">
        <Flow points={TO_PRIMARY} flowing={!primaryDown} />
        {TO_R.map((p, i) => (
          <Flow key={i} points={p} flowing={!primaryDown && replicas[i] < primary} />
        ))}
        <Flow points={READ_R1} />
        <Node x={100} y={170} w={130} icon="client" title="APP" sub={writeMs !== null ? `write ${writeMs} ms` : 'client'} />
        <Node x={400} y={170} w={170} icon="database" title="PRIMARY" sub={primaryDown ? 'DOWN' : `likes = ${primary}`} status={primaryDown ? 'down' : 'up'} active={!primaryDown} dimmed={primaryDown} />
        {replicas.map((v, i) => (
          <Node
            key={i}
            x={730}
            y={i === 0 ? 90 : 250}
            w={180}
            icon="database"
            title={promoted && i === 0 ? 'NEW PRIMARY' : `REPLICA ${i + 1}`}
            sub={`likes = ${v}${!promoted && !primaryDown && v < primary ? ' (lag)' : ''}`}
            status="up"
            active={promoted && i === 0}
          />
        ))}
        {lastRead && (
          <g>
            <rect x={500} y={12} width={150} height={24} fill={lastRead.stale ? COLOR.red : COLOR.green} />
            <Label x={575} y={28} size={11.5} color={COLOR.white} weight={600}>
              {`read → ${lastRead.value}${lastRead.stale ? ' STALE' : ' ✓'}`}
            </Label>
          </g>
        )}
        {flights.map((f) => (
          <Packet key={f.id} path={f.path} duration={f.duration} color={f.color} label={f.label} />
        ))}
      </svg>
    </Playground>
  )
}
