export type AxisId = 'EI' | 'SN' | 'TF' | 'JP' | 'AO' | 'HC';

export type TestMode = 'quick' | 'deep';

export type BaseTypeCode =
  | 'INTJ'
  | 'INFJ'
  | 'INTP'
  | 'INFP'
  | 'ENTJ'
  | 'ENFJ'
  | 'ENTP'
  | 'ENFP'
  | 'ISTJ'
  | 'ISFJ'
  | 'ISTP'
  | 'ISFP'
  | 'ESTJ'
  | 'ESFJ'
  | 'ESTP'
  | 'ESFP';

export type ModifierCode = 'AH' | 'AC' | 'OH' | 'OC';

export interface AxisDefinition {
  id: AxisId;
  name: string;
  shortName: string;
  leftCode: string;
  rightCode: string;
  leftName: string;
  rightName: string;
  leftMystic: string;
  rightMystic: string;
  description: string;
}

export interface ArchetypeQuestion {
  id: string;
  axis: AxisId;
  prompt: string;
  leftLabel: string;
  rightLabel: string;
}

export interface AxisScore {
  axis: AxisId;
  leftCode: string;
  rightCode: string;
  leftName: string;
  rightName: string;
  leftPct: number;
  rightPct: number;
  dominantCode: string;
  dominantName: string;
  dominantPct: number;
}

export interface CompatibleMatch {
  code: string;
  name: string;
  bondTitle: string;
  reason: string;
}

export interface ArchetypeProfile {
  code: string;
  baseCode: BaseTypeCode;
  modifierCode: ModifierCode;
  baseTitle: string;
  modifierTitle: string;
  fullName: string;
  spiritAnimal: string;
  totemKey: 'owl' | 'wolf' | 'fox' | 'stag' | 'phoenix' | 'swan' | 'raven' | 'butterfly' | 'tortoise' | 'doe' | 'panther' | 'crane' | 'lion' | 'elephant' | 'falcon' | 'dolphin';
  element: string;
  essenceSummary: string;
  coreStrengths: string[];
  shadowTraits: string[];
  shadowReflection: string;
  growthPath: string;
  communicationAura: string;
  topCompatible: CompatibleMatch[];
  frictionPoints: string[];
  alignedVocations: string[];
  decisionStyle: string;
  energyMastery: string;
}

export interface ArchetypeResult {
  code: string;
  mode: TestMode;
  completedAt: string;
  axes: AxisScore[];
  profile: ArchetypeProfile;
}

export interface WorldRegionEntry {
  region: string;
  leadPct: number;
  counterPct: number;
  leadCode: string;
  archetypeNote: string;
}

export interface WorldMapViewData {
  id: 'visionary_grounded' | 'inward_outward';
  label: string;
  leadLabel: string;
  counterLabel: string;
  subtitle: string;
  regions: WorldRegionEntry[];
}

export interface ArchetypeFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface CodeComparisonResult {
  codeA: string;
  codeB: string;
  profileA: ArchetypeProfile;
  profileB: ArchetypeProfile;
  score: number;
  tier: string;
  summary: string;
  synergies: string[];
  frictions: string[];
  ritualAdvice: string;
}

export const COSMIC_AXES: AxisDefinition[] = [
  {
    id: 'EI',
    name: 'Energy Current',
    shortName: 'Energy',
    leftCode: 'E',
    rightCode: 'I',
    leftName: 'Outward',
    rightName: 'Inward',
    leftMystic: 'Radiant',
    rightMystic: 'Sanctuary',
    description: 'Where your vital spark gathers momentum—through shared exchange or quiet solitude.',
  },
  {
    id: 'SN',
    name: 'Perception Lens',
    shortName: 'Perception',
    leftCode: 'S',
    rightCode: 'N',
    leftName: 'Grounded',
    rightName: 'Visionary',
    leftMystic: 'Earthbound',
    rightMystic: 'Astral',
    description: 'Whether you trust tangible craft and sensory truth or hidden patterns and future omens.',
  },
  {
    id: 'TF',
    name: 'Judgment Scale',
    shortName: 'Judgment',
    leftCode: 'T',
    rightCode: 'F',
    leftName: 'Analytical',
    rightName: 'Empathetic',
    leftMystic: 'Alchemist',
    rightMystic: 'Devoted',
    description: 'How you weigh crossroads—by lucid structure and principle or lived heart and resonance.',
  },
  {
    id: 'JP',
    name: 'Structure Rhythm',
    shortName: 'Structure',
    leftCode: 'J',
    rightCode: 'P',
    leftName: 'Structured',
    rightName: 'Flowing',
    leftMystic: 'Architect',
    rightMystic: 'Wanderer',
    description: 'How you move through time—by deliberate ritual and closure or open improvisation.',
  },
  {
    id: 'AO',
    name: 'Temperament Axis',
    shortName: 'Temperament',
    leftCode: 'A',
    rightCode: 'O',
    leftName: 'Assertive',
    rightName: 'Oscillating',
    leftMystic: 'Sovereign',
    rightMystic: 'Tide-Born',
    description: 'Your inner steadiness under uncertainty—anchored certainty versus sensitive, adaptive recalibration.',
  },
  {
    id: 'HC',
    name: 'Resonance Field',
    shortName: 'Resonance',
    leftCode: 'H',
    rightCode: 'C',
    leftName: 'Harmony',
    rightName: 'Calm',
    leftMystic: 'Woven',
    rightMystic: 'Stillwater',
    description: 'How your aura stabilizes a room—through relational attunement (Harmony) or detached serenity (Calm).',
  },
];

