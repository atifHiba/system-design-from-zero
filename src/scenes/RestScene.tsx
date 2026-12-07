import { useEffect, useRef, useState } from 'react'
import { t, type Lang, type L } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

type Call = {
  method: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  path: string
  body?: string
  db: boolean
  status: number
  statusText: string
  response: string[]
  note: L
}

const CALLS: Call[] = [
  {
    method: 'GET',
    path: '/v1/products?limit=2',
    db: true,
    status: 200,
    statusText: 'OK',
    response: ['{', '  "data": [', '    { "id": 41, "name": "Lamp" },', '    { "id": 42, "name": "Desk" }', '  ],', '  "nextCursor": "42"', '}'],
    note: { fr: 'Liste paginée : `limit` borne la taille, `nextCursor` donne la page suivante.', en: 'Paginated list: `limit` caps the size, `nextCursor` gives the next page.' },
  },
  {
    method: 'GET',
    path: '/v1/products/42',
    db: true,
    status: 200,
    statusText: 'OK',
    response: ['{', '  "id": 42,', '  "name": "Desk",', '  "price": 199,', '  "stock": 12', '}'],
    note: { fr: 'Lire une ressource par son id. GET ne modifie rien : sûr et idempotent.', en: 'Read one resource by id. GET changes nothing: safe and idempotent.' },
  },
  {
    method: 'POST',
    path: '/v1/products',
    body: '{ "name": "Chair", "price": 89 }',
    db: true,
    status: 201,
    statusText: 'Created',
    response: ['Location: /v1/products/43', '', '{', '  "id": 43,', '  "name": "Chair",', '  "price": 89', '}'],
    note: { fr: 'Créer : 201 + header `Location` qui indique l’URL de la nouvelle ressource.', en: 'Create: 201 + a `Location` header pointing to the new resource.' },
  },
  {
    method: 'PATCH',
    path: '/v1/products/42',
    body: '{ "price": 179 }',
    db: true,
    status: 200,
    statusText: 'OK',
    response: ['{', '  "id": 42,', '  "name": "Desk",', '  "price": 179,', '  "stock": 12', '}'],
    note: { fr: 'Modifier seulement les champs envoyés. PUT, lui, remplacerait toute la ressource.', en: 'Update only the fields sent. PUT would replace the whole resource.' },
  },
  {
    method: 'DELETE',
    path: '/v1/products/42',
    db: true,
    status: 204,
    statusText: 'No Content',
    response: ['(empty body)'],
    note: { fr: 'Supprimer : 204, pas de corps. Recommencer donne le même état final : idempotent.', en: 'Delete: 204, no body. Repeating it gives the same final state: idempotent.' },
  },
  {
    method: 'GET',
    path: '/v1/products/999',
    db: true,
    status: 404,
    statusText: 'Not Found',
    response: ['{', '  "error": "Product 999 not found"', '}'],
    note: { fr: 'La base ne trouve rien : 404, avec un message d’erreur clair.', en: 'The database finds nothing: 404, with a clear error message.' },
  },
  {
    method: 'POST',
    path: '/v1/products',
    body: '{ "price": -5 }',
    db: false,
    status: 400,
    statusText: 'Bad Request',
    response: ['{', '  "error": "Validation failed",', '  "fields": {', '    "name": "required",', '    "price": "must be > 0"', '  }', '}'],
    note: { fr: 'Corps invalide : l’API refuse avant même de toucher la base. 4xx = erreur du client.', en: 'Invalid body: the API refuses before touching the database. 4xx = client error.' },
  },
]

const METHOD_COLOR: Record<Call['method'], string> = { GET: COLOR.green, POST: COLOR.blue, PATCH: '#c98a1e', DELETE: COLOR.red }
const statusColor = (s: number) => (s >= 400 ? COLOR.red : COLOR.green)

const toApi: Pt[] = [[160, 120], [270, 120]]
const toDb: Pt[] = [[390, 120], [490, 120]]

