import { useEffect, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'

/** A number that counts up to its value. */
export default function CountUp({ to, duration = 1.2 }: { to: number; duration?: number }) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? to : 0)
  useEffect(() => {
    if (reduce) return setN(to)
    const c = animate(0, to, { duration, ease: 'easeOut', onUpdate: (v) => setN(Math.round(v)) })
    return () => c.stop()
  }, [to, duration, reduce])
  return <>{n}</>
}