// 60 complete, non-placeholder dual-pole questions (10 cycles × 6 axes).
// Negative slider values (-3..-1) lean toward leftCode (E, S, T, J, A, H).
// Positive slider values (+1..+3) lean toward rightCode (I, N, F, P, O, C).
// Quick Oracle uses the first 24 questions (4 per axis); Deep Grimoire uses all 60 (10 per axis).
export const ARCHETYPE_QUESTIONS: ArchetypeQuestion[] = [
  // Cycle 1
  {
    id: 'q01',
    axis: 'EI',
    prompt: 'After an intense week, how does your spirit naturally refill its lantern?',
    leftLabel: 'Gathering with vivid company and lively conversation',
    rightLabel: 'Retreating into uninterrupted silence and personal space',
  },
  {
    id: 'q02',
    axis: 'SN',
    prompt: 'When you walk into an unfamiliar city or temple, what catches your gaze first?',
    leftLabel: 'Carved stone textures, scents, sounds, and practical layout',
    rightLabel: 'The hidden atmosphere, symbolism, and stories it evokes',
  },
  {
    id: 'q03',
    axis: 'TF',
    prompt: 'When a close ally asks for counsel on a difficult choice, what do you offer first?',
    leftLabel: 'A clear breakdown of trade-offs, logic, and likely outcomes',
    rightLabel: 'Warm validation of their feelings and what honors their heart',
  },
  {
    id: 'q04',
    axis: 'JP',
    prompt: 'How do you prefer to approach an upcoming journey or creative project?',
    leftLabel: 'Mapping clear milestones so every step feels settled',
    rightLabel: 'Leaving generous open space to follow spontaneous sparks',
  },
  {
    id: 'q05',
    axis: 'AO',
    prompt: 'Once you commit to a major turning point, what happens inside your mind?',
    leftLabel: 'My resolve locks in swiftly with very little second-guessing',
    rightLabel: 'I continue scanning subtle signals and refining my course',
  },
  {
    id: 'q06',
    axis: 'HC',
    prompt: 'When tension rises inside a room, what instinct guides your presence?',
    leftLabel: 'Bridge the mood actively so everyone feels woven back together',
    rightLabel: 'Hold an unshakable, cool stillness that lets the storm pass',
  },

  // Cycle 2
  {
    id: 'q07',
    axis: 'EI',
    prompt: 'How do your sharpest ideas usually take shape?',
    leftLabel: 'Spoken aloud while bouncing thoughts off other people',
    rightLabel: 'Distilled quietly inside my own mind before sharing a word',
  },
  {
    id: 'q08',
    axis: 'SN',
    prompt: 'Which kind of wisdom feels more trustworthy to build a life upon?',
    leftLabel: 'Proven methods tested through hands-on experience',
    rightLabel: 'Emerging patterns and intuitive leaps toward what could be',
  },
  {
    id: 'q09',
    axis: 'TF',
    prompt: 'In a heated debate, what disturbs your peace more?',
    leftLabel: 'Flawed reasoning or inconsistencies left unchallenged',
    rightLabel: 'Harsh delivery that bruises trust and human dignity',
  },
  {
    id: 'q10',
    axis: 'JP',
    prompt: 'How do you feel when plans change unexpectedly at the last hour?',
    leftLabel: 'Unsettled until I restore a clean, reliable sequence',
    rightLabel: 'Energized by the plot twist and fresh possibilities',
  },
  {
    id: 'q11',
    axis: 'AO',
    prompt: 'When someone questions your craft or judgment, what is your immediate inner echo?',
    leftLabel: 'Steady self-assurance—I filter feedback without losing my center',
    rightLabel: 'Heightened sensitivity—I replay the moment to catch every flaw',
  },
  {
    id: 'q12',
    axis: 'HC',
    prompt: 'What kind of sanctuary restores your deepest sense of rightness?',
    leftLabel: 'A warm circle where voices, care, and mutual understanding flow',
    rightLabel: 'A tranquil expanse where nothing demands emotional labor',
  },

  // Cycle 3
  {
    id: 'q13',
    axis: 'EI',
    prompt: 'At a lantern-lit gathering of strangers, where are you likely found after twenty minutes?',
    leftLabel: 'Circulating comfortably and sparking new introductions',
    rightLabel: 'In one quiet corner having a deep exchange—or observing calmly',
  },
  {
    id: 'q14',
    axis: 'SN',
    prompt: 'When reading a story or oracle verse, what stays with you longest?',
    leftLabel: 'The concrete scenes, exact details, and grounded lessons',
    rightLabel: 'The layered metaphors and unspoken meanings between the lines',
  },
  {
    id: 'q15',
    axis: 'TF',
    prompt: 'When evaluating a tempting opportunity, what tips the final balance?',
    leftLabel: 'Whether the structure, numbers, and strategy hold up cleanly',
    rightLabel: 'Whether it feels deeply aligned with my values and the people involved',
  },
  {
    id: 'q16',
    axis: 'JP',
    prompt: 'How does your everyday workspace or ritual altar usually look?',
    leftLabel: 'Curated, orderly, and returned to its place after use',
    rightLabel: 'A living collage of current inspirations and open threads',
  },
  {
    id: 'q17',
    axis: 'AO',
    prompt: 'How do you experience ambitious goals over long stretches of time?',
    leftLabel: 'Calm, even pacing without much inner turbulence',
    rightLabel: 'Waves of intense inspiration followed by searching self-review',
  },
  {
    id: 'q18',
    axis: 'HC',
    prompt: 'When people describe your calming influence, which phrase fits closest?',
    leftLabel: '“You attune to everyone’s unspoken mood and soften the edges.”',
    rightLabel: '“You stay serene and grounded no matter how loud the noise gets.”',
  },

  // Cycle 4 (End of Quick Oracle — 24 questions, 4 per axis)
  {
    id: 'q19',
    axis: 'EI',
    prompt: 'How quickly do you feel drained by back-to-back social commitments?',
    leftLabel: 'Rarely—shared momentum tends to lift my vitality',
    rightLabel: 'Quickly—I need solo decompression to hear myself think again',
  },
  {
    id: 'q20',
    axis: 'SN',
    prompt: 'When learning a new craft, how do you prefer to begin?',
    leftLabel: 'Follow clear step-by-step demonstrations until the basics are solid',
    rightLabel: 'Grasp the overarching philosophy first, then invent my own path',
  },
  {
    id: 'q21',
    axis: 'TF',
    prompt: 'What gives you deeper satisfaction at the end of a collaborative effort?',
    leftLabel: 'Solving an intricate problem with precision and elegance',
    rightLabel: 'Knowing everyone felt seen, lifted, and genuinely connected',
  },
  {
    id: 'q22',
    axis: 'JP',
    prompt: 'When a deadline sits two weeks away, what rhythm feels most natural to you?',
    leftLabel: 'Finish early in steady increments to enjoy clean closure',
    rightLabel: 'Gather impressions freely and let momentum surge near the peak',
  },
  {
    id: 'q23',
    axis: 'AO',
    prompt: 'Before stepping onto a stage or into a pivotal talk, what fills your chest?',
    leftLabel: 'Quiet confidence that I can handle whatever unfolds',
    rightLabel: 'Electric alertness that pushes me to double-check every detail',
  },
  {
    id: 'q24',
    axis: 'HC',
    prompt: 'When a close bond hits an unspoken rough patch, how do you restore balance?',
    leftLabel: 'Lean in gently to name the feeling and mend the shared rhythm',
    rightLabel: 'Create cool breathing room so clarity returns without friction',
  },

  // Cycle 5 (Deep Grimoire continues — 25..60)
  {
    id: 'q25',
    axis: 'EI',
    prompt: 'When joyful news arrives, what is your first impulse?',
    leftLabel: 'Share the spark immediately with friends or community',
    rightLabel: 'Savor it privately first before choosing one or two confidants',
  },
  {
    id: 'q26',
    axis: 'SN',
    prompt: 'Which conversation keeps you awake past midnight?',
    leftLabel: 'Real-world craft, travel stories, cuisine, and tangible mastery',
    rightLabel: 'Unanswered mysteries, cosmic theories, and future timelines',
  },
  {
    id: 'q27',
    axis: 'TF',
    prompt: 'If fairness and mercy collide in a tough rule call, where do you lean?',
    leftLabel: 'Uphold consistent principles so the system stays just for all',
    rightLabel: 'Weigh the unique human story and offer compassionate exception',
  },
  {
    id: 'q28',
    axis: 'JP',
    prompt: 'How do you treat checklists, calendars, and personal rituals?',
    leftLabel: 'They are sacred anchors that free my mind from clutter',
    rightLabel: 'They are loose compasses I gladly bend when intuition calls',
  },
  {
    id: 'q29',
    axis: 'AO',
    prompt: 'When an unexpected setback strikes, how swiftly does your mood recover?',
    leftLabel: 'Rapidly—I treat setbacks as weather rather than destiny',
    rightLabel: 'Gradually—I absorb the lesson deeply before stepping forward',
  },
  {
    id: 'q30',
    axis: 'HC',
    prompt: 'In a group decision with split opinions, what role do you naturally take?',
    leftLabel: 'Weave a middle path where every voice feels heard and honored',
    rightLabel: 'Stay unruffled and independent, anchoring a quiet center',
  },

  // Cycle 6
  {
    id: 'q31',
    axis: 'EI',
    prompt: 'How do you feel about long stretches of completely solitary weekends?',
    leftLabel: 'Restless after a day—I crave live voices and shared motion',
    rightLabel: 'Restored—unscheduled solitude feels like pure gold',
  },
  {
    id: 'q32',
    axis: 'SN',
    prompt: 'When recalling a cherished memory from years ago, what returns sharpest?',
    leftLabel: 'Exact sights, lighting, flavors, and words spoken verbatim',
    rightLabel: 'The symbolic mood and how it subtly reshaped my trajectory',
  },
  {
    id: 'q33',
    axis: 'TF',
    prompt: 'When giving honest critique to someone you respect, what matters most?',
    leftLabel: 'Clarity and accuracy—kindness means telling the plain truth',
    rightLabel: 'Tenderness and timing—truth lands best when wrapped in care',
  },
  {
    id: 'q34',
    axis: 'JP',
    prompt: 'How do you feel about leaving multiple doors open rather than picking one?',
    leftLabel: 'Draining—making the call brings immediate relief and focus',
    rightLabel: 'Liberating—keeping options alive preserves creative breath',
  },
  {
    id: 'q35',
    axis: 'AO',
    prompt: 'How often do past conversations or tiny imperfections echo in your mind at night?',
    leftLabel: 'Seldom—once the day closes, I release it effortlessly',
    rightLabel: 'Often—my inner observer likes to study every nuance again',
  },
  {
    id: 'q36',
    axis: 'HC',
    prompt: 'What draws people to seek refuge in your presence?',
    leftLabel: 'My warm responsiveness and effortless emotional attunement',
    rightLabel: 'My unhurried poise and quiet, non-reactive steadiness',
  },

  // Cycle 7
  {
    id: 'q37',
    axis: 'EI',
    prompt: 'In a new workplace or spiritual circle, how do you establish your footing?',
    leftLabel: 'Engage early, initiate exchanges, and learn by participating',
    rightLabel: 'Observe the currents quietly before stepping into the center',
  },
  {
    id: 'q38',
    axis: 'SN',
    prompt: 'When solving a stubborn puzzle, what unlocks the answer for you?',
    leftLabel: 'Checking the concrete facts one by one until the flaw shows',
    rightLabel: 'Stepping back until a sudden pattern clicks in my peripheral vision',
  },
  {
    id: 'q39',
    axis: 'TF',
    prompt: 'How do you usually sense when something is “right”?',
    leftLabel: 'Every piece aligns cleanly without contradiction',
    rightLabel: 'An unmistakable quiet resonance settles in my chest',
  },
  {
    id: 'q40',
    axis: 'JP',
    prompt: 'When choosing a restaurant or weekend escape, what sounds better?',
    leftLabel: 'Reserving a trusted favorite so there is zero guesswork',
    rightLabel: 'Wandering until a doorway or scent calls our name',
  },
  {
    id: 'q41',
    axis: 'AO',
    prompt: 'How strongly do shifts in your environment affect your inner emotional tide?',
    leftLabel: 'Lightly—my internal barometer stays steady across climates',
    rightLabel: 'Deeply—I register subtle shifts in energy, tone, and stakes',
  },
  {
    id: 'q42',
    axis: 'HC',
    prompt: 'When setting personal boundaries, which style feels truest to you?',
    leftLabel: 'Gentle diplomacy that preserves warmth and goodwill',
    rightLabel: 'Simple, serene clarity without needing external approval',
  },

  // Cycle 8
  {
    id: 'q43',
    axis: 'EI',
    prompt: 'Which rhythm describes your natural speaking presence?',
    leftLabel: 'Expressive, kinetic, and quick to build conversational sparks',
    rightLabel: 'Measured, deliberate, and comfortable with unhurried pauses',
  },
  {
    id: 'q44',
    axis: 'SN',
    prompt: 'What kind of gift delights you more to receive?',
    leftLabel: 'Something finely crafted that elevates my daily physical rituals',
    rightLabel: 'Something unusual or symbolic that sparks imagination and wonder',
  },
  {
    id: 'q45',
    axis: 'TF',
    prompt: 'When watching a dramatic film or reading history, what grips your attention?',
    leftLabel: 'The strategies, motives, and cause-and-effect architecture',
    rightLabel: 'The unspoken longing, loyalty, and emotional turning points',
  },
  {
    id: 'q46',
    axis: 'JP',
    prompt: 'At the start of a new season, how do you orient yourself?',
    leftLabel: 'Set crisp intentions, tidy loose ends, and build a schedule',
    rightLabel: 'Sense the season’s mood and stay nimble as invitations appear',
  },
  {
    id: 'q47',
    axis: 'AO',
    prompt: 'When comparing yourself to your highest ideal, what fuels you most?',
    leftLabel: 'Calm trust that steady craft naturally compounds over time',
    rightLabel: 'A restless hunger to refine, evolve, and transcend yesterday',
  },
  {
    id: 'q48',
    axis: 'HC',
    prompt: 'How do you prefer to celebrate a shared milestone?',
    leftLabel: 'Bringing everyone into one unified toast of belonging',
    rightLabel: 'Quiet appreciation in a peaceful, unhurried atmosphere',
  },

  // Cycle 9
  {
    id: 'q49',
    axis: 'EI',
    prompt: 'How do you feel when your phone stays silent for an entire afternoon?',
    leftLabel: 'Curious—I soon reach out to check the pulse of my circle',
    rightLabel: 'Relieved—an unbroken quiet horizon feels deeply nourishing',
  },
  {
    id: 'q50',
    axis: 'SN',
    prompt: 'When someone describes a bold new dream, what is your first quiet question?',
    leftLabel: '“What are the real steps, tools, and timeline to make this work?”',
    rightLabel: '“What larger transformation could this unlock five years from now?”',
  },
  {
    id: 'q51',
    axis: 'TF',
    prompt: 'In leadership or stewardship, which quality do you prize above others?',
    leftLabel: 'Lucid judgment, competence, and objective fairness',
    rightLabel: 'Empathy, moral courage, and lifting the human spirit',
  },
  {
    id: 'q52',
    axis: 'JP',
    prompt: 'When juggling three parallel passions, how do you handle them?',
    leftLabel: 'Finish or stabilize one cleanly before opening the next',
    rightLabel: 'Weave between them fluidly as curiosity peaks and shifts',
  },
  {
    id: 'q53',
    axis: 'AO',
    prompt: 'How do you respond to ambiguity when no clear map exists?',
    leftLabel: 'Step forward decisively—clarity arrives through motion',
    rightLabel: 'Pause to weigh every undercurrent until the timing feels ripe',
  },
  {
    id: 'q54',
    axis: 'HC',
    prompt: 'When someone near you is visibly overwhelmed, what do you instinctively offer?',
    leftLabel: 'Attentive comfort and active co-regulation until they breathe easier',
    rightLabel: 'A grounded, silent anchor that lets them steady at their own pace',
  },

  // Cycle 10
  {
    id: 'q55',
    axis: 'EI',
    prompt: 'Where do you feel most unmistakably alive?',
    leftLabel: 'In the electric current of shared laughter, exchange, and action',
    rightLabel: 'In the luminous stillness of deep focus, reflection, or nature',
  },
  {
    id: 'q56',
    axis: 'SN',
    prompt: 'How do you perceive the passage of time in everyday life?',
    leftLabel: 'Anchored vividly in the texture of the present moment',
    rightLabel: 'Suspended between distant horizons, archetypes, and what comes next',
  },
  {
    id: 'q57',
    axis: 'TF',
    prompt: 'When your mind and heart disagree, which voice usually wins the council?',
    leftLabel: 'Clear-eyed reason—feelings shift, but sound logic endures',
    rightLabel: 'Deep inner resonance—logic serves what the soul truly values',
  },
  {
    id: 'q58',
    axis: 'JP',
    prompt: 'What feels more like personal freedom to you?',
    leftLabel: 'Mastering my time with intentional structure and completed promises',
    rightLabel: 'Living unscripted, open to serendipity and sudden inspiration',
  },
  {
    id: 'q59',
    axis: 'AO',
    prompt: 'How does your inner critic speak when a project falls slightly short?',
    leftLabel: 'Briefly and pragmatically—note the lesson and move on cleanly',
    rightLabel: 'Persistently—pushing me to transform imperfection into mastery',
  },
  {
    id: 'q60',
    axis: 'HC',
    prompt: 'What final signature do you hope your presence leaves behind in the world?',
    leftLabel: 'Bridges mended, people united, and hearts woven in harmony',
    rightLabel: 'Deep stillness, clear skies, and calm resilience in turbulent times',
  },
];

