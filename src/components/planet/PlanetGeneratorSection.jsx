import React, { Suspense, lazy } from 'react'
import './PlanetGeneratorSection.css'

// three.js + R3F are only fetched when a project page actually shows the
// generator. This wrapper is imported statically and must stay three-free.
const PlanetGenerator = lazy(() => import('./PlanetGenerator.jsx'))

/** `fig` is the figure number on the page (ProjectChapters numbers it in order). */
export default function PlanetGeneratorSection({ fig = '01' }) {
  return (
    <section id="planet-editor" className="pg-section">
      {/* .reveal lives here, not inside the lazy chunk: ProjectDetail's
          IntersectionObserver only sees elements present on first mount. */}
      <header className="pg-section__header reveal">
        <span className="eyebrow">Fig. {fig} / Planet Editor · Web Port</span>
        <h3 className="pg-section__title display">Five worlds, one set of sliders.</h3>
      </header>
      <div className="pg-section__frame reveal">
        <Suspense fallback={<div className="pg-section__placeholder" aria-hidden="true" />}>
          <PlanetGenerator />
        </Suspense>
        <p className="pg-section__caption mono">
          Fig. {fig}a · The game’s planet editor and terrain shaders, running in the browser · Export as .OBJ
        </p>
      </div>
    </section>
  )
}
