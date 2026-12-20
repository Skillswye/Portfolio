import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  enemies,
  elements,
  elementalHpMultiplier,
  enemyClasses,
  waveLimits,
  initialWaves,
  newEntry,
} from '../data/runicVanguard.js'
import './WaveDesigner.css'

/*
 * Wave designer for the Runic Vanguard wave spawner (Fig. 05).
 * Same data as the spawner's Details panel (waves → entries of enemy, count,
 * element → delay), drawn in the site's own style. Patrol paths are not
 * simulated, so the PatrolTag field is left out. The right side
 * is the room: Play steps through the waves. Values: src/data/runicVanguard.js.
 */

const ELEMENT_VAR = { Fire: 'var(--fire)', Water: 'var(--water)', Wood: 'var(--wood)', '': 'var(--bone)' }
const ENEMY = Object.fromEntries(enemies.map((e) => [e.id, e]))
const TYPES = enemyClasses.map((c) => c.id)
const typeName = (t) => ENEMY[t].short || ENEMY[t].name
const round2 = (n) => Math.round(n * 100) / 100
const fmt = (n) => String(round2(n))
const pad2 = (n) => String(n + 1).padStart(2, '0')

const cloneWaves = (ws) => ws.map((w) => ({ ...w, entries: w.entries.map((e) => ({ ...e })) }))

const waveStats = (wave) =>
  wave.entries.reduce(
    (acc, e) => ({
      n: acc.n + e.count,
      hp: round2(acc.hp + e.count * ENEMY[e.enemy].hp * (e.element ? elementalHpMultiplier : 1)),
    }),
    { n: 0, hp: 0 }
  )

// Small deterministic RNG so dot positions stay put between renders.
const rng = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296
  return seed / 4294967296
}

const placeDots = (wave, seed) => {
  if (!wave) return []
  const r = rng(seed)
  const dots = []
  wave.entries.forEach((e) => {
    for (let k = 0; k < e.count; k++) {
      let x
      let y
      let tries = 0
      do {
        x = 34 + r() * 132
        y = 34 + r() * 132
        tries++
      } while (tries < 40 && dots.some((d) => Math.hypot(d.x - x, d.y - y) < 20))
      dots.push({ type: e.enemy, element: e.element, x, y })
    }
  })
  return dots
}

function EnemyShape({ type, x, y, color, size = 7 }) {
  if (type === 'Spirit') {
    const s = size * 1.25
    return <path d={`M${x} ${y - s} L${x + s} ${y} L${x} ${y + s} L${x - s} ${y} Z`} fill={color} />
  }
  if (type === 'Bomber') {
    const s = size * 1.2
    return <path d={`M${x} ${y - s} L${x + s} ${y + s * 0.8} L${x - s} ${y + s * 0.8} Z`} fill={color} />
  }
  return <circle cx={x} cy={y} r={size} fill={color} />
}

function ShapeIcon({ type, element = '' }) {
  return (
    <svg viewBox="-10 -10 20 20" className="wd__shape" aria-hidden="true">
      <EnemyShape type={type} x={0} y={0} size={6} color={ELEMENT_VAR[element]} />
    </svg>
  )
}

const IconX = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
)
const IconCopy = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true">
    <rect x="5.5" y="5.5" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1.2" />
    <path d="M3.5 10V3.5H10" fill="none" stroke="currentColor" strokeWidth="1.2" />
  </svg>
)

