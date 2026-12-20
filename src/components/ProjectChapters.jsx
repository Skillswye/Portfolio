import React from 'react'
import ResponsiveImage from './ResponsiveImage.jsx'
import LoopClip from './LoopClip.jsx'
import PlanetGeneratorSection from './planet/PlanetGeneratorSection.jsx'
import './ProjectChapters.css'

/**
 * Long-form case study: a run of chapters, each an act heading followed by
 * blocks — text, a looping clip, a still, a row of either, or an embedded
 * interactive figure. All words and paths come from projects.js; this only
 * lays them out. Figures are numbered in page order (FIG. 01, 02, …).
 *
 * Blocks:
 *   { type: 'text', heading?, body: [paragraph…], points?: [{ label, detail }], divider?, mono? }
 *      — `divider: true` makes it a section break: a hairline with an ember mark
 *        above and an italic heading; `mono: true` sets the paragraphs in the
 *        uppercase mono of the Sakura state cards' mechanic lines
 *   { type: 'clip', src, poster, width, height, label, caption }
 *   { type: 'still', webp, src, width, height, alt, caption }
 *   { type: 'row', items: [clip | still], caption? }  — with a caption the row is
 *      one figure and items show a short `tag`; without, each item is numbered
 *   { type: 'embed', name: 'planetEditor' }
 *   { type: 'code', summary, language?, code }  — collapsed by default
 *
 * A single clip or still may set `fig` (e.g. '03a') to label itself as a
 * sub-figure of the one before; it doesn't advance the count.
 */

const EMBEDS = {
  planetEditor: (fig) => <PlanetGeneratorSection key="planetEditor" fig={fig} />,
}

function Media({ item, sizes }) {
  if (item.type === 'clip') {
    return <LoopClip src={item.src} poster={item.poster} width={item.width} height={item.height} label={item.label} />
  }
  return (
    <div className="chapter__still">
      <ResponsiveImage webpSrcSet={item.webp} fallbackSrc={item.src} width={item.width} height={item.height} sizes={sizes} alt={item.alt} />
    </div>
  )
}

function Caption({ fig, text }) {
  return (
    <figcaption className="chapter__caption mono">
      FIG. {fig} · {text}
    </figcaption>
  )
}

function CodeBlock({ block }) {
  const lines = block.code.split('\n').length
  return (
    <details className="chapter__code reveal">
      <summary className="chapter__code-summary mono">
        <span className="chapter__code-title">{block.summary}</span>
        <span className="chapter__code-lines">{lines} lines</span>
      </summary>
      <pre className="chapter__code-body" tabIndex={0} aria-label={block.summary}>
        <code className={block.language ? `language-${block.language}` : undefined}>{block.code}</code>
      </pre>
    </details>
  )
}

function TextBlock({ block }) {
  return (
    <>
      {block.divider && <div className="chapter__rule reveal" aria-hidden="true" />}
      <div
        className={`chapter__text reveal${block.divider ? ' chapter__text--section' : ''}${
          block.mono ? ' chapter__text--mono' : ''
        }`}
      >
        {block.heading && <h4 className="chapter__heading display">{block.heading}</h4>}
        {block.body?.map((p, i) => (
          <p key={i} className="chapter__para">
            {p}
          </p>
        ))}
        {block.points && (
          <dl className="chapter__points">
            {block.points.map((pt) => (
              <div className="chapter__point" key={pt.label}>
                <dt className="mono">{pt.label}</dt>
                <dd>{pt.detail}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </>
  )
}

export default function ProjectChapters({ chapters, figStart = 1 }) {
  // Numbered in render order; recomputed on every render. `figStart` lets a
  // run of chapters continue after figures drawn by another component.
  let count = figStart - 1
  const nextFig = () => String(++count).padStart(2, '0')

  return (
    <div className="chapters">
      {chapters.map((ch) => (
        <section key={ch.id} id={ch.id} className="chapter" aria-labelledby={`${ch.id}-title`}>
          <header className="chapter__header reveal">
            <span className="eyebrow">{ch.act}</span>
            <h3 id={`${ch.id}-title`} className="chapter__title display">
              {ch.title}
            </h3>
            {ch.lede && <p className="chapter__lede">{ch.lede}</p>}
          </header>

          {ch.blocks.map((b, i) => {
            if (b.type === 'text') return <TextBlock key={i} block={b} />
            if (b.type === 'code') return <CodeBlock key={i} block={b} />
            if (b.type === 'embed') return EMBEDS[b.name]?.(nextFig()) ?? null
            if (b.type === 'row') {
              const cols = b.items.length
              const sizes = `(max-width: 768px) 100vw, ${Math.round(1100 / cols)}px`
              if (b.caption) {
                const fig = nextFig()
                return (
                  <figure key={i} className="chapter__figure reveal">
                    <div className={`chapter__row chapter__row--${cols}`}>
                      {b.items.map((it, j) => (
                        <div key={j} className="chapter__cell">
                          <Media item={it} sizes={sizes} />
                          {it.tag && <span className="chapter__tag mono">{it.tag}</span>}
                        </div>
                      ))}
                    </div>
                    <Caption fig={fig} text={b.caption} />
                  </figure>
                )
              }
              return (
                <div key={i} className={`chapter__row chapter__row--${cols} chapter__row--figures reveal`}>
                  {b.items.map((it, j) => (
                    <figure key={j} className="chapter__cell">
                      <Media item={it} sizes={sizes} />
                      <Caption fig={nextFig()} text={it.caption} />
                    </figure>
                  ))}
                </div>
              )
            }
            // single clip or still, full width
            return (
              <figure key={i} className="chapter__figure reveal">
                <Media item={b} sizes="(max-width: 1100px) 100vw, 1100px" />
                <Caption fig={b.fig || nextFig()} text={b.caption} />
              </figure>
            )
          })}
        </section>
      ))}
    </div>
  )
}