interface BaseArchetypeSpec {
  baseCode: BaseTypeCode;
  baseTitle: string;
  spiritAnimal: string;
  totemKey: ArchetypeProfile['totemKey'];
  element: string;
  essenceCore: string;
  strengths: string[];
  shadows: string[];
  growthCore: string;
  communicationCore: string;
  compatibleBases: { base: BaseTypeCode; bondTitle: string; reason: string }[];
  frictions: string[];
  vocations: string[];
  decisionCore: string;
  energyCore: string;
}

const BASE_ARCHETYPES: Record<BaseTypeCode, BaseArchetypeSpec> = {
  INTJ: {
    baseCode: 'INTJ',
    baseTitle: 'The Obsidian Architect',
    spiritAnimal: 'Night Raven',
    totemKey: 'raven',
    element: 'Starlight & Iron',
    essenceCore:
      'You see the hidden scaffolding beneath reality years before others notice the wind shifting. Rather than chasing noise, you distill complex chaos into sovereign blueprints built to outlast trends.',
    strengths: ['Long-horizon strategic foresight', 'Independent systems mastery', 'Quiet intellectual courage', 'Unflinching architectural focus'],
    shadows: ['Over-armoring against vulnerability', 'Impatience with unexamined routines', 'Mistaking precision for emotional safety'],
    growthCore: 'Let trusted allies into the workshop while a vision is still half-formed, discovering that warmth sharpens rather than dilutes brilliance.',
    communicationCore: 'Direct, distilled, and signal-dense. You dislike small talk but come luminously alive when trading ideas about patterns, mastery, and future craft.',
    compatibleBases: [
      { base: 'ENFP', bondTitle: 'Lantern & Compass', reason: 'Their spontaneous spark illuminates possibilities your strategy turns into enduring form.' },
      { base: 'ENTP', bondTitle: 'Twin Alchemists', reason: 'Effortless intellectual sparring that stays curious, sharp, and refreshingly honest.' },
      { base: 'INFJ', bondTitle: 'Silent Observers', reason: 'Deep unspoken intuitive shorthand rooted in shared depth and quiet sanctuary.' },
    ],
    frictions: ['Feeling drained by unstructured social obligation', 'Escalating into cool detachment when misunderstood'],
    vocations: ['Systems Architect & Strategist', 'Independent Researcher or Futurist', 'Creative Director & Worldbuilder', 'Precision Founder or Policy Designer'],
    decisionCore: 'You simulate outcomes three moves ahead, stripping away hype until only the cleanest structural path remains.',
    energyCore: 'Guard uninterrupted deep-work blocks like sacred ground; brief solo twilight walks reset your mental clarity faster than group debriefs.',
  },
  INFJ: {
    baseCode: 'INFJ',
    baseTitle: 'The Starlight Oracle',
    spiritAnimal: 'Silver Owl',
    totemKey: 'owl',
    element: 'Aether & Silver Water',
    essenceCore:
      'You move through the world reading quiet undercurrents—the unspoken grief behind a smile, the turning point hidden inside an ordinary day. Your gift is translating subtle soul-patterns into healing clarity.',
    strengths: ['Uncanny intuitive pattern sight', 'Restorative compassionate presence', 'Quiet devotion to meaningful purpose', 'Poetic synthesis of heart and intellect'],
    shadows: ['Absorbing others’ emotions until depleted', 'Silent withdrawal after unspoken hurt', 'Holding yourself to unreachable inner ideals'],
    growthCore: 'Practice naming small boundaries early in plain language rather than waiting until exhaustion forces a total retreat.',
    communicationCore: 'Layered, attentive, and deeply perceptive. You hear what people mean beneath what they say, turning casual exchanges into rare moments of feeling truly known.',
    compatibleBases: [
      { base: 'ENFP', bondTitle: 'Aurora & Tide', reason: 'Mutual wonder and heart-centered depth where imagination and empathy flow freely.' },
      { base: 'ENTP', bondTitle: 'Mirror & Spark', reason: 'Playful curiosity stretches your perspective while your depth anchors their brilliance.' },
      { base: 'INFP', bondTitle: 'Kindred Lanterns', reason: 'Gentle, poetic recognition of inner worlds without ever needing to perform.' },
    ],
    frictions: ['Carrying invisible resentment when reciprocity feels uneven', 'Over-interpreting neutral tone shifts during stress'],
    vocations: ['Depth Counselor or Narrative Therapist', 'Author, Mythmaker & Editorial Strategist', 'Human-Centered Design Lead', 'Cultural Curator or Spiritual Mentor'],
    decisionCore: 'You weigh every choice by its long-term human ripple, listening for the quiet click where inner truth and outer harmony meet.',
    energyCore: 'Schedule regular emotional rinse rituals—quiet tea, journaling, or moonlight silence—to separate your own feelings from the room’s residue.',
  },
  INTP: {
    baseCode: 'INTP',
    baseTitle: 'The Astral Alchemist',
    spiritAnimal: 'Snow Fox',
    totemKey: 'fox',
    element: 'Mercury & Crisp Air',
    essenceCore:
      'Your mind is a luminous observatory where fixed assumptions are gently dismantled and reassembled into purer truths. You seek first-principles understanding over applause, delighting in elegant connections others miss.',
    strengths: ['First-principles analytical clarity', 'Original conceptual synthesis', 'Non-dogmatic intellectual openness', 'Calm objectivity amid noise'],
    shadows: ['Endless analysis delaying lived action', 'Forgetting to voice warm appreciation aloud', 'Losing track of physical grounding in thought loops'],
    growthCore: 'Release an imperfect prototype into the physical world early—feedback from lived reality refines a theory faster than ten silent revisions.',
    communicationCore: 'Curious, nuanced, and refreshingly unpretentious. You love exploring “what if” frameworks and value precision without social posturing.',
    compatibleBases: [
      { base: 'ENTJ', bondTitle: 'Blueprint & Engine', reason: 'Their decisive momentum turns your sharpest discoveries into tangible impact.' },
      { base: 'ENFJ', bondTitle: 'Mind & Hearth', reason: 'Their relational warmth invites your inner world out while your clarity grounds their vision.' },
      { base: 'INTJ', bondTitle: 'Parallel Observatories', reason: 'High-trust intellectual autonomy where neither has to simplify complex thought.' },
    ],
    frictions: ['Appearing aloof when actually absorbed in problem-solving', 'Resisting rigid schedules or arbitrary authority'],
    vocations: ['Theoretical Technologist or AI Researcher', 'Philosophy, Science & Systems Writer', 'Game Mechanics & Simulation Designer', 'Independent Inventor or Quantitative Analyst'],
    decisionCore: 'You trace every assumption back to its root axiom, choosing the option that stays logically coherent under scrutiny.',
    energyCore: 'Protect open curiosity hours without metric pressure, paired with simple bodily anchors like stretching, cooking, or walking outdoors.',
  },
  INFP: {
    baseCode: 'INFP',
    baseTitle: 'The Moonlit Weaver',
    spiritAnimal: 'White Stag',
    totemKey: 'stag',
    element: 'Twilight Mist & Moss',
    essenceCore:
      'You carry an incorruptible inner compass tuned to authenticity, beauty, and quiet mercy. Even in loud, transactional rooms, you remember what is sacred and weave meaning from fragments others overlook.',
    strengths: ['Fierce fidelity to inner values', 'Evocative artistic & symbolic imagination', 'Gentle non-judgmental empathy', 'Ability to see hidden potential in others'],
    shadows: ['Retreating into fantasy when reality feels harsh', 'Taking impersonal friction deeply to heart', 'Scattered energy when structure feels confining'],
    growthCore: 'Build small, loving daily rhythms—fifteen minutes of steady craft each morning turns tender visions into lasting artifacts.',
    communicationCore: 'Soulful, metaphorical, and quietly sincere. You open fully once trust feels safe, offering rare emotional honesty and poetic perspective.',
    compatibleBases: [
      { base: 'ENFJ', bondTitle: 'Song & Sanctuary', reason: 'Their encouraging presence draws your quiet gifts into the sun with deep care.' },
      { base: 'ENTJ', bondTitle: 'Heart & Crown', reason: 'A magnetic balance where your values humanize their ambition and their focus protects your dreams.' },
      { base: 'INFJ', bondTitle: 'Velvet Constellations', reason: 'Shared reverence for meaning, gentle silence, and heartfelt storytelling.' },
    ],
    frictions: ['Avoiding necessary conflict until inner overwhelm builds', 'Feeling suffocated by overly utilitarian criticism'],
    vocations: ['Visual Artist, Musician or Fiction Author', 'Therapeutic Guide & Expressive Coach', 'Ethical Brand Storyteller', 'Botanical, Craft or Sanctuary Creator'],
    decisionCore: 'You test every road against your deepest integrity—if a path violates your soul’s resonance, no external reward can buy your yes.',
    energyCore: 'Feed your spirit daily with unhurried art, nature textures, and creative play that nobody is grading.',
  },
  ENTJ: {
    baseCode: 'ENTJ',
    baseTitle: 'The Sovereign Commander',
    spiritAnimal: 'Golden Lion',
    totemKey: 'lion',
    element: 'Solar Fire & Bronze',
    essenceCore:
      'You arrive in the world wired to shape destiny rather than wait for permission. Where others see stalemate, you spot leverage, rally capable minds, and forge decisive pathways toward ambitious horizons.',
    strengths: ['Commanding strategic execution', 'Fearless clarity under pressure', 'Natural catalyst for collective momentum', 'High standards paired with decisive action'],
    shadows: ['Steamrolling quieter emotional pacing', 'Equating rest with lost ground', 'Judging vulnerability as structural weakness'],
    growthCore: 'Pause for two quiet breaths before fixing someone’s problem—sometimes listening without optimizing builds deeper loyalty than victory.',
    communicationCore: 'Crisp, magnetic, and galvanizing. You speak with clear conviction and respect partners who meet you eye-to-eye with candor.',
    compatibleBases: [
      { base: 'INTP', bondTitle: 'Crown & Compass', reason: 'Their original first-principles insight feeds your strategic drive with fresh breakthroughs.' },
      { base: 'INFP', bondTitle: 'Forge & Meadow', reason: 'Their deep integrity softens your edges while your decisiveness shields their dreams.' },
      { base: 'ENFP', bondTitle: 'Flame & Wind', reason: 'High-energy vision building where bold ambition meets boundless creative spark.' },
    ],
    frictions: ['Impatience with indecision or circular debate', 'Over-scheduling intimacy into efficiency'],
    vocations: ['Founder, Executive or Venture Architect', 'Transformation Strategist', 'Film Director or Creative Producer', 'High-Stakes Negotiator & Legal Counsel'],
    decisionCore: 'You gather decisive intelligence fast, weigh risk-to-impact cleanly, and commit full force once the threshold is crossed.',
    energyCore: 'Channel intense drive through physical challenge and deliberate off-grid recovery so ambition remains joyful rather than brittle.',
  },
  ENFJ: {
    baseCode: 'ENFJ',
    baseTitle: 'The Dawn Shepherd',
    spiritAnimal: 'Luminous Swan',
    totemKey: 'swan',
    element: 'Morning Gold & Wind',
    essenceCore:
      'You are an architect of human blooming. Instinctively attuned to the highest version of everyone around you, you weave scattered individuals into purposeful circles where courage and belonging thrive.',
    strengths: ['Magnetically inspiring emotional intelligence', 'Gift for drawing out hidden talent', 'Harmonizing vision with lived action', 'Generous relational stewardship'],
    shadows: ['Over-extending to keep everyone uplifted', 'Neglecting your own unspoken hunger for care', 'Feeling responsible for moods you did not cause'],
    growthCore: 'Let yourself be held without hosting the room—receiving care openly teaches your circle how deep trust truly works.',
    communicationCore: 'Radiant, affirming, and resonant. You speak to people’s potential and turn ordinary conversations into moments of renewed courage.',
    compatibleBases: [
      { base: 'INFP', bondTitle: 'Sun & Quiet Spring', reason: 'Deep mutual devotion where your warmth nurtures their luminous inner sanctuary.' },
      { base: 'ISFP', bondTitle: 'Voice & Canvas', reason: 'Their grounded artistry balances your future-focused care with present-moment beauty.' },
      { base: 'INTP', bondTitle: 'Hearth & Observatory', reason: 'Warm human wisdom meeting crystal-clear logic for mutual growth.' },
    ],
    frictions: ['Burnout from silently over-functioning in relationships', 'Feeling deeply bruised by cynical or dismissive feedback'],
    vocations: ['Community Architect & Cultural Leader', 'Educator, Keynote Speaker or Coach', 'People-First Creative Director', 'Diplomacy, Nonprofit & Healing Arts Lead'],
    decisionCore: 'You weigh how each path elevates both collective harmony and long-term human flourishing before rallying action.',
    energyCore: 'Balance outward devotion with protected solo restoration—silence refills the empathy well you pour from so generously.',
  },
  ENTP: {
    baseCode: 'ENTP',
    baseTitle: 'The Lightning Trickster',
    spiritAnimal: 'Crimson Phoenix',
    totemKey: 'phoenix',
    element: 'Storm Spark & Sky',
    essenceCore:
      'You are a catalyst of fresh worlds—nimble, irreverent, and endlessly inventive. Rules look like hypotheses waiting to be upgraded, and your agile mind leaps across disciplines to ignite breakthroughs no one saw coming.',
    strengths: ['Rapid lateral invention & wit', 'Fearless questioning of stale dogma', 'Electrifying brainstorming energy', 'Adaptable resilience through change'],
    shadows: ['Abandoning promising creations at 80% complete', 'Debating playfully when someone needs comfort', 'Restless aversion to repetitive upkeep'],
    growthCore: 'Choose one worthy obsession per season and walk it past the messy middle—finishing multiplies your legend tenfold.',
    communicationCore: 'Quick-silver, playful, and intellectually alive. You bond through spirited banter, unexpected analogies, and shared curiosity.',
    compatibleBases: [
      { base: 'INFJ', bondTitle: 'Lightning & Deep Lake', reason: 'Your sparks illuminate new horizons while their quiet depth gives your ideas soul.' },
      { base: 'INTJ', bondTitle: 'Catalyst & Fortress', reason: 'Razor-sharp synergy where wild invention meets disciplined architecture.' },
      { base: 'ENFP', bondTitle: 'Twin Comets', reason: 'Exhilarating creative chemistry fueled by humor, adventure, and endless discovery.' },
    ],
    frictions: ['Accidental emotional friction when treating sensitive topics as puzzles', 'Feeling caged by micromanagement'],
    vocations: ['Product Innovator & Startup Founder', 'Creative Strategist or Essayist', 'Media Host, Satirist or Concept Designer', 'Cross-Disciplinary R&D Pioneer'],
    decisionCore: 'You test angles rapidly, pivot cleanly when new data appears, and favor paths that expand optionality and leverage.',
    energyCore: 'Alternate bursts of high-stimulation exchange with quiet sensory grounding so your nervous system stays crisp instead of wired.',
  },
  ENFP: {
    baseCode: 'ENFP',
    baseTitle: 'The Aurora Wanderer',
    spiritAnimal: 'Monarch Butterfly',
    totemKey: 'butterfly',
    element: 'Wildfire & Starlight',
    essenceCore:
      'You walk through life carrying contagious wonder. Every doorway holds a story, every stranger carries a hidden constellation, and your gift is awakening tired hearts to joy, courage, and unimagined possibility.',
    strengths: ['Radiant enthusiasm and original vision', 'Authentic emotional warmth across cultures', 'Effortless creative cross-pollination', 'Courageous optimism during transitions'],
    shadows: ['Spreading bright energy across too many quests', 'Avoidance of mundane logistical anchors', 'Sudden quiet dips after over-giving socially'],
    growthCore: 'Pair your boundless inspiration with two gentle anchors—a weekly focus list and a restful evening boundary.',
    communicationCore: 'Vivid, heartfelt, and sparkling with metaphor. You make people feel fascinating and turn small encounters into unforgettable stories.',
    compatibleBases: [
      { base: 'INFJ', bondTitle: 'Comet & Oracle', reason: 'Electric intuitive kinship where wonder and quiet depth mirror each other effortlessly.' },
      { base: 'INTJ', bondTitle: 'Spark & Monolith', reason: 'Their calm focus steadies your creative fire while your warmth expands their world.' },
      { base: 'ENFJ', bondTitle: 'Festival of Lanterns', reason: 'Shared passion for human growth, meaning, and joyous creative collaboration.' },
    ],
    frictions: ['Feeling dimmed by rigid cynicism or routine-bound criticism', 'Over-committing out of genuine excitement'],
    vocations: ['Storyteller, Filmmaker or Brand Visionary', 'Experiential Designer & Community Host', 'Creative Coach or Travel Journalist', 'Cultural Innovator & Music Curator'],
    decisionCore: 'You follow the path that lights up both authenticity and aliveness, trusting intuition to reveal the next stepping stone.',
    energyCore: 'Honor your hidden introvert streak—after radiant social peaks, slip away for unhurried solitude to hear your own heart again.',
  },
  ISTJ: {
    baseCode: 'ISTJ',
    baseTitle: 'The Iron Sentinel',
    spiritAnimal: 'Ancient Tortoise',
    totemKey: 'tortoise',
    element: 'Granite & Deep Earth',
    essenceCore:
      'You are the quiet keystone that keeps sanctuaries standing when storms test everything flashy. Through steadfast memory, honorable craft, and clear-eyed stewardship, you turn promises into bedrock reality.',
    strengths: ['Unbreakable dependability and follow-through', 'Sharp practical memory and craftsmanship', 'Calm composure amid operational chaos', 'Quiet integrity without seeking spotlight'],
    shadows: ['Resisting untested change even when old ways tire', 'Carrying heavy duty silently without asking help', 'Measuring worth solely through usefulness'],
    growthCore: 'Schedule pockets of unmeasured play and curiosity—allowing novelty into safe corners keeps your mastery supple and bright.',
    communicationCore: 'Clear, grounded, and trustworthy. Your words carry real weight because you say only what you genuinely intend to uphold.',
    compatibleBases: [
      { base: 'ESFP', bondTitle: 'Anchor & Sunbeam', reason: 'Their playful presence brings spontaneous warmth while your steadiness builds a safe haven.' },
      { base: 'ESTP', bondTitle: 'Shield & Arrow', reason: 'Mutual respect for action, realism, and straightforward honesty without drama.' },
      { base: 'ISFJ', bondTitle: 'Quiet Hearthkeepers', reason: 'Deep shared devotion to loyalty, peace, and thoughtful care.' },
    ],
    frictions: ['Frustration with broken commitments or vague plans', 'Appearing stern when simply concentrated on getting details right'],
    vocations: ['Operations Architect or Master Craftsperson', 'Financial Steward, Auditor or Legal Specialist', 'Archivist, Engineer or Precision Logistics Lead', 'Institutional Builder & Quality Guardian'],
    decisionCore: 'You consult proven precedent, concrete facts, and long-term sustainability before setting your seal on a commitment.',
    energyCore: 'Preserve tidy environments, predictable restoration hours, and tactile hobbies—woodcraft, gardening, or quiet reading.',
  },
  ISFJ: {
    baseCode: 'ISFJ',
    baseTitle: 'The Hearth Guardian',
    spiritAnimal: 'Forest Doe',
    totemKey: 'doe',
    element: 'Warm Clay & Dew',
    essenceCore:
      'You notice the tiny, sacred details that make life feel inhabitable—the preferred tea, the unspoken fatigue, the cherished anniversary. Your quiet devotion weaves durable warmth around everyone lucky enough to enter your circle.',
    strengths: ['Attentive, practical compassion', 'Steadfast loyalty through every season', 'Refined aesthetic sense for comforting spaces', 'Patient, thorough craftsmanship'],
    shadows: ['Saying yes while quietly running on empty', 'Swallowing personal disappointment to keep peace', 'Underestimating your own quiet leadership'],
    growthCore: 'Treat your own comfort with the same tenderness you lavish on loved ones—an honest “not today” protects genuine love.',
    communicationCore: 'Gentle, considerate, and observant. You remember what matters to people and speak with steady reassurance that lowers defenses.',
    compatibleBases: [
      { base: 'ESFP', bondTitle: 'Hearth & Celebration', reason: 'Their joyful spontaneity lifts your spirit while your steady warmth grounds their orbit.' },
      { base: 'ESTP', bondTitle: 'Meadow & Trailblazer', reason: 'Complementary balance between bold present-moment daring and nurturing stability.' },
      { base: 'ISTJ', bondTitle: 'Twin Lanterns', reason: 'Peaceful, loyal partnership rooted in mutual dependability and calm sanctuary.' },
    ],
    frictions: ['Feeling invisible when quiet sacrifices go unacknowledged', 'Stress during sudden, unexplained upheaval'],
    vocations: ['Healing Arts, Nursing or Wellness Curator', 'Interior Sanctuary & Hospitality Designer', 'Archival Craftsperson or Educator', 'Client Stewardship & Community Care Lead'],
    decisionCore: 'You balance proven practical care with how each choice protects the wellbeing and dignity of the people you love.',
    energyCore: 'Create an unhurried sensory ritual each evening—warm bath, soft light, handwritten gratitude—where nobody needs anything from you.',
  },
  ISTP: {
    baseCode: 'ISTP',
    baseTitle: 'The Shadow Artisan',
    spiritAnimal: 'Obsidian Panther',
    totemKey: 'panther',
    element: 'Tempered Steel & Wind',
    essenceCore:
      'You possess cool, kinetic intelligence—able to read any mechanism, terrain, or crisis in seconds and act with surgical grace. Uninterested in empty ceremony, you master real craft through fearless hands-on experimentation.',
    strengths: ['Razor-calm crisis navigation', 'Tactile mechanical & craft intuition', 'Self-reliant adaptability', 'Minimalist clarity free of melodrama'],
    shadows: ['Slipping away when emotional talks feel heavy', 'Boredom once a puzzle loses technical edge', 'Keeping loved ones guessing about your inner heart'],
    growthCore: 'Offer small, direct verbal check-ins to those you cherish—even two honest sentences build bridges silence cannot.',
    communicationCore: 'Crisp, understated, and subtly wry. You show affection through tangible fixes, shared adventures, and unhurried presence.',
    compatibleBases: [
      { base: 'ESFJ', bondTitle: 'Blade & Hearth', reason: 'Their warm attentiveness brings community while your cool poise steadies every storm.' },
      { base: 'ESTJ', bondTitle: 'Craft & Structure', reason: 'Clean, no-nonsense respect built on competence, action, and straightforward trust.' },
      { base: 'ISFP', bondTitle: 'Silent Travelers', reason: 'Shared appreciation for sensory beauty, freedom, and unspoken companionship.' },
    ],
    frictions: ['Feeling trapped by excessive rules or constant emotional checking', 'Delaying long-term planning until urgency hits'],
    vocations: ['Precision Engineer, Builder or Industrial Designer', 'Cinematographer, Pilot or Field Specialist', 'Cybersecurity & Systems Troubleshooter', 'Master Artisan, Chef or Movement Coach'],
    decisionCore: 'You assess real-time leverage with cool detachment and choose the leanest move that actually works on the ground.',
    energyCore: 'Recharge through solo movement, tinkering with physical tools, and open horizons with zero unnecessary chatter.',
  },
  ISFP: {
    baseCode: 'ISFP',
    baseTitle: 'The Velvet Alchemist',
    spiritAnimal: 'Painted Crane',
    totemKey: 'crane',
    element: 'Petal, Jade & Rain',
    essenceCore:
      'You experience life as living art—attuned to light falling across stone, tone in a voice, and quiet truth in the present moment. Gentle yet fiercely autonomous, you create beauty that speaks straight to the senses.',
    strengths: ['Exquisite aesthetic & sensory attunement', 'Quiet, authentic personal integrity', 'Warm presence without forcing control', 'Spontaneous creative grace'],
    shadows: ['Withdrawing silently rather than voicing hurt', 'Procrastinating on rigid administrative chores', 'Doubting your work when compared to loud peers'],
    growthCore: 'Share your creations before they feel endlessly polished—your quiet eye carries resonance the louder world deeply needs.',
    communicationCore: 'Soft-spoken, genuine, and deeply present. You communicate through gesture, aesthetics, curated gifts, and unhurried shared moments.',
    compatibleBases: [
      { base: 'ENFJ', bondTitle: 'Palette & Dawn', reason: 'Their encouraging voice champions your artistry while your calm presence centers them.' },
      { base: 'ESFJ', bondTitle: 'Garden & Sanctuary', reason: 'Warm sensory harmony grounded in mutual tenderness and everyday beauty.' },
      { base: 'ISTP', bondTitle: 'Quiet Horizons', reason: 'Easy, pressure-free companionship honoring independence and tactile craft.' },
    ],
    frictions: ['Shutting down around aggressive or overly rigid personalities', 'Struggling to articulate unspoken needs under pressure'],
    vocations: ['Fine Artist, Illustrator or Botanical Designer', 'Sound Designer, Perfumer or Culinary Stylist', 'Bodywork & Mindful Movement Guide', 'Independent Craft Studio Founder'],
    decisionCore: 'You listen to immediate inner alignment—choosing what feels honest, alive, and aesthetically true right now.',
    energyCore: 'Immerse daily in nature, music, or hands-on craft where your senses can breathe free of performance metrics.',
  },
  ESTJ: {
    baseCode: 'ESTJ',
    baseTitle: 'The Solar Steward',
    spiritAnimal: 'Crowned Elephant',
    totemKey: 'elephant',
    element: 'Amber Stone & Sun',
    essenceCore:
      'You bring lucid order to ambitious endeavors so communities can actually flourish. Grounded, direct, and honor-bound, you take pride in building structures that deliver real results and protect the people inside them.',
    strengths: ['Decisive organizational mastery', 'Clear accountability and civic honor', 'Energetic follow-through under pressure', 'Practical protection of shared resources'],
    shadows: ['Equating different methods with carelessness', 'Pushing hard when tenderness is needed most', 'Difficulty delegating without hovering'],
    growthCore: 'Leave room for someone else’s unorthodox path—unexpected grace often arrives when control loosens by ten percent.',
    communicationCore: 'Forthright, structured, and reliable. People always know where they stand with you, and your word is a solid bond.',
    compatibleBases: [
      { base: 'ISTP', bondTitle: 'Order & Precision', reason: 'Mutual respect for tangible mastery, calm problem-solving, and zero pretension.' },
      { base: 'ISFP', bondTitle: 'Citadel & Meadow', reason: 'Their gentle artistry invites rest while your reliability creates space for beauty to bloom.' },
      { base: 'INTP', bondTitle: 'Engine & Compass', reason: 'Clear execution paired with original conceptual invention.' },
    ],
    frictions: ['Clashing with chronically late or vague collaborators', 'Underestimating emotional timing during rapid fixes'],
    vocations: ['Operations Director or Civic Leader', 'Architecture, Construction & Enterprise Lead', 'Financial Strategist & Program Steward', 'Hospitality or Institutional Founder'],
    decisionCore: 'You anchor choices in verifiable data, clear responsibilities, and proven standards that hold up in the real world.',
    energyCore: 'Pair structured achievements with outdoor physical vigor and screen-free evenings with loyal friends and family.',
  },
  ESFJ: {
    baseCode: 'ESFJ',
    baseTitle: 'The Lantern Keeper',
    spiritAnimal: 'Golden Stag',
    totemKey: 'stag',
    element: 'Hearthfire & Honey',
    essenceCore:
      'You are the living heartbeat of every table you host. Warm, attentive, and wonderfully practical, you turn ordinary gatherings into cherished traditions where everyone leaves feeling fed, remembered, and held.',
    strengths: ['Generous social orchestration and hospitality', 'Sharp memory for loved ones’ needs', 'Dependable follow-through on shared promises', 'Uplifting, welcoming everyday warmth'],
    shadows: ['Measuring self-worth through universal approval', 'Feeling deeply hurt by casual forgetfulness', 'Over-managing details to keep harmony intact'],
    growthCore: 'Allow a small imperfection or awkward silence to stand unfixed—true belonging survives without constant curation.',
    communicationCore: 'Gracious, engaging, and affirming. You draw quiet guests into the circle effortlessly and celebrate others’ milestones with heart.',
    compatibleBases: [
      { base: 'ISFP', bondTitle: 'Lantern & Blossom', reason: 'Shared warmth and sensory appreciation where care meets quiet artistic soul.' },
      { base: 'ISTP', bondTitle: 'Hearth & Horizon', reason: 'Your relational vitality balances their cool poise into a resilient partnership.' },
      { base: 'ESFP', bondTitle: 'Joyful Circle', reason: 'Effortless celebration, warmth, and lively shared memories.' },
    ],
    frictions: ['Feeling unappreciated when others assume your effort is effortless', 'Tension around abrupt or overly detached tones'],
    vocations: ['Hospitality Curator & Event Architect', 'Healthcare, Education & Community Care', 'Brand Partnerships & People Operations', 'Culinary, Wellness or Family Legacy Builder'],
    decisionCore: 'You weigh how each decision sustains trust, practical comfort, and joyful continuity for your circle.',
    energyCore: 'Balance hosting others with evenings where someone else sets the table and you simply rest without obligations.',
  },
  ESTP: {
    baseCode: 'ESTP',
    baseTitle: 'The Solstice Trailblazer',
    spiritAnimal: 'Peregrine Falcon',
    totemKey: 'falcon',
    element: 'Wild Wind & Flint',
    essenceCore:
      'You thrive at the living edge of the present moment—bold, perceptive, and irresistibly alive. While others hesitate over theory, you read the room in half a heartbeat, seize the opening, and turn momentum into adventure.',
    strengths: ['Lightning-fast situational awareness', 'Magnetic confidence and resourceful daring', 'Hands-on troubleshooting under fire', 'Infectious zest for real-world action'],
    shadows: ['Chasing fresh adrenaline before roots settle', 'Brushing past quiet emotional nuance in haste', 'Restlessness with slow, abstract bureaucracy'],
    growthCore: 'Pause once a week to ask what you want standing five years from now—combining your fearless speed with direction creates legends.',
    communicationCore: 'Lively, candid, and razor-observant. You cut through pretense with humor and turn tense rooms into energetic motion.',
    compatibleBases: [
      { base: 'ISFJ', bondTitle: 'Falcon & Hearth', reason: 'Your boldness invites new horizons while their steady care anchors a warm home base.' },
      { base: 'ISTJ', bondTitle: 'Spark & Keystone', reason: 'Grounded realism and loyal teamwork with zero passive-aggressive fog.' },
      { base: 'ESFP', bondTitle: 'Sun & Surf', reason: 'Vibrant, adventurous camaraderie packed with laughter and lived stories.' },
    ],
    frictions: ['Irritation with over-cautious hesitation', 'Accidentally overwhelming gentler partners with rapid pace'],
    vocations: ['Entrepreneur, Dealmaker or Live Producer', 'Athletic Coach, Expedition or Aviation Lead', 'Emergency Strategist & Crisis Fixer', 'Dynamic Sales, Media & Performance Creator'],
    decisionCore: 'You read live facts on the ground, trust tactical instinct, and adjust swiftly once the wheels are turning.',
    energyCore: 'Keep your body in vibrant motion—sport, travel, tactile craft—and anchor excitement with deep sleep and real recovery.',
  },
  ESFP: {
    baseCode: 'ESFP',
    baseTitle: 'The Sunburst Muse',
    spiritAnimal: 'Silver Dolphin',
    totemKey: 'dolphin',
    element: 'Sunlit Sea & Gold',
    essenceCore:
      'You are pure present-moment radiance—tuned to laughter, color, rhythm, and the generous beauty of being alive right now. You dissolve stiff formality wherever you walk and remind tired souls how to celebrate.',
    strengths: ['Effortless warmth and magnetic charm', 'Vivid sensory artistry and improvisational flair', 'Generous, big-hearted encouragement', 'Ability to turn hardship into shared hope'],
    shadows: ['Sidestepping hard conversations to keep the mood bright', 'Impulse spending of time or energy', 'Hidden sensitivity behind an upbeat smile'],
    growthCore: 'Honor your quiet days without apologizing—you do not owe the world a performance to be deeply loved.',
    communicationCore: 'Expressive, playful, and vividly encouraging. You speak with warmth, humor, and genuine delight in the people right in front of you.',
    compatibleBases: [
      { base: 'ISTJ', bondTitle: 'Sunburst & Anchor', reason: 'Your joyous vitality warms their steady structure while they build safe ground for your dreams.' },
      { base: 'ISFJ', bondTitle: 'Festival & Garden', reason: 'Mutual affection, sensory delight, and deep care for everyday happiness.' },
      { base: 'ESTP', bondTitle: 'Tide & Wind', reason: 'Spontaneous joy, bold shared adventures, and unforced chemistry.' },
    ],
    frictions: ['Feeling deflated by overly rigid schedules or cold critique', 'Putting off long-horizon planning until stress builds'],
    vocations: ['Performer, Stylist or Visual Storyteller', 'Experience Designer & Hospitality Host', 'Wellness, Dance or Creative Community Lead', 'Social Media, Culinary & Lifestyle Creator'],
    decisionCore: 'You follow what brings authentic joy, human warmth, and vivid lived experience to the people around you.',
    energyCore: 'Dance between vibrant social magic and peaceful sunlight naps—your bright aura stays effortless when well rested.',
  },
};

