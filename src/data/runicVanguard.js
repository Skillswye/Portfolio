// Runic Vanguard: every number shown in the spell, numbers-and-balance and
// grid-clip figures. Values were read from the game's Blueprints (Jason's
// rv-numbers doc, 2026-12). Unreal distances are centimetres: 500 = 5 m.
// Change a number here and every figure that shows it updates.

/* ---------- Spell grid (Fig. 01) ---------- */

// Grid cells are numbered 0–8, left to right, top to bottom.
// `anyFullPath`: any path through all nine cells casts it; `path` is the one
// drawn on the card.
export const spells = [
  { name: 'Sanctum of Aurelion', sub: 'Heal', path: [0, 1], cost: '1 charge', effect: 'Heals 20 HP' },
  { name: 'Luminous Bloom', sub: 'Heal', path: [0, 1, 4], cost: '1 charge', effect: 'Heals 50 HP' },
  { name: 'Way of Flame', sub: 'Element · Fire', path: [1, 2, 5], cost: '1 charge', effect: '+1 Fire stack (max 3). No damage' },
  { name: 'Way of Water', sub: 'Element · Water', path: [3, 4, 0], cost: '1 charge', effect: '+1 Water stack (max 3). No damage' },
  {
    name: 'Way of Forest',
    sub: 'Element · Wood',
    path: [5, 6, 0],
    cost: '1 charge',
    effect: '+1 Wood stack (max 3). No damage. The 6 → 0 jump is a long stroke across the grid',
  },
  {
    name: 'Weaken',
    sub: 'Debuff',
    path: [5, 6],
    cost: '1 charge + 1 stack',
    effect: 'The nearest enemy weak to your active element loses 0.3 defense for 5 s',
  },
  {
    name: 'BreakDown',
    sub: 'Debuff · bleed',
    path: [5, 6, 8],
    cost: '1 charge + 2 stacks',
    effect:
      'Every enemy weak to your active element within 5 m: −0.3 defense, half movement speed, bleeds 5% of max HP per second for about 5 s',
  },
  {
    name: 'Hand of Chronos',
    sub: 'Time',
    path: [1, 4, 7],
    cost: '1 charge',
    effect: 'Slows the world to 0.2× for about 5 s; the player stays at full speed',
  },
  {
    name: 'Judgement',
    sub: 'Damage · all nine cells',
    path: [0, 1, 2, 5, 4, 3, 6, 7, 8],
    anyFullPath: true,
    cost: '1 charge + 3 stacks',
    effect: '125 damage to the nearest enemy weak to your active element',
  },
]

export const gridNote = '10 rune charges. Every spell costs 1. When they run out, the grid closes.'

// Gameplay clip under the grid demo. Only rendered while `enabled` is true.
export const gridClip = {
  enabled: true,
  src: '/runic-vanguard/video/grid-cast.mp4',
  poster: '/runic-vanguard/video/grid-cast-poster.jpg',
  width: 1920,
  height: 1080,
  caption: 'The rune grid in play: press Tab, draw a pattern, the spell fires.',
}

/* ---------- Numbers and balance (Fig. 03) ---------- */

export const elements = ['Fire', 'Water', 'Wood']

// beats[x] is the element x deals with: Fire beats Wood, Wood beats Water,
// Water beats Fire.
export const beats = { Fire: 'Wood', Wood: 'Water', Water: 'Fire' }

export const elementSpells = ['Way of Flame', 'Way of Water', 'Way of Forest']
export const maxStacks = 3
export const stackSpends = [
  { stacks: 1, spell: 'Weaken' },
  { stacks: 2, spell: 'BreakDown' },
  { stacks: 3, spell: 'Judgement' },
]

export const loopCaption =
  'Element spells don’t deal damage. They charge the spells that do, and those only hit the enemies your element beats.'

// damage dealt = damage × (1 − clamp(defense − weaken, 0, 1))
export const formula = 'damage dealt = damage × (1 − clamp(defense − weaken, 0, 1))'

