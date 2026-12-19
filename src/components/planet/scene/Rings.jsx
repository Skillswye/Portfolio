import React, { useEffect, useMemo } from 'react'
import { ShaderMaterial, DoubleSide } from 'three'
import { noiseGLSL } from '../lib/noise.glsl.js'

/**
 * Port of M_Rings (gas giants only): a flat annulus from 1.4 to 2.35 planet
 * radii in the equatorial plane. Three noise octaves along the radius make
 * the ringlets, a notch at u = 0.62 is the gap, both edges fade, and Hue
 * tints them like the planet. The game also darkens the part in the
 * planet's shadow; there is no sun here, so that term is left out.
 */
const INNER = 1.4
const OUTER = 2.35

const vertexShader = /* glsl */ `
varying vec2 vPlane;
void main() {
  vPlane = position.xy; // ring geometry is built in XY, then laid flat
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fragmentShader = /* glsl */ `
${noiseGLSL}
uniform uint uSeed;
uniform float uHue;
varying vec2 vPlane;
void main() {
  gSeed = uSeed + 77u;
  float r = length(vPlane);
  float u = (r - ${INNER.toFixed(2)}) / ${(OUTER - INNER).toFixed(2)};
  float n = gn(vec3(r * 9.0, 0.3, 0.7), 1u) * 0.6 + gn(vec3(r * 31.0, 1.3, 0.2), 2u) * 0.5 + gn(vec3(r * 90.0, 2.3, 0.9), 3u) * 0.3;
  float dens = clamp(0.55 + n * 1.6, 0.0, 1.0);
  float gap = smoothstep(0.0, 0.04, abs(u - 0.62));
  float edge = smoothstep(0.0, 0.06, u) * (1.0 - smoothstep(0.9, 1.0, u));
  vec3 col = mix(vec3(0.270, 0.195, 0.122), vec3(0.791, 0.672, 0.479), clamp(0.5 + n * 1.2, 0.0, 1.0));
  col = hueShift(col, uHue);
  float alpha = dens * gap * edge * 0.7;
  if (alpha < 0.004) discard;
  gl_FragColor = vec4(col * 0.9, alpha); // game: × 1.1 before its tone mapper
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export default function Rings({ seed, hue }) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
        uniforms: { uSeed: { value: 0 }, uHue: { value: 0 } },
      }),
    []
  )
  useEffect(() => () => material.dispose(), [material])
  material.uniforms.uSeed.value = seed >>> 0
  material.uniforms.uHue.value = hue

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={material} renderOrder={1}>
      <ringGeometry args={[INNER, OUTER, 256, 1]} />
    </mesh>
  )
}
