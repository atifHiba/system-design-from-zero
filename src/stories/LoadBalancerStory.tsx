import { AnimatePresence, motion } from 'motion/react'
import { t } from '../i18n'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'
import type { StoryProps } from '../components/story/StoryScroller'

/*
 * Lesson 05 story.
 * step 0 one overloaded server · 1 add servers + a load balancer · 2 round robin
 * 3 least connections · 4 a server dies, health checks remove it
 */
const SERVERS_Y = [90, 220, 350]
const LB: Pt = [300, 220]
const toLb: Pt[] = [[150, 220], [240, 220]]
const lbTo = (y: number): Pt[] => [[360, 220], [400, 220], [400, y], [455, y]]
const direct: Pt[] = [[150, 220], [455, 220]]

export default function LoadBalancerStory({ step, lang }: StoryProps) {
  const withLb = step >= 1
  const down = step === 4
  const conns = step === 3 ? [1, 6, 1] : step === 4 ? [2, 2, 0] : step === 2 ? [2, 2, 2] : step === 1 ? [0, 0, 0] : [0, 48, 0]
  const loads = step === 0 ? [0, 100, 0] : step === 3 ? [25, 85, 25] : step === 4 ? [50, 50, 0] : [33, 33, 33]

  return (
    <svg viewBox="0 0 640 440" role="img" aria-label="Load balancer story">
      {/* users */}
      {[0, 1, 2].map((i) => (
        <Node key={i} x={80} y={150 + i * 70} w={120} h={52} icon="user" title={`USER ${String.fromCharCode(65 + i)}`} active />
      ))}

      {/* step 0: everybody hits one server */}
      {!withLb && (
        <g>
          <Flow points={direct} flowing />
          {[0, 0.35, 0.7, 1.05].map((d, i) => (
            <Packet key={i} path={direct} delay={d} duration={1} repeat repeatDelay={0.4} />
          ))}
          <Packet path={[...direct].reverse()} delay={1.2} duration={0.8} color={COLOR.red} label="503" repeat repeatDelay={0.6} />
        </g>
      )}

      {/* the load balancer */}
      <AnimatePresence>
        {withLb && (
          <motion.g key="lb" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ originX: `${LB[0]}px`, originY: `${LB[1]}px` }}>
            <Flow points={toLb} flowing />
            {SERVERS_Y.map((y, i) => (
              <Flow key={y} points={lbTo(y)} flowing={!(down && i === 2) && !(step === 3 && i === 1)} color={down && i === 2 ? COLOR.red : COLOR.muted} />
            ))}
            <Node x={LB[0]} y={LB[1]} w={120} h={60} icon="balancer" title="LB" sub="shop.com" active />
            <rect x={238} y={262} width={124} height={22} rx={11} fill={COLOR.yellow} />
            <Label x={300} y={277} size={10.5} weight={600}>
              {step === 1 ? 'DNS → LB' : step === 2 ? 'round robin' : step === 3 ? 'least conn.' : 'health checks'}
            </Label>
          </motion.g>
        )}
      </AnimatePresence>

      {/* servers */}
      {SERVERS_Y.map((y, i) => {
        const visible = withLb || i === 1
        const dead = down && i === 2
        const load = loads[i]
        const barColor = load >= 90 ? COLOR.red : load >= 60 ? COLOR.yellow : COLOR.green
        return (
          <motion.g key={y} animate={{ opacity: visible ? 1 : 0, x: visible ? 0 : 40 }} transition={{ duration: 0.5, delay: visible && i !== 1 ? 0.2 + i * 0.1 : 0 }}>
            <Node x={530} y={y} w={150} h={64} icon="server" title={`SERVER ${i + 1}`} sub={dead ? 'DOWN' : `${conns[i]} conn.`} status={dead ? 'down' : 'up'} active={!dead} dimmed={dead} />
            <rect x={455} y={y + 40} width={150} height={7} rx={3.5} fill={COLOR.line} />
            <motion.rect x={455} y={y + 40} height={7} rx={3.5} animate={{ width: 1.5 * load, fill: barColor }} transition={{ duration: 0.6 }} />
            {dead && (
              <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ originX: '588px', originY: `${y + 14}px` }}>
                <Label x={588} y={y + 22} size={22} color={COLOR.red} weight={600}>
                  ✕
                </Label>
              </motion.g>
            )}
          </motion.g>
        )
      })}

      {step === 0 && (
        <Label x={530} y={318} size={12} color={COLOR.red} weight={600}>
          {t({ fr: 'CPU 100 % · requêtes perdues', en: 'CPU 100% · requests dropped' }, lang)}
        </Label>
      )}

      {/* traffic through the LB */}
      {step === 1 && <Packet key="s1" path={toLb} duration={0.8} label="shop.com" repeat repeatDelay={0.6} />}
      {step === 2 && (
        <g key="s2">
          {SERVERS_Y.map((y, i) => (
            <g key={y}>
              <Packet path={toLb} delay={i * 0.9} duration={0.5} repeat repeatDelay={2.2} />
              <Packet path={lbTo(y)} delay={i * 0.9 + 0.5} duration={0.6} label={String(i + 1)} repeat repeatDelay={2.1} />
            </g>
          ))}
        </g>
      )}
      {step === 3 && (
        <g key="s3">
          <motion.rect x={455} y={150} width={150} height={20} rx={10} fill={COLOR.yellow} animate={{ opacity: [0.5, 1, 0.5] }} transition={{ duration: 1.4, repeat: Infinity }} />
          <Label x={530} y={164} size={10.5} weight={600}>
            {t({ fr: '⏳ requête lente (export)', en: '⏳ slow request (export)' }, lang)}
          </Label>
          {[0, 2].map((i, k) => (
            <g key={i}>
              <Packet path={toLb} delay={k * 0.9} duration={0.5} repeat repeatDelay={1.3} />
              <Packet path={lbTo(SERVERS_Y[i])} delay={k * 0.9 + 0.5} duration={0.6} color={COLOR.green} repeat repeatDelay={1.2} />
            </g>
          ))}
        </g>
      )}
      {step === 4 && (
        <g key="s4">
          <Packet path={lbTo(SERVERS_Y[2])} duration={0.7} color={COLOR.red} label="GET /health" repeat repeatDelay={1.6} />
          <Packet path={[...lbTo(SERVERS_Y[2])].reverse()} delay={0.8} duration={0.6} color={COLOR.red} label="timeout" repeat repeatDelay={1.7} />
          {[0, 1].map((i) => (
            <g key={i}>
              <Packet path={toLb} delay={i * 0.8} duration={0.5} repeat repeatDelay={1.1} />
              <Packet path={lbTo(SERVERS_Y[i])} delay={i * 0.8 + 0.5} duration={0.6} color={COLOR.green} repeat repeatDelay={1} />
            </g>
          ))}
          <Label x={20} y={395} anchor="start" size={12} color={COLOR.green} weight={600}>
            {t({ fr: 'les users ne voient rien ✓', en: 'users notice nothing ✓' }, lang)}
          </Label>
        </g>
      )}
    </svg>
  )
}
