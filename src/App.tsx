import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { BookOpen, Globe, Menu, Settings, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { User } from 'firebase/auth';
import {
  ElementAffinity,
  Language,
  LifeTopic,
  PortalId,
  SavedReading,
  TextScale,
  UserProfile,
} from './types';
import { buildPortalWhisper, detectRegionFromTimezone } from './lib/resonanceEngine';
import { recordAnonymousTrendSignal } from './lib/anonymousTrends';
import { buildLiveOccasionGreeting } from './lib/occasionEngine';
import { PORTAL_THEMES } from './lib/portalTheme';
import { CHAMBER_ATMOSPHERE } from './lib/chamberAtmosphere';
import type { QuestCompletionPayload } from './components/SoulResonanceQuest';
import {
  detectBrowserPreferredLocale,
  detectInitialDisplayLocale,
  detectInitialLanguage,
  detectInitialPortal,
  dismissThaiLocaleSuggestion,
  fetchSuggestedLocaleByIp,
  getLanguageDirection,
  HEADER_LOCALE_OPTIONS,
  PORTAL_ORDER,
  PORTALS,
  shouldSuggestThaiLocale,
  SUPPORTED_LANGUAGES,
  t,
  UI_COPY,
  UiLocaleCode,
  VALID_LANGS,
} from './lib/i18n';
import {
  getCanonicalPortalUrl,
  getPortalHref,
  PORTAL_OG_IMAGES,
} from './lib/seoRoutes';
import { stopSpeaking } from './lib/soundAndVoice';
import {
  clearOnboardingState,
  readOnboardingState,
  saveOnboardingState,
} from './lib/onboardingStore';
import { jungleAudioEngine } from './lib/jungleAudioEngine';
import { clearAllReadingStages, subscribeReadingStage } from './lib/readingStageStore';
import {
  hydrateArchetypeFromCloud,
  subscribeArchetypeSaved,
  subscribeGlobalPortalNavigation,
} from './lib/ecosystemProfileStore';
import {
  cancelGoogleAutoSelect,
  clearCloudReadings,
  deleteCloudReading,
  deriveDisplayNameFromGoogleUser,
  EmpowermentLogEntry,
  isUnauthorizedDomainError,
  loadCloudEmpowermentLogs,
  loadCloudReadings,
  loadCloudUserProfileWithSync,
  mapFirebaseAuthError,
  saveCloudEmpowermentLog,
  saveCloudReading,
  signInWithGooglePopup,
  signOutGoogle,
  startGoogleOneTapAutoSignIn,
  subscribeAuth,
  syncCloudArchetypeState,
  syncCloudUserProfile,
  syncCloudWisdomState,
} from './lib/firebase';
import { AvatarBadge, KarmakuraLogoMark } from './components/BrandVisuals';
import { PortalVisualIcon } from './components/PortalVisualIcon';
import type { Companion3DKind } from './components/SanctuaryCompanion3D';
import { SanctuarySubBar } from './components/SanctuarySubBar';
import {
  LivingBirdKind,
  LivingSanctuaryAnimals,
  mapCompanionIdToLivingAnimal,
} from './components/LivingSanctuaryAnimals';
import { useCompanionSquad } from './lib/companionSquadStore';
import {
  isVerifiedAdminUser,
  subscribeCompanions,
  subscribeGlobalCompanionSettings,
} from './lib/animalFirestore';
import {
  AnimalCompanionRecord,
  CompanionAnchorPosition,
  DEFAULT_GLOBAL_COMPANION_SETTINGS,
  DEFAULT_OPEN_COMPANIONS,
  GlobalCompanionSettings,
} from './types/animalCompanion';
import { SacredTraditionId } from './data/sacredWisdomData';
import { SanctuaryHome } from './portals/SanctuaryHome';
import { StepOnboardingGate } from './components/StepOnboardingGate';
import { TempleLeftSidebar, TempleRightSidebar } from './components/TempleSidebars';
import { ThemeAtmosphereLayer } from './components/ThemeAtmosphereLayer';
import { ThemeAttunedToast } from './components/ThemeAttunedToast';
import { setSanctuaryOverlayOpen, useSanctuaryTheme } from './lib/sanctuaryThemes';
import {
  consumePatronTrial,
  getPatronTrialStatus,
  isFounderAccount,
  isPatronChamber,
  PatronChamberId,
  usePatronAccess,
} from './lib/patronKeyStore';
import { WelcomeVideoOverlay } from './components/WelcomeVideoOverlay';
import {
  GuidedJourneyActionFooter,
  GuidedJourneyProgressBar,
  JourneyTransitionVeil,
} from './components/GuidedJourneyOverlay';
import { IlluminatedReportScroll } from './components/IlluminatedReportScroll';
import {
  getJourneySoundscapeForPortal,
  hasSeenWelcomeVideo,
  JOURNEY_STEPS,
  JourneyBirthdayData,
  JourneyDreamData,
  JourneyLotteryData,
  JourneyMeridianData,
  JourneySessionDossier,
  JourneyStepId,
  JourneyTarotData,
  JourneyWisdomData,
  markWelcomeVideoSeen,
  resolveCompleteDossier,
  ResolvedJourneyDossier,
} from './lib/journeyEngine';

// Lazy-load all secondary portals, modals, drawers, and Three.js modules for instant initial load
const ProfileModal = lazy(() =>
  import('./components/ProfileModal').then((m) => ({ default: m.ProfileModal }))
);
const PassesModal = lazy(() =>
  import('./components/PassesModal').then((m) => ({ default: m.PassesModal }))
);
const DirectMessagesDrawer = lazy(() =>
  import('./components/DirectMessagesDrawer').then((m) => ({ default: m.DirectMessagesDrawer }))
);
const MysticGuideDrawer = lazy(() =>
  import('./components/MysticGuideDrawer').then((m) => ({ default: m.MysticGuideDrawer }))
);
const SettingsDrawer = lazy(() =>
  import('./components/SettingsDrawer').then((m) => ({ default: m.SettingsDrawer }))
);
const BirthdayPortal = lazy(() =>
  import('./portals/BirthdayPortal').then((m) => ({ default: m.BirthdayPortal }))
);
const MeridianPortal = lazy(() =>
  import('./portals/MeridianPortal').then((m) => ({ default: m.MeridianPortal }))
);
const TarotPortal = lazy(() =>
  import('./portals/TarotPortal').then((m) => ({ default: m.TarotPortal }))
);
const SacredWisdomPortal = lazy(() =>
  import('./portals/SacredWisdomPortal').then((m) => ({ default: m.SacredWisdomPortal }))
);
const DreamPortal = lazy(() =>
  import('./portals/DreamPortal').then((m) => ({ default: m.DreamPortal }))
);
const LotteryPortal = lazy(() =>
  import('./portals/LotteryPortal').then((m) => ({ default: m.LotteryPortal }))
);
const CrystalPortal = lazy(() =>
  import('./portals/CrystalPortal').then((m) => ({ default: m.CrystalPortal }))
);
const HoroscopePortal = lazy(() =>
  import('./portals/HoroscopePortal').then((m) => ({ default: m.HoroscopePortal }))
);
const OuijaPortal = lazy(() =>
  import('./portals/OuijaPortal').then((m) => ({ default: m.OuijaPortal }))
);
const ArchetypePortal = lazy(() =>
  import('./portals/ArchetypePortal').then((m) => ({ default: m.ArchetypePortal }))
);
const HolisticReportPortal = lazy(() =>
  import('./portals/HolisticReportPortal').then((m) => ({ default: m.HolisticReportPortal }))
);
const CommunityPortal = lazy(() =>
  import('./portals/CommunityPortal').then((m) => ({ default: m.CommunityPortal }))
);
const SanctuaryCompanion3D = lazy(() =>
  import('./components/SanctuaryCompanion3D').then((m) => ({ default: m.SanctuaryCompanion3D }))
);
const AdminCompanionDrawer = lazy(() =>
  import('./components/AdminCompanionDrawer').then((m) => ({ default: m.AdminCompanionDrawer }))
);
const PatronKeyGate = lazy(() =>
  import('./components/PatronKeyGate').then((m) => ({ default: m.PatronKeyGate }))
);
const OracleScannerPortal = lazy(() =>
  import('./portals/OracleScannerPortal').then((m) => ({ default: m.OracleScannerPortal }))
);
const GhostMirrorPortal = lazy(() =>
  import('./portals/GhostMirrorPortal').then((m) => ({ default: m.GhostMirrorPortal }))
);
const ThresholdCheckPortal = lazy(() =>
  import('./portals/ThresholdCheckPortal').then((m) => ({ default: m.ThresholdCheckPortal }))
);
const CleanserResetPortal = lazy(() =>
  import('./portals/CleanserResetPortal').then((m) => ({ default: m.CleanserResetPortal }))
);
const SignLedgerPortal = lazy(() =>
  import('./portals/SignLedgerPortal').then((m) => ({ default: m.SignLedgerPortal }))
);
const PrivateVaultPortal = lazy(() =>
  import('./portals/PrivateVaultPortal').then((m) => ({ default: m.PrivateVaultPortal }))
);

const STORAGE_PROFILE_KEY = 'karmakura_profile_v1';
const STORAGE_HISTORY_KEY = 'karmakura_history_v1';
const STORAGE_EMPOWERMENT_KEY = 'karmakura_empowerment_v1';
const STORAGE_THEME_KEY = 'karmakura_theme_v1';
const STORAGE_COMPANION_KEY = 'karmakura_companion_3d_v1';
const STORAGE_BIRD_KEY = 'karmakura_tab_bird_v1';
const STORAGE_ONBOARDED_KEY = 'karmakura_onboarded_v1';
const STORAGE_SPELL_PUFF_KEY = 'karmakura_spell_puff_sfx_v1';
const STORAGE_REDUCED_MOTION_KEY = 'karmakura_reduced_motion_v1';

const OG_LOCALE_MAP: Record<Language, string> = {
  th: 'th_TH',
  ja: 'ja_JP',
  ko: 'ko_KR',
  zh: 'zh_TW',
  vi: 'vi_VN',
  hi: 'hi_IN',
  es: 'es_ES',
  en: 'en_US',
};

const DEFAULT_PROFILE: UserProfile = {
  signedIn: false,
  name: '',
  nickname: '',
  email: '',
  photoURL: '',
  bio: '',
  dob: '',
  birthTime: '',
  avatarId: 'moon_empress',
  preferredLang: 'en',
  easyMode: true,
  voiceAutoRead: false,
  soundFx: false,
  deepPasses: 2,
  textScale: 'standard',
  focusTopic: 'peace',
  lastCheckInDate: '',
  checkInStreak: 0,
  empowermentCount: 0,
  gender: 'unspecified',
  region: '',
  personalizationConsent: true,
  questDoor: 'none',
  questPulse: 'none',
  resonanceDepth: 0,
  dominantElement: 'none',
  lastPortalSymbol: '',
};

/**
 * Scrubs any stale/invalid auth session flags from localStorage BEFORE state
 * resets so subsequent renders or reloads never re-read a bad session.
 */
function clearStaleLocalAuthState(): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(STORAGE_PROFILE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    if (parsed.signedIn || parsed.email || parsed.photoURL) {
      window.localStorage.setItem(
        STORAGE_PROFILE_KEY,
        JSON.stringify({
          ...parsed,
          signedIn: false,
          email: '',
          photoURL: '',
        })
      );
    }
  } catch {
    try {
      window.localStorage.removeItem(STORAGE_PROFILE_KEY);
    } catch {
      // ignore
    }
  }
}

