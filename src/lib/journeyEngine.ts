import { Language, PortalId, UserProfile } from '../types';
import { isRtlLanguage, t } from './i18n';
import { buildLifeChronicle } from './lifeChronicle';
import { computeMeridianReading } from './meridianEngine';
import { TAROT_DECK } from '../data/tarotDeck';
import { DREAM_BOOK } from '../data/dreamBook';
import { getDailySacredVerse, pickSacredText, SACRED_TRADITIONS } from '../data/sacredWisdomData';
import { AmbientSoundscapeId } from './jungleAudioEngine';

export const WELCOME_VIDEO_SEEN_KEY = 'karmakura_welcome_video_seen_v1';

export type JourneyStepId = 'birthday' | 'tarot' | 'dream' | 'lottery' | 'wisdom' | 'meridian';

export const JOURNEY_STEPS: JourneyStepId[] = [
  'birthday',
  'tarot',
  'dream',
  'lottery',
  'wisdom',
  'meridian',
];

export interface JourneyBirthdayData {
  dob: string;
  ageLine: string;
  livingDays: number;
  fullMoons: number;
  archetypeTitle: string;
  chapterLabel: string;
  weekday: string;
  zodiac: string;
  element: string;
  lifePathNumber: number;
}

export interface JourneyTarotData {
  cardName: string;
  romanNumeral: string;
  reversed: boolean;
  deckTheme: string;
  summary: string;
  actionHint: string;
}

export interface JourneyDreamData {
  symbolTitle: string;
  omenLabel: string;
  summary: string;
  luckyNumbers: string[];
  viaVoice?: boolean;
}

export interface JourneyLotteryData {
  marketLabel: string;
  numbers: string[];
  bonusNumbers: string[];
  rationale: string;
}

export interface JourneyWisdomData {
  traditionLabel: string;
  source: string;
  quote: string;
  practice: string;
}

export interface JourneyMeridianData {
  passageRoman: string;
  passageTitle: string;
  elementalManner: string;
  countdownFull: string;
  crossroadsWindow: string;
  guidingVow: string;
}

export interface JourneySessionDossier {
  birthday?: JourneyBirthdayData;
  tarot?: JourneyTarotData;
  dream?: JourneyDreamData;
  lottery?: JourneyLotteryData;
  wisdom?: JourneyWisdomData;
  meridian?: JourneyMeridianData;
}

export interface ResolvedJourneyDossier {
  birthday: JourneyBirthdayData;
  tarot: JourneyTarotData;
  dream: JourneyDreamData;
  lottery: JourneyLotteryData;
  wisdom: JourneyWisdomData;
  meridian: JourneyMeridianData;
}

export function getJourneySoundscapeForPortal(
  portal: PortalId | string
): Exclude<AmbientSoundscapeId, 'mute'> {
  switch (portal) {
    case 'birthday':
    case 'meridian':
      return 'observatory';
    case 'tarot':
    case 'wisdom':
      return 'temple_bowl';
    case 'dream':
      return 'night_rain';
    case 'lottery':
      return 'celestial';
    default:
      return 'observatory';
  }
}

export function getJourneyStepLabel(step: JourneyStepId, lang: Language): string {
  switch (step) {
    case 'birthday':
      return t(lang, {
        th: 'แสงชีวิต',
        ja: '誕生の光',
        ko: '생명의 빛',
        zh: '生命之光',
        vi: 'Ánh Sáng Sinh Nhật',
        hi: 'जीवन प्रकाश',
        es: 'Luz Viva',
        en: 'Living Light',
      });
    case 'tarot':
      return t(lang, {
        th: 'เปิดไพ่ทาโรต์',
        ja: 'タロット',
        ko: '타로 뽑기',
        zh: '塔羅抽牌',
        vi: 'Rút Bài Tarot',
        hi: 'टैरो कार्ड',
        es: 'Tarot',
        en: 'Tarot Draw',
      });
    case 'dream':
      return t(lang, {
        th: 'ทำนายฝัน',
        ja: '夢占い',
        ko: '꿈 해몽',
        zh: '解夢徵兆',
        vi: 'Giải Mộng',
        hi: 'स्वप्न संकेत',
        es: 'Sueños',
        en: 'Dream Symbol',
      });
    case 'lottery':
      return t(lang, {
        th: 'เลขนำโชค',
        ja: '幸運の数字',
        ko: '행운 번호',
        zh: '幸運號碼',
        vi: 'Số May Mắn',
        hi: 'शुभ अंक',
        es: 'Números',
        en: 'Lucky Numbers',
      });
    case 'wisdom':
      return t(lang, {
        th: 'ปัญญาศักดิ์สิทธิ์',
        ja: '聖なる叡智',
        ko: '성스러운 지혜',
        zh: '聖賢箴言',
        vi: 'Trí Tuệ Thiêng',
        hi: 'पवित्र ज्ञान',
        es: 'Sabiduría',
        en: 'Sacred Wisdom',
      });
    case 'meridian':
      return t(lang, {
        th: 'หอดูดาวเมอริเดียน',
        ja: 'メリディアン天文台',
        ko: '메리디안 천문대',
        zh: '子午線天文台',
        vi: 'Đài Meridian',
        hi: 'मेरिडियन वेधशाला',
        es: 'Meridiano',
        en: 'Meridian',
      });
  }
}

