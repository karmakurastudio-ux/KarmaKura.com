import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  Compass,
  Play,
  RotateCcw,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { Language, LocalizedText, PortalId } from '../types';
import { t, UI_COPY } from '../lib/i18n';
import {
  getVoicePersona,
  speakText,
  stopSpeaking,
  subscribeSpeechSync,
} from '../lib/soundAndVoice';
import { jungleAudioEngine, JungleAudioState } from '../lib/jungleAudioEngine';
import { useSanctuaryTheme } from '../lib/sanctuaryThemes';
import { PortalVisualIcon } from './PortalVisualIcon';

interface QuickGuideCard {
  id: string;
  portal: PortalId;
  accentHex: string;
  title: LocalizedText;
  tagline: LocalizedText;
  spoken: LocalizedText;
}

const QUICK_GUIDE_CARDS: QuickGuideCard[] = [
  {
    id: 'tarot',
    portal: 'tarot',
    accentHex: '#E07A8E',
    title: {
      th: 'ไพ่ทาโรต์',
      ja: 'タロット',
      ko: '타로',
      zh: '塔羅牌',
      vi: 'Bài Tarot',
      hi: 'टैरो',
      es: 'Tarot',
      en: 'Tarot',
    },
    tagline: {
      th: 'ไพ่ภาพสัญลักษณ์ที่สะท้อนความรู้สึกของคุณในวันนี้',
      ja: '今の気持ちをやさしく映し出す絵物語のカードです。',
      ko: '오늘의 마음을 부드럽게 비추어 주는 그림 카드입니다.',
      zh: '像溫柔的鏡子般，映照你此刻心境的象徵圖卡。',
      vi: 'Những lá bài hình ảnh phản chiếu dịu dàng cảm xúc hôm nay.',
      hi: 'प्रतीकात्मक चित्र जो आज आपके मन की स्थिति को कोमलता से दर्शाते हैं।',
      es: 'Cartas simbólicas que reflejan suavemente cómo te sientes hoy.',
      en: 'A storybook deck that gently mirrors how you feel today.',
    },
    spoken: {
      th: 'ไพ่ทาโรต์คือกระจกใจที่ช่วยให้คุณหยุดพักและมองเห็นคำตอบอย่างอ่อนโยน ลองหยิบไพ่หนึ่งใบเมื่อต้องการมุมมองใหม่ๆ ให้วันนี้',
      ja: 'タロットは今の気持ちを映す心の鏡です。決めつけではなく、今日のあなたへのやさしいヒントを一枚から受け取れます。',
      ko: '타로는 정해진 운명이 아니라 오늘 내 마음을 살피는 거울이에요. 편안한 마음으로 한 장을 뽑아 보세요.',
      zh: '塔羅不是冰冷的宿命，而是映照此刻心情的鏡子。放鬆抽一張牌，聽聽它想給你的溫柔提醒吧。',
      vi: 'Tarot như chiếc gương dịu dàng phản chiếu cảm xúc hiện tại. Hãy thả lỏng và rút một lá bài để nhận gợi ý bình an cho hôm nay.',
      hi: 'टैरो भाग्य का कठोर फ़ैसला नहीं, बल्कि मन का शांत दर्पण है। जब भी नई स्पष्टता चाहिए, एक कार्ड चुनकर देखें।',
      es: 'El Tarot no es un destino rígido, sino un espejo sereno de tu presente. Elige una carta cuando busques una pausa de claridad.',
      en: 'Tarot is a gentle mirror for your feelings, never a rigid prediction. Pull a card whenever you want a calm nudge of clarity for today.',
    },
  },
  {
    id: 'zodiac',
    portal: 'horoscope',
    accentHex: '#8FA6FF',
    title: {
      th: 'ราศีและธาตุ',
      ja: '星座・エレメント',
      ko: '별자리 · 오행',
      zh: '星座與元素',
      vi: 'Cung Hoàng Đạo',
      hi: 'राशि व तत्व',
      es: 'Zodíaco',
      en: 'Zodiac',
    },
    tagline: {
      th: 'จุดแข็งและจังหวะพลังใจตามฤดูกาลเกิดของคุณ',
      ja: '生まれた季節の星から、あなたらしいリズムを知ります。',
      ko: '태어난 계절의 별로 나만의 편안한 리듬을 살펴봅니다.',
      zh: '從出生季節的星象，認識與生俱來的性格光芒。',
      vi: 'Khám phá nét đẹp tự nhiên và nhịp điệu riêng qua mùa sinh.',
      hi: 'आपके जन्म के समय के सितारों से आपकी स्वाभाविक ऊर्जा की पहचान।',
      es: 'Tus fortalezas naturales y tu ritmo según la estación en que naciste.',
      en: 'Your natural strengths and rhythm shaped by your birth sky.',
    },
    spoken: {
      th: 'ราศีและธาตุทั้งสี่ช่วยให้คุณเข้าใจจังหวะของตัวเองมากขึ้น ทั้งความอ่อนไหว ความมั่นคง และเสน่ห์เฉพาะตัวในแต่ละวัน',
      ja: '星座と自然のエレメントは、あなたの優しさや得意なリズムを思い出させてくれます。今日の星の流れをそっと覗いてみましょう。',
      ko: '별자리와 자연의 원소는 나만의 장점과 편안한 흐름을 알려줘요. 오늘의 별빛 안내를 가볍게 살펴보세요.',
      zh: '星座與自然元素描繪了你與生俱來的溫柔與節奏。點進去看看今天星辰給你的小提示吧。',
      vi: 'Cung hoàng đạo và các nguyên tố thiên nhiên giúp bạn nhận ra điểm mạnh dịu dàng vốn có. Hãy xem nhịp sao hôm nay dành cho bạn nhé.',
      hi: 'राशि और प्राकृतिक तत्व आपके जन्मजात गुणों और सहज लय को दर्शाते हैं। आज के सितारों का शांत संदेश यहाँ देखें।',
      es: 'Tu signo y su elemento celebran tus dones naturales y tu ritmo interior. Descubre el mensaje suave de las estrellas para hoy.',
      en: 'Zodiac signs and natural elements highlight your natural strengths and rhythm. Step in to see what today’s sky gently favors for you.',
    },
  },
  {
    id: 'dreams',
    portal: 'dream',
    accentHex: '#4FD1C5',
    title: {
      th: 'ทำนายฝัน',
      ja: '夢占い',
      ko: '꿈 해몽',
      zh: '解夢',
      vi: 'Giải Mơ',
      hi: 'स्वप्न अर्थ',
      es: 'Sueños',
      en: 'Dreams',
    },
    tagline: {
      th: 'ภาพสัญลักษณ์จากความฝันที่ช่วยคลายความรู้สึกค้างใจ',
      ja: '眠っている間に心が描くシンボルをやさしく読み解きます。',
      ko: '잠든 동안 마음이 전한 그림 이야기를 다정하게 풀어봅니다.',
      zh: '讀懂熟睡時心靈悄悄編織的畫面與情緒訊號。',
      vi: 'Giải mã những hình ảnh nhẹ nhàng tâm trí gửi đến khi bạn ngủ.',
      hi: 'नींद के दौरान मन द्वारा बनाए गए कोमल प्रतीकों को समझें।',
      es: 'Traduce en calma las imágenes que tu mente teje mientras descansas.',
      en: 'Gentle meanings behind the symbols your mind weaves at night.',
    },
    spoken: {
      th: 'ขณะนอนหลับ จิตใจจะแปลงความหวังและความเหนื่อยล้าเป็นภาพฝัน พิมพ์ความฝันของคุณเพื่อรับคำแปลที่อบอุ่นและสบายใจ',
      ja: '眠っている間、心は思い出や願いをシンボルに整理します。気になった夢をひとこと書いて、やさしい意味を見つけてみてください。',
      ko: '잠든 동안 마음은 하루의 감정을 그림으로 정리해요. 기억나는 장면을 적어 보시면 따뜻한 해석을 들려드릴게요.',
      zh: '睡著時，心靈會把情緒和期待變成畫面。寫下一個你記得的夢境片段，獲得安心又溫柔的解讀。',
      vi: 'Khi bạn ngủ, tâm trí sắp xếp cảm xúc thành hình ảnh biểu tượng. Hãy kể lại giấc mơ vừa qua để nhận lời giải dịu dàng nhé.',
      hi: 'सोते समय मन भावनाओं को प्रतीकों में बदलता है। अपना सपना लिखें और उसका शांत व सहज अर्थ जानें।',
      es: 'Mientras duermes, tu mente transforma emociones en símbolos suaves. Comparte un sueño para recibir una lectura tranquila.',
      en: 'While you sleep, your mind turns feelings and hopes into symbols. Share a dream you remember for a calm, reassuring meaning.',
    },
  },
  {
    id: 'crystals',
    portal: 'crystal',
    accentHex: '#F472B6',
    title: {
      th: 'หินคริสตัล',
      ja: 'クリスタル',
      ko: '크리스탈',
      zh: '水晶',
      vi: 'Đá Tinh Thể',
      hi: 'क्रिस्टल',
      es: 'Cristales',
      en: 'Crystals',
    },
    tagline: {
      th: 'เลือกแร่ธรรมชาติตามอารมณ์เพื่อเตือนใจให้พักหายใจ',
      ja: '今の気分に寄り添う天然石と、静かなひとことを見つけます。',
      ko: '오늘 기분에 어울리는 원석과 따뜻한 위로 문장을 고릅니다.',
      zh: '依照此刻心情挑一顆天然水晶，收下專屬的安撫小語。',
      vi: 'Chọn viên đá hợp tâm trạng để nhận một lời nhắc bình yên.',
      hi: 'आज के मूड के अनुसार प्राकृतिक रत्न चुनें और शांति पाएँ।',
      es: 'Elige una piedra según tu estado de ánimo para volver a la calma.',
      en: 'Natural stones paired with calm reminders for how you feel.',
    },
    spoken: {
      th: 'หินคริสตัลแต่ละชนิดเปรียบเหมือนเครื่องเตือนใจทางธรรมชาติ เลือกหินที่ตรงกับความรู้สึกวันนี้ เพื่อรับคำแนะนำสั้นๆ ที่ช่วยให้ใจเบาลง',
      ja: 'クリスタルは、深呼吸を思い出させてくれる自然のお守りです。今の気分に合う石を選んで、落ち着いた言葉を受け取りましょう。',
      ko: '크리스탈은 잠시 숨을 고르게 해 주는 작은 쉼표 같아요. 지금 마음에 끌리는 원석을 골라 보세요.',
      zh: '每顆水晶都像大自然的提醒，陪你放慢呼吸。挑一顆吸引你的礦石，帶走一句溫柔的安定力量。',
      vi: 'Mỗi viên đá tự nhiên như một điểm tựa nhắc bạn thở chậm lại. Chọn viên đá hợp tâm trạng hôm nay để lòng nhẹ nhõm hơn.',
      hi: 'हर क्रिस्टल आपको धीरे साँस लेने की याद दिलाने वाला प्राकृतिक प्रतीक है। अपने आज के भाव के अनुसार एक रत्न चुनें।',
      es: 'Cada cristal actúa como un recordatorio natural para respirar profundo. Elige el que resuene con tu día hoy.',
      en: 'Each natural stone acts as a calm touchstone to slow your breath. Pick one matching your mood for a grounded daily reminder.',
    },
  },
  {
    id: 'birthday',
    portal: 'birthday',
    accentHex: '#FBBF24',
    title: {
      th: 'เลขชีวิต',
      ja: 'ライフパス',
      ko: '생명수',
      zh: '生命靈數',
      vi: 'Số Chủ Đạo',
      hi: 'भाग्यांक',
      es: 'Número de Vida',
      en: 'Life Path',
    },
    tagline: {
      th: 'ถอดรหัสวันเกิดเป็นเรื่องราวและพรสวรรค์เฉพาะตัวของคุณ',
      ja: '生年月日の数字から、生まれ持った魅力をやさしく辿ります。',
      ko: '생년월일 숫자로 나만의 타고난 빛과 강점을 알아봅니다.',
      zh: '用出生日期的數字，揭開屬於你的天賦與人生節奏。',
      vi: 'Cộng rút gọn ngày sinh để hé lộ nét tỏa sáng tự nhiên của bạn.',
      hi: 'जन्म तिथि के अंकों से अपने स्वाभाविक गुणों की सरल कहानी जानें।',
      es: 'Los dígitos de tu cumpleaños revelan tus dones y ritmo personal.',
      en: 'Your birthday digits distilled into your natural gifts and pace.',
    },
    spoken: {
      th: 'เลขเส้นทางชีวิตได้จากการรวมตัวเลขวันเกิดของคุณจนเหลือหลักเดียว แค่เปิดห้องวันเกิด เรื่องราวเฉพาะตัวของคุณก็พร้อมให้ค้นพบ',
      ja: 'ライフパスはお誕生日の数字を足し合わせて導く番号です。あなたらしい魅力や得意な歩み方をわかりやすくお届けします。',
      ko: '라이프 패스는 생년월일 숫자를 더해 찾는 나만의 번호예요. 생일 이야기 방에서 쉽게 확인해 보세요.',
      zh: '生命靈數把你的生日化作一個核心數字，幫你看見自己最閃亮的本質與步調。',
      vi: 'Con số chủ đạo được tính gọn từ ngày sinh của bạn, giúp bạn hiểu rõ hơn vẻ đẹp riêng và cách bước đi nhẹ nhàng nhất.',
      hi: 'भाग्यांक आपकी जन्मतिथि से निकलता है और आपके भीतर के विशेष गुणों को सरल शब्दों में बताता है।',
      es: 'Tu número de vida nace de sumar tu fecha de nacimiento y revela tus fortalezas con palabras claras y cálidas.',
      en: 'Your Life Path adds the digits of your birthday down to one number, highlighting your natural gifts in simple everyday words.',
    },
  },
  {
    id: 'ouija',
    portal: 'ouija',
    accentHex: '#C084FC',
    title: {
      th: 'กระดานสื่อจิต',
      ja: 'スピリットボード',
      ko: '스피릿 보드',
      zh: '心靈感應板',
      vi: 'Bàn Gợi Ý',
      hi: 'स्पिरिट बोर्ड',
      es: 'Tablero',
      en: 'Spirit Board',
    },
    tagline: {
      th: 'กระดานไม้ที่สะกดหนึ่งคำใบ้สั้นๆ เพื่อกระตุ้นสัญชาตญาณ',
      ja: '木製の盤がそっと動き、直感に響く一語を届けます。',
      ko: '나무 글자판 위에서 직관을 깨우는 한 단어를 만납니다.',
      zh: '讓指針在木盤上輕滑，為你拼出一個啟發直覺的關鍵字。',
      vi: 'Con cơ gỗ lướt nhẹ để ghép nên một từ khóa gợi mở trực giác.',
      hi: 'लकड़ी के बोर्ड पर सूचक धीरे से एक शांत संकेत शब्द बनाता है।',
      es: 'Un tablero de madera que deletrea una palabra para tu intuición.',
      en: 'A carved letter board that spells one playful keyword for reflection.',
    },
    spoken: {
      th: 'กระดานสื่อจิตออกแบบมาเพื่อให้คุณพักความคิดและรับคำสำคัญสั้นๆ หนึ่งคำ เช่น ความสงบ หรือ ความกล้า ลองตั้งคำถามเบาๆ แล้วสังเกตใจตัวเอง',
      ja: 'スピリットボードは「希望」や「静けさ」のような一言のヒントを届けてくれる落ち着いた遊びです。気楽に問いかけてみてください。',
      ko: '스피릿 보드는 ‘희망’이나 ‘평온’ 같은 짧은 한 단어 힌트를 건네주는 차분한 공간이에요.',
      zh: '心靈感應板會溫柔拼出一個關鍵字，例如勇氣或平靜，很適合在需要一點靈感火花時使用。',
      vi: 'Bàn gợi ý mang đến một từ khóa ngắn gọn như Hy vọng hay Bình yên để khơi mở trực giác của bạn thật nhẹ nhàng.',
      hi: 'स्पिरिट बोर्ड आत्मचिंतन के लिए एक सरल शब्द-संकेत देता है—जैसे धैर्य या आशा—ताकि मन शांत रह सके।',
      es: 'El tablero espiritual ofrece una sola palabra poética, como Calma o Valentía, para despertar tu intuición.',
      en: 'The Spirit Board spells a single reflective keyword, like Patience or Courage, whenever you want a playful spark for your intuition.',
    },
  },
];

