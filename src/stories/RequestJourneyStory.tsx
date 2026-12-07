import { AnimatePresence, motion } from 'motion/react'
import { t } from '../i18n'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'
import type { StoryProps } from '../components/story/StoryScroller'

/*
 * Lesson 02 story: the journey of one request, from typing "shop.com" to the rendered page.
 * step 0 type the URL · 1 local cache · 2 DNS resolution · 3 TCP + TLS · 4 HTTP request · 5 response
 */
const BROWSER: Pt = [110, 250]
const RESOLVER: Pt = [330, 110]
const DNS = [
  { name: 'ROOT', sub: '"." servers', y: 40 },
  { name: 'TLD .com', sub: 'Verisign', y: 110 },
  { name: 'AUTHORITATIVE', sub: 'shop.com', y: 180 },
]
const SERVER: Pt = [460, 370]
const IP = '93.184.216.34'

const show = (on: boolean) => ({ opacity: on ? 1 : 0.18 })

export default function RequestJourneyStory({ step, lang }: StoryProps) {
  const url = 'shop.com'
  const toResolver: Pt[] = [[185, 235], [255, 235], [255, 110], [265, 110]]
  const resolverTo = (y: number): Pt[] => [[395, 110], [430, 110], [430, y], [470, y]]
  const toServer: Pt[] = [[185, 265], [300, 265], [300, 370], [385, 370]]

  return (
    <svg viewBox="0 0 640 440" role="img" aria-label="The journey of a request">
      {/* connections */}
      <motion.g animate={show(step === 2)}>
        <Flow points={toResolver} flowing={step === 2} />
        {DNS.map((d) => (
          <Flow key={d.y} points={resolverTo(d.y)} flowing={step === 2} />
        ))}
      </motion.g>
      <motion.g animate={show(step >= 3)}>
        <Flow points={toServer} flowing={step >= 3} />
        <Flow points={[[535, 370], [550, 370]]} flowing={step === 4} />
      </motion.g>

      {/* the browser, with its address bar */}
      <Node x={BROWSER[0]} y={BROWSER[1]} w={150} h={64} icon="client" title="BROWSER" sub={step >= 2 ? IP : 'Chrome'} active />
      <rect x={30} y={170} width={180} height={30} rx={15} fill={COLOR.white} stroke={step === 0 ? COLOR.blue : COLOR.line} strokeWidth={1.5} />
      <Label x={46} y={190} anchor="start" size={12} color={COLOR.muted}>
        🔒
      </Label>
      <text x={66} y={190} fontSize={13} fontFamily="JetBrains Mono, monospace" fill={COLOR.ink}>
        {[...url].map((ch, i) => (
          <motion.tspan key={`${ch}-${i}-${step === 0}`} initial={step === 0 ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ delay: step === 0 ? 0.3 + i * 0.12 : 0 }}>
            {ch}
          </motion.tspan>
        ))}
      </text>
      {step === 0 && (
        <motion.rect x={66 + url.length * 7.9} y={180} width={2} height={14} fill={COLOR.blue} animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.9, repeat: Infinity }} />
      )}

      {/* step 1: local caches */}
      <AnimatePresence>
        {step === 1 && (
          <motion.g key="cache" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {[
              [t({ fr: 'cache navigateur', en: 'browser cache' }, lang), 0.2],
              [t({ fr: 'cache de l’OS', en: 'OS cache' }, lang), 0.9],
            ].map(([name, d], i) => (
              <motion.g key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: d as number }}>
                <rect x={30} y={300 + i * 40} width={180} height={32} rx={8} fill={COLOR.white} stroke={COLOR.line} />
                <Label x={42} y={321 + i * 40} anchor="start" size={11.5}>
                  {`${name}: shop.com ?`}
                </Label>
                <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: (d as number) + 0.5, type: 'spring' }} style={{ originX: '196px', originY: `${316 + i * 40}px` }}>
                  <circle cx={196} cy={316 + i * 40} r={9} fill={COLOR.red} />
                  <Label x={196} y={320 + i * 40} size={11} color={COLOR.white} weight={600}>
                    ✕
                  </Label>
                </motion.g>
              </motion.g>
            ))}
          </motion.g>
        )}
      </AnimatePresence>

      {/* step 2: DNS servers */}
      <motion.g animate={show(step === 2)}>
        <Node x={RESOLVER[0]} y={RESOLVER[1]} w={130} h={60} icon="dns" title="RESOLVER" sub="8.8.8.8" active={step === 2} />
        {DNS.map((d) => (
          <Node key={d.y} x={552} y={d.y} w={164} h={52} icon="dns" title={d.name} sub={d.sub} active={step === 2} />
        ))}
      </motion.g>
      {step === 2 && (
        <g key="dns-packets">
          <Packet path={toResolver} duration={0.7} label="shop.com?" repeat repeatDelay={4.3} />
          {DNS.map((d, i) => (
            <g key={d.y}>
              <Packet path={resolverTo(d.y)} delay={0.8 + i * 1.1} duration={0.5} color={COLOR.yellow} repeat repeatDelay={4.5} />
              <Packet path={[...resolverTo(d.y)].reverse()} delay={1.3 + i * 1.1} duration={0.5} color={i === 2 ? COLOR.green : COLOR.yellow} label={i === 0 ? '→ .com' : i === 1 ? '→ ns1.shop' : IP} repeat repeatDelay={4.5} />
            </g>
          ))}
          <Packet path={[...toResolver].reverse()} delay={4.4} duration={0.6} color={COLOR.green} label={`A ${IP} · TTL 300`} repeat repeatDelay={4.4} />
        </g>
      )}

      {/* the server */}
      <motion.g animate={show(step >= 3)}>
        <Node x={SERVER[0]} y={SERVER[1]} w={150} h={60} icon="server" title="SERVER" sub={IP} active={step >= 3} />
        <Node x={595} y={370} w={90} h={52} icon="database" title="DB" active={step === 4} />
      </motion.g>

      {step === 3 && (
        <g key="handshake">
          <Packet path={toServer} duration={0.8} label="SYN" repeat repeatDelay={2.6} />
          <Packet path={[...toServer].reverse()} delay={0.9} duration={0.8} color={COLOR.green} label="SYN-ACK" repeat repeatDelay={2.6} />
          <Packet path={toServer} delay={1.8} duration={0.8} label="ACK + TLS 🔒" repeat repeatDelay={2.6} />
        </g>
      )}
      {step === 4 && (
        <g key="request">
          <Packet path={toServer} duration={1} label="GET / HTTP/1.1" repeat repeatDelay={1.6} />
          <Packet path={[[535, 370], [550, 370]]} delay={1} duration={0.4} color={COLOR.yellow} repeat repeatDelay={2.2} />
        </g>
      )}
      {step === 5 && (
        <g key="response">
          <Packet path={[...toServer].reverse()} duration={1} color={COLOR.green} label="200 OK · text/html" repeat repeatDelay={2} />
        </g>
      )}

      {/* step 5: the page appears in the browser */}
      <AnimatePresence>
        {step === 5 && (
          <motion.g key="page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <rect x={30} y={300} width={180} height={120} rx={10} fill={COLOR.white} stroke={COLOR.blue} strokeWidth={1.5} />
            {[
              [44, 316, 90, 12, COLOR.blue],
              [44, 338, 150, 8, COLOR.line],
              [44, 352, 130, 8, COLOR.line],
              [44, 370, 70, 38, COLOR.yellow],
              [122, 370, 72, 38, COLOR.red],
            ].map(([x, y, w, h, c], i) => (
              <motion.rect key={i} x={x} y={y} width={w} height={h} rx={4} fill={c as string} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 1 + i * 0.15 }} style={{ originX: `${x}px` }} />
            ))}
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  )
}
