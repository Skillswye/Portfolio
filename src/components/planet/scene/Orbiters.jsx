import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshStandardMaterial } from 'three'
import { noiseGLSL } from '../lib/noise.glsl.js'
import { MOON_STYLES, SCENE } from '../palette.js'

const TAU = Math.PI * 2

/**
 * Circular orbit around the planet's centre. The child sits at +Z and moves
 * toward +X, so models are built nose-along-X, up-along-Z (radial).
 * Angular speed is 2π / period per second × real delta — frame-rate independent.
 */
function Orbit({ radius, period, tilt, phase = 0, animate, children }) {
  const spin = useRef()
  useLayoutEffect(() => {
    spin.current.rotation.y = phase
  }, [phase])
  useFrame((_, dt) => {
    if (animate) spin.current.rotation.y += (TAU / period) * Math.min(dt, 0.1)
  })
  return (
    <group rotation={[tilt[0], 0, tilt[1]]}>
      <group ref={spin}>
        <group position={[0, 0, radius]}>{children}</group>
      </group>
    </group>
  )
}

// ---------- Moons: port of M_Moon (Style 0..7) ----------

const vec3 = ([r, g, b]) => `vec3(${r.toFixed(3)}, ${g.toFixed(3)}, ${b.toFixed(3)})`

function makeMoonMaterial(style) {
  const [hi, mid, lo] = MOON_STYLES[style]
  const m = new MeshStandardMaterial({ roughness: 0.95, metalness: 0 })
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMoonPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMoonPos = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vMoonPos;\n${noiseGLSL}`)
      .replace(
        '#include <color_fragment>',
        `gSeed = ${7 + style * 13}u;
        vec3 md = normalize(vMoonPos).zxy;
        float mn = fbm(md * 2.4, 4, 600u) / 0.23;
        float mc = gn(md * 7.0, 640u);
        float mcv = clamp(1.0 - abs(gn(md * 2.6, 650u) + 0.4 * gn(md * 6.0, 651u)) * 3.6, 0.0, 1.0);
        float mck = smoothstep(0.72, 0.9, mcv);
        vec3 mEm = vec3(0.0);
        vec3 mCol = (mn > 0.5) ? ${vec3(hi)} : ((mn > -0.4) ? ${vec3(mid)} : ${vec3(lo)});
        ${style === 0 || style === 5 ? 'if (mc > 0.27) mCol *= 0.62;' : ''}
        ${style === 1 ? 'if (mc > 0.27) mCol = vec3(0.25, 0.05, 0.02);' : ''}
        ${style === 3 ? 'if (mc > 0.27) mCol = vec3(0.55, 0.50, 0.45);' : ''}
        ${style === 2 ? 'mCol = mix(mCol, vec3(0.45, 0.25, 0.15), mck);' : ''}
        ${style === 6 ? 'mCol = mix(mCol, vec3(0.05, 0.25, 0.60), mck);' : ''}
        ${style === 7 ? 'mCol = mix(mCol, vec3(1.0, 0.3, 0.03), mck); mEm = vec3(1.0, 0.3, 0.03) * mck * 4.0;' : ''}
        mEm += mCol * 0.03;
        diffuseColor.rgb = mCol;`
      )
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += mEm;')
  }
  m.customProgramCacheKey = () => `usim-moon-${style}`
  return m
}

function Moon({ style, index, base, animate }) {
  const material = useMemo(() => makeMoonMaterial(style), [style])
  useEffect(() => () => material.dispose(), [material])
  const radius = 0.19 - index * 0.035
  return (
    <Orbit
      radius={base + index * 0.62}
      period={60 + index * 28}
      tilt={[0.22 - index * 0.17, -0.12 + index * 0.21]}
      phase={2.2 + index * 2.1}
      animate={animate}
    >
      <mesh material={material}>
        <sphereGeometry args={[radius, 48, 32]} />
      </mesh>
    </Orbit>
  )
}

/** The kind's moons: one grey, a gas giant's three, the desert's twins… */
export function Moons({ styles, base, animate }) {
  return styles.map((style, i) => <Moon key={`${i}-${style}`} style={style} index={i} base={base} animate={animate} />)
}

// ---------- Satellite: gold bus + two navy solar panels ----------

export function Satellite({ radius = 1.4, animate }) {
  return (
    <Orbit radius={radius} period={20} tilt={[1.05, 0.4]} phase={0.6} animate={animate}>
      <mesh>
        <boxGeometry args={[0.03, 0.03, 0.03]} />
        <meshStandardMaterial color={SCENE.satelliteBody} metalness={0.7} roughness={0.35} />
      </mesh>
      {[1, -1].map((side) => (
        <mesh key={side} position={[0, side * 0.054, 0]}>
          <boxGeometry args={[0.028, 0.07, 0.002]} />
          <meshStandardMaterial color={SCENE.satellitePanel} metalness={0.35} roughness={0.4} />
        </mesh>
      ))}
    </Orbit>
  )
}
