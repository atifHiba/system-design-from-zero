import { useState } from 'react'
import { t, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

type Field = 'name' | 'avatar' | 'posts' | 'followers'
const FIELDS: { id: Field; gql: string; kb: number }[] = [
  { id: 'name', gql: 'name', kb: 0.1 },
  { id: 'avatar', gql: 'avatarUrl', kb: 0.1 },
  { id: 'posts', gql: 'posts(last: 3) { title }', kb: 0.4 },
  { id: 'followers', gql: 'followersCount', kb: 0.05 },
]
// REST: each endpoint returns the full object, used or not
const REST = [
  { path: 'GET /users/1', kb: 2.1, needs: ['name', 'avatar'] as Field[] },
  { path: 'GET /users/1/posts', kb: 4.8, needs: ['posts'] as Field[] },
  { path: 'GET /users/1/followers', kb: 3.2, needs: ['followers'] as Field[] },
]
const RTT_MS = 80

export default function GraphqlScene({ lang }: { lang: Lang }) {
  const [mode, setMode] = useState<'rest' | 'graphql'>('rest')
  const [fields, setFields] = useState<Field[]>(['name', 'avatar', 'posts', 'followers'])
  const [run, setRun] = useState(0)

  const toggle = (f: Field) => {
    setFields((cur) => (cur.includes(f) ? cur.filter((x) => x !== f) : [...cur, f]))
    setRun((r) => r + 1)
  }
  const restCalls = REST.filter((r, k) => k === 0 || r.needs.some((f) => fields.includes(f)))
  const requests = mode === 'rest' ? restCalls.length : 1
  const kb = mode === 'rest' ? restCalls.reduce((s, r) => s + r.kb, 0) : FIELDS.filter((f) => fields.includes(f.id)).reduce((s, f) => s + f.kb, 0.15)
  const ms = requests * RTT_MS

  const lanes = mode === 'rest' ? restCalls.map((_, k) => 75 + k * 90) : [165]
  const query = ['query {', '  user(id: 1) {', ...FIELDS.filter((f) => fields.includes(f.id)).map((f) => `    ${f.gql}`), '  }', '}']

  return (
    <Playground
      lang={lang}
      readout={`${requests} REQ · ${kb.toFixed(1)} KB · ${ms} MS`}
      controls={
        <>
          <Button onClick={() => { setMode('rest'); setRun((r) => r + 1) }} active={mode === 'rest'} variant="ghost">REST</Button>
          <Button onClick={() => { setMode('graphql'); setRun((r) => r + 1) }} active={mode === 'graphql'} variant="ghost">GraphQL</Button>
          <span className="label ml-3 text-muted">{t({ fr: 'Champs affichés', en: 'Fields shown' }, lang)}</span>
          {FIELDS.map((f) => (
            <label key={f.id} className="label flex cursor-pointer items-center gap-1.5 border border-line bg-white px-3 py-2.5">
              <input type="checkbox" checked={fields.includes(f.id)} onChange={() => toggle(f.id)} className="accent-[#5b4bdb]" />
              {f.id}
            </label>
          ))}
          <span className="ml-auto" />
          <Button onClick={() => setRun((r) => r + 1)} variant="outline">↻ {t({ fr: 'Rejouer', en: 'Replay' }, lang)}</Button>
        </>
      }
      caption={
        mode === 'rest' ? (
          <span>
            {t({ fr: 'REST : un endpoint par ressource. Chaque appel renvoie l’objet complet (over-fetching), et il faut plusieurs allers-retours (under-fetching) :', en: 'REST: one endpoint per resource. Each call returns the full object (over-fetching), and several round trips are needed (under-fetching):' }, lang)}{' '}
            <strong className="font-mono text-blue">{requests} × {RTT_MS} ms</strong>
          </span>
        ) : (
          <span>
            {t({ fr: 'GraphQL : une seule requête, et la réponse contient exactement les champs demandés, rien de plus.', en: 'GraphQL: a single request, and the response holds exactly the requested fields, nothing more.' }, lang)}
          </span>
        )
      }
    >
      <svg viewBox="0 0 900 330" className="h-auto w-full" role="img" aria-label="REST versus GraphQL">
        {lanes.map((y) => (
          <Flow key={y} points={[[160, 165], [250, 165], [250, y], [360, y]] as Pt[]} flowing />
        ))}
        <Node x={90} y={165} w={140} icon="client" title="MOBILE" sub="profile screen" active />

        {mode === 'rest'
          ? restCalls.map((r, k) => (
              <g key={r.path}>
                <Node x={470} y={lanes[k]} w={220} h={56} icon="server" title={r.path.replace('GET ', '')} sub={`${r.kb} KB`} active />
                <Packet key={`${run}-${k}-go`} path={[[160, 165], [250, 165], [250, lanes[k]], [360, lanes[k]]]} delay={k * 1.1} duration={0.5} label="GET" />
                <Packet key={`${run}-${k}-back`} path={[[360, lanes[k]], [250, lanes[k]], [250, 165], [160, 165]]} delay={k * 1.1 + 0.5} duration={0.5} color={COLOR.green} label={`${r.kb} KB`} />
              </g>
            ))
          : (
              <g>
                <Node x={470} y={165} w={220} h={56} icon="server" title="POST /graphql" sub={`${kb.toFixed(2)} KB`} active />
                <Packet key={`${run}-g-go`} path={[[160, 165], [360, 165]]} duration={0.5} label="query" />
                <Packet key={`${run}-g-back`} path={[[360, 165], [160, 165]]} delay={0.5} duration={0.5} color={COLOR.green} label={`${kb.toFixed(1)} KB`} />
              </g>
            )}

        {/* right panel: what the client asked */}
        <rect x={634} y={24} width={256} height={286} fill={COLOR.ink} />
        <rect x={630} y={20} width={256} height={286} fill={mode === 'graphql' ? COLOR.ink : COLOR.white} stroke={COLOR.ink} strokeWidth={1.5} />
        <Label x={646} y={44} anchor="start" size={11} weight={600} color={mode === 'graphql' ? COLOR.yellow : COLOR.muted}>
          {mode === 'graphql' ? 'QUERY' : t({ fr: 'ENDPOINTS APPELÉS', en: 'ENDPOINTS CALLED' }, lang)}
        </Label>
        {mode === 'graphql'
          ? query.map((line, k) => (
              <Label key={k} x={646} y={72 + k * 22} anchor="start" size={12} color={COLOR.white}>
                {line.replace(/ /g, ' ')}
              </Label>
            ))
          : restCalls.map((r, k) => (
              <g key={r.path}>
                <Label x={646} y={76 + k * 52} anchor="start" size={12} weight={600}>
                  {`${k + 1}. ${r.path}`}
                </Label>
                <Label x={646} y={94 + k * 52} anchor="start" size={10.5} color={COLOR.red}>
                  {t({ fr: `${r.kb} KB reçus, ~${Math.round(r.needs.filter((f) => fields.includes(f)).length * 8)}% utiles`, en: `${r.kb} KB received, ~${Math.round(r.needs.filter((f) => fields.includes(f)).length * 8)}% useful` }, lang)}
                </Label>
              </g>
            ))}
      </svg>
    </Playground>
  )
}
