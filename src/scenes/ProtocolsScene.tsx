import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { t, type Lang, type L } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Label } from '../components/diagram/Diagram'

/* A "ladder" (sequence) diagram: client on the left, server on the right, time goes down. */
type Msg = { from: 'c' | 's'; label: string; lost?: boolean; color?: string; event?: string }
type Tab = 'tcp' | 'udp' | 'polling' | 'websocket'

const LOST = COLOR.red
const ACK = COLOR.green
const EVENT = '#c98a1e'

const SCRIPTS: Record<Tab, Msg[]> = {
  tcp: [
    { from: 'c', label: 'SYN' },
    { from: 's', label: 'SYN-ACK', color: ACK },
    { from: 'c', label: 'ACK', color: ACK },
    { from: 'c', label: 'DATA #1' },
    { from: 'c', label: 'DATA #2' },
    { from: 'c', label: 'DATA #3', lost: true },
    { from: 's', label: 'ACK 2  (still waiting for #3)', color: ACK },
    { from: 'c', label: 'RESEND #3', color: EVENT },
    { from: 's', label: 'ACK 3', color: ACK },
  ],
  udp: [
    { from: 'c', label: 'DATA #1' },
    { from: 'c', label: 'DATA #2' },
    { from: 'c', label: 'DATA #3', lost: true },
    { from: 'c', label: 'DATA #4' },
    { from: 'c', label: 'DATA #5' },
  ],
  polling: [
    { from: 'c', label: 'GET /messages?since=10' },
    { from: 's', label: '200  []', color: COLOR.muted },
    { from: 'c', label: 'GET /messages?since=10' },
    { from: 's', label: '200  []', color: COLOR.muted, event: 'new message' },
    { from: 'c', label: 'GET /messages?since=10' },
    { from: 's', label: '200  [msg 11]', color: ACK },
    { from: 'c', label: 'GET /messages?since=11' },
    { from: 's', label: '200  []', color: COLOR.muted },
  ],
  websocket: [
    { from: 'c', label: 'GET /chat  Upgrade: websocket' },
    { from: 's', label: '101 Switching Protocols', color: ACK },
    { from: 's', label: 'push  msg 11', color: ACK, event: 'new message' },
    { from: 'c', label: 'send  "hello"' },
    { from: 's', label: 'push  msg 12', color: ACK, event: 'new message' },
  ],
}

const NOTES: Record<Tab, L> = {
  tcp: { fr: 'TCP ouvre la connexion (handshake), numérote les paquets et renvoie le #3 perdu : tout arrive, dans l’ordre, au prix d’allers-retours.', en: 'TCP opens the connection (handshake), numbers the packets and resends the lost #3: everything arrives, in order, at the cost of round trips.' },
  udp: { fr: 'UDP envoie sans connexion ni accusé : le #3 est perdu pour toujours, mais rien n’a ralenti. Parfait pour la vidéo ou les jeux.', en: 'UDP sends with no connection or acknowledgement: #3 is lost forever, but nothing slowed down. Perfect for video or games.' },
  polling: { fr: 'Polling : le client redemande en boucle. La plupart des réponses sont vides, et le message attend la prochaine question.', en: 'Polling: the client keeps asking. Most responses are empty, and the message waits for the next question.' },
  websocket: { fr: 'WebSocket : une seule connexion ouverte, et le serveur pousse chaque message dès qu’il arrive.', en: 'WebSocket: one open connection, and the server pushes each message the moment it arrives.' },
}

const CX = 200
const SX = 700
const TOP = 62
const ROW = 30

