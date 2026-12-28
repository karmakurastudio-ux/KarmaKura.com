import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Mic,
  MicOff,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';
import {
  BrowserSpeechRecognition,
  createSpeechRecognition,
  isSpeechRecognitionSupported,
} from '../lib/dreamVoiceSearch';
import { stopSpeaking } from '../lib/soundAndVoice';

export interface ChamberPromptPreset {
  id: string;
  label: string;
  hint?: string;
  dotHex?: string;
  dotHexes?: string[];
  icon?: React.ReactNode;
}

export interface ChamberPromptBarProps {
  lang: Language;
  /** Written prompt header placed directly beneath the chamber hero banner */
  heading: string;
  /** Optional icon displayed beside the written header */
  headingIcon?: React.ReactNode;
  /** Presets displayed in the dropdown and used by Shuffle + typewriter hint */
  presets: ChamberPromptPreset[];
  /** Currently active preset ID */
  activePresetId?: string | null;
  /** Controlled input value (optional; falls back to internal state) */
  value?: string;
  onValueChange?: (next: string) => void;
  /** Fallback placeholder when unfocused/no presets */
  placeholder?: string;
  /** Triggered on preset dropdown selection or Shuffle */
  onSelectPreset: (preset: ChamberPromptPreset) => void;
  /** Triggered when user submits typed or dictated text */
  onSubmitText?: (text: string) => void;
  /** Optional disabled flag (e.g. while an animation is running) */
  disabled?: boolean;
  /** Optional label for the preset dropdown button */
  presetButtonLabel?: string;
  /** Optional additional className on the outer wrapper */
  className?: string;
}

