import React from 'react';
import { ArrowUpRight, Gem } from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';
import { CuratedMineralDrop } from '../lib/curatedMineralAffiliates';

interface AcquireMineralLinkProps {
  drop: CuratedMineralDrop;
  lang: Language;
  className?: string;
}

/**
 * Single quiet editorial affiliate link rendered beneath Crystals and Sacred Wisdom results.
 * Strictly zero banners, zero blinking buttons, zero pricing clutter.
 */
export const AcquireMineralLink: React.FC<AcquireMineralLinkProps> = ({
  drop,
  lang,
  className = '',
}) => {
  const actionLabel = t(lang, {
    th: 'เก็บสะสมแร่นี้',
    ja: 'この天然石をお迎えする',
    ko: '이 원석 소장하기',
    zh: '典藏此天然原礦',
    vi: 'Sưu tầm khoáng thạch này',
    hi: 'इस रत्न को संग्रह करें',
    es: 'Adquirir este mineral',
    en: 'Acquire this mineral',
  });

  return (
    <div
      className={`pt-3 mt-1 border-t border-[#C9A25E]/15 flex items-center justify-between gap-3 ${className}`}
    >
      <a
        href={drop.affiliateUrl}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="group inline-flex items-center gap-2 text-xs text-[#C5B8A6] hover:text-[#F5E3BC] transition-colors min-h-[36px] min-w-0"
      >
        <Gem
          className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:scale-105"
          style={{ color: drop.accentHex }}
        />
        <span className="font-medium text-[#EAD5A7]/90 group-hover:text-[#FFF3D6] whitespace-nowrap shrink-0">
          {actionLabel}
        </span>
        <span aria-hidden="true" className="text-[#C9A25E]/40 shrink-0">
          ·
        </span>
        <span className="truncate text-[#A99C8B] group-hover:text-[#DDD2C2]">
          {drop.specimenTitle[lang]}
        </span>
        <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[#C9A25E]/70 group-hover:text-[#EAD5A7] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
      </a>
      <span className="hidden sm:inline text-[10.5px] tracking-wide text-[#8E8275] whitespace-nowrap shrink-0">
        {drop.partnerName}
      </span>
    </div>
  );
};
