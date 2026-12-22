// ============================================
// PROJECT DATA — single source of truth
// Edit this to add/change projects across all pages
// ============================================

// USim media lives in public/usim/: video/<name>.mp4 + <name>-poster.jpg,
// img/<name>-1920.webp, -960.webp and a -960.jpg fallback (all 1920 × 1080).
const usimClip = (name, caption, label) => ({
  type: 'clip',
  src: `/usim/video/${name}.mp4`,
  poster: `/usim/video/${name}-poster.jpg`,
  width: 1920,
  height: 1080,
  caption,
  label,
})
const usimStill = (name, caption, alt, tag) => ({
  type: 'still',
  webp: `/usim/img/${name}-1920.webp 1920w, /usim/img/${name}-960.webp 960w`,
  src: `/usim/img/${name}-960.jpg`,
  width: 1920,
  height: 1080,
  caption,
  alt,
  tag,
})

// Sakura's feature clips live in public/sakura/video/<name>.mp4 + <name>-poster.jpg
// (posters are the matching stills).
const sakuraClip = (name, caption, label) => ({
  type: 'clip',
  src: `/sakura/video/${name}.mp4`,
  poster: `/sakura/video/${name}-poster.jpg`,
  width: 1920,
  height: 1080,
  caption,
  label,
})

// Rewind media lives in public/rewind/: video/ (showcase + crack-params clip)
// and img/<name>-1920.webp, -960.webp and a -960.jpg fallback (all 1920 × 1080).
const rewindStill = (name, caption, alt) => ({
  type: 'still',
  webp: `/rewind/img/${name}-1920.webp 1920w, /rewind/img/${name}-960.webp 960w`,
  src: `/rewind/img/${name}-960.jpg`,
  width: 1920,
  height: 1080,
  caption,
  alt,
})

// Copied as-is from the Custom node in M_GroundCrack (F:\Magic).
const REWIND_GROUND_HLSL = `float dt = Tm - T;
float on = dt > 0.0 ? 1.0 : 0.0;
float aA = saturate(dt / 0.22);
float am = aA - 1.0;
float eLift = 1.0 + 2.70158 * am * am * am + 1.70158 * am * am;
float grow = saturate(dt / 0.18);
float2 u = normalize(D.zw + float2(0.00001, 0.0));
float2 w = float2(-u.y, u.x);

float hs[3];
[unroll] for (int k = 0; k < 3; k++)
{
    float2 q = P.xy - D.xy + (k == 1 ? float2(6.0, 0.0) : (k == 2 ? float2(0.0, 6.0) : float2(0.0, 0.0)));

float a = dot(q, u);
float b = dot(q, w);
float hIn = 0.0; float inside = 0.0; float rim = 0.0;
float m = 0.0; float eg = 0.0; float bg = 0.0;
[unroll] for (int arm = 0; arm < 2; arm++)
{
    float s  = arm == 0 ? a : b;
    float t  = arm == 0 ? b : a;
    float L  = arm == 0 ? (s > 0.0 ? L1 : L1 * 0.85) : L2;
    float sa = abs(s);
    float side = t >= 0.0 ? 1.0 : -1.0;
    float seed = arm * 17.0 + side * 5.0 + (s > 0.0 ? 2.0 : 0.0);
    float f  = sa / 22.0;
    float i0 = floor(f);
    float fr = f - i0;
    float n0 = frac(sin((i0 + seed) * 127.1) * 43758.5453);
    float n1 = frac(sin((i0 + 1.0 + seed) * 127.1) * 43758.5453);
    float nz = lerp(n0, n1, fr * fr * (3.0 - 2.0 * fr)) - 0.5;
    float taper = saturate(1.0 - sa / L);
    float reach = saturate((L * grow - sa) / 40.0);
    float Wd = (W * pow(taper, 0.6) + nz * 12.0 * taper) * reach;
    float d  = abs(t) - Wd;
    float PW = 55.0;
    float sp = sa - abs(t) * 0.55 + side * 17.0 + arm * 9.0 + nz * 10.0;
    float seg = floor(sp / PW);
    float r  = frac(sin((seg + seed * 3.1) * 91.7) * 43758.5453);
    float R  = 65.0 + 45.0 * r + 20.0 * nz;
    float lift = H * (0.55 + 0.7 * r) * sqrt(taper) * reach * saturate(1.0 - max(d, 0.0) / R);
    float depth = -Dp * pow(taper, 0.7) * reach;
    if (d < 0.0 && Wd > 0.5) { inside = 1.0; hIn = min(hIn, depth); }
    else { rim = max(rim, lift); }
    m  = max(m, saturate(-d / 3.0) * saturate(Wd));
    eg = max(eg, exp(-max(d, 0.0) / 10.0) * saturate(Wd) * reach);
    float fb = frac(sp / PW);
    float db = min(fb, 1.0 - fb) * PW;
    bg = max(bg, saturate(1.0 - db / 2.5) * saturate(1.0 - max(d, 0.0) / R) * (d > 0.0 ? 1.0 : 0.0) * taper * reach);
}
float pit = -Dp * 0.5 * saturate(1.0 - length(q) / 70.0);
float h = (inside > 0.5 ? hIn * aA : rim * eLift) + pit * aA;
h *= on;

    hs[k] = h;
}
float3 N = normalize(float3(-(hs[1] - hs[0]) / 6.0, -(hs[2] - hs[0]) / 6.0, 1.0));
return float4(N, hs[0]);`

