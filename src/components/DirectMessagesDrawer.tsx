import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Heart, Send, X } from 'lucide-react';
import { Language, UserProfile } from '../types';
import { t } from '../lib/i18n';
import { AvatarBadge } from './BrandVisuals';

interface DirectMessage {
  id: string;
  senderName: string;
  senderAvatarId: string;
  fromMe?: boolean;
  body: string;
  timeLabel: string;
}

const STORAGE_DM_KEY = 'karmakura_dms_v1';

function buildInitialMessages(lang: Language, userName: string): DirectMessage[] {
  const namePart = userName ? `, ${userName.split(' ')[0]}` : '';
  return [
    {
      id: 'welcome_note_1',
      senderName: 'Luna · Karmakura',
      senderAvatarId: 'moon_empress',
      body: t(lang, {
        th: `สวัสดีนะ${namePart} 🌙 หากวันไหนใจเหนื่อยล้า ส่งข้อความคุยกับเพื่อนในวงล้อมหรือเขียนโน้ตให้กำลังใจตัวเองเก็บไว้ตรงนี้ได้เสมอเลยนะ`,
        ja: `こんにちは${namePart}。少し疲れた日は、ここにやさしいメモを残したり、仲間へ温かいメッセージを送ってみてくださいね。`,
        ko: `안녕하세요${namePart}. 마음이 잠시 무거운 날엔 여기에 나에게 건네는 따뜻한 쪽지나 응원 메시지를 편하게 남겨 보세요.`,
        zh: `你好呀${namePart}。如果今天有點累，隨時可以在這裡給自己寫一封溫柔小信，或向社群裡的朋友傳送一句暖心問候。`,
        vi: `Chào bạn${namePart}. Bất cứ khi nào thấy mỏi mệt, bạn luôn có thể gửi một lời nhắn dịu dàng cho chính mình hoặc bạn bè ở đây nhé.`,
        hi: `नमस्ते${namePart}। जब भी मन थोड़ा भारी लगे, यहाँ अपने लिए या किसी मित्र के लिए एक स्नेहभरा संदेश लिख सकती हैं।`,
        es: `Hola${namePart}. Cuando el día se sienta pesado, siempre puedes dejar aquí una nota cariñosa para ti o para una amiga del círculo.`,
        en: `Hello${namePart}. Whenever a day feels heavy, you can leave a kind whisper for your future self or send a warm hello to a Circle friend right here.`,
      }),
      timeLabel: t(lang, {
        th: 'วันนี้',
        ja: '今日',
        ko: '오늘',
        zh: '今天',
        vi: 'Hôm nay',
        hi: 'आज',
        es: 'Hoy',
        en: 'Today',
      }),
    },
    {
      id: 'circle_note_2',
      senderName: 'Hana · Circle',
      senderAvatarId: 'shire_wanderer',
      body: t(lang, {
        th: 'ขอให้วันนี้มีเรื่องเล็กๆ ที่ทำให้คุณยิ้มได้โดยไม่ทันตั้งตัวนะ 💛',
        ja: '今日、あなたの心がふっと軽くなる小さな幸運が届きますように。',
        ko: '오늘 예상치 못한 작은 기쁨이 당신 하루에 스며들길 응원할게요.',
        zh: '願今天有一個不期而遇的小確幸，讓你的嘴角輕輕上揚。',
        vi: 'Chúc bạn hôm nay gặp một niềm vui nho nhỏ bất ngờ khiến lòng thật nhẹ nhàng.',
        hi: 'ईश्वर करे आज कोई छोटी-सी प्यारी खुशी आपके चेहरे पर मुस्कान ले आए।',
        es: 'Te deseo una pequeña alegría inesperada que ilumine tu tarde hoy.',
        en: 'Wishing you one unexpected little joy that makes you smile softly today.',
      }),
      timeLabel: t(lang, {
        th: 'เมื่อสักครู่',
        ja: 'さきほど',
        ko: '방금 전',
        zh: '剛剛',
        vi: 'Vừa xong',
        hi: 'अभी',
        es: 'Reciente',
        en: 'Just now',
      }),
    },
  ];
}

interface DirectMessagesDrawerProps {
  open: boolean;
  lang: Language;
  profile: UserProfile;
  onClose: () => void;
  onOpenCircle: () => void;
}

