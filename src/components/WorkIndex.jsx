import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { featuredProjects } from '../data/projects.js'
import ResponsiveImage from './ResponsiveImage.jsx'
import useDocumentTitle from './useDocumentTitle.js'
import './WorkIndex.css'

const projects = [...featuredProjects].sort((a, b) =>
  (a.workCard?.order ?? Infinity) - (b.workCard?.order ?? Infinity)
)
const formatIndex = n => String(n).padStart(2, '0')

export default function WorkIndex() {
  const [preview, setPreview] = useState(null)
  useDocumentTitle('Works — Ziye Zhao')
  // Scroll reveal
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('in-view')
        })
      },
      { threshold: 0.1, rootMargin: '-50px' }
    )
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  return (
    <main className="work">
      <header className="work__header">
        <span className="eyebrow">01 — {formatIndex(projects.length)} / Unreal Engine 5</span>
        <h1 className="work__title display">
          Works
        </h1>
        <p className="work__intro">
          Systems design, gameplay programming and real-time VFX.
        </p>
      </header>

      <div className="work__grid">
        {projects.map((project, i) => {
          const card = project.workCard
          const cover = card?.cover ? { poster: card.cover, width: 1280, height: 720 } : card?.useTrailerPoster ? project.trailer : null
          return (
            <Link
              to={`/work/${project.id}`}
              key={project.id}
              onPointerEnter={event => {
                if (event.pointerType === 'mouse' && card?.preview &&
                    window.matchMedia('(hover: hover) and (min-width: 741px) and (prefers-reduced-motion: no-preference)').matches &&
                    !navigator.connection?.saveData) setPreview(project.id)
              }}
              onPointerLeave={() => setPreview(null)}
              className={`work__card reveal ${project.inDevelopment ? 'work__card--dev' : ''}`}
              style={{ transitionDelay: `${i * 80}ms` }}
            >
              {/* Visual */}
              <div className="work__card-visual">
                {cover?.poster || project.poster ? (
                  <ResponsiveImage
                    webpSrcSet={cover ? undefined : project.posterWebp}
                    fallbackSrc={cover?.poster ?? project.poster}
                    width={cover?.width ?? project.posterWidth}
                    height={cover?.height ?? project.posterHeight}
                    eager={i < 2}
                    sizes="(max-width: 740px) 100vw, (max-width: 1400px) 48vw, 617px"
                    alt={`${project.title} poster`}
                  />
                ) : (
                  <div className="work__card-placeholder">
                    <div className="work__card-placeholder-grid">
                      {Array.from({ length: 9 }).map((_, idx) => (
                        <span key={idx} />
                      ))}
                    </div>
                  </div>
                )}
                {preview === project.id && (
                  <video className="work__preview" aria-hidden="true" muted playsInline autoPlay
                    src={card.preview}
                    onPlaying={event => event.currentTarget.classList.add('is-playing')}
                    onEnded={() => setPreview(null)}
                    onError={() => setPreview(null)}
                  />
                )}
                {project.inDevelopment && (
                  <div className="work__card-badge">
                    <span className="mono">In Development</span>
                  </div>
                )}
              </div>

              {/* Text */}
              <div className="work__card-text">
                <div className="work__card-meta">
                  <span className="mono work__card-number">{formatIndex(i + 1)}</span>
                  <span className="mono work__card-year">{project.year}</span>
                </div>
                <h2 className="work__card-title display">{project.title}</h2>
                {(card?.role || project.subtitle) && (
                  <span className="mono work__card-subtitle">{card?.role ?? project.subtitle}</span>
                )}
                <p className="work__card-tagline">{card?.description ?? project.tagline}</p>
                <span className="work__card-enter mono">
                  View project
                  <svg width="24" height="8" viewBox="0 0 24 8" fill="none">
                    <path d="M0 4 L20 4 M16 1 L20 4 L16 7" stroke="currentColor" strokeWidth="1" />
                  </svg>
                </span>
              </div>
            </Link>
          )
        })}
      </div>
    </main>
  )
}