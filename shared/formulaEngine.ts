/**
 * Deterministic "formula" reading engine (free tier – no AI call, zero neurons).
 *
 * Combines: birthday weekday, Asian zodiac animal + element, Life Path number,
 * Personal Year, a Tarot major-arcana draw (upright / reversed), a dream-symbol pairing,
 * crystal resonance and a wisdom verse. Same inputs on the same UTC day => same reading.
 *
 * Runtime-neutral (no Node / Worker globals) so it can run in the Worker or in the browser.
 */

export interface FormulaInput {
  name?: string;
  /** YYYY-MM-DD */
  dob?: string;
  chamber?: string;
  archetype?: string;
  /** YYYY-MM-DD (UTC) – injected so the function stays pure. */
  today: string;
}

export interface FormulaFacts {
  weekday: string | null;
  zodiac: { animal: string; element: string; polarity: 'Yang' | 'Yin' } | null;
  lifePath: number | null;
  personalYear: number | null;
  tarot: { card: string; orientation: 'upright' | 'reversed' };
  dreamPair: [string, string];
  crystal: string;
  verse: string;
}

export interface FormulaReading {
  text: string;
  facts: FormulaFacts;
}

// ------------------------------------------------------------------ seeding

function fnv1a(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------- tables

const WEEKDAYS: Array<{ day: string; ruler: string; gift: string }> = [
  { day: 'Sunday', ruler: 'the Sun', gift: 'radiance and self-trust' },
  { day: 'Monday', ruler: 'the Moon', gift: 'intuition and tenderness' },
  { day: 'Tuesday', ruler: 'Mars', gift: 'courage and decisive action' },
  { day: 'Wednesday', ruler: 'Mercury', gift: 'clear speech and curiosity' },
  { day: 'Thursday', ruler: 'Jupiter', gift: 'generosity and growth' },
  { day: 'Friday', ruler: 'Venus', gift: 'harmony and devotion' },
  { day: 'Saturday', ruler: 'Saturn', gift: 'patience and lasting structure' },
];

const ANIMALS = [
  'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
  'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig',
];
const ANIMAL_TRAIT: Record<string, string> = {
  Rat: 'resourceful, quick to read a room',
  Ox: 'steady, faithful to what you start',
  Tiger: 'bold, protective, born to lead',
  Rabbit: 'gentle, graceful, a keeper of peace',
  Dragon: 'magnetic, ambitious, larger than the plan',
  Snake: 'perceptive, private, wise beyond your years',
  Horse: 'free-spirited, warm, always moving toward light',
  Goat: 'creative, compassionate, led by feeling',
  Monkey: 'inventive, playful, a solver of puzzles',
  Rooster: 'precise, honest, proud of good craft',
  Dog: 'loyal, just, a guardian of the ones you love',
  Pig: 'generous, sincere, a lover of simple abundance',
};

const ELEMENTS = ['Metal', 'Water', 'Wood', 'Fire', 'Earth'];
const ELEMENT_ADVICE: Record<string, string> = {
  Metal: 'refine and let go of what no longer serves',
  Water: 'flow around obstacles instead of forcing them',
  Wood: 'grow steadily and reach toward the next season',
  Fire: 'share your warmth, but guard your rest',
  Earth: 'ground yourself and tend what is already yours',
};

const LIFE_PATH: Record<number, string> = {
  1: 'a pioneer path of independence and new beginnings',
  2: 'a path of partnership, listening and quiet diplomacy',
  3: 'a path of expression, joy and creative voice',
  4: 'a path of foundations, discipline and honest work',
  5: 'a path of change, freedom and lived experience',
  6: 'a path of care, family and responsible love',
  7: 'a path of inner seeking, study and spiritual depth',
  8: 'a path of authority, abundance and earned power',
  9: 'a path of compassion, completion and service',
  11: 'a master path of illumination and sensitive intuition',
  22: 'a master path of the master builder who makes dreams practical',
  33: 'a master path of the healing teacher who leads through love',
};

const PERSONAL_YEAR: Record<number, string> = {
  1: 'a year to plant seeds and begin boldly',
  2: 'a year to cooperate, wait well and deepen bonds',
  3: 'a year to create, speak and be seen',
  4: 'a year to build routines and strengthen foundations',
  5: 'a year of movement, surprise and necessary change',
  6: 'a year to nurture home, relationships and promises',
  7: 'a year to rest, reflect and study the inner map',
  8: 'a year to harvest effort and handle resources wisely',
  9: 'a year to finish chapters, forgive and release',
  11: 'a year of heightened intuition and signs',
  22: 'a year to turn a long vision into something real',
  33: 'a year to teach and heal through example',
};

const TAROT: Array<{ card: string; up: string; rev: string }> = [
  { card: 'The Fool', up: 'a fresh start taken with trust', rev: 'a leap taken without looking' },
  { card: 'The Magician', up: 'all the tools you need are already in your hands', rev: 'scattered focus or unused talent' },
  { card: 'The High Priestess', up: 'listen to what is not yet spoken', rev: 'ignored intuition and hidden motives' },
  { card: 'The Empress', up: 'abundance, beauty and nurturing growth', rev: 'creative blocks and neglected self-care' },
  { card: 'The Emperor', up: 'structure, boundaries and calm authority', rev: 'rigidity or control that has gone too far' },
  { card: 'The Hierophant', up: 'tradition, mentors and shared wisdom', rev: 'questioning outdated rules' },
  { card: 'The Lovers', up: 'an aligned choice made from the heart', rev: 'indecision or values out of tune' },
  { card: 'The Chariot', up: 'disciplined momentum toward a goal', rev: 'drifting until you take the reins' },
  { card: 'Strength', up: 'gentle courage that tames fear', rev: 'self-doubt asking to be met with kindness' },
  { card: 'The Hermit', up: 'a quiet lantern lighting the next step', rev: 'isolation that has outstayed its purpose' },
  { card: 'Wheel of Fortune', up: 'a turning cycle that favours you', rev: 'a delay that teaches patience' },
  { card: 'Justice', up: 'fairness, truth and clear cause and effect', rev: 'avoiding accountability' },
  { card: 'The Hanged Man', up: 'a pause that gives a new point of view', rev: 'stalling when the answer is already clear' },
  { card: 'Death', up: 'a healthy ending that clears space', rev: 'clinging to what has already changed' },
  { card: 'Temperance', up: 'balance, patience and gentle blending', rev: 'excess, and a need to recalibrate' },
  { card: 'The Devil', up: 'seeing the habits that bind you, so you may choose', rev: 'loosening a chain you once thought was permanent' },
  { card: 'The Tower', up: 'a sudden truth that clears false ground', rev: 'a change you have been resisting' },
  { card: 'The Star', up: 'renewed hope and quiet healing', rev: 'faith that needs small daily tending' },
  { card: 'The Moon', up: 'dreams, intuition and what moves beneath the surface', rev: 'fog lifting and fears losing their shape' },
  { card: 'The Sun', up: 'warmth, success and plain joy', rev: 'joy that is delayed, not denied' },
  { card: 'Judgement', up: 'a calling heard and answered', rev: 'self-criticism standing in the way of renewal' },
  { card: 'The World', up: 'completion and a circle gracefully closed', rev: 'one last loose thread to tie' },
];

const DREAM_SYMBOLS: Array<{ s: string; m: string }> = [
  { s: 'water', m: 'emotion and the flow of feeling' },
  { s: 'flight', m: 'freedom and a wider perspective' },
  { s: 'a house', m: 'the many rooms of the self' },
  { s: 'a bridge', m: 'a transition you are ready to cross' },
  { s: 'a key', m: 'access to something you have been seeking' },
  { s: 'a snake', m: 'transformation and healing wisdom' },
  { s: 'a mountain', m: 'a goal worth climbing slowly' },
  { s: 'a door', m: 'a new opportunity waiting to be opened' },
  { s: 'a forest', m: 'the unknown, and the hidden growth within it' },
  { s: 'a mirror', m: 'self-reflection and honest seeing' },
  { s: 'a lantern', m: 'guidance in uncertain times' },
  { s: 'rain', m: 'cleansing and release' },
];

const CRYSTALS: Array<{ c: string; r: string }> = [
  { c: 'amethyst', r: 'calm, intuition and restful sleep' },
  { c: 'rose quartz', r: 'self-love and an open heart' },
  { c: 'citrine', r: 'confidence and abundance' },
  { c: 'clear quartz', r: 'clarity and amplified intention' },
  { c: 'black tourmaline', r: 'protection and grounding' },
  { c: 'moonstone', r: 'new beginnings and emotional balance' },
  { c: 'lapis lazuli', r: 'honest speech and inner truth' },
  { c: 'green aventurine', r: 'luck and gentle growth' },
  { c: 'carnelian', r: 'motivation and creative fire' },
  { c: 'labradorite', r: 'protection while you transform' },
  { c: 'tiger\u2019s eye', r: 'courage and steady focus' },
  { c: 'selenite', r: 'cleansing and peace' },
];
const ELEMENT_CRYSTAL: Record<string, number[]> = {
  Metal: [3, 6, 11],
  Water: [5, 0, 11],
  Wood: [7, 1, 9],
  Fire: [8, 2, 10],
  Earth: [4, 10, 7],
};

const VERSES = [
  'Water does not debate the stone; it studies every fracture until the passage yields.',
  'Measure twice in silence; haste mistakes the length of a shadow for the height of the tower.',
  'An instrument out of tune does not need louder hands\u2014it needs one string adjusted by a fraction.',
  'What repeats in your days is not misfortune; it is an equation waiting to be read plainly.',
  'Observe where your energy leaks before asking for a larger vessel.',
  'Cut away the ornament that hides the joint; only what bears weight deserves to stay.',
  'The lens reveals nothing until the hand holding it stops trembling.',
  'Every shadow preserves the exact angle of the light you refuse to face.',
  'The question you avoid is already drafting the terms of your next season.',
  'Stillness is not retreat; it is the calibration before the decisive stroke.',
  'Endings rarely destroy what is sound\u2014they only strip away what was already hollow.',
  'Precision is the quietest form of courage.',
];

const CHAMBER_FOCUS: Array<{ re: RegExp; label: string; focus: string }> = [
  { re: /ouija|spirit|board/i, label: 'Spirit Board', focus: 'the planchette traces what your own observation already suspected beneath the noise' },
  { re: /tarot/i, label: 'Tarot', focus: 'the drawn plate isolates the single leverage point in front of you' },
  { re: /dream/i, label: 'Dream', focus: 'night imagery compresses truths your waking habits keep editing out' },
  { re: /love|heart|relat|couple|match/i, label: 'Heart', focus: 'affection endures only where clarity outlasts performance' },
  { re: /career|work|wealth|money|fortune/i, label: 'Path & Craft', focus: 'your craft answers to discipline, proportion, and verifiable work' },
  { re: /health|well|heal|body|meridian/i, label: 'Mortal Clock', focus: 'time is finite currency; spend it where the counterweight is real' },
  { re: /crystal|stone/i, label: 'Mineral Study', focus: 'weight and stillness reveal which thoughts are merely passing friction' },
  { re: /astro|zodiac|star|chart|horoscope/i, label: 'Celestial Chart', focus: 'the sky measures timing and angle rather than excusing inaction' },
  { re: /numer|number|lottery/i, label: 'Cipher', focus: 'numbers expose recurring symmetry, never blind guarantees' },
];

// ------------------------------------------------------------------ helpers

function reduceNumber(n: number): number {
  let v = Math.abs(Math.trunc(n));
  while (v > 9 && v !== 11 && v !== 22 && v !== 33) {
    v = String(v)
      .split('')
      .reduce((a, d) => a + Number(d), 0);
  }
  return v;
}

function parseDob(dob?: string): { y: number; m: number; d: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((dob || '').trim());
  if (!match) return null;
  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (y < 1900 || y > 2200 || date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) {
    return null;
  }
  return { y, m, d };
}

function pick<T>(arr: readonly T[], rnd: () => number): T {
  return arr[Math.min(arr.length - 1, Math.floor(rnd() * arr.length))];
}

// ------------------------------------------------------------------- engine

export function buildFormulaReading(input: FormulaInput): FormulaReading {
  const name = (input.name || '').trim().slice(0, 60);
  const dob = parseDob(input.dob);
  const chamberKey = (input.chamber || 'home').trim().slice(0, 40);
  const focus = CHAMBER_FOCUS.find((c) => c.re.test(chamberKey));
  const rnd = mulberry32(fnv1a(`${name}|${input.dob || ''}|${chamberKey}|${input.today}`));

  let weekday: FormulaFacts['weekday'] = null;
  let zodiac: FormulaFacts['zodiac'] = null;
  let lifePath: number | null = null;
  let personalYear: number | null = null;
  const parts: string[] = [];

  const greeting = name ? `${name}, ` : '';

  if (dob) {
    const w = WEEKDAYS[new Date(Date.UTC(dob.y, dob.m - 1, dob.d)).getUTCDay()];
    weekday = w.day;
    // Solar-year (Li Chun, ~Feb 4) reckoning for the animal and element.
    const zYear = dob.m < 2 || (dob.m === 2 && dob.d < 4) ? dob.y - 1 : dob.y;
    const animal = ANIMALS[(((zYear - 4) % 12) + 12) % 12];
    const element = ELEMENTS[Math.floor((((zYear % 10) + 10) % 10) / 2)];
    const polarity: 'Yang' | 'Yin' = zYear % 2 === 0 ? 'Yang' : 'Yin';
    zodiac = { animal, element, polarity };

    lifePath = reduceNumber(
      String(dob.y).split('').reduce((a, d) => a + Number(d), 0) + reduceNumber(dob.m) + reduceNumber(dob.d)
    );
    const currentYear = Number(input.today.slice(0, 4)) || new Date().getUTCFullYear();
    personalYear = reduceNumber(reduceNumber(dob.m) + reduceNumber(dob.d) + reduceNumber(currentYear));

    parts.push(
      `${greeting}born on a ${w.day}, you carry the signature of ${w.ruler}: ${w.gift}. ` +
        `As a ${polarity} ${element} ${animal} you are ${ANIMAL_TRAIT[animal]}, and your element invites you to ${ELEMENT_ADVICE[element]}. ` +
        `Your Life Path ${lifePath} is ${LIFE_PATH[lifePath]}; this Personal Year ${personalYear} is ${PERSONAL_YEAR[personalYear]}.`
    );
  } else {
    parts.push(
      `${greeting}your birthday has not been shared yet, so this reading draws on today\u2019s energy alone\u2014add it to unlock your weekday, zodiac element, Life Path and Personal Year.`
    );
  }

  const tarotCard = pick(TAROT, rnd);
  const orientation: 'upright' | 'reversed' = rnd() < 0.5 ? 'upright' : 'reversed';
  parts.push(
    `The card drawn for you is ${tarotCard.card}, ${orientation}: ` +
      `${orientation === 'upright' ? tarotCard.up : tarotCard.rev}.`
  );

  const s1 = pick(DREAM_SYMBOLS, rnd);
  let s2 = pick(DREAM_SYMBOLS, rnd);
  if (s2 === s1) s2 = DREAM_SYMBOLS[(DREAM_SYMBOLS.indexOf(s1) + 5) % DREAM_SYMBOLS.length];
  parts.push(
    `In the dream chamber, ${s1.s} (${s1.m}) meets ${s2.s} (${s2.m})\u2014notice where these two appear together in your waking days.`
  );

  const crystalPool = zodiac ? ELEMENT_CRYSTAL[zodiac.element] : CRYSTALS.map((_, i) => i);
  const crystal = CRYSTALS[pick(crystalPool, rnd)];
  parts.push(`Your crystal resonance today is ${crystal.c}, which supports ${crystal.r}.`);

  if (focus) parts.push(`In the ${focus.label} chamber, ${focus.focus}.`);

  const verse = pick(VERSES, rnd);
  parts.push(`Wisdom for the road: \u201C${verse}\u201D`);

  const text = parts.join('\n\n');
  return {
    text: text.charAt(0).toUpperCase() + text.slice(1),
    facts: {
      weekday,
      zodiac,
      lifePath,
      personalYear,
      tarot: { card: tarotCard.card, orientation },
      dreamPair: [s1.s, s2.s],
      crystal: crystal.c,
      verse,
    },
  };
}
