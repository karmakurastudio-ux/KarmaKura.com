import React, { useEffect, useMemo, useState } from 'react';
import {
  Heart,
  MessageCircle,
  Flag,
  EyeOff,
  Trash2,
  ShieldCheck,
  Volume2,
  VolumeX,
  Send,
  RotateCcw,
  Plus,
  X,
} from 'lucide-react';
import {
  CommunityQuestion,
  Language,
  LifeTopic,
  UserProfile,
} from '../types';
import { t } from '../lib/i18n';
import { playSanctuaryTone, speakText, stopSpeaking } from '../lib/soundAndVoice';
import { AvatarBadge } from '../components/BrandVisuals';
import { TypewriterText } from '../components/TypewriterText';
import { PortalHeroBanner } from '../components/PortalHeroBanner';
import { ChamberPromptBar, ChamberPromptPreset } from '../components/ChamberPromptBar';
import communityBannerDarkImg from '../assets/images/support-circle-community-banner.jpg';

const STORAGE_COMMUNITY_KEY = 'karmakura_community_v1';

interface CommunityPortalProps {
  lang: Language;
  profile: UserProfile;
  draftTopic?: LifeTopic | null;
  draftCrystal?: string | null;
  onClearDraft?: () => void;
  onOpenProfile: () => void;
}

const TOPIC_LABELS: Record<LifeTopic | 'all', Record<Language, string>> = {
  all: { th: 'ทั้งหมด', ja: 'すべて', ko: '전체', zh: '全部話題', vi: 'Tất Cả', hi: 'सभी विषय', es: 'Todos', en: 'All Topics' },
  family: { th: 'ครอบครัว', ja: '家族', ko: '가족', zh: '家庭', vi: 'Gia Đình', hi: 'परिवार', es: 'Familia', en: 'Family' },
  work: { th: 'การงาน', ja: '仕事', ko: '직장 · 일', zh: '工作事業', vi: 'Công Việc', hi: 'काम / करियर', es: 'Trabajo', en: 'Work' },
  financial: { th: 'การเงิน', ja: 'お金・生活', ko: '재정', zh: '財務金錢', vi: 'Tài Chính', hi: 'धन / वित्त', es: 'Finanzas', en: 'Financial' },
  relationship: { th: 'ความรัก', ja: '恋愛・関係', ko: '연애 · 관계', zh: '感情關係', vi: 'Tình Cảm', hi: 'प्रेम / रिश्ते', es: 'Relación', en: 'Relationship' },
  peace: { th: 'พักใจ', ja: '心の休息', ko: '마음 휴식', zh: '心靈平靜', vi: 'Bình An', hi: 'मन की शांति', es: 'Paz Interior', en: 'Inner Peace' },
};

// Lightweight client-side kindness & anti-spam filter for community self-moderation
const BLOCKED_TERMS = [
  'scam',
  'http://',
  'https://',
  'casino',
  'hate you',
  'stupid',
  'idiot',
  'โง่',
  'หลอกลวง',
  '死ね',
  '바보',
  '去死',
  '白痴',
  'lừa đảo',
  'ngu ngốc',
  'धोखाधड़ी',
  'estafa',
  'idiota',
];

function containsUnsafeText(text: string): boolean {
  const lower = text.toLowerCase();
  return BLOCKED_TERMS.some((term) => lower.includes(term));
}

