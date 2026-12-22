import { CrystalStone, Language } from '../types';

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

export interface RenderCrystalShareCardOptions {
  activeStone: CrystalStone;
  castStones: CrystalStone[];
  presetLabel?: string;
  affirmation?: string;
  message: string;
  guidance: string;
  lang: Language;
}

const LABELS: Record<
  Language,
  {
    eyebrow: string;
    affirmation: string;
    guidance: string;
    footer: string;
  }
> = {
  th: {
    eyebrow: 'KARMAKURA · หินมงคลประจำใจ',
    affirmation: 'ประโยคเสริมพลังใจ',
    guidance: 'แนวทางลงมือทำ',
    footer: 'พกพาความสงบและพลังบวกไปกับคุณทุกวัน',
  },
  ja: {
    eyebrow: 'KARMAKURA · 天然石リーディング',
    affirmation: '心を支える言葉',
    guidance: '今日の一歩',
    footer: '穏やかな石の響きとともに一日を',
  },
  ko: {
    eyebrow: 'KARMAKURA · 치유 원석 카드',
    affirmation: '마음을 위한 확언',
    guidance: '실천 가이드',
    footer: '고요한 원석의 위로와 함께하세요',
  },
  zh: {
    eyebrow: 'KARMAKURA · 守護水晶卡',
    affirmation: '安心祝福語',
    guidance: '日常指引',
    footer: '讓溫柔的能量陪伴你的每一天',
  },
  vi: {
    eyebrow: 'KARMAKURA · ĐÁ CHỮA LÀNH',
    affirmation: 'Lời khẳng định bình an',
    guidance: 'Gợi ý thực hành',
    footer: 'Mang theo năng lượng dịu dàng mỗi ngày',
  },
  hi: {
    eyebrow: 'KARMAKURA · रत्न संदेश कार्ड',
    affirmation: 'शांत संकल्प वाक्य',
    guidance: 'व्यावहारिक कदम',
    footer: 'हर दिन शांति और संतुलन के साथ चलें',
  },
  es: {
    eyebrow: 'KARMAKURA · CRISTAL DEL SANTUARIO',
    affirmation: 'Afirmación de calma',
    guidance: 'Guía práctica',
    footer: 'Lleva serenidad contigo en cada paso',
  },
  en: {
    eyebrow: 'KARMAKURA · CRYSTAL SANCTUARY',
    affirmation: 'Calming Affirmation',
    guidance: 'Gentle Action',
    footer: 'Carry quiet grounding energy into your day',
  },
};