export default function RestScene({ lang }: { lang: Lang }) {
  const [i, setI] = useState(1)
  const [run, setRun] = useState(0)
  const [shown, setShown] = useState(true)
  const timer = useRef<number | undefined>(undefined)
  const call = CALLS[i]

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const send = (k: number) => {
    setI(k)
    setRun((r) => r + 1)
    setShown(false)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setShown(true), CALLS[k].db ? 2000 : 1300)
  }

  const out: Pt[] = call.db ? [...toApi, [330, 120], ...toDb] : [...toApi]
  const back: Pt[] = [...out].reverse()
  const dur = call.db ? 1.9 : 1.2

  return (
    <Playground
      lang={lang}
      readout={shown ? `${call.status} ${call.statusText.toUpperCase()}` : '…'}
      controls={
        <>
          {CALLS.map((c, k) => (
            <Button key={k} onClick={() => send(k)} active={k === i} variant="ghost">
              <span style={{ color: k === i ? undefined : METHOD_COLOR[c.method] }}>{c.method}</span> <span className="normal-case">{c.path.replace('/v1/products', '…')}</span>
              {c.status === 400 ? ' ✗' : ''}
            </Button>
          ))}
        </>
      }
      caption={<span>{t(call.note, lang).split('`').map((part, k) => (k % 2 ? <code key={k} className="font-mono text-blue">{part}</code> : part))}</span>}
    >
      <svg viewBox="0 0 900 330" className="h-auto w-full" role="img" aria-label="REST API console">
        <Flow points={toApi} flowing={!shown} />
        <Flow points={toDb} flowing={!shown && call.db} />
        <Node x={90} y={120} w={140} icon="client" title="CLIENT" sub="app / curl" active />
        <Node x={330} y={120} w={120} icon="server" title="API" sub="REST" active={!shown} />
        <Node x={560} y={120} w={130} icon="database" title="DB" sub="products" active={!shown && call.db} dimmed={!call.db} />

        {/* the request line */}
        <rect x={34} y={208} width={600} height={96} fill={COLOR.ink} />
        <Label x={52} y={236} anchor="start" size={15} weight={600} color={METHOD_COLOR[call.method]}>
          {call.method}
        </Label>
        <Label x={52 + call.method.length * 10 + 14} y={236} anchor="start" size={15} color={COLOR.white}>
          {`${call.path}  HTTP/1.1`}
        </Label>
        <Label x={52} y={260} anchor="start" size={12} color="#a9a6bd">
          Host: api.shop.demo · Authorization: Bearer eyJ…
        </Label>
        {call.body && (
          <Label x={52} y={286} anchor="start" size={12.5} color={COLOR.yellow}>
            {call.body}
          </Label>
        )}

        {/* the response */}
        <rect x={664} y={24} width={226} height={286} fill={COLOR.ink} />
        <rect x={660} y={20} width={226} height={286} fill={COLOR.white} stroke={COLOR.ink} strokeWidth={1.5} />
        <rect x={660} y={20} width={226} height={34} fill={shown ? statusColor(call.status) : COLOR.line} />
        <Label x={674} y={42} anchor="start" size={13} weight={600} color={COLOR.white}>
          {shown ? `${call.status} ${call.statusText}` : t({ fr: 'en attente…', en: 'waiting…' }, lang)}
        </Label>
        {shown &&
          call.response.map((line, k) => (
            <Label key={`${run}-${k}`} x={672} y={78 + k * 20} anchor="start" size={11} color={line.startsWith('Location') ? COLOR.blue : COLOR.ink}>
              {line.replace(/ /g, ' ')}
            </Label>
          ))}

        <Packet key={`go-${run}`} path={out} duration={dur / 2} label={call.method} color={METHOD_COLOR[call.method]} />
        <Packet key={`back-${run}`} path={back} delay={dur / 2} duration={dur / 2} label={String(call.status)} color={statusColor(call.status)} />
      </svg>
    </Playground>
  )
}