export const attacks = [
  { id: 'melee', name: 'Melee swing', damage: 20 },
  { id: 'judgement', name: 'Judgement', damage: 125 },
]

export const enemies = [
  { id: 'Ghost', name: 'Ghost', hp: 80, defense: 0 },
  { id: 'Spirit', name: 'Spirit', hp: 50, defense: 0.3 },
  { id: 'Bomber', name: 'Suicide Bomber', short: 'Bomber', hp: 5, defense: 0.3 },
  { id: 'Boss', name: 'Boss', hp: 300, defense: 0.5, boss: true },
]

export const weakenAmount = 0.3
// Elemental enemies spawn with this multiplier on max HP (not the boss).
export const elementalHpMultiplier = 1.5

/* ---------- Wave spawner (Fig. 05) ---------- */

// The wave designer mirrors the spawner's Details panel: Wave Data is an
// array of waves; each wave has Entries (EnemyClass, Count, PatrolTag,
// EnemyElement) and a Delay before it spawns. Enemies spawn at random points
// inside the room's trigger box; the next wave starts once every enemy of the
// current one is dead. Elemental enemies get 1.5× max HP.
// The designer leaves PatrolTag out: patrols are not simulated.
export const enemyClasses = [
  { id: 'Ghost', className: 'BP_Ghost' },
  // Class name not in the screenshot; check against the project.
  { id: 'Spirit', className: 'BP_Spirit' },
  // Spelled as in the project.
  { id: 'Bomber', className: 'BP_SucideBomber' },
]

export const waveLimits = { maxWaves: 5, maxEntries: 4, maxCount: 5, maxDelay: 10 }

// Starting state = the Details panel screenshot on this page.
export const initialWaves = [
  {
    delay: 3,
    entries: [
      { enemy: 'Ghost', count: 2, element: 'Fire' },
      { enemy: 'Bomber', count: 1, element: '' },
    ],
  },
]

// A wave added with the + button starts with this entry.
export const newEntry = { enemy: 'Ghost', count: 1, element: '' }

export const waveCaption =
  'Every room is authored as data. Changing the count or the element of a wave is an edit in the Details panel, not a Blueprint change.'

// In-game clip above the wave designer. Only rendered while `enabled` is true
// (the poster is in place; the video file has not arrived yet).
export const waveClip = {
  enabled: false,
  src: '/runic-vanguard/video/wave-spawn.mp4',
  poster: '/runic-vanguard/video/wave-spawn-poster.jpg',
  width: 1920,
  height: 1080,
  caption: 'In game: the knight walks into Room D and the first wave spawns at random points inside the trigger.',
}

export const bossTuning = {
  rows: [
    { label: 'Boss HP', before: '1500', after: '300' },
    { label: 'Time between attacks', before: 'about 0.5 s', after: '5 s' },
    { label: 'Phase change', before: 'every 25% HP', after: 'every 25% HP' },
  ],
  note:
    'In playtests the fight dragged on, and the attacks came so fast that players had no time to draw runes. I cut the boss’s HP to a fifth and put a 5-second gap after every attack, which is the window the rune grid needs.',
}

export const bossAttacks = [
  { phase: 1, element: 'Fire', attack: 'Two fireball volleys, 1 s apart', warning: '—', damage: '5 per fireball' },
  {
    phase: 2,
    element: 'Water',
    attack: 'Stun circle, then a rectangle of ground spikes toward the player',
    warning: '2 s',
    damage: '20',
  },
  {
    phase: 3,
    element: 'Wood',
    attack: 'Three stacking curse circles 3 s apart, then a spike under the player while the boss is invincible',
    warning: '1 s',
    damage: '10',
  },
  {
    phase: 4,
    element: 'All',
    attack: 'Full-screen blast with four cover walls (walls last 5 s), then phases 1–3 in rotation',
    warning: '2 s',
    damage: '50',
  },
]
