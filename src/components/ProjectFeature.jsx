import React from 'react'
import ResponsiveImage from './ResponsiveImage.jsx'
import SpellAnatomy from './SpellAnatomy.jsx'
import BossLoop from './BossLoop.jsx'
import PatrolAI from './PatrolAI.jsx'
import WaveSpawner from './WaveSpawner.jsx'
import PetalStateMachine from './PetalStateMachine.jsx'
import VideoPlayer from './VideoPlayer.jsx'
import PlanetGeneratorSection from './planet/PlanetGeneratorSection.jsx'
import ProjectChapters from './ProjectChapters.jsx'
import './ProjectFeature.css'

export default function ProjectFeature({ project, index }) {
  const isEven = index % 2 === 0

  return (
    <section id={project.id} className={`project ${isEven ? 'project--even' : 'project--odd'}`}>
      {/* Section divider */}
      <div className="project__divider">
        <span className="project__divider-line" />
        <span className="project__divider-mark mono">§ {String(index + 2).padStart(2, '0')}</span>
        <span className="project__divider-line" />
      </div>

      {project.poster && (
        <div
          className={`project__poster reveal ${
            project.posterWidth > project.posterHeight ? 'project__poster--wide' : ''
          }`}
        >
          <ResponsiveImage
            webpSrcSet={project.posterWebp}
            fallbackSrc={project.poster}
            width={project.posterWidth}
            height={project.posterHeight}
            sizes={
              project.posterWidth > project.posterHeight
                ? '(max-width: 1200px) 100vw, 1100px'
                : '(max-width: 900px) 100vw, 800px'
            }
            eager
            alt={project.posterAlt || `${project.title} poster`}
          />
          <div className="project__poster-overlay" />
        </div>
      )}

      {/* Header — large project number + title */}
      <header className="project__header reveal">
        <div className="project__title-wrap">
          {project.subtitle && <span className="eyebrow">{project.subtitle}</span>}
          <h2 className="project__title display">{project.title}</h2>
          <p className="project__tagline">"{project.tagline}"</p>
        </div>
      </header>

      {/* Meta strip */}
      {(() => {
        // Any field can be left out of projects.js; the strip re-flows to fit.
        // A project can also give its own `meta` list of { label, value }.
        const meta = (
          project.meta
            ? project.meta.map((m) => [m.label, m.value])
            : [
                ['Year', project.year],
                ['Engine', project.engine],
                ['Role', project.role],
              ]
        ).filter(([, v]) => v)
        return (
          <div className={`project__meta project__meta--${meta.length} reveal`}>
            {meta.map(([label, value]) => (
              <div className="project__meta-item" key={label}>
                <span className="mono project__meta-label">{label}</span>
                <span className="project__meta-value">{value}</span>
              </div>
            ))}
          </div>
        )
      })()}

      {/* Logline */}
      <div className="project__logline-wrap reveal">
        <p className="project__logline">{project.logline}</p>
      </div>

      {project.trailer && (
        <div className="project__trailer reveal">
          <VideoPlayer
            video={project.trailer}
            title={`${project.title} ${(project.trailerLabel || 'Trailer').toLowerCase()}`}
          />
          <p className="project__trailer-caption mono">
            ▸ {project.trailerLabel || 'Trailer'} · {project.title}
          </p>
        </div>
      )}

      {project.chapters && <ProjectChapters chapters={project.chapters} />}

      {project.petalStateMachine && <PetalStateMachine figure={project.petalStateMachine} />}
      {/* Chapters that follow a custom figure; numbering picks up after it. */}
      {project.chaptersAfter && (
        <ProjectChapters chapters={project.chaptersAfter.chapters} figStart={project.chaptersAfter.figStart} />
      )}
      {project.showSpellAnatomy && <SpellAnatomy />}
      {project.showBossLoop && <BossLoop video={project.bossLoopVideo} />}
      {project.showPatrolAI && <PatrolAI />}
      {project.showWaveSpawner && <WaveSpawner />}
      {project.showPlanetGenerator && <PlanetGeneratorSection />}

      {project.media && project.media.length > 0 && (
      <div className="project__gallery reveal">
        {project.media.map((m, i) => (
          <figure
            key={i}
            className={`project__media project__media--${i} ${
              m.type === 'paired' ? 'project__media--paired' : ''
            }`}
          >
            {m.type === 'paired' ? (
              <div className="project__paired">
                <div className="project__paired-half project__paired-half--data">
                  <ResponsiveImage
                    webpSrcSet={m.dataWebp}
                    fallbackSrc={m.dataSrc}
                    width={m.dataWidth}
                    height={m.dataHeight}
                    sizes="(max-width: 900px) 100vw, 600px"
                    alt={m.dataAlt || 'design data'}
                  />
                  <span className="mono project__paired-label">
                    {m.dataLabel}
                  </span>
                </div>
                <div className="project__paired-divider">
                  <svg className="project__paired-arrow" viewBox="0 0 48 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M2 12 L40 12 M30 4 L42 12 L30 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <div className="project__paired-half project__paired-half--runtime">
                  <ResponsiveImage
                    webpSrcSet={m.runtimeWebp}
                    fallbackSrc={m.runtimeSrc}
                    width={m.runtimeWidth}
                    height={m.runtimeHeight}
                    sizes="(max-width: 900px) 100vw, 600px"
                    alt={m.runtimeAlt || 'runtime result'}
                  />
                  <span className="mono project__paired-label">
                    {m.runtimeLabel}
                  </span>
                </div>
              </div>
            ) : m.type === 'image' ? (
              <div className="project__image-wrap">
                <ResponsiveImage
                  webpSrcSet={m.webp}
                  fallbackSrc={m.src}
                  width={m.width}
                  height={m.height}
                  sizes="(max-width: 900px) 100vw, 1200px"
                  alt={m.alt || m.caption}
                />
              </div>
            ) : (
              <div className="project__placeholder">
                <div className="project__placeholder-grid">
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <span key={idx} />
                  ))}
                </div>
                <span className="project__placeholder-label mono">
                  [ {m.caption} ]
                </span>
              </div>
            )}
            <figcaption className="project__media-caption mono">
              FIG. {String(i + 4).padStart(2, '0')} · {m.caption}
              {m.note && <span className="project__media-note"> — {m.note}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      )}

      {/* Systems breakdown — the meat of the case study */}
      {project.systems && (
      <div className="project__systems reveal">
        <h3 className="project__systems-title">
          <span className="eyebrow">Systems &amp; Decisions</span>
          <span className="project__systems-heading display">{project.systemsHeading || 'What I built.'}</span>
        </h3>
        <ul className="project__systems-list">
          {project.systems.map((s, i) => (
            <li key={i} className="project__system">
              <span className="project__system-num mono">{String(i + 1).padStart(2, '0')}</span>
              <div className="project__system-content">
                <h4 className="project__system-label">{s.label}</h4>
                <p className="project__system-detail">{s.detail}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      )}

      {project.roleNote && (
        <div className="project__credits reveal">
          <span className="eyebrow">My Role</span>
          <p className="project__role-note">{project.roleNote}</p>
        </div>
      )}

      {(project.creditNote || project.credits) && (
        <div className="project__credits reveal">
          <span className="eyebrow">Credits</span>
          {project.creditNote && <p className="project__role-note project__credit-note">{project.creditNote}</p>}
          {project.credits && (
          <dl className="project__credits-list">
            {project.credits.map((c) => (
              <div key={c.label} className="project__credit">
                <dt className="mono project__credit-label">{c.label}</dt>
                <dd className="project__credit-value">{c.value}</dd>
              </div>
            ))}
          </dl>
          )}
        </div>
      )}
    </section>
  )
}
