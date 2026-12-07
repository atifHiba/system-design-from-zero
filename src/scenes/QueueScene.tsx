import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { t, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, type Pt } from '../components/diagram/Diagram'

type Msg = { id: number; tries: number; poison: boolean; returned?: boolean }
type Worker = { job: Msg | null; progress: number; downFor: number }
type Sim = { next: number; queue: Msg[]; workers: Worker[]; done: number; dlq: Msg[]; log: string }

const WORK_TICKS = 4
const MAX_TRIES = 3
const SLOTS = 8
const WORKER_Y = [70, 165, 260]

const newMsg = (id: number): Msg => ({ id, tries: 0, poison: id % 9 === 0 })
const start = (): Sim => ({
  next: 6,
  queue: [1, 2, 3, 4, 5].map(newMsg),
  workers: WORKER_Y.map(() => ({ job: null, progress: 0, downFor: 0 })),
  done: 0,
  dlq: [],
  log: '',
})

function step(s: Sim, active: number, tick: number, auto: boolean): Sim {
  let queue = [...s.queue]
  let { next, done, log } = s
  const dlq = [...s.dlq]
  if (auto && tick % 3 === 0) queue.push(newMsg(next++))
  const workers = s.workers.map((w, k) => {
    if (w.downFor > 0) return { ...w, downFor: w.downFor - 1 }
    if (k >= active) return w
    if (w.job) {
      const progress = w.progress + 1
      if (progress < WORK_TICKS) return { ...w, progress }
      const job = w.job
      if (job.poison) {
        const tries = job.tries + 1
        if (tries >= MAX_TRIES) {
          dlq.push({ ...job, tries })
          log = `#${job.id} → DLQ`
        } else {
          queue.push({ ...job, tries, returned: true })
          log = `#${job.id} failed (${tries}/${MAX_TRIES}) → retry`
        }
      } else {
        done++
        log = `#${job.id} ack ✓`
      }
      return { ...w, job: null, progress: 0 }
    }
    return w
  })
  // idle workers take the oldest message
  workers.forEach((w, k) => {
    if (k < active && w.downFor === 0 && !w.job && queue.length) {
      const [first, ...rest] = queue
      queue = rest
      workers[k] = { ...w, job: { ...first, returned: false }, progress: 0 }
    }
  })
  return { next, queue, workers, done, dlq: dlq.slice(-4), log }
}

