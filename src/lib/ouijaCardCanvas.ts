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

export interface RenderOuijaShareCardOptions {
  codeLabel: string;
  sequence: string[];
  question?: string;
  interpretation: string;
  deepInsight?: string;
  lang: Language;
}

const LABELS: Record<
  Language,
  {
    eyebrow: string;
    questionLabel: string;
    spelledLabel: string;
    messageLabel: string;
    deepLabel: string;
    footer: string;
  }
> = {
  th: {
    eyebrow: 'KARMAKURA · กระดานวิญญาณ',
    questionLabel: 'คำถามที่ตั้งจิตถาม',
    spelledLabel: 'รหัสที่กระดานสะกด',
    messageLabel: 'สารจากกระดาน',
    deepLabel: 'มุมมองเชิงลึก',
    footer: 'ฟังเสียงเงียบและคำตอบแรกในใจของคุณ',
  },
  ja: {
    eyebrow: 'KARMAKURA · スピリットボード',
    questionLabel: '問いかけたこと',
    spelledLabel: '盤面が綴った言葉',
    messageLabel: 'ボードからの導き',
    deepLabel: '深層の視点',
    footer: '静かな直感の声にそっと耳を澄ませて',
  },
  ko: {
    eyebrow: 'KARMAKURA · 스피릿 보드',
    questionLabel: '마음속 질문',
    spelledLabel: '보드가 가리킨 문자',
    messageLabel: '보드의 메시지',
    deepLabel: '깊은 통찰',
    footer: '고요한 직관의 첫 번째 목소리에 귀 기울이세요',
  },
  zh: {
    eyebrow: 'KARMAKURA · 胡桃木靈盤',
    questionLabel: '心中提問',
    spelledLabel: '指針拼出的記號',
    messageLabel: '靈盤訊息',
    deepLabel: '深層指引',
    footer: '傾聽平靜時浮現的第一道直覺微光',
  },
  vi: {
    eyebrow: 'KARMAKURA · BẢNG CẦU CƠ',
    questionLabel: 'Câu hỏi đã gửi',
    spelledLabel: 'Ký tự con trỏ ghép nên',
    messageLabel: 'Lời nhắn từ bảng',
    deepLabel: 'Góc nhìn sâu hơn',
    footer: 'Lắng nghe trực giác bình tĩnh đầu tiên trong bạn',
  },
  hi: {
    eyebrow: 'KARMAKURA · स्पिरिट बोर्ड',
    questionLabel: 'आपका प्रश्न',
    spelledLabel: 'सूचक के अक्षर',
    messageLabel: 'बोर्ड का संदेश',
    deepLabel: 'गहरा दृष्टिकोण',
    footer: 'शांत मन के पहले संकेत पर विश्वास रखें',
  },
  es: {
    eyebrow: 'KARMAKURA · TABLERO ESPIRITUAL',
    questionLabel: 'Pregunta realizada',
    spelledLabel: 'Secuencia trazada',
    messageLabel: 'Mensaje del tablero',
    deepLabel: 'Visión profunda',
    footer: 'Escucha el primer susurro sereno de tu intuición',
  },
  en: {
    eyebrow: 'KARMAKURA · SPIRIT BOARD',
    questionLabel: 'Question Asked',
    spelledLabel: 'Planchette Sequence',
    messageLabel: 'Board Reflection',
    deepLabel: 'Deep Layer',
    footer: 'Trust the first quiet answer your mind recognizes',
  },
};

