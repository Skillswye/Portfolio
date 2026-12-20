// The résumé shown at /resume. Text matches public/Ziye-Zhao-Resume.pdf line for line:
// when the PDF changes, update this file too (and replace the PDF).
// `link` points a project at its case-study page on this site.

export const RESUME_PDF = '/Ziye-Zhao-Resume.pdf'

export const resume = {
  name: 'Ziye Zhao',
  location: 'Savannah, GA',
  email: 'skillswye@gmail.com',
  emailLabel: 'Skillswye@gmail.com',
  linkedin: 'https://www.linkedin.com/in/ziye-zhao-3b98b2249',
  linkedinLabel: 'Linkedin.com/in/ziye-zhao-3b98b2249',

  education: [
    {
      title: 'Savannah College of Art and Design',
      place: 'Savannah, GA',
      sub: 'Master of Arts, Interactive Design and Game Development',
      when: 'Expected Mar 2027',
    },
    {
      title: 'Purdue University',
      place: 'West Lafayette, IN',
      sub: 'Bachelor of Science, Game Development; Animation & VFX',
      when: '2019 – 2025',
      note: 'Relevant Coursework: Programming (including data structures and algorithms), Game Design',
    },
  ],

  projects: [
    {
      title: 'Runic Vanguard',
      role: 'Team of 8, Gameplay Programmer',
      when: 'Spring 2026',
      link: '/work/runic-vanguard',
      points: [
        'Wrote about 90% of the programming on an 8-person team; teammates made the art and character models',
        'Built rune-grid spellcasting in UE5 Blueprint: players draw on a 3×3 grid to cast abilities in three elements (Pyra, Verdant, Aurum) with a counter cycle',
        'Gave every ability its own set of tuning values so spells can be balanced without changing their logic',
        'Designed and built a four-phase boss that swaps element and ability set every 25% HP, ending in a phase that combines all three',
        'Built player hit reactions (hitstun, knockback, damage-type filtering), enemy targeting AI, wave spawning and room-lock doors',
      ],
    },
    {
      title: 'Sakura',
      role: 'Solo Project, Niagara',
      when: 'Oct 2026',
      link: '/work/sakura',
      points: [
        'Built a two-emitter GPU Niagara system in UE5: one emitter keeps dropping mesh petals from the trees, the other lays resting petals over the ground and river in one burst',
        'Wrote a custom Scratch Pad module with an HLSL node that samples landscape height, water height and a distance field every frame to switch each petal between falling, grounded, floating and airborne states',
        'Grounded petals tilt to the slope; floating petals drift with the current along the banks and settle at the shore; gusts and a vortex lift resting petals again, and a passing boat pushes floating ones aside',
        'Exposed wind, gust front, vortex, river flow and boat push as user parameters so the effect can be tuned live in the level',
      ],
    },
    {
      title: 'Rewind',
      role: 'Solo Project',
      when: 'Nov 2026',
      link: '/work/rewind',
      points: [
        'Built a time-rewind ability in UE5 that freezes an attacking enemy, plays its motion back frame by frame, then pins it down with giant clock hands',
        'Drove the stuttering reverse playback and gold afterimage trail in Blueprint; made the Niagara clock face and a World Position Offset ground-crack material',
      ],
    },
    {
      title: 'Grid Maze Generator',
      role: 'Tech Study',
      when: 'Sep 2026',
      points: [
        'Built 11×11 levels from data tables, plus a Call In Editor tool that generates random mazes with Prim’s algorithm, a walled perimeter and no dead ends',
      ],
    },
    {
      title: 'Cyber Uprising',
      role: 'Team Project, Gameplay Programmer',
      when: 'Feb 2026',
      points: [
        'Built a parent/child Blueprint weapon system with semi-auto and full-auto firing, reloading and pickup-to-switch',
        'Designed portal doors for flanking enemies and a hidden jump puzzle that unlocks an unlimited-ammo rifle',
      ],
    },
  ],

  work: [
    {
      title: 'SF Foundation',
      place: 'Shenzhen, China',
      sub: 'Game Development Intern',
      when: 'May – Aug 2024',
      points: [
        'Worked on a charity game where pets fed by players became real funding for animal shelters; designed the game’s layout',
        'Researched target users and analyzed the collected data',
      ],
    },
  ],

  additional: [
    { label: 'Technical Skills', value: 'UE5 (Blueprint, C++, Niagara, Materials, Data Tables), Python, Adobe Software' },
    { label: 'Publication', value: 'Zhao, Z. (2024). ', italic: 'Application and Problems of AI in Game Development.' },
    { label: 'Activities', value: 'Head of Events, PUCSSA, Purdue (2019 – 2022); led a Lunar New Year event for 500 students' },
    { label: 'Languages', value: 'English, Mandarin' },
  ],
}
