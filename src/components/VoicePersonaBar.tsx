import React, { useEffect, useState } from 'react';
import { Square, User, UserRound, Volume2, Wand2 } from 'lucide-react';
import { Language } from '../types';
import { getLanguageDirection } from '../lib/i18n';
import {
  getVoicePersona,
  setVoicePersona,
  speakText,
  SpeechSyncState,
  stopSpeaking,
  subscribeSpeechSync,
  subscribeVoicePersona,
  VoicePersona,
} from '../lib/soundAndVoice';

interface VoicePersonaBarProps {
  /** Text to read aloud when the integrated Listen button is shown */
  text?: string;
  /** Active reading language code — direction and TTS locale auto-pair from this value */
  lang: Language | 'he' | 'ar' | 'fr' | string;
  /** If true, hides the play button and renders only the Woman/Man/Wizard switcher */
  switcherOnly?: boolean;
  /** Compact inline layout for tight toolbars */
  compact?: boolean;
  /** Play the subtle 432Hz/648Hz sacred singing-bowl intro chime */
  playBowlChime?: boolean;
  /** Keep crisp high-contrast styling on the Meridian obsidian observatory surface even when global theme is light */
  observatoryDark?: boolean;
}

const PERSONA_OPTIONS: {
  id: VoicePersona;
  labels: Record<string, string>;
  Icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'woman',
    labels: {
      en: 'Woman',
      th: 'ผู้หญิง',
      ja: '女性',
      ko: '여성',
      zh: '女聲',
      vi: 'Nữ',
      hi: 'महिला',
      es: 'Mujer',
      he: 'אישה',
      ar: 'امرأة',
    },
    Icon: UserRound,
  },
  {
    id: 'man',
    labels: {
      en: 'Man',
      th: 'ผู้ชาย',
      ja: '男性',
      ko: '남성',
      zh: '男聲',
      vi: 'Nam',
      hi: 'पुरुष',
      es: 'Hombre',
      he: 'גבר',
      ar: 'رجل',
    },
    Icon: User,
  },
  {
    id: 'wizard',
    labels: {
      en: 'Wizard',
      th: 'ปราชญ์',
      ja: '賢者',
      ko: '현자',
      zh: '智者',
      vi: 'Hiền giả',
      hi: 'ऋषि',
      es: 'Sabio',
      he: 'קוסם',
      ar: 'حكيم',
    },
    Icon: Wand2,
  },
];

const LISTEN_LABELS: Record<string, { play: string; stop: string; aria: string }> = {
  en: { play: 'Listen', stop: 'Stop', aria: 'Voice persona' },
  th: { play: 'ฟังเสียง', stop: 'หยุดฟัง', aria: 'เลือกน้ำเสียงผู้อ่าน' },
  ja: { play: '音声で聴く', stop: '停止', aria: '読み上げ音声' },
  ko: { play: '듣기', stop: '정지', aria: '음성 선택' },
  zh: { play: '聆聽', stop: '停止', aria: '選擇語音' },
  vi: { play: 'Nghe', stop: 'Dừng', aria: 'Chọn giọng đọc' },
  hi: { play: 'सुनें', stop: 'रोकें', aria: 'आवाज़ चुनें' },
  es: { play: 'Escuchar', stop: 'Detener', aria: 'Voz de lectura' },
  he: { play: 'האזן', stop: 'עצור', aria: 'בחר קול קריאה' },
  ar: { play: 'استمع', stop: 'إيقاف', aria: 'اختر الصوت' },
};

