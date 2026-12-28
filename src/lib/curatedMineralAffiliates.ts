import { Language } from '../types';
import type { SacredTraditionId } from '../data/sacredWisdomData';

export interface CuratedMineralDrop {
  crystalId: string;
  slug: string;
  specimenTitle: Record<Language, string>;
  provenance: string;
  partnerName: string;
  affiliateUrl: string;
  accentHex: string;
}

const PARTNER_BASE = 'https://karmakura.com/atelier/minerals';

/**
 * Curated luxury mineral & architectural home-decor affiliate drops.
 * Kept strictly quiet and editorial (zero banners, zero blinking buttons).
 */
export const CURATED_MINERAL_DROPS: Record<string, CuratedMineralDrop> = {
  amethyst: {
    crystalId: 'amethyst',
    slug: 'uruguayan-amethyst-cathedral-cluster',
    specimenTitle: {
      th: 'ผลึกอเมทิสต์ธรรมชาติจากอุรุกวัย',
      ja: 'ウルグアイ産アメジスト原石クラスター',
      ko: '우루과이산 천연 자수정 클러스터',
      zh: '烏拉圭天然紫水晶原礦簇',
      vi: 'Cụm Thạch Anh Tím Tự Nhiên Uruguay',
      hi: 'उरुग्वे प्राकृतिक जमुनिया क्लस्टर',
      es: 'Drusa de Amatista Natural de Uruguay',
      en: 'Uruguayan Deep Amethyst Cluster',
    },
    provenance: 'Artigas, Uruguay · Unheated Museum Grade',
    partnerName: 'Maison Minérale',
    affiliateUrl: `${PARTNER_BASE}/uruguayan-amethyst-cathedral-cluster?ref=karmakura&utm_source=karmakura&utm_medium=curated_drop&utm_campaign=crystal_atelier`,
    accentHex: '#A78BFA',
  },
  'rose-quartz': {
    crystalId: 'rose-quartz',
    slug: 'madagascar-rose-quartz-monolith',
    specimenTitle: {
      th: 'โรสควอตซ์เนื้อใสจากมาดากัสการ์',
      ja: 'マダガスカル産ローズクォーツ原石',
      ko: '마다가스카르 천연 로즈쿼츠 원석',
      zh: '馬達加斯加冰種粉晶雕塑原礦',
      vi: 'Khối Thạch Anh Hồng Madagascar',
      hi: 'मेडागास्कर रोज़ क्वार्ट्ज़ शिल्प रत्न',
      es: 'Monolito de Cuarzo Rosa de Madagascar',
      en: 'Madagascar Rose Quartz Sculptural Specimen',
    },
    provenance: 'Madagascar · Hand-Polished Interior Object',
    partnerName: 'Atelier Lithos',
    affiliateUrl: `${PARTNER_BASE}/madagascar-rose-quartz-monolith?ref=karmakura&utm_source=karmakura&utm_medium=curated_drop&utm_campaign=crystal_atelier`,
    accentHex: '#F9A8D4',
  },
  citrine: {
    crystalId: 'citrine',
    slug: 'congo-natural-citrine-point',
    specimenTitle: {
      th: 'ซิทรินธรรมชาติแท้จากคองโก',
      ja: 'コンゴ産非加熱シトリンポイント',
      ko: '콩고산 비가열 천연 시트린 포인트',
      zh: '剛果無燒天然黃水晶原礦柱',
      vi: 'Trụ Thạch Anh Vàng Tự Nhiên Congo',
      hi: 'प्राकृतिक कांगो सिट्रीन क्रिस्टल पॉइंट',
      es: 'Punta de Citrino Natural del Congo',
      en: 'Natural Unheated Congo Citrine Point',
    },
    provenance: 'Kundalini Vein, Congo · Unheated',
    partnerName: 'Maison Minérale',
    affiliateUrl: `${PARTNER_BASE}/congo-natural-citrine-point?ref=karmakura&utm_source=karmakura&utm_medium=curated_drop&utm_campaign=crystal_atelier`,
    accentHex: '#FBBF24',
  },
  jadeite: {
    crystalId: 'jadeite',
    slug: 'carved-nephrite-jade-altar-stone',
    specimenTitle: {
      th: 'หยกเนไฟรต์แท้แกะสลักประดับแท่นบูชา',
      ja: '天然翡翠アルターストーン（手磨き）',
      ko: '천연 비취 수공예 명상 스톤',
      zh: '天然老坑翡翠手工拋光雅石',
      vi: 'Đá Ngọc Bích Tự Nhiên Chạm Mài Thủ Công',
      hi: 'प्राकृतिक तराशा हुआ जेड ध्यान शिला',
      es: 'Piedra de Jade Natural Pulida a Mano',
      en: 'Hand-Finished Natural Jade Altar Stone',
    },
    provenance: 'Artisan Cut · Architectural Table Object',
    partnerName: 'Kuro & Stone',
    affiliateUrl: `${PARTNER_BASE}/carved-nephrite-jade-altar-stone?ref=karmakura&utm_source=karmakura&utm_medium=curated_drop&utm_campaign=crystal_atelier`,
    accentHex: '#34D399',
  },
  obsidian: {
    crystalId: 'obsidian',
    slug: 'jalisco-black-obsidian-mirror',
    specimenTitle: {
      th: 'กระจกหินออบซิเดียนดำขัดเงาจากเม็กซิโก',
      ja: 'メキシコ産黒曜石スクライイングミラー',
      ko: '멕시코산 천연 흑요석 명상 미러',
      zh: '墨西哥天然黑曜石手工拋光靜心鏡',
      vi: 'Gương Đá Hắc Diện Thạch Mexico Thủ Công',
      hi: 'मैक्सिकन पॉलिश ब्लैक ऑब्सिडियन दर्पण',
      es: 'Espejo de Obsidiana Negra de Jalisco',
      en: 'Polished Jalisco Black Obsidian Mirror',
    },
    provenance: 'Jalisco, Mexico · Volcanic Glass Disc',
    partnerName: 'Atelier Lithos',
    affiliateUrl: `${PARTNER_BASE}/jalisco-black-obsidian-mirror?ref=karmakura&utm_source=karmakura&utm_medium=curated_drop&utm_campaign=crystal_atelier`,
    accentHex: '#94A3B8',
  },
  moonstone: {
    crystalId: 'moonstone',
    slug: 'sri-lanka-rainbow-moonstone-palm',
    specimenTitle: {
      th: 'มูนสโตนประกายรุ้งจากศรีลังกา',
      ja: 'スリランカ産レインボームーンストーン',
      ko: '스리랑카산 천연 레인보우 문스톤',
      zh: '斯里蘭卡藍光月光石典藏原礦',
      vi: 'Đá Mặt Trăng Ánh Cầu Vồng Sri Lanka',
      hi: 'श्रीलंकाई इंद्रधनुषी मूनस्टोन रत्न',
      es: 'Piedra Lunar Arcoíris de Sri Lanka',
      en: 'Sri Lankan Adularescent Moonstone Specimen',
    },
    provenance: 'Sri Lanka · Blue Sheen Feldspar',
    partnerName: 'Kuro & Stone',
    affiliateUrl: `${PARTNER_BASE}/sri-lanka-rainbow-moonstone-palm?ref=karmakura&utm_source=karmakura&utm_medium=curated_drop&utm_campaign=crystal_atelier`,
    accentHex: '#BAE6FD',
  },
  'tigers-eye': {
    crystalId: 'tigers-eye',
    slug: 'south-african-golden-tigers-eye-obelisk',
    specimenTitle: {
      th: 'แท่งโอเบลิสก์ไทเกอร์อายสีทองจากแอฟริกาใต้',
      ja: '南アフリカ産ゴールデンタイガーアイ柱',
      ko: '남아공산 골든 호안석 오벨리스크',
      zh: '南非金虎眼石幾何方尖碑擺件',
      vi: 'Trụ Đá Mắt Hổ Vàng Nam Phi',
      hi: 'दक्षिण अफ़्रीकी गोल्डन टाइगर आई ओबिलिस्क',
      es: 'Obelisco de Ojo de Tigre Dorado Sudafricano',
      en: 'South African Golden Tiger’s Eye Obelisk',
    },
    provenance: 'Northern Cape · Chatoyant Desk Sculpture',
    partnerName: 'Maison Minérale',
    affiliateUrl: `${PARTNER_BASE}/south-african-golden-tigers-eye-obelisk?ref=karmakura&utm_source=karmakura&utm_medium=curated_drop&utm_campaign=crystal_atelier`,
    accentHex: '#D97706',
  },
  'lapis-lazuli': {
    crystalId: 'lapis-lazuli',
    slug: 'badakhshan-lapis-lazuli-pyrite-tablet',
    specimenTitle: {
      th: 'ลาพิสลาซูลีเกล็ดทองแท้จากบาดัคชาน',
      ja: 'バダフシャーン産ラピスラズリ原石タブレット',
      ko: '바다흐샨산 천연 라피스 라줄리 원석',
      zh: '巴達赫尚帝王青金石灑金原礦板',
      vi: 'Phiến Đá Thanh Kim Thạch Badakhshan',
      hi: 'बदख्शां शाही लाजवर्द स्वर्ण-कण शिला',
      es: 'Tableta de Lapislázuli Real con Pirita',
      en: 'Badakhshan Royal Lapis Lazuli & Pyrite Tablet',
    },
    provenance: 'Badakhshan · Ultramarine & Gold Pyrite',
    partnerName: 'Atelier Lithos',
    affiliateUrl: `${PARTNER_BASE}/badakhshan-lapis-lazuli-pyrite-tablet?ref=karmakura&utm_source=karmakura&utm_medium=curated_drop&utm_campaign=crystal_atelier`,
    accentHex: '#60A5FA',
  },
};

const WISDOM_TRADITION_TO_CRYSTAL: Record<SacredTraditionId, string> = {
  monk: 'jadeite',
  rabbi: 'lapis-lazuli',
  priest: 'amethyst',
  hindu: 'citrine',
  tao: 'obsidian',
  shinto: 'moonstone',
  oracle: 'tigers-eye',
  imam: 'rose-quartz',
};

export function getMineralDropForCrystal(crystalId: string): CuratedMineralDrop {
  return CURATED_MINERAL_DROPS[crystalId] || CURATED_MINERAL_DROPS.amethyst;
}

export function getMineralDropForWisdomTradition(
  tradition: SacredTraditionId
): CuratedMineralDrop {
  const crystalId = WISDOM_TRADITION_TO_CRYSTAL[tradition] || 'lapis-lazuli';
  return getMineralDropForCrystal(crystalId);
}