export function getJourneyStepCue(step: JourneyStepId, lang: Language): string {
  switch (step) {
    case 'birthday':
      return t(lang, {
        th: 'สำรวจแสงชีวิตและวันเกิดของคุณ แล้วไปต่อยังไพ่ทาโรต์',
        ja: 'あなたの誕生の光を確認したら、タロットの領域へ進みましょう。',
        ko: '생년월일의 생명의 빛을 확인한 뒤 타로 여정으로 이어가세요.',
        zh: '查看您的生命之光與星盤印記，完成後前往下一聖域。',
        vi: 'Chiêm nghiệm Ánh Sáng Sinh Nhật của bạn rồi bước sang Tarot.',
        hi: 'अपने जीवन-प्रकाश को देखें और अगले पड़ाव पर आगे बढ़ें।',
        es: 'Explora tu Luz Viva de nacimiento y continúa al siguiente reino.',
        en: 'Explore your Living Light milestone, then continue to Tarot.',
      });
    case 'tarot':
      return t(lang, {
        th: 'เลือกเปิดไพ่จากสำรับเพื่อรับคำชี้แนะประจำการเดินทางนี้',
        ja: 'デッキからカードを引いて、今日の導きを受け取りましょう。',
        ko: '덱에서 카드를 뽑아 이번 여정의 타로 메시지를 받아보세요.',
        zh: '從牌陣抽取一張塔羅牌，為此行留下啟示。',
        vi: 'Rút một lá Tarot từ bộ bài để nhận thông điệp cho hành trình.',
        hi: 'इस यात्रा के मार्गदर्शन के लिए डेक से एक टैरो कार्ड चुनें।',
        es: 'Elige una carta del mazo para recibir tu guía de hoy.',
        en: 'Draw a card from the deck to seal your Tarot sign.',
      });
    case 'dream':
      return t(lang, {
        th: 'พิมพ์ พูดผ่านไมโครโฟน หรือแตะสัญลักษณ์ความฝันที่สะท้อนใจคุณ',
        ja: '夢のキーワードを入力または音声で話し、象徴を選んでください。',
        ko: '꿈 상징을 검색하거나 마이크로 말하여 가장 가까운 상징을 선택하세요.',
        zh: '輸入、語音說出或點選與您共鳴的夢境符號。',
        vi: 'Tìm, nói qua micro hoặc chạm vào biểu tượng giấc mơ đồng điệu.',
        hi: 'अपने स्वप्न का प्रतीक चुनें, लिखें या माइक से बोलें।',
        es: 'Busca, dicta con el micrófono o toca el símbolo de tu sueño.',
        en: 'Speak, search, or pick a dream symbol that resonates with you.',
      });
    case 'lottery':
      return t(lang, {
        th: 'สุ่มชุดเลขนำโชคในตลาดที่คุณเลือกเพื่อบันทึกไว้ในม้วนชะตา',
        ja: 'お好みの市場で幸運の数字セットを生成しましょう。',
        ko: '원하는 국가의 행운 번호 조합을 생성해 여정에 담아보세요.',
        zh: '為您偏好的市場產生一組專屬幸運號碼。',
        vi: 'Tạo bộ số may mắn theo thị trường bạn chọn để lưu vào cuộn định mệnh.',
        hi: 'अपने पसंदीदा बाजार के लिए शुभ अंकों का सेट तैयार करें।',
        es: 'Genera tu conjunto de números de la suerte en el mercado que elijas.',
        en: 'Draw a harmonic number set in your preferred market.',
      });
    case 'wisdom':
      return t(lang, {
        th: 'เลือกสายธรรมและรับโอวาทศักดิ์สิทธิ์ที่สงบใจสำหรับวันนี้',
        ja: '伝統を選び、心に響く聖なる一節を受け取りましょう。',
        ko: '전통을 선택하고 오늘 마음을 밝혀줄 성스러운 구절을 받아보세요.',
        zh: '選擇一脈智慧傳統，領受今日的靜心箴言。',
        vi: 'Chọn truyền thống và đón nhận câu kệ thiêng cho hôm nay.',
        hi: 'अपनी परंपरा चुनें और आज का पवित्र वचन प्राप्त करें।',
        es: 'Elige una tradición y recibe tu verso de sabiduría sagrada.',
        en: 'Choose a tradition and receive a sacred verse for your scroll.',
      });
    case 'meridian':
      return t(lang, {
        th: 'ตรวจดูสัญญาณแห่งหอดูดาวเมอริเดียน จากนั้นคลี่ม้วนรายงานชะตาฉบับสมบูรณ์',
        ja: 'メリディアン天文台の標と時標を確認し、運命の巻物を開きましょう。',
        ko: '메리디안 통과의 표식과 카운트다운을 확인하고 최종 두루마리를 펼치세요.',
        zh: '檢視您的子午線星象印記，準備展開完整的命運卷軸。',
        vi: 'Chiêm ngưỡng Dấu Hiệu Hành Trình Meridian và mở Cuộn Định Mệnh.',
        hi: 'अपना मेरिडियन संकेत देखें और अंतिम प्रकाशित स्क्रॉल खोलें।',
        es: 'Contempla tu Signo de Tránsito en el Meridiano y despliega tu pergamino.',
        en: 'Review your Meridian Passage Sign, then unfurl your Illuminated Scroll.',
      });
  }
}

