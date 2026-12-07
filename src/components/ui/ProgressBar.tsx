import { motion, useScroll, useSpring } from 'motion/react'

/** A thin blue bar at the top of the page that fills as you read. */
export default function ProgressBar() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return <motion.div className="fixed left-0 right-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-blue via-yellow to-red" style={{ scaleX }} />
}
