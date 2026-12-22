import React, { useState } from 'react';
import { ArrowRight, Check, Heart, Sparkles, X } from 'lucide-react';
import { Language, LifeTopic, PortalId, UserProfile } from '../types';
import { AVATARS, t } from '../lib/i18n';
import { AvatarBadge } from './BrandVisuals';
import { COMPANION_3D_OPTIONS, Companion3DKind } from './SanctuaryCompanion3D';

interface WelcomeOnboardingProps {
  lang: Language;
  profile: UserProfile;
  isGoogleAuth: boolean;
  authBusy: boolean;
  companion: Companion3DKind;
  justLoggedIn: boolean;
  showFirstVisit: boolean;
  onDismissFirstVisit: () => void;
  onDismissPostLogin: () => void;
  onSelectAvatar: (avatarId: string) => void;
  onSelectTopic: (topic: LifeTopic) => void;
  onSelectCompanion: (kind: Companion3DKind) => void;
  onGoogleSignIn: () => Promise<void>;
  onSelectPortal: (portal: PortalId) => void;
}

const MOOD_CARDS: {
  id: LifeTopic;
  targetPortal: PortalId;
  accent: string;
  label: Record<Language, string>;
  note: Record<Language, string>;
}[] = [
  {
    id: 'relationship',
    targetPortal: 'tarot',
    accent: 'border-rose-300/80 dark:border-rose-700/70 bg-rose-50/70 dark:bg-rose-950/25',
    label: {
      th: 'ความรักและความอบอุ่น',
      ja: '愛とやさしい絆',
      ko: '사랑과 따뜻한 인연',
      zh: '愛與溫柔關係',
      vi: 'Tình Yêu & Sự Ấm Áp',
      hi: 'प्रेम और अपनत्व',
      es: 'Amor y Cercanía',
      en: 'Love & Connection',
    },
    note: {
      th: 'เปิดไพ่เพื่อเข้าใจหัวใจตัวเองและคนสำคัญ',
      ja: 'タロットで心の声と大切な人への光を',
      ko: '타로로 내 마음과 소중한 인연을 살펴요',
      zh: '用塔羅看見內心與重要之人的溫柔方向',
      vi: 'Rút lá Tarot lắng nghe trái tim mình',
      hi: 'टैरो के साथ अपने मन और रिश्तों को समझें',
      es: 'Escucha tu corazón con una carta de Tarot',
      en: 'Draw a gentle Tarot card for your heart',
    },
  },
  {
    id: 'peace',
    targetPortal: 'crystal',
    accent: 'border-pink-300/80 dark:border-pink-700/70 bg-pink-50/70 dark:bg-pink-950/25',
    label: {
      th: 'พักใจและเติมพลัง',
      ja: '心をほどく癒やし',
      ko: '마음의 평온과 쉼',
      zh: '靜心療癒與充電',
      vi: 'Bình An & Thư Giãn',
      hi: 'मन की शांति और सुकून',
      es: 'Calma y Claridad',
      en: 'Calm & Soft Strength',
    },
    note: {
      th: 'เลือกคริสตัลคู่ใจให้วันนี้เบาสบายขึ้น',
      ja: '今の気持ちに寄り添うクリスタルを',
      ko: '오늘 나를 감싸 줄 원석을 만나 보세요',
      zh: '挑選一顆溫柔陪伴你的今日水晶',
      vi: 'Chọn viên đá dịu dàng nâng đỡ hôm nay',
      hi: 'आज के सुकून के लिए अपना क्रिस्टल चुनें',
      es: 'Elige un cristal suave para tu día',
      en: 'Receive a soothing crystal for today',
    },
  },
  {
    id: 'financial',
    targetPortal: 'lottery',
    accent: 'border-amber-300/80 dark:border-amber-700/70 bg-amber-50/70 dark:bg-amber-950/25',
    label: {
      th: 'โชคลาภและความอุดมสมบูรณ์',
      ja: '豊かさと幸運の流れ',
      ko: '풍요와 기분 좋은 행운',
      zh: '好運與豐盛祝福',
      vi: 'May Mắn & Sung Túc',
      hi: 'सौभाग्य और समृद्धि',
      es: 'Suerte y Abundancia',
      en: 'Luck & Abundance',
    },
    note: {
      th: 'ค้นหาเลขนำโชคและโอกาสดีๆ ของวันนี้',
      ja: 'あなたに寄り添う幸運の数字を',
      ko: '나만의 기분 좋은 행운 숫자를 만나요',
      zh: '看看今天屬於你的幸運數字靈感',
      vi: 'Khám phá những con số mang niềm vui hôm nay',
      hi: 'आज के शुभ अंक और नए अवसर देखें',
      es: 'Descubre tus números brillantes de hoy',
      en: 'Explore bright lucky numbers tuned to you',
    },
  },
  {
    id: 'work',
    targetPortal: 'birthday',
    accent: 'border-teal-300/80 dark:border-teal-700/70 bg-teal-50/70 dark:bg-teal-950/25',
    label: {
      th: 'เริ่มต้นบทใหม่อย่างมั่นใจ',
      ja: '新しい一歩と自信',
      ko: '설레는 새로운 시작',
      zh: '自信展開新篇章',
      vi: 'Khởi Đầu Mới Tự Tin',
      hi: 'नई शुरुआत और आत्मविश्वास',
      es: 'Un Nuevo Comienzo',
      en: 'A Bright Fresh Start',
    },
    note: {
      th: 'อ่านเรื่องราววันเกิดและจุดแข็งที่อยู่ในตัวคุณ',
      ja: 'あなたの誕生日ストーリーと強みをひらく',
      ko: '나의 생일 이야기와 타고난 빛을 발견해요',
      zh: '打開你的生日物語，看見天生光芒',
      vi: 'Mở câu chuyện ngày sinh và thế mạnh riêng',
      hi: 'अपनी जन्म कहानी और स्वाभाविक शक्ति जानें',
      es: 'Abre tu historia natal y tus fortalezas',
      en: 'Open your Birthday Story & hidden strengths',
    },
  },
];

