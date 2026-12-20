import React, { useState } from 'react'
import {
  elements,
  beats,
  elementSpells,
  maxStacks,
  stackSpends,
  loopCaption,
  formula,
  attacks,
  enemies,
  weakenAmount,
  elementalHpMultiplier,
  bossTuning,
  bossAttacks,
} from '../data/runicVanguard.js'
import './RVNumbers.css'

/* All values come from src/data/runicVanguard.js. */

const ELEMENT_VAR = { Fire: 'var(--fire)', Water: 'var(--water)', Wood: 'var(--wood)', None: 'var(--bone)' }
const ENEMY = Object.fromEntries(enemies.map((e) => [e.id, e]))
const round2 = (n) => Math.round(n * 100) / 100
const fmt = (n) => String(round2(n))

/* ---------- 03a Element loop ---------- */

function CounterTriangle() {
  const pos = { Fire: [150, 46], Wood: [252, 214], Water: [48, 214] }
  const R = 30
  const arrows = elements.map((from) => {
    const to = beats[from]
    const [x1, y1] = pos[from]
    const [x2, y2] = pos[to]
    const len = Math.hypot(x2 - x1, y2 - y1)
    const ux = (x2 - x1) / len
    const uy = (y2 - y1) / len
    return {
      from,
      to,
      x1: x1 + ux * (R + 6),
      y1: y1 + uy * (R + 6),
      x2: x2 - ux * (R + 10),
      y2: y2 - uy * (R + 10),
      mx: (x1 + x2) / 2,
      my: (y1 + y2) / 2,
    }
  })
  return (
    <svg viewBox="0 0 300 270" className="rvn__svg" role="img" aria-label="Fire beats Wood, Wood beats Water, Water beats Fire. The boss's final phase is All.">
      <defs>
        <marker id="rvn-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M2 1 L8 5 L2 9" fill="none" stroke="var(--bone)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      {arrows.map((a) => {
        // Push the "beats" label outward from the triangle's centre.
        const cx = 150
        const cy = 158
        const dx = a.mx - cx
        const dy = a.my - cy
        const d = Math.hypot(dx, dy) || 1
        return (
          <g key={a.from}>
            <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke="var(--bone)" strokeWidth="1" markerEnd="url(#rvn-ar)" />
            <text x={a.mx + (dx / d) * 16} y={a.my + (dy / d) * 16 + 4} textAnchor="middle" className="rvn__svg-note">
              beats
            </text>
          </g>
        )
      })}
      {elements.map((el) => (
        <g key={el}>
          <circle cx={pos[el][0]} cy={pos[el][1]} r={R} fill="var(--void)" stroke={ELEMENT_VAR[el]} strokeWidth="1.2" />
          <text x={pos[el][0]} y={pos[el][1] + 5} textAnchor="middle" className="rvn__svg-node" fill={ELEMENT_VAR[el]}>
            {el}
          </text>
        </g>
      ))}
      <text x="150" y="150" textAnchor="middle" className="rvn__svg-sub">BOSS PHASE 4</text>
      <text x="150" y="168" textAnchor="middle" className="rvn__svg-strong">All</text>
      <text x="150" y="184" textAnchor="middle" className="rvn__svg-note">every element works</text>
    </svg>
  )
}

