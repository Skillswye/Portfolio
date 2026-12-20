import React from 'react'
import { Link } from 'react-router-dom'
import { featuredProjects } from '../data/projects.js'
import ResponsiveImage from './ResponsiveImage.jsx'
import './HomeWork.css'

// The four projects right under the homepage hero: same thumbnails as the
// Work page, title, what it is (subtitle) and a short team/role tag.
// `thumbFocus` (projects.js) sets which part of a poster the 16:9 crop keeps.
export default function HomeWork() {
  return (
    <section className="home-work" aria-labelledby="home-work-title">
      <h2 id="home-work-title" className="eyebrow home-work__eyebrow">Selected work</h2>
      <ul className="home-work__grid">
        {featuredProjects.map((p) => (
          <li key={p.id}>
            <Link to={`/work/${p.id}`} className="home-work__card">
              <div className="home-work__thumb" style={p.thumbFocus ? { '--focus': p.thumbFocus } : undefined}>
                {p.poster && (
                  <ResponsiveImage
                    webpSrcSet={p.posterWebp}
                    fallbackSrc={p.poster}
                    width={p.posterWidth}
                    height={p.posterHeight}
                    sizes="(max-width: 768px) 100vw, 640px"
                    alt=""
                  />
                )}
              </div>
              <div className="home-work__text">
                <h3 className="home-work__title display">{p.title}</h3>
                {p.subtitle && <p className="home-work__line">{p.subtitle}</p>}
                {p.homeTag && <span className="mono home-work__tag">{p.homeTag}</span>}
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
