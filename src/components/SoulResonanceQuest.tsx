import React, { useMemo, useState } from 'react';
import { ArrowRight, Compass, RotateCcw, Volume2, Check, Loader2 } from 'lucide-react';
import {
  ElementAffinity,
  GenderOption,
  Language,
  LifeTopic,
  PortalId,
  QuestDoor,
  QuestPulse,
  UserProfile,
} from '../types';
import { t, UI_COPY } from '../lib/i18n';
import {
  buildPersonalMirror,
  deriveUserAge,
  detectRegionFromTimezone,
  QUEST_DOORS,
  QUEST_PULSES,
} from '../lib/resonanceEngine';
import { playSanctuaryTone, speakText } from '../lib/soundAndVoice';

export interface QuestCompletionPayload {
  name: string;
  birthYear?: number;
  gender: GenderOption;
  region: string;
  personalizationConsent: boolean;
  questDoor: Exclude<QuestDoor, 'none'>;
  questPulse: Exclude<QuestPulse, 'none'>;
  focusTopic: LifeTopic;
  dominantElement: Exclude<ElementAffinity, 'none'>;
}

interface SoulResonanceQuestProps {
  lang: Language;
  profile: UserProfile;
  isGoogleAuth: boolean;
  authBusy: boolean;
  onGoogleSignIn: () => Promise<void>;
  onCompleteQuest: (payload: QuestCompletionPayload) => void;
  onSelectPortal: (portal: PortalId) => void;
}

const GENDER_OPTIONS: { id: GenderOption; label: Record<Language, string> }[] = [
  { id: 'male', label: { th: 'ชาย', ja: '男性', ko: '남성', zh: '男性', vi: 'Nam', hi: 'पुरुष', es: 'Hombre', en: 'Male' } },
  { id: 'female', label: { th: 'หญิง', ja: '女性', ko: '여성', zh: '女性', vi: 'Nữ', hi: 'महिला', es: 'Mujer', en: 'Female' } },
  { id: 'other', label: { th: 'ไม่ระบุ', ja: '指定しない', ko: '선택 안 함', zh: '不指定', vi: 'Riêng tư', hi: 'निजी रखें', es: 'Prefiero no decir', en: 'Private' } },
];

