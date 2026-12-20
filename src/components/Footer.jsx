import React from 'react'
import './Footer.css'
import { Link, useLocation } from 'react-router-dom'

export default function Footer() {
  const { pathname } = useLocation()
  const year = new Date().getFullYear()
  // The homepage ends at the hero ("Enter the work"); no footer below it.
  if (pathname === '/') return null
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__line" />

        <div className="footer__grid">
          <div className="footer__col">
            <span className="mono footer__label">— Index —</span>
            <p className="footer__quote">
              Systems &amp; technical design · Unreal Engine 5
            </p>
          </div>

          <div className="footer__col footer__col--center">
            <Link to="/" className="footer__top">
              <span className="mono">Back to home</span>
              <svg width="12" height="20" viewBox="0 0 12 20" fill="none">
                <path d="M6 0 L6 18 M1 5 L6 0 L11 5" stroke="currentColor" strokeWidth="1" />
              </svg>
            </Link>
          </div>

          <div className="footer__col footer__col--right">
            <span className="mono footer__label">— Colophon —</span>
            <p className="footer__colophon">
              Designed &amp; built by Ziye Zhao · {year}
            </p>
          </div>
        </div>

        <div className="footer__bottom">
          <span className="mono">© {year} Ziye Zhao</span>
          <span className="footer__signal">●</span>
          <span className="mono">All work shown is property of its creator</span>
        </div>
      </div>
    </footer>
  )
}
