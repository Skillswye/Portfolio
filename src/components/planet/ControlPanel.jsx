import React, { useId } from 'react'
import { KINDS, KIND_BY_ID, COMMON_SLIDERS, COMMON_TOGGLES, formatValue } from './params.js'

function Chevron() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" className="pg-panel__chev">
      <path d="M2 3.5 L5 6.5 L8 3.5" stroke="currentColor" strokeWidth="1" />
    </svg>
  )
}

function DiceIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <rect x="0.5" y="0.5" width="11" height="11" stroke="currentColor" />
      <circle cx="3.5" cy="3.5" r="0.9" fill="currentColor" />
      <circle cx="6" cy="6" r="0.9" fill="currentColor" />
      <circle cx="8.5" cy="8.5" r="0.9" fill="currentColor" />
    </svg>
  )
}

function DownloadIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M6 1 V8 M3 5 L6 8 L9 5 M1 11 H11" stroke="currentColor" />
    </svg>
  )
}

function Slider({ uid, knob, value, onChange }) {
  const id = `${uid}-${knob.key}`
  const text = formatValue(knob, value)
  return (
    <div className="pg-field">
      <label htmlFor={id} className="pg-label">
        {knob.label}
      </label>
      <output htmlFor={id} className="pg-field__value mono">
        {text}
      </output>
      <input
        id={id}
        type="range"
        className="pg-range"
        min={knob.min}
        max={knob.max}
        step={knob.step ?? (knob.max - knob.min) / 200}
        value={value}
        aria-valuetext={text}
        onChange={(e) => onChange(knob.key, parseFloat(e.target.value))}
      />
    </div>
  )
}

export default function ControlPanel({
  params,
  onKind,
  onKnob,
  onSwitch,
  onCommon,
  onRandomize,
  onExport,
  exporting,
  canExport,
  open,
  onToggleOpen,
}) {
  const uid = useId()
  const bodyId = `${uid}-body`
  const kind = KIND_BY_ID[params.kind]
  const knobs = params.knobs[kind.id]
  const switches = params.switches[kind.id]

  return (
    <aside className={`pg-panel ${open ? 'pg-panel--open' : ''}`} aria-label="Planet editor controls">
      <div className="pg-panel__head">
        <span className="pg-panel__title mono">Planet Editor</span>
        <button type="button" className="pg-panel__toggle mono" aria-expanded={open} aria-controls={bodyId} onClick={onToggleOpen}>
          {open ? 'Hide' : 'Show'}
          <Chevron />
        </button>
      </div>

      <div id={bodyId} className="pg-panel__body" hidden={!open}>
        <div className="pg-kinds" role="radiogroup" aria-label="Planet type">
          {KINDS.map((k) => (
            <button
              key={k.id}
              type="button"
              role="radio"
              aria-checked={k.id === kind.id}
              className={`pg-kind mono ${k.id === kind.id ? 'pg-kind--on' : ''}`}
              onClick={() => onKind(k.id)}
            >
              {k.label}
            </button>
          ))}
        </div>

        <div className="pg-seed">
          <div className="pg-seed__readout">
            <span className="pg-label__en mono">Seed</span>
            <output className="pg-seed__value mono" aria-live="polite">
              {params.seed}
            </output>
          </div>
          <button type="button" className="pg-btn mono" onClick={onRandomize}>
            <DiceIcon />
            Randomize
          </button>
        </div>

        <div className="pg-sliders">
          {kind.knobs.map((knob) => (
            <Slider key={`${kind.id}-${knob.key}`} uid={`${uid}-${kind.id}`} knob={knob} value={knobs[knob.key]} onChange={onKnob} />
          ))}
        </div>

        <div className="pg-sliders pg-sliders--common">
          {COMMON_SLIDERS.map((knob) => (
            <Slider key={knob.key} uid={uid} knob={knob} value={params[knob.key]} onChange={onCommon} />
          ))}
        </div>

        <fieldset className="pg-toggles">
          <legend className="pg-label__en mono">Layers</legend>
          {kind.switches.map((s) => (
            <label className="pg-check" key={`${kind.id}-${s.key}`}>
              <input type="checkbox" checked={switches[s.key]} onChange={(e) => onSwitch(s.key, e.target.checked)} />
              <span className="pg-label">{s.label}</span>
            </label>
          ))}
          {COMMON_TOGGLES.map((t) => (
            <label className="pg-check" key={t.key}>
              <input type="checkbox" checked={params[t.key]} onChange={(e) => onCommon(t.key, e.target.checked)} />
              <span className="pg-label">{t.label}</span>
            </label>
          ))}
        </fieldset>

        <button type="button" className="pg-btn pg-btn--wide mono" onClick={onExport} disabled={!canExport || exporting}>
          <DownloadIcon />
          {exporting ? 'Exporting…' : 'Export .OBJ'}
        </button>
        {!canExport && <p className="pg-stats mono">No solid surface to export</p>}

        <p className="pg-note">{kind.hint}</p>
      </div>
    </aside>
  )
}
