import { Language, TarotCardData } from '../types';

export type TarotDeckTheme = 'cute' | 'classic' | 'gothic';

export const TAROT_DECK_STORAGE_KEY = 'karmakura_tarot_deck_theme_v1';

export interface TarotDeckThemeMeta {
  id: TarotDeckTheme;
  label: Record<Language, string>;
  shortLabel: Record<Language, string>;
  artDirectionSummary: string;
  stylePromptPrefix: string;
  stylePromptSuffix: string;
}

export const TAROT_DECK_THEMES: Record<TarotDeckTheme, TarotDeckThemeMeta> = {
  cute: {
    id: 'cute',
    label: {
      th: 'น่ารักสดใส',
      ja: 'キュート＆プレイフル',
      ko: '큐트 · 플레이풀',
      zh: '可愛童趣',
      vi: 'Dễ Thương & Vui Tươi',
      hi: 'क्यूट व चंचल',
      es: 'Tierno y Juguetón',
      en: 'Cute & Playful',
    },
    shortLabel: {
      th: 'น่ารัก',
      ja: 'キュート',
      ko: '큐트',
      zh: '可愛',
      vi: 'Dễ Thương',
      hi: 'क्यूट',
      es: 'Tierno',
      en: 'Cute',
    },
    artDirectionSummary:
      'Pastel frame, rounded borders, chibi/kawaii symbolic characters, soft sparkles, clean title banner.',
    stylePromptPrefix:
      'Cute & Playful illustrated tarot card, pastel cream-lavender-peach color palette, rounded ornamental border frame, charming chibi/kawaii symbolic character and cozy storybook props, soft golden sparkles and gentle glow, clean minimalist pastel title banner at bottom',
    stylePromptSuffix:
      'vertical 3:4 tarot card composition, crisp storybook vector-gouache finish, warm whimsical atmosphere, high legibility, no watermark',
  },
  classic: {
    id: 'classic',
    label: {
      th: 'คลาสสิกดั้งเดิม',
      ja: 'クラシック原本',
      ko: '클래식 오리지널',
      zh: '經典原版',
      vi: 'Cổ Điển Nguyên Bản',
      hi: 'क्लासिक मूल',
      es: 'Clásico Original',
      en: 'Classic Original',
    },
    shortLabel: {
      th: 'คลาสสิก',
      ja: 'クラシック',
      ko: '클래식',
      zh: '經典',
      vi: 'Cổ Điển',
      hi: 'क्लासिक',
      es: 'Clásico',
      en: 'Classic',
    },
    artDirectionSummary:
      'Aged parchment border, engraved linework, muted Rider-Waite-inspired symbolism, serif Roman numerals.',
    stylePromptPrefix:
      'Classic Original heritage tarot card, aged warm parchment border, fine hand-engraved woodcut ink linework, muted vintage Rider-Waite-Smith-inspired esoteric symbolism in ochre, indigo, sage, and antique gold, traditional serif Roman numeral cartouche at top',
    stylePromptSuffix:
      'vertical 3:4 tarot card composition, museum-grade antique lithograph print texture, timeless balanced iconography, no modern text artifacts, no watermark',
  },
  gothic: {
    id: 'gothic',
    label: {
      th: 'กอธิก / มรณะ',
      ja: 'ゴシック / デス',
      ko: '고딕 / 데스',
      zh: '哥德／冥影',
      vi: 'Gothic / Huyền Bí',
      hi: 'गॉथिक / मृत्यु',
      es: 'Gótico / Muerte',
      en: 'Gothic / Death',
    },
    shortLabel: {
      th: 'กอธิก',
      ja: 'ゴシック',
      ko: '고딕',
      zh: '哥德',
      vi: 'Gothic',
      hi: 'गॉथिक',
      es: 'Gótico',
      en: 'Gothic',
    },
    artDirectionSummary:
      'Obsidian frame, wrought-iron/skull filigree, moody chiaroscuro lighting, crimson/bone accents.',
    stylePromptPrefix:
      'Gothic / Death dark-baroque tarot card, deep obsidian black frame with intricate wrought-iron and delicate skull filigree corners, dramatic moody chiaroscuro candlelit shadows, aged bone-ivory and deep velvet crimson accents, cathedral gothic arch motif',
    stylePromptSuffix:
      'vertical 3:4 tarot card composition, fine dark etching and oil-paint chiaroscuro, solemn ancient oracle atmosphere, refined gothic serif typography, no watermark',
  },
};

