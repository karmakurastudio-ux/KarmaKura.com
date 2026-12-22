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

export interface RenderDreamShareCardOptions {
  title: string;
  omenText: string;
  narrative: string;
  advice: string;
  luckyNumbers: string[];
  lang: Language;
}

const LABELS: Record<
  Language,
  {
    eyebrow: string;
    meaning: string;
    advice: string;
    numbers: string;
    footer: string;
  }
> = {
  th: {
    eyebrow: 'KARMAKURA · สารแห่งความฝัน',
    meaning: 'ความหมายเชิงจิตใจ',
    advice: 'ข้อคิดสำหรับวันนี้',
    numbers: 'เลขมงคลจากนิมิต',
    footer: 'ฟังเสียงหัวใจอย่างอ่อนโยนหลังตื่นนอน',
  },
  ja: {
    eyebrow: 'KARMAKURA · 夢占いの記録',
    meaning: '心のメッセージ',
    advice: '今日のヒント',
    numbers: '夢の数字',
    footer: '静かな朝、夢の余韻を大切に',
  },
  ko: {
    eyebrow: 'KARMAKURA · 꿈 해몽 카드',
    meaning: '마음의 메시지',
    advice: '오늘의 조언',
    numbers: '꿈의 행운 숫자',
    footer: '잠시 멈춰 내면의 속삭임에 귀 기울여 보세요',
  },
  zh: {
    eyebrow: 'KARMAKURA · 夢境啟示卡',
    meaning: '潛意識指引',
    advice: '今日小提醒',
    numbers: '夢境幸運數',
    footer: '溫柔傾聽夢境帶給你的平靜訊息',
  },
  vi: {
    eyebrow: 'KARMAKURA · GIẢI MÃ GIẤC MƠ',
    meaning: 'Thông điệp tiềm thức',
    advice: 'Lời khuyên hôm nay',
    numbers: 'Con số giấc mơ',
    footer: 'Lắng nghe nhẹ nhàng những tín hiệu khi bình minh đến',
  },
  hi: {
    eyebrow: 'KARMAKURA · स्वप्न संदेश कार्ड',
    meaning: 'अंतर्मन का अर्थ',
    advice: 'आज की सीख',
    numbers: 'स्वप्न के शुभ अंक',
    footer: 'जागने के बाद अपने मन की शांति को महसूस करें',
  },
  es: {
    eyebrow: 'KARMAKURA · REFLEXIÓN ONÍRICA',
    meaning: 'Mensaje del subconsciente',
    advice: 'Consejo para hoy',
    numbers: 'Números del sueño',
    footer: 'Escucha con calma los símbolos que te visitan',
  },
  en: {
    eyebrow: 'KARMAKURA · DREAM REFLECTION',
    meaning: 'Dream Meaning',
    advice: 'Gentle Advice',
    numbers: 'Dream Numbers',
    footer: 'Listen gently to what lingers after waking',
  },
};