interface ModifierSpec {
  code: ModifierCode;
  title: string;
  totemSuffix: string;
  essenceAdd: string;
  strengthAdd: string;
  shadowAdd: string;
  growthAdd: string;
  communicationAdd: string;
  decisionAdd: string;
  energyAdd: string;
}

const MODIFIER_SPECS: Record<ModifierCode, ModifierSpec> = {
  AH: {
    code: 'AH',
    title: 'Sovereign Harmony',
    totemSuffix: 'Sun-Woven Crest',
    essenceAdd:
      'Your Assertive-Harmony (-AH) resonance pairs calm inner certainty with relational warmth—you hold steady boundaries while effortlessly bringing people into aligned rhythm.',
    strengthAdd: 'Grounded diplomatic leadership under pressure',
    shadowAdd: 'Assuming others recover from friction as swiftly as you do',
    growthAdd: 'Slow your cadence slightly for companions who need extra time to process change.',
    communicationAdd: 'You radiate reassuring confidence that invites candid openness without defensiveness.',
    decisionAdd: 'You move decisively while checking that key allies stay woven into the shared purpose.',
    energyAdd: 'Shared rituals with grounded peers multiply your vitality without draining your core.',
  },
  AC: {
    code: 'AC',
    title: 'Sovereign Stillwater',
    totemSuffix: 'Obsidian Crown',
    essenceAdd:
      'Your Assertive-Calm (-AC) resonance carries rare, unruffled poise—you trust your own compass deeply and remain serene even when every current around you turns turbulent.',
    strengthAdd: 'Unshakable stillwater composure in high-stakes moments',
    shadowAdd: 'Appearing overly self-contained when loved ones hope for visible emotion',
    growthAdd: 'Share a window into your inner warmth aloud so your serenity feels inviting rather than distant.',
    communicationAdd: 'Your measured, non-reactive presence lets difficult truths be spoken without panic.',
    decisionAdd: 'You decide cleanly from an unhurried center, immune to crowd urgency or noise.',
    energyAdd: 'Clear boundaries and quiet autonomy keep your inner reservoir remarkably stable.',
  },
  OH: {
    code: 'OH',
    title: 'Harmonious Tide',
    totemSuffix: 'Moonlit Weaver',
    essenceAdd:
      'Your Oscillating-Harmony (-OH) resonance grants exquisite emotional radar—you sense subtle shifts in people and seasons early, refining your craft to create deep belonging.',
    strengthAdd: 'High-sensitivity attunement and continuous self-refinement',
    shadowAdd: 'Over-replaying minor social cues long after everyone else has moved on',
    growthAdd: 'Anchor yourself in one physical sensation whenever your mind begins scanning for unspoken disapproval.',
    communicationAdd: 'Deeply empathetic and responsive, you notice subtle emotional textures others walk straight past.',
    decisionAdd: 'You weigh nuance thoroughly, honoring both relational harmony and evolving intuition before committing.',
    energyAdd: 'Gentle nervous-system resets—breathwork, music, and warm trusted company—turn sensitivity into superpower.',
  },
  OC: {
    code: 'OC',
    title: 'Reflective Stillness',
    totemSuffix: 'Mist Lantern',
    essenceAdd:
      'Your Oscillating-Calm (-OC) resonance blends rich inner depth with quiet exterior composure—beneath your tranquil surface runs a tireless observer refining truth and artistry.',
    strengthAdd: 'Quiet perfectionism paired with serene external grace',
    shadowAdd: 'Carrying private self-critique silently behind a calm mask',
    growthAdd: 'Let trusted confidants see your questions in progress instead of waiting until every answer feels flawless.',
    communicationAdd: 'Thoughtful, gentle, and unhurried—you choose words with care and protect peaceful space.',
    decisionAdd: 'You reflect deeply in solitude, cross-checking subtleties until quiet certainty settles.',
    energyAdd: 'Uninterrupted quiet sanctuary without external expectations restores your luminous clarity fastest.',
  },
};

