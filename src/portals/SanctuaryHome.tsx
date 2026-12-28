import React, { useState } from 'react';
import { ArrowRight, Calendar, CheckCircle2, ChevronDown, Compass, Download, Gem, Globe, HeartHandshake, MessageCircle, Shield, Sparkles, Trash2, X } from 'lucide-react';
import { GenderOption, Language, LifeTopic, PortalId, UserProfile } from '../types';
import { PORTALS, t, UI_COPY } from '../lib/i18n';
import { SITUATION_CRYSTAL_PRESETS } from '../data/crystals';
import { computeDobAstrology } from '../lib/astrology';
import { LiveOccasionGreeting } from '../lib/occasionEngine';
import { detectRegionFromTimezone } from '../lib/resonanceEngine';
import { EmpowermentLogEntry } from '../lib/firebase';
import { KarmakuraLogoMark, ResilientMedia, SacredGeometryFigure } from '../components/BrandVisuals';
import { InlinePlayButton } from '../components/InlinePlayButton';
import { SelfEmpowermentStudio } from '../components/SelfEmpowermentStudio';
import { QuestCompletionPayload, SoulResonanceQuest } from '../components/SoulResonanceQuest';
import { WelcomeOnboarding } from '../components/WelcomeOnboarding';
import { PortalVisualIcon } from '../components/PortalVisualIcon';
import { GoldenLifeChronicle } from '../components/GoldenLifeChronicle';
import { SmartOracleBar } from '../components/SmartOracleBar';
import type { Companion3DKind } from '../components/SanctuaryCompanion3D';
import { getPortalHref } from '../lib/seoRoutes';
import { CHAMBER_ATMOSPHERE } from '../lib/chamberAtmosphere';
import { ThemeAtmosphereLayer } from '../components/ThemeAtmosphereLayer';
import { useSanctuaryTheme } from '../lib/sanctuaryThemes';

interface SanctuaryHomeProps {
  lang: Language;
  profile: UserProfile;
  occasion: LiveOccasionGreeting;
  isGoogleAuth: boolean;
  authBusy: boolean;
  companion: Companion3DKind;
  justLoggedIn: boolean;
  showFirstVisit: boolean;
  onDismissFirstVisit: () => void;
  onDismissPostLogin: () => void;
  onSelectAvatar: (avatarId: string) => void;
  onSelectCompanion: (kind: Companion3DKind) => void;
  onGoogleSignIn: () => Promise<void>;
  onCompleteQuest: (payload: QuestCompletionPayload) => void;
  empowermentLogs: EmpowermentLogEntry[];
  onSaveEmpowermentLog: (entry: Omit<EmpowermentLogEntry, 'id' | 'createdAt'>) => void;
  onSaveDobAndGender: (dob: string, gender: GenderOption) => void;
  onSeedLottery: (nums: string[]) => void;
  onSelectPortal: (portal: PortalId) => void;
  onOpenProfile: () => void;
  onDailyCheckIn: (topic: LifeTopic) => void;
  onQuickSituationCrystal: (topic: LifeTopic) => void;
  onQuickSituationCommunity: (topic: LifeTopic) => void;
  onLocalizeRegion?: (region: string) => void;
  onOpenPrivacy?: () => void;
  onDownloadData?: () => void;
  onRequestDeleteAccount?: () => void;
}

type CueTone = 'gold' | 'crimson' | 'moonlight' | 'emerald';

const SUB_PORTALS: {
  id: Exclude<PortalId, 'home'>;
  figure: 'lotus' | 'moon' | 'star' | 'earth' | 'fire' | 'air';
  cue: CueTone;
}[] = [
  { id: 'birthday', figure: 'star', cue: 'gold' },
  { id: 'meridian', figure: 'moon', cue: 'moonlight' },
  { id: 'tarot', figure: 'lotus', cue: 'crimson' },
  { id: 'wisdom', figure: 'lotus', cue: 'gold' },
  { id: 'dream', figure: 'moon', cue: 'moonlight' },
  { id: 'lottery', figure: 'star', cue: 'gold' },
  { id: 'crystal', figure: 'earth', cue: 'emerald' },
  { id: 'horoscope', figure: 'fire', cue: 'moonlight' },
  { id: 'ouija', figure: 'air', cue: 'crimson' },
  { id: 'archetype', figure: 'star', cue: 'gold' },
  { id: 'holistic', figure: 'lotus', cue: 'emerald' },
  { id: 'community', figure: 'lotus', cue: 'emerald' },
];

const CHAMBER_CUE_MAP: Record<Exclude<PortalId, 'home'>, CueTone> = SUB_PORTALS.reduce(
  (acc, item) => {
    acc[item.id] = item.cue;
    return acc;
  },
  {} as Record<Exclude<PortalId, 'home'>, CueTone>
);

const CHAMBER_CUE_STYLES: Record<
  CueTone,
  {
    cardHover: string;
    badge: string;
    titleHover: string;
    radial: string;
    dot: string;
  }
> = {
  gold: {
    cardHover:
      'hover:ring-[#D4AF6A]/65 hover:shadow-[0_18px_42px_-18px_rgba(0,0,0,0.92),0_0_28px_-12px_rgba(212,175,106,0.42)]',
    badge:
      'ring-[#D4AF6A]/35 text-[#E5C98E] group-hover:bg-[#D4AF6A]/22 group-hover:ring-[#F3DFB6]/80 group-hover:text-[#FFF4D6]',
    titleHover: 'group-hover:text-[#F3DFB6]',
    radial: 'rgba(212, 175, 106, 0.24)',
    dot: 'bg-[#D4AF6A] shadow-[0_0_8px_rgba(212,175,106,0.9)]',
  },
  crimson: {
    cardHover:
      'hover:ring-[#E04864]/65 hover:shadow-[0_18px_42px_-18px_rgba(0,0,0,0.92),0_0_28px_-12px_rgba(201,24,52,0.48)]',
    badge:
      'ring-[#E04864]/35 text-[#E88A9B] group-hover:bg-[#9E0B22]/55 group-hover:ring-[#FF9EB0]/80 group-hover:text-[#FFE8EC]',
    titleHover: 'group-hover:text-[#FFC2CC]',
    radial: 'rgba(201, 24, 52, 0.28)',
    dot: 'bg-[#E04864] shadow-[0_0_8px_rgba(224,72,100,0.95)]',
  },
  moonlight: {
    cardHover:
      'hover:ring-[#9CB8E6]/60 hover:shadow-[0_18px_42px_-18px_rgba(0,0,0,0.92),0_0_28px_-12px_rgba(140,176,236,0.38)]',
    badge:
      'ring-[#9CB8E6]/35 text-[#B4CCF2] group-hover:bg-[#6E92CF]/24 group-hover:ring-[#DCE8FA]/80 group-hover:text-[#EFF6FF]',
    titleHover: 'group-hover:text-[#DCE8FA]',
    radial: 'rgba(140, 176, 236, 0.22)',
    dot: 'bg-[#9CB8E6] shadow-[0_0_8px_rgba(156,184,230,0.9)]',
  },
  emerald: {
    cardHover:
      'hover:ring-[#4FC4A4]/60 hover:shadow-[0_18px_42px_-18px_rgba(0,0,0,0.92),0_0_28px_-12px_rgba(79,196,164,0.38)]',
    badge:
      'ring-[#4FC4A4]/35 text-[#82D9C0] group-hover:bg-[#3A9C84]/26 group-hover:ring-[#A8F5DF]/80 group-hover:text-[#E8FFF8]',
    titleHover: 'group-hover:text-[#A8F5DF]',
    radial: 'rgba(79, 196, 164, 0.22)',
    dot: 'bg-[#4FC4A4] shadow-[0_0_8px_rgba(79,196,164,0.9)]',
  },
};

