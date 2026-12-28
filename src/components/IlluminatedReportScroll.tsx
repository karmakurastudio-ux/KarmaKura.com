import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Download,
  ScrollText,
  Share2,
  Sparkles,
  X,
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { getLanguageDirection, t } from '../lib/i18n';
import {
  buildDestinyScrollSpokenSummary,
  getJourneyStepLabel,
  renderDestinyScrollCardPng,
  ResolvedJourneyDossier,
} from '../lib/journeyEngine';
import { playSanctuaryTone, stopSpeaking } from '../lib/soundAndVoice';
import { InlinePlayButton } from './InlinePlayButton';
import { KarmakuraLogoMark } from './BrandVisuals';

interface IlluminatedReportScrollProps {
  open: boolean;
  lang: Language;
  profile: UserProfile;
  dossier: ResolvedJourneyDossier | null;
  onClose: () => void;
  onSaveToProfile: (dossier: ResolvedJourneyDossier) => void;
}

export const IlluminatedReportScroll: React.FC<IlluminatedReportScrollProps> = ({
  open,
  lang,
  profile,
  dossier,
  onClose,
  onSaveToProfile,
}) => {
  const dir = getLanguageDirection(lang);
  const [isSaved, setIsSaved] = useState(false);
  const [shareStatus, setShareStatus] = useState<'idle' | 'done'>('idle');

  useEffect(() => {
    if (!open) {
      stopSpeaking();
      return;
    }
    setIsSaved(false);
    setShareStatus('idle');
    playSanctuaryTone('chime', profile.soundFx);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeaking();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      stopSpeaking();
    };
  }, [open, onClose, profile.soundFx]);

  const spokenText = useMemo(() => {
    if (!dossier) return '';
    return buildDestinyScrollSpokenSummary(dossier, profile, lang);
  }, [dossier, profile, lang]);

  if (!open || !dossier) return null;

  const seekerName = (profile.nickname || profile.name || '').trim();
  const dateStamp = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handleDownloadOrShare = async () => {
    const dataUrl = renderDestinyScrollCardPng(dossier, profile, lang);
    if (!dataUrl) return;

    try {
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const file = new File([blob], 'karmakura-destiny-scroll.png', { type: 'image/png' });

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: 'Karmakura Illuminated Destiny Scroll',
          files: [file],
        });
        setShareStatus('done');
        window.setTimeout(() => setShareStatus('idle'), 2600);
        return;
      }
    } catch {
      // Fall through cleanly to direct PNG download
    }

    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = 'karmakura-destiny-scroll.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShareStatus('done');
    window.setTimeout(() => setShareStatus('idle'), 2600);
  };

  const handleSave = () => {
    if (isSaved) return;
    onSaveToProfile(dossier);
    setIsSaved(true);
    playSanctuaryTone('chime', profile.soundFx);
  };

  const orientationText = dossier.tarot.reversed
    ? t(lang, { th: 'หัวกลับ', ja: '逆位置', ko: '역방향', zh: '逆位', vi: 'Ngược', hi: 'उल्टा', es: 'Invertida', en: 'Reversed' })
    : t(lang, { th: 'หัวตั้ง', ja: '正位置', ko: '정방향', zh: '正位', vi: 'Xuôi', hi: 'सीधा', es: 'Al Derecho', en: 'Upright' });

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="destiny-scroll-title"
      className="fixed inset-0 z-[90] overflow-y-auto bg-[#0B090E]/82 backdrop-blur-md p-3 sm:p-6 lg:p-10 flex justify-center items-start"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopSpeaking();
          onClose();
        }
      }}
    >
      <article className="scroll-unfurl-reveal relative w-full max-w-[860px] my-auto rounded-2xl overflow-hidden border border-[#B88A3B]/55 bg-[#FBF7EE] text-[#1C1917] shadow-[0_32px_96px_-20px_rgba(0,0,0,0.85)]">
        {/* Top Ornamental Archival Header */}
        <header className="relative px-5 sm:px-9 pt-7 pb-6 border-b border-[#B88A3B]/30 bg-gradient-to-b from-[#F4EAD4]/80 to-[#FBF7EE]">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            aria-label={t(lang, {
              th: 'ปิดม้วนรายงาน',
              ja: '閉じる',
              ko: '닫기',
              zh: '關閉卷軸',
              vi: 'Đóng cuộn báo cáo',
              hi: 'बंद करें',
              es: 'Cerrar pergamino',
              en: 'Close scroll',
            })}
            className="absolute top-4 right-4 p-2 rounded-lg text-stone-600 hover:text-stone-950 hover:bg-stone-900/6 transition-colors min-h-[40px] min-w-[40px] inline-flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center text-center space-y-2.5 max-w-[620px] mx-auto">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] font-semibold text-[#8C621B]">
              <KarmakuraLogoMark className="w-5 h-5" />
              <span>Karmakura · Illuminated Report Scroll</span>
            </div>

            <h2
              id="destiny-scroll-title"
              className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-[#1C1917]"
            >
              {t(lang, {
                th: 'ม้วนรายงานชะตากรรมคาร์มาคูร่า',
                ja: 'カルマクラ 運命の巻物',
                ko: '카르마쿠라 운명의 두루마리',
                zh: 'Karmakura 命運啟明卷軸',
                vi: 'Cuộn Báo Cáo Định Mệnh Karmakura',
                hi: 'कर्मकुरा प्रकाशित भाग्य स्क्रॉल',
                es: 'Pergamino Iluminado del Destino',
                en: 'Karmakura Destiny Scroll',
              })}
            </h2>

            <p className="text-xs sm:text-sm text-stone-600 flex flex-wrap items-center justify-center gap-x-2">
              {seekerName && <span className="font-semibold text-stone-900">{seekerName}</span>}
              {seekerName && <span aria-hidden="true">·</span>}
              <span>{dateStamp}</span>
              <span aria-hidden="true">·</span>
              <span>
                {t(lang, {
                  th: 'บันทึกครบทั้ง 6 มิติ',
                  ja: '全6領域の記録',
                  ko: '6개 성역 통합 기록',
                  zh: '六大聖域完整印記',
                  vi: 'Hội tụ đủ 6 không gian',
                  hi: 'सभी 6 क्षेत्रों का संपूर्ण अभिलेख',
                  es: 'Síntesis de los 6 reinos',
                  en: 'Six Realms Unified',
                })}
              </span>
            </p>
          </div>
        </header>

        {/* Action Ribbon */}
        <div className="px-5 sm:px-9 py-4 bg-[#F5EDD9]/65 border-b border-[#B88A3B]/25 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">

              <button
                type="button"
                onClick={() => void handleDownloadOrShare()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border border-[#B88A3B]/55 bg-white/85 text-[#1C1917] hover:bg-white transition-colors min-h-[40px]"
              >
                {shareStatus === 'done' ? (
                  <Check className="w-4 h-4 text-[#14532D]" />
                ) : typeof navigator !== 'undefined' && typeof navigator.share === 'function' ? (
                  <Share2 className="w-4 h-4 text-[#8C621B]" />
                ) : (
                  <Download className="w-4 h-4 text-[#8C621B]" />
                )}
                <span>
                  {shareStatus === 'done'
                    ? t(lang, {
                        th: 'ดาวน์โหลดการ์ดแล้ว',
                        ja: 'カードを保存しました',
                        ko: '카드가 저장되었습니다',
                        zh: '已匯出典藏卡',
                        vi: 'Đã tải thiệp lưu niệm',
                        hi: 'कार्ड डाउनलोड हुआ',
                        es: 'Tarjeta guardada',
                        en: 'Card Ready',
                      })
                    : t(lang, {
                        th: 'ดาวน์โหลด / แชร์การ์ด',
                        ja: 'カードを保存・共有',
                        ko: '카드 다운로드 · 공유',
                        zh: '下載 / 分享典藏卡',
                        vi: 'Tải / Chia Sẻ Thiệp',
                        hi: 'कार्ड डाउनलोड / शेयर करें',
                        es: 'Descargar / Compartir',
                        en: 'Download / Share Card',
                      })}
                </span>
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={isSaved}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors min-h-[40px] ${
                  isSaved
                    ? 'border-[#14532D]/40 bg-[#14532D]/10 text-[#14532D]'
                    : 'border-[#1E3A8A]/35 bg-[#1E3A8A] text-white hover:bg-[#172E6E]'
                }`}
              >
                {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                <span>
                  {isSaved
                    ? t(lang, {
                        th: 'บันทึกในโปรไฟล์แล้ว',
                        ja: 'プロフィールに保存済み',
                        ko: '프로필에 저장됨',
                        zh: '已保存至個人檔案',
                        vi: 'Đã lưu vào hồ sơ',
                        hi: 'प्रोफ़ाइल में सहेजा गया',
                        es: 'Guardado en perfil',
                        en: 'Saved to Profile',
                      })
                    : t(lang, {
                        th: 'บันทึกลงโปรไฟล์',
                        ja: 'プロフィールに保存',
                        ko: '프로필에 저장',
                        zh: '保存至個人檔案',
                        vi: 'Lưu Vào Hồ Sơ',
                        hi: 'प्रोफ़ाइल में सहेजें',
                        es: 'Guardar en Perfil',
                        en: 'Save to Profile',
                      })}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Six-Realm Archival Dossier Content */}
        <div className="px-5 sm:px-9 py-7 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7">
          {/* I. Living Light */}
          <section className="space-y-2 pb-5 border-b border-[#B88A3B]/20 flow-root">
            <InlinePlayButton text={spokenText} lang={lang} className="mt-0.5" />
            <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#8C621B]">
              I · {getJourneyStepLabel('birthday', lang)}
            </p>
            <h3 className="text-xl font-display font-bold text-[#1C1917] leading-snug">
              {dossier.birthday.ageLine}
            </h3>
            <p className="text-xs text-stone-600 flex flex-wrap gap-x-2 gap-y-0.5 font-mono-tabular">
              <span>{dossier.birthday.livingDays.toLocaleString()} sunrises</span>
              <span aria-hidden="true">·</span>
              <span>{dossier.birthday.fullMoons.toLocaleString()} full moons</span>
              <span aria-hidden="true">·</span>
              <span>Life Path #{dossier.birthday.lifePathNumber}</span>
            </p>
            {(dossier.birthday.archetypeTitle || dossier.birthday.chapterLabel) && (
              <p className="text-sm text-stone-700 leading-relaxed">
                {dossier.birthday.archetypeTitle}
                {dossier.birthday.chapterLabel ? ` — ${dossier.birthday.chapterLabel}` : ''}
              </p>
            )}
          </section>

          {/* II. Tarot Draw */}
          <section className="space-y-2 pb-5 border-b border-[#B88A3B]/20">
            <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#8C621B]">
              II · {getJourneyStepLabel('tarot', lang)}
            </p>
            <h3 className="text-xl font-display font-bold text-[#1C1917] leading-snug">
              {dossier.tarot.romanNumeral} · {dossier.tarot.cardName}
            </h3>
            <p className="text-xs text-stone-600">
              {orientationText}
              {dossier.tarot.actionHint ? ` · ${dossier.tarot.actionHint}` : ''}
            </p>
            <p className="text-sm text-stone-700 leading-relaxed">{dossier.tarot.summary}</p>
          </section>

          {/* III. Dream Symbol */}
          <section className="space-y-2 pb-5 border-b border-[#B88A3B]/20">
            <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#8C621B]">
              III · {getJourneyStepLabel('dream', lang)}
            </p>
            <h3 className="text-xl font-display font-bold text-[#1C1917] leading-snug">
              {dossier.dream.symbolTitle}
            </h3>
            <p className="text-xs text-stone-600 flex flex-wrap gap-x-2">
              <span>{dossier.dream.omenLabel}</span>
              {dossier.dream.luckyNumbers.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">{dossier.dream.luckyNumbers.join(' · ')}</span>
                </>
              )}
            </p>
            <p className="text-sm text-stone-700 leading-relaxed">{dossier.dream.summary}</p>
          </section>

          {/* IV. Lucky Numbers */}
          <section className="space-y-2 pb-5 border-b border-[#B88A3B]/20">
            <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#8C621B]">
              IV · {getJourneyStepLabel('lottery', lang)}
            </p>
            <h3 className="text-lg font-display font-bold text-[#1C1917] leading-snug">
              {dossier.lottery.marketLabel}
            </h3>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {dossier.lottery.numbers.map((num, idx) => (
                <span
                  key={`${num}-${idx}`}
                  className="inline-flex items-center justify-center min-w-[34px] h-[34px] px-2 rounded-full border border-[#B88A3B]/55 bg-white text-sm font-mono-tabular font-bold text-[#1C1917]"
                >
                  {num}
                </span>
              ))}
              {dossier.lottery.bonusNumbers.map((bonus, idx) => (
                <span
                  key={`b-${bonus}-${idx}`}
                  className="inline-flex items-center justify-center min-w-[34px] h-[34px] px-2 rounded-full bg-[#B88A3B] text-white text-sm font-mono-tabular font-bold"
                >
                  {bonus}
                </span>
              ))}
            </div>
            <p className="text-sm text-stone-700 leading-relaxed">{dossier.lottery.rationale}</p>
          </section>

          {/* V. Sacred Wisdom */}
          <section className="space-y-2 pb-5 md:pb-0 border-b md:border-b-0 border-[#B88A3B]/20">
            <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#8C621B]">
              V · {getJourneyStepLabel('wisdom', lang)}
            </p>
            <h3 className="text-lg font-display font-bold text-[#1C1917] leading-snug">
              {dossier.wisdom.traditionLabel} · {dossier.wisdom.source}
            </h3>
            <blockquote className="font-display italic text-lg text-[#1C1917] leading-snug">
              “{dossier.wisdom.quote}”
            </blockquote>
            {dossier.wisdom.practice && (
              <p className="text-xs text-stone-600 leading-relaxed">{dossier.wisdom.practice}</p>
            )}
          </section>

          {/* VI. Meridian Observatory */}
          <section className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#8C621B]">
              VI · {getJourneyStepLabel('meridian', lang)}
            </p>
            <h3 className="text-xl font-display font-bold text-[#1C1917] leading-snug">
              {dossier.meridian.passageRoman} · {dossier.meridian.passageTitle}
            </h3>
            <p className="text-xs font-mono-tabular font-semibold text-[#7A2332] tracking-wider">
              {dossier.meridian.countdownFull}
            </p>
            {dossier.meridian.elementalManner && (
              <p className="text-xs text-stone-600">{dossier.meridian.elementalManner}</p>
            )}
            <p className="text-sm text-stone-700 leading-relaxed italic">
              {dossier.meridian.guidingVow}
            </p>
          </section>
        </div>

        {/* Footer */}
        <footer className="px-5 sm:px-9 py-4 border-t border-[#B88A3B]/25 bg-[#F4EAD4]/55 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs text-stone-600 flex items-center gap-1.5">
            <ScrollText className="w-3.5 h-3.5 text-[#8C621B] shrink-0" />
            <span>
              {t(lang, {
                th: 'บันทึกนี้เป็นของขวัญสำหรับการเดินทางของคุณใน Karmakura',
                ja: 'この巻物はカルマクラでのあなたの旅の記念です。',
                ko: '이 두루마리는 카르마쿠라 여정에서 완성된 개인 기록입니다.',
                zh: '此卷軸為您在 Karmakura 靜心旅程的專屬典藏。',
                vi: 'Cuộn lưu trữ này là dấu ấn riêng từ hành trình Karmakura của bạn.',
                hi: 'यह स्क्रॉल कर्मकुरा में आपकी यात्रा का शांत अभिलेख है।',
                es: 'Este pergamino guarda la huella de tu recorrido en Karmakura.',
                en: 'Archived from your Karmakura Guided Journey session.',
              })}
            </span>
          </p>

          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-[#1C1917] text-[#FAF5EB] hover:bg-[#332D27] transition-colors min-h-[40px] shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E5C57A]" />
            <span>
              {t(lang, {
                th: 'กลับสู่หน้าวิหารหลัก',
                ja: '聖域へ戻る',
                ko: '성역으로 돌아가기',
                zh: '返回靜心聖域',
                vi: 'Quay lại Thánh Địa',
                hi: 'अभयारण्य में लौटें',
                es: 'Volver al Santuario',
                en: 'Return to Sanctuary',
              })}
            </span>
          </button>
        </footer>
      </article>
    </div>
  );
};