export const ALL_BASE_CODES: BaseTypeCode[] = Object.keys(BASE_ARCHETYPES) as BaseTypeCode[];
export const ALL_MODIFIER_CODES: ModifierCode[] = ['AH', 'AC', 'OH', 'OC'];

export function normalizeArchetypeCode(raw: string): string {
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z]/g, '');
  if (cleaned.length === 6) {
    const base = cleaned.slice(0, 4) as BaseTypeCode;
    const mod = cleaned.slice(4, 6) as ModifierCode;
    if (BASE_ARCHETYPES[base] && MODIFIER_SPECS[mod]) {
      return `${base}-${mod}`;
    }
  }
  return 'INFJ-OH';
}

export function resolveArchetypeProfile(codeInput: string): ArchetypeProfile {
  const normalized = normalizeArchetypeCode(codeInput);
  const [baseStr, modStr] = normalized.split('-') as [BaseTypeCode, ModifierCode];
  const base = BASE_ARCHETYPES[baseStr];
  const mod = MODIFIER_SPECS[modStr];

  // Pair compatible codes with complementary cosmic modifiers
  const preferredModMap: Record<ModifierCode, [ModifierCode, ModifierCode, ModifierCode]> = {
    AH: ['OC', 'OH', 'AC'],
    AC: ['OH', 'AH', 'OC'],
    OH: ['AC', 'AH', 'OC'],
    OC: ['AH', 'AC', 'OH'],
  };
  const compatMods = preferredModMap[modStr];

  const topCompatible: CompatibleMatch[] = base.compatibleBases.map((item, idx) => {
    const matchMod = compatMods[idx % compatMods.length];
    const targetBase = BASE_ARCHETYPES[item.base];
    const targetMod = MODIFIER_SPECS[matchMod];
    return {
      code: `${item.base}-${matchMod}`,
      name: `${targetBase.baseTitle} · ${targetMod.title}`,
      bondTitle: item.bondTitle,
      reason: item.reason,
    };
  });

  return {
    code: normalized,
    baseCode: base.baseCode,
    modifierCode: mod.code,
    baseTitle: base.baseTitle,
    modifierTitle: mod.title,
    fullName: `${base.baseTitle} · ${mod.title}`,
    spiritAnimal: `${base.spiritAnimal} · ${mod.totemSuffix}`,
    totemKey: base.totemKey,
    element: base.element,
    essenceSummary: `${base.essenceCore} ${mod.essenceAdd}`,
    coreStrengths: [...base.strengths, mod.strengthAdd],
    shadowTraits: [...base.shadows, mod.shadowAdd],
    shadowReflection: `${base.shadows[0]}. When pressure peaks, ${mod.shadowAdd.toLowerCase()}.`,
    growthPath: `${base.growthCore} ${mod.growthAdd}`,
    communicationAura: `${base.communicationCore} ${mod.communicationAdd}`,
    topCompatible,
    frictionPoints: [...base.frictions, `Under stress, ${mod.shadowAdd.toLowerCase()}.`],
    alignedVocations: base.vocations,
    decisionStyle: `${base.decisionCore} ${mod.decisionAdd}`,
    energyMastery: `${base.energyCore} ${mod.energyAdd}`,
  };
}