function IconButton({ label, onClick, disabled, children }) {
  return (
    <button type="button" className="wd__icon" aria-label={label} title={label} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

function Stepper({ value, min, max, step = 1, onChange, label, format = (v) => v }) {
  const clamp = (v) => Math.max(min, Math.min(max, round2(v)))
  return (
    <div className="wd__stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(clamp(value - step))} disabled={value <= min} aria-label={`Decrease ${label}`}>
        −
      </button>
      <span className="wd__stepper-value" aria-live="polite">
        {format(value)}
      </span>
      <button type="button" onClick={() => onChange(clamp(value + step))} disabled={value >= max} aria-label={`Increase ${label}`}>
        +
      </button>
    </div>
  )
}

// None / Fire / Water / Wood as four swatches.
function ElementPicker({ value, onChange, label }) {
  const options = ['', ...elements]
  return (
    <div className="wd__elements" role="radiogroup" aria-label={label}>
      {options.map((el) => (
        <button
          key={el || 'none'}
          type="button"
          role="radio"
          aria-checked={value === el}
          title={el || 'No element'}
          className={`wd__element ${value === el ? 'is-on' : ''} ${el ? '' : 'wd__element--none'}`}
          style={{ '--el': ELEMENT_VAR[el] }}
          onClick={() => onChange(el)}
        >
          <span className="visually-hidden">{el || 'No element'}</span>
        </button>
      ))}
    </div>
  )
}

export default function WaveDesigner() {
  const [waves, setWaves] = useState(() => cloneWaves(initialWaves))
  const [selected, setSelected] = useState(0)
  const [seed, setSeed] = useState(7)
  const [play, setPlay] = useState(null) // { wave, phase: 'delay'|'spawn'|'cleared'|'done', left }
  const timers = useRef([])
  const { maxWaves, maxEntries, maxCount, maxDelay } = waveLimits

  const stopPlay = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setPlay(null)
  }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const edit = (fn) => {
    stopPlay()
    setWaves((prev) => {
      const next = cloneWaves(prev)
      fn(next)
      return next
    })
  }

  const shown = waves.length ? Math.min(play ? play.wave : selected, waves.length - 1) : -1

  const startPlay = () => {
    if (!waves.length) return
    stopPlay()
    setSeed((s) => s + 1)
    let t = 0
    const at = (ms, value) => timers.current.push(setTimeout(() => setPlay(value), ms))
    waves.forEach((w, i) => {
      const steps = Math.ceil(w.delay)
      for (let k = 0; k < steps; k++) at(t + k * 1000, { wave: i, phase: 'delay', left: steps - k })
      t += w.delay * 1000
      at(t, { wave: i, phase: 'spawn' })
      t += 1700
      at(t, { wave: i, phase: 'cleared' })
      t += 500
    })
    at(t, { wave: waves.length - 1, phase: 'done' })
    timers.current.push(setTimeout(() => setPlay(null), t + 1400))
  }

  const dots = useMemo(() => placeDots(waves[shown], seed * 31 + shown * 7), [waves, shown, seed])
  const showDots = !play || play.phase === 'spawn' || play.phase === 'cleared'
  const totals = waves.reduce(
    (acc, w) => {
      const s = waveStats(w)
      return { n: acc.n + s.n, hp: round2(acc.hp + s.hp) }
    },
    { n: 0, hp: 0 }
  )

  let status = waves.length ? `Wave ${pad2(shown)}` : 'No waves'
  if (play) {
    if (play.phase === 'delay') status = `Wave ${pad2(play.wave)} in ${play.left} s`
    else if (play.phase === 'spawn') status = `Wave ${pad2(play.wave)} spawned`
    else if (play.phase === 'cleared') status = `Wave ${pad2(play.wave)} cleared`
    else status = 'Room cleared'
  }

  const enemyWord = (n) => `${n} ${n === 1 ? 'enemy' : 'enemies'}`

  return (
    <div className="wd">
      <div className="wd__editor">
        <div className="wd__editor-head">
          <span className="mono wd__label">Wave data</span>
          <span className="mono wd__label wd__label--dim">
            {waves.length} / {maxWaves} waves
          </span>
        </div>

        <ol className="wd__waves">
          {waves.map((w, wi) => {
            const s = waveStats(w)
            return (
              <li
                key={wi}
                className={`wd__wave ${shown === wi ? 'is-shown' : ''}`}
                onClick={() => {
                  if (!play) setSelected(wi)
                }}
              >
                <div className="wd__wave-head">
                  <button
                    type="button"
                    className="mono wd__wave-name"
                    aria-pressed={shown === wi}
                    onClick={(e) => {
                      e.stopPropagation()
                      stopPlay()
                      setSelected(wi)
                    }}
                  >
                    Wave {pad2(wi)}
                  </button>
                  <span className="mono wd__wave-sum">
                    {enemyWord(s.n)} · {fmt(s.hp)} HP
                  </span>
                  <span className="wd__wave-tools">
                    <IconButton
                      label={`Duplicate wave ${wi + 1}`}
                      disabled={waves.length >= maxWaves}
                      onClick={(e) => {
                        e.stopPropagation()
                        edit((ws) => ws.splice(wi + 1, 0, { ...ws[wi], entries: ws[wi].entries.map((x) => ({ ...x })) }))
                      }}
                    >
                      <IconCopy />
                    </IconButton>
                    <IconButton
                      label={`Delete wave ${wi + 1}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        edit((ws) => ws.splice(wi, 1))
                        setSelected((sel) => Math.max(0, sel > wi ? sel - 1 : Math.min(sel, waves.length - 2)))
                      }}
                    >
                      <IconX />
                    </IconButton>
                  </span>
                </div>

                <ul className="wd__entries">
                  {w.entries.map((en, ei) => {
                    const set = (patch) => edit((ws) => Object.assign(ws[wi].entries[ei], patch))
                    const where = `wave ${wi + 1}, entry ${ei + 1}`
                    return (
                      <li key={ei} className="wd__entry">
                        <label className="wd__type">
                          <ShapeIcon type={en.enemy} element={en.element} />
                          <select value={en.enemy} aria-label={`Enemy, ${where}`} onChange={(e) => set({ enemy: e.target.value })}>
                            {TYPES.map((t) => (
                              <option key={t} value={t}>
                                {typeName(t)}
                              </option>
                            ))}
                          </select>
                        </label>
                        <Stepper value={en.count} min={0} max={maxCount} label={`count, ${where}`} onChange={(v) => set({ count: v })} format={(v) => `× ${v}`} />
                        <ElementPicker value={en.element} label={`Element, ${where}`} onChange={(v) => set({ element: v })} />
                        <IconButton
                          label={`Remove ${where}`}
                          onClick={(e) => {
                            e.stopPropagation()
                            edit((ws) => ws[wi].entries.splice(ei, 1))
                          }}
                        >
                          <IconX />
                        </IconButton>
                      </li>
                    )
                  })}
                </ul>

                <div className="wd__wave-foot">
                  <button
                    type="button"
                    className="mono wd__add"
                    disabled={w.entries.length >= maxEntries}
                    onClick={(e) => {
                      e.stopPropagation()
                      edit((ws) => ws[wi].entries.push({ ...newEntry }))
                    }}
                  >
                    + Entry
                  </button>
                  <span className="wd__delay">
                    <span className="mono wd__label">Delay</span>
                    <Stepper
                      value={w.delay}
                      min={0}
                      max={maxDelay}
                      step={0.5}
                      label={`delay before wave ${wi + 1}`}
                      format={(v) => `${v.toFixed(1)} s`}
                      onChange={(v) =>
                        edit((ws) => {
                          ws[wi].delay = v
                        })
                      }
                    />
                  </span>
                </div>
              </li>
            )
          })}
        </ol>

        <button
          type="button"
          className="mono wd__add wd__add--wave"
          disabled={waves.length >= maxWaves}
          onClick={() => {
            edit((ws) => ws.push({ delay: 0, entries: [{ ...newEntry }] }))
            setSelected(waves.length)
          }}
        >
          + Add wave
        </button>
      </div>

      <div className="wd__room-col">
        <div className="wd__room">
          <svg viewBox="0 0 200 200" className="wd__room-svg" role="img" aria-label={`Room view: ${status}`}>
            <rect x="6" y="6" width="188" height="188" className="wd__room-wall" />
            <rect x="22" y="22" width="156" height="156" className="wd__room-trigger" />
            <text x="26" y="34" className="wd__room-label" aria-hidden="true">
              TRIGGER BOX
            </text>
            <rect x="88" y="190" width="24" height="6" className="wd__room-door" />
            {showDots &&
              dots.map((d, k) => (
                <g
                  key={`${seed}-${shown}-${k}`}
                  className={`wd__dot ${play && play.phase === 'cleared' ? 'is-cleared' : ''}`}
                  style={{ animationDelay: `${k * 90}ms`, transformOrigin: `${d.x}px ${d.y}px` }}
                >
                  <EnemyShape type={d.type} x={d.x} y={d.y} color={ELEMENT_VAR[d.element]} />
                </g>
              ))}
            {play && play.phase === 'delay' && (
              <text x="100" y="110" textAnchor="middle" className="wd__room-count" aria-hidden="true">
                {play.left}
              </text>
            )}
          </svg>
        </div>
        <div className="wd__room-bar">
          <span className="mono wd__status" aria-live="polite">
            {status}
          </span>
          <button type="button" className="wd__play mono" onClick={play ? stopPlay : startPlay} disabled={!waves.length}>
            {play ? 'Stop' : '▸ Play'}
          </button>
        </div>
        <ul className="wd__legend mono">
          {TYPES.map((t) => (
            <li key={t}>
              <ShapeIcon type={t} />
              {typeName(t)} · {ENEMY[t].hp} HP
            </li>
          ))}
          {elements.map((el) => (
            <li key={el}>
              <span className="wd__swatch" style={{ background: ELEMENT_VAR[el] }} />
              {el} · ×{elementalHpMultiplier} HP
            </li>
          ))}
        </ul>
        <dl className="wd__stats">
          <div>
            <dt className="mono">Enemies</dt>
            <dd>{totals.n}</dd>
          </div>
          <div>
            <dt className="mono">Total HP</dt>
            <dd>{fmt(totals.hp)}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
