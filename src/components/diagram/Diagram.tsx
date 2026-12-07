import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'
import { GLYPHS, type GlyphName } from './glyphs'

/*
 * Building blocks for every animated diagram (SVG).
 * Colors match the design tokens in index.css.
 */
export const COLOR = {
  ink: '#1b1a2e',
  muted: '#6b6880',
  line: '#e6decf',
  blue: '#5b4bdb',
  blueSoft: '#efecfb',
  yellow: '#f2a93b',
  green: '#1f9d7a',
  red: '#c8553d',
  white: '#ffffff',
}
const MONO = 'JetBrains Mono, monospace'

export type Pt = [number, number]

/** A pixel icon drawn at (x, y), each pixel = `px` units. */
export function Glyph({ name, x, y, px = 3, color = COLOR.ink }: { name: GlyphName; x: number; y: number; px?: number; color?: string }) {
  return (
    <g shapeRendering="crispEdges">
      {GLYPHS[name].flatMap((row, j) =>
        [...row].map((ch, i) =>
          ch === '#' ? <rect key={`${i}-${j}`} x={x + i * px} y={y + j * px} width={px} height={px} fill={color} /> : null,
        ),
      )}
    </g>
  )
}

/** SVG text in mono font. */
export function Label({
  x,
  y,
  children,
  size = 13,
  color = COLOR.ink,
  anchor = 'middle',
  weight = 400,
}: {
  x: number
  y: number
  children: ReactNode
  size?: number
  color?: string
  anchor?: 'start' | 'middle' | 'end'
  weight?: number
}) {
  return (
    <text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor} fontFamily={MONO} fontWeight={weight}>
      {children}
    </text>
  )
}

/**
 * A component box (client, server, database…) centered on (x, y).
 * Square corners + hard shadow = the "engineering" look.
 */
export function Node({
  x,
  y,
  w = 150,
  h = 64,
  icon,
  title,
  sub,
  status,
  active = false,
  dimmed = false,
}: {
  x: number
  y: number
  w?: number
  h?: number
  icon?: GlyphName
  title: string
  sub?: string
  status?: 'up' | 'down'
  active?: boolean
  dimmed?: boolean
}) {
  const left = x - w / 2
  const top = y - h / 2
  const stroke = active ? COLOR.blue : COLOR.ink
  return (
    <g opacity={dimmed ? 0.35 : 1}>
      <rect x={left + 4} y={top + 4} width={w} height={h} rx={10} fill={stroke} opacity={0.9} />
      <rect x={left} y={top} width={w} height={h} rx={10} fill={active ? COLOR.blueSoft : COLOR.white} stroke={stroke} strokeWidth={1.5} />
      {icon && <Glyph name={icon} x={left + 12} y={y - 12} color={active ? COLOR.blue : COLOR.ink} />}
      <Label x={icon ? left + 46 : x} y={sub ? y - 3 : y + 5} anchor={icon ? 'start' : 'middle'} weight={600} color={stroke}>
        {title}
      </Label>
      {sub && (
        <Label x={icon ? left + 46 : x} y={y + 15} anchor={icon ? 'start' : 'middle'} size={11} color={COLOR.muted}>
          {sub}
        </Label>
      )}
      {status && <circle cx={left + w - 12} cy={top + 12} r={4.5} fill={status === 'up' ? COLOR.green : COLOR.red} />}
    </g>
  )
}

/** A connection between components. When `flowing`, the dashes move to show the direction. */
export function Flow({ points, flowing = false, color = COLOR.muted }: { points: Pt[]; flowing?: boolean; color?: string }) {
  const reduce = useReducedMotion()
  const d = 'M' + points.map((p) => p.join(' ')).join(' L')
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={flowing ? COLOR.blue : color}
      strokeWidth={1.5}
      strokeDasharray="5 6"
      animate={flowing && !reduce ? { strokeDashoffset: [0, -22] } : { strokeDashoffset: 0 }}
      transition={flowing ? { duration: 0.8, repeat: Infinity, ease: 'linear' } : { duration: 0 }}
    />
  )
}

/** A data packet: a small blue square that travels along points, with an optional label. */
export function Packet({
  path,
  delay = 0,
  duration = 1.2,
  color = COLOR.blue,
  label,
  repeat = false,
  repeatDelay = 0,
}: {
  path: Pt[]
  delay?: number
  duration?: number
  color?: string
  label?: string
  repeat?: boolean
  repeatDelay?: number
}) {
  const reduce = useReducedMotion()
  if (reduce) return null
  const n = path.length
  const w = label ? label.length * 7.6 + 16 : 0
  return (
    <motion.g
      style={{ pointerEvents: 'none' }}
      initial={{ x: path[0][0], y: path[0][1], opacity: 0 }}
      animate={{
        x: path.map((p) => p[0]),
        y: path.map((p) => p[1]),
        opacity: n === 2 ? [0, 1, 1, 0] : path.map((_, i) => (i === 0 || i === n - 1 ? 0 : 1)),
      }}
      transition={{ duration, delay, ease: 'easeInOut', repeat: repeat ? Infinity : 0, repeatDelay }}
    >
      <rect x={-6} y={-6} width={12} height={12} rx={3} fill={color} />
      {label && (
        <g transform="translate(0 -24)">
          <rect x={-w / 2} y={-12} width={w} height={20} rx={10} fill={color} />
          <text textAnchor="middle" y={2} fontSize={11.5} fontFamily={MONO} fill={COLOR.white}>
            {label}
          </text>
        </g>
      )}
    </motion.g>
  )
}

/** Arrow head marker; add `<ArrowDefs />` once in an <svg>, then markerEnd="url(#arrow)". */
export function ArrowDefs({ id = 'arrow', color = COLOR.ink }: { id?: string; color?: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 Z" fill={color} />
      </marker>
    </defs>
  )
}
