import React, { useState, useRef } from 'react'
import VideoPlayer from './VideoPlayer.jsx'
import './BossLoop.css'

const phases = [
  {
    id: 1,
    name: 'Ignition',
    element: 'Fire',
    mechanic: '360° fire wave · twice',
    role: 'Find the gap',
    intent:
      'Two symmetrical 360° fire waves, each with a gap. Nothing carries over from one attack to the next: the player only has to find the gap and stand in it.',
    timestamp: '00:10',
    startSec: 10,
  },
  {
    id: 2,
    name: 'Undertow',
    element: 'Water',
    mechanic: 'Stun slam → rectangular spikes',
    role: 'Delayed punishment',
    intent:
      'A slam stuns the player, then rectangular spike zones drop where they stand. The damage comes after the stun, so the player has to plan one attack ahead.',
    timestamp: '00:18',
    startSec: 18,
  },
  {
    id: 3,
    name: 'Bloom',
    element: 'Wood',
    mechanic: '3× curse circles · curse stacks → thorns',
    role: 'Risk economy',
    intent:
      'Three curse circles. Standing in one gives better position but adds a curse stack; the stacks later turn into thorns under the player’s feet.',
    timestamp: '00:30',
    startSec: 30,
  },
  {
    id: 4,
    name: 'Confluence',
    element: 'All',
    mechanic: 'Full-screen AOE + cover walls + phase 1-3 loop',
    role: 'Phases 1–3 again',
    intent:
      'A full-screen AOE that only the cover walls block. The walls appear for the first time here; after the AOE, phases 1–3 replay in order.',
    timestamp: '00:52',
    startSec: 52,
  },
]

export default function BossLoop({ video }) {
  const [activePhase, setActivePhase] = useState(null)
  const videoRef = useRef(null)

  const handlePhaseClick = (phase) => {
    setActivePhase(phase.id)
    const v = videoRef.current
    if (!v) return
    v.currentTime = phase.startSec
    // The browser may refuse to start playback; the seek still lands either way.
    v.play().catch(() => {})
  }

  return (
    <section id="boss-loop" className="boss reveal">
      <header className="boss__header">
        <span className="eyebrow">Fig. 02 / Boss Encounter Loop</span>
        <h3 className="boss__title display">
          Four phases, one every 25% HP.
        </h3>
      </header>

      {/* Video frame */}
      <div className="boss__video-wrap">
        <VideoPlayer
          ref={videoRef}
          video={video}
          title="Runic Vanguard — Boss encounter loop"
        />
        <p className="boss__video-caption mono">
          Fig. 02a · 4-phase encounter loop · Click a phase below to jump
        </p>
      </div>

      {/* Phase cards (2x2 grid) */}
      <div className="boss__phases">
        {phases.map((p) => (
          <article
            key={p.id}
            className={`boss__phase ${activePhase === p.id ? 'boss__phase--active' : ''}`}
            onClick={() => handlePhaseClick(p)}
          >
            <div className="boss__phase-head">
              <span className="mono boss__phase-num">
                Phase {String(p.id).padStart(2, '0')}
              </span>
              <span className="mono boss__phase-time">{p.timestamp}</span>
            </div>
            <h4 className="boss__phase-name display">{p.name}</h4>
            <div className="boss__phase-meta">
              <span className="mono boss__phase-element">{p.element}</span>
              <span className="boss__phase-dot">·</span>
              <span className="mono boss__phase-role">{p.role}</span>
            </div>
            <p className="boss__phase-mechanic mono">{p.mechanic}</p>
            <p className="boss__phase-intent">{p.intent}</p>
          </article>
        ))}
      </div>

      <blockquote className="boss__quote">
        The phase changes at 75%, 50% and 25% HP, and each phase brings a new
        element and attack set, so a dodge that worked in one phase does not
        work in the next. Phase 4 adds the cover walls and replays phases 1–3.
      </blockquote>
    </section>
  )
}
