import { useState, type ReactElement } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { t, type L, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { ArrowDefs, COLOR, Label, Node } from '../components/diagram/Diagram'

type Tab = 'sql' | 'document' | 'keyvalue' | 'widecolumn' | 'graph'

const TABS: { id: Tab; label: string; readout: string; caption: L }[] = [
  {
    id: 'sql',
    label: 'SQL',
    readout: 'RDBMS',
    caption: {
      fr: 'SQL : des tables liées. Le JOIN relie customers et products à travers orders. Exemples : PostgreSQL, MySQL.',
      en: 'SQL: linked tables. The JOIN connects customers and products through orders. Examples: PostgreSQL, MySQL.',
    },
  },
  {
    id: 'document',
    label: 'Document',
    readout: 'NOSQL · DOC',
    caption: {
      fr: 'Document : tout ce qui concerne Sara est dans UN seul document JSON, commandes comprises. Exemple : MongoDB.',
      en: 'Document: everything about Sara lives in ONE JSON document, orders included. Example: MongoDB.',
    },
  },
  {
    id: 'keyvalue',
    label: 'Key-value',
    readout: 'NOSQL · KV',
    caption: {
      fr: 'Key-value : une clé → une valeur, gardée en RAM, donc très rapide. Exemples : Redis, Memcached.',
      en: 'Key-value: one key → one value, kept in RAM, so very fast. Examples: Redis, Memcached.',
    },
  },
  {
    id: 'widecolumn',
    label: 'Wide-column',
    readout: 'NOSQL · WIDE',
    caption: {
      fr: 'Wide-column : chaque ligne a ses propres colonnes. Fait pour des volumes énormes et beaucoup d’écritures. Exemple : Cassandra.',
      en: 'Wide-column: each row has its own columns. Built for huge volumes and many writes. Example: Cassandra.',
    },
  },
  {
    id: 'graph',
    label: 'Graph',
    readout: 'NOSQL · GRAPH',
    caption: {
      fr: 'Graph : des nodes et des relations. Bilal est ami avec Lina, qui a acheté une Crayon box → on la recommande à Bilal. Exemple : Neo4j.',
      en: 'Graph: nodes and relationships. Bilal is friends with Lina, who bought a Crayon box → we recommend it to Bilal. Example: Neo4j.',
    },
  },
]

/** Pulsing highlight used to show which rows are being joined. */
function Pulse({ x, y, w, h, delay }: { x: number; y: number; w: number; h: number; delay: number }) {
  const reduce = useReducedMotion()
  if (reduce) return null
  return (
    <motion.rect
      x={x}
      y={y}
      width={w}
      height={h}
      fill={COLOR.yellow}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.85, 0.85, 0] }}
      transition={{ duration: 2, delay, repeat: Infinity, repeatDelay: 2 }}
    />
  )
}

function Table({ x, y, title, cols, rows, colW = 110 }: { x: number; y: number; title: string; cols: string[]; rows: string[][]; colW?: number }) {
  const rowH = 32
  const w = cols.length * colW
  return (
    <g>
      <Label x={x} y={y - 10} anchor="start" weight={600} color={COLOR.blue}>
        {title}
      </Label>
      {rows.map((_, ri) => (
        <Pulse key={ri} x={x} y={y + rowH * (ri + 1)} w={w} h={rowH} delay={ri * 2} />
      ))}
      <rect x={x} y={y} width={w} height={rowH} fill={COLOR.blueSoft} />
      <rect x={x} y={y} width={w} height={rowH * (rows.length + 1)} fill="none" stroke={COLOR.ink} strokeWidth={1.2} />
      {cols.map((c, i) => (
        <Label key={c} x={x + colW * i + colW / 2} y={y + 21} size={12} color={COLOR.muted}>
          {c}
        </Label>
      ))}
      {rows.map((r, ri) => (
        <g key={ri}>
          <line x1={x} x2={x + w} y1={y + rowH * (ri + 1)} y2={y + rowH * (ri + 1)} stroke={COLOR.line} />
          {r.map((cell, ci) => (
            <Label key={ci} x={x + colW * ci + colW / 2} y={y + rowH * (ri + 1) + 21} size={13}>
              {cell}
            </Label>
          ))}
        </g>
      ))}
      {cols.slice(1).map((_, i) => (
        <line key={i} x1={x + colW * (i + 1)} x2={x + colW * (i + 1)} y1={y} y2={y + rowH * (rows.length + 1)} stroke={COLOR.line} />
      ))}
    </g>
  )
}

