import React from 'react';
import { Language, LocalizedText, UserProfile } from '../types';
import { getLanguageDirection, PORTALS } from '../lib/i18n';
import { PORTAL_THEMES } from '../lib/portalTheme';
import { CHAMBER_ATMOSPHERE } from '../lib/chamberAtmosphere';
import { PortalVisualIcon } from './PortalVisualIcon';
import { ThemeAtmosphereLayer } from './ThemeAtmosphereLayer';

export type MergedBannerPortalId =
  | 'birthday'
  | 'community'
  | 'crystal'
  | 'dream'
  | 'horoscope'
  | 'lottery'
  | 'meridian'
  | 'ouija'
  | 'tarot'
  | 'wisdom';

interface PortalHeroBannerProps {
  portal: MergedBannerPortalId;
  lang: Language;
  profile: UserProfile;
  imageSrc?: string;
  /** Subtle focal styling override; Meridian uses crimson/obsidian framing */
  variant?: 'default' | 'meridian';
  /** Tighter vertical profile for one-page density chambers */
  compact?: boolean;
}

/**
 * Concise poetic whispers strictly under 8 words per portal.
 * Replaces verbose multi-line helper copy with quiet mystical atmosphere.
 */
const ATMOSPHERIC_WHISPER: Record<MergedBannerPortalId, LocalizedText> = {
  birthday: {
    th: 'รหัสชีวิตที่จารึกไว้ในวันที่คุณถือกำเนิด',
    ja: '生まれた日に刻まれた、静かな魂の紋章',
    ko: '태어난 날에 새겨진 조용한 운명의 결',
    zh: '誕生之日刻下的靈魂印記',
    vi: 'Dấu ấn linh hồn khắc từ ngày sinh',
    hi: 'जन्म के क्षण में अंकित शांत संकेत',
    es: 'El mapa silencioso de tu llegada',
    en: 'The quiet cipher of your arrival.',
  },
  meridian: {
    th: 'ฟังจังหวะดาวที่หมุนเวียนตามเวลาเกิด',
    ja: '星と時が交わる、あなたの節目の観測室',
    ko: '별과 시간이 만나는 당신만의 궤도',
    zh: '傾聽星辰與生辰交會的節奏',
    vi: 'Lắng nghe nhịp tinh tú theo giờ sinh',
    hi: 'जन्म समय और नक्षत्रों की मौन लय',
    es: 'Escucha el pulso oculto de tus ciclos.',
    en: 'Listen to the hidden pulse of time.',
  },
  tarot: {
    th: 'เงียบใจสักครู่ แล้วให้ไพ่สะท้อนคำตอบ',
    ja: '心を澄ませ、一枚の鏡に問いかける',
    ko: '마음을 비우고 카드가 비추는 결을 보세요',
    zh: '靜心片刻，讓牌面映照內心答案',
    vi: 'Lặng tâm một nhịp, lắng nghe lá bài',
    hi: 'मन शांत करें, संकेतों को बोलने दें',
    es: 'Silencia el ruido y deja hablar al arcano.',
    en: 'Still the mind. Let the arcana mirror.',
  },
  wisdom: {
    th: 'ถ้อยคำแผ่วเบาจากแปดสายธารแห่งปัญญา',
    ja: '八つの聖なる知恵から届く静かな灯',
    ko: '여덟 성스러운 전통이 건네는 고요한 울림',
    zh: '來自八方聖哲的微光低語',
    vi: 'Ánh sáng dịu nhẹ từ tám dòng trí tuệ',
    hi: 'आठ पावन परंपराओं की शांत वाणी',
    es: 'Ecos serenos de ocho tradiciones sagradas.',
    en: 'Quiet echoes from eight sacred paths.',
  },
  dream: {
    th: 'เงาฝันเมื่อคืนกำลังกระซิบบางสิ่งกับคุณ',
    ja: '昨夜の夢の余韻に、静かな印が宿る',
    ko: '간밤의 꿈결 속에 숨은 조용한 신호',
    zh: '昨夜夢境的餘韻，藏著微弱暗號',
    vi: 'Dư âm giấc mơ đêm qua đang thì thầm',
    hi: 'कल रात के स्वप्न का मौन संदेश',
    es: 'Lo que la noche susurró entre sombras.',
    en: 'What the night whispered between shadows.',
  },
  lottery: {
    th: 'ตัวเลขที่สั่นพ้องกับจังหวะดวงของคุณวันนี้',
    ja: '今日の運気と響き合う、静かな吉数',
    ko: '오늘의 흐름과 공명하는 행운의 숫자',
    zh: '與你今日運勢共振的靈感數字',
    vi: 'Những con số đồng điệu cùng vận khí hôm nay',
    hi: 'आज के संयोग से जुड़ते शुभ अंक',
    es: 'Cifras en sintonía con tu pulso hoy.',
    en: 'Numbers tuned to your quiet resonance.',
  },
  crystal: {
    th: 'สัมผัสคลื่นสงบจากผลึกที่ตรงกับหัวใจตอนนี้',
    ja: '今の心にそっと寄り添う鉱石の波動',
    ko: '지금 마음과 맞닿는 고요한 원석의 결',
    zh: '觸碰與此刻心境共振的天然礦石',
    vi: 'Chạm nhịp an yên từ viên đá hợp tâm',
    hi: 'आपके मन की लय से जुड़ता रत्न',
    es: 'Una piedra serena para tu pulso actual.',
    en: 'Mineral stillness tuned to your heart.',
  },
  horoscope: {
    th: 'ท้องฟ้าวันนี้กำลังหันแสงไปทางใดเพื่อคุณ',
    ja: '今日の星々がそっと照らす方角',
    ko: '오늘의 별빛이 조용히 비추는 방향',
    zh: '今日星光悄然照亮的微小方向',
    vi: 'Ánh sao hôm nay khẽ soi lối cho bạn',
    hi: 'आज के आकाश का शांत संकेत',
    es: 'Hacia dónde inclina su luz el cielo hoy.',
    en: 'Where today’s sky quietly leans.',
  },
  ouija: {
    th: 'ตั้งจิตให้สงบ แล้วเฝ้ามองอักษรที่เคลื่อนไหว',
    ja: '静かに問いかけ、盤面の揺らぎを見つめる',
    ko: '고요히 묻고 움직이는 문자를 바라보세요',
    zh: '凝神靜氣，注視指針緩緩落下的字跡',
    vi: 'Tĩnh tâm đặt hỏi, dõi theo từng ký tự',
    hi: 'मौन प्रश्न रखें और संकेत देखें',
    es: 'Pregunta en calma y observa el trazo.',
    en: 'Ask in stillness. Watch the trace.',
  },
  community: {
    th: 'พื้นที่เงียบสงบสำหรับวางใจและส่งต่อพลังดี',
    ja: '静かに想いを預け、灯を分け合う場所',
    ko: '마음을 내려놓고 온기를 나누는 고요한 자리',
    zh: '安放思緒、彼此傳遞微光的靜謐角落',
    vi: 'Góc lặng để gửi gắm và sẻ chia ấm áp',
    hi: 'मन की बात रखने का शांत घेरा',
    es: 'Un refugio sereno para compartir luz.',
    en: 'A quiet lantern shared in trust.',
  },
};

