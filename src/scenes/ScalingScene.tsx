import { useState } from 'react'
import { motion } from 'motion/react'
import { t, type L, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Glyph, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

type Mode = 'vertical' | 'horizontal'

// The slider moves between these traffic levels.
const USERS = [1_000, 10_000, 50_000, 100_000, 250_000]

// Vertical: one machine, upgraded at each level. The last level is the biggest machine that exists.
const TIERS = [
  { spec: '2 vCPU · 4 GB', capacity: 4_000 },
  { spec: '8 vCPU · 32 GB', capacity: 20_000 },
  { spec: '32 vCPU · 128 GB', capacity: 70_000 },
  { spec: '64 vCPU · 256 GB', capacity: 120_000 },
  { spec: '64 vCPU · 256 GB · MAX', capacity: 120_000 },
]

// Horizontal: identical small servers, each one handles 50,000 users.
const SERVER_CAPACITY = 50_000

const TXT: Record<string, L> = {
  users: { fr: 'Utilisateurs', en: 'Users' },
  vertical: { fr: '↑ Vertical', en: '↑ Vertical' },
  horizontal: { fr: '→ Horizontal', en: '→ Horizontal' },
  limit: { fr: 'LIMITE MATÉRIELLE', en: 'HARDWARE LIMIT' },
  vOk: {
    fr: 'Scale up : à chaque palier, on remplace la machine par une plus puissante (plus de CPU, plus de RAM).',
    en: 'Scale up: at each level, we replace the machine with a more powerful one (more CPU, more RAM).',
  },
  vMax: {
    fr: '⚠ Surcharge : la plus grosse machine ne suffit plus, et si elle tombe, tout tombe (pas de redondance).',
    en: '⚠ Overloaded: the biggest machine is not enough anymore, and if it fails, everything fails (no redundancy).',
  },
  hOk: {
    fr: 'Scale out : on ajoute des serveurs identiques. Clique sur un serveur pour simuler une panne.',
    en: 'Scale out: we add identical servers. Click a server to simulate a failure.',
  },
  hDown: {
    fr: 'Un serveur est tombé : le load balancer envoie le trafic aux autres. C’est la fault tolerance. (Re-clique pour le réparer.)',
    en: 'A server is down: the load balancer sends traffic to the others. That’s fault tolerance. (Click again to repair it.)',
  },
  hAll: { fr: 'Tous les serveurs sont tombés : plus aucune réponse.', en: 'All servers are down: no more responses.' },
}

function LoadBar({ x, y, w, load }: { x: number; y: number; w: number; load: number }) {
  const over = load > 1
  return (
    <g>
      <rect x={x} y={y} width={w} height={10} fill={COLOR.white} stroke={COLOR.ink} strokeWidth={1} />
      <motion.rect
        x={x + 1}
        y={y + 1}
        height={8}
        fill={over ? COLOR.red : load > 0.8 ? COLOR.yellow : COLOR.blue}
        initial={false}
        animate={{ width: Math.max(0, (w - 2) * Math.min(1, load)) }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
      />
      <Label x={x + w + 8} y={y + 9} anchor="start" size={11} color={over ? COLOR.red : COLOR.muted} weight={over ? 600 : 400}>
        {`${Math.round(load * 100)}%`}
      </Label>
    </g>
  )
}

export default function ScalingScene({ lang }: { lang: Lang }) {
  const [mode, setMode] = useState<Mode>('vertical')
  const [level, setLevel] = useState(1)
  const [down, setDown] = useState<number[]>([])

  const users = USERS[level]
  const fmt = (n: number) => n.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US')
  const userCount = level + 1 // how many user icons we draw
  const userY = (i: number) => 170 - (userCount - 1) * 30 + i * 60

  // ---- vertical ----
  const tier = TIERS[level]
  const vLoad = users / tier.capacity
  const w = 160 + level * 28
  const h = 60 + level * 22
  const vCenter: Pt = [570, 300 - h / 2]

  // ---- horizontal ----
  const servers = Math.min(6, Math.max(2, Math.ceil(users / (SERVER_CAPACITY * 0.8))))
  const alive = Array.from({ length: servers }, (_, k) => k).filter((k) => !down.includes(k))
  const hLoad = alive.length ? users / (alive.length * SERVER_CAPACITY) : 0
  const sY = (k: number) => 170 - (servers - 1) * 27 + k * 54
  const lb: Pt = [330, 170]
  const toggle = (k: number) => setDown((d) => (d.includes(k) ? d.filter((x) => x !== k) : [...d, k]))

  const caption =
    mode === 'vertical' ? (vLoad > 1 ? TXT.vMax : TXT.vOk) : alive.length === 0 ? TXT.hAll : down.length ? TXT.hDown : TXT.hOk
  const readout =
    mode === 'vertical' ? `LOAD ${Math.round(vLoad * 100)}%` : `${alive.length}/${servers} SERVERS · ${Math.round(hLoad * 100)}%`
  const key = `${mode}-${level}-${servers}-${down.join('.')}`

  return (
    <Playground
      lang={lang}
      readout={readout}
      controls={
        <>
          <Button onClick={() => setMode('vertical')} active={mode === 'vertical'} variant="ghost">
            {t(TXT.vertical, lang)}
          </Button>
          <Button onClick={() => setMode('horizontal')} active={mode === 'horizontal'} variant="ghost">
            {t(TXT.horizontal, lang)}
          </Button>
          <label className="ml-auto flex items-center gap-3">
            <span className="label text-muted">{t(TXT.users, lang)}</span>
            <input
              type="range"
              min={0}
              max={USERS.length - 1}
              step={1}
              value={level}
              onChange={(e) => {
                setLevel(Number(e.target.value))
                setDown([])
              }}
              className="w-36 accent-[#5b4bdb]"
            />
            <span className="w-20 font-mono text-[0.85rem] font-semibold text-blue">{fmt(users)}</span>
          </label>
        </>
      }
      caption={t(caption, lang)}
    >
      <svg viewBox="0 0 900 340" className="h-auto w-full" role="img" aria-label={`${mode} scaling`}>
        {/* users */}
        {Array.from({ length: userCount }, (_, i) => (
          <Glyph key={i} name="user" x={76} y={userY(i) - 12} color={COLOR.ink} />
        ))}
        <Label x={88} y={330} size={11} color={COLOR.muted}>
          {`${fmt(users)} ${t(TXT.users, lang).toLowerCase()}`}
        </Label>

        {mode === 'vertical' ? (
          <g>
            <line x1={420} x2={720} y1={300 - 148 - 10} y2={300 - 148 - 10} stroke={COLOR.red} strokeWidth={1.5} strokeDasharray="6 5" opacity={level >= 3 ? 1 : 0.25} />
            <Label x={570} y={300 - 148 - 18} size={11} color={COLOR.red} weight={600}>
              {t(TXT.limit, lang)}
            </Label>
            <motion.g key={level} initial={{ scale: 0.92, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 18 }}>
              <Node x={vCenter[0]} y={vCenter[1]} w={w} h={h} icon="server" title="SERVER" sub={tier.spec} status={vLoad > 1 ? 'down' : 'up'} active={vLoad <= 1} />
            </motion.g>
            <LoadBar x={490} y={318} w={160} load={vLoad} />
            {Array.from({ length: userCount }, (_, i) => (
              <Packet
                key={`${key}-${i}`}
                path={[[110, userY(i)], [570 - w / 2 - 10, vCenter[1]]]}
                delay={i * 0.3}
                duration={1.4}
                repeat
                repeatDelay={0.3}
                color={vLoad > 1 ? COLOR.red : COLOR.blue}
              />
            ))}
          </g>
        ) : (
          <g>
            {Array.from({ length: servers }, (_, k) => (
              <Flow key={`f${k}`} points={[[405, lb[1]], [460, lb[1]], [460, sY(k)], [545, sY(k)]]} flowing={!down.includes(k)} />
            ))}
            <Node x={lb[0]} y={lb[1]} w={150} icon="balancer" title="LOAD BAL." sub="round robin" active />
            {Array.from({ length: servers }, (_, k) => (
              <motion.g
                key={k}
                onClick={() => toggle(k)}
                style={{ cursor: 'pointer' }}
                role="button"
                aria-label={`Server ${k + 1}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                whileHover={{ x: 3 }}
              >
                <rect x={545} y={sY(k) - 22} width={330} height={44} fill="transparent" />
                <Node x={620} y={sY(k)} w={150} h={42} icon="server" title={`S${k + 1}`} sub={down.includes(k) ? 'DOWN' : 'OK'} status={down.includes(k) ? 'down' : 'up'} dimmed={down.includes(k)} />
                <LoadBar x={710} y={sY(k) - 5} w={110} load={down.includes(k) ? 0 : hLoad} />
              </motion.g>
            ))}
            {alive.length > 0 &&
              Array.from({ length: userCount }, (_, i) => {
                const target = alive[i % alive.length]
                return (
                  <Packet
                    key={`${key}-${i}`}
                    path={[[110, userY(i)], [255, lb[1]], [405, lb[1]], [460, lb[1]], [460, sY(target)], [545, sY(target)]]}
                    delay={i * 0.4}
                    duration={2}
                    repeat
                    repeatDelay={0.2}
                  />
                )
              })}
          </g>
        )}
      </svg>
    </Playground>
  )
}
