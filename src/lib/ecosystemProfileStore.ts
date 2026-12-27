import {
  ArchetypeResult,
  AxisScore,
  COSMIC_AXES,
  resolveArchetypeProfile,
} from '../data/archetype64Data';
import { Language, PortalId } from '../types';
import { t } from './i18n';

export const UNIFIED_ECOSYSTEM_STORAGE_KEY = 'karmakura_ecosystem_profile_v1';
const LEGACY_ARCHETYPE_KEY = 'karmakura_archetype_result_v1';

export type EcosystemModuleId =
  | 'archetype'
  | 'birthday'
  | 'meridian'
  | 'tarot'
  | 'wisdom'
  | 'dream'
  | 'lottery'
  | 'crystal'
  | 'horoscope'
  | 'ouija';

export const ALL_ECOSYSTEM_MODULES: EcosystemModuleId[] = [
  'archetype',
  'birthday',
  'meridian',
  'tarot',
  'wisdom',
  'dream',
  'lottery',
  'crystal',
  'horoscope',
  'ouija',
];

export interface EcosystemModuleSnapshot {
  moduleId: Exclude<EcosystemModuleId, 'archetype'>;
  title: string;
  summary: string;
  highlight?: string;
  numbers?: string[];
  updatedAt: string;
}

export interface UnifiedEcosystemProfile {
  version: 1;
  updatedAt: string;
  archetype: ArchetypeResult | null;
  modules: Partial<Record<Exclude<EcosystemModuleId, 'archetype'>, EcosystemModuleSnapshot>>;
}

type EcosystemListener = (profile: UnifiedEcosystemProfile) => void;
const listeners = new Set<EcosystemListener>();

type NavListener = (portal: PortalId) => void;
const navListeners = new Set<NavListener>();

type ArchetypeSavedListener = (result: ArchetypeResult) => void;
const archetypeSavedListeners = new Set<ArchetypeSavedListener>();

export function subscribeArchetypeSaved(listener: ArchetypeSavedListener): () => void {
  archetypeSavedListeners.add(listener);
  return () => {
    archetypeSavedListeners.delete(listener);
  };
}

export function subscribeGlobalPortalNavigation(listener: NavListener): () => void {
  navListeners.add(listener);
  return () => {
    navListeners.delete(listener);
  };
}

export function requestGlobalPortalNavigation(portal: PortalId): void {
  navListeners.forEach((fn) => fn(portal));
}

function createEmptyProfile(): UnifiedEcosystemProfile {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    archetype: null,
    modules: {},
  };
}

function hydrateArchetypeResult(raw: unknown): ArchetypeResult | null {
  if (!raw || typeof raw !== 'object') return null;
  const candidate = raw as Partial<ArchetypeResult>;
  if (!candidate.code || !Array.isArray(candidate.axes) || candidate.axes.length !== 6) {
    return null;
  }
  return {
    code: candidate.code,
    mode: candidate.mode === 'deep' ? 'deep' : 'quick',
    completedAt: candidate.completedAt || new Date().toISOString(),
    axes: candidate.axes,
    profile: resolveArchetypeProfile(candidate.code),
  };
}

let memoryCache: UnifiedEcosystemProfile | null = null;

export function loadUnifiedEcosystemProfile(): UnifiedEcosystemProfile {
  if (memoryCache) return memoryCache;
  if (typeof window === 'undefined') return createEmptyProfile();

  let profile = createEmptyProfile();
  try {
    const raw = window.localStorage.getItem(UNIFIED_ECOSYSTEM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UnifiedEcosystemProfile>;
      profile = {
        version: 1,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
        archetype: hydrateArchetypeResult(parsed.archetype),
        modules: parsed.modules && typeof parsed.modules === 'object' ? parsed.modules : {},
      };
    }
  } catch {
    // ignore malformed storage
  }

  // Seamless migration: if legacy archetype result exists and unified object lacks it, pull it in
  if (!profile.archetype) {
    try {
      const legacyRaw = window.localStorage.getItem(LEGACY_ARCHETYPE_KEY);
      if (legacyRaw) {
        const legacyParsed = hydrateArchetypeResult(JSON.parse(legacyRaw));
        if (legacyParsed) {
          profile = {
            ...profile,
            archetype: legacyParsed,
            updatedAt: new Date().toISOString(),
          };
          persistProfile(profile);
        }
      }
    } catch {
      // ignore
    }
  }

  memoryCache = profile;
  return profile;
}

