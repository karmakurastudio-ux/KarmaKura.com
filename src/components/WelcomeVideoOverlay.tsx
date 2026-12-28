import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { Language } from '../types';
import { getLanguageDirection, t } from '../lib/i18n';
import { speakText, stopSpeaking, subscribeSpeechSync } from '../lib/soundAndVoice';
import { KarmakuraLogoMark } from './BrandVisuals';

interface WelcomeVideoOverlayProps {
  open: boolean;
  lang: Language;
  onSkip: () => void;
  onBeginJourney: () => void;
}

const STORYBOARD_DURATION_MS = 10000;

interface StoryCue {
  roman: string;
  eyebrow: Record<Language, string>;
  title: Record<Language, string>;
  body: Record<Language, string>;
}

const STORYBOARD_CUES: StoryCue[] = [
  {
    roman: 'I',
    eyebrow: {
      th: 'แสงชีวิตและหอดูดาว',
      ja: '誕生の光と天文台',
      ko: '생명의 빛과 천문대',
      zh: '生命之光與星象天文台',
      vi: 'Ánh Sáng Sinh Nhật & Đài Thiên Văn',
      hi: 'जीवन प्रकाश व वेधशाला',
      es: 'Luz Viva y Observatorio',
      en: 'Living Light & Birth Observatory',
    },
    title: {
      th: 'นับทุกรุ่งอรุณและพระจันทร์เต็มดวงในชีวิตคุณ',
      ja: 'あなたが生きてきた朝陽と満月を星図に刻む',
      ko: '당신이 걸어온 새벽과 보름달의 궤적을 비춥니다',
      zh: '記錄您走過的每一次晨曦與滿月軌跡',
      vi: 'Khắc họa từng bình minh và mùa trăng tròn bạn đã đi qua',
      hi: 'आपके जीवन के हर सूर्योदय और पूर्णिमा का नक्षत्र-अभिलेख',
      es: 'Contempla cada amanecer y luna llena de tu historia',
      en: 'Every sunrise and full moon you have lived, charted in calm gold.',
    },
    body: {
      th: 'เริ่มต้นจากวันเกิดเพื่อเผยรหัสชีวิต ธาตุประจำตัว และจังหวะเวลาอันเงียบสงบของตัวคุณเอง',
      ja: '生年月日からあなたの星譜と静かなリズムを紐解くことから旅が始まります。',
      ko: '생년월일에서 시작해 당신만의 별자리 리듬과 수비 기운을 차분히 마주합니다.',
      zh: '從您的生辰出發，開啟屬於您的生命靈數、星盤特質與靜謐時光。',
      vi: 'Khởi đầu từ ngày sinh để mở ra bản đồ sao, ngũ hành và nhịp điệu riêng của bạn.',
      hi: 'अपनी जन्मतिथि से आरंभ कर अपने भाग्यांक और शांत खगोलीय लय को जानें।',
      es: 'Comienza con tu fecha de nacimiento para revelar tu ritmo celeste personal.',
      en: 'Begin with your birth date to illuminate your personal archetype and celestial cadence.',
    },
  },
  {
    roman: 'II',
    eyebrow: {
      th: 'ทาโรต์ · ความฝัน · เลขนำโชค · ปัญญาธรรม',
      ja: 'タロット・夢・幸運数・聖なる叡智',
      ko: '타로 · 꿈 해몽 · 행운 번호 · 성스러운 지혜',
      zh: '塔羅 · 解夢 · 幸運數 · 聖賢箴言',
      vi: 'Tarot · Giải Mộng · Số May Mắn · Trí Tuệ',
      hi: 'टैरो · स्वप्न · शुभ अंक · पवित्र ज्ञान',
      es: 'Tarot · Sueños · Números · Sabiduría',
      en: 'Tarot · Dreams · Lucky Numbers · Sacred Wisdom',
    },
    title: {
      th: 'เดินทางผ่านทั้งหกมิติพร้อมเสียงบรรยากาศเฉพาะแต่ละห้อง',
      ja: '六つの聖域を、それぞれに調和する音風景とともに巡る',
      ko: '각 영역에 맞춘 자연의 음향과 함께 여섯 성역을 거닙니다',
      zh: '漫步六大靜心聖域，伴隨專屬音景與語音導覽',
      vi: 'Bước qua sáu không gian thiêng cùng âm thanh tự nhiên đồng điệu',
      hi: 'प्रत्येक क्षेत्र की शांत ध्वनि के साथ छह पवित्र चरणों की यात्रा',
      es: 'Recorre seis reinos acompañados de paisajes sonoros serenos',
      en: 'Move across six realms with curated ambience and gentle spoken guidance.',
    },
    body: {
      th: 'เปิดไพ่ทาโรต์ พูดเล่าความฝันผ่านไมโครโฟน สุ่มชุดเลขนำโชค และรับโอวาทศักดิ์สิทธิ์ในภาษาของคุณ',
      ja: 'タロットを引き、音声で夢を語り、幸運の数字と聖なる言葉をあなたの言語で受け取ります。',
      ko: '타로를 뽑고 음성으로 꿈을 들려주며 행운 번호와 성스러운 구절을 내 언어로 만나세요.',
      zh: '抽取塔羅、語音說夢、產生幸運數字，並以您熟悉的語言聆聽古聖智慧。',
      vi: 'Rút bài Tarot, kể giấc mơ bằng giọng nói, chọn bộ số may mắn và đón nhận lời kệ thiêng.',
      hi: 'टैरो चुनें, माइक से स्वप्न सुनाएं, शुभ अंक पाएं और अपनी भाषा में पवित्र वचन सुनें।',
      es: 'Saca tu carta, dicta tu sueño por voz, genera números armónicos y escucha sabiduría clásica.',
      en: 'Draw Tarot, speak a dream aloud, tune your lucky numbers, and receive timeless verses.',
    },
  },
  {
    roman: 'III',
    eyebrow: {
      th: 'ม้วนรายงานชะตากรรมฉบับสมบูรณ์',
      ja: 'あなただけの運命の巻物',
      ko: '완성된 운명의 두루마리',
      zh: '專屬命運啟明卷軸',
      vi: 'Cuộn Báo Cáo Định Mệnh Hoàn Chỉnh',
      hi: 'आपका प्रकाशित भाग्य स्क्रॉल',
      es: 'Tu Pergamino Iluminado de Destino',
      en: 'Your Illuminated Destiny Scroll',
    },
    title: {
      th: 'รวบรวมทุกนิมิตจากการเดินทางไว้ในบันทึกเดียว',
      ja: '旅で得たすべての導きを、一枚の保存版スクロールに結ぶ',
      ko: '여정에서 만난 모든 징표를 하나의 두루마리에 담아 보관합니다',
      zh: '將此行所有啟示凝鍊為一卷可聆聽、可收藏的命運卷軸',
      vi: 'Hội tụ mọi dấu hiệu trong phiên hành trình thành một cuộn lưu trữ trọn vẹn',
      hi: 'पूरी यात्रा के सभी संकेतों को एक सुंदर अभिलेख में संजोएं',
      es: 'Reúne cada hallazgo de tu recorrido en un pergamino atemporal',
      en: 'Unfurl every discovery from your session into one archival keepsake.',
    },
    body: {
      th: 'ฟังเสียงบรรยายเต็มฉบับ ดาวน์โหลดการ์ดสวยงาม หรือบันทึกเก็บไว้ในโปรไฟล์ของคุณได้ทันที',
      ja: '音声で通して聴くことも、美しいカードとして保存・共有することもできます。',
      ko: '전체 내용을 음성으로 듣거나 카드로 다운로드하고 내 프로필에 안전하게 저장하세요.',
      zh: '可透過語音完整朗讀、匯出典藏卡片分享，或直接保存至您的個人檔案。',
      vi: 'Nghe đọc toàn văn, tải thiệp lưu niệm sắc nét hoặc lưu trực tiếp vào hồ sơ của bạn.',
      hi: 'इसे स्वर में सुनें, सुंदर कार्ड डाउनलोड करें या अपनी प्रोफ़ाइल में सहेजें।',
      es: 'Escúchalo narrado, descarga tu tarjeta ilustrada o guárdalo en tu perfil.',
      en: 'Listen aloud with your chosen voice, export an archival card, or save it to your profile.',
    },
  },
];