export function renderDreamShareCard(opts: RenderDreamShareCardOptions): string {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const labels = LABELS[opts.lang] || LABELS.en;

  // 1. Deep Moonlit Indigo Night Sea Backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#0C1329');
  bg.addColorStop(0.55, '#070B18');
  bg.addColorStop(1, '#101424');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Moonlight halo
  const moonHalo = ctx.createRadialGradient(width / 2, 415, 25, width / 2, 415, 420);
  moonHalo.addColorStop(0, 'rgba(247, 224, 166, 0.28)');
  moonHalo.addColorStop(0.5, 'rgba(116, 146, 212, 0.1)');
  moonHalo.addColorStop(1, 'rgba(7, 11, 24, 0)');
  ctx.fillStyle = moonHalo;
  ctx.fillRect(0, 0, width, height);

  // Delicate stars
  const stars = [
    [140, 190, 2.2],
    [910, 200, 2.6],
    [250, 310, 1.8],
    [820, 330, 1.9],
    [170, 520, 2.0],
    [930, 540, 2.4],
    [130, 1490, 2.0],
    [950, 1520, 2.2],
  ];
  for (const [sx, sy, sr] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(247, 227, 175, 0.66)';
    ctx.fill();
  }

  // Outer frame
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 36);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.34)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Eyebrow & Crescent Moon Emblem
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C987';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.eyebrow, width / 2, 168);

  // Crescent Moon drawn cleanly via subtraction illusion
  const moonX = width / 2;
  const moonY = 390;
  const moonR = 96;
  ctx.save();
  ctx.shadowColor = 'rgba(245, 220, 155, 0.45)';
  ctx.shadowBlur = 42;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.fillStyle = '#F7E1A4';
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(moonX + 34, moonY - 14, moonR * 0.88, 0, Math.PI * 2);
  ctx.fillStyle = '#0B1226';
  ctx.fill();

  // Subtle moonlight water ripple arcs beneath the moon
  ctx.strokeStyle = 'rgba(232, 201, 135, 0.24)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const rw = 180 - i * 36;
    const ry = 532 + i * 24;
    ctx.beginPath();
    ctx.moveTo(width / 2 - rw, ry);
    ctx.quadraticCurveTo(width / 2, ry + 8, width / 2 + rw, ry);
    ctx.stroke();
  }

  // 3. Dream Symbol Title & Omen Pill
  ctx.fillStyle = '#FFF7EA';
  ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
  const titleLines = wrapLines(ctx, opts.title, width - 190).slice(0, 2);
  let ty = 665;
  for (const line of titleLines) {
    ctx.fillText(line, width / 2, ty);
    ty += 70;
  }

  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  const pillW = Math.min(width - 200, Math.max(280, ctx.measureText(opts.omenText).width + 72));
  const pillY = ty - 16;
  drawRoundedRect(ctx, (width - pillW) / 2, pillY, pillW, 54, 27);
  ctx.fillStyle = 'rgba(134, 184, 168, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(134, 184, 168, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#BFE3D8';
  ctx.fillText(opts.omenText, width / 2, pillY + 35);

  // 4. Narrative Card Panel
  const panelX = 112;
  const panelW = width - 224;
  const panelY = pillY + 96;
  const panelH = 385;
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.24)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.meaning.toUpperCase(), width / 2, panelY + 58);

  ctx.fillStyle = '#F5EFE2';
  ctx.font = '400 29px "Plus Jakarta Sans", system-ui, sans-serif';
  const meaningLines = wrapLines(ctx, opts.narrative, panelW - 96).slice(0, 6);
  let my = panelY + 114;
  for (const line of meaningLines) {
    ctx.fillText(line, width / 2, my);
    my += 44;
  }

  // 5. Practical Advice Box
  const advY = panelY + panelH + 34;
  drawRoundedRect(ctx, panelX, advY, panelW, 170, 24);
  ctx.fillStyle = 'rgba(212, 175, 106, 0.09)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#F0D08A';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.advice.toUpperCase(), width / 2, advY + 48);

  ctx.fillStyle = '#EFE9DD';
  ctx.font = 'italic 28px "Cormorant Garamond", Georgia, serif';
  const advLines = wrapLines(ctx, opts.advice, panelW - 92).slice(0, 2);
  let ay = advY + 98;
  for (const line of advLines) {
    ctx.fillText(line, width / 2, ay);
    ay += 38;
  }

  // 6. Dream Lucky Numbers Strip
  if (opts.luckyNumbers.length > 0) {
    const numY = advY + 224;
    ctx.fillStyle = '#A9B2C8';
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(labels.numbers.toUpperCase(), width / 2, numY);

    ctx.fillStyle = '#F7DF9C';
    ctx.font = '700 44px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(opts.luckyNumbers.slice(0, 5).join('  ·  '), width / 2, numY + 60);
  }

  // 7. Footer
  ctx.fillStyle = '#9EA6BC';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.footer, width / 2, height - 128);

  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 20px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('karmakura.app', width / 2, height - 88);

  return canvas.toDataURL('image/png');
}