interface MysticGuideDrawerProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  onSelectPortal: (portal: PortalId) => void;
  onReplayWelcome: () => void;
}

export const MysticGuideDrawer: React.FC<MysticGuideDrawerProps> = ({
  open,
  lang,
  onClose,
  onSelectPortal,
  onReplayWelcome,
}) => {
  const { effectiveTheme } = useSanctuaryTheme();
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [speakingCardId, setSpeakingCardId] = useState<string | null>(null);
  const [audioState, setAudioState] = useState<JungleAudioState>(() =>
    jungleAudioEngine.getState()
  );
  const [coords, setCoords] = useState<{ top: number; right: number }>({
    top: 68,
    right: 16,
  });

  useEffect(() => jungleAudioEngine.subscribe(setAudioState), []);

  const isGloballySilenced =
    (audioState.manualOverride && audioState.activeSoundscape === 'mute') ||
    getVoicePersona() === 'off';

  // Position popover directly beneath the merged top-header Guide button
  const updatePosition = useCallback(() => {
    if (typeof window === 'undefined') return;
    const anchor = document.querySelector<HTMLElement>('[data-header-guide-btn="true"]');
    if (!anchor) {
      setCoords({ top: 68, right: 16 });
      return;
    }
    const rect = anchor.getBoundingClientRect();
    const rightOffset = Math.max(12, Math.round(window.innerWidth - rect.right));
    const topOffset = Math.min(
      Math.max(56, Math.round(rect.bottom + 8)),
      Math.max(56, window.innerHeight - 260)
    );
    setCoords({ top: topOffset, right: rightOffset });
  }, []);

  useEffect(() => {
    if (!open) {
      if (speakingCardId) {
        stopSpeaking();
        setSpeakingCardId(null);
      }
      return;
    }
    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, updatePosition, speakingCardId]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (cardRef.current?.contains(target)) return;
      const anchor = document.querySelector('[data-header-guide-btn="true"]');
      if (anchor?.contains(target)) return;
      onClose();
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open, onClose]);

  useEffect(() => {
    return subscribeSpeechSync((state) => {
      if (!state.active) {
        setSpeakingCardId(null);
      }
    });
  }, []);

  if (!open || typeof document === 'undefined') return null;

  const copy = UI_COPY[lang];

  const handleToggleSpeak = (entry: QuickGuideCard) => {
    if (speakingCardId === entry.id) {
      stopSpeaking();
      setSpeakingCardId(null);
      return;
    }
    if (isGloballySilenced) {
      return;
    }
    setSpeakingCardId(entry.id);
    const spokenLine = entry.spoken[lang] || entry.spoken.en;
    speakText(
      spokenLine,
      lang,
      () => setSpeakingCardId(entry.id),
      () => setSpeakingCardId((prev) => (prev === entry.id ? null : prev)),
      { persona: 'woman', playBowlChime: false }
    );
  };

  return createPortal(
    <div
      ref={cardRef}
      role="dialog"
      aria-label={t(lang, {
        th: 'คู่มือด่วนพร้อมเสียงนำทาง',
        ja: 'クイックガイド（音声案内つき）',
        ko: '빠른 음성 가이드',
        zh: '語音快速導覽',
        vi: 'Hướng Dẫn Nhanh Bằng Giọng Nói',
        hi: 'त्वरित ध्वनि मार्गदर्शिका',
        es: 'Guía Rápida con Voz',
        en: 'Quick Guide',
      })}
      style={{
        position: 'fixed',
        top: `${coords.top}px`,
        right: `${coords.right}px`,
        width: 'min(436px, calc(100vw - 24px))',
        maxHeight: 'min(520px, calc(100dvh - 84px))',
      }}
      className="ios-spring-up z-[85] rounded-[24px] liquid-glass-sheet bg-[#120F12]/90 backdrop-blur-2xl backdrop-saturate-150 border border-white/[0.14] ring-1 ring-inset ring-white/[0.06] text-[#F5ECE6] shadow-[0_24px_64px_rgba(0,0,0,0.78)] flex flex-col overflow-hidden"
    >
      {/* Theme-reactive razor-thin top hairline */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-[1.5px] z-20"
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${effectiveTheme.ledHex} 45%, ${effectiveTheme.ledSecondaryHex} 55%, transparent 100%)`,
          boxShadow: `0 0 10px ${effectiveTheme.ledGlowRgba}`,
        }}
      />

      {/* Compact Popover Header */}
      <div className="px-4 py-3 border-b border-white/[0.09] flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-7 h-7 rounded-full bg-[#C9A25E]/15 border border-[#C9A25E]/35 inline-flex items-center justify-center shrink-0">
            <Compass className="w-3.5 h-3.5 text-[#F3DFB6]" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-display font-semibold text-[#F8F1E3] leading-tight truncate">
              {t(lang, {
                th: 'คู่มือด่วน',
                ja: 'クイックガイド',
                ko: '빠른 가이드',
                zh: '快速導覽',
                vi: 'Hướng Dẫn Nhanh',
                hi: 'त्वरित गाइड',
                es: 'Guía Rápida',
                en: 'Quick Guide',
              })}
            </h2>
            <p className="text-[11px] text-[#C8B8BE] leading-tight truncate">
              {isGloballySilenced
                ? t(lang, {
                    th: 'ปิดเสียงอยู่ — กดเปิดเสียงเพื่อฟังคำอธิบาย',
                    ja: '消音中 — ミュート解除で音声再生',
                    ko: '음소거 중 — 해제하면 설명을 들려드려요',
                    zh: '靜音模式中 — 解除靜音即可收聽語音解說',
                    vi: 'Đang tắt tiếng — bật lại để nghe hướng dẫn',
                    hi: 'ध्वनि बंद है — सुनने के लिए म्यूट हटाएँ',
                    es: 'Silenciado — activa el audio para escuchar',
                    en: 'Silenced — unmute to listen to voice intros',
                  })
                : t(lang, {
                    th: 'แตะไอคอนเสียงเพื่อให้เล่าให้ฟังแบบสั้นๆ',
                    ja: '音声ボタンで1〜2文のかんたん案内を再生',
                    ko: '소리 버튼으로 각 방을 1~2문장으로 들어보세요',
                    zh: '輕按語音鍵，聆聽溫柔女聲一兩句輕鬆介紹',
                    vi: 'Chạm nút loa để nghe giới thiệu dịu dàng 1–2 câu',
                    hi: 'सरल 1–2 वाक्य की व्याख्या सुनने के लिए ध्वनि बटन दबाएँ',
                    es: 'Toca el altavoz para oír una explicación breve',
                    en: 'Tap any speaker for a calm 1–2 sentence intro',
                  })}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            setSpeakingCardId(null);
            onClose();
          }}
          aria-label={copy.close}
          className="p-1.5 rounded-full text-[#B8A8AE] hover:text-[#F8F1E3] hover:bg-white/[0.10] transition-colors shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Compact 2-Column Visual Guide Grid */}
      <div className="p-3 overflow-y-auto chamber-scrollbar grid grid-cols-1 sm:grid-cols-2 gap-2 flex-1 min-h-0">
        {QUICK_GUIDE_CARDS.map((entry) => {
          const isSpeaking = speakingCardId === entry.id;
          return (
            <article
              key={entry.id}
              style={
                isSpeaking
                  ? {
                      borderColor: `${entry.accentHex}AA`,
                      boxShadow: `0 0 18px ${entry.accentHex}38, inset 0 1px 0 rgba(255,255,255,0.14)`,
                    }
                  : undefined
              }
              className={`group relative rounded-2xl p-2.5 border transition-all duration-300 flex flex-col justify-between gap-2 ${
                isSpeaking
                  ? 'bg-white/[0.09]'
                  : 'bg-white/[0.04] hover:bg-white/[0.07] border-white/[0.09] hover:border-white/[0.18]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    style={{
                      color: entry.accentHex,
                      backgroundColor: `${entry.accentHex}1C`,
                      borderColor: `${entry.accentHex}44`,
                    }}
                    className={`w-7 h-7 rounded-xl border inline-flex items-center justify-center shrink-0 transition-transform ${
                      isSpeaking ? 'scale-105' : 'group-hover:scale-105'
                    }`}
                  >
                    <PortalVisualIcon portal={entry.portal} className="w-3.5 h-3.5" />
                  </span>
                  <h3 className="text-[12.5px] font-semibold text-[#F6EFE2] truncate">
                    {entry.title[lang]}
                  </h3>
                </div>

                {/* Soft woman's voice TTS button with subtle glowing pulse when speaking */}
                <button
                  type="button"
                  disabled={isGloballySilenced}
                  onClick={() => handleToggleSpeak(entry)}
                  aria-label={
                    isSpeaking
                      ? t(lang, {
                          th: 'หยุดเสียง',
                          ja: '停止',
                          ko: '중지',
                          zh: '停止播放',
                          vi: 'Dừng đọc',
                          hi: 'रोकें',
                          es: 'Detener voz',
                          en: 'Stop voice intro',
                        })
                      : t(lang, {
                          th: 'ฟังคำอธิบาย',
                          ja: '音声で聴く',
                          ko: '음성으로 듣기',
                          zh: '聆聽介紹',
                          vi: 'Nghe giới thiệu',
                          hi: 'सुनें',
                          es: 'Escuchar',
                          en: `Listen to ${entry.title.en} intro`,
                        })
                  }
                  aria-pressed={isSpeaking}
                  style={
                    isSpeaking
                      ? {
                          color: entry.accentHex,
                          borderColor: `${entry.accentHex}99`,
                          backgroundColor: `${entry.accentHex}26`,
                          boxShadow: `0 0 12px ${entry.accentHex}66`,
                        }
                      : undefined
                  }
                  className={`relative w-7 h-7 rounded-full border inline-flex items-center justify-center shrink-0 transition-all ${
                    isGloballySilenced
                      ? 'border-white/[0.08] bg-white/[0.02] text-white/25 cursor-not-allowed'
                      : isSpeaking
                        ? 'animate-pulse'
                        : 'border-white/[0.12] bg-white/[0.05] text-[#EAD5A7]/85 hover:text-[#FFF4DC] hover:border-[#C9A25E]/55 hover:bg-[#C9A25E]/15'
                  }`}
                >
                  {isGloballySilenced ? (
                    <VolumeX className="w-3 h-3" />
                  ) : isSpeaking ? (
                    <Square className="w-2.5 h-2.5 fill-current" />
                  ) : (
                    <Volume2 className="w-3 h-3" />
                  )}
                </button>
              </div>

              <p className="text-[11.5px] leading-snug text-[#CEC0C6] line-clamp-2">
                {entry.tagline[lang]}
              </p>

              <button
                type="button"
                onClick={() => {
                  stopSpeaking();
                  setSpeakingCardId(null);
                  onClose();
                  onSelectPortal(entry.portal);
                }}
                style={{ color: entry.accentHex }}
                className="self-start inline-flex items-center gap-1 text-[11px] font-semibold opacity-90 hover:opacity-100 hover:underline transition-opacity"
              >
                <span>
                  {t(lang, {
                    th: 'เข้าไปดู',
                    ja: '中へ進む',
                    ko: '들어가기',
                    zh: '走進殿堂',
                    vi: 'Bước vào',
                    hi: 'भीतर जाएँ',
                    es: 'Entrar',
                    en: 'Step Inside',
                  })}
                </span>
                <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
              </button>
            </article>
          );
        })}
      </div>

      {/* Tiny Footer Action: Replay 3-step welcome ritual */}
      <div className="px-4 py-2.5 border-t border-white/[0.08] bg-black/20 flex items-center justify-between gap-2 shrink-0">
        <button
          type="button"
          onClick={() => {
            stopSpeaking();
            setSpeakingCardId(null);
            onClose();
            onReplayWelcome();
          }}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#EAD5A7]/80 hover:text-[#FFF4DC] transition-colors"
        >
          <RotateCcw className="w-3 h-3 text-[#C9A25E]" />
          <span>
            {t(lang, {
              th: 'เล่นขั้นตอนต้อนรับ 3 ขั้นซ้ำ',
              ja: '3ステップの案内を再生',
              ko: '3단계 환영 안내 다시 보기',
              zh: '重播 3 步驟迎賓儀式',
              vi: 'Xem lại nghi thức chào mừng 3 bước',
              hi: '3-चरणीय स्वागत फिर से चलाएँ',
              es: 'Repetir bienvenida de 3 pasos',
              en: 'Replay 3-step welcome ritual',
            })}
          </span>
        </button>

        {isGloballySilenced ? (
          <span className="inline-flex items-center gap-1 text-[10px] text-white/40">
            <VolumeX className="w-3 h-3" />
            <span>Muted</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[10px] text-[#EAD5A7]/60">
            <Play className="w-2.5 h-2.5 fill-current" />
            <span>
              {t(lang, {
                th: 'เสียงหญิงอบอุ่น',
                ja: '女性ボイス',
                ko: '따뜻한 여성 음성',
                zh: '溫柔女聲',
                vi: 'Giọng nữ dịu',
                hi: 'सौम्य स्वर',
                es: 'Voz suave',
                en: 'Warm voice',
              })}
            </span>
          </span>
        )}
      </div>
    </div>,
    document.body
  );
};