export const WelcomeOnboarding: React.FC<WelcomeOnboardingProps> = ({
  lang,
  profile,
  isGoogleAuth,
  authBusy,
  companion,
  justLoggedIn,
  showFirstVisit,
  onDismissFirstVisit,
  onDismissPostLogin,
  onSelectAvatar,
  onSelectTopic,
  onSelectCompanion,
  onGoogleSignIn,
  onSelectPortal,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [pickedPortal, setPickedPortal] = useState<PortalId>('tarot');

  const storyAvatars = AVATARS.filter((a) => a.category === 'story');
  const featuredIds: Companion3DKind[] = ['cat', 'bird', 'golden', 'corgi', 'shiba', 'husky'];
  const featuredPets = featuredIds
    .map((id) => COMPANION_3D_OPTIONS.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  // Post-login warm celebration card (answers "after login what happens")
  if (justLoggedIn) {
    const firstName = profile.name ? profile.name.split(' ')[0] : '';
    return (
      <section className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#FFF8EE] via-white to-[#FDF2F8] dark:from-[#221D19] dark:via-[#191816] dark:to-[#241821] border border-amber-200/80 dark:border-amber-800/50 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <AvatarBadge avatarId={profile.avatarId} size="lg" />
            <div className="space-y-1 min-w-0">
              <div className="text-xs font-medium text-amber-800 dark:text-amber-300">
                {t(lang, {
                  th: 'พื้นที่ส่วนตัวของคุณพร้อมต้อนรับแล้ว',
                  ja: 'あなた専用の空間が整いました',
                  ko: '나만의 아늑한 공간이 준비되었어요',
                  zh: '專屬於你的溫暖小天地已準備就緒',
                  vi: 'Không gian riêng ấm áp của bạn đã sẵn sàng',
                  hi: 'आपका अपना शांत संसार तैयार है',
                  es: 'Tu espacio personal ya está listo para ti',
                  en: 'Your personal space is ready',
                })}
              </div>
              <h2 className="text-xl sm:text-2xl font-display font-semibold text-stone-900 dark:text-stone-50">
                {t(lang, {
                  th: `ยินดีต้อนรับนะ${firstName ? ` ${firstName}` : ''} ✨ วันนี้อยากเริ่มต้นที่ห้องไหนดี?`,
                  ja: `ようこそ${firstName ? `、${firstName}さん` : ''}。今日はどの扉から始めましょうか？`,
                  ko: `환영해요${firstName ? `, ${firstName}님` : ''}. 오늘은 어떤 공간부터 열어볼까요?`,
                  zh: `歡迎回家${firstName ? `，${firstName}` : ''}。今天想先走進哪一扇溫暖的門？`,
                  vi: `Chào mừng ${firstName || 'bạn'} đến nhà. Hôm nay bạn muốn ghé căn phòng nào trước?`,
                  hi: `स्वागत है${firstName ? `, ${firstName}` : ''}। आज किस कक्ष से शुरुआत करना चाहेंगी?`,
                  es: `Bienvenida${firstName ? `, ${firstName}` : ''}. ¿Qué habitación quieres abrir primero hoy?`,
                  en: `Welcome home${firstName ? `, ${firstName}` : ''}. Where would your heart like to begin?`,
                })}
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400">
                {t(lang, {
                  th: 'อวาตาร์ วันเกิด คำทำนายที่เก็บไว้ และสัตว์เลี้ยง 3D จะอยู่เคียงข้างคุณทุกครั้งที่กลับมา',
                  ja: '選んだアバター・お誕生日・保存したメッセージ・3Dの相棒がいつでもあなたを迎えます。',
                  ko: '고른 아바타, 생일 이야기, 간직한 메시지, 3D 친구가 언제든 함께해요.',
                  zh: '你挑選的角色頭像、生日星光、收藏的祝福與 3D 小夥伴都會一直陪伴著你。',
                  vi: 'Ảnh đại diện, câu chuyện ngày sinh, lời nhắn đã lưu và thú cưng 3D sẽ luôn ở bên bạn.',
                  hi: 'आपका अवतार, जन्म कहानी, सहेजे संदेश और 3D साथी हर बार आपके साथ रहेंगे।',
                  es: 'Tu avatar, tu historia natal, tus mensajes guardados y tu compañero 3D te acompañan siempre.',
                  en: 'Your chosen character avatar, birthday story, saved keepsakes, and 3D companion stay with you on every visit.',
                })}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissPostLogin}
            aria-label="Dismiss welcome"
            className="p-2 rounded-lg text-stone-500 hover:bg-stone-200/70 dark:hover:bg-stone-800 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              onDismissPostLogin();
              onSelectPortal('birthday');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#E07A5F] text-white hover:opacity-90 transition-opacity min-h-[42px]"
          >
            <span>
              {t(lang, {
                th: 'เปิดเรื่องราววันเกิดของฉัน',
                ja: 'わたしの誕生日ストーリーへ',
                ko: '나의 생일 이야기 열기',
                zh: '打開我的生日物語',
                vi: 'Mở Câu Chuyện Ngày Sinh',
                hi: 'मेरी जन्म कहानी खोलें',
                es: 'Abrir Mi Historia Natal',
                en: 'Open My Birthday Story',
              })}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              onDismissPostLogin();
              onSelectPortal('tarot');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#BE123C] text-white hover:opacity-90 transition-opacity min-h-[42px]"
          >
            <span>
              {t(lang, {
                th: 'หยิบไพ่ทาโรต์ใบแรก',
                ja: '最初のタロットを引く',
                ko: '첫 타로 카드 뽑기',
                zh: '抽一張今日塔羅',
                vi: 'Rút Lá Tarot Đầu Tiên',
                hi: 'पहला टैरो कार्ड चुनें',
                es: 'Sacar Mi Primera Carta',
                en: 'Draw First Tarot Card',
              })}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              onDismissPostLogin();
              onSelectPortal('crystal');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#EC4899] text-white hover:opacity-90 transition-opacity min-h-[42px]"
          >
            <span>
              {t(lang, {
                th: 'รับคริสตัลประจำวัน',
                ja: '今日のクリスタルを選ぶ',
                ko: '오늘의 크리스탈 받기',
                zh: '領取今日水晶',
                vi: 'Nhận Viên Đá Hôm Nay',
                hi: 'आज का क्रिस्टल चुनें',
                es: 'Elegir Mi Cristal',
                en: 'Pick Today’s Crystal',
              })}
            </span>
          </button>
        </div>
      </section>
    );
  }

  if (!showFirstVisit) return null;

  return (
    <section
      aria-label="Welcome guide"
      className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 space-y-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-medium text-rose-700 dark:text-rose-300">
            {t(lang, {
              th: `ยินดีต้อนรับสู่ Karmakura · ขั้นตอนที่ ${step} จาก 3`,
              ja: `Karmakura へようこそ · ステップ ${step} / 3`,
              ko: `Karmakura에 오신 것을 환영해요 · ${step} / 3단계`,
              zh: `歡迎來到 Karmakura · 第 ${step} / 3 步`,
              vi: `Chào mừng đến với Karmakura · Bước ${step} / 3`,
              hi: `Karmakura में स्वागत है · चरण ${step} / 3`,
              es: `Bienvenida a Karmakura · Paso ${step} de 3`,
              en: `Welcome to Karmakura · Step ${step} of 3`,
            })}
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-semibold text-stone-900 dark:text-stone-50">
            {step === 1 &&
              t(lang, {
                th: 'วันนี้หัวใจของคุณกำลังมองหาอะไรอยู่?',
                ja: '今日、あなたの心がいちばん望んでいることは？',
                ko: '오늘 내 마음이 가장 바라는 순간은 무엇인가요?',
                zh: '今天，你的心最渴望收到哪一份溫柔禮物？',
                vi: 'Hôm nay trái tim bạn đang mong chờ điều gì nhất?',
                hi: 'आज आपका मन सबसे ज़्यादा क्या पाना चाहता है?',
                es: '¿Qué desea sentir tu corazón hoy?',
                en: 'What would feel most comforting to your heart today?',
              })}
            {step === 2 &&
              t(lang, {
                th: 'เลือกอวาตาร์ตัวละครและเพื่อนสัตว์ 3D คู่ใจของคุณ',
                ja: '物語のアバターと、そばにいる3Dの相棒を選ぼう',
                ko: '이야기 속 아바타와 함께 놀 3D 친구를 골라 보세요',
                zh: '挑選你的故事角色頭像，以及陪伴你的 3D 小動物',
                vi: 'Chọn nhân vật đại diện và người bạn thú cưng 3D của riêng bạn',
                hi: 'अपना कहानी-प्रेरित अवतार और 3D साथी चुनें',
                es: 'Elige tu avatar de historia y tu compañero 3D',
                en: 'Choose your story-inspired avatar & 3D companion',
              })}
            {step === 3 &&
              t(lang, {
                th: 'เก็บพื้นที่อันอบอุ่นนี้ไว้กับคุณทุกครั้งที่กลับมา',
                ja: 'いつでも戻ってこられる、あなただけの居場所に',
                ko: '언제 돌아와도 나를 기억해 주는 공간으로 남겨 두세요',
                zh: '保存你的專屬空間，每次回來都溫柔如初',
                vi: 'Giữ lại không gian ấm áp này cho mỗi lần ghé thăm',
                hi: 'अपना शांत संसार सहेजें ताकि हर बार वही अपनापन मिले',
                es: 'Guarda tu espacio personal para cada vez que vuelvas',
                en: 'Keep your cozy space waiting whenever you return',
              })}
          </h2>
        </div>

        <button
          type="button"
          onClick={onDismissFirstVisit}
          aria-label="Skip welcome guide"
          className="p-2 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Step 1: Choose Heart Mood */}
      {step === 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {MOOD_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => {
                onSelectTopic(card.id);
                setPickedPortal(card.targetPortal);
                setStep(2);
              }}
              className={`text-left p-4 rounded-xl border transition-transform hover:-translate-y-0.5 space-y-1.5 ${card.accent}`}
            >
              <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                {card.label[lang]}
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                {card.note[lang]}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Step 2: Pick Story Avatar + 3D Companion */}
      {step === 2 && (
        <div className="space-y-5">
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
            {storyAvatars.map((av) => {
              const selected = profile.avatarId === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => onSelectAvatar(av.id)}
                  className={`p-2.5 rounded-xl border flex flex-col items-center gap-2 text-center transition-colors ${
                    selected
                      ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/30 dark:border-rose-400'
                      : 'border-stone-200 dark:border-stone-800 hover:border-stone-400 dark:hover:border-stone-600'
                  }`}
                >
                  <AvatarBadge avatarId={av.id} size="lg" />
                  <span className="text-[12px] font-medium text-stone-800 dark:text-stone-200 leading-snug whitespace-normal">
                    {av.label[lang]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="text-xs font-medium text-stone-600 dark:text-stone-400">
              {t(lang, {
                th: 'เลือกเพื่อน 3D ที่อยากให้อยู่บนหน้าจอ (แตะตัวน้องเพื่อเล่นได้!)',
                ja: '画面で遊ぶ3Dの相棒を選ぶ（タップで反応します）',
                ko: '화면에서 함께 놀 3D 친구 선택 (탭하면 반응해요!)',
                zh: '挑選陪你在畫面上玩耍的 3D 小動物（點擊就能互動！）',
                vi: 'Chọn người bạn 3D sống động trên màn hình (chạm để chơi cùng!)',
                hi: 'स्क्रीन पर साथ रहने वाला 3D साथी चुनें (खेलने के लिए टैप करें!)',
                es: 'Elige tu compañero 3D en pantalla (¡tócalo para jugar!)',
                en: 'Pick a live 3D companion (tap them anytime to play!)',
              })}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {featuredPets.map((pet) => {
                const selected = companion === pet.id;
                return (
                  <button
                    key={pet.id}
                    type="button"
                    onClick={() => onSelectCompanion(pet.id)}
                    className={`p-3 rounded-xl border text-left transition-colors flex items-start justify-between gap-2 ${
                      selected
                        ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30 dark:border-amber-400'
                        : 'border-stone-200 dark:border-stone-800 hover:bg-stone-50 dark:hover:bg-stone-800/60'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="text-xs font-semibold text-stone-900 dark:text-stone-100">
                        {pet.label[lang]}
                      </div>
                      <div className="text-[11px] text-stone-600 dark:text-stone-400 leading-snug">
                        {pet.behaviorHint[lang]}
                      </div>
                    </div>
                    {selected && <Check className="w-4 h-4 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-xs font-medium text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
            >
              {t(lang, {
                th: '← ย้อนกลับ',
                ja: '← 戻る',
                ko: '← 이전',
                zh: '← 返回',
                vi: '← Quay lại',
                hi: '← पीछे',
                es: '← Atrás',
                en: '← Back',
              })}
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#1E3A8A] text-white dark:bg-[#C6A052] dark:text-[#121110] min-h-[42px]"
            >
              <span>
                {t(lang, {
                  th: 'ขั้นตอนสุดท้าย',
                  ja: 'さいごのステップへ',
                  ko: '마지막 단계로',
                  zh: '下一步',
                  vi: 'Bước cuối cùng',
                  hi: 'अंतिम चरण',
                  es: 'Último paso',
                  en: 'Continue',
                })}
              </span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Sign In or Step Right Inside */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-[#EFECE5]/75 dark:bg-[#141311] border border-stone-200/80 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <AvatarBadge avatarId={profile.avatarId} size="lg" />
              <div className="space-y-1">
                <div className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                  {t(lang, {
                    th: 'เมื่อเข้าสู่ระบบแล้วจะเกิดอะไรขึ้น?',
                    ja: 'ログインするとどうなりますか？',
                    ko: '로그인하면 어떤 점이 좋아지나요?',
                    zh: '登入之後會有什麼貼心體驗？',
                    vi: 'Điều gì đang chờ bạn sau khi đăng nhập?',
                    hi: 'लॉगिन करने के बाद क्या होगा?',
                    es: '¿Qué sucede después de iniciar sesión?',
                    en: 'What happens after you sign in?',
                  })}
                </div>
                <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed max-w-xl">
                  {t(lang, {
                    th: 'Karmakura จะทักทายคุณด้วยชื่อและสภาพอากาศใกล้คุณ เก็บอวาตาร์ เรื่องราววันเกิด บันทึกคำทำนาย และสัตว์เลี้ยง 3D ไว้ให้พร้อมเสมอ — หรือจะเริ่มเที่ยวชมฟรีทันทีโดยไม่ล็อกอินก็ได้เช่นกัน',
                    ja: 'お名前と地域の天気でやさしくお迎えし、選んだアバター・誕生日ストーリー・お気に入りの記録・3Dの相棒をいつでも呼び出せます。ログインせずそのまま無料で楽しむこともできます。',
                    ko: '내 이름과 주변 날씨로 따뜻하게 인사해 주고, 아바타·생일 이야기·간직한 리딩·3D 친구가 그대로 이어집니다. 로그인 없이 바로 둘러보셔도 괜찮아요.',
                    zh: '我們會用你的名字與當地天氣溫柔問候，為你保留角色頭像、生日物語、收藏祝福與 3D 小動物；你也可以不登入，直接免費展開旅程。',
                    vi: 'Karmakura sẽ chào bạn theo tên và thời tiết nơi bạn ở, giữ nguyên nhân vật, câu chuyện ngày sinh và thú cưng 3D. Hoặc bạn có thể khám phá ngay hoàn toàn miễn phí.',
                    hi: 'Karmakura आपके नाम और स्थानीय मौसम के साथ स्वागत करेगा, और आपका अवतार, जन्म कहानी व 3D साथी सहेज कर रखेगा—या आप बिना लॉगिन के भी तुरंत शुरू कर सकती हैं।',
                    es: 'Te saludaremos por tu nombre junto al clima cerca de ti, guardando tu avatar, tu historia natal y tu compañero 3D. También puedes entrar gratis ahora sin iniciar sesión.',
                    en: 'We greet you by name alongside your local weather and keep your avatar, Birthday Story, saved keepsakes, and 3D companion ready across visits—or step right in freely without signing in.',
                  })}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="text-xs font-medium text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
            >
              ←
            </button>
            <div className="flex flex-wrap items-center gap-2.5">
              {!isGoogleAuth && (
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void onGoogleSignIn()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#22201D] text-stone-900 dark:text-stone-100 hover:border-amber-500 transition-colors min-h-[44px]"
                >
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>
                    {t(lang, {
                      th: 'เข้าสู่ระบบด้วย Google',
                      ja: 'Google でつづける',
                      ko: 'Google로 시작하기',
                      zh: '使用 Google 登入保存',
                      vi: 'Đăng nhập bằng Google',
                      hi: 'Google से जुड़ें',
                      es: 'Continuar con Google',
                      en: 'Continue with Google',
                    })}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  onDismissFirstVisit();
                  onSelectPortal(pickedPortal);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium rounded-lg bg-[#1E3A8A] text-white dark:bg-[#C6A052] dark:text-[#121110] min-h-[44px]"
              >
                <Heart className="w-3.5 h-3.5" />
                <span>
                  {t(lang, {
                    th: 'เริ่มการเดินทางของฉันเลย',
                    ja: 'わたしの旅をはじめる',
                    ko: '지금 바로 시작하기',
                    zh: '立即展開我的旅程',
                    vi: 'Bắt Đầu Hành Trình Của Tôi',
                    hi: 'अपनी यात्रा शुरू करें',
                    es: 'Comenzar Mi Recorrido',
                    en: 'Begin My Journey',
                  })}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