export const SoulResonanceQuest: React.FC<SoulResonanceQuestProps> = ({
  lang,
  profile,
  isGoogleAuth,
  authBusy,
  onGoogleSignIn,
  onCompleteQuest,
  onSelectPortal,
}) => {
  const copy = UI_COPY[lang];
  const mirror = useMemo(() => buildPersonalMirror(profile, lang), [profile, lang]);
  const initialAge = deriveUserAge(profile);

  const [retuning, setRetuning] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [draftName, setDraftName] = useState(profile.name || '');
  const [draftAge, setDraftAge] = useState(initialAge ? String(initialAge) : '');
  const [draftGender, setDraftGender] = useState<GenderOption>(
    profile.gender && profile.gender !== 'unspecified' ? profile.gender : 'unspecified'
  );
  const [draftRegion, setDraftRegion] = useState(() => profile.region || detectRegionFromTimezone());
  const [consent, setConsent] = useState(profile.personalizationConsent !== false);
  const [chosenDoor, setChosenDoor] = useState<Exclude<QuestDoor, 'none'> | null>(
    profile.questDoor && profile.questDoor !== 'none' ? profile.questDoor : null
  );

  const showLivingMirror = mirror.hasSignals && !retuning;

  const startRetune = () => {
    setDraftName(profile.name || '');
    const currentAge = deriveUserAge(profile);
    setDraftAge(currentAge ? String(currentAge) : '');
    setDraftGender(profile.gender || 'unspecified');
    setDraftRegion(profile.region || detectRegionFromTimezone());
    setConsent(profile.personalizationConsent !== false);
    setStep(1);
    setRetuning(true);
  };

  const handleStep1Continue = (e: React.FormEvent) => {
    e.preventDefault();
    playSanctuaryTone('card', profile.soundFx);
    setStep(2);
  };

  const handleSelectDoor = (doorId: Exclude<QuestDoor, 'none'>) => {
    playSanctuaryTone('card', profile.soundFx);
    setChosenDoor(doorId);
    setStep(3);
  };

  const handleSelectPulse = (pulseId: Exclude<QuestPulse, 'none'>) => {
    const finalDoor = chosenDoor || 'horizon';
    const doorMeta = QUEST_DOORS.find((d) => d.id === finalDoor) || QUEST_DOORS[0];
    const parsedAge = parseInt(draftAge.trim(), 10);
    const currentYear = new Date().getFullYear();
    const computedBirthYear =
      Number.isFinite(parsedAge) && parsedAge >= 13 && parsedAge <= 105
        ? currentYear - parsedAge
        : profile.birthYear;

    let mappedTopic: LifeTopic = doorMeta.defaultTopic;
    if (pulseId === 'steady_balance') mappedTopic = 'work';
    else if (pulseId === 'deep_bond') mappedTopic = 'relationship';

    onCompleteQuest({
      name: draftName.trim() || profile.name || '',
      birthYear: computedBirthYear,
      gender: draftGender,
      region: draftRegion.trim().slice(0, 64),
      personalizationConsent: consent,
      questDoor: finalDoor,
      questPulse: pulseId,
      focusTopic: mappedTopic,
      dominantElement: doorMeta.element,
    });
    playSanctuaryTone('chime', profile.soundFx);
    setRetuning(false);
    setStep(1);
  };

  if (showLivingMirror) {
    const fullSpeech = `${mirror.headline}. ${mirror.lightMirror} ${mirror.shadowMirror} ${mirror.horizonNote}`;

    return (
      <section className="rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 p-5 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-5">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs text-stone-500 dark:text-stone-400">
              <span>{mirror.salutation}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-50 leading-snug text-balance">
              {mirror.headline}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => speakText(fullSpeech, lang)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-800 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap min-h-[40px]"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{copy.speak}</span>
            </button>
            <button
              type="button"
              onClick={startRetune}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap min-h-[40px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>
                {t(lang, {
                  th: 'ปรับมุมสะท้อนใหม่',
                  ja: 'もう一度えらぶ',
                  ko: '다시 맞추기',
                  zh: '重新調整指引',
                  vi: 'Chọn lại hành trình',
                  hi: 'फिर से चुनें',
                  es: 'Ajustar guía',
                  en: 'Retune',
                })}
              </span>
            </button>
          </div>
        </div>

        {/* Dual Light & Shadow Emotional Reflection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878]">
              {t(lang, {
                th: 'พลังสว่างในตัวคุณตอนนี้',
                ja: 'あなたの中に息づく強み',
                ko: '지금 당신 안에 빛나는 힘',
                zh: '你此刻的內在光芒',
                vi: 'Điểm sáng vững vàng trong bạn',
                hi: 'आपकी शांत आंतरिक शक्ति',
                es: 'Tu fortaleza serena',
                en: 'Your quiet strength',
              })}
            </div>
            <p className="sanctuary-prose text-stone-800 dark:text-stone-200">
              {mirror.lightMirror}
            </p>
          </div>

          <div className="space-y-2 md:border-l md:border-stone-200 md:dark:border-stone-800 md:pl-8">
            <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
              {t(lang, {
                th: 'สิ่งที่ควรอ่อนโยนกับใจตัวเอง',
                ja: 'そっとほどいてあげたい重み',
                ko: '조심스레 보듬어 줄 마음',
                zh: '值得溫柔安放的壓力',
                vi: 'Điều cần dịu dàng với chính mình',
                hi: 'जिस पहलू पर स्वयं को आराम दें',
                es: 'Lo que merece tu amabilidad',
                en: 'Where to be gentle with yourself',
              })}
            </div>
            <p className="sanctuary-prose text-stone-700 dark:text-stone-300">
              {mirror.shadowMirror}
            </p>
          </div>
        </div>

        {/* Living Cross-Portal Continuity Line */}
        <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400 pt-4 border-t border-stone-200 dark:border-stone-800">
          {mirror.horizonNote}
        </p>

        {/* Curated 3-Step Guided Quest Path into Portals */}
        <div className="space-y-3 pt-2">
          <div className="text-xs font-medium text-stone-500 dark:text-stone-400">
            {t(lang, {
              th: 'ก้าวต่อไปที่คัดไว้สำหรับคุณวันนี้',
              ja: '今のあなたへおすすめの3つの扉',
              ko: '오늘 당신에게 이어지는 3단계 여정',
              zh: '為此刻的你安排的下三步旅程',
              vi: 'Ba bước gợi mở dành riêng cho bạn hôm nay',
              hi: 'आज आपके लिए तीन व्यक्तिगत अगले चरण',
              es: 'Tus próximos tres pasos sugeridos hoy',
              en: 'Your tailored path forward today',
            })}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {mirror.recommendedSteps.map((item, idx) => (
              <button
                key={item.portal}
                type="button"
                onClick={() => onSelectPortal(item.portal)}
                className="group text-left p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 hover:border-[#1E3A8A] dark:hover:border-[#C6A052] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="text-xs font-mono-tabular text-stone-500 dark:text-stone-400">
                    0{idx + 1}.
                  </div>
                  <div className="font-display text-lg font-semibold text-stone-900 dark:text-stone-100 group-hover:text-[#1E3A8A] dark:group-hover:text-[#E5C878] transition-colors">
                    {item.title}
                  </div>
                  <p className="text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                    {item.cue}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878]">
                  <span>{copy.openPortal}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 p-5 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200 dark:border-stone-800 pb-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878]">
            <Compass className="w-3.5 h-3.5" />
            <span>
              {t(lang, {
                th: `เส้นทางส่วนตัวใน 20 วินาที · ขั้นตอน ${step} / 3`,
                ja: `20秒パーソナル案内 · ステップ ${step} / 3`,
                ko: `20초 맞춤 여정 · 단계 ${step} / 3`,
                zh: `20 秒專屬心靈指引 · 步驟 ${step} / 3`,
                vi: `Hành trình riêng trong 20 giây · Bước ${step} / 3`,
                hi: `20 सेकंड का व्यक्तिगत मार्गदर्शन · चरण ${step} / 3`,
                es: `Guía personal en 20 segundos · Paso ${step} / 3`,
                en: `20-Second Personal Path · Step ${step} of 3`,
              })}
            </span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 dark:text-stone-50">
            {step === 1
              ? t(lang, {
                  th: 'ให้คำแนะนำวันนี้พูดกับชีวิตของคุณจริงๆ ไม่ใช่คำตอบทั่วไป',
                  ja: '一般的な占いではなく、今のあなた自身に寄り添う言葉を受け取る',
                  ko: '누구에게나 하는 말이 아닌, 지금 내 삶에 닿는 이야기 시작하기',
                  zh: '告別千篇一律的通用占卜，開啟真正貼合你此刻人生的指引',
                  vi: 'Bắt đầu lời dẫn dành riêng cho hoàn cảnh của bạn, không còn chung chung',
                  hi: 'सामान्य बातों के बजाय अपने वास्तविक जीवन के अनुरूप मार्गदर्शन पाएँ',
                  es: 'Recibe orientación hecha para tu momento real, no mensajes genéricos',
                  en: 'Receive guidance shaped for your real life chapter, not generic fortunes',
                })
              : step === 2
              ? t(lang, {
                  th: 'ภาพไหนที่ดึงสายตาคุณมากที่สุดในวินาทีนี้?',
                  ja: 'いま、いちばん心が惹かれる情景はどれですか？',
                  ko: '지금 이 순간, 가장 마음이 끌리는 풍경은 어느 쪽인가요?',
                  zh: '這一刻，哪一幅畫面最先吸引你的目光？',
                  vi: 'Ngay lúc này, khung cảnh nào chạm vào lòng bạn nhất?',
                  hi: 'इस क्षण कौन-सा दृश्य आपके मन को सबसे अधिक आकर्षित करता है?',
                  es: 'En este instante, ¿qué puerta atrae primero tu mirada?',
                  en: 'In this quiet moment, which doorway draws your gaze first?',
                })
              : t(lang, {
                  th: 'ประโยคไหนใกล้เคียงความรู้สึกในใจคุณที่สุดวันนี้?',
                  ja: '今日のあなたの気持ちにいちばん近い言葉を選んでください',
                  ko: '오늘 내 마음과 가장 닮아 있는 문장을 하나 골라 주세요',
                  zh: '哪一句話最貼近你今天心底的真實感受？',
                  vi: 'Câu nào gần nhất với điều đang ở trong lòng bạn hôm nay?',
                  hi: 'आज आपके मन की भावना से कौन-सा वाक्य सबसे अधिक मेल खाता है?',
                  es: '¿Qué frase se acerca más a lo que sientes hoy?',
                  en: 'Which sentence feels closest to what sits in your heart today?',
                })}
          </h2>
        </div>

        {retuning && (
          <button
            type="button"
            onClick={() => setRetuning(false)}
            className="text-xs font-medium text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 self-start sm:self-center"
          >
            {copy.close}
          </button>
        )}
      </div>

      {step === 1 && (
        <form onSubmit={handleStep1Continue} className="space-y-5">
          {!isGoogleAuth && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800">
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                {t(lang, {
                  th: 'เข้าสู่ระบบด้วย Google เพื่อดึงชื่อและบันทึกความก้าวหน้าของคุณข้ามทุกศาสตร์อัตโนมัติ',
                  ja: 'Google でログインすると名前を引き継ぎ、すべての占術であなたの歩みを記憶できます',
                  ko: 'Google로 시작하면 이름이 자동 연결되고 모든 포털의 여정이 안전하게 이어집니다',
                  zh: '使用 Google 快速登入，立即帶入暱稱並跨殿堂延續你的專屬指引',
                  vi: 'Đăng nhập Google để tự điền tên và đồng bộ hành trình xuyên suốt các cổng',
                  hi: 'Google से जुड़ें ताकि आपका नाम और हर पोर्टल की यात्रा सुरक्षित रूप से जुड़ी रहे',
                  es: 'Inicia con Google para traer tu nombre y guardar tu recorrido en todos los portales',
                  en: 'Sign in with Google to bring your name and remember your journey quietly across every portal',
                })}
              </p>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void onGoogleSignIn()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-white dark:bg-[#24221F] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 hover:bg-stone-50 dark:hover:bg-[#2E2B27] transition-colors whitespace-nowrap min-h-[42px] shrink-0"
              >
                {authBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                <span>
                  {t(lang, {
                    th: 'เข้าสู่ระบบด้วย Google',
                    ja: 'Google で続行',
                    ko: 'Google로 계속하기',
                    zh: '使用 Google 繼續',
                    vi: 'Tiếp tục với Google',
                    hi: 'Google से जारी रखें',
                    es: 'Continuar con Google',
                    en: 'Continue with Google',
                  })}
                </span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="quest-name" className="block text-xs font-medium text-stone-600 dark:text-stone-400">
                {t(lang, {
                  th: 'ชื่อเล่นของคุณ',
                  ja: 'お名前・呼び名',
                  ko: '불릴 이름',
                  zh: '怎麼稱呼你',
                  vi: 'Tên gọi của bạn',
                  hi: 'आपका नाम',
                  es: 'Tu nombre',
                  en: 'First name',
                })}
              </label>
              <input
                id="quest-name"
                type="text"
                maxLength={60}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder={t(lang, {
                  th: 'ไม่บังคับ',
                  ja: '任意',
                  ko: '선택 입력',
                  zh: '選填',
                  vi: 'Tùy chọn',
                  hi: 'वैकल्पिक',
                  es: 'Opcional',
                  en: 'Optional',
                })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#141311] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 min-h-[44px]"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="quest-age" className="block text-xs font-medium text-stone-600 dark:text-stone-400">
                {t(lang, {
                  th: 'อายุปัจจุบัน',
                  ja: '現在の年齢',
                  ko: '현재 나이',
                  zh: '目前年齡',
                  vi: 'Độ tuổi hiện tại',
                  hi: 'वर्तमान आयु',
                  es: 'Tu edad',
                  en: 'Your age',
                })}
              </label>
              <input
                id="quest-age"
                type="number"
                min={13}
                max={105}
                inputMode="numeric"
                value={draftAge}
                onChange={(e) => setDraftAge(e.target.value)}
                placeholder="44"
                className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-lg bg-white dark:bg-[#141311] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 min-h-[44px]"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-stone-600 dark:text-stone-400">
                {t(lang, {
                  th: 'มุมมองชีวิต',
                  ja: '性別（任意）',
                  ko: '성별 (선택)',
                  zh: '性別視角（選填）',
                  vi: 'Giới tính (tùy chọn)',
                  hi: 'परिचय (वैकल्पिक)',
                  es: 'Perspectiva',
                  en: 'Perspective',
                })}
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-stone-100 dark:bg-[#141311] border border-stone-200 dark:border-stone-800 min-h-[44px]">
                {GENDER_OPTIONS.map((opt) => {
                  const active = draftGender === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraftGender(opt.id)}
                      className={`px-2 py-1.5 text-[13px] font-medium rounded-md transition-colors whitespace-normal leading-snug ${
                        active
                          ? 'bg-white dark:bg-[#24221F] text-stone-900 dark:text-stone-50 shadow-xs'
                          : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                      }`}
                    >
                      {opt.label[lang]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="quest-region" className="block text-xs font-medium text-stone-600 dark:text-stone-400">
                {t(lang, {
                  th: 'เมืองหรือพื้นที่ของคุณ',
                  ja: 'お住まいの地域',
                  ko: '거주 지역',
                  zh: '所在城市 / 地區',
                  vi: 'Thành phố / Khu vực',
                  hi: 'आपका शहर / क्षेत्र',
                  es: 'Ciudad o región',
                  en: 'City or region',
                })}
              </label>
              <input
                id="quest-region"
                type="text"
                maxLength={64}
                value={draftRegion}
                onChange={(e) => setDraftRegion(e.target.value)}
                placeholder={t(lang, {
                  th: 'เช่น กรุงเทพฯ',
                  ja: '例：東京',
                  ko: '예: 서울',
                  zh: '例如：台北',
                  vi: 'VD: Hà Nội',
                  hi: 'जैसे: मुंबई',
                  es: 'Ej.: Madrid',
                  en: 'e.g., Bangkok',
                })}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-[#141311] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 min-h-[44px]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <label className="inline-flex items-start gap-2.5 text-xs text-stone-600 dark:text-stone-400 cursor-pointer max-w-xl">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 rounded border-stone-300 dark:border-stone-700 accent-[#1E3A8A] dark:accent-[#C6A052]"
              />
              <span>
                {t(lang, {
                  th: 'อนุญาตให้จดจำการเลือกของฉันไว้เป็นส่วนตัว เพื่อปรับคำทำนายและคำแนะนำให้เข้ากับฉันมากขึ้นในทุกศาสตร์',
                  ja: '選択内容をプライベートに記憶し、すべての占術で私に合った案内を届けることに同意します',
                  ko: '모든 포털에서 나에게 더 잘 맞는 안내를 받을 수 있도록 내 선택을 비공개로 기억하는 데 동의합니다',
                  zh: '同意私密記住我的探索偏好，讓塔羅、解夢、水晶與星象都更貼近我此刻的狀態',
                  vi: 'Đồng ý lưu riêng tư các lựa chọn của tôi để mọi lời giải Tarot, Giấc mơ và Tử vi sát với tôi hơn',
                  hi: 'मैं निजी रूप से अपनी पसंद सहेजने की सहमति देता/देती हूँ ताकि हर पोर्टल का मार्गदर्शन मेरे अनुकूल हो',
                  es: 'Acepto guardar mis elecciones en privado para adaptar cada lectura de Tarot, Sueños, Cristales y Horóscopo a mí',
                  en: 'Remember my choices privately so Tarot, Dreams, Crystals, and Horoscope quietly adapt to my journey',
                })}
              </span>
            </label>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#1E3A8A] text-white hover:bg-[#172E6E] dark:bg-[#C6A052] dark:text-[#121110] transition-colors whitespace-nowrap min-h-[44px] shrink-0"
            >
              <span>
                {t(lang, {
                  th: 'เลือกภาพสะท้อนใจต่อ',
                  ja: '次へ進む',
                  ko: '다음으로',
                  zh: '進入下一步',
                  vi: 'Tiếp tục',
                  hi: 'आगे बढ़ें',
                  es: 'Continuar',
                  en: 'Continue',
                })}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {QUEST_DOORS.map((door, idx) => (
              <button
                key={door.id}
                type="button"
                onClick={() => handleSelectDoor(door.id)}
                className="group text-left p-5 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 hover:border-[#1E3A8A] dark:hover:border-[#C6A052] transition-colors space-y-2"
              >
                <div className="text-xs font-mono-tabular text-stone-500 dark:text-stone-400">
                  0{idx + 1}.
                </div>
                <div className="font-display text-xl font-semibold text-stone-900 dark:text-stone-50 group-hover:text-[#1E3A8A] dark:group-hover:text-[#E5C878] transition-colors">
                  {door.title[lang]}
                </div>
                <p className="text-sm text-stone-600 dark:text-stone-400 leading-relaxed">
                  {door.evocation[lang]}
                </p>
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setStep(1)}
            className="text-xs font-medium text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
          >
            ←{' '}
            {t(lang, {
              th: 'ย้อนกลับ',
              ja: '戻る',
              ko: '이전으로',
              zh: '返回上一步',
              vi: 'Quay lại',
              hi: 'पीछे जाएँ',
              es: 'Volver',
              en: 'Back',
            })}
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {QUEST_PULSES.map((pulse) => (
              <button
                key={pulse.id}
                type="button"
                onClick={() => handleSelectPulse(pulse.id)}
                className="group text-left p-5 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200 dark:border-stone-800 hover:border-[#1E3A8A] dark:hover:border-[#C6A052] transition-colors flex items-start justify-between gap-3"
              >
                <p className="text-sm sm:text-base font-medium text-stone-800 dark:text-stone-100 leading-relaxed group-hover:text-[#1E3A8A] dark:group-hover:text-[#E5C878] transition-colors">
                  “{pulse.title[lang]}”
                </p>
                <Check className="w-4 h-4 text-stone-400 group-hover:text-[#1E3A8A] dark:group-hover:text-[#E5C878] shrink-0 mt-1" />
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setStep(2)}
            className="text-xs font-medium text-stone-500 hover:text-stone-900 dark:hover:text-stone-100"
          >
            ←{' '}
            {t(lang, {
              th: 'ย้อนกลับ',
              ja: '戻る',
              ko: '이전으로',
              zh: '返回上一步',
              vi: 'Quay lại',
              hi: 'पीछे जाएँ',
              es: 'Volver',
              en: 'Back',
            })}
          </button>
        </div>
      )}
    </section>
  );
};