export function renderOuijaShareCard(opts: RenderOuijaShareCardOptions): string {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const labels = LABELS[opts.lang] || LABELS.en;

  // 1. Candlelit Walnut & Obsidian Backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#1D130E');
  bg.addColorStop(0.45, '#0F0A0A');
  bg.addColorStop(1, '#140F12');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const glow = ctx.createRadialGradient(width / 2, 540, 30, width / 2, 540, 560);
  glow.addColorStop(0, 'rgba(226, 178, 96, 0.28)');
  glow.addColorStop(0.5, 'rgba(130, 82, 42, 0.16)');
  glow.addColorStop(1, 'rgba(15, 10, 10, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Double brass border frame
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 36);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.44)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  drawRoundedRect(ctx, 74, 74, width - 148, height - 148, 28);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.18)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // 2. Eyebrow & YES / NO brass arch accent
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C987';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.eyebrow, width / 2, 162);

  // Decorative brass crescent & sun arch behind planchette
  const px = width / 2;
  const py = 510;
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.22)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(px, py + 24, 248, Math.PI * 1.12, Math.PI * 1.88);
  ctx.stroke();
  ctx.setLineDash([4, 8]);
  ctx.beginPath();
  ctx.arc(px, py + 24, 210, Math.PI * 1.08, Math.PI * 1.92);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = 'rgba(232, 201, 135, 0.55)';
  ctx.font = '600 22px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('YES', px - 220, 326);
  ctx.fillText('NO', px + 220, 326);

  // 3. Hand-drawn Brass Planchette Silhouette
  ctx.save();
  ctx.translate(px, py);
  ctx.shadowColor = 'rgba(212, 175, 106, 0.48)';
  ctx.shadowBlur = 42;

  ctx.beginPath();
  ctx.moveTo(0, -172);
  ctx.bezierCurveTo(64, -92, 136, 8, 120, 104);
  ctx.bezierCurveTo(106, 164, 56, 188, 0, 188);
  ctx.bezierCurveTo(-56, 188, -106, 164, -120, 104);
  ctx.bezierCurveTo(-136, 8, -64, -92, 0, -172);
  ctx.closePath();

  const planGrad = ctx.createLinearGradient(0, -172, 0, 188);
  planGrad.addColorStop(0, '#FFF6E2');
  planGrad.addColorStop(0.6, '#E8DAC2');
  planGrad.addColorStop(1, '#CBB389');
  ctx.fillStyle = planGrad;
  ctx.fill();
  ctx.strokeStyle = '#B8893A';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();

  // Planchette sighting window
  ctx.beginPath();
  ctx.arc(px, py + 38, 56, 0, Math.PI * 2);
  ctx.fillStyle = '#18100C';
  ctx.fill();
  ctx.strokeStyle = '#D4AF6A';
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Inner subtle lens crosshairs
  ctx.strokeStyle = 'rgba(232, 201, 135, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(px - 24, py + 38);
  ctx.lineTo(px + 24, py + 38);
  ctx.moveTo(px, py + 14);
  ctx.lineTo(px, py + 62);
  ctx.stroke();

  // Brass apex jewel
  ctx.beginPath();
  ctx.arc(px, py - 118, 8, 0, Math.PI * 2);
  ctx.fillStyle = '#A67628';
  ctx.fill();

  // 4. Spelled Code Title & Sequence Chips
  ctx.fillStyle = '#FFF4D8';
  ctx.font = '700 66px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(opts.codeLabel, width / 2, 792);

  if (opts.sequence.length > 0) {
    const tokens = opts.sequence.slice(0, 7);
    const chipGap = 92;
    const startX = width / 2 - ((tokens.length - 1) * chipGap) / 2;
    const chipY = 858;
    tokens.forEach((tok, idx) => {
      const tx = startX + idx * chipGap;
      const cw = tok.length > 1 ? 76 : 62;
      drawRoundedRect(ctx, tx - cw / 2, chipY - 28, cw, 54, 14);
      ctx.fillStyle = 'rgba(212, 175, 106, 0.14)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(212, 175, 106, 0.48)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      ctx.fillStyle = '#F7DF9C';
      ctx.font = tok.length > 1 ? '700 20px "JetBrains Mono", monospace' : '700 26px "JetBrains Mono", monospace';
      ctx.fillText(tok, tx, chipY + 9);
    });
  }

  // 5. Optional Question Asked Box
  const panelX = 112;
  const panelW = width - 224;
  let nextY = 934;

  if (opts.question && opts.question.trim()) {
    drawRoundedRect(ctx, panelX, nextY, panelW, 134, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 106, 0.24)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#C9B27B';
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(labels.questionLabel.toUpperCase(), width / 2, nextY + 42);

    ctx.fillStyle = '#EFE6D5';
    ctx.font = 'italic 28px "Cormorant Garamond", Georgia, serif';
    const qLines = wrapLines(ctx, `“${opts.question.trim()}”`, panelW - 76).slice(0, 2);
    let qy = nextY + 86;
    for (const line of qLines) {
      ctx.fillText(line, width / 2, qy);
      qy += 34;
    }
    nextY += 164;
  }

  // 6. Interpretation Panel
  const msgH = opts.deepInsight ? 300 : 380;
  drawRoundedRect(ctx, panelX, nextY, panelW, msgH, 28);
  ctx.fillStyle = 'rgba(212, 175, 106, 0.09)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.34)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#E8C987';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.messageLabel.toUpperCase(), width / 2, nextY + 52);

  ctx.fillStyle = '#F8F1E4';
  ctx.font = '400 30px "Plus Jakarta Sans", system-ui, sans-serif';
  const msgLines = wrapLines(ctx, opts.interpretation, panelW - 96).slice(0, opts.deepInsight ? 5 : 6);
  let my = nextY + 108;
  for (const line of msgLines) {
    ctx.fillText(line, width / 2, my);
    my += 46;
  }
  nextY += msgH + 34;

  // 7. Optional Deep Insight Box
  if (opts.deepInsight) {
    drawRoundedRect(ctx, panelX, nextY, panelW, 186, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 106, 0.28)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#C9B27B';
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(labels.deepLabel.toUpperCase(), width / 2, nextY + 46);

    ctx.fillStyle = '#E6DECE';
    ctx.font = '400 24px "Plus Jakarta Sans", system-ui, sans-serif';
    const dLines = wrapLines(ctx, opts.deepInsight, panelW - 84).slice(0, 3);
    let dy = nextY + 90;
    for (const line of dLines) {
      ctx.fillText(line, width / 2, dy);
      dy += 36;
    }
  }

  // 8. Footer
  ctx.fillStyle = '#A99C8E';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.footer, width / 2, height - 130);

  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 20px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('karmakura.app', width / 2, height - 88);

  return canvas.toDataURL('image/png');
}
