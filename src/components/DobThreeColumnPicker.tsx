import React, { useMemo } from 'react';
import { ChevronDown } from 'lucide-react';
import { Language } from '../types';
import { t } from '../lib/i18n';

const MIN_YEAR = 1920;

const SHORT_MONTHS: Record<Language, readonly string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
  ja: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  ko: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
  zh: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  vi: ['Th1', 'Th2', 'Th3', 'Th4', 'Th5', 'Th6', 'Th7', 'Th8', 'Th9', 'Th10', 'Th11', 'Th12'],
  hi: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्टू', 'नवं', 'दिस'],
  es: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'],
};

export function getDaysInMonth(year: number, month1To12: number): number {
  return new Date(year, month1To12, 0).getDate();
}

export function getSmartDefaultDob(): string {
  const year = new Date().getFullYear() - 25;
  return `${year}-06-15`;
}

function parseDobParts(value: string): { year: number; month: number; day: number } {
  const defaultYear = new Date().getFullYear() - 25;
  const match = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec((value || '').trim());
  if (!match) {
    return { year: defaultYear, month: 6, day: 15 };
  }
  const currentYear = new Date().getFullYear();
  const parsedYear = Math.min(currentYear, Math.max(MIN_YEAR, Number(match[1]) || defaultYear));
  const parsedMonth = Math.min(12, Math.max(1, Number(match[2]) || 6));
  const maxDay = getDaysInMonth(parsedYear, parsedMonth);
  const parsedDay = Math.min(maxDay, Math.max(1, Number(match[3]) || 15));
  return { year: parsedYear, month: parsedMonth, day: parsedDay };
}

function formatDobIso(year: number, month: number, day: number): string {
  const maxDay = getDaysInMonth(year, month);
  const safeDay = Math.min(maxDay, Math.max(1, day));
  const mm = String(month).padStart(2, '0');
  const dd = String(safeDay).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

interface DobThreeColumnPickerProps {
  value: string;
  lang: Language;
  onChange: (nextIsoDob: string) => void;
  idPrefix?: string;
}

export const DobThreeColumnPicker: React.FC<DobThreeColumnPickerProps> = ({
  value,
  lang,
  onChange,
  idPrefix = 'dob',
}) => {
  const currentYear = new Date().getFullYear();
  const { year, month, day } = useMemo(() => parseDobParts(value), [value]);
  const maxDay = useMemo(() => getDaysInMonth(year, month), [year, month]);

  const years = useMemo(() => {
    const list: number[] = [];
    for (let y = currentYear; y >= MIN_YEAR; y--) {
      list.push(y);
    }
    return list;
  }, [currentYear]);

  const days = useMemo(() => Array.from({ length: maxDay }, (_, i) => i + 1), [maxDay]);
  const monthLabels = SHORT_MONTHS[lang] || SHORT_MONTHS.en;

  const selectClass =
    'appearance-none w-full min-w-0 h-11 sm:h-12 pl-2.5 pr-6 rounded-xl text-[13px] sm:text-sm font-semibold font-mono-tabular bg-[#FAF7F1] dark:bg-[#0B0E18] border border-black/15 dark:border-[#D4AF6A]/35 text-[#141210] dark:text-[#FAF6EE] focus:outline-none focus:border-[#B88A3B] dark:focus:border-[#D4AF6A] transition-colors cursor-pointer';

  const labelClass = 'block text-[11px] font-medium text-[#64687B] dark:text-[#A39D90] mb-1 whitespace-normal leading-snug';

  return (
    <div className="grid grid-cols-3 gap-2 w-full max-w-full min-w-0">
      {/* Day (1–31, auto-adjusted for month & leap year) */}
      <div className="min-w-0">
        <label htmlFor={`${idPrefix}-day`} className={labelClass}>
          {t(lang, {
            th: 'วัน',
            ja: '日',
            ko: '일',
            zh: '日',
            vi: 'Ngày',
            hi: 'दिन',
            es: 'Día',
            en: 'Day',
          })}
        </label>
        <div className="relative min-w-0">
          <select
            id={`${idPrefix}-day`}
            value={day}
            onChange={(e) => onChange(formatDobIso(year, month, Number(e.target.value)))}
            className={selectClass}
          >
            {days.map((d) => (
              <option key={d} value={d} className="bg-[#FAF7F1] dark:bg-[#0B0E18] text-[#141210] dark:text-[#FAF6EE]">
                {d}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#D4AF6A] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
          />
        </div>
      </div>

      {/* Month (Jan–Dec) */}
      <div className="min-w-0">
        <label htmlFor={`${idPrefix}-month`} className={labelClass}>
          {t(lang, {
            th: 'เดือน',
            ja: '月',
            ko: '월',
            zh: '月',
            vi: 'Tháng',
            hi: 'माह',
            es: 'Mes',
            en: 'Month',
          })}
        </label>
        <div className="relative min-w-0">
          <select
            id={`${idPrefix}-month`}
            value={month}
            onChange={(e) => onChange(formatDobIso(year, Number(e.target.value), day))}
            className={selectClass}
          >
            {monthLabels.map((label, idx) => (
              <option
                key={idx + 1}
                value={idx + 1}
                className="bg-[#FAF7F1] dark:bg-[#0B0E18] text-[#141210] dark:text-[#FAF6EE]"
              >
                {label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#D4AF6A] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
          />
        </div>
      </div>

      {/* Year (currentYear down to 1920, defaults to age 25) */}
      <div className="min-w-0">
        <label htmlFor={`${idPrefix}-year`} className={labelClass}>
          {t(lang, {
            th: 'ปี (ค.ศ.)',
            ja: '年',
            ko: '년',
            zh: '年',
            vi: 'Năm',
            hi: 'वर्ष',
            es: 'Año',
            en: 'Year',
          })}
        </label>
        <div className="relative min-w-0">
          <select
            id={`${idPrefix}-year`}
            value={year}
            onChange={(e) => onChange(formatDobIso(Number(e.target.value), month, day))}
            className={selectClass}
          >
            {years.map((y) => (
              <option key={y} value={y} className="bg-[#FAF7F1] dark:bg-[#0B0E18] text-[#141210] dark:text-[#FAF6EE]">
                {y}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#D4AF6A] pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2"
          />
        </div>
      </div>
    </div>
  );
};
