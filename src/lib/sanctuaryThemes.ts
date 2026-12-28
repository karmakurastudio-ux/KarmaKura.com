import { useEffect, useState } from 'react';
import { Language, LocalizedText } from '../types';

export type SanctuaryThemeId =
  | 'obsidian_blood'
  | 'cloister_veil'
  | 'enigma_room'
  | 'harvest_midnight'
  | 'ghostline_96'
  | 'manor_cellar'
  | 'static_well'
  | 'stitched_toybox'
  | 'camp_fog'
  | 'suburban_shadow';

export type ThemeEmblemVariant =
  | 'astrolabe'
  | 'crimson_sigil'
  | 'cipher_gear'
  | 'lantern_seal'
  | 'crt_ring'
  | 'manor_key'
  | 'ripple_well'
  | 'stitched_crest'
  | 'pine_moon'
  | 'eclipse_monochrome';

export type ThemeAmbientMotion =
  | 'orbit_gold'
  | 'crimson_halo'
  | 'cipher_rings'
  | 'ember_drift'
  | 'crt_scan'
  | 'dust_motes'
  | 'water_ripples'
  | 'stitch_sparks'
  | 'ground_fog'
  | 'lunar_sweep';

export interface SanctuaryThemeConfig {
  id: SanctuaryThemeId;
  name: string;
  tagline: LocalizedText;
  isHorror: boolean;
  /** Primary visual swatch gradient for selectors */
  swatch: string;
  /** Canvas ambient aura overlay blended subtly behind the workspace */
  ambientOverlay: string;
  /** Primary & secondary atmospheric accent colors */
  accentHex: string;
  secondaryHex: string;
  /** Razor-sharp 1-2px LED edge strip accent palette */
  ledHex: string;
  ledSecondaryHex: string;
  ledGlowRgba: string;
  /** Theme-specific top-left logo emblem morph variant */
  emblemVariant: ThemeEmblemVariant;
  /** Low-opacity GPU-composited ambient background motion */
  ambientMotion: ThemeAmbientMotion;
  /** Subtle harmonic triad (Hz) played on theme switch when audio is unmuted */
  chimeFreqs: [number, number, number];
  /** Short evocative aura cue shown in Preview Aura swatch */
  auraMood: string;
  /** SVG tint palette for silhouettes, webs, mist, and glowing embers */
  silhouetteFill: string;
  silhouetteStroke: string;
  webStroke: string;
  fogColorA: string;
  fogColorB: string;
  emberColor: string;
  ironworkTint: string;
  /** Theme-specific prop & creature pairings */
  props: {
    webDensity: 'none' | 'fine' | 'heavy' | 'moss' | 'cracked' | 'cathedral';
    hangingSpider: boolean;
    heroBird: 'none' | 'raven' | 'crow' | 'shadow_crouch';
    rightRailBird: 'none' | 'raven' | 'crow' | 'watching_crow';
    leftRailSerpent: boolean;
    serpentSheen: string;
    bottomScene:
      | 'none'
      | 'harvest_graves'
      | 'iron_railings'
      | 'manor_graves'
      | 'sunken_well'
      | 'cathedral_graves'
      | 'toybox_shadow'
      | 'camp_pines'
      | 'suburban_branches';
    scanlines: boolean;
    stainedGlass: boolean;
    coldShimmer: boolean;
    monochromeShadow: boolean;
    amberGraveGlow: boolean;
    crimsonCandleGlow: boolean;
    enigmaRunes?: boolean;
  };
}

