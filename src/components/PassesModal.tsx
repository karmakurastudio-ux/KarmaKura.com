import React from 'react';
import { Check, Flame, FileText, Globe, Layers, Lock, Sparkles, X } from 'lucide-react';
import { Language } from '../types';
import { t, UI_COPY } from '../lib/i18n';

interface PassesModalProps {
  open: boolean;
  lang: Language;
  currentPasses: number;
  onClose: () => void;
  onAddPasses: (count: number) => void;
}

const PACKS: {
  count: number;
  key: string;
  price: Record<Language, string>;
  highlighted?: boolean;
}[] = [
  {
    count: 1,
    key: 'singlePass',
    price: {
      th: '฿39',
      ja: '¥150',
      ko: '₩1,500',
      zh: 'NT$60',
      vi: '39.000₫',
      hi: '₹99',
      es: '$1.49',
      en: '$1.49',
    },
  },
  {
    count: 5,
    key: 'multiPass',
    price: {
      th: '฿149',
      ja: '¥580',
      ko: '₩5,500',
      zh: 'NT$220',
      vi: '139.000₫',
      hi: '₹349',
      es: '$4.99',
      en: '$4.99',
    },
    highlighted: true,
  },
  {
    count: 15,
    key: 'seasonalPass',
    price: {
      th: '฿349',
      ja: '¥1,380',
      ko: '₩12,900',
      zh: 'NT$520',
      vi: '329.000₫',
      hi: '₹799',
      es: '$10.99',
      en: '$10.99',
    },
  },
];

const INNER_SANCTUM_ADDONS: Array<{
  id: 'svg_poster' | 'deep_research_pdf' | 'live_translation' | 'dream_world';
  cost: number;
  icon: React.ReactNode;
  title: Record<Language, string>;
}> = [
  {
    id: 'svg_poster',
    cost: 2,
    icon: <Layers className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />,
    title: {
      th: 'โปสเตอร์ SVG แบบแยกเลเยอร์แก้ไขได้',
      ja: '編集可能レイヤーSVGポスター',
      ko: '편집 가능한 레이어 SVG 포스터',
      zh: '可編輯分層 SVG 海報',
      vi: 'Poster SVG phân lớp chỉnh sửa được',
      hi: 'संपादन योग्य लेयर्ड SVG पोस्टर',
      es: 'Póster SVG editable por capas',
      en: 'Editable Layered SVG Posters',
    },
  },
  {
    id: 'deep_research_pdf',
    cost: 3,
    icon: <FileText className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />,
    title: {
      th: 'รายงานเจาะลึกฉบับ PDF',
      ja: 'ディープリサーチ PDFレポート',
      ko: '심층 리서치 PDF 리포트',
      zh: '深度研究 PDF 報告',
      vi: 'Báo cáo PDF chuyên sâu',
      hi: 'डीप रिसर्च PDF रिपोर्ट',
      es: 'Informes PDF de investigación profunda',
      en: 'Deep Research PDF Reports',
    },
  },
  {
    id: 'live_translation',
    cost: 2,
    icon: <Globe className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />,
    title: {
      th: 'แปลเสียงพูดสดแบบเรียลไทม์',
      ja: 'リアルタイム音声ライブ翻訳',
      ko: '실시간 음성 라이브 번역',
      zh: '即時語音同步翻譯',
      vi: 'Dịch giọng nói trực tiếp',
      hi: 'रियल-टाइम ऑडियो लाइव अनुवाद',
      es: 'Traducción de audio en tiempo real',
      en: 'Real-Time Audio Live Translation',
    },
  },
  {
    id: 'dream_world',
    cost: 3,
    icon: <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A] shrink-0" />,
    title: {
      th: 'โลกแห่งความฝันแบบโต้ตอบได้',
      ja: '探索できるドリームワールド',
      ko: '플레이 가능한 드림 월드',
      zh: '可探索互動夢境世界',
      vi: 'Thế giới giấc mơ tương tác',
      hi: 'इंटरैक्टिव ड्रीम वर्ल्ड',
      es: 'Mundos de sueños jugables',
      en: 'Playable Dream Worlds',
    },
  },
];

