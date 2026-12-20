import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { createOrrery } from './hero/orrery.js'
import './Hero.css'

export default function Hero() {
  const canvasRef = useRef(null)

  // The solar-system chart is plain canvas code — see hero/orrery.js.
  useEffect(() => createOrrery(canvasRef.current), [])

  return (
    <section id="top" className="hero">
      <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />

      <div className="hero__vignette" />
      <div className="hero__gradient" />

      <div className="hero__content">
        <h1 className="hero__name display">
          <span className="hero__name-line">Ziye</span>
          <span className="hero__name-line hero__name-line--alt">Zhao</span>
        </h1>

        <div className="hero__intro">
          <p className="hero__role">Systems &amp; technical designer.<br />Unreal Engine 5, Blueprint and C++.</p>
          <p className="hero__status mono">M.A. Game Development, SCAD, March 2027.<br />Open to full-time roles.</p>
        </div>

        <div className="hero__actions">
          <Link to="/work" className="hero__btn hero__btn--primary">
            <span>View work</span>
            <svg width="32" height="8" viewBox="0 0 32 8" fill="none" aria-hidden="true">
              <path d="M0 4 L28 4 M24 1 L28 4 L24 7" stroke="currentColor" strokeWidth="1" />
            </svg>
          </Link>
          <span className="hero__sep" aria-hidden="true" />
          <Link to="/resume" className="hero__btn">Resume</Link>
          <EmailCopy />
        </div>
      </div>
    </section>
  )
}

const EMAIL = 'skillswye@gmail.com'

/** Copies the address instead of opening a mail app: many visitors only use webmail,
    and a mailto: link does nothing for them. */
function EmailCopy() {
  const [copied, setCopied] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL)
    } catch {
      // Older browsers / non-secure contexts
      const t = document.createElement('textarea')
      t.value = EMAIL
      t.setAttribute('readonly', '')
      t.style.position = 'fixed'
      t.style.opacity = '0'
      document.body.appendChild(t)
      t.select()
      document.execCommand('copy')
      t.remove()
    }
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      type="button"
      className={`hero__btn hero__btn--copy${copied ? ' is-copied' : ''}`}
      onClick={copy}
      title={EMAIL}
      aria-label={`Copy email address ${EMAIL}`}
    >
      <span>{copied ? 'Copied' : 'Email'}</span>
      <span className="visually-hidden" aria-live="polite">{copied ? 'Email address copied' : ''}</span>
    </button>
  )
}