export const SANCTUARY_THEMES: Record<SanctuaryThemeId, SanctuaryThemeConfig> = {
  obsidian_blood: {
    id: 'obsidian_blood',
    name: 'Mystic Sanctuary',
    tagline: {
      th: 'ธีมวิหารดั้งเดิม · ทองคำอุ่น กระจกออบซิเดียน และดวงดาว',
      ja: '標準 · 温かな黄金と黒曜石ガラス、星界の静寂',
      ko: '기본 · 따뜻한 금빛, 흑요석 유리와 천상의 분위기',
      zh: '預設 · 暖金微光、黑曜石玻璃與星辰聖殿',
      vi: 'Mặc định · Vàng ấm, kính obsidian & ánh sao',
      hi: 'डिफ़ॉल्ट · गर्म स्वर्ण, ऑब्सीडियन कांच और नक्षत्र',
      es: 'Predeterminado · Oro cálido, cristal obsidiana y estrellas',
      en: 'Default · Warm gold, obsidian glass & celestial aura',
    },
    isHorror: false,
    swatch: 'linear-gradient(135deg, #090406 0%, #3E1228 52%, #D4AF6A 100%)',
    ambientOverlay: '',
    accentHex: '#C91834',
    secondaryHex: '#D4AF6A',
    ledHex: '#D4AF6A',
    ledSecondaryHex: '#F3DFB6',
    ledGlowRgba: 'rgba(212, 175, 106, 0.52)',
    emblemVariant: 'astrolabe',
    ambientMotion: 'orbit_gold',
    chimeFreqs: [528, 660, 792],
    auraMood: 'Brass Astrolabe · Amber Gold',
    silhouetteFill: '#070305',
    silhouetteStroke: 'rgba(212, 175, 106, 0.28)',
    webStroke: 'rgba(243, 223, 182, 0.25)',
    fogColorA: 'rgba(158, 11, 34, 0.14)',
    fogColorB: 'rgba(212, 175, 106, 0.06)',
    emberColor: '#F3DFB6',
    ironworkTint: 'rgba(212, 175, 106, 0.35)',
    props: {
      webDensity: 'none',
      hangingSpider: false,
      heroBird: 'none',
      rightRailBird: 'none',
      leftRailSerpent: false,
      serpentSheen: 'rgba(212, 175, 106, 0.22)',
      bottomScene: 'none',
      scanlines: false,
      stainedGlass: false,
      coldShimmer: false,
      monochromeShadow: false,
      amberGraveGlow: false,
      crimsonCandleGlow: false,
    },
  },

  harvest_midnight: {
    id: 'harvest_midnight',
    name: 'Harvest Midnight',
    tagline: {
      th: 'อีกา รั้วเหล็กคด สุสานแสงอำพัน และหมอกฤดูใบไม้ร่วง',
      ja: '大鴉、歪んだ鉄柵、琥珀に灯る墓標と秋の夜霧',
      ko: '까마귀, 굽은 철책, 호박빛 묘비와 가을 안개',
      zh: '渡鴉、曲折鐵柵、琥珀微光墓碑與秋夜薄霧',
      vi: 'Quạ đen, rào sắt cong, mộ ánh hổ phách & sương thu',
      hi: 'काला कौआ, मुड़ी लोहे की बाड़ और अंबर कोहरा',
      es: 'Cuervos, rejas torcidas, tumbas ámbar y niebla otoñal',
      en: 'Ravens, crooked iron fences, amber graves & autumn fog',
    },
    isHorror: true,
    swatch: 'linear-gradient(135deg, #120804 0%, #8A3D0E 55%, #F2A649 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 68% 48% at 16% 88%, rgba(217, 112, 26, 0.22) 0%, transparent 66%), radial-gradient(ellipse 56% 42% at 84% 16%, rgba(168, 54, 18, 0.16) 0%, transparent 64%), radial-gradient(ellipse 62% 38% at 50% 98%, rgba(242, 166, 73, 0.14) 0%, transparent 72%)',
    accentHex: '#E88B35',
    secondaryHex: '#F4C578',
    ledHex: '#F59E0B',
    ledSecondaryHex: '#FDE68A',
    ledGlowRgba: 'rgba(245, 158, 11, 0.52)',
    emblemVariant: 'lantern_seal',
    ambientMotion: 'ember_drift',
    chimeFreqs: [440, 554.37, 659.25],
    auraMood: 'Lantern Seal · Warm Ember',
    silhouetteFill: '#070403',
    silhouetteStroke: 'rgba(232, 139, 53, 0.34)',
    webStroke: 'rgba(244, 212, 168, 0.34)',
    fogColorA: 'rgba(180, 92, 28, 0.20)',
    fogColorB: 'rgba(242, 178, 92, 0.10)',
    emberColor: '#FFB357',
    ironworkTint: 'rgba(232, 146, 62, 0.42)',
    props: {
      webDensity: 'fine',
      hangingSpider: true,
      heroBird: 'raven',
      rightRailBird: 'raven',
      leftRailSerpent: true,
      serpentSheen: 'rgba(232, 139, 53, 0.34)',
      bottomScene: 'harvest_graves',
      scanlines: false,
      stainedGlass: false,
      coldShimmer: false,
      monochromeShadow: false,
      amberGraveGlow: true,
      crimsonCandleGlow: false,
    },
  },

  ghostline_96: {
    id: 'ghostline_96',
    name: "Ghostline '96",
    tagline: {
      th: 'ใยมุมจอ เส้นคลื่นภาพเก่า อีกาเกาะเงา และราวเหล็กทมิฬ',
      ja: '隅の蜘蛛の巣、微かな走査線、佇む鴉と暗鉄の柵',
      ko: '모서리 거미줄, 미세한 주사선, 앉은 까마귀와 어두운 난간',
      zh: '角落蛛網、微弱掃描靜電、停棲烏鴉與暗鐵欄杆',
      vi: 'Mạng nhện góc, nhiễu CRT nhẹ, quạ đậu & lan can sắt',
      hi: 'कोने के जाले, हल्की स्टैटिक रेखाएँ और बैठा कौआ',
      es: 'Telarañas, estática tenue, cuervo posado y barandas oscuras',
      en: 'Corner webs, subtle static scanlines, perched crow & dark iron',
    },
    isHorror: true,
    swatch: 'linear-gradient(135deg, #090C11 0%, #3E4D60 55%, #A9BCCF 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 64% 48% at 20% 18%, rgba(114, 142, 176, 0.16) 0%, transparent 66%), radial-gradient(ellipse 56% 42% at 84% 84%, rgba(188, 206, 224, 0.10) 0%, transparent 66%)',
    accentHex: '#94ADC8',
    secondaryHex: '#DCE8F5',
    ledHex: '#4ADE80',
    ledSecondaryHex: '#7DD3FC',
    ledGlowRgba: 'rgba(74, 222, 128, 0.48)',
    emblemVariant: 'crt_ring',
    ambientMotion: 'crt_scan',
    chimeFreqs: [587.33, 880, 1174.66],
    auraMood: 'CRT Aperture · Phosphor Green',
    silhouetteFill: '#05070A',
    silhouetteStroke: 'rgba(176, 198, 222, 0.30)',
    webStroke: 'rgba(216, 228, 240, 0.34)',
    fogColorA: 'rgba(130, 154, 182, 0.17)',
    fogColorB: 'rgba(205, 220, 236, 0.08)',
    emberColor: '#CBDDF0',
    ironworkTint: 'rgba(164, 186, 210, 0.38)',
    props: {
      webDensity: 'fine',
      hangingSpider: true,
      heroBird: 'crow',
      rightRailBird: 'crow',
      leftRailSerpent: true,
      serpentSheen: 'rgba(168, 196, 224, 0.30)',
      bottomScene: 'iron_railings',
      scanlines: true,
      stainedGlass: false,
      coldShimmer: false,
      monochromeShadow: false,
      amberGraveGlow: false,
      crimsonCandleGlow: false,
    },
  },

  manor_cellar: {
    id: 'manor_cellar',
    name: 'Manor Cellar',
    tagline: {
      th: 'ใยแมงมุมห้องใต้หลังคา เหล็กดัดโบราณ ละอองซีเปีย และเงาสุสาน',
      ja: '重厚な屋根裏の巣、垂れる蜘蛛、古鉄細工とセピアの塵',
      ko: '짙은 다락방 거미줄, 매달린 거미, 고철 세공과 세피아 먼지',
      zh: '厚重閣樓蛛網、垂掛蜘蛛、古鐵雕花與復古塵埃',
      vi: 'Mạng nhện gác mái dày, nhện treo, sắt cổ & bụi nâu',
      hi: 'घने जाले, लटकती मकड़ी, प्राचीन लोहा और सेपिया धूल',
      es: 'Telarañas densas, araña colgante, hierro antiguo y polvo sepia',
      en: 'Heavy attic cobwebs, hanging spider, antique iron & sepia dust',
    },
    isHorror: true,
    swatch: 'linear-gradient(135deg, #130C08 0%, #634630 55%, #C8A67D 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 68% 48% at 18% 20%, rgba(138, 96, 58, 0.20) 0%, transparent 66%), radial-gradient(ellipse 60% 46% at 82% 86%, rgba(196, 158, 112, 0.12) 0%, transparent 66%)',
    accentHex: '#C59E70',
    secondaryHex: '#E5CFAF',
    ledHex: '#C59E70',
    ledSecondaryHex: '#E9D2B0',
    ledGlowRgba: 'rgba(197, 158, 112, 0.48)',
    emblemVariant: 'manor_key',
    ambientMotion: 'dust_motes',
    chimeFreqs: [392, 493.88, 587.33],
    auraMood: 'Sepia Cellar · Drifting Dust',
    silhouetteFill: '#080503',
    silhouetteStroke: 'rgba(197, 158, 112, 0.34)',
    webStroke: 'rgba(226, 206, 178, 0.42)',
    fogColorA: 'rgba(130, 96, 62, 0.22)',
    fogColorB: 'rgba(205, 175, 134, 0.10)',
    emberColor: '#DFC196',
    ironworkTint: 'rgba(196, 156, 108, 0.46)',
    props: {
      webDensity: 'heavy',
      hangingSpider: true,
      heroBird: 'raven',
      rightRailBird: 'raven',
      leftRailSerpent: true,
      serpentSheen: 'rgba(197, 158, 112, 0.34)',
      bottomScene: 'manor_graves',
      scanlines: false,
      stainedGlass: false,
      coldShimmer: false,
      monochromeShadow: false,
      amberGraveGlow: false,
      crimsonCandleGlow: false,
    },
  },

  static_well: {
    id: 'static_well',
    name: 'Static Well',
    tagline: {
      th: 'ใยมอสชื้น หมอกซีดเหนือหลุมจม แสงฟ้าหม่น และเงาอสรพิษขดตัว',
      ja: '湿った苔の巣、沈んだ墓の淡霧、冷たい青銀ととぐろ蛇',
      ko: '축축한 이끼 거미줄, 옅은 안개, 서늘한 청회빛과 똬리 튼 뱀',
      zh: '潮濕苔網、沉墓蒼霧、冷灰青微光與盤踞黑蛇',
      vi: 'Mạng rêu ẩm, sương lạnh trên mộ chìm & bóng rắn cuộn',
      hi: 'नम काई के जाले, ठंडा कोहरा और कुंडलित काला सर्प',
      es: 'Telas de musgo, niebla pálida, brillo cian frío y serpiente',
      en: 'Damp moss webs, pale fog over sunken graves & coiled serpent',
    },
    isHorror: true,
    swatch: 'linear-gradient(135deg, #060D10 0%, #244C54 55%, #89C2C9 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 68% 50% at 22% 86%, rgba(84, 152, 162, 0.20) 0%, transparent 66%), radial-gradient(ellipse 56% 42% at 80% 18%, rgba(140, 198, 206, 0.11) 0%, transparent 64%)',
    accentHex: '#7FB7BF',
    secondaryHex: '#C5E4E8',
    ledHex: '#38BDF8',
    ledSecondaryHex: '#A5F3FC',
    ledGlowRgba: 'rgba(56, 189, 248, 0.48)',
    emblemVariant: 'ripple_well',
    ambientMotion: 'water_ripples',
    chimeFreqs: [493.88, 659.25, 987.77],
    auraMood: 'Sunken Well · Cold Cyan',
    silhouetteFill: '#04090B',
    silhouetteStroke: 'rgba(127, 183, 191, 0.36)',
    webStroke: 'rgba(176, 214, 218, 0.38)',
    fogColorA: 'rgba(98, 156, 166, 0.22)',
    fogColorB: 'rgba(182, 220, 224, 0.11)',
    emberColor: '#9CE0E8',
    ironworkTint: 'rgba(130, 186, 194, 0.42)',
    props: {
      webDensity: 'moss',
      hangingSpider: true,
      heroBird: 'crow',
      rightRailBird: 'crow',
      leftRailSerpent: true,
      serpentSheen: 'rgba(127, 204, 214, 0.46)',
      bottomScene: 'sunken_well',
      scanlines: false,
      stainedGlass: false,
      coldShimmer: true,
      monochromeShadow: false,
      amberGraveGlow: false,
      crimsonCandleGlow: false,
    },
  },

  cloister_veil: {
    id: 'cloister_veil',
    name: 'Gothic Horror',
    tagline: {
      th: 'บ้านผีสิงพลัมเลือด ศิลาเทา เหล็กดัด ใยแมงมุม อีกา และแสงเทียนไหว',
      ja: '血濡れたプラム、石造り、鉄柵、蜘蛛の巣、大鴉と揺れる燭光',
      ko: '짙은 자두빛과 석조, 연철, 거미줄, 까마귀와 흔들리는 촛불',
      zh: '深血梅紫、石造古宅、鐵柵、蛛網、渡鴉與搖曳燭影',
      vi: 'Nhà cổ mận huyết, đá xám, sắt rèn, mạng nhện, quạ & ánh nến',
      hi: 'गहरा बेरी-लाल, पत्थर, लोहे की बाड़, जाले, कौआ और टिमटिमाती मोमबत्ती',
      es: 'Ciruela sangre, piedra, hierro forjado, telarañas, cuervos y velas',
      en: 'Haunted house · Blood-plum, stone, wrought iron, ravens & candlelight',
    },
    isHorror: true,
    swatch: 'linear-gradient(135deg, #0C0508 0%, #5B0F26 52%, #C99652 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 68% 50% at 18% 16%, rgba(168, 16, 44, 0.26) 0%, transparent 66%), radial-gradient(ellipse 52% 44% at 84% 22%, rgba(212, 164, 89, 0.14) 0%, transparent 64%), radial-gradient(ellipse 62% 44% at 50% 96%, rgba(154, 14, 38, 0.24) 0%, transparent 72%)',
    accentHex: '#D11E3F',
    secondaryHex: '#E7C182',
    ledHex: '#E11D48',
    ledSecondaryHex: '#F4A261',
    ledGlowRgba: 'rgba(225, 29, 72, 0.56)',
    emblemVariant: 'crimson_sigil',
    ambientMotion: 'crimson_halo',
    chimeFreqs: [329.63, 392, 493.88],
    auraMood: 'Crimson Sigil · Blood Ruby',
    silhouetteFill: '#070306',
    silhouetteStroke: 'rgba(218, 168, 96, 0.38)',
    webStroke: 'rgba(232, 198, 146, 0.34)',
    fogColorA: 'rgba(154, 14, 38, 0.22)',
    fogColorB: 'rgba(218, 168, 96, 0.10)',
    emberColor: '#F59B6B',
    ironworkTint: 'rgba(218, 168, 96, 0.48)',
    props: {
      webDensity: 'cathedral',
      hangingSpider: false,
      heroBird: 'raven',
      rightRailBird: 'raven',
      leftRailSerpent: true,
      serpentSheen: 'rgba(209, 30, 63, 0.36)',
      bottomScene: 'cathedral_graves',
      scanlines: false,
      stainedGlass: true,
      coldShimmer: false,
      monochromeShadow: false,
      amberGraveGlow: false,
      crimsonCandleGlow: true,
    },
  },

  stitched_toybox: {
    id: 'stitched_toybox',
    name: 'Stitched Toybox',
    tagline: {
      th: 'ใยแตกร้าวมุมกรอบ เงาหมอบลึกลับ โทนสนิมและเขียวน้ำทะเลหม่น',
      ja: 'ひび割れた隅の巣、うずくまる影、錆と青緑の微かな余韻',
      ko: '갈라진 모서리 거미줄, 웅크린 그림자, 녹빛과 청록 포인트',
      zh: '裂紋角落蛛網、蹲伏詭影、鏽紅與暗青點綴',
      vi: 'Mạng nứt tối giản, bóng cúi rình rập, sắc gỉ & xanh mòng két',
      hi: 'चटके जाले, दुबकी छाया और जंग-टील स्पर्श',
      es: 'Telas agrietadas, sombra agazapada y acentos óxido y verde azulado',
      en: 'Cracked corner webs, crouching shadow & rust-teal accents',
    },
    isHorror: true,
    swatch: 'linear-gradient(135deg, #0D090A 0%, #8C3B2B 52%, #3D7D7B 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 64% 48% at 16% 84%, rgba(146, 62, 42, 0.20) 0%, transparent 66%), radial-gradient(ellipse 56% 44% at 84% 20%, rgba(62, 130, 128, 0.16) 0%, transparent 64%)',
    accentHex: '#B8543C',
    secondaryHex: '#5FA6A3',
    ledHex: '#2DD4BF',
    ledSecondaryHex: '#D97757',
    ledGlowRgba: 'rgba(45, 212, 191, 0.46)',
    emblemVariant: 'stitched_crest',
    ambientMotion: 'stitch_sparks',
    chimeFreqs: [415.3, 523.25, 622.25],
    auraMood: 'Stitched Crest · Rust & Teal',
    silhouetteFill: '#070506',
    silhouetteStroke: 'rgba(95, 166, 163, 0.34)',
    webStroke: 'rgba(196, 162, 148, 0.36)',
    fogColorA: 'rgba(62, 122, 120, 0.18)',
    fogColorB: 'rgba(156, 70, 48, 0.12)',
    emberColor: '#76C7C3',
    ironworkTint: 'rgba(184, 84, 60, 0.44)',
    props: {
      webDensity: 'cracked',
      hangingSpider: true,
      heroBird: 'shadow_crouch',
      rightRailBird: 'crow',
      leftRailSerpent: true,
      serpentSheen: 'rgba(95, 166, 163, 0.38)',
      bottomScene: 'toybox_shadow',
      scanlines: false,
      stainedGlass: false,
      coldShimmer: false,
      monochromeShadow: false,
      amberGraveGlow: false,
      crimsonCandleGlow: false,
    },
  },

  camp_fog: {
    id: 'camp_fog',
    name: 'Camp Fog',
    tagline: {
      th: 'เงาต้นสนใต้แสงจันทร์ หมอกหนาคลุมสุสาน อีกาจับตามอง และฟ้าเหล็กเย็น',
      ja: '月夜の針葉樹、墓標を包む濃霧、見守る鴉と冷たい鋼青',
      ko: '달빛 소나무 실루엣, 짙은 바닥 안개, 주시하는 까마귀와 강철빛',
      zh: '月下松林剪影、濃重地霧墓影、凝視烏鴉與冷鋼藍霧',
      vi: 'Bóng thông dưới trăng, sương đặc trên mộ & quạ canh chừng',
      hi: 'चाँदनी चीड़ की छाया, घना कोहरा और देखता कौआ',
      es: 'Pinos lunares, niebla densa sobre tumbas y cuervo vigilante',
      en: 'Moonlit pines, dense ground fog over graves & watching crow',
    },
    isHorror: true,
    swatch: 'linear-gradient(135deg, #070C12 0%, #2C465E 55%, #8BAAC6 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 68% 48% at 50% 96%, rgba(92, 134, 172, 0.24) 0%, transparent 72%), radial-gradient(ellipse 54% 42% at 84% 14%, rgba(164, 196, 224, 0.12) 0%, transparent 64%)',
    accentHex: '#7A9EC0',
    secondaryHex: '#C8DDF0',
    ledHex: '#7AA7D4',
    ledSecondaryHex: '#CFE5FA',
    ledGlowRgba: 'rgba(122, 167, 212, 0.48)',
    emblemVariant: 'pine_moon',
    ambientMotion: 'ground_fog',
    chimeFreqs: [369.99, 466.16, 554.37],
    auraMood: 'Moonlit Pines · Steel Mist',
    silhouetteFill: '#04070B',
    silhouetteStroke: 'rgba(146, 180, 212, 0.34)',
    webStroke: 'rgba(196, 218, 238, 0.32)',
    fogColorA: 'rgba(96, 136, 172, 0.26)',
    fogColorB: 'rgba(182, 208, 232, 0.12)',
    emberColor: '#B8D8F4',
    ironworkTint: 'rgba(136, 172, 206, 0.40)',
    props: {
      webDensity: 'fine',
      hangingSpider: false,
      heroBird: 'crow',
      rightRailBird: 'watching_crow',
      leftRailSerpent: true,
      serpentSheen: 'rgba(138, 178, 214, 0.36)',
      bottomScene: 'camp_pines',
      scanlines: false,
      stainedGlass: false,
      coldShimmer: true,
      monochromeShadow: false,
      amberGraveGlow: false,
      crimsonCandleGlow: false,
    },
  },

  suburban_shadow: {
    id: 'suburban_shadow',
    name: 'Suburban Shadow',
    tagline: {
      th: 'กิ่งไม้แห้งขาวดำ อีกาเดี่ยวเกาะเงา และเงาเลื่อนผ่านศิลาหน้าหลุม',
      ja: 'モノクロの枯れ枝、孤高の鴉、墓標を横切る静かな影',
      ko: '흑백 고목 가지, 홀로 앉은 까마귀, 묘비 위를 스치는 그림자',
      zh: '冷冽黑白枯枝、孤寂渡鴉與緩緩掠過墓碑的長影',
      vi: 'Cành khô đơn sắc, quạ lẻ loi & bóng chậm lướt qua bia mộ',
      hi: 'सूखी मोनोक्रोम शाखाएँ, अकेला कौआ और धीमी परछाइयाँ',
      es: 'Ramas secas monocromo, cuervo solitario y sombras lentas',
      en: 'Stark monochrome dead branches, lone raven & slow shadows',
    },
    isHorror: true,
    swatch: 'linear-gradient(135deg, #070708 0%, #3A3B40 55%, #B8BAC2 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 68% 50% at 22% 16%, rgba(164, 168, 178, 0.12) 0%, transparent 66%), radial-gradient(ellipse 64% 46% at 78% 92%, rgba(118, 122, 134, 0.14) 0%, transparent 70%)',
    accentHex: '#AEB2BC',
    secondaryHex: '#E4E6EC',
    ledHex: '#CBD5E1',
    ledSecondaryHex: '#F8FAFC',
    ledGlowRgba: 'rgba(203, 213, 225, 0.45)',
    emblemVariant: 'eclipse_monochrome',
    ambientMotion: 'lunar_sweep',
    chimeFreqs: [349.23, 440, 523.25],
    auraMood: 'Lunar Eclipse · Silver Chrome',
    silhouetteFill: '#050506',
    silhouetteStroke: 'rgba(202, 206, 216, 0.30)',
    webStroke: 'rgba(218, 220, 228, 0.32)',
    fogColorA: 'rgba(142, 146, 156, 0.18)',
    fogColorB: 'rgba(214, 218, 228, 0.08)',
    emberColor: '#DCDFE8',
    ironworkTint: 'rgba(182, 186, 196, 0.36)',
    props: {
      webDensity: 'fine',
      hangingSpider: false,
      heroBird: 'raven',
      rightRailBird: 'raven',
      leftRailSerpent: true,
      serpentSheen: 'rgba(206, 210, 222, 0.30)',
      bottomScene: 'suburban_branches',
      scanlines: false,
      stainedGlass: false,
      coldShimmer: false,
      monochromeShadow: true,
      amberGraveGlow: false,
      crimsonCandleGlow: false,
    },
  },
  enigma_room: {
    id: 'enigma_room',
    name: 'Escape Room',
    tagline: {
      th: 'ปริศนาห้องปิดตาย · หินชนวนเย็น ทองเหลือง และอักษรรูนที่ซ่อนอยู่',
      ja: '密室ミステリー · 冷たいスレート、真鍮の鍵穴、隠されたルーン',
      ko: '밀실 스릴러 · 차가운 슬레이트, 황동 열쇠구멍과 숨겨진 룬',
      zh: '密室驚悚 · 冷灰石板、黃銅鎖孔與隱藏在角落的符文線索',
      vi: 'Phòng thoát hiểm · Đá phiến lạnh, đồng thau & cổ tự ẩn giấu',
      hi: 'एस्केप रूम · ठंडा स्लेट, पीतल की कुंजी और छिपे हुए प्रतीक',
      es: 'Sala de escape · Pizarra fría, latón y runas ocultas en las esquinas',
      en: 'Enigma thriller · Cold slate, brass keyhole & hidden corner runes',
    },
    isHorror: true,
    swatch: 'linear-gradient(135deg, #0A1016 0%, #243647 56%, #C6A05A 100%)',
    ambientOverlay:
      'radial-gradient(ellipse 64% 48% at 14% 16%, rgba(86, 128, 158, 0.20) 0%, transparent 66%), radial-gradient(ellipse 56% 42% at 86% 84%, rgba(198, 160, 90, 0.16) 0%, transparent 66%)',
    accentHex: '#C6A05A',
    secondaryHex: '#94B8CE',
    ledHex: '#5CB8D1',
    ledSecondaryHex: '#DFB969',
    ledGlowRgba: 'rgba(92, 184, 209, 0.52)',
    emblemVariant: 'cipher_gear',
    ambientMotion: 'cipher_rings',
    chimeFreqs: [466.16, 587.33, 698.46],
    auraMood: 'Cipher Gear · Cold Cyan & Brass',
    silhouetteFill: '#05080C',
    silhouetteStroke: 'rgba(198, 160, 90, 0.36)',
    webStroke: 'rgba(164, 194, 212, 0.28)',
    fogColorA: 'rgba(46, 74, 96, 0.20)',
    fogColorB: 'rgba(198, 160, 90, 0.08)',
    emberColor: '#DFB969',
    ironworkTint: 'rgba(198, 160, 90, 0.48)',
    props: {
      webDensity: 'cracked',
      hangingSpider: false,
      heroBird: 'crow',
      rightRailBird: 'watching_crow',
      leftRailSerpent: false,
      serpentSheen: 'rgba(148, 184, 206, 0.32)',
      bottomScene: 'iron_railings',
      scanlines: true,
      stainedGlass: false,
      coldShimmer: true,
      monochromeShadow: false,
      amberGraveGlow: false,
      crimsonCandleGlow: false,
      enigmaRunes: true,
    },
  },
};

