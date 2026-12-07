import { useState } from 'react'
import { t, type Lang } from '../i18n'
import Playground from '../components/layout/Playground'
import Button from '../components/ui/Button'
import { COLOR, Flow, Label, Node, Packet, type Pt } from '../components/diagram/Diagram'

// Approximate round-trip times, in milliseconds (orders of magnitude, not exact measurements).
const USERS = [
  { city: 'Casablanca', y: 70, toOrigin: 120, toEdge: 15 },
  { city: 'Paris', y: 170, toOrigin: 90, toEdge: 10 },
  { city: 'Tokyo', y: 270, toOrigin: 160, toEdge: 20 },
]
const ORIGIN: Pt = [790, 170]

type Result = { ms: number; kind: 'origin' | 'hit' | 'miss' }

export default function CdnScene({ lang }: { lang: Lang }) {
  const [cdn, setCdn] = useState(false)
  const [cached, setCached] = useState<boolean[]>([false, false, false])
  const [round, setRound] = useState(0)
  const [results, setResults] = useState<Result[] | null>(null)

  const load = () => {
    const r: Result[] = USERS.map((u, i) =>
      !cdn ? { ms: u.toOrigin, kind: 'origin' } : cached[i] ? { ms: u.toEdge, kind: 'hit' } : { ms: u.toEdge + u.toOrigin, kind: 'miss' },
    )
    setResults(r)
    setRound((n) => n + 1)
    if (cdn) setCached([true, true, true])
  }
  const toggle = (on: boolean) => {
    setCdn(on)
    setCached([false, false, false])
    setResults(null)
  }

  const avg = results ? Math.round(results.reduce((s, r) => s + r.ms, 0) / results.length) : null

  return (
    <Playground
      lang={lang}
      readout={avg === null ? (cdn ? 'CDN ON' : 'CDN OFF') : `AVG ${avg} ms`}
      controls={
        <>
          <Button onClick={() => toggle(false)} active={!cdn} variant="ghost">
            {t({ fr: 'Sans CDN', en: 'No CDN' }, lang)}
          </Button>
          <Button onClick={() => toggle(true)} active={cdn} variant="ghost">
            {t({ fr: 'Avec CDN', en: 'With CDN' }, lang)}
          </Button>
          <span className="ml-auto" />
          <Button onClick={load} variant="primary">
            ▶ {t({ fr: 'Charger l’image', en: 'Load the image' }, lang)}
          </Button>
        </>
      }
      caption={t(
        !cdn
          ? { fr: 'Sans CDN, chaque utilisatrice traverse le monde jusqu’à l’origine aux États-Unis.', en: 'Without a CDN, every user crosses the world to the US origin.' }
          : results?.some((r) => r.kind === 'miss')
            ? { fr: 'Premier chargement : miss. Chaque edge va chercher l’image une fois à l’origine. Recharge pour voir les hits.', en: 'First load: miss. Each edge fetches the image once from the origin. Load again to see the hits.' }
            : results
              ? { fr: 'Edge hits : l’image est servie depuis un serveur tout proche. La latence est divisée par ~8.', en: 'Edge hits: the image is served from a nearby server. Latency is divided by ~8.' }
              : { fr: 'Le CDN est activé, mais ses edges sont encore vides. Charge l’image.', en: 'The CDN is on, but its edges are still empty. Load the image.' },
        lang,
      )}
    >
      <svg viewBox="0 0 900 340" className="h-auto w-full" role="img" aria-label="CDN edges and origin">
        {USERS.map((u, i) =>
          cdn ? (
            <g key={u.city}>
              <Flow points={[[160, u.y], [370, u.y]]} flowing={round > 0} />
              <Flow points={[[510, u.y], [600, u.y], [600, 170], [715, 170]]} flowing={results?.[i]?.kind === 'miss'} />
            </g>
          ) : (
            <Flow key={u.city} points={[[160, u.y], [600, u.y], [600, 170], [715, 170]]} flowing={round > 0} />
          ),
        )}

        {USERS.map((u, i) => (
          <g key={u.city}>
            <Node x={90} y={u.y} w={140} h={56} icon="user" title={u.city.toUpperCase()} sub={results ? `${results[i].ms} ms` : '—'} active={!!results} />
            {cdn && (
              <Node
                x={440}
                y={u.y}
                w={140}
                h={56}
                icon="server"
                title="EDGE"
                sub={cached[i] ? 'image cached' : 'empty'}
                status={cached[i] ? 'up' : undefined}
                active={results?.[i]?.kind === 'hit'}
              />
            )}
          </g>
        ))}
        <Node x={ORIGIN[0]} y={ORIGIN[1]} w={150} icon="server" title="ORIGIN" sub="US-East" active={!cdn || !!results?.some((r) => r.kind === 'miss')} />
        <Label x={ORIGIN[0]} y={225} size={10.5} color={COLOR.muted}>
          {t({ fr: 'ton serveur', en: 'your server' }, lang)}
        </Label>

        {results &&
          USERS.map((u, i) => {
            const r = results[i]
            const toOrigin: Pt[] = [[160, u.y], [600, u.y], [600, 170], [715, 170]]
            const viaEdge: Pt[] = [[160, u.y], [370, u.y]]
            const edgeToOrigin: Pt[] = [[510, u.y], [600, u.y], [600, 170], [715, 170]]
            const path: Pt[] =
              r.kind === 'origin'
                ? [...toOrigin, ...[...toOrigin].reverse().slice(1)]
                : r.kind === 'hit'
                  ? [...viaEdge, ...[...viaEdge].reverse().slice(1)]
                  : [...viaEdge, ...edgeToOrigin, ...[...edgeToOrigin].reverse().slice(1), ...[...viaEdge].reverse()]
            return (
              <Packet
                key={`${round}-${i}`}
                path={path}
                duration={Math.max(0.6, r.ms / 60)}
                color={r.kind === 'hit' ? COLOR.green : COLOR.blue}
                label={r.kind === 'hit' ? 'HIT' : r.kind === 'miss' ? 'MISS' : 'img.png'}
              />
            )
          })}
      </svg>
    </Playground>
  )
}
