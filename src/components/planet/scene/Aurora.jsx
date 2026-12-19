import React, { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { ShaderMaterial, CylinderGeometry, AdditiveBlending, DoubleSide } from 'three'
import { noiseGLSL } from '../lib/noise.glsl.js'

/**
 * Port of M_Aurora (ice planets only): two curtains round the north pole.
 * Worked in the game's own units — a planet of radius 100, Z up — so the
 * constants read as in the material: an outer curtain from z 84 and an inner
 * one (closer than 31 to the axis) from z 88. The vertex pass folds and sways
 * them sideways (the material's WPO); the pixel pass makes the arcs, rays and
 * the green → teal → violet climb.
 */
const SHARED = /* glsl */ `
${noiseGLSL}
uniform float uTime;
`

const vertexShader = /* glsl */ `
${SHARED}
varying vec3 vPU;
void main() {
  gSeed = 11u;
  vec3 pU = position.zxy * 100.0;
  float rr = length(pU.xy); float inner = step(rr, 31.0);
  float z0 = mix(84.0, 88.0, inner); float hh = mix(16.0, 13.0, inner);
  float v = clamp((pU.z - z0) / hh, 0.0, 1.0);
  vec2 cd = pU.xy / max(rr, 0.001);
  float fold = gn(vec3(cd * 2.6, uTime * 0.07 + inner * 9.0), 21u) * 9.0 + gn(vec3(cd * 7.0, uTime * 0.16 + inner * 4.0), 22u) * 2.6;
  float sway = gn(vec3(cd * 4.0, uTime * 0.25 + 3.0), 23u) * 1.6 * v;
  vec3 offU = vec3(cd * (fold + sway), 0.0);
  vPU = pU;
  vec3 p = position + vec3(offU.y, offU.z, offU.x) / 100.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`

const fragmentShader = /* glsl */ `
${SHARED}
varying vec3 vPU;
void main() {
  gSeed = 11u;
  float rr = length(vPU.xy); float inner = step(rr, 31.0);
  float z0 = mix(84.0, 88.0, inner); float hh = mix(16.0, 13.0, inner);
  float v = clamp((vPU.z - z0) / hh, 0.0, 1.0);
  vec2 cd = vPU.xy / max(rr, 0.001);
  float pres = gn(vec3(cd * 1.25, uTime * 0.05 + inner * 5.0), 3u);
  float arc = smoothstep(-0.12, 0.3, pres);
  float ray = gn(vec3(cd * 16.0, uTime * 0.22 + inner * 3.0), 5u) * 0.65 + gn(vec3(cd * 43.0, uTime * 0.4 + v * 0.6), 6u) * 0.35;
  ray = clamp(0.5 + ray * 1.9, 0.0, 1.0);
  float wav = gn(vec3(cd * 5.0, uTime * 0.15 + 7.0), 8u) * 0.12;
  float vv = clamp(v - wav * (1.0 - v) - 0.02, 0.0, 1.0);
  float prof = smoothstep(0.0, 0.07, vv) * pow(1.0 - vv, 1.5) * (1.0 - smoothstep(0.85, 1.0, v));
  float I = arc * (0.25 + 0.75 * ray) * prof;
  vec3 col = mix(vec3(0.06, 1.0, 0.30), vec3(0.08, 0.80, 0.70), smoothstep(0.12, 0.42, vv));
  col = mix(col, vec3(0.45, 0.16, 0.95), smoothstep(0.38, 0.85, vv));
  float alpha = clamp(I * 3.0, 0.0, 1.0);
  // The game: emissive col × 3 at this opacity, through its tone mapper.
  // Added straight onto an untone-mapped frame, a lower gain keeps the hues.
  gl_FragColor = vec4(col * alpha * 1.15, 1.0);
  #include <colorspace_fragment>
}
`

// [radius, bottom z, top z] in planet radii: outer curtain, inner curtain.
const CURTAINS = [
  [0.46, 0.84, 1.0],
  [0.26, 0.88, 1.01],
]

export default function Aurora({ time }) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        side: DoubleSide,
        uniforms: { uTime: { value: 0 } },
      }),
    []
  )
  const geometries = useMemo(
    () =>
      CURTAINS.map(([r, z0, z1]) => {
        const g = new CylinderGeometry(r, r, z1 - z0, 192, 24, true)
        g.translate(0, (z0 + z1) / 2, 0)
        return g
      }),
    []
  )
  useEffect(
    () => () => {
      material.dispose()
      geometries.forEach((g) => g.dispose())
    },
    [material, geometries]
  )
  useFrame(() => {
    material.uniforms.uTime.value = time.current
  })

  return geometries.map((g, i) => <mesh key={i} geometry={g} material={material} renderOrder={3} />)
}
