import React, { useEffect, useState } from 'react';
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

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_DM_KEY, JSON.stringify(messages.slice(-30)));
    } catch {
      // ignore
    }
  }, [messages]);

  if (!open) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const outgoing: DirectMessage = {
      id: `dm_${Date.now()}`,
      senderName: profile.name || t(lang, {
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

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end sm:items-center justify-center sm:justify-end p-0 sm:p-5 bg-[#060203]/68 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Warm Messages"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md h-[82dvh] sm:h-[620px] rounded-t-2xl sm:rounded-2xl bg-[#12070A]/82 backdrop-blur-2xl backdrop-saturate-150 border border-white/12 ring-1 ring-inset ring-white/8 text-[#F5ECE6] shadow-[0_24px_70px_rgba(0,0,0,0.88),0_0_30px_-10px_rgba(180,20,45,0.28)] flex flex-col overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-[#F5ECE6]">
              {t(lang, {
                th: 'กล่องข้อความอบอุ่น (DM)',
                ja: 'やさしいメッセージ (DM)',
                ko: '따뜻한 쪽지함 (DM)',
                zh: '暖心私訊與心語 (DM)',
                vi: 'Tin Nhắn Ấm Áp (DM)',
                hi: 'स्नेह संदेश (DM)',
                es: 'Mensajes Cálidos (DM)',
                en: 'Warm Messages (DM)',
              })}
            </h2>
            <p className="text-xs text-[#B8A3A8]">
              {t(lang, {
                th: 'ฝากข้อความถึงเพื่อนร่วมวงล้อมหรือบันทึกถึงตัวเอง',
                ja: '仲間への挨拶や、未来の自分へのやさしい手紙',
                ko: '친구에게 안부를 전하거나 나에게 응원 쪽지 남기기',
                zh: '傳遞一句鼓勵，或留一封溫柔的信給未來的自己',
                vi: 'Gửi lời động viên tới bạn bè hoặc lưu lời nhắn cho chính mình',
                hi: 'मित्रों को शुभकामनाएँ भेजें या अपने लिए प्यारा संदेश लिखें',
                es: 'Envía un saludo amable o guarda una nota para ti',
                en: 'Kind notes with Circle friends & whispers to your future self',
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close messages"
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-200/70 dark:hover:bg-stone-800 min-h-[40px] min-w-[40px] inline-flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-end gap-2.5 ${msg.fromMe ? 'flex-row-reverse' : ''}`}
            >
              <AvatarBadge avatarId={msg.senderAvatarId} size="sm" className="w-8 h-8" />
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed space-y-1 ${
                  msg.fromMe
                    ? 'bg-rose-600 text-white dark:bg-rose-500/90 dark:text-white rounded-br-sm'
                    : 'bg-white dark:bg-[#22201D] border border-stone-200 dark:border-stone-800 text-stone-800 dark:text-stone-200 rounded-bl-sm'
                }`}
              >
                <div className={`text-[11px] font-medium ${msg.fromMe ? 'text-rose-100' : 'text-stone-500 dark:text-stone-400'}`}>
                  {msg.senderName} · {msg.timeLabel}
                </div>
                <p>{msg.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 pt-2 pb-1 border-t border-stone-200/80 dark:border-stone-800 flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCircle();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:underline"
          >
            <Heart className="w-3.5 h-3.5" />
            <span>
              {t(lang, {
                th: 'ไปที่ลานถาม-ตอบกับเพื่อนๆ',
                ja: 'みんなの相談広場へ行く',
                ko: '나눔 광장으로 이동하기',
                zh: '前往暖心互助圈',
                vi: 'Ghé Vòng Tròn Chia Sẻ',
                hi: 'सहयोग समुदाय में जाएँ',
                es: 'Ir al Círculo de Apoyo',
                en: 'Visit Support Circle',
              })}
            </span>
          </button>
        </div>

        <form onSubmit={handleSend} className="p-3.5 flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={240}
            placeholder={t(lang, {
              th: 'เขียนข้อความอบอุ่นหรือคำอวยพร...',
              ja: 'やさしいメッセージを書く...',
              ko: '따뜻한 메시지를 적어 보세요...',
              zh: '寫一句溫柔的話...',
              vi: 'Viết một lời nhắn dịu dàng...',
              hi: 'एक प्यारा संदेश लिखें...',
              es: 'Escribe un mensaje amable...',
              en: 'Write a kind note or whisper...',
            })}
            className="flex-1 px-3.5 py-2.5 text-sm rounded-xl bg-white dark:bg-[#22201D] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 min-h-[44px]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="p-3 rounded-xl bg-rose-600 text-white hover:bg-rose-700 disabled:opacity-45 transition-colors min-h-[44px] min-w-[44px] inline-flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