export const PortalHeroBanner: React.FC<PortalHeroBannerProps> = ({
  portal,
  lang,
  profile,
  imageSrc,
  variant = 'default',
  compact = false,
}) => {
  const autoDir = getLanguageDirection(lang);
  const isRtl = autoDir === 'rtl';
  const meta = PORTALS[portal];
  const theme = PORTAL_THEMES[portal];
  const isMeridian = variant === 'meridian' || portal === 'meridian';
  const displayName = (profile.nickname || profile.name || '').trim();
  const atmosphere = CHAMBER_ATMOSPHERE[portal];
  const resolvedBanner = atmosphere?.banner || imageSrc || '';

  const suppressPhoto = portal === 'ouija';

  return (
    <div
      dir={autoDir}
      className={`relative overflow-hidden rounded-[24px] liquid-glass border border-[#C9A25E]/22 flex items-center ${
        compact
          ? 'mb-2 min-h-[82px] sm:min-h-[96px]'
          : 'mb-4 min-h-[104px] sm:min-h-[126px] lg:min-h-[138px]'
      }`}
    >
      {/* Clipped contextual Renaissance Codex backdrop & drafting arcs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px] z-0 bg-gradient-to-br from-[#1A1512] via-[#15110E] to-[#110E0B]">
        {!suppressPhoto && resolvedBanner ? (
          <>
            <img
              src={resolvedBanner}
              alt={atmosphere?.alt || `${meta.title[lang]} — Karmakura Sanctuary`}
              width={atmosphere?.width || 1376}
              height={atmosphere?.height || 768}
              loading="eager"
              decoding="async"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className={`absolute inset-0 w-full h-full object-cover opacity-55 sepia-[0.22] saturate-[0.82] transition-transform duration-700 ${
                isRtl ? 'object-[22%_45%]' : 'object-[78%_45%]'
              }`}
            />
            <div
              aria-hidden="true"
              className={`absolute inset-0 ${
                isRtl
                  ? 'bg-gradient-to-l from-[#12100E]/95 via-[#1A1512]/74 via-[58%] to-[#12100E]/32'
                  : 'bg-gradient-to-r from-[#12100E]/95 via-[#1A1512]/74 via-[58%] to-[#12100E]/32'
              }`}
            />
          </>
        ) : (
          /* Clean Renaissance Codex drafting plaque (no duplicated Ouija board image) */
          <svg
            aria-hidden="true"
            viewBox="0 0 640 160"
            preserveAspectRatio="xMaxYMid slice"
            fill="none"
            className="absolute inset-0 w-full h-full opacity-[0.26]"
          >
            <circle cx="520" cy="80" r="96" stroke="#C9A25E" strokeWidth="0.7" />
            <circle cx="520" cy="80" r="68" stroke="#C9A25E" strokeWidth="0.6" strokeDasharray="3 5" />
            <circle cx="520" cy="80" r="38" stroke="#EAD5A7" strokeWidth="0.55" />
            <rect x="452" y="12" width="136" height="136" stroke="#C9A25E" strokeWidth="0.45" opacity="0.7" />
            <line x1="360" y1="80" x2="640" y2="80" stroke="#C9A25E" strokeWidth="0.5" />
            <line x1="520" y1="0" x2="520" y2="160" stroke="#C9A25E" strokeWidth="0.5" />
            <line x1="452" y1="12" x2="588" y2="148" stroke="#C9A25E" strokeWidth="0.4" opacity="0.55" />
            <line x1="588" y1="12" x2="452" y2="148" stroke="#C9A25E" strokeWidth="0.4" opacity="0.55" />
            <path d="M220 156 Q370 112 520 80" stroke="#EAD5A7" strokeWidth="0.55" strokeDasharray="2 4" opacity="0.7" />
          </svg>
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#12100E]/80 via-transparent to-[#12100E]/24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_20%,rgba(201,162,94,0.14),transparent_55%)]"
        />
      </div>

      {/* Renaissance Codex Fine-Line Hero Draftwork */}
      <ThemeAtmosphereLayer slot="hero-banner" />

      {/* Editorial Serif Title + Short Poetic Whisper */}
      <div
        className={`relative z-30 sanctuary-photo-scrim w-full flex items-center justify-between gap-3 ${
          compact ? 'px-4 py-2.5 sm:px-5 sm:py-3' : 'px-5 py-4 sm:px-7 sm:py-5'
        }`}
      >
        <div className="max-w-[84%] sm:max-w-[68%] space-y-1.5 text-start">
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#C9A25E]/[0.12] backdrop-blur-xl ring-1 ring-inset ring-[#C9A25E]/[0.32] text-[#EAD5A7] shrink-0"
              aria-hidden="true"
            >
              <PortalVisualIcon portal={portal} className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </span>
            <h1 className="font-display text-2xl sm:text-[1.85rem] lg:text-[2.05rem] font-semibold tracking-[-0.015em] text-[#F3ECE0] leading-tight whitespace-normal drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
              {meta.shortTitle[lang]}
            </h1>
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0 opacity-90"
              style={{ background: isMeridian ? '#B84A39' : theme.swatchStyle }}
              aria-hidden="true"
            />
          </div>

          <p className="text-xs sm:text-[13.5px] font-normal leading-snug whitespace-normal text-[#EAD5A7]/72">
            {ATMOSPHERIC_WHISPER[portal][lang]}
          </p>
        </div>

        {/* Quiet personalized aura signature pill on wider screens */}
        {displayName && (
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#C9A25E]/[0.09] border border-[#C9A25E]/[0.24] shadow-[inset_0_1px_0_rgba(234,213,167,0.18)] text-xs font-medium text-[#F3ECE0]/90 backdrop-blur-xl shrink-0">
            <span
              className="w-1.5 h-1.5 rounded-full shrink-0 bg-[#C9A25E] shadow-[0_0_8px_rgba(201,162,94,0.85)]"
              aria-hidden="true"
            />
            <span className="whitespace-normal leading-snug">{displayName}</span>
          </div>
        )}
      </div>
    </div>
  );
};
