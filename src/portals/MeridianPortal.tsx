import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  Calendar,
  Check,
  Clock,
  Compass,
  Copy,
  Download,
  RotateCcw,
  Share2,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { GenderOption, Language, SavedReading, UserProfile } from '../types';
import { getLanguageDirection, t } from '../lib/i18n';
import { computeMeridianReading } from '../lib/meridianEngine';
import { playSanctuaryTone, stopSpeaking } from '../lib/soundAndVoice';
import { InlinePlayButton } from '../components/InlinePlayButton';
import { MysticTerm } from '../components/MysticTerm';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { SpellPuffStage } from '../components/SpellPuffStage';
import { ArchetypeLensBox } from '../components/ArchetypeLensBox';
import { ChamberPromptBar, ChamberPromptPreset } from '../components/ChamberPromptBar';
import { renderMeridianShareCard } from '../lib/meridianCardCanvas';
import type { JourneyMeridianData } from '../lib/journeyEngine';
import meridianBannerImg from '../assets/images/meridian-observatory-celestial-banner.jpg';

interface MeridianPortalProps {
  lang: Language;
  profile: UserProfile;
  onUpdateBirthProfile: (dob: string, birthTime?: string, gender?: GenderOption) => void;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
  onJourneyCapture?: (data: JourneyMeridianData) => void;
}

