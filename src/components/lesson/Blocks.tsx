import type { ComponentType } from 'react'
import type { Block } from '../../content/types'
import { t, UI, type Lang } from '../../i18n'
import { rich } from '../../lib/rich'
import Reveal from '../ui/Reveal'
import StoryScroller from '../story/StoryScroller'
import { STORIES } from '../../stories'

const TONE = {
  info: { box: 'border-blue bg-blue-soft/70', label: 'text-blue', icon: 'ⓘ' },
  tip: { box: 'border-green bg-[#e6f4ef]', label: 'text-green', icon: '✦' },
  warn: { box: 'border-red bg-[#fbece7]', label: 'text-red', icon: '⚠' },
}

/** Renders one content block. `Scene` is the lesson's playground. */
export function BlockView({ block, lang, Scene, color }: { block: Block; lang: Lang; Scene?: ComponentType<{ lang: Lang }>; color?: string }) {
  switch (block.kind) {
    case 'p':
      return <p className="prose-code my-4 text-[1.08rem]">{rich(t(block.text, lang))}</p>
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul'
      return (
        <Tag className="my-4 list-none space-y-2 p-0">
          {block.items.map((it, i) => (
            <li key={i} className="prose-code flex gap-3 text-[1.06rem]">
              <span className="mt-[0.55em] inline-block h-2 w-2 shrink-0 rotate-45 bg-yellow" />
              <span>{rich(t(it, lang))}</span>
            </li>
          ))}
        </Tag>
      )
    }
    case 'callout': {
      const s = TONE[block.tone]
      return (
        <Reveal>
          <div className={`my-6 rounded-r-2xl border-l-4 px-5 py-4 ${s.box}`}>
            <p className={`label m-0 ${s.label}`}>
              {s.icon} {t(block.title, lang)}
            </p>
            <p className="prose-code m-0 mt-2">{rich(t(block.text, lang))}</p>
          </div>
        </Reveal>
      )
    }
    case 'code':
      return (
        <Reveal>
          <figure className="my-6">
            <figcaption className="label mb-2 text-muted">{t(block.title, lang)}</figcaption>
            <div className="overflow-hidden rounded-2xl border border-ink">
              <div className="bg-ink p-4">
                <p className="label m-0 mb-3 text-yellow">{block.language}</p>
                <pre className="m-0 overflow-x-auto font-mono text-[0.8rem] leading-relaxed text-white">{block.code}</pre>
              </div>
              {block.result && (
                <div className="border-t border-ink bg-white p-4">
                  <p className="label m-0 mb-3 text-green">↳ {t(UI.result, lang)}</p>
                  <pre className="m-0 overflow-x-auto font-mono text-[0.8rem] leading-relaxed">{block.result}</pre>
                </div>
              )}
            </div>
          </figure>
        </Reveal>
      )
    case 'table':
      return (
        <Reveal>
          <div className="my-6 overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full border-collapse text-left text-[0.98rem]">
              <thead>
                <tr className="bg-blue-soft">
                  {block.head.map((h, i) => (
                    <th key={i} className="label px-4 py-2.5 font-normal text-blue">
                      {t(h, lang)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((r, i) => (
                  <tr key={i} className="border-t border-line">
                    {r.map((c, j) => (
                      <td key={j} className="prose-code px-4 py-3 align-top">
                        {rich(t(c, lang))}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      )
    case 'steps':
      return (
        <ol className="my-6 list-none space-y-0 p-0">
          {block.items.map((s, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <li className="relative flex gap-4 pb-5">
                {i < block.items.length - 1 && <span className="absolute left-[15px] top-8 h-[calc(100%-1.5rem)] w-px bg-line" />}
                <span className="relative flex h-8 w-8 shrink-0 rotate-45 items-center justify-center rounded-md bg-blue font-pixel text-xl text-white"><span className="-rotate-45">{i + 1}</span></span>
                <div>
                  <p className="m-0 font-semibold">{t(s.title, lang)}</p>
                  <p className="prose-code m-0 mt-1 text-[1.02rem] text-muted">{rich(t(s.text, lang))}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      )
    case 'playground':
      return Scene ? <Scene lang={lang} /> : null
    case 'story': {
      const Story = STORIES[block.id]
      return Story ? <StoryScroller steps={block.steps} lang={lang} Scene={Story} color={color} /> : null
    }
  }
}