function isAuthRouteOrErrorCallback(): boolean {
  if (typeof window === 'undefined') return false;
  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/api/auth') || path === '/login' || path.startsWith('/auth/')) {
    return true;
  }
  try {
    return new URLSearchParams(window.location.search).has('auth_error');
  } catch {
    return false;
  }
}

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
) {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

const PortalLoadingFallback: React.FC = () => (
  <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#8A6D3B] dark:text-[#D4AF6A]">
    <span className="w-7 h-7 rounded-full border-2 border-[#D4AF6A]/30 border-t-[#D4AF6A] animate-spin" />
  </div>
);

export function App() {
  const [portal, setPortal] = useState<PortalId>(() => detectInitialPortal());
  const [displayLocale, setDisplayLocale] = useState<UiLocaleCode>(() =>
    detectInitialDisplayLocale()
  );
  const [suggestedLocale, setSuggestedLocale] = useState<UiLocaleCode | null>(() =>
    detectBrowserPreferredLocale()
  );
  const [lang, setLang] = useState<Language>(() => detectInitialLanguage());
  const { effectiveTheme } = useSanctuaryTheme();
  const isLightTheme = effectiveTheme.isLight;
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('karmakura_theme_v2');
    if (saved === 'light') return false;
    return true;
  });

  const [spellPuffEnabled, setSpellPuffEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem(STORAGE_SPELL_PUFF_KEY) !== 'off';
    } catch {
      return true;
    }
  });

  const [reducedMotion, setReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(STORAGE_REDUCED_MOTION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [showThaiSuggest, setShowThaiSuggest] = useState<boolean>(() => shouldSuggestThaiLocale());

  const [profile, setProfile] = useState<UserProfile>(() => {
    if (typeof window === 'undefined') return DEFAULT_PROFILE;
    const onboarded = readOnboardingState();
    try {
      const raw = window.localStorage.getItem(STORAGE_PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        // Never trust localStorage signedIn before live auth verification resolves.
        return {
          ...DEFAULT_PROFILE,
          ...parsed,
          signedIn: false,
          email: '',
          photoURL: '',
          name: parsed.name || onboarded.name || '',
          nickname: parsed.nickname || onboarded.name || '',
          dob: parsed.dob || onboarded.dob || '',
          gender: parsed.gender || onboarded.gender || 'unspecified',
          region: parsed.region || '',
          voiceAutoRead: false,
        };
      }
    } catch {
      // ignore
    }
    if (onboarded.dob) {
      return {
        ...DEFAULT_PROFILE,
        signedIn: false,
        name: onboarded.name || '',
        nickname: onboarded.name || '',
        dob: onboarded.dob,
        gender: onboarded.gender,
        region: '',
        voiceAutoRead: false,
      };
    }
    return DEFAULT_PROFILE;
  });

  const [history, setHistory] = useState<SavedReading[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_HISTORY_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  });

  const [empowermentLogs, setEmpowermentLogs] = useState<EmpowermentLogEntry[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_EMPOWERMENT_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return [];
  });

  const [companion, setCompanion] = useState<Companion3DKind>(() => {
    if (typeof window === 'undefined') return 'golden';
    try {
      const saved = window.localStorage.getItem(STORAGE_COMPANION_KEY) as Companion3DKind | null;
      if (saved === 'none') return 'none';
      if (saved) return saved;
    } catch {
      // ignore
    }
    return 'golden';
  });

  const { squad: companionSquad } = useCompanionSquad();
  const [birdKind, setBirdKind] = useState<LivingBirdKind>(() => {
    if (typeof window === 'undefined') return 'raven';
    try {
      const saved = window.localStorage.getItem(STORAGE_BIRD_KEY) as LivingBirdKind | null;
      if (
        saved === 'raven' ||
        saved === 'crow' ||
        saved === 'owl' ||
        saved === 'robin' ||
        saved === 'mystic_bird' ||
        saved === 'none'
      ) {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'raven';
  });

  const [hasVisitorCompanionOverride, setHasVisitorCompanionOverride] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return Boolean(window.localStorage.getItem(STORAGE_COMPANION_KEY));
    } catch {
      return false;
    }
  });

  const [allCompanions, setAllCompanions] = useState<AnimalCompanionRecord[]>(
    DEFAULT_OPEN_COMPANIONS
  );
  const [globalCompanionSettings, setGlobalCompanionSettings] = useState<GlobalCompanionSettings>(
    DEFAULT_GLOBAL_COMPANION_SETTINGS
  );
  const [companionPositionOverride] = useState<CompanionAnchorPosition | null>(null);
  const [reducedMotionOverride] = useState(false);
  const [adminStudioOpen, setAdminStudioOpen] = useState(false);

  const [onboardingComplete, setOnboardingComplete] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    // If returning from a failed auth callback, land straight on Guest Sanctuary instead of a gate.
    if (isAuthRouteOrErrorCallback()) return true;
    return readOnboardingState().completed;
  });
  const [showFirstVisit, setShowFirstVisit] = useState<boolean>(false);
  const [justLoggedIn, setJustLoggedIn] = useState(false);

  // Welcome Video Overlay is opt-in replay only (never ambushes first visit before onboarding)
  const [welcomeVideoOpen, setWelcomeVideoOpen] = useState<boolean>(false);
  const [journeyActive, setJourneyActive] = useState<boolean>(false);
  const [journeyDossier, setJourneyDossier] = useState<JourneySessionDossier>({});
  const [journeyCompletedSteps, setJourneyCompletedSteps] = useState<
    Partial<Record<JourneyStepId, boolean>>
  >({});
  const [journeyTransitionKey, setJourneyTransitionKey] = useState<number>(0);
  const [destinyScrollOpen, setDestinyScrollOpen] = useState<boolean>(false);
  const [resolvedScrollDossier, setResolvedScrollDossier] = useState<ResolvedJourneyDossier | null>(
    null
  );

  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [isAuthResolved, setIsAuthResolved] = useState(false);
  const authInitGuardRef = useRef(false);
  const oneTapGuardRef = useRef(false);
  const workerSessionGuardRef = useRef(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [dmOpen, setDmOpen] = useState(false);
  const [hasUnreadDm, setHasUnreadDm] = useState(true);
  const [guideOpen, setGuideOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeTrialChambers, setActiveTrialChambers] = useState<Partial<Record<PatronChamberId, boolean>>>({});
  const { status: patronStatus } = usePatronAccess(googleUser?.email || profile.email);
  const isFounder = isFounderAccount(googleUser?.email || profile.email, googleUser?.uid);
  const patronUnlocked = Boolean(patronStatus.unlocked || isFounder);
  const [settingsInitialSection, setSettingsInitialSection] = useState<'profile' | 'voice' | 'sanctuary'>('profile');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [langMenuPos, setLangMenuPos] = useState<{ top: number; right: number }>({ top: 64, right: 16 });
  const [oracleSearch, setOracleSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchMenuPos, setSearchMenuPos] = useState<{ top: number; left: number; width: number }>({ top: 64, left: 0, width: 360 });
  const centerScrollRef = useRef<HTMLElement | null>(null);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const langPortalRef = useRef<HTMLDivElement | null>(null);
  const searchBoxRef = useRef<HTMLDivElement | null>(null);
  const searchPortalRef = useRef<HTMLDivElement | null>(null);
  const [preferCustomAvatar, setPreferCustomAvatar] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem('karmakura_prefer_custom_avatar_v1') === 'true';
    } catch {
      return false;
    }
  });
  const [headerAvatarImgFailed, setHeaderAvatarImgFailed] = useState(false);
  const effectiveGooglePhoto = googleUser?.photoURL || profile.photoURL || '';

  useEffect(() => {
    setHeaderAvatarImgFailed(false);
  }, [effectiveGooglePhoto]);

  const updatePreferCustomAvatar = useCallback((prefer: boolean) => {
    setPreferCustomAvatar(prefer);
    try {
      window.localStorage.setItem('karmakura_prefer_custom_avatar_v1', String(prefer));
    } catch {
      // ignore
    }
  }, []);

  const [focusReadingMode] = useState(false);
  const [cosmeticGoldenCollar] = useState(false);
  const [cosmeticFireflyGlow] = useState(false);
  const [activeWisdomTradition, setActiveWisdomTradition] = useState<SacredTraditionId>('monk');
  const [cloudWisdomStreak, setCloudWisdomStreak] = useState<{ count: number; lastDate: string } | null>(null);
  const [cloudWisdomBookmarks, setCloudWisdomBookmarks] = useState<string[] | null>(null);

  const [seededLotteryNumbers, setSeededLotteryNumbers] = useState<string[]>([]);
  const [crystalSituationTopic, setCrystalSituationTopic] = useState<LifeTopic | null>(null);
  const [communityDraft, setCommunityDraft] = useState<{ topic: LifeTopic; crystal?: string } | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileModalInitialTab, setProfileModalInitialTab] = useState<'account' | 'journal'>('account');
  const [readingStageActive, setReadingStageActive] = useState(false);

  const openProfileTab = useCallback((tab: 'account' | 'journal' = 'account') => {
    setProfileModalInitialTab(tab);
    setProfileModalOpen(true);
  }, []);

  useEffect(() => {
    return subscribeReadingStage(setReadingStageActive);
  }, []);
  const [passesModalOpen, setPassesModalOpen] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  const profileRef = useRef(profile);
  profileRef.current = profile;

  useEffect(() => {
    const anyOverlay = Boolean(
      profileModalOpen ||
        passesModalOpen ||
        dmOpen ||
        guideOpen ||
        settingsOpen ||
        adminStudioOpen ||
        welcomeVideoOpen ||
        destinyScrollOpen ||
        mobileNavOpen ||
        langMenuOpen ||
        searchFocused
    );
    setSanctuaryOverlayOpen('app-overlays', anyOverlay);
    return () => setSanctuaryOverlayOpen('app-overlays', false);
  }, [
    profileModalOpen,
    passesModalOpen,
    dmOpen,
    guideOpen,
    settingsOpen,
    adminStudioOpen,
    welcomeVideoOpen,
    destinyScrollOpen,
    mobileNavOpen,
    langMenuOpen,
    searchFocused,
  ]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const isAdmin = isVerifiedAdminUser(googleUser);

  useEffect(() => {
    const unsubCompanions = subscribeCompanions(setAllCompanions, isAdmin);
    const unsubSettings = subscribeGlobalCompanionSettings((settings) => {
      setGlobalCompanionSettings(settings);
      if (!hasVisitorCompanionOverride) {
        setCompanion(settings.enabledByDefault ? settings.activeCompanionId : 'none');
      }
    });
    return () => {
      unsubCompanions();
      unsubSettings();
    };
  }, [isAdmin, hasVisitorCompanionOverride]);

  const publishedCompanions = useMemo(
    () => allCompanions.filter((c) => c.published),
    [allCompanions]
  );

  // Only load the heavy Three.js viewer when an admin-uploaded custom .glb file is explicitly selected
  const customUploadedRecord = useMemo(() => {
    if (companion === 'none') return null;
    return (
      publishedCompanions.find(
        (c) => c.id === companion && Boolean(c.localFileName)
      ) || null
    );
  }, [companion, publishedCompanions]);

  const activeLivingAnimal = useMemo(
    () => mapCompanionIdToLivingAnimal(companion),
    [companion]
  );

  const handleVisitorSelectCompanion = useCallback((next: Companion3DKind) => {
    setHasVisitorCompanionOverride(true);
    setCompanion(next);
    try {
      window.localStorage.setItem(STORAGE_COMPANION_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const handleSelectBird = useCallback((next: LivingBirdKind) => {
    setBirdKind(next);
    try {
      window.localStorage.setItem(STORAGE_BIRD_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const copy = UI_COPY[lang];
  const currentMeta = PORTALS[portal];
  const activeLanguageInfo =
    HEADER_LOCALE_OPTIONS.find((item) => item.code === displayLocale) ||
    HEADER_LOCALE_OPTIONS[HEADER_LOCALE_OPTIONS.length - 1];
  const occasion = useMemo(
    () => buildLiveOccasionGreeting(now, lang, profile),
    [now, lang, profile]
  );

  useEffect(() => {
    if (!langMenuOpen && !searchFocused) return;
    const syncPositions = () => {
      if (langMenuOpen && langMenuRef.current) {
        const rect = langMenuRef.current.getBoundingClientRect();
        setLangMenuPos({
          top: rect.bottom + 8,
          right: Math.max(8, window.innerWidth - rect.right),
        });
      }
      if (searchFocused && searchBoxRef.current) {
        const rect = searchBoxRef.current.getBoundingClientRect();
        setSearchMenuPos({
          top: rect.bottom + 8,
          left: Math.max(8, rect.left),
          width: Math.min(rect.width, window.innerWidth - 16),
        });
      }
    };
    syncPositions();
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        langMenuRef.current &&
        !langMenuRef.current.contains(target) &&
        (!langPortalRef.current || !langPortalRef.current.contains(target))
      ) {
        setLangMenuOpen(false);
      }
      if (
        searchBoxRef.current &&
        !searchBoxRef.current.contains(target) &&
        (!searchPortalRef.current || !searchPortalRef.current.contains(target))
      ) {
        setSearchFocused(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        setSearchFocused(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    window.addEventListener('resize', syncPositions);
    window.addEventListener('scroll', syncPositions, true);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
      window.removeEventListener('resize', syncPositions);
      window.removeEventListener('scroll', syncPositions, true);
    };
  }, [langMenuOpen, searchFocused]);

  const matchingChambers = useMemo(() => {
    const q = oracleSearch.trim().toLowerCase();
    if (!q) return PORTAL_ORDER.slice(0, 6);
    return PORTAL_ORDER.filter((id) => {
      const meta = PORTALS[id];
      return (
        id.includes(q) ||
        meta.shortTitle[lang].toLowerCase().includes(q) ||
        meta.title[lang].toLowerCase().includes(q) ||
        meta.shortTitle.en.toLowerCase().includes(q) ||
        meta.tagline[lang].toLowerCase().includes(q)
      );
    });
  }, [oracleSearch, lang]);

  // One-time session hydration with terminal resolution and zero automatic redirects/retries.
  useEffect(() => {
    if (authInitGuardRef.current) return;

    let active = true;

    // Exclude login/auth callback or ?auth_error= pages from any auto-login logic;
    // scrub stale localStorage BEFORE state updates and land cleanly in Guest Sanctuary.
    if (typeof window !== 'undefined' && isAuthRouteOrErrorCallback()) {
      authInitGuardRef.current = true;
      clearStaleLocalAuthState();
      cancelGoogleAutoSelect();
      try {
        const url = new URL(window.location.href);
        if (url.searchParams.has('auth_error')) {
          url.searchParams.delete('auth_error');
          const cleanUrl = `${url.pathname}${url.search}${url.hash}`;
          window.history.replaceState(window.history.state, '', cleanUrl || '/');
        }
      } catch {
        // ignore URL cleanup errors
      }
      setGoogleUser(null);
      setProfile((prev) =>
        prev.signedIn || prev.email || prev.photoURL
          ? { ...prev, signedIn: false, email: '', photoURL: '' }
          : prev
      );
      setOnboardingComplete(true);
      setIsAuthResolved(true);
      return;
    }

    // Hard timeout guarantees terminal Guest resolution even if Auth SDK stalls offline.
    const resolveTimer = window.setTimeout(() => {
      if (active) {
        authInitGuardRef.current = true;
        setIsAuthResolved(true);
      }
    }, 4000);

    let unsubscribe: (() => void) | null = null;
    try {
      unsubscribe = subscribeAuth(async (user) => {
        if (!active) return;
        window.clearTimeout(resolveTimer);
        authInitGuardRef.current = true;

        if (!user) {
          // One-time check for an existing Worker Email OTP / server session (never loops or retries)
          let workerEmail = '';
          let workerName = '';
          let workerAvatar = '';
          if (!workerSessionGuardRef.current && typeof window !== 'undefined') {
            workerSessionGuardRef.current = true;
            try {
              const controller = new AbortController();
              const timer = window.setTimeout(() => controller.abort(), 2500);
              const resp = await fetch('/api/auth/me', {
                method: 'GET',
                credentials: 'include',
                signal: controller.signal,
              });
              window.clearTimeout(timer);
              if (resp.ok) {
                const payload = (await resp.json().catch(() => null)) as {
                  user?: { email?: string; name?: string | null; avatarUrl?: string | null };
                } | null;
                if (payload?.user?.email) {
                  workerEmail = payload.user.email.trim();
                  workerName = (payload.user.name || '').trim();
                  workerAvatar = (payload.user.avatarUrl || '').trim();
                }
              }
            } catch {
              // Silent fallback to Guest Sanctuary on network error, 401/403, or timeout
            }
          }

          if (!active) return;

          if (workerEmail) {
            setGoogleUser(null);
            setProfile((prev) => ({
              ...prev,
              signedIn: true,
              email: workerEmail,
              name: prev.name || workerName,
              nickname: prev.nickname || workerName || prev.name,
              photoURL: workerAvatar || prev.photoURL,
            }));
            setIsAuthResolved(true);
            return;
          }

          // Clear stale local auth state BEFORE updating React state so no loop can re-read it.
          clearStaleLocalAuthState();
          cancelGoogleAutoSelect();
          setGoogleUser(null);
          setProfile((prev) =>
            prev.signedIn || prev.email || prev.photoURL
              ? { ...prev, signedIn: false, email: '', photoURL: '' }
              : prev
          );
          setIsAuthResolved(true);
          return;
        }

        setGoogleUser(user);

        try {
          const bundle = await loadCloudUserProfileWithSync(user.uid);
          if (!active) return;

          const cloudProfile = bundle?.profile || null;
          const cloudSync = bundle?.sync;

          const base = profileRef.current;
          const autoName = deriveDisplayNameFromGoogleUser(user);
          const mergedProfile: UserProfile = {
            ...base,
            ...(cloudProfile || {}),
            signedIn: true,
            name: cloudProfile?.name || base.name || autoName,
            nickname: cloudProfile?.nickname || base.nickname || cloudProfile?.name || autoName,
            email: user.email || base.email || '',
            photoURL: user.photoURL || base.photoURL || '',
            region: cloudProfile?.region || base.region || detectRegionFromTimezone(),
            preferredLang: cloudProfile?.preferredLang || base.preferredLang || lang,
            voiceAutoRead: false,
          };
          setProfile(mergedProfile);
          if ((mergedProfile.nickname || mergedProfile.name) && mergedProfile.dob) {
            saveOnboardingState({
              name: mergedProfile.nickname || mergedProfile.name,
              dob: mergedProfile.dob,
              gender: mergedProfile.gender,
              completed: true,
            });
            setOnboardingComplete(true);
          }

          if (cloudSync) {
            if (typeof cloudSync.wisdomStreakCount === 'number' || cloudSync.wisdomStreakLastDate) {
              setCloudWisdomStreak({
                count: cloudSync.wisdomStreakCount ?? 0,
                lastDate: cloudSync.wisdomStreakLastDate ?? '',
              });
            }
            if (cloudSync.wisdomBookmarks && cloudSync.wisdomBookmarks.length > 0) {
              setCloudWisdomBookmarks(cloudSync.wisdomBookmarks);
            }
            if (cloudSync.archetypeCode && cloudSync.archetypeLeftPcts) {
              hydrateArchetypeFromCloud(
                cloudSync.archetypeCode,
                cloudSync.archetypeMode,
                cloudSync.archetypeCompletedAt,
                cloudSync.archetypeLeftPcts
              );
            }
          }

          if (!cloudProfile) {
            await syncCloudUserProfile(user.uid, mergedProfile).catch((createErr) => {
              console.warn('Initial cloud profile creation skipped:', createErr);
            });
          }

          const [readingsResult, logsResult] = await Promise.allSettled([
            loadCloudReadings(user.uid),
            loadCloudEmpowermentLogs(user.uid),
          ]);
          if (!active) return;

          if (readingsResult.status === 'fulfilled' && readingsResult.value.length > 0) {
            setHistory(readingsResult.value);
          }
          if (logsResult.status === 'fulfilled' && logsResult.value.length > 0) {
            setEmpowermentLogs(logsResult.value);
          }
        } catch (err) {
          if (import.meta.env.DEV) {
            console.warn('[Karmakura Auth] Cloud sanctuary sync fallback:', err);
          }
          const errMsg = err instanceof Error ? err.message : String(err);
          // Only drop auth state on genuine token invalidation, never on transient Firestore hiccups
          if (errMsg.includes('unauthenticated')) {
            clearStaleLocalAuthState();
            setGoogleUser(null);
            setProfile((prev) => ({ ...prev, signedIn: false, email: '', photoURL: '' }));
          }
        } finally {
          if (active) {
            setIsAuthResolved(true);
          }
        }
      });
    } catch (err) {
      if (import.meta.env.DEV) {
        console.warn('[Karmakura Auth] Auth init failed; falling back to Guest Sanctuary:', err);
      }
      authInitGuardRef.current = true;
      clearStaleLocalAuthState();
      setGoogleUser(null);
      setIsAuthResolved(true);
    }

    return () => {
      active = false;
      window.clearTimeout(resolveTimer);
      unsubscribe?.();
    };
  }, []);

  // Push newly completed 64-Archetype results to Firestore when signed in
  useEffect(() => {
    const uid = googleUser?.uid;
    if (!uid) return;
    return subscribeArchetypeSaved((result) => {
      void syncCloudArchetypeState(uid, result).catch((err) => {
        console.error('Failed to sync archetype to cloud:', err);
      });
    });
  }, [googleUser?.uid]);

  useEffect(() => {
    document.documentElement.dataset.textScale = profile.textScale || 'standard';
  }, [profile.textScale]);

  useEffect(() => {
    const root = document.documentElement;
    const shouldUseDark = darkMode && !effectiveTheme.isLight;
    if (shouldUseDark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem('karmakura_theme_v2', darkMode ? 'dark' : 'light');
      window.localStorage.setItem(STORAGE_THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode, effectiveTheme.isLight]);

  useEffect(() => {
    jungleAudioEngine.setSpellPuffEnabled(spellPuffEnabled);
    try {
      window.localStorage.setItem(STORAGE_SPELL_PUFF_KEY, spellPuffEnabled ? 'on' : 'off');
    } catch {
      // ignore
    }
  }, [spellPuffEnabled]);

  useEffect(() => {
    document.documentElement.setAttribute('data-reduced-motion', reducedMotion ? 'true' : 'false');
    try {
      window.localStorage.setItem(STORAGE_REDUCED_MOTION_KEY, reducedMotion ? 'true' : 'false');
    } catch {
      // ignore
    }
  }, [reducedMotion]);

  useEffect(() => {
    document.documentElement.lang = displayLocale;
    document.documentElement.dir = getLanguageDirection(displayLocale);
    const title = currentMeta.seoTitle[lang];
    const description = currentMeta.seoDescription[lang];
    const canonicalUrl = getCanonicalPortalUrl(portal);
    const ogImage = PORTAL_OG_IMAGES[portal] || PORTAL_OG_IMAGES.home;

    document.title = title;
    upsertMetaTag('meta[name="description"]', 'name', 'description', description);
    upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
    upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    upsertMetaTag('meta[property="og:image"]', 'property', 'og:image', ogImage.url);
    upsertMetaTag('meta[property="og:image:alt"]', 'property', 'og:image:alt', ogImage.alt);
    upsertMetaTag('meta[property="og:image:width"]', 'property', 'og:image:width', String(ogImage.width));
    upsertMetaTag('meta[property="og:image:height"]', 'property', 'og:image:height', String(ogImage.height));
    upsertMetaTag('meta[property="og:locale"]', 'property', 'og:locale', OG_LOCALE_MAP[lang]);
    upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);
    upsertMetaTag('meta[name="twitter:image"]', 'name', 'twitter:image', ogImage.url);

    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', canonicalUrl);

    // Keep hreflang alternates synchronized with the active chamber's clean path
    const hreflangTargets: [string, string][] = [
      ['th', getCanonicalPortalUrl(portal, 'th')],
      ['ja', getCanonicalPortalUrl(portal, 'ja')],
      ['ko', getCanonicalPortalUrl(portal, 'ko')],
      ['zh-Hant', getCanonicalPortalUrl(portal, 'zh')],
      ['vi', getCanonicalPortalUrl(portal, 'vi')],
      ['hi', getCanonicalPortalUrl(portal, 'hi')],
      ['es', getCanonicalPortalUrl(portal, 'es')],
      ['en', getCanonicalPortalUrl(portal, 'en')],
      ['x-default', canonicalUrl],
    ];
    for (const [code, href] of hreflangTargets) {
      const link = document.querySelector(`link[rel="alternate"][hreflang="${code}"]`);
      if (link) link.setAttribute('href', href);
    }

    try {
      window.localStorage.setItem('karmakura_lang', displayLocale);
    } catch {
      // ignore
    }
  }, [displayLocale, lang, portal, currentMeta]);

  // Non-blocking IP country fallback (zero GPS prompt) to highlight local language row
  useEffect(() => {
    if (suggestedLocale) return;
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 2800);
    fetchSuggestedLocaleByIp(ctrl.signal)
      .then((detected) => {
        if (detected) setSuggestedLocale(detected);
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [suggestedLocale]);

  useEffect(() => {
    if (journeyActive && JOURNEY_STEPS.includes(portal as JourneyStepId)) {
      jungleAudioEngine.syncJourneySoundscape(getJourneySoundscapeForPortal(portal), {
        fromUserGesture: false,
        startIfNotMuted: false,
      });
      return;
    }
    jungleAudioEngine.syncSoftTabPairing(portal);
  }, [portal, journeyActive]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(profile));
    } catch {
      // ignore
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_EMPOWERMENT_KEY, JSON.stringify(empowermentLogs));
    } catch {
      // ignore
    }
  }, [empowermentLogs]);

  const persistProfileUpdate = useCallback(
    (updater: (prev: UserProfile) => UserProfile) => {
      setProfile((prev) => {
        const next = updater(prev);
        if (googleUser) {
          void syncCloudUserProfile(googleUser.uid, next).catch((err) =>
            console.error('Cloud profile save failed:', err)
          );
        }
        return next;
      });
    },
    [googleUser]
  );

  const handleDismissFirstVisit = () => {
    setShowFirstVisit(false);
    try {
      window.localStorage.setItem(STORAGE_ONBOARDED_KEY, '1');
    } catch {
      // ignore
    }
  };

  // Opportunistic strictly one-time Google One Tap auto-login on first-time landing
  useEffect(() => {
    if (oneTapGuardRef.current) return;
    if (!isAuthResolved || onboardingComplete || googleUser || (profile.signedIn && profile.email)) return;
    if (isAuthRouteOrErrorCallback()) return;
    oneTapGuardRef.current = true;
    void startGoogleOneTapAutoSignIn();
  }, [isAuthResolved, onboardingComplete, googleUser, profile.signedIn, profile.email]);

  const handleCompleteOnboarding = useCallback(
    (payload: { name: string; dob: string; gender: UserProfile['gender'] }) => {
      stopSpeaking();
      const cleanedName = payload.name.trim();
      const cleanedDob = payload.dob.trim();
      saveOnboardingState({
        name: cleanedName,
        dob: cleanedDob,
        gender: payload.gender || 'unspecified',
        completed: true,
      });
      markWelcomeVideoSeen();
      persistProfileUpdate((prev) => {
        const isSigned = Boolean(googleUser || (prev.signedIn && prev.email));
        return {
          ...prev,
          signedIn: isSigned,
          name: cleanedName || prev.name,
          nickname: cleanedName || prev.nickname,
          dob: cleanedDob || prev.dob,
          gender: payload.gender || prev.gender || 'unspecified',
          preferredLang: lang,
          voiceAutoRead: false,
        };
      });
      setShowFirstVisit(false);
      setWelcomeVideoOpen(false);
      setOnboardingComplete(true);
    },
    [googleUser, lang, persistProfileUpdate]
  );

  const handleResetOnboarding = useCallback(() => {
    stopSpeaking();
    clearOnboardingState();
    setSettingsOpen(false);
    setProfileModalOpen(false);
    setWelcomeVideoOpen(false);
    setOnboardingComplete(false);
  }, []);

  const handleDownloadMyData = useCallback(() => {
    try {
      const payload = {
        exportedAt: new Date().toISOString(),
        app: 'Karmakura',
        profile: profileRef.current,
        history,
        empowermentLogs,
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `karmakura-my-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export local data:', err);
    }
  }, [history, empowermentLogs]);

  const handleDeleteAccount = useCallback(() => {
    stopSpeaking();
    if (googleUser) {
      void signOutGoogle().catch((err) => console.error('Sign out failed during delete:', err));
    }
    try {
      const toRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith('karmakura_')) toRemove.push(key);
      }
      toRemove.forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // ignore
    }
    clearOnboardingState();
    setJustLoggedIn(false);
    setHistory([]);
    setEmpowermentLogs([]);
    setProfile(DEFAULT_PROFILE);
    setSettingsOpen(false);
    setProfileModalOpen(false);
    setWelcomeVideoOpen(false);
    setOnboardingComplete(false);
  }, [googleUser]);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const user = await signInWithGooglePopup();
      const existingBundle = await loadCloudUserProfileWithSync(user.uid).catch(() => null);
      const cloudProfile = existingBundle?.profile || null;
      const autoName = deriveDisplayNameFromGoogleUser(user);
      const base = profileRef.current;

      const nextProfile: UserProfile = {
        ...base,
        ...(cloudProfile || {}),
        signedIn: true,
        name: cloudProfile?.name || base.name || autoName,
        nickname: cloudProfile?.nickname || base.nickname || cloudProfile?.name || autoName,
        email: user.email || base.email || '',
        photoURL: user.photoURL || base.photoURL || '',
        dob: cloudProfile?.dob || base.dob || '',
        gender: cloudProfile?.gender || base.gender || 'unspecified',
        region: cloudProfile?.region || base.region || detectRegionFromTimezone(),
        preferredLang: cloudProfile?.preferredLang || lang,
        voiceAutoRead: false,
      };
      setProfile(nextProfile);
      if (user.photoURL) {
        updatePreferCustomAvatar(false);
      }

      // Auto-create new user document or fill in missing fields without overwriting existing cloud data
      if (!cloudProfile || (!cloudProfile.dob && nextProfile.dob) || (!cloudProfile.name && nextProfile.name)) {
        await syncCloudUserProfile(user.uid, nextProfile).catch((syncErr) => {
          console.warn('Cloud profile auto-create deferred:', syncErr);
        });
      }

      handleDismissFirstVisit();
      setJustLoggedIn(true);
      setProfileModalOpen(false);
      if (nextProfile.dob) {
        saveOnboardingState({
          name: nextProfile.nickname || nextProfile.name,
          dob: nextProfile.dob,
          gender: nextProfile.gender,
          completed: true,
        });
        setOnboardingComplete(true);
        navigatePortal('home');
      }
    } catch (err) {
      if (isUnauthorizedDomainError(err)) {
        // Latch guards and clear any stale local auth flags so unauthorized-domain never loops or retries
        oneTapGuardRef.current = true;
        authInitGuardRef.current = true;
        cancelGoogleAutoSelect();
        if (!googleUser) {
          clearStaleLocalAuthState();
        }
        setIsAuthResolved(true);
      }
      const friendlyMessage = mapFirebaseAuthError(err, lang);
      if (friendlyMessage) {
        setAuthError(friendlyMessage);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRequestEmailOtp = async (rawEmail: string): Promise<{ ok: boolean; message?: string }> => {
    const email = rawEmail.trim().toLowerCase();
    if (!/^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(email)) {
      return {
        ok: false,
        message: t(lang, {
          th: 'กรุณากรอกอีเมลให้ถูกต้อง',
          ja: '有効なメールアドレスを入力してください。',
          ko: '올바른 이메일 주소를 입력해 주세요.',
          zh: '請輸入有效的電子郵件地址。',
          vi: 'Vui lòng nhập địa chỉ email hợp lệ.',
          hi: 'कृपया एक मान्य ईमेल पता दर्ज करें।',
          es: 'Introduce un correo electrónico válido.',
          en: 'Please enter a valid email address.',
        }),
      };
    }
    setAuthBusy(true);
    setAuthError(null);
    try {
      const resp = await fetch('/api/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email }),
      });
      if (!resp.ok) {
        if (import.meta.env.DEV) {
          console.warn('[Karmakura Auth] Email OTP request failed:', resp.status);
        }
        return {
          ok: false,
          message: t(lang, {
            th: 'ไม่สามารถส่งรหัสยืนยันได้ในขณะนี้ ดำเนินการต่อแบบผู้เยี่ยมชมหรือลองใหม่ภายหลัง',
            ja: '現在確認コードを送信できません。ゲストとして続けるか、しばらくしてからお試しください。',
            ko: '지금은 인증 코드를 보낼 수 없습니다. 게스트로 계속하거나 잠시 후 다시 시도해 주세요.',
            zh: '暫時無法寄送驗證碼，請先以訪客身分繼續或稍後再試。',
            vi: 'Hiện không thể gửi mã xác nhận. Hãy tiếp tục dạng Khách hoặc thử lại sau.',
            hi: 'इस समय सत्यापन कोड नहीं भेजा जा सका। अतिथि के रूप में जारी रखें या बाद में प्रयास करें।',
            es: 'No pudimos enviar el código ahora. Continúa como invitado o inténtalo más tarde.',
            en: 'Email code is temporarily unavailable. Continue as Guest or try again shortly.',
          }),
        };
      }
      return { ok: true };
    } catch (err) {
      if (import.meta.env.DEV) {
        console.warn('[Karmakura Auth] Email OTP request error:', err);
      }
      return {
        ok: false,
        message: t(lang, {
          th: 'การเชื่อมต่อขัดข้องชั่วคราว ดำเนินการต่อแบบผู้เยี่ยมชมหรือลองใหม่ภายหลัง',
          ja: '通信が不安定です。ゲストとして続けるか、しばらくしてからお試しください。',
          ko: '네트워크 연결이 불안정합니다. 게스트로 계속하거나 잠시 후 다시 시도해 주세요.',
          zh: '網路連線暫時中斷，請先以訪客身分繼續或稍後再試。',
          vi: 'Kết nối tạm gián đoạn. Hãy tiếp tục dạng Khách hoặc thử lại sau.',
          hi: 'कनेक्शन अस्थायी रूप से बाधित है। अतिथि के रूप में जारी रखें या बाद में प्रयास करें।',
          es: 'Conexión interrumpida. Continúa como invitado o inténtalo más tarde.',
          en: 'Connection interrupted. Continue as Guest or try again shortly.',
        }),
      };
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyEmailOtp = async (
    rawEmail: string,
    rawCode: string
  ): Promise<{ ok: boolean; message?: string }> => {
    const email = rawEmail.trim().toLowerCase();
    const code = rawCode.replace(/\D+/g, '').slice(0, 6);
    if (code.length !== 6) {
      return {
        ok: false,
        message: t(lang, {
          th: 'กรุณากรอกรหัส 6 หลักที่ได้รับทางอีเมล',
          ja: 'メールに届いた6桁のコードを入力してください。',
          ko: '이메일로 받은 6자리 코드를 입력해 주세요.',
          zh: '請輸入信箱收到的 6 位數驗證碼。',
          vi: 'Vui lòng nhập mã 6 chữ số đã gửi qua email.',
          hi: 'कृपया ईमेल पर प्राप्त 6 अंकों का कोड दर्ज करें।',
          es: 'Introduce el código de 6 dígitos enviado a tu correo.',
          en: 'Enter the 6-digit code sent to your email.',
        }),
      };
    }
    setAuthBusy(true);
    setAuthError(null);
    try {
      const resp = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, code }),
      });
      if (!resp.ok) {
        if (import.meta.env.DEV) {
          console.warn('[Karmakura Auth] Email OTP verify failed:', resp.status);
        }
        return {
          ok: false,
          message: t(lang, {
            th: 'รหัสไม่ถูกต้องหรือหมดอายุแล้ว กรุณาลองใหม่หรือดำเนินการต่อแบบผู้เยี่ยมชม',
            ja: 'コードが無効または期限切れです。もう一度お試しいただくかゲストとして続行してください。',
            ko: '코드가 올바르지 않거나 만료되었습니다. 다시 시도하거나 게스트로 계속하세요.',
            zh: '驗證碼無效或已過期，請重新輸入或以訪客身分繼續。',
            vi: 'Mã không hợp lệ hoặc đã hết hạn. Vui lòng thử lại hoặc tiếp tục dạng Khách.',
            hi: 'कोड अमान्य या समाप्त हो गया है। पुनः प्रयास करें या अतिथि के रूप में जारी रखें।',
            es: 'Código inválido o caducado. Inténtalo de nuevo o continúa como invitado.',
            en: 'That code is invalid or expired. Try again or continue as Guest.',
          }),
        };
      }
      const data = (await resp.json().catch(() => null)) as {
        user?: { email?: string; name?: string | null; avatarUrl?: string | null };
      } | null;
      const verifiedEmail = (data?.user?.email || email).trim();
      const verifiedName = (data?.user?.name || '').trim();
      const verifiedAvatar = (data?.user?.avatarUrl || '').trim();
      setProfile((prev) => ({
        ...prev,
        signedIn: true,
        email: verifiedEmail,
        name: prev.name || verifiedName,
        nickname: prev.nickname || verifiedName || prev.name,
        photoURL: verifiedAvatar || prev.photoURL,
        preferredLang: lang,
        voiceAutoRead: false,
      }));
      handleDismissFirstVisit();
      setJustLoggedIn(true);
      setProfileModalOpen(false);
      return { ok: true };
    } catch (err) {
      if (import.meta.env.DEV) {
        console.warn('[Karmakura Auth] Email OTP verify error:', err);
      }
      return {
        ok: false,
        message: t(lang, {
          th: 'ไม่สามารถยืนยันรหัสได้ในขณะนี้ ดำเนินการต่อแบบผู้เยี่ยมชมหรือลองใหม่ภายหลัง',
          ja: '現在コードを確認できません。ゲストとして続けるか、しばらくしてからお試しください。',
          ko: '지금은 코드를 확인할 수 없습니다. 게스트로 계속하거나 잠시 후 다시 시도해 주세요.',
          zh: '暫時無法驗證代碼，請先以訪客身分繼續或稍後再試。',
          vi: 'Hiện không thể xác minh mã. Hãy tiếp tục dạng Khách hoặc thử lại sau.',
          hi: 'इस समय कोड सत्यापित नहीं हो सका। अतिथि के रूप में जारी रखें या बाद में प्रयास करें।',
          es: 'No pudimos verificar el código ahora. Continúa como invitado o inténtalo más tarde.',
          en: 'Could not verify code right now. Continue as Guest or try again shortly.',
        }),
      };
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      clearStaleLocalAuthState();
      await Promise.allSettled([
        signOutGoogle(),
        fetch('/api/auth/logout', { method: 'POST', credentials: 'include' }),
      ]);
      setGoogleUser(null);
      setJustLoggedIn(false);
      setProfile((prev) => ({
        ...prev,
        signedIn: false,
        email: '',
        photoURL: '',
      }));
    } catch {
      setAuthError(
        t(lang, {
          th: 'ออกจากระบบไม่สำเร็จ กรุณาลองอีกครั้ง',
          ja: 'ログアウトに失敗しました。もう一度お試しください。',
          ko: '로그아웃에 실패했습니다. 다시 시도해 주세요.',
          zh: '登出時發生問題，請再試一次。',
          vi: 'Đăng xuất không thành công. Vui lòng thử lại.',
          hi: 'साइन आउट पूरा नहीं हो सका। पुनः प्रयास करें।',
          es: 'No se pudo cerrar la sesión. Intenta de nuevo.',
          en: 'Could not sign out. Please try again.',
        })
      );
    } finally {
      setAuthBusy(false);
    }
  };

  const navigatePortal = useCallback((next: PortalId) => {
    if (next === 'home') {
      clearAllReadingStages();
    }
    setPortal(next);
    try {
      stopSpeaking();
    } catch {
      // ignore
    }
    try {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const langParam = params.get('lang');
        const basePath = getPortalHref(next);
        const nextUrl = langParam ? `${basePath}?lang=${encodeURIComponent(langParam)}` : basePath;
        const currentUrl = `${window.location.pathname}${window.location.search}`;
        if (currentUrl !== nextUrl || window.location.hash) {
          window.history.pushState({ portal: next }, '', nextUrl);
        }
        centerScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const next = detectInitialPortal();
      setPortal(next);
      try {
        stopSpeaking();
      } catch {
        // ignore
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    return subscribeGlobalPortalNavigation(navigatePortal);
  }, [navigatePortal]);

  const stepPortal = useCallback(
    (dir: -1 | 1) => {
      const idx = PORTAL_ORDER.indexOf(portal);
      const nextIdx = (idx + dir + PORTAL_ORDER.length) % PORTAL_ORDER.length;
      navigatePortal(PORTAL_ORDER[nextIdx]);
    },
    [portal, navigatePortal]
  );

  const activeJourneyStep: JourneyStepId | null = useMemo(() => {
    if (!journeyActive) return null;
    return JOURNEY_STEPS.includes(portal as JourneyStepId) ? (portal as JourneyStepId) : null;
  }, [journeyActive, portal]);

  const startGuidedJourney = useCallback(() => {
    markWelcomeVideoSeen();
    setWelcomeVideoOpen(false);
    setDestinyScrollOpen(false);
    setJourneyCompletedSteps({});
    setJourneyActive(true);
    setJourneyTransitionKey((k) => k + 1);
    navigatePortal('birthday');
    jungleAudioEngine.syncJourneySoundscape(getJourneySoundscapeForPortal('birthday'), {
      fromUserGesture: true,
      startIfNotMuted: true,
    });
    jungleAudioEngine.playSpellPuff({ fromUserGesture: true });
  }, [navigatePortal]);

  const goToJourneyStep = useCallback(
    (step: JourneyStepId) => {
      setJourneyActive(true);
      setJourneyTransitionKey((k) => k + 1);
      navigatePortal(step);
      jungleAudioEngine.syncJourneySoundscape(getJourneySoundscapeForPortal(step), {
        fromUserGesture: true,
        startIfNotMuted: true,
      });
      jungleAudioEngine.playSpellPuff({ fromUserGesture: true });
    },
    [navigatePortal]
  );

  const handleContinueJourneyStep = useCallback(() => {
    const current = activeJourneyStep || 'birthday';
    const idx = JOURNEY_STEPS.indexOf(current);
    setJourneyCompletedSteps((prev) => ({ ...prev, [current]: true }));

    if (idx === -1 || idx >= JOURNEY_STEPS.length - 1) {
      const complete = resolveCompleteDossier(journeyDossier, profileRef.current, lang);
      setResolvedScrollDossier(complete);
      setJourneyActive(false);
      setDestinyScrollOpen(true);
      return;
    }

    const nextStep = JOURNEY_STEPS[idx + 1];
    goToJourneyStep(nextStep);
  }, [activeJourneyStep, goToJourneyStep, journeyDossier, lang]);

  const handleExitJourney = useCallback(() => {
    setJourneyActive(false);
  }, []);

  const handleCaptureJourneyBirthday = useCallback((data: JourneyBirthdayData) => {
    setJourneyDossier((prev) => ({ ...prev, birthday: data }));
    setJourneyCompletedSteps((prev) => (prev.birthday ? prev : { ...prev, birthday: true }));
  }, []);

  const handleCaptureJourneyTarot = useCallback((data: JourneyTarotData) => {
    setJourneyDossier((prev) => ({ ...prev, tarot: data }));
    setJourneyCompletedSteps((prev) => (prev.tarot ? prev : { ...prev, tarot: true }));
  }, []);

  const handleCaptureJourneyDream = useCallback((data: JourneyDreamData) => {
    setJourneyDossier((prev) => ({ ...prev, dream: data }));
    setJourneyCompletedSteps((prev) => (prev.dream ? prev : { ...prev, dream: true }));
  }, []);

  const handleCaptureJourneyLottery = useCallback((data: JourneyLotteryData) => {
    setJourneyDossier((prev) => ({ ...prev, lottery: data }));
    setJourneyCompletedSteps((prev) => (prev.lottery ? prev : { ...prev, lottery: true }));
  }, []);

  const handleCaptureJourneyWisdom = useCallback((data: JourneyWisdomData) => {
    setJourneyDossier((prev) => ({ ...prev, wisdom: data }));
    setJourneyCompletedSteps((prev) => (prev.wisdom ? prev : { ...prev, wisdom: true }));
  }, []);

  const handleCaptureJourneyMeridian = useCallback((data: JourneyMeridianData) => {
    setJourneyDossier((prev) => ({ ...prev, meridian: data }));
    setJourneyCompletedSteps((prev) => (prev.meridian ? prev : { ...prev, meridian: true }));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        profileModalOpen ||
        passesModalOpen ||
        dmOpen ||
        guideOpen ||
        settingsOpen ||
        adminStudioOpen ||
        welcomeVideoOpen ||
        destinyScrollOpen
      ) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepPortal(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepPortal(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    profileModalOpen,
    passesModalOpen,
    dmOpen,
    guideOpen,
    settingsOpen,
    adminStudioOpen,
    welcomeVideoOpen,
    destinyScrollOpen,
    stepPortal,
  ]);

  const handleSaveReading = (reading: Omit<SavedReading, 'id' | 'createdAt'>) => {
    const entry: SavedReading = {
      ...reading,
      id: `read_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setHistory((prev) => [entry, ...prev].slice(0, 40));
    if (profileRef.current.personalizationConsent !== false) {
      persistProfileUpdate((prev) => ({
        ...prev,
        lastPortalSymbol: reading.title.slice(0, 80),
        resonanceDepth: Math.min(1000, (prev.resonanceDepth || 0) + 1),
      }));
    }
    if (googleUser) {
      void saveCloudReading(googleUser.uid, entry).catch((err) =>
        console.error('Cloud reading save failed:', err)
      );
    }
  };

  const handleCompleteQuest = (payload: QuestCompletionPayload) => {
    persistProfileUpdate((prev) => ({
      ...prev,
      name: payload.name || prev.name,
      birthYear: payload.birthYear ?? prev.birthYear,
      gender: payload.gender,
      region: payload.region || prev.region || detectRegionFromTimezone(),
      personalizationConsent: payload.personalizationConsent,
      questDoor: payload.questDoor,
      questPulse: payload.questPulse,
      focusTopic: payload.focusTopic,
      dominantElement: payload.dominantElement,
      resonanceDepth: Math.min(1000, (prev.resonanceDepth || 0) + 1),
    }));
  };

  const handleResonanceSignal = useCallback(
    (signal: { symbol: string; element?: ElementAffinity; topic?: LifeTopic }) => {
      recordAnonymousTrendSignal({ chamber: portal, moodTopic: signal.topic });
      if (profileRef.current.personalizationConsent === false) return;
      persistProfileUpdate((prev) => ({
        ...prev,
        lastPortalSymbol: signal.symbol.slice(0, 80),
        dominantElement: signal.element || prev.dominantElement || 'none',
        focusTopic: signal.topic || prev.focusTopic || 'peace',
        resonanceDepth: Math.min(1000, (prev.resonanceDepth || 0) + 1),
      }));
    },
    [persistProfileUpdate, portal]
  );

  const handleDeleteReading = (readingId: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== readingId));
    if (googleUser) {
      void deleteCloudReading(googleUser.uid, readingId).catch((err) =>
        console.error('Cloud reading delete failed:', err)
      );
    }
  };

  const handleClearHistory = () => {
    const ids = history.map((h) => h.id);
    setHistory([]);
    if (googleUser && ids.length > 0) {
      void clearCloudReadings(googleUser.uid, ids).catch((err) =>
        console.error('Cloud readings clear failed:', err)
      );
    }
  };

  const handleImportReadings = (entries: SavedReading[]): number => {
    const existingIds = new Set(history.map((h) => h.id));
    const uniqueNew = entries.filter((entry) => !existingIds.has(entry.id));
    if (uniqueNew.length > 0) {
      setHistory((prev) => {
        const seen = new Set(prev.map((h) => h.id));
        const merged = [...uniqueNew.filter((e) => !seen.has(e.id)), ...prev];
        return merged.slice(0, 120);
      });
    }
    return uniqueNew.length;
  };

  const handleSaveEmpowermentLog = (entryData: Omit<EmpowermentLogEntry, 'id' | 'createdAt'>) => {
    const entry: EmpowermentLogEntry = {
      ...entryData,
      id: `emp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      createdAt: new Date().toISOString(),
    };
    setEmpowermentLogs((prev) => [entry, ...prev].slice(0, 25));
    persistProfileUpdate((prev) => ({
      ...prev,
      empowermentCount: (prev.empowermentCount || 0) + 1,
    }));
    if (googleUser) {
      void saveCloudEmpowermentLog(googleUser.uid, entry).catch((err) =>
        console.error('Cloud empowerment log save failed:', err)
      );
    }
  };

  const handleConsumeDeepPass = (): boolean => {
    if (profile.deepPasses <= 0) {
      setPassesModalOpen(true);
      return false;
    }
    persistProfileUpdate((prev) => ({ ...prev, deepPasses: Math.max(0, prev.deepPasses - 1) }));
    return true;
  };

  const handleSeedLottery = (nums: string[]) => {
    setSeededLotteryNumbers(nums);
    navigatePortal('lottery');
  };

  const handleDailyCheckIn = (topic: LifeTopic) => {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    persistProfileUpdate((prev) => {
      let nextStreak = prev.checkInStreak || 0;
      if (prev.lastCheckInDate !== today) {
        nextStreak = prev.lastCheckInDate === yesterday ? nextStreak + 1 : 1;
      }
      return {
        ...prev,
        focusTopic: topic,
        lastCheckInDate: today,
        checkInStreak: nextStreak,
      };
    });
  };

  const handleQuickSituationCrystal = (topic: LifeTopic) => {
    handleDailyCheckIn(topic);
    setCrystalSituationTopic(topic);
    navigatePortal('crystal');
  };

  const handleQuickSituationCommunity = (topic: LifeTopic) => {
    handleDailyCheckIn(topic);
    setCommunityDraft({ topic });
    navigatePortal('community');
  };

  const handleShareToCommunity = (topic: LifeTopic, crystalName: string) => {
    setCommunityDraft({ topic, crystal: crystalName });
    navigatePortal('community');
  };

  const handleSelectLanguage = (nextLang: UiLocaleCode) => {
    setDisplayLocale(nextLang);
    try {
      window.localStorage.setItem('karmakura_lang', nextLang);
    } catch {
      // ignore
    }
    if (VALID_LANGS.includes(nextLang as Language)) {
      const resolved = nextLang as Language;
      setLang(resolved);
      persistProfileUpdate((prev) => ({ ...prev, preferredLang: resolved }));
    } else {
      // Hebrew renders full RTL chrome safely while keeping complete English copy fallback
      setLang('en');
    }
    document.documentElement.lang = nextLang;
    document.documentElement.dir = getLanguageDirection(nextLang);
  };

  const handleSelectTextScale = (nextScale: TextScale) => {
    persistProfileUpdate((prev) => ({ ...prev, textScale: nextScale }));
  };

  const activeTheme = PORTAL_THEMES[portal];
  const isMeridianActive = portal === 'meridian';
  const hasMergedBanner =
    portal === 'birthday' ||
    portal === 'community' ||
    portal === 'crystal' ||
    portal === 'dream' ||
    portal === 'horoscope' ||
    portal === 'lottery' ||
    portal === 'meridian' ||
    portal === 'ouija' ||
    portal === 'archetype' ||
    portal === 'holistic' ||
    portal === 'tarot' ||
    portal === 'wisdom';

  void isAuthResolved;

  if (!onboardingComplete) {
    const onboardingAuthenticated = Boolean(googleUser || (profile.signedIn && profile.email));
    return (
      <StepOnboardingGate
        lang={lang}
        darkMode={darkMode}
        initialName={googleUser?.displayName || profile.nickname || profile.name}
        initialDob={profile.dob}
        initialGender={profile.gender}
        isGoogleAuth={Boolean(googleUser)}
        isAuthenticated={onboardingAuthenticated}
        authEmail={googleUser?.email || profile.email || ''}
        authPhotoURL={googleUser?.photoURL || profile.photoURL || ''}
        authBusy={authBusy}
        authError={authError}
        onSelectLanguage={handleSelectLanguage}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onGoogleSignIn={handleGoogleSignIn}
        onRequestEmailOtp={handleRequestEmailOtp}
        onVerifyEmailOtp={handleVerifyEmailOtp}
        onContinueAsGuest={() => {
          setAuthError(null);
          saveOnboardingState({
            name: profile.nickname || profile.name || '',
            dob: profile.dob || '',
            gender: profile.gender || 'unspecified',
            completed: true,
          });
          setOnboardingComplete(true);
        }}
        onComplete={handleCompleteOnboarding}
      />
    );
  }

  void activeLanguageInfo;
  void readingStageActive;
  const isLockedStagePortal =
    portal === 'tarot' ||
    portal === 'birthday' ||
    portal === 'archetype' ||
    portal === 'dream' ||
    portal === 'crystal' ||
    portal === 'lottery' ||
    portal === 'wisdom';

  const activeAtmosphere = CHAMBER_ATMOSPHERE[portal];
  const isVerifiedSignedIn = Boolean(googleUser || (profile.signedIn && profile.email));
  const headerDisplayName = isVerifiedSignedIn
    ? (googleUser?.displayName || profile.nickname || profile.name || copy.profile).trim()
    : t(lang, {
        th: 'ผู้เยี่ยมชม',
        ja: 'ゲスト',
        ko: '게스트',
        zh: '訪客',
        vi: 'Khách',
        hi: 'अतिथि',
        es: 'Invitado',
        en: 'Guest',
      });
  void readingStageActive;
  void isLockedStagePortal;

  return (
    <div
      style={{ '--chamber-accent': activeAtmosphere.accentHex } as React.CSSProperties}
      className="relative h-[100dvh] max-h-[100dvh] w-full overflow-hidden flex flex-col gap-2.5 sm:gap-3 p-2 sm:p-3 gothic-velvet-canvas text-[#F7F4F8] transition-colors duration-300"
      onTouchStart={(e) => {
        const targetEl = e.target as HTMLElement | null;
        if (
          targetEl?.closest('[data-slide-reader]') ||
          targetEl?.closest('[data-sanctuary-dock]') ||
          targetEl?.closest('input, textarea, select')
        ) {
          swipeStart.current = null;
          return;
        }
        swipeStart.current = {
          x: e.touches[0].clientX,
          y: e.touches[0].clientY,
        };
      }}
      onTouchEnd={(e) => {
        if (!swipeStart.current) return;
        const dx = e.changedTouches[0].clientX - swipeStart.current.x;
        const dy = e.changedTouches[0].clientY - swipeStart.current.y;
        swipeStart.current = null;
        if (Math.abs(dx) > 95 && Math.abs(dy) < 55) {
          stepPortal(dx < 0 ? 1 : -1);
        }
      }}
    >
      {/* Unified Living Ambient Refraction Mesh behind every floating glass island */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 gothic-aura-layer z-0 transition-all duration-700"
        style={{ background: activeAtmosphere.auraGradient, opacity: 0.58 }}
      />

      {/* Layered Sanctuary Theme Backdrop (ambient motion, contextual local weather & fine-line codex) */}
      <ThemeAtmosphereLayer slot="bottom-canvas" />
      <ThemeAttunedToast />

      {/* FLOATING LIQUID GLASS TOP ISLAND */}
      <header className="relative overflow-visible shrink-0 z-[60] h-13 sm:h-14 w-full max-w-full rounded-[24px] liquid-glass-island px-2.5 sm:px-5 flex items-center justify-between gap-2 sm:gap-4">
        <ThemeAtmosphereLayer slot="top-bar" />
        {/* Subtle dismissible Thai locale prompt when browser language is Thai */}
        {showThaiSuggest && lang !== 'th' && (
          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 z-[65] inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass-sheet text-[11px] font-medium text-white shadow-[0_10px_28px_rgba(0,0,0,0.45)] whitespace-nowrap">
            <button
              type="button"
              onClick={() => {
                dismissThaiLocaleSuggestion();
                setShowThaiSuggest(false);
                handleSelectLanguage('th');
              }}
              className="hover:text-[#F3DFB6] transition-colors cursor-pointer"
            >
              Switch to ภาษาไทย?
            </button>
            <button
              type="button"
              aria-label="Dismiss language suggestion"
              onClick={() => {
                dismissThaiLocaleSuggestion();
                setShowThaiSuggest(false);
              }}
              className="inline-flex items-center justify-center w-4 h-4 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
        {/* LEFT: Mobile Nav Trigger + Karmakura Logo */}
        <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open temple menu"
            className="lg:hidden liquid-press inline-flex items-center justify-center w-9 h-9 rounded-full text-white/75 hover:text-white hover:bg-white/[0.1] shrink-0"
          >
            <Menu className="w-[18px] h-[18px]" />
          </button>

          <a
            href={getPortalHref('home', lang)}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                navigatePortal('home');
              }
            }}
            className="group liquid-press inline-flex items-center gap-2 sm:gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#C9A25E] rounded-full pr-1"
          >
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full shrink-0 aspect-square shadow-[0_0_12px_rgba(212,175,106,0.22)]">
              <KarmakuraLogoMark reactive className="w-7 h-7 shrink-0 aspect-square" />
            </span>
            <span className="text-[15px] sm:text-[17px] font-wordmark font-semibold tracking-[0.06em] uppercase neon-rainbow-text shrink-0">
              Karmakura
            </span>
          </a>
        </div>

        {/* CENTER: Compact Single-Line Chambers Nav (Offloaded from Left Sidebar) */}
        <nav
          aria-label="Chambers navigation"
          className="hidden lg:flex flex-1 min-w-0 items-center justify-center gap-0.5 xl:gap-1 overflow-x-auto no-scrollbar px-1"
        >
          {(
            [
              { id: 'home', label: 'Home' },
              { id: 'birthday', label: 'Cipher' },
              { id: 'meridian', label: 'Clock' },
              { id: 'tarot', label: 'Tarot' },
              { id: 'wisdom', label: 'Wisdom' },
              { id: 'dream', label: 'Dreams' },
              { id: 'lottery', label: 'Lottery' },
              { id: 'crystal', label: 'Crystal' },
              { id: 'archetype', label: 'Quiz' },
              { id: 'community', label: 'Circle' },
            ] as { id: PortalId; label: string }[]
          ).map((item) => {
            const isActive = portal === item.id;
            return (
              <a
                key={item.id}
                href={getPortalHref(item.id, lang)}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    navigatePortal(item.id);
                  }
                }}
                className={`relative liquid-press px-2 xl:px-2.5 py-1.5 rounded-full text-[11.5px] xl:text-[12px] font-medium whitespace-nowrap transition-colors shrink-0 ${
                  isActive
                    ? isLightTheme
                      ? 'bg-[#6F8B5F]/18 text-[#231F20] border border-[#6F8B5F]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]'
                      : 'bg-[#C9A25E]/18 text-[#FFF4DC] border border-[#C9A25E]/40 shadow-[inset_0_1px_0_rgba(234,213,167,0.18)]'
                    : isLightTheme
                      ? 'text-[#342D2F] border border-transparent hover:text-[#231F20] hover:bg-[#F2A7C3]/22'
                      : 'text-white/70 border border-transparent hover:text-white hover:bg-white/[0.06]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${
                      isLightTheme
                        ? 'bg-[#5E794E]'
                        : 'bg-[#EAD5A7] shadow-[0_0_6px_rgba(234,213,167,0.95)]'
                    }`}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* RIGHT: Clean, Non-Duplicate Controls (Guide · Language · Profile) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Merged Quick Guide Pill (replaces duplicate Guide + How it works triggers) */}
          <button
            type="button"
            data-header-guide-btn="true"
            aria-expanded={guideOpen}
            aria-haspopup="dialog"
            onClick={() => setGuideOpen((prev) => !prev)}
            aria-label={t(lang, {
              th: 'เปิดคู่มือด่วนพร้อมเสียง',
              ja: 'クイックガイドを開く',
              ko: '빠른 가이드 열기',
              zh: '開啟語音快速導覽',
              vi: 'Mở hướng dẫn nhanh',
              hi: 'त्वरित गाइड खोलें',
              es: 'Abrir guía rápida',
              en: 'Open Quick Guide',
            })}
            className={`liquid-press inline-flex items-center justify-center gap-1.5 h-9 w-9 sm:w-auto sm:px-3.5 rounded-full border shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] text-xs font-semibold shrink-0 transition-colors ${
              guideOpen
                ? isLightTheme
                  ? 'bg-[#6F8B5F]/20 border-[#6F8B5F]/60 text-[#231F20]'
                  : 'bg-[#C9A25E]/22 border-[#C9A25E]/55 text-[#FFF4DC]'
                : isLightTheme
                  ? 'bg-[#FAF8F6]/85 hover:bg-[#F7E8EE] border-[#F2A7C3]/75 text-[#231F20]'
                  : 'bg-white/[0.06] hover:bg-white/[0.11] border-white/[0.14] text-white/85 hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-[#F3DFB6] shrink-0" />
            <span className="hidden sm:inline whitespace-nowrap">
              {t(lang, {
                th: 'คู่มือ',
                ja: 'ガイド',
                ko: '가이드',
                zh: '導覽',
                vi: 'Hướng dẫn',
                hi: 'गाइड',
                es: 'Guía',
                en: 'Guide',
              })}
            </span>
          </button>

          {/* Quick Language Switcher Pill */}
          <div ref={langMenuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                if (!langMenuOpen && langMenuRef.current) {
                  const rect = langMenuRef.current.getBoundingClientRect();
                  setLangMenuPos({
                    top: rect.bottom + 8,
                    right: Math.max(8, window.innerWidth - rect.right),
                  });
                }
                setLangMenuOpen((v) => !v);
              }}
              aria-label="Switch language"
              aria-expanded={langMenuOpen}
              className={`liquid-press inline-flex items-center justify-center gap-1.5 w-9 h-9 sm:w-auto sm:px-3 rounded-full border shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] text-xs font-semibold shrink-0 ${
                isLightTheme
                  ? 'bg-[#FAF8F6]/85 hover:bg-[#F7E8EE] border-[#F2A7C3]/75 text-[#231F20]'
                  : 'bg-white/[0.06] hover:bg-white/[0.11] border-white/[0.14] text-white/85 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-[#F3DFB6]" />
              <span className="uppercase hidden sm:inline">{activeLanguageInfo.code}</span>
            </button>

            {langMenuOpen &&
              typeof document !== 'undefined' &&
              createPortal(
                <div
                  ref={langPortalRef}
                  role="menu"
                  aria-label="Language selection"
                  style={{
                    position: 'fixed',
                    top: langMenuPos.top,
                    right: langMenuPos.right,
                    zIndex: 9999,
                  }}
                  className="ios-spring-up w-48 p-1.5 rounded-3xl liquid-glass-sheet shadow-[0_24px_60px_rgba(0,0,0,0.68)] space-y-0.5"
                >
                  {HEADER_LOCALE_OPTIONS.map((item) => {
                    const isActive = item.code === displayLocale;
                    const isSuggested = Boolean(suggestedLocale && item.code === suggestedLocale);
                    const highlight = isActive || isSuggested;
                    return (
                      <button
                        key={item.code}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          handleSelectLanguage(item.code);
                          setLangMenuOpen(false);
                        }}
                        className={`liquid-press w-full flex items-center justify-between gap-2 px-3 py-1.5 rounded-2xl text-xs transition-all ${
                          highlight
                            ? isLightTheme
                              ? 'lang-glow-pill text-[#231F20] font-semibold border border-[#6F8B5F]/55'
                              : 'lang-glow-pill text-white font-semibold border border-white/25'
                            : isLightTheme
                              ? 'text-[#342D2F] hover:bg-[#F2A7C3]/22 hover:text-[#231F20] border border-transparent'
                              : 'text-white/75 hover:bg-white/[0.08] hover:text-white border border-transparent'
                        }`}
                      >
                        <span
                          dir={item.dir}
                          className={highlight ? 'lang-shimmer-text font-semibold tracking-[0.01em]' : ''}
                        >
                          {item.nativeLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5 shrink-0">
                          {highlight && (
                            <span
                              aria-hidden="true"
                              className={`lang-pulse-dot w-1.5 h-1.5 rounded-full ${
                                isActive
                                  ? isLightTheme
                                    ? 'bg-[#5E794E] shadow-[0_0_6px_rgba(94,121,78,0.85)]'
                                    : 'bg-[#7DD3FC] shadow-[0_0_8px_rgba(125,211,252,0.9)]'
                                  : isLightTheme
                                    ? 'bg-[#C45B82] shadow-[0_0_6px_rgba(196,91,130,0.85)]'
                                    : 'bg-[#F3DFB6] shadow-[0_0_8px_rgba(243,223,182,0.9)]'
                              }`}
                            />
                          )}
                          <span className={`font-mono-tabular text-[10px] uppercase ${isLightTheme ? 'text-[#61565A]' : 'text-white/60'}`}>
                            {item.code}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>,
                document.body
              )}
          </div>

          {/* Sleek Liquid Glass Avatar + Attached Compact Settings Gear Wheel */}
          <div
            className={`inline-flex items-center rounded-full border shadow-[inset_0_1px_0_rgba(255,255,255,0.24)] shrink-0 ${
              isLightTheme
                ? 'bg-[#FAF8F6]/85 border-[#F2A7C3]/75'
                : 'bg-white/[0.08] border-white/[0.18]'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setSettingsInitialSection('profile');
                setSettingsOpen(true);
              }}
              aria-label={t(lang, {
                th: 'เปลี่ยนรูปโปรไฟล์และอวาตาร์',
                ja: 'プロフィール画像・アバターを変更',
                ko: '프로필 사진 및 아바타 변경',
                zh: '更換個人頭像與徽章',
                vi: 'Đổi ảnh đại diện & biểu tượng',
                hi: 'प्रोफ़ाइल चित्र व अवतार बदलें',
                es: 'Cambiar avatar y perfil',
                en: 'Switch profile avatar',
              })}
              title={headerDisplayName}
              className="liquid-press inline-flex items-center justify-center sm:gap-1.5 h-9 pl-1 pr-1 sm:pr-2 rounded-l-full hover:bg-white/[0.08] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4AF6A]"
            >
              <span className="relative inline-flex items-center justify-center w-7 h-7 rounded-full overflow-hidden shrink-0 ring-1 ring-white/30">
                {effectiveGooglePhoto && !preferCustomAvatar && !headerAvatarImgFailed ? (
                  <img
                    src={effectiveGooglePhoto}
                    alt={headerDisplayName}
                    referrerPolicy="no-referrer"
                    onError={() => setHeaderAvatarImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <AvatarBadge
                    avatarId={profile.avatarId || 'moon_empress'}
                    size="sm"
                    className="w-full h-full !rounded-full border-0"
                  />
                )}
              </span>
              <span className="hidden xl:inline max-w-[104px] truncate text-xs font-semibold text-white">
                {headerDisplayName}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSettingsInitialSection('profile');
                setSettingsOpen(true);
              }}
              aria-label="Settings"
              title="Settings"
              className="liquid-press inline-flex items-center justify-center w-8 h-9 pr-1 rounded-r-full border-l border-white/[0.12] text-white/75 hover:text-[#F3DFB6] hover:bg-white/[0.08] transition-colors shrink-0"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slim Floating Guided Cross-Vertical Journey Progress Bar (only active in Journey Mode) */}
      {journeyActive && activeJourneyStep && (
        <GuidedJourneyProgressBar
          lang={lang}
          activeStep={activeJourneyStep}
          completedSteps={journeyCompletedSteps}
          isMeridianTheme={isMeridianActive}
          onJumpStep={goToJourneyStep}
          onExitJourney={handleExitJourney}
        />
      )}

      {/* FLOATING GLASS ISLAND WORKSPACE ROW: Left Rail · Center Stage · Right Companion (Zero hard dividing lines) */}
      <div className="relative flex-1 min-h-0 flex gap-3 overflow-hidden">
        <TempleLeftSidebar
          lang={lang}
          activePortal={portal}
          mobileOpen={mobileNavOpen}
          patronUnlocked={patronUnlocked}
          profile={profile}
          onCloseMobile={() => setMobileNavOpen(false)}
          onSelectPortal={navigatePortal}
        />

        {/* CENTER STAGE: Floating Rounded Liquid Glass Island */}
        <main
          ref={centerScrollRef}
          className="relative z-10 flex-1 min-w-0 min-h-0 h-full rounded-[24px] sm:rounded-[28px] liquid-glass-island overflow-y-auto overflow-x-hidden overscroll-contain chamber-scrollbar"
        >
          <ThemeAtmosphereLayer slot="center-frame" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={portal}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[1520px] mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-12 min-w-0"
            >
              {/* Refined Inner Sanctuary Room Header (chambers with banners render their own integrated header) */}
              {portal !== 'home' && !hasMergedBanner && (
                <div className="mb-8 space-y-2.5 max-w-3xl">
                  <div className="inline-flex items-center gap-2 text-xs font-medium text-white/65">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: activeTheme.swatchStyle }}
                      aria-hidden="true"
                    />
                    <PortalVisualIcon portal={portal} className="w-4 h-4 shrink-0 text-[#F3DFB6]" />
                    <span>{currentMeta.shortTitle[lang]}</span>
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-bold tracking-[-0.03em] text-white text-balance">
                    {currentMeta.title[lang]}
                  </h1>
                  <p className="text-base sm:text-lg font-normal text-white/65 leading-relaxed">
                    {currentMeta.tagline[lang]}
                  </p>
                  {(() => {
                    const whisper = buildPortalWhisper(profile, portal, lang);
                    if (!whisper) return null;
                    return (
                      <p className="pt-2 text-sm font-normal text-[#F3DFB6]/85 leading-relaxed">
                        {whisper}
                      </p>
                    );
                  })()}
                </div>
              )}

              {/* Active Sanctuary Room */}
              {portal === 'home' ? (
                <SanctuaryHome
                  lang={lang}
                  profile={profile}
                  occasion={occasion}
                  isGoogleAuth={Boolean(googleUser)}
                  authBusy={authBusy}
                  companion={companion}
                  justLoggedIn={justLoggedIn}
                  showFirstVisit={showFirstVisit}
                  onDismissFirstVisit={handleDismissFirstVisit}
                  onDismissPostLogin={() => setJustLoggedIn(false)}
                  onSelectAvatar={(avatarId) => persistProfileUpdate((prev) => ({ ...prev, avatarId }))}
                  onSelectCompanion={handleVisitorSelectCompanion}
                  onGoogleSignIn={handleGoogleSignIn}
                  onCompleteQuest={handleCompleteQuest}
                  empowermentLogs={empowermentLogs}
                  onSaveEmpowermentLog={handleSaveEmpowermentLog}
                  onSaveDobAndGender={(nextDob, nextGender) =>
                    persistProfileUpdate((prev) => ({ ...prev, dob: nextDob, gender: nextGender }))
                  }
                  onSeedLottery={handleSeedLottery}
                  onSelectPortal={navigatePortal}
                  onOpenProfile={() => setProfileModalOpen(true)}
                  onDailyCheckIn={handleDailyCheckIn}
                  onQuickSituationCrystal={handleQuickSituationCrystal}
                  onQuickSituationCommunity={handleQuickSituationCommunity}
                  onLocalizeRegion={(region) =>
                    persistProfileUpdate((prev) => ({ ...prev, region }))
                  }
                  onOpenPrivacy={() => {
                    setSettingsInitialSection('sanctuary');
                    setSettingsOpen(true);
                  }}
                  onDownloadData={handleDownloadMyData}
                  onRequestDeleteAccount={handleDeleteAccount}
                />
              ) : (
                <Suspense fallback={<PortalLoadingFallback />}>
                  {portal === 'birthday' && (
                    <BirthdayPortal
                      lang={lang}
                      profile={profile}
                      onUpdateDob={(nextDob, nextGender) =>
                        persistProfileUpdate((prev) => ({
                          ...prev,
                          dob: nextDob,
                          ...(nextGender ? { gender: nextGender } : {}),
                        }))
                      }
                      onSaveReading={handleSaveReading}
                      onConsumeDeepPass={handleConsumeDeepPass}
                      onOpenPasses={() => setPassesModalOpen(true)}
                      onNavigatePortal={navigatePortal}
                      onSeedLottery={handleSeedLottery}
                      onJourneyCapture={handleCaptureJourneyBirthday}
                    />
                  )}
                  {portal === 'meridian' && (
                    <MeridianPortal
                      lang={lang}
                      profile={profile}
                      onUpdateBirthProfile={(nextDob, nextBirthTime, nextGender) =>
                        persistProfileUpdate((prev) => ({
                          ...prev,
                          dob: nextDob,
                          ...(nextBirthTime !== undefined ? { birthTime: nextBirthTime } : {}),
                          ...(nextGender ? { gender: nextGender } : {}),
                        }))
                      }
                      onSaveReading={handleSaveReading}
                      onJourneyCapture={handleCaptureJourneyMeridian}
                    />
                  )}
                  {portal === 'tarot' && (
                    <TarotPortal
                      lang={lang}
                      profile={profile}
                      onSaveReading={handleSaveReading}
                      onConsumeDeepPass={handleConsumeDeepPass}
                      onOpenPasses={() => setPassesModalOpen(true)}
                      onSeedLottery={handleSeedLottery}
                      onResonanceSignal={handleResonanceSignal}
                      onJourneyCapture={handleCaptureJourneyTarot}
                    />
                  )}
                  {portal === 'wisdom' && (
                    <SacredWisdomPortal
                      lang={lang}
                      profile={profile}
                      activeTradition={activeWisdomTradition}
                      onChangeTradition={setActiveWisdomTradition}
                      onSaveReading={handleSaveReading}
                      onJourneyCapture={handleCaptureJourneyWisdom}
                      cloudStreak={cloudWisdomStreak}
                      cloudBookmarks={cloudWisdomBookmarks}
                      onSyncWisdomState={(nextStreak, nextBookmarks) => {
                        setCloudWisdomStreak(nextStreak);
                        setCloudWisdomBookmarks(nextBookmarks);
                        if (googleUser?.uid) {
                          void syncCloudWisdomState(
                            googleUser.uid,
                            nextStreak,
                            nextBookmarks
                          ).catch((err) => {
                            console.error('Failed to sync wisdom state:', err);
                          });
                        }
                      }}
                    />
                  )}
              {portal === 'dream' && (
                <DreamPortal
                  lang={lang}
                  profile={profile}
                  onSaveReading={handleSaveReading}
                  onConsumeDeepPass={handleConsumeDeepPass}
                  onOpenPasses={() => setPassesModalOpen(true)}
                  onSeedLottery={handleSeedLottery}
                  onResonanceSignal={handleResonanceSignal}
                  onJourneyCapture={handleCaptureJourneyDream}
                />
              )}
              {portal === 'lottery' && (
                <LotteryPortal
                  lang={lang}
                  profile={profile}
                  seededNumbers={seededLotteryNumbers}
                  onSaveReading={handleSaveReading}
                  onConsumeDeepPass={handleConsumeDeepPass}
                  onOpenPasses={() => setPassesModalOpen(true)}
                  onJourneyCapture={handleCaptureJourneyLottery}
                />
              )}
              {portal === 'crystal' && (
                <CrystalPortal
                  lang={lang}
                  profile={profile}
                  initialSituationTopic={crystalSituationTopic}
                  onClearInitialSituation={() => setCrystalSituationTopic(null)}
                  onSaveReading={handleSaveReading}
                  onConsumeDeepPass={handleConsumeDeepPass}
                  onOpenPasses={() => setPassesModalOpen(true)}
                  onShareToCommunity={handleShareToCommunity}
                  onResonanceSignal={handleResonanceSignal}
                />
              )}
              {portal === 'horoscope' && (
                <HoroscopePortal
                  lang={lang}
                  profile={profile}
                  onUpdateDob={(nextDob) => persistProfileUpdate((prev) => ({ ...prev, dob: nextDob }))}
                  onSaveReading={handleSaveReading}
                  onConsumeDeepPass={handleConsumeDeepPass}
                  onOpenPasses={() => setPassesModalOpen(true)}
                />
              )}
              {portal === 'ouija' && (
                <OuijaPortal
                  lang={lang}
                  profile={profile}
                  onSaveReading={handleSaveReading}
                  onConsumeDeepPass={handleConsumeDeepPass}
                  onOpenPasses={() => setPassesModalOpen(true)}
                />
              )}
              {portal === 'archetype' && (
                <ArchetypePortal
                  lang={lang}
                  profile={profile}
                  onSaveReading={handleSaveReading}
                />
              )}
              {portal === 'holistic' && (
                <HolisticReportPortal
                  lang={lang}
                  profile={profile}
                  onSelectPortal={navigatePortal}
                  onSaveReading={handleSaveReading}
                />
              )}
              {portal === 'community' && (
                <CommunityPortal
                  lang={lang}
                  profile={profile}
                  draftTopic={communityDraft?.topic || null}
                  draftCrystal={communityDraft?.crystal || null}
                  onClearDraft={() => setCommunityDraft(null)}
                  onOpenProfile={() => setProfileModalOpen(true)}
                />
              )}
              {isPatronChamber(portal) && (() => {
                const trialInfo = getPatronTrialStatus(portal);
                const trialSessionActive = Boolean(activeTrialChambers[portal]);
                const canEnter = patronUnlocked || trialSessionActive;

                if (!canEnter) {
                  return (
                    <PatronKeyGate
                      chamber={portal}
                      lang={lang}
                      profile={profile}
                      patronStatus={patronStatus}
                      isGoogleAuth={Boolean(googleUser)}
                      googleUserEmail={googleUser?.email || undefined}
                      onRequestSignIn={() => void handleGoogleSignIn()}
                      onSelectChamber={(target) => navigatePortal(target)}
                      trialAvailable={!trialInfo.used}
                      onUseFreeTry={() => {
                        consumePatronTrial(portal);
                        setActiveTrialChambers((prev) => ({ ...prev, [portal]: true }));
                      }}
                    />
                  );
                }

                return (
                  <div className="space-y-3">
                    {!patronUnlocked && trialSessionActive && (
                      <div className="px-3.5 py-2 rounded-xl border border-[#C9A25E]/35 bg-[#C9A25E]/[0.10] text-xs text-[#F5E3BC] flex items-center justify-between gap-2">
                        <span>
                          {t(lang, {
                            th: 'โหมดทดลองใช้ฟรี · 1 ใน 1 ครั้งสำหรับห้องนี้',
                            ja: '無料お試し中 · この部屋の1回体験',
                            ko: '무료 체험 중 · 이 공간 1회 체험',
                            zh: '免費體驗中 · 此殿堂 1/1 次',
                            vi: 'Đang dùng thử miễn phí · 1/1 lượt',
                            hi: 'निःशुल्क अनुभव · 1/1 बार',
                            es: 'Prueba gratis · 1 de 1',
                            en: 'Free preview · 1 of 1 for this chamber',
                          })}
                        </span>
                      </div>
                    )}
                    {isFounder && !patronStatus.unlocked && (
                      <div className="px-3.5 py-1.5 rounded-xl border border-[#C9A25E]/25 bg-[#C9A25E]/[0.07] text-[11px] text-[#EAD5A7]/85 inline-flex items-center gap-1.5">
                        <span>Founder Access</span>
                      </div>
                    )}
                    {portal === 'oracle_scanner' && (
                      <OracleScannerPortal
                        lang={lang}
                        profile={profile}
                        onSaveReading={handleSaveReading}
                        onOpenVault={() => navigatePortal('private_vault')}
                      />
                    )}
                    {portal === 'ghost_mirror' && (
                      <GhostMirrorPortal
                        lang={lang}
                        profile={profile}
                        onSaveReading={handleSaveReading}
                        onOpenVault={() => navigatePortal('private_vault')}
                      />
                    )}
                    {portal === 'threshold_check' && (
                      <ThresholdCheckPortal
                        lang={lang}
                        profile={profile}
                        onSaveReading={handleSaveReading}
                        onOpenVault={() => navigatePortal('private_vault')}
                      />
                    )}
                    {portal === 'cleanser_reset' && (
                      <CleanserResetPortal
                        lang={lang}
                        profile={profile}
                        onSaveReading={handleSaveReading}
                        onOpenVault={() => navigatePortal('private_vault')}
                      />
                    )}
                    {portal === 'sign_ledger' && (
                      <SignLedgerPortal
                        lang={lang}
                        profile={profile}
                        onSaveReading={handleSaveReading}
                        onOpenVault={() => navigatePortal('private_vault')}
                      />
                    )}
                    {portal === 'private_vault' && (
                      <PrivateVaultPortal
                        lang={lang}
                        profile={profile}
                        history={history}
                        patronStatus={{ ...patronStatus, unlocked: patronUnlocked }}
                        onSelectPortal={navigatePortal}
                      />
                    )}
                  </div>
                );
              })()}
            </Suspense>
          )}
            </motion.div>
          </AnimatePresence>
        </main>

        <TempleRightSidebar
          lang={lang}
          activePortal={portal}
          profile={profile}
          occasion={occasion}
          onSelectPortal={navigatePortal}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenGuide={() => setGuideOpen(true)}
          onOpenDm={() => {
            setHasUnreadDm(false);
            setDmOpen(true);
          }}
          hasUnreadDm={hasUnreadDm}
        />
      </div>

      {/* Guided Journey Next-Step Strip (stacked cleanly above bottom dock — zero overlap) */}
      {journeyActive && activeJourneyStep && (
        <GuidedJourneyActionFooter
          lang={lang}
          activeStep={activeJourneyStep}
          hasInteractedCurrent={Boolean(journeyCompletedSteps[activeJourneyStep])}
          onContinueNext={handleContinueJourneyStep}
        />
      )}

      {/* Permanent Docked Bottom Bar (Zero Content Overlap · Quick Actions · Audio Toggle · Chambers) */}
      <SanctuarySubBar
        lang={lang}
        activePortal={portal}
        activeTradition={activeWisdomTradition}
        onSelectTradition={(tradId) => {
          setActiveWisdomTradition(tradId);
          navigatePortal('wisdom');
        }}
        onSelectPortal={navigatePortal}
        activeAnimal={activeLivingAnimal}
        onSelectAnimal={(_animalId, compId) => {
          handleVisitorSelectCompanion(compId);
        }}
        birdKind={birdKind}
        onSelectBird={handleSelectBird}
        hasUnreadDm={hasUnreadDm}
        onOpenDm={() => {
          setHasUnreadDm(false);
          setDmOpen(true);
        }}
        onOpenGuide={() => setGuideOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        isAdmin={isAdmin}
        onOpenAdminStudio={() => setAdminStudioOpen(true)}
      />

      {/* Lazy-Loaded Profile / Google Sign-In / Journal Modal */}
      {profileModalOpen && (
        <Suspense fallback={null}>
          <ProfileModal
            open={profileModalOpen}
            initialTab={profileModalInitialTab}
            lang={lang}
            profile={profile}
            history={history}
            isGoogleAuth={Boolean(googleUser)}
            googleUserEmail={googleUser?.email || undefined}
            authBusy={authBusy}
            authError={authError}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
            onClose={() => setProfileModalOpen(false)}
            onSaveProfile={(next) => {
              const sanitized: UserProfile = {
                ...next,
                signedIn: Boolean(googleUser && next.signedIn && googleUser.email),
                voiceAutoRead: false,
              };
              const wasSignedIn = profile.signedIn;
              persistProfileUpdate(() => sanitized);
              if ((sanitized.nickname || sanitized.name) && sanitized.dob) {
                saveOnboardingState({
                  name: sanitized.nickname || sanitized.name,
                  dob: sanitized.dob,
                  gender: sanitized.gender,
                  completed: true,
                });
              }
              if (!wasSignedIn && sanitized.signedIn) {
                handleDismissFirstVisit();
                setJustLoggedIn(true);
              }
            }}
            onDeleteReading={handleDeleteReading}
            onClearHistory={handleClearHistory}
            onImportReadings={handleImportReadings}
            onOpenPasses={() => setPassesModalOpen(true)}
            onReplayWelcome={() => setWelcomeVideoOpen(true)}
            onStartJourney={startGuidedJourney}
            onResetOnboarding={handleResetOnboarding}
          />
        </Suspense>
      )}

      {/* Lazy-Loaded Deep Reading Passes Modal */}
      {passesModalOpen && (
        <Suspense fallback={null}>
          <PassesModal
            open={passesModalOpen}
            lang={lang}
            currentPasses={profile.deepPasses}
            onClose={() => setPassesModalOpen(false)}
            onAddPasses={(count) => {
              persistProfileUpdate((prev) => ({ ...prev, deepPasses: prev.deepPasses + count }));
            }}
          />
        </Suspense>
      )}

      {/* Lazy-Loaded Direct Messages Drawer */}
      {dmOpen && (
        <Suspense fallback={null}>
          <DirectMessagesDrawer
            open={dmOpen}
            lang={lang}
            profile={profile}
            activePortal={portal}
            onClose={() => setDmOpen(false)}
            onOpenCircle={() => {
              setDmOpen(false);
              navigatePortal('community');
            }}
          />
        </Suspense>
      )}

      {/* Lazy-Loaded Sanctuary Guide Drawer */}
      {guideOpen && (
        <Suspense fallback={null}>
          <MysticGuideDrawer
            open={guideOpen}
            lang={lang}
            onClose={() => setGuideOpen(false)}
            onSelectPortal={(target) => {
              setGuideOpen(false);
              navigatePortal(target);
            }}
            onReplayWelcome={() => {
              setGuideOpen(false);
              setWelcomeVideoOpen(true);
            }}
          />
        </Suspense>
      )}

      {/* Lazy-Loaded Integrated Settings Drawer */}
      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsDrawer
            open={settingsOpen}
            initialSection={settingsInitialSection}
            lang={lang}
            profile={profile}
            googlePhotoURL={effectiveGooglePhoto || undefined}
            preferCustomAvatar={preferCustomAvatar}
            historyCount={history.length}
            darkMode={darkMode}
            textScale={profile.textScale || 'standard'}
            voiceAutoRead={profile.voiceAutoRead}
            spellPuffEnabled={spellPuffEnabled}
            reducedMotion={reducedMotion}
            companion={companion}
            isGoogleAuth={Boolean(googleUser)}
            authBusy={authBusy}
            authError={authError}
            isAdmin={isAdmin}
            onClose={() => setSettingsOpen(false)}
            onSelectLanguage={handleSelectLanguage}
            onToggleDarkMode={() => setDarkMode((d) => !d)}
            onSelectTextScale={handleSelectTextScale}
            onToggleVoiceAutoRead={() => {
              persistProfileUpdate((prev) => ({ ...prev, voiceAutoRead: false }));
            }}
            onToggleSpellPuff={() => setSpellPuffEnabled((v) => !v)}
            onToggleReducedMotion={() => setReducedMotion((v) => !v)}
            onSelectCompanion={handleVisitorSelectCompanion}
            onUpdateProfileDetails={({ name, dob, gender }) => {
              persistProfileUpdate((prev) => ({
                ...prev,
                signedIn: prev.signedIn && Boolean(prev.email),
                name: name || prev.name,
                nickname: name || prev.nickname,
                dob,
                gender,
              }));
              saveOnboardingState({
                name: name || profile.nickname || profile.name,
                dob,
                gender,
                completed: true,
              });
            }}
            onSelectAvatar={(avatarId) => {
              updatePreferCustomAvatar(true);
              persistProfileUpdate((prev) => ({ ...prev, avatarId }));
            }}
            onUseGooglePhoto={() => updatePreferCustomAvatar(false)}
            onOpenJournal={() => openProfileTab('journal')}
            onStartJourney={startGuidedJourney}
            onReplayWelcome={() => setWelcomeVideoOpen(true)}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
            onResetOnboarding={handleResetOnboarding}
            onOpenAdminStudio={() => setAdminStudioOpen(true)}
            onTogglePersonalization={() =>
              persistProfileUpdate((prev) => ({
                ...prev,
                personalizationConsent: prev.personalizationConsent === false,
              }))
            }
            onDownloadData={handleDownloadMyData}
            onDeleteAccount={handleDeleteAccount}
          />
        </Suspense>
      )}

      {/* Behavior-Driven Articulated Spirit Animal & Songbird (Desktop/Tablet only so mobile buttons stay completely unobstructed) */}
      {!customUploadedRecord && (
        <div className="hidden md:block">
          <LivingSanctuaryAnimals
            lang={lang}
            activePortal={portal}
            animalKind={activeLivingAnimal}
            birdKind={birdKind}
            groundSquad={companionSquad.groundIds}
            birdSquad={companionSquad.birdIds}
            reducedMotion={reducedMotionOverride}
          />
        </div>
      )}

      {/* Optional Lazy-Loaded Custom Admin-Uploaded 3D .GLB Companion */}
      {customUploadedRecord && (
        <Suspense fallback={null}>
          <SanctuaryCompanion3D
            kind={companion}
            activeRecord={customUploadedRecord}
            publishedCompanions={publishedCompanions}
            lang={lang}
            anchorPosition={companionPositionOverride || globalCompanionSettings.defaultPosition}
            quality={globalCompanionSettings.defaultQuality}
            focusReadingMode={focusReadingMode}
            reducedMotionOverride={reducedMotionOverride}
            cosmeticGoldenCollar={cosmeticGoldenCollar}
            cosmeticFireflyGlow={cosmeticFireflyGlow}
          />
        </Suspense>
      )}

      {/* Verified Admin Only: Lazy-Loaded Slide-Over Animal Companion Studio */}
      {isAdmin && adminStudioOpen && (
        <Suspense fallback={null}>
          <AdminCompanionDrawer
            open={adminStudioOpen}
            onClose={() => setAdminStudioOpen(false)}
            companions={allCompanions}
            globalSettings={globalCompanionSettings}
            onSelectActiveLocal={(nextId) => {
              setHasVisitorCompanionOverride(false);
              setCompanion(nextId);
            }}
          />
        </Suspense>
      )}
      {/* Guided Journey Non-Blocking Transition Veil */}
      {journeyActive && activeJourneyStep && (
        <JourneyTransitionVeil
          transitionKey={journeyTransitionKey}
          step={activeJourneyStep}
          lang={lang}
        />
      )}

      {/* First-Time Welcome Video Overlay (with automatic 10-second animated storyboard fallback) */}
      <WelcomeVideoOverlay
        open={welcomeVideoOpen}
        lang={lang}
        onSkip={() => {
          markWelcomeVideoSeen();
          setWelcomeVideoOpen(false);
        }}
        onBeginJourney={startGuidedJourney}
      />

      {/* Final Illuminated Report Scroll (Karmakura Destiny Scroll) */}
      <IlluminatedReportScroll
        open={destinyScrollOpen}
        lang={lang}
        profile={profile}
        dossier={resolvedScrollDossier}
        onClose={() => setDestinyScrollOpen(false)}
        onSaveToProfile={(dossier) => {
          handleSaveReading({
            portal: 'meridian',
            title: t(lang, {
              th: `ม้วนรายงานชะตากรรม · ${dossier.tarot.cardName} · ${dossier.meridian.passageTitle}`,
              ja: `運命の巻物 · ${dossier.tarot.cardName} · ${dossier.meridian.passageTitle}`,
              ko: `운명의 두루마리 · ${dossier.tarot.cardName} · ${dossier.meridian.passageTitle}`,
              zh: `命運啟明卷軸 · ${dossier.tarot.cardName} · ${dossier.meridian.passageTitle}`,
              vi: `Cuộn Định Mệnh · ${dossier.tarot.cardName} · ${dossier.meridian.passageTitle}`,
              hi: `भाग्य स्क्रॉल · ${dossier.tarot.cardName} · ${dossier.meridian.passageTitle}`,
              es: `Pergamino del Destino · ${dossier.tarot.cardName} · ${dossier.meridian.passageTitle}`,
              en: `Destiny Scroll · ${dossier.tarot.cardName} · ${dossier.meridian.passageTitle}`,
            }),
            summary: `${dossier.birthday.ageLine} | Tarot: ${dossier.tarot.cardName} | Dream: ${dossier.dream.symbolTitle} | Numbers: ${dossier.lottery.numbers.join('-')} | Wisdom: “${dossier.wisdom.quote}” | Meridian: ${dossier.meridian.passageTitle} (${dossier.meridian.countdownFull})`,
          });
        }}
      />
    </div>
  );
}

export default App;