const CHAMBER_TACTILE_TITLES: Record<Exclude<PortalId, 'home'>, Record<Language, string>> = {
  birthday: {
    th: 'เปิดผนึกวันเกิด',
    ja: '誕生の暗号を開く',
    ko: '탄생 암호 열기',
    zh: '解封誕生密碼',
    vi: 'Giải Ấn Ngày Sinh',
    hi: 'जन्म संकेत खोलें',
    es: 'Abre Tu Cifra',
    en: 'Unseal Your Cipher',
  },
  meridian: {
    th: 'กระแสพลังวันนี้',
    ja: '今日の気流',
    ko: '오늘의 기운 파동',
    zh: '今日能量潮汐',
    vi: 'Nhịp Năng Lượng',
    hi: 'आज की ऊर्जा लहर',
    es: 'Marea Energética',
    en: 'Body Clock',
  },
  tarot: {
    th: 'เปิดลางสังหรณ์',
    ja: '予兆を引く',
    ko: '징조를 뽑다',
    zh: '抽取預兆',
    vi: 'Rút Điềm Báo',
    hi: 'शकुन चुनें',
    es: 'Saca Tu Presagio',
    en: 'Pull Your Omen',
  },
  wisdom: {
    th: 'โศลกศักดิ์สิทธิ์',
    ja: '聖なる一言',
    ko: '오늘의 성구',
    zh: '智慧聖言',
    vi: 'Lời Kinh Hôm Nay',
    hi: 'पवित्र वचन',
    es: 'Verso Sagrado',
    en: 'Sacred Verse',
  },
  dream: {
    th: 'ถอดรหัสเงาฝัน',
    ja: '影を読み解く',
    ko: '그림자 해독',
    zh: '解讀幽影夢境',
    vi: 'Giải Mã Bóng Tối',
    hi: 'छाया का अर्थ',
    es: 'Descifra la Sombra',
    en: 'Decode the Shadow',
  },
  lottery: {
    th: 'รับเลขวันนี้',
    ja: '今日の数字',
    ko: '오늘의 숫자',
    zh: '領取今日數字',
    vi: 'Nhận Số Hôm Nay',
    hi: 'आज के अंक',
    es: 'Cifras de Hoy',
    en: "Claim Today's Digits",
  },
  crystal: {
    th: 'ค้นหาหินยึดใจ',
    ja: '心の錨を探す',
    ko: '마음의 닻 찾기',
    zh: '尋找心靈錨石',
    vi: 'Tìm Viên Đá Neo',
    hi: 'अपना रत्न पाएँ',
    es: 'Encuentra Tu Ancla',
    en: 'Find Your Anchor',
  },
  horoscope: {
    th: 'อ่านดวงดาวของคุณ',
    ja: '星を読む',
    ko: '별자리 읽기',
    zh: '星象啟示',
    vi: 'Đọc Vì Sao',
    hi: 'सितारे पढ़ें',
    es: 'Lee Tus Estrellas',
    en: 'Read Your Stars',
  },
  ouija: {
    th: 'กล้าถามไหม',
    ja: 'あえて問う',
    ko: '감히 물어보기',
    zh: '敢於叩問',
    vi: 'Dám Hỏi Không',
    hi: 'पूछने का साहस',
    es: 'Atrévete a Preguntar',
    en: 'Dare to Ask',
  },
  archetype: {
    th: '64 อัตลักษณ์วิญญาณ',
    ja: '64の魂の原型',
    ko: '64 영혼 원형',
    zh: '64 靈魂原型',
    vi: '64 Nguyên Mẫu Hồn',
    hi: '64 आत्मिक रूप',
    es: '64 Arquetipos',
    en: 'Soul & Personality Quiz',
  },
  holistic: {
    th: 'ม้วนคัมภีร์วิญญาณ',
    ja: '魂の統合書',
    ko: '영혼 통합 두루마리',
    zh: '靈魂全景卷軸',
    vi: 'Cuộn Sách Tâm Hồn',
    hi: 'पूर्ण आत्मिक पत्र',
    es: 'Pergamino del Alma',
    en: 'My Summary',
  },
  community: {
    th: 'วงแห่งแสงเทียน',
    ja: '聖域の輪',
    ko: '성소의 원탁',
    zh: '聖殿微光圈',
    vi: 'Vòng Tròn Ánh Sáng',
    hi: 'पावन संगत',
    es: 'Círculo Sagrado',
    en: 'Sanctuary Circle',
  },
  oracle_scanner: {
    th: 'เครื่องสแกนพยากรณ์',
    ja: 'オラクル・スキャナー',
    ko: '오라클 스캐너',
    zh: '神諭光學儀',
    vi: 'Máy Quét Tiên Tri',
    hi: 'ओरेकल स्कैनर',
    es: 'Escáner Oracular',
    en: 'The Oracle Scanner',
  },
  ghost_mirror: {
    th: 'กระจกเงาวิญญาณ',
    ja: 'ゴースト・ミラー',
    ko: '고스트 미러',
    zh: '幽影古鏡',
    vi: 'Gương U Ảnh',
    hi: 'घोस्ट मिरर',
    es: 'Espejo Espectral',
    en: 'The Ghost Mirror',
  },
  threshold_check: {
    th: 'ตรวจลางก่อนออก',
    ja: '出発前の節目確認',
    ko: '출발 전 문턱 점검',
    zh: '臨門徵兆檢核',
    vi: 'Kiểm Tra Trước Lên Đường',
    hi: 'प्रस्थान शकुन जाँच',
    es: 'Chequeo de Umbral',
    en: 'Threshold Check',
  },
  cleanser_reset: {
    th: 'รีเซ็ตใจ 60 วินาที',
    ja: '60秒キャンドル浄化',
    ko: '60초 촛불 정화',
    zh: '60 秒燭光淨化',
    vi: 'Thanh Lọc 60 Giây',
    hi: '60 सेकंड शुद्धि',
    es: 'Limpieza 60s',
    en: 'Heavy-Room Cleanser',
  },
  sign_ledger: {
    th: 'สมุดบันทึกเลขซ้ำ',
    ja: 'サイン記録帳',
    ko: '반복 징후 기록장',
    zh: '徵兆紀事簿',
    vi: 'Sổ Tay Dấu Hiệu',
    hi: 'संकेत पुस्तिका',
    es: 'Registro de Señales',
    en: 'Repeat-Sign Ledger',
  },
  private_vault: {
    th: 'ห้องนิรภัยส่วนตัว',
    ja: 'プライベート金庫',
    ko: '킵세이크 금고',
    zh: '私密典藏金庫',
    vi: 'Kho Kỷ Vật Riêng',
    hi: 'निजी स्मृति कोष',
    es: 'Bóveda Privada',
    en: 'Keepsake Vault',
  },
};

