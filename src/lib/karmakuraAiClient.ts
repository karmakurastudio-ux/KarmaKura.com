import { Language } from '../types';

export class AiRequestError extends Error {
  status: number;
  code: string;
  retryable: boolean;

  constructor(message: string, options?: { status?: number; code?: string; retryable?: boolean }) {
    super(message);
    this.name = 'AiRequestError';
    this.status = options?.status ?? 500;
    this.code = options?.code ?? 'AI_REQUEST_FAILED';
    this.retryable = options?.retryable ?? true;
  }
}

function getStoredDisplayLocale(fallbackLang: Language): string {
  if (typeof window === 'undefined') return fallbackLang;
  try {
    const saved = window.localStorage.getItem('karmakura_lang')?.trim().toLowerCase();
    if (saved) return saved;
  } catch {
    // ignore
  }
  return fallbackLang;
}

async function postAiJson<T>(url: string, body: Record<string, unknown>, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });

  const payload = (await response.json().catch(() => null)) as
    | (T & { error?: string; code?: string; retryable?: boolean })
    | null;

  if (!response.ok) {
    throw new AiRequestError(
      payload?.error || `Request failed (${response.status}). Please retry.`,
      {
        status: response.status,
        code: payload?.code || 'AI_REQUEST_FAILED',
        retryable: payload?.retryable ?? response.status >= 429,
      }
    );
  }

  if (!payload) {
    throw new AiRequestError('Empty response from sanctuary AI. Please retry.', {
      status: response.status,
      code: 'EMPTY_RESPONSE',
      retryable: true,
    });
  }

  return payload;
}

export interface LunaChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface LunaChatResponse {
  ok: true;
  reply: string;
  model?: string;
}

export async function sendLunaChatMessage(
  params: {
    message: string;
    history: LunaChatTurn[];
    lang: Language;
    userName?: string;
    dob?: string;
    activePortal?: string;
  },
  signal?: AbortSignal
): Promise<LunaChatResponse> {
  return postAiJson<LunaChatResponse>(
    '/api/chat/luna',
    {
      message: params.message,
      history: params.history,
      lang: params.lang,
      displayLocale: getStoredDisplayLocale(params.lang),
      userName: params.userName,
      dob: params.dob,
      activePortal: params.activePortal,
    },
    signal
  );
}

export interface CustomDreamReading {
  title: string;
  omen: 'auspicious' | 'transformative' | 'care';
  meaning: string;
  gentleSubconscious: string;
  hopeReinforcement: string;
  practicalAdvice: string;
  luckyNumbers: string[];
}

export async function requestCustomDreamReading(
  params: {
    prompt: string;
    explainStyle: 'gentle' | 'classic';
    dob?: string;
    lang: Language;
  },
  signal?: AbortSignal
): Promise<{ ok: true; dream: CustomDreamReading; model?: string }> {
  return postAiJson(
    '/api/ai',
    {
      task: 'custom_dream',
      prompt: params.prompt,
      explainStyle: params.explainStyle,
      dob: params.dob,
      lang: params.lang,
      displayLocale: getStoredDisplayLocale(params.lang),
    },
    signal
  );
}

export interface CustomTarotCardInput {
  name: string;
  reversed: boolean;
  positionLabel: string;
  baseMeaning: string;
}

export interface CustomTarotReadingResponse {
  ok: true;
  headline: string;
  narrative: string;
  actionHint: string;
  model?: string;
}

export async function requestCustomTarotReading(
  params: {
    question: string;
    topic: string;
    cards: CustomTarotCardInput[];
    dob?: string;
    lang: Language;
  },
  signal?: AbortSignal
): Promise<CustomTarotReadingResponse> {
  return postAiJson<CustomTarotReadingResponse>(
    '/api/ai',
    {
      task: 'custom_tarot',
      question: params.question,
      topic: params.topic,
      cards: params.cards,
      dob: params.dob,
      lang: params.lang,
      displayLocale: getStoredDisplayLocale(params.lang),
    },
    signal
  );
}

export interface CustomHoroscopeReadingResponse {
  ok: true;
  headline: string;
  narrative: string;
  loveHint: string;
  workHint: string;
  mindfulPractice: string;
  model?: string;
}

export async function requestCustomHoroscopeReading(
  params: {
    question: string;
    signName: string;
    signDateRange: string;
    signElement: string;
    weekdayName: string;
    planetName: string;
    dob?: string;
    lifePathNumber?: number;
    lang: Language;
  },
  signal?: AbortSignal
): Promise<CustomHoroscopeReadingResponse> {
  return postAiJson<CustomHoroscopeReadingResponse>(
    '/api/ai',
    {
      task: 'custom_horoscope',
      question: params.question,
      signName: params.signName,
      signDateRange: params.signDateRange,
      signElement: params.signElement,
      weekdayName: params.weekdayName,
      planetName: params.planetName,
      dob: params.dob,
      lifePathNumber: params.lifePathNumber,
      lang: params.lang,
      displayLocale: getStoredDisplayLocale(params.lang),
    },
    signal
  );
}

export interface CustomCipherReadingResponse {
  ok: true;
  headline: string;
  narrative: string;
  guidance: string;
  model?: string;
}

export async function requestCustomCipherReading(
  params: {
    question: string;
    dob: string;
    weekday: string;
    asianZodiac: string;
    westernSign: string;
    element: string;
    lifePathNumber: number | string;
    personalYear: number | string;
    guardianCard: string;
    alignedCrystal: string;
    lang: Language;
  },
  signal?: AbortSignal
): Promise<CustomCipherReadingResponse> {
  return postAiJson<CustomCipherReadingResponse>(
    '/api/ai',
    {
      task: 'custom_cipher',
      question: params.question,
      dob: params.dob,
      weekday: params.weekday,
      asianZodiac: params.asianZodiac,
      westernSign: params.westernSign,
      element: params.element,
      lifePathNumber: params.lifePathNumber,
      personalYear: params.personalYear,
      guardianCard: params.guardianCard,
      alignedCrystal: params.alignedCrystal,
      lang: params.lang,
      displayLocale: getStoredDisplayLocale(params.lang),
    },
    signal
  );
}

export async function requestCustomOracleReading(
  params: {
    question: string;
    chamber: string;
    dob?: string;
    lang: Language;
  },
  signal?: AbortSignal
): Promise<{ ok: true; reading: string; model?: string }> {
  return postAiJson(
    '/api/ai',
    {
      task: 'oracle_qa',
      question: params.question,
      chamber: params.chamber,
      dob: params.dob,
      lang: params.lang,
      displayLocale: getStoredDisplayLocale(params.lang),
    },
    signal
  );
}