export const WelcomeVideoOverlay: React.FC<WelcomeVideoOverlayProps> = ({
  open,
  lang,
  onSkip,
  onBeginJourney,
}) => {
  const dir = getLanguageDirection(lang);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [useFallbackStoryboard, setUseFallbackStoryboard] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  // Probe whether /assets/onboarding-welcome.mp4 is actually a video file (avoid SPA HTML fallback hanging)
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setUseFallbackStoryboard(false);
    setVideoReady(false);
    setAudioEnabled(false);
    setElapsedMs(0);

    fetch('/assets/onboarding-welcome.mp4', { method: 'HEAD' })
      .then((res) => {
        if (cancelled) return;
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || !ct.startsWith('video/')) {
          setUseFallbackStoryboard(true);
        }
      })
      .catch(() => {
        if (!cancelled) setUseFallbackStoryboard(true);
      });

    return () => {
      cancelled = true;
    };
  }, [open]);

  // 10-second smooth animated storyboard clock when video is unavailable
  useEffect(() => {
    if (!open || !useFallbackStoryboard) return;
    const tickMs = 80;
    const id = window.setInterval(() => {
      setElapsedMs((prev) => (prev + tickMs) % STORYBOARD_DURATION_MS);
    }, tickMs);
    return () => window.clearInterval(id);
  }, [open, useFallbackStoryboard]);

  // Subscribe to TTS speech state
  useEffect(() => {
    if (!open) return;
    return subscribeSpeechSync((sync) => {
      setIsSpeaking(sync.active);
      if (!sync.active && useFallbackStoryboard) {
        setAudioEnabled(false);
      }
    });
  }, [open, useFallbackStoryboard]);

  // Close cleanly on Escape and stop any narration when closed
  useEffect(() => {
    if (!open) {
      stopSpeaking();
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeaking();
        onSkip();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopSpeaking();
    };
  }, [open, onSkip]);

  if (!open) return null;

  const cueIndex = Math.min(
    STORYBOARD_CUES.length - 1,
    Math.floor((elapsedMs / STORYBOARD_DURATION_MS) * STORYBOARD_CUES.length)
  );
  const activeCue = STORYBOARD_CUES[cueIndex];
  const progressPct = Math.min(100, (elapsedMs / STORYBOARD_DURATION_MS) * 100);

  const handleToggleAudio = () => {
    if (!useFallbackStoryboard && videoRef.current) {
      const nextUnmuted = !audioEnabled;
      videoRef.current.muted = !nextUnmuted;
      if (nextUnmuted) {
        void videoRef.current.play().catch(() => {});
      }
      setAudioEnabled(nextUnmuted);
      return;
    }

    // Storyboard narration mode via existing Eco/Pro TTS engine
    if (audioEnabled || isSpeaking) {
      stopSpeaking();
      setAudioEnabled(false);
      return;
    }

    setAudioEnabled(true);
    const fullWelcomeScript = STORYBOARD_CUES.map(
      (cue) => `${cue.title[lang]}. ${cue.body[lang]}`
    ).join(' ');
    speakText(fullWelcomeScript, lang, () => {
      setAudioEnabled(false);
    });
  };

  const handleBegin = () => {
    stopSpeaking();
    onBeginJourney();
  };

  const handleSkip = () => {
    stopSpeaking();
    onSkip();
  };

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="karmakura-welcome-title"
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6 bg-[#08070C]/78 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleSkip();
      }}
    >
      <div className="relative w-full max-w-[680px] rounded-2xl overflow-hidden border border-[#D4AF6A]/40 bg-[#121018]/96 text-[#FAF5EB] shadow-[0_32px_90px_-18px_rgba(0,0,0,0.85)]">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#D4AF6A]/20">
          <div className="flex items-center gap-2.5 min-w-0">
            <KarmakuraLogoMark className="w-7 h-7 shrink-0" />
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#E5C57A] font-semibold">
                Karmakura Sanctuary
              </p>
              <h2
                id="karmakura-welcome-title"
                className="text-base sm:text-lg font-display font-semibold text-[#FAF5EB] leading-snug whitespace-normal"
              >
                {t(lang, {
                  th: 'ยินดีต้อนรับสู่หอดูดาวแห่งแสงชีวิต',
                  ja: 'カルマクラ聖域へようこそ',
                  ko: '카르마쿠라 성역에 오신 것을 환영합니다',
                  zh: '歡迎來到 Karmakura 靜心聖域',
                  vi: 'Chào Mừng Đến Thánh Địa Karmakura',
                  hi: 'कर्मकुरा अभयारण्य में आपका स्वागत है',
                  es: 'Bienvenido al Santuario Karmakura',
                  en: 'Welcome to the Karmakura Sanctuary',
                })}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleToggleAudio}
              aria-label={
                audioEnabled
                  ? t(lang, {
                      th: 'ปิดเสียงบรรยาย',
                      ja: '音声をミュート',
                      ko: '음성 끄기',
                      zh: '關閉旁白音訊',
                      vi: 'Tắt tiếng thuyết minh',
                      hi: 'आवाज़ बंद करें',
                      es: 'Silenciar narración',
                      en: 'Mute narration',
                    })
                  : t(lang, {
                      th: 'เปิดเสียงบรรยาย',
                      ja: '音声・ナレーションをオン',
                      ko: '음성 안내 켜기',
                      zh: '開啟語音導覽',
                      vi: 'Bật âm thanh dẫn lối',
                      hi: 'आवाज़ सुनें',
                      es: 'Activar narración',
                      en: 'Unmute / Narrate',
                    })
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors min-h-[36px] ${
                audioEnabled
                  ? 'bg-[#D4AF6A]/20 border-[#D4AF6A]/70 text-[#F7DFA4]'
                  : 'bg-white/5 border-white/15 text-[#E5DDD0] hover:bg-white/10'
              }`}
            >
              {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">
                {audioEnabled
                  ? t(lang, {
                      th: 'กำลังบรรยาย',
                      ja: '音声オン',
                      ko: '안내 중',
                      zh: '導覽播放中',
                      vi: 'Đang phát',
                      hi: 'आवाज़ चालू',
                      es: 'Audio activo',
                      en: 'Sound On',
                    })
                  : t(lang, {
                      th: 'เปิดเสียง',
                      ja: '音声を聞く',
                      ko: '소리 켜기',
                      zh: '開啟聲音',
                      vi: 'Bật tiếng',
                      hi: 'आवाज़ सुनें',
                      es: 'Escuchar',
                      en: 'Unmute',
                    })}
              </span>
            </button>

            <button
              type="button"
              onClick={handleSkip}
              aria-label={t(lang, {
                th: 'ปิดหน้าต่างต้อนรับ',
                ja: '閉じる',
                ko: '닫기',
                zh: '關閉',
                vi: 'Đóng',
                hi: 'बंद करें',
                es: 'Cerrar',
                en: 'Close welcome',
              })}
              className="p-2 rounded-lg text-[#C9C1B4] hover:text-white hover:bg-white/10 transition-colors min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Visual Stage: Real Video OR Smooth 10-Second Animated Storyboard Fallback */}
        <div className="relative aspect-[16/10] sm:aspect-[16/9] w-full overflow-hidden bg-[#0B0912]">
          {!useFallbackStoryboard ? (
            <>
              <video
                ref={videoRef}
                src="/assets/onboarding-welcome.mp4"
                autoPlay
                muted={!audioEnabled}
                playsInline
                loop
                onCanPlay={() => setVideoReady(true)}
                onError={() => setUseFallbackStoryboard(true)}
                className={`w-full h-full object-cover transition-opacity duration-500 ${
                  videoReady ? 'opacity-100' : 'opacity-0'
                }`}
              />
              {!videoReady && (
                <div className="absolute inset-0 flex items-center justify-center bg-[#0D0A14]">
                  <Sparkles className="w-6 h-6 text-[#D4AF6A] animate-pulse" />
                </div>
              )}
            </>
          ) : (
            <div className="relative w-full h-full flex flex-col justify-between p-5 sm:p-8 overflow-hidden bg-[radial-gradient(ellipse_80%_68%_at_50%_18%,rgba(196,154,75,0.22),rgba(17,14,24,0.96)_62%,#09070E_100%)]">
              {/* Animated Observatory & Constellation SVG backdrop */}
              <svg
                viewBox="0 0 640 360"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full opacity-75 journey-constellation-drift"
              >
                {/* Concentric astrolabe rings */}
                <circle cx="470" cy="175" r="142" stroke="#D4AF6A" strokeOpacity="0.22" strokeWidth="1" />
                <circle
                  cx="470"
                  cy="175"
                  r="102"
                  stroke="#E8C97E"
                  strokeOpacity="0.26"
                  strokeWidth="1"
                  strokeDasharray="4 6"
                />
                <circle cx="470" cy="175" r="58" stroke="#D4AF6A" strokeOpacity="0.34" strokeWidth="1.2" />
                <line x1="312" y1="175" x2="624" y2="175" stroke="#D4AF6A" strokeOpacity="0.16" strokeWidth="0.8" />
                <line x1="470" y1="22" x2="470" y2="330" stroke="#D4AF6A" strokeOpacity="0.16" strokeWidth="0.8" />

                {/* Constellation geometry */}
                <path
                  d="M72 86 L154 64 L228 112 L318 76 L418 128 L470 175 L546 116 L592 162"
                  stroke="#EBD08A"
                  strokeOpacity="0.32"
                  strokeWidth="1"
                />
                <path
                  d="M228 112 L274 224 L388 264 L470 175"
                  stroke="#C9A86A"
                  strokeOpacity="0.22"
                  strokeWidth="0.9"
                />
                {[
                  [72, 86, 2.2],
                  [154, 64, 2.8],
                  [228, 112, 2.5],
                  [318, 76, 3.2],
                  [418, 128, 2.4],
                  [470, 175, 4.2],
                  [546, 116, 2.8],
                  [592, 162, 2.1],
                  [274, 224, 2.3],
                  [388, 264, 2.6],
                  [118, 258, 1.8],
                  [538, 276, 2.0],
                ].map(([cx, cy, r], i) => (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r={r * 2.6} fill="#EED28C" fillOpacity="0.14" />
                    <circle cx={cx} cy={cy} r={r} fill="#F8E3A8" fillOpacity="0.88" />
                  </g>
                ))}
              </svg>

              {/* Soft vignette for guaranteed copy contrast */}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0912]/88 via-[#0B0912]/62 to-transparent" />

              {/* Top cue indicator */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#E8C97E] font-semibold">
                  <Compass className="w-3.5 h-3.5" />
                  <span>
                    {activeCue.roman} · {activeCue.eyebrow[lang]}
                  </span>
                </div>
                <span className="text-[11px] font-mono-tabular text-[#CFC6B8]">
                  {cueIndex + 1} / {STORYBOARD_CUES.length}
                </span>
              </div>

              {/* Center animated editorial cue */}
              <div key={cueIndex} className="relative z-10 max-w-[490px] space-y-2.5 portal-stage-enter">
                <h3 className="text-xl sm:text-3xl font-display font-semibold text-[#FFFBF2] leading-[1.18]">
                  {activeCue.title[lang]}
                </h3>
                <p className="text-xs sm:text-sm text-[#DDD4C5] leading-relaxed max-w-[440px]">
                  {activeCue.body[lang]}
                </p>
              </div>

              {/* Bottom storyboard selector & 10s smooth progress rail */}
              <div className="relative z-10 space-y-2.5">
                <div className="flex items-center gap-2">
                  {STORYBOARD_CUES.map((cue, idx) => (
                    <button
                      key={cue.roman}
                      type="button"
                      onClick={() =>
                        setElapsedMs(
                          Math.round((idx / STORYBOARD_CUES.length) * STORYBOARD_DURATION_MS) + 20
                        )
                      }
                      className={`px-2 py-1 text-[11px] font-medium rounded transition-colors ${
                        idx === cueIndex
                          ? 'text-[#F8E2A6] bg-[#D4AF6A]/20'
                          : 'text-[#AEA596] hover:text-[#EAE2D4]'
                      }`}
                    >
                      {cue.roman}
                    </button>
                  ))}
                </div>
                <div className="h-[2px] w-full rounded-full bg-white/12 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#C89B4B] via-[#F2D58B] to-[#D4AF6A] transition-[width] duration-100 ease-linear"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Footer */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 bg-[#16131D] border-t border-[#D4AF6A]/18">
          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium text-[#CFC6B8] hover:text-white hover:bg-white/8 transition-colors min-h-[42px]"
          >
            {t(lang, {
              th: 'ข้ามไปสำรวจอิสระ',
              ja: 'スキップして自由に探索',
              ko: '건너뛰고 자유롭게 둘러보기',
              zh: '略過並自由探索',
              vi: 'Bỏ qua để tự khám phá',
              hi: 'छोड़ें और स्वतंत्र रूप से देखें',
              es: 'Omitir y explorar libremente',
              en: 'Skip for Now',
            })}
          </button>

          <button
            type="button"
            onClick={handleBegin}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#C79B4B] via-[#DFB969] to-[#C79B4B] text-[#14100B] hover:brightness-105 shadow-[0_8px_28px_-8px_rgba(212,175,106,0.65)] transition-all min-h-[44px]"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              {t(lang, {
                th: 'เริ่มต้นการเดินทางของฉัน',
                ja: '運命の旅を始める',
                ko: '나의 여정 시작하기',
                zh: '開始我的啟明之旅',
                vi: 'Bắt Đầu Hành Trình Của Tôi',
                hi: 'मेरी यात्रा शुरू करें',
                es: 'Comenzar Mi Viaje',
                en: 'Begin My Journey',
              })}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
};
