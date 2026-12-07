import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { t, UI, type L, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Node, Packet, type Pt } from '../components/diagram/Diagram'

const TO_DNS: Pt[] = [[150, 176], [150, 70], [372, 70]]
const FROM_DNS: Pt[] = [...TO_DNS].reverse()
const TO_SERVER: Pt[] = [[228, 214], [672, 214]]
const FROM_SERVER: Pt[] = [...TO_SERVER].reverse()

// The 4 steps of one request. Each step = one packet + one line in the log.
const STEPS: { text: L; path: Pt[]; label: string; color: string; log: string; wire: 'dns' | 'server' }[] = [
  {
    text: { fr: '① Le client demande au DNS : quelle est l’IP de app.demo.com ?', en: '① The client asks the DNS: what is the IP of app.demo.com?' },
    path: TO_DNS,
    label: 'app.demo.com ?',
    color: COLOR.blue,
    log: '→ DNS query   app.demo.com',
    wire: 'dns',
  },
  {
    text: { fr: '② Le DNS répond avec l’IP address du serveur.', en: '② The DNS answers with the server’s IP address.' },
    path: FROM_DNS,
    label: '15.125.23.214',
    color: COLOR.green,
    log: '← DNS answer  15.125.23.214',
    wire: 'dns',
  },
  {
    text: { fr: '③ Le client envoie une HTTP request à cette IP.', en: '③ The client sends an HTTP request to that IP.' },
    path: TO_SERVER,
    label: 'GET /products/42',
    color: COLOR.blue,
    log: '→ GET /products/42 HTTP/1.1',
    wire: 'server',
  },
  {
    text: { fr: '④ Le serveur répond : 200 OK avec du JSON.', en: '④ The server answers: 200 OK with JSON.' },
    path: FROM_SERVER,
    label: '200 OK · JSON',
    color: COLOR.green,
    log: '← 200 OK  {"id": 42, "name": "Crayon box"}',
    wire: 'server',
  },
]
const STEP_TIME = 1.7

const IDLE: L = {
  fr: 'Clique sur « Lancer » pour suivre une requête, du nom de domaine jusqu’à la réponse JSON.',
  en: 'Click “Run” to follow one request, from the domain name to the JSON response.',
}
const DONE: L = {
  fr: '✓ Terminé : DNS → IP → HTTP request → HTTP response. C’est le chemin de chaque requête.',
  en: '✓ Done: DNS → IP → HTTP request → HTTP response. That is the path of every request.',
}

export default function SingleServerScene({ lang }: { lang: Lang }) {
  const [run, setRun] = useState(0)
  const [step, setStep] = useState(-1) // -1 idle, 0..3 running, 4 done

  useEffect(() => {
    if (run === 0) return
    const timers = STEPS.map((_, i) => setTimeout(() => setStep(i), i * STEP_TIME * 1000))
    timers.push(setTimeout(() => setStep(STEPS.length), STEPS.length * STEP_TIME * 1000))
    return () => timers.forEach(clearTimeout)
  }, [run])

  const current = STEPS[step]
  const readout = step < 0 ? 'READY' : step >= STEPS.length ? 'DONE ✓' : `STEP ${step + 1}/${STEPS.length}`

  return (
    <Playground
      lang={lang}
      readout={readout}
      controls={
        <Button
          variant="primary"
          onClick={() => {
            setStep(-1)
            setRun((r) => r + 1)
          }}
        >
          ▶ {t(run === 0 ? UI.play : UI.replay, lang)}
        </Button>
      }
      caption={
        <AnimatePresence mode="wait">
          <motion.p key={step} className="m-0" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            {t(current ? current.text : step < 0 ? IDLE : DONE, lang)}
          </motion.p>
        </AnimatePresence>
      }
    >
      <svg viewBox="0 0 900 290" className="h-auto w-full" role="img" aria-label="Client → DNS → Server">
        <Flow points={TO_DNS} flowing={current?.wire === 'dns'} />
        <Flow points={TO_SERVER} flowing={current?.wire === 'server'} />
        <Node x={150} y={214} w={160} icon="client" title="CLIENT" sub="app.demo.com" active={step >= 0 && step < 4} />
        <Node x={450} y={70} w={160} icon="dns" title="DNS" sub="name → IP" active={current?.wire === 'dns'} />
        <Node x={750} y={214} w={170} icon="server" title="SERVER" sub="15.125.23.214" status="up" active={current?.wire === 'server'} />
        {current && <Packet key={`${run}-${step}`} path={current.path} duration={STEP_TIME - 0.25} color={current.color} label={current.label} />}
      </svg>

      {/* request log, like a terminal */}
      <div className="mx-2 mt-3 min-h-[7.5rem] bg-ink px-4 py-3 font-mono text-[0.8rem] leading-relaxed text-white sm:mx-0">
        <p className="m-0 text-white/50">$ curl https://app.demo.com/products/42</p>
        {STEPS.slice(0, Math.max(0, Math.min(step + 1, STEPS.length))).map((s, i) => (
          <motion.p key={`${run}-${i}`} className={`m-0 whitespace-pre ${s.color === COLOR.green ? 'text-[#7ee2a8]' : 'text-[#aab6ff]'}`} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }}>
            {s.log}
          </motion.p>
        ))}
      </div>
    </Playground>
  )
}
