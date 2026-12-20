import React, { useState, useRef, useEffect } from 'react'
import LoopClip from './LoopClip.jsx'
import { spells, gridNote, gridClip, runeCharges } from '../data/runicVanguard.js'
import './SpellAnatomy.css'

const Mini = ({ active = [], path = [], highlight = null }) => {
  const positions = {
    0: [0, 0], 1: [20, 0], 2: [40, 0],
    3: [0, 20], 4: [20, 20], 5: [40, 20],
    6: [0, 40], 7: [20, 40], 8: [40, 40],
  }
  const pathPoints = path.map((idx) => positions[idx])
  return (
    <svg viewBox="-6 -6 52 52" className="spell__mini">
      {pathPoints.length > 1 && (
        <polyline
          points={pathPoints.map((p) => p.join(',')).join(' ')}
          className="spell__mini-line"
        />
      )}
      {Object.entries(positions).map(([idx, [x, y]]) => {
        const i = parseInt(idx)
        const isActive = active.includes(i)
        const isHighlight = highlight === i
        return (
          <circle
            key={idx}
            cx={x}
            cy={y}
            r="3"
            className={
              isHighlight
                ? 'spell__mini-dot--bright'
                : isActive
                ? 'spell__mini-dot--active'
                : 'spell__mini-dot'
            }
          />
        )
      })}
    </svg>
  )
}

// Helper — compare two patterns
const patternsMatch = (a, b) => {
  if (a.length !== b.length) return false
  return a.every((v, i) => v === b[i])
}

const CELL = (i) => [i % 3, Math.floor(i / 3)]

// A stroke between two cells passes over the cell halfway between them
// (6 → 0 crosses 3). Drop those pass-through cells so a long stroke reads as
// the two cells it joins.
const collapsePassThrough = (path) =>
  path.filter((cell, i) => {
    if (i === 0 || i === path.length - 1) return true
    const [ax, ay] = CELL(path[i - 1])
    const [bx, by] = CELL(path[i + 1])
    const [cx, cy] = CELL(cell)
    return !((ax + bx) / 2 === cx && (ay + by) / 2 === cy)
  })

// Exact match first (so 1 → 4 → 7 stays Hand of Chronos), then the path with
// pass-through cells removed, then any path through all nine cells.
const matchSpell = (drawn) => {
  let i = spells.findIndex((s) => patternsMatch(s.path, drawn))
  if (i >= 0) return i
  const collapsed = collapsePassThrough(drawn)
  i = spells.findIndex((s) => patternsMatch(s.path, collapsed))
  if (i >= 0) return i
  return drawn.length === 9 ? spells.findIndex((s) => s.anyFullPath) : -1
}

