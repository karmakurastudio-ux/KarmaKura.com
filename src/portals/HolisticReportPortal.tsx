import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  CheckCircle2,
  Compass,
  Lock,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Language, PortalId, SavedReading, UserProfile } from '../types';
import { PORTALS, t } from '../lib/i18n';
import { PORTAL_THEMES } from '../lib/portalTheme';
import { PortalVisualIcon } from '../components/PortalVisualIcon';
import { InlinePlayButton } from '../components/InlinePlayButton';
import {
  ALL_ECOSYSTEM_MODULES,
  clearEcosystemModules,
  EcosystemModuleId,
  getCompletedEcosystemModuleIds,
  loadUnifiedEcosystemProfile,
  subscribeEcosystemProfile,
  synthesizeHolisticReport,
  UnifiedEcosystemProfile,
} from '../lib/ecosystemProfileStore';

interface HolisticReportPortalProps {
  lang: Language;
  profile: UserProfile;
  onSelectPortal: (portal: PortalId) => void;
  onSaveReading: (reading: Omit<SavedReading, 'id' | 'createdAt'>) => void;
}

const MODULE_UNLOCK_BENEFIT: Record<EcosystemModuleId, Record<Language, string>> = {
  archetype: {
    th: 'เผยต้นแบบจิตวิญญาณและมุมมองเฉพาะตัวในทุกคำทำนาย',
    ja: 'あなたの魂の原型と、すべてのリーディングに寄り添う視点を映し出します',
    ko: '당신의 영혼 원형과 모든 리딩을 비추는 맞춤 시선을 열어줍니다',
    zh: '揭示你的靈魂原型，讓每段解讀都更貼近你的內心',
    vi: 'Hé lộ nguyên mẫu tâm hồn và góc nhìn riêng trong từng lời giải',
    hi: 'आपके अंतर्मन के स्वरूप और व्यक्तिगत दृष्टि को उजागर करता है',
    es: 'Revela tu arquetipo interior y una mirada hecha a tu medida',
    en: 'Reveals your inner archetype and personalizes every reflection',
  },
  birthday: {
    th: 'เพิ่มโครงสร้างวันเกิด ธาตุประจำตัว และไพ่ผู้พิทักษ์ลงในรายงานรวม',
    ja: '生年月日の設計図・守護カード・吉数を統合レポートに加えます',
    ko: '생년월일 차트, 수호 카드, 행운 숫자를 통합 리포트에 연결합니다',
    zh: '將出生星盤、守護牌與天命數字織入全方位報告',
    vi: 'Thêm bản đồ ngày sinh, lá bài hộ mệnh và con số may mắn vào báo cáo',
    hi: 'जन्म कुंडली, रक्षक कार्ड और शुभ अंकों को समग्र रिपोर्ट में जोड़ें',
    es: 'Agrega tu mapa natal, carta guardiana y números afines al informe',
    en: 'Adds your birth constellation, weekday temperament, and guardian arcana',
  },
  meridian: {
    th: 'เพิ่มเส้นขอบฟ้าแห่งกาลเวลาและจังหวะชีวิตระยะยาว',
    ja: '時間の地平線と人生のリズム指標を統合レポートに組み込みます',
    ko: '시간 지평선과 장기적 삶의 리듬 통찰을 리포트에 통합합니다',
    zh: '整合你的時間子午線與人生長遠節奏座標',
    vi: 'Bổ sung đường chân trời thời gian và nhịp điệu hành trình dài hạn',
    hi: 'समय क्षितिज और दीर्घकालिक जीवन लय को रिपोर्ट में शामिल करें',
    es: 'Integra tu horizonte temporal y ritmo de vida en la síntesis final',
    en: 'Weaves your temporal horizon and long-range life pacing into the report',
  },
  tarot: {
    th: 'ผสานไพ่ทาโรต์ที่เปิดได้เข้ากับตัวตนภายในของคุณ',
    ja: '引いたタロットの象徴をあなたの内面と重ねて映し出します',
    ko: '뽑은 타로 카드의 상징을 당신의 내면과 연결해 해석합니다',
    zh: '將抽出的塔羅象徵與你的內在本質交叉映照',
    vi: 'Kết hợp lá bài Tarot đã rút với chiều sâu nội tâm của bạn',
    hi: 'निकाले गए टैरो कार्ड को आपके अंतर्मन से जोड़ता है',
    es: 'Une la carta de Tarot revelada con tu esencia interior',
    en: 'Bridges your drawn Tarot card directly with your inner nature',
  },
  wisdom: {
    th: 'เติมข้อธรรมคลาสสิกและแนวปฏิบัติประจำวันเพื่อความสงบใจ',
    ja: '古典の聖句と日々の静かな実践を統合レポートに刻みます',
    ko: '고전 지혜 구절과 오늘의 마음 수련을 리포트에 담습니다',
    zh: '納入古老經典智慧與每日靜心實踐指引',
    vi: 'Thêm lời dạy cổ điển và thực hành bình an hằng ngày vào báo cáo',
    hi: 'दैनिक शांति हेतु प्राचीन ज्ञान व अभ्यास को रिपोर्ट में जोड़ें',
    es: 'Suma una cita clásica y una práctica diaria serena a tu síntesis',
    en: 'Anchors your report with classical scripture reflection and daily practice',
  },
  dream: {
    th: 'ถอดรหัสสัญลักษณ์จิตใต้สำนึกจากความฝันเชื่อมโยงกับเงาในใจ',
    ja: '夢の象徴と無意識のメッセージを影の統合セクションに結びつけます',
    ko: '꿈의 상징과 잠재의식 메시지를 내면 분석에 연결합니다',
    zh: '將夢境潛意識符號與你的內在陰影功課相互映照',
    vi: 'Liên kết biểu tượng giấc mơ với góc nhìn tiềm thức trong hồ sơ',
    hi: 'स्वप्न संकेतों को आपके अवचेतन और आंतरिक विकास से जोड़ें',
    es: 'Conecta tus símbolos oníricos con tus patrones subconscientes',
    en: 'Connects your subconscious dream symbols with your inner shadow work',
  },
  lottery: {
    th: 'บันทึกชุดเลขมงคลเชิงสัญลักษณ์เป็นเครื่องเตือนใจประจำรอบ',
    ja: '象徴的なラッキーナンバーの調和パターンを統合記録に残します',
    ko: '상징적 행운 숫자 조합을 통합 리포트의 부적으로 기록합니다',
    zh: '收錄你的象徵幸運數組，點綴當前能量週期',
    vi: 'Lưu bộ số biểu tượng như điểm neo năng lượng cho chu kỳ hiện tại',
    hi: 'वर्तमान चक्र के लिए अपने प्रतीकात्मक शुभ अंक सहेजें',
    es: 'Registra tu combinación numérica simbólica para el ciclo actual',
    en: 'Captures your symbolic lucky number harmonic for the current cycle',
  },
  crystal: {
    th: 'เพิ่มพลังหินมงคลประจำจังหวะชีวิตเพื่อช่วยปรับสมดุลอารมณ์',
    ja: '今の状況に寄り添う守護クリスタルを実践ガイドに統合します',
    ko: '현재 흐름을 지지하는 수호 원석을 데일리 리추얼에 연결합니다',
    zh: '結合你的對應療癒水晶，強化日常能量平衡儀式',
    vi: 'Tích hợp viên đá hộ mệnh phù hợp vào nghi thức cân bằng hằng ngày',
    hi: 'आपके दैनिक संतुलन अनुष्ठान में सहायक रत्न को जोड़ता है',
    es: 'Integra tu cristal afín en el ritual diario de equilibrio energético',
    en: 'Adds your sanctuary stone resonance to your daily grounding ritual',
  },
  horoscope: {
    th: 'เชื่อมดวงดาวประจำวันและราศีเข้ากับสไตล์การตัดสินใจของคุณ',
    ja: '今日の星回りと星座運勢をあなたの意思決定スタイルと照合します',
    ko: '오늘의 별자리 운세를 당신의 의사결정 성향과 조율합니다',
    zh: '結合今日星象運勢與你的決策節奏',
    vi: 'Đồng bộ tử vi bầu trời hôm nay với phong cách quyết định của bạn',
    hi: 'आज के राशिफल को आपकी निर्णय शैली के साथ संरेखित करता है',
    es: 'Sincroniza el cielo diario con tu estilo natural de decisión',
    en: 'Aligns today’s planetary sky with your temperament and decision style',
  },
  ouija: {
    th: 'บันทึกรหัสคำใบ้จากกระดานสื่อจิตไว้เคียงข้างสัญชาตญาณของคุณ',
    ja: 'スピリットボードが綴った暗示を直感アーカイブに統合します',
    ko: '스피릿 보드가 전한 상징적 힌트를 직관 섹션에 기록합니다',
    zh: '收錄胡桃木靈盤拼出的象徵暗語，映照第一直覺',
    vi: 'Lưu lại tín hiệu biểu tượng từ bàn cầu cơ vào phần trực giác',
    hi: 'स्पिरिट बोर्ड के प्रतीकात्मक संकेत को अंतर्ज्ञान खंड में जोड़ें',
    es: 'Añade la pista simbólica del tablero espiritual a tu síntesis intuitiva',
    en: 'Weaves your planchette reflection into your intuitive synthesis layer',
  },
};

