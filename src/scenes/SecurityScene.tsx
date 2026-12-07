import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { t, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

const CAPACITY = 5
const REFILL_MS = 1000

type Shot = { id: number; ok: boolean }

function RateLimit({ lang }: { lang: Lang }) {
  const [tokens, setTokens] = useState(CAPACITY)
  const [shots, setShots] = useState<Shot[]>([])
  const [bot, setBot] = useState(false)
  const tokensRef = useRef(CAPACITY)
  const idRef = useRef(0)

  useEffect(() => {
    const id = window.setInterval(() => {
      tokensRef.current = Math.min(CAPACITY, tokensRef.current + 1)
      setTokens(tokensRef.current)
    }, REFILL_MS)
    return () => window.clearInterval(id)
  }, [])

  const send = (n: number) => {
    for (let k = 0; k < n; k++) {
      window.setTimeout(() => {
        const ok = tokensRef.current > 0
        if (ok) tokensRef.current -= 1
        setTokens(tokensRef.current)
        const shot = { id: ++idRef.current, ok }
        setShots((s) => [...s, shot].slice(-12))
      }, k * 140)
    }
  }

  useEffect(() => {
    if (!bot) return
    const id = window.setInterval(() => send(1), 260)
    return () => window.clearInterval(id)
  }, [bot]) // eslint-disable-line react-hooks/exhaustive-deps

  const blocked = shots.filter((s) => !s.ok).length
  const last = shots[shots.length - 1]
  const toLim: Pt[] = [[160, 120], [330, 120]]
  const toApi: Pt[] = [[490, 120], [650, 120]]

  return (
    <Playground
      lang={lang}
      readout={last ? (last.ok ? '200 OK' : '429 TOO MANY') : `${tokens}/${CAPACITY} TOKENS`}
      controls={
        <>
          <Button onClick={() => send(1)} variant="primary">
            {t({ fr: '1 requête', en: '1 request' }, lang)}
          </Button>
          <Button onClick={() => send(10)} variant="outline">
            {t({ fr: 'Rafale ×10', en: 'Burst ×10' }, lang)}
          </Button>
          <Button onClick={() => setBot((b) => !b)} active={bot} variant="ghost">
            🤖 {t({ fr: 'Bot (4 req/s)', en: 'Bot (4 req/s)' }, lang)}
          </Button>
        </>
      }
      caption={
        <span>
          {t({ fr: `Seau de ${CAPACITY} jetons, +1 jeton par seconde. Une requête = un jeton ; seau vide = 429 avec Retry-After. Bloquées sur les 12 dernières :`, en: `Bucket of ${CAPACITY} tokens, +1 token per second. One request = one token; empty bucket = 429 with Retry-After. Blocked among the last 12:` }, lang)}{' '}
          <strong className="font-mono text-red">{blocked}</strong>
        </span>
      }
    >
      <svg viewBox="0 0 900 330" className="h-auto w-full" role="img" aria-label="Token bucket rate limiter">
        <Flow points={toLim} flowing={bot} />
        <Flow points={toApi} flowing={bot} />
        <Node x={90} y={120} w={140} icon="client" title="CLIENT" sub="IP 41.250.x.x" active />
        <Node x={720} y={120} w={140} icon="server" title="API" sub="/v1/login" active />
        {/* bucket */}
        <rect x={334} y={54} width={156} height={140} fill={COLOR.ink} />
        <rect x={330} y={50} width={156} height={140} fill={COLOR.white} stroke={COLOR.ink} strokeWidth={1.5} />
        <Label x={408} y={72} size={12} weight={600}>
          RATE LIMITER
        </Label>
        <Label x={408} y={88} size={10.5} color={COLOR.muted}>
          token bucket · Redis
        </Label>
        {Array.from({ length: CAPACITY }, (_, k) => (
          <motion.rect
            key={k}
            x={346 + k * 26}
            y={110}
            width={20}
            height={20}
            animate={{ fill: k < tokens ? COLOR.yellow : COLOR.white, scale: k < tokens ? 1 : 0.8 }}
            stroke={COLOR.ink}
            strokeWidth={1}
          />
        ))}
        <Label x={408} y={160} size={13} weight={600} color={tokens ? COLOR.ink : COLOR.red}>
          {`${tokens} / ${CAPACITY}`}
        </Label>

        {/* request log */}
        <Label x={40} y={238} anchor="start" size={11} weight={600} color={COLOR.muted}>
          {t({ fr: 'DERNIÈRES RÉPONSES', en: 'LATEST RESPONSES' }, lang)}
        </Label>
        {shots.map((s, k) => (
          <g key={s.id}>
            <rect x={40 + k * 68} y={250} width={60} height={40} fill={s.ok ? '#e6f4ef' : '#fbece7'} stroke={s.ok ? COLOR.green : COLOR.red} />
            <Label x={70 + k * 68} y={275} size={13} weight={600} color={s.ok ? COLOR.green : COLOR.red}>
              {s.ok ? '200' : '429'}
            </Label>
          </g>
        ))}

        {shots.slice(-4).map((s) => (
          <g key={`p-${s.id}`}>
            <Packet path={s.ok ? [...toLim, [408, 120], ...toApi] : toLim} duration={s.ok ? 0.9 : 0.45} color={COLOR.blue} />
            <Packet path={s.ok ? [...toApi].reverse() : [...toLim].reverse()} delay={s.ok ? 0.9 : 0.45} duration={0.45} color={s.ok ? COLOR.green : COLOR.red} />
          </g>
        ))}
      </svg>
    </Playground>
  )
}

const USERS_TABLE = [
  ['1', 'sara', 'admin'],
  ['2', 'bilal', 'editor'],
  ['3', 'lina', 'viewer'],
  ['4', 'omar', 'viewer'],
  ['5', 'root', 'admin'],
]
const INPUTS = ['lina', "x' OR '1'='1"]

function Injection({ lang }: { lang: Lang }) {
  const [input, setInput] = useState(1)
  const [safe, setSafe] = useState(false)
  const value = INPUTS[input]
  const injected = !safe && input === 1
  const rows = injected ? USERS_TABLE : safe && input === 1 ? [] : USERS_TABLE.filter((r) => r[1] === value)

  return (
    <Playground
      lang={lang}
      readout={injected ? `⚠ ${rows.length} ROWS LEAKED` : `${rows.length} ROW${rows.length === 1 ? '' : 'S'}`}
      controls={
        <>
          <span className="label text-muted">?name=</span>
          {INPUTS.map((v, k) => (
            <Button key={v} onClick={() => setInput(k)} active={k === input} variant="ghost">
              <span className="normal-case">{v}</span>
            </Button>
          ))}
          <span className="ml-3" />
          <Button onClick={() => setSafe(false)} active={!safe} variant="ghost">
            ❌ {t({ fr: 'Concaténée', en: 'Concatenated' }, lang)}
          </Button>
          <Button onClick={() => setSafe(true)} active={safe} variant="ghost">
            ✅ {t({ fr: 'Paramétrée', en: 'Parameterized' }, lang)}
          </Button>
        </>
      }
      caption={
        <span>
          {injected
            ? t({ fr: 'La saisie ferme la chaîne avec \' puis ajoute OR \'1\'=\'1\', toujours vrai : la base renvoie TOUS les utilisateurs.', en: 'The input closes the string with \' then adds OR \'1\'=\'1\', always true: the database returns EVERY user.' }, lang)
            : safe
              ? t({ fr: 'La valeur voyage à part ($1) : la base la traite comme un simple texte, jamais comme du SQL.', en: 'The value travels separately ($1): the database treats it as plain text, never as SQL.' }, lang)
              : t({ fr: 'Avec une saisie normale, la requête concaténée fonctionne… jusqu’au jour où un attaquant écrit du SQL.', en: 'With normal input, the concatenated query works… until an attacker types SQL.' }, lang)}
        </span>
      }
    >
      <div className="grid gap-4 p-2 sm:grid-cols-[1.3fr_1fr]">
        <div className="border border-ink bg-ink p-4 font-mono text-[0.85rem] leading-relaxed text-white shadow-[4px_4px_0_#5b4bdb]">
          <div className="label mb-2 text-yellow">{t({ fr: 'Requête envoyée à la base', en: 'Query sent to the database' }, lang)}</div>
          {safe ? (
            <>
              <div>
                SELECT * FROM users WHERE name = <span className="bg-blue px-1">$1</span>
              </div>
              <div className="mt-2 text-[#a9a6bd]">
                params: [<span className="text-yellow">"{value}"</span>]
              </div>
            </>
          ) : (
            <div>
              SELECT * FROM users WHERE name = '<span className={injected ? 'bg-red px-0.5' : 'bg-blue px-0.5'}>{value}</span>'
            </div>
          )}
        </div>
        <div className="border border-line bg-white">
          <div className="label border-b border-line px-3 py-2 text-muted">users · {t({ fr: 'résultat', en: 'result' }, lang)}</div>
          <table className="w-full font-mono text-[0.82rem]">
            <tbody>
              {USERS_TABLE.map((r) => {
                const hit = rows.includes(r)
                return (
                  <motion.tr key={r[0]} animate={{ backgroundColor: hit ? (injected ? '#fbece7' : '#e6f4ef') : '#ffffff', opacity: hit ? 1 : 0.3 }} className="border-b border-line last:border-0">
                    {r.map((c, k) => (
                      <td key={k} className="px-3 py-1.5">
                        {c}
                      </td>
                    ))}
                  </motion.tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Playground>
  )
}

export default function SecurityScene({ lang }: { lang: Lang }) {
  const [tab, setTab] = useState<'rate' | 'sql'>('rate')
  return (
    <div>
      <div className="-mb-6 mt-8 flex gap-2">
        <Button onClick={() => setTab('rate')} active={tab === 'rate'} variant="ghost">
          1 · Rate limiting
        </Button>
        <Button onClick={() => setTab('sql')} active={tab === 'sql'} variant="ghost">
          2 · SQL injection
        </Button>
      </div>
      {tab === 'rate' ? <RateLimit lang={lang} /> : <Injection lang={lang} />}
    </div>
  )
}
