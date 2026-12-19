import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import ControlPanel from './ControlPanel.jsx'
import Planet from './scene/Planet.jsx'
import Clouds from './scene/Clouds.jsx'
import Atmosphere from './scene/Atmosphere.jsx'
import Rings from './scene/Rings.jsx'
import Aurora from './scene/Aurora.jsx'
import { Moons, Satellite } from './scene/Orbiters.jsx'
import { Starfield, Lights } from './scene/Sky.jsx'
import { useExport } from './lib/useExport.js'
import {
  defaultParams,
  shaderParams,
  randomSeed,
  KIND_BY_ID,
  SEGMENTS_DESKTOP,
  SEGMENTS_MOBILE,
  EXPORT_SEGMENTS,
} from './params.js'
import { SCENE } from './palette.js'
import './PlanetGenerator.css'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Must match .pg-panel width and the 720px breakpoint in PlanetGenerator.css.
const PANEL_WIDTH = 300
const NARROW_QUERY = '(max-width: 720px)'
// The surface shader evaluates the whole terrain per pixel; there is no point
// running it 319 times a second. Frames are requested at ~60–72 fps.
const FRAME_INTERVAL_MS = 1000 / 72
// North pole leans toward the viewer, so rings and the aurora read.
const AXIAL_TILT = 0.38
// Gas giant rings reach 2.35 radii: draw the giant smaller so they fit the frame.
const GAS_FRAMING = 0.72

const isLowPower = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768)

/**
 * Framing that doesn't touch the orbit pivot:
 * - shift the projection centre right so the planet sits in the space the
 *   overlay panel leaves free;
 * - on portrait stages, widen the view so the planet fits horizontally.
 */
function CameraRig({ shiftPx }) {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  useLayoutEffect(() => {
    const aspect = size.width / size.height
    camera.zoom = Math.min(1, aspect * 1.05)
    if (shiftPx) camera.setViewOffset(size.width, size.height, -shiftPx, 0, size.width, size.height)
    else camera.clearViewOffset()
    camera.updateProjectionMatrix()
  }, [camera, size, shiftPx])
  return null
}

/** Redraw once whenever anything that affects the image changes. */
function Invalidate({ deps }) {
  const invalidate = useThree((s) => s.invalidate)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => invalidate(), deps)
  return null
}

/** While things move, request frames at a capped rate (see FRAME_INTERVAL_MS). */
function Ticker({ active }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    if (!active) return
    let raf = 0
    let last = 0
    const loop = (t) => {
      raf = requestAnimationFrame(loop)
      if (t - last >= FRAME_INTERVAL_MS - 0.5) {
        last = t
        invalidate()
      }
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [active, invalidate])
  return null
}

/** Shader time (lava glow, gas flow, aurora) only advances while Motion is on. */
function Clock({ time, animate }) {
  useFrame((_, dt) => {
    if (animate) time.current += Math.min(dt, 0.1)
  })
  return null
}

function Scene({ params, sp, segments, zoomEnabled, time }) {
  const { size, spin, animate, seed } = params
  const kind = KIND_BY_ID[params.kind]
  const sw = params.switches[kind.id]
  const isGas = kind.id === 'gas'
  return (
    <>
      <color attach="background" args={[SCENE.background]} />
      <Lights />
      <Clock time={time} animate={animate} />
      {params.showStars && <Starfield />}

      {/* Size scales the whole system: surface, air, rings and orbits. */}
      <group scale={size * (isGas ? GAS_FRAMING : 1)}>
        <group rotation={[AXIAL_TILT, 0, 0]}>
          <Planet sp={sp} segments={segments} spin={spin} animate={animate} time={time} />
          {sw.clouds && (
            <Clouds seed={seed} kind={kind.index} coverage={sp.clouds} relief={sp.relief} spin={spin} animate={animate} />
          )}
          {sw.atmosphere && <Atmosphere kind={kind.index} relief={sp.relief} hue={sp.hue} />}
          {isGas && sw.rings && <Rings seed={seed} hue={sp.hue} />}
          {kind.id === 'ice' && sw.aurora && <Aurora time={time} />}
        </group>
        {sw.moon && <Moons styles={kind.moons} base={isGas ? 2.9 : 2.4} animate={animate} />}
        {params.showSatellite && <Satellite radius={isGas ? 1.25 : 1.4} animate={animate} />}
      </group>

      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={zoomEnabled}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.6}
        zoomSpeed={0.7}
        minDistance={1.45 * size + 0.35}
        maxDistance={12}
      />
    </>
  )
}

/**
 * The USim planet editor, ported to the browser: the game's five planet kinds,
 * its knobs, and its terrain shaders (see lib/surface.glsl.js).
 * Loaded lazily from ProjectFeature — three.js never ships with other pages.
 */