export const VoicePersonaBar: React.FC<VoicePersonaBarProps> = ({
  text,
  lang,
  switcherOnly = false,
  compact = false,
  playBowlChime = false,
  observatoryDark = false,
}) => {
  const [persona, setPersonaState] = useState<VoicePersona>(() => getVoicePersona());
  const [sync, setSync] = useState<SpeechSyncState | null>(null);
  const [localSpeaking, setLocalSpeaking] = useState(false);

  useEffect(() => {
    const unsubPersona = subscribeVoicePersona(setPersonaState);
    const unsubSync = subscribeSpeechSync((next) => {
      setSync(next);
      if (!next.active) setLocalSpeaking(false);
    });
    return () => {
      unsubPersona();
      unsubSync();
    };
  }, []);

  const baseLang = (lang || 'en').toLowerCase().split(/[-_]/)[0];
  const autoDir = getLanguageDirection(baseLang);
  const copy = LISTEN_LABELS[baseLang] || LISTEN_LABELS.en;
  const labelFor = (opt: (typeof PERSONA_OPTIONS)[number]) =>
    opt.labels[baseLang] || opt.labels.en;

  const handleTogglePlay = () => {
    if (!text) return;
    if (localSpeaking || sync?.active) {
      stopSpeaking();
      setLocalSpeaking(false);
    } else {
      setLocalSpeaking(true);
      speakText(
        text,
        lang,
        () => setLocalSpeaking(true),
        () => setLocalSpeaking(false),
        { persona, playBowlChime }
      );
    }
  };

  const handleSelectPersona = (next: VoicePersona) => {
    setVoicePersona(next);
    if (text && localSpeaking) {
      speakText(
        text,
        lang,
        () => setLocalSpeaking(true),
        () => setLocalSpeaking(false),
        { persona: next, playBowlChime }
      );
    }
  };

  const isPlayingThis = localSpeaking && Boolean(sync?.active);

  return (
    <div
      dir={autoDir}
      className="flex flex-wrap items-center gap-3 max-w-full"
    >
      {/* Integrated Listen / Stop button (voice persona & pace live inside the gear-wheel Settings drawer) */}
      {!switcherOnly && text && (
        <button
          type="button"
          onClick={handleTogglePlay}
          className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[44px] ${
            compact ? 'px-3.5 py-2 text-xs' : 'px-4 py-2.5 text-sm'
          } ${
            isPlayingThis
              ? 'bg-[#D4AF6A] text-[#11131C]'
              : observatoryDark
                ? 'bg-[#C83E4D]/22 border border-[#D95565]/55 text-[#FAF2E8] hover:bg-[#C83E4D]/34 hover:border-[#E2B86B]/70'
                : 'border border-stone-300 dark:border-white/15 text-stone-800 dark:text-[#EFE8DA] hover:border-[#D4AF6A]/60'
          }`}
        >
          {isPlayingThis ? (
            <Square className="w-4 h-4 fill-current shrink-0" />
          ) : (
            <Volume2 className="w-4 h-4 shrink-0" />
          )}
          <span>{isPlayingThis ? copy.stop : copy.play}</span>
        </button>
      )}

      {switcherOnly && (
        <div
          role="group"
          aria-label={copy.aria}
          className={`inline-flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-xl border max-w-full ${
            observatoryDark
              ? 'bg-[#140E16]/90 border-[#D4AF6A]/28'
              : 'bg-stone-200/80 dark:bg-white/8 border-stone-300/65 dark:border-white/12'
          }`}
        >
          {PERSONA_OPTIONS.map((opt) => {
            const active = persona === opt.id;
            const Icon = opt.Icon;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectPersona(opt.id)}
                aria-pressed={active}
                title={labelFor(opt)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${
                  compact ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-xs sm:text-sm'
                } ${
                  active
                    ? observatoryDark
                      ? 'bg-[#C83E4D]/32 text-[#F6DFB0] border border-[#D4AF6A]/45'
                      : 'bg-white dark:bg-[#1C2135] text-stone-900 dark:text-[#F0D9A3] shadow-xs'
                    : observatoryDark
                      ? 'text-[#D6C8BE] hover:text-[#FFF8EE]'
                      : 'text-stone-700 dark:text-slate-300/85 hover:text-stone-950 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{labelFor(opt)}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
