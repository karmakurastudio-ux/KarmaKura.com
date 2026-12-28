export type Language = 'th' | 'ja' | 'ko' | 'zh' | 'vi' | 'hi' | 'es' | 'en';

export type PortalId =
  | 'home'
  | 'birthday'
  | 'meridian'
  | 'tarot'
  | 'wisdom'
  | 'dream'
  | 'lottery'
  | 'crystal'
  | 'horoscope'
  | 'ouija'
  | 'archetype'
  | 'holistic'
  | 'community'
  | 'oracle_scanner'
  | 'ghost_mirror'
  | 'threshold_check'
  | 'cleanser_reset'
  | 'sign_ledger'
  | 'private_vault';

export type TextScale = 'standard' | 'comfort' | 'large';

export type LifeTopic = 'family' | 'work' | 'financial' | 'relationship' | 'peace';

export type LocalizedText = Record<Language, string>;

export interface PortalMeta {
  id: PortalId;
  subdomain: string;
  title: LocalizedText;
  shortTitle: LocalizedText;
  tagline: LocalizedText;
  seoTitle: LocalizedText;
  seoDescription: LocalizedText;
  methodNote: LocalizedText;
}

export type GenderOption = 'male' | 'female' | 'other' | 'unspecified';
export type QuestDoor = 'lantern' | 'horizon' | 'hearth' | 'compass' | 'none';
export type QuestPulse = 'quiet_hope' | 'steady_balance' | 'bold_release' | 'deep_bond' | 'none';
export type ElementAffinity = 'fire' | 'water' | 'air' | 'earth' | 'none';

export interface UserProfile {
  signedIn: boolean;
  name: string;
  nickname?: string;
  email: string;
  bio?: string;
  dob: string; // YYYY-MM-DD
  birthTime: string; // HH:mm optional
  avatarId: string;
  preferredLang: Language;
  easyMode: boolean;
  voiceAutoRead: boolean;
  soundFx: boolean;
  deepPasses: number;
  textScale?: TextScale;
  focusTopic?: LifeTopic;
  lastCheckInDate?: string;
  checkInStreak?: number;
  photoURL?: string;
  empowermentCount?: number;
  // Silent personalization & cross-portal resonance fields
  birthYear?: number;
  gender?: GenderOption;
  region?: string;
  personalizationConsent?: boolean;
  questDoor?: QuestDoor;
  questPulse?: QuestPulse;
  resonanceDepth?: number;
  dominantElement?: ElementAffinity;
  lastPortalSymbol?: string;
  customAvatarUrl?: string;
  favoriteTheme?: string;
}

export interface CommunityReply {
  id: string;
  authorName: string;
  authorAvatarId: string;
  isOwn?: boolean;
  body: string;
  createdAt: string;
  hearts: number;
  heartedByMe?: boolean;
  flags: number;
  flaggedByMe?: boolean;
}

export interface CommunityQuestion {
  id: string;
  topic: LifeTopic;
  authorName: string;
  authorAvatarId: string;
  isAnonymous?: boolean;
  isOwn?: boolean;
  title: string;
  body: string;
  attachedCrystal?: string;
  createdAt: string;
  hearts: number;
  heartedByMe?: boolean;
  flags: number;
  flaggedByMe?: boolean;
  hiddenByMe?: boolean;
  replies: CommunityReply[];
}

export interface SavedReading {
  id: string;
  portal: PortalId;
  createdAt: string;
  title: string;
  summary: string;
  hint?: string;
  numbers?: string[];
  isDeep?: boolean;
}

export interface TarotCardData {
  id: number;
  numeral: string;
  element: 'fire' | 'water' | 'air' | 'earth';
  planet: string;
  luckyNumber: string;
  name: LocalizedText;
  archetype: LocalizedText;
  uprightKeywords: LocalizedText;
  reversedKeywords: LocalizedText;
  uprightMeaning: LocalizedText;
  reversedMeaning: LocalizedText;
  actionHint: LocalizedText;
  deepLayer: LocalizedText;
}

export type DreamCategory =
  | 'all'
  | 'water_nature'
  | 'wealth_fortune'
  | 'animals_myth'
  | 'body_mind'
  | 'spirit_temple'
  | 'love_life';

export interface DreamEntry {
  id: string;
  category: Exclude<DreamCategory, 'all'>;
  omen: 'auspicious' | 'transformative' | 'caution';
  title: LocalizedText;
  keywords: string[];
  meaning: LocalizedText;
  gentleSubconscious: LocalizedText;
  hopeReinforcement: LocalizedText;
  practicalAdvice: LocalizedText;
  deepReflection: LocalizedText;
  luckyNumbers: string[];
  symbolType: string;
}

export interface CrystalStone {
  id: string;
  colorHex: string;
  accentHex: string;
  mineral: string;
  chakra: LocalizedText;
  planet: LocalizedText;
  name: LocalizedText;
  essence: LocalizedText;
  coreMessage: LocalizedText;
  hiddenBlock: LocalizedText;
  actionGuidance: LocalizedText;
  deepRitual: LocalizedText;
}

export interface AvatarOption {
  id: string;
  label: LocalizedText;
  category?: 'story' | 'classic';
  inspiration?: LocalizedText;
  imageSrc?: string;
  svgType?: 'moon' | 'sun' | 'naga' | 'tiger';
}
