import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, X } from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';
import {
  buildTarotPromptPack,
  formatPromptPackMarkdown,
  TAROT_DECK_ORDER,
  TAROT_DECK_THEMES,
  TarotDeckTheme,
} from '../lib/tarotDeckManifest';

interface TarotPromptPackModalProps {
  open: boolean;
  onClose: () => void;
  activeDeck: TarotDeckTheme;
  lang: Language;
}

export const TarotPromptPackModal: React.FC<TarotPromptPackModalProps> = ({
  open,
  onClose,
  activeDeck,
  lang,
}) => {
  const [scope, setScope] = useState<'active' | 'all'>('all');
  const [format, setFormat] = useState<'json' | 'md'>('json');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const targetDecks = useMemo<TarotDeckTheme[]>(
    () => (scope === 'active' ? [activeDeck] : TAROT_DECK_ORDER),
    [scope, activeDeck]
  );

  const outputText = useMemo(() => {
    if (!open) return '';
    if (format === 'md') {
      return formatPromptPackMarkdown(targetDecks);
    }
    const items = buildTarotPromptPack(targetDecks);
    return JSON.stringify(
      {
        version: 1,
        assetPattern: '/assets/tarot/{deck}/{card-id}.webp',
        totalCardsPerDeck: 78,
        decks: targetDecks.map((d) => ({
          id: d,
          label: TAROT_DECK_THEMES[d].label.en,
          artDirection: TAROT_DECK_THEMES[d].artDirectionSummary,
        })),
        prompts: items,
      },
      null,
      2
    );
  }, [open, format, targetDecks]);

  if (!open) return null;

  const totalPrompts = targetDecks.length * 78;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard fallback ignored cleanly
    }
  };

  const handleDownload = () => {
    const ext = format === 'json' ? 'json' : 'md';
    const mime = format === 'json' ? 'application/json' : 'text/markdown';
    const blob = new Blob([outputText], { type: `${mime};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `karmakura-tarot-prompts-${scope === 'active' ? activeDeck : 'all-decks'}.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tarot Prompt-Pack Export"
      onClick={onClose}
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[86vh] flex flex-col rounded-2xl bg-[#FAF6EE] dark:bg-[#191816] border border-stone-300 dark:border-stone-700 shadow-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileCode2 className="w-4 h-4 text-[#8A6D3B] dark:text-[#E5C878] shrink-0" />
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-display font-semibold text-stone-900 dark:text-stone-50 whitespace-normal leading-snug">
                {t(lang, {
                  th: 'ชุดคำสั่งสร้างภาพไพ่ทาโรต์ (78 ใบ · 3 สำรับ)',
                  ja: 'タロット画像生成プロンプト集（78枚・3デッキ）',
                  ko: '타로 이미지 생성 프롬프트 팩 (78장 · 3덱)',
                  zh: '塔羅牌批次生圖提示詞包（78張・3種牌組）',
                  vi: 'Bộ Prompt Tạo Ảnh Tarot (78 Lá · 3 Bộ Bài)',
                  hi: 'टैरो बैच इमेज प्रॉम्प्ट पैक (78 कार्ड · 3 डेक)',
                  es: 'Pack de Prompts de Tarot (78 Cartas · 3 Mazos)',
                  en: 'Tarot Batch Prompt-Pack Generator (78 Cards)',
                })}
              </h3>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                /assets/tarot/{'{deck}'}/{'{card-id}'}.webp · {totalPrompts} prompts (Major + Minor Arcana)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200/70 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-stone-200 dark:border-stone-800 flex flex-wrap items-center justify-between gap-2.5 bg-white/60 dark:bg-[#141311]">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#EBE6DF] dark:bg-[#23211E]">
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  scope === 'all'
                    ? 'bg-white dark:bg-[#312D29] text-stone-900 dark:text-stone-50 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                All 3 Decks (234)
              </button>
              <button
                type="button"
                onClick={() => setScope('active')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  scope === 'active'
                    ? 'bg-white dark:bg-[#312D29] text-stone-900 dark:text-stone-50 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                {TAROT_DECK_THEMES[activeDeck].label[lang]} (78)
              </button>
            </div>

            <div className="inline-flex items-center p-0.5 rounded-lg bg-[#EBE6DF] dark:bg-[#23211E]">
              <button
                type="button"
                onClick={() => setFormat('json')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  format === 'json'
                    ? 'bg-white dark:bg-[#312D29] text-stone-900 dark:text-stone-50 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                JSON
              </button>
              <button
                type="button"
                onClick={() => setFormat('md')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  format === 'md'
                    ? 'bg-white dark:bg-[#312D29] text-stone-900 dark:text-stone-50 shadow-xs'
                    : 'text-stone-600 dark:text-stone-400'
                }`}
              >
                Markdown
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[36px]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1E3A8A] text-white hover:bg-[#172E6E] dark:bg-[#C6A052] dark:text-[#121110] transition-colors min-h-[36px]"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export .{format}</span>
            </button>
          </div>
        </div>

        <div className="p-4 flex-1 overflow-auto bg-[#141311] text-[#EFE8DA]">
          <pre className="text-xs font-mono leading-relaxed whitespace-pre-wrap break-words">
            {outputText}
          </pre>
        </div>
      </div>
    </div>
  );
};