export interface ArchetypeCodeSummary {
  code: string;
  baseTitle: string;
  modifierTitle: string;
  fullName: string;
  spiritAnimal: string;
  element: string;
}

export const ALL_64_ARCHETYPES: ArchetypeCodeSummary[] = ALL_BASE_CODES.flatMap((base) =>
  ALL_MODIFIER_CODES.map((mod) => {
    const b = BASE_ARCHETYPES[base];
    const m = MODIFIER_SPECS[mod];
    return {
      code: `${base}-${mod}`,
      baseTitle: b.baseTitle,
      modifierTitle: m.title,
      fullName: `${b.baseTitle} · ${m.title}`,
      spiritAnimal: b.spiritAnimal,
      element: b.element,
    };
  })
);

export const FEATURED_HERO_CODES: string[] = [
  'INFJ-OH',
  'ENTJ-AC',
  'INFP-OC',
  'ENFP-AH',
  'INTJ-AC',
  'ESTP-AH',
];

export function getQuestionsForMode(mode: TestMode): ArchetypeQuestion[] {
  return mode === 'quick' ? ARCHETYPE_QUESTIONS.slice(0, 24) : ARCHETYPE_QUESTIONS;
}

export function scoreArchetypeTest(
  answers: Record<string, number>,
  mode: TestMode
): ArchetypeResult {
  const questions = getQuestionsForMode(mode);

  const axes: AxisScore[] = COSMIC_AXES.map((def) => {
    const axisQs = questions.filter((q) => q.axis === def.id);
    const maxMag = Math.max(1, axisQs.length * 3);
    let rawSum = 0;
    for (const q of axisQs) {
      const val = answers[q.id] ?? 0;
      rawSum += Math.max(-3, Math.min(3, val));
    }
    // rawSum in [-maxMag, +maxMag]. Negative = leftCode, Positive = rightCode.
    const rightRatio = (rawSum + maxMag) / (2 * maxMag);
    let rightPct = Math.round(rightRatio * 100);
    // Avoid dead 50/50 tie by nudging gently toward right pole on exact 0 for deterministic code resolution
    if (rightPct === 50) {
      rightPct = rawSum < 0 ? 49 : 51;
    }
    rightPct = Math.max(8, Math.min(92, rightPct));
    const leftPct = 100 - rightPct;
    const isLeft = leftPct >= rightPct;
    return {
      axis: def.id,
      leftCode: def.leftCode,
      rightCode: def.rightCode,
      leftName: def.leftName,
      rightName: def.rightName,
      leftPct,
      rightPct,
      dominantCode: isLeft ? def.leftCode : def.rightCode,
      dominantName: isLeft ? def.leftName : def.rightName,
      dominantPct: isLeft ? leftPct : rightPct,
    };
  });

  const code = `${axes[0].dominantCode}${axes[1].dominantCode}${axes[2].dominantCode}${axes[3].dominantCode}-${axes[4].dominantCode}${axes[5].dominantCode}`;
  const profile = resolveArchetypeProfile(code);

  return {
    code,
    mode,
    completedAt: new Date().toISOString(),
    axes,
    profile,
  };
}