export default function QueueScene({ lang }: { lang: Lang }) {
  const [sim, setSim] = useState(start)
  const [active, setActive] = useState(2)
  const [auto, setAuto] = useState(true)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setTick((x) => x + 1), 550)
    return () => window.clearInterval(id)
  }, [])
  useEffect(() => {
    if (tick > 0) setSim((s) => step(s, active, tick, auto))
  }, [tick]) // eslint-disable-line react-hooks/exhaustive-deps

  const burst = () =>
    setSim((s) => ({ ...s, queue: [...s.queue, ...Array.from({ length: 10 }, (_, k) => newMsg(s.next + k))], next: s.next + 10, log: '+10 orders' }))

  const crash = () =>
    setSim((s) => {
      const k = s.workers.findIndex((w) => w.job && w.downFor === 0)
      if (k < 0) return s
      const job = s.workers[k].job as Msg
      const workers = s.workers.map((w, j) => (j === k ? { job: null, progress: 0, downFor: 8 } : w))
      return { ...s, workers, queue: [{ ...job, returned: true }, ...s.queue], log: `worker ${k + 1} crashed: no ack → #${job.id} back in queue` }
    })

  const slotPos = (i: number): Pt => [230 + i * 38, 165]
  const workerPos = (k: number): Pt => [650, WORKER_Y[k]]

  // where each message is drawn
  const placed: { m: Msg; at: Pt; state: 'queue' | 'work' }[] = [
    ...sim.queue.slice(0, SLOTS).map((m, i) => ({ m, at: slotPos(i), state: 'queue' as const })),
    ...sim.workers.flatMap((w, k) => (w.job ? [{ m: w.job, at: [workerPos(k)[0] - 100, workerPos(k)[1]] as Pt, state: 'work' as const }] : [])),
  ]

  return (
    <Playground
      lang={lang}
      readout={`QUEUE ${sim.queue.length} · DONE ${sim.done} · DLQ ${sim.dlq.length}`}
      controls={
        <>
          <Button onClick={burst} variant="primary">+10 {t({ fr: 'commandes', en: 'orders' }, lang)}</Button>
          <span className="label ml-2 text-muted">Workers</span>
          {[1, 2, 3].map((n) => (
            <Button key={n} onClick={() => setActive(n)} active={n === active} variant="ghost">
              {n}
            </Button>
          ))}
          <Button onClick={crash} variant="outline">💥 {t({ fr: 'Crash worker', en: 'Crash worker' }, lang)}</Button>
          <span className="ml-auto" />
          <Button onClick={() => setAuto((a) => !a)} variant="ghost" active={auto}>
            {t({ fr: 'Flux continu', en: 'Steady flow' }, lang)}
          </Button>
          <Button onClick={() => setSim(start())} variant="ghost">
            Reset
          </Button>
        </>
      }
      caption={
        <span>
          <strong className="font-mono text-blue">{sim.log || t({ fr: 'Les workers prennent les messages un par un…', en: 'Workers take messages one by one…' }, lang)}</strong>
          {' · '}
          {t({ fr: 'Les messages multiples de 9 sont « empoisonnés » : 3 essais puis DLQ.', en: 'Messages that are multiples of 9 are “poisoned”: 3 tries then DLQ.' }, lang)}
        </span>
      }
    >
      <svg viewBox="0 0 900 330" className="h-auto w-full" role="img" aria-label="Message queue with workers">
        <Flow points={[[150, 165], [205, 165]]} flowing />
        {WORKER_Y.map((y, k) => (
          <Flow key={y} points={[[520, 165], [535, 165], [535, y], [585, y]]} flowing={k < active} />
        ))}
        <Node x={85} y={165} w={130} icon="server" title="API" sub="producer" active />

        {/* the queue */}
        <rect x={214} y={124} width={312} height={84} fill={COLOR.ink} />
        <rect x={210} y={120} width={312} height={84} fill={COLOR.white} stroke={COLOR.ink} strokeWidth={1.5} />
        <Label x={214} y={112} anchor="start" size={11} weight={600}>
          QUEUE · orders
        </Label>
        {sim.queue.length > SLOTS && (
          <Label x={516} y={112} anchor="end" size={11} color={COLOR.red} weight={600}>
            {`+${sim.queue.length - SLOTS} ${t({ fr: 'en attente', en: 'waiting' }, lang)}`}
          </Label>
        )}

        {/* workers */}
        {WORKER_Y.map((y, k) => {
          const w = sim.workers[k]
          const off = k >= active
          const down = w.downFor > 0
          return (
            <g key={y}>
              <Node x={720} y={y} w={140} h={60} icon="server" title={`WORKER ${k + 1}`} sub={down ? 'crashed…' : off ? 'off' : w.job ? `#${w.job.id} ${'▮'.repeat(w.progress + 1)}${'▯'.repeat(WORK_TICKS - 1 - w.progress)}` : 'idle'} status={off ? undefined : down ? 'down' : 'up'} active={!!w.job} dimmed={off} />
            </g>
          )
        })}

        {/* done + DLQ */}
        <Label x={860} y={318} anchor="end" size={11} color={COLOR.green} weight={600}>
          {`✓ ${sim.done} ack`}
        </Label>
        <rect x={210} y={250} width={312} height={56} fill="#fbece7" stroke={COLOR.red} />
        <Label x={222} y={270} anchor="start" size={11} weight={600} color={COLOR.red}>
          DEAD-LETTER QUEUE
        </Label>
        {sim.dlq.map((m, i) => (
          <g key={m.id}>
            <rect x={222 + i * 56} y={278} width={48} height={22} fill={COLOR.red} />
            <Label x={246 + i * 56} y={293} size={11} color={COLOR.white} weight={600}>
              {`#${m.id}`}
            </Label>
          </g>
        ))}

        <AnimatePresence>
          {placed.map(({ m, at, state }) => (
            <motion.g
              key={m.id}
              initial={{ x: 150, y: 165, opacity: 0 }}
              animate={{ x: at[0], y: at[1], opacity: 1 }}
              exit={{ x: 800, opacity: 0 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              style={{ pointerEvents: 'none' }}
            >
              <rect x={-15} y={-15} width={30} height={30} fill={m.poison && m.tries > 0 ? COLOR.red : state === 'work' ? COLOR.blue : m.returned ? COLOR.yellow : COLOR.blueSoft} stroke={m.poison ? COLOR.red : COLOR.blue} strokeWidth={1.5} />
              <text textAnchor="middle" y={4} fontSize={11} fontFamily="JetBrains Mono, monospace" fill={state === 'work' || (m.poison && m.tries > 0) ? COLOR.white : COLOR.ink}>
                {m.id}
              </text>
            </motion.g>
          ))}
        </AnimatePresence>
      </svg>
    </Playground>
  )
}
