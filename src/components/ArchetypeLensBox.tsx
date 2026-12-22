import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';
import { InlinePlayButton } from './InlinePlayButton';
import {
  buildArchetypeLensInsight,
  EcosystemModuleId,
  loadUnifiedEcosystemProfile,
  requestGlobalPortalNavigation,
  saveModuleReadingToEcosystem,
  subscribeEcosystemProfile,
  UnifiedEcosystemProfile,
} from '../lib/ecosystemProfileStore';

interface ArchetypeLensBoxProps {
  moduleId: Exclude<EcosystemModuleId, 'archetype'>;
  lang: Language;
  readingTitle: string;
  readingSummary: string;
  readingHighlight?: string;
  numbers?: string[];
  /** Use deep observatory contrast when embedded inside MeridianPortal */
  observatoryDark?: boolean;
}

export const ArchetypeLensBox: React.FC<ArchetypeLensBoxProps> = ({
  moduleId,
  lang,
  readingTitle,
  readingSummary,
  readingHighlight,
  numbers,
  observatoryDark = false,
}) => {
  const [ecosystem, setEcosystem] = useState<UnifiedEcosystemProfile>(() =>
    loadUnifiedEcosystemProfile()
  );

  useEffect(() => {
    return subscribeEcosystemProfile(setEcosystem);
  }, []);

  useEffect(() => {
    if (!readingTitle && !readingSummary) return;
    saveModuleReadingToEcosystem({
      moduleId,
      title: readingTitle,
      summary: readingSummary,
      highlight: readingHighlight,
      numbers,
    });
  }, [moduleId, readingTitle, readingSummary, readingHighlight, numbers]);

  const lens = useMemo(() => {
    if (!ecosystem.archetype || !readingTitle) return null;
    return buildArchetypeLensInsight(
      moduleId,
      readingTitle,
      readingHighlight,
      ecosystem.archetype,
      lang
    );
  }, [ecosystem.archetype, moduleId, readingTitle, readingHighlight, lang]);

  if (!ecosystem.archetype || !lens) {
    return null;
  }

  return (
    <aside
      aria-label="Archetype Lens"
      className={`mt-4 rounded-2xl border p-4 sm:p-5 transition-colors ${
        observatoryDark
          ? 'bg-[#120D1B]/90 border-[#D4AF6A]/32 text-[#FAF2E8]'
          : 'bg-[#FAF6EE]/90 dark:bg-[#12162A]/90 border-[#D4AF6A]/35 text-[#1B1916] dark:text-[#F5EFE2]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <Sparkles className="w-4 h-4 text-[#B58938] dark:text-[#E8C987] shrink-0" />
          <span className="text-[11px] font-mono-tabular uppercase tracking-[0.14em] font-semibold text-[#8E6B2B] dark:text-[#D4AF6A] whitespace-normal leading-snug">
            {t(lang, {
              th: 'เลนส์อาร์คีไทป์',
              ja: 'アーキタイプ・レンズ',
              ko: '아키타입 렌즈',
              zh: '原型透鏡',
              vi: 'Lăng Kính Nguyên Mẫu',
              hi: 'आर्केटाइप लेंस',
              es: 'Lente Arquetípica',
              en: 'Archetype Lens',
            })}
          </span>
          <span className="text-xs font-mono-tabular font-bold text-[#6E4FC2] dark:text-[#CBB8FF] whitespace-normal leading-snug">
            · {ecosystem.archetype.code}
          </span>
        </div>

        <button
          type="button"
          onClick={() => requestGlobalPortalNavigation('holistic')}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-normal leading-snug ${
            observatoryDark
              ? 'bg-[#D4AF6A]/18 text-[#F5DFA9] hover:bg-[#D4AF6A]/28'
              : 'bg-[#D4AF6A]/16 text-[#7A591E] dark:text-[#F3DA9E] hover:bg-[#D4AF6A]/26'
          }`}
        >
          <span>
            {t(lang, {
              th: 'รายงานองค์รวม',
              ja: '統合レポート',
              ko: '통합 리포트',
              zh: '綜合報告',
              vi: 'Báo cáo tổng hợp',
              hi: 'समग्र रिपोर्ट',
              es: 'Informe holístico',
              en: 'Holistic Report',
            })}
          </span>
          <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
        </button>
      </div>

      <div className="flow-root">
        <InlinePlayButton
          text={lens.spokenText}
          matchProbe={lens.insight}
          lang={lang}
          observatoryDark={observatoryDark}
        />
        <p
          className={`text-sm leading-relaxed whitespace-normal ${
            observatoryDark
              ? 'text-[#EFE6D8]'
              : 'text-[#2D2A26] dark:text-[#E6DFD1]'
          }`}
        >
          {lens.insight}
        </p>
      </div>
      <p
        className={`mt-2 text-xs leading-relaxed whitespace-normal ${
          observatoryDark
            ? 'text-[#D4AF6A]'
            : 'text-[#7A5D28] dark:text-[#D4AF6A]'
        }`}
      >
        {lens.microAction}
      </p>
    </aside>
  );
};
