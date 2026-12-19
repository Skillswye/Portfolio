// ============================================
// USim planet editor — the same kinds, knobs, ranges, defaults and hints as
// the game's own editor panel (PlanetKinds() in PlanetHud.cpp).
// A knob's displayed value is value × scale + unit, as in the game
// (Relief 0.08 reads "57%": its scale makes 0.14 the 100% mark).
// `slot` says where the value goes in the shader's uK0 / uK1 (surface.glsl.js).
// ============================================

const RELIEF = { key: 'relief', label: 'Relief', min: 0, max: 0.14, def: 0.08, scale: 714.3, unit: '%' }
const DETAIL = { key: 'detail', label: 'Continent Detail', min: 0.6, max: 4, def: 1.6, scale: 10, unit: '' }
const pct = (key, label, def, slot) => ({ key, label, min: 0, max: 1, def, scale: 100, unit: '%', slot })

export const KINDS = [
  {
    id: 'terran',
    label: 'Terran',
    title: 'Terran Planet',
    hint: 'Land = 100% − Ocean. Mountains, hills, lakes, forest and desert are shares of the land area.',
    knobs: [
      pct('ocean', 'Ocean', 0.6, [0, 0]),
      pct('mountains', 'Mountains', 0.3, [0, 1]),
      pct('hills', 'Hills', 0.3, [0, 2]),
      pct('lakes', 'Lakes', 0.08, [0, 3]),
      pct('forest', 'Forest', 0.35, [1, 0]),
      pct('desert', 'Desert', 0.2, [1, 1]),
      pct('snow', 'Snow', 0.14, [1, 2]),
      pct('clouds', 'Clouds', 0.3, null),
      RELIEF,
      DETAIL,
    ],
    switches: [
      { key: 'clouds', label: 'Clouds' },
      { key: 'atmosphere', label: 'Atmosphere' },
      { key: 'moon', label: 'Moon' },
    ],
    moons: [0],
  },
  {
    id: 'gas',
    label: 'Gas Giant',
    title: 'Gas Giant',
    hint: 'Gas giants have no solid surface. Hue also tints the atmosphere and the rings.',
    knobs: [
      { key: 'bands', label: 'Bands', min: 2, max: 24, def: 10, scale: 1, unit: '', step: 1, slot: [0, 0] },
      pct('turbulence', 'Turbulence', 0.5, [0, 1]),
      pct('storms', 'Storms', 0.4, [0, 2]),
      { key: 'hue', label: 'Hue', min: 0, max: 1, def: 0, scale: 360, unit: '°', slot: [0, 3] },
      pct('contrast', 'Contrast', 0.6, [1, 0]),
      { key: 'flow', label: 'Flow Speed', min: 0, max: 3, def: 0.5, scale: 100, unit: '%', slot: [1, 1] },
    ],
    switches: [
      { key: 'atmosphere', label: 'Atmosphere' },
      { key: 'rings', label: 'Rings' },
      { key: 'moon', label: 'Moons' },
    ],
    moons: [1, 2, 3],
  },
  {
    id: 'desert',
    label: 'Desert',
    title: 'Desert Planet',
    hint: 'No oceans or vegetation. Dunes and highlands are shares of the surface, craters are a density.',
    knobs: [
      pct('dunes', 'Dunes', 0.35, [0, 0]),
      pct('canyons', 'Canyons', 0.25, [0, 1]),
      pct('craters', 'Craters', 0.35, [0, 2]),
      pct('highlands', 'Highlands', 0.3, [0, 3]),
      RELIEF,
      DETAIL,
    ],
    switches: [
      { key: 'atmosphere', label: 'Atmosphere' },
      { key: 'moon', label: 'Twin Moons' },
    ],
    moons: [3, 5],
  },
  {
    id: 'ice',
    label: 'Ice',
    title: 'Ice Planet',
    hint: 'Ice sheet = 100% − Frozen Sea. Mountains and rock are shares of the ice sheet.',
    knobs: [
      pct('frozenSea', 'Frozen Sea', 0.5, [0, 0]),
      pct('iceCracks', 'Ice Cracks', 0.3, [0, 1]),
      pct('iceMountains', 'Ice Mountains', 0.25, [0, 2]),
      pct('rock', 'Exposed Rock', 0.15, [0, 3]),
      pct('clouds', 'Clouds', 0.2, null),
      RELIEF,
      DETAIL,
    ],
    switches: [
      { key: 'clouds', label: 'Clouds' },
      { key: 'atmosphere', label: 'Atmosphere' },
      { key: 'aurora', label: 'Aurora' },
      { key: 'moon', label: 'Ice Moon' },
    ],
    moons: [6],
  },
  {
    id: 'lava',
    label: 'Lava',
    title: 'Lava Planet',
    hint: 'Crust = 100% − Lava Sea. Volcanoes sets how many craters erupt (up to 6).',
    knobs: [
      pct('lavaSea', 'Lava Sea', 0.45, [0, 0]),
      pct('lavaCracks', 'Lava Cracks', 0.35, [0, 1]),
      // The game stores a share and the material a count: 0.5 → 3 of at most 6.
      { ...pct('volcanoes', 'Volcanoes', 0.5, [0, 2]), toShader: (v) => Math.round(v * 6) },
      { key: 'glow', label: 'Glow', min: 0, max: 2, def: 1, scale: 100, unit: '%', slot: [0, 3] },
      pct('clouds', 'Ash Clouds', 0.15, null),
      RELIEF,
      DETAIL,
    ],
    switches: [
      { key: 'clouds', label: 'Ash Clouds' },
      { key: 'atmosphere', label: 'Atmosphere' },
      { key: 'moon', label: 'Molten Moon' },
    ],
    moons: [7],
  },
]

