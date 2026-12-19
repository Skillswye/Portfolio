// ============================================
// USim palette — copied from the game's shaders (F:/Planet materials).
// Surface colours are LINEAR RGB, exactly the float3 constants in
// M_Planet / M_Planet_Desert / M_Planet_Ice / M_Planet_Lava / M_Planet_Gas.
// The GLSL (surface.glsl.js) and the CPU export (terrain.js) both read
// from here, so the two can never drift apart on colour.
// These are scene data, not UI colours: the UI panel uses CSS variables.
// ============================================

export const SURFACE = {
  terran: {
    deep: [0.007, 0.05, 0.262], mid: [0.013, 0.114, 0.521], shal: [0.042, 0.275, 0.745], coast: [0.125, 0.479, 0.871],
    lake: [0.068, 0.392, 0.807], ice: [0.723, 0.831, 0.93], sand: [0.807, 0.694, 0.352], snow: [0.905, 0.939, 0.973],
    rock: [0.366, 0.323, 0.262], rock2: [0.205, 0.178, 0.147], des: [0.745, 0.515, 0.188], des2: [0.624, 0.386, 0.107],
    for: [0.028, 0.205, 0.042], for2: [0.014, 0.12, 0.03], taiga: [0.023, 0.114, 0.068], hill: [0.238, 0.479, 0.102],
    grass: [0.122, 0.418, 0.06], sav: [0.392, 0.462, 0.084], tun: [0.292, 0.352, 0.202],
  },
  desert: {
    sand: [0.533, 0.133, 0.042], sand2: [0.397, 0.08, 0.025], light: [0.708, 0.301, 0.117], dark: [0.195, 0.048, 0.023],
    rock: [0.262, 0.061, 0.03], rock2: [0.112, 0.026, 0.014], cany: [0.068, 0.015, 0.009], dune: [0.745, 0.366, 0.138],
    dune2: [0.604, 0.254, 0.08], rim: [0.631, 0.254, 0.107],
  },
  ice: {
    s1: [0.624, 0.823, 0.922], s2: [0.456, 0.708, 0.871], s3: [0.332, 0.597, 0.807], ck: [0.013, 0.159, 0.479],
    ck2: [0.114, 0.434, 0.745], snow: [0.905, 0.939, 0.973], sheet: [0.723, 0.855, 0.939], glac: [0.347, 0.651, 0.855],
    rock: [0.105, 0.127, 0.162], rock2: [0.053, 0.067, 0.091], shade: [0.584, 0.716, 0.831],
  },
  lava: {
    h1: [1.0, 0.761, 0.195], h2: [1.0, 0.323, 0.023], h3: [0.888, 0.089, 0.011], h4: [0.102, 0.007, 0.002],
    k1: [0.014, 0.011, 0.012], k2: [0.028, 0.022, 0.024], k3: [0.05, 0.04, 0.042], k4: [0.085, 0.07, 0.072],
    shore: [0.144, 0.01, 0.004], ck: [1.0, 0.254, 0.023], ck2: [0.539, 0.042, 0.006], cal: [1.0, 0.434, 0.042],
    cal2: [0.745, 0.065, 0.01], rimDark: [0.15, 0.12, 0.12],
  },
  gas: {
    p0: [0.156, 0.051, 0.021], p1: [0.392, 0.138, 0.05], p2: [0.584, 0.361, 0.195], p3: [0.768, 0.597, 0.381],
    p4: [0.896, 0.815, 0.672], stormRed: [0.456, 0.063, 0.024], stormPale: [0.888, 0.791, 0.631],
  },
}

// Per planet kind, as PlanetLife.cpp sets them (linear): the air and the clouds.
// Order: terran, gas, desert, ice, lava.
export const ATMOSPHERE = [[0.16, 0.45, 1.0], [0.807, 0.644, 0.392], [0.807, 0.323, 0.133], [0.392, 0.745, 1.0], [1.0, 0.102, 0.023]]
export const CLOUD_TINT = [[1, 1, 1], [1, 1, 1], [0.745, 0.456, 0.254], [1, 1, 1], [0.068, 0.056, 0.051]]

// Moon styles from M_Moon (Style 0..7): [hi, mid, lo] linear.
export const MOON_STYLES = [
  [[0.5, 0.5, 0.52], [0.36, 0.36, 0.39], [0.22, 0.22, 0.25]], // 0 grey
  [[0.85, 0.72, 0.2], [0.75, 0.5, 0.1], [0.45, 0.22, 0.05]], // 1 sulphur
  [[0.9, 0.92, 0.95], [0.75, 0.8, 0.86], [0.6, 0.68, 0.78]], // 2 cracked ice
  [[0.3, 0.26, 0.22], [0.2, 0.17, 0.14], [0.12, 0.1, 0.09]], // 3 dark, bright craters
  [[0.85, 0.45, 0.15], [0.7, 0.32, 0.08], [0.5, 0.2, 0.05]], // 4 rust
  [[0.28, 0.22, 0.18], [0.2, 0.15, 0.12], [0.12, 0.09, 0.07]], // 5 brown
  [[0.8, 0.9, 0.97], [0.62, 0.78, 0.92], [0.45, 0.65, 0.85]], // 6 blue ice
  [[0.08, 0.06, 0.06], [0.04, 0.035, 0.035], [0.02, 0.018, 0.018]], // 7 molten
]

export const SCENE = {
  background: '#000000',
  light: '#FFFFFF',
  satelliteBody: '#D4A63A',
  satellitePanel: '#1C2E5C',
  star: '#FFFFFF',
  starWarm: '#FFE2C2',
  starCool: '#C8D8FF',
}

/** GLSL `const vec3` lines for one SURFACE group, e.g. C_terran_deep. */
export function glslColors(group) {
  return Object.entries(SURFACE[group])
    .map(([k, [r, g, b]]) => `const vec3 C_${group}_${k} = vec3(${r.toFixed(4)}, ${g.toFixed(4)}, ${b.toFixed(4)});`)
    .join('\n')
}
