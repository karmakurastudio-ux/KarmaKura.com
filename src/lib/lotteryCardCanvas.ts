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

function drawTicketShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  notchY: number,
  notchR: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, notchY - notchR);
  ctx.arc(x + w, notchY, notchR, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, notchY + notchR);
  ctx.arc(x, notchY, notchR, Math.PI / 2, -Math.PI / 2, true);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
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

export interface RenderLotteryTicketOptions {
  marketLabel: string;
  mainNumbers: string[];
  bonusNumbers: string[];
  isSixDigit: boolean;
  sumTotal: number;
  oddCount: number;
  evenCount: number;
  numerologyRoot: number;
  rationale: string;
  lang: Language;
  dob?: string;
}

const LABELS: Record<
  Language,
  {
    eyebrow: string;
    front3: string;
    back3: string;
    last2: string;
    bonus: string;
    sum: string;
    oddEven: string;
    root: string;
    footer: string;
  }
> = {
  th: {
    eyebrow: 'KARMAKURA · ตั๋วเลขมงคล',
    front3: 'เลขหน้า 3',
    back3: 'เลขท้าย 3',
    last2: 'เลขท้าย 2',
    bonus: 'เลขพิเศษ',
    sum: 'ผลรวม',
    oddEven: 'คี่ : คู่',
    root: 'รหัสเลข',
    footer: 'เพื่อการไตร่ตรองและความเพลิดเพลินอย่างมีสติ',
  },
  ja: {
    eyebrow: 'KARMAKURA · 開運チケット',
    front3: '前3桁',
    back3: '下3桁',
    last2: '下2桁',
    bonus: 'ボーナス',
    sum: '合計',
    oddEven: '奇 : 偶',
    root: '数秘',
    footer: '穏やかな閃きとマインドフルな楽しみのために',
  },
  ko: {
    eyebrow: 'KARMAKURA · 행운 티켓',
    front3: '앞 3자리',
    back3: '뒤 3자리',
    last2: '뒤 2자리',
    bonus: '보너스',
    sum: '합계',
    oddEven: '홀 : 짝',
    root: '수비 루트',
    footer: '차분한 성찰과 가벼운 영감을 위한 카드',
  },
  zh: {
    eyebrow: 'KARMAKURA · 幸運數字券',
    front3: '前3碼',
    back3: '後3碼',
    last2: '後2碼',
    bonus: '特別號',
    sum: '總和',
    oddEven: '奇 : 偶',
    root: '靈數',
    footer: '僅供靜心靈感與日常祈願參考',
  },
  vi: {
    eyebrow: 'KARMAKURA · VÉ SỐ MAY MẮN',
    front3: '3 Số Đầu',
    back3: '3 Số Cuối',
    last2: '2 Số Cuối',
    bonus: 'Số Đặc Biệt',
    sum: 'Tổng',
    oddEven: 'Lẻ : Chẵn',
    root: 'Số Gốc',
    footer: 'Dành cho phút giây tĩnh tâm và cảm hứng nhẹ nhàng',
  },
  hi: {
    eyebrow: 'KARMAKURA · शुभ अंक पत्रक',
    front3: 'प्रथम 3',
    back3: 'अंतिम 3',
    last2: 'अंतिम 2',
    bonus: 'विशेष अंक',
    sum: 'योग',
    oddEven: 'विषम : सम',
    root: 'मूलांक',
    footer: 'शांत चिंतन और शुभ प्रेरणा के लिए',
  },
  es: {
    eyebrow: 'KARMAKURA · BOLETO DE LA SUERTE',
    front3: 'Primeras 3',
    back3: 'Últimas 3',
    last2: 'Últimas 2',
    bonus: 'Bonus',
    sum: 'Suma',
    oddEven: 'Imp : Par',
    root: 'Raíz',
    footer: 'Para reflexión serena e inspiración consciente',
  },
  en: {
    eyebrow: 'KARMAKURA · FORTUNE TICKET',
    front3: 'Front 3',
    back3: 'Back 3',
    last2: 'Last 2',
    bonus: 'Bonus',
    sum: 'Sum',
    oddEven: 'Odd : Even',
    root: 'Root',
    footer: 'Crafted for mindful reflection & playful wonder',
  },
};

