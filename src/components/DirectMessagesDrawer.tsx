import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, ArrowUp, Check, CheckCheck, Heart, RotateCcw, Send, X } from 'lucide-react';
import { Language, UserProfile } from '../types';
import { t } from '../lib/i18n';
import { AvatarBadge } from './BrandVisuals';
import { useSanctuaryTheme } from '../lib/sanctuaryThemes';
import { sendLunaChatMessage } from '../lib/karmakuraAiClient';
import {
  ChatStyleMode,
  playChatReceiveChime,
  playChatSendChime,
  useChatStyle,
} from '../lib/chatStyleStore';

interface DirectMessage {
  id: string;
  senderName: string;
  senderAvatarId: string;
  fromMe?: boolean;
  body: string;
  timeLabel: string;
  read?: boolean;
}

const STORAGE_DM_KEY = 'karmakura_dms_v1';

function buildInitialMessages(lang: Language, userName: string): DirectMessage[] {
  const namePart = userName ? `, ${userName.split(' ')[0]}` : '';
  return [
    {
      id: 'welcome_note_1',
      senderName: 'Luna',
      senderAvatarId: 'moon_empress',
      body: t(lang, {
        th: `สวัสดีนะ${namePart} หากวันไหนใจเหนื่อยล้า ส่งข้อความคุยกับเพื่อนในวงล้อมหรือเขียนโน้ตให้กำลังใจตัวเองเก็บไว้ตรงนี้ได้เสมอเลยนะ`,
        ja: `こんにちは${namePart}。少し疲れた日は、ここにやさしいメモを残したり、仲間へ温かいメッセージを送ってみてくださいね。`,
        ko: `안녕하세요${namePart}. 마음이 잠시 무거운 날엔 여기에 나에게 건네는 따뜻한 쪽지나 응원 메시지를 편하게 남겨 보세요.`,
        zh: `你好呀${namePart}。如果今天有點累，隨時可以在這裡給自己寫一封溫柔小信，或向社群裡的朋友傳送一句暖心問候。`,
        vi: `Chào bạn${namePart}. Bất cứ khi nào thấy mỏi mệt, bạn luôn có thể gửi một lời nhắn dịu dàng cho chính mình hoặc bạn bè ở đây nhé.`,
        hi: `नमस्ते${namePart}। जब भी मन थोड़ा भारी लगे, यहाँ अपने लिए या किसी मित्र के लिए एक स्नेहभरा संदेश लिख सकती हैं।`,
        es: `Hola${namePart}. Cuando el día se sienta pesado, siempre puedes dejar aquí una nota cariñosa para ti o para una amiga del círculo.`,
        en: `Hello${namePart}. Whenever a day feels heavy, you can leave a kind whisper for your future self or chat warmly right here.`,
      }),
      timeLabel: t(lang, {
        th: 'วันนี้',
        ja: '今日',
        ko: '오늘',
        zh: '今天',
        vi: 'Hôm nay',
        hi: 'आज',
        es: 'Hoy',
        en: 'Today',
      }),
    },
    {
      id: 'circle_note_2',
      senderName: 'Luna',
      senderAvatarId: 'moon_empress',
      body: t(lang, {
        th: 'ขอให้วันนี้มีเรื่องเล็กๆ ที่ทำให้คุณยิ้มได้โดยไม่ทันตั้งตัวนะ',
        ja: '今日、あなたの心がふっと軽くなる小さな幸運が届きますように。',
        ko: '오늘 예상치 못한 작은 기쁨이 당신 하루에 스며들길 응원할게요.',
        zh: '願今天有一個不期而遇的小確幸，讓你的嘴角輕輕上揚。',
        vi: 'Chúc bạn hôm nay gặp một niềm vui nho nhỏ bất ngờ khiến lòng thật nhẹ nhàng.',
        hi: 'ईश्वर करे आज कोई छोटी-सी प्यारी खुशी आपके चेहरे पर मुस्कान ले आए।',
        es: 'Te deseo una pequeña alegría inesperada que ilumine tu tarde hoy.',
        en: 'Wishing you one unexpected little joy that makes you smile softly today.',
      }),
      timeLabel: t(lang, {
        th: 'เมื่อสักครู่',
        ja: 'さきほど',
        ko: '방금 전',
        zh: '剛剛',
        vi: 'Vừa xong',
        hi: 'अभी',
        es: 'Reciente',
        en: 'Just now',
      }),
    },
  ];
}