function SqlDrawing() {
  return (
    <g>
      <ArrowDefs id="db-arrow" color={COLOR.blue} />
      <Table x={50} y={50} title="customers" cols={['id', 'name']} rows={[['1', 'Sara'], ['2', 'Bilal']]} />
      <Table x={50} y={200} title="products" cols={['id', 'name']} rows={[['7', 'Crayon box'], ['8', 'Notebook']]} colW={120} />
      <Table x={560} y={120} title="orders" cols={['customer_id', 'product_id']} rows={[['1', '7'], ['2', '8']]} colW={140} />
      <path d="M272 100 C 420 100 420 170 552 170" fill="none" stroke={COLOR.blue} strokeWidth={1.6} markerEnd="url(#db-arrow)" />
      <path d="M292 250 C 430 250 430 205 552 205" fill="none" stroke={COLOR.blue} strokeWidth={1.6} markerEnd="url(#db-arrow)" />
      <rect x={378} y={140} width={64} height={24} fill={COLOR.blue} />
      <Label x={410} y={157} size={12} color={COLOR.white} weight={600}>
        JOIN
      </Label>
    </g>
  )
}

const DOC_LINES = ['{', '  "_id": 1,', '  "name": "Sara",', '  "orders": [', '    { "product": "Crayon box",', '      "price": 9.99 }', '  ]', '}']

function DocumentDrawing() {
  const reduce = useReducedMotion()
  return (
    <g>
      <rect x={234} y={24} width={440} height={276} fill={COLOR.ink} />
      <rect x={230} y={20} width={440} height={276} fill={COLOR.ink} stroke={COLOR.ink} />
      <rect x={230} y={20} width={440} height={30} fill="#26263a" />
      <Label x={246} y={40} anchor="start" size={11} color={COLOR.yellow}>
        customers / document #1
      </Label>
      {DOC_LINES.map((line, i) => (
        <motion.text
          key={i}
          x={256}
          y={80 + i * 26}
          fontSize={14}
          fontFamily="JetBrains Mono, monospace"
          fill={i === 3 || i === 4 || i === 5 ? '#aab6ff' : COLOR.white}
          xmlSpace="preserve"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.15, duration: 0.3 }}
        >
          {line}
        </motion.text>
      ))}
    </g>
  )
}

const KV = [
  ['user:1', '{ name: "Sara" }'],
  ['session:abc', 'user:1'],
  ['cart:1', '[7, 8]'],
]

function KeyValueDrawing() {
  return (
    <g>
      <ArrowDefs id="kv-arrow" />
      {KV.map(([k, v], i) => {
        const y = 60 + i * 85
        return (
          <g key={k}>
            <Pulse x={130} y={y - 30} w={640} h={60} delay={i * 1.3} />
            <Node x={260} y={y} w={200} h={46} title={k} />
            <line x1={366} x2={482} y1={y} y2={y} stroke={COLOR.ink} strokeWidth={1.5} markerEnd="url(#kv-arrow)" />
            <Node x={620} y={y} w={240} h={46} title={v} active />
          </g>
        )
      })}
      <rect x={790} y={14} width={86} height={26} fill={COLOR.ink} />
      <Label x={833} y={32} size={12} color={COLOR.yellow} weight={600}>
        ⚡ RAM
      </Label>
    </g>
  )
}

const WIDE: [string, string[]][] = [
  ['Sara', ['city: Rabat', 'lang: fr', 'plan: free']],
  ['Bilal', ['city: Fès']],
  ['Lina', ['lang: en', 'plan: pro', 'city: Tanger', 'device: ios']],
]