export const TAROT_DECK_ORDER: TarotDeckTheme[] = ['cute', 'classic', 'gothic'];

export function isValidTarotDeckTheme(value: string | null): value is TarotDeckTheme {
  return value === 'cute' || value === 'classic' || value === 'gothic';
}

export function readSavedTarotDeckTheme(): TarotDeckTheme {
  if (typeof window === 'undefined') return 'classic';
  try {
    const saved = window.localStorage.getItem(TAROT_DECK_STORAGE_KEY);
    return isValidTarotDeckTheme(saved) ? saved : 'classic';
  } catch {
    return 'classic';
  }
}

export function saveTarotDeckTheme(deck: TarotDeckTheme): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TAROT_DECK_STORAGE_KEY, deck);
  } catch {
    // ignore storage errors
  }
}

export interface ArcanaManifestDescriptor {
  slug: string;
  arcana: 'major' | 'minor';
  suit?: 'wands' | 'cups' | 'swords' | 'pentacles';
  majorId?: number;
  numeral: string;
  title: string;
  sceneMotif: string;
}

export const MAJOR_ARCANA_MANIFEST: ArcanaManifestDescriptor[] = [
  { slug: '00-the-fool', arcana: 'major', majorId: 0, numeral: '0', title: 'The Fool', sceneMotif: 'carefree traveler poised at a sunlit cliff edge with a small white companion dog, satchel, and white rose' },
  { slug: '01-the-magician', arcana: 'major', majorId: 1, numeral: 'I', title: 'The Magician', sceneMotif: 'robed conjurer beneath a floating infinity lemniscate, raising a wand above an altar holding cup, sword, wand, and pentacle' },
  { slug: '02-the-high-priestess', arcana: 'major', majorId: 2, numeral: 'II', title: 'The High Priestess', sceneMotif: 'serene oracle seated between twin pillars with a crescent moon at her feet, pomegranate veil, and sacred scroll' },
  { slug: '03-the-empress', arcana: 'major', majorId: 3, numeral: 'III', title: 'The Empress', sceneMotif: 'crowned empress with twelve stars in a lush golden wheat field beside a flowing stream and Venus emblem' },
  { slug: '04-the-emperor', arcana: 'major', majorId: 4, numeral: 'IV', title: 'The Emperor', sceneMotif: 'sovereign seated on a carved stone ram throne holding an ankh scepter and golden orb before jagged peaks' },
  { slug: '05-the-hierophant', arcana: 'major', majorId: 5, numeral: 'V', title: 'The Hierophant', sceneMotif: 'wise spiritual teacher between sanctuary columns with crossed sacred keys and triple crown' },
  { slug: '06-the-lovers', arcana: 'major', majorId: 6, numeral: 'VI', title: 'The Lovers', sceneMotif: 'two harmonious figures in a blooming garden beneath a radiant winged celestial figure and sunrays' },
  { slug: '07-the-chariot', arcana: 'major', majorId: 7, numeral: 'VII', title: 'The Chariot', sceneMotif: 'triumphant charioteer under a starry canopy guided by twin contrasting sphinxes advancing from a walled city' },
  { slug: '08-strength', arcana: 'major', majorId: 8, numeral: 'VIII', title: 'Strength', sceneMotif: 'calm figure crowned with an infinity sign gently embracing a noble golden lion in a serene meadow' },
  { slug: '09-the-hermit', arcana: 'major', majorId: 9, numeral: 'IX', title: 'The Hermit', sceneMotif: 'cloaked sage atop a snowy mountain ridge lifting a glowing six-pointed star lantern with a tall wooden staff' },
  { slug: '10-wheel-of-fortune', arcana: 'major', majorId: 10, numeral: 'X', title: 'Wheel of Fortune', sceneMotif: 'ornate turning celestial wheel inscribed with alchemical glyphs suspended in clouds with four corner guardians' },
  { slug: '11-justice', arcana: 'major', majorId: 11, numeral: 'XI', title: 'Justice', sceneMotif: 'crowned arbiter seated between pillars holding an upright double-edged sword and balanced golden scales' },
  { slug: '12-the-hanged-man', arcana: 'major', majorId: 12, numeral: 'XII', title: 'The Hanged Man', sceneMotif: 'peaceful suspended figure hanging inverted from a living tree branch with a luminous golden halo around the head' },
  { slug: '13-death', arcana: 'major', majorId: 13, numeral: 'XIII', title: 'Death', sceneMotif: 'armored skeletal rider on a pale horse bearing a black banner with a five-petaled white mystic rose as the sun rises between distant towers' },
  { slug: '14-temperance', arcana: 'major', majorId: 14, numeral: 'XIV', title: 'Temperance', sceneMotif: 'winged alchemical guardian standing by a calm pool smoothly pouring luminous water between two golden chalices' },
  { slug: '15-the-devil', arcana: 'major', majorId: 15, numeral: 'XV', title: 'The Devil', sceneMotif: 'horned shadow figure perched on a dark pedestal holding a torch above loosely looped chains signifying choice and awakening' },
  { slug: '16-the-tower', arcana: 'major', majorId: 16, numeral: 'XVI', title: 'The Tower', sceneMotif: 'tall stone spire on a rocky crag struck by a brilliant lightning bolt dislodging a gilded crown amid dramatic storm clouds' },
  { slug: '17-the-star', arcana: 'major', majorId: 17, numeral: 'XVII', title: 'The Star', sceneMotif: 'graceful figure kneeling by starlit water pouring two amphorae onto pool and shore beneath one large eight-pointed star and seven smaller stars' },
  { slug: '18-the-moon', arcana: 'major', majorId: 18, numeral: 'XVIII', title: 'The Moon', sceneMotif: 'luminous full moon with crescent profile above a winding moonlit path between twin stone towers, howling wolf, hound, and calm pond' },
  { slug: '19-the-sun', arcana: 'major', majorId: 19, numeral: 'XIX', title: 'The Sun', sceneMotif: 'radiant stylized sun beaming over tall blooming sunflowers, a garden wall, and joyful celebratory figure on a white steed' },
  { slug: '20-judgement', arcana: 'major', majorId: 20, numeral: 'XX', title: 'Judgement', sceneMotif: 'celestial herald blowing a golden trumpet from parting clouds as awakened silhouettes rise with open arms over calm sea' },
  { slug: '21-the-world', arcana: 'major', majorId: 21, numeral: 'XXI', title: 'The World', sceneMotif: 'victorious dancing figure encircled by a tied green laurel wreath holding twin wands framed by four elemental corner emblems' },
];