function persistProfile(next: UnifiedEcosystemProfile): void {
  memoryCache = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(UNIFIED_ECOSYSTEM_STORAGE_KEY, JSON.stringify(next));
      if (next.archetype) {
        window.localStorage.setItem(LEGACY_ARCHETYPE_KEY, JSON.stringify(next.archetype));
      }
    } catch {
      // ignore storage quota errors
    }
  }
  listeners.forEach((fn) => fn(next));
}

export function subscribeEcosystemProfile(listener: EcosystemListener): () => void {
  listeners.add(listener);
  listener(loadUnifiedEcosystemProfile());
  return () => {
    listeners.delete(listener);
  };
}

export function saveArchetypeToEcosystem(result: ArchetypeResult): UnifiedEcosystemProfile {
  const current = loadUnifiedEcosystemProfile();
  const normalized: ArchetypeResult = {
    ...result,
    profile: resolveArchetypeProfile(result.code),
  };
  const next: UnifiedEcosystemProfile = {
    ...current,
    updatedAt: new Date().toISOString(),
    archetype: normalized,
  };
  persistProfile(next);
  archetypeSavedListeners.forEach((fn) => fn(normalized));
  return next;
}

/**
 * Reconstructs a saved 64-Archetype result from compact Firestore fields without bouncing back.
 */