export function getJourneySoundscapeLabel(
  soundscape: Exclude<AmbientSoundscapeId, 'mute'>,
  lang: Language
): string {
  switch (soundscape) {
    case 'observatory':
      return t(lang, {
        th: 'ลมหอดูดาว',
        ja: '天文台の風',
        ko: '천문대 바람',
        zh: '天文台夜風',
        vi: 'Gió Đài Thiên Văn',
        hi: 'वेधशाला पवन',
        es: 'Viento del Observatorio',
        en: 'Observatory Wind',
      });
    case 'temple_bowl':
      return t(lang, {
        th: 'ขันทิเบตแห่งอาราม',
        ja: 'シンギングボウル',
        ko: '사원 싱잉볼',
        zh: '古寺頌缽',
        vi: 'Chuông Thiền Viện',
        hi: 'सिंगिंग बाउल',
        es: 'Cuenco Tibetano',
        en: 'Temple Singing Bowl',
      });
    case 'night_rain':
      return t(lang, {
        th: 'สายฝนยามค่ำ',
        ja: '夜の雨音',
        ko: '밤비 소리',
        zh: '夜雨落簷',
        vi: 'Mưa Đêm',
        hi: 'रात की बारिश',
        es: 'Lluvia Nocturna',
        en: 'Night Rain',
      });
    case 'celestial':
      return t(lang, {
        th: 'ระฆังดาราอันอ่อนโยน',
        ja: '星界のチャイム',
        ko: '천상의 차임',
        zh: '星界輕鈴',
        vi: 'Chuông Tinh Tú',
        hi: 'खगोलीय झंकार',
        es: 'Campanas Celestiales',
        en: 'Celestial Chimes',
      });
    default:
      return 'Sanctuary Ambience';
  }
}

export function hasSeenWelcomeVideo(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(WELCOME_VIDEO_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

export function markWelcomeVideoSeen(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WELCOME_VIDEO_SEEN_KEY, '1');
  } catch {
    // ignore storage failures
  }
}

/**
 * Resolves a complete, never-blank Destiny Scroll dossier by combining
 * captured live session results with deterministic fallbacks from the user's profile.
 */
