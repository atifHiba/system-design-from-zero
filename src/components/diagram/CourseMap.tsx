import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { COLOR, Flow, Label, Node, Packet, type Pt } from './Diagram'

/*
 * The map of the whole course: the system the learner builds, lesson by lesson.
 * Every block opens its lesson; yellow chips = lesson numbers.
 */
const SERVERS_Y = [95, 195, 295]

function Chip({ x, y, text }: { x: number; y: number; text: string }) {
  const w = text.length * 7.4 + 12
  return (
    <g pointerEvents="none">
      <rect x={x - w / 2} y={y - 10} width={w} height={18} fill={COLOR.yellow} stroke={COLOR.ink} strokeWidth={1} />
      <Label x={x} y={y + 3} size={10.5} weight={600}>
        {text}
      </Label>
    </g>
  )
}

function Clickable({ slug, onOpen, children }: { slug: string; onOpen?: (slug: string) => void; children: ReactNode }) {
  return (
    <motion.g
      role="link"
      tabIndex={0}
      aria-label={slug}
      style={{ cursor: onOpen ? 'pointer' : 'default' }}
      whileHover={onOpen ? { y: -3 } : undefined}
      onClick={() => onOpen?.(slug)}
      onKeyDown={(e) => e.key === 'Enter' && onOpen?.(slug)}
    >
      {children}
    </motion.g>
  )
}

export default function CourseMap({ onOpen }: { onOpen?: (slug: string) => void }) {
  const routes: Pt[][] = SERVERS_Y.map((y) => [[170, 195], [270, 195], [420, 195], [480, 195], [480, y], [605, y], [720, y], [720, 185], [770, 185]])

  return (
    <svg viewBox="0 0 980 400" className="h-auto w-full" role="img" aria-label="Users → Load balancer → Servers → Cache · Database">
      {/* wires */}
      <Flow points={[[95, 163], [95, 70], [195, 70]]} />
      <Flow points={[[95, 227], [95, 303]]} />
      <Flow points={[[170, 195], [270, 195]]} flowing />
      {SERVERS_Y.map((y) => (
        <Flow key={y} points={[[420, 195], [480, 195], [480, y], [535, y]]} flowing />
      ))}
      {SERVERS_Y.map((y) => (
        <Flow key={`b${y}`} points={[[675, y], [720, y]]} />
      ))}
      <Flow points={[[720, 60], [720, 295]]} />
      <Flow points={[[720, 60], [770, 60]]} />
      <Flow points={[[720, 185], [770, 185]]} />
      <Flow points={[[845, 217], [845, 273]]} flowing />

      <Clickable slug="client-server-dns" onOpen={onOpen}>
        <Node x={95} y={195} w={150} icon="user" title="USERS" sub="web · mobile" />
      </Clickable>
      <Clickable slug="client-server-dns" onOpen={onOpen}>
        <Node x={270} y={70} w={150} icon="dns" title="DNS" sub="name → IP" />
      </Clickable>
      <Clickable slug="cdn" onOpen={onOpen}>
        <Node x={95} y={335} w={150} icon="dns" title="CDN" sub="static files" />
      </Clickable>
      <Clickable slug="load-balancing" onOpen={onOpen}>
        <Node x={345} y={195} w={150} icon="balancer" title="LOAD BAL." sub="round robin" active />
      </Clickable>
      {SERVERS_Y.map((y, i) => (
        <Clickable key={y} slug="vertical-horizontal-scaling" onOpen={onOpen}>
          <Node x={605} y={y} w={140} icon="server" title={`SERVER ${i + 1}`} sub="stateless API" status="up" />
        </Clickable>
      ))}
      <Clickable slug="caching" onOpen={onOpen}>
        <Node x={845} y={60} w={150} icon="server" title="CACHE" sub="Redis" />
      </Clickable>
      <Clickable slug="sql-vs-nosql" onOpen={onOpen}>
        <Node x={845} y={185} w={150} icon="database" title="PRIMARY" sub="SQL · writes" />
      </Clickable>
      <Clickable slug="replication" onOpen={onOpen}>
        <Node x={845} y={305} w={150} icon="database" title="REPLICA" sub="reads" />
      </Clickable>

      {/* lesson numbers */}
      <Chip x={95} y={150} text="02" />
      <Chip x={270} y={26} text="02" />
      <Chip x={95} y={385} text="08" />
      <Chip x={345} y={150} text="05 · 06" />
      <Chip x={605} y={50} text="04" />
      <Chip x={845} y={16} text="07" />
      <Chip x={845} y={140} text="09 · 10" />
      <Chip x={845} y={360} text="11 · 12 · 13" />
      <Label x={220} y={256} size={10.5} color={COLOR.muted}>
        API · REST · GraphQL
      </Label>
      <Chip x={220} y={276} text="14 → 17" />
      <Label x={370} y={256} size={10.5} color={COLOR.muted}>
        auth · security
      </Label>
      <Chip x={370} y={276} text="18 → 20" />

      {/* live traffic */}
      {routes.map((r, i) => (
        <Packet key={i} path={r} delay={i * 1} duration={3} repeat />
      ))}
      <Packet path={[[845, 217], [845, 273]]} delay={1.2} duration={1.1} repeat repeatDelay={1.6} color={COLOR.green} />
    </svg>
  )
}