export function hydrateArchetypeFromCloud(
  code: string,
  mode: 'quick' | 'deep' | undefined,
  completedAt: string | undefined,
  leftPcts: number[] | undefined
): UnifiedEcosystemProfile | null {
  if (!/^[A-Z]{4}-[A-Z]{2}$/.test(code) || !Array.isArray(leftPcts) || leftPcts.length !== 6) {
    return null;
  }
  const axes: AxisScore[] = COSMIC_AXES.map((def, idx) => {
    const leftPct = Math.max(0, Math.min(100, Math.round(Number(leftPcts[idx] ?? 50))));
    const rightPct = 100 - leftPct;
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

  const current = loadUnifiedEcosystemProfile();
  const hydrated: ArchetypeResult = {
    code,
    mode: mode === 'deep' ? 'deep' : 'quick',
    completedAt: completedAt || new Date().toISOString(),
    axes,
    profile: resolveArchetypeProfile(code),
  };

  // Prefer the more recent completion if local already has one
  if (
    current.archetype &&
    current.archetype.completedAt &&
    completedAt &&
    current.archetype.completedAt > completedAt
  ) {
    return current;
  }

  const next: UnifiedEcosystemProfile = {
    ...current,
    updatedAt: new Date().toISOString(),
    archetype: hydrated,
  };
  persistProfile(next);
  return next;
}

export function saveModuleReadingToEcosystem(
  snapshot: Omit<EcosystemModuleSnapshot, 'updatedAt'>
): UnifiedEcosystemProfile {
  const current = loadUnifiedEcosystemProfile();
  const cleanTitle = snapshot.title.trim();
  const cleanSummary = snapshot.summary.trim();
  if (!cleanTitle && !cleanSummary) return current;

  const existing = current.modules[snapshot.moduleId];
  // Avoid redundant writes/renders if identical reading is already captured
  if (
    existing &&
    existing.title === cleanTitle &&
    existing.summary === cleanSummary &&
    existing.highlight === snapshot.highlight
  ) {
    return current;
  }

  const next: UnifiedEcosystemProfile = {
    ...current,
    updatedAt: new Date().toISOString(),
    modules: {
      ...current.modules,
      [snapshot.moduleId]: {
        ...snapshot,
        title: cleanTitle,
        summary: cleanSummary,
        updatedAt: new Date().toISOString(),
      },
    },
  };
  persistProfile(next);
  return next;
}

export function clearEcosystemModules(keepArchetype = false): UnifiedEcosystemProfile {
  const current = loadUnifiedEcosystemProfile();
  const next: UnifiedEcosystemProfile = {
    version: 1,
    updatedAt: new Date().toISOString(),
    archetype: keepArchetype ? current.archetype : null,
    modules: {},
  };
  if (!keepArchetype && typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(LEGACY_ARCHETYPE_KEY);
    } catch {
      // ignore
    }
  }
  persistProfile(next);
  return next;
}

export function getCompletedEcosystemModuleIds(
  profile: UnifiedEcosystemProfile
): EcosystemModuleId[] {
  const done: EcosystemModuleId[] = [];
  if (profile.archetype) done.push('archetype');
  for (const id of ALL_ECOSYSTEM_MODULES) {
    if (id !== 'archetype' && profile.modules[id]) {
      done.push(id);
    }
  }
  return done;
}

export interface TailoredArchetypeLens {
  headline: string;
  insight: string;
  microAction: string;
  spokenText: string;
}

/**
 * Generates a subtle, context-aware "Archetype Lens" insight connecting a completed
 * reading in any existing tab with the user's saved 64-Archetype profile.
 */
export function buildArchetypeLensInsight(
  moduleId: Exclude<EcosystemModuleId, 'archetype'>,
  readingTitle: string,
  readingHighlight: string | undefined,
  archetype: ArchetypeResult,
  lang: Language
): TailoredArchetypeLens {
  const { code, profile, axes } = archetype;
  const isInward = axes[0]?.dominantCode === 'I';
  const isVisionary = axes[1]?.dominantCode === 'N';
  const isAnalytical = axes[2]?.dominantCode === 'T';
  const isStructured = axes[3]?.dominantCode === 'J';
  const isOscillating = axes[4]?.dominantCode === 'O';
  const isHarmony = axes[5]?.dominantCode === 'H';

  const anchorLabel = readingHighlight || readingTitle;

  const moduleBridgeEn: Record<Exclude<EcosystemModuleId, 'archetype'>, string> = {
    birthday: isStructured
      ? `Your ${code} (${profile.baseTitle}) blueprint channels ${anchorLabel} into deliberate long-term foundations rather than fleeting streaks.`
      : `Your ${code} (${profile.baseTitle}) spirit translates ${anchorLabel} into agile intuition—trust sudden doors that feel unmistakably alive.`,
    meridian: isOscillating
      ? `As an Oscillating ${code} (${profile.modifierTitle}), viewing ${anchorLabel} calms urgency into mindful pacing—measure days by presence, not perfection.`
      : `As a Sovereign ${code} (${profile.modifierTitle}), ${anchorLabel} sharpens your command over time—protect one sacred priority each season.`,
    tarot: isVisionary
      ? `Through your Visionary ${code} lens, "${anchorLabel}" points beyond literal events toward an unfolding inner archetype asking to mature.`
      : `Through your Grounded ${code} lens, "${anchorLabel}" works best as a concrete cue—anchor its message into one tangible step before sunset.`,
    wisdom: isAnalytical
      ? `Your Analytical ${code} mind receives "${anchorLabel}" as a clean first-principle compass—test its truth through quiet daily observation.`
      : `Your Heart-Led ${code} nature resonates deeply with "${anchorLabel}"—let its verse soften self-pressure and restore gentle warmth.`,
    dream: isInward
      ? `For an Inward ${code} (${profile.spiritAnimal.split(' · ')[0]} totem), "${anchorLabel}" surfaces subconscious truth you already sensed during quiet solitude.`
      : `For an Outward ${code} (${profile.spiritAnimal.split(' · ')[0]} totem), "${anchorLabel}" invites a brief pause from outward motion so your inner voice catches up.`,
    lottery: isStructured
      ? `Your Structured ${code} rhythm prefers clean symbolic anchors over impulse—treat ${anchorLabel} as a lighthearted talisman of clear boundaries.`
      : `Your Flowing ${code} nature enjoys serendipity—let ${anchorLabel} spark playful curiosity while staying grounded in calm balance.`,
    crystal: isHarmony
      ? `With your Harmony (-H) resonance, ${anchorLabel} amplifies your gift for stabilizing rooms while reminding you to keep your own emotional shield clear.`
      : `With your Stillwater (-C) resonance, ${anchorLabel} deepens your poised clarity—keep it nearby during quiet focus or evening wind-down.`,
    horoscope: isVisionary
      ? `Today’s sky (${anchorLabel}) aligns with your ${code} foresight—watch for subtle synchronicities between conversations and creative ideas.`
      : `Today’s sky (${anchorLabel}) supports your ${code} craft—steady, sensory execution will bring more ease than rushing ahead.`,
    ouija: isOscillating
      ? `Your perceptive ${code} intuition caught "${anchorLabel}" immediately—trust your first quiet recognition before second-guessing sets in.`
      : `Your steady ${code} compass reads "${anchorLabel}" as clean confirmation—move forward without over-complicating what already feels settled.`,
  };

  const localizedLead = t(lang, {
    th: `มุมมองเฉพาะรหัส ${code} (${profile.baseTitle})`,
    ja: `${code}（${profile.baseTitle}）の視点`,
    ko: `${code} (${profile.baseTitle}) 아키타입 렌즈`,
    zh: `${code}（${profile.baseTitle}）專屬原型視角`,
    vi: `Lăng kính ${code} (${profile.baseTitle})`,
    hi: `${code} (${profile.baseTitle}) आर्केटाइप दृष्टिकोण`,
    es: `Lente ${code} (${profile.baseTitle})`,
    en: `${code} · ${profile.baseTitle} Lens`,
  });

  const localizedAction = t(lang, {
    th: `เคล็ดลับประจำแกน ${profile.modifierCode}: ${profile.growthPath.split('.')[0]}.`,
    ja: `${profile.modifierCode} 軸のヒント: ${profile.growthPath.split('.')[0]}.`,
    ko: `${profile.modifierCode} 축 실천 팁: ${profile.growthPath.split('.')[0]}.`,
    zh: `${profile.modifierCode} 維度小提醒：${profile.growthPath.split('.')[0]}.`,
    vi: `Gợi ý trục ${profile.modifierCode}: ${profile.growthPath.split('.')[0]}.`,
    hi: `${profile.modifierCode} अक्ष सुझाव: ${profile.growthPath.split('.')[0]}.`,
    es: `Práctica ${profile.modifierCode}: ${profile.growthPath.split('.')[0]}.`,
    en: `${profile.modifierTitle} Practice: ${profile.growthPath.split('.')[0]}.`,
  });

  const insight = moduleBridgeEn[moduleId];

  return {
    headline: localizedLead,
    insight,
    microAction: localizedAction,
    spokenText: `${localizedLead}. ${insight} ${localizedAction}`,
  };
}

export interface HolisticSynthesis {
  completedCount: number;
  totalCount: number;
  completionPct: number;
  headline: string;
  thesisParagraph: string;
  crossModuleThreads: { title: string; body: string; sourceIds: EcosystemModuleId[] }[];
  dailyIntegrationRitual: string;
  spokenNarration: string;
}

/**
 * Dynamically weaves whichever modules the user has completed so far into one
 * cohesive Holistic Final Report — gracefully adapting from 0 to all 10 modules.
 */
export function synthesizeHolisticReport(
  eco: UnifiedEcosystemProfile,
  lang: Language
): HolisticSynthesis {
  const completedIds = getCompletedEcosystemModuleIds(eco);
  const completedCount = completedIds.length;
  const totalCount = ALL_ECOSYSTEM_MODULES.length;
  const completionPct = Math.round((completedCount / totalCount) * 100);

  const arch = eco.archetype;
  const m = eco.modules;

  const headline = arch
    ? t(lang, {
        th: `รายงานสังเคราะห์องค์รวม · ${arch.code} ${arch.profile.baseTitle}`,
        ja: `ホリスティック統合レポート · ${arch.code} ${arch.profile.baseTitle}`,
        ko: `홀리스틱 통합 리포트 · ${arch.code} ${arch.profile.baseTitle}`,
        zh: `全方位靈魂綜合報告 · ${arch.code} ${arch.profile.baseTitle}`,
        vi: `Báo Cáo Tổng Hợp Toàn Diện · ${arch.code} ${arch.profile.baseTitle}`,
        hi: `समग्र अंतिम रिपोर्ट · ${arch.code} ${arch.profile.baseTitle}`,
        es: `Informe Holístico Final · ${arch.code} ${arch.profile.baseTitle}`,
        en: `Holistic Synthesis · ${arch.code} ${arch.profile.baseTitle}`,
      })
    : t(lang, {
        th: 'รายงานสังเคราะห์องค์รวมประจำตัวคุณ',
        ja: 'あなた専用のホリスティック統合レポート',
        ko: '나만의 홀리스틱 통합 리포트',
        zh: '專屬全方位綜合報告',
        vi: 'Báo Cáo Tổng Hợp Của Riêng Bạn',
        hi: 'आपकी समग्र अंतिम रिपोर्ट',
        es: 'Tu Informe Holístico Final',
        en: 'Your Holistic Final Report',
      });

  if (completedCount === 0) {
    const emptyThesis = t(lang, {
      th: 'ยังไม่มีผลคำทำนายที่บันทึกไว้ในโปรไฟล์รวม เริ่มจากแบบทดสอบ 64 อาร์คีไทป์หรือเปิดห้องพยากรณ์ใดก็ได้ด้านล่างเพื่อปลดล็อกการสังเคราะห์แบบองค์รวม',
      ja: '統合プロフィールにはまだ記録がありません。64アーキタイプ診断や各ポータルを体験すると、ここに統合レポートが自動的に編み上がります。',
      ko: '아직 통합 프로필에 완료된 리딩이 없습니다. 64 아키타입 테스트나 아래 포털 중 하나를 완료하면 맞춤형 종합 리포트가 자동으로 생성됩니다.',
      zh: '你的整合檔案尚未收錄任何占卜結果。完成 64 原型測驗或任意一個殿堂模組後，系統會自動在此編織專屬的全方位綜合解析。',
      vi: 'Hồ sơ hợp nhất của bạn chưa có kết quả nào. Hãy hoàn thành Trắc Nghiệm 64 Nguyên Mẫu hoặc bất kỳ cổng nào bên dưới để mở khóa báo cáo tổng hợp.',
      hi: 'आपकी एकीकृत प्रोफ़ाइल में अभी कोई परिणाम नहीं है। अपनी समग्र रिपोर्ट अनलॉक करने के लिए 64 आर्केटाइप टेस्ट या नीचे दिया कोई भी मॉड्यूल पूरा करें।',
      es: 'Aún no hay lecturas guardadas en tu perfil unificado. Completa el Test de 64 Arquetipos o cualquier portal de abajo para desbloquear tu síntesis holística.',
      en: 'Your unified local profile is ready. Complete the 64 Mystic Archetype Test or any sanctuary portal below to begin weaving your live Holistic Report.',
    });
    return {
      completedCount: 0,
      totalCount,
      completionPct: 0,
      headline,
      thesisParagraph: emptyThesis,
      crossModuleThreads: [],
      dailyIntegrationRitual:
        'Begin with the 64 Mystic Archetype Test to unlock personalized Archetype Lens insights across every other portal.',
      spokenNarration: `${headline}. ${emptyThesis}`,
    };
  }

  // Build cohesive thesis weaving archetype + completed modules
  const moduleNames = completedIds.filter((id) => id !== 'archetype');
  const thesisParts: string[] = [];

  if (arch) {
    thesisParts.push(
      `Anchored in ${arch.code} (${arch.profile.fullName}), your core frequency pairs ${arch.profile.element} with the ${arch.profile.spiritAnimal} totem.`
    );
  } else {
    thesisParts.push(
      `You have woven ${completedCount} of ${totalCount} sanctuary chambers into your local profile. Completing the 64 Mystic Archetype Test will unlock deeper 6-axis calibration across all results.`
    );
  }

  if (m.birthday || m.horoscope || m.meridian) {
    const skyBits = [m.birthday?.title, m.horoscope?.title, m.meridian?.title]
      .filter(Boolean)
      .join(' · ');
    thesisParts.push(`Your celestial & temporal coordinates (${skyBits}) frame the current chapter with intentional pacing.`);
  }

  if (m.tarot || m.dream || m.ouija) {
    const oracleBits = [m.tarot?.title, m.dream?.title, m.ouija?.title]
      .filter(Boolean)
      .join(' · ');
    thesisParts.push(`Symbolic omens drawn across your active session (${oracleBits}) converge on trusting calm inner recognition over external haste.`);
  }

  if (m.crystal || m.wisdom || m.lottery) {
    const anchorBits = [m.crystal?.title, m.wisdom?.title, m.lottery?.title]
      .filter(Boolean)
      .join(' · ');
    thesisParts.push(`Your grounding practices and talismans (${anchorBits}) turn insight into repeatable daily steadiness.`);
  }

  const crossModuleThreads: { title: string; body: string; sourceIds: EcosystemModuleId[] }[] = [];

  if (arch && (m.tarot || m.dream || m.ouija)) {
    const sources: EcosystemModuleId[] = ['archetype'];
    if (m.tarot) sources.push('tarot');
    if (m.dream) sources.push('dream');
    if (m.ouija) sources.push('ouija');
    const symbolList = [m.tarot?.title, m.dream?.title, m.ouija?.title].filter(Boolean).join(', ');
    crossModuleThreads.push({
      title: 'Archetype × Symbolic Omens',
      body: `For ${arch.code} (${arch.profile.baseTitle}), the appearance of ${symbolList} speaks directly to your growth edge: ${arch.profile.growthPath}`,
      sourceIds: sources,
    });
  }

  if (arch && (m.birthday || m.horoscope || m.meridian)) {
    const sources: EcosystemModuleId[] = ['archetype'];
    if (m.birthday) sources.push('birthday');
    if (m.horoscope) sources.push('horoscope');
    if (m.meridian) sources.push('meridian');
    const timeList = [m.birthday?.title, m.horoscope?.title, m.meridian?.title]
      .filter(Boolean)
      .join(', ');
    crossModuleThreads.push({
      title: 'Archetype × Celestial Timing',
      body: `Combining ${timeList} with your ${arch.profile.modifierTitle} (-${arch.profile.modifierCode}) temperament highlights how you make your cleanest decisions: ${arch.profile.decisionStyle}`,
      sourceIds: sources,
    });
  }

  if (arch && (m.crystal || m.wisdom || m.lottery)) {
    const sources: EcosystemModuleId[] = ['archetype'];
    if (m.crystal) sources.push('crystal');
    if (m.wisdom) sources.push('wisdom');
    if (m.lottery) sources.push('lottery');
    const ritualList = [m.crystal?.title, m.wisdom?.title, m.lottery?.title]
      .filter(Boolean)
      .join(', ');
    crossModuleThreads.push({
      title: 'Archetype × Grounding Rituals',
      body: `Pairing ${ritualList} with your ${arch.profile.element} nature sustains energy mastery: ${arch.profile.energyMastery}`,
      sourceIds: sources,
    });
  }

  if (!arch && moduleNames.length > 0) {
    crossModuleThreads.push({
      title: 'Active Sanctuary Threads',
      body: `Your saved readings (${moduleNames
        .map((id) => m[id]?.title)
        .filter(Boolean)
        .slice(0, 4)
        .join(' · ')}) already form an emerging narrative. Complete the 64-Archetype Test to bind every thread through your exact 6 cosmic axes.`,
      sourceIds: moduleNames,
    });
  }

  const dailyIntegrationRitual = arch
    ? `Honor your ${arch.code} (${arch.profile.spiritAnimal.split(' · ')[0]}) energy today: ${arch.profile.energyMastery}${
        m.crystal ? ` Keep ${m.crystal.title} in mind as a tactile anchor.` : ''
      }${m.wisdom ? ` Reflect once on “${m.wisdom.title}”.` : ''}`
    : 'Take three unhurried breaths, review your saved insights below, and unlock the 64 Mystic Archetype Test to personalize your ritual.';

  const thesisParagraph = thesisParts.join(' ');
  const spokenNarration = [
    headline,
    thesisParagraph,
    ...crossModuleThreads.map((th) => `${th.title}. ${th.body}`),
    dailyIntegrationRitual,
  ].join('. ');

  return {
    completedCount,
    totalCount,
    completionPct,
    headline,
    thesisParagraph,
    crossModuleThreads,
    dailyIntegrationRitual,
    spokenNarration,
  };
}