export default function SpellAnatomy() {
  // Interactive grid state
  const [drawnPath, setDrawnPath] = useState([])
  const [isDrawing, setIsDrawing] = useState(false)
  const [cursorPos, setCursorPos] = useState(null)
  const [resultState, setResultState] = useState('idle') // 'idle' | 'success' | 'fail'
  const [matchedSpellIndex, setMatchedSpellIndex] = useState(null)
  const [pulseSpellIndex, setPulseSpellIndex] = useState(null)
  // Like the game: a matched spell spends one charge, a failed draw spends nothing,
  // and at zero the grid closes.
  const [charges, setCharges] = useState(runeCharges)
  const closed = charges === 0
  const svgRef = useRef(null)
  const failTimeout = useRef(null)
  const successTimeout = useRef(null)

  // Dot positions in SVG coordinates (matching the viewBox layout)
  const dotPositions = {
    0: [0, 0], 1: [50, 0], 2: [100, 0],
    3: [0, 50], 4: [50, 50], 5: [100, 50],
    6: [0, 100], 7: [50, 100], 8: [100, 100],
  }

  // Convert mouse/touch event coordinates into SVG space
  const getSvgPoint = (e) => {
    const svg = svgRef.current
    if (!svg) return null
    const pt = svg.createSVGPoint()
    const touch = e.touches?.[0]
    pt.x = touch ? touch.clientX : e.clientX
    pt.y = touch ? touch.clientY : e.clientY
    const ctm = svg.getScreenCTM()
    if (!ctm) return null
    const local = pt.matrixTransform(ctm.inverse())
    return { x: local.x, y: local.y }
  }

  // Find a dot near the cursor (snap radius)
  const findNearbyDot = (point) => {
    if (!point) return null
    const SNAP_RADIUS = 18
    for (const [idx, [x, y]] of Object.entries(dotPositions)) {
      const dx = point.x - x
      const dy = point.y - y
      if (Math.sqrt(dx * dx + dy * dy) < SNAP_RADIUS) {
        return parseInt(idx)
      }
    }
    return null
  }

  // React attaches touch listeners as passive, so preventDefault on a touch event
  // only logs a warning. Scrolling is already blocked by touch-action: none.
  const cancel = (e) => {
    if (e && !e.type?.startsWith('touch')) e.preventDefault?.()
  }

  const startDraw = (e) => {
    cancel(e)
    if (closed) return
    if (failTimeout.current) clearTimeout(failTimeout.current)
    if (successTimeout.current) clearTimeout(successTimeout.current)
    setResultState('idle')
    setMatchedSpellIndex(null)
    const point = getSvgPoint(e)
    const hit = findNearbyDot(point)
    if (hit !== null) {
      setDrawnPath([hit])
      setIsDrawing(true)
      setCursorPos(point)
    }
  }

  const continueDraw = (e) => {
    if (!isDrawing) return
    cancel(e)
    const point = getSvgPoint(e)
    setCursorPos(point)
    const hit = findNearbyDot(point)
    if (hit !== null && !drawnPath.includes(hit)) {
      setDrawnPath((prev) => [...prev, hit])
    }
  }

  const endDraw = (e) => {
    if (!isDrawing) return
    cancel(e)
    setIsDrawing(false)
    setCursorPos(null)

    if (drawnPath.length < 2) {
      // Too short — just reset silently
      setDrawnPath([])
      return
    }

    // Check against spell library (strict match)
    const matchIdx = matchSpell(drawnPath)
    if (matchIdx >= 0) {
      setResultState('success')
      setCharges((c) => Math.max(0, c - 1))
      setMatchedSpellIndex(matchIdx)
      setPulseSpellIndex(matchIdx)
      // After 900ms, transition into the fading state
      successTimeout.current = setTimeout(() => {
        setResultState('success-fading')
        // After the fade completes, clear all data
        successTimeout.current = setTimeout(() => {
          setPulseSpellIndex(null)
          setResultState('idle')
          setDrawnPath([])
          setMatchedSpellIndex(null)
        }, 700)
      }, 900)
    } else {
      setResultState('fail')
      failTimeout.current = setTimeout(() => {
        setResultState('idle')
        setDrawnPath([])
      }, 600)
    }
  }

  // Cleanup
  useEffect(() => {
    return () => {
      if (failTimeout.current) clearTimeout(failTimeout.current)
      if (successTimeout.current) clearTimeout(successTimeout.current)
    }
  }, [])

  // Build the polyline string from drawn path + optional cursor extension
  const buildLineString = () => {
    if (drawnPath.length === 0) return ''
    const points = drawnPath.map((idx) => dotPositions[idx])
    let pointsStr = points.map((p) => p.join(',')).join(' ')
    // Add cursor as floating end while drawing
    if (isDrawing && cursorPos && drawnPath.length > 0) {
      pointsStr += ` ${cursorPos.x},${cursorPos.y}`
    }
    return pointsStr
  }

  return (
    <section className="spell reveal">
      <header className="spell__header">
        <span className="eyebrow">Fig. 01 / Spell Gesture Anatomy</span>
        <h3 className="spell__title display">
          Nine spells on a 3×3 grid.
        </h3>
      </header>

      <div className="spell__layout">
        {/* Left: interactive grid */}
        <div className="spell__reference">
          <span className="mono spell__reference-label">The Grid</span>
          <svg
            ref={svgRef}
            viewBox="-20 -25 140 145"
            className={`spell__big-grid spell__big-grid--interactive spell__big-grid--${resultState}${
              closed ? ' spell__big-grid--closed' : ''
            }`}
            onMouseDown={startDraw}
            onMouseMove={continueDraw}
            onMouseUp={endDraw}
            onMouseLeave={endDraw}
            onTouchStart={startDraw}
            onTouchMove={continueDraw}
            onTouchEnd={endDraw}
          >
            {/* Drawn line */}
            {drawnPath.length > 0 && (
              <polyline
                points={buildLineString()}
                className={`spell__draw-line spell__draw-line--${resultState}`}
              />
            )}

            {/* Dots */}
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
              const [x, y] = dotPositions[i]
              const isInPath = drawnPath.includes(i)
              const stateClass =
                isInPath || resultState === 'fail'
                  ? `spell__big-dot--${resultState}`
                  : ''
              return (
                <g key={i}>
                  <text x={x} y={y - 12} className="spell__big-num">
                    {i}
                  </text>
                  <circle
                    cx={x}
                    cy={y}
                    r="6"
                    className={`spell__big-dot ${stateClass} ${
                      isInPath ? 'spell__big-dot--lit' : ''
                    }`}
                  />
                </g>
              )
            })}
          </svg>
          <div className="spell__runes">
            <span className="mono spell__runes-label">Runes</span>
            <span className="spell__runes-pips" aria-hidden="true">
              {Array.from({ length: runeCharges }, (_, i) => (
                <span
                  key={i}
                  className={`spell__rune-pip${i < charges ? ' spell__rune-pip--full' : ''}`}
                />
              ))}
            </span>
            <span className="spell__runes-count" aria-live="polite">
              {charges}
              <span className="visually-hidden"> of {runeCharges} rune charges left</span>
            </span>
          </div>
          {closed ? (
            <span className="spell__runes-out">
              <span className="mono spell__runes-out-text">Out of runes · grid closed</span>
              <button
                type="button"
                className="mono spell__runes-refill"
                onClick={() => setCharges(runeCharges)}
              >
                Refill
              </button>
            </span>
          ) : (
            <span className="mono spell__try-hint">
              ▸ Try drawing a pattern
            </span>
          )}
          <p className="spell__grid-note">{gridNote}</p>
        </div>

        {/* Right: pattern cards */}
        <div className="spell__cards">
          {spells.map((s, i) => (
            <article
              key={i}
              className={`spell__card ${
                pulseSpellIndex === i ? 'spell__card--pulse' : ''
              }`}
            >
              <Mini active={s.path} path={s.path} highlight={s.path[0]} />
              <div className="spell__card-text">
                <h4 className="spell__card-name">{s.name}</h4>
                <span className="mono spell__card-sub">{s.sub}</span>
                <span className="mono spell__card-cost">{s.cost}</span>
                <p className="spell__card-effect">{s.effect}</p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {gridClip.enabled && (
        <figure className="spell__clip">
          <LoopClip
            src={gridClip.src}
            poster={gridClip.poster}
            width={gridClip.width}
            height={gridClip.height}
            label={gridClip.caption}
          />
          <figcaption className="spell__clip-caption mono">Fig. 01a · {gridClip.caption}</figcaption>
        </figure>
      )}

      <blockquote className="spell__quote">
        Each spell is a path through the nine dots, matched against a DataTable of
        patterns. Every spell costs one rune charge, whatever the length of its path.
      </blockquote>
    </section>
  )
}