function getSeedQuestions(lang: Language): CommunityQuestion[] {
  if (lang === 'ja') {
    return [
      {
        id: 'seed-jp-1',
        topic: 'family',
        authorName: 'はるか',
        authorAvatarId: 'lotus',
        title: '親との会話がすれ違い、最近少し疲れています',
        body: '大切に思っているのに、話すたびに心配されすぎて息苦しくなります。皆さんはどうやって優しく距離を保っていますか？',
        attachedCrystal: 'ローズクォーツ',
        createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
        hearts: 14,
        flags: 0,
        replies: [
          {
            id: 'rep-jp-1',
            authorName: 'けんじ',
            authorAvatarId: 'crane',
            body: 'とても分かります。私は「心配してくれてありがとう、少し整理してからまた話すね」と一度区切るようにしてから心が軽くなりました。',
            createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
            hearts: 9,
            flags: 0,
          },
        ],
      },
      {
        id: 'seed-jp-2',
        topic: 'financial',
        authorName: '匿名メンバー',
        authorAvatarId: 'moon',
        isAnonymous: true,
        title: '将来の貯金や生活費の不安で夜眠れない時の整え方',
        body: '大きな問題ではないはずなのに、夜になると急に不安が大きくなります。気持ちが落ち着いた習慣があれば教えてください。',
        attachedCrystal: 'シトリン',
        createdAt: new Date(Date.now() - 3600 * 1000 * 12).toISOString(),
        hearts: 19,
        flags: 0,
        replies: [
          {
            id: 'rep-jp-2',
            authorName: 'みなみ',
            authorAvatarId: 'sun',
            body: '夜は不安が大きく見えやすいですよね。私は翌朝に1つだけ小さな支出を見直すメモを書いて「今夜はもうおしまい」と決めています。',
            createdAt: new Date(Date.now() - 3600 * 1000 * 9).toISOString(),
            hearts: 11,
            flags: 0,
          },
        ],
      },
    ];
  }

  if (lang === 'ko') {
    return [
      {
        id: 'seed-kr-1',
        topic: 'work',
        authorName: '지연',
        authorAvatarId: 'crane',
        title: '직장 업무가 한꺼번에 몰려서 자신감이 많이 떨어졌어요',
        body: '열심히 하는데도 자꾸 실수할까 봐 긴장됩니다. 다들 번아웃이 올 때 마음을 어떻게 다잡으시나요?',
        attachedCrystal: '자수정',
        createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
        hearts: 17,
        flags: 0,
        replies: [
          {
            id: 'rep-kr-1',
            authorName: '민수',
            authorAvatarId: 'tiger',
            body: '이미 충분히 잘 버티고 계세요. 오늘 꼭 끝낼 한 가지만 적고 나머지는 내일의 나에게 맡겨 두면 숨통이 트입니다.',
            createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
            hearts: 12,
            flags: 0,
          },
        ],
      },
      {
        id: 'seed-kr-2',
        topic: 'relationship',
        authorName: '익명 회원',
        authorAvatarId: 'lotus',
        isAnonymous: true,
        title: '가까운 사람에게 서운함을 부드럽게 말하는 방법이 궁금해요',
        body: '참다가 한 번에 터질 것 같아 걱정입니다. 상처 주지 않으면서 내 마음을 전한 경험이 있을까요?',
        attachedCrystal: '로즈쿼츠',
        createdAt: new Date(Date.now() - 3600 * 1000 * 14).toISOString(),
        hearts: 15,
        flags: 0,
        replies: [
          {
            id: 'rep-kr-2',
            authorName: '서윤',
            authorAvatarId: 'moon',
            body: '“네가 잘못했어” 대신 “나는 이런 순간에 조금 외로웠어”라고 나 중심 문장으로 말하니 대화가 훨씬 따뜻해졌어요.',
            createdAt: new Date(Date.now() - 3600 * 1000 * 10).toISOString(),
            hearts: 10,
            flags: 0,
          },
        ],
      },
    ];
  }

  if (lang === 'zh') {
    return [
      {
        id: 'seed-zh-1',
        topic: 'family',
        authorName: '安晴',
        authorAvatarId: 'lotus',
        title: '和家人聊未來總覺得壓力很大，大家怎麼溫柔保持界線？',
        body: '我很愛爸媽，但每次回家被問工作與感情都好緊繃，想問大家有沒有不傷感情又保護心情的方法？',
        attachedCrystal: '粉晶 (Rose Quartz)',
        createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
        hearts: 19,
        flags: 0,
        replies: [
          {
            id: 'rep-zh-1',
            authorName: '子軒',
            authorAvatarId: 'crane',
            body: '我後來都先微笑說「謝謝你們關心，我有自己的步調，有好消息一定第一時間分享」，氣氛真的輕鬆很多！',
            createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
            hearts: 11,
            flags: 0,
          },
        ],
      },
      {
        id: 'seed-zh-2',
        topic: 'financial',
        authorName: '匿名夥伴',
        authorAvatarId: 'moon',
        isAnonymous: true,
        title: '月底開銷比較緊，晚上容易焦慮睡不著怎麼辦？',
        body: '明明都在努力調整預算，但一到半夜就會胡思亂想，希望能聽聽走過低潮的朋友一句鼓勵。',
        attachedCrystal: '黃水晶 (Citrine)',
        createdAt: new Date(Date.now() - 3600 * 1000 * 9).toISOString(),
        hearts: 23,
        flags: 0,
        replies: [
          {
            id: 'rep-zh-2',
            authorName: '曉彤',
            authorAvatarId: 'sun',
            body: '深夜特別容易放大擔心，我會把明天只要處理的一件小事寫下來就安心去睡，低潮一定會過去的，加油！',
            createdAt: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
            hearts: 14,
            flags: 0,
          },
        ],
      },
    ];
  }

  if (lang === 'vi') {
    return [
      {
        id: 'seed-vi-1',
        topic: 'work',
        authorName: 'Minh Thư',
        authorAvatarId: 'lotus',
        title: 'Áp lực công việc dồn dập khiến mình mệt mỏi quá, mọi người vượt qua thế nào?',
        body: 'Dạo này mình làm rất cố gắng nhưng vẫn thấy lo lắng và mất ngủ. Mong nhận được vài lời khuyên nhẹ nhàng từ mọi người.',
        attachedCrystal: 'Thạch Anh Tím',
        createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
        hearts: 16,
        flags: 0,
        replies: [
          {
            id: 'rep-vi-1',
            authorName: 'Hoàng Nam',
            authorAvatarId: 'crane',
            body: 'Bạn đã cố gắng rất nhiều rồi. Hãy chọn duy nhất 1 việc quan trọng nhất cho hôm nay và cho phép mình nghỉ ngơi đúng giờ nhé!',
            createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
            hearts: 10,
            flags: 0,
          },
        ],
      },
    ];
  }

  if (lang === 'hi') {
    return [
      {
        id: 'seed-hi-1',
        topic: 'family',
        authorName: 'अनन्या',
        authorAvatarId: 'lotus',
        title: 'परिवार की अपेक्षाओं के बीच मन को शांत कैसे रखें?',
        body: 'मैं अपने परिवार से बहुत प्रेम करती हूँ, पर करियर और भविष्य के सवालों से कभी-कभी भारीपन लगता है। कोई सरल सुझाव साझा करें।',
        attachedCrystal: 'रोज़ क्वार्ट्ज़',
        createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
        hearts: 20,
        flags: 0,
        replies: [
          {
            id: 'rep-hi-1',
            authorName: 'आरव',
            authorAvatarId: 'sun',
            body: 'प्रेम से कहें कि आप निरंतर प्रयास कर रहे हैं और समय आने पर शुभ समाचार देंगे। अपनी मानसिक शांति की रक्षा करना बिल्कुल सही है।',
            createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
            hearts: 12,
            flags: 0,
          },
        ],
      },
    ];
  }

  if (lang === 'es') {
    return [
      {
        id: 'seed-es-1',
        topic: 'financial',
        authorName: 'Sofía',
        authorAvatarId: 'moon',
        title: '¿Cómo calman la mente cuando los gastos del mes pesan demasiado?',
        body: 'Estoy organizando mis cuentas paso a paso, pero por la noche la ansiedad crece. Agradecería un consejo amable.',
        attachedCrystal: 'Citrino',
        createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
        hearts: 18,
        flags: 0,
        replies: [
          {
            id: 'rep-es-1',
            authorName: 'Mateo',
            authorAvatarId: 'sun',
            body: 'Escribir todo con calma en una hoja al día siguiente me quitó la mitad del miedo. Las etapas ajustadas siempre pasan, un paso a la vez.',
            createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
            hearts: 11,
            flags: 0,
          },
        ],
      },
    ];
  }

  if (lang === 'en') {
    return [
      {
        id: 'seed-en-1',
        topic: 'family',
        authorName: 'Nara',
        authorAvatarId: 'lotus',
        title: 'How do you stay calm when family expectations feel heavy?',
        body: 'I love my parents deeply, but every visit leaves me anxious about work and life choices. Any gentle boundary tips that helped you?',
        attachedCrystal: 'Rose Quartz',
        createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
        hearts: 16,
        flags: 0,
        replies: [
          {
            id: 'rep-en-1',
            authorName: 'Kenji',
            authorAvatarId: 'crane',
            body: 'What helped me was saying warmly, “Thank you for caring—I am taking it step by step and will share good news when ready.” You are allowed to protect your peace.',
            createdAt: new Date(Date.now() - 3600 * 1000 * 3).toISOString(),
            hearts: 11,
            flags: 0,
          },
        ],
      },
      {
        id: 'seed-en-2',
        topic: 'financial',
        authorName: 'Anonymous',
        authorAvatarId: 'moon',
        isAnonymous: true,
        title: 'Feeling overwhelmed by bills this month — how do you reset your mind?',
        body: 'Trying to stay hopeful while reorganizing my budget. Would appreciate one encouraging reminder from anyone who made it through a tight season.',
        attachedCrystal: 'Citrine',
        createdAt: new Date(Date.now() - 3600 * 1000 * 11).toISOString(),
        hearts: 21,
        flags: 0,
        replies: [
          {
            id: 'rep-en-2',
            authorName: 'Sora',
            authorAvatarId: 'sun',
            body: 'Been right where you are. Writing everything calmly on one page took away half the fear. Tight seasons pass—take one steady step today.',
            createdAt: new Date(Date.now() - 3600 * 1000 * 8).toISOString(),
            hearts: 13,
            flags: 0,
          },
        ],
      },
    ];
  }

  // Thai default seed threads
  return [
    {
      id: 'seed-th-1',
      topic: 'family',
      authorName: 'พลอยใส',
      authorAvatarId: 'lotus',
      title: 'เวลาคุยกับที่บ้านแล้วรู้สึกกดดัน ทุกคนจัดการใจตัวเองยังไงบ้างคะ?',
      body: 'เรารักครอบครัวมาก แต่บางครั้งคำถามเรื่องงานกับอนาคตทำให้เหนื่อยใจและไม่อยากเถียง มีวิธีรักษาความสงบในใจแบบนุ่มนวลไหมคะ',
      attachedCrystal: 'โรสควอตซ์ (Rose Quartz)',
      createdAt: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
      hearts: 18,
      flags: 0,
      replies: [
        {
          id: 'rep-th-1',
          authorName: 'ต้นกล้า',
          authorAvatarId: 'crane',
          body: 'เป็นกำลังใจให้นะครับ ผมใช้วิธีขอบคุณความเป็นห่วงก่อน แล้วบอกนุ่มๆ ว่าขอค่อยๆ วางแผนทีละก้าว พอเราไม่ตึงเครียด บรรยากาศที่บ้านก็เบาลงมากเลยครับ',
          createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
          hearts: 12,
          flags: 0,
        },
      ],
    },
    {
      id: 'seed-th-2',
      topic: 'financial',
      authorName: 'ผู้ใช้นิรนาม',
      authorAvatarId: 'moon',
      isAnonymous: true,
      title: 'ช่วงนี้กังวลเรื่องค่าใช้จ่ายและงานจนหลับยาก อยากขอกำลังใจหน่อยครับ',
      body: 'กำลังพยายามประหยัดและหารายได้เสริมอยู่ แต่พอตกกลางคืนชอบคิดวนจนท้อ ใครเคยผ่านช่วงตึงๆ แบบนี้ช่วยแชร์มุมมองให้หน่อยนะครับ',
      attachedCrystal: 'ซิทริน (Citrine)',
      createdAt: new Date(Date.now() - 3600 * 1000 * 10).toISOString(),
      hearts: 24,
      flags: 0,
      replies: [
        {
          id: 'rep-th-2',
          authorName: 'มีนา',
          authorAvatarId: 'sun',
          body: 'เคยผ่านช่วงนั้นมาเหมือนกันค่ะ ตอนกลางคืนใจจะขยายความกลัวให้ใหญ่กว่าความจริง แค่พักนอนให้เต็มอิ่มแล้วตื่นมาแก้ทีละเรื่อง คุณเก่งมากแล้วที่ยังสู้ต่อนะคะ',
          createdAt: new Date(Date.now() - 3600 * 1000 * 7).toISOString(),
          hearts: 15,
          flags: 0,
        },
      ],
    },
  ];
}

