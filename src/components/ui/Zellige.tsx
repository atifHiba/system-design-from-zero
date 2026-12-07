import { motion, useReducedMotion } from 'motion/react'

/**
 * The 8-point zellige star: two squares, one turned 45°.
 * It is the logo of the site, the tiles of the mosaic and the section markers.
 */
export function ZelligeStar({
  size = 24,
  color = '#5b4bdb',
  filled = false,
  spin = false,
  strokeWidth = 6,
  className,
  hole = true,
}: {
  size?: number
  color?: string
  filled?: boolean
  spin?: boolean
  strokeWidth?: number
  className?: string
  hole?: boolean
}) {
  const reduce = useReducedMotion()
  return (
    <motion.svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      animate={spin && !reduce ? { rotate: 360 } : undefined}
      transition={spin ? { duration: 24, repeat: Infinity, ease: 'linear' } : undefined}
      aria-hidden
    >
      <g fill={filled ? color : 'none'} stroke={color} strokeWidth={strokeWidth} strokeLinejoin="round">
        <rect x="21" y="21" width="58" height="58" />
        <polygon points="50,9 91,50 50,91 9,50" />
      </g>
      {hole && <circle cx="50" cy="50" r="11" fill={filled ? '#fbf6ec' : color} />}
    </motion.svg>
  )
}

/** A horizontal band of small stars, used as a separator (like a zellige border). */
export function ZelligeBand({ colors = ['#5b4bdb', '#f2a93b', '#c8553d', '#1f9d7a'], count = 40, size = 14 }: { colors?: string[]; count?: number; size?: number }) {
  return (
    <div className="flex items-center gap-1.5 overflow-hidden" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <motion.span key={i} initial={{ opacity: 0, rotate: -45 }} whileInView={{ opacity: 1, rotate: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.015, duration: 0.4 }} className="shrink-0">
          <ZelligeStar size={size} color={colors[i % colors.length]} filled={i % 2 === 0} strokeWidth={8} />
        </motion.span>
      ))}
    </div>
  )
}
