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

export interface RenderBirthdayShareCardOptions {
  dob: string;
  weekdayName: string;
  planetName: string;
  luckyColor: string;
  colorHex: string;
  asianZodiacName: string;
  elementName: string;
  westernSymbol: string;
  westernSignName: string;
  dateRange: string;
  lifePathNumber: number;
  personalYear: number;
  luckyHours: string;
  guardianCardName: string;
  alignedCrystalName: string;
  crystalColorHex: string;
  luckyNumbers: string[];
  summary: string;
  templeHint: string;
  lang: Language;
}

const LABELS: Record<
  Language,
  {
    eyebrow: string;
    lifePath: string;
    personalYear: string;
    weekdayPillar: string;
    zodiacPillar: string;
    sunPillar: string;
    hoursPillar: string;
    guardian: string;
    crystal: string;
    numbers: string;
    footer: string;
  }
> = {
  th: {
    eyebrow: 'KARMAKURA · ดาวประจำวันเกิด',
    lifePath: 'เส้นทางชีวิต',
    personalYear: 'ปีส่วนตัว',
    weekdayPillar: 'ดาววันเกิด',
    zodiacPillar: 'นักษัตร & ธาตุ',
    sunPillar: 'ราศีสุริยคติ',
    hoursPillar: 'เวลาทอง',
    guardian: 'ไพ่ประจำตัว',
    crystal: 'หินคู่ใจ',
    numbers: 'เลขมงคลประจำตัว',
    footer: 'โอบรับจุดแข็งเฉพาะตัวของคุณในทุกก้าว',
  },
  ja: {
    eyebrow: 'KARMAKURA · 誕生星座ブループリント',
    lifePath: '運命数',
    personalYear: '個人年数',
    weekdayPillar: '誕生曜日星',
    zodiacPillar: '十二支・五行',
    sunPillar: '太陽星座',
    hoursPillar: '好機時間',
    guardian: '守護カード',
    crystal: '共鳴クリスタル',
    numbers: '調和ナンバー',
    footer: 'あなただけの星の歩みを静かに信じて',
  },
  ko: {
    eyebrow: 'KARMAKURA · 탄생 별자리 지도',
    lifePath: '인생 수',
    personalYear: '개인 연도',
    weekdayPillar: '요일 수호성',
    zodiacPillar: '띠 · 오행',
    sunPillar: '태양 별자리',
    hoursPillar: '길한 시간',
    guardian: '수호 카드',
    crystal: '탄생 원석',
    numbers: '조화의 숫자',
    footer: '당신만의 고유한 빛을 믿고 걸어가세요',
  },
  zh: {
    eyebrow: 'KARMAKURA · 出生星盤印記',
    lifePath: '生命靈數',
    personalYear: '個人流年',
    weekdayPillar: '星期守護星',
    zodiacPillar: '生肖與五行',
    sunPillar: '太陽星座',
    hoursPillar: '幸運吉時',
    guardian: '守護塔羅',
    crystal: '本命水晶',
    numbers: '本命幸運數',
    footer: '相信屬於你的溫柔節奏與星辰祝福',
  },
  vi: {
    eyebrow: 'KARMAKURA · BẢN ĐỒ NGÀY SINH',
    lifePath: 'Số chủ đạo',
    personalYear: 'Năm cá nhân',
    weekdayPillar: 'Hành tinh ngày sinh',
    zodiacPillar: 'Con giáp & Ngũ hành',
    sunPillar: 'Cung hoàng đạo',
    hoursPillar: 'Giờ cát lành',
    guardian: 'Lá bài hộ mệnh',
    crystal: 'Đá đồng điệu',
    numbers: 'Con số hài hòa',
    footer: 'Tin tưởng vào nhịp bước dịu dàng của riêng bạn',
  },
  hi: {
    eyebrow: 'KARMAKURA · जन्म नक्षत्र मानचित्र',
    lifePath: 'भाग्यांक',
    personalYear: 'व्यक्तिगत वर्ष',
    weekdayPillar: 'जन्म वार ग्रह',
    zodiacPillar: 'राशि व तत्व',
    sunPillar: 'सूर्य राशि',
    hoursPillar: 'शुभ समय',
    guardian: 'रक्षक कार्ड',
    crystal: 'सहयोगी रत्न',
    numbers: 'शुभ जन्म अंक',
    footer: 'अपनी शांत शक्ति और अनूठी लय पर विश्वास रखें',
  },
  es: {
    eyebrow: 'KARMAKURA · CONSTELACIÓN NATAL',
    lifePath: 'Sendero de vida',
    personalYear: 'Año personal',
    weekdayPillar: 'Planeta del día',
    zodiacPillar: 'Zodíaco y elemento',
    sunPillar: 'Signo solar',
    hoursPillar: 'Horas favorables',
    guardian: 'Arcano guardián',
    crystal: 'Cristal natal',
    numbers: 'Números armónicos',
    footer: 'Confía en la calma y el ritmo único de tu camino',
  },
  en: {
    eyebrow: 'KARMAKURA · BIRTH CONSTELLATION',
    lifePath: 'Life Path',
    personalYear: 'Personal Year',
    weekdayPillar: 'Birth Planet',
    zodiacPillar: 'Zodiac & Element',
    sunPillar: 'Sun Sign',
    hoursPillar: 'Golden Hours',
    guardian: 'Guardian Arcana',
    crystal: 'Aligned Crystal',
    numbers: 'Birth Harmony Numbers',
    footer: 'Walk steadily in the rhythm written at your birth',
  },
};

