import React, { useEffect, useRef, useState } from 'react'
import './LoopClip.css'

/**
 * A short, silent, looping clip used like an animated figure.
 *
 * muted + loop + playsInline, with a JPG poster. It plays only while it is on
 * screen: an `autoplay` attribute would make the browser fetch every clip on
 * the page the moment it opens, so an IntersectionObserver starts it as it
 * scrolls in and pauses it as it leaves.
 * preload is "none" until the clip is within ~800px of the viewport, then
 * "metadata": Chrome reads 0.5–1 MB per video for "metadata", which across the
 * USim page's 17 clips was 11 MB before the visitor scrolled at all.
 * Viewers can stop any clip with its own button (WCAG 2.2.2).
 *
 * prefers-reduced-motion does not stop the clips: they are the footage the page
 * is about, and Jason's own machine reports reduce (see CLAUDE.md). The pause
 * button is the control instead.
 */
export default function LoopClip({ src, poster, width, height, label }) {
  const ref = useRef(null)
  const [paused, setPaused] = useState(false) // paused by the viewer
  const [near, setNear] = useState(false) // close enough to start loading
  const pausedRef = useRef(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const nearIo = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true)
          nearIo.disconnect()
        }
      },
      { rootMargin: '800px 0px' }
    )
    nearIo.observe(video)
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !pausedRef.current) {
          const p = video.play()
          if (p && p.catch) p.catch(() => {}) // autoplay blocked: poster stays up
        } else {
          video.pause()
        }
      },
      { threshold: 0.25 }
    )
    io.observe(video)
    return () => {
      nearIo.disconnect()
      io.disconnect()
    }
  }, [])

  const toggle = () => {
    const video = ref.current
    if (!video) return
    const next = !paused
    pausedRef.current = next
    setPaused(next)
    if (next) video.pause()
    else video.play().catch(() => {})
  }

  return (
    <div className="loop-clip">
      <video
        ref={ref}
        src={src}
        poster={poster}
        width={width}
        height={height}
        muted
        loop
        playsInline
        preload={near ? 'metadata' : 'none'}
        aria-label={label}
      />
      <button
        type="button"
        className="loop-clip__toggle mono"
        onClick={toggle}
        aria-pressed={paused}
        aria-label={`${paused ? 'Play' : 'Pause'} clip: ${label}`}
      >
        <svg width="8" height="10" viewBox="0 0 8 10" aria-hidden="true">
          {paused ? <path d="M0 0 L8 5 L0 10 Z" fill="currentColor" /> : <path d="M0 0 H2.5 V10 H0 Z M5.5 0 H8 V10 H5.5 Z" fill="currentColor" />}
        </svg>
      </button>
    </div>
  )
}