export function compareArchetypeCodes(rawA: string, rawB: string): CodeComparisonResult {
  const codeA = normalizeArchetypeCode(rawA);
  const codeB = normalizeArchetypeCode(rawB);
  const profileA = resolveArchetypeProfile(codeA);
  const profileB = resolveArchetypeProfile(codeB);

  const lettersA = codeA.replace('-', '').split('');
  const lettersB = codeB.replace('-', '').split('');

  let score = 62;
  const synergies: string[] = [];
  const frictions: string[] = [];

  // Axis 0: E/I — opposites balance nicely (+7), same creates shared social rhythm (+6)
  if (lettersA[0] !== lettersB[0]) {
    score += 7;
    synergies.push('Balanced Energy Current: One draws radiant outward momentum while the other protects deep sanctuary.');
  } else {
    score += 6;
    synergies.push(
      lettersA[0] === 'I'
        ? 'Shared Sanctuary Rhythm: Mutual reverence for quiet solitude and unhurried one-on-one depth.'
        : 'Radiant Momentum: Shared vitality for social exploration, active collaboration, and lively exchange.'
    );
  }

  // Axis 1: S/N — shared perception language is a huge resonance booster (+11)
  if (lettersA[1] === lettersB[1]) {
    score += 11;
    synergies.push(
      lettersA[1] === 'N'
        ? 'Visionary Telepathy: You both read hidden patterns, metaphors, and future timelines instinctively.'
        : 'Grounded Craftsmanship: You both value tangible care, sensory presence, and real-world reliability.'
    );
  } else {
    score += 2;
    frictions.push('Perception Gap: One leaps toward abstract possibilities while the other asks for concrete steps.');
  }

  // Axis 2: T/F — complementary or aligned depending on balance
  if (lettersA[2] === lettersB[2]) {
    score += 7;
    synergies.push(
      lettersA[2] === 'F'
        ? 'Heart-Led Devotion: Deep emotional resonance and shared commitment to human warmth.'
        : 'Lucid Honesty: Refreshingly clear communication without hidden subtext or fragile guesswork.'
    );
  } else {
    score += 5;
    synergies.push('Head & Heart Alchemy: Analytical clarity meets empathetic resonance when both voices feel respected.');
    frictions.push('Decision Friction: In tense crossroads, logic may sound sharp to the heart, or empathy may feel indirect.');
  }

  // Axis 3: J/P — opposites often complement (+6), same aligns cleanly (+5)
  if (lettersA[3] !== lettersB[3]) {
    score += 6;
    synergies.push('Structure Meets Flow: Grounded follow-through stabilizes spontaneous creativity.');
    frictions.push('Pacing Tension: Clarify early which plans are anchored milestones and which stay open to improvisation.');
  } else {
    score += 5;
    synergies.push(
      lettersA[3] === 'J'
        ? 'Aligned Rituals: Mutual satisfaction in kept promises, clear calendars, and calm closure.'
        : 'Open Horizon: Effortless adaptability and shared delight in unplanned detours.'
    );
  }

  // Axis 4: A/O — Sovereign + Tide-Born stabilizes beautifully (+6)
  if (lettersA[4] !== lettersB[4]) {
    score += 6;
    synergies.push('Temperament Anchor: Sovereign steadiness soothes sensitive tides while emotional radar deepens nuance.');
  } else if (lettersA[4] === 'A') {
    score += 5;
    synergies.push('Dual Sovereignty: Low-drama confidence and quick bounce-back after setbacks.');
  } else {
    score += 2;
    frictions.push('Echo Chamber Sensitivity: Both can over-analyze subtle shifts simultaneously—name reassurances plainly.');
  }

  // Axis 5: H/C — Harmony + Calm or shared Harmony
  if (lettersA[5] !== lettersB[5]) {
    score += 5;
    synergies.push('Woven Stillwater: Relational warmth (Harmony) blends with serene poise (Calm) for resilient peace.');
  } else {
    score += 4;
    if (lettersA[5] === 'C') {
      frictions.push('Quiet Distance Risk: Both prize cool calm—remember to voice affection and celebration openly.');
    }
  }

  // Bonus if one appears in the other's top compatible base types
  if (
    profileA.topCompatible.some((m) => m.code.startsWith(profileB.baseCode)) ||
    profileB.topCompatible.some((m) => m.code.startsWith(profileA.baseCode))
  ) {
    score += 4;
  }

  if (codeA === codeB) {
    score = 88;
    frictions.push('Mirror Blind Spot: Sharing all 6 axes means sharing the exact same shadow habits under fatigue.');
  }

  score = Math.max(54, Math.min(98, score));

  if (frictions.length === 0) {
    frictions.push('Comfort Drift: Easy natural flow can turn routine—keep inviting fresh curiosity into shared rituals.');
  }

  const tier =
    score >= 90
      ? 'Celestial Mirror Bond'
      : score >= 82
        ? 'High-Resonance Alchemy'
        : score >= 74
          ? 'Complementary Constellation'
          : 'Growth-Catalyst Pairing';

  const summary = `${profileA.baseTitle} (${codeA}) and ${profileB.baseTitle} (${codeB}) form a ${tier.toLowerCase()} combining ${profileA.element.toLowerCase()} with ${profileB.element.toLowerCase()}.`;

  const ritualAdvice =
    lettersA[1] !== lettersB[1]
      ? 'Bridge worlds by pairing one bold dream conversation with one grounded, hands-on activity each week.'
      : lettersA[2] !== lettersB[2]
        ? 'Before offering solutions, ask gently: “Do you want warm presence first, or strategic clarity?”'
        : 'Protect unhurried check-ins where both archetypes can drop their armor and share what feels most alive.';

  return {
    codeA,
    codeB,
    profileA,
    profileB,
    score,
    tier,
    summary,
    synergies: synergies.slice(0, 3),
    frictions: frictions.slice(0, 3),
    ritualAdvice,
  };
}