function ResourceFlow() {
  const rowsY = [52, 130, 208]
  const els = ['Fire', 'Water', 'Wood']
  return (
    <svg viewBox="0 0 380 270" className="rvn__svg" role="img" aria-label="Way of Flame, Water and Forest each add one stack of their element, up to three. Spend one stack on Weaken, two on BreakDown, three on Judgement.">
      <defs>
        <marker id="rvn-ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M2 1 L8 5 L2 9" fill="none" stroke="var(--ember)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      </defs>
      <text x="0" y="16" className="rvn__svg-sub">CAST</text>
      <text x="150" y="16" className="rvn__svg-sub">STACKS</text>
      <text x="270" y="16" className="rvn__svg-sub">SPEND</text>
      {elementSpells.map((name, i) => (
        <g key={name}>
          <rect x="0" y={rowsY[i] - 18} width="118" height="36" className="rvn__svg-box" />
          <circle cx="13" cy={rowsY[i]} r="4" fill={ELEMENT_VAR[els[i]]} />
          <text x="24" y={rowsY[i] + 4} className="rvn__svg-label">{name}</text>
          <line x1="120" y1={rowsY[i]} x2="146" y2={130 + (i - 1) * 14} stroke="var(--ember)" strokeWidth="1" opacity="0.7" markerEnd="url(#rvn-ar2)" />
        </g>
      ))}
      <rect x="150" y="92" width="92" height="76" className="rvn__svg-box rvn__svg-box--key" />
      <text x="196" y="116" textAnchor="middle" className="rvn__svg-strong">+1 stack</text>
      {Array.from({ length: maxStacks }).map((_, i) => (
        <rect key={i} x={174 + i * 16} y="126" width="12" height="12" className="rvn__svg-pip" />
      ))}
      <text x="196" y="158" textAnchor="middle" className="rvn__svg-note">max {maxStacks} per element</text>
      {stackSpends.map((s, i) => (
        <g key={s.spell}>
          <line x1="244" y1={130 + (i - 1) * 14} x2="266" y2={rowsY[i]} stroke="var(--ember)" strokeWidth="1" opacity="0.7" markerEnd="url(#rvn-ar2)" />
          <rect x="270" y={rowsY[i] - 18} width="110" height="36" className="rvn__svg-box" />
          <text x="282" y={rowsY[i] + 4} className="rvn__svg-num">{s.stacks}</text>
          <text x="298" y={rowsY[i] + 4} className="rvn__svg-label">{s.spell}</text>
        </g>
      ))}
    </svg>
  )
}

/* ---------- 03b Damage calculator ---------- */

function Segmented({ label, options, value, onChange }) {
  return (
    <div className="rvn__field" role="group" aria-label={label}>
      <span className="mono rvn__field-label">{label}</span>
      <div className="rvn__seg">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            className={`rvn__seg-btn ${value === o.id ? 'is-on' : ''}`}
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  )
}

