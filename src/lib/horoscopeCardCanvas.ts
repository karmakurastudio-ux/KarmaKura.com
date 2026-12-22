import { Language } from '../types';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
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
  }
  if (current) lines.push(current);
  return lines;
}

export interface RenderHoroscopeSkyCardOptions {
  signSymbol: string;
  signName: string;
  signDateRange: string;
  weekdayName: string;
  dailyGuidance: string;
  zodiacAdvice: string;
  mindfulPractice: string;
  lang: Language;
}

const SKY_LABELS: Record<
  Language,
  {
    eyebrow: string;
    guidance: string;
    practice: string;
    footer: string;
  }
> = {
  th: {
    eyebrow: 'KARMAKURA · ดวงดาวประจำวัน',
    guidance: 'สารจากท้องฟ้า',
    practice: 'การปฏิบัติเพื่อใจสงบ',
    footer: 'มองดูดวงดาวเพื่อเข้าใจจังหวะใจของตนเอง',
  },
  ja: {
    eyebrow: 'KARMAKURA · 今日の星空メッセージ',
    guidance: '今日の星読み',
    practice: '心を整える習慣',
    footer: '星の巡りとともに、穏やかな一日を',
  },
  ko: {
    eyebrow: 'KARMAKURA · 오늘의 별자리 하늘',
    guidance: '오늘의 안내',
    practice: '마음 챙김 실천',
    footer: '별의 리듬 속에서 고요한 하루를 보내세요',
  },
  zh: {
    eyebrow: 'KARMAKURA · 今日星空指引',
    guidance: '星象啟示',
    practice: '靜心小練習',
    footer: '順應星辰節奏，擁抱安穩的一天',
  },
  vi: {
    eyebrow: 'KARMAKURA · BẦU TRỜI HÔM NAY',
    guidance: 'Thông điệp tinh tú',
    practice: 'Thực hành tĩnh tâm',
    footer: 'Lắng nghe nhịp điệu của các vì sao mỗi ngày',
  },
  hi: {
    eyebrow: 'KARMAKURA · आज का आकाश संदेश',
    guidance: 'दैनिक मार्गदर्शन',
    practice: 'शांत अभ्यास',
    footer: 'तारों की लय के साथ एक शांत दिन की ओर',
  },
  es: {
    eyebrow: 'KARMAKURA · CIELO DIARIO',
    guidance: 'Mensaje astral',
    practice: 'Práctica de calma',
    footer: 'Sintoniza tu día con la serenidad del cielo',
  },
  en: {
    eyebrow: 'KARMAKURA · DAILY SKY CARD',
    guidance: 'Daily Guidance',
    practice: 'Mindful Practice',
    footer: 'Reflect gently with the rhythm of the sky',
  },
};

export function renderHoroscopeSkyCard(opts: RenderHoroscopeSkyCardOptions): string {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const labels = SKY_LABELS[opts.lang] || SKY_LABELS.en;

  // 1. Deep Celestial Night Sky Backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#0E1428');
  bg.addColorStop(0.5, '#080B18');
  bg.addColorStop(1, '#120E1D');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft celestial radial aura around the medallion
  const aura = ctx.createRadialGradient(width / 2, 540, 40, width / 2, 540, 560);
  aura.addColorStop(0, 'rgba(212, 175, 106, 0.24)');
  aura.addColorStop(0.45, 'rgba(130, 110, 200, 0.12)');
  aura.addColorStop(1, 'rgba(8, 11, 24, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, width, height);

  // Subtle concentric orbital rings
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.16)';
  ctx.lineWidth = 1.6;
  for (const r of [240, 325, 420]) {
    ctx.beginPath();
    ctx.arc(width / 2, 540, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Scattered quiet stars
  const stars = [
    [130, 180, 2.2],
    [930, 210, 2.6],
    [220, 360, 1.8],
    [870, 320, 1.9],
    [160, 740, 2.4],
    [910, 720, 2.1],
    [120, 1380, 2.0],
    [960, 1440, 2.5],
    [260, 1690, 1.8],
    [840, 1710, 2.2],
  ];
  for (const [sx, sy, sr] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(246, 224, 168, 0.65)';
    ctx.fill();
  }

  // Outer brass hairline frame
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 36);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.36)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Eyebrow & Date
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C987';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.eyebrow, width / 2, 170);

  const dateLabel = new Date().toLocaleDateString(opts.lang, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  ctx.fillStyle = '#B5B0C4';
  ctx.font = '500 24px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(dateLabel, width / 2, 218);

  // 3. Central Zodiac Medallion
  const medR = 148;
  const medGrad = ctx.createRadialGradient(
    width / 2 - 36,
    490,
    18,
    width / 2,
    540,
    medR
  );
  medGrad.addColorStop(0, '#222846');
  medGrad.addColorStop(1, '#101426');
  ctx.beginPath();
  ctx.arc(width / 2, 540, medR, 0, Math.PI * 2);
  ctx.fillStyle = medGrad;
  ctx.fill();
  ctx.strokeStyle = '#D4AF6A';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#F7DF9C';
  ctx.font = '400 132px Georgia, serif';
  ctx.fillText(opts.signSymbol, width / 2, 588);

  // 4. Sign Title & Weekday Subtitle
  ctx.fillStyle = '#FFF7EA';
  ctx.font = '700 66px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(opts.signName, width / 2, 785);

  ctx.fillStyle = '#E8C987';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${opts.weekdayName}  ·  ${opts.signDateRange}`, width / 2, 840);

  // Divider
  ctx.beginPath();
  ctx.moveTo(width / 2 - 180, 895);
  ctx.lineTo(width / 2 + 180, 895);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.42)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // 5. Daily Guidance Card Panel
  const panelX = 112;
  const panelY = 950;
  const panelW = width - 224;
  const panelH = 440;
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 30);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.25)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.guidance.toUpperCase(), width / 2, panelY + 68);

  ctx.fillStyle = '#F5EFE2';
  ctx.font = '400 31px "Plus Jakarta Sans", system-ui, sans-serif';
  const combinedGuidance = `${opts.dailyGuidance} ${opts.zodiacAdvice}`.trim();
  const guideLines = wrapLines(ctx, combinedGuidance, panelW - 108).slice(0, 6);
  let gy = panelY + 132;
  for (const line of guideLines) {
    ctx.fillText(line, width / 2, gy);
    gy += 48;
  }

  // 6. Mindful Practice Highlight Box
  const pracY = 1435;
  drawRoundedRect(ctx, panelX, pracY, panelW, 210, 26);
  ctx.fillStyle = 'rgba(212, 175, 106, 0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.35)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#F0D08A';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.practice.toUpperCase(), width / 2, pracY + 58);

  ctx.fillStyle = '#EFE9DD';
  ctx.font = 'italic 29px "Cormorant Garamond", Georgia, serif';
  const pracLines = wrapLines(ctx, opts.mindfulPractice, panelW - 96).slice(0, 2);
  let py = pracY + 114;
  for (const line of pracLines) {
    ctx.fillText(line, width / 2, py);
    py += 42;
  }

  // 7. Footer
  ctx.fillStyle = '#A9A3B5';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.footer, width / 2, height - 130);

  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 20px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('karmakura.app', width / 2, height - 88);

  return canvas.toDataURL('image/png');
}
