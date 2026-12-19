// ============================================
// USim noise — a 1:1 port of the "PL" struct inside the game's terrain
// shaders (M_Planet*, F:/Planet/Content/Planet/Materials) and of
// PlanetCore::FNoise in PlanetTerrainCore.h.
//
// Hash: pcg3d. Gradients: the hash's top 16 bits mapped to [-1, 1]^3, so the
// same seed gives the same planet as the game (mirrored: UE is left-handed).
// The GLSL twin in noise.glsl.js must stay bit-for-bit identical.
// Used on the CPU only for the OBJ export; the screen runs the GLSL.
// ============================================

const imul = Math.imul
const H = new Uint32Array(3) // pcg3 output scratch

/** pcg3d, exactly as the HLSL: v = v*1664525+1013904223, mix, xorshift, mix. */
export function pcg3(x, y, z) {
  x = (imul(x, 1664525) + 1013904223) >>> 0
  y = (imul(y, 1664525) + 1013904223) >>> 0
  z = (imul(z, 1664525) + 1013904223) >>> 0
  x = (x + imul(y, z)) >>> 0
  y = (y + imul(z, x)) >>> 0
  z = (z + imul(x, y)) >>> 0
  x = (x ^ (x >>> 16)) >>> 0
  y = (y ^ (y >>> 16)) >>> 0
  z = (z ^ (z >>> 16)) >>> 0
  x = (x + imul(y, z)) >>> 0
  y = (y + imul(z, x)) >>> 0
  z = (z + imul(x, y)) >>> 0
  H[0] = x
  H[1] = y
  H[2] = z
  return H
}

const fade = (f) => f * f * f * (f * (f * 6 - 15) + 10)
const lerp = (a, b, t) => a + (b - a) * t
export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)
export function smoothstep(e0, e1, x) {
  if (e0 === e1) return x >= e0 ? 1 : 0
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}
export const step = (edge, x) => (x >= edge ? 1 : 0)

/** probit: percentage → threshold on a σ-normalised fbm (Tukey-lambda approximation). */
export function probit(p) {
  const q = p < 0.0005 ? 0.0005 : p > 0.9995 ? 0.9995 : p
  return 4.91 * (Math.pow(q, 0.14) - Math.pow(1 - q, 0.14))
}

/**
 * Noise bound to one seed, like `PL f; f.seed = uint(Seed);`.
 * Gradient offsets per salt are cached — the hot loop only hashes corners.
 */
export function createNoise(seed) {
  seed = seed >>> 0
  const offsets = new Map()
  const offsetFor = (salt) => {
    let o = offsets.get(salt)
    if (!o) {
      o = [
        (imul(seed, 7919) + imul(salt, 131)) >>> 0,
        (imul(seed, 104729) + imul(salt, 71)) >>> 0,
        (imul(seed, 1299709) + imul(salt, 37)) >>> 0,
      ]
      offsets.set(salt, o)
    }
    return o
  }

  // dot(grd(i, salt), f) for one lattice corner
  function corner(ix, iy, iz, o, fx, fy, fz) {
    const h = pcg3((ix + o[0]) >>> 0, (iy + o[1]) >>> 0, (iz + o[2]) >>> 0)
    return ((h[0] >>> 16) / 32767.5 - 1) * fx + ((h[1] >>> 16) / 32767.5 - 1) * fy + ((h[2] >>> 16) / 32767.5 - 1) * fz
  }

  function gn(x, y, z, salt) {
    const o = offsetFor(salt >>> 0)
    const fxf = Math.floor(x)
    const fyf = Math.floor(y)
    const fzf = Math.floor(z)
    const ix = fxf | 0
    const iy = fyf | 0
    const iz = fzf | 0
    const fx = x - fxf
    const fy = y - fyf
    const fz = z - fzf
    const u = fade(fx)
    const v = fade(fy)
    const w = fade(fz)
    const n000 = corner(ix, iy, iz, o, fx, fy, fz)
    const n100 = corner(ix + 1, iy, iz, o, fx - 1, fy, fz)
    const n010 = corner(ix, iy + 1, iz, o, fx, fy - 1, fz)
    const n110 = corner(ix + 1, iy + 1, iz, o, fx - 1, fy - 1, fz)
    const n001 = corner(ix, iy, iz + 1, o, fx, fy, fz - 1)
    const n101 = corner(ix + 1, iy, iz + 1, o, fx - 1, fy, fz - 1)
    const n011 = corner(ix, iy + 1, iz + 1, o, fx, fy - 1, fz - 1)
    const n111 = corner(ix + 1, iy + 1, iz + 1, o, fx - 1, fy - 1, fz - 1)
    return lerp(lerp(lerp(n000, n100, u), lerp(n010, n110, u), v), lerp(lerp(n001, n101, u), lerp(n011, n111, u), v), w)
  }

  function fbm(x, y, z, n, salt) {
    let s = 0
    let a = 1
    let f = 1
    for (let k = 0; k < n; k++) {
      s += a * gn(x * f, y * f, z * f, salt + k * 17)
      f *= 2.03
      a *= 0.5
    }
    return s
  }

  function ridged(x, y, z, n, salt) {
    let s = 0
    let a = 0.5
    let f = 1
    let w = 1
    for (let k = 0; k < n; k++) {
      let v = clamp01(1 - Math.abs(gn(x * f, y * f, z * f, salt + k * 17)) * 3.2)
      v *= v
      s += v * a * w
      w = clamp01(v * 1.5 + 0.25)
      f *= 2.07
      a *= 0.5
    }
    return s
  }

  /** The desert craters' cell hash: pcg(uint3(int3(c)) + uint3(salt*13+seed*31, salt*7+seed*17, salt*3+seed*5)). */
  function cell01(cx, cy, cz, salt) {
    const h = pcg3(
      ((cx | 0) + imul(salt, 13) + imul(seed, 31)) >>> 0,
      ((cy | 0) + imul(salt, 7) + imul(seed, 17)) >>> 0,
      ((cz | 0) + imul(salt, 3) + imul(seed, 5)) >>> 0
    )
    return [(h[0] >>> 16) / 65535, (h[1] >>> 16) / 65535, (h[2] >>> 16) / 65535]
  }

  return { seed, gn, fbm, ridged, cell01 }
}
