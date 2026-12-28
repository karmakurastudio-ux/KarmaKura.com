import React, { useEffect, useMemo, useState } from 'react';
import { Gem, RotateCcw, HeartHandshake, MessageCircle, Share2, Download, X } from 'lucide-react';
import { CrystalStone, ElementAffinity, Language, LifeTopic, SavedReading, UserProfile } from '../types';
import { CRYSTALS, SITUATION_CRYSTAL_PRESETS, SituationCrystalPreset } from '../data/crystals';
import { t, UI_COPY } from '../lib/i18n';
import { buildDeepDobSynthesis } from '../lib/astrology';
import { playSanctuaryTone, speakText, stopSpeaking } from '../lib/soundAndVoice';
import { ResilientMedia } from '../components/BrandVisuals';
import { TypewriterText } from '../components/TypewriterText';
import { ReadingActionsBar } from '../components/ReadingActionsBar';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { ChamberPromptBar, ChamberPromptPreset } from '../components/ChamberPromptBar';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { ChamberRevealStage } from '../components/ChamberRevealStage';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { CollapsibleInsightSection } from '../components/ProgressiveReadingReveal';
import { KeepsakeGiftModal, KeepsakeTriggerButton } from '../components/KeepsakeGiftModal';
import { AcquireMineralLink } from '../components/AcquireMineralLink';
import { getMineralDropForCrystal } from '../lib/curatedMineralAffiliates';
import { recordAnonymousTrendSignal } from '../lib/anonymousTrends';
import { renderCrystalShareCard } from '../lib/crystalCardCanvas';
import crystalAltarImg from '../assets/images/healing-crystal-stones-altar.jpg';

interface CrystalPortalProps {
  lang: Language;
  profile: UserProfile;
  initialSituationTopic?: LifeTopic | null;
  onClearInitialSituation?: () => void;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onConsumeDeepPass: () => boolean;
  onOpenPasses: () => void;
  onShareToCommunity?: (topic: LifeTopic, crystalName: string) => void;
  onResonanceSignal?: (signal: { symbol: string; element?: ElementAffinity; topic?: LifeTopic }) => void;
}

const CAST_ROLES: Record<Language, string>[] = [
  { th: 'พลังงานหลัก (Core)', ja: '中心の気（コア）', ko: '핵심 기운', zh: '核心守護石', vi: 'Đá Nền Tảng', hi: 'मुख्य सहायक रत्न', es: 'Piedra Central', en: 'Core Support' },
  { th: 'หินช่วยปลอบใจ (Ease)', ja: '心の支え', ko: '마음 진정', zh: '溫柔撫慰石', vi: 'Đá Xoa Dịu', hi: 'मानसिक शांति रत्न', es: 'Calma Suave', en: 'Gentle Balance' },
  { th: 'หินแห่งก้าวต่อไป (Action)', ja: '行動の鍵', ko: '실천 열쇠', zh: '行動開運石', vi: 'Đá Hành Động', hi: 'कदम व कर्म रत्न', es: 'Piedra de Acción', en: 'Action Stone' },
];

