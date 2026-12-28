import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Check,
  Copy,
  Crown,
  Gem,
  Sparkles,
  X,
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { t } from '../lib/i18n';
import { computeDobAstrology } from '../lib/astrology';

export type ConciergeOfferingId = 'natal_book' | 'live_reading' | 'engraved_artifact';

interface PrivateSanctuaryModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
  profile: UserProfile;
}

const CONCIERGE_REQUESTS_KEY = 'karmakura_private_sanctuary_inquiries_v1';

interface ConciergeOffering {
  id: ConciergeOfferingId;
  icon: React.ReactNode;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  detail: Record<Language, string>;
  cadence: string;
}

const OFFERINGS: ConciergeOffering[] = [
  {
    id: 'natal_book',
    icon: <BookOpen className="w-4 h-4 text-[#C9A25E]" />,
    title: {
      th: 'หนังสือแผนที่ดวงชะตาเย็บกี่ฉบับส่วนตัว',
      ja: '特装・個人出生チャート書籍（手製本）',
      ko: '맞춤형 수제 출생 차트 단행본',
      zh: '手工精裝個人本命星盤典籍',
      vi: 'Sách Bản Đồ Sao Cá Nhân Đóng Bìa Thủ Công',
      hi: 'कस्टम हैंड-बाउंड जन्म कुंडली ग्रंथ',
      es: 'Libro Impreso de Carta Natal a Medida',
      en: 'Bespoke Bound Natal Chart Book',
    },
    subtitle: {
      th: 'เย็บเล่มผ้าลินินและปั๊มทองคำ 120+ หน้า เรียบเรียงด้วยมือโดยนักโหราศาสตร์',
      ja: '亜麻布装丁・箔押し仕上げ。専任占星術師による手作業の個別編纂',
      ko: '리넨 양장·금박 각인, 전담 점성가의 수작업 개별 편찬',
      zh: '亞麻布精裝燙金，由占星學者逐頁手工撰寫與星曆繪製',
      vi: 'Bìa vải lanh ép kim vàng, biên soạn thủ công hoàn toàn bởi chiêm tinh gia',
      hi: 'लिनन व स्वर्ण-अक्षर जिल्दसाज़ी, ज्योतिष विद्वान द्वारा व्यक्तिगत संकलन',
      es: 'Encuadernación en lino con pan de oro, redactado a mano por astrólogos',
      en: 'Linen-bound gold-foil monograph typeset individually by a human astrologer',
    },
    detail: {
      th: 'ครอบคลุมดาวกำเนิด ดาวจรรายสิบปี เลขรหัสชีวิต และภาพวาดโคเด็กซ์เฉพาะบุคคล พร้อมกล่องเก็บเอกสาร',
      ja: '出生天体・10年トランジット・数秘・個別コデックス図版を収めた保存版モノグラフ。',
      ko: '출생 천체, 10년 트랜짓, 수비학, 맞춤 코덱스 도판을 담은 소장용 모노그래프입니다.',
      zh: '收錄本命行星相位、十年行運、生命靈數與專屬文藝復興星圖插畫，附典藏書匣。',
      vi: 'Gồm toàn đồ hành tinh, vận trình 10 năm, thần số học và minh họa Codex độc bản.',
      hi: 'जन्म ग्रह-स्थिति, दशकीय गोचर, अंकशास्त्र और व्यक्तिगत कोडेक्स चित्रों का संग्रह।',
      es: 'Incluye efemérides natales, tránsitos de 10 años, numerología y láminas Codex en caja de archivo.',
      en: 'Covers full natal ephemeris, 10-year transits, numerology, and custom Codex plates in an archival slipcase.',
    },
    cadence: '4–6 weeks · Hand-numbered',
  },
  {
    id: 'live_reading',
    icon: <Sparkles className="w-4 h-4 text-[#C9A25E]" />,
    title: {
      th: 'การปรึกษาแบบส่วนตัวตัวต่อตัว',
      ja: 'プライベート個別対面リーディング',
      ko: '프라이빗 1:1 라이브 리딩',
      zh: '私密一對一真人深度諮詢',
      vi: 'Phiên Đọc Riêng Tư Trực Tiếp 1-1',
      hi: 'निजी एक-पर-एक लाइव रीडिंग सत्र',
      es: 'Lectura Privada en Vivo 1 a 1',
      en: 'Private Live Reading Session',
    },
    subtitle: {
      th: 'สนทนาอย่างสงบ 75 นาทีกับผู้เชี่ยวชาญโหราศาสตร์และทาโรต์ตัวจริง (ไม่ใช่อัตโนมัติ)',
      ja: '専属の占星術・タロット研究家との75分間プライベートセッション（完全非自動）',
      ko: '전담 점성가·타로 학자와의 75분 비공개 대면 세션 (완전 수동)',
      zh: '與資深真人占星師／塔羅學者進行 75 分鐘私密對談與書面紀要',
      vi: '75 phút trò chuyện kín đáo cùng chuyên gia chiêm tinh & tarot thực thụ',
      hi: 'अनुभवी ज्योतिषी एवं टैरो विद्वान के साथ 75 मिनट का गोपनीय सत्र',
      es: 'Sesión privada de 75 minutos con un astrólogo o estudioso del tarot (sin automatización)',
      en: 'Unhurried 75-minute private consultation with a senior astrologer or tarot scholar',
    },
    detail: {
      th: 'รับสรุปบทสนทนาและแผนจังหวะเวลาส่วนตัวในรูปแบบเอกสารหลังจบการสนทนา ดูแลความลับสูงสุด',
      ja: 'セッション後に要点と今後1年の転機をまとめた個人ドシエをお届けします。完全守秘。',
      ko: '세션 후 핵심 통찰과 향후 1년 흐름을 정리한 비공개 요약본을 전달드립니다.',
      zh: '會後附上專屬年度時序手札，全程採最高隱私保密規格。',
      vi: 'Nhận bản tóm tắt riêng tư cùng lịch nhịp 12 tháng sau buổi gặp mặt.',
      hi: 'सत्र के बाद व्यक्तिगत लिखित सारांश एवं वार्षिक काल-चक्र विवरण प्रदान किया जाता है।',
      es: 'Incluye un dossier escrito confidencial con los ciclos clave de los próximos 12 meses.',
      en: 'Includes a confidential written synthesis dossier of key dates and reflections for the year ahead.',
    },
    cadence: 'By private appointment · Strictly NDA',
  },
  {
    id: 'engraved_artifact',
    icon: <Gem className="w-4 h-4 text-[#C9A25E]" />,
    title: {
      th: 'สั่งทำแร่ธรรมชาติและเครื่องรางแกะสลักเฉพาะบุคคล',
      ja: '天然鉱石・誕生星座刻印タリスマンの特注製作',
      ko: '맞춤 각인 천연 원석 · 탈리스만 커미션',
      zh: '天然原礦與星圖雕刻護符私人訂製',
      vi: 'Chế Tác Khoáng Thạch & Bùa Hộ Mệnh Khắc Riêng',
      hi: 'व्यक्तिगत उत्कीर्ण क्रिस्टल व तावीज़ निर्माण',
      es: 'Comisión de Mineral o Talismán Grabado',
      en: 'Engraved Crystal & Talisman Commission',
    },
    subtitle: {
      th: 'คัดแร่ธรรมชาติระดับพิพิธภัณฑ์และแกะสลักสัญลักษณ์ดวงเกิดโดยช่างฝีมือพันธมิตร',
      ja: '提携アトリエの職人が原石を選定し、出生星座・象徴を一点ずつ手彫り製作',
      ko: '파트너 장인이 엄선한 원석·금속에 출생 별자리와 인장을 수공 각인',
      zh: '由合作工坊匠人嚴選原礦或純銀鍍金印章，手工雕刻個人本命星象符號',
      vi: 'Nghệ nhân đối tác tuyển chọn khoáng thạch tự nhiên và chạm khắc chòm sao bản mệnh',
      hi: 'कारीगर साझेदारों द्वारा चयनित प्राकृतिक रत्न पर आपकी जन्म-राशि का हस्त-उत्कीर्णन',
      es: 'Minerales curados o talismanes grabados con tu constelación natal vía talleres aliados',
      en: 'Individually sourced natural mineral or engraved natal-constellation talisman via artisan fulfillment',
    },
    detail: {
      th: 'จัดส่งพร้อมใบรับรองแหล่งกำเนิดแร่และกล่องไม้สำหรับตั้งวางในห้องทำงานหรือห้องพักผ่อน',
      ja: '産地証明と特製木箱に収め、世界各国へ保険付きでお届けします。',
      ko: '원산지 보증서 및 전용 원목 케이스와 함께 전 세계 안전 배송됩니다.',
      zh: '隨附原礦產地證明與胡桃木收藏盒，全球保險專遞。',
      vi: 'Đi kèm giấy chứng nhận nguồn gốc khoáng thạch và hộp gỗ thủ công cao cấp.',
      hi: 'खनिज प्रामाणिकता पत्र एवं विशेष काष्ठ पेटी के साथ सुरक्षित वितरण।',
      es: 'Entregado en estuche de nogal con certificado de procedencia mineral y envío asegurado.',
      en: 'Delivered worldwide with mineral provenance documentation in a walnut presentation box.',
    },
    cadence: 'Partner Atelier Fulfillment · Insured courier',
  },
];