export const SANCTUARY_THEME_ORDER: SanctuaryThemeId[] = [
  'obsidian_blood',
  'cloister_veil',
  'enigma_room',
  'harvest_midnight',
  'ghostline_96',
  'manor_cellar',
  'static_well',
  'stitched_toybox',
  'camp_fog',
  'suburban_shadow',
];

const STORAGE_SANCTUARY_THEME_KEY = 'karmakura_sanctuary_theme_v1';
const STORAGE_UNLOCKED_THEMES_KEY = 'karmakura_unlocked_themes_v1';

type Listener = (themeId: SanctuaryThemeId) => void;
const listeners = new Set<Listener>();

export interface ThemeSwitchEvent {
  themeId: SanctuaryThemeId;
  isFirstUnlock: boolean;
  unlockedCount: number;
  totalCount: number;
  timestamp: number;
}

type ThemeSwitchListener = (ev: ThemeSwitchEvent) => void;
const switchEventListeners = new Set<ThemeSwitchListener>();

export type SanctuaryFlareReason = 'theme' | 'answer' | 'reveal';
export interface SanctuaryFlareEvent {
  reason: SanctuaryFlareReason;
  timestamp: number;
}
type FlareListener = (ev: SanctuaryFlareEvent) => void;
const flareListeners = new Set<FlareListener>();