export const MeridianPortal: React.FC<MeridianPortalProps> = ({
  lang,
  profile,
  onUpdateBirthProfile,
  onSaveReading,
  onJourneyCapture,
}) => {
  const autoDir = getLanguageDirection(lang);
  const hasSavedDob = Boolean(profile.dob && /^\d{4}-\d{2}-\d{2}$/.test(profile.dob));

  // Local calibration override states (automatically synced from saved profile.dob / profile.birthTime)
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [activeDob, setActiveDob] = useState<string>(profile.dob || '');
  const [activeBirthTime, setActiveBirthTime] = useState<string>(profile.birthTime || '');
  const [draftDob, setDraftDob] = useState<string>(profile.dob || '1994-05-14');
  const [draftBirthTime, setDraftBirthTime] = useState<string>(profile.birthTime || '');
  const [isTemporaryPreview, setIsTemporaryPreview] = useState(false);

  // Brief crimson/gold flash reveal counter (runs once on mount and on recalibration)
  const [flashEpoch, setFlashEpoch] = useState(1);

  // Live 1-second observatory clock
  const [now, setNow] = useState<Date>(() => new Date());
  const [copiedLedger, setCopiedLedger] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [meridianCardUrl, setMeridianCardUrl] = useState<string | null>(null);

  // Pull automatically from Google login / Profile / Birthday tab whenever saved DOB changes
  useEffect(() => {
    if (!isTemporaryPreview) {
      setActiveDob(profile.dob || '');
      setActiveBirthTime(profile.birthTime || '');
      if (profile.dob) setDraftDob(profile.dob);
      setDraftBirthTime(profile.birthTime || '');
    }
  }, [profile.dob, profile.birthTime, isTemporaryPreview]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearInterval(id);
      stopSpeaking();
    };
  }, []);

  const displayName = (profile.nickname || profile.name || '').trim();

  const reading = useMemo(() => {
    if (!activeDob) return null;
    return computeMeridianReading(
      activeDob,
      activeBirthTime,
      profile.gender || 'unspecified',
      displayName,
      lang,
      now
    );
  }, [activeDob, activeBirthTime, profile.gender, displayName, lang, now]);

  useEffect(() => {
    if (!onJourneyCapture || !reading) return;
    onJourneyCapture({
      passageRoman: reading.passageSign.roman,
      passageTitle: reading.passageSign.title[lang],
      elementalManner: reading.passageSign.elementalManner[lang],
      countdownFull: reading.countdown.formattedFull,
      crossroadsWindow: reading.crossroads.windowLabel,
      guidingVow: reading.passageSign.guidingVow[lang],
    });
  }, [
    lang,
    onJourneyCapture,
    reading?.passageSign.roman,
    reading?.passageSign.title,
    reading?.crossroads.windowLabel,
    reading?.countdown.formattedDate,
  ]);

  const triggerRevealFlash = () => {
    setFlashEpoch((prev) => prev + 1);
  };

  const handleSaveToProfile = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!draftDob || !/^\d{4}-\d{2}-\d{2}$/.test(draftDob)) return;
    setIsTemporaryPreview(false);
    setActiveDob(draftDob);
    setActiveBirthTime(draftBirthTime);
    onUpdateBirthProfile(draftDob, draftBirthTime);
    setOverrideOpen(false);
    setSavedNotice(false);
    triggerRevealFlash();
    playSanctuaryTone('chime', profile.soundFx);
  };

  const handlePreviewOnly = () => {
    if (!draftDob || !/^\d{4}-\d{2}-\d{2}$/.test(draftDob)) return;
    setIsTemporaryPreview(true);
    setActiveDob(draftDob);
    setActiveBirthTime(draftBirthTime);
    setOverrideOpen(false);
    setSavedNotice(false);
    triggerRevealFlash();
  };

  const handleResetToSaved = () => {
    setIsTemporaryPreview(false);
    setActiveDob(profile.dob || '');
    setActiveBirthTime(profile.birthTime || '');
    setDraftDob(profile.dob || '1994-05-14');
    setDraftBirthTime(profile.birthTime || '');
    setOverrideOpen(false);
    triggerRevealFlash();
  };

  const handleCopyLedger = async () => {
    if (!reading) return;
    try {
      await navigator.clipboard.writeText(reading.ledgerCode);
      setCopiedLedger(true);
      window.setTimeout(() => setCopiedLedger(false), 1800);
    } catch {
      // Clipboard may be restricted in some preview frames
    }
  };

  const handleSaveJournal = () => {
    if (!reading) return;
    onSaveReading({
      portal: 'meridian',
      title: `${t(lang, {
        th: 'เมอริเดียน · สัญลักษณ์ที่',
        ja: 'メリディアン・第',
        ko: '메리디안 · 제',
        zh: '子午觀象・第',
        vi: 'Meridian · Dấu hiệu',
        hi: 'मध्याह्न · चिह्न',
        es: 'Meridiano · Signo',
        en: 'Meridian · Passage Sign',
      })} ${reading.passageSign.number}: ${reading.passageSign.title[lang]}`,
      summary: `${reading.chronicle.ageLine} · ${reading.countdown.formattedFull} · ${reading.passageSign.symbolicHow[lang]}`,
      hint: `${reading.crossroads.windowLabel} · ${reading.ledgerCode}`,
    });
    setSavedNotice(true);
    playSanctuaryTone('chime', profile.soundFx);
  };

  const handleOpenMeridianCard = () => {
    if (!reading) return;
    try {
      const url = renderMeridianShareCard({
        dobYear: reading.dob.slice(0, 4),
        horizonYear: String(reading.horizonDate.getFullYear()),
        ledgerCode: reading.ledgerCode,
        ageLine: reading.chronicle.ageLine,
        sunrises: reading.chronicle.totalDaysLived.toLocaleString(),
        fullMoons: reading.chronicle.fullMoonsWitnessed.toLocaleString(),
        arcElapsedPercent: reading.arcElapsedPercent,
        passageRoman: reading.passageSign.roman,
        passageNumber: reading.passageSign.number,
        passageTitle: reading.passageSign.title[lang],
        elementalManner: reading.passageSign.elementalManner[lang],
        symbolicHow: reading.passageSign.symbolicHow[lang],
        guidingVow: reading.passageSign.guidingVow[lang],
        crossroadsLabel: reading.crossroads.windowLabel,
        crossroadsTheme: reading.crossroads.theme[lang],
        lang,
      });
      setMeridianCardUrl(url);
    } catch {
      // Canvas unavailable
    }
  };

  const handleDownloadMeridianCard = () => {
    if (!meridianCardUrl || !reading) return;
    const link = document.createElement('a');
    link.href = meridianCardUrl;
    link.download = `karmakura-meridian-${reading.dob}.png`;
    link.click();
  };

  const handleShareMeridianCard = async () => {
    if (!meridianCardUrl || !reading) return;
    try {
      const res = await fetch(meridianCardUrl);
      const blob = await res.blob();
      const file = new File([blob], `karmakura-meridian-${reading.dob}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `Meridian · ${reading.passageSign.title[lang]}`,
          text: reading.passageSign.guidingVow[lang],
          files: [file],
        });
        return;
      }
    } catch {
      // Fall back to direct PNG download
    }
    handleDownloadMeridianCard();
  };

  // SVG Horizon Arc Geometry (semicircle 180deg)
  const arcRadius = 112;
  const arcCircumference = Math.PI * arcRadius;
  const elapsedStrokeLength = reading
    ? (reading.arcElapsedPercent / 100) * arcCircumference
    : 0;
  const markerAngleRad = reading
    ? Math.PI - (reading.arcElapsedPercent / 100) * Math.PI
    : Math.PI;
  const markerX = 140 + arcRadius * Math.cos(markerAngleRad);
  const markerY = 128 - arcRadius * Math.sin(markerAngleRad);

  const isStageFocused = Boolean(reading) && !overrideOpen;

  return (
    <>
      {/* Brief Crimson / Gold Observatory Flash Reveal */}
      <div
        key={flashEpoch}
        aria-hidden="true"
        className="meridian-flash-reveal pointer-events-none fixed inset-0 z-20"
        style={{
          background:
            'radial-gradient(circle at 50% 24%, rgba(212, 175, 106, 0.34) 0%, rgba(200, 62, 77, 0.32) 34%, rgba(7, 5, 9, 0) 74%)',
        }}
      />

      <SpellPuffStage
        portalId="meridian"
        themeVariant="meridian"
        lang={lang}
        dir={autoDir}
        isCollapsed={isStageFocused}
        breadcrumbText={
          reading
            ? `${reading.passageSign.roman} · ${reading.passageSign.title[lang]}${
                activeDob ? ` · ${activeDob}` : ''
              }`
            : activeDob || 'Meridian'
        }
        onExpand={() => setOverrideOpen(true)}
        extraBreadcrumbActions={
          reading ? (
            <button
              type="button"
              onClick={handleOpenMeridianCard}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#C83E4D]/55 bg-[#1A0D14]/92 text-xs font-semibold text-[#F6DFB0] hover:border-[#D4AF6A] min-h-[38px] whitespace-nowrap transition-colors"
            >
              <Share2 className="w-3.5 h-3.5 text-[#E8C574]" />
              <span>
                {t(lang, { th: 'การ์ด', ja: 'カード', ko: '카드', zh: '分享卡', vi: 'Thẻ', hi: 'कार्ड', es: 'Tarjeta', en: 'Card' })}
              </span>
            </button>
          ) : undefined
        }
        setupContent={
          <div className="space-y-5 lg:space-y-6 text-[#F5EFE6]">
            {/* Unified Slim Dark Observatory Header Banner */}
            <PortalHeroBanner
        portal="meridian"
        lang={lang}
        profile={profile}
        imageSrc={meridianBannerImg}
        variant="meridian"
      />

      {/* Shared Chamber Prompt Bar directly beneath the hero banner */}
      <ChamberPromptBar
        lang={lang}
        heading={t(lang, {
          th: 'ปรับเทียบชั่วโมงเกิดหรือวันเกิดของคุณ',
          ja: '出生時刻や生年月日を合わせる',
          ko: '출생 시각이나 생년월일을 맞춰보세요',
          zh: '校準你的出生時辰或生辰日期',
          vi: 'Hiệu chỉnh giờ sinh hoặc ngày sinh của bạn',
          hi: 'अपना जन्म समय या जन्मतिथि समायोजित करें',
          es: 'Calibra tu hora o fecha de nacimiento',
          en: 'Calibrate your mortal clock & birth hour',
        })}
        headingIcon={<Clock className="w-4 h-4 text-[#C9A25E]" />}
        presets={[
          {
            id: '06:00',
            label: t(lang, { th: 'รุ่งอรุณ · 06:00', ja: '夜明け · 06:00', ko: '새벽 · 06:00', zh: '黎明 · 06:00', vi: 'Bình minh · 06:00', hi: 'भोर · 06:00', es: 'Alba · 06:00', en: 'Dawn Anchor · 06:00' }),
            hint: '06:00',
            dotHex: '#E0B46B',
          },
          {
            id: '12:00',
            label: t(lang, { th: 'เที่ยงวัน · 12:00', ja: '正午 · 12:00', ko: '정오 · 12:00', zh: '正午 · 12:00', vi: 'Chính ngọ · 12:00', hi: 'दोपहर · 12:00', es: 'Cenit · 12:00', en: 'Solar Zenith · 12:00' }),
            hint: '12:00',
            dotHex: '#F3DFB6',
          },
          {
            id: '18:00',
            label: t(lang, { th: 'พลบค่ำ · 18:00', ja: '黄昏 · 18:00', ko: '황혼 · 18:00', zh: '黃昏 · 18:00', vi: 'Hoàng hôn · 18:00', hi: 'संध्या · 18:00', es: 'Ocaso · 18:00', en: 'Quiet Dusk · 18:00' }),
            hint: '18:00',
            dotHex: '#C83E4D',
          },
          {
            id: '00:00',
            label: t(lang, { th: 'เที่ยงคืน · 00:00', ja: '真夜中 · 00:00', ko: '자정 · 00:00', zh: '子夜 · 00:00', vi: 'Nửa đêm · 00:00', hi: 'मध्यरात्रि · 00:00', es: 'Medianoche · 00:00', en: 'Midnight Watch · 00:00' }),
            hint: '00:00',
            dotHex: '#8FA9D4',
          },
          {
            id: 'override',
            label: t(lang, { th: 'กำหนดวันและเวลาเกิดเอง', ja: '日付・時刻を手動入力', ko: '생일 · 시각 직접 입력', zh: '手動輸入日期與時辰', vi: 'Nhập ngày & giờ thủ công', hi: 'तिथि व समय स्वयं दर्ज करें', es: 'Ajustar fecha y hora manualmente', en: 'Custom Date / Birth Hour Override' }),
            dotHex: '#C9A25E',
          },
        ] as ChamberPromptPreset[]}
        activePresetId={overrideOpen ? 'override' : activeBirthTime || undefined}
        onSelectPreset={(preset) => {
          if (preset.id === 'override') {
            setOverrideOpen(true);
            return;
          }
          setDraftBirthTime(preset.id);
          setActiveBirthTime(preset.id);
          if (hasSavedDob) {
            setIsTemporaryPreview(preset.id !== (profile.birthTime || ''));
          }
          triggerRevealFlash();
        }}
        onSubmitText={(text) => {
          const iso = text.match(/\b(\d{4}-\d{2}-\d{2})\b/);
          const time = text.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/);
          if (iso) {
            setDraftDob(iso[1]);
            setActiveDob(iso[1]);
            setIsTemporaryPreview(iso[1] !== (profile.dob || ''));
            triggerRevealFlash();
          }
          if (time) {
            const hhmm = `${time[1].padStart(2, '0')}:${time[2]}`;
            setDraftBirthTime(hhmm);
            setActiveBirthTime(hhmm);
            setIsTemporaryPreview(hhmm !== (profile.birthTime || ''));
            triggerRevealFlash();
          }
          if (!iso && !time) {
            setOverrideOpen(true);
          }
        }}
        presetButtonLabel={t(lang, {
          th: 'ชั่วโมงเกิด',
          ja: '時刻プリセット',
          ko: '시각 선택',
          zh: '時辰預設',
          vi: 'Giờ sinh',
          hi: 'समय चुनें',
          es: 'Hora',
          en: 'Hour',
        })}
      />

      {/* Top Observatory Calibration Strip — Skips Re-Asking DOB When Already Saved */}
      <div className="flex flex-wrap items-center justify-between gap-3.5 pb-4 border-b border-[#C9A25E]/22">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#D8CBBF]">
          {displayName && (
            <>
              <span className="font-semibold text-[#F6DFB0]">{displayName}</span>
              <span aria-hidden="true" className="text-[#C83E4D]/70">·</span>
            </>
          )}
          <span className="font-mono-tabular">
            {activeDob || t(lang, {
              th: 'ยังไม่ได้ตั้งวันเกิด',
              ja: '生年月日未設定',
              ko: '생년월일 미설정',
              zh: '尚未設定生辰',
              vi: 'Chưa lưu ngày sinh',
              hi: 'जन्मतिथि अप्राप्त',
              es: 'Fecha sin definir',
              en: 'No DOB saved yet',
            })}
          </span>
          {activeBirthTime && (
            <>
              <span aria-hidden="true" className="text-[#C83E4D]/70">·</span>
              <span className="font-mono-tabular text-[#E9C98A]">{activeBirthTime}</span>
            </>
          )}
          {isTemporaryPreview && (
            <>
              <span aria-hidden="true" className="text-[#C83E4D]/70">·</span>
              <span className="text-[#F09BA6] font-semibold">
                {t(lang, {
                  th: 'โหมดทดลองชั่วคราว',
                  ja: '一時プレビュー中',
                  ko: '임시 미리보기',
                  zh: '暫時試算中',
                  vi: 'Đang xem thử',
                  hi: 'अस्थायी पूर्वावलोकन',
                  es: 'Vista temporal',
                  en: 'Temporary override',
                })}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {hasSavedDob && (
            <button
              type="button"
              onClick={() => setOverrideOpen((open) => !open)}
              aria-expanded={overrideOpen}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
                overrideOpen
                  ? 'bg-[#C83E4D]/25 border-[#D95565]/65 text-[#FFF5EE]'
                  : 'bg-[#120C14]/80 border-[#C83E4D]/35 text-[#F0D9A8] hover:border-[#D4AF6A]/65'
              }`}
            >
              {overrideOpen ? (
                <X className="w-4 h-4 shrink-0" />
              ) : (
                <SlidersHorizontal className="w-4 h-4 shrink-0" />
              )}
              <span>
                {t(lang, {
                  th: 'ปรับเวลาเกิด / วันเกิด',
                  ja: '出生時刻・日付を調整',
                  ko: '출생 시각 · 생일 조정',
                  zh: '調整出生時辰／日期',
                  vi: 'Chỉnh Giờ / Ngày Sinh',
                  hi: 'जन्म समय / तिथि बदलें',
                  es: 'Ajustar Fecha / Hora',
                  en: 'Birth Hour / Override',
                })}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Compact Collapsible Override / Birth-Hour Panel (Only Shown On Demand When DOB Exists) */}
      {hasSavedDob && overrideOpen && (
        <form
          onSubmit={handleSaveToProfile}
          className="rounded-xl p-5 sm:p-6 bg-[#120C14]/92 border border-[#C83E4D]/35 space-y-5"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#D6C5B8] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#D4AF6A]" />
                {t(lang, {
                  th: 'วันเดือนปีเกิด',
                  ja: '生年月日',
                  ko: '생년월일',
                  zh: '出生日期',
                  vi: 'Ngày tháng năm sinh',
                  hi: 'जन्म तिथि',
                  es: 'Fecha de nacimiento',
                  en: 'Date of Birth',
                })}
              </span>
              <input
                type="date"
                value={draftDob}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setDraftDob(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#09060B] border border-[#D4AF6A]/30 text-sm font-mono-tabular text-[#FAF4EC] focus:outline-none focus:border-[#D4AF6A]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#D6C5B8] flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#D4AF6A]" />
                {t(lang, {
                  th: 'เวลาเกิด (ไม่บังคับ)',
                  ja: '出生時刻（任意）',
                  ko: '출생 시각 (선택)',
                  zh: '出生時間（選填）',
                  vi: 'Giờ sinh (tùy chọn)',
                  hi: 'जन्म समय (वैकल्पिक)',
                  es: 'Hora de nacimiento (opcional)',
                  en: 'Birth Hour (optional)',
                })}
              </span>
              <input
                type="time"
                value={draftBirthTime}
                onChange={(e) => setDraftBirthTime(e.target.value)}
                className="w-full h-10 px-3 rounded-lg bg-[#09060B] border border-[#D4AF6A]/30 text-sm font-mono-tabular text-[#FAF4EC] focus:outline-none focus:border-[#D4AF6A]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#C83E4D] hover:bg-[#D94B5A] text-white text-sm font-semibold transition-colors whitespace-nowrap min-h-[44px]"
            >
              {t(lang, {
                th: 'บันทึกลงโปรไฟล์',
                ja: 'プロフィールに保存',
                ko: '프로필에 저장',
                zh: '儲存至個人檔案',
                vi: 'Lưu vào Hồ Sơ',
                hi: 'प्रोफ़ाइल में सहेजें',
                es: 'Guardar en Perfil',
                en: 'Save to Profile',
              })}
            </button>
            <button
              type="button"
              onClick={handlePreviewOnly}
              className="px-4 py-2.5 rounded-xl border border-[#D4AF6A]/40 text-[#F3D79B] hover:bg-[#D4AF6A]/10 text-sm font-semibold transition-colors whitespace-nowrap min-h-[44px]"
            >
              {t(lang, {
                th: 'ดูเฉพาะครั้งนี้',
                ja: '一時的に試算',
                ko: '임시로 보기',
                zh: '僅本次試算',
                vi: 'Chỉ xem thử',
                hi: 'केवल पूर्वावलोकन',
                es: 'Solo vista previa',
                en: 'Preview Only',
              })}
            </button>
            {isTemporaryPreview && (
              <button
                type="button"
                onClick={handleResetToSaved}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#D6C5B8] hover:text-white transition-colors whitespace-nowrap min-h-[44px]"
              >
                <RotateCcw className="w-4 h-4" />
                <span>
                  {t(lang, {
                    th: 'กลับไปใช้วันเกิดที่บันทึกไว้',
                    ja: '保存済みの日付に戻す',
                    ko: '저장된 생일로 복원',
                    zh: '恢復已儲存生辰',
                    vi: 'Về ngày sinh đã lưu',
                    hi: 'सहेजी गई तिथि पर लौटें',
                    es: 'Restaurar fecha guardada',
                    en: 'Restore Saved DOB',
                  })}
                </span>
              </button>
            )}
          </div>
        </form>
      )}
          </div>
        }
        stageContent={
          <div className="space-y-5 lg:space-y-6 text-[#F5EFE6]">
            {/* First-Time DOB Setup (ONLY Shown If User Has No Saved DOB Yet) */}
            {!reading ? (
        <form
          onSubmit={handleSaveToProfile}
          className="rounded-2xl p-6 sm:p-8 bg-[#110B13]/92 border border-[#C83E4D]/35 max-w-xl mx-auto space-y-5"
        >
          <div className="space-y-2">
            <h2 className="text-2xl font-display font-semibold text-[#F8E7C2]">
              {t(lang, {
                th: 'ตั้งจุดเริ่มต้นแห่งแสงสว่างของคุณ',
                ja: '観測の起点となる生年月日を設定',
                ko: '관측의 기준이 될 생년월일 설정',
                zh: '設定你的生命起點座標',
                vi: 'Thiết Lập Điểm Khởi Đầu Ánh Sáng',
                hi: 'अपनी जन्म-तिथि से वेधशाला सक्रिय करें',
                es: 'Establece tu Punto de Origen',
                en: 'Calibrate Your Birth Horizon',
              })}
            </h2>
            <p className="text-sm text-[#CFC2B6] leading-relaxed">
              {t(lang, {
                th: 'กรอกวันเกิดเพียงครั้งเดียว ระบบจะเชื่อมโยงกับหน้าวันเกิดและโปรไฟล์ของคุณโดยอัตโนมัติ',
                ja: '一度入力するだけで、誕生日タブとプロフィールに自動同期されます。',
                ko: '한 번 입력하면 생일 탭과 프로필에 자동으로 연동됩니다.',
                zh: '只需填寫一次，將自動與你的「生日物語」及個人檔案同步。',
                vi: 'Chỉ cần nhập một lần—dữ liệu sẽ tự động đồng bộ với tab Ngày sinh và Hồ sơ của bạn.',
                hi: 'केवल एक बार जन्मतिथि दर्ज करें—यह जन्म कहानी टैब और प्रोफ़ाइल से स्वतः जुड़ जाएगी।',
                es: 'Ingresa tu fecha una sola vez y quedará sincronizada con tu pestaña de Nacimiento y perfil.',
                en: 'Enter your birth date once—it syncs directly with your Birthday tab and saved profile.',
              })}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#E8D5BC]">
                {t(lang, {
                  th: 'วันเดือนปีเกิด',
                  ja: '生年月日',
                  ko: '생년월일',
                  zh: '出生日期',
                  vi: 'Ngày sinh',
                  hi: 'जन्म तिथि',
                  es: 'Fecha de nacimiento',
                  en: 'Date of Birth',
                })}
              </span>
              <input
                type="date"
                required
                value={draftDob}
                max={new Date().toISOString().slice(0, 10)}
                onChange={(e) => setDraftDob(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#09060B] border border-[#D4AF6A]/35 text-sm font-mono-tabular text-[#FAF4EC] focus:outline-none focus:border-[#D4AF6A]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#E8D5BC]">
                {t(lang, {
                  th: 'เวลาเกิด (ไม่บังคับ)',
                  ja: '出生時刻（任意）',
                  ko: '출생 시각 (선택)',
                  zh: '出生時間（選填）',
                  vi: 'Giờ sinh (tùy chọn)',
                  hi: 'जन्म समय (वैकल्पिक)',
                  es: 'Hora (opcional)',
                  en: 'Birth Hour (optional)',
                })}
              </span>
              <input
                type="time"
                value={draftBirthTime}
                onChange={(e) => setDraftBirthTime(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#09060B] border border-[#D4AF6A]/35 text-sm font-mono-tabular text-[#FAF4EC] focus:outline-none focus:border-[#D4AF6A]"
              />
            </label>
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#C83E4D] hover:bg-[#D94B5A] text-white text-sm font-semibold transition-colors min-h-[44px]"
          >
            {t(lang, {
              th: 'เปิดหอสังเกตการณ์เมอริเดียน',
              ja: 'メリディアン観測を開始',
              ko: '메리디안 관측 열기',
              zh: '開啟子午觀象台',
              vi: 'Mở Đài Quan Sát Meridian',
              hi: 'मध्याह्न वेधशाला खोलें',
              es: 'Abrir Observatorio Meridiano',
              en: 'Open Body Clock',
            })}
          </button>
        </form>
      ) : (
        <>
          {/* FOCAL ANCHOR: LIVE-TICKING MERIDIAN COUNTDOWN HUD + LIVING LIGHT ELAPSED BASELINE */}
          <div className="rounded-2xl bg-[#0E0911]/92 border border-[#C83E4D]/35 overflow-hidden">
            <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#C83E4D] to-[#D4AF6A] opacity-85" />

            <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Left 8 Columns: Living Light Elapsed Baseline + Live Ticking Countdown HUD */}
              <div className="lg:col-span-8 space-y-6">
                {/* 1. Reused Living Light Elapsed Baseline Anchor */}
                <div className="space-y-1.5 pb-5 border-b border-white/10">
                  <div className="text-xs font-semibold tracking-wider text-[#D4AF6A]">
                    {t(lang, {
                      th: 'แสงสว่างแห่งชีวิตที่ผ่านมาแล้ว (ฐานเวลาเริ่มต้น)',
                      ja: '歩んできた光の歳月（基準アンカー）',
                      ko: '지나온 살아있는 빛의 세월 (기준 앵커)',
                      zh: '已走過的生命之光（時間基準）',
                      vi: 'Ánh Sáng Đã Đi Qua (Mốc Nền Tảng)',
                      hi: 'बीता हुआ जीवन-प्रकाश (आधार-बिंदु)',
                      es: 'Luz Viva Recorrida (Ancla Base)',
                      en: 'Living Light Elapsed · Baseline Anchor',
                    })}
                  </div>
                  <div className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#F6DFB0] text-balance">
                    {reading.chronicle.ageLine}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#CBBDB2] font-mono-tabular">
                    <span>
                      {reading.chronicle.totalDaysLived.toLocaleString()}{' '}
                      {t(lang, {
                        th: 'รุ่งอรุณ',
                        ja: '朝陽',
                        ko: '새벽',
                        zh: '晨曦',
                        vi: 'bình minh',
                        hi: 'सूर्योदय',
                        es: 'amaneceres',
                        en: 'sunrises',
                      })}
                    </span>
                    <span aria-hidden="true" className="text-[#C83E4D]">·</span>
                    <span>
                      {reading.chronicle.fullMoonsWitnessed.toLocaleString()}{' '}
                      {t(lang, {
                        th: 'คืนจันทร์เต็มดวง',
                        ja: '満月',
                        ko: '보름달',
                        zh: '滿月',
                        vi: 'trăng tròn',
                        hi: 'पूर्णिमा',
                        es: 'lunas llenas',
                        en: 'full moons',
                      })}
                    </span>
                    <span aria-hidden="true" className="text-[#C83E4D]">·</span>
                    <MysticTerm termId="sun_sign" lang={lang}>
                      <span className="text-[#F0D59E]">
                        {reading.chronicle.astro.westernSign.symbol}{' '}
                        {reading.chronicle.astro.westernSign.name[lang]}
                      </span>
                    </MysticTerm>
                    <span aria-hidden="true" className="text-[#C83E4D]">·</span>
                    <MysticTerm
                      termId={
                        reading.chronicle.astro.asianZodiac.index === 11
                          ? 'year_of_boar'
                          : 'five_elements'
                      }
                      lang={lang}
                    >
                      <span className="text-[#F0D59E]">
                        {reading.chronicle.astro.asianZodiac.name[lang]}
                      </span>
                    </MysticTerm>
                  </div>
                </div>

                {/* 2. Remaining Meridian Arc Live-Ticking Countdown HUD (YY : MM : DD : HH:MM:SS) */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold tracking-wider text-[#EC8A96]">
                      {reading.isExtendedStarlightArc
                        ? t(lang, {
                            th: 'เส้นโค้งแสงดาวขยาย · เวลาที่ยังคงเปิดอยู่',
                            ja: '拡張星光弧 · 残るメリディアン弧',
                            ko: '확장 별빛 호 · 남은 메리디안 카운트다운',
                            zh: '延展星光弧 · 剩餘子午弧線',
                            vi: 'Vòng Cung Ánh Sao Mở Rộng',
                            hi: 'विस्तारित तारक चाप · शेष मध्याह्न समय',
                            es: 'Arco Estelar Extendido · Tiempo Restante',
                            en: 'Extended Starlight Arc · Remaining Horizon',
                          })
                        : t(lang, {
                            th: 'เส้นโค้งเมอริเดียนเบื้องหน้า · นาฬิกาสด',
                            ja: '残るメリディアン弧 · リアルタイム計測',
                            ko: '남은 메리디안 호 · 실시간 카운트다운',
                            zh: '剩餘子午弧線 · 即時星曆倒數',
                            vi: 'Vòng Cung Meridian Còn Lại · Đồng Hồ Thực',
                            hi: 'शेष मध्याह्न चाप · लाइव काउंटडाउन',
                            es: 'Arco Meridiano Restante · Reloj en Vivo',
                            en: 'Time Ahead · Live Clock',
                          })}
                    </span>
                    <span className="font-mono-tabular text-xs text-[#C7B6A8]">
                      {reading.celestialBearing}
                    </span>
                  </div>

                  {/* Primary Monospace Tabular HUD: YY : MM : DD : HH:MM:SS */}
                  <div
                    role="timer"
                    aria-live="off"
                    aria-label={reading.countdown.formattedFull}
                    className="font-mono-tabular flex flex-wrap items-baseline gap-x-2.5 gap-y-2 py-2"
                  >
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-[#FFF7ED]">
                        {String(reading.countdown.years).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-semibold text-[#C9A86A]">YY</span>
                    </div>
                    <span className="text-3xl sm:text-4xl text-[#C83E4D] font-light">:</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-[#FFF7ED]">
                        {String(reading.countdown.months).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-semibold text-[#C9A86A]">MM</span>
                    </div>
                    <span className="text-3xl sm:text-4xl text-[#C83E4D] font-light">:</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-[#FFF7ED]">
                        {String(reading.countdown.days).padStart(2, '0')}
                      </span>
                      <span className="text-xs font-semibold text-[#C9A86A]">DD</span>
                    </div>
                    <span className="text-3xl sm:text-4xl text-[#C83E4D] font-light">:</span>
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#F09BA6]">
                        {reading.countdown.formattedClock}
                      </span>
                      <span className="text-xs font-semibold text-[#C9A86A]">HH:MM:SS</span>
                    </div>
                  </div>

                  {/* Subtle Elapsed vs Remaining Linear Calibration Scale */}
                  <div className="space-y-1.5 pt-1">
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#D4AF6A] via-[#C83E4D] to-[#E56574] transition-all duration-500"
                        style={{ width: `${reading.arcElapsedPercent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs font-mono-tabular text-[#C7B8AC]">
                      <span>
                        {t(lang, {
                          th: 'ผ่านมาแล้ว',
                          ja: '経過',
                          ko: '경과',
                          zh: '已行',
                          vi: 'Đã qua',
                          hi: 'बीता हुआ',
                          es: 'Vivido',
                          en: 'Elapsed',
                        })}{' '}
                        {reading.arcElapsedPercent.toFixed(2)}%
                      </span>
                      <span>
                        {t(lang, {
                          th: 'คงเหลือ',
                          ja: '残弧',
                          ko: '남은 호',
                          zh: '餘弧',
                          vi: 'Còn mở',
                          hi: 'शेष चाप',
                          es: 'Restante',
                          en: 'Remaining',
                        })}{' '}
                        {reading.arcRemainingPercent.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right 4 Columns: Calibrated Astronomical Horizon Dial (Inline Precision SVG) */}
              <div className="lg:col-span-4 flex flex-col items-center justify-center">
                <svg
                  viewBox="0 0 280 164"
                  className="w-full max-w-[280px] h-auto"
                  role="img"
                  aria-label={`Meridian horizon arc ${reading.arcElapsedPercent.toFixed(1)}% elapsed`}
                >
                  {/* Subtle Degree Reticle Hairlines */}
                  <line x1="20" y1="128" x2="260" y2="128" stroke="rgba(212,175,106,0.28)" strokeWidth="1" />
                  <line x1="140" y1="12" x2="140" y2="142" stroke="rgba(200,62,77,0.28)" strokeWidth="1" strokeDasharray="2 3" />

                  {/* Background Horizon Semicircle */}
                  <path
                    d="M 28 128 A 112 112 0 0 1 252 128"
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />

                  {/* Inner Concentric Guide Ring */}
                  <path
                    d="M 52 128 A 88 88 0 0 1 228 128"
                    fill="none"
                    stroke="rgba(212,175,106,0.18)"
                    strokeWidth="1"
                    strokeDasharray="3 4"
                  />

                  {/* Illuminated Elapsed Living Light Arc */}
                  <path
                    d="M 28 128 A 112 112 0 0 1 252 128"
                    fill="none"
                    stroke="url(#meridianArcGrad)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${elapsedStrokeLength} ${arcCircumference}`}
                  />

                  <defs>
                    <linearGradient id="meridianArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#D4AF6A" />
                      <stop offset="100%" stopColor="#D94B5C" />
                    </linearGradient>
                  </defs>

                  {/* Current Present-Moment Meridian Marker */}
                  <circle cx={markerX} cy={markerY} r="7.5" fill="rgba(200,62,77,0.28)" />
                  <circle cx={markerX} cy={markerY} r="3.8" fill="#F8E2B0" stroke="#C83E4D" strokeWidth="1.5" />

                  {/* Center Readout Inside Dial */}
                  <text
                    x="140"
                    y="92"
                    textAnchor="middle"
                    fill="#F6DFB0"
                    fontSize="26"
                    fontWeight="700"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                  >
                    {reading.passageSign.roman}
                  </text>
                  <text
                    x="140"
                    y="112"
                    textAnchor="middle"
                    fill="#C9B7AA"
                    fontSize="10.5"
                    fontWeight="600"
                    letterSpacing="1.6"
                  >
                    SIGN {reading.passageSign.number} / 9
                  </text>

                  {/* Horizon Endpoints */}
                  <text x="28" y="148" textAnchor="start" fill="#D4AF6A" fontSize="10" fontFamily="ui-monospace, monospace">
                    {reading.dob.slice(0, 4)}
                  </text>
                  <text x="252" y="148" textAnchor="end" fill="#EC8A96" fontSize="10" fontFamily="ui-monospace, monospace">
                    {reading.horizonDate.getFullYear()}
                  </text>
                </svg>
              </div>
            </div>

            {/* Action & Save Entry Bar */}
            <div className="px-5 sm:px-8 lg:px-10 py-4 bg-[#09060C]/85 border-t border-white/10 flex flex-wrap items-center justify-end gap-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenMeridianCard}
                  className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-semibold border border-[#C83E4D]/55 bg-[#C83E4D]/15 text-[#F6DFB0] hover:bg-[#C83E4D]/25 transition-colors whitespace-normal leading-snug min-h-[42px]"
                >
                  <Share2 className="w-4 h-4 shrink-0" />
                  <span>
                    {t(lang, {
                      th: 'การ์ด 9:16',
                      ja: '9:16 カード',
                      ko: '9:16 카드',
                      zh: '9:16 卡片',
                      vi: 'Thẻ 9:16',
                      hi: '9:16 कार्ड',
                      es: 'Tarjeta 9:16',
                      en: '9:16 Card',
                    })}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveJournal}
                  className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl text-[13px] font-semibold border transition-colors whitespace-normal leading-snug min-h-[42px] ${
                    savedNotice
                      ? 'bg-[#D4AF6A]/20 border-[#D4AF6A]/60 text-[#F6DFB0]'
                      : 'border-white/15 text-[#E5D9CC] hover:border-[#D4AF6A]/55 hover:text-white'
                  }`}
                >
                  {savedNotice ? (
                    <Check className="w-4 h-4 text-[#D4AF6A]" />
                  ) : (
                    <Bookmark className="w-4 h-4" />
                  )}
                  <span>
                    {savedNotice
                      ? t(lang, {
                          th: 'บันทึกเข้าสมุดแล้ว',
                          ja: '記録に保存済み',
                          ko: '저널에 저장됨',
                          zh: '已存入殿堂筆記',
                          vi: 'Đã lưu vào nhật ký',
                          hi: 'जर्नल में सहेजा गया',
                          es: 'Guardado en diario',
                          en: 'Saved to Journal',
                        })
                      : t(lang, {
                          th: 'บันทึกผลเมอริเดียน',
                          ja: '観測結果を保存',
                          ko: '메리디안 기록 저장',
                          zh: '儲存觀測紀錄',
                          vi: 'Lưu bản ghi Meridian',
                          hi: 'मध्याह्न रिकॉर्ड सहेजें',
                          es: 'Guardar lectura',
                          en: 'Save Reading',
                        })}
                  </span>
                </button>
              </div>
            </div>

            <div className="px-6 pb-5 sm:px-8 lg:px-10 bg-[#09060C]/85">
              <ArchetypeLensBox
                moduleId="meridian"
                lang={lang}
                observatoryDark
                readingTitle={`${reading.passageSign.number}: ${reading.passageSign.title[lang]}`}
                readingSummary={`${reading.chronicle.ageLine} · ${reading.countdown.formattedFull} · ${reading.passageSign.symbolicHow[lang]}`}
                readingHighlight={reading.passageSign.title[lang]}
              />
            </div>
          </div>

          {/* TWO-COLUMN OBSERVATORY DETAIL STAGE: PASSAGE SIGN (1-9) & CROSSROADS + LEDGER */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Passage Sign (1–9) — Symbolic "How" */}
            <article className="lg:col-span-7 rounded-2xl p-6 sm:p-8 bg-[#110B14]/90 border border-[#D4AF6A]/25 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-semibold tracking-wider text-[#D4AF6A]">
                    {t(lang, {
                      th: `สัญลักษณ์แห่งการเดินทาง ${reading.passageSign.number} / 9 · วิธีแห่งเส้นทาง`,
                      ja: `通過の印 ${reading.passageSign.number} / 9 · 象徴的な歩み方`,
                      ko: `통과 표식 ${reading.passageSign.number} / 9 · 상징적 여정의 결`,
                      zh: `渡行徵象 ${reading.passageSign.number} / 9 · 象徵行進之道`,
                      vi: `Dấu Hiệu Chuyển Bước ${reading.passageSign.number} / 9 · Cách Bước Đi`,
                      hi: `पड़ाव चिह्न ${reading.passageSign.number} / 9 · प्रतीकात्मक रीति`,
                      es: `Signo de Tránsito ${reading.passageSign.number} / 9 · El Cómo Simbólico`,
                      en: `Passage Sign ${reading.passageSign.number} of 9 · Symbolic How`,
                    })}
                  </div>
                  <span className="font-mono-tabular text-sm font-bold text-[#F09BA6]">
                    {reading.passageSign.roman}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-3xl font-display font-bold text-[#FFF5E6]">
                    {reading.passageSign.title[lang]}
                  </h2>
                  <p className="text-sm font-semibold text-[#E8C889]">
                    {reading.passageSign.elementalManner[lang]}
                  </p>
                </div>

                <div className="flow-root">
                  <InlinePlayButton
                    text={reading.spokenNarration}
                    matchProbe={reading.passageSign.symbolicHow[lang]}
                    lang={lang}
                    playBowlChime
                    observatoryDark
                  />
                  <p className="text-sm sm:text-base text-[#E2D6CA] leading-[1.8] whitespace-normal">
                    {reading.passageSign.symbolicHow[lang]}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10">
                <p className="text-sm italic text-[#EED39B] leading-relaxed">
                  “{reading.passageSign.guidingVow[lang]}”
                </p>
              </div>
            </article>

            {/* Next Crossroads Window & Observatory Ledger Code */}
            <article className="lg:col-span-5 rounded-2xl p-6 sm:p-7 bg-[#110B14]/90 border border-[#C83E4D]/30 flex flex-col justify-between space-y-6">
              {/* Next Crossroads Window */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#EC8A96]">
                  <Compass className="w-4 h-4 shrink-0" />
                  <span>
                    {t(lang, {
                      th: 'หน้าต่างทางแยกถัดไป',
                      ja: '次の分岐窓',
                      ko: '다음 교차로 창',
                      zh: '下一個轉折之窗',
                      vi: 'Cửa Sổ Ngã Rẽ Tiếp Theo',
                      hi: 'अगले मोड़ की खिड़की',
                      es: 'Próxima Ventana de Encrucijada',
                      en: 'Next Crossroads Window',
                    })}
                  </span>
                </div>

                <div className="text-xl sm:text-2xl font-display font-bold text-[#FFF6EA]">
                  {reading.crossroads.windowLabel}
                </div>

                <div className="text-xs font-mono-tabular text-[#D4AF6A]">
                  {t(lang, {
                    th: `อีกประมาณ ${reading.crossroads.monthsAway} เดือน (${reading.crossroads.daysAway} วัน) · ${reading.crossroads.theme.th}`,
                    ja: `約${reading.crossroads.monthsAway}ヶ月後（${reading.crossroads.daysAway}日）· ${reading.crossroads.theme.ja}`,
                    ko: `약 ${reading.crossroads.monthsAway}개월 후 (${reading.crossroads.daysAway}일) · ${reading.crossroads.theme.ko}`,
                    zh: `約 ${reading.crossroads.monthsAway} 個月後（${reading.crossroads.daysAway} 天）· ${reading.crossroads.theme.zh}`,
                    vi: `Khoảng ${reading.crossroads.monthsAway} tháng nữa (${reading.crossroads.daysAway} ngày) · ${reading.crossroads.theme.vi}`,
                    hi: `लगभग ${reading.crossroads.monthsAway} माह बाद (${reading.crossroads.daysAway} दिन) · ${reading.crossroads.theme.hi}`,
                    es: `En ~${reading.crossroads.monthsAway} meses (${reading.crossroads.daysAway} días) · ${reading.crossroads.theme.es}`,
                    en: `In ~${reading.crossroads.monthsAway} months (${reading.crossroads.daysAway} days) · ${reading.crossroads.theme.en}`,
                  })}
                </div>

                <p className="text-sm text-[#D7C9BC] leading-relaxed">
                  {reading.crossroads.guidance[lang]}
                </p>
              </div>

              {/* Observatory Ledger Code */}
              <div className="pt-5 border-t border-white/10 space-y-2">
                <div className="text-xs font-semibold tracking-wider text-[#C7B5A8]">
                  {t(lang, {
                    th: 'รหัสบันทึกหอสังเกตการณ์',
                    ja: '観測台帳コード',
                    ko: '관측 기록 코드',
                    zh: '觀測室星曆編號',
                    vi: 'Mã Sổ Quan Sát',
                    hi: 'वेधशाला पंजिका कोड',
                    es: 'Código de Registro',
                    en: 'Observatory Ledger Code',
                  })}
                </div>

                <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#08050A] border border-[#D4AF6A]/25">
                  <code className="font-mono-tabular text-xs sm:text-sm font-semibold text-[#F6DFB0] break-all whitespace-normal">
                    {reading.ledgerCode}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyLedger}
                    aria-label="Copy ledger code"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#E5D4C6] hover:text-white hover:bg-white/10 transition-colors shrink-0 min-h-[44px]"
                  >
                    {copiedLedger ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#D4AF6A]" />
                        <span className="text-[#D4AF6A]">
                          {t(lang, {
                            th: 'คัดลอกแล้ว',
                            ja: 'コピー済み',
                            ko: '복사됨',
                            zh: '已複製',
                            vi: 'Đã chép',
                            hi: 'कॉपी हुआ',
                            es: 'Copiado',
                            en: 'Copied',
                          })}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>
                          {t(lang, {
                            th: 'คัดลอก',
                            ja: 'コピー',
                            ko: '복사',
                            zh: '複製',
                            vi: 'Chép',
                            hi: 'कॉपी',
                            es: 'Copiar',
                            en: 'Copy',
                          })}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </article>
          </div>
        </>
      )}

      {/* Compact Symbolic-Folklore / Entertainment Disclaimer */}
      <p className="pt-4 border-t border-white/10 text-xs text-[#A99A90] leading-relaxed max-w-4xl">
        {t(lang, {
          th: 'หมายเหตุเชิงสัญลักษณ์: หอสังเกตการณ์เมอริเดียนจัดทำขึ้นเพื่อการใคร่ครวญ คติชนเชิงสัญลักษณ์ และความบันเทิงเท่านั้น มิใช่การทำนายทางการแพทย์ การประกันภัย หรือพยากรณ์อายุขัยจริง',
          ja: '象徴伝承のご案内：メリディアン観測室は内省と象徴的フォークロア・エンターテインメントのための表現であり、医学的・統計的予測や寿命判定ではありません。',
          ko: '상징·엔터테인먼트 안내: 메리디안 관측실은 사색과 전통 상징 민속, 엔터테인먼트를 위한 콘텐츠이며 의학적·통계적 예측이나 실제 수명 산정이 아닙니다.',
          zh: '象徵與娛樂聲明：子午線觀測台僅供靜心省思、傳統象徵民俗與娛樂體驗之用，並非任何醫療、精算或實際壽命之預測。',
          vi: 'Lưu ý biểu tượng & giải trí: Đài Quan Sát Meridian chỉ mang tính chiêm nghiệm văn hóa dân gian và giải trí, không phải dự báo y khoa, bảo hiểm hay tuổi thọ thực tế.',
          hi: 'प्रतीकात्मक व मनोरंजन सूचना: मध्याह्न वेधशाला केवल आत्म-चिंतन, लोक-प्रतीक और मनोरंजन के लिए है—यह कोई चिकित्सीय, सांख्यिकीय या वास्तविक आयु भविष्यवाणी नहीं है।',
          es: 'Nota simbólica y de entretenimiento: el Observatorio Meridiano es una reflexión poética de folclore simbólico y entretenimiento; no ofrece predicciones médicas, actuariales ni de longevidad real.',
          en: 'For reflection and fun only—Body Clock is inspired by classic folklore, not medical or predictive advice.',
        })}
      </p>
          </div>
        }
      />

      {meridianCardUrl && reading && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/78 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Body Clock Share Card"
          onClick={() => setMeridianCardUrl(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm rounded-2xl bg-[#160B12] border border-[#C83E4D]/50 p-4 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[#F6DFB0]">
                {t(lang, {
                  th: 'การ์ดเมอริเดียน (9:16)',
                  ja: 'メリディアンカード（9:16）',
                  ko: '메리디안 카드 (9:16)',
                  zh: '子午觀象卡（9:16）',
                  vi: 'Thẻ Meridian (9:16)',
                  hi: 'मध्याह्न कार्ड (9:16)',
                  es: 'Tarjeta Meridiano (9:16)',
                  en: 'Body Clock Card (9:16)',
                })}
              </span>
              <button
                type="button"
                onClick={() => setMeridianCardUrl(null)}
                aria-label="Close meridian card"
                className="p-1.5 rounded-lg text-[#C9B7AA] hover:bg-white/10 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden border border-[#D4AF6A]/30 bg-[#09060B] max-h-[65dvh] flex items-center justify-center">
              <img
                src={meridianCardUrl}
                alt={`${reading.passageSign.title[lang]} meridian card`}
                className="w-full h-auto max-h-[65dvh] object-contain"
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadMeridianCard}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl border border-[#D4AF6A]/45 bg-white/5 text-[#F6EFE2] hover:bg-white/10 min-h-[42px]"
              >
                <Download className="w-4 h-4 shrink-0" />
                <span>
                  {t(lang, { th: 'ดาวน์โหลด PNG', ja: 'PNG保存', ko: 'PNG 저장', zh: '下載 PNG', vi: 'Tải PNG', hi: 'PNG सहेजें', es: 'Descargar', en: 'Download PNG' })}
                </span>
              </button>
              <button
                type="button"
                onClick={() => void handleShareMeridianCard()}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold rounded-xl bg-[#C83E4D] text-white hover:bg-[#D94B5A] min-h-[42px]"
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
    </>
  );
};