const MINOR_SUIT_CONFIG: {
  suit: 'wands' | 'cups' | 'swords' | 'pentacles';
  suitTitle: string;
  elementalProp: string;
}[] = [
  { suit: 'wands', suitTitle: 'Wands', elementalProp: 'sprouting wooden fire wands, desert horizon, warm amber embers' },
  { suit: 'cups', suitTitle: 'Cups', elementalProp: 'ornate golden chalices, tranquil lotus waters, gentle silver ripples' },
  { suit: 'swords', suitTitle: 'Swords', elementalProp: 'gleaming silver-steel blades, crisp windswept clouds, clear mountain air' },
  { suit: 'pentacles', suitTitle: 'Pentacles', elementalProp: 'engraved golden star coins, abundant terraced gardens, lush foliage' },
];

const MINOR_RANKS: {
  slugPart: string;
  numeral: string;
  label: string;
  motif: string;
}[] = [
  { slugPart: 'ace', numeral: 'A', label: 'Ace', motif: 'radiant hand emerging from a cloud offering a single glowing suit emblem' },
  { slugPart: '02', numeral: 'II', label: 'Two', motif: 'balanced pair of suit emblems framed at a quiet threshold of choice and outlook' },
  { slugPart: '03', numeral: 'III', label: 'Three', motif: 'three suit emblems arranged in harmonious expansion, craft, and shared vision' },
  { slugPart: '04', numeral: 'IV', label: 'Four', motif: 'four suit emblems creating a sheltered sanctuary of stability and reflection' },
  { slugPart: '05', numeral: 'V', label: 'Five', motif: 'five suit emblems in dynamic tension illustrating growth through challenge' },
  { slugPart: '06', numeral: 'VI', label: 'Six', motif: 'six suit emblems arranged in graceful passage, generosity, and renewal' },
  { slugPart: '07', numeral: 'VII', label: 'Seven', motif: 'seven suit emblems highlighting perseverance, strategy, and quiet courage' },
  { slugPart: '08', numeral: 'VIII', label: 'Eight', motif: 'eight suit emblems expressing swift movement, dedication, and mastery' },
  { slugPart: '09', numeral: 'IX', label: 'Nine', motif: 'nine suit emblems symbolizing culmination, resilience, and personal fulfillment' },
  { slugPart: '10', numeral: 'X', label: 'Ten', motif: 'ten suit emblems completing a full cycle of legacy, hearth, and horizon' },
  { slugPart: 'page', numeral: 'P', label: 'Page', motif: 'curious youthful messenger holding the suit emblem with fresh wonder' },
  { slugPart: 'knight', numeral: 'Kn', label: 'Knight', motif: 'spirited mounted rider advancing with the suit emblem raised high' },
  { slugPart: 'queen', numeral: 'Q', label: 'Queen', motif: 'composed sovereign seated upon an engraved elemental throne holding the suit emblem' },
  { slugPart: 'king', numeral: 'K', label: 'King', motif: 'authoritative ruler seated in mastery commanding the suit emblem and realm' },
];

