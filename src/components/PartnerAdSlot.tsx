import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Language, PortalId } from '../types';
import { t, UI_COPY } from '../lib/i18n';

interface PartnerItem {
  portal: PortalId | 'all';
  title: Record<Language, string>;
  note: Record<Language, string>;
  href: string;
  tag: string;
}

const AFFILIATE_CURATION: PartnerItem[] = [
  {
    portal: 'tarot',
    title: {
      th: 'ชุดไพ่ Rider-Waite-Smith ฉบับคลาสสิกและคู่มือ',
      ja: 'ライダー・ウェイト版タロット公式デッキ＆解説書',
      ko: '라이더-웨이트 스미스 클래식 타로 덱 & 가이드',
      zh: '經典偉特塔羅牌組（亞麻紋典藏版＋解牌指南）',
      vi: 'Bộ Bài Tarot Rider-Waite-Smith Cổ Điển & Sách Giải Nghĩa',
      hi: 'क्लासिक राइडर-वेट-स्मिथ टैरो डेक और मार्गदर्शन पुस्तिका',
      es: 'Baraja Clásica de Tarot Rider-Waite-Smith y Guía',
      en: 'Classic Rider-Waite-Smith Tarot Deck & Linen Wrap',
    },
    note: {
      th: 'อุปกรณ์แท้สำหรับฝึกเปิดไพ่ด้วยตนเองที่บ้าน',
      ja: '自宅での本格リーディングに最適な定番セット',
      ko: '집에서도 정통 리딩을 연습할 수 있는 입문·소장용 덱',
      zh: '適合每日自占與收藏的經典亞麻壓紋塔羅牌組。',
      vi: 'Bộ bài chuẩn truyền thống giúp bạn tự rút bài và chiêm nghiệm mỗi ngày.',
      hi: 'घर पर प्रतिदिन प्रामाणिक टैरो पठन अभ्यास के लिए श्रेष्ठ सेट।',
      es: 'Mazo clásico en acabado lino ideal para practicar lecturas diarias.',
      en: 'Archival linen-finish tarot deck for daily study.',
    },
    href: 'https://karmakura.com/partners/tarot-deck?ref=karmakura',
    tag: 'Tarot Keepsake',
  },
  {
    portal: 'crystal',
    title: {
      th: 'ชุดหินธรรมชาติแท้ อเมทิสต์ โรสควอตซ์ และหยก',
      ja: '天然パワーストーン5種セット（アメジスト・翡翠ほか）',
      ko: '천연 원석 5종 세트 (자수정 · 로즈쿼츠 · 비취)',
      zh: '天然開運水晶原礦組（紫水晶・粉晶・翡翠）',
      vi: 'Bộ Đá Phong Thủy Tự Nhiên (Thạch Anh Tím, Hồng & Ngọc Bích)',
      hi: 'प्राकृतिक रत्न और क्रिस्टल सेट (जमुनिया, रोज़ क्वार्ट्ज़ और जेड)',
      es: 'Set de Cristales Naturales (Amatista, Cuarzo Rosa y Jade)',
      en: 'Ethical Natural Crystal Kit (Amethyst, Jade & Quartz)',
    },
    note: {
      th: 'คัดแร่ธรรมชาติไม่ย้อมสี เหมาะกับแท่นสมาธิและพกพา',
      ja: '無着色の天然鉱物を厳選した瞑想・お守りセット',
      ko: '무염색 천연 원석으로 구성된 명상 및 공간 정화 키트',
      zh: '嚴選無染色天然原礦，適合靜心冥想、辦公招財與日常隨身護持。',
      vi: 'Đá tự nhiên không nhuộm màu, thích hợp đặt bàn làm việc và thiền định.',
      hi: 'बिना रंगे हुए शुद्ध प्राकृतिक क्रिस्टल, ध्यान और शांति के लिए उपयुक्त।',
      es: 'Minerales naturales sin teñir seleccionados para calma y enfoque.',
      en: 'Unheated mineral stones curated for calm focus.',
    },
    href: 'https://karmakura.com/partners/crystal-kit?ref=karmakura',
    tag: 'Crystal Gift',
  },
  {
    portal: 'all',
    title: {
      th: 'สมุดบันทึกความฝันและปฏิทินจันทรคติ 2026',
      ja: '夢日記ノート＆東洋暦・月の満ち欠け手帳',
      ko: '꿈 기록 저널 & 동양 음력·달의 위상 다이어리',
      zh: '夢境紀錄手札＆農曆月相開運手帳 2026',
      vi: 'Sổ Ghi Chép Giấc Mơ & Lịch Tuần Trăng 2026',
      hi: 'स्वप्न डायरी और पंचांग चंद्र-कला जर्नल 2026',
      es: 'Diario de Sueños y Calendario Lunar 2026',
      en: 'Lunar Phase & Dream Journal (Mulberry Paper)',
    },
    note: {
      th: 'จดบันทึกความฝันและเลขมงคลเพื่อย้อนดูสถิติส่วนตัว',
      ja: '夢のモチーフや幸運日を書き留める上質紙ノート',
      ko: '꿈 상징과 행운의 흐름을 차곡차곡 기록하는 저널',
      zh: '溫潤米白道林紙，輕鬆記錄夢兆、流日運勢與幸運數字。',
      vi: 'Giấy kem êm mắt giúp lưu lại điềm báo giấc mơ và ngày cát lành.',
      hi: 'सपनों के संकेत और शुभ तिथियाँ सहेजने के लिए प्रीमियम डायरी।',
      es: 'Papel crema suave para anotar sueños, ciclos lunares y reflexiones.',
      en: 'Archival cream paper journal for dreams and reflections.',
    },
    href: 'https://karmakura.com/partners/dream-journal?ref=karmakura',
    tag: 'Sanctuary Journal',
  },
];

export const PartnerAdSlot: React.FC<{ lang: Language; portal: PortalId }> = ({ lang, portal }) => {
  const copy = UI_COPY[lang];
  const featured =
    AFFILIATE_CURATION.find((item) => item.portal === portal) || AFFILIATE_CURATION[2];

  return (
    <aside
      aria-label="Partner and AdSense placement"
      data-ad-client="ca-pub-karmakura-ready"
      data-ad-slot={`karmakura-${portal}-horizontal`}
      className="mt-12 border-t border-stone-200 dark:border-stone-800 pt-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-6 rounded-xl bg-[#EFECE5]/70 dark:bg-[#191816] border border-stone-200/80 dark:border-stone-800">
        <div className="space-y-1.5 max-w-2xl">
          <div className="text-xs tracking-wide text-stone-500 dark:text-stone-400">
            <span>{copy.partnerLabel}</span>
            <span aria-hidden="true"> · </span>
            <span>{featured.tag}</span>
          </div>
          <h3 className="text-lg font-display font-semibold text-stone-900 dark:text-stone-100">
            {featured.title[lang]}
          </h3>
          <p className="text-sm text-stone-600 dark:text-stone-400">{featured.note[lang]}</p>
        </div>
        <a
          href={featured.href}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-white dark:hover:bg-stone-800 transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
        >
          <span>
            {t(lang, {
              th: 'ดูรายละเอียดพันธมิตร',
              ja: '詳細を見る',
              ko: '추천 보기',
              zh: '查看精選推薦',
              vi: 'Xem Gợi Ý',
              hi: 'चयनित वस्तु देखें',
              es: 'Ver Artículo',
              en: 'View Curated Item',
            })}
          </span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </aside>
  );
};