export default function PlanetGenerator() {
  const rootRef = useRef(null)
  const time = useRef(0)
  const [params, setParams] = useState(() => defaultParams(prefersReducedMotion()))
  const [segments] = useState(() => (isLowPower() ? SEGMENTS_MOBILE : SEGMENTS_DESKTOP))
  const [panelOpen, setPanelOpen] = useState(() => !isLowPower())
  const [visible, setVisible] = useState(false)
  const [engaged, setEngaged] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [exporting, setExporting] = useState(false)
  // Below 720px the panel stacks under the canvas instead of overlaying it.
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW_QUERY).matches)
  const [coarse] = useState(() => window.matchMedia('(pointer: coarse)').matches)
  const buildForExport = useExport()

  useEffect(() => {
    const mq = window.matchMedia(NARROW_QUERY)
    const update = () => setNarrow(mq.matches)
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  // Stop rendering entirely while scrolled off-screen.
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '100px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const onFs = () => setFullscreen(document.fullscreenElement === rootRef.current)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const sp = useMemo(() => shaderParams(params), [params])

  const onKind = useCallback((kind) => setParams((p) => ({ ...p, kind })), [])
  const onKnob = useCallback(
    (key, value) => setParams((p) => ({ ...p, knobs: { ...p.knobs, [p.kind]: { ...p.knobs[p.kind], [key]: value } } })),
    []
  )
  const onSwitch = useCallback(
    (key, value) =>
      setParams((p) => ({ ...p, switches: { ...p.switches, [p.kind]: { ...p.switches[p.kind], [key]: value } } })),
    []
  )
  const onCommon = useCallback((key, value) => setParams((p) => ({ ...p, [key]: value })), [])
  const onRandomize = useCallback(() => setParams((p) => ({ ...p, seed: randomSeed() })), [])

  const canExport = params.kind !== 'gas'
  const onExport = useCallback(async () => {
    if (!canExport) return
    setExporting(true)
    try {
      const [{ exportPlanetOBJ }, mesh] = await Promise.all([
        import('./lib/exportPlanet.js'),
        buildForExport(sp, EXPORT_SEGMENTS),
      ])
      exportPlanetOBJ(mesh, `${params.kind}-${params.seed}`)
      mesh.dispose()
    } finally {
      setExporting(false)
    }
  }, [canExport, buildForExport, sp, params.kind, params.seed])

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else rootRef.current?.requestFullscreen?.()
  }

  // Wheel-zoom only after the visitor clicks into the canvas, so scrolling the
  // case study past the planet never gets hijacked. Always on in fullscreen,
  // and always on for touch (pinch can't hijack page scroll).
  const zoomEnabled = engaged || fullscreen || coarse
  const kindTitle = KIND_BY_ID[params.kind].title

  return (
    <div ref={rootRef} className={`pg ${fullscreen ? 'pg--fullscreen' : ''}`}>
      <div className="pg__stage" onPointerDown={() => setEngaged(true)} onPointerLeave={() => setEngaged(false)}>
        <Canvas
          className="pg__canvas"
          frameloop={visible ? 'demand' : 'never'}
          // Per-pixel terrain is fragment-heavy: phones cap at 1.5× density.
          dpr={[1, coarse ? 1.5 : 2]}
          flat
          camera={{ position: [0, 0.4, 4.9], fov: 38, near: 0.05, far: 300 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          role="img"
          aria-label={`Procedurally generated ${kindTitle.toLowerCase()}. Drag to rotate; click, then scroll to zoom.`}
        >
          <Scene params={params} sp={sp} segments={segments} zoomEnabled={zoomEnabled} time={time} />
          <CameraRig shiftPx={panelOpen && !narrow ? PANEL_WIDTH / 2 : 0} />
          <Invalidate deps={[params, sp, zoomEnabled, panelOpen, narrow]} />
          <Ticker active={visible && params.animate} />
        </Canvas>

        <p className="pg__hint mono" aria-hidden="true">
          Drag · Rotate <span className="pg__hint-sep">/</span>
          {coarse ? 'Pinch · Zoom' : zoomEnabled ? 'Scroll · Zoom' : 'Click, then scroll · Zoom'}
        </p>

        <button
          type="button"
          className="pg__fs mono"
          onClick={toggleFullscreen}
          aria-label={fullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            {fullscreen ? (
              <path d="M4 1 V4 H1 M8 1 V4 H11 M4 11 V8 H1 M8 11 V8 H11" stroke="currentColor" />
            ) : (
              <path d="M1 4 V1 H4 M8 1 H11 V4 M1 8 V11 H4 M11 8 V11 H8" stroke="currentColor" />
            )}
          </svg>
        </button>
      </div>

      <ControlPanel
        params={params}
        onKind={onKind}
        onKnob={onKnob}
        onSwitch={onSwitch}
        onCommon={onCommon}
        onRandomize={onRandomize}
        onExport={onExport}
        exporting={exporting}
        canExport={canExport}
        open={panelOpen}
        onToggleOpen={() => setPanelOpen((o) => !o)}
      />
    </div>
  )
}