const EASY_MODE_HINTS: Record<Exclude<PortalId, 'home'>, Record<Language, string>> = {
  birthday: {
    th: 'ราศี ธาตุ และเลขชะตา',
    ja: '星座・属性・運命数',
    ko: '별자리 · 원소 · 인생수',
    zh: '星象・元素與生命數',
    vi: 'Cung sao & con số mệnh',
    hi: 'राशि, तत्व व भाग्य अंक',
    es: 'Signo, elemento y número',
    en: 'Sign, element & path',
  },
  meridian: {
    th: 'จังหวะเวลาและคลื่นพลัง',
    ja: '運気の波とリズム',
    ko: '오늘의 기운과 시간 흐름',
    zh: '今日能量節奏與吉時',
    vi: 'Nhịp năng lượng hôm nay',
    hi: 'आज की ऊर्जा और समय',
    es: 'Pulso y marea diaria',
    en: 'Daily timing & pulse',
  },
  tarot: {
    th: 'ไพ่สัญญาณประจำขณะนี้',
    ja: '今を映す一枚のカード',
    ko: '지금 순간의 타로 한 장',
    zh: '此刻心境的一張預兆',
    vi: 'Một lá bài cho khoảnh khắc',
    hi: 'इस क्षण का दिव्य संकेत',
    es: 'Una carta para este instante',
    en: 'One card for right now',
  },
  wisdom: {
    th: 'ถ้อยคำสงบใจประจำวัน',
    ja: '心を静める今日の言葉',
    ko: '마음을 가라앉히는 한 줄',
    zh: '靜心沉淀的一句智慧',
    vi: 'Một câu tĩnh tâm mỗi ngày',
    hi: 'मन शांत करने वाला वचन',
    es: 'Una luz breve cada día',
    en: 'One quiet verse today',
  },
  dream: {
    th: 'เสียงสะท้อนจากห้วงนิทรา',
    ja: '夜の夢が告げる象徴',
    ko: '밤의 꿈이 남긴 상징',
    zh: '夜夢深處的隱秘象徵',
    vi: 'Thông điệp từ giấc chiêm bao',
    hi: 'स्वप्न के गहरे संकेत',
    es: 'Ecos ocultos de la noche',
    en: 'Symbols from the night',
  },
  lottery: {
    th: 'ชุดเลขมงคลตามดวงดาว',
    ja: '星と誕生日の幸運数',
    ko: '별과 생일의 행운 숫자',
    zh: '星辰與生日的幸運數字',
    vi: 'Dãy số lành theo vì sao',
    hi: 'सितारों से बने शुभ अंक',
    es: 'Cifras bajo tu estrella',
    en: 'Digits tuned to you',
  },
  crystal: {
    th: 'อัญมณีคุ้มครองและสมดุล',
    ja: '心を護る共鳴クリスタル',
    ko: '마음을 지키는 수호 원석',
    zh: '守護與安定的共振水晶',
    vi: 'Viên đá hộ mệnh an tâm',
    hi: 'सुरक्षा व संतुलन का रत्न',
    es: 'Piedra de calma y resguardo',
    en: 'Protective stone for today',
  },
  horoscope: {
    th: 'ท้องฟ้าและทิศทางราศีคุณ',
    ja: 'あなたの星座の今日の空',
    ko: '내 별자리의 오늘 하늘',
    zh: '屬於你星座的今日天象',
    vi: 'Bầu trời hôm nay của bạn',
    hi: 'आपकी राशि का दैनिक आकाश',
    es: 'El cielo de tu signo',
    en: 'Today’s sky for you',
  },
  ouija: {
    th: 'คำตอบกระซิบจากเงามืด',
    ja: '静寂の彼方からの答え',
    ko: '어둠 너머의 짧은 응답',
    zh: '幽暗深處的直覺回響',
    vi: 'Lời đáp từ cõi tĩnh lặng',
    hi: 'मौन से उभरता उत्तर',
    es: 'Respuesta desde la sombra',
    en: 'A whisper from beyond',
  },
  archetype: {
    th: 'กระจกสะท้อนแก่นแท้ตัวตน',
    ja: '魂の輪郭を映す鏡',
    ko: '내면의 원형을 비추는 거울',
    zh: '映照內在靈魂的原型',
    vi: 'Tấm gương soi bản ngã',
    hi: 'आत्मा का सच्चा स्वरूप',
    es: 'Espejo de tu esencia',
    en: 'A quick personality & vibe check—just your mirror.',
  },
  holistic: {
    th: 'บันทึกการเดินทางทั้งมวล',
    ja: 'すべての導きを一枚の書へ',
    ko: '모든 기록을 담은 두루마리',
    zh: '匯聚所有啟示的紀念卷軸',
    vi: 'Tổng hợp dấu ấn tâm linh',
    hi: 'सभी संकेतों का संगम',
    es: 'Tus lecturas en un sello',
    en: 'All readings in one',
  },
  community: {
    th: 'คำอวยพรและแสงจากผองเพื่อน',
    ja: '灯火を分かち合う場所',
    ko: '따뜻한 기원을 나누는 공간',
    zh: '彼此傳遞微光與祝願',
    vi: 'Nơi gửi trao lời chúc lành',
    hi: 'शुभकामनाओं का पावन घेरा',
    es: 'Deseos serenos en círculo',
    en: 'Warm wishes shared together',
  },
  oracle_scanner: {
    th: 'สแกนฝ่ามือ ใบหน้า และม่านตา',
    ja: '手相・人相・虹彩スキャン',
    ko: '손금·관상·홍채 로컬 스캔',
    zh: '本機光學手相面相票券',
    vi: 'Quét chỉ tay & in vé',
    hi: 'स्थानीय हस्तरेखा व टिकट',
    es: 'Escáner óptico y boleto',
    en: 'Palm, face & iris ticket',
  },
  ghost_mirror: {
    th: 'เงาสะท้อนโต้ตอบและเรดาร์',
    ja: '影鏡・応答・異常レーダー',
    ko: '실루엣 거울 & 레이더',
    zh: '幽影剪影與異象雷達',
    vi: 'Gương bóng mờ & radar',
    hi: 'प्रतिबिंब व अनोमली रडार',
    es: 'Espejo de silueta y radar',
    en: 'Silhouette & anomaly radar',
  },
  threshold_check: {
    th: 'สรุปไปต่อหรือพักก่อนเดินทาง',
    ja: '出発・契約前の安心判定',
    ko: '출발·서명 전 차분한 판정',
    zh: '啟程與簽約前的定心印記',
    vi: 'Ấn định tâm trước khi đi',
    hi: 'प्रस्थान से पहले शांत संकेत',
    es: 'Sello antes de salir',
    en: 'Proceed / Pause / Shift seal',
  },
  cleanser_reset: {
    th: 'รีเซ็ตหลังเจอผู้คนใน 60 วิ',
    ja: '人混み後の60秒リセット',
    ko: '인파 후 60초 마음 정화',
    zh: '人潮後的 60 秒靜心封存',
    vi: '60 giây khép ngày nhẹ nhàng',
    hi: '60 सेकंड शांत रीसेट',
    es: 'Reinicio de 60 segundos',
    en: '60s post-crowd reset',
  },
  sign_ledger: {
    th: 'เช็กแพตเทิร์นเลขซ้ำอย่างมีสติ',
    ja: '反復サインの冷静な確認',
    ko: '반복 징후 패턴 확인',
    zh: '檢視重複數字與疲勞關聯',
    vi: 'Kiểm tra mẫu dấu hiệu lặp',
    hi: 'दोहराए संकेतों की शांत जाँच',
    es: 'Prueba de señales repetidas',
    en: 'Stress cluster vs. one-off',
  },
  private_vault: {
    th: 'ตั๋วที่เก็บ ของขวัญ และสั่งทำ',
    ja: 'チケット保管・ギフト・特注',
    ko: '저장 티켓 · 기프트 · 컨시어지',
    zh: '典藏票券・禮品與私密訂製',
    vi: 'Vé đã lưu, quà tặng & riêng tư',
    hi: 'टिकट, गिफ्ट पास व कंसीयर्ज',
    es: 'Boletos, regalos y privado',
    en: 'Tickets, gifts & concierge',
  },
};