export const KIND_BY_ID = Object.fromEntries(KINDS.map((k, i) => [k.id, { ...k, index: i }]))

// Not part of any one kind: how big, how fast, what else is in the sky.
export const COMMON_SLIDERS = [
  { key: 'size', label: 'Size', min: 0.5, max: 2, def: 1, scale: 100, unit: '%' },
  { key: 'spin', label: 'Spin', min: 0, max: 30, def: 4, scale: 1, unit: '°/s', step: 0.5 },
]
export const COMMON_TOGGLES = [
  { key: 'showStars', label: 'Stars', def: true },
  { key: 'showSatellite', label: 'Satellite', def: true },
  // A single switch for every autonomous motion. Off under prefers-reduced-motion.
  { key: 'animate', label: 'Motion', def: true },
]

export const DEFAULT_SEED = 1337

export function defaultParams(reducedMotion) {
  const knobs = {}
  const switches = {}
  for (const k of KINDS) {
    knobs[k.id] = Object.fromEntries(k.knobs.map((n) => [n.key, n.def]))
    switches[k.id] = Object.fromEntries(k.switches.map((s) => [s.key, true]))
  }
  const p = { kind: 'terran', seed: DEFAULT_SEED, knobs, switches }
  for (const s of COMMON_SLIDERS) p[s.key] = s.def
  for (const t of COMMON_TOGGLES) p[t.key] = t.def
  if (reducedMotion) p.animate = false
  return p
}

/** What the shader needs for the current kind. */
export function shaderParams(params) {
  const kind = KIND_BY_ID[params.kind]
  const values = params.knobs[kind.id]
  const k = [[0, 0, 0, 0], [0, 0, 0, 0]]
  for (const knob of kind.knobs) {
    if (!knob.slot) continue
    const v = values[knob.key]
    k[knob.slot[0]][knob.slot[1]] = knob.toShader ? knob.toShader(v) : v
  }
  return {
    kind: kind.index,
    seed: params.seed,
    k0: k[0],
    k1: k[1],
    relief: values.relief ?? 0,
    cscale: values.detail ?? 1.6,
    clouds: values.clouds ?? 0,
    hue: values.hue ?? 0,
  }
}

export function formatValue(knob, v) {
  const shown = v * knob.scale
  if (knob.unit === '' && knob.scale === 10) return shown.toFixed(1)
  return `${Math.round(shown)}${knob.unit}`
}

export function randomSeed() {
  // Kept below 100 000: the lava volcanoes use the seed as a float, and
  // float32 on the GPU is exact for integers this size.
  return Math.floor(Math.random() * 100000)
}

// Mesh resolution. The surface is displaced on the GPU and its normal is
// rebuilt per pixel, so segments only shape the silhouette.
export const SEGMENTS_DESKTOP = 192
export const SEGMENTS_MOBILE = 112
// OBJ export: built on the CPU at its own resolution (128 → ~98k verts, ~14 MB).
export const EXPORT_SEGMENTS = 128