export function resolveCompleteDossier(
  partial: JourneySessionDossier,
  profile: UserProfile,
  lang: Language
): ResolvedJourneyDossier {
  const effectiveDob =
    profile.dob && /^\d{4}-\d{2}-\d{2}$/.test(profile.dob) ? profile.dob : '1994-05-14';
  const displayName = (profile.nickname || profile.name || '').trim();
  const chronicle = buildLifeChronicle(effectiveDob, profile.gender || 'unspecified', displayName, lang);

  const birthday: JourneyBirthdayData = partial.birthday || {
    dob: effectiveDob,
    ageLine:
      chronicle?.ageLine ||
      t(lang, {
        th: 'บันทึกแสงชีวิตแห่งดวงดาว',
        ja: '星々の光の記録',
        ko: '별빛의 생애 기록',
        zh: '星辰生命之光',
        vi: 'Biên Niên Ánh Sáng',
        hi: 'जीवन प्रकाश अभिलेख',
        es: 'Crónica de Luz Viva',
        en: 'Living Light Chronicle',
      }),
    livingDays: chronicle?.totalDaysLived ?? 11200,
    fullMoons: chronicle?.fullMoonsWitnessed ?? 380,
    archetypeTitle: chronicle?.archetypeTitle || 'Karmakura Seeker',
    chapterLabel: chronicle?.chapterLabel || '',
    weekday: chronicle?.astro.weekday.name[lang] || '',
    zodiac: chronicle?.astro.westernSign.name[lang] || '',
    element: chronicle?.astro.element[lang] || '',
    lifePathNumber: chronicle?.astro.lifePathNumber ?? 7,
  };

  const fallbackTarot = TAROT_DECK[(birthday.lifePathNumber + new Date().getDate()) % TAROT_DECK.length];
  const tarot: JourneyTarotData = partial.tarot || {
    cardName: fallbackTarot.name[lang],
    romanNumeral: fallbackTarot.numeral,
    reversed: false,
    deckTheme: 'classic',
    summary: fallbackTarot.uprightMeaning[lang],
    actionHint: fallbackTarot.actionHint[lang],
  };

  const fallbackDream = DREAM_BOOK[(birthday.lifePathNumber + 2) % DREAM_BOOK.length];
  const dream: JourneyDreamData = partial.dream || {
    symbolTitle: fallbackDream.title[lang],
    omenLabel:
      fallbackDream.omen === 'auspicious'
        ? t(lang, {
            th: 'นิมิตมงคล',
            ja: '吉兆',
            ko: '길몽',
            zh: '吉祥夢兆',
            vi: 'Điềm Lành',
            hi: 'शुभ संकेत',
            es: 'Buen Augurio',
            en: 'Auspicious Sign',
          })
        : t(lang, {
            th: 'สัญญาณเตือนใจอย่างอ่อนโยน',
            ja: '静かな気づき',
            ko: '성찰의 징조',
            zh: '靜心啟示',
            vi: 'Lời Nhắc Nhẹ',
            hi: 'सचेत संकेत',
            es: 'Señal Reflexiva',
            en: 'Reflective Sign',
          }),
    summary: fallbackDream.meaning[lang],
    luckyNumbers: fallbackDream.luckyNumbers.slice(0, 4),
  };

  const seedDay = Number(effectiveDob.split('-')[2] || 14);
  const defaultNumbers = [
    String(((seedDay * 3) % 69) + 1).padStart(2, '0'),
    String(((birthday.lifePathNumber * 7) % 69) + 1).padStart(2, '0'),
    String(((seedDay + 19) % 69) + 1).padStart(2, '0'),
    String(((seedDay + 37) % 69) + 1).padStart(2, '0'),
    String(((seedDay + 52) % 69) + 1).padStart(2, '0'),
  ];
  const lottery: JourneyLotteryData = partial.lottery || {
    marketLabel: t(lang, {
      th: 'ชุดเลขสมดุลแห่งดวงดาว',
      ja: '調和の幸運セット',
      ko: '조화로운 행운 세트',
      zh: '星象調和幸運組',
      vi: 'Bộ Số Hài Hòa',
      hi: 'संतुलित शुभ अंक सेट',
      es: 'Conjunto Armónico',
      en: 'Harmonic Lucky Set',
    }),
    numbers: defaultNumbers,
    bonusNumbers: [String(((birthday.lifePathNumber * 2) % 26) + 1).padStart(2, '0')],
    rationale: t(lang, {
      th: `ผสานพลังเลขรหัสชีวิต #${birthday.lifePathNumber} เข้ากับจังหวะของวันนี้`,
      ja: `運命数 #${birthday.lifePathNumber} と今日の調和を映した数字です。`,
      ko: `수비 번호 #${birthday.lifePathNumber}와 오늘의 리듬을 조화롭게 담았습니다.`,
      zh: `結合您的生命靈數 #${birthday.lifePathNumber} 與今日星律。`,
      vi: `Hòa điệu cùng Con số chủ đạo #${birthday.lifePathNumber} trong ngày hôm nay.`,
      hi: `आपके भाग्यांक #${birthday.lifePathNumber} और आज के सामंजस्य से निर्मित।`,
      es: `Armonizado con tu Sendero de Vida #${birthday.lifePathNumber} para hoy.`,
      en: `Harmonized with your Life Path #${birthday.lifePathNumber} for today.`,
    }),
  };

  const dailyVerse = getDailySacredVerse(new Date());
  const tradMeta = SACRED_TRADITIONS[dailyVerse.tradition];
  const rtl = isRtlLanguage(lang);
  const wisdom: JourneyWisdomData = partial.wisdom || {
    traditionLabel: pickSacredText(tradMeta.title, lang, rtl),
    source: pickSacredText(dailyVerse.citation, lang, rtl),
    quote: pickSacredText(dailyVerse.quote, lang, rtl),
    practice: pickSacredText(dailyVerse.dailyPracticeSteps, lang, rtl),
  };

  const meridianReading = computeMeridianReading(
    effectiveDob,
    profile.birthTime || '',
    profile.gender || 'unspecified',
    displayName,
    lang
  );
  const meridian: JourneyMeridianData = partial.meridian || {
    passageRoman: meridianReading?.passageSign.roman || 'VII',
    passageTitle: meridianReading?.passageSign.title[lang] || 'The Lantern Threshold',
    elementalManner: meridianReading?.passageSign.elementalManner[lang] || '',
    countdownFull: meridianReading?.countdown.formattedFull || '48 : 04 : 19 : 11:24:08',
    crossroadsWindow: meridianReading?.crossroads.windowLabel || '',
    guidingVow: meridianReading?.passageSign.guidingVow[lang] || '',
  };

  return { birthday, tarot, dream, lottery, wisdom, meridian };
}