type PreviewListener = (previewId: SanctuaryThemeId | null) => void;
const previewListeners = new Set<PreviewListener>();
let currentPreviewThemeId: SanctuaryThemeId | null = null;

function isValidThemeId(value: string | null): value is SanctuaryThemeId {
  return Boolean(value && Object.prototype.hasOwnProperty.call(SANCTUARY_THEMES, value));
}

function readUnlockedThemesFromStorage(): SanctuaryThemeId[] {
  if (typeof window === 'undefined') return ['obsidian_blood'];
  try {
    const raw = window.localStorage.getItem(STORAGE_UNLOCKED_THEMES_KEY);
    if (!raw) return ['obsidian_blood'];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return ['obsidian_blood'];
    const valid = parsed.filter((id): id is SanctuaryThemeId => isValidThemeId(String(id)));
    return valid.length > 0 ? Array.from(new Set(valid)) : ['obsidian_blood'];
  } catch {
    return ['obsidian_blood'];
  }
}

let unlockedThemesSet = new Set<SanctuaryThemeId>(readUnlockedThemesFromStorage());

export function getUnlockedSanctuaryThemes(): SanctuaryThemeId[] {
  return Array.from(unlockedThemesSet);
}

let currentThemeId: SanctuaryThemeId = (() => {
  if (typeof window === 'undefined') return 'obsidian_blood';
  try {
    const saved = window.localStorage.getItem(STORAGE_SANCTUARY_THEME_KEY);
    if (isValidThemeId(saved)) {
      unlockedThemesSet.add(saved);
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'obsidian_blood';
})();

function applyThemeCssVars(themeId: SanctuaryThemeId) {
  if (typeof document === 'undefined') return;
  const cfg = SANCTUARY_THEMES[themeId] || SANCTUARY_THEMES.obsidian_blood;
  const root = document.documentElement;
  root.dataset.sanctuaryTheme = themeId;
  root.style.setProperty('--theme-led', cfg.ledHex);
  root.style.setProperty('--theme-led-2', cfg.ledSecondaryHex);
  root.style.setProperty('--theme-led-glow', cfg.ledGlowRgba);
  root.style.setProperty('--theme-accent', cfg.accentHex);
  root.style.setProperty('--theme-secondary', cfg.secondaryHex);
}

if (typeof document !== 'undefined') {
  applyThemeCssVars(currentThemeId);
}

export function getSanctuaryTheme(): SanctuaryThemeId {
  return currentThemeId;
}

export function triggerSanctuaryEdgeFlare(reason: SanctuaryFlareReason = 'answer'): void {
  const ev: SanctuaryFlareEvent = { reason, timestamp: Date.now() };
  flareListeners.forEach((fn) => fn(ev));
}

export function subscribeSanctuaryEdgeFlare(listener: FlareListener): () => void {
  flareListeners.add(listener);
  return () => {
    flareListeners.delete(listener);
  };
}

export function useSanctuaryEdgeFlare(durationMs = 760): {
  flaring: boolean;
  lastReason: SanctuaryFlareReason | null;
  flareTick: number;
} {
  const [flareTick, setFlareTick] = useState(0);
  const [flaring, setFlaring] = useState(false);
  const [lastReason, setLastReason] = useState<SanctuaryFlareReason | null>(null);

  useEffect(() => {
    let timer: number | null = null;
    const unsub = subscribeSanctuaryEdgeFlare((ev) => {
      setLastReason(ev.reason);
      setFlareTick((n) => n + 1);
      setFlaring(true);
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setFlaring(false);
        timer = null;
      }, durationMs);
    });
    return () => {
      unsub();
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [durationMs]);

  return { flaring, lastReason, flareTick };
}

export function subscribeThemeSwitchEvent(listener: ThemeSwitchListener): () => void {
  switchEventListeners.add(listener);
  return () => {
    switchEventListeners.delete(listener);
  };
}

export function setPreviewSanctuaryTheme(previewId: SanctuaryThemeId | null): void {
  const normalized = previewId && isValidThemeId(previewId) ? previewId : null;
  if (normalized === currentPreviewThemeId) return;
  currentPreviewThemeId = normalized;
  applyThemeCssVars(normalized || currentThemeId);
  previewListeners.forEach((fn) => fn(normalized));
}

export function getPreviewSanctuaryTheme(): SanctuaryThemeId | null {
  return currentPreviewThemeId;
}

export function usePreviewSanctuaryTheme(): SanctuaryThemeId | null {
  const [previewId, setPreviewId] = useState<SanctuaryThemeId | null>(() => currentPreviewThemeId);
  useEffect(() => {
    previewListeners.add(setPreviewId);
    return () => {
      previewListeners.delete(setPreviewId);
    };
  }, []);
  return previewId;
}

export function setSanctuaryTheme(nextId: SanctuaryThemeId): void {
  if (!isValidThemeId(nextId)) return;
  const changed = nextId !== currentThemeId;
  const isFirstUnlock = !unlockedThemesSet.has(nextId);
  unlockedThemesSet.add(nextId);
  currentThemeId = nextId;
  currentPreviewThemeId = null;

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_SANCTUARY_THEME_KEY, nextId);
      window.localStorage.setItem(
        STORAGE_UNLOCKED_THEMES_KEY,
        JSON.stringify(Array.from(unlockedThemesSet))
      );
      applyThemeCssVars(nextId);
    } catch {
      // ignore
    }
  }

  previewListeners.forEach((fn) => fn(null));
  if (changed) {
    listeners.forEach((fn) => fn(nextId));
  }
  const ev: ThemeSwitchEvent = {
    themeId: nextId,
    isFirstUnlock,
    unlockedCount: unlockedThemesSet.size,
    totalCount: SANCTUARY_THEME_ORDER.length,
    timestamp: Date.now(),
  };
  switchEventListeners.forEach((fn) => fn(ev));
  triggerSanctuaryEdgeFlare('theme');
}

