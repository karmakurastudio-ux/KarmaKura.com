import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Language } from '../types';
import { MYSTIC_GLOSSARY, MysticTermId } from '../data/mysticGlossary';

interface MysticTermProps {
  termId: MysticTermId;
  lang: Language;
  children?: React.ReactNode;
  className?: string;
}

/**
 * Interactive mystical glossary cue: hovering, focusing, or tapping reveals
 * a rich, high-contrast midnight-and-gold explanation card in the active language.
 */
export const MysticTerm: React.FC<MysticTermProps> = ({
  termId,
  lang,
  children,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const entry = MYSTIC_GLOSSARY[termId];
  if (!entry) return <>{children}</>;

  return (
    <span
      className={`relative inline-flex items-center gap-1 align-baseline ${className}`}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        className="inline-flex items-center gap-1 border-b border-dotted border-[#8A6D3B]/75 dark:border-[#E8C987]/80 text-inherit hover:text-[#7B5D22] dark:hover:text-[#F5DC9C] transition-all duration-200 hover:scale-[1.03] cursor-help text-left font-semibold"
      >
        <span>{children ?? entry.title[lang]}</span>
        <Sparkles className="w-3 h-3 text-[#B68D40] dark:text-[#E8C987] shrink-0 opacity-85" />
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute z-50 left-1/2 -translate-x-1/2 bottom-full mb-2.5 w-64 sm:w-72 p-3.5 rounded-xl bg-[#0D101B] text-[#FAF6EE] border border-[#D4AF6A]/65 shadow-[0_14px_38px_rgba(0,0,0,0.55)] pointer-events-none text-left block portal-stage-enter"
        >
          <span className="block text-[11px] font-bold tracking-wide text-[#F3D895] mb-1">
            ✦ {entry.title[lang]}
          </span>
          <span className="block text-xs font-medium leading-relaxed text-[#EBE4D6]">
            {entry.explanation[lang]}
          </span>
          <span
            aria-hidden="true"
            className="absolute left-1/2 -translate-x-1/2 top-full w-2.5 h-2.5 -mt-1.5 rotate-45 bg-[#0D101B] border-r border-b border-[#D4AF6A]/65"
          />
        </span>
      )}
    </span>
  );
};