export function renderBirthdayShareCard(opts: RenderBirthdayShareCardOptions): string {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const labels = LABELS[opts.lang] || LABELS.en;

  // 1. Deep Celestial Observatory Backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#14192B');
  bg.addColorStop(0.5, '#090C16');
  bg.addColorStop(1, '#101424');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const aura = ctx.createRadialGradient(width / 2, 490, 40, width / 2, 490, 560);
  aura.addColorStop(0, 'rgba(212, 175, 106, 0.28)');
  aura.addColorStop(0.5, 'rgba(56, 86, 152, 0.18)');
  aura.addColorStop(1, 'rgba(9, 12, 22, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, width, height);

  // Subtle starfield dust
  ctx.fillStyle = 'rgba(255, 244, 214, 0.5)';
  const starSeeds = [
    [130, 190, 2], [220, 310, 1.5], [910, 230, 2.2], [850, 360, 1.4],
    [160, 560, 1.8], [940, 620, 1.6], [190, 740, 1.2], [880, 780, 2],
    [140, 1220, 1.5], [950, 1180, 1.7], [170, 1520, 1.4], [910, 1580, 1.9],
    [290, 160, 1.2], [790, 155, 1.3], [360, 720, 1.1], [720, 270, 1.5],
  ];
  for (const [sx, sy, sr] of starSeeds) {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer gold frame
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 36);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.4)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Eyebrow & DOB Pill
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C987';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.eyebrow, width / 2, 158);

  const dobText = `${opts.dob}  ·  ${labels.lifePath} #${opts.lifePathNumber}`;
  ctx.font = '600 23px "JetBrains Mono", ui-monospace, monospace';
  const pillW = Math.min(width - 200, Math.max(360, ctx.measureText(dobText).width + 72));
  drawRoundedRect(ctx, (width - pillW) / 2, 194, pillW, 54, 27);
  ctx.fillStyle = 'rgba(212, 175, 106, 0.14)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.48)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#F7DF9C';
  ctx.fillText(dobText, width / 2, 229);

  // 3. Celestial Compass Wheel Emblem
  const cx = width / 2;
  const cy = 478;
  const outerR = 166;
  const innerR = 122;

  ctx.strokeStyle = 'rgba(212, 175, 106, 0.25)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([5, 7]);
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 12 compass tick marks
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    const x1 = cx + Math.cos(angle) * (outerR - 14);
    const y1 = cy + Math.sin(angle) * (outerR - 14);
    const x2 = cx + Math.cos(angle) * (outerR + 8);
    const y2 = cy + Math.sin(angle) * (outerR + 8);
    ctx.strokeStyle = i % 3 === 0 ? '#E8C987' : 'rgba(212, 175, 106, 0.4)';
    ctx.lineWidth = i % 3 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Center luminous sun-sign medallion
  ctx.save();
  ctx.shadowColor = '#D4AF6A';
  ctx.shadowBlur = 40;
  const medGrad = ctx.createRadialGradient(cx, cy - 22, 10, cx, cy, 88);
  medGrad.addColorStop(0, '#FFF6DC');
  medGrad.addColorStop(0.55, '#C8A158');
  medGrad.addColorStop(1, '#2D2430');
  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.fillStyle = medGrad;
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(cx, cy, 86, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 245, 214, 0.6)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#0E111D';
  ctx.font = '700 84px Georgia, serif';
  ctx.fillText(opts.westernSymbol, cx, cy + 28);

  // Weekday color accent dot at zenith
  ctx.beginPath();
  ctx.arc(cx, cy - outerR, 11, 0, Math.PI * 2);
  ctx.fillStyle = opts.colorHex;
  ctx.fill();
  ctx.strokeStyle = '#FFF7EA';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // 4. Headline & Personal Year Subtitle
  ctx.fillStyle = '#FFF7EA';
  ctx.font = '700 50px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`${opts.westernSignName}  ·  ${opts.asianZodiacName}`, width / 2, 728);

  ctx.fillStyle = '#E8C987';
  ctx.font = '500 25px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${opts.weekdayName}  ·  ${labels.personalYear} #${opts.personalYear}`, width / 2, 776);

  // 5. 2x2 Natal Pillars Grid
  const gridX = 104;
  const gridW = width - 208;
  const gap = 22;
  const cellW = (gridW - gap) / 2;
  const cellH = 148;
  const gridY = 824;

  const pillars = [
    { label: labels.weekdayPillar, value: opts.planetName, sub: opts.luckyColor },
    { label: labels.zodiacPillar, value: opts.asianZodiacName, sub: opts.elementName },
    { label: labels.sunPillar, value: `${opts.westernSymbol} ${opts.westernSignName}`, sub: opts.dateRange },
    { label: labels.hoursPillar, value: `#${opts.lifePathNumber}`, sub: opts.luckyHours },
  ];

  pillars.forEach((p, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const px = gridX + col * (cellW + gap);
    const py = gridY + row * (cellH + gap);

    drawRoundedRect(ctx, px, py, cellW, cellH, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 106, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#C9B27B';
    ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(p.label.toUpperCase(), px + cellW / 2, py + 42);

    ctx.fillStyle = '#FFF6E8';
    ctx.font = '700 30px "Cormorant Garamond", Georgia, serif';
    const valLines = wrapLines(ctx, p.value, cellW - 36);
    ctx.fillText(valLines[0] || p.value, px + cellW / 2, py + 88);

    ctx.fillStyle = '#B8B2A5';
    ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
    const subLines = wrapLines(ctx, p.sub, cellW - 36);
    ctx.fillText(subLines[0] || p.sub, px + cellW / 2, py + 124);
  });

  // 6. Supportive Summary Panel
  const msgY = gridY + cellH * 2 + gap + 34;
  const msgH = 264;
  drawRoundedRect(ctx, gridX, msgY, gridW, msgH, 26);
  ctx.fillStyle = 'rgba(212, 175, 106, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.3)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#F5EFE2';
  ctx.font = '400 27px "Plus Jakarta Sans", system-ui, sans-serif';
  const sumLines = wrapLines(ctx, opts.summary, gridW - 88).slice(0, 4);
  let sy = msgY + 62;
  for (const line of sumLines) {
    ctx.fillText(line, width / 2, sy);
    sy += 42;
  }

  ctx.fillStyle = '#E8C987';
  ctx.font = 'italic 24px "Cormorant Garamond", Georgia, serif';
  const hintLine = wrapLines(ctx, opts.templeHint, gridW - 96)[0] || '';
  if (hintLine) ctx.fillText(hintLine, width / 2, msgY + msgH - 28);

  // 7. Guardian Arcana & Aligned Crystal + Lucky Numbers Row
  const allyY = msgY + msgH + 34;
  drawRoundedRect(ctx, gridX, allyY, gridW, 134, 24);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.22)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  const leftCx = gridX + gridW * 0.28;
  const rightCx = gridX + gridW * 0.72;
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.2)';
  ctx.beginPath();
  ctx.moveTo(width / 2, allyY + 24);
  ctx.lineTo(width / 2, allyY + 110);
  ctx.stroke();

  ctx.fillStyle = '#C9B27B';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.guardian.toUpperCase(), leftCx, allyY + 46);
  ctx.fillStyle = '#FFF6E8';
  ctx.font = '700 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(wrapLines(ctx, opts.guardianCardName, gridW * 0.44)[0] || opts.guardianCardName, leftCx, allyY + 94);

  ctx.fillStyle = '#C9B27B';
  ctx.font = '600 18px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.crystal.toUpperCase(), rightCx, allyY + 46);
  ctx.fillStyle = '#FFF6E8';
  ctx.font = '700 28px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(wrapLines(ctx, opts.alignedCrystalName, gridW * 0.4)[0] || opts.alignedCrystalName, rightCx, allyY + 94);

  // Small mineral swatch next to crystal label
  ctx.beginPath();
  ctx.arc(rightCx - 115, allyY + 86, 10, 0, Math.PI * 2);
  ctx.fillStyle = opts.crystalColorHex;
  ctx.fill();
  ctx.strokeStyle = '#FFF7EA';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Lucky Birth Numbers Strip
  const numLabelY = allyY + 178;
  ctx.fillStyle = '#C9B27B';
  ctx.font = '600 19px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.numbers.toUpperCase(), width / 2, numLabelY);

  const nums = opts.luckyNumbers.slice(0, 5);
  const numGap = 112;
  const numStartX = width / 2 - ((nums.length - 1) * numGap) / 2;
  const numY = numLabelY + 58;
  nums.forEach((n, idx) => {
    const nx = numStartX + idx * numGap;
    ctx.beginPath();
    ctx.arc(nx, numY, 34, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(212, 175, 106, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 106, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#FFF4D8';
    ctx.font = '700 28px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(n, nx, numY + 10);
  });

  // 8. Footer
  ctx.fillStyle = '#A9A398';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.footer, width / 2, height - 130);

  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 20px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('karmakura.app', width / 2, height - 88);

  return canvas.toDataURL('image/png');
}