export const PassesModal: React.FC<PassesModalProps> = ({
  open,
  lang,
  currentPasses,
  onClose,
  onAddPasses,
}) => {
  if (!open) return null;
  const copy = UI_COPY[lang];

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/72 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={copy.passModalTitle}
    >
      <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-3xl bg-[#12070A]/94 backdrop-blur-2xl ring-1 ring-inset ring-white/12 shadow-[0_28px_72px_-16px_rgba(0,0,0,0.95),0_0_40px_-14px_rgba(158,11,34,0.45)] text-[#F5ECE6]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
          <div className="space-y-0.5">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#D4AF6A]">
              <Flame className="w-3.5 h-3.5" />
              <span>Inner Sanctum · Candlelight Credits</span>
            </div>
            <h2 className="text-xl font-display font-semibold text-[#F5ECE6]">
              {copy.passModalTitle}
            </h2>
            <p className="text-xs text-[#C8B4BA]">
              {copy.deepPassLabel}:{' '}
              <span className="font-mono-tabular font-semibold text-[#F3DFB6]">{currentPasses}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-2 rounded-full text-[#C8B4BA] hover:text-[#F5ECE6] hover:bg-white/[0.08] ring-1 ring-inset ring-white/[0.08] min-h-[40px] min-w-[40px] inline-flex items-center justify-center transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm leading-relaxed text-[#D8C5CA]">
            {copy.passModalDesc}
          </p>

          {/* Credit-Gated Inner Sanctum Add-Ons */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F3DFB6]">
              {t(lang, {
                th: 'ฟีเจอร์พิเศษในห้องชั้นใน (ใช้เครดิตแสงเทียน)',
                ja: 'インナーサンクタム限定アドオン（キャンドルライトクレジット）',
                ko: '이너 생텀 전용 애드온 (캔들라이트 크레딧)',
                zh: '內殿專屬進階功能（需燭光點數）',
                vi: 'Tiện ích Nội Điện (dùng Tín dụng Ánh Nến)',
                hi: 'इनर सैंक्टम विशेष सुविधाएँ (कैंडललाइट क्रेडिट)',
                es: 'Complementos del Santuario Interior (Créditos)',
                en: 'Inner Sanctum Add-Ons (Candlelight Credits Only)',
              })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {INNER_SANCTUM_ADDONS.map((addon) => {
                const unlocked = currentPasses >= addon.cost;
                return (
                  <div
                    key={addon.id}
                    className="flex items-center justify-between gap-2.5 p-3 rounded-2xl bg-white/[0.03] ring-1 ring-inset ring-white/[0.08]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {addon.icon}
                      <span className="text-xs font-semibold text-[#F5ECE6] leading-snug">
                        {addon.title[lang]}
                      </span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono-tabular font-semibold shrink-0 ${
                        unlocked
                          ? 'bg-[#D4AF6A]/20 text-[#F3DFB6] ring-1 ring-inset ring-[#D4AF6A]/50'
                          : 'bg-white/[0.05] text-[#B8A3A8] ring-1 ring-inset ring-white/10'
                      }`}
                    >
                      {!unlocked && <Lock className="w-2.5 h-2.5" />}
                      <span>{addon.cost}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {PACKS.map((pack) => (
              <div
                key={pack.count}
                className={`p-4 rounded-2xl ring-1 ring-inset flex flex-col justify-between gap-4 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 ${
                  pack.highlighted
                    ? 'ring-[#D4AF6A]/60 bg-[#9E0B22]/22 shadow-[0_14px_34px_-16px_rgba(158,11,34,0.65)]'
                    : 'ring-white/10 bg-white/[0.035]'
                }`}
              >
                <div className="space-y-1">
                  <div className="text-xs text-[#C8B4BA]">{copy[pack.key]}</div>
                  <div className="font-mono-tabular text-2xl font-semibold text-[#F5ECE6]">
                    {pack.price[lang]}
                  </div>
                  <div className="text-xs text-[#F3DFB6]/90">
                    +{pack.count} {copy.deepPassLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddPasses(pack.count);
                    onClose();
                  }}
                  className={`w-full py-2.5 px-3 text-xs font-semibold rounded-xl transition-all duration-200 min-h-[40px] ${
                    pack.highlighted
                      ? 'wax-seal-btn text-[#F5ECE6]'
                      : 'bg-white/[0.06] hover:bg-white/[0.12] ring-1 ring-inset ring-white/12 text-[#F5ECE6]'
                  }`}
                >
                  {copy.addDemoPass}
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 text-xs text-[#C8B4BA] pt-3 border-t border-white/[0.08]">
            <Check className="w-4 h-4 text-[#D4AF6A] shrink-0 mt-0.5" />
            <span>{copy.freeFirstNote}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