export function buildDestinyScrollSpokenSummary(
  dossier: ResolvedJourneyDossier,
  profile: UserProfile,
  lang: Language
): string {
  const seeker = (profile.nickname || profile.name || '').trim();
  const intro = seeker
    ? t(lang, {
        th: `ม้วนรายงานชะตากรรมคาร์มาคูร่าสำหรับคุณ${seeker} `,
        ja: `${seeker}さんのためのカルマクラ運命の巻物です。`,
        ko: `${seeker}님을 위한 카르마쿠라 운명의 두루마리입니다. `,
        zh: `獻給${seeker}的 Karmakura 命運啟明卷軸。`,
        vi: `Cuộn Báo Cáo Định Mệnh Karmakura dành riêng cho ${seeker}. `,
        hi: `${seeker} के लिए कर्मकुरा का प्रकाशित भाग्य स्क्रॉल। `,
        es: `Pergamino Iluminado de Destino Karmakura para ${seeker}. `,
        en: `The Karmakura Illuminated Destiny Scroll for ${seeker}. `,
      })
    : t(lang, {
        th: 'ม้วนรายงานชะตากรรมคาร์มาคูร่าของคุณ ',
        ja: 'あなたのカルマクラ運命の巻物です。',
        ko: '당신의 카르마쿠라 운명의 두루마리입니다. ',
        zh: '您的 Karmakura 命運啟明卷軸。',
        vi: 'Cuộn Báo Cáo Định Mệnh Karmakura của bạn. ',
        hi: 'आपका कर्मकुरा प्रकाशित भाग्य स्क्रॉल। ',
        es: 'Tu Pergamino Iluminado de Destino Karmakura. ',
        en: 'Your Karmakura Illuminated Destiny Scroll. ',
      });

  const numbersJoined = [...dossier.lottery.numbers, ...dossier.lottery.bonusNumbers].join(', ');
  const orient = dossier.tarot.reversed
    ? t(lang, { th: 'หัวกลับ', ja: '逆位置', ko: '역방향', zh: '逆位', vi: 'ngược', hi: 'उल्टा', es: 'invertida', en: 'reversed' })
    : t(lang, { th: 'หัวตั้ง', ja: '正位置', ko: '정방향', zh: '正位', vi: 'xuôi', hi: 'सीधा', es: 'al derecho', en: 'upright' });

  return t(lang, {
    th: `${intro}หนึ่ง แสงชีวิตของคุณคือ ${dossier.birthday.ageLine} ด้วยพลังเลขชีวิต ${dossier.birthday.lifePathNumber} สอง ไพ่ทาโรต์ประจำเส้นทางคือ ${dossier.tarot.cardName} (${orient}) — ${dossier.tarot.summary} สาม สัญลักษณ์ความฝันคือ ${dossier.dream.symbolTitle} — ${dossier.dream.summary} สี่ ชุดเลขนำโชคจาก ${dossier.lottery.marketLabel} คือ ${numbersJoined} ห้า ปัญญาศักดิ์สิทธิ์จาก ${dossier.wisdom.source}: ${dossier.wisdom.quote} และหก สัญญาณแห่งหอดูดาวเมอริเดียนคือ ${dossier.meridian.passageTitle} — ${dossier.meridian.guidingVow}`,
    ja: `${intro}第一に、誕生の光は ${dossier.birthday.ageLine}、運命数 ${dossier.birthday.lifePathNumber}。第二に、タロットは「${dossier.tarot.cardName}」（${orient}）。${dossier.tarot.summary} 第三に、夢の象徴は「${dossier.dream.symbolTitle}」。${dossier.dream.summary} 第四に、${dossier.lottery.marketLabel} の幸運数字は ${numbersJoined}。第五に、聖なる叡智 ${dossier.wisdom.source} より、「${dossier.wisdom.quote}」。最後に、メリディアン天文台の通過の標は「${dossier.meridian.passageTitle}」。${dossier.meridian.guidingVow}`,
    ko: `${intro}첫째, 생명의 빛은 ${dossier.birthday.ageLine}, 수비 번호 ${dossier.birthday.lifePathNumber}입니다. 둘째, 타로 카드는 ${dossier.tarot.cardName} (${orient}) — ${dossier.tarot.summary} 셋째, 꿈의 상징은 ${dossier.dream.symbolTitle} — ${dossier.dream.summary} 넷째, ${dossier.lottery.marketLabel}의 행운 번호는 ${numbersJoined}입니다. 다섯째, 성스러운 지혜 ${dossier.wisdom.source}: ${dossier.wisdom.quote} 마지막으로 메리디안 통과의 표식은 ${dossier.meridian.passageTitle} — ${dossier.meridian.guidingVow}`,
    zh: `${intro}其一，生命之光：${dossier.birthday.ageLine}，生命靈數 ${dossier.birthday.lifePathNumber}。其二，塔羅指引：${dossier.tarot.cardName}（${orient}），${dossier.tarot.summary} 其三，夢境符號：${dossier.dream.symbolTitle}，${dossier.dream.summary} 其四，${dossier.lottery.marketLabel} 幸運號碼為 ${numbersJoined}。其五，聖賢箴言出自${dossier.wisdom.source}：${dossier.wisdom.quote} 其六，子午線通行印記為「${dossier.meridian.passageTitle}」：${dossier.meridian.guidingVow}`,
    vi: `${intro}Thứ nhất, Ánh Sáng Sinh Nhật: ${dossier.birthday.ageLine}, số chủ đạo ${dossier.birthday.lifePathNumber}. Thứ hai, lá Tarot ${dossier.tarot.cardName} (${orient}): ${dossier.tarot.summary} Thứ ba, biểu tượng giấc mơ ${dossier.dream.symbolTitle}: ${dossier.dream.summary} Thứ tư, bộ số may mắn ${dossier.lottery.marketLabel}: ${numbersJoined}. Thứ năm, trí tuệ từ ${dossier.wisdom.source}: ${dossier.wisdom.quote} Và cuối cùng, Dấu Hiệu Meridian ${dossier.meridian.passageTitle}: ${dossier.meridian.guidingVow}`,
    hi: `${intro}प्रथम, जीवन प्रकाश: ${dossier.birthday.ageLine}, भाग्यांक ${dossier.birthday.lifePathNumber}। द्वितीय, टैरो कार्ड ${dossier.tarot.cardName} (${orient}): ${dossier.tarot.summary} तृतीय, स्वप्न प्रतीक ${dossier.dream.symbolTitle}: ${dossier.dream.summary} चतुर्थ, ${dossier.lottery.marketLabel} के शुभ अंक: ${numbersJoined}। पंचम, पवित्र वचन (${dossier.wisdom.source}): ${dossier.wisdom.quote} और षष्ठ, मेरिडियन संकेत ${dossier.meridian.passageTitle}: ${dossier.meridian.guidingVow}`,
    es: `${intro}Primero, Luz Viva: ${dossier.birthday.ageLine}, Sendero de Vida ${dossier.birthday.lifePathNumber}. Segundo, carta de Tarot ${dossier.tarot.cardName} (${orient}): ${dossier.tarot.summary} Tercero, símbolo onírico ${dossier.dream.symbolTitle}: ${dossier.dream.summary} Cuarto, números de ${dossier.lottery.marketLabel}: ${numbersJoined}. Quinto, Sabiduría Sagrada de ${dossier.wisdom.source}: ${dossier.wisdom.quote} Por último, tu Signo de Tránsito en el Meridiano es ${dossier.meridian.passageTitle}: ${dossier.meridian.guidingVow}`,
    en: `${intro}First, your Living Light: ${dossier.birthday.ageLine}, Life Path ${dossier.birthday.lifePathNumber}. Second, your Tarot card is ${dossier.tarot.cardName}, ${orient}: ${dossier.tarot.summary} Third, your Dream symbol is ${dossier.dream.symbolTitle}: ${dossier.dream.summary} Fourth, your Lucky Numbers for ${dossier.lottery.marketLabel} are ${numbersJoined}. Fifth, Sacred Wisdom from ${dossier.wisdom.source}: ${dossier.wisdom.quote} Finally, your Meridian Passage Sign is ${dossier.meridian.passageTitle}: ${dossier.meridian.guidingVow}`,
  });
}

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (ctx.measureText(word).width > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width > maxWidth) {
            if (chunk) lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
    }
    if (lines.length >= maxLines) break;
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (lines.length > maxLines) {
    lines.length = maxLines;
  }
  if (lines.length === maxLines) {
    const last = lines[maxLines - 1];
    if (ctx.measureText(last).width > maxWidth - 20) {
      lines[maxLines - 1] = `${last.slice(0, Math.max(4, last.length - 4))}…`;
    }
  }
  return lines;
}