const QUICK_GENDERS: { id: GenderOption; label: Record<Language, string> }[] = [
  { id: 'female', label: { th: 'หญิง', ja: '女性', ko: '여성', zh: '女性', vi: 'Nữ', hi: 'महिला', es: 'Mujer', en: 'Female' } },
  { id: 'male', label: { th: 'ชาย', ja: '男性', ko: '남성', zh: '男性', vi: 'Nam', hi: 'पुरुष', es: 'Hombre', en: 'Male' } },
  { id: 'other', label: { th: 'อิสระ', ja: '自由', ko: '자유', zh: '自在', vi: 'Tự Do', hi: 'स्वतंत्र', es: 'Libre', en: 'Non-binary' } },
  { id: 'unspecified', label: { th: 'ไม่ระบุ', ja: '未設定', ko: '비공개', zh: '不指定', vi: 'Ẩn', hi: 'अन्य', es: 'Omitir', en: 'Private' } },
];

const DAILY_RITUAL_CHAMBERS: Exclude<PortalId, 'home' | 'community'>[] = [
  'tarot',
  'crystal',
  'dream',
  'wisdom',
  'horoscope',
  'birthday',
  'meridian',
  'lottery',
  'ouija',
  'archetype',
];

type PracticeTabId = 'checkin' | 'path' | 'practice' | 'birthday';

