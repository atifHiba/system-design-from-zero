import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { t, type L, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

const SERVER_Y = [80, 180, 280]
const LB_Y = { A: 120, B: 250 }
const THRESHOLD = 3 // failed checks before removal / missed heartbeats before failover

export default function HealthSpofScene({ lang }: { lang: Lang }) {
  const [tick, setTick] = useState(0)
  const [down, setDown] = useState<boolean[]>([false, false, false])
  const [fails, setFails] = useState<number[]>([0, 0, 0])
  const [primaryDown, setPrimaryDown] = useState(false)
  const [missed, setMissed] = useState(0)

  // One tick = one health-check round (every 1.2 s here, every few seconds in real life)
  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 1200)
    return () => clearInterval(id)
  }, [])
  useEffect(() => {
    setFails((f) => f.map((n, i) => (down[i] ? Math.min(THRESHOLD, n + 1) : 0)))
    setMissed((m) => (primaryDown ? Math.min(THRESHOLD, m + 1) : 0))
  }, [tick]) // eslint-disable-line react-hooks/exhaustive-deps

  const activeLb: 'A' | 'B' | null = !primaryDown ? 'A' : missed >= THRESHOLD ? 'B' : null
  const inRotation = [0, 1, 2].filter((i) => fails[i] < THRESHOLD)
  const target = inRotation.length ? inRotation[tick % inRotation.length] : -1
  const lbY = activeLb === 'B' ? LB_Y.B : LB_Y.A
  const ok = activeLb !== null && target >= 0 && !down[target]

  const path: Pt[] =
    activeLb && target >= 0
      ? [[160, 185], [220, 185], [220, lbY], [255, lbY], [405, lbY], [470, lbY], [470, SERVER_Y[target]], [585, SERVER_Y[target]]]
      : [[160, 185], [220, 185], [220, LB_Y.A], [255, LB_Y.A]]

  const reset = () => {
    setDown([false, false, false])
    setFails([0, 0, 0])
    setPrimaryDown(false)
    setMissed(0)
  }

  let caption: L = {
    fr: 'Tout va bien : le LB principal envoie un health check à chaque serveur et répartit les requêtes. Clique sur un serveur ou sur le LB principal pour simuler une panne.',
    en: 'All good: the primary LB health-checks every server and spreads requests. Click a server or the primary LB to simulate a failure.',
  }
  if (down.some((d, i) => d && fails[i] < THRESHOLD))
    caption = { fr: 'Un serveur ne répond plus, mais le LB ne le sait pas encore : certaines requêtes échouent (502) jusqu’à 3 health checks ratés.', en: 'A server stopped answering, but the LB doesn’t know yet: some requests fail (502) until 3 health checks have failed.' }
  else if (down.some((d) => d))
    caption = { fr: 'Le serveur en panne est retiré de la rotation : plus aucune erreur. Re-clique dessus pour le réparer : il revient au prochain health check.', en: 'The failed server is out of rotation: no more errors. Click it again to repair it: it comes back at the next health check.' }
  if (primaryDown && activeLb === null)
    caption = { fr: `Le LB principal est tombé : c’est un SPOF tant que le secours n’a pas pris le relais (battement manqué ${missed}/${THRESHOLD}).`, en: `The primary LB is down: it’s a SPOF until the backup takes over (missed heartbeat ${missed}/${THRESHOLD}).` }
  if (activeLb === 'B')
    caption = { fr: 'Failover ! Le LB de secours a repris la virtual IP : le service continue. Voilà la redondance actif-passif.', en: 'Failover! The backup LB took over the virtual IP: service continues. That’s active-passive redundancy.' }

  const readout = activeLb === null ? `FAILOVER ${missed}/${THRESHOLD}` : ok ? 'SERVING ✓' : 'ERRORS'

  return (
    <Playground
      lang={lang}
      readout={readout}
      controls={
        <Button onClick={reset} variant="ghost">
          ↺ {t({ fr: 'Tout réparer', en: 'Repair all' }, lang)}
        </Button>
      }
      caption={t(caption, lang)}
    >
      <svg viewBox="0 0 900 340" className="h-auto w-full" role="img" aria-label="Health checks and failover">
        <Flow points={[[160, 185], [220, 185], [220, LB_Y.A], [255, LB_Y.A]]} flowing={activeLb === 'A'} />
        <Flow points={[[220, 185], [220, LB_Y.B], [255, LB_Y.B]]} flowing={activeLb === 'B'} />
        {SERVER_Y.map((y, i) => (
          <Flow key={y} points={[[405, lbY], [470, lbY], [470, y], [585, y]]} flowing={!!activeLb && fails[i] < THRESHOLD} />
        ))}
        <path d={`M330 ${LB_Y.A + 32} V${LB_Y.B - 32}`} stroke={COLOR.muted} strokeDasharray="2 4" strokeWidth={1.5} />
        <Label x={340} y={(LB_Y.A + LB_Y.B) / 2 + 4} anchor="start" size={10.5} color={COLOR.muted}>
          heartbeat
        </Label>

        <Node x={90} y={185} w={140} icon="user" title="USERS" sub="virtual IP" />

        <g onClick={() => setPrimaryDown((d) => !d)} style={{ cursor: 'pointer' }} role="button" aria-label="Primary load balancer">
          <rect x={250} y={LB_Y.A - 36} width={170} height={72} fill="transparent" />
          <Node x={330} y={LB_Y.A} w={150} icon="balancer" title="LB · PRIMARY" sub={primaryDown ? 'DOWN' : activeLb === 'A' ? 'active' : 'standby'} status={primaryDown ? 'down' : 'up'} active={activeLb === 'A'} dimmed={primaryDown} />
        </g>
        <Node x={330} y={LB_Y.B} w={150} icon="balancer" title="LB · BACKUP" sub={activeLb === 'B' ? 'active' : 'passive'} status="up" active={activeLb === 'B'} />

        {SERVER_Y.map((y, i) => {
          const removed = fails[i] >= THRESHOLD
          const sub = !down[i] ? 'healthy' : removed ? 'removed' : `failing ${fails[i]}/${THRESHOLD}`
          return (
            <g key={i} onClick={() => setDown((d) => d.map((v, j) => (j === i ? !v : v)))} style={{ cursor: 'pointer' }} role="button" aria-label={`Server ${i + 1}`}>
              <rect x={580} y={y - 36} width={220} height={72} fill="transparent" />
              <Node x={690} y={y} w={190} icon="server" title={`SERVER ${i + 1}`} sub={sub} status={down[i] ? 'down' : 'up'} dimmed={removed} />
            </g>
          )
        })}

        {/* health-check pings from the active LB */}
        {activeLb &&
          SERVER_Y.map((y, i) => (
            <motion.circle
              key={`${tick}-${i}`}
              r={4}
              fill={down[i] ? COLOR.red : COLOR.green}
              initial={{ cx: 470, cy: y, opacity: 1 }}
              animate={{ cx: 585, opacity: [1, 1, 0] }}
              transition={{ duration: 0.6 }}
            />
          ))}

        <Packet key={`r${tick}`} path={path} duration={0.9} color={ok ? COLOR.blue : COLOR.red} label={ok ? 'GET /' : activeLb === null ? 'timeout' : '502'} />
      </svg>
    </Playground>
  )
}
