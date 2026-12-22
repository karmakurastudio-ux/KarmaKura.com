import React, { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { GenderOption, Language } from '../types';
import { t } from '../lib/i18n';
import { buildLifeChronicle } from '../lib/lifeChronicle';
import { TypewriterText } from './TypewriterText';
import { MysticTerm } from './MysticTerm';

interface GoldenLifeChronicleProps {
  dob: string;
  gender?: GenderOption;
  name?: string;
  lang: Language;
  variant?: 'hero' | 'ribbon';
  autoSpeak?: boolean;
  celebrate?: boolean;
  onEditClick?: () => void;
}

export const GoldenLifeChronicle: React.FC<GoldenLifeChronicleProps> = ({
  dob,
  gender = 'unspecified',
  name = '',
  lang,
  variant = 'hero',
  autoSpeak = false,
  celebrate = false,
  onEditClick,
}) => {
  const chronicle = useMemo(
    () => buildLifeChronicle(dob, gender, name, lang),
    [dob, gender, name, lang]
  );

  if (!chronicle) return null;

  if (variant === 'ribbon') {
    return (
      <div className="gold-chronicle-card rounded-2xl px-4 sm:px-6 py-4 space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.16em] uppercase text-[#8A6D3B] dark:text-[#D4AF6A]">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{chronicle.chapterLabel}</span>
          </div>
          {onEditClick && (
            <button
              type="button"
              onClick={onEditClick}
              className="text-xs font-semibold text-[#8A6D3B] dark:text-[#E8C987] hover:underline underline-offset-4"
            >
              {t(lang, {
                th: 'แก้ไขวันเกิด',
                ja: '編集',
                ko: '수정',
                zh: '編輯',
                vi: 'Chỉnh sửa',
                hi: 'बदलें',
                es: 'Editar',
                en: 'Edit',
              })}
            </button>
          )}
        </div>
        <div className="text-xl sm:text-2xl font-display font-bold tracking-tight gold-stroke-display leading-snug">
          {chronicle.ageLine}
        </div>
        <div className="text-xs sm:text-sm font-semibold tracking-wide gold-stroke-line leading-relaxed">
          {chronicle.goldenRibbonLine}
        </div>
      </div>
    );
  }

  return (
    <article
      className={`gold-chronicle-card relative overflow-hidden rounded-2xl p-6 sm:p-8 space-y-6 ${
        celebrate ? 'portal-stage-enter' : ''
      }`}
    >
      {/* Subtle Illuminated Top Hairline */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#D4AF6A] to-transparent opacity-80"
      />

      {/* Chapter & Archetype Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] uppercase text-[#8A6D3B] dark:text-[#D4AF6A]">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>{chronicle.chapterLabel}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-mono-tabular font-semibold px-3 py-1 rounded-full border border-[#D4AF6A]/45 bg-[#D4AF6A]/12 text-[#7A5D28] dark:text-[#F3D895]">
            <MysticTerm termId="sun_sign" lang={lang}>
              {chronicle.astro.westernSign.symbol} {chronicle.astro.westernSign.name[lang]}
            </MysticTerm>
            <span aria-hidden="true">·</span>
            <MysticTerm
              termId={chronicle.astro.asianZodiac.index === 11 ? 'year_of_boar' : 'five_elements'}
              lang={lang}
            >
              {chronicle.astro.asianZodiac.name[lang]}
            </MysticTerm>
            <span aria-hidden="true">·</span>
            <MysticTerm termId="life_path" lang={lang}>
              #{chronicle.astro.lifePathNumber}
            </MysticTerm>
          </span>
          {onEditClick && (
            <button
              type="button"
              onClick={onEditClick}
              className="text-xs font-semibold px-3 py-1 rounded-full border border-black/10 dark:border-white/15 text-[#4E5366] dark:text-[#C5BEB2] hover:border-[#D4AF6A]/60 transition-colors"
            >
              {t(lang, {
                th: 'ปรับวันเกิด · เพศ',
                ja: '誕生日・性別を変更',
                ko: '생일 · 성별 수정',
                zh: '修改生日與性別',
                vi: 'Đổi Ngày Sinh',
                hi: 'जन्म विवरण बदलें',
                es: 'Cambiar Datos',
                en: 'Update DOB & Gender',
              })}
            </button>
          )}
        </div>
      </div>

      {/* FULL-LINE ILLUMINATED GOLDEN-STROKE AGE & CHRONICLE RIBBON */}
      <div className="space-y-2.5 pb-5 border-b border-[#D4AF6A]/25">
        <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-display font-bold tracking-tight leading-[1.12] gold-stroke-display text-balance">
          {chronicle.ageLine}
        </h2>

        <p className="text-sm sm:text-base lg:text-[1.0625rem] font-semibold tracking-wide gold-stroke-line leading-relaxed">
          {chronicle.goldenRibbonLine}
        </p>

        <div className="pt-1 text-sm sm:text-base font-display italic font-semibold text-[#5C4924] dark:text-[#E5D3AC]">
          {chronicle.archetypeTitle}
        </div>
      </div>

      {/* 3 Luminous Chronological Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5 sm:gap-4">
        <div className="rounded-xl p-3 sm:p-4 bg-white/75 dark:bg-white/[0.05] border border-[#D4AF6A]/30 text-center">
          <div className="font-mono-tabular text-lg sm:text-2xl font-bold gold-stroke-display">
            {t(lang, {
              th: `${chronicle.years} ปี · ${chronicle.months} ด. · ${chronicle.days} วัน`,
              ja: `${chronicle.years}年 · ${chronicle.months}ヶ月 · ${chronicle.days}日`,
              ko: `${chronicle.years}년 · ${chronicle.months}개월 · ${chronicle.days}일`,
              zh: `${chronicle.years}歲 · ${chronicle.months}月 · ${chronicle.days}天`,
              vi: `${chronicle.years} năm · ${chronicle.months} th · ${chronicle.days} ng`,
              hi: `${chronicle.years} वर्ष · ${chronicle.months} माह · ${chronicle.days} दिन`,
              es: `${chronicle.years}a · ${chronicle.months}m · ${chronicle.days}d`,
              en: `${chronicle.years}y · ${chronicle.months}m · ${chronicle.days}d`,
            })}
          </div>
          <div className="text-xs font-semibold text-[#4A4E5E] dark:text-[#C5BEB0] mt-1">
            {t(lang, {
              th: 'อายุแห่งชีวิตจริง',
              ja: '正確な歩み',
              ko: '살아온 시간',
              zh: '生命精確年歲',
              vi: 'Hành Trình Sống',
              hi: 'सटीक जीवन आयु',
              es: 'Edad Exacta',
              en: 'Exact Time Lived',
            })}
          </div>
        </div>

        <div className="rounded-xl p-3 sm:p-4 bg-white/65 dark:bg-white/[0.04] border border-[#D4AF6A]/25 text-center">
          <div className="font-mono-tabular text-xl sm:text-2xl font-bold gold-stroke-display">
            {chronicle.totalDaysLived.toLocaleString()}
          </div>
          <div className="text-[11px] font-medium text-[#686D7E] dark:text-[#A8A194] mt-0.5">
            {t(lang, {
              th: 'รุ่งอรุณที่ผ่านพ้น',
              ja: '迎えた朝陽',
              ko: '맞이한 새벽',
              zh: '見證的晨曦',
              vi: 'Bình Minh Đã Qua',
              hi: 'देखे गए सूर्योदय',
              es: 'Amaneceres',
              en: 'Sunrises Witnessed',
            })}
          </div>
        </div>

        <div className="rounded-xl p-3 sm:p-4 bg-white/65 dark:bg-white/[0.04] border border-[#D4AF6A]/25 text-center">
          <div className="font-mono-tabular text-xl sm:text-2xl font-bold gold-stroke-display">
            {chronicle.fullMoonsWitnessed.toLocaleString()}
          </div>
          <div className="text-[11px] font-medium text-[#686D7E] dark:text-[#A8A194] mt-0.5">
            {t(lang, {
              th: 'คืนจันทร์เต็มดวง',
              ja: '見上げた満月',
              ko: '바라본 보름달',
              zh: '經歷的滿月',
              vi: 'Mùa Trăng Tròn',
              hi: 'पूर्णिमा रात्रियाँ',
              es: 'Lunas Llenas',
              en: 'Full Moons',
            })}
          </div>
        </div>
      </div>

      {/* Elevated Emotional Storytelling Narrative */}
      <div className="space-y-3">
        <TypewriterText
          key={`chronicle-${dob}-${gender}-${lang}`}
          text={chronicle.emotionalStory}
          spokenText={chronicle.spokenChronicle}
          lang={lang}
          speedMs={autoSpeak ? 38 : 2}
          autoSpeak={autoSpeak}
          steadySlow
          hideSkip={!autoSpeak}
          className="text-[#232632] dark:text-[#F2EDE2] text-base sm:text-[1.08rem] leading-[1.85]"
        />

        <p className="text-xs sm:text-sm italic text-[#7B602B] dark:text-[#DFC280]/90 pt-1">
          ✦ {chronicle.blessingLine}
        </p>
      </div>
    </article>
  );
};
