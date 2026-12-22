import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, ScrollText, Sparkles, Volume2, X } from 'lucide-react';
import { Language } from '../types';
import { getLanguageDirection, t } from '../lib/i18n';
import { subscribeReadingStage } from '../lib/readingStageStore';
import {
  getJourneySoundscapeForPortal,
  getJourneySoundscapeLabel,
  getJourneyStepCue,
  getJourneyStepLabel,
  JOURNEY_STEPS,
  JourneyStepId,
} from '../lib/journeyEngine';

interface GuidedJourneyBarProps {
  lang: Language;
  activeStep: JourneyStepId;
  completedSteps: Partial<Record<JourneyStepId, boolean>>;
  isMeridianTheme?: boolean;
  onJumpStep: (step: JourneyStepId) => void;
  onExitJourney: () => void;
}

/**
 * Slim floating top progress strip shown only while Guided Journey Mode is active.
 * Keeps vertical footprint compact so primary portal content stays comfortably visible.
 */
export const GuidedJourneyProgressBar: React.FC<GuidedJourneyBarProps> = ({
  lang,
  activeStep,
  completedSteps,
  isMeridianTheme = false,
  onJumpStep,
  onExitJourney,
}) => {
  const dir = getLanguageDirection(lang);
  const currentIdx = Math.max(0, JOURNEY_STEPS.indexOf(activeStep));
  const pairedSoundscape = getJourneySoundscapeForPortal(activeStep);

  return (
    <div
      dir={dir}
      className={`border-b transition-colors duration-300 ${
        isMeridianTheme
          ? 'bg-[#100A16]/94 border-[#D4AF6A]/25 text-[#F6EFE2]'
          : 'bg-[#FBF8F1]/95 dark:bg-[#11131D]/95 border-[#B88A3B]/25 text-[#1C1917] dark:text-[#F6F0E4]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 lg:px-8 py-2 flex flex-wrap lg:flex-nowrap items-center justify-between gap-x-4 gap-y-1.5">
        {/* Left: Journey label + step counter */}
        <div className="flex items-center gap-2 shrink-0">
          <Sparkles className="w-3.5 h-3.5 text-[#B88A3B] dark:text-[#E5C57A] shrink-0" />
          <span className="text-[11px] uppercase tracking-[0.16em] font-semibold text-[#8C621B] dark:text-[#E5C57A]">
            {t(lang, {
              th: 'เส้นทางนำทาง',
              ja: 'ガイド付き旅路',
              ko: '가이드 여정',
              zh: '引導旅程',
              vi: 'Hành Trình Dẫn Lối',
              hi: 'मार्गदर्शित यात्रा',
              es: 'Viaje Guiado',
              en: 'Guided Journey',
            })}
          </span>
          <span className="text-[11px] font-mono-tabular opacity-70">
            {currentIdx + 1}/{JOURNEY_STEPS.length}
          </span>
        </div>

        {/* Center: 6-step horizontal stepper */}
        <nav
          aria-label="Guided Journey Progress"
          className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-full order-3 lg:order-2 w-full lg:w-auto pb-0.5 lg:pb-0"
        >
          {JOURNEY_STEPS.map((stepId, idx) => {
            const isCurrent = stepId === activeStep;
            const isDone = Boolean(completedSteps[stepId]) && !isCurrent;
            return (
              <React.Fragment key={stepId}>
                <button
                  type="button"
                  onClick={() => onJumpStep(stepId)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs whitespace-nowrap transition-colors min-h-[30px] ${
                    isCurrent
                      ? isMeridianTheme
                        ? 'bg-[#D4AF6A]/22 text-[#FCE7AF] font-semibold'
                        : 'bg-[#1E3A8A]/10 dark:bg-[#D4AF6A]/22 text-[#1E3A8A] dark:text-[#FCE7AF] font-semibold'
                      : isDone
                      ? 'text-[#7C5A1E] dark:text-[#D8BA75] hover:bg-black/5 dark:hover:bg-white/8'
                      : 'opacity-65 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/8'
                  }`}
                >
                  <span className="inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-mono-tabular border border-current/35 shrink-0">
                    {isDone ? <Check className="w-2.5 h-2.5" /> : idx + 1}
                  </span>
                  <span>{getJourneyStepLabel(stepId, lang)}</span>
                </button>
                {idx < JOURNEY_STEPS.length - 1 && (
                  <span aria-hidden="true" className="text-[10px] opacity-35 select-none">
                    →
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Right: Active realm soundscape cue + Exit Journey */}
        <div className="flex items-center gap-2.5 shrink-0 order-2 lg:order-3">
          <span className="hidden xl:inline-flex items-center gap-1 text-[11px] opacity-75 whitespace-nowrap">
            <Volume2 className="w-3 h-3 text-[#B88A3B] dark:text-[#E5C57A]" />
            <span>{getJourneySoundscapeLabel(pairedSoundscape, lang)}</span>
          </span>
          <button
            type="button"
            onClick={onExitJourney}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-colors min-h-[30px] ${
              isMeridianTheme
                ? 'text-[#D6CBB8] hover:text-white hover:bg-white/10'
                : 'text-stone-600 dark:text-stone-300 hover:text-stone-950 dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10'
            }`}
          >
            <X className="w-3.5 h-3.5" />
            <span>
              {t(lang, {
                th: 'ออกจากโหมดนำทาง',
                ja: '旅を終了',
                ko: '여정 나가기',
                zh: '退出引導',
                vi: 'Thoát hành trình',
                hi: 'यात्रा छोड़ें',
                es: 'Salir del viaje',
                en: 'Exit Journey',
              })}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

interface GuidedJourneyActionFooterProps {
  lang: Language;
  activeStep: JourneyStepId;
  hasInteractedCurrent: boolean;
  onContinueNext: () => void;
}

/**
 * Single glowing bottom-of-step action bar sitting cleanly above the sanctuary bottom dock.
 */
export const GuidedJourneyActionFooter: React.FC<GuidedJourneyActionFooterProps> = ({
  lang,
  activeStep,
  hasInteractedCurrent,
  onContinueNext,
}) => {
  const dir = getLanguageDirection(lang);
  const [dockShrunk, setDockShrunk] = useState(false);

  useEffect(() => {
    return subscribeReadingStage(setDockShrunk);
  }, []);

  const currentIdx = JOURNEY_STEPS.indexOf(activeStep);
  const isFinalStep = currentIdx === JOURNEY_STEPS.length - 1;
  const nextStep = !isFinalStep ? JOURNEY_STEPS[currentIdx + 1] : null;
  const stepCue = getJourneyStepCue(activeStep, lang);

  return (
    <div
      dir={dir}
      className={`fixed left-1/2 -translate-x-1/2 z-[35] pointer-events-none transition-all duration-300 ${
        dockShrunk
          ? 'bottom-[calc(0.9rem+env(safe-area-inset-bottom))] w-[calc(100%-7.25rem)] sm:w-[calc(100%-9.5rem)] max-w-[600px]'
          : 'bottom-[calc(4.85rem+env(safe-area-inset-bottom))] w-[calc(100%-1.25rem)] max-w-[640px]'
      }`}
    >
      <div
        className={`pointer-events-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 px-3.5 sm:px-4 py-2.5 rounded-2xl border backdrop-blur-md transition-all duration-300 ${
          hasInteractedCurrent
            ? 'bg-[#17131E]/94 border-[#DFB969]/70 text-[#FAF5EB] shadow-[0_14px_38px_-10px_rgba(212,175,106,0.52)]'
            : 'bg-[#17131E]/84 border-[#D4AF6A]/35 text-[#E8E0D2] shadow-[0_12px_30px_-14px_rgba(0,0,0,0.6)]'
        }`}
      >
        <p className="text-xs leading-snug text-[#E5DCCD] whitespace-normal">
          {stepCue}
        </p>

        <button
          type="button"
          onClick={onContinueNext}
          className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 min-h-[40px] transition-all ${
            hasInteractedCurrent
              ? 'bg-gradient-to-r from-[#C89B4B] via-[#E8C574] to-[#C89B4B] text-[#14100B] shadow-[0_0_22px_-4px_rgba(232,197,116,0.75)] hover:brightness-105'
              : 'bg-white/12 text-[#F5DFAA] border border-[#D4AF6A]/45 hover:bg-white/18'
          }`}
        >
          {isFinalStep ? (
            <>
              <ScrollText className="w-4 h-4 shrink-0" />
              <span>
                {t(lang, {
                  th: 'เปิดม้วนรายงานชะตา',
                  ja: '運命の巻物を開く',
                  ko: '운명의 두루마리 펼치기',
                  zh: '展開命運啟明卷軸',
                  vi: 'Mở Cuộn Báo Cáo Định Mệnh',
                  hi: 'प्रकाशित स्क्रॉल खोलें',
                  es: 'Abrir Pergamino Iluminado',
                  en: 'Unfurl Illuminated Scroll',
                })}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </>
          ) : (
            <>
              <span>
                {t(lang, {
                  th: `ไปต่อ: ${nextStep ? getJourneyStepLabel(nextStep, lang) : ''}`,
                  ja: `次の領域へ: ${nextStep ? getJourneyStepLabel(nextStep, lang) : ''}`,
                  ko: `다음 영역: ${nextStep ? getJourneyStepLabel(nextStep, lang) : ''}`,
                  zh: `前往下一聖域：${nextStep ? getJourneyStepLabel(nextStep, lang) : ''}`,
                  vi: `Tiếp tục: ${nextStep ? getJourneyStepLabel(nextStep, lang) : ''}`,
                  hi: `अगला पड़ाव: ${nextStep ? getJourneyStepLabel(nextStep, lang) : ''}`,
                  es: `Siguiente: ${nextStep ? getJourneyStepLabel(nextStep, lang) : ''}`,
                  en: `Continue to ${nextStep ? getJourneyStepLabel(nextStep, lang) : 'Next Realm'}`,
                })}
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

interface JourneyTransitionVeilProps {
  transitionKey: number;
  step: JourneyStepId;
  lang: Language;
}

/**
 * Lightweight, non-blocking (pointer-events-none) starlight veil transition between journey stages.
 */
export const JourneyTransitionVeil: React.FC<JourneyTransitionVeilProps> = ({
  transitionKey,
  step,
  lang,
}) => {
  if (transitionKey <= 0) return null;

  return (
    <div
      key={transitionKey}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center journey-veil-sweep"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_50%_at_50%_40%,rgba(212,175,106,0.22),rgba(14,11,20,0.34)_60%,rgba(14,11,20,0)_100%)]" />
      <div className="relative px-5 py-2.5 rounded-full border border-[#E5C57A]/55 bg-[#120F18]/85 text-[#FCE8B2] shadow-[0_12px_40px_-10px_rgba(212,175,106,0.55)] backdrop-blur-sm flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#E8C574]" />
        <span className="font-display text-lg font-semibold tracking-wide">
          {getJourneyStepLabel(step, lang)}
        </span>
      </div>
    </div>
  );
};