export const PrivateSanctuaryModal: React.FC<PrivateSanctuaryModalProps> = ({
  open,
  onClose,
  lang,
  profile,
}) => {
  const [selectedOffering, setSelectedOffering] = useState<ConciergeOfferingId>('natal_book');
  const [contactEmail, setContactEmail] = useState(profile.email || '');
  const [notes, setNotes] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);

  const astro = useMemo(() => computeDobAstrology(profile.dob), [profile.dob]);

  useEffect(() => {
    if (!open) return;
    if (profile.email) setContactEmail(profile.email);
    setSubmittedRef(null);
    setCopiedBrief(false);
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose, profile.email]);

  if (!open) return null;

  const activeOffering =
    OFFERINGS.find((o) => o.id === selectedOffering) || OFFERINGS[0];

  const buildBriefText = (refCode: string) =>
    [
      `Private Sanctuary Inquiry · Ref ${refCode}`,
      `Commission: ${activeOffering.title.en}`,
      `Client: ${(profile.nickname || profile.name || 'Private Client').trim()}`,
      contactEmail.trim() ? `Reply To: ${contactEmail.trim()}` : '',
      astro
        ? `Natal Reference: ${profile.dob} (${astro.westernSign.name.en} · ${astro.asianZodiac.name.en} · Life Path #${astro.lifePathNumber})`
        : '',
      notes.trim() ? `Notes: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

  const handleSubmitInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    const refCode = `PS-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    try {
      const existingRaw = window.localStorage.getItem(CONCIERGE_REQUESTS_KEY);
      const list = existingRaw ? (JSON.parse(existingRaw) as Array<Record<string, string>>) : [];
      list.unshift({
        refCode,
        offering: selectedOffering,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      window.localStorage.setItem(CONCIERGE_REQUESTS_KEY, JSON.stringify(list.slice(0, 10)));
    } catch {
      // ignore local storage failures
    }
    setSubmittedRef(refCode);
  };

  const handleOpenMailDispatch = () => {
    const refCode = submittedRef || `PS-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const subject = encodeURIComponent(`Private Sanctuary Commission — ${activeOffering.title.en} (${refCode})`);
    const body = encodeURIComponent(buildBriefText(refCode));
    const link = document.createElement('a');
    link.href = `mailto:concierge@karmakura.com?subject=${subject}&body=${body}`;
    link.click();
  };

  const handleCopyBrief = async () => {
    const refCode = submittedRef || 'DRAFT';
    try {
      await navigator.clipboard.writeText(buildBriefText(refCode));
      setCopiedBrief(true);
      window.setTimeout(() => setCopiedBrief(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div
      className="fixed inset-0 z-[96] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#060504]/84 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Private Sanctuary Bespoke Concierge"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-2xl max-h-[90dvh] flex flex-col rounded-t-2xl sm:rounded-2xl bg-[#120F0C]/96 backdrop-blur-2xl border border-[#C9A25E]/30 ring-1 ring-inset ring-white/[0.05] text-[#F3ECE0] shadow-[0_32px_90px_rgba(0,0,0,0.9)] overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#C9A25E]/15 flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10.5px] tracking-[0.18em] uppercase text-[#C9A25E]">
              <Crown className="w-3.5 h-3.5" />
              <span>Private Sanctuary</span>
            </div>
            <h2 className="font-display text-xl font-semibold text-[#F8F1E3] mt-0.5">
              {t(lang, {
                th: 'งานสั่งทำพิเศษและผู้ดูแลส่วนตัว',
                ja: 'プライベート・サンクチュアリ（特注コンシェルジュ）',
                ko: '프라이빗 생츄어리 · 비스포크 컨시어지',
                zh: '私密聖殿 · 專屬訂製與私人禮賓',
                vi: 'Private Sanctuary · Chế Tác & Tư Vấn Riêng',
                hi: 'प्राइवेट सैंक्चुअरी · विशेष व्यक्तिगत सेवा',
                es: 'Santuario Privado · Comisiones a Medida',
                en: 'Bespoke Commissions & Private Concierge',
              })}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Private Sanctuary"
            className="p-2 rounded-xl text-[#B5A796] hover:text-[#F5E3BC] hover:bg-white/[0.08] min-h-[40px] min-w-[40px] inline-flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5 chamber-scrollbar">
          <p className="text-xs sm:text-[13px] leading-relaxed text-[#C9BEB0]">
            {t(lang, {
              th: 'บริการสั่งทำเฉพาะบุคคลโดยทีมงานและช่างฝีมือตัวจริงทั้งหมด ไม่มีระบบอัตโนมัติ รับจำนวนจำกัดในแต่ละฤดูกาล',
              ja: '完全非自動・少人数制で承る特注アーカイブおよびプライベートセッションのご案内です。',
              ko: '자동화 없이 전담 학자와 파트너 장인이 계절별 소수 인원에게만 제공하는 비스포크 서비스입니다.',
              zh: '專為追求手工典藏與私密深度對話的賓客而設，全由真人學者與合作工坊承製，每季限量接單。',
              vi: 'Dành riêng cho những tác phẩm chế tác thủ công và buổi đọc trực tiếp hoàn toàn không tự động hóa.',
              hi: 'यह सेवा पूर्णतः मानवीय विशेषज्ञों व कारीगरों द्वारा सीमित संख्या में व्यक्तिगत रूप से प्रदान की जाती है।',
              es: 'Ofrecimientos completamente artesanales y no automatizados, realizados bajo solicitud privada en cupos limitados por temporada.',
              en: 'Non-automated, bespoke commissions prepared by human scholars and partner ateliers in limited seasonal editions. Inquiries are handled discreetly by correspondence.',
            })}
          </p>

          {/* 3 Bespoke Offerings */}
          <div className="space-y-2.5">
            {OFFERINGS.map((offering) => {
              const active = selectedOffering === offering.id;
              return (
                <button
                  key={offering.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedOffering(offering.id);
                    setSubmittedRef(null);
                  }}
                  className={`w-full p-4 rounded-xl border text-left transition-colors space-y-1.5 ${
                    active
                      ? 'border-[#C9A25E]/60 bg-[#C9A25E]/[0.11]'
                      : 'border-white/[0.09] bg-[#181410]/75 hover:border-[#C9A25E]/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex items-center gap-2 min-w-0">
                      <span className="shrink-0">{offering.icon}</span>
                      <span className="font-display text-[15px] font-semibold text-[#F7F0E2]">
                        {offering.title[lang]}
                      </span>
                    </div>
                    <span className="text-[10.5px] font-mono-tabular text-[#C9A25E]/80 whitespace-nowrap shrink-0 pt-0.5">
                      {offering.cadence}
                    </span>
                  </div>
                  <p className="text-xs text-[#DDD2C3] leading-relaxed">
                    {offering.subtitle[lang]}
                  </p>
                  {active && (
                    <p className="text-[11.5px] text-[#B5A796] leading-relaxed pt-1 border-t border-[#C9A25E]/15">
                      {offering.detail[lang]}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Discreet Concierge Request Form */}
          {!submittedRef ? (
            <form
              onSubmit={handleSubmitInquiry}
              className="p-4 rounded-xl border border-[#C9A25E]/20 bg-[#181410]/85 space-y-3"
            >
              <div className="text-xs font-semibold text-[#EAD5A7]">
                {t(lang, {
                  th: 'ฝากข้อความถึงผู้ดูแลส่วนตัว (Private Concierge)',
                  ja: 'コンシェルジュへのお問い合わせ',
                  ko: '프라이빗 컨시어지 문의 남기기',
                  zh: '預約私人禮賓洽詢',
                  vi: 'Gửi yêu cầu tới bộ phận tiếp đón riêng',
                  hi: 'निजी कंसीयर्ज से संपर्क करें',
                  es: 'Solicitar correspondencia privada',
                  en: 'Request Private Correspondence',
                })}
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#B5A796]">
                  {t(lang, {
                    th: 'อีเมลสำหรับติดต่อกลับ',
                    ja: 'ご連絡先メールアドレス',
                    ko: '회신받을 이메일',
                    zh: '聯繫電子信箱',
                    vi: 'Email liên hệ',
                    hi: 'संपर्क ईमेल',
                    es: 'Correo electrónico de contacto',
                    en: 'Preferred email',
                  })}
                </span>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full px-3 py-2 rounded-lg border border-[#C9A25E]/20 bg-[#110E0B] text-xs text-[#F3ECE0] placeholder:text-[#7E7266] focus:outline-none focus:border-[#C9A25E]/60"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-[11px] text-[#B5A796]">
                  {t(lang, {
                    th: 'รายละเอียดที่ต้องการ (เช่น การสลักชื่อ ช่วงเวลา หรือหินที่สนใจ)',
                    ja: 'ご要望メモ（刻印の希望・ご希望時期・鉱石など）',
                    ko: '희망 사항 (각인 문구, 일정, 선호 원석 등)',
                    zh: '訂製需求備註（例如：刻字、贈禮日期、偏好礦石）',
                    vi: 'Ghi chú yêu cầu (khắc tên, thời gian, loại đá mong muốn)',
                    hi: 'विशेष विवरण (उत्कीर्णन, समय या पसंदीदा रत्न)',
                    es: 'Notas de comisión (grabado, fechas o preferencias)',
                    en: 'Commission notes (engraving, timing, or preferences)',
                  })}
                </span>
                <textarea
                  rows={2}
                  maxLength={400}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t(lang, {
                    th: 'ระบุความต้องการของคุณอย่างอิสระ...',
                    ja: 'ご希望をお聞かせください…',
                    ko: '원하시는 방향을 편하게 적어 주세요…',
                    zh: '歡迎簡述您的想法或贈禮對象…',
                    vi: 'Chia sẻ ngắn gọn mong muốn của bạn…',
                    hi: 'अपनी प्राथमिकताएँ संक्षेप में लिखें…',
                    es: 'Comparte brevemente lo que tienes en mente…',
                    en: 'Share any timing, dedication, or mineral preferences…',
                  })}
                  className="w-full px-3 py-2 rounded-lg border border-[#C9A25E]/20 bg-[#110E0B] text-xs text-[#F3ECE0] placeholder:text-[#7E7266] focus:outline-none focus:border-[#C9A25E]/60 resize-none"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-[#9B8F80]">
                  {t(lang, {
                    th: 'ไม่มีการเรียกเก็บเงินอัตโนมัติ · ตอบกลับภายใน 48 ชม.',
                    ja: '自動課金なし・48時間以内に個別返信いたします。',
                    ko: '자동 결제 없음 · 48시간 내 개별 회신',
                    zh: '無自動扣款，將於 48 小時內由專人回覆。',
                    vi: 'Không thu phí tự động · Phản hồi riêng trong 48 giờ.',
                    hi: 'कोई स्वचालित शुल्क नहीं · 48 घंटे में व्यक्तिगत उत्तर।',
                    es: 'Sin cobros automáticos · Respuesta personal en 48 h.',
                    en: 'No payment collected here · Personal reply within 48 hours.',
                  })}
                </span>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D7B26E] text-[#12100E] text-xs font-bold transition-colors min-h-[38px]"
                >
                  {t(lang, {
                    th: 'บันทึกคำขอส่วนตัว',
                    ja: '相談リクエストを作成',
                    ko: '비공개 문의 등록',
                    zh: '建立私人洽詢',
                    vi: 'Gửi Yêu Cầu Riêng',
                    hi: 'निजी अनुरोध भेजें',
                    es: 'Preparar Solicitud',
                    en: 'Prepare Private Inquiry',
                  })}
                </button>
              </div>
            </form>
          ) : (
            <div className="p-4 rounded-xl border border-[#C9A25E]/40 bg-[#C9A25E]/[0.09] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FFF4DC]">
                  <Check className="w-4 h-4 text-[#C9A25E]" />
                  <span>
                    {t(lang, {
                      th: `บันทึกหมายเลขอ้างอิง ${submittedRef} เรียบร้อย`,
                      ja: `受付番号 ${submittedRef} を記録しました`,
                      ko: `문의 번호 ${submittedRef} 이 준비되었습니다`,
                      zh: `已建立專屬洽詢編號 ${submittedRef}`,
                      vi: `Đã tạo mã yêu cầu ${submittedRef}`,
                      hi: `संदर्भ क्रमांक ${submittedRef} तैयार है`,
                      es: `Referencia privada ${submittedRef} preparada`,
                      en: `Private Dossier ${submittedRef} Ready`,
                    })}
                  </span>
                </div>
                <span className="text-[11px] font-mono-tabular text-[#EAD5A7]">{submittedRef}</span>
              </div>
              <p className="text-xs text-[#D5C9B9] leading-relaxed">
                {t(lang, {
                  th: 'ส่งสรุปนี้ไปยังทีม Private Concierge โดยตรง หรือคัดลอกข้อความเก็บไว้เพื่อติดต่อกลับได้ทุกเมื่อ',
                  ja: '下のボタンから専任コンシェルジュ宛にメール送信するか、控えをコピーして保管できます。',
                  ko: '아래 버튼으로 전담 컨시어지 이메일을 열거나 요약본을 복사해 보관하세요.',
                  zh: '您可直接寄送至私人禮賓信箱，或複製此份需求摘要留存。',
                  vi: 'Gửi trực tiếp tới hộp thư tiếp đón riêng hoặc sao chép bản tóm tắt để lưu giữ.',
                  hi: 'इस विवरण को सीधे हमारे कंसीयर्ज को ईमेल करें या अपनी प्रति कॉपी करें।',
                  es: 'Envía este dossier directamente a nuestro equipo privado o copia el resumen.',
                  en: 'Dispatch your dossier directly to our concierge desk or copy the formatted brief for your records.',
                })}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenMailDispatch}
                  className="px-3.5 py-2 rounded-xl bg-[#C9A25E] hover:bg-[#D7B26E] text-[#12100E] text-xs font-bold inline-flex items-center gap-1.5 transition-colors min-h-[38px]"
                >
                  <span>concierge@karmakura.com</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyBrief()}
                  className="px-3.5 py-2 rounded-xl border border-[#C9A25E]/35 bg-white/[0.04] hover:bg-white/[0.08] text-[#F5E3BC] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors min-h-[38px]"
                >
                  {copiedBrief ? <Check className="w-3.5 h-3.5 text-[#C9A25E]" /> : <Copy className="w-3.5 h-3.5 text-[#C9A25E]" />}
                  <span>{copiedBrief ? 'Copied' : 'Copy Brief'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