export const WORLD_ARCHETYPE_VIEWS: WorldMapViewData[] = [
  {
    id: 'visionary_grounded',
    label: 'Most Visionary vs. Most Grounded',
    leadLabel: 'Visionary (N)',
    counterLabel: 'Grounded (S)',
    subtitle: 'Simulated global archetype resonance across creative capitals and heritage craft corridors.',
    regions: [
      { region: 'Nordic & Baltic Rim', leadPct: 64, counterPct: 36, leadCode: 'INFJ-OC', archetypeNote: 'Reflective design culture & long-horizon stillness' },
      { region: 'Tokyo & Kyoto Corridor', leadPct: 61, counterPct: 39, leadCode: 'INTP-OC', archetypeNote: 'Quiet symbolism blended with intricate mastery' },
      { region: 'Pacific Northwest & Bay', leadPct: 59, counterPct: 41, leadCode: 'INTJ-AC', archetypeNote: 'Futurist systems building & frontier imagination' },
      { region: 'Seoul & Busan Wave', leadPct: 57, counterPct: 43, leadCode: 'ENFP-OH', archetypeNote: 'Rapid cultural synthesis & expressive storytelling' },
      { region: 'Bangkok & Chiang Mai', leadPct: 54, counterPct: 46, leadCode: 'INFP-OH', archetypeNote: 'Temple contemplation woven with tactile hospitality' },
      { region: 'Mediterranean Basin', leadPct: 47, counterPct: 53, leadCode: 'ESFP-AH', archetypeNote: 'Sensory vitality, culinary craft & sunlit presence' },
      { region: 'Alpine & Central Europe', leadPct: 44, counterPct: 56, leadCode: 'ISTJ-AC', archetypeNote: 'Enduring architecture, precision & measured stewardship' },
      { region: 'Andes & Heartlands', leadPct: 41, counterPct: 59, leadCode: 'ISFJ-AH', archetypeNote: 'Ancestral earth craft, lineage & loyal community' },
    ],
  },
  {
    id: 'inward_outward',
    label: 'Most Inward vs. Most Outward',
    leadLabel: 'Inward (I)',
    counterLabel: 'Outward (E)',
    subtitle: 'How sanctuary-seeking contemplation balances with radiant communal energy across regions.',
    regions: [
      { region: 'Kyoto & Hokkaido Sanctuary', leadPct: 68, counterPct: 32, leadCode: 'INFJ-OC', archetypeNote: 'Deep reverence for tranquil space and inner craft' },
      { region: 'Nordic & Arctic North', leadPct: 65, counterPct: 35, leadCode: 'INTJ-AC', archetypeNote: 'Uninterrupted autumn focus and quiet trust' },
      { region: 'Himalayan & Tea Highlands', leadPct: 62, counterPct: 38, leadCode: 'INFP-OC', archetypeNote: 'Contemplative stillness and unhurried reflection' },
      { region: 'Central Europe & Isles', leadPct: 56, counterPct: 44, leadCode: 'ISTP-AC', archetypeNote: 'Measured conversation and self-contained poise' },
      { region: 'Southeast Asian River Cities', leadPct: 48, counterPct: 52, leadCode: 'ENFJ-OH', archetypeNote: 'Warm evening markets paired with temple calm' },
      { region: 'Atlantic & Coastal Americas', leadPct: 44, counterPct: 56, leadCode: 'ENTP-AH', archetypeNote: 'Fast-moving exchange, invention & bold dialogue' },
      { region: 'Iberia & Latin Crossroads', leadPct: 39, counterPct: 61, leadCode: 'ESFJ-AH', archetypeNote: 'Late-night tables, music & radiant communal warmth' },
      { region: 'Caribbean & Sunlit Coasts', leadPct: 36, counterPct: 64, leadCode: 'ESFP-AH', archetypeNote: 'Open-air celebration, rhythm & magnetic connection' },
    ],
  },
];

export const ARCHETYPE_FAQS: ArchetypeFaqItem[] = [
  {
    id: 'faq-64',
    question: 'How does the 64 Mystic Archetype system work?',
    answer:
      'Classical 4-axis frameworks produce 16 core personality blueprints (E/I, S/N, T/F, J/P). Our system adds two cosmic refinement axes—Temperament (Assertive vs. Oscillating) and Resonance (Harmony vs. Calm)—multiplying 16 × 4 into 64 distinct mystic archetypes with sharper psychological and relational nuance.',
  },
  {
    id: 'faq-time',
    question: 'How long does the test take? Should I pick Quick Oracle or Deep Grimoire?',
    answer:
      'Quick Oracle features 24 focused spectrum questions (4 per axis) and takes roughly 3 minutes. Deep Grimoire unfolds all 60 questions (10 per axis) in about 7–8 minutes for higher precision near borderline axes. Both modes score all 6 axes and unlock the full Analyzer Dashboard.',
  },
  {
    id: 'faq-extra-axes',
    question: 'How do the 2 extra cosmic axes (-A/-O and -H/-C) shift my reading?',
    answer:
      'Two people with the same 4-letter core (such as INFJ) can move through stress and relationships very differently. Assertive (A) vs. Oscillating (O) maps how steadily you hold center under uncertainty, while Harmony (H) vs. Calm (C) reveals whether your aura restores peace through relational attunement or detached stillwater.',
  },
  {
    id: 'faq-privacy',
    question: 'Is my reading private and saved locally without creating an account?',
    answer:
      'Yes—everything runs 100% client-side in your browser with zero external API keys and zero login walls. Your latest archetype result is stored automatically in local storage on your device so you can revisit, compare codes, save to your Sanctuary Journal, or export a 9:16 card anytime.',
  },
];
