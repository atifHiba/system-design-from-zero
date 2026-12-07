import { useEffect, useRef, useState } from 'react'
import { t, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

const ALPHABET = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
function base62Steps(id: number) {
  const steps: { n: number; r: number }[] = []
  let n = id
  while (n > 0) {
    steps.push({ n, r: n % 62 })
    n = Math.floor(n / 62)
  }
  return { code: steps.map((s) => ALPHABET[s.r]).reverse().join(''), steps }
}

const URLS = ['https://shop.demo.com/products/desk-oak-160cm?color=natural&ref=newsletter', 'https://blog.demo.com/2026/12/system-design-from-zero-part-22', 'https://maps.demo.com/place/casablanca-morocco/@33.57,-7.58,12z']
const FIRST_ID = 3_844_000 // first ID of this server's range

type Link = { id: number; code: string; url: string; cached: boolean; visits: number }
type Action = { kind: 'create' | 'hit' | 'miss'; code: string; run: number }

const C_A: Pt[] = [[160, 165], [235, 165]]
const A_G: Pt[] = [[365, 150], [420, 150], [420, 60], [470, 60]]
const A_C: Pt[] = [[365, 165], [470, 165]]
const C_D: Pt[] = [[610, 165], [700, 165]]
const A_D: Pt[] = [[365, 180], [420, 180], [420, 285], [770, 285], [770, 197]]
const rev = (p: Pt[]) => [...p].reverse()

export default function ShortenerScene({ lang }: { lang: Lang }) {
  const [links, setLinks] = useState<Link[]>([])
  const [action, setAction] = useState<Action | null>(null)
  const [stats, setStats] = useState({ hits: 0, misses: 0 })
  const run = useRef(0)
  const nextId = FIRST_ID + links.length
  const preview = base62Steps(nextId)

  const shorten = () => {
    if (links.length >= URLS.length) return
    const { code } = base62Steps(nextId)
    setLinks((l) => [...l, { id: nextId, code, url: URLS[l.length], cached: false, visits: 0 }])
    setAction({ kind: 'create', code, run: ++run.current })
  }
  const visit = (code: string) => {
    const link = links.find((l) => l.code === code)
    if (!link) return
    const hit = link.cached
    setLinks((ls) => ls.map((l) => (l.code === code ? { ...l, cached: true, visits: l.visits + 1 } : l)))
    setStats((s) => (hit ? { ...s, hits: s.hits + 1 } : { ...s, misses: s.misses + 1 }))
    setAction({ kind: hit ? 'hit' : 'miss', code, run: ++run.current })
  }
  const evict = () => setLinks((ls) => ls.map((l) => ({ ...l, cached: false })))

  // auto-demo once at mount
  useEffect(() => {
    const id = window.setTimeout(shorten, 600)
    return () => window.clearTimeout(id)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const hops: { path: Pt[]; label?: string; color?: string; at: number }[] =
    action?.kind === 'create'
      ? [
          { path: C_A, label: 'POST /links', at: 0 },
          { path: A_G, label: 'next ID', at: 0.5 },
          { path: rev(A_G), label: action.code, color: COLOR.green, at: 1.0 },
          { path: A_D, label: 'INSERT', at: 1.5 },
          { path: rev(C_A), label: '201', color: COLOR.green, at: 2.4 },
        ]
      : action?.kind === 'hit'
        ? [
            { path: C_A, label: `GET /${action.code}`, at: 0 },
            { path: A_C, label: 'HIT', color: COLOR.green, at: 0.5 },
            { path: rev(A_C), at: 0.9, color: COLOR.green },
            { path: rev(C_A), label: '302', color: COLOR.green, at: 1.3 },
          ]
        : action?.kind === 'miss'
          ? [
              { path: C_A, label: `GET /${action.code}`, at: 0 },
              { path: A_C, label: 'MISS', color: COLOR.red, at: 0.5 },
              { path: C_D, label: 'SELECT', at: 0.9 },
              { path: rev(C_D), label: 'long_url', color: COLOR.green, at: 1.3 },
              { path: rev(A_C), label: 'SET cache', color: COLOR.green, at: 1.7 },
              { path: rev(C_A), label: '302', color: COLOR.green, at: 2.1 },
            ]
          : []

  const total = stats.hits + stats.misses
  const readout =
    action?.kind === 'create' ? `201 · sho.rt/${action.code}` : action ? `302 · ${action.kind === 'hit' ? '~1 MS HIT' : '~40 MS MISS'}` : 'URL SHORTENER'

  return (
    <Playground
      lang={lang}
      readout={readout}
      controls={
        <>
          <Button onClick={shorten} variant="primary">
            ✂ {t({ fr: 'Raccourcir une URL', en: 'Shorten a URL' }, lang)} ({links.length}/{URLS.length})
          </Button>
          {links.map((l) => (
            <Button key={l.code} onClick={() => visit(l.code)} variant="ghost">
              ↗ <span className="normal-case">/{l.code}</span>
            </Button>
          ))}
          <span className="ml-auto" />
          <Button onClick={evict} variant="ghost">
            {t({ fr: 'Vider le cache', en: 'Flush cache' }, lang)}
          </Button>
        </>
      }
      caption={
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="font-mono text-[0.8rem]">
            <div className="label mb-1 text-muted">{t({ fr: 'Prochain ID → base62', en: 'Next ID → base62' }, lang)}</div>
            {preview.steps.map((s, k) => (
              <div key={k}>
                {s.n.toLocaleString('en')} % 62 = {s.r} → <strong className="text-blue">{ALPHABET[s.r]}</strong>
              </div>
            ))}
            <div className="mt-1">
              {t({ fr: 'code (lu à l’envers) :', en: 'code (read backwards):' }, lang)} <strong className="bg-yellow px-1">{preview.code}</strong>
            </div>
          </div>
          <div className="font-mono text-[0.8rem]">
            <div className="label mb-1 text-muted">links · {t({ fr: 'en base', en: 'in the database' }, lang)}</div>
            {links.length === 0 && <div className="text-muted">—</div>}
            {links.map((l) => (
              <div key={l.code} className="truncate">
                <strong className="text-blue">{l.code}</strong> → {l.url.replace('https://', '')}
              </div>
            ))}
            <div className="mt-1 text-muted">
              hit ratio: {total ? Math.round((stats.hits / total) * 100) : 0}% ({stats.hits}/{total})
            </div>
          </div>
        </div>
      }
    >
      <svg viewBox="0 0 900 330" className="h-auto w-full" role="img" aria-label="URL shortener architecture">
        <Flow points={C_A} flowing={!!action} />
        <Flow points={A_G} flowing={action?.kind === 'create'} />
        <Flow points={A_C} flowing={!!action && action.kind !== 'create'} />
        <Flow points={C_D} flowing={action?.kind === 'miss'} />
        <Flow points={A_D} flowing={action?.kind === 'create'} />
        <Node x={90} y={165} w={140} icon="user" title="USER" sub="browser" active />
        <Node x={300} y={165} w={130} icon="server" title="API" sub="stateless" active={!!action} />
        <Node x={540} y={60} w={140} icon="server" title="ID GEN" sub={`range ${(FIRST_ID / 1e6).toFixed(3)}M+`} active={action?.kind === 'create'} />
        <Node x={540} y={165} w={140} icon="database" title="REDIS" sub="code → url" active={!!action && action.kind !== 'create'} />
        <Node x={770} y={165} w={140} icon="database" title="DB" sub="sharded" active={action?.kind === 'miss' || action?.kind === 'create'} />
        {links.filter((l) => l.cached).map((l, k) => (
          <g key={l.code}>
            <rect x={474 + k * 46} y={208} width={42} height={18} fill={COLOR.blueSoft} stroke={COLOR.blue} />
            <Label x={495 + k * 46} y={221} size={9.5} color={COLOR.blue}>
              {l.code.slice(0, 4)}
            </Label>
          </g>
        ))}
        {action && hops.map((h, k) => <Packet key={`${action.run}-${k}`} path={h.path} delay={h.at} duration={0.5} label={h.label} color={h.color ?? COLOR.blue} />)}
      </svg>
    </Playground>
  )
}