export const CommunityPortal: React.FC<CommunityPortalProps> = ({
  lang,
  profile,
  draftTopic,
  draftCrystal,
  onClearDraft,
  onOpenProfile,
}) => {
  const [questions, setQuestions] = useState<CommunityQuestion[]>(() => {
    if (typeof window === 'undefined') return getSeedQuestions(lang);
    try {
      const raw = window.localStorage.getItem(STORAGE_COMMUNITY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CommunityQuestion[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return getSeedQuestions(lang);
  });

  const [filterTopic, setFilterTopic] = useState<LifeTopic | 'all'>('all');
  const [newTopic, setNewTopic] = useState<LifeTopic>(draftTopic || profile.focusTopic || 'peace');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [attachedCrystal, setAttachedCrystal] = useState(draftCrystal || '');
  const [postAnonymous, setPostAnonymous] = useState(!profile.signedIn);
  const [moderationNotice, setModerationNotice] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [expandedModIds, setExpandedModIds] = useState<Record<string, boolean>>({});
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [composerOpen, setComposerOpen] = useState(Boolean(draftTopic || draftCrystal));

  useEffect(() => {
    if (draftTopic) {
      setNewTopic(draftTopic);
      setComposerOpen(true);
    }
    if (draftCrystal) {
      setAttachedCrystal(draftCrystal);
      setComposerOpen(true);
    }
  }, [draftTopic, draftCrystal]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_COMMUNITY_KEY, JSON.stringify(questions));
    } catch {
      // ignore
    }
  }, [questions]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const visibleQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (q.hiddenByMe) return false;
      if (filterTopic !== 'all' && q.topic !== filterTopic) return false;
      return true;
    });
  }, [questions, filterTopic]);

  const hiddenCount = useMemo(
    () => questions.filter((q) => q.hiddenByMe).length,
    [questions]
  );

  const handlePublishQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    const body = newBody.trim();
    if (!title || !body) return;

    if (containsUnsafeText(`${title} ${body}`)) {
      setModerationNotice(
        t(lang, {
          th: 'ระบบดูแลความเรียบร้อยพบถ้อยคำรุนแรงหรือลิงก์โฆษณา กรุณาปรับคำให้สุภาพและปลอดภัยต่อทุกคน',
          ja: '安心コミュニティ保護のため、攻撃的な言葉や宣伝リンクは投稿できません。優しい表現に整えてください。',
          ko: '안전한 커뮤니티를 위해 공격적인 표현이나 광고 링크는 게시할 수 없습니다. 따뜻한 표현으로 다듬어 주세요.',
          zh: '自律守護提醒：為維持溫暖安全的空間，請移除廣告連結或不友善字詞。',
          vi: 'Bộ lọc tự quản: vui lòng gỡ liên kết quảng cáo hoặc lời lẽ thiếu thiện chí để giữ không gian an toàn.',
          hi: 'स्व-संतुलन सुरक्षा: कृपया प्रचार लिंक या कठोर शब्द हटाएँ ताकि यह स्थान सभी के लिए सुरक्षित रहे।',
          es: 'Filtro de cuidado comunitario: elimina enlaces promocionales o palabras hirientes para mantener este espacio seguro.',
          en: 'Self-moderation guardrail: please remove promotional links or harsh wording so this space stays safe and kind.',
        })
      );
      return;
    }

    const authorName = postAnonymous
      ? t(lang, {
          th: 'ผู้ใช้นิรนาม',
          ja: '匿名メンバー',
          ko: '익명 회원',
          zh: '匿名夥伴',
          vi: 'Thành Viên Ẩn Danh',
          hi: 'गुमनाम सदस्य',
          es: 'Miembro Anónimo',
          en: 'Anonymous Member',
        })
      : profile.name || 'Karmakura Member';

    const created: CommunityQuestion = {
      id: `q-${Date.now()}`,
      topic: newTopic,
      authorName,
      authorAvatarId: profile.avatarId || 'lotus',
      isAnonymous: postAnonymous,
      isOwn: true,
      title,
      body,
      attachedCrystal: attachedCrystal || undefined,
      createdAt: new Date().toISOString(),
      hearts: 1,
      heartedByMe: true,
      flags: 0,
      replies: [],
    };

    setQuestions((prev) => [created, ...prev]);
    setNewTitle('');
    setNewBody('');
    setAttachedCrystal('');
    setModerationNotice(null);
    setComposerOpen(false);
    onClearDraft?.();
    playSanctuaryTone('chime', profile.soundFx);
  };

  const handleAddReply = (questionId: string) => {
    const text = (replyDrafts[questionId] || '').trim();
    if (!text) return;

    if (containsUnsafeText(text)) {
      setModerationNotice(
        t(lang, {
          th: 'กรุณาใช้ถ้อยคำที่ให้เกียรติและไม่ใส่ลิงก์โฆษณาในการตอบกลับ',
          ja: '相手を思いやる言葉で返信してください（宣伝リンクは不可）。',
          ko: '서로를 존중하는 따뜻한 말로 답글을 남겨 주세요.',
          zh: '請以善意與尊重的方式回覆，且勿附加廣告連結。',
          vi: 'Vui lòng phản hồi bằng lời lẽ tôn trọng và không chèn liên kết quảng cáo.',
          hi: 'कृपया सम्मानजनक भाषा का प्रयोग करें और स्पैम लिंक न डालें।',
          es: 'Por favor mantén las respuestas respetuosas y sin enlaces promocionales.',
          en: 'Please keep replies respectful and free of spam links.',
        })
      );
      return;
    }

    const authorName =
      profile.signedIn && profile.name
        ? profile.name
        : t(lang, {
            th: 'เพื่อนร่วมทาง',
            ja: '優しい仲間',
            ko: '따뜻한 이웃',
            zh: '暖心夥伴',
            vi: 'Người Bạn Đồng Hành',
            hi: 'सहयोगी मित्र',
            es: 'Alma Amable',
            en: 'Kind Seeker',
          });

    setQuestions((prev) =>
      prev.map((q) =>
        q.id === questionId
          ? {
              ...q,
              replies: [
                ...q.replies,
                {
                  id: `r-${Date.now()}`,
                  authorName,
                  authorAvatarId: profile.avatarId || 'crane',
                  isOwn: true,
                  body: text,
                  createdAt: new Date().toISOString(),
                  hearts: 1,
                  heartedByMe: true,
                  flags: 0,
                },
              ],
            }
          : q
      )
    );
    setReplyDrafts((prev) => ({ ...prev, [questionId]: '' }));
    setModerationNotice(null);
    playSanctuaryTone('card', profile.soundFx);
  };

  const toggleHeartQuestion = (id: string) => {
    playSanctuaryTone('card', profile.soundFx);
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id
          ? {
              ...q,
              heartedByMe: !q.heartedByMe,
              hearts: q.heartedByMe ? Math.max(0, q.hearts - 1) : q.hearts + 1,
            }
          : q
      )
    );
  };

  const flagQuestion = (id: string) => {
    setQuestions((prev) =>
      prev.map((q) =>
        q.id === id
          ? {
              ...q,
              flaggedByMe: !q.flaggedByMe,
              flags: q.flaggedByMe ? Math.max(0, q.flags - 1) : q.flags + 2, // 2 flags collapses into self-moderated shield
            }
          : q
      )
    );
  };

  const hideQuestion = (id: string) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, hiddenByMe: true } : q))
    );
  };

  const deleteOwnQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  const toggleSpeakQuestion = (q: CommunityQuestion) => {
    if (speakingId === q.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    const replyText = q.replies.map((r) => `${r.authorName}: ${r.body}`).join(' ');
    const full = `${q.title}. ${q.body} ${replyText}`;
    speakText(
      full,
      lang,
      () => setSpeakingId(q.id),
      () => setSpeakingId(null)
    );
  };

  return (
    <section className="space-y-5 pb-[calc(6.75rem+env(safe-area-inset-bottom))] sm:pb-[calc(7.5rem+env(safe-area-inset-bottom))]">
      {/* Unified Dark Merged Portal Banner */}
      <PortalHeroBanner
        portal="community"
        lang={lang}
        profile={profile}
        imageSrc={communityBannerDarkImg}
      />

      {/* Shared Chamber Prompt Bar directly beneath the hero banner */}
      <ChamberPromptBar
        lang={lang}
        heading={t(lang, {
          th: 'อยากคุยหรือแบ่งปันเรื่องใดในวงล้อมวันนี้?',
          ja: '今日サークルで分かち合いたいことは？',
          ko: '오늘 서클에서 나누고 싶은 이야기는 무엇인가요?',
          zh: '今天想在暖心圈聊聊什麼？',
          vi: 'Hôm nay bạn muốn chia sẻ điều gì cùng vòng tròn?',
          hi: 'आज मंडल में आप क्या साझा करना चाहते हैं?',
          es: '¿Qué deseas compartir hoy con el círculo?',
          en: 'What would you like to share with the circle today?',
        })}
        headingIcon={<MessageCircle className="w-4 h-4 text-[#C9A25E]" />}
        presets={(['all', 'family', 'work', 'financial', 'relationship', 'peace'] as const).map<ChamberPromptPreset>(
          (topicId) => ({
            id: topicId,
            label: TOPIC_LABELS[topicId][lang],
            dotHex:
              topicId === 'all'
                ? '#C9A25E'
                : topicId === 'family'
                ? '#E08A4B'
                : topicId === 'work'
                ? '#818CF8'
                : topicId === 'financial'
                ? '#E5C57F'
                : topicId === 'relationship'
                ? '#E0687E'
                : '#5AC4A8',
          })
        )}
        activePresetId={filterTopic}
        onSelectPreset={(preset) => {
          const next = preset.id as LifeTopic | 'all';
          setFilterTopic(next);
          if (next !== 'all') {
            setNewTopic(next);
          }
        }}
        onSubmitText={(text) => {
          setNewTitle(text.slice(0, 120));
          setComposerOpen(true);
        }}
        presetButtonLabel={t(lang, {
          th: 'หัวข้อ',
          ja: 'トピック',
          ko: '주제',
          zh: '話題',
          vi: 'Chủ đề',
          hi: 'विषय',
          es: 'Temas',
          en: 'Topics',
        })}
      />

      {/* Calm Compact Action Strip: Self-Moderation Note + Ask Toggle + Profile */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 rounded-xl bg-[#16120F]/88 backdrop-blur-xl border border-[#C9A25E]/22">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#D8CBB8] min-w-0">
          <ShieldCheck className="w-4 h-4 text-[#5AC4A8] shrink-0" />
          <span className="whitespace-normal leading-snug font-medium">
            {t(lang, {
              th: 'พื้นที่ปลอดภัยดูแลกันเอง · ถามแบบนิรนามได้',
              ja: 'みんなで守る安心広場 · 匿名投稿OK',
              ko: '함께 지키는 안전한 광장 · 익명 가능',
              zh: '善意自律守護圈 · 支援匿名發問',
              vi: 'Vòng tròn an toàn tự quản · Hỗ trợ ẩn danh',
              hi: 'सुरक्षित स्व-संतुलित मंडल · गुमनाम सुविधा',
              es: 'Círculo seguro automoderado · Anónimo opcional',
              en: 'Kindness-first self-moderated circle · Anonymous friendly',
            })}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setComposerOpen((open) => !open)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-gradient-to-b from-[#DFBE7B] to-[#C4964B] text-[#14100C] hover:brightness-105 transition-all whitespace-nowrap min-h-[38px]"
          >
            {composerOpen ? (
              <>
                <X className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {t(lang, {
                    th: 'ปิดช่องถาม',
                    ja: '閉じる',
                    ko: '닫기',
                    zh: '收合',
                    vi: 'Đóng',
                    hi: 'बंद करें',
                    es: 'Cerrar',
                    en: 'Close',
                  })}
                </span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {t(lang, {
                    th: 'ตั้งคำถาม',
                    ja: '質問する',
                    ko: '질문하기',
                    zh: '發問分享',
                    vi: 'Đặt câu hỏi',
                    hi: 'प्रश्न पूछें',
                    es: 'Preguntar',
                    en: 'Ask the Circle',
                  })}
                </span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenProfile}
            className="px-3.5 py-2 text-xs font-medium rounded-xl border border-[#C9A25E]/28 bg-[#1B1612]/88 text-[#F3ECE0] hover:border-[#C9A25E]/55 transition-colors whitespace-nowrap min-h-[38px]"
          >
            {t(lang, {
              th: 'โปรไฟล์',
              ja: 'プロフィール',
              ko: '프로필',
              zh: '檔案',
              vi: 'Hồ sơ',
              hi: 'प्रोफ़ाइल',
              es: 'Perfil',
              en: 'Profile',
            })}
          </button>
        </div>
      </div>

      {/* Collapsible Composer (Keeps Feed Calm & Clean Above the Fold) */}
      {composerOpen && (
        <form
          onSubmit={handlePublishQuestion}
          className="p-4 sm:p-5 rounded-xl bg-white dark:bg-[#191816] border border-[#B88A3B]/40 space-y-3.5 max-w-3xl mx-auto w-full"
        >
          <div className="space-y-0.5">
            <h2 className="text-lg font-display font-semibold text-stone-900 dark:text-stone-50">
              {t(lang, {
                th: 'ตั้งคำถามหรือระบายความในใจ',
                ja: '質問・気持ちを共有する',
                ko: '질문 남기기 · 마음 나누기',
                zh: '向暖心圈提問或傾訴',
                vi: 'Đặt Câu Hỏi Hoặc Chia Sẻ',
                hi: 'समुदाय से प्रश्न पूछें',
                es: 'Pregunta al Círculo',
                en: 'Ask the Circle',
              })}
            </h2>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {t(lang, {
                th: 'เล่าสั้นๆ เพื่อให้เพื่อนสมาชิกช่วยส่งกำลังใจและมุมมองที่อบอุ่น',
                ja: '短い言葉で大丈夫です。温かい視点や応援が届きます。',
                ko: '짧게 적어 주셔도 괜찮습니다. 따뜻한 시선과 응원이 모여요.',
                zh: '簡短寫下你的近況，讓同路夥伴送上務實又溫柔的鼓勵。',
                vi: 'Chia sẻ ngắn gọn để nhận những góc nhìn ấm áp và vững tâm.',
                hi: 'संक्षिप्त रूप से अपनी बात लिखें और साथियों से शांत संबल पाएँ।',
                es: 'Comparte brevemente para recibir apoyo sereno de la comunidad.',
                en: 'Share briefly to receive grounded encouragement from peers.',
              })}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['family', 'work', 'financial', 'relationship', 'peace'] as LifeTopic[]).map((topicId) => (
              <button
                key={topicId}
                type="button"
                onClick={() => setNewTopic(topicId)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors min-h-[38px] ${
                  newTopic === topicId
                    ? 'border-[#1E3A8A] bg-[#1E3A8A] text-white dark:border-[#C6A052] dark:bg-[#C6A052] dark:text-[#121110]'
                    : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300'
                }`}
              >
                {TOPIC_LABELS[topicId][lang]}
              </button>
            ))}
          </div>

          {attachedCrystal && (
            <div className="flex items-center justify-between text-xs px-3 py-2 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] text-stone-700 dark:text-stone-300">
              <span>Crystal: {attachedCrystal}</span>
              <button
                type="button"
                onClick={() => setAttachedCrystal('')}
                className="text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 underline"
              >
                Remove
              </button>
            </div>
          )}

          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            maxLength={120}
            placeholder={t(lang, {
              th: 'หัวข้อคำถามสั้นๆ...',
              ja: 'タイトル（短くわかりやすく）...',
              ko: '질문 제목을 간단히 적어주세요...',
              zh: '簡短問題標題...',
              vi: 'Tiêu đề ngắn gọn...',
              hi: 'संक्षिप्त शीर्षक लिखें...',
              es: 'Título breve de tu pregunta...',
              en: 'Short question headline...',
            })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FBF9F5] dark:bg-[#141311] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 min-h-[44px]"
          />

          <textarea
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            rows={4}
            maxLength={600}
            placeholder={t(lang, {
              th: 'เล่าสถานการณ์ที่กำลังเจออยู่ เพื่อนสมาชิกจะช่วยรับฟังและให้กำลังใจ...',
              ja: '今の気持ちを書いてみてください。温かく寄り添う声が届きます...',
              ko: '지금 겪고 있는 마음을 편히 적어 보세요...',
              zh: '寫下你今天心裡的想法，大家都在這裡陪你...',
              vi: 'Chia sẻ điều đang ở trong lòng bạn hôm nay...',
              hi: 'आज आपके मन में जो बात है उसे सहज भाव से लिखें...',
              es: 'Cuéntanos qué hay en tu corazón hoy...',
              en: 'Describe what is on your heart today...',
            })}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#FBF9F5] dark:bg-[#141311] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 resize-y"
          />

          {moderationNotice && (
            <p className="text-xs text-[#9A3412] dark:text-[#FDBA74] leading-relaxed">
              {moderationNotice}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-stone-600 dark:text-stone-300 cursor-pointer">
              <input
                type="checkbox"
                checked={postAnonymous}
                onChange={(e) => setPostAnonymous(e.target.checked)}
                className="rounded border-stone-400"
              />
              <span>
                {t(lang, {
                  th: 'โพสต์แบบนิรนาม',
                  ja: '匿名で投稿',
                  ko: '익명으로 올리기',
                  zh: '匿名發佈',
                  vi: 'Đăng ẩn danh',
                  hi: 'गुमनाम पोस्ट करें',
                  es: 'Publicar en anónimo',
                  en: 'Post anonymously',
                })}
              </span>
            </label>

            <button
              type="submit"
              disabled={!newTitle.trim() || !newBody.trim()}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-[#1E3A8A] text-white hover:bg-[#172E6E] disabled:opacity-45 dark:bg-[#C6A052] dark:text-[#121110] transition-colors min-h-[44px]"
            >
              <Send className="w-4 h-4" />
              <span>
                {t(lang, {
                  th: 'ส่งคำถาม',
                  ja: '投稿する',
                  ko: '질문 올리기',
                  zh: '發佈提問',
                  vi: 'Gửi Câu Hỏi',
                  hi: 'प्रश्न भेजें',
                  es: 'Publicar',
                  en: 'Post Question',
                })}
              </span>
            </button>
          </div>
        </form>
      )}

        {/* Filterable Q&A Feed (Full Clean Reading Column) */}
        <div className="space-y-4 min-w-0 max-w-4xl mx-auto w-full">
          {hiddenCount > 0 && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setQuestions((prev) => prev.map((q) => ({ ...q, hiddenByMe: false })))
                }
                className="inline-flex items-center gap-1 text-xs text-[#C9A25E] hover:text-[#F3ECE0] underline"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>
                  {t(lang, {
                    th: `แสดงโพสต์ที่ซ่อน (${hiddenCount})`,
                    ja: `非表示を戻す (${hiddenCount})`,
                    ko: `숨긴 글 복원 (${hiddenCount})`,
                    zh: `恢復已隱藏貼文 (${hiddenCount})`,
                    vi: `Hiện lại bài đã ẩn (${hiddenCount})`,
                    hi: `छिपी पोस्ट वापस लाएँ (${hiddenCount})`,
                    es: `Restaurar ocultos (${hiddenCount})`,
                    en: `Restore hidden (${hiddenCount})`,
                  })}
                </span>
              </button>
            </div>
          )}

          <div className="space-y-4">
            {visibleQuestions.map((q) => {
              const isShielded = q.flags >= 2 && !expandedModIds[q.id];
              if (isShielded) {
                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-[#EFECE5]/60 dark:bg-[#171614] flex flex-wrap items-center justify-between gap-3 text-xs text-stone-600 dark:text-stone-400"
                  >
                    <span>
                      {t(lang, {
                        th: 'โพสต์นี้ถูกซ่อนชั่วคราวโดยระบบดูแลกันเองของชุมชน',
                        ja: 'この投稿はセルフモデレーションにより一時的に折りたたまれました',
                        ko: '커뮤니티 자율 모더레이션에 의해 일시적으로 가려진 글입니다',
                        zh: '此貼文已由社群自律機制暫時折疊',
                        vi: 'Bài viết tạm ẩn bởi cơ chế tự quản cộng đồng',
                        hi: 'समुदाय स्व-संतुलन द्वारा अस्थायी रूप से छिपाया गया',
                        es: 'Ocultado temporalmente por automoderación comunitaria',
                        en: 'Collapsed by community self-moderation',
                      })}
                    </span>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setExpandedModIds((p) => ({ ...p, [q.id]: true }))}
                        className="underline hover:text-stone-900 dark:hover:text-stone-100"
                      >
                        {t(lang, { th: 'ดูข้อความ', ja: '表示する', ko: '내용 보기', zh: '檢視內容', vi: 'Xem', hi: 'देखें', es: 'Ver', en: 'View' })}
                      </button>
                      <button
                        type="button"
                        onClick={() => flagQuestion(q.id)}
                        className="underline hover:text-stone-900 dark:hover:text-stone-100"
                      >
                        {t(lang, { th: 'ยกเลิกการแจ้ง', ja: '解除', ko: '신고 취소', zh: '撤回檢舉', vi: 'Hoàn tác', hi: 'वापस लें', es: 'Deshacer', en: 'Undo Flag' })}
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <article
                  key={q.id}
                  className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#191816] border border-stone-200 dark:border-stone-800 space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AvatarBadge avatarId={q.authorAvatarId} size="sm" />
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-stone-900 dark:text-stone-100 whitespace-normal leading-snug">
                          {q.authorName}
                        </div>
                        <div className="text-[11px] text-stone-500 dark:text-stone-400">
                          {TOPIC_LABELS[q.topic][lang]}
                          {q.attachedCrystal ? ` · ${q.attachedCrystal}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleSpeakQuestion(q)}
                        aria-label="Listen to question"
                        className="p-2 rounded-lg text-stone-500 hover:text-[#1E3A8A] dark:hover:text-[#E5C878] hover:bg-stone-100 dark:hover:bg-stone-800 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
                      >
                        {speakingId === q.id ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => flagQuestion(q.id)}
                        title="Flag for self-moderation"
                        aria-label="Flag post"
                        className={`p-2 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 min-h-[36px] min-w-[36px] inline-flex items-center justify-center ${
                          q.flaggedByMe ? 'text-[#9A3412]' : 'text-stone-400 hover:text-stone-700'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => hideQuestion(q.id)}
                        title="Hide from my feed"
                        aria-label="Hide post"
                        className="p-2 rounded-lg text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                      </button>
                      {q.isOwn && (
                        <button
                          type="button"
                          onClick={() => deleteOwnQuestion(q.id)}
                          title="Delete my post"
                          aria-label="Delete my post"
                          className="p-2 rounded-lg text-stone-400 hover:text-red-700 dark:hover:text-red-400 min-h-[36px] min-w-[36px] inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-lg sm:text-xl font-display font-semibold text-stone-900 dark:text-stone-50">
                      {q.title}
                    </h3>
                    <TypewriterText
                      text={q.body}
                      lang={lang}
                      speedMs={1}
                      className="text-stone-700 dark:text-stone-300"
                    />
                  </div>

                  <div className="flex items-center gap-4 pt-2 border-t border-stone-200/70 dark:border-stone-800 text-xs">
                    <button
                      type="button"
                      onClick={() => toggleHeartQuestion(q.id)}
                      className={`inline-flex items-center gap-1.5 py-1.5 font-medium transition-colors ${
                        q.heartedByMe
                          ? 'text-[#9A3412] dark:text-[#E5C878]'
                          : 'text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-100'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${q.heartedByMe ? 'fill-current' : ''}`} />
                      <span className="font-mono-tabular">{q.hearts}</span>
                      <span>
                        {t(lang, {
                          th: 'ส่งกำลังใจ',
                          ja: '応援',
                          ko: '응원해요',
                          zh: '送上鼓勵',
                          vi: 'Gửi Động Viên',
                          hi: 'संबल भेजें',
                          es: 'Enviar Ánimo',
                          en: 'Send Strength',
                        })}
                      </span>
                    </button>

                    <span className="inline-flex items-center gap-1.5 text-stone-500 dark:text-stone-400 font-mono-tabular">
                      <MessageCircle className="w-4 h-4" />
                      <span>{q.replies.length}</span>
                    </span>
                  </div>

                  {/* Replies */}
                  {q.replies.length > 0 && (
                    <div className="space-y-2.5 pt-2">
                      {q.replies.map((r) => (
                        <div
                          key={r.id}
                          className="p-3.5 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] space-y-1.5"
                        >
                          <div className="flex items-center gap-2">
                            <AvatarBadge avatarId={r.authorAvatarId} size="sm" className="w-5 h-5" />
                            <span className="text-xs font-medium text-stone-800 dark:text-stone-200">
                              {r.authorName}
                            </span>
                          </div>
                          <p className="sanctuary-prose text-stone-700 dark:text-stone-300">
                            {r.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Quick Reply Box */}
                  <div className="flex items-center gap-2 pt-2">
                    <input
                      type="text"
                      value={replyDrafts[q.id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddReply(q.id);
                        }
                      }}
                      placeholder={t(lang, {
                        th: 'พิมพ์คำตอบหรือกำลังใจสั้นๆ...',
                        ja: '温かい返信を書く...',
                        ko: '따뜻한 응원 답글을 남겨 보세요...',
                        zh: '寫下一句溫柔的回覆或鼓勵...',
                        vi: 'Viết lời hồi đáp ấm áp...',
                        hi: 'एक स्नेहपूर्ण उत्तर या सुझाव लिखें...',
                        es: 'Escribe una respuesta amable...',
                        en: 'Write a kind reply or perspective...',
                      })}
                      className="flex-1 min-w-0 px-3.5 py-2 text-sm rounded-lg bg-[#FBF9F5] dark:bg-[#141311] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 min-h-[42px]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddReply(q.id)}
                      disabled={!(replyDrafts[q.id] || '').trim()}
                      className="px-3.5 py-2 text-xs font-medium rounded-lg bg-stone-900 text-white hover:bg-stone-800 disabled:opacity-40 dark:bg-stone-100 dark:text-stone-900 transition-colors whitespace-nowrap min-h-[42px]"
                    >
                      {t(lang, { th: 'ตอบกลับ', ja: '返信', ko: '답글', zh: '回覆', vi: 'Trả Lời', hi: 'उत्तर दें', es: 'Responder', en: 'Reply' })}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
    </section>
  );
};
