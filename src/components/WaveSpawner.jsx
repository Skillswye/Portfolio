import React from 'react'
import ResponsiveImage from './ResponsiveImage.jsx'
import WaveDesigner from './WaveDesigner.jsx'
import { waveCaption } from '../data/runicVanguard.js'
import './WaveSpawner.css'

export default function WaveSpawner() {
  const designerFig = 'a'
  const panelFig = 'b'

  return (
    <section className="wave reveal">
      <header className="wave__header">
        <span className="eyebrow">Fig. 05 / Wave Spawner · Encounter Design</span>
        <h3 className="wave__title display">
          Room waves, set in the Details panel.
        </h3>
      </header>

      <figure className="wave__figure wave__figure--designer">
        <WaveDesigner />
        <figcaption className="wave__designer-caption">
          <span className="mono wave__caption">Fig. 05{designerFig} · Wave designer · edit the waves, then Play</span>
          <span className="wave__designer-note">{waveCaption}</span>
        </figcaption>
      </figure>

      <figure className="wave__figure">
        <div className="wave__paired">
          <div className="wave__half wave__half--data">
            <ResponsiveImage
              webpSrcSet="/wave-spawner-details-489.webp 489w, /wave-spawner-details-978.webp 978w"
              fallbackSrc="/wave-spawner-details-489.jpg"
              width={978}
              height={824}
              sizes="(max-width: 900px) 100vw, 489px"
              alt="Wave spawner Details panel: one wave with two entries, BP_Ghost × 2 with the Fire element and BP_SucideBomber × 1, each on patrol path1, then a 3.0 s delay"
            />
            <span className="mono wave__label">— Design (Details Panel) —</span>
          </div>
          <div className="wave__divider">
            <svg className="wave__arrow" viewBox="0 0 48 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M2 12 L40 12 M30 4 L42 12 L30 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="wave__half wave__half--runtime">
            <ResponsiveImage
              webpSrcSet="/wave-spawner-runtime-1200.webp 1200w, /wave-spawner-runtime-2000.webp 2000w"
              fallbackSrc="/wave-spawner-runtime-fallback.jpg"
              width={2555}
              height={1356}
              sizes="(max-width: 900px) 100vw, 600px"
              alt="Runtime wave with ghosts and bomber spawned"
            />
            <span className="mono wave__label">— Runtime (Spawned) —</span>
          </div>
        </div>
        <figcaption className="wave__caption mono">
          Fig. 05{panelFig} · The same data in the editor's Details panel
        </figcaption>
      </figure>

      <blockquote className="wave__quote">
        Each wave is a list of rows (enemy type, count, element, patrol path)
        plus a delay. Enemies spawn at random points inside the room’s trigger
        box, and the next wave starts once every enemy of the current one is dead.
      </blockquote>
    </section>
  )
}