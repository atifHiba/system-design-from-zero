import { motion, useReducedMotion } from 'motion/react'

/*
 * Wahiba's pixel-art avatar (20 x 22 pixels), drawn from her photo:
 * long dark-brown hair with a center part, brown eyes, rosy cheeks, black top.
 * Each letter is one pixel color. "." = transparent.
 */
const PIXELS = [
  '......HHHHHHHH......',
  '....HHHHHHHHHHHH....',
  '...HHHHHHHHHHHHHH...',
  '..HHHHhhHHHHhhHHHH..',
  '..HHHHHHHSSHHHHHHH..',
  '..HHHHHHSSSSHHHHHH..',
  '.HHHHSSSSSSSSSSHHHH.',
  '.HHHSSHHSSSSHHSSHHH.',
  '.HHHSS..SSSS..SSHHH.',
  '.HHHSS..SSSS..SSHHH.',
  '.HHHSBSSSSSSSSBSHHH.',
  '.HHHSSSSSMMSSSSSHHH.',
  '.HHHHSSSSSSSSSSHHHH.',
  '.HHHHHSSSSSSSSHHHHH.',
  '.HHHHHHsSSSSsHHHHHH.',
  '.HHHHHHHNNNNHHHHHHH.',
  'HHHHHHTTNNNNTTHHHHHH',
  'HHHHTTTTTTTTTTTTHHHH',
  'HHHTTTTTTTTTTTTTTHHH',
  'HHTTTTTTTTTTTTTTTTHH',
  '.TTTTTTTTTTTTTTTTTT.',
  '.TTTTTTTTTTTTTTTTTT.',
]

const COLORS: Record<string, string> = {
  H: '#3b2a20', // hair
  h: '#6a4a36', // hair shine
  S: '#f2c9ae', // skin
  s: '#e0ae92', // skin shadow
  N: '#e0ae92', // neck
  B: '#f08a8a', // blush
  M: '#b8504a', // mouth
  T: '#1c1c28', // black top
}

// The eyes are drawn on their own layer so they can blink.
const EYES = [
  { x: 6, y: 8 },
  { x: 12, y: 8 },
]

export default function PixelAvatar({ size = 96, framed = true }: { size?: number; framed?: boolean }) {
  const reduce = useReducedMotion()
  const cells: { x: number; y: number; c: string }[] = []
  PIXELS.forEach((row, y) =>
    [...row].forEach((ch, x) => {
      if (COLORS[ch]) cells.push({ x, y, c: COLORS[ch] })
    }),
  )

  return (
    <div
      className={`relative inline-block shrink-0 ${framed ? 'border-2 border-ink bg-blue-soft shadow-[4px_4px_0_#1b1a2e]' : ''}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="-2 -1 24 23" width={size} height={size} shapeRendering="crispEdges" role="img" aria-label="Wahiba Atif">
        <motion.g
          animate={reduce ? undefined : { y: [0, -0.5, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          {cells.map((p) => (
            <rect key={`${p.x}-${p.y}`} x={p.x} y={p.y} width={1.02} height={1.02} fill={p.c} />
          ))}
          {EYES.map((e) => (
            <motion.g
              key={e.x}
              animate={reduce ? undefined : { scaleY: [1, 1, 0.15, 1, 1] }}
              transition={{ duration: 4, times: [0, 0.9, 0.93, 0.96, 1], repeat: Infinity }}
            >
              <rect x={e.x} y={e.y} width={2} height={2} fill="#2a1b14" />
              <rect x={e.x + 1} y={e.y} width={1} height={1} fill="#ffffff" />
            </motion.g>
          ))}
        </motion.g>
      </svg>
    </div>
  )
}
