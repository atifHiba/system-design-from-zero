import { useState } from 'react'
import { t, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

type Role = 'admin' | 'editor' | 'viewer'
const USERS: { name: string; role: Role | null }[] = [
  { name: 'Sara', role: 'admin' },
  { name: 'Bilal', role: 'editor' },
  { name: 'Lina', role: 'viewer' },
  { name: 'Anonymous', role: null },
]
const ACTIONS = [
  { perm: 'post:read', req: 'GET /posts/12', ok: 200 },
  { perm: 'post:create', req: 'POST /posts', ok: 201 },
  { perm: 'post:publish', req: 'POST /posts/12/publish', ok: 200 },
  { perm: 'post:delete', req: 'DELETE /posts/12', ok: 204 },
  { perm: 'user:manage', req: 'PATCH /users/9/role', ok: 200 },
]
const ROLES: Role[] = ['admin', 'editor', 'viewer']
const PERMISSIONS: Record<Role, string[]> = {
  admin: ACTIONS.map((a) => a.perm),
  editor: ['post:read', 'post:create', 'post:publish'],
  viewer: ['post:read'],
}

const toMw: Pt[] = [[150, 70], [270, 70]]
const toApi: Pt[] = [[420, 70], [540, 70]]

export default function AuthzScene({ lang }: { lang: Lang }) {
  const [u, setU] = useState(2)
  const [a, setA] = useState(3)
  const [run, setRun] = useState(0)
  const user = USERS[u]
  const action = ACTIONS[a]
  const status = !user.role ? 401 : PERMISSIONS[user.role].includes(action.perm) ? action.ok : 403
  const passed = status < 400
  const color = passed ? COLOR.green : COLOR.red
  const text = status === 401 ? 'Unauthorized' : status === 403 ? 'Forbidden' : status === 201 ? 'Created' : status === 204 ? 'No Content' : 'OK'
  const fire = (nu: number, na: number) => {
    setU(nu)
    setA(na)
    setRun((r) => r + 1)
  }

  const go: Pt[] = passed ? [...toMw, [345, 70], ...toApi] : toMw
  const back: Pt[] = [...go].reverse()
  const d = passed ? 0.9 : 0.5

  return (
    <Playground
      lang={lang}
      readout={`${status} ${text.toUpperCase()}`}
      controls={
        <>
          {USERS.map((x, k) => (
            <Button key={x.name} onClick={() => fire(k, a)} active={k === u} variant="ghost">
              {x.name}
              {x.role ? ` · ${x.role}` : ''}
            </Button>
          ))}
          <span className="w-full" />
          {ACTIONS.map((x, k) => (
            <Button key={x.perm} onClick={() => fire(u, k)} active={k === a} variant="ghost">
              {x.perm}
            </Button>
          ))}
        </>
      }
      caption={
        <span>
          {status === 401
            ? t({ fr: 'Pas de token : le serveur ne sait pas qui tu es → 401. On ne regarde même pas les permissions.', en: 'No token: the server doesn’t know who you are → 401. Permissions aren’t even checked.' }, lang)
            : status === 403
              ? t({ fr: `${user.name} : authentification OK, mais le rôle « ${user.role} » n’a pas la permission ${action.perm} → 403.`, en: `${user.name} is authenticated, but the “${user.role}” role lacks the ${action.perm} permission → 403.` }, lang)
              : t({ fr: `Le rôle « ${user.role} » contient ${action.perm} : le middleware laisse passer, le handler répond ${status}.`, en: `The “${user.role}” role includes ${action.perm}: the middleware lets it through, the handler answers ${status}.` }, lang)}
        </span>
      }
    >
      <svg viewBox="0 0 900 330" className="h-auto w-full" role="img" aria-label="RBAC authorization">
        <Flow points={toMw} flowing />
        <Flow points={toApi} flowing={passed} />
        <Node x={85} y={70} w={130} icon="user" title={user.name.toUpperCase()} sub={user.role ?? 'no token'} active />
        <Node x={345} y={70} w={150} icon="server" title="can(perm)" sub="middleware" active />
        <Node x={610} y={70} w={140} icon="database" title="HANDLER" sub={action.req.split(' ')[0]} active={passed} dimmed={!passed} />
        <rect x={732} y={42} width={150} height={56} fill={color} />
        <Label x={807} y={66} size={18} weight={600} color={COLOR.white}>
          {String(status)}
        </Label>
        <Label x={807} y={86} size={11} color={COLOR.white}>
          {text}
        </Label>
        <Label x={345} y={124} size={12} color={COLOR.muted}>
          {action.req}
        </Label>

        {/* permission matrix */}
        <Label x={40} y={158} anchor="start" size={11} weight={600} color={COLOR.muted}>
          {t({ fr: 'MATRICE RÔLE × PERMISSION', en: 'ROLE × PERMISSION MATRIX' }, lang)}
        </Label>
        {ACTIONS.map((x, c) => (
          <Label key={x.perm} x={240 + c * 132} y={186} size={11} weight={600} color={c === a ? COLOR.blue : COLOR.ink}>
            {x.perm}
          </Label>
        ))}
        {ROLES.map((r, row) => {
          const y = 200 + row * 40
          const isMine = user.role === r
          return (
            <g key={r}>
              <rect x={40} y={y} width={140} height={34} fill={isMine ? COLOR.blue : COLOR.white} stroke={COLOR.line} />
              <Label x={56} y={y + 22} anchor="start" size={12} weight={600} color={isMine ? COLOR.white : COLOR.ink}>
                {r}
              </Label>
              {ACTIONS.map((x, c) => {
                const allowed = PERMISSIONS[r].includes(x.perm)
                const focus = isMine && c === a
                return (
                  <g key={x.perm}>
                    <rect x={178 + c * 132} y={y} width={124} height={34} fill={focus ? color : allowed ? '#e6f4ef' : '#fbece7'} stroke={focus ? COLOR.ink : COLOR.line} strokeWidth={focus ? 2 : 1} />
                    <Label x={240 + c * 132} y={y + 22} size={14} weight={600} color={focus ? COLOR.white : allowed ? COLOR.green : COLOR.red}>
                      {allowed ? '✓' : '✕'}
                    </Label>
                  </g>
                )
              })}
            </g>
          )
        })}

        <Packet key={`go-${run}`} path={go} duration={d} label={user.role ? 'Bearer' : 'no token'} />
        <Packet key={`back-${run}`} path={back} delay={d} duration={d} color={color} label={String(status)} />
      </svg>
    </Playground>
  )
}