export default function ProtocolsScene({ lang }: { lang: Lang }) {
  const [tab, setTab] = useState<Tab>('tcp')
  const [step, setStep] = useState(0)
  const script = SCRIPTS[tab]

  useEffect(() => {
    if (step >= script.length) return
    const id = window.setTimeout(() => setStep((s) => s + 1), step === 0 ? 300 : 800)
    return () => window.clearTimeout(id)
  }, [step, script.length])

  const choose = (k: Tab) => {
    setTab(k)
    setStep(0)
  }
  const visible = script.slice(0, step)
  const received = tab === 'tcp' ? (step >= 8 ? '1 2 3' : step >= 5 ? '1 2' : step >= 4 ? '1' : '—') : tab === 'udp' ? visible.filter((m) => m.label.startsWith('DATA') && !m.lost).map((m) => m.label.slice(6)).join(' ') || '—' : null
  const requests = visible.filter((m) => m.from === 'c').length
  const readout = tab === 'tcp' || tab === 'udp' ? `${t({ fr: 'REÇU', en: 'RECEIVED' }, lang)} ${received}` : `${requests} ${t({ fr: 'REQUÊTES', en: 'REQUESTS' }, lang)}`
  const height = TOP + script.length * ROW + 30

  return (
    <Playground
      lang={lang}
      readout={readout}
      controls={
        <>
          {(['tcp', 'udp', 'polling', 'websocket'] as Tab[]).map((k) => (
            <Button key={k} onClick={() => choose(k)} active={k === tab} variant="ghost">
              {k === 'polling' ? 'HTTP polling' : k === 'websocket' ? 'WebSocket' : k.toUpperCase()}
            </Button>
          ))}
          <span className="ml-auto" />
          <Button onClick={() => setStep(0)} variant="outline">↻ {t({ fr: 'Rejouer', en: 'Replay' }, lang)}</Button>
        </>
      }
      caption={<span>{t(NOTES[tab], lang)}</span>}
    >
      <svg viewBox={`0 0 900 ${height}`} className="h-auto w-full" role="img" aria-label="Sequence diagram">
        <defs>
          {[COLOR.blue, ACK, LOST, EVENT, COLOR.muted].map((c) => (
            <marker key={c} id={`ah-${c.slice(1)}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 Z" fill={c} />
            </marker>
          ))}
        </defs>
        {/* lifelines */}
        {[
          [CX, 'CLIENT'],
          [SX, 'SERVER'],
        ].map(([x, name]) => (
          <g key={name as string}>
            <rect x={(x as number) - 58} y={8} width={116} height={30} fill={COLOR.ink} />
            <Label x={x as number} y={28} color={COLOR.white} weight={600}>
              {name}
            </Label>
            <line x1={x as number} y1={40} x2={x as number} y2={height - 8} stroke={COLOR.line} strokeWidth={2} strokeDasharray="4 5" />
          </g>
        ))}

        {visible.map((m, k) => {
          const y = TOP + k * ROW
          const color = m.lost ? LOST : (m.color ?? COLOR.blue)
          const x1 = m.from === 'c' ? CX : SX
          const x2full = m.from === 'c' ? SX : CX
          const x2 = m.lost ? (x1 + x2full) / 2 : x2full
          const mid = m.lost ? (x1 + x2) / 2 : (x1 + x2full) / 2
          return (
            <g key={`${tab}-${k}`}>
              {m.event && (
                <g>
                  <rect x={SX + 14} y={y - 12} width={150} height={22} fill="#fdf1dc" stroke={EVENT} />
                  <Label x={SX + 89} y={y + 4} size={11} color={EVENT}>
                    {`★ ${m.event}`}
                  </Label>
                </g>
              )}
              <motion.line
                x1={x1}
                y1={y}
                x2={x2}
                y2={y + ROW - 10}
                stroke={color}
                strokeWidth={2}
                markerEnd={m.lost ? undefined : `url(#ah-${color.slice(1)})`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.45 }}
              />
              <rect x={mid - m.label.length * 3.9 - 8} y={y - 2} width={m.label.length * 7.8 + 16} height={18} fill={COLOR.white} />
              <Label x={mid} y={y + 11} size={12} color={color} weight={600}>
                {m.label}
              </Label>
              {m.lost && (
                <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.4 }} style={{ originX: `${x2}px`, originY: `${y + 15}px` }}>
                  <Label x={x2 + 4} y={y + 22} size={20} color={LOST} weight={600}>
                    ✕
                  </Label>
                  <Label x={x2 + 62} y={y + 20} size={11} color={LOST} anchor="start">
                    {t({ fr: 'perdu', en: 'lost' }, lang)}
                  </Label>
                </motion.g>
              )}
            </g>
          )
        })}
      </svg>
    </Playground>
  )
}