function findBestPresetForText(
  text: string,
  presets: ChamberPromptPreset[]
): ChamberPromptPreset | null {
  const normalized = text.trim().toLowerCase();
  if (!normalized || presets.length === 0) return null;

  const direct = presets.find(
    (p) =>
      p.label.toLowerCase().includes(normalized) ||
      normalized.includes(p.label.toLowerCase()) ||
      (p.hint && p.hint.toLowerCase().includes(normalized))
  );
  if (direct) return direct;

  const tokens = normalized.split(/[\s,.;:!?/·—-]+/).filter((tok) => tok.length >= 2);
  let best: ChamberPromptPreset | null = null;
  let bestScore = 0;
  for (const preset of presets) {
    const haystack = `${preset.id} ${preset.label} ${preset.hint || ''}`.toLowerCase();
    let score = 0;
    for (const tok of tokens) {
      if (haystack.includes(tok)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = preset;
    }
  }
  return best;
}

export const ChamberPromptBar: React.FC<ChamberPromptBarProps> = ({
  lang,
  heading,
  headingIcon,
  presets,
  activePresetId = null,
  value,
  onValueChange,
  placeholder,
  onSelectPreset,
  onSubmitText,
  disabled = false,
  presetButtonLabel,
  className = '',
}) => {
  const [internalValue, setInternalValue] = useState('');
  const isControlled = value !== undefined;
  const inputValue = isControlled ? value : internalValue;

  const setInputValue = useCallback(
    (next: string) => {
      if (!isControlled) setInternalValue(next);
      onValueChange?.(next);
    },
    [isControlled, onValueChange]
  );

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [shufflePulse, setShufflePulse] = useState(false);

  // Web Speech API state
  const speechSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const voiceCommittedRef = useRef(false);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Animated typewriter placeholder cycling smoothly through preset labels
  const [typedPlaceholder, setTypedPlaceholder] = useState('');
  const presetLabels = useMemo(
    () => presets.map((p) => p.label).filter(Boolean),
    [presets]
  );

  useEffect(() => {
    if (presetLabels.length === 0 || isFocused || inputValue.trim().length > 0 || isListening) {
      return;
    }

    let phraseIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timerId: number | null = null;

    const tick = () => {
      const target = presetLabels[phraseIdx % presetLabels.length] || '';
      if (!deleting) {
        charIdx += 1;
        setTypedPlaceholder(target.slice(0, charIdx));
        if (charIdx >= target.length) {
          deleting = true;
          timerId = window.setTimeout(tick, 1850);
          return;
        }
        timerId = window.setTimeout(tick, 44);
      } else {
        charIdx -= 1;
        setTypedPlaceholder(target.slice(0, Math.max(0, charIdx)));
        if (charIdx <= 0) {
          deleting = false;
          phraseIdx = (phraseIdx + 1) % presetLabels.length;
          timerId = window.setTimeout(tick, 320);
          return;
        }
        timerId = window.setTimeout(tick, 22);
      }
    };

    timerId = window.setTimeout(tick, 260);
    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [presetLabels, isFocused, inputValue, isListening]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    if (!dropdownOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [dropdownOpen]);

  // Clean up speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const activePreset = useMemo(
    () => presets.find((p) => p.id === activePresetId) || null,
    [presets, activePresetId]
  );

  const triggerTextSubmission = useCallback(
    (rawText: string) => {
      const trimmed = rawText.trim();
      if (!trimmed || disabled) return;
      setDropdownOpen(false);
      if (onSubmitText) {
        onSubmitText(trimmed);
        return;
      }
      const matched = findBestPresetForText(trimmed, presets);
      if (matched) {
        onSelectPreset(matched);
      } else if (presets[0]) {
        onSelectPreset(presets[0]);
      }
    },
    [disabled, onSelectPreset, onSubmitText, presets]
  );

  const handleSelectFromDropdown = (preset: ChamberPromptPreset) => {
    if (disabled) return;
    setVoiceNotice(null);
    setInputValue(preset.label);
    setDropdownOpen(false);
    onSelectPreset(preset);
  };

  const handleShuffle = () => {
    if (disabled || presets.length === 0) return;
    setVoiceNotice(null);
    setDropdownOpen(false);
    setShufflePulse(true);
    window.setTimeout(() => setShufflePulse(false), 320);

    const pool =
      presets.length > 1 && activePresetId
        ? presets.filter((p) => p.id !== activePresetId)
        : presets;
    const picked = pool[Math.floor(Math.random() * pool.length)] || presets[0];
    setInputValue(picked.label);
    onSelectPreset(picked);
  };

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  }, []);

  const handleToggleMic = () => {
    if (disabled) return;
    if (!speechSupported) {
      setVoiceNotice(
        t(lang, {
          th: 'เบราว์เซอร์นี้ไม่รองรับการพิมพ์ด้วยเสียง — พิมพ์หรือเลือกจากรายการด้านซ้ายได้ทันที',
          ja: 'このブラウザは音声入力に未対応です。入力またはプリセットから選択してください。',
          ko: '이 브라우저는 음성 입력을 지원하지 않습니다. 직접 입력하거나 프리셋을 선택해 주세요.',
          zh: '此瀏覽器不支援語音輸入，請直接輸入或從下拉清單選擇。',
          vi: 'Trình duyệt này chưa hỗ trợ giọng nói — bạn có thể nhập chữ hoặc chọn gợi ý.',
          hi: 'यह ब्राउज़र वॉइस इनपुट का समर्थन नहीं करता — कृपया लिखें या प्रीसेट चुनें।',
          es: 'Este navegador no admite dictado por voz; escribe o elige un preset.',
          en: 'Voice input is unavailable in this browser — type or choose a preset instead.',
        })
      );
      return;
    }

    if (isListening) {
      stopListening();
      return;
    }

    stopSpeaking();
    setVoiceNotice(null);
    setDropdownOpen(false);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }

    const recognition = createSpeechRecognition(lang);
    if (!recognition) {
      setVoiceNotice(
        t(lang, {
          th: 'ไม่สามารถเริ่มไมโครโฟนได้ในขณะนี้',
          ja: '現在マイクを開始できませんでした。',
          ko: '지금 마이크를 시작할 수 없습니다.',
          zh: '目前無法啟動麥克風。',
          vi: 'Không thể khởi động micro lúc này.',
          hi: 'अभी माइक शुरू नहीं हो सका।',
          es: 'No se pudo iniciar el micrófono ahora.',
          en: 'Could not start the microphone right now.',
        })
      );
      return;
    }

    recognitionRef.current = recognition;
    voiceCommittedRef.current = false;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let transcript = '';
      let isFinal = false;
      for (let i = 0; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) isFinal = true;
        const piece = res[0]?.transcript || '';
        transcript = `${transcript} ${piece}`.trim();
      }
      if (transcript) {
        setInputValue(transcript);
      }
      if (isFinal && transcript && !voiceCommittedRef.current) {
        voiceCommittedRef.current = true;
        triggerTextSubmission(transcript);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'aborted') return;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setVoiceNotice(
          t(lang, {
            th: 'ยังไม่ได้อนุญาตไมโครโฟน — คุณสามารถพิมพ์หรือเลือกจากรายการแทนได้',
            ja: 'マイク権限が許可されていません。文字入力またはプリセットをご利用ください。',
            ko: '마이크 권한이 거부되었습니다. 직접 입력하거나 프리셋을 선택해 주세요.',
            zh: '未授予麥克風權限，您可直接輸入或選擇預設項目。',
            vi: 'Chưa cấp quyền micro — bạn vẫn có thể nhập hoặc chọn gợi ý.',
            hi: 'माइक की अनुमति नहीं मिली — आप लिख सकते हैं या प्रीसेट चुन सकते हैं।',
            es: 'Permiso de micrófono denegado; puedes escribir o elegir un preset.',
            en: 'Microphone permission was denied — type or pick a preset instead.',
          })
        );
      } else if (event.error === 'no-speech') {
        setVoiceNotice(
          t(lang, {
            th: 'ไม่ได้ยินเสียงพูด ลองกดไมค์อีกครั้ง',
            ja: '音声が聞き取れませんでした。もう一度お試しください。',
            ko: '음성이 감지되지 않았습니다. 다시 시도해 주세요.',
            zh: '未偵測到語音，請再試一次。',
            vi: 'Chưa nghe thấy giọng nói, hãy thử lại.',
            hi: 'कोई आवाज़ सुनाई नहीं दी, कृपया पुनः प्रयास करें।',
            es: 'No se detectó voz; inténtalo de nuevo.',
            en: 'No speech detected — tap the mic to try again.',
          })
        );
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const resolvedPlaceholder = isListening
    ? t(lang, {
        th: 'กำลังฟังเสียงของคุณ...',
        ja: 'お話しください...',
        ko: '듣고 있습니다...',
        zh: '正在聆聽...',
        vi: 'Đang lắng nghe...',
        hi: 'सुन रहे हैं...',
        es: 'Escuchando...',
        en: 'Listening...',
      })
    : isFocused || !typedPlaceholder
      ? placeholder ||
        presetLabels[0] ||
        t(lang, {
          th: 'พิมพ์หรือเลือกหัวข้อ...',
          ja: '入力またはプリセットを選択...',
          ko: '입력하거나 프리셋 선택...',
          zh: '輸入或選擇預設主題...',
          vi: 'Nhập hoặc chọn gợi ý...',
          hi: 'लिखें या प्रीसेट चुनें...',
          es: 'Escribe o elige un tema...',
          en: 'Type a thought or choose a preset...',
        })
      : `${typedPlaceholder}|`;

  const resolvedPresetLabel =
    presetButtonLabel ||
    t(lang, {
      th: 'หัวข้อ',
      ja: '選択',
      ko: '프리셋',
      zh: '主題',
      vi: 'Gợi ý',
      hi: 'विषय',
      es: 'Temas',
      en: 'Presets',
    });

  return (
    <div ref={wrapperRef} className={`relative z-30 space-y-2 ${className}`}>
      {/* Written Prompt Header Directly Beneath the Chamber Banner */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <h2 className="inline-flex items-center gap-2 text-[13px] sm:text-sm font-semibold tracking-tight text-[#F3ECE0] min-w-0">
          <span className="text-[#C9A25E] shrink-0 inline-flex items-center" aria-hidden="true">
            {headingIcon || <Sparkles className="w-3.5 h-3.5" />}
          </span>
          <span className="truncate">{heading}</span>
        </h2>
        {activePreset && (
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#C9A25E]/12 border border-[#C9A25E]/28 text-[11px] font-medium text-[#EAD5A7] max-w-[260px] shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C9A25E] shrink-0" aria-hidden="true" />
            <span className="truncate">{activePreset.label}</span>
          </span>
        )}
      </div>

      {/* Compact Dark Liquid-Glass Bar: Preset Dropdown + Optional Input + Shuffle + Mic */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          triggerTextSubmission(inputValue);
        }}
        className={`relative flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#16120F]/90 backdrop-blur-xl border transition-all shadow-[inset_0_1px_0_rgba(234,213,167,0.12),0_10px_28px_rgba(0,0,0,0.34)] ${
          isListening
            ? 'border-[#C9A25E]/75 ring-2 ring-[#C9A25E]/25'
            : 'border-[#C9A25E]/22 focus-within:border-[#C9A25E]/55'
        }`}
      >
        {/* Preset Dropdown Trigger */}
        {presets.length > 0 && (
          <button
            type="button"
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={dropdownOpen}
            onClick={() => setDropdownOpen((open) => !open)}
            className={`inline-flex items-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl text-xs font-semibold border transition-colors shrink-0 ${
              dropdownOpen || activePreset
                ? 'bg-[#C9A25E]/16 border-[#C9A25E]/45 text-[#F3DFB6]'
                : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.10] text-[#E6DDD0]/90'
            } disabled:opacity-50`}
          >
            <span className="max-w-[96px] sm:max-w-[140px] truncate">
              {activePreset ? activePreset.label : resolvedPresetLabel}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#C9A25E] shrink-0 transition-transform duration-200 ${
                dropdownOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        )}

        {/* Optional Freeform Text Input */}
        <div className="relative flex-1 min-w-0 flex items-center">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            disabled={disabled}
            autoComplete="off"
            onFocus={() => {
              setIsFocused(true);
              if (presets.length > 0 && !inputValue.trim()) {
                setDropdownOpen(true);
              }
            }}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => {
              setInputValue(e.target.value);
              if (voiceNotice) setVoiceNotice(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                setDropdownOpen(false);
                inputRef.current?.blur();
              }
            }}
            placeholder={resolvedPlaceholder}
            aria-label={heading}
            className="w-full h-9 px-2.5 bg-transparent text-xs sm:text-sm text-[#F3ECE0] placeholder:text-[#B8A99A]/70 focus:outline-none min-w-0"
          />

          {inputValue && !isListening && (
            <button
              type="button"
              onClick={() => {
                setInputValue('');
                setVoiceNotice(null);
                inputRef.current?.focus();
              }}
              aria-label={t(lang, {
                th: 'ล้างข้อความ',
                ja: 'クリア',
                ko: '지우기',
                zh: '清除',
                vi: 'Xóa',
                hi: 'साफ़ करें',
                es: 'Limpiar',
                en: 'Clear text',
              })}
              className="inline-flex items-center justify-center w-7 h-7 rounded-lg text-[#B8A99A] hover:text-[#F3ECE0] hover:bg-white/[0.08] transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Submit Arrow (when user typed custom text) */}
        {inputValue.trim().length > 0 && (
          <button
            type="submit"
            disabled={disabled}
            aria-label={t(lang, {
              th: 'ส่งคำถาม',
              ja: '送信',
              ko: '전송',
              zh: '送出',
              vi: 'Gửi',
              hi: 'भेजें',
              es: 'Enviar',
              en: 'Submit',
            })}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#C9A25E] hover:bg-[#D5B16E] text-[#12100E] transition-colors shrink-0 disabled:opacity-50"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        )}

        {/* Shuffle Random Preset Button */}
        {presets.length > 1 && (
          <button
            type="button"
            disabled={disabled}
            onClick={handleShuffle}
            aria-label={t(lang, {
              th: 'สุ่มหัวข้อ',
              ja: 'シャッフル',
              ko: '랜덤 선택',
              zh: '隨機切換',
              vi: 'Chọn ngẫu nhiên',
              hi: 'रैंडम चुनें',
              es: 'Aleatorio',
              en: 'Shuffle preset',
            })}
            title={t(lang, {
              th: 'สุ่มหัวข้อ',
              ja: 'シャッフル',
              ko: '랜덤 선택',
              zh: '隨機切換',
              vi: 'Chọn ngẫu nhiên',
              hi: 'रैंडम चुनें',
              es: 'Aleatorio',
              en: 'Shuffle',
            })}
            className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/[0.04] hover:bg-white/[0.10] border border-white/[0.10] hover:border-[#C9A25E]/40 text-[#EAD5A7] transition-colors shrink-0 disabled:opacity-50"
          >
            <Shuffle
              className={`w-4 h-4 transition-transform duration-300 ${
                shufflePulse ? 'rotate-180 scale-110' : ''
              }`}
            />
          </button>
        )}

        {/* Mic Speech-to-Text Button (Web Speech API) */}
        <button
          type="button"
          disabled={disabled}
          aria-pressed={isListening}
          onClick={handleToggleMic}
          aria-label={
            isListening
              ? t(lang, {
                  th: 'หยุดฟังเสียง',
                  ja: '音声入力を停止',
                  ko: '음성 입력 중지',
                  zh: '停止語音輸入',
                  vi: 'Dừng nghe',
                  hi: 'बंद करें',
                  es: 'Detener voz',
                  en: 'Stop voice input',
                })
              : t(lang, {
                  th: 'พูดด้วยเสียง',
                  ja: '音声入力',
                  ko: '음성 입력',
                  zh: '語音輸入',
                  vi: 'Nhập bằng giọng nói',
                  hi: 'आवाज़ से लिखें',
                  es: 'Dictar por voz',
                  en: 'Voice input',
                })
          }
          title={
            speechSupported
              ? isListening
                ? 'Listening… tap to stop'
                : 'Speak to fill prompt'
              : 'Voice input unavailable on this browser'
          }
          className={`inline-flex items-center justify-center w-9 h-9 rounded-xl border transition-all shrink-0 disabled:opacity-50 ${
            isListening
              ? 'bg-[#8E3B2E]/55 border-[#C9A25E]/80 text-[#FFF5E2] animate-pulse shadow-[0_0_16px_rgba(201,162,94,0.35)]'
              : speechSupported
                ? 'bg-white/[0.04] hover:bg-white/[0.10] border-white/[0.10] hover:border-[#C9A25E]/40 text-[#EAD5A7]'
                : 'bg-white/[0.02] border-white/[0.08] text-[#8E8479] hover:text-[#C9BFB4]'
          }`}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        {/* Preset Dropdown Listbox */}
        {dropdownOpen && presets.length > 0 && (
          <div
            role="listbox"
            aria-label={heading}
            className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 rounded-2xl bg-[#15110E]/96 backdrop-blur-2xl border border-[#C9A25E]/28 shadow-[0_24px_60px_rgba(0,0,0,0.82)] p-1.5 overflow-hidden"
          >
            <div className="max-h-64 overflow-y-auto divide-y divide-white/[0.05] chamber-scrollbar">
              {presets.map((preset) => {
                const selected = preset.id === activePresetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => handleSelectFromDropdown(preset)}
                    className={`w-full px-3 py-2.5 rounded-xl text-left text-xs sm:text-[13px] flex items-center justify-between gap-2.5 transition-colors ${
                      selected
                        ? 'bg-[#C9A25E]/18 text-[#F5E3BC] font-semibold'
                        : 'text-[#EAE1D5] hover:bg-white/[0.06]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {preset.icon ? (
                        <span className="shrink-0 flex items-center justify-center" aria-hidden="true">
                          {preset.icon}
                        </span>
                      ) : preset.dotHexes && preset.dotHexes.length > 0 ? (
                        <span className="inline-flex items-center -space-x-1 shrink-0" aria-hidden="true">
                          {preset.dotHexes.slice(0, 3).map((hex, i) => (
                            <span
                              key={`${preset.id}-dot-${i}`}
                              className="w-2.5 h-2.5 rounded-full ring-1 ring-[#15110E]"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </span>
                      ) : preset.dotHex ? (
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: preset.dotHex }}
                          aria-hidden="true"
                        />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-[#C9A25E]/80 shrink-0" />
                      )}
                      <span className="truncate">{preset.label}</span>
                    </span>

                    <span className="inline-flex items-center gap-2 shrink-0">
                      {preset.hint && (
                        <span className="hidden sm:inline text-[11px] text-[#B8A99A]/75 max-w-[160px] truncate">
                          {preset.hint}
                        </span>
                      )}
                      {selected && <Check className="w-3.5 h-3.5 text-[#C9A25E] shrink-0" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </form>

      {/* Non-blocking voice fallback / permission notice */}
      {voiceNotice && (
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-[#1B1612]/90 border border-[#C9A25E]/22 text-[11px] text-[#EAD5A7]/88">
          <span>{voiceNotice}</span>
          <button
            type="button"
            onClick={() => setVoiceNotice(null)}
            aria-label="Dismiss notice"
            className="text-[#B8A99A] hover:text-white shrink-0"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
