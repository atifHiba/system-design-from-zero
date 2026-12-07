import { useEffect, useState } from 'react'
import { t, type Lang, type L } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

type Hop = { path: Pt[]; label: string; color?: string; at: number }
type Step = { title: L; hops: Hop[]; active: ('browser' | 'api' | 'redis' | 'db')[]; note: L }

const B_A: Pt[] = [[160, 165], [355, 165]]
const A_R: Pt[] = [[505, 150], [600, 150], [600, 75], [685, 75]]
const A_D: Pt[] = [[505, 180], [600, 180], [600, 255], [685, 255]]
const rev = (p: Pt[]) => [...p].reverse()

const LOGIN: Hop[] = [
  { path: B_A, label: 'POST /login', at: 0 },
  { path: A_D, label: 'find user', at: 0.6 },
  { path: rev(A_D), label: 'bcrypt ✓', color: COLOR.green, at: 1.2 },
]

const SESSION: Step[] = [
  {
    title: { fr: '1 · Login', en: '1 · Login' },
    hops: [...LOGIN, { path: A_R, label: 'SET sess_a91f', at: 1.8 }, { path: rev(B_A), label: 'Set-Cookie: sid', color: COLOR.green, at: 2.4 }],
    active: ['browser', 'api', 'db', 'redis'],
    note: { fr: 'Le mot de passe est vérifié une fois (hash bcrypt). Le serveur crée la session dans Redis et renvoie seulement son id dans un cookie HttpOnly.', en: 'The password is checked once (bcrypt hash). The server creates the session in Redis and only returns its id in an HttpOnly cookie.' },
  },
  {
    title: { fr: '2 · Requête suivante', en: '2 · Next request' },
    hops: [{ path: B_A, label: 'GET /me + cookie', at: 0 }, { path: A_R, label: 'GET sess_a91f', at: 0.6 }, { path: rev(A_R), label: 'user 7', color: COLOR.green, at: 1.2 }, { path: rev(B_A), label: '200 { id: 7 }', color: COLOR.green, at: 1.8 }],
    active: ['browser', 'api', 'redis'],
    note: { fr: 'Le navigateur renvoie le cookie automatiquement. N’importe quel serveur lit la session dans Redis : une lecture par requête.', en: 'The browser sends the cookie automatically. Any server reads the session in Redis: one read per request.' },
  },
  {
    title: { fr: '3 · Déconnexion', en: '3 · Logout' },
    hops: [{ path: B_A, label: 'POST /logout', at: 0 }, { path: A_R, label: 'DEL sess_a91f', color: COLOR.red, at: 0.6 }, { path: B_A, label: 'GET /me + cookie', at: 1.4 }, { path: rev(B_A), label: '401', color: COLOR.red, at: 2.0 }],
    active: ['browser', 'api', 'redis'],
    note: { fr: 'Révocation immédiate : la session n’existe plus, la requête suivante reçoit 401.', en: 'Immediate revocation: the session no longer exists, the next request gets 401.' },
  },
]

const JWT: Step[] = [
  {
    title: { fr: '1 · Login', en: '1 · Login' },
    hops: [...LOGIN, { path: rev(B_A), label: 'access + refresh', color: COLOR.green, at: 1.8 }],
    active: ['browser', 'api', 'db'],
    note: { fr: 'Le serveur signe un access token (15 min) avec sa clé secrète, et un refresh token (7 jours). Aucune session stockée.', en: 'The server signs an access token (15 min) with its secret key, plus a refresh token (7 days). No session stored.' },
  },
  {
    title: { fr: '2 · Requête suivante', en: '2 · Next request' },
    hops: [{ path: B_A, label: 'Bearer eyJ…', at: 0 }, { path: rev(B_A), label: '200 { id: 7 }', color: COLOR.green, at: 1.0 }],
    active: ['browser', 'api'],
    note: { fr: 'L’API vérifie la signature en mémoire : pas de Redis, pas de base. Chaque serveur peut le faire seul (stateless).', en: 'The API verifies the signature in memory: no Redis, no database. Every server can do it alone (stateless).' },
  },
  {
    title: { fr: '3 · Token expiré', en: '3 · Expired token' },
    hops: [{ path: B_A, label: 'Bearer eyJ… (exp)', at: 0 }, { path: rev(B_A), label: '401 expired', color: COLOR.red, at: 0.6 }, { path: B_A, label: 'POST /refresh', at: 1.3 }, { path: A_D, label: 'refresh valid?', at: 1.9 }, { path: rev(A_D), label: '✓', color: COLOR.green, at: 2.5 }, { path: rev(B_A), label: 'new access', color: COLOR.green, at: 3.1 }],
    active: ['browser', 'api', 'db'],
    note: { fr: 'Après 15 min, l’access token expire. Le refresh token (vérifié en base, donc révocable) en donne un nouveau.', en: 'After 15 min the access token expires. The refresh token (checked in the database, so revocable) gets a new one.' },
  },
]

