import React from 'react';
import { Bookmark, Check, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { UI_COPY } from '../lib/i18n';

interface ReadingActionsBarProps {
  lang: Language;
  isSpeaking?: boolean;
  isSaved: boolean;
  isDeepUnlocked: boolean;
  deepPasses: number;
  onToggleSpeak?: () => void;
  onSave: () => void;
  onUnlockDeep: () => void;
  onOpenPasses: () => void;
}

export const ReadingActionsBar: React.FC<ReadingActionsBarProps> = ({
  lang,
  isSpeaking,
  isSaved,
  isDeepUnlocked,
  deepPasses,
  onToggleSpeak,
  onSave,
  onUnlockDeep,
  onOpenPasses,
}) => {
  void isSpeaking;
  void onToggleSpeak;
  const copy = UI_COPY[lang];

  return (
    <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-black/10 dark:border-white/10">
      <button
        type="button"
        onClick={onSave}
        disabled={isSaved}
        className={`inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-medium rounded-xl border transition-colors whitespace-normal leading-snug text-left min-h-[42px] ${
          isSaved
            ? 'border-black/10 dark:border-white/10 text-[#8C877C] cursor-default'
            : 'border-black/12 dark:border-white/14 text-[#181A22] dark:text-[#F2EDE2] hover:border-[#D4AF6A]/60'
        }`}
      >
        {isSaved ? <Check className="w-4 h-4 text-[#D4AF6A] shrink-0" /> : <Bookmark className="w-4 h-4 shrink-0" />}
        <span>{isSaved ? copy.saved : copy.saveReading}</span>
      </button>

      {!isDeepUnlocked && (
        <button
          type="button"
          onClick={deepPasses > 0 ? onUnlockDeep : onOpenPasses}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-[13px] font-semibold rounded-xl border border-[#D4AF6A]/45 text-[#8A6D3B] dark:text-[#E8C987] hover:bg-[#D4AF6A]/12 transition-colors whitespace-normal leading-snug text-left min-h-[42px]"
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>
            {copy.deepInsightBtn} ({deepPasses})
          </span>
        </button>
      )}
    </div>
  );
};

