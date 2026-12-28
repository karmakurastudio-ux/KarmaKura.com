import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, BookOpen, Calendar, Check, Compass, Download, Loader2, RefreshCw, Share2, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Language, SavedReading, UserProfile } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import {
  buildDeepDobSynthesis,
  computeDobAstrology,
  THAI_WEEKDAYS,
  WESTERN_SIGNS,
} from '../lib/astrology';
import { playSanctuaryTone, speakText, stopSpeaking } from '../lib/soundAndVoice';
import { TypewriterText } from '../components/TypewriterText';
import { ReadingActionsBar } from '../components/ReadingActionsBar';
import { BirthConstellationChart } from '../components/BirthConstellationChart';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { ChamberPromptBar, ChamberPromptPreset } from '../components/ChamberPromptBar';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { ProgressiveReadingDeck } from '../components/ProgressiveReadingReveal';
import { renderHoroscopeSkyCard } from '../lib/horoscopeCardCanvas';
import { ZodiacCrest } from '../components/ZodiacCrest';
import { useSanctuaryTheme } from '../lib/sanctuaryThemes';
import {
  AiRequestError,
  CustomHoroscopeReadingResponse,
  requestCustomHoroscopeReading,
} from '../lib/karmakuraAiClient';
import zodiacBannerImg from '../assets/images/birth-chart-zodiac-constellation.jpg';

interface HoroscopePortalProps {
  lang: Language;
  profile: UserProfile;
  onUpdateDob: (dob: string) => void;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onConsumeDeepPass: () => boolean;
  onOpenPasses: () => void;
}