const HEADER = '{"alg":"HS256","typ":"JWT"}'
const PAYLOAD = '{"sub":7,"role":"editor","exp":1767225600}'
const b64 = (s: string) => btoa(s).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_')

export default function AuthScene({ lang }: { lang: Lang }) {
  const [mode, setMode] = useState<'session' | 'jwt'>('session')
  const [i, setI] = useState(0)
  const [run, setRun] = useState(0)
  const [playing, setPlaying] = useState(true)
  const steps = mode === 'session' ? SESSION : JWT
  const s = steps[i]

  useEffect(() => {
    if (!playing) return
    const last = Math.max(...s.hops.map((h) => h.at)) + 0.6
    const id = window.setTimeout(() => {
      setI((x) => (x + 1) % steps.length)
      setRun((r) => r + 1)
    }, (last + 2.2) * 1000)
    return () => window.clearTimeout(id)
  }, [playing, i, mode, run, s.hops, steps.length])

  const go = (k: number) => {
    setI(k)
    setRun((r) => r + 1)
  }
  const on = (n: Step['active'][number]) => s.active.includes(n)

  return (
    <Playground
      lang={lang}
      readout={`${mode === 'session' ? 'SESSION' : 'JWT'} · ${t(s.title, lang).toUpperCase()}`}
      controls={
        <>
          <Button onClick={() => { setMode('session'); go(0) }} active={mode === 'session'} variant="ghost">Session + cookie</Button>
          <Button onClick={() => { setMode('jwt'); go(0) }} active={mode === 'jwt'} variant="ghost">JWT</Button>
          <span className="ml-3" />
          {steps.map((st, k) => (
            <Button key={k} onClick={() => go(k)} active={k === i} variant="ghost">
              {t(st.title, lang)}
            </Button>
          ))}
          <span className="ml-auto" />
          <Button onClick={() => setPlaying((p) => !p)} variant="outline">
            {playing ? '❚❚ Pause' : '▶ Play'}
          </Button>
        </>
      }
      caption={
        <div>
          <p>{t(s.note, lang)}</p>
          {mode === 'jwt' && (
            <div className="mt-3 border border-line bg-white p-3 font-mono text-[0.78rem]">
              <div className="break-all">
                <span className="text-red">{b64(HEADER)}</span>.<span className="text-blue">{b64(PAYLOAD)}</span>.<span className="text-green">kF2x9QmZr7…</span>
              </div>
              <div className="mt-2 grid gap-1 break-all">
                <span><span className="text-red">header</span> {HEADER}</span>
                <span><span className="text-blue">payload</span> {PAYLOAD}</span>
                <span><span className="text-green">signature</span> HMAC(header.payload, SECRET)</span>
              </div>
            </div>
          )}
        </div>
      }
    >
      <svg viewBox="0 0 900 330" className="h-auto w-full" role="img" aria-label="Authentication flow">
        <Flow points={B_A} flowing={on('api')} />
        <Flow points={A_R} flowing={on('redis')} />
        <Flow points={A_D} flowing={on('db')} />
        <Node x={90} y={165} w={140} icon="client" title="BROWSER" sub={mode === 'session' ? 'cookie: sid' : 'access token'} active={on('browser')} />
        <Node x={430} y={165} w={150} icon="server" title="API ×10" sub={mode === 'session' ? 'stateful' : 'stateless'} active={on('api')} />
        <Node x={760} y={75} w={150} icon="database" title="REDIS" sub={mode === 'session' ? 'sessions' : 'not needed'} active={on('redis')} dimmed={mode === 'jwt'} />
        <Node x={760} y={255} w={150} icon="database" title="DB" sub="users, refresh" active={on('db')} />
        {mode === 'session' && (
          <g>
            <rect x={690} y={118} width={140} height={22} fill={COLOR.blueSoft} stroke={COLOR.blue} opacity={i === 2 ? 0.25 : 1} />
            <Label x={760} y={133} size={11} color={COLOR.blue}>
              {i === 2 ? 'sess_a91f ✕' : 'sess_a91f → 7'}
            </Label>
          </g>
        )}
        {mode === 'jwt' && i === 1 && (
          <g>
            <rect x={355} y={212} width={150} height={24} fill="#e6f4ef" stroke={COLOR.green} />
            <Label x={430} y={228} size={11} color={COLOR.green}>
              verify(signature) ✓
            </Label>
          </g>
        )}
        {s.hops.map((h, k) => (
          <Packet key={`${mode}-${run}-${k}`} path={h.path} delay={h.at} duration={0.6} label={h.label} color={h.color ?? COLOR.blue} />
        ))}
      </svg>
    </Playground>
  )
}