export function renderCrystalShareCard(opts: RenderCrystalShareCardOptions): string {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const labels = LABELS[opts.lang] || LABELS.en;
  const stone = opts.activeStone;

  // 1. Deep Sanctuary Backdrop tinted subtly by the active stone
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#13151F');
  bg.addColorStop(0.5, '#090B12');
  bg.addColorStop(1, '#10121B');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const aura = ctx.createRadialGradient(width / 2, 560, 40, width / 2, 560, 620);
  aura.addColorStop(0, `${stone.accentHex}44`);
  aura.addColorStop(0.45, `${stone.colorHex}26`);
  aura.addColorStop(1, 'rgba(9, 11, 18, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, width, height);

  // Outer fine gold frame
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 36);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.36)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Eyebrow & optional Situation Preset Pill
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C987';
  ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.eyebrow, width / 2, 165);

  if (opts.presetLabel) {
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    const pillW = Math.min(width - 200, Math.max(300, ctx.measureText(opts.presetLabel).width + 76));
    drawRoundedRect(ctx, (width - pillW) / 2, 200, pillW, 56, 28);
    ctx.fillStyle = 'rgba(212, 175, 106, 0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 106, 0.48)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = '#F7DF9C';
    ctx.fillText(opts.presetLabel, width / 2, 237);
  }

  // 3. Large Glowing Mineral Orb
  const orbY = 530;
  const orbR = 165;

  // Delicate halo rings
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.18)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(width / 2, orbY, orbR + 48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(width / 2, orbY, orbR + 92, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.shadowColor = stone.colorHex;
  ctx.shadowBlur = 55;
  const orbGrad = ctx.createRadialGradient(
    width / 2 - orbR * 0.34,
    orbY - orbR * 0.36,
    orbR * 0.08,
    width / 2,
    orbY,
    orbR
  );
  orbGrad.addColorStop(0, '#FFFFFF');
  orbGrad.addColorStop(0.24, stone.accentHex);
  orbGrad.addColorStop(0.76, stone.colorHex);
  orbGrad.addColorStop(1, '#141218');
  ctx.beginPath();
  ctx.arc(width / 2, orbY, orbR, 0, Math.PI * 2);
  ctx.fillStyle = orbGrad;
  ctx.fill();
  ctx.restore();

  ctx.beginPath();
  ctx.arc(width / 2, orbY, orbR, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 244, 214, 0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Optional 3-stone companion row
  let titleY = 805;
  if (opts.castStones.length > 1) {
    const miniY = 760;
    const gap = 220;
    const startX = width / 2 - ((opts.castStones.length - 1) * gap) / 2;
    opts.castStones.forEach((s, i) => {
      const mx = startX + i * gap;
      const mg = ctx.createRadialGradient(mx - 8, miniY - 10, 4, mx, miniY, 26);
      mg.addColorStop(0, '#FFFFFF');
      mg.addColorStop(0.4, s.accentHex);
      mg.addColorStop(1, s.colorHex);
      ctx.beginPath();
      ctx.arc(mx, miniY, 24, 0, Math.PI * 2);
      ctx.fillStyle = mg;
      ctx.fill();
      ctx.strokeStyle = s.id === stone.id ? '#F7DF9C' : 'rgba(255,255,255,0.28)';
      ctx.lineWidth = s.id === stone.id ? 3 : 1.5;
      ctx.stroke();

      ctx.fillStyle = s.id === stone.id ? '#FFF3CF' : '#A9A398';
      ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText(s.name[opts.lang].split(' ')[0], mx, miniY + 48);
    });
    titleY = 890;
  }

  // 4. Stone Title, Mineral & Chakra
  ctx.fillStyle = '#FFF7EA';
  ctx.font = '700 62px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(stone.name[opts.lang], width / 2, titleY);

  ctx.fillStyle = '#E8C987';
  ctx.font = '500 25px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${stone.mineral}  ·  ${stone.chakra[opts.lang]}`, width / 2, titleY + 52);

  // 5. Core Message Panel
  const panelX = 112;
  const panelW = width - 224;
  const msgY = titleY + 102;
  const msgH = opts.affirmation ? 340 : 380;

  drawRoundedRect(ctx, panelX, msgY, panelW, msgH, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.25)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#F5EFE2';
  ctx.font = '400 30px "Plus Jakarta Sans", system-ui, sans-serif';
  const msgLines = wrapLines(ctx, opts.message, panelW - 104).slice(0, 6);
  let my = msgY + 72;
  for (const line of msgLines) {
    ctx.fillText(line, width / 2, my);
    my += 46;
  }

  // 6. Affirmation or Gentle Action Box
  const lowerY = msgY + msgH + 38;
  drawRoundedRect(ctx, panelX, lowerY, panelW, 210, 26);
  ctx.fillStyle = 'rgba(212, 175, 106, 0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#F0D08A';
  ctx.font = '600 21px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(
    (opts.affirmation ? labels.affirmation : labels.guidance).toUpperCase(),
    width / 2,
    lowerY + 56
  );

  ctx.fillStyle = '#FFF4DC';
  ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
  const lowText = opts.affirmation ? `“${opts.affirmation}”` : opts.guidance;
  const lowLines = wrapLines(ctx, lowText, panelW - 96).slice(0, 2);
  let ly = lowerY + 114;
  for (const line of lowLines) {
    ctx.fillText(line, width / 2, ly);
    ly += 42;
  }

  // 7. Footer
  ctx.fillStyle = '#A9A398';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.footer, width / 2, height - 130);

  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 20px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('karmakura.app', width / 2, height - 88);

  return canvas.toDataURL('image/png');
}
