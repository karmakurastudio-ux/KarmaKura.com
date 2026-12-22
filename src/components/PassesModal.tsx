import React from 'react';
import { X, Check } from 'lucide-react';
import { Language } from '../types';
import { UI_COPY } from '../lib/i18n';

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={copy.passModalTitle}
    >
      <div className="w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-[#FBF9F5] dark:bg-[#161513] border border-stone-200 dark:border-stone-800 shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200 dark:border-stone-800">
          <div>
            <h2 className="text-xl font-display font-semibold text-stone-900 dark:text-stone-50">
              {copy.passModalTitle}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {copy.deepPassLabel}: <span className="font-mono-tabular font-semibold">{currentPasses}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="p-2 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 min-h-[40px] min-w-[40px] inline-flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-300">
            {copy.passModalDesc}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {PACKS.map((pack) => (
              <div
                key={pack.count}
                className={`p-4 rounded-xl border flex flex-col justify-between gap-4 ${
                  pack.highlighted
                    ? 'border-[#1E3A8A] dark:border-[#C6A052] bg-white dark:bg-[#1E1C1A]'
                    : 'border-stone-200 dark:border-stone-800 bg-white/70 dark:bg-[#191816]'
                }`}
              >
                <div className="space-y-1">
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    {copy[pack.key]}
                  </div>
                  <div className="font-mono-tabular text-2xl font-semibold text-stone-900 dark:text-stone-50">
                    {pack.price[lang]}
                  </div>
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    +{pack.count} {copy.deepPassLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddPasses(pack.count);
                    onClose();
                  }}
                  className={`w-full py-2.5 px-3 text-xs font-medium rounded-lg transition-colors min-h-[40px] ${
                    pack.highlighted
                      ? 'bg-[#1E3A8A] text-white hover:bg-[#172E6E] dark:bg-[#C6A052] dark:text-[#121110]'
                      : 'border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  {copy.addDemoPass}
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 text-xs text-stone-500 dark:text-stone-400 pt-2 border-t border-stone-200 dark:border-stone-800">
            <Check className="w-4 h-4 text-[#14532D] dark:text-[#86B8A8] shrink-0 mt-0.5" />
            <span>{copy.freeFirstNote}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