export function subscribeSanctuaryTheme(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useSanctuaryTheme(): {
  themeId: SanctuaryThemeId;
  effectiveThemeId: SanctuaryThemeId;
  previewThemeId: SanctuaryThemeId | null;
  theme: SanctuaryThemeConfig;
  effectiveTheme: SanctuaryThemeConfig;
  setTheme: (next: SanctuaryThemeId) => void;
  setPreviewTheme: (next: SanctuaryThemeId | null) => void;
} {
  const [themeId, setThemeId] = useState<SanctuaryThemeId>(() => getSanctuaryTheme());
  const previewThemeId = usePreviewSanctuaryTheme();

  useEffect(() => {
    applyThemeCssVars(previewThemeId || themeId);
    return subscribeSanctuaryTheme(setThemeId);
  }, [themeId, previewThemeId]);

  const effectiveThemeId = previewThemeId || themeId;

  return {
    themeId,
    effectiveThemeId,
    previewThemeId,
    theme: SANCTUARY_THEMES[themeId],
    effectiveTheme: SANCTUARY_THEMES[effectiveThemeId],
    setTheme: setSanctuaryTheme,
    setPreviewTheme: setPreviewSanctuaryTheme,
  };
}

export function getSanctuaryThemesTitle(lang: Language): string {
  const map: LocalizedText = {
    th: 'ธีมวิหารและบรรยากาศรัตติกาล',
    ja: '聖域テーマ・ミッドナイト演出',
    ko: '성소 테마 · 미드나잇 분위기',
    zh: '聖殿主題與午夜氛圍',
    vi: 'Chủ Đề Thánh Đường & Đêm Huyền Bí',
    hi: 'मंदिर थीम व रात्रि वातावरण',
    es: 'Temas del Santuario y Medianoche',
    en: 'Sanctuary Themes',
  };
  return map[lang] || map.en;
}

/* ============================================================================
   GLOBAL OVERLAY / POPOVER / MODAL VISIBILITY TRACKER
   Smoothly dims & tucks theme creatures whenever a popover (z-[70]) or modal (z-[90]) opens.
   ============================================================================ */

type OverlayListener = (anyOpen: boolean) => void;
const openOverlaySources = new Set<string>();
const overlayListeners = new Set<OverlayListener>();

export function setSanctuaryOverlayOpen(sourceId: string, open: boolean): void {
  const hadAny = openOverlaySources.size > 0;
  if (open) openOverlaySources.add(sourceId);
  else openOverlaySources.delete(sourceId);
  const hasAny = openOverlaySources.size > 0;
  if (hadAny !== hasAny) {
    overlayListeners.forEach((fn) => fn(hasAny));
  }
}

export function useSanctuaryOverlayOpen(): boolean {
  const [overlayOpen, setOverlayOpen] = useState<boolean>(() => openOverlaySources.size > 0);
  useEffect(() => {
    setOverlayOpen(openOverlaySources.size > 0);
    overlayListeners.add(setOverlayOpen);
    return () => {
      overlayListeners.delete(setOverlayOpen);
    };
  }, []);
  return overlayOpen;
}