export const HolisticReportPortal: React.FC<HolisticReportPortalProps> = ({
  lang,
  onSelectPortal,
  onSaveReading,
}) => {
  const [ecosystem, setEcosystem] = useState<UnifiedEcosystemProfile>(() =>
    loadUnifiedEcosystemProfile()
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    return subscribeEcosystemProfile(setEcosystem);
  }, []);

  const completedIds = useMemo(() => getCompletedEcosystemModuleIds(ecosystem), [ecosystem]);
  const completedSet = useMemo(() => new Set(completedIds), [completedIds]);
  const lockedIds = useMemo(
    () => ALL_ECOSYSTEM_MODULES.filter((id) => !completedSet.has(id)),
    [completedSet]
  );

  const synthesis = useMemo(
    () => synthesizeHolisticReport(ecosystem, lang),
    [ecosystem, lang]
  );

  const handleSaveToJournal = () => {
    if (synthesis.completedCount === 0 || savedNotice) return;
    onSaveReading({
      portal: 'holistic',
      title: `${synthesis.headline} (${synthesis.completedCount}/${synthesis.totalCount})`,
      summary: `${synthesis.thesisParagraph} ${synthesis.dailyIntegrationRitual}`,
    });
    setSavedNotice(true);
  };

  return (
    <div className="space-y-8 pb-6">
      {/* HERO HEADER & LIVE PROGRESS */}
      <section className="relative overflow-hidden rounded-3xl border border-[#D4AF6A]/30 bg-[#0A0D19] text-[#FAF5EB] p-6 sm:p-9 shadow-xl">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 80% 25%, rgba(166, 132, 240, 0.22), transparent 46%), radial-gradient(circle at 18% 20%, rgba(212, 175, 106, 0.18), transparent 45%)',
          }}
        />
        <div className="relative z-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-mono-tabular uppercase tracking-[0.2em] text-[#D4AF6A]">
              {t(lang, {
                th: 'ภาพสะท้อนองค์รวม',
                ja: 'ホリスティック・リフレクション',
                ko: '통합 영혼 리포트',
                zh: '全方位心靈總覽',
                vi: 'Bức Tranh Toàn Diện',
                hi: 'समग्र आत्म-दर्शन',
                es: 'Reflejo Holístico',
                en: 'Holistic Reflection',
              })}
            </p>
            <div className="font-mono-tabular text-xs font-semibold text-[#F4DDA8]">
              {synthesis.completedCount} / {synthesis.totalCount}{' '}
              {t(lang, {
                th: 'ห้องที่ปลดล็อกแล้ว',
                ja: 'チャンバー完了',
                ko: '모듈 완료',
                zh: '模組已收錄',
                vi: 'cổng đã mở khóa',
                hi: 'मॉड्यूल पूर्ण',
                es: 'módulos completados',
                en: 'Chambers Woven',
              })}{' '}
              · {synthesis.completionPct}%
            </div>
          </div>

          <div className="space-y-3">
            <h1
              className="font-display font-semibold tracking-tight text-[#FFF8EA] leading-tight"
              style={{ fontSize: 'clamp(2rem, 3.8vw, 3.1rem)' }}
            >
              {synthesis.headline}
            </h1>
            <div className="flow-root max-w-3xl">
              <InlinePlayButton
                text={synthesis.spokenNarration}
                matchProbe={synthesis.thesisParagraph}
                lang={lang}
                playBowlChime
                observatoryDark
              />
              <p className="text-sm sm:text-base text-[#DDD5C7] leading-relaxed whitespace-normal">
                {synthesis.thesisParagraph}
              </p>
            </div>
          </div>

          {/* Completion Progress Bar */}
          <div className="space-y-2">
            <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#D4AF6A] via-[#E8C987] to-[#A684F0] transition-all duration-500"
                style={{ width: `${Math.max(synthesis.completionPct, 4)}%` }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-2 flex flex-wrap items-center justify-end gap-2.5 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-2.5">
              {synthesis.completedCount > 0 && (
                <button
                  type="button"
                  onClick={handleSaveToJournal}
                  disabled={savedNotice}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors min-h-[44px] ${
                    savedNotice
                      ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                      : 'border-[#D4AF6A]/45 bg-[#D4AF6A]/18 hover:bg-[#D4AF6A]/28 text-[#FFF4D6]'
                  }`}
                >
                  {savedNotice ? (
                    <BookmarkCheck className="w-4 h-4" />
                  ) : (
                    <BookmarkPlus className="w-4 h-4" />
                  )}
                  <span>
                    {savedNotice
                      ? t(lang, {
                          th: 'บันทึกแล้ว',
                          ja: '保存済み',
                          ko: '저장됨',
                          zh: '已存入筆記',
                          vi: 'Đã lưu',
                          hi: 'सहेजा गया',
                          es: 'Guardado',
                          en: 'Saved to Journal',
                        })
                      : t(lang, {
                          th: 'บันทึกรายงานรวม',
                          ja: '統合レポートを保存',
                          ko: '통합 리포트 저장',
                          zh: '儲存綜合報告',
                          vi: 'Lưu báo cáo tổng hợp',
                          hi: 'समग्र रिपोर्ट सहेजें',
                          es: 'Guardar síntesis',
                          en: 'Save Synthesis',
                        })}
                  </span>
                </button>
              )}

              {synthesis.completedCount > 0 && !confirmClear && (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-white/14 text-[#CFC7B9] hover:text-white hover:bg-white/8 transition-colors min-h-[44px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>
                    {t(lang, {
                      th: 'ล้างข้อมูลรวม',
                      ja: '履歴リセット',
                      ko: '초기화',
                      zh: '重設檔案',
                      vi: 'Đặt lại',
                      hi: 'रीसेट',
                      es: 'Reiniciar',
                      en: 'Reset Profile',
                    })}
                  </span>
                </button>
              )}

              {confirmClear && (
                <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-rose-400/40 bg-rose-500/12 text-xs">
                  <span className="text-rose-200 font-medium">Clear local report?</span>
                  <button
                    type="button"
                    onClick={() => {
                      clearEcosystemModules(false);
                      setConfirmClear(false);
                      setSavedNotice(false);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-500 text-white font-semibold"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="px-2 py-1 rounded-lg text-[#D6CFC2] hover:text-white"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* DYNAMIC CROSS-MODULE SYNTHESIS THREADS */}
      {synthesis.completedCount > 0 && (
        <section className="rounded-3xl border border-black/10 dark:border-[#D4AF6A]/22 bg-white/88 dark:bg-[#111524] p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#8E6F36] dark:text-[#D4AF6A]">
                {t(lang, {
                  th: 'การผสานข้ามห้องพยากรณ์',
                  ja: 'クロスモジュール統合解析',
                  ko: '크로스 모듈 시너지 분석',
                  zh: '跨模組能量交織解析',
                  vi: 'Tổng Hợp Liên Cổng',
                  hi: 'क्रॉस-मॉड्यूल संश्लेषण',
                  es: 'Síntesis Cruzada de Módulos',
                  en: 'Cross-Module Synthesis',
                })}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181613] dark:text-[#FAF5EA] mt-1">
                {t(lang, {
                  th: 'เส้นใยเชื่อมโยงที่ค้นพบจากทุกผลของคุณ',
                  ja: 'あなたの記録から浮かび上がる統合テーマ',
                  ko: '완료된 리딩들이 그려내는 통합 서사',
                  zh: '由你已完成模組編織出的核心脈絡',
                  vi: 'Những Mạch Kết Nối Từ Hồ Sơ Của Bạn',
                  hi: 'आपके पूर्ण किए गए सत्रों से उभरते मुख्य सूत्र',
                  es: 'Hilos Convergentes de Tus Lecturas',
                  en: 'Convergent Threads Across Your Readings',
                })}
              </h2>
            </div>
            <Sparkles className="w-5 h-5 text-[#9A7838] dark:text-[#D4AF6A] shrink-0" />
          </div>

          {synthesis.crossModuleThreads.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {synthesis.crossModuleThreads.map((thread) => (
                <article
                  key={thread.title}
                  className="rounded-2xl border border-black/10 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.03] p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <h3 className="font-display text-xl font-semibold text-[#181613] dark:text-[#FFF5E2]">
                      {thread.title}
                    </h3>
                    <p className="text-sm text-[#4A463F] dark:text-[#CFC8BA] leading-relaxed">
                      {thread.body}
                    </p>
                  </div>
                  <div className="pt-2.5 border-t border-black/8 dark:border-white/8 text-[11px] font-mono-tabular text-[#8E6F36] dark:text-[#D4AF6A]">
                    {thread.sourceIds.map((id) => PORTALS[id].shortTitle[lang]).join(' · ')}
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Daily Integration Ritual */}
          <div className="rounded-2xl border border-[#D4AF6A]/30 bg-[#D4AF6A]/8 dark:bg-[#D4AF6A]/10 p-5 flex items-start gap-3.5">
            <Compass className="w-5 h-5 text-[#8E6B2B] dark:text-[#E8C987] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="text-xs font-mono-tabular uppercase tracking-[0.16em] font-semibold text-[#8E6B2B] dark:text-[#E8C987]">
                {t(lang, {
                  th: 'แนวปฏิบัติผสานพลังประจำวัน',
                  ja: '今日の実践リチュアル',
                  ko: '오늘의 통합 리추얼',
                  zh: '今日整合實踐建議',
                  vi: 'Nghi Thức Thực Hành Hôm Nay',
                  hi: 'दैनिक एकीकरण अभ्यास',
                  es: 'Ritual Diario de Integración',
                  en: 'Daily Integration Ritual',
                })}
              </div>
              <p className="text-sm text-[#2A2620] dark:text-[#F0E8D8] leading-relaxed">
                {synthesis.dailyIntegrationRitual}
              </p>
            </div>
          </div>
        </section>
      )}

      {/* COMPLETED MODULES SNAPSHOT GRID */}
      {completedIds.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#8E6F36] dark:text-[#D4AF6A]">
                {t(lang, {
                  th: 'บันทึกที่รวบรวมแล้ว',
                  ja: '統合済みの記録',
                  ko: '완료된 챕터',
                  zh: '已解鎖章節',
                  vi: 'Các Phần Đã Mở Khóa',
                  hi: 'अनलॉक किए गए अनुभाग',
                  es: 'Secciones Desbloqueadas',
                  en: 'Unlocked Report Chapters',
                })}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181613] dark:text-[#FAF5EA] mt-0.5">
                {t(lang, {
                  th: 'ผลลัพธ์ล่าสุดจากแต่ละห้องพยากรณ์',
                  ja: '各ポータルの最新リーディング',
                  ko: '각 포털의 최신 리딩 요약',
                  zh: '各殿堂最新紀錄摘要',
                  vi: 'Tóm Tắt Mới Nhất Từ Các Cổng',
                  hi: 'आपके नवीनतम पोर्टल परिणाम',
                  es: 'Resumen de Tus Lecturas Activas',
                  en: 'Active Module Snapshots',
                })}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {completedIds.map((id) => {
              const meta = PORTALS[id];
              const theme = PORTAL_THEMES[id];

              if (id === 'archetype' && ecosystem.archetype) {
                const arch = ecosystem.archetype;
                return (
                  <article
                    key={id}
                    className="rounded-2xl border border-[#D4AF6A]/35 bg-[#0E1222] text-[#FAF5EA] p-5 space-y-3.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                          style={{ background: `${theme.hex}24`, color: '#E8C987' }}
                        >
                          <PortalVisualIcon portal={id} className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-mono-tabular text-[#D4AF6A] uppercase tracking-wider">
                            {meta.shortTitle[lang]} · {arch.code}
                          </div>
                          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#FFF7E8] whitespace-normal leading-snug">
                            {arch.profile.fullName}
                          </h3>
                        </div>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    </div>

                    <p className="text-[13px] sm:text-sm text-[#D6CFC2] leading-relaxed whitespace-normal">
                      {arch.profile.essenceSummary}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
                      <span className="text-xs font-mono-tabular text-[#C7BFA9]">
                        {arch.axes.map((a) => `${a.dominantCode}${a.dominantPct}%`).join(' · ')}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectPortal('archetype')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#E8C987] hover:underline"
                      >
                        <span>
                          {t(lang, {
                            th: 'เปิดแดชบอร์ด',
                            ja: '詳細を見る',
                            ko: '대시보드 열기',
                            zh: '開啟解析',
                            vi: 'Mở chi tiết',
                            hi: 'विस्तार देखें',
                            es: 'Ver análisis',
                            en: 'Open Dashboard',
                          })}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                );
              }

              const snap = id !== 'archetype' ? ecosystem.modules[id] : undefined;
              if (!snap) return null;

              return (
                <article
                  key={id}
                  className="rounded-2xl border border-black/10 dark:border-[#D4AF6A]/22 bg-white/88 dark:bg-[#111524] p-5 flex flex-col justify-between gap-3.5"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                          style={{ background: `${theme.hex}20`, color: theme.hex }}
                        >
                          <PortalVisualIcon portal={id} className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-mono-tabular text-[#8E6F36] dark:text-[#D4AF6A] uppercase tracking-wider">
                            {meta.shortTitle[lang]}
                          </div>
                          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#181613] dark:text-[#FFF7E8] whitespace-normal leading-snug">
                            {snap.title}
                          </h3>
                        </div>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    </div>

                    <p className="text-[13px] sm:text-sm text-[#4D4A45] dark:text-[#C5BEB1] leading-relaxed whitespace-normal">
                      {snap.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/8 dark:border-white/10">
                    <span className="text-[11px] font-mono-tabular text-[#7A746B] dark:text-[#989286]">
                      {snap.numbers && snap.numbers.length > 0
                        ? snap.numbers.slice(0, 6).join(' · ')
                        : new Date(snap.updatedAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectPortal(id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#8E6F36] dark:text-[#E8C987] hover:underline"
                    >
                      <span>
                        {t(lang, {
                          th: 'เปิดห้องนี้',
                          ja: 'もう一度開く',
                          ko: '포털 열기',
                          zh: '重新造訪',
                          vi: 'Mở lại cổng',
                          hi: 'फिर से खोलें',
                          es: 'Revisitar',
                          en: 'Revisit Portal',
                        })}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* UNLOCK REMAINING MODULES — CLEAN 1-CLICK INVITATION CARDS */}
      {lockedIds.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs font-mono-tabular uppercase tracking-[0.18em] text-[#8E6F36] dark:text-[#D4AF6A]">
                {t(lang, {
                  th: 'ปลดล็อกส่วนที่เหลือ',
                  ja: '未解放のセクション',
                  ko: '아직 열리지 않은 챕터',
                  zh: '待解鎖的報告章節',
                  vi: 'Mở Khóa Các Phần Còn Lại',
                  hi: 'शेष अनुभाग अनलॉक करें',
                  es: 'Desbloquea Más Secciones',
                  en: 'Unlock Remaining Report Sections',
                })}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#181613] dark:text-[#FAF5EA] mt-0.5">
                {t(lang, {
                  th: 'แตะเพื่อเข้าไปรับคำทำนายและเติมเต็มรายงานของคุณ',
                  ja: '1クリックで各ポータルを体験し、統合レポートを完成させましょう',
                  ko: '원클릭으로 포털을 체험하고 리포트의 빈 조각을 채워보세요',
                  zh: '一鍵前往體驗，補全你的全方位靈魂藍圖',
                  vi: 'Chạm 1 lần để trải nghiệm và mở khóa từng chương còn thiếu',
                  hi: 'इस खंड को अनलॉक करने के लिए किसी भी पोर्टल को 1-क्लिक में पूरा करें',
                  es: 'Completa cualquier módulo con 1 clic para enriquecer tu informe',
                  en: 'Complete any chamber below to automatically unlock its chapter here',
                })}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {lockedIds.map((id) => {
              const meta = PORTALS[id];
              const theme = PORTAL_THEMES[id];
              const isArchetypeInvite = id === 'archetype';

              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectPortal(id)}
                  className={`group text-left rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-all hover:-translate-y-0.5 ${
                    isArchetypeInvite
                      ? 'border-[#D4AF6A]/55 bg-[#0F1326] text-[#FAF5EA] hover:border-[#E8C987]'
                      : 'border-black/10 dark:border-white/12 bg-white/75 dark:bg-[#111524]/85 hover:border-[#D4AF6A]/60 text-[#181613] dark:text-[#FAF5EA]'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          background: isArchetypeInvite
                            ? 'rgba(212, 175, 106, 0.2)'
                            : `${theme.hex}1E`,
                          color: isArchetypeInvite ? '#E8C987' : theme.hex,
                        }}
                      >
                        <PortalVisualIcon portal={id} className="w-5 h-5" />
                      </span>
                      <Lock
                        className={`w-4 h-4 shrink-0 ${
                          isArchetypeInvite
                            ? 'text-[#D4AF6A]'
                            : 'text-[#8B867D] dark:text-[#7F7A70]'
                        }`}
                      />
                    </div>

                    <div>
                      <h3 className="font-display text-xl font-semibold">
                        {meta.title[lang]}
                      </h3>
                      <p
                        className={`text-xs sm:text-sm mt-1 leading-relaxed ${
                          isArchetypeInvite
                            ? 'text-[#D5CEC1]'
                            : 'text-[#5A5751] dark:text-[#ABA498]'
                        }`}
                      >
                        {MODULE_UNLOCK_BENEFIT[id][lang]}
                      </p>
                    </div>
                  </div>

                  <div
                    className={`pt-3 border-t flex items-center justify-between text-xs font-semibold ${
                      isArchetypeInvite
                        ? 'border-white/12 text-[#F3DA9E]'
                        : 'border-black/8 dark:border-white/10 text-[#8E6F36] dark:text-[#E8C987]'
                    }`}
                  >
                    <span>
                      {t(lang, {
                        th: 'เริ่มเพื่อปลดล็อกส่วนนี้',
                        ja: '体験して解放する',
                        ko: '완료하고 잠금 해제',
                        zh: '立即前往解鎖',
                        vi: 'Hoàn thành để mở khóa',
                        hi: 'अनलॉक करने के लिए शुरू करें',
                        es: 'Completar para desbloquear',
                        en: 'Complete to Unlock',
                      })}
                    </span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