export const featuredProjects = [
  {
    id: 'runic-vanguard',
    number: '01',
    title: 'Runic Vanguard',
    workCard: {
      order: 1,
      preview: '/previews/runic-vanguard.mp4',
      useTrailerPoster: true,
      role: 'Systems design / Gameplay programming',
      description: 'I built a 3×3 rune grid for nine spells and a boss that changes its attacks every quarter of its health.',
    },
    subtitle: 'Asymmetric Co-op / Spell-Gesture System',
    year: '2026',
    tagline: 'A 3×3 rune grid, nine spells and a four-phase boss.',
    info: {
      fields: [
        { label: 'Team', value: '8 people (GAME 754, SCAD)' },
        { label: 'When', value: 'Spring 2026, about 10 weeks' },
        { label: 'My role', value: 'Gameplay programmer and systems designer' },
        { label: 'Engine', value: 'Unreal Engine 5, Blueprint' },
      ],
      listLabel: 'What I built',
      list: [
        'About 90% of the game’s programming. Teammates made the art and character models.',
        'Rune-grid spellcasting with three elements in a counter cycle, each ability with its own tuning values',
        'A four-phase boss that swaps element and ability set every 25% HP',
        'Enemy AI (patrol, chase, attack, suicide bomber), wave spawning, room-lock doors, hit reactions, minimap',
      ],
    },
    // The portrait poster stays on the Work cards; on the page the trailer leads.
    posterOnPage: false,
    poster: '/runic-vanguard-poster-fallback.jpg',
    posterWebp:
      '/runic-vanguard-poster-600.webp 600w, /runic-vanguard-poster-1200.webp 1200w',
    posterWidth: 1600,
    posterHeight: 2399,
    trailer: {
      src: '/videos/runic-vanguard-trailer.mp4',
      poster: '/videos/runic-vanguard-trailer-poster.webp',
      width: 1920,
      height: 1080,
    },
    bossLoopVideo: {
      src: '/videos/runic-vanguard-boss-loop.mp4',
      poster: '/videos/runic-vanguard-boss-loop-poster.webp',
      width: 1280,
      height: 720,
    },
    showSpellAnatomy: true,
    showBossLoop: true,
    // Numbers and balance (Fig. 03); its data is in src/data/runicVanguard.js
    showNumbers: true,
    showPatrolAI: true,
    showWaveSpawner: true,
    logline:
      'A knight raised by dark magic fights up close while the princess on his shoulder casts spells by drawing lines on a 3×3 grid. Play solo and control both, or split them between two players.',
    systems: [
      { label: 'Spell Gesture Grid', detail: '3×3 dot matrix · OnPaint line rendering · DataTable pattern matching' },
      { label: 'Gameplay Ability System', detail: 'GAS integration · rune charge resource gate · elemental binding' },
      { label: 'Room Encounter Design', detail: 'Wave spawn director · patrol/chase AI · Blueprint Interface tagging' },
      { label: 'Boss Encounter Design', detail: 'Four phases, one every 25% HP · new element and attack set each phase · delayed damage · curse stacks' },
    ],
    media: [],
  },
  {
    id: 'sakura',
    number: '02',
    title: 'Sakura',
    workCard: {
      order: 3,
      preview: '/previews/sakura.mp4',
      cover: '/previews/sakura.jpg',
      role: 'Niagara / Real-time VFX',
    },
    subtitle: 'Niagara project',
    year: '2026',
    tagline: 'One Niagara system, two emitters, four petal states.',
    info: {
      fields: [
        { label: 'Team', value: 'Solo' },
        { label: 'When', value: 'Fall 2026' },
        { label: 'My role', value: 'VFX and technical design' },
        { label: 'Engine', value: 'Unreal Engine 5, Niagara, HLSL' },
      ],
      listLabel: 'What I built',
      list: [
        'A custom Scratch Pad module with an HLSL node that switches each petal between falling, grounded, drifting and airborne',
        'Wind front, vortex, river drift and boat wake, all exposed as live parameters',
        'The showcase scene and its Sequencer cameras',
      ],
    },
    poster: '/sakura-poster-fallback.jpg',
    posterWebp: '/sakura-poster-1200.webp 1200w, /sakura-poster-2000.webp 2000w',
    posterWidth: 2000,
    posterHeight: 894,
    logline:
      'A riverside at dusk where every cherry petal is its own small state machine. Petals fall, settle on grass or water, drift down the channel, part around a passing boat, and lift again when a gust front sweeps through — all simulated on the GPU in a single Niagara system, driven by one custom HLSL module.',
    petalStateMachine: {
      title: 'Four states, checked every frame.',
      videoTitle: 'Sakura — Niagara showcase',
      video: {
        src: '/videos/sakura-showcase.mp4',
        poster: '/videos/sakura-showcase-poster.webp',
        width: 1920,
        height: 1080,
      },
      // Diagram nodes; `code` is the State value inside SP_PedalState
      states: [
        { id: 'falling', code: 0, name: 'Falling' },
        { id: 'grounded', code: 1, name: 'Grounded' },
        { id: 'drifting', code: 2, name: 'Drifting' },
        { id: 'airborne', code: 3, name: 'Airborne' },
      ],
      // Arrow labels, keyed "from>to"
      transitions: {
        'falling>airborne': 'caught by gust',
        'falling>grounded': 'lands on grass',
        'falling>drifting': 'lands on water',
        'grounded>airborne': 'lifts',
        'airborne>grounded': 'settles',
        'drifting>airborne': 'lifts',
        'airborne>drifting': 'settles',
        'drifting>grounded': 'reaches shore',
      },
      // Cards; `startSec` is where clicking jumps the showcase video
      behaviors: [
        {
          state: 'falling',
          name: 'Release',
          timestamp: '00:00',
          startSec: 0,
          mechanic: 'Gravity · curl noise · drag · per-petal tumble',
          intent: 'A falling petal stops on the first surface it touches, grass or water.',
        },
        {
          state: 'drifting',
          name: 'Current',
          timestamp: '00:08',
          startSec: 8,
          mechanic: 'Downstream read from the riverbed · eases around bends',
          intent: 'No spline or flow map. The riverbed tells each petal which way is downstream.',
        },
        {
          state: 'grounded',
          name: 'Rest',
          timestamp: '00:16',
          startSec: 16,
          mechanic: 'Pinned in place · aligned to the slope',
          intent: 'Resting petals lie flat on the slope they landed on and can still be lifted by a gust.',
        },
        {
          state: 'airborne',
          name: 'Gust',
          timestamp: '00:22',
          startSec: 22,
          mechanic: 'Travelling gust front · staggered lift thresholds',
          intent: 'Each petal has its own lift threshold, so the ground lifts in a wave instead of all at once.',
        },
        {
          state: 'drifting',
          name: 'Wake',
          timestamp: '00:26',
          startSec: 26,
          mechanic: 'Elliptical push zone · never brakes',
          intent: 'The boat pushes petals aside without slowing them down.',
        },
      ],
      footnote:
        'A fifth state, Placed, snaps hand-dressed petals onto the surface below them on their first frame — set dressing that obeys the same rules.',
      quote:
        'Every state lives in one Scratch Pad module, SP_PedalState, which samples landscape height, water height and a distance field for every petal each frame.',
    },
    // Follows the state-machine figure (Fig. 01 / 01a), so numbering starts at 02.
    chaptersAfter: {
      figStart: 2,
      chapters: [
        {
          id: 'sakura-behaviors',
          act: 'NS_SakuraFall',
          title: 'Four behaviors, recorded separately.',
          blocks: [
            {
              type: 'text',
              heading: 'Landing',
              divider: true,
              mono: true,
              body: [
                'Falling petals check for collision with the ground and the water. When they hit either one, they stop and stay where they landed.',
              ],
            },
            sakuraClip('landing', 'Landing on ground and water', 'Petals falling onto the grassy bank and the river and coming to rest'),
            {
              type: 'text',
              heading: 'Boat push',
              divider: true,
              mono: true,
              body: [
                'Seen from the bow: as the boat moves up the river, it pushes the floating petals out of its way.',
              ],
            },
            sakuraClip('boat-push', 'Boat push', 'A boat moving along the river, pushing floating petals aside'),
            {
              type: 'text',
              heading: 'Vortex',
              divider: true,
              mono: true,
              body: [
                'The values in the top-left panel are keyed in Sequencer. VortexStrength rises from 0 to 1 until the vortex is fully turning, VortexRadius goes 220 → 340 → 140, then Strength drops back to 0 and the vortex breaks up.',
              ],
            },
            sakuraClip('vortex', 'Vortex · VortexStrength and VortexRadius', 'A vortex of petals spinning up over the riverbank, with a panel showing VortexStrength and VortexRadius'),
            {
              type: 'text',
              heading: 'Gust',
              divider: true,
              mono: true,
              body: [
                'A wind front (WindFrontPos.X) sweeps across the grass and lifts the petals lying there. It runs twice for comparison: GustSpeed 200 on the first pass, 400 on the second.',
              ],
            },
            sakuraClip('gust', 'Gust · GustSpeed 200, then 400', 'A gust front sweeping across a lawn covered in petals and lifting them, with a panel showing WindFrontPos.X and GustSpeed'),
          ],
        },
      ],
    },
    systems: [
      {
        label: 'Petal State Machine',
        detail: 'Niagara Scratch Pad module · custom HLSL · five states (falling, grounded, drifting, airborne, placed) · stable per-petal randoms from the spawn seed, so nothing jitters',
      },
      {
        label: 'Wind Front & Vortex',
        detail: 'Gust as a travelling front, not a global force · ramp / hold / fade over 150 / 600 / 1200 cm · staggered lift thresholds · vortex pulls petals onto a 0.6R ring and lifts them up to 6 m',
      },
      {
        label: 'River Drift & Boat Wake',
        detail: 'Channel direction from landscape height samples · smoothed turning and mid-channel pull · elliptical boat zone pushes petals aside without ever slowing them',
      },
      {
        label: 'Surface Response & Direction',
        detail: 'Landscape + distance-field sampling · grounded petals align to the slope with quaternions, water petals yaw only · Sequencer drives the wind front and vortex strength for the showcase',
      },
    ],
    credits: [
      { label: 'Niagara system & HLSL', value: 'Original work' },
      { label: 'Materials', value: 'Petal, river, boat wake, stylized sky, landscape blend — original work' },
      { label: 'Environment art', value: 'Asian Town and Cherry Tree asset packs, via Fab' },
      { label: 'Music', value: '“Merry Christmas Mr. Lawrence” — Ryuichi Sakamoto' },
    ],
    media: [],
  },
  {
    id: 'usim',
    // The page used to live at /work/planet-generator; keep old links working.
    aliases: ['planet-generator'],
    number: '03',
    title: 'USim',
    workCard: {
      order: 2,
      preview: '/previews/usim.mp4',
      cover: '/previews/usim.jpg',
      role: 'Simulation design / C++',
      description: 'Explore a galaxy simulation and try the planet generator directly in your browser.',
    },
    subtitle: 'Galaxy Civilization Sandbox / Stone Age to Stargates',
    year: '2026',
    tagline: 'Up to eight planets per system and seven systems per cluster, all simulated at once.',
    info: {
      fields: [
        { label: 'Team', value: 'Solo design, built with AI (see My Role below)' },
        { label: 'When', value: 'Nov 2026 – present' },
        { label: 'My role', value: 'Designer and director' },
        { label: 'Engine', value: 'Unreal Engine 5.8.4, C++ and Blueprint' },
      ],
      listLabel: 'Highlights',
      list: [
        'Rules for four species, five planet types, nations, war, disasters and space expansion',
        'A star system and seven-system cluster that keep simulating when not watched',
        'Every slider is a share of the planet’s surface, so the editor says what it means',
      ],
    },
    poster: '/usim/img/hero-960.jpg',
    posterWebp: '/usim/img/hero-960.webp 960w, /usim/img/hero-1920.webp 1920w',
    posterWidth: 1920,
    posterHeight: 1080,
    posterAlt:
      'The horizon of a terran planet under a glowing Dyson sphere, with a lava world, ships and clouds above the mountains',
    trailer: {
      src: '/usim/video/trailer.mp4',
      poster: '/usim/video/trailer-poster.jpg',
      width: 1920,
      height: 1080,
    },
    logline:
      'A god game on the scale of a galaxy. You shape the planets, seed the life, then step back: civilizations climb through seven ages, split into nations that trade, rebel and go to war, reach orbit, unite their star system and open stargates to the systems beyond. You can tilt history with disasters and tools, but you never command a single unit.',
    chapters: [
      {
        id: 'usim-star',
        act: 'Act I',
        title: 'A Star Is Born',
        lede:
          'The star system is the main screen. Up to eight planets orbit it at once, every one of them simulated, and the star itself can be recoloured and resized. One click rolls a whole new system — always with at least one terran world for life to start on.',
        blocks: [
          {
            type: 'row',
            items: [
              usimClip(
                'galaxy-generation',
                'From the main menu, one click rolls a random star system',
                'The USim main menu; choosing Random System generates a star and its planets one after another'
              ),
              usimClip(
                'star-system',
                'The system view: every planet on its orbit, all of them simulated',
                'Top-down view of a star system with planets moving along their orbits'
              ),
            ],
          },
          {
            type: 'text',
            heading: 'Five kinds of world',
            body: [
              'Terran, desert, ice, lava and gas giant — each with its own sliders, switches and terrain shader. The ground has real relief rather than a painted map, the clouds are modelled, every kind brings its own moons, and lava worlds have volcanoes that erupt. Gas giants cannot be lived on: nations only reach them later, to build fuel outposts.',
              'The whole game is drawn in flat-shaded, hard-edged low poly, so a planet reads as a map from orbit and as a landscape up close.',
            ],
          },
          usimClip(
            'planet-editor',
            'The in-game planet editor: every slider reshapes the terrain live',
            'The USim planet editor with its slider panel; dragging the sliders reshapes a terran planet’s oceans and mountains in real time'
          ),
          { type: 'embed', name: 'planetEditor' },
        ],
      },
      {
        id: 'usim-life',
        act: 'Act II',
        title: 'Life Finds Its Way',
        lede:
          'Humans are one of four kinds of life. The other three are not reskins: each one eats something different, grows in its own way and plays by its own rules.',
        blocks: [
          usimClip(
            'species-origins',
            'Four origins: a hive brood, a crystal seed, a machine network and a Stone Age camp',
            'The first moments of each species, with a title card for each: Hive Brood, Crystal Seed, Machine Network and Humans'
          ),
          {
            type: 'text',
            points: [
              {
                label: 'Hive',
                detail:
                  'Carbon-based. It strips forests for food and overwhelms its enemies with sheer numbers of bugs. Destroy its mother nest and it falls into chaos — but it never makes peace with anyone.',
              },
              {
                label: 'Crystals',
                detail:
                  'Silicon-based. It feeds on ore veins, consumes the towns it captures, and crosses oceans by walking along the sea floor.',
              },
              {
                label: 'Machines',
                detail:
                  'A network that grows on metal and power, rewriting itself from Mk I to Mk IV. And a human nation that reaches the Future Age can face a machine uprising of its own.',
              },
            ],
          },
          {
            type: 'row',
            items: [
              usimStill(
                'species-hive-nest',
                'The hive’s mother nest and its brood chambers',
                'A hive mother nest glowing orange inside a purple creep that spreads over a red desert'
              ),
              usimStill(
                'species-crystals',
                'A crystal colony on an ice world, under its aurora',
                'Blue crystal spires growing from a frozen purple plain, with an aurora on the horizon'
              ),
              usimStill(
                'species-machine-core',
                'A machine core laying its grid across the land',
                'A machine core on a coastline, with a grid of glowing blue lines spreading over the terrain around it'
              ),
            ],
          },
        ],
      },
      {
        id: 'usim-civ',
        act: 'Act III',
        title: 'Civilizations Rise',
        lede:
          'Humans climb through seven ages — Stone, Bronze, Iron, Medieval, Industrial, Modern and Future. Each age changes the buildings, the armies, the weapons and even the title of whoever rules: kings give way to presidents and prime ministers.',
        blocks: [
          usimClip(
            'ages-timelapse',
            'One town seen from above, from Stone Age tents to a glowing Future Age city',
            'Top-down timelapse of a single town as it grows from tents into houses, a castle, factories, towers and finally a glowing futuristic city'
          ),
          {
            type: 'row',
            caption: 'Five of the seven ages, side by side',
            items: [
              usimStill('town-stone', null, 'A Stone Age camp of hide tents around a fire', 'Stone'),
              usimStill('town-medieval', null, 'A medieval town of houses around a walled castle', 'Medieval'),
              usimStill('town-industrial', null, 'An industrial town of terraced brick houses and factories', 'Industrial'),
              usimStill('town-modern', null, 'A modern city of tower blocks', 'Modern'),
              usimStill('town-future', null, 'A Future Age city of glowing domes arranged in a ring', 'Future'),
            ],
          },
          {
            type: 'text',
            heading: 'Nations, not crowds',
            body: [
              'Each little figure stands for a group of people. Towns work the land for five resources — food, wood, stone, metal and gold. Mines run dry and new veins surface elsewhere, so what is worth owning keeps moving. Terrain shapes all of it: a barren planet develops slowly.',
              'Humanity splits into nations with borders of their own and rulers with temperaments of their own, who negotiate, ally, trade, rebel and go to war. From the Modern Age, the nations of a planet can join a United Nations–style planetary union.',
            ],
          },
          usimClip(
            'ui-planet',
            'The full interface: nations and their rulers, the world news feed and the toolbar',
            'A terran planet in the game’s full interface, with the list of nations and their rulers on the left, the world news feed on the right and the tool bar along the bottom'
          ),
          {
            type: 'text',
            heading: 'War',
            body: [
              'Armies are led by commanders with star ranks who gain experience and can fall in battle. Navies field carriers and submarines; air forces bring fighters, bombers, helicopter gunships and paratroopers. Launch sites put satellites in orbit, nuclear plants power the cities — and nuclear weapons bring deterrence, and nuclear winter when deterrence fails.',
            ],
          },
          {
            type: 'row',
            items: [
              usimClip('war', 'A ground war on a desert world', 'Armies of two nations clashing between craters on a red desert planet'),
              usimClip('rocket-launch', 'A rocket leaves a modern launch site', 'A rocket lifting off from a launch site beside a modern city'),
              usimClip('missile-strike', 'A missile strike on a city', 'A missile falling on a city and an explosion rising from it'),
            ],
          },
          {
            type: 'text',
            heading: 'Disasters',
            body: [
              'Meteors come in three sizes and leave real craters in the terrain; a large one plunges the planet into an impact winter. Volcanoes erupt, seas rise and fall with the ice ages, plague and drought spread. The player can call down any of them — and every planet also produces its own, according to what kind of world it is.',
            ],
          },
          {
            type: 'row',
            items: [
              usimClip('meteor', 'A meteor strike leaves a lasting crater', 'A meteor hitting a continent, throwing up debris and leaving a crater in the ground'),
              usimClip('sea-rising', 'The sea rises over a terran world’s coasts', 'A terran planet whose oceans rise and spread across the low coastal land'),
            ],
          },
        ],
      },
      {
        id: 'usim-stars',
        act: 'Act IV',
        title: 'Into the Stars',
        lede:
          'A civilization that reaches orbit builds space stations, sends colony ships to other planets, sets up fuel outposts on gas giants and trades between worlds.',
        blocks: [
          usimClip(
            'space',
            'Freighters, a Dyson sphere and passing planets around a terran world',
            'The camera circling a terran planet as freighters fly past, with a Dyson sphere and other planets in the background'
          ),
          {
            type: 'row',
            items: [
              usimClip(
                'gas-giant-fleets',
                'Fuel outposts and ships around a ringed gas giant',
                'A purple ringed gas giant with fuel outposts in orbit and ships passing by'
              ),
              usimStill(
                'star-system-ui',
                'The system panel tracks every planet, ship and war under way',
                'The star system view with its panel listing each planet’s civilization, the ships under way and the wars and fleets'
              ),
            ],
          },
          {
            type: 'text',
            heading: 'War between worlds',
            body: [
              'Four classes of warship fight for orbit: frigates with lasers, cruisers with autocannons, battleships with autocannons and missiles, and carriers that launch their own fighters. Troop ships carry the war down to the surface and land invasions on other planets.',
            ],
          },
          usimClip(
            'space-battle',
            'A fleet battle in orbit: a destroyed warship bursts into a low-poly fireball the size of the ship',
            'Two fleets fighting in orbit around a planet; destroyed warships vanish into blocky low-poly fireballs'
          ),
          {
            type: 'text',
            heading: 'Type II',
            body: [
              'When every nation in the system unites into a federation, it can build a Dyson sphere in stages — a swarm of collectors, then a ring, then the complete shell. Finishing it makes the system a Type II civilization and unlocks terraforming.',
            ],
          },
          {
            type: 'row',
            items: [
              usimClip('dyson', 'The finished shell: a honeycomb wrapped around the star', 'A completed Dyson sphere of hexagonal plates enclosing a star, with ships passing'),
              usimStill('dyson-ui', 'The moment the system becomes Type II', 'The star system view with the notice that the Dyson sphere is finished and a stargate stands ready'),
            ],
          },
          {
            type: 'text',
            heading: 'The cluster',
            body: [
              'Stargates link up to seven systems into a cluster. Crossing a gate is instant, and nations colonise, trade and invade across them. The systems nobody is watching keep running in the background, so the cluster has moved on when the player comes back.',
            ],
          },
          {
            type: 'row',
            items: [
              usimClip('stargate', 'A stargate and the ships passing through it', 'A ring-shaped stargate with a glowing blue portal, ships flying past'),
              usimClip('cluster-map', 'The cluster map: star systems in a nebula, linked by their gates', 'A map of several star systems inside a purple nebula, connected by lines of light'),
            ],
          },
        ],
      },
      {
        id: 'usim-tools',
        act: 'Around the simulation',
        title: 'The rest of the toolbox',
        blocks: [
          {
            type: 'text',
            points: [
              { label: 'Saves', detail: 'Ten save slots plus autosaves.' },
              { label: 'Codex', detail: 'An in-game encyclopedia of 107 entries that only fills in with things you have actually seen.' },
              { label: 'Speed', detail: '1×, 2×, 4× and 8× game speed.' },
              { label: 'Language', detail: 'English and Chinese interface.' },
              { label: 'Sound', detail: 'Synthesized sound effects and an ambient space soundtrack.' },
              { label: 'Photo mode', detail: 'Hides the interface for clean captures — most of the stills on this page were taken with it.' },
            ],
          },
          usimStill(
            'codex',
            'The Codex, complete: 107 of 107 entries found',
            'The Codex window open over a star system, showing its categories and the entry for the battleship with a model and description'
          ),
        ],
      },
    ],
    systemsHeading: 'Design decisions.',
    systems: [
      {
        label: 'Influence, never command',
        detail:
          'The player shapes planets, seeds life, lays down resources and calls down disasters, but never gives an order. So every system has to make its own stories: rulers with temperaments, nations that ally and betray, commanders who rise and fall.',
      },
      {
        label: 'Every slider is a share of the world',
        detail:
          'Planet sliders are percentages of the surface, not noise thresholds: each noise layer is normalised and mapped through a probit curve, so “Ocean 60%” covers about 60% of the sphere. The terrain shaders are mirrored in C++ on a cube-sphere grid, because the simulation needs to know where it can walk, farm and build.',
      },
      {
        label: 'Terrain decides history',
        detail:
          'Resources come out of the ground and run out; new veins surface elsewhere; barren worlds grow slowly; crystals cross oceans on the sea floor. Where a civilization starts shapes how it grows and what it fights over.',
      },
      {
        label: 'Four species, four rulebooks',
        detail:
          'Hive, crystals and machines are not reskinned humans: they eat different things, expand differently and end differently. The hive never makes peace, crystals consume what they capture, machines iterate from Mk I to Mk IV.',
      },
      {
        label: 'A galaxy that keeps running',
        detail:
          'Eight planets to a system and seven systems to a cluster stay alive at once. Systems nobody is watching run on as compact books and are laid back over their last snapshot when the player returns.',
      },
    ],
    roleNote:
      'I designed and directed USim: the systems and the rules every species, nation and disaster plays by, the flat low-poly art direction, and every decision along the way. The implementation was built together with AI — Claude, working inside Unreal Engine through MCP and in Blender for the models — with every step reviewed and approved by me.',
    credits: [
      { label: 'Game design, systems & rules', value: 'Ziye Zhao' },
      { label: 'Art direction', value: 'Ziye Zhao' },
      { label: 'Implementation', value: 'C++, Blueprint and materials built with Claude (Anthropic) via Unreal MCP, directed by Ziye Zhao' },
      { label: '3D models', value: 'Built with Claude in Blender, directed by Ziye Zhao' },
      { label: 'Sound & music', value: 'Generated with Claude' },
      { label: 'Engine', value: 'Unreal Engine 5.8.4' },
    ],
    media: [],
  },
  {
    id: 'rewind',
    number: '04',
    title: 'Rewind',
    workCard: {
      order: 4,
      preview: '/previews/rewind.mp4',
      cover: '/previews/rewind.jpg',
      role: 'Spell design / Real-time VFX',
    },
    subtitle: 'Time-Rewind Spell VFX / Unreal Engine 5',
    year: '2026',
    info: {
      fields: [
        { label: 'Team', value: 'Solo' },
        { label: 'When', value: 'Nov 2026 (GAME 742, SCAD)' },
        { label: 'Engine', value: 'Unreal Engine 5.8: Blueprint, Niagara, Material Editor, Sequencer' },
      ],
      listLabel: 'Highlights',
      list: [
        'Spell designed beat by beat: freeze, rewind, pin, execute',
        'Rewind driven in Blueprint, stepped frame by frame with gold afterimages',
        'Clock dial timed to the rewind length; ground fissure made in the floor’s material',
      ],
    },
    tagline: 'Freeze, rewind about six seconds, pin with three clock hands.',
    poster: '/rewind/img/hero-960.jpg',
    posterWebp: '/rewind/img/hero-960.webp 960w, /rewind/img/hero-1920.webp 1920w',
    posterWidth: 1920,
    posterHeight: 1080,
    posterAlt:
      'A gold clock dial with Roman numerals glowing in the air behind the dark silhouette of the caster, on an empty grey stage',
    trailer: {
      src: '/rewind/video/showcase.mp4',
      poster: '/rewind/video/showcase-poster.webp',
      width: 1920,
      height: 1080,
    },
    trailerLabel: 'Showcase',
    logline:
      'A time-rewind spell VFX in Unreal Engine 5. The caster freezes an attacking enemy, rewinds him along his own path, then pins him to the ground with giant clock hands.',
    chapters: [
      {
        id: 'rewind-overview',
        act: 'Overview',
        title: 'The spell in seven steps.',
        blocks: [
          {
            type: 'text',
            points: [
              { label: '01', detail: 'The enemy jumps in with an axe attack.' },
              { label: '02', detail: 'He slows down and freezes mid-air.' },
              { label: '03', detail: 'The caster raises a hand and a gold clock dial opens between them.' },
              { label: '04', detail: 'He is rewound back along his own path for about six seconds, stuttering frame by frame and leaving gold afterimages. The dial’s hands spin backward the whole time, and the dial shatters when the rewind ends.' },
              { label: '05', detail: 'Two small clock hands fly out of portals and pierce his chest.' },
              { label: '06', detail: 'A large clock hand slams down. The ground splits into a glowing cross-shaped fissure and slabs are thrown up.' },
              { label: '07', detail: 'The enemy dissolves into gold sand.' },
            ],
          },
        ],
      },
      {
        id: 'rewind-rewind',
        act: 'Blueprint, not Sequencer',
        title: 'Rewind and afterimages',
        blocks: [
          {
            type: 'text',
            body: [
              'BP_RewindEnemy drives the whole rewind in Blueprint, so it behaves like a real skill rather than a baked animation.',
            ],
            points: [
              { label: 'Freeze', detail: 'When the spell hits, a SlowDown timeline eases the enemy to a stop and records where his attack animation was (FreezeTime).' },
              { label: 'Stutter', detail: 'The rewind steps the animation backward in fixed chunks (StepSize, StepInterval) instead of playing it smoothly in reverse. That gives the frame-by-frame look.' },
              { label: 'Sync', detail: 'RewindDuration is calculated from how far into the attack the enemy got. The same value goes to the dial’s Niagara system as a user parameter, so the dial’s hands, the rewind and the dial shatter start and end together.' },
              { label: 'Afterimages', detail: 'Every few steps BP_Ghost spawns a PoseableMeshComponent that copies the enemy’s current pose, gets the gold M_Ghost material and fades out over its lifetime.' },
              { label: 'Overlay', detail: 'While rewinding, the enemy gets a gold overlay material (M_RewindOverlay) that fades in and out on the OverlayFade timeline.' },
              { label: 'Caster', detail: 'BP_Caster plays the cast animation and runs a glow up the raised arm (NS_ArmStream + M_ArmGlowMask).' },
            ],
          },
          rewindStill(
            'afterimages',
            'Rewind and afterimages',
            'The enemy pulled backward through the air, trailing gold afterimages of his own pose, with the clock dial glowing on the right'
          ),
        ],
      },
      {
        id: 'rewind-clock',
        act: 'Clock and pins',
        title: 'Clock hands as projectiles',
        blocks: [
          {
            type: 'text',
            points: [
              { label: 'Dial', detail: 'Clock face, rings and hands are textures (T_ClockFace, T_ClockRings, T_ClockHand_*) on emissive materials. The hands are separate meshes so they can rotate on their own.' },
              { label: 'Timing', detail: 'The dial is one Niagara system, NS_RewindClock. It reads User.RewindDuration to time the backward spin and the shatter (M_DialShard).' },
              { label: 'Pins', detail: 'BP_PinHand sends the two small hands out of portals (M_PortalFill, M_ClockHandPortal) in straight lines into the chest.' },
              { label: 'Execution', detail: 'BP_ExecutePin drops the large hand, triggers camera shake (BP_ExecuteShake), spawns NS_ExecuteImpact and starts the ground break.' },
            ],
          },
          rewindStill(
            'pin-impact',
            'Clock hands as projectiles',
            'Two small gold clock hands striking the enemy’s chest in a burst of light, with gold shards scattered in the air behind him'
          ),
        ],
      },
      {
        id: 'rewind-ground',
        act: 'World Position Offset',
        title: 'Ground deformation',
        lede:
          'The cracked ground is not a pre-broken mesh, a decal or a texture swap. The floor itself is pushed around per vertex by its material, using World Position Offset (WPO).',
        blocks: [
          rewindStill(
            'ground-crack',
            'Ground deformation',
            'A glowing gold cross-shaped fissure split into the floor, with slabs of ground tilted up along its edges and rock chunks scattered around'
          ),
          {
            type: 'text',
            heading: 'The parts',
            points: [
              { label: 'SM_GroundDense', detail: 'The floor: a heavily subdivided plane, so there are enough vertices to raise slabs and sink a crack. A normal 4-vertex plane could not deform like this.' },
              { label: 'M_GroundCrack', detail: 'Parent material. All deformation logic is here, in one Custom (HLSL) node.' },
              { label: 'MI_GroundBreak', detail: 'Material instance on the floor. Only stores the numbers.' },
              { label: 'MPC_GroundBreak', detail: 'Material Parameter Collection. The trigger between Blueprint and the material.' },
              { label: 'BP_ExecutePin', detail: 'Writes to the MPC at the moment of impact.' },
              { label: 'NS_GroundBreak', detail: 'Niagara on top: rock chunks, molten-gold glow in the crack, sparks.' },
            ],
          },
          {
            type: 'text',
            heading: '1 · Trigger: a Material Parameter Collection',
            body: [
              'MPC_GroundBreak has two parameters: ImpactData, a vector whose xy is the impact point in world space and zw the direction of the cross, and ImpactTime, the game time when the pin hits. When the big pin lands, BP_ExecutePin writes both.',
              'An MPC is global, so the Blueprint needs no reference to the floor and no dynamic material instance. One write, and every material that reads the MPC reacts. ImpactTime defaults to 99999, so before the hit the elapsed time is negative and the floor stays flat.',
            ],
          },
          {
            type: 'text',
            heading: '2 · The Custom node: height and normal',
            body: [
              'One Custom node, GroundBreak_HeightNormal, returns a float4: a normal and a height. It reads the vertex’s world position, the two MPC values, the current time and five scalar parameters — CrossLength, CrossLengthSide, CrackWidth, PlateLift and CrackDepth. In order, it does this:',
            ],
            points: [
              { label: 'Time', detail: 'The crack grows out from the centre over 0.18 s. The slabs rise over 0.22 s on an ease-out-back curve, so they overshoot slightly and settle, which gives the impact some weight.' },
              { label: 'Cross', detail: 'A local frame at the impact point, built from the direction in ImpactData, splits space into two crossing arms. The back arm is 0.85× the main arm.' },
              { label: 'Crack', detail: 'Width tapers from the centre to the tips, plus 1D value noise so the edges are jagged instead of straight. Inside, the surface sinks by CrackDepth, also tapering to the tips, with a small pit at the centre.' },
              { label: 'Slabs', detail: 'Outside the crack, the ground along each side is cut into segments roughly every 55 units. Each one lifts by a random 0.55× to 1.25× of PlateLift, so the slabs come up at different heights like broken paving.' },
              { label: 'Normals', detail: 'WPO only moves vertices; it does not update the normals used for lighting. The node evaluates the height three times (at the vertex, +6 units in X and +6 in Y) and builds a new normal from the differences. Without this the slabs would move but still be lit like flat ground.' },
              { label: 'Wiring', detail: 'Alpha → Multiply by (0, 0, 1) → World Position Offset. RGB → transform to tangent space → BlendAngleCorrectedNormals with the floor’s own normal map → Normal.' },
            ],
          },
          {
            type: 'text',
            heading: '3 · Why a Material Instance',
            body: [
              'Every size is a Scalar Parameter. The parent material holds only the logic, the instance holds only the numbers. Changing a value in the instance does not recompile the shader, so the crack updates live in the viewport while dragging. One material can make different-sized cracks just by adding more instances.',
              'For tuning, ImpactTime in the MPC can be set to 0 so the crack stays open in the editor without running Simulate. The values in the final shot:',
            ],
            points: [
              { label: 'CrossLength', detail: '460' },
              { label: 'CrossLengthSide', detail: '380' },
              { label: 'CrackWidth', detail: '37' },
              { label: 'PlateLift', detail: '33' },
              { label: 'CrackDepth', detail: '42' },
            ],
          },
          {
            type: 'text',
            heading: '4 · Lining up the particles',
            body: [
              'Niagara has no idea what shape the material made, so NS_GroundBreak uses the same numbers as the instance for where rock chunks spawn and where the crack glow and motes sit. That keeps the particles on top of the actual crack.',
            ],
          },
          {
            type: 'clip',
            fig: '03a',
            src: '/rewind/video/crack-params.mp4',
            poster: '/rewind/video/crack-params-poster.jpg',
            width: 1920,
            height: 1080,
            label: 'MI_GroundBreak parameters changed live in the editor',
            caption: 'Every crack dimension is a Material Instance parameter, editable live with no shader recompile.',
          },
          {
            type: 'code',
            summary: 'HLSL · GroundBreak_HeightNormal (Custom node in M_GroundCrack)',
            language: 'hlsl',
            code: REWIND_GROUND_HLSL,
          },
        ],
      },
    ],
    creditNote:
      'Code written with Claude (Anthropic) under my direction. Concept, design, art direction and the final piece are by Ziye Zhao.',
    credits: [
      { label: 'Rewind sound effect', value: '“Magic spells bells” by DreamArtSoundDesigners on Freesound.org (CC0)' },
      { label: 'Music & sound effects', value: 'Background music and the sounds for the dial appearing, dial shattering, clock hands rewinding, pin hit and execute smash: generated by Claude (Anthropic), using instrument samples from the GeneralUser GS SoundFont by S. Christian Collins' },
      { label: 'Textures', value: 'Clock face, clock rings, clock hands, shock ring, gold splat, portal fill and flow noise: procedurally generated by Claude (Anthropic)' },
      { label: 'Animation (Fab)', value: 'Combat Magic Anims · Axe Attack Pack · Ultimate Hit Reaction Animation' },
    ],
    media: [],
  },
]