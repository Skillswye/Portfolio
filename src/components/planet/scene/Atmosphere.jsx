import React, { useEffect, useMemo } from 'react'
import { ShaderMaterial, Color } from 'three'
import { noiseGLSL } from '../lib/noise.glsl.js'
import { ATMOSPHERE } from '../palette.js'

/**
 * Port of M_Atmosphere: a translucent shell at 1 + Relief·1.3 + 0.13 radii.
 * f0 is where the view ray grazes the planet's limb; inside it the haze
 * rises toward the rim (fres/f0)³, outside it fades out to the shell's edge.
 * The game also brightens the side facing its sun; this scene has no sun
 * (evenly lit by design), so that factor is held constant.
 */
const vertexShader = /* glsl */ `
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
void main() {
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  vWorldPos = (modelMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fragmentShader = /* glsl */ `
${noiseGLSL}
uniform vec3 uTint;
uniform float uHue;
uniform float uRatio;
varying vec3 vWorldNormal;
varying vec3 vWorldPos;
void main() {
  vec3 n = normalize(vWorldNormal);
  float fres = 1.0 - clamp(dot(n, normalize(cameraPosition - vWorldPos)), 0.0, 1.0);
  float f0 = 1.0 - sqrt(clamp(1.0 - 1.0 / (uRatio * uRatio), 0.0, 1.0));
  float a = (fres < f0) ? pow(fres / f0, 3.0) * 0.5 : pow(clamp((1.0 - fres) / (1.0 - f0), 0.0, 1.0), 2.2) * 0.85;
  float s = 0.95; // the game: saturate(dot(n, -Sun) * 0.75 + 0.4)
  gl_FragColor = vec4(hueShift(uTint, uHue), clamp(a * s * 0.65, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

export default function Atmosphere({ kind, relief, hue }) {
  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTint: { value: new Color() },
          uHue: { value: 0 },
          uRatio: { value: 1.2 },
        },
      }),
    []
  )
  useEffect(() => () => material.dispose(), [material])

  const ratio = 1 + relief * 1.3 + 0.13
  material.uniforms.uTint.value.setRGB(...ATMOSPHERE[kind])
  material.uniforms.uHue.value = kind === 1 ? hue : 0 // gas giants: Hue tints the air too
  material.uniforms.uRatio.value = ratio

  return (
    <mesh scale={ratio} material={material} renderOrder={2}>
      <sphereGeometry args={[1, 96, 64]} />
    </mesh>
  )
}