export const MINOR_ARCANA_MANIFEST: ArcanaManifestDescriptor[] = MINOR_SUIT_CONFIG.flatMap(
  ({ suit, suitTitle, elementalProp }) =>
    MINOR_RANKS.map((rank) => ({
      slug: `${suit}-${rank.slugPart}`,
      arcana: 'minor' as const,
      suit,
      numeral: rank.numeral,
      title: `${rank.label} of ${suitTitle}`,
      sceneMotif: `${rank.motif}; featuring ${elementalProp}`,
    }))
);

export const FULL_78_ARCANA_MANIFEST: ArcanaManifestDescriptor[] = [
  ...MAJOR_ARCANA_MANIFEST,
  ...MINOR_ARCANA_MANIFEST,
];

export interface TarotAssetEntry {
  deck: TarotDeckTheme;
  cardId: string;
  assetPath: string;
  cardBackPath: string;
  descriptor: ArcanaManifestDescriptor;
}

export function getMajorCardSlug(card: TarotCardData): string {
  const found = MAJOR_ARCANA_MANIFEST.find((item) => item.majorId === card.id);
  if (found) return found.slug;
  const fallbackSlug = card.name.en
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${String(card.id).padStart(2, '0')}-${fallbackSlug}`;
}

/**
 * Resolves the canonical manifest asset path for any card in the active deck:
 * `/assets/tarot/{deck}/{card-id}.webp`
 */
export function getTarotAssetManifestEntry(
  deck: TarotDeckTheme,
  card: TarotCardData
): TarotAssetEntry {
  const slug = getMajorCardSlug(card);
  const descriptor =
    MAJOR_ARCANA_MANIFEST.find((item) => item.slug === slug) ?? {
      slug,
      arcana: 'major',
      majorId: card.id,
      numeral: card.numeral,
      title: card.name.en,
      sceneMotif: card.archetype.en,
    };

  return {
    deck,
    cardId: slug,
    assetPath: `/assets/tarot/${deck}/${slug}.webp`,
    cardBackPath: `/assets/tarot/${deck}/card-back.webp`,
    descriptor,
  };
}

export interface TarotPromptItem {
  deck: TarotDeckTheme;
  deckLabel: string;
  arcana: 'major' | 'minor';
  suit?: 'wands' | 'cups' | 'swords' | 'pentacles';
  cardId: string;
  numeral: string;
  title: string;
  outputPath: string;
  prompt: string;
}

export function buildTarotPromptPack(decks: TarotDeckTheme[] = TAROT_DECK_ORDER): TarotPromptItem[] {
  const items: TarotPromptItem[] = [];

  for (const deck of decks) {
    const theme = TAROT_DECK_THEMES[deck];
    for (const card of FULL_78_ARCANA_MANIFEST) {
      const numeralCue =
        deck === 'classic'
          ? `render ONLY serif Roman numeral "${card.numeral}" centered in the top parchment cartouche and leave the bottom engraved title banner completely BLANK with zero text so localized titles can be overlaid dynamically`
          : deck === 'cute'
            ? `render ONLY neat numeral "${card.numeral}" centered inside the top pastel medallion and leave the bottom pastel ribbon title banner completely BLANK with zero text so localized titles can be overlaid dynamically`
            : `render ONLY bone-ivory gothic serif numeral "${card.numeral}" centered inside the top obsidian shield and leave the bottom obsidian-crimson title banner completely BLANK with zero text so localized titles can be overlaid dynamically`;

      items.push({
        deck,
        deckLabel: theme.label.en,
        arcana: card.arcana,
        suit: card.suit,
        cardId: card.slug,
        numeral: card.numeral,
        title: card.title,
        outputPath: `/assets/tarot/${deck}/${card.slug}.webp`,
        prompt: `${theme.stylePromptPrefix}; depicting "${card.title}" (${card.numeral}): ${card.sceneMotif}; ${numeralCue}; ${theme.stylePromptSuffix}.`,
      });
    }
  }

  return items;
}

export function formatPromptPackMarkdown(decks: TarotDeckTheme[] = TAROT_DECK_ORDER): string {
  const items = buildTarotPromptPack(decks);
  const lines: string[] = [
    '# Karmakura Tarot Batch Image-Generation Prompt Pack',
    '',
    `Generated decks: ${decks.map((d) => TAROT_DECK_THEMES[d].label.en).join(', ')} (${items.length} total prompts — 22 Major + 56 Minor Arcana per deck).`,
    '',
  ];

  for (const deck of decks) {
    const theme = TAROT_DECK_THEMES[deck];
    const deckItems = items.filter((item) => item.deck === deck);
    lines.push(`## ${theme.label.en} (\`/assets/tarot/${deck}/{card-id}.webp\`)`);
    lines.push(`**Art Direction:** ${theme.artDirectionSummary}`);
    lines.push('');

    lines.push('### Major Arcana (22)');
    for (const item of deckItems.filter((i) => i.arcana === 'major')) {
      lines.push(`- **${item.numeral} — ${item.title}** (\`${item.outputPath}\`): ${item.prompt}`);
    }
    lines.push('');

    lines.push('### Minor Arcana (56)');
    for (const item of deckItems.filter((i) => i.arcana === 'minor')) {
      lines.push(`- **${item.title}** (\`${item.outputPath}\`): ${item.prompt}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