export const CrystalPortal: React.FC<CrystalPortalProps> = ({
  lang,
  profile,
  initialSituationTopic,
  onClearInitialSituation,
  onSaveReading,
  onConsumeDeepPass,
  onOpenPasses,
  onShareToCommunity,
  onResonanceSignal,
}) => {
  const copy = UI_COPY[lang];
  const [activePreset, setActivePreset] = useState<SituationCrystalPreset | null>(null);
  const [castCount, setCastCount] = useState<1 | 3>(3);
  const [castStones, setCastStones] = useState<CrystalStone[]>([
    CRYSTALS[0],
    CRYSTALS[3],
    CRYSTALS[2],
  ]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isCasting, setIsCasting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDeepUnlocked, setIsDeepUnlocked] = useState(false);
  const [isStageFocused, setIsStageFocused] = useState(false);
  const [revealNonce, setRevealNonce] = useState(0);
  const [cardShareUrl, setCardShareUrl] = useState<string | null>(null);
  const [keepsakeOpen, setKeepsakeOpen] = useState(false);

  const activeStone = castStones[activeIdx] || castStones[0];
  const activeMineralDrop = useMemo(
    () => getMineralDropForCrystal(activeStone.id),
    [activeStone.id]
  );

  const applySituationPreset = (preset: SituationCrystalPreset) => {
    stopSpeaking();
    setIsSpeaking(false);
    playSanctuaryTone('crystal', profile.soundFx);
    const matched = preset.stoneIds
      .map((id) => CRYSTALS.find((c) => c.id === id))
      .filter((c): c is CrystalStone => Boolean(c));
    setActivePreset(preset);
    setCastCount(3);
    setCastStones(matched);
    setActiveIdx(0);
    setIsSaved(false);
    setIsDeepUnlocked(false);
    setIsStageFocused(true);
    setRevealNonce((n) => n + 1);
    if (matched[0]) {
      onResonanceSignal?.({ symbol: matched[0].name[lang], element: 'earth', topic: preset.id });
      recordAnonymousTrendSignal({
        chamber: 'crystal',
        moodTopic: preset.id,
        mineralId: matched[0].id,
      });
    }
  };

  useEffect(() => {
    if (!initialSituationTopic) return;
    const preset = SITUATION_CRYSTAL_PRESETS.find((p) => p.id === initialSituationTopic);
    if (preset) {
      applySituationPreset(preset);
    }
    onClearInitialSituation?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSituationTopic]);

  const performCast = (count: 1 | 3 = castCount) => {
    stopSpeaking();
    setIsSpeaking(false);
    playSanctuaryTone('crystal', profile.soundFx);
    setActivePreset(null);
    setCastCount(count);
    setIsCasting(true);
    setIsSaved(false);
    setIsDeepUnlocked(false);

    window.setTimeout(() => {
      const shuffled = [...CRYSTALS].sort(() => Math.random() - 0.5);
      const picked = shuffled.slice(0, count);
      setCastStones(picked);
      setActiveIdx(0);
      setIsCasting(false);
      setIsStageFocused(true);
      setRevealNonce((n) => n + 1);
      if (picked[0]) {
        onResonanceSignal?.({ symbol: picked[0].name[lang], element: 'earth' });
        recordAnonymousTrendSignal({ chamber: 'crystal', mineralId: picked[0].id });
      }
    }, 240);
  };

  const selectSpecificStone = (stone: CrystalStone) => {
    stopSpeaking();
    setIsSpeaking(false);
    playSanctuaryTone('crystal', profile.soundFx);
    setActivePreset(null);
    setCastCount(1);
    setCastStones([stone]);
    setActiveIdx(0);
    setIsSaved(false);
    setIsDeepUnlocked(false);
    setIsStageFocused(true);
    setRevealNonce((n) => n + 1);
    onResonanceSignal?.({ symbol: stone.name[lang], element: 'earth' });
    recordAnonymousTrendSignal({ chamber: 'crystal', mineralId: stone.id });
  };

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const activeParagraph = useMemo(() => {
    if (activePreset) {
      return `${activePreset.empathyMessage[lang]} ${activeStone.coreMessage[lang]}`;
    }
    if (castCount === 1 || activeIdx === 0) return activeStone.coreMessage[lang];
    if (activeIdx === 1) return activeStone.hiddenBlock[lang];
    return activeStone.actionGuidance[lang];
  }, [activePreset, activeStone, castCount, activeIdx, lang]);

  const spokenText = activePreset
    ? `${activePreset.label[lang]}. ${activeParagraph} ${activePreset.groundingStep[lang]} ${activePreset.affirmation[lang]}`
    : `${activeStone.name[lang]}. ${activeParagraph} ${activeStone.actionGuidance[lang]}`;

  const breadcrumbLabel = activePreset
    ? activePreset.label[lang]
    : `${activeStone.name[lang]}${castCount === 3 ? ' · 3' : ''}`;

  const crystalPromptPresets: ChamberPromptPreset[] = useMemo(
    () =>
      SITUATION_CRYSTAL_PRESETS.map((preset) => ({
        id: preset.id,
        label: preset.label[lang],
        dotHexes: preset.stoneIds
          .map((sid) => CRYSTALS.find((c) => c.id === sid)?.accentHex)
          .filter((hex): hex is string => Boolean(hex)),
      })),
    [lang]
  );

  const handleCrystalFreeformPrompt = (text: string) => {
    const q = text.toLowerCase();
    const keywordMap: { id: LifeTopic; re: RegExp }[] = [
      { id: 'family', re: /family|home|parent|mom|dad|sister|brother|house|ครอบครัว|บ้าน|家族|가족|家庭|gia đình/i },
      { id: 'work', re: /work|job|boss|career|burnout|stress|office|งาน|เหนื่อย|仕事|직장|職場|công việc/i },
      { id: 'financial', re: /money|finance|debt|bill|pay|wealth|income|เงิน|การเงิน|お金|재정|財務|tài chính/i },
      { id: 'relationship', re: /love|heart|partner|crush|breakup|relation|friend|รัก|ความสัมพันธ์|恋|연애|感情|tình cảm/i },
      { id: 'peace', re: /sleep|anx|overthink|mind|calm|rest|peace|tired|คิดมาก|นอน|眠|불면|失眠|mất ngủ/i },
    ];
    const matchedKey = keywordMap.find((k) => k.re.test(q));
    if (matchedKey) {
      const preset = SITUATION_CRYSTAL_PRESETS.find((p) => p.id === matchedKey.id);
      if (preset) {
        applySituationPreset(preset);
        return;
      }
    }
    const labelMatch = SITUATION_CRYSTAL_PRESETS.find((p) =>
      p.label[lang].toLowerCase().includes(q) || q.includes(p.label[lang].toLowerCase())
    );
    if (labelMatch) {
      applySituationPreset(labelMatch);
      return;
    }
    performCast(3);
  };

  const setupContent = (
    <div className="space-y-4">
      <PortalHeroBanner
        portal="crystal"
        lang={lang}
        profile={profile}
        imageSrc={crystalAltarImg}
      />

      {/* Shared Chamber Prompt Bar directly beneath the banner */}
      <ChamberPromptBar
        lang={lang}
        heading={t(lang, {
          th: 'วันนี้ใจของคุณกำลังถือเรื่องอะไรอยู่?',
          ja: '今、心にある想いは？',
          ko: '지금 마음에 담긴 이야기는?',
          zh: '此刻心頭最牽掛的是什麼？',
          vi: 'Hôm nay lòng bạn đang bận tâm điều gì?',
          hi: 'आज आपके मन में क्या चल रहा है?',
          es: '¿Qué guarda tu corazón hoy?',
          en: 'What is on your heart today?',
        })}
        headingIcon={<HeartHandshake className="w-4 h-4 shrink-0" />}
        presets={crystalPromptPresets}
        activePresetId={activePreset?.id || null}
        onSelectPreset={(item) => {
          const found = SITUATION_CRYSTAL_PRESETS.find((p) => p.id === item.id);
          if (found) applySituationPreset(found);
        }}
        onSubmitText={handleCrystalFreeformPrompt}
      />

      {/* Control Bar: 1-Stone Cast, 3-Crystal Heart Spread, and Cast Stones directly below */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#C9A25E]/15">
        <div className="inline-flex items-center p-1 rounded-xl bg-[#16120F]/85 border border-[#C9A25E]/18 self-start">
          <button
            type="button"
            onClick={() => performCast(1)}
            className={`px-3 py-1.5 text-[13px] font-medium rounded-lg transition-colors whitespace-normal leading-snug min-h-[38px] ${
              !activePreset && castCount === 1
                ? 'bg-[#C9A25E]/20 text-[#F5E3BC] border border-[#C9A25E]/40'
                : 'text-[#B5A796] hover:text-[#F3ECE0] border border-transparent'
            }`}
          >
            {t(lang, {
              th: 'เสี่ยงทาย 1 ก้อน',
              ja: '1石リーディング',
              ko: '원석 1개 뽑기',
              zh: '單石直覺占卜',
              vi: 'Rút 1 Viên Đá',
              hi: '1-रत्न चयन',
              es: '1 Cristal',
              en: '1-Stone Cast',
            })}
          </button>
          <button
            type="button"
            onClick={() => performCast(3)}
            className={`px-3 py-1.5 text-[13px] font-medium rounded-lg transition-colors whitespace-normal leading-snug min-h-[38px] ${
              !activePreset && castCount === 3
                ? 'bg-[#C9A25E]/20 text-[#F5E3BC] border border-[#C9A25E]/40'
                : 'text-[#B5A796] hover:text-[#F3ECE0] border border-transparent'
            }`}
          >
            {t(lang, {
              th: 'เสี่ยงทาย 3 ก้อน',
              ja: '3石キャスト',
              ko: '3개 원석 캐스팅',
              zh: '三石陣法占卜',
              vi: 'Gieo 3 Viên Đá',
              hi: '3-रत्न हृदय मार्गदर्शन',
              es: 'Tirada de 3 Cristales',
              en: '3-Crystal Heart Spread',
            })}
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => performCast(castCount)}
            className="inline-flex items-center gap-2 px-4 py-2 text-[13px] sm:text-sm font-semibold rounded-xl bg-[#C9A25E] text-[#12100E] hover:bg-[#D5B06D] transition-colors whitespace-normal leading-snug min-h-[42px] shadow-[0_6px_18px_rgba(201,162,94,0.22)]"
          >
            <Gem className="w-4 h-4 shrink-0" />
            <span>
              {t(lang, {
                th: 'โยนหินเสี่ยงทายสุ่ม',
                ja: '石をキャストする',
                ko: '원석 캐스팅하기',
                zh: '擲石占卜',
                vi: 'Gieo Đá Ngẫu Nhiên',
                hi: 'रत्न चुनें',
                es: 'Lanzar Cristales',
                en: 'Cast Stones',
              })}
            </span>
          </button>
          <button
            type="button"
            onClick={() => performCast(castCount)}
            aria-label={copy.reset}
            className="p-2 rounded-xl border border-white/[0.12] bg-white/[0.04] hover:bg-white/[0.08] text-[#EAD5A7] min-h-[42px] min-w-[42px] inline-flex items-center justify-center transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Easy-Mode Manual Mineral Selector Strip */}
      <div className="space-y-2">
        <div className="text-xs text-stone-500 dark:text-stone-400">
          {t(lang, {
            th: 'หรือแตะเลือกหินที่ดึงดูดสายตาคุณโดยตรง',
            ja: '直感で惹かれる天然石を直接タップして選ぶ',
            ko: '눈길이 가는 천연 원석을 직접 탭해 확인하세요',
            zh: '或直接輕點一顆最吸引你目光的天然原礦',
            vi: 'Hoặc chạm trực tiếp viên đá thu hút ánh nhìn của bạn',
            hi: 'या सीधे उस रत्न पर टैप करें जो आपको आकर्षित करे',
            es: 'O toca directamente el mineral que más atraiga tu mirada',
            en: 'Or tap any mineral that naturally draws your eye',
          })}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
          {CRYSTALS.map((stone) => (
            <button
              key={stone.id}
              type="button"
              onClick={() => selectSpecificStone(stone)}
              className={`p-2.5 rounded-lg border text-left transition-colors flex items-center gap-2 lg:flex-col lg:items-start lg:gap-1.5 ${
                activeStone.id === stone.id
                  ? 'border-[#1E3A8A] dark:border-[#C6A052] bg-white dark:bg-[#1E1C1A]'
                  : 'border-stone-200 dark:border-stone-800 hover:bg-white/70 dark:hover:bg-[#191816]'
              }`}
            >
              <span
                className="block w-5 h-5 rounded-full border border-black/10 shrink-0"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${stone.accentHex}, ${stone.colorHex})`,
                }}
                aria-hidden="true"
              />
              <span className="block text-[13px] font-medium text-stone-800 dark:text-stone-200 whitespace-normal leading-snug">
                {stone.name[lang]}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const stageContent = isStageFocused ? (
    <ChamberRevealStage
      revealKey={`crystal-${revealNonce}-${activeStone.id}-${activeIdx}`}
      variant="crystal"
      accentHex={activeStone.accentHex || '#38BDF8'}
      lang={lang}
      eyebrow={
        <>
          <span>{activePreset ? activePreset.label[lang] : CAST_ROLES[activeIdx][lang]}</span>
          <span aria-hidden="true"> · </span>
          <span>{activeStone.chakra[lang]}</span>
        </>
      }
      title={activeStone.name[lang]}
      subtitle={activeStone.essence[lang]}
      narrativeText={
        activePreset
          ? `${activeParagraph} "${activePreset.affirmation[lang]}" ${activePreset.groundingStep[lang]}`
          : `${activeParagraph} ${activeStone.actionGuidance[lang]}`
      }
      playBowlChime
      onSpeechChange={setIsSpeaking}
      heroVisual={
        <div className="flex flex-col items-center text-center gap-3">
          <div
            className="w-32 h-32 sm:w-40 sm:h-40 rounded-full border-2 border-white/40 shadow-[0_0_52px_rgba(56,189,248,0.45)] flex items-center justify-center relative overflow-hidden"
            style={{
              background: `radial-gradient(circle at 30% 28%, ${activeStone.accentHex}, ${activeStone.colorHex})`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-white/35" />
            <Gem className="w-11 h-11 text-white/90 drop-shadow-md relative z-10" />
          </div>
          <div>
            <div className="text-xs font-bold uppercase tracking-widest opacity-75">
              {activeStone.mineral} · {activeStone.planet[lang]}
            </div>
            <div className="font-display text-2xl sm:text-3xl font-bold mt-0.5">
              {activeStone.name[lang]}
            </div>
          </div>
        </div>
      }
      dockedVisual={
        <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-2xl border border-black/10 dark:border-white/14 bg-black/[0.03] dark:bg-white/[0.05]">
          <span
            className="w-8 h-8 rounded-full border border-white/30 shrink-0 shadow-inner"
            style={{
              background: `radial-gradient(circle at 32% 28%, ${activeStone.accentHex}, ${activeStone.colorHex})`,
            }}
            aria-hidden="true"
          />
          <div className="min-w-0 leading-snug">
            <div className="text-xs font-bold whitespace-normal">{activeStone.mineral}</div>
            <div className="text-[11px] opacity-75 whitespace-normal">{activeStone.planet[lang]}</div>
          </div>
        </div>
      }
      dockedExtra={
        castCount === 3 ? (
          <div className="inline-flex items-center gap-1.5 flex-wrap">
            {castStones.map((stone, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={`${stone.id}-${idx}`}
                  type="button"
                  onClick={() => {
                    if (idx !== activeIdx) {
                      stopSpeaking();
                      setActiveIdx(idx);
                      setRevealNonce((n) => n + 1);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold min-h-[34px] transition-colors ${
                    selected
                      ? 'bg-[#38BDF8]/18 border-[#38BDF8] text-[#0C4A6E] dark:text-[#BAE6FD]'
                      : 'border-black/10 dark:border-white/12 opacity-75 hover:opacity-100'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${stone.accentHex}, ${stone.colorHex})`,
                    }}
                  />
                  <span>{stone.name[lang]}</span>
                </button>
              );
            })}
          </div>
        ) : undefined
      }
      footerActions={
        <>
          <button
            type="button"
            onClick={() => performCast(castCount)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border border-black/12 dark:border-white/15 text-xs font-bold hover:bg-black/5 dark:hover:bg-white/8 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.reset}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveReading({
                portal: 'crystal',
                title: activePreset
                  ? `${activePreset.label[lang]} — ${castStones.map((s) => s.name[lang]).join(' · ')}`
                  : castStones.map((s) => s.name[lang]).join(' · '),
                summary: activeParagraph,
                hint: activePreset ? activePreset.affirmation[lang] : activeStone.actionGuidance[lang],
                isDeep: isDeepUnlocked,
              });
              setIsSaved(true);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border text-xs font-bold transition-colors ${
              isSaved
                ? 'bg-[#64A99A]/20 border-[#64A99A] text-[#14532D] dark:text-[#9BE3D3]'
                : 'border-black/12 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/8'
            }`}
          >
            <span>{isSaved ? copy.saved : copy.saveReading}</span>
          </button>
          <button
            type="button"
            onClick={handleOpenCrystalCard}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-xl border border-[#B88A3B]/45 text-xs font-bold text-[#7A5413] dark:text-[#E8C97E] hover:bg-[#D4AF6A]/12 transition-colors"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span>9:16</span>
          </button>
          <KeepsakeTriggerButton
            lang={lang}
            variant="icon-pill"
            onClick={() => setKeepsakeOpen(true)}
          />
        </>
      }
      drawerTitle={activeStone.name[lang]}
      drawerContent={
        <div className="space-y-4">
          <div className="relative rounded-xl overflow-hidden border border-black/10 dark:border-white/12 aspect-[16/10]">
            <ResilientMedia
              src={crystalAltarImg}
              alt={`${activeStone.name[lang]} (${activeStone.mineral}) natural healing crystal stone on the Karmakura sanctuary altar`}
              fallbackTitle="Healing Crystal Sanctuary"
              width={1200}
              height={896}
              loading="lazy"
              className="w-full h-full object-cover"
            />
          </div>

          {activePreset && (
            <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
              <div className="text-xs font-bold text-[#14532D] dark:text-[#86B8A8]">
                {activePreset.label[lang]}
              </div>
              <p className="font-display text-lg italic leading-snug">
                “{activePreset.affirmation[lang]}”
              </p>
              <p className="text-sm opacity-85 leading-relaxed">{activePreset.groundingStep[lang]}</p>
              {onShareToCommunity && (
                <button
                  type="button"
                  onClick={() => onShareToCommunity(activePreset.id, activeStone.name[lang])}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A] dark:text-[#E5C878] hover:underline underline-offset-4"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{t(lang, { th: 'พูดคุยขอกำลังใจในวงแบ่งปัน', ja: '共感サークルで分かち合う', ko: '공감 서클에서 나누기', zh: '前往暖心圈分享', vi: 'Chia sẻ tại Vòng Tròn', hi: 'समुदाय में साझा करें', es: 'Compartir en el Círculo', en: 'Share in Support Circle' })}</span>
                </button>
              )}
            </div>
          )}

          <div className="p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/8 dark:border-white/10 space-y-1.5">
            <div className="text-xs font-bold text-[#8A6D3B] dark:text-[#E8C574]">{copy.yourHint}</div>
            <p className="text-sm leading-relaxed">{activeStone.actionGuidance[lang]}</p>
          </div>

          {isDeepUnlocked && (
            <div className="p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-2">
              <div className="text-xs font-bold text-[#1E3A8A] dark:text-[#E5C878]">
                {copy.deepInsightUnlocked}
              </div>
              <p className="text-sm leading-relaxed">{activeStone.deepRitual[lang]}</p>
              <p className="text-sm leading-relaxed">
                {buildDeepDobSynthesis(profile.dob, lang, activeStone.name[lang])}
              </p>
            </div>
          )}

          <ReadingActionsBar
            lang={lang}
            isSpeaking={isSpeaking}
            isSaved={isSaved}
            isDeepUnlocked={isDeepUnlocked}
            deepPasses={profile.deepPasses}
            onToggleSpeak={() => {
              if (isSpeaking) {
                stopSpeaking();
                setIsSpeaking(false);
              } else {
                speakText(spokenText, lang, () => setIsSpeaking(true), () => setIsSpeaking(false));
              }
            }}
            onSave={() => {
              onSaveReading({
                portal: 'crystal',
                title: activePreset
                  ? `${activePreset.label[lang]} — ${castStones.map((s) => s.name[lang]).join(' · ')}`
                  : castStones.map((s) => s.name[lang]).join(' · '),
                summary: activeParagraph,
                hint: activePreset ? activePreset.affirmation[lang] : activeStone.actionGuidance[lang],
                isDeep: isDeepUnlocked,
              });
              setIsSaved(true);
            }}
            onUnlockDeep={() => {
              if (onConsumeDeepPass()) {
                playSanctuaryTone('bell', profile.soundFx);
                setIsDeepUnlocked(true);
              }
            }}
            onOpenPasses={onOpenPasses}
          />

          <ArchetypeLensBox
            moduleId="crystal"
            lang={lang}
            readingTitle={
              activePreset
                ? `${activePreset.label[lang]} — ${castStones.map((s) => s.name[lang]).join(' · ')}`
                : castStones.map((s) => s.name[lang]).join(' · ')
            }
            readingSummary={activeParagraph}
            readingHighlight={activeStone.name[lang]}
          />

          <AcquireMineralLink drop={activeMineralDrop} lang={lang} />
        </div>
      }
    />
  ) : (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 items-stretch gap-6 lg:gap-8"
    >
      <div className="lg:col-span-5 flex flex-col gap-3.5 min-w-0">
        <div
          className={`relative rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 ${
            isStageFocused
              ? 'aspect-[16/10] sm:aspect-[4/3] max-h-[34vh] lg:max-h-[42vh]'
              : 'aspect-[4/3] max-h-[48dvh]'
          }`}
        >
          <ResilientMedia
            src={crystalAltarImg}
            alt={`${activeStone.name[lang]} (${activeStone.mineral}) natural healing crystal stone on the Karmakura sanctuary altar`}
            fallbackTitle="Healing Crystal Sanctuary"
            width={1200}
            height={896}
            loading="lazy"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent flex flex-col justify-end p-4 sm:p-5 text-[#FBF9F5]">
            <div className="text-xs opacity-85 whitespace-normal leading-snug">
              {activePreset ? activePreset.label[lang] : `${activeStone.mineral} · ${activeStone.planet[lang]}`}
            </div>
            <div className="font-display text-xl sm:text-2xl font-semibold leading-tight">
              {activeStone.name[lang]}
            </div>
          </div>
        </div>

        <div
          className={`grid gap-2 transition-opacity duration-200 ${
            castCount === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1'
          } ${isCasting ? 'opacity-30' : 'opacity-100'}`}
        >
          {castStones.map((stone, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={`${stone.id}-${idx}`}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`p-2.5 sm:p-3 rounded-xl border text-left transition-colors min-w-0 ${
                  isSelected
                    ? 'bg-white dark:bg-[#1E1C1A] border-[#1E3A8A] dark:border-[#C6A052]'
                    : 'bg-transparent border-stone-200 dark:border-stone-800 hover:bg-white/60 dark:hover:bg-[#191816]'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className="w-4 h-4 sm:w-5 sm:h-5 rounded-full border border-black/10 shrink-0"
                    style={{
                      background: `radial-gradient(circle at 30% 30%, ${stone.accentHex}, ${stone.colorHex})`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] text-stone-500 dark:text-stone-400 whitespace-normal leading-snug">
                    {CAST_ROLES[idx][lang]}
                  </span>
                </div>
                <div className="text-[13px] sm:text-sm font-medium text-stone-900 dark:text-stone-100 whitespace-normal leading-snug">
                  {stone.name[lang]}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div
        className={`lg:col-span-7 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 flex flex-col justify-between min-w-0 ${
          isStageFocused ? 'p-4 sm:p-6 space-y-4' : 'p-5 sm:p-7 space-y-5'
        }`}
      >
        <div className={isStageFocused ? 'space-y-3.5' : 'space-y-4'}>
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs text-stone-500 dark:text-stone-400 whitespace-normal leading-snug">
                <span>{activePreset ? activePreset.label[lang] : CAST_ROLES[activeIdx][lang]}</span>
                <span aria-hidden="true"> · </span>
                <span>{activeStone.chakra[lang]}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-semibold text-stone-900 dark:text-stone-50 leading-tight">
                {activeStone.name[lang]}
              </h2>
              <p className="text-xs sm:text-sm text-[#1E3A8A] dark:text-[#E5C878]">
                {activeStone.essence[lang]}
              </p>
            </div>
            <div
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-stone-200 dark:border-stone-700 shrink-0"
              style={{
                background: `radial-gradient(circle at 32% 28%, ${activeStone.accentHex}, ${activeStone.colorHex})`,
              }}
              aria-hidden="true"
            />
          </div>

          <div className="text-slate-800 dark:text-slate-100">
            <TypewriterText
              key={`${activePreset?.id || 'cast'}-${activeStone.id}-${activeIdx}-${lang}`}
              text={activeParagraph}
              lang={lang}
              speedMs={44}
              autoSpeak={false}
              steadySlow
              onSpeechChange={setIsSpeaking}
            />
          </div>

          <CollapsibleInsightSection
            lang={lang}
            title={t(lang, {
              th: 'คำยืนยันพลังใจและแนวทางปฏิบัติ',
              ja: 'アファメーションと実践ヒント',
              ko: '긍정 확언 · 실천 가이드',
              zh: '安心祝福句與行動指引',
              vi: 'Lời Khẳng Định & Hướng Dẫn Thực Hành',
              hi: 'संकल्प वाक्य और व्यावहारिक मार्गदर्शन',
              es: 'Afirmación y Guía Práctica',
              en: 'Calming Affirmation & Action Guidance',
            })}
            preview={activePreset ? activePreset.affirmation[lang] : activeStone.actionGuidance[lang]}
          >
            <div className="space-y-3">
              {activePreset && (
                <div className="p-3.5 sm:p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-1.5">
                  <div className="text-xs font-medium text-[#14532D] dark:text-[#86B8A8]">
                    {t(lang, {
                      th: 'ประโยคเสริมพลังใจสำหรับคุณตอนนี้',
                      ja: '今のあなたへの支えの言葉',
                      ko: '지금 당신을 위한 따뜻한 확언',
                      zh: '此刻獻給你的安心祝福句',
                      vi: 'Lời Khẳng Định Bình An Cho Bạn Lúc Này',
                      hi: 'अभी के लिए आपका शांत संकल्प वाक्य',
                      es: 'Tu Afirmación de Calma',
                      en: 'Your Calming Affirmation',
                    })}
                  </div>
                  <p className="font-display text-lg sm:text-xl italic text-stone-900 dark:text-stone-100 leading-snug">
                    “{activePreset.affirmation[lang]}”
                  </p>
                  <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed">
                    {activePreset.groundingStep[lang]}
                  </p>
                  {onShareToCommunity && (
                    <button
                      type="button"
                      onClick={() => onShareToCommunity(activePreset.id, activeStone.name[lang])}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878] hover:underline underline-offset-4 pt-0.5"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>
                        {t(lang, {
                          th: 'พูดคุยขอกำลังใจเรื่องนี้ในลานถาม-ตอบ',
                          ja: 'この悩みを相談広場で分かち合う',
                          ko: '이 주제로 나눔 광장에서 위로·조언 구하기',
                          zh: '帶著這份心情到暖心問答圈交流',
                          vi: 'Chia Sẻ Chủ Đề Này Tại Vòng Tròn Hỏi Đáp',
                          hi: 'इस विषय पर समुदाय में सहयोग व विचार साझा करें',
                          es: 'Compartir o preguntar en el Círculo de Apoyo',
                          en: 'Ask or share this topic in the Support Circle',
                        })}
                      </span>
                    </button>
                  )}
                </div>
              )}

              <div className="pt-3 border-t border-stone-200 dark:border-stone-800 space-y-1">
                <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
                  {copy.yourHint}
                </div>
                <p className="text-xs sm:text-sm leading-relaxed text-stone-800 dark:text-stone-200">
                  {activeStone.actionGuidance[lang]}
                </p>
              </div>
            </div>
          </CollapsibleInsightSection>

          {isDeepUnlocked && (
            <div className="p-3.5 sm:p-4 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 space-y-1.5">
              <div className="text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878]">
                {copy.deepInsightUnlocked}
              </div>
              <p className="text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                {activeStone.deepRitual[lang]}
              </p>
              <p className="text-xs sm:text-sm leading-relaxed text-stone-700 dark:text-stone-300">
                {buildDeepDobSynthesis(profile.dob, lang, activeStone.name[lang])}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleOpenCrystalCard}
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-[13px] sm:text-sm font-semibold rounded-xl border border-[#B88A3B]/45 bg-[#FDF9F0] dark:bg-[#1B1813] text-[#7A5413] dark:text-[#F0D08A] hover:border-[#B88A3B] transition-colors whitespace-normal leading-snug min-h-[42px]"
          >
            <Share2 className="w-4 h-4 shrink-0" />
            <span>
              {t(lang, {
                th: 'สร้างการ์ดหินมงคล 9:16',
                ja: '9:16 天然石カードを作成',
                ko: '9:16 원석 카드 만들기',
                zh: '產生 9:16 守護水晶卡',
                vi: 'Tạo thẻ đá chữa lành 9:16',
                hi: '9:16 रत्न कार्ड बनाएँ',
                es: 'Crear tarjeta de cristal 9:16',
                en: 'Share 9:16 Crystal Card',
              })}
            </span>
          </button>
          <KeepsakeTriggerButton lang={lang} onClick={() => setKeepsakeOpen(true)} />
        </div>

        <ReadingActionsBar
          lang={lang}
          isSpeaking={isSpeaking}
          isSaved={isSaved}
          isDeepUnlocked={isDeepUnlocked}
          deepPasses={profile.deepPasses}
          onToggleSpeak={() => {
            if (isSpeaking) {
              stopSpeaking();
              setIsSpeaking(false);
            } else {
              speakText(spokenText, lang, () => setIsSpeaking(true), () => setIsSpeaking(false));
            }
          }}
          onSave={() => {
            onSaveReading({
              portal: 'crystal',
              title: activePreset
                ? `${activePreset.label[lang]} — ${castStones.map((s) => s.name[lang]).join(' · ')}`
                : castStones.map((s) => s.name[lang]).join(' · '),
              summary: activeParagraph,
              hint: activePreset ? activePreset.affirmation[lang] : activeStone.actionGuidance[lang],
              isDeep: isDeepUnlocked,
            });
            setIsSaved(true);
          }}
          onUnlockDeep={() => {
            if (onConsumeDeepPass()) {
              playSanctuaryTone('bell', profile.soundFx);
              setIsDeepUnlocked(true);
            }
          }}
          onOpenPasses={onOpenPasses}
        />

        <ArchetypeLensBox
          moduleId="crystal"
          lang={lang}
          readingTitle={
            activePreset
              ? `${activePreset.label[lang]} — ${castStones.map((s) => s.name[lang]).join(' · ')}`
              : castStones.map((s) => s.name[lang]).join(' · ')
          }
          readingSummary={activeParagraph}
          readingHighlight={activeStone.name[lang]}
        />

        <AcquireMineralLink drop={activeMineralDrop} lang={lang} />
      </div>
    </div>
  );

  function handleOpenCrystalCard() {
    try {
      const url = renderCrystalShareCard({
        activeStone,
        castStones,
        presetLabel: activePreset?.label[lang],
        affirmation: activePreset?.affirmation[lang],
        message: activeParagraph,
        guidance: activeStone.actionGuidance[lang],
        lang,
      });
      setCardShareUrl(url);
    } catch {
      // Canvas unavailable
    }
  }

  const handleDownloadCrystalCard = () => {
    if (!cardShareUrl) return;
    const link = document.createElement('a');
    link.href = cardShareUrl;
    link.download = `karmakura-crystal-${activeStone.id}.png`;
    link.click();
  };

  const handleShareCrystalCard = async () => {
    if (!cardShareUrl) return;
    try {
      const res = await fetch(cardShareUrl);
      const blob = await res.blob();
      const file = new File([blob], `karmakura-crystal-${activeStone.id}.png`, {
        type: 'image/png',
      });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: activeStone.name[lang],
          text: activePreset?.affirmation[lang] || activeStone.essence[lang],
          files: [file],
        });
        return;
      }
    } catch {
      // Fallback to download
    }
    handleDownloadCrystalCard();
  };

  return (
    <>
      <SpellPuffStage
        portalId="crystal"
        lang={lang}
        isCollapsed={isStageFocused}
        breadcrumbText={breadcrumbLabel}
        onExpand={() => setIsStageFocused(false)}
        extraBreadcrumbActions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleOpenCrystalCard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#B88A3B]/42 bg-[#FBF8F1]/96 dark:bg-[#151826]/95 text-xs font-semibold text-[#1C1917] dark:text-[#F6EFE2] hover:border-[#B88A3B] min-h-[38px] whitespace-nowrap transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-[#8C621B] dark:text-[#E8C574]" />
              <span className="hidden sm:inline">
                {t(lang, {
                  th: 'แชร์',
                  ja: 'シェア',
                  ko: '공유',
                  zh: '分享',
                  vi: 'Chia sẻ',
                  hi: 'शेयर',
                  es: 'Compartir',
                  en: 'Card',
                })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => performCast(castCount)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#B88A3B]/42 bg-[#FBF8F1]/96 dark:bg-[#151826]/95 text-xs font-semibold text-[#1C1917] dark:text-[#F6EFE2] hover:border-[#B88A3B] min-h-[38px] whitespace-nowrap transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#8C621B] dark:text-[#E8C574]" />
              <span>
                {t(lang, {
                  th: 'โยนใหม่',
                  ja: '引き直す',
                  ko: '다시 뽑기',
                  zh: '重新占卜',
                  vi: 'Gieo lại',
                  hi: 'फिर चुनें',
                  es: 'Relanzar',
                  en: 'Cast Again',
                })}
              </span>
            </button>
          </div>
        }
        setupContent={setupContent}
        stageContent={stageContent}
      />

      {cardShareUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Crystal Sanctuary Share Card"
          onClick={() => setCardShareUrl(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-2xl bg-[#121522] border border-[#D4AF6A]/45 p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#F6EFE2]">
                {t(lang, {
                  th: 'การ์ดหินมงคล (9:16)',
                  ja: '天然石カード（9:16）',
                  ko: '원석 카드 (9:16)',
                  zh: '守護水晶卡（9:16）',
                  vi: 'Thẻ đá chữa lành (9:16)',
                  hi: 'रत्न कार्ड (9:16)',
                  es: 'Tarjeta de cristal (9:16)',
                  en: 'Crystal Card (9:16)',
                })}
              </span>
              <button
                type="button"
                onClick={() => setCardShareUrl(null)}
                aria-label="Close crystal card"
                className="p-1.5 rounded-lg text-[#B5AEA1] hover:bg-white/10 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-[#D4AF6A]/30 bg-[#090B12] max-h-[65dvh] flex items-center justify-center">
              <img
                src={cardShareUrl}
                alt={`${activeStone.name[lang]} crystal card`}
                className="w-full h-auto max-h-[65dvh] object-contain"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadCrystalCard}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border border-[#D4AF6A]/45 bg-white/5 text-[#F6EFE2] hover:bg-white/10 min-h-[42px]"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {t(lang, { th: 'ดาวน์โหลด PNG', ja: 'PNG保存', ko: 'PNG 저장', zh: '下載 PNG', vi: 'Tải PNG', hi: 'PNG सहेजें', es: 'Descargar', en: 'Download PNG' })}
                </span>
              </button>
              <button
                type="button"
                onClick={() => void handleShareCrystalCard()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282] min-h-[42px]"
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>
                  {t(lang, { th: 'แชร์สตอรี่', ja: 'シェア', ko: '공유하기', zh: '分享限動', vi: 'Chia sẻ', hi: 'शेयर करें', es: 'Compartir', en: 'Share Story' })}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      <KeepsakeGiftModal
        open={keepsakeOpen}
        onClose={() => setKeepsakeOpen(false)}
        lang={lang}
        profile={profile}
        seed={{
          chamber: 'crystal',
          chamberLabel: t(lang, {
            th: 'วิหารคริสตัล',
            ja: 'クリスタル神殿',
            ko: '크리스탈 챔버',
            zh: '水晶能量殿',
            vi: 'Đền Khoáng Thạch',
            hi: 'रत्न कक्ष',
            es: 'Cámara de Cristales',
            en: 'Crystal Sanctuary',
          }),
          headline: activeStone.name[lang],
          subtitle: activePreset ? activePreset.label[lang] : activeStone.essence[lang],
          excerpt: activeParagraph,
          guidance: activePreset ? activePreset.affirmation[lang] : activeStone.actionGuidance[lang],
          accentHex: activeStone.accentHex || '#C9A25E',
        }}
      />
    </>
  );
};
