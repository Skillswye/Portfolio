import React, { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferGeometry, BufferAttribute, MeshStandardMaterial, MathUtils, Sphere, Vector3, Vector4 } from 'three'
import { buildCubeSphere } from '../lib/cubeSphere.js'
import { surfaceGLSL } from '../lib/surface.glsl.js'

// Two deliberate departures from the game's material, both because this scene
// lights the planet from the camera with no tone mapping (so the game's hex
// colours show true) instead of a sun through UE's filmic curve and bloom:
// - water and ice at roughness 0.12–0.3 would hold a glare spot dead centre;
//   they are kept at 0.55 or rougher.
// - the lava's emission (up to 4× in the game) would clip to white; it is
//   scaled down so the yellow → orange → red layering survives.
const MIN_ROUGHNESS = 0.55
const EMISSION_GAIN = 0.25

/**
 * The planet surface, drawn the way the game draws it:
 * - vertex shader: displaces a unit cube-sphere by surfaceOffset() (the game's WPO);
 * - fragment shader: re-evaluates height and colour per pixel, and rebuilds the
 *   normal from screen derivatives of the displaced position (the game's
 *   cross(ddx(P), ddy(P))), so relief stays crisp however close you zoom.
 * Changing a knob only changes uniforms: there is nothing to rebuild.
 */
function makeMaterial(uniforms) {
  const m = new MeshStandardMaterial({ roughness: 0.9, metalness: 0 })
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms) // shared refs: later updates propagate
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vPgPos;\n${surfaceGLSL}`)
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        gSeed = uSeed;
        vec3 pgDir = normalize(position);
        transformed = pgDir * (1.0 + surfaceOffset(toUE(pgDir)));
        vPgPos = transformed;`
      )
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\nuniform mat3 normalMatrix;\nvarying vec3 vPgPos;\n${surfaceGLSL}`)
      .replace(
        '#include <color_fragment>',
        `gSeed = uSeed;
        vec3 pgD = normalize(vPgPos);
        vec3 pgCol; float pgRough; vec3 pgEm; float pgOff; bool pgFlat;
        surfaceShade(toUE(pgD), pgCol, pgRough, pgEm, pgOff, pgFlat);
        diffuseColor.rgb = pgCol;`
      )
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = max(pgRough, ${MIN_ROUGHNESS.toFixed(2)});`)
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          vec3 pgP = pgD * (1.0 + pgOff);
          vec3 pgN = cross(dFdx(pgP), dFdy(pgP));
          float pgL = length(pgN);
          pgN = (pgL > 1e-12) ? pgN / pgL : pgD;
          if (dot(pgN, pgD) < 0.0) pgN = -pgN;
          if (pgFlat) pgN = pgD;
          normal = normalize(normalMatrix * pgN);
        }`
      )
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance += pgEm * ${EMISSION_GAIN.toFixed(2)};`)
  }
  m.customProgramCacheKey = () => 'usim-surface'
  return m
}

export function createSurfaceUniforms() {
  return {
    uKind: { value: 0 },
    uSeed: { value: 0 },
    uSeedF: { value: 0 },
    uCScale: { value: 1.6 },
    uRelief: { value: 0.08 },
    uTime: { value: 0 },
    uK0: { value: new Vector4() },
    uK1: { value: new Vector4() },
  }
}

export function applySurfaceUniforms(u, sp) {
  u.uKind.value = sp.kind
  u.uSeed.value = sp.seed >>> 0
  u.uSeedF.value = sp.seed
  u.uCScale.value = sp.cscale
  u.uRelief.value = sp.relief
  u.uK0.value.fromArray(sp.k0)
  u.uK1.value.fromArray(sp.k1)
}

export default function Planet({ sp, segments, spin, animate, time }) {
  const ref = useRef()
  const invalidate = useThree((s) => s.invalidate)

  const geometry = useMemo(() => {
    const { dirs, index } = buildCubeSphere(segments)
    const g = new BufferGeometry()
    g.setAttribute('position', new BufferAttribute(dirs, 3))
    g.setAttribute('normal', new BufferAttribute(dirs.slice(), 3))
    g.setIndex(new BufferAttribute(index, 1))
    // Displacement happens on the GPU: give culling a sphere that covers it.
    g.boundingSphere = new Sphere(new Vector3(), 1.3)
    return g
  }, [segments])
  useEffect(() => () => geometry.dispose(), [geometry])

  const uniforms = useMemo(() => createSurfaceUniforms(), [])
  const material = useMemo(() => makeMaterial(uniforms), [uniforms])
  useEffect(() => () => material.dispose(), [material])

  useEffect(() => {
    applySurfaceUniforms(uniforms, sp)
    invalidate()
  }, [sp, uniforms, invalidate])

  // Spin is °/s scaled by real delta — frame-rate independent (319 Hz safe).
  useFrame((_, dt) => {
    uniforms.uTime.value = time.current
    if (animate && ref.current) ref.current.rotation.y += MathUtils.degToRad(spin) * Math.min(dt, 0.1)
  })

  return (
    <group ref={ref}>
      <mesh geometry={geometry} material={material} name="PlanetSurface" />
    </group>
  )
}