export function renderLotteryTicketCard(opts: RenderLotteryTicketOptions): string {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  const labels = LABELS[opts.lang] || LABELS.en;

  // 1. Deep Midnight-Obsidian Sanctuary Background
  const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
  bgGrad.addColorStop(0, '#121420');
  bgGrad.addColorStop(0.5, '#090B12');
  bgGrad.addColorStop(1, '#120F17');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle brass radial aura behind ticket
  const aura = ctx.createRadialGradient(width / 2, height * 0.44, 60, width / 2, height * 0.44, 660);
  aura.addColorStop(0, 'rgba(212, 175, 106, 0.2)');
  aura.addColorStop(0.55, 'rgba(212, 175, 106, 0.05)');
  aura.addColorStop(1, 'rgba(9, 11, 18, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, width, height);

  // Delicate ambient starlight specks
  const stars = [
    [130, 170, 2.2],
    [940, 220, 2.8],
    [220, 320, 1.8],
    [880, 410, 2.0],
    [110, 1520, 2.5],
    [965, 1480, 2.1],
    [240, 1720, 1.9],
    [850, 1750, 2.6],
  ];
  for (const [sx, sy, sr] of stars) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(243, 216, 149, 0.55)';
    ctx.fill();
  }

  // Outer brass hairline border
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 34);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.34)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Central Notched Gilded Fortune Ticket
  const ticketX = 112;
  const ticketY = 180;
  const ticketW = width - 224;
  const ticketH = 1520;
  const notchY = 1180;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 20;
  drawTicketShape(ctx, ticketX, ticketY, ticketW, ticketH, 40, notchY, 34);
  const ticketGrad = ctx.createLinearGradient(ticketX, ticketY, ticketX, ticketY + ticketH);
  ticketGrad.addColorStop(0, '#1B1E2E');
  ticketGrad.addColorStop(0.5, '#141726');
  ticketGrad.addColorStop(1, '#11121C');
  ctx.fillStyle = ticketGrad;
  ctx.fill();
  ctx.restore();

  drawTicketShape(ctx, ticketX, ticketY, ticketW, ticketH, 40, notchY, 34);
  ctx.strokeStyle = '#D4AF6A';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Inner fine border
  drawRoundedRect(ctx, ticketX + 26, ticketY + 26, ticketW - 52, ticketH - 52, 26);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 3. Header Block
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C987';
  ctx.font = '600 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.eyebrow, width / 2, ticketY + 120);

  // Market Name
  ctx.fillStyle = '#FFF7EA';
  ctx.font = '700 48px "Cormorant Garamond", Georgia, serif';
  const marketLines = wrapLines(ctx, opts.marketLabel, ticketW - 140).slice(0, 2);
  let cursorY = ticketY + 205;
  for (const line of marketLines) {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += 58;
  }

  // Date Stamp
  const dateLabel = new Date().toLocaleDateString(opts.lang, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  ctx.fillStyle = '#B8B0A0';
  ctx.font = '500 24px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(opts.dob ? `${dateLabel}  ·  ${opts.dob}` : dateLabel, width / 2, cursorY + 24);

  // Thin ornamental divider
  const divY = cursorY + 72;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 190, divY);
  ctx.lineTo(width / 2 + 190, divY);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.45)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(width / 2, divY, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#E8C987';
  ctx.fill();

  // 4. Drawn Lucky Numbers Display
  const numbersCenterY = 740;
  if (opts.isSixDigit) {
    // 6-digit gold tile strip (Thailand GLO style)
    const digitSize = 104;
    const gap = 18;
    const totalW = opts.mainNumbers.length * digitSize + (opts.mainNumbers.length - 1) * gap;
    let startX = (width - totalW) / 2;

    for (const digit of opts.mainNumbers) {
      drawRoundedRect(ctx, startX, numbersCenterY - digitSize / 2, digitSize, digitSize + 18, 22);
      const tileGrad = ctx.createLinearGradient(0, numbersCenterY - digitSize / 2, 0, numbersCenterY + digitSize / 2);
      tileGrad.addColorStop(0, '#FFF8EA');
      tileGrad.addColorStop(1, '#EBD8B0');
      ctx.fillStyle = tileGrad;
      ctx.fill();
      ctx.strokeStyle = '#C99E4C';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#18140F';
      ctx.font = '700 62px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(digit, startX + digitSize / 2, numbersCenterY + 30);
      startX += digitSize + gap;
    }

    // Front 3 / Back 3 / Last 2 Trio
    const subY = numbersCenterY + 150;
    const subItems = [
      { label: labels.front3, value: opts.bonusNumbers[0] || '---' },
      { label: labels.back3, value: opts.bonusNumbers[1] || '---' },
      { label: labels.last2, value: opts.bonusNumbers[2] || '--', highlight: true },
    ];
    const colW = (ticketW - 140) / 3;
    subItems.forEach((item, idx) => {
      const cx = ticketX + 70 + colW * idx + colW / 2;
      drawRoundedRect(ctx, cx - 108, subY - 36, 216, 126, 20);
      ctx.fillStyle = item.highlight ? 'rgba(212, 175, 106, 0.2)' : 'rgba(255, 255, 255, 0.04)';
      ctx.fill();
      ctx.strokeStyle = item.highlight ? '#D4AF6A' : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = item.highlight ? 2.5 : 1.5;
      ctx.stroke();

      ctx.fillStyle = item.highlight ? '#F0D08A' : '#A9A295';
      ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(item.label, cx, subY + 4);

      ctx.fillStyle = item.highlight ? '#FFF2C8' : '#F4EEE2';
      ctx.font = '700 44px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(item.value, cx, subY + 62);
    });
  } else {
    // Spherical balls layout (main numbers + golden bonus ball)
    const mainCount = opts.mainNumbers.length;
    const ballR = mainCount >= 6 ? 52 : 60;
    const gap = mainCount >= 6 ? 18 : 26;
    const rowW = mainCount * (ballR * 2) + (mainCount - 1) * gap;
    let cx = (width - rowW) / 2 + ballR;

    for (const num of opts.mainNumbers) {
      const sphere = ctx.createRadialGradient(
        cx - ballR * 0.3,
        numbersCenterY - ballR * 0.35,
        ballR * 0.1,
        cx,
        numbersCenterY,
        ballR
      );
      sphere.addColorStop(0, '#FFFDF7');
      sphere.addColorStop(0.7, '#F0E4CC');
      sphere.addColorStop(1, '#CEB78A');

      ctx.beginPath();
      ctx.arc(cx, numbersCenterY, ballR, 0, Math.PI * 2);
      ctx.fillStyle = sphere;
      ctx.fill();
      ctx.strokeStyle = '#C99E4C';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#18140F';
      ctx.font = `700 ${mainCount >= 6 ? 44 : 52}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.fillText(num, cx, numbersCenterY + (mainCount >= 6 ? 15 : 18));
      cx += ballR * 2 + gap;
    }

    if (opts.bonusNumbers[0]) {
      const bonusY = numbersCenterY + 172;
      const bonusR = 64;
      const gSphere = ctx.createRadialGradient(
        width / 2 - bonusR * 0.3,
        bonusY - bonusR * 0.35,
        bonusR * 0.1,
        width / 2,
        bonusY,
        bonusR
      );
      gSphere.addColorStop(0, '#FFF3CC');
      gSphere.addColorStop(0.55, '#E4BA5E');
      gSphere.addColorStop(1, '#9E6F1E');

      ctx.beginPath();
      ctx.arc(width / 2, bonusY, bonusR, 0, Math.PI * 2);
      ctx.fillStyle = gSphere;
      ctx.fill();
      ctx.strokeStyle = '#FFF0BE';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#1A1308';
      ctx.font = '700 54px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(opts.bonusNumbers[0], width / 2, bonusY + 18);

      ctx.fillStyle = '#E8C987';
      ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(labels.bonus.toUpperCase(), width / 2, bonusY + bonusR + 36);
    }
  }

  // 5. Perforated Tear Line across Notch
  ctx.save();
  ctx.setLineDash([12, 12]);
  ctx.beginPath();
  ctx.moveTo(ticketX + 52, notchY);
  ctx.lineTo(ticketX + ticketW - 52, notchY);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // 6. Harmonic Metrics Row
  const metricY = notchY + 95;
  const metrics = [
    { label: labels.sum, value: String(opts.sumTotal) },
    { label: labels.oddEven, value: `${opts.oddCount} : ${opts.evenCount}` },
    { label: labels.root, value: String(opts.numerologyRoot), accent: true },
  ];
  const mColW = (ticketW - 120) / 3;
  metrics.forEach((m, i) => {
    const mx = ticketX + 60 + mColW * i + mColW / 2;
    ctx.fillStyle = '#9F988C';
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(m.label, mx, metricY);

    ctx.fillStyle = m.accent ? '#F0D08A' : '#FAF3E7';
    ctx.font = '700 46px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(m.value, mx, metricY + 58);
  });

  // 7. Rationale Whisper
  ctx.fillStyle = '#D8D1C4';
  ctx.font = '400 28px "Plus Jakarta Sans", system-ui, sans-serif';
  const noteLines = wrapLines(ctx, opts.rationale, ticketW - 150).slice(0, 4);
  let noteY = metricY + 148;
  for (const line of noteLines) {
    ctx.fillText(line, width / 2, noteY);
    noteY += 42;
  }

  // 8. Footer Seal
  ctx.fillStyle = '#A9A091';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.footer, width / 2, height - 126);

  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 20px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('karmakura.app', width / 2, height - 86);

  return canvas.toDataURL('image/png');
}