interface DirectMessagesDrawerProps {
  open: boolean;
  lang: Language;
  profile: UserProfile;
  activePortal?: string;
  onClose: () => void;
  onOpenCircle: () => void;
}

const IOS_TAIL_OUT_PATH = 'M0 0 C0 6 4 11 10 12 L0 12 Z';
const IOS_TAIL_IN_PATH = 'M10 0 C10 6 6 11 0 12 L10 12 Z';

export const DirectMessagesDrawer: React.FC<DirectMessagesDrawerProps> = ({
  open,
  lang,
  profile,
  activePortal,
  onClose,
  onOpenCircle,
}) => {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const threadRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const { theme } = useSanctuaryTheme();
  const isLight = theme.isLight;
  const [chatStyle, setChatStyle] = useChatStyle();
  const isIOS = chatStyle === 'ios';

  const [messages, setMessages] = useState<DirectMessage[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_DM_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return buildInitialMessages(lang, profile.name);
  });
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatError, setChatError] = useState<{ message: string; pendingText: string; outgoingId: string } | null>(null);
  const [anchorPos, setAnchorPos] = useState<{ bottom: number; left: number; caretX: number }>({
    bottom: 58,
    left: 16,
    caretX: 160,
  });

  const computeAnchor = useCallback(() => {
    if (typeof window === 'undefined') return;
    const width = Math.min(338, window.innerWidth - 24);
    const trigger = document.querySelector<HTMLElement>('[data-dock-btn="messages"]');
    if (!trigger) {
      const left = Math.max(
        12,
        Math.min(window.innerWidth - width - 12, window.innerWidth / 2 - width / 2)
      );
      setAnchorPos({ bottom: 56, left, caretX: width / 2 });
      return;
    }
    const rect = trigger.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const rawLeft = centerX - width / 2;
    const clampedLeft = Math.max(12, Math.min(window.innerWidth - width - 12, rawLeft));
    const bottom = Math.max(52, Math.round(window.innerHeight - rect.top + 10));
    const caretX = Math.max(20, Math.min(width - 20, centerX - clampedLeft));
    setAnchorPos({ bottom, left: Math.round(clampedLeft), caretX: Math.round(caretX) });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_DM_KEY, JSON.stringify(messages.slice(-30)));
      window.dispatchEvent(new Event('karmakura:dm-updated'));
    } catch {
      // ignore
    }
  }, [messages]);

  useEffect(() => {
    if (!open || !threadRef.current) return;
    threadRef.current.scrollTop = threadRef.current.scrollHeight;
  }, [open, messages.length, isTyping]);

  useEffect(() => {
    if (!open) return;
    computeAnchor();
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (cardRef.current?.contains(target)) return;
      const trigger = document.querySelector('[data-dock-btn="messages"]');
      if (trigger?.contains(target)) return;
      onClose();
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('resize', computeAnchor);
    window.addEventListener('mousedown', onOutside);
    window.addEventListener('keydown', onEsc);
    return () => {
      window.removeEventListener('resize', computeAnchor);
      window.removeEventListener('mousedown', onOutside);
      window.removeEventListener('keydown', onEsc);
    };
  }, [open, computeAnchor, onClose]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  if (!open || typeof document === 'undefined') return null;

  const latestUserMsgId = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].fromMe) return messages[i].id;
    }
    return null;
  })();

  const handleStyleSwitch = (next: ChatStyleMode) => {
    setChatStyle(next);
  };

  const requestLunaReply = async (cleanText: string, outgoingId: string, baseMessages: DirectMessage[]) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setChatError(null);
    setIsTyping(true);
    const activeStyle = chatStyle;

    try {
      const historyPayload = baseMessages.slice(-10).map((m) => ({
        role: (m.fromMe ? 'user' : 'assistant') as 'user' | 'assistant',
        text: m.body,
      }));
      const result = await sendLunaChatMessage(
        {
          message: cleanText,
          history: historyPayload,
          lang,
          userName: profile.nickname || profile.name,
          dob: profile.dob,
          activePortal,
        },
        controller.signal
      );

      if (controller.signal.aborted) return;

      const replyTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const replyMsg: DirectMessage = {
        id: `dm_luna_${Date.now()}`,
        senderName: 'Luna',
        senderAvatarId: 'moon_empress',
        body: result.reply,
        timeLabel: replyTime,
      };
      setMessages((prev) => [
        ...prev.map((m) => (m.id === outgoingId ? { ...m, read: true } : m)),
        replyMsg,
      ]);
      playChatReceiveChime(activeStyle);
    } catch (err) {
      if (controller.signal.aborted) return;
      const errMessage =
        err instanceof Error && err.message
          ? err.message
          : 'Unable to reach Luna right now. Please retry.';
      setChatError({ message: errMessage, pendingText: cleanText, outgoingId });
    } finally {
      if (!controller.signal.aborted) {
        setIsTyping(false);
      }
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || isTyping) return;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const outgoingId = `dm_${Date.now()}`;
    const outgoing: DirectMessage = {
      id: outgoingId,
      senderName:
        profile.nickname ||
        profile.name ||
        t(lang, {
          th: 'ฉัน',
          ja: 'わたし',
          ko: '나',
          zh: '我',
          vi: 'Tôi',
          hi: 'मैं',
          es: 'Yo',
          en: 'You',
        }),
      senderAvatarId: profile.avatarId || 'moon_empress',
      fromMe: true,
      body: clean,
      timeLabel: nowTime,
      read: false,
    };

    const nextHistorySnapshot = messages;
    setMessages((prev) => [...prev, outgoing]);
    setDraft('');
    playChatSendChime(chatStyle);

    void requestLunaReply(clean, outgoingId, nextHistorySnapshot);
  };

  // Explicit polarity-safe palette colors (keeps #FFFFFF legible even in light Olive Dove theme)
  const cardBg = isIOS
    ? isLight
      ? 'rgba(252, 252, 253, 0.92)'
      : 'rgba(22, 22, 26, 0.90)'
    : isLight
      ? 'rgba(250, 249, 252, 0.97)'
      : 'rgba(24, 25, 31, 0.96)';

  const cardBorder = isLight
    ? isIOS
      ? 'rgba(0, 0, 0, 0.12)'
      : 'rgba(20, 184, 166, 0.30)'
    : isIOS
      ? 'rgba(255, 255, 255, 0.14)'
      : 'rgba(255, 255, 255, 0.11)';

  const incomingBg = isIOS
    ? isLight
      ? '#E9E9EB'
      : '#262629'
    : isLight
      ? '#FFFFFF'
      : '#23262E';

  const incomingText = isLight ? '#1C1C1E' : '#F4F4F6';
  const mutedText = isLight ? '#6B7280' : '#A1A1AA';
  const headerDivider = isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.09)';

  const outgoingBg = isIOS ? '#007AFF' : isLight ? '#0F766E' : '#1D6B68';

  const companionTitle = t(lang, {
    th: 'ลูน่า',
    ja: 'ルナ',
    ko: '루나',
    zh: '露娜',
    vi: 'Luna',
    hi: 'लूना',
    es: 'Luna',
    en: 'Luna',
  });

  const warmSubtitle = t(lang, {
    th: 'ข้อความอบอุ่น',
    ja: 'やさしい便り',
    ko: '따뜻한 쪽지',
    zh: '暖心私訊',
    vi: 'Tin Nhắn Ấm Áp',
    hi: 'स्नेह संदेश',
    es: 'Mensajes Cálidos',
    en: 'Warm Messages',
  });

  return createPortal(
    <div
      ref={cardRef}
      role="dialog"
      aria-label="Warm Messages"
      style={{
        position: 'fixed',
        bottom: `${anchorPos.bottom}px`,
        left: `${anchorPos.left}px`,
        width: 'min(338px, calc(100vw - 24px))',
        height: 'min(398px, 58dvh)',
        backgroundColor: cardBg,
        borderColor: cardBorder,
        color: incomingText,
        boxShadow: isLight
          ? '0 20px 48px rgba(35, 31, 32, 0.18)'
          : '0 22px 58px rgba(0, 0, 0, 0.78)',
      }}
      className={`ios-spring-up z-[85] border backdrop-blur-2xl backdrop-saturate-150 flex flex-col overflow-visible transition-colors duration-200 ${
        isIOS ? 'rounded-[24px]' : 'rounded-[18px]'
      }`}
    >
      <div
        className={`flex flex-col flex-1 min-h-0 overflow-hidden ${
          isIOS ? 'rounded-[24px]' : 'rounded-[18px]'
        }`}
      >
        {/* HEADER — iOS centered frosted glass vs Android elevated left-aligned */}
        <div
          style={{
            borderBottom: `1px solid ${headerDivider}`,
            backgroundColor: isIOS
              ? isLight
                ? 'rgba(248, 248, 250, 0.76)'
                : 'rgba(30, 30, 34, 0.72)'
              : isLight
                ? '#FFFFFF'
                : '#20222A',
            boxShadow: !isIOS
              ? isLight
                ? '0 2px 10px rgba(0,0,0,0.06)'
                : '0 2px 12px rgba(0,0,0,0.35)'
              : 'none',
          }}
          className="relative px-3 py-2.5 flex items-center justify-between gap-2 shrink-0 backdrop-blur-xl"
        >
          {/* Left slot: Style Toggle (iOS / Android) in iOS mode, or Avatar + Name in Android mode */}
          {isIOS ? (
            <>
              <div
                role="tablist"
                aria-label="Chat Style"
                className="inline-flex items-center p-0.5 rounded-full shrink-0 z-10"
                style={{
                  backgroundColor: isLight ? 'rgba(120,120,128,0.14)' : 'rgba(255,255,255,0.10)',
                }}
              >
                {(['ios', 'android'] as ChatStyleMode[]).map((mode) => {
                  const active = chatStyle === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleStyleSwitch(mode)}
                      style={{
                        backgroundColor: active
                          ? isLight
                            ? '#FFFFFF'
                            : 'rgba(255,255,255,0.22)'
                          : 'transparent',
                        color: active ? (isLight ? '#1C1C1E' : '#FFFFFF') : mutedText,
                      }}
                      className="px-2 py-0.5 rounded-full text-[10px] font-semibold transition-all"
                    >
                      {mode === 'ios' ? 'iOS' : 'Android'}
                    </button>
                  );
                })}
              </div>

              {/* Centered Avatar + Name */}
              <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 flex flex-col items-center justify-center">
                <AvatarBadge avatarId="moon_empress" size="sm" className="w-6 h-6 rounded-full" />
                <span
                  style={{ color: incomingText }}
                  className="text-[11px] font-semibold leading-tight mt-0.5"
                >
                  {companionTitle}
                </span>
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 min-w-0">
              <AvatarBadge avatarId="moon_empress" size="sm" className="w-7 h-7 rounded-full shrink-0" />
              <div className="min-w-0">
                <div
                  style={{ color: incomingText }}
                  className="text-[13px] font-semibold leading-tight truncate"
                >
                  {companionTitle}
                </div>
                <div style={{ color: mutedText }} className="text-[10px] leading-tight truncate">
                  {warmSubtitle}
                </div>
              </div>
            </div>
          )}

          {/* Right slot: Android toggle (if Android mode) + Close */}
          <div className="flex items-center gap-1.5 shrink-0 z-10">
            {!isIOS && (
              <div
                role="tablist"
                aria-label="Chat Style"
                className="inline-flex items-center p-0.5 rounded-lg shrink-0"
                style={{
                  backgroundColor: isLight ? 'rgba(15,118,110,0.09)' : 'rgba(255,255,255,0.08)',
                }}
              >
                {(['ios', 'android'] as ChatStyleMode[]).map((mode) => {
                  const active = chatStyle === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleStyleSwitch(mode)}
                      style={{
                        backgroundColor: active
                          ? isLight
                            ? '#0F766E'
                            : '#1D6B68'
                          : 'transparent',
                        color: active ? '#FFFFFF' : mutedText,
                      }}
                      className="px-2 py-0.5 rounded-md text-[10px] font-semibold transition-all"
                    >
                      {mode === 'ios' ? 'iOS' : 'Android'}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close messages"
              style={{ color: mutedText }}
              className="p-1.5 rounded-full hover:opacity-80 transition-opacity shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* MESSAGES THREAD */}
        <div
          ref={threadRef}
          className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5 chamber-scrollbar"
        >
          {messages.map((msg) => {
            const isOut = Boolean(msg.fromMe);
            const showIosReceipt = isIOS && isOut && msg.id === latestUserMsgId;

            if (isIOS) {
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isOut ? 'items-end' : 'items-start'}`}
                >
                  <div className={`relative flex items-end max-w-[84%] ${isOut ? 'justify-end' : 'justify-start'}`}>
                    {!isOut && (
                      <svg
                        viewBox="0 0 10 12"
                        className="w-[9px] h-[11px] shrink-0 -mr-[3px] mb-[1px]"
                        aria-hidden="true"
                      >
                        <path d={IOS_TAIL_IN_PATH} fill={incomingBg} />
                      </svg>
                    )}
                    <div
                      dir="auto"
                      style={{
                        backgroundColor: isOut ? outgoingBg : incomingBg,
                        color: isOut ? '#FFFFFF' : incomingText,
                      }}
                      className={`px-3.5 py-2 text-[12.5px] leading-snug rounded-[18px] ${
                        isOut ? 'rounded-br-[5px]' : 'rounded-bl-[5px]'
                      }`}
                    >
                      <p>{msg.body}</p>
                    </div>
                    {isOut && (
                      <svg
                        viewBox="0 0 10 12"
                        className="w-[9px] h-[11px] shrink-0 -ml-[3px] mb-[1px]"
                        aria-hidden="true"
                      >
                        <path d={IOS_TAIL_OUT_PATH} fill={outgoingBg} />
                      </svg>
                    )}
                  </div>
                  {showIosReceipt && (
                    <span
                      style={{ color: mutedText }}
                      className="text-[10px] font-medium mt-0.5 mr-2"
                    >
                      {msg.read ? 'Read' : 'Delivered'}
                    </span>
                  )}
                </div>
              );
            }

            // ANDROID STYLE: rounded card bubbles (no tail) + inline timestamp & double-check indicator
            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2 ${isOut ? 'justify-end' : 'justify-start'}`}
              >
                {!isOut && (
                  <AvatarBadge
                    avatarId={msg.senderAvatarId}
                    size="sm"
                    className="w-6 h-6 rounded-full shrink-0"
                  />
                )}
                <div
                  dir="auto"
                  style={{
                    backgroundColor: isOut ? outgoingBg : incomingBg,
                    color: isOut ? '#FFFFFF' : incomingText,
                    border: isOut
                      ? '1px solid rgba(255,255,255,0.08)'
                      : `1px solid ${headerDivider}`,
                    boxShadow: isOut
                      ? '0 2px 8px rgba(0,0,0,0.16)'
                      : isLight
                        ? '0 1px 4px rgba(0,0,0,0.07)'
                        : '0 2px 8px rgba(0,0,0,0.28)',
                  }}
                  className="max-w-[82%] px-3 py-2 rounded-[16px] text-[12.5px] leading-snug"
                >
                  <p>{msg.body}</p>
                  <div
                    className={`flex items-center gap-1 mt-1 text-[9.5px] ${
                      isOut ? 'justify-end' : 'justify-start'
                    }`}
                    style={{
                      color: isOut ? 'rgba(255,255,255,0.78)' : mutedText,
                    }}
                  >
                    <span>{msg.timeLabel}</span>
                    {isOut &&
                      (msg.read ? (
                        <CheckCheck className="w-3 h-3 shrink-0" aria-label="Read" />
                      ) : (
                        <Check className="w-3 h-3 shrink-0" aria-label="Sent" />
                      ))}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Animated 3-Dot Bouncing Typing Indicator */}
          {isTyping && (
            <div className={`flex items-end gap-2 ${!isIOS ? 'justify-start' : 'justify-start'}`}>
              {!isIOS && (
                <AvatarBadge
                  avatarId="moon_empress"
                  size="sm"
                  className="w-6 h-6 rounded-full shrink-0"
                />
              )}
              <div className="relative flex items-end">
                {isIOS && (
                  <svg
                    viewBox="0 0 10 12"
                    className="w-[9px] h-[11px] shrink-0 -mr-[3px] mb-[1px]"
                    aria-hidden="true"
                  >
                    <path d={IOS_TAIL_IN_PATH} fill={incomingBg} />
                  </svg>
                )}
                <div
                  role="status"
                  aria-label="Luna is typing"
                  style={{
                    backgroundColor: incomingBg,
                    border: !isIOS ? `1px solid ${headerDivider}` : 'none',
                  }}
                  className={`inline-flex items-center gap-1 px-3.5 py-2.5 ${
                    isIOS ? 'rounded-[18px] rounded-bl-[5px]' : 'rounded-[16px]'
                  }`}
                >
                  {[0, 140, 280].map((delay) => (
                    <span
                      key={delay}
                      style={{
                        backgroundColor: mutedText,
                        animationDelay: `${delay}ms`,
                      }}
                      className="w-1.5 h-1.5 rounded-full animate-bounce"
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
          {/* Explicit Error + Retry Banner when Gemini Chat fails */}
          {chatError && !isTyping && (
            <div
              role="alert"
              style={{
                backgroundColor: isLight ? 'rgba(220, 38, 38, 0.08)' : 'rgba(220, 38, 38, 0.16)',
                borderColor: isLight ? 'rgba(220, 38, 38, 0.30)' : 'rgba(248, 113, 113, 0.35)',
                color: isLight ? '#991B1B' : '#FECACA',
              }}
              className="rounded-xl border px-3 py-2 text-[11px] flex items-center justify-between gap-2"
            >
              <span className="inline-flex items-start gap-1.5 min-w-0 leading-snug">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span className="break-words">{chatError.message}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  const historyBeforePending = messages.filter((m) => m.id !== chatError.outgoingId);
                  void requestLunaReply(
                    chatError.pendingText,
                    chatError.outgoingId,
                    historyBeforePending
                  );
                }}
                style={{
                  backgroundColor: isLight ? '#991B1B' : 'rgba(255,255,255,0.16)',
                  color: '#FFFFFF',
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-semibold shrink-0 hover:opacity-90"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Retry</span>
              </button>
            </div>
          )}
        </div>

        {/* Quiet Circle Link */}
        <div
          style={{ borderTop: `1px solid ${headerDivider}` }}
          className="px-3.5 pt-1.5 pb-1 flex items-center justify-between shrink-0"
        >
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenCircle();
            }}
            style={{ color: isIOS ? (isLight ? '#007AFF' : '#64A8FF') : isLight ? '#0F766E' : '#5EEAD4' }}
            className="inline-flex items-center gap-1 text-[11px] font-medium hover:underline transition-opacity"
          >
            <Heart className="w-3 h-3" />
            <span>
              {t(lang, {
                th: 'ไปที่ลานถาม-ตอบ',
                ja: '相談広場へ',
                ko: '나눔 광장 가기',
                zh: '前往互助圈',
                vi: 'Vòng Tròn Chia Sẻ',
                hi: 'समुदाय में जाएँ',
                es: 'Círculo de Apoyo',
                en: 'Visit Support Circle',
              })}
            </span>
          </button>
          <span style={{ color: mutedText }} className="text-[10px]">
            {warmSubtitle}
          </span>
        </div>

        {/* COMPOSER — iOS Capsule + Blue Upward Arrow vs Android Wide Pill + Paper-Plane */}
        <form onSubmit={handleSend} className="px-3 pb-2.5 pt-1 flex items-center gap-1.5 shrink-0">
          <input
            type="text"
            dir="auto"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={400}
            placeholder={
              isIOS
                ? 'iMessage...'
                : t(lang, {
                    th: 'เขียนข้อความอบอุ่น...',
                    ja: 'やさしいメモを書く...',
                    ko: '따뜻한 쪽지 남기기...',
                    zh: '寫一句溫柔的話...',
                    vi: 'Viết lời nhắn...',
                    hi: 'संदेश लिखें...',
                    es: 'Escribe una nota...',
                    en: 'Text message...',
                  })
            }
            style={{
              backgroundColor: isLight
                ? isIOS
                  ? 'rgba(255,255,255,0.9)'
                  : '#EEF1F4'
                : isIOS
                  ? 'rgba(255,255,255,0.08)'
                  : '#272A33',
              borderColor: isLight ? 'rgba(0,0,0,0.14)' : 'rgba(255,255,255,0.14)',
              color: incomingText,
            }}
            className="flex-1 min-w-0 px-3.5 py-1.5 text-xs rounded-full border placeholder:opacity-55 focus:outline-none h-[34px]"
          />
          <button
            type="submit"
            disabled={!draft.trim() || isTyping}
            aria-label="Send message"
            style={{
              backgroundColor: isIOS ? '#007AFF' : isLight ? '#0F766E' : '#1D6B68',
              color: '#FFFFFF',
            }}
            className="w-[34px] h-[34px] rounded-full hover:opacity-90 disabled:opacity-35 transition-opacity inline-flex items-center justify-center shrink-0"
          >
            {isIOS ? <ArrowUp className="w-4 h-4 stroke-[2.5]" /> : <Send className="w-3.5 h-3.5" />}
          </button>
        </form>
      </div>

      {/* Anchored caret pointing down at bottom-bar DM trigger button */}
      <span
        aria-hidden="true"
        style={{
          left: `${anchorPos.caretX - 6}px`,
          backgroundColor: cardBg,
          borderColor: cardBorder,
        }}
        className="pointer-events-none absolute -bottom-[6px] w-3 h-3 rotate-45 border-r border-b"
      />
    </div>,
    document.body
  );
};