export const HoroscopePortal: React.FC<HoroscopePortalProps> = ({
  lang,
  profile,
  onUpdateDob,
  onSaveReading,
  onConsumeDeepPass,
  onOpenPasses,
}) => {
  const copy = UI_COPY[lang];
  const { theme } = useSanctuaryTheme();
  const isLight = theme.isLight;

  const [dobInput, setDobInput] = useState(profile.dob || '1994-05-14');
  const [manualWeekday, setManualWeekday] = useState<number | null>(null);
  const [manualSignId, setManualSignId] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [isDeepUnlocked, setIsDeepUnlocked] = useState(false);
  const [isStageFocused, setIsStageFocused] = useState(() => Boolean(profile.dob));
  const [stageView, setStageView] = useState<'reading' | 'chart'>('reading');
  const [editingDob, setEditingDob] = useState(false);
  const [skyCardUrl, setSkyCardUrl] = useState<string | null>(null);

  const [promptQuery, setPromptQuery] = useState('');
  const [customQuestion, setCustomQuestion] = useState('');
  const [aiStatus, setAiStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [aiReading, setAiReading] = useState<CustomHoroscopeReadingResponse | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);
  const aiAbortRef = useRef<AbortController | null>(null);

  const cancelHoroscopeAi = useCallback(() => {
    if (aiAbortRef.current) {
      aiAbortRef.current.abort();
      aiAbortRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (profile.dob) {
      setDobInput(profile.dob);
      setManualWeekday(null);
      setManualSignId(null);
    }
  }, [profile.dob]);

  useEffect(() => {
    return () => {
      cancelHoroscopeAi();
      stopSpeaking();
    };
  }, [cancelHoroscopeAi]);

  const astro = useMemo(() => computeDobAstrology(dobInput), [dobInput]);

  const activeWeekday =
    manualWeekday !== null
      ? THAI_WEEKDAYS[manualWeekday]
      : astro?.weekday || THAI_WEEKDAYS[0];

  const activeWestern =
    manualSignId !== null
      ? WESTERN_SIGNS.find((s) => s.id === manualSignId) || WESTERN_SIGNS[0]
      : astro?.westernSign || WESTERN_SIGNS[1];

  const runCustomHoroscopeAi = useCallback(
    async (
      questionText: string,
      targetSign = activeWestern,
      targetWeekday = activeWeekday
    ) => {
      const cleaned = questionText.trim();
      if (!cleaned) return;

      cancelHoroscopeAi();
      const controller = new AbortController();
      aiAbortRef.current = controller;

      setCustomQuestion(cleaned);
      setAiStatus('loading');
      setAiError(null);
      setAiReading(null);
      setIsStageFocused(true);
      setStageView('reading');
      setIsSaved(false);

      try {
        const res = await requestCustomHoroscopeReading(
          {
            question: cleaned,
            signName: targetSign.name[lang],
            signDateRange: targetSign.dateRange,
            signElement: targetSign.element[lang],
            weekdayName: targetWeekday.name[lang],
            planetName: targetWeekday.planet[lang],
            dob: dobInput,
            lifePathNumber: astro?.lifePathNumber,
            lang,
          },
          controller.signal
        );
        if (controller.signal.aborted) return;
        setAiReading(res);
        setAiStatus('ready');
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        const msg =
          err instanceof AiRequestError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Unable to consult the sky oracle right now.';
        setAiError(msg);
        setAiStatus('error');
      }
    },
    [activeWeekday, activeWestern, astro?.lifePathNumber, cancelHoroscopeAi, dobInput, lang]
  );

  const signPresets = useMemo<ChamberPromptPreset[]>(
    () => [
      {
        id: 'mode_edit_dob',
        group: 'mode',
        selected: editingDob,
        label: t(lang, {
          th: `เปลี่ยนวันเกิด (${dobInput})`,
          ja: `生年月日を変更 (${dobInput})`,
          ko: `생년월일 수정 (${dobInput})`,
          zh: `更改生日 (${dobInput})`,
          vi: `Đổi ngày sinh (${dobInput})`,
          hi: `जन्म तिथि बदलें (${dobInput})`,
          es: `Editar fecha (${dobInput})`,
          en: `Edit Birth Date (${dobInput})`,
        }),
        description: t(lang, {
          th: 'ปรับวันเกิดเพื่อคำนวณราศีและลัคนาวันเกิดใหม่',
          ja: '生年月日から太陽星座と誕生曜日を再計算',
          ko: '생일을 입력해 별자리와 탄생 요일을 다시 계산',
          zh: '重設出生日期以更新星座與星盤參數',
          vi: 'Cập nhật ngày sinh để tính lại cung & biểu đồ',
          hi: 'राशि व जन्म वार अपडेट करने हेतु तिथि बदलें',
          es: 'Recalcula tu signo solar y día natal',
          en: 'Recalculate zodiac sign & natal weekday',
        }),
        badge: t(lang, { th: 'วันเกิด', ja: '設定', ko: '설정', zh: '生日', vi: 'DOB', hi: 'तिथि', es: 'Fecha', en: 'DOB' }),
        icon: <Calendar className="w-3.5 h-3.5 text-[#C9A25E]" />,
      },
      {
        id: 'mode_view_reading',
        group: 'mode',
        selected: stageView === 'reading',
        label: t(lang, {
          th: 'มุมมองคำทำนาย',
          ja: '総合リーディング表示',
          ko: '오늘의 운세 보기',
          zh: '今日運勢詳解',
          vi: 'Xem luận giải hôm nay',
          hi: 'राशिफल पठन देखें',
          es: 'Vista Lectura Diaria',
          en: 'Horoscope Reading View',
        }),
        badge: t(lang, { th: 'มุมมอง', ja: '表示', ko: '보기', zh: '視圖', vi: 'Chế độ', hi: 'दृश्य', es: 'Vista', en: 'View' }),
        icon: <BookOpen className="w-3.5 h-3.5 text-[#C9A25E]" />,
      },
      {
        id: 'mode_view_chart',
        group: 'mode',
        selected: stageView === 'chart',
        label: t(lang, {
          th: 'ผังดาวจักรราศี (Chart)',
          ja: 'ホロスコープ星盤',
          ko: '별자리 차트 보기',
          zh: '互動星座命盤',
          vi: 'Bản đồ sao tròn',
          hi: 'नक्षत्र कुंडली चक्र',
          es: 'Carta Astral D3',
          en: 'Constellation Chart View',
        }),
        badge: t(lang, { th: 'มุมมอง', ja: '表示', ko: '보기', zh: '視圖', vi: 'Chế độ', hi: 'दृश्य', es: 'Vista', en: 'View' }),
        icon: <Compass className="w-3.5 h-3.5 text-[#C9A25E]" />,
      },
      ...WESTERN_SIGNS.map((sign) => ({
        id: `sign_${sign.id}`,
        group: 'preset' as const,
        selected: activeWestern.id === sign.id,
        label: `${sign.symbol} ${sign.name[lang]}`,
        description: `${sign.dateRange} · ${sign.element[lang]}`,
        dotHex: '#C9A25E',
      })),
      ...THAI_WEEKDAYS.map((day) => ({
        id: `day_${day.dayIndex}`,
        group: 'mode' as const,
        selected: activeWeekday.dayIndex === day.dayIndex,
        label: `${day.name[lang]} · ${day.planet[lang]}`,
        badge: t(lang, { th: 'วันเกิด', ja: '曜日', ko: '요일', zh: '星期', vi: 'Thứ', hi: 'वार', es: 'Día', en: 'Weekday' }),
        dotHex: day.colorHex,
      })),
    ],
    [activeWeekday.dayIndex, activeWestern.id, dobInput, editingDob, lang, stageView]
  );

  const displayedHeadline =
    aiStatus === 'ready' && aiReading
      ? aiReading.headline
      : t(lang, {
          th: 'คำพยากรณ์ประจำวันของคุณ',
          ja: '本日の総合リーディング',
          ko: '오늘의 맞춤 운세',
          zh: '今日專屬綜合運勢',
          vi: 'Luận Giải Tổng Hợp Hôm Nay',
          hi: 'आज का एकीकृत राशिफल',
          es: 'Lectura Integrada de Hoy',
          en: 'Today’s Integrated Reading',
        });

  const displayedNarrative =
    aiStatus === 'ready' && aiReading
      ? aiReading.narrative
      : `${activeWeekday.dailyGuidance[lang]} ${activeWestern.advice[lang]}`;

  const displayedLove =
    aiStatus === 'ready' && aiReading ? aiReading.loveHint : activeWestern.love[lang];
  const displayedWork =
    aiStatus === 'ready' && aiReading ? aiReading.workHint : activeWestern.work[lang];
  const displayedPractice =
    aiStatus === 'ready' && aiReading ? aiReading.mindfulPractice : activeWeekday.templeHint[lang];

  const spokenSummary = `${activeWeekday.name[lang]}, ${activeWestern.name[lang]}. ${displayedNarrative}`;

  const handleOpenSkyCard = () => {
    try {
      const dataUrl = renderHoroscopeSkyCard({
        signSymbol: activeWestern.symbol,
        signName: activeWestern.name[lang],
        signDateRange: activeWestern.dateRange,
        weekdayName: activeWeekday.name[lang],
        dailyGuidance: activeWeekday.dailyGuidance[lang],
        zodiacAdvice: activeWestern.advice[lang],
        mindfulPractice: activeWeekday.templeHint[lang],
        lang,
      });
      setSkyCardUrl(dataUrl);
    } catch {
      // Canvas unavailable
    }
  };

  const handleDownloadSkyCard = () => {
    if (!skyCardUrl) return;
    const link = document.createElement('a');
    link.href = skyCardUrl;
    link.download = `karmakura-sky-card-${activeWestern.id}.png`;
    link.click();
  };

  const handleShareSkyCard = async () => {
    if (!skyCardUrl) return;
    try {
      const res = await fetch(skyCardUrl);
      const blob = await res.blob();
      const file = new File([blob], `karmakura-sky-card-${activeWestern.id}.png`, {
        type: 'image/png',
      });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${activeWestern.symbol} ${activeWestern.name[lang]}`,
          text: activeWeekday.dailyGuidance[lang],
          files: [file],
        });
        return;
      }
    } catch {
      // Fallback to download
    }
    handleDownloadSkyCard();
  };

  return (
    <>
    <SpellPuffStage
      portalId="horoscope"
      lang={lang}
      isCollapsed={isStageFocused}
      breadcrumbText={`${activeWeekday.name[lang]} · ${activeWestern.symbol} ${activeWestern.name[lang]}`}
      onExpand={() => setIsStageFocused(false)}
      extraBreadcrumbActions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleOpenSkyCard}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border transition-colors min-h-[34px] whitespace-nowrap ${
              isLight
                ? 'border-[#6F8B5F]/35 bg-[#FAF8F6]/95 text-[#231F20] hover:border-[#5E794E]'
                : 'border-[#B88A3B]/45 bg-[#151826]/95 text-[#F6EFE2] hover:border-[#B88A3B]'
            }`}
          >
            <Share2 className={`w-3.5 h-3.5 shrink-0 ${isLight ? 'text-[#5E794E]' : 'text-[#E8C574]'}`} />
            <span className="hidden sm:inline">
              {t(lang, {
                th: 'การ์ดแชร์',
                ja: 'シェア',
                ko: '카드 공유',
                zh: '分享星卡',
                vi: 'Chia sẻ',
                hi: 'शेयर कार्ड',
                es: 'Tarjeta',
                en: 'Sky Card',
              })}
            </span>
          </button>
          <div
            className={`inline-flex items-center p-0.5 rounded-full border ${
              isLight
                ? 'border-[#6F8B5F]/30 bg-[#FAF8F6]/90'
                : 'border-stone-700 bg-[#151826]/90'
            }`}
          >
            <button
              type="button"
              onClick={() => setStageView('reading')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors min-h-[32px] ${
                stageView === 'reading'
                  ? isLight
                    ? 'bg-[#5E794E] text-[#FAF8F6]'
                    : 'bg-[#C6A052] text-[#121110]'
                  : isLight
                    ? 'text-[#61565A] hover:text-[#231F20]'
                    : 'text-stone-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>
                {t(lang, {
                  th: 'คำทำนาย',
                  ja: '鑑定',
                  ko: '운세',
                  zh: '運勢',
                  vi: 'Luận giải',
                  hi: 'राशिफल',
                  es: 'Lectura',
                  en: 'Reading',
                })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setStageView('chart')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full transition-colors min-h-[32px] ${
                stageView === 'chart'
                  ? isLight
                    ? 'bg-[#5E794E] text-[#FAF8F6]'
                    : 'bg-[#C6A052] text-[#121110]'
                  : isLight
                    ? 'text-[#61565A] hover:text-[#231F20]'
                    : 'text-stone-300 hover:text-white'
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0" />
              <span>
                {t(lang, {
                  th: 'ผังดาว',
                  ja: 'ホロスコープ',
                  ko: '별자리 차트',
                  zh: '星盤',
                  vi: 'Bản đồ sao',
                  hi: 'कुंडली चक्र',
                  es: 'Carta',
                  en: 'Chart',
                })}
              </span>
            </button>
          </div>
        </div>
      }
      setupContent={
        <div className="space-y-2.5">
          <PortalHeroBanner
            portal="horoscope"
            lang={lang}
            profile={profile}
            imageSrc={zodiacBannerImg}
            compact
          />

          <ChamberPromptBar
            lang={lang}
            hideHeader
            showInlineTypewriter
            openOnFocus
            busy={aiStatus === 'loading'}
            heading={t(lang, {
              th: 'เลือกหรือค้นหาราศีและดาวประจำตัวของคุณ',
              ja: 'あなたの星座を選んで運勢を見る',
              ko: '어떤 별자리의 오늘 운세를 볼까요?',
              zh: '選擇或搜尋你的星座今日指引',
              vi: 'Chọn hoặc tìm cung hoàng đạo của bạn',
              hi: 'अपनी राशि चुनें या खोजें',
              es: 'Elige o busca tu signo zodiacal',
              en: 'Which zodiac sign shall we read today?',
            })}
            presets={signPresets}
            activePresetId={`sign_${activeWestern.id}`}
            presetButtonLabel={`${activeWestern.symbol} ${activeWestern.name[lang]}`}
            submitLabel={t(lang, {
              th: 'ถามดวงดาว',
              ja: '星に問う',
              ko: '별에 묻기',
              zh: '問星象',
              vi: 'Hỏi Sao',
              hi: 'पूछें',
              es: 'Consultar',
              en: 'Ask Sky',
            })}
            submitIcon={<Sparkles className="w-3.5 h-3.5" />}
            value={promptQuery}
            onValueChange={setPromptQuery}
            placeholder={t(lang, {
              th: 'ถามดวงความรัก การงาน หรือเลือก 12 ราศี / วันเกิด...',
              ja: '恋愛・仕事への質問、または12星座・生年月日を選択...',
              ko: '별자리 운세 질문을 입력하거나 12별자리 · 생일을 선택하세요...',
              zh: '詢問星象指引，或從選單選擇星座、生日與星盤...',
              vi: 'Hỏi về tình yêu, công việc hoặc chọn cung hoàng đạo...',
              hi: 'अपना प्रश्न पूछें या राशि व जन्म तिथि चुनें...',
              es: 'Pregunta sobre amor, trabajo o elige signo y fecha...',
              en: 'Ask the stars a question or choose Sign, Weekday & Chart...',
            })}
            onSelectPreset={(preset) => {
              if (preset.id === 'mode_edit_dob') {
                setEditingDob((open) => !open);
              } else if (preset.id === 'mode_view_reading') {
                setStageView('reading');
                setIsStageFocused(true);
              } else if (preset.id === 'mode_view_chart') {
                setStageView('chart');
                setIsStageFocused(true);
              } else if (preset.id.startsWith('day_')) {
                const idx = Number(preset.id.replace('day_', ''));
                if (Number.isFinite(idx)) {
                  cancelHoroscopeAi();
                  setAiStatus('idle');
                  setAiReading(null);
                  setAiError(null);
                  setCustomQuestion('');
                  setManualWeekday(idx);
                  setIsSaved(false);
                  setIsStageFocused(true);
                  setStageView('reading');
                  playSanctuaryTone('card', profile.soundFx);
                }
              } else if (preset.id.startsWith('sign_')) {
                const signId = preset.id.replace('sign_', '');
                cancelHoroscopeAi();
                setAiStatus('idle');
                setAiReading(null);
                setAiError(null);
                setCustomQuestion('');
                setManualSignId(signId);
                setIsSaved(false);
                setIsStageFocused(true);
                setStageView('reading');
                playSanctuaryTone('card', profile.soundFx);
              }
            }}
            onSubmitText={(text) => {
              const cleaned = text.trim();
              if (!cleaned) {
                cancelHoroscopeAi();
                setAiStatus('idle');
                setAiReading(null);
                setAiError(null);
                setCustomQuestion('');
                setIsStageFocused(true);
                setStageView('reading');
                return;
              }
              const q = cleaned.toLowerCase();
              const mentionedSign = WESTERN_SIGNS.find(
                (s) =>
                  q === s.id.toLowerCase() ||
                  q === s.name[lang].toLowerCase() ||
                  q === s.name.en.toLowerCase()
              );
              if (mentionedSign) {
                cancelHoroscopeAi();
                setAiStatus('idle');
                setAiReading(null);
                setAiError(null);
                setCustomQuestion('');
                setManualSignId(mentionedSign.id);
                setIsSaved(false);
                setIsStageFocused(true);
                setStageView('reading');
                playSanctuaryTone('card', profile.soundFx);
                return;
              }
              const matchedSignInQuestion =
                WESTERN_SIGNS.find(
                  (s) =>
                    q.includes(s.name.en.toLowerCase()) ||
                    q.includes(s.name[lang].toLowerCase())
                ) || activeWestern;
              if (matchedSignInQuestion.id !== activeWestern.id) {
                setManualSignId(matchedSignInQuestion.id);
              }
              void runCustomHoroscopeAi(cleaned, matchedSignInQuestion, activeWeekday);
            }}
          />

          <AnimatePresence initial={false}>
            {editingDob && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-xl border ${
                    isLight
                      ? 'bg-[#FAF8F6]/94 border-[#6F8B5F]/30 text-[#231F20]'
                      : 'bg-[#16120F]/90 border-[#C9A25E]/28 text-[#FAF6EE]'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                      <Calendar
                        className={`w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                          isLight ? 'text-[#5E794E]' : 'text-[#C9A25E]'
                        }`}
                      />
                      <input
                        id="horoscope-dob"
                        type="date"
                        value={dobInput}
                        onChange={(e) => {
                          setDobInput(e.target.value);
                          setManualWeekday(null);
                          setManualSignId(null);
                          setIsSaved(false);
                        }}
                        className={`pl-8 pr-2.5 py-1.5 text-xs font-mono-tabular rounded-lg border min-h-[34px] ${
                          isLight
                            ? 'bg-[#EFECE8] border-[#6F8B5F]/35 text-[#231F20] [color-scheme:light]'
                            : 'bg-[#110E0C] border-[#C9A25E]/35 text-[#FAF6EE] [color-scheme:dark]'
                        }`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateDob(dobInput);
                        setEditingDob(false);
                        setIsStageFocused(true);
                        setStageView('reading');
                        playSanctuaryTone('chime', profile.soundFx);
                      }}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors min-h-[34px] ${
                        isLight
                          ? 'bg-[#5E794E] text-[#FAF8F6] hover:bg-[#4E6740]'
                          : 'bg-[#C9A25E] text-[#12100E] hover:bg-[#D5B16E]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{copy.save}</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingDob(false)}
                    aria-label="Close date editor"
                    className={`p-1.5 rounded-lg ${isLight ? 'text-[#61565A] hover:bg-black/5' : 'text-[#B8A99A] hover:bg-white/10'}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      }
      stageContent={
        <div className={`space-y-3 ${isStageFocused ? 'max-w-5xl mx-auto w-full' : ''}`}>
          {/* Compact Low-Padding Visual Sign Strip (keeps primary reading above the fold) */}
          <AnimatePresence initial={false}>
            {astro && (
              <motion.div
                key={`metrics-${dobInput}-${activeWeekday.dayIndex}-${activeWestern.id}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2.5"
              >
                <div
                  className={`px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border min-w-0 ${
                    isLight
                      ? 'bg-[#FAF8F6]/90 border-[#6F8B5F]/22'
                      : 'bg-[#111522]/85 border-white/10'
                  }`}
                >
                  <div className={`text-[10px] uppercase tracking-wider whitespace-normal leading-snug ${isLight ? 'text-[#61565A]' : 'text-[#8E94A8]'}`}>
                    {activeWeekday.planet[lang]}
                  </div>
                  <div className={`font-display text-[13px] sm:text-sm font-semibold whitespace-normal leading-snug mt-0.5 ${isLight ? 'text-[#231F20]' : 'text-[#FAF6EE]'}`}>
                    {activeWeekday.name[lang]}
                  </div>
                </div>

                <div
                  className={`px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border min-w-0 ${
                    isLight
                      ? 'bg-[#FAF8F6]/90 border-[#6F8B5F]/22'
                      : 'bg-[#111522]/85 border-white/10'
                  }`}
                >
                  <div className={`text-[10px] uppercase tracking-wider whitespace-normal leading-snug ${isLight ? 'text-[#61565A]' : 'text-[#8E94A8]'}`}>
                    {astro.element[lang]}
                  </div>
                  <div className={`font-display text-[13px] sm:text-sm font-semibold whitespace-normal leading-snug mt-0.5 ${isLight ? 'text-[#231F20]' : 'text-[#FAF6EE]'}`}>
                    {astro.asianZodiac.name[lang]}
                  </div>
                </div>

                <div
                  className={`px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border min-w-0 ${
                    isLight
                      ? 'bg-[#FAF8F6]/90 border-[#6F8B5F]/22'
                      : 'bg-[#111522]/85 border-white/10'
                  }`}
                >
                  <div className={`text-[10px] uppercase tracking-wider whitespace-normal leading-snug ${isLight ? 'text-[#61565A]' : 'text-[#8E94A8]'}`}>
                    {activeWestern.element[lang]}
                  </div>
                  <div className={`font-display text-[13px] sm:text-sm font-semibold whitespace-normal leading-snug mt-0.5 ${isLight ? 'text-[#231F20]' : 'text-[#FAF6EE]'}`}>
                    {activeWestern.symbol} {activeWestern.name[lang]}
                  </div>
                </div>

                <div
                  className={`px-2.5 py-2 sm:px-3.5 sm:py-2.5 rounded-xl border min-w-0 ${
                    isLight
                      ? 'bg-[#FAF8F6]/90 border-[#6F8B5F]/22'
                      : 'bg-[#111522]/85 border-white/10'
                  }`}
                >
                  <div className={`text-[10px] font-mono-tabular whitespace-normal leading-snug ${isLight ? 'text-[#61565A]' : 'text-[#8E94A8]'}`}>
                    {astro.luckyHours}
                  </div>
                  <div className={`font-mono-tabular text-[13px] sm:text-sm font-semibold mt-0.5 ${isLight ? 'text-[#5E794E]' : 'text-[#E5C878]'}`}>
                    #{astro.lifePathNumber}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

      {/* Interactive D3 Constellation Wheel (shown in Chart view when focused, or inline in setup) */}
      {(!isStageFocused || stageView === 'chart') && (
        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <BirthConstellationChart
            lang={lang}
            dob={dobInput}
            activeSignId={activeWestern.id}
            soundFx={profile.soundFx}
            onSelectSign={(signId) => {
              setManualSignId(signId);
              setIsSaved(false);
              setIsStageFocused(true);
            }}
          />
        </motion.div>
      )}

      {/* Detailed Reading Card (shown in Reading view when focused, or inline in setup) */}
      {(!isStageFocused || stageView === 'reading') && (
      <div
        data-reading-anchor="true"
        className={`relative p-5 sm:p-6 lg:p-7 rounded-3xl backdrop-blur-2xl overflow-hidden ${
          isLight
            ? 'bg-[#FAF8F6]/94 border border-[#6F8B5F]/26 text-[#231F20] shadow-[0_16px_40px_-20px_rgba(35,31,32,0.16)]'
            : 'bg-[#12070A]/64 ring-1 ring-inset ring-white/[0.08] text-[#F5ECE6] shadow-[0_22px_54px_-22px_rgba(0,0,0,0.9)]'
        }`}
      >
        {aiStatus === 'loading' ? (
          <div className="py-10 text-center space-y-3">
            <Loader2 className={`w-7 h-7 animate-spin mx-auto ${isLight ? 'text-[#5E794E]' : 'text-[#D4AF6A]'}`} />
            <div className="font-display text-lg font-semibold">
              {t(lang, {
                th: 'กำลังอ่านจังหวะดวงดาวสำหรับคำถามของคุณ...',
                ja: 'あなたの問いに合わせて星の配置を読み解いています...',
                ko: '질문에 맞춰 오늘의 별자리 흐름을 해석하고 있습니다...',
                zh: '正在為你的星象提問解讀專屬啟示...',
                vi: 'Đang luận giải nhịp sao cho câu hỏi của bạn...',
                hi: 'आपके प्रश्न के अनुसार ग्रह-नक्षत्र पढ़े जा रहे हैं...',
                es: 'Leyendo los tránsitos para tu consulta...',
                en: 'Reading the sky alignments for your question...',
              })}
            </div>
            <p className={`text-xs ${isLight ? 'text-[#61565A]' : 'text-[#B8A3A8]'}`}>
              “{customQuestion}”
            </p>
          </div>
        ) : aiStatus === 'error' ? (
          <div className="space-y-4 py-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div className="space-y-1 min-w-0">
                <div className="text-sm font-semibold">
                  {t(lang, {
                    th: 'ไม่สามารถเชื่อมคำทำนายดวงดาวได้ชั่วคราว',
                    ja: '現在この星占い質問を読み込めませんでした',
                    ko: '지금 별자리 AI 응답을 불러오지 못했습니다',
                    zh: '暫時無法取得星象個人解答',
                    vi: 'Hiện chưa thể tải lời giải chiêm tinh',
                    hi: 'अभी ज्योतिषीय उत्तर नहीं मिल सका',
                    es: 'No pudimos consultar el cielo ahora',
                    en: 'Could not reach the cosmic reading right now',
                  })}
                </div>
                <p className={`text-xs ${isLight ? 'text-[#61565A]' : 'text-[#D6C9BA]'}`}>
                  {aiError}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void runCustomHoroscopeAi(customQuestion, activeWestern, activeWeekday)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                  isLight ? 'bg-[#5E794E] text-[#FAF8F6]' : 'bg-[#C9A25E] text-[#12100E]'
                }`}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAiStatus('idle');
                  setAiError(null);
                  setCustomQuestion('');
                }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  isLight
                    ? 'border-black/15 text-[#231F20] hover:bg-black/5'
                    : 'border-white/15 text-[#EAE1D5] hover:bg-white/10'
                }`}
              >
                <span>Daily Forecast</span>
              </button>
            </div>
          </div>
        ) : (
        <AnimatePresence initial={false}>
          <motion.div
            key={`horoscope-reading-${activeWeekday.dayIndex}-${activeWestern.id}-${dobInput}-${aiStatus}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4 min-w-0">
                <ZodiacCrest
                  signId={activeWestern.id}
                  symbol={activeWestern.symbol}
                  size="lg"
                />
                <div className="space-y-1 min-w-0">
                  <div className={`text-xs font-semibold tracking-wide ${isLight ? 'text-[#5E794E]' : 'text-[#D4AF6A]'}`}>
                    {activeWeekday.name[lang]} · {activeWestern.name[lang]} · {activeWestern.element[lang]}
                  </div>
                  <h2 className={`text-2xl sm:text-3xl font-display font-semibold leading-tight ${isLight ? 'text-[#231F20]' : 'text-[#F5ECE6]'}`}>
                    {displayedHeadline}
                  </h2>
                  <p className={`text-xs font-mono-tabular ${isLight ? 'text-[#61565A]' : 'text-[#B8A3A8]'}`}>
                    {customQuestion ? `“${customQuestion}” · ${activeWestern.dateRange}` : activeWestern.dateRange}
                  </p>
                </div>
              </div>

              <div className={`flex items-center gap-2.5 text-xs ${isLight ? 'text-[#463F42]' : 'text-stone-300'}`}>
                <span
                  className={`w-4 h-4 rounded-full border shrink-0 ${isLight ? 'border-black/20' : 'border-stone-600'}`}
                  style={{ backgroundColor: activeWeekday.colorHex }}
                  aria-hidden="true"
                />
                <span>{activeWeekday.luckyColor[lang]}</span>
                <span aria-hidden="true">·</span>
                <span>{activeWeekday.luckyDirection[lang]}</span>
              </div>
            </div>

            <div className={`text-base leading-relaxed max-w-prose ${isLight ? 'text-[#231F20]' : 'text-slate-100'}`}>
              <TypewriterText
                key={`${activeWeekday.dayIndex}-${activeWestern.id}-${lang}-${aiStatus}-${customQuestion}`}
                text={displayedNarrative}
                lang={lang}
                speedMs={44}
                autoSpeak={false}
                steadySlow
                onSpeechChange={setIsSpeaking}
              />
            </div>

            <div className={`pt-5 border-t ${isLight ? 'border-[#6F8B5F]/20' : 'border-stone-800'}`}>
              <ProgressiveReadingDeck
                lang={lang}
                resetKey={`${activeWeekday.dayIndex}-${activeWestern.id}-${aiStatus}`}
                desktopGridClass="md:grid-cols-3"
                items={[
                  {
                    id: 'love',
                    label: t(lang, { th: 'ความรักและความสัมพันธ์', ja: '恋愛・対人運', ko: '애정 · 관계운', zh: '感情與人際', vi: 'Tình Yêu & Kết Nối', hi: 'प्रेम व संबंध', es: 'Amor y Vínculos', en: 'Love & Connection' }),
                    content: (
                      <div className={`p-3.5 md:p-0 rounded-xl md:rounded-none md:bg-transparent space-y-1.5 ${isLight ? 'bg-[#EFECE8]' : 'bg-[#141311]'}`}>
                        <div className={`text-xs font-medium ${isLight ? 'text-[#61565A]' : 'text-stone-400'}`}>
                          {t(lang, { th: 'ความรักและความสัมพันธ์', ja: '恋愛・対人運', ko: '애정 · 관계운', zh: '感情與人際', vi: 'Tình Yêu & Kết Nối', hi: 'प्रेम व संबंध', es: 'Amor y Vínculos', en: 'Love & Connection' })}
                        </div>
                        <p className={`text-sm leading-relaxed ${isLight ? 'text-[#231F20]' : 'text-stone-200'}`}>
                          {displayedLove}
                        </p>
                      </div>
                    ),
                  },
                  {
                    id: 'work',
                    label: t(lang, { th: 'การงานและเป้าหมาย', ja: '仕事・学業運', ko: '직업 · 학업운', zh: '事業與目標', vi: 'Công Việc & Mục Tiêu', hi: 'कार्य व लक्ष्य', es: 'Trabajo y Propósito', en: 'Work & Craft' }),
                    content: (
                      <div className={`p-3.5 md:p-0 rounded-xl md:rounded-none md:bg-transparent space-y-1.5 ${isLight ? 'bg-[#EFECE8]' : 'bg-[#141311]'}`}>
                        <div className={`text-xs font-medium ${isLight ? 'text-[#61565A]' : 'text-stone-400'}`}>
                          {t(lang, { th: 'การงานและเป้าหมาย', ja: '仕事・学業運', ko: '직업 · 학업운', zh: '事業與目標', vi: 'Công Việc & Mục Tiêu', hi: 'कार्य व लक्ष्य', es: 'Trabajo y Propósito', en: 'Work & Craft' })}
                        </div>
                        <p className={`text-sm leading-relaxed ${isLight ? 'text-[#231F20]' : 'text-stone-200'}`}>
                          {displayedWork}
                        </p>
                      </div>
                    ),
                  },
                  {
                    id: 'fortune',
                    label: t(lang, { th: 'การเงินและโชคลาภ', ja: '金運・豊かさ', ko: '재물 · 기회운', zh: '財運與豐盛', vi: 'Tài Lộc & Vận May', hi: 'धन व सौभाग्य', es: 'Fortuna y Flujo', en: 'Fortune & Flow' }),
                    content: (
                      <div className={`p-3.5 md:p-0 rounded-xl md:rounded-none md:bg-transparent space-y-1.5 ${isLight ? 'bg-[#EFECE8]' : 'bg-[#141311]'}`}>
                        <div className={`text-xs font-medium ${isLight ? 'text-[#61565A]' : 'text-stone-400'}`}>
                          {t(lang, { th: 'การเงินและโชคลาภ', ja: '金運・豊かさ', ko: '재물 · 기회운', zh: '財運與豐盛', vi: 'Tài Lộc & Vận May', hi: 'धन व सौभाग्य', es: 'Fortuna y Flujo', en: 'Fortune & Flow' })}
                        </div>
                        <p className={`text-sm leading-relaxed ${isLight ? 'text-[#231F20]' : 'text-stone-200'}`}>
                          {activeWestern.fortune[lang]}
                        </p>
                      </div>
                    ),
                  },
                ]}
              />
            </div>

            <div className={`pt-4 border-t text-sm ${isLight ? 'border-[#6F8B5F]/20 text-[#463F42]' : 'border-stone-800 text-stone-400'}`}>
              <span className={`font-medium ${isLight ? 'text-[#231F20]' : 'text-stone-200'}`}>
                {t(lang, {
                  th: 'เคล็ดลับเสริมบุญประจำวัน: ',
                  ja: '開運の心がけ：',
                  ko: '오늘의 길한 실천: ',
                  zh: '今日開運小習慣：',
                  vi: 'Thực Hành Cát Lành Hôm Nay: ',
                  hi: 'आज का शुभ अभ्यास: ',
                  es: 'Práctica Consciente: ',
                  en: 'Mindful Practice: ',
                })}
              </span>
              {displayedPractice}
            </div>

            <AnimatePresence initial={false}>
              {isDeepUnlocked && (
                <motion.div
                  key="horoscope-deep-layer"
                  initial={{ opacity: 0, height: 0, y: 8 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -6 }}
                  transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div
                    className={`p-5 rounded-xl border space-y-2 ${
                      isLight
                        ? 'bg-[#EFECE8] border-[#6F8B5F]/25 text-[#231F20]'
                        : 'bg-[#141311] border-stone-800 text-stone-300'
                    }`}
                  >
                    <div className={`text-xs font-medium ${isLight ? 'text-[#5E794E]' : 'text-[#E5C878]'}`}>
                      {copy.deepInsightUnlocked}
                    </div>
                    <p className="text-sm leading-relaxed">
                      {astro
                        ? `${astro.asianZodiac.name[lang]} — ${astro.asianZodiac.trait[lang]} (${astro.asianZodiac.harmony[lang]})`
                        : ''}
                    </p>
                    <p className="text-sm leading-relaxed">
                      {buildDeepDobSynthesis(dobInput, lang, activeWestern.name[lang])}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <button
                type="button"
                onClick={handleOpenSkyCard}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-colors whitespace-nowrap min-h-[42px] ${
                  isLight
                    ? 'border-[#6F8B5F]/35 bg-[#EFECE8] text-[#231F20] hover:border-[#5E794E]'
                    : 'border-[#B88A3B]/45 bg-[#1B1813] text-[#F0D08A] hover:border-[#B88A3B]'
                }`}
              >
                <Share2 className="w-4 h-4 shrink-0" />
                <span>
                  {t(lang, {
                    th: 'สร้างการ์ดดวงดาวประจำวัน 9:16',
                    ja: '9:16 星空カードを作成',
                    ko: '9:16 오늘의 별자리 카드 만들기',
                    zh: '產生 9:16 今日星空分享卡',
                    vi: 'Tạo thẻ bầu trời 9:16',
                    hi: '9:16 दैनिक आकाश कार्ड बनाएँ',
                    es: 'Crear tarjeta astral 9:16',
                    en: 'Share 9:16 Daily Sky Card',
                  })}
                </span>
              </button>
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
                  speakText(spokenSummary, lang, () => setIsSpeaking(true), () => setIsSpeaking(false));
                }
              }}
              onSave={() => {
                onSaveReading({
                  portal: 'horoscope',
                  title: `${activeWeekday.name[lang]} · ${activeWestern.name[lang]}`,
                  summary: displayedNarrative,
                  hint: displayedPractice,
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
              moduleId="horoscope"
              lang={lang}
              readingTitle={`${activeWeekday.name[lang]} · ${activeWestern.name[lang]}`}
              readingSummary={displayedNarrative}
              readingHighlight={`${activeWeekday.name[lang]} · ${activeWestern.name[lang]}`}
            />
          </motion.div>
        </AnimatePresence>
        )}
      </div>
      )}
        </div>
      }
    />

    {skyCardUrl && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-label="Horoscope Daily Sky Card"
        onClick={() => setSkyCardUrl(null)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full max-w-sm rounded-2xl border p-4 shadow-2xl space-y-3 ${
            isLight
              ? 'bg-[#FAF8F6] border-[#6F8B5F]/35 text-[#231F20]'
              : 'bg-[#121522] border-[#D4AF6A]/45 text-[#F6EFE2]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold">
              {t(lang, {
                th: 'การ์ดดวงดาวประจำวัน (9:16)',
                ja: '今日の星空カード（9:16）',
                ko: '오늘의 별자리 카드 (9:16)',
                zh: '今日星空分享卡（9:16）',
                vi: 'Thẻ bầu trời hôm nay (9:16)',
                hi: 'दैनिक आकाश कार्ड (9:16)',
                es: 'Tarjeta del cielo diario (9:16)',
                en: 'Daily Sky Card (9:16)',
              })}
            </span>
            <button
              type="button"
              onClick={() => setSkyCardUrl(null)}
              aria-label="Close sky card"
              className={`p-1.5 rounded-lg min-h-[36px] min-w-[36px] inline-flex items-center justify-center ${
                isLight ? 'text-[#61565A] hover:bg-black/5' : 'text-[#B5AEA1] hover:bg-white/10'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-xl overflow-hidden border border-[#D4AF6A]/30 bg-[#090B12] max-h-[65dvh] flex items-center justify-center">
            <img
              src={skyCardUrl}
              alt={`${activeWestern.name[lang]} daily sky card`}
              className="w-full h-auto max-h-[65dvh] object-contain"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownloadSkyCard}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border min-h-[42px] ${
                isLight
                  ? 'border-[#6F8B5F]/35 bg-[#EFECE8] text-[#231F20] hover:bg-[#E7E2DC]'
                  : 'border-[#D4AF6A]/45 bg-white/5 text-[#F6EFE2] hover:bg-white/10'
              }`}
            >
              <Download className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, {
                  th: 'ดาวน์โหลด PNG',
                  ja: 'PNGを保存',
                  ko: 'PNG 저장',
                  zh: '下載 PNG',
                  vi: 'Tải PNG',
                  hi: 'PNG सहेजें',
                  es: 'Descargar',
                  en: 'Download PNG',
                })}
              </span>
            </button>
            <button
              type="button"
              onClick={() => void handleShareSkyCard()}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl min-h-[42px] ${
                isLight
                  ? 'bg-[#5E794E] text-[#FAF8F6] hover:bg-[#4E6740]'
                  : 'bg-[#D4AF6A] text-[#0E111D] hover:bg-[#E2C282]'
              }`}
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, {
                  th: 'แชร์สตอรี่',
                  ja: 'シェア',
                  ko: '공유하기',
                  zh: '分享限動',
                  vi: 'Chia sẻ',
                  hi: 'शेयर करें',
                  es: 'Compartir',
                  en: 'Share Story',
                })}
              </span>
            </button>
          </div>
        </div>
      </div>
    )}
    </>
  );
};