export const DirectMessagesDrawer: React.FC<DirectMessagesDrawerProps> = ({
  open,
  lang,
  profile,
  onClose,
  onOpenCircle,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [messages, setMessages] = useState<DirectMessage[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_DM_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return buildInitialMessages(lang, profile.name);
  });
  const [draft, setDraft] = useState('');
  const [anchorPos, setAnchorPos] = useState<{ bottom: number; left: number; caretX: number }>({
    bottom: 58,
    left: 16,
    caretX: 160,
  });

  const computeAnchor = useCallback(() => {
    if (typeof window === 'undefined') return;
    const width = Math.min(324, window.innerWidth - 24);
    const trigger = document.querySelector<HTMLElement>('[data-dock-btn="messages"]');
    if (!trigger) {
      const left = Math.max(12, Math.min(window.innerWidth - width - 12, window.innerWidth / 2 - width / 2));
      setAnchorPos({ bottom: 56, left, caretX: width / 2 });
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const rawLeft = centerX - width / 2;
    const clampedLeft = Math.max(12, Math.min(window.innerWidth - width - 12, rawLeft));
    const bottom = Math.max(52, Math.round(window.innerHeight - rect.top + 10));
    const caretX = Math.max(20, Math.min(width - 20, centerX - clampedLeft));
    setAnchorPos({ bottom, left: Math.round(clampedLeft), caretX: Math.round(caretX) });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_DM_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    if (!open) return;
    computeAnchor();
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (cardRef.current?.contains(target)) return;
      const trigger = document.querySelector('[data-dock-btn="messages"]');
      if (trigger?.contains(target)) return;
      onClose();
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('resize', computeAnchor);
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('resize', computeAnchor);
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open, computeAnchor, onClose]);

  if (!open || typeof document === 'undefined') return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const outgoing: DirectMessage = {
      id: `dm_${Date.now()}`,
      senderName:
        profile.nickname ||
        profile.name ||
        t(lang, {
          th: 'ฉัน',
          ja: 'わたし',
          ko: '나',
          zh: '我',
          vi: 'Tôi',
          hi: 'मैं',
          es: 'Yo',
          en: 'You',
        }),
      senderAvatarId: profile.avatarId || 'moon_empress',
      fromMe: true,
      body: clean,
      timeLabel: nowTime,
    };

    const warmEcho: DirectMessage = {
      id: `dm_echo_${Date.now() + 1}`,
      senderName: 'Luna · Karmakura',
      senderAvatarId: 'moon_empress',
      body: t(lang, {
        th: 'ได้รับข้อความอันอ่อนโยนของคุณแล้วนะ ขอให้คำอธิษฐานและพลังดีๆ นี้โอบกอดคุณไว้ตลอดวัน ✨',
        ja: 'あなたの大切な言葉を受け取りました。その想いがやさしい光となって戻ってきますように。',
        ko: '당신의 따뜻한 마음을 잘 받았어요. 이 다정한 기운이 하루 종일 곁을 지켜 줄 거예요.',
        zh: '已經為你珍藏這份溫柔心意。願這份善意化作光亮，在接下來的日子裡輕輕回報給你。',
        vi: 'Lời nhắn dịu dàng của bạn đã được nâng niu giữ lại. Mong ánh sáng bình an luôn bên bạn.',
        hi: 'आपका स्नेहभरा संदेश सहेज लिया गया है—यह सकारात्मक भाव पूरे दिन आपके साथ रहे।',
        es: 'Tu mensaje ha sido guardado con cariño. Que esta luz tranquila te acompañe hoy.',
        en: 'Your kind note is safely held here. May that gentle warmth circle right back to you today.',
      }),
      timeLabel: nowTime,
    };

    setMessages((prev) => [...prev, outgoing, warmEcho]);
    setDraft('');
  };

  return createPortal(
    <div
      ref={cardRef}
      role="dialog"
      aria-label="Warm Messages"
      style={{
        position: 'fixed',
        bottom: `${anchorPos.bottom}px`,
        left: `${anchorPos.left}px`,
        width: 'min(324px, calc(100vw - 24px))',
        height: 'min(372px, 55dvh)',
      }}
      className="ios-spring-up z-[85] rounded-[22px] bg-[#140B10]/90 backdrop-blur-2xl backdrop-saturate-150 border border-white/[0.14] ring-1 ring-inset ring-white/[0.06] text-[#F5ECE6] shadow-[0_20px_56px_rgba(0,0,0,0.82)] flex flex-col overflow-visible"
    >
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden rounded-[22px]">
        {/* Compact Header */}
        <div className="px-3.5 py-2.5 border-b border-white/[0.10] flex items-center justify-between gap-2 shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm font-display font-semibold text-[#F5ECE6] truncate leading-tight">
              {t(lang, {
                th: 'ข้อความอบอุ่น',
                ja: 'やさしい便り',
                ko: '따뜻한 쪽지',
                zh: '暖心私訊',
                vi: 'Tin Nhắn Ấm Áp',
                hi: 'स्नेह संदेश',
                es: 'Mensajes Cálidos',
                en: 'Warm Messages',
              })}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close messages"
            className="p-1.5 rounded-full text-[#C8B4BA] hover:text-[#F5ECE6] hover:bg-white/[0.10] transition-colors shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Messages Thread */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 chamber-scrollbar">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-end gap-2 ${msg.fromMe ? 'flex-row-reverse' : ''}`}
            >
              <AvatarBadge avatarId={msg.senderAvatarId} size="sm" className="w-6 h-6 shrink-0" />
              <div
                className={`max-w-[82%] rounded-2xl px-3 py-2 text-[12px] leading-snug space-y-0.5 ${
                  msg.fromMe
                    ? 'bg-rose-600/85 text-white rounded-br-sm border border-rose-400/30'
                    : 'bg-white/[0.07] border border-white/[0.10] text-[#F1E6E9] rounded-bl-sm'
                }`}
              >
                <div
                  className={`text-[10px] font-medium ${
                    msg.fromMe ? 'text-rose-100/85' : 'text-[#C2B0B6]'
                  }`}
                >
                  {msg.senderName} · {msg.timeLabel}
                </div>
                <p>{msg.body}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Circle Link */}
        <div className="px-3.5 pt-1.5 pb-1 border-t border-white/[0.08] flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCircle();
            }}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-300 hover:text-rose-200 hover:underline transition-colors"
          >
            <Heart className="w-3 h-3" />
            <span>
              {t(lang, {
                th: 'ไปที่ลานถาม-ตอบ',
                ja: '相談広場へ',
                ko: '나눔 광장 가기',
                zh: '前往互助圈',
                vi: 'Vòng Tròn Chia Sẻ',
                hi: 'समुदाय में जाएँ',
                es: 'Círculo de Apoyo',
                en: 'Visit Support Circle',
              })}
            </span>
          </button>
        </div>

        {/* Compact Composer */}
        <form onSubmit={handleSend} className="px-3 pb-2.5 pt-1 flex items-center gap-1.5 shrink-0">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={240}
            placeholder={t(lang, {
              th: 'เขียนข้อความอบอุ่น...',
              ja: 'やさしいメモを書く...',
              ko: '따뜻한 쪽지 남기기...',
              zh: '寫一句溫柔的話...',
              vi: 'Viết lời nhắn...',
              hi: 'संदेश लिखें...',
              es: 'Escribe una nota...',
              en: 'Write a kind note...',
            })}
            className="flex-1 min-w-0 px-3 py-1.5 text-xs rounded-xl bg-white/[0.06] border border-white/[0.12] text-[#F5ECE6] placeholder:text-[#A8969C] focus:outline-none focus:border-rose-400/50 h-[34px]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="w-[34px] h-[34px] rounded-xl bg-rose-600/90 text-white hover:bg-rose-500 disabled:opacity-40 transition-colors inline-flex items-center justify-center shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

      {/* Anchored caret pointing down at bottom-bar DM trigger button */}
      <span
        aria-hidden="true"
        style={{ left: `${anchorPos.caretX - 6}px` }}
        className="pointer-events-none absolute -bottom-[6px] w-3 h-3 rotate-45 bg-[#140B10]/90 border-r border-b border-white/[0.14]"
      />
    </div>,
    document.body
  );
};