function WideColumnDrawing() {
  const reduce = useReducedMotion()
  return (
    <g>
      {WIDE.map(([key, cells], i) => {
        const y = 60 + i * 90
        return (
          <g key={key}>
            <Node x={90} y={y} w={110} h={46} title={key} active />
            {cells.map((c, j) => (
              <motion.g key={c} initial={reduce ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + (i * 4 + j) * 0.1 }}>
                <rect x={160 + j * 175} y={y - 23} width={165} height={46} fill={COLOR.white} stroke={COLOR.ink} strokeWidth={1.2} />
                <Label x={242 + j * 175} y={y + 5} size={12.5}>
                  {c}
                </Label>
              </motion.g>
            ))}
          </g>
        )
      })}
    </g>
  )
}

const NODES: Record<string, { x: number; y: number; product?: boolean }> = {
  Sara: { x: 140, y: 70 },
  Bilal: { x: 140, y: 240 },
  Lina: { x: 400, y: 155 },
  'Crayon box': { x: 720, y: 70, product: true },
  Notebook: { x: 720, y: 250, product: true },
}
const EDGES: [string, string, string][] = [
  ['Sara', 'Lina', 'FRIEND'],
  ['Bilal', 'Lina', 'FRIEND'],
  ['Lina', 'Crayon box', 'BOUGHT'],
  ['Bilal', 'Notebook', 'BOUGHT'],
]

function GraphDrawing() {
  const reduce = useReducedMotion()
  return (
    <g>
      {EDGES.map(([a, b, label], i) => {
        const A = NODES[a]
        const B = NODES[b]
        return (
          <g key={i}>
            <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke={COLOR.muted} strokeWidth={1.4} />
            <rect x={(A.x + B.x) / 2 - 30} y={(A.y + B.y) / 2 - 10} width={60} height={18} fill={COLOR.white} />
            <Label x={(A.x + B.x) / 2} y={(A.y + B.y) / 2 + 3} size={10} color={COLOR.muted}>
              {label}
            </Label>
          </g>
        )
      })}
      <motion.path
        d="M 172 222 C 330 300 560 290 690 96"
        fill="none"
        stroke={COLOR.blue}
        strokeWidth={2.5}
        strokeDasharray="7 6"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.6, delay: 0.5, repeat: reduce ? 0 : Infinity, repeatDelay: 1.4 }}
      />
      <rect x={430} y={270} width={150} height={22} fill={COLOR.blue} />
      <Label x={505} y={285} size={11} color={COLOR.white} weight={600}>
        RECOMMEND →
      </Label>
      {Object.entries(NODES).map(([name, n]) => (
        <g key={name}>
          <circle cx={n.x + 3} cy={n.y + 3} r={34} fill={n.product ? COLOR.blue : COLOR.ink} />
          <circle cx={n.x} cy={n.y} r={34} fill={n.product ? COLOR.blueSoft : COLOR.white} stroke={n.product ? COLOR.blue : COLOR.ink} strokeWidth={1.5} />
          <Label x={n.x} y={n.y + 4} size={name.length > 6 ? 10.5 : 12.5} weight={600} color={n.product ? COLOR.blue : COLOR.ink}>
            {name}
          </Label>
        </g>
      ))}
    </g>
  )
}

const DRAWINGS: Record<Tab, () => ReactElement> = {
  sql: SqlDrawing,
  document: DocumentDrawing,
  keyvalue: KeyValueDrawing,
  widecolumn: WideColumnDrawing,
  graph: GraphDrawing,
}

export default function DatabasesScene({ lang }: { lang: Lang }) {
  const [tab, setTab] = useState<Tab>('sql')
  const Drawing = DRAWINGS[tab]
  const current = TABS.find((x) => x.id === tab)!

  return (
    <Playground
      lang={lang}
      readout={current.readout}
      controls={TABS.map((x) => (
        <Button key={x.id} onClick={() => setTab(x.id)} active={x.id === tab} variant="ghost">
          {x.label}
        </Button>
      ))}
      caption={t(current.caption, lang)}
    >
      <svg viewBox="0 0 900 320" className="h-auto w-full" role="img" aria-label={current.label}>
        <AnimatePresence mode="wait">
          <motion.g key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <Drawing />
          </motion.g>
        </AnimatePresence>
      </svg>
    </Playground>
  )
}