/**
 * Renders a high-craft archival parchment & gold Karmakura Destiny Scroll card as a PNG Data URL.
 */
export function renderDestinyScrollCardPng(
  dossier: ResolvedJourneyDossier,
  profile: UserProfile,
  lang: Language
): string {
  const width = 1080;
  const height = 1540;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // 1. Warm archival parchment backdrop
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#FBF7EE');
  bg.addColorStop(0.5, '#F5ECDA');
  bg.addColorStop(1, '#EFE3CB');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle gold radial illumination behind crest
  const halo = ctx.createRadialGradient(width / 2, 180, 20, width / 2, 180, 420);
  halo.addColorStop(0, 'rgba(212, 175, 106, 0.24)');
  halo.addColorStop(1, 'rgba(212, 175, 106, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, 620);

  // 2. Museum archival double hairline frame
  ctx.strokeStyle = 'rgba(154, 113, 44, 0.58)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, width - 72, height - 72);
  ctx.strokeStyle = 'rgba(154, 113, 44, 0.28)';
  ctx.lineWidth = 1;
  ctx.strokeRect(50, 50, width - 100, height - 100);

  // Subtle observatory concentric astrolabe watermark
  ctx.save();
  ctx.strokeStyle = 'rgba(154, 113, 44, 0.08)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(width / 2, 770, 340, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(width / 2, 770, 235, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 3. Header crest & title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#8C621B';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('✦   K A R M A K U R A   ·   I L L U M I N A T E D   S C R O L L   ✦', width / 2, 110);

  const seekerName = (profile.nickname || profile.name || '').trim();
  ctx.fillStyle = '#1C1917';
  ctx.font = '700 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(
    t(lang, {
      th: 'ม้วนรายงานชะตากรรม',
      ja: 'カルマクラ 運命の巻物',
      ko: '카르마쿠라 운명의 두루마리',
      zh: '命運啟明卷軸',
      vi: 'Cuộn Định Mệnh Karmakura',
      hi: 'प्रकाशित भाग्य स्क्रॉल',
      es: 'Pergamino del Destino',
      en: 'Karmakura Destiny Scroll',
    }),
    width / 2,
    176
  );

  ctx.fillStyle = '#57534E';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  const dateStamp = new Date().toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
  ctx.fillText(
    seekerName ? `${seekerName}  ·  ${dateStamp}` : dateStamp,
    width / 2,
    218
  );

  // Gold divider rule
  ctx.strokeStyle = 'rgba(154, 113, 44, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(110, 250);
  ctx.lineTo(width - 110, 250);
  ctx.stroke();

  // 4. Six editorial dossier rows
  const sections: { eyebrow: string; headline: string; detail: string }[] = [
    {
      eyebrow: `I · ${getJourneyStepLabel('birthday', lang).toUpperCase()}`,
      headline: dossier.birthday.ageLine,
      detail: `${dossier.birthday.livingDays.toLocaleString()} sunrises · ${dossier.birthday.fullMoons.toLocaleString()} full moons · Life Path #${dossier.birthday.lifePathNumber}`,
    },
    {
      eyebrow: `II · ${getJourneyStepLabel('tarot', lang).toUpperCase()}`,
      headline: `${dossier.tarot.romanNumeral} · ${dossier.tarot.cardName}${dossier.tarot.reversed ? ' (Reversed)' : ''}`,
      detail: dossier.tarot.summary,
    },
    {
      eyebrow: `III · ${getJourneyStepLabel('dream', lang).toUpperCase()}`,
      headline: `${dossier.dream.symbolTitle}  ·  ${dossier.dream.omenLabel}`,
      detail: dossier.dream.summary,
    },
    {
      eyebrow: `IV · ${getJourneyStepLabel('lottery', lang).toUpperCase()}`,
      headline: `${dossier.lottery.numbers.join('  ·  ')}${
        dossier.lottery.bonusNumbers.length ? `   +   ${dossier.lottery.bonusNumbers.join(' ')}` : ''
      }`,
      detail: `${dossier.lottery.marketLabel} — ${dossier.lottery.rationale}`,
    },
    {
      eyebrow: `V · ${getJourneyStepLabel('wisdom', lang).toUpperCase()}`,
      headline: `${dossier.wisdom.traditionLabel} · ${dossier.wisdom.source}`,
      detail: `“${dossier.wisdom.quote}”`,
    },
    {
      eyebrow: `VI · ${getJourneyStepLabel('meridian', lang).toUpperCase()}`,
      headline: `${dossier.meridian.passageRoman} · ${dossier.meridian.passageTitle}`,
      detail: `${dossier.meridian.countdownFull}  ·  ${dossier.meridian.guidingVow}`,
    },
  ];

  ctx.textAlign = 'left';
  const leftX = 96;
  const maxTextW = width - 192;
  let y = 304;

  sections.forEach((sec, idx) => {
    ctx.fillStyle = '#8C621B';
    ctx.font = '700 17px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(sec.eyebrow, leftX, y);

    ctx.fillStyle = '#1C1917';
    ctx.font = '700 30px "Cormorant Garamond", "Noto Sans Thai", Georgia, serif';
    const headLines = wrapCanvasLines(ctx, sec.headline, maxTextW, 1);
    ctx.fillText(headLines[0] || sec.headline, leftX, y + 38);

    ctx.fillStyle = '#44403C';
    ctx.font = '500 20px "Plus Jakarta Sans", "Noto Sans Thai", system-ui, sans-serif';
    const detailLines = wrapCanvasLines(ctx, sec.detail, maxTextW, 2);
    detailLines.forEach((line, lineIdx) => {
      ctx.fillText(line, leftX, y + 74 + lineIdx * 28);
    });

    y += 192;
    if (idx < sections.length - 1) {
      ctx.strokeStyle = 'rgba(154, 113, 44, 0.2)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(leftX, y - 36);
      ctx.lineTo(width - leftX, y - 36);
      ctx.stroke();
    }
  });

  // 5. Archival footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#78716C';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('karmakura.com  ·  Illuminated Personal Sanctuary Archive', width / 2, height - 68);

  return canvas.toDataURL('image/png');
}
