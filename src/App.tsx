import React, { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Settings } from 'lucide-react';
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
import { buildLiveOccasionGreeting } from './lib/occasionEngine';
import { PORTAL_THEMES } from './lib/portalTheme';
import type { QuestCompletionPayload } from './components/SoulResonanceQuest';
import {
  detectInitialLanguage,
  detectInitialPortal,
  getLanguageDirection,
  PORTAL_ORDER,
  PORTALS,
  SUPPORTED_LANGUAGES,
  t,
  UI_COPY,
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
  clearCloudReadings,
  deleteCloudReading,
  EmpowermentLogEntry,
  loadCloudEmpowermentLogs,
  loadCloudReadings,
  loadCloudUserProfileWithSync,
  saveCloudEmpowermentLog,
  saveCloudReading,
  signInWithGooglePopup,
  signOutGoogle,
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
import { FlowNavSlider } from './components/FlowNavSlider';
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
  preferredLang: 'th',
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
  const [lang, setLang] = useState<Language>(() => detectInitialLanguage());
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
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

  const [profile, setProfile] = useState<UserProfile>(() => {
    if (typeof window === 'undefined') return DEFAULT_PROFILE;
    const onboarded = readOnboardingState();
    try {
      const raw = window.localStorage.getItem(STORAGE_PROFILE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_PROFILE,
          ...parsed,
          name: parsed.name || onboarded.name || '',
          nickname: parsed.nickname || onboarded.name || '',
          dob: parsed.dob || onboarded.dob || '',
          gender: parsed.gender || onboarded.gender || 'unspecified',
          voiceAutoRead: false,
        };
      }
    } catch {
      // ignore
    }
    if (onboarded.name || onboarded.dob) {
      return {
        ...DEFAULT_PROFILE,
        signedIn: Boolean(onboarded.name),
        name: onboarded.name,
        nickname: onboarded.name,
        dob: onboarded.dob,
        gender: onboarded.gender,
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

  const [birdKind, setBirdKind] = useState<LivingBirdKind>(() => {
    if (typeof window === 'undefined') return 'robin';
    try {
      const saved = window.localStorage.getItem(STORAGE_BIRD_KEY) as LivingBirdKind | null;
      if (saved === 'robin' || saved === 'mystic_bird' || saved === 'none') return saved;
    } catch {
      // ignore
    }
    return 'robin';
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
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [dmOpen, setDmOpen] = useState(false);
  const [hasUnreadDm, setHasUnreadDm] = useState(true);
  const [guideOpen, setGuideOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsInitialSection, setSettingsInitialSection] = useState<'profile' | 'voice' | 'sanctuary'>('profile');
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
    SUPPORTED_LANGUAGES.find((item) => item.code === lang) || SUPPORTED_LANGUAGES[0];
  const occasion = useMemo(
    () => buildLiveOccasionGreeting(now, lang, profile),
    [now, lang, profile]
  );

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeAuth(async (user) => {
      if (!active) return;
      setGoogleUser(user);
      if (!user) return;

      try {
        const bundle = await loadCloudUserProfileWithSync(user.uid);
        if (!active) return;

        const cloudProfile = bundle?.profile || null;
        const cloudSync = bundle?.sync;

        const base = profileRef.current;
        const mergedProfile: UserProfile = {
          ...base,
          ...(cloudProfile || {}),
          signedIn: true,
          name: cloudProfile?.name || base.name || user.displayName || '',
          email: user.email || base.email || '',
          photoURL: user.photoURL || '',
          region: cloudProfile?.region || base.region || detectRegionFromTimezone(),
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
          await syncCloudUserProfile(user.uid, mergedProfile);
        }

        const [cloudReadings, cloudLogs] = await Promise.all([
          loadCloudReadings(user.uid),
          loadCloudEmpowermentLogs(user.uid),
        ]);
        if (!active) return;

        if (cloudReadings.length > 0) setHistory(cloudReadings);
        if (cloudLogs.length > 0) setEmpowermentLogs(cloudLogs);
      } catch (err) {
        console.error('Failed to sync cloud sanctuary data:', err);
      }
    });

    return () => {
      active = false;
      unsubscribe();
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
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [darkMode]);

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
    document.documentElement.lang = lang;
    document.documentElement.dir = getLanguageDirection(lang);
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
      window.localStorage.setItem('karmakura_lang', lang);
    } catch {
      // ignore
    }
  }, [lang, portal, currentMeta]);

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

  const handleCompleteOnboarding = useCallback(
    (payload: { name: string; dob: string; gender: UserProfile['gender'] }) => {
      stopSpeaking();
      saveOnboardingState({
        name: payload.name,
        dob: payload.dob,
        gender: payload.gender || 'unspecified',
        completed: true,
      });
      markWelcomeVideoSeen();
      persistProfileUpdate((prev) => ({
        ...prev,
        signedIn: true,
        name: payload.name,
        nickname: payload.name,
        dob: payload.dob,
        gender: payload.gender || prev.gender || 'unspecified',
        preferredLang: lang,
        voiceAutoRead: false,
      }));
      setShowFirstVisit(false);
      setWelcomeVideoOpen(false);
      setOnboardingComplete(true);
    },
    [lang, persistProfileUpdate]
  );

  const handleResetOnboarding = useCallback(() => {
    stopSpeaking();
    clearOnboardingState();
    setSettingsOpen(false);
    setProfileModalOpen(false);
    setWelcomeVideoOpen(false);
    setOnboardingComplete(false);
  }, []);

  const handleGoogleSignIn = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const user = await signInWithGooglePopup();
      const nextProfile: UserProfile = {
        ...profileRef.current,
        signedIn: true,
        name: profileRef.current.name || user.displayName || '',
        email: user.email || '',
        photoURL: user.photoURL || '',
        region: profileRef.current.region || detectRegionFromTimezone(),
        preferredLang: lang,
      };
      setProfile(nextProfile);
      if (user.photoURL) {
        updatePreferCustomAvatar(false);
      }
      await syncCloudUserProfile(user.uid, nextProfile);
      handleDismissFirstVisit();
      setJustLoggedIn(true);
      setProfileModalOpen(false);
      navigatePortal('home');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setAuthError(
          t(lang, {
            th: 'ไม่สามารถเชื่อมต่อบัญชี Google ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง',
            ja: 'Google ログインを完了できませんでした。もう一度お試しください。',
            ko: 'Google 로그인을 완료하지 못했습니다. 다시 시도해 주세요.',
            zh: '暫時無法完成 Google 登入，請稍後再試。',
            vi: 'Không thể đăng nhập Google lúc này. Vui lòng thử lại.',
            hi: 'अभी Google साइन इन पूरा नहीं हो सका। कृपया पुनः प्रयास करें।',
            es: 'No pudimos completar el acceso con Google. Inténtalo de nuevo.',
            en: 'Could not complete Google Sign-In right now. Please try again.',
          })
        );
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleSignOut = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOutGoogle();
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
        window.scrollTo({ top: 0, behavior: 'smooth' });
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
      if (profileRef.current.personalizationConsent === false) return;
      persistProfileUpdate((prev) => ({
        ...prev,
        lastPortalSymbol: signal.symbol.slice(0, 80),
        dominantElement: signal.element || prev.dominantElement || 'none',
        focusTopic: signal.topic || prev.focusTopic || 'peace',
        resonanceDepth: Math.min(1000, (prev.resonanceDepth || 0) + 1),
      }));
    },
    [persistProfileUpdate]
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

  const handleSelectLanguage = (nextLang: Language) => {
    setLang(nextLang);
    persistProfileUpdate((prev) => ({ ...prev, preferredLang: nextLang }));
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

  if (!onboardingComplete) {
    return (
      <StepOnboardingGate
        lang={lang}
        darkMode={darkMode}
        initialName={profile.nickname || profile.name}
        initialDob={profile.dob}
        initialGender={profile.gender}
        isGoogleAuth={Boolean(googleUser)}
        authBusy={authBusy}
        authError={authError}
        onSelectLanguage={handleSelectLanguage}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onGoogleSignIn={handleGoogleSignIn}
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

  return (
    <div
      style={{ '--chamber-accent': activeTheme.hex } as React.CSSProperties}
      className={`h-[100dvh] max-h-[100dvh] overflow-hidden flex flex-col transition-colors duration-300 ${
        isMeridianActive
          ? 'meridian-observatory-bg text-[#FAF4EC]'
          : 'bg-[#F6F2EA] text-[#141210] dark:bg-[#090B12] dark:text-[#FAF6EE]'
      }`}
      onTouchStart={(e) => {
        const targetEl = e.target as HTMLElement | null;
        if (
          targetEl?.closest('[data-flow-slider]') ||
          targetEl?.closest('[data-slide-reader]') ||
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
        if (Math.abs(dx) > 85 && Math.abs(dy) < 55) {
          stepPortal(dx < 0 ? 1 : -1);
        }
      }}
    >
      {/* Fixed Compact Top Header + Center-Locked Luminous Tab Carousel */}
      <header
        className={`shrink-0 z-40 backdrop-blur-md border-b transition-[background-color,border-color] duration-300 ${
          isMeridianActive
            ? 'bg-[#0B0710]/94 border-[#C83E4D]/22'
            : 'bg-[#F6F2EA]/94 dark:bg-[#090B12]/94 border-black/6 dark:border-[#D4AF6A]/14'
        }`}
      >
        <div className="sanctuary-header-inner max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-8 h-9 sm:h-11 flex items-center justify-between gap-2 sm:gap-4">
          {/* LEFT: Minimal Emblem + Wordmark */}
          <a
            href={getPortalHref('home', lang)}
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                navigatePortal('home');
              }
            }}
            className="group inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] rounded-lg"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-lg overflow-hidden shrink-0">
              <KarmakuraLogoMark className="w-6 h-6 sm:w-7 sm:h-7 shrink-0" />
            </span>
            <span
              className={`text-base sm:text-lg font-display font-semibold tracking-tight ${
                isMeridianActive ? 'text-[#F5DFA9]' : 'neon-rainbow-text'
              }`}
            >
              Karmakura
            </span>
          </a>

          {/* RIGHT: Circular User Avatar (Google Sync + Selective Match) + Gear-Wheel Settings */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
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
              title={profile.nickname || profile.name || copy.profile}
              className={`relative inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden border transition-all shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] hover:scale-105 ${
                isMeridianActive
                  ? 'border-[#D4AF6A]/65 hover:border-[#F5DFAC]'
                  : 'border-[#B88A3B]/55 dark:border-[#D4AF6A]/55 hover:border-[#D4AF6A]'
              }`}
            >
              {effectiveGooglePhoto && !preferCustomAvatar && !headerAvatarImgFailed ? (
                <img
                  src={effectiveGooglePhoto}
                  alt={profile.nickname || profile.name || copy.profile}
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
            </button>

            <button
              type="button"
              onClick={() => {
                setSettingsInitialSection('profile');
                setSettingsOpen(true);
              }}
              aria-label={t(lang, {
                th: 'ตั้งค่า โปรไฟล์ เสียง และภาษา',
                ja: '設定・プロフィール・音声',
                ko: '설정 · 프로필 · 음성',
                zh: '設定・個人檔案・語音',
                vi: 'Cài đặt · Hồ sơ · Giọng đọc',
                hi: 'सेटिंग्स · प्रोफ़ाइल · वाणी',
                es: 'Ajustes, perfil y voz',
                en: 'Settings, profile & voice',
              })}
              title={t(lang, {
                th: 'ตั้งค่า',
                ja: '設定',
                ko: '설정',
                zh: '設定',
                vi: 'Cài đặt',
                hi: 'सेटिंग्स',
                es: 'Ajustes',
                en: 'Settings',
              })}
              className={`group inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#D4AF6A] ${
                isMeridianActive
                  ? 'text-[#E5D5C8] hover:text-[#F5DFAC] hover:bg-white/10'
                  : 'text-[#4E5366] dark:text-[#C5BEB2] hover:text-[#141210] dark:hover:text-[#F5DFA9] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <Settings className="w-[18px] h-[18px] transition-transform duration-300 group-hover:rotate-45" />
            </button>
          </div>
        </div>

        {/* Responsive Expandable Flow & Direct-Jump Tab Slider + Live Orientation Subtitle Bar */}
        <FlowNavSlider
          lang={lang}
          activePortal={portal}
          isMeridianActive={isMeridianActive}
          onSelectPortal={navigatePortal}
          onStepPortal={stepPortal}
        />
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

      {/* Locked Single-Viewport Central Stage (Zero Outer Scrollbars) */}
      <main className="flex-1 min-h-0 relative overflow-hidden w-full">
        <div
          key={portal}
          className={`portal-stage-enter h-full w-full max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 ${
            hasMergedBanner ? 'py-2 sm:py-3' : 'py-2.5 sm:py-4'
          } min-w-0 min-h-0 flex flex-col ${
            isLockedStagePortal ? 'overflow-hidden' : 'overflow-y-auto overscroll-contain chamber-scrollbar'
          }`}
        >
          {/* Refined Inner Sanctuary Room Header (Birthday, Dreams, Meridian, and Wisdom merge headers onto their slim dark banners) */}
          {portal !== 'home' && !hasMergedBanner && (
                <div className="mb-8 space-y-2.5 max-w-3xl">
                  <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#8A6D3B] dark:text-[#D4AF6A]">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: activeTheme.swatchStyle }}
                      aria-hidden="true"
                    />
                    <PortalVisualIcon portal={portal} className="w-4 h-4 shrink-0" />
                    <span>{currentMeta.shortTitle[lang]}</span>
                  </div>
                  <h1 className="text-3xl sm:text-5xl font-display font-semibold tracking-tight neon-rainbow-text text-balance">
                    {currentMeta.title[lang]}
                  </h1>
                  <p className="text-base sm:text-lg text-[#4E5366] dark:text-[#C5BEB2] leading-relaxed">
                    {currentMeta.tagline[lang]}
                  </p>
                  {(() => {
                    const whisper = buildPortalWhisper(profile, portal, lang);
                    if (!whisper) return null;
                    return (
                      <p className="pt-2.5 text-sm italic text-[#8A6D3B] dark:text-[#D4AF6A]/90 leading-relaxed">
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
            </Suspense>
          )}
        </div>
      </main>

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
              const sanitized: UserProfile = { ...next, voiceAutoRead: false };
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
                signedIn: prev.signedIn || Boolean(name),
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
          />
        </Suspense>
      )}

      {/* Behavior-Driven Articulated Spirit Animal (Safe Bottom Rails) + Songbird (Top Tab Percher) */}
      {!customUploadedRecord && (
        <LivingSanctuaryAnimals
          lang={lang}
          activePortal={portal}
          animalKind={activeLivingAnimal}
          birdKind={birdKind}
          reducedMotion={reducedMotionOverride}
        />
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
      {/* Guided Journey Floating Bottom Action & Non-Blocking Transition Veil */}
      {journeyActive && activeJourneyStep && (
        <>
          <GuidedJourneyActionFooter
            lang={lang}
            activeStep={activeJourneyStep}
            hasInteractedCurrent={Boolean(journeyCompletedSteps[activeJourneyStep])}
            onContinueNext={handleContinueJourneyStep}
          />
          <JourneyTransitionVeil
            transitionKey={journeyTransitionKey}
            step={activeJourneyStep}
            lang={lang}
          />
        </>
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