export const SanctuaryHome: React.FC<SanctuaryHomeProps> = ({
  lang,
  profile,
  occasion,
  isGoogleAuth,
  authBusy,
  companion,
  justLoggedIn,
  showFirstVisit,
  onDismissFirstVisit,
  onDismissPostLogin,
  onSelectAvatar,
  onSelectCompanion,
  onGoogleSignIn,
  onCompleteQuest,
  empowermentLogs,
  onSaveEmpowermentLog,
  onSaveDobAndGender,
  onSeedLottery,
  onSelectPortal,
  onOpenProfile,
  onDailyCheckIn,
  onQuickSituationCrystal,
  onQuickSituationCommunity,
  onLocalizeRegion,
  onOpenPrivacy,
  onDownloadData,
  onRequestDeleteAccount,
}) => {
  const copy = UI_COPY[lang];
  const { effectiveThemeId, effectiveTheme } = useSanctuaryTheme();
  const isLight = effectiveTheme.isLight;
  const [oracleResultEl, setOracleResultEl] = useState<HTMLDivElement | null>(null);
  const [practiceTab, setPracticeTab] = useState<PracticeTabId>('checkin');
  const [editingChronicle, setEditingChronicle] = useState(false);
  const [quickDob, setQuickDob] = useState(profile.dob || '1994-05-14');
  const [quickGender, setQuickGender] = useState<GenderOption>(profile.gender || 'unspecified');
  const [justIlluminated, setJustIlluminated] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [showAllChambersMobile, setShowAllChambersMobile] = useState(false);
  const [locChipDismissed, setLocChipDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem('karmakura_loc_chip_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [footerDeleteConfirm, setFooterDeleteConfirm] = useState(false);
  const detectedRegion = React.useMemo(() => detectRegionFromTimezone(), []);
  const detectedTimezone = React.useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
      return '';
    }
  }, []);

  const astro = computeDobAstrology(profile.dob);
  const selectedTopic: LifeTopic = profile.focusTopic || 'peace';
  const activeSituation =
    SITUATION_CRYSTAL_PRESETS.find((p) => p.id === selectedTopic) || SITUATION_CRYSTAL_PRESETS[4];
  const todayStr = new Date().toISOString().slice(0, 10);
  const checkedInToday = profile.lastCheckInDate === todayStr;
  const nowDate = new Date();
  const dayOfYear = Math.floor(
    (nowDate.getTime() - new Date(nowDate.getFullYear(), 0, 0).getTime()) / 86400000
  );
  const dailyChamber = DAILY_RITUAL_CHAMBERS[dayOfYear % DAILY_RITUAL_CHAMBERS.length];
  const dailyChamberMeta = PORTALS[dailyChamber];
  const dailyStreak = profile.checkInStreak || 0;

  const welcomeSpeech = astro
    ? `${occasion.greetingLine}. ${occasion.blessingNote}. ${astro.weekday.name[lang]} ${astro.westernSign.name[lang]}. ${astro.weekday.dailyGuidance[lang]}`
    : `${occasion.greetingLine}. ${occasion.blessingNote}. ${PORTALS.home.tagline[lang]}`;

  const guestLabel = t(lang, {
    th: 'ผู้เยี่ยมชม',
    ja: 'ゲスト',
    ko: '게스트',
    zh: '訪客',
    vi: 'Khách',
    hi: 'अतिथि',
    es: 'Invitado',
    en: 'Guest',
  });

  const handleSaveQuickChronicle = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickDob) return;
    onSaveDobAndGender(quickDob, quickGender);
    setEditingChronicle(false);
    setJustIlluminated(true);
  };

  return (
    <div className="space-y-[clamp(0.85rem,1.5vw,1.35rem)] pb-6">
      {/* First-Visit Welcome & Post-Login Celebration */}
      <WelcomeOnboarding
        lang={lang}
        profile={profile}
        isGoogleAuth={isGoogleAuth}
        authBusy={authBusy}
        companion={companion}
        justLoggedIn={justLoggedIn}
        showFirstVisit={showFirstVisit}
        onDismissFirstVisit={onDismissFirstVisit}
        onDismissPostLogin={onDismissPostLogin}
        onSelectAvatar={onSelectAvatar}
        onSelectTopic={onDailyCheckIn}
        onSelectCompanion={onSelectCompanion}
        onGoogleSignIn={onGoogleSignIn}
        onSelectPortal={onSelectPortal}
      />

      {/* TIER 1: Compact Atmospheric Sanctuary Banner */}
      <section className="relative overflow-hidden rounded-[clamp(18px,2vw,26px)] liquid-glass min-h-[clamp(152px,19vw,224px)] flex items-end">
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[clamp(18px,2vw,26px)] z-0">
          <ResilientMedia
            src={CHAMBER_ATMOSPHERE.home.banner}
            alt={CHAMBER_ATMOSPHERE.home.alt}
            fallbackTitle="Karmakura"
            width={1376}
            height={768}
            loading="eager"
            fetchPriority="high"
            className="absolute inset-0 w-full h-full object-cover opacity-72 scale-[1.01]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B050B]/92 via-[#240814]/60 to-[#0D050B]/25"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 65% 55% at 15% 100%, rgba(158,11,34,0.32) 0%, transparent 70%), radial-gradient(ellipse 45% 40% at 88% 12%, rgba(212,175,106,0.14) 0%, transparent 65%)',
            }}
          />
        </div>

        {/* Static Enlarged Emblem Background Artwork (Lower Opacity, Zero Animation) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute z-[5] right-[clamp(0.5rem,3.5vw,2.75rem)] top-1/2 -translate-y-1/2 opacity-[0.15] sm:opacity-[0.18]"
          style={{
            width: 'clamp(155px, 24vw, 310px)',
            height: 'clamp(155px, 24vw, 310px)',
          }}
        >
          <KarmakuraLogoMark
            themeId={effectiveThemeId}
            reactive={false}
            className="w-full h-full"
          />
        </div>

        {/* Midnight / Horror Hero Edge Atmosphere (Unclipped Perched Raven, Stone-Ledge Gecko & Corner Webs at z-[25]) */}
        <ThemeAtmosphereLayer slot="hero-banner" />

        <div className="relative z-30 sanctuary-photo-scrim w-full p-[clamp(0.9rem,2vw,1.65rem)] flex flex-col lg:flex-row lg:items-end justify-between gap-[clamp(0.7rem,1.5vw,1.25rem)]">
          <div className="space-y-[clamp(0.35rem,0.7vw,0.55rem)] max-w-2xl min-w-0">
            <div className="inline-flex flex-wrap items-center gap-2 text-[clamp(0.72rem,0.9vw,0.82rem)] font-medium text-[#F3DFB6]/90">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C91834] shadow-[0_0_8px_rgba(201,24,52,0.95)] shrink-0" aria-hidden="true" />
              <span>{occasion.greetingLine}</span>
              {astro && (
                <>
                  <span aria-hidden="true" className="opacity-45">·</span>
                  <span className="text-[#E8C987]">
                    {astro.westernSign.symbol} {astro.asianZodiac.name[lang]}
                  </span>
                </>
              )}
            </div>

            <h1 className="text-[clamp(1.5rem,3.35vw,2.8rem)] font-bold tracking-[-0.03em] leading-[1.08] text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]">
              {t(lang, {
                th: 'เข้าสู่พื้นที่แห่งความสงบ',
                ja: '静寂の聖域へ',
                ko: '고요한 성소로',
                zh: '步入靜謐聖殿',
                vi: 'Bước Vào Không Gian Tĩnh Lặng',
                hi: 'शांत अभयारण्य में प्रवेश',
                es: 'Entra al Santuario',
                en: 'Enter the Sanctuary',
              })}
            </h1>

            <div className="flow-root">
              <InlinePlayButton
                text={welcomeSpeech}
                lang={lang}
                steadySlow
                observatoryDark
                className="mt-0.5"
              />
              <p className="text-[clamp(0.78rem,1.05vw,0.94rem)] font-normal text-white/68 whitespace-normal leading-snug">
                {t(lang, {
                  th: 'สะท้อนใจเงียบๆ ผ่านสัญลักษณ์และดวงดาว',
                  ja: '星と象徴が映す、静かな内省の時間。',
                  ko: '별과 상징이 비추는 조용한 내면의 거울.',
                  zh: '以星象與符號，映照內心的微光。',
                  vi: 'Lắng nghe trực giác qua biểu tượng và vì sao.',
                  hi: 'प्रतीकों और नक्षत्रों में शांत आत्म-मंथन।',
                  es: 'Reflejos serenos entre símbolos y estrellas.',
                  en: 'Quiet mirrors of symbol, star, and self.',
                })}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-[clamp(0.5rem,0.9vw,0.75rem)] shrink-0">
            {/* Primary CTA — Gold/Amber Destiny glow + ONLY button with subtle 3-second breathing pulse */}
            <a
              href={getPortalHref('birthday', lang)}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onSelectPortal('birthday');
                }
              }}
              className="group cue-primary-gold cta-breathe-3s inline-flex items-center gap-2 px-[clamp(0.85rem,1.4vw,1.15rem)] py-[clamp(0.5rem,0.8vw,0.65rem)] text-[clamp(0.78rem,0.96vw,0.88rem)] font-semibold rounded-xl whitespace-nowrap leading-snug min-h-[clamp(40px,3.6vw,44px)]"
            >
              <PortalVisualIcon
                portal="birthday"
                className="w-4 h-4 shrink-0 text-[#FFF2CE] cue-icon-anim"
              />
              <span>{CHAMBER_TACTILE_TITLES.birthday[lang]}</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[#FFF2CE] cue-arrow-anim" />
            </a>

            {/* Secondary Daily Chamber Pill — Dim at rest, color-coded glow on hover */}
            <a
              href={getPortalHref(dailyChamber, lang)}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  if (!checkedInToday) onDailyCheckIn(selectedTopic);
                  onSelectPortal(dailyChamber);
                }
              }}
              className={`group cue-chip cue-chip-${CHAMBER_CUE_MAP[dailyChamber]} inline-flex items-center gap-1.5 px-[clamp(0.75rem,1.2vw,0.95rem)] py-[clamp(0.5rem,0.8vw,0.65rem)] rounded-xl text-[clamp(0.78rem,0.94vw,0.86rem)] font-semibold whitespace-nowrap leading-snug min-h-[clamp(40px,3.6vw,44px)]`}
            >
              {checkedInToday ? (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF6A] cue-icon-anim shrink-0" />
              ) : (
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${CHAMBER_CUE_STYLES[CHAMBER_CUE_MAP[dailyChamber]].dot}`}
                  aria-hidden="true"
                />
              )}
              <span>{dailyChamberMeta.shortTitle[lang]}</span>
              {dailyStreak > 0 && (
                <span className="font-mono-tabular text-[11px] opacity-80">{dailyStreak}d</span>
              )}
            </a>
          </div>
        </div>
      </section>

      {/* TIER 2: UNIFIED SMART INPUT → BELOW-THE-FOLD READING */}
      <SmartOracleBar
        lang={lang}
        profile={profile}
        resultPortalEl={oracleResultEl}
        onSaveDobAndGender={(dob, gender) => {
          onSaveDobAndGender(dob, gender);
          setEditingChronicle(false);
          setJustIlluminated(true);
        }}
        onSelectPortal={onSelectPortal}
        onSeedLottery={onSeedLottery}
      />

      {/* Suggestive Non-Blocking Location Chip (Compact Visual Chip — zero instructional prose) */}
      {!profile.region && !locChipDismissed && onLocalizeRegion && (
        <div className="flex items-center justify-center sm:justify-start">
          <div className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1.5 rounded-full liquid-glass text-xs text-white/75">
            <Globe className="w-3.5 h-3.5 text-[#E8C987] shrink-0" />
            <span className="font-mono-tabular text-[11px] truncate max-w-[180px]">
              {detectedTimezone || detectedRegion}
            </span>
            <button
              type="button"
              onClick={() => onLocalizeRegion(detectedRegion)}
              className="liquid-press cue-chip cue-chip-gold px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap"
            >
              {t(lang, {
                th: 'ปรับโซน',
                ja: '適用',
                ko: '적용',
                zh: '套用',
                vi: 'Áp dụng',
                hi: 'लागू करें',
                es: 'Aplicar',
                en: 'Localize',
              })}
            </button>
            <button
              type="button"
              aria-label="Dismiss location suggestion"
              onClick={() => {
                setLocChipDismissed(true);
                try {
                  window.localStorage.setItem('karmakura_loc_chip_dismissed', '1');
                } catch {
                  // ignore
                }
              }}
              className="liquid-press inline-flex items-center justify-center w-6 h-6 rounded-full text-white/55 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* TIER 3: Rich Illustrated Liquid Glass Chamber Cards */}
      <section className="space-y-[clamp(0.75rem,1.4vw,1.1rem)]">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[clamp(1.05rem,1.55vw,1.3rem)] font-bold tracking-[-0.025em] text-white flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF6A] shadow-[0_0_8px_rgba(212,175,106,0.9)]" aria-hidden="true" />
            <span>
              {t(lang, {
                th: 'ห้องแห่งสัญลักษณ์',
                ja: '聖なる部屋',
                ko: '성소의 방',
                zh: '聖殿空間',
                vi: 'Các Không Gian',
                hi: 'पावन कक्ष',
                es: 'Cámaras',
                en: 'Chambers',
              })}
            </span>
          </h2>
          {profile.easyMode && (
            <span className="text-xs font-medium text-[#F3DFB6]/85">
              {t(lang, {
                th: 'โหมดอ่านง่าย',
                ja: 'かんたん表示',
                ko: '간편 모드',
                zh: '簡易模式',
                vi: 'Chế độ dễ hiểu',
                hi: 'सरल मोड',
                es: 'Modo fácil',
                en: 'Simple view',
              })}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-[clamp(0.75rem,1.5vw,1.35rem)] items-stretch">
          {SUB_PORTALS.map((entry, idx) => {
            const meta = PORTALS[entry.id];
            const art = CHAMBER_ATMOSPHERE[entry.id];
            const cueStyle = CHAMBER_CUE_STYLES[entry.cue];
            const hiddenOnMobile = !showAllChambersMobile && idx >= 6;
            const cardTitle = CHAMBER_TACTILE_TITLES[entry.id][lang];
            const subtitle = EASY_MODE_HINTS[entry.id][lang];
            return (
              <a
                key={entry.id}
                href={getPortalHref(entry.id, lang)}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onSelectPortal(entry.id);
                  }
                }}
                className={`${
                  hiddenOnMobile ? 'hidden sm:flex' : 'flex'
                } group liquid-glass liquid-press h-full flex-col overflow-hidden rounded-[clamp(18px,1.8vw,24px)] ${cueStyle.cardHover} transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.015] text-left`}
              >
                {/* Illustrated Gothic Artwork Header */}
                <div className="relative sanctuary-photo-scrim aspect-[16/9] w-full overflow-hidden bg-[#0A050C]">
                  <ResilientMedia
                    src={art.banner}
                    alt={art.alt}
                    fallbackTitle={meta.shortTitle[lang]}
                    width={art.width}
                    height={art.height}
                    loading="lazy"
                    className="w-full h-full object-cover opacity-82 group-hover:scale-105 group-hover:opacity-96 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#140A12]/92 via-[#1A0812]/38 to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: `radial-gradient(ellipse 65% 65% at 15% 100%, ${cueStyle.radial} 0%, transparent 72%)`,
                    }}
                  />
                  <div
                    className={`absolute top-3 left-3 inline-flex items-center justify-center w-[clamp(34px,3vw,40px)] h-[clamp(34px,3vw,40px)] rounded-2xl bg-black/45 backdrop-blur-xl ring-1 ring-inset shadow-[0_6px_18px_rgba(0,0,0,0.5)] transition-all duration-300 ${cueStyle.badge}`}
                  >
                    <PortalVisualIcon portal={entry.id} className="w-[clamp(16px,1.4vw,18px)] h-[clamp(16px,1.4vw,18px)] cue-icon-anim" />
                  </div>
                  <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`w-1.5 h-1.5 rounded-full opacity-55 group-hover:opacity-100 transition-opacity duration-300 ${cueStyle.dot}`}
                    />
                    <SacredGeometryFigure
                      variant={entry.figure}
                      className="w-5 h-5 opacity-50 group-hover:opacity-90 text-[#F3DFB6] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)] transition-opacity duration-300 shrink-0"
                    />
                  </div>
                </div>

                {/* Crisp Bottom Copy Area (<=4-word tactile title + brief poetic cue) */}
                <div className="p-[clamp(0.85rem,1.4vw,1.25rem)] pt-[clamp(0.7rem,1.1vw,0.95rem)] flex-1 flex flex-col justify-between gap-1.5 min-w-0">
                  <div className="space-y-1 min-w-0">
                    <h3
                      className={`text-[clamp(0.94rem,1.15vw,1.08rem)] font-semibold tracking-[-0.02em] text-white/95 ${cueStyle.titleHover} transition-colors whitespace-normal leading-snug`}
                    >
                      {cardTitle}
                    </h3>
                    <p className="text-[clamp(0.72rem,0.88vw,0.8rem)] font-normal text-white/65 group-hover:text-white/82 transition-colors leading-snug line-clamp-1">
                      {subtitle}
                    </p>
                  </div>
                </div>
              </a>
            );
          })}
        </div>

        {/* Mobile progressive reveal button */}
        <div className="sm:hidden pt-0.5 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAllChambersMobile((v) => !v)}
            className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[40px] rounded-xl glass-ios text-xs font-semibold text-[#F3DFB6] hover:border-[#D4AF6A]/65 transition-colors"
          >
            <span>
              {showAllChambersMobile
                ? t(lang, {
                    th: 'ย่อรายการ',
                    ja: '閉じる',
                    ko: '접기',
                    zh: '收合',
                    vi: 'Thu gọn',
                    hi: 'कम दिखाएँ',
                    es: 'Menos',
                    en: 'Show Less',
                  })
                : t(lang, {
                    th: `ดูทั้งหมด (${SUB_PORTALS.length})`,
                    ja: `すべて表示 (${SUB_PORTALS.length})`,
                    ko: `전체 보기 (${SUB_PORTALS.length})`,
                    zh: `全部 (${SUB_PORTALS.length})`,
                    vi: `Tất cả (${SUB_PORTALS.length})`,
                    hi: `सभी (${SUB_PORTALS.length})`,
                    es: `Ver todos (${SUB_PORTALS.length})`,
                    en: `All ${SUB_PORTALS.length}`,
                  })}
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                showAllChambersMobile ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </section>

      {/* Below-the-Fold Reading Output Target (populated after submission) */}
      <div ref={setOracleResultEl} className="scroll-mt-4 empty:hidden" />

      {/* TIER 4: Quiet Collapsible Drawer for Golden Life Chronicle & Daily Practice */}
      <section className="rounded-2xl glass-ios overflow-hidden">
        <button
          type="button"
          onClick={() => setPracticeOpen((open) => !open)}
          aria-expanded={practiceOpen}
          className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#9E0B22]/12 transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <Sparkles className="w-4 h-4 text-[#D4AF6A] shrink-0" />
            <div className="min-w-0">
              <div className="text-[13px] sm:text-base font-display font-semibold text-[#F5ECE6] whitespace-normal leading-snug">
                {t(lang, {
                  th: 'เส้นทางชีวิตสีทอง',
                  ja: '黄金のクロニクル',
                  ko: '황금 인생 연대기',
                  zh: '金色生命紀事',
                  vi: 'Biên Niên Ánh Vàng',
                  hi: 'स्वर्णिम जीवन-कथा',
                  es: 'Crónica Dorada',
                  en: 'Golden Life Chronicle',
                })}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {(profile.checkInStreak || 0) > 0 && (
              <span className="text-xs font-mono-tabular font-semibold text-[#F3DFB6]">
                {profile.checkInStreak}d{checkedInToday ? ' · ✓' : ''}
              </span>
            )}
            <ChevronDown
              className={`w-4 h-4 text-[#B8A3A8] transition-transform duration-300 ${
                practiceOpen ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        {practiceOpen && (
          <div className="px-4 sm:px-6 pb-6 pt-3 space-y-5 border-t border-white/10">
      {/* Illuminated Golden-Stroke Life Chronicle or Quick DOB Setup */}
      {profile.dob && !editingChronicle ? (
        <GoldenLifeChronicle
          dob={profile.dob}
          gender={profile.gender}
          name={profile.nickname || profile.name}
          lang={lang}
          variant="hero"
          autoSpeak={false}
          celebrate={justIlluminated}
          onEditClick={() => {
            setQuickDob(profile.dob);
            setQuickGender(profile.gender || 'unspecified');
            setEditingChronicle(true);
          }}
        />
      ) : (
        <form
          onSubmit={handleSaveQuickChronicle}
          className="gold-chronicle-card rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3DFB6]">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF6A]" />
              <span>{CHAMBER_TACTILE_TITLES.birthday[lang]}</span>
            </div>
            {profile.dob && (
              <button
                type="button"
                onClick={() => setEditingChronicle(false)}
                className="text-xs font-semibold text-[#A39D90] hover:underline"
              >
                {copy.close}
              </button>
            )}
          </div>

          <div className="flex flex-col md:flex-row md:items-center gap-3">
            <div className="relative">
              <Calendar className="w-4 h-4 text-[#8A6D3B] dark:text-[#D4AF6A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                required
                value={quickDob}
                onChange={(e) => setQuickDob(e.target.value)}
                aria-label="Date of birth"
                className={`pl-9 pr-3 py-2.5 text-sm font-mono-tabular rounded-xl min-h-[44px] border ${
                  isLight
                    ? 'bg-white border-[#F2A7C3]/75 text-[#231F20]'
                    : 'bg-[#0A0406]/75 border-[#D4AF6A]/45 text-[#F5ECE6]'
                }`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_GENDERS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setQuickGender(g.id)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors min-h-[44px] ${
                    quickGender === g.id
                      ? 'bg-[#9E0B22]/36 text-[#F5ECE6] border-[#D4AF6A]'
                      : 'border-white/12 bg-white/[0.03] text-[#B8A3A8] hover:border-[#D4AF6A]/60 hover:text-[#F5ECE6]'
                  }`}
                >
                  {g.label[lang]}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="md:ml-auto wax-seal-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[13px] sm:text-sm font-semibold rounded-xl whitespace-normal leading-snug min-h-[44px]"
            >
              <Sparkles className="w-4 h-4 text-[#F3DFB6]" />
              <span>
                {t(lang, {
                  th: 'เปิดเรื่องราวสีทอง',
                  ja: '黄金の物語を開く',
                  ko: '황금 이야기 열기',
                  zh: '綻放金色紀事',
                  vi: 'Khai Mở Câu Chuyện',
                  hi: 'स्वर्णिम कथा खोलें',
                  es: 'Iluminar Mi Historia',
                  en: 'Illuminate My Story',
                })}
              </span>
            </button>
          </div>
        </form>
      )}

      {/* Tabbed Daily Reflection & Practice Chamber */}
      <div className="pt-2 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                {
                  id: 'checkin',
                  icon: <HeartHandshake className="w-4 h-4" />,
                  label: t(lang, {
                    th: 'เช็กอินใจ',
                    ja: '心のチェックイン',
                    ko: '마음 체크인',
                    zh: '每日簽到',
                    vi: 'Cảm Xúc',
                    hi: 'मन चेक-इन',
                    es: 'Check-In',
                    en: 'Daily Check-In',
                  }),
                },
                {
                  id: 'path',
                  icon: <Compass className="w-4 h-4" />,
                  label: t(lang, {
                    th: 'เส้นทางจิตวิญญาณ',
                    ja: '魂のパス',
                    ko: '영혼의 길',
                    zh: '靈魂路徑',
                    vi: 'Hành Trình',
                    hi: 'आत्मिक पथ',
                    es: 'Senda',
                    en: 'Soul Path',
                  }),
                },
                {
                  id: 'practice',
                  icon: <Sparkles className="w-4 h-4" />,
                  label: t(lang, {
                    th: 'ฝึกพลังใจ',
                    ja: '静かな実践',
                    ko: '내면 수련',
                    zh: '靜心練習',
                    vi: 'Thực Hành',
                    hi: 'साधना',
                    es: 'Práctica',
                    en: 'Inner Practice',
                  }),
                },
                {
                  id: 'birthday',
                  icon: <PortalVisualIcon portal="birthday" className="w-4 h-4" />,
                  label: t(lang, {
                    th: 'ดวงวันเกิด',
                    ja: '誕生日',
                    ko: '생일',
                    zh: '生日印記',
                    vi: 'Ngày Sinh',
                    hi: 'जन्मदिन',
                    es: 'Cumpleaños',
                    en: 'Birthday Anchor',
                  }),
                },
              ] as { id: PracticeTabId; icon: React.ReactNode; label: string }[]
            ).map((tab) => {
              const active = practiceTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPracticeTab(tab.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-colors min-h-[44px] ${
                    active
                      ? 'bg-[#9E0B22]/36 text-[#F5ECE6] border-[#D4AF6A] shadow-[0_0_16px_rgba(180,20,45,0.28)]'
                      : 'border-white/10 bg-white/[0.03] text-[#B8A3A8] hover:border-[#D4AF6A]/55 hover:text-[#F5ECE6]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {(profile.checkInStreak || 0) > 0 && (
            <div className="text-xs font-mono-tabular text-[#F3DFB6]">
              {profile.checkInStreak}d {checkedInToday ? '· ✓' : ''}
            </div>
          )}
        </div>

        {practiceTab === 'checkin' && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2.5">
              {SITUATION_CRYSTAL_PRESETS.map((preset) => {
                const active = selectedTopic === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onDailyCheckIn(preset.id)}
                    className={`px-4 py-2.5 text-xs sm:text-sm font-medium rounded-xl border transition-colors min-h-[44px] ${
                      active
                        ? 'bg-[#9E0B22]/32 text-[#F5ECE6] border-[#D4AF6A]'
                        : 'border-white/10 bg-white/[0.03] text-[#B8A3A8] hover:border-[#D4AF6A]/55 hover:text-[#F5ECE6]'
                    }`}
                  >
                    {preset.label[lang]}
                  </button>
                );
              })}
            </div>

            <div className="p-5 sm:p-6 rounded-xl bg-[#0A0406]/55 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="text-xs sm:text-sm font-semibold text-[#F3DFB6]">
                  {activeSituation.label[lang]} · “{activeSituation.affirmation[lang]}”
                </div>
                <p className="sanctuary-prose !text-[#E6D9DC]">
                  {activeSituation.empathyMessage[lang]}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onQuickSituationCrystal(activeSituation.id)}
                  className="wax-seal-btn inline-flex items-center gap-2 px-3.5 py-2.5 text-[13px] sm:text-sm font-semibold rounded-xl whitespace-normal leading-snug min-h-[44px]"
                >
                  <Gem className="w-4 h-4 shrink-0 text-[#F3DFB6]" />
                  <span>{PORTALS.crystal.shortTitle[lang]}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onQuickSituationCommunity(activeSituation.id)}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 text-[13px] sm:text-sm font-semibold rounded-xl border border-white/14 bg-white/[0.03] text-[#E6D9DC] hover:border-[#D4AF6A]/60 hover:bg-[#9E0B22]/20 transition-colors whitespace-normal leading-snug min-h-[44px]"
                >
                  <MessageCircle className="w-4 h-4 shrink-0" />
                  <span>{PORTALS.community.shortTitle[lang]}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {practiceTab === 'path' && (
          <SoulResonanceQuest
            lang={lang}
            profile={profile}
            isGoogleAuth={isGoogleAuth}
            authBusy={authBusy}
            onGoogleSignIn={onGoogleSignIn}
            onCompleteQuest={onCompleteQuest}
            onSelectPortal={onSelectPortal}
          />
        )}

        {practiceTab === 'practice' && (
          <SelfEmpowermentStudio
            lang={lang}
            focusTopic={selectedTopic}
            soundFx={profile.soundFx}
            logs={empowermentLogs}
            onSaveLog={onSaveEmpowermentLog}
          />
        )}

        {practiceTab === 'birthday' && (
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="text-xs font-bold text-[#F3DFB6]">
                {astro ? `${profile.nickname || profile.name || guestLabel} · ${profile.dob}` : copy.dobAccuracyNote}
              </div>
              <div className="text-sm sm:text-base font-medium text-[#F5ECE6]">
                {astro
                  ? `${astro.weekday.name[lang]} · ${astro.asianZodiac.name[lang]} (${astro.element[lang]}) · ${astro.westernSign.symbol} ${astro.westernSign.name[lang]} · #${astro.lifePathNumber}`
                  : copy.dobAccuracyNote}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onSelectPortal('birthday')}
                className="wax-seal-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold rounded-xl whitespace-normal leading-snug min-h-[42px]"
              >
                <PortalVisualIcon portal="birthday" className="w-4 h-4 shrink-0 text-[#F3DFB6]" />
                <span>{PORTALS.birthday.shortTitle[lang]}</span>
              </button>
              <button
                type="button"
                onClick={onOpenProfile}
                className="px-3.5 py-2 text-[13px] font-semibold rounded-xl border border-white/14 bg-white/[0.03] text-[#E6D9DC] hover:border-[#D4AF6A]/60 hover:bg-[#9E0B22]/20 transition-colors whitespace-normal leading-snug min-h-[42px]"
              >
                {astro ? copy.profile : copy.signIn}
              </button>
            </div>
          </div>
        )}
      </div>
          </div>
        )}
      </section>

      {/* Quiet GDPR Privacy, Data & Entertainment Disclaimer Footer */}
      <footer className="pt-4 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[11px] text-[#B8A3A8]/85">
        <p className="leading-relaxed">
          {t(lang, {
            th: 'เพื่อความบันเทิงและการทบทวนใจอย่างมีสติเท่านั้น',
            ja: 'エンターテインメントおよび穏やかな内省を目的としています。',
            ko: '즐거움과 성찰을 위한 콘텐츠입니다.',
            zh: '僅供娛樂與正念自省之用。',
            vi: 'Chỉ dành cho giải trí và chiêm nghiệm nhẹ nhàng.',
            hi: 'केवल मनोरंजन और शांत आत्म-चिंतन हेतु।',
            es: 'Solo para entretenimiento y reflexión serena.',
            en: 'For entertainment and mindful reflection only.',
          })}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {onOpenPrivacy && (
            <button
              type="button"
              onClick={onOpenPrivacy}
              className="inline-flex items-center gap-1 hover:text-[#F3DFB6] transition-colors"
            >
              <Shield className="w-3 h-3 text-[#D4AF6A]" />
              <span>
                {t(lang, {
                  th: 'ตั้งค่าความเป็นส่วนตัว',
                  ja: 'プライバシー設定',
                  ko: '개인정보 설정',
                  zh: '隱私設定',
                  vi: 'Quyền riêng tư',
                  hi: 'गोपनीयता',
                  es: 'Privacidad',
                  en: 'Privacy Settings',
                })}
              </span>
            </button>
          )}
          {onDownloadData && (
            <button
              type="button"
              onClick={onDownloadData}
              className="inline-flex items-center gap-1 hover:text-[#F3DFB6] transition-colors"
            >
              <Download className="w-3 h-3 text-[#D4AF6A]" />
              <span>
                {t(lang, {
                  th: 'ดาวน์โหลดข้อมูลของฉัน',
                  ja: 'データ保存',
                  ko: '내 데이터 저장',
                  zh: '下載資料',
                  vi: 'Tải dữ liệu',
                  hi: 'डेटा डाउनलोड',
                  es: 'Descargar datos',
                  en: 'Download My Data',
                })}
              </span>
            </button>
          )}
          {onRequestDeleteAccount && !footerDeleteConfirm && (
            <button
              type="button"
              onClick={() => setFooterDeleteConfirm(true)}
              className="inline-flex items-center gap-1 text-[#D89DA7] hover:text-[#F8C2CA] transition-colors"
            >
              <Trash2 className="w-3 h-3" />
              <span>
                {t(lang, {
                  th: 'ลบบัญชี',
                  ja: 'アカウント削除',
                  ko: '계정 삭제',
                  zh: '刪除帳號',
                  vi: 'Xóa tài khoản',
                  hi: 'खाता हटाएँ',
                  es: 'Eliminar cuenta',
                  en: 'Delete Account',
                })}
              </span>
            </button>
          )}
          {onRequestDeleteAccount && footerDeleteConfirm && (
            <span className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setFooterDeleteConfirm(false);
                  onRequestDeleteAccount();
                }}
                className="px-2.5 py-0.5 rounded-full bg-[#9E0B22] hover:bg-[#C91834] text-white font-semibold transition-colors"
              >
                {t(lang, {
                  th: 'ยืนยันลบ',
                  ja: '削除する',
                  ko: '확인 삭제',
                  zh: '確認刪除',
                  vi: 'Xác nhận',
                  hi: 'पुष्टि करें',
                  es: 'Confirmar',
                  en: 'Confirm Delete',
                })}
              </button>
              <button
                type="button"
                onClick={() => setFooterDeleteConfirm(false)}
                className="px-2 py-0.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] text-[#E8D8DC] transition-colors"
              >
                {t(lang, {
                  th: 'ยกเลิก',
                  ja: '戻る',
                  ko: '취소',
                  zh: '取消',
                  vi: 'Hủy',
                  hi: 'रद्द',
                  es: 'Cancelar',
                  en: 'Cancel',
                })}
              </button>
            </span>
          )}
        </div>
      </footer>
    </div>
  );
};