function Toggle({ label, checked, onChange, disabled, note }) {
  return (
    <div className="rvn__toggle-wrap">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        className={`rvn__toggle ${checked ? 'is-on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="rvn__toggle-track" aria-hidden="true">
          <span className="rvn__toggle-knob" />
        </span>
        <span className="rvn__toggle-label">{label}</span>
      </button>
      {note && <span className="rvn__toggle-note">{note}</span>}
    </div>
  )
}

function DamageCalculator() {
  const [attackId, setAttackId] = useState('judgement')
  const [targetId, setTargetId] = useState('Boss')
  const [elemental, setElemental] = useState(false)
  const [weaken, setWeaken] = useState(false)

  const attack = attacks.find((a) => a.id === attackId)
  const target = ENEMY[targetId]
  const isElemental = elemental && !target.boss
  const w = weaken ? weakenAmount : 0
  const effDef = Math.min(1, Math.max(0, round2(target.defense - w)))
  const dmg = round2(attack.damage * (1 - effDef))
  const hp = round2(target.hp * (isElemental ? elementalHpMultiplier : 1))
  const hits = dmg > 0 ? Math.ceil(hp / dmg - 1e-9) : Infinity
  const share = dmg > 0 ? Math.min(1, dmg / hp) : 0

  return (
    <div className="rvn__calc">
      <code className="rvn__formula">{formula}</code>

      <div className="rvn__calc-grid">
        <div className="rvn__controls">
          <Segmented
            label="Attack"
            value={attackId}
            onChange={setAttackId}
            options={attacks.map((a) => ({ id: a.id, label: `${a.name} (${a.damage})` }))}
          />
          <Segmented
            label="Target"
            value={targetId}
            onChange={setTargetId}
            options={enemies.map((e) => ({ id: e.id, label: e.name }))}
          />
          <div className="rvn__toggles">
            <Toggle
              label={`Elemental enemy (${elementalHpMultiplier}× HP)`}
              checked={isElemental}
              onChange={setElemental}
              disabled={target.boss}
              note={target.boss ? 'Not for the boss' : null}
            />
            <Toggle label={`Weaken applied (−${weakenAmount} defense)`} checked={weaken} onChange={setWeaken} />
          </div>
        </div>

        <div className="rvn__out" aria-live="polite">
          <p className="mono rvn__out-line">
            {attack.damage} × (1 − clamp({target.defense} − {w}, 0, 1)) = {fmt(dmg)}
          </p>
          <dl className="rvn__stats">
            <div>
              <dt className="mono">Damage per hit</dt>
              <dd>{fmt(dmg)}</dd>
            </div>
            <div>
              <dt className="mono">Target HP</dt>
              <dd>{fmt(hp)}</dd>
            </div>
            <div>
              <dt className="mono">Hits to kill</dt>
              <dd>{Number.isFinite(hits) ? hits : '—'}</dd>
            </div>
          </dl>
          <div className="rvn__hpbar" aria-hidden="true">
            <span className="rvn__hpbar-hit" style={{ width: `${share * 100}%` }} />
            {Number.isFinite(hits) &&
              hits > 1 &&
              hits <= 40 &&
              Array.from({ length: hits - 1 }).map((_, i) => (
                <span key={i} className="rvn__hpbar-tick" style={{ left: `${Math.min(1, ((i + 1) * dmg) / hp) * 100}%` }} />
              ))}
          </div>
          <p className="rvn__hpbar-note mono">One hit = {fmt(share * 100)}% of HP</p>
        </div>
      </div>
    </div>
  )
}

/* ---------- Section ---------- */

export default function RVNumbers() {
  return (
    <section className="rvn reveal">
      <header className="rvn__header">
        <span className="eyebrow">Fig. 03 / Numbers and Balance</span>
        <h3 className="rvn__title display">Elements, damage and boss timing.</h3>
      </header>

      <figure className="rvn__part">
        <div className="rvn__loop">
          <div className="rvn__loop-half">
            <span className="mono rvn__part-label">Counter triangle</span>
            <CounterTriangle />
          </div>
          <div className="rvn__loop-half">
            <span className="mono rvn__part-label">Resource flow</span>
            <ResourceFlow />
            <p className="rvn__loop-note">Weaken, BreakDown and Judgement only target enemies weak to the active element.</p>
          </div>
        </div>
        <figcaption className="rvn__caption">
          <span className="mono rvn__fig">Fig. 03a · Element loop</span>
          {loopCaption}
        </figcaption>
      </figure>

      <figure className="rvn__part">
        <DamageCalculator />
        <figcaption className="rvn__caption">
          <span className="mono rvn__fig">Fig. 03b · Damage calculator</span>
        </figcaption>
      </figure>

      <figure className="rvn__part">
        <div className="rvn__tuning">
          <table className="rvn__table rvn__table--compare">
            <thead>
              <tr>
                <th scope="col">
                  <span className="visually-hidden">Value</span>
                </th>
                <th scope="col" className="mono">First version</th>
                <th scope="col" className="mono">Shipped</th>
              </tr>
            </thead>
            <tbody>
              {bossTuning.rows.map((r) => (
                <tr key={r.label}>
                  <th scope="row">{r.label}</th>
                  <td className="rvn__muted">{r.before}</td>
                  <td>{r.after}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="rvn__tuning-note">{bossTuning.note}</p>
        </div>

        <table className="rvn__table rvn__table--attacks">
          <thead>
            <tr>
              <th scope="col" className="mono">Phase</th>
              <th scope="col" className="mono">Element</th>
              <th scope="col" className="mono">Attack</th>
              <th scope="col" className="mono">Warning</th>
              <th scope="col" className="mono">Damage</th>
            </tr>
          </thead>
          <tbody>
            {bossAttacks.map((a) => (
              <tr key={a.phase}>
                <td data-label="Phase" className="mono">{String(a.phase).padStart(2, '0')}</td>
                <td data-label="Element">
                  <span className="rvn__el" style={{ color: ELEMENT_VAR[a.element] || 'var(--light)' }}>
                    {a.element}
                  </span>
                </td>
                <td data-label="Attack">{a.attack}</td>
                <td data-label="Warning">{a.warning}</td>
                <td data-label="Damage">{a.damage}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <figcaption className="rvn__caption">
          <span className="mono rvn__fig">Fig. 03c · Boss tuning</span>
        </figcaption>
      </figure>
    </section>
  )
}
