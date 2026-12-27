import { Language } from '../types';
import { HolisticSynthesis, UnifiedEcosystemProfile } from './ecosystemProfileStore';
import { t } from './i18n';

export interface StoryCardOptions {
  displayName: string;
  lang: Language;
  synthesis: HolisticSynthesis;
  ecosystem: UnifiedEcosystemProfile;
  photoDataUrl?: string | null;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  if (!words.length || !words[0]) return [];
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (lines.length >= maxLines) {
        const last = lines[lines.length - 1];
        lines[lines.length - 1] = last.length > 3 ? `${last.slice(0, -1).trim()}…` : last;
        return lines;
      }
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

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
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Renders a 1080×1920 vertical 9:16 social story card PNG data URL for the Soul Diploma.
 */
export async function renderDiplomaStoryCard({
  displayName,
  lang,
  synthesis,
  ecosystem,
  photoDataUrl,
}: StoryCardOptions): Promise<string> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Background gradient: deep obsidian to celestial indigo
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#090C18');
  bg.addColorStop(0.45, '#12162A');
  bg.addColorStop(1, '#080A14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Luminous radial auras
  const goldGlow = ctx.createRadialGradient(W * 0.2, H * 0.16, 40, W * 0.2, H * 0.16, 560);
  goldGlow.addColorStop(0, 'rgba(212, 175, 106, 0.26)');
  goldGlow.addColorStop(1, 'rgba(212, 175, 106, 0)');
  ctx.fillStyle = goldGlow;
  ctx.fillRect(0, 0, W, H);

  const amethystGlow = ctx.createRadialGradient(W * 0.82, H * 0.34, 40, W * 0.82, H * 0.34, 620);
  amethystGlow.addColorStop(0, 'rgba(166, 132, 240, 0.22)');
  amethystGlow.addColorStop(1, 'rgba(166, 132, 240, 0)');
  ctx.fillStyle = amethystGlow;
  ctx.fillRect(0, 0, W, H);

  // Subtle celestial starfield specks
  ctx.fillStyle = 'rgba(248, 232, 192, 0.35)';
  for (let i = 0; i < 65; i++) {
    const sx = ((i * 197 + 43) % (W - 80)) + 40;
    const sy = ((i * 313 + 71) % (H - 100)) + 50;
    const sr = (i % 3 === 0 ? 2.2 : 1.2);
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ornate double gold frame
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.55)';
  ctx.lineWidth = 3;
  drawRoundedRect(ctx, 48, 56, W - 96, H - 112, 44);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(212, 175, 106, 0.22)';
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 68, 76, W - 136, H - 152, 34);
  ctx.stroke();

  // Top header label
  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText(
    t(lang, {
      th: 'KARMAKURA · ใบรับรองจิตวิญญาณ',
      ja: 'KARMAKURA · ソウル・ディプロマ',
      ko: 'KARMAKURA · 소울 디플로마',
      zh: 'KARMAKURA · 靈魂證書',
      vi: 'KARMAKURA · CHỨNG NHẬN TÂM HỒN',
      hi: 'KARMAKURA · सोल डिप्लोमा',
      es: 'KARMAKURA · DIPLOMA DEL ALMA',
      en: 'KARMAKURA · SOUL DIPLOMA',
    }),
    W / 2,
    148
  );

  // Circular portrait / monogram frame
  const avatarX = W / 2;
  const avatarY = 326;
  const avatarR = 114;

  const ringGrad = ctx.createLinearGradient(
    avatarX - avatarR,
    avatarY - avatarR,
    avatarX + avatarR,
    avatarY + avatarR
  );
  ringGrad.addColorStop(0, '#F6DF9F');
  ringGrad.addColorStop(0.5, '#C89B45');
  ringGrad.addColorStop(1, '#F6DF9F');

  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarR + 10, 0, Math.PI * 2);
  ctx.fillStyle = ringGrad;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(avatarX, avatarY, avatarR + 3, 0, Math.PI * 2);
  ctx.fillStyle = '#0D1120';
  ctx.fill();

  let drewPhoto = false;
  if (photoDataUrl && photoDataUrl.startsWith('data:image/')) {
    const photo = await loadImage(photoDataUrl);
    if (photo) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
      ctx.clip();
      const ratio = Math.max((avatarR * 2) / photo.width, (avatarR * 2) / photo.height);
      const dw = photo.width * ratio;
      const dh = photo.height * ratio;
      ctx.drawImage(photo, avatarX - dw / 2, avatarY - dh / 2, dw, dh);
      ctx.restore();
      drewPhoto = true;
    }
  }

  if (!drewPhoto) {
    const innerBg = ctx.createRadialGradient(avatarX, avatarY - 24, 18, avatarX, avatarY, avatarR);
    innerBg.addColorStop(0, '#23284A');
    innerBg.addColorStop(1, '#101427');
    ctx.beginPath();
    ctx.arc(avatarX, avatarY, avatarR, 0, Math.PI * 2);
    ctx.fillStyle = innerBg;
    ctx.fill();

    const initial = (displayName.trim().charAt(0) || 'K').toUpperCase();
    ctx.fillStyle = '#F5DFA9';
    ctx.font = '700 84px "Cormorant Garamond", Georgia, serif';
    ctx.fillText(initial, avatarX, avatarY + 28);
  }

  // Name & completion subtitle
  const safeName = displayName.trim() || 'Sanctuary Seeker';
  ctx.fillStyle = '#FFF8EA';
  ctx.font = '700 58px "Cormorant Garamond", Georgia, serif';
  const nameLines = wrapCanvasText(ctx, safeName, W - 200, 2);
  let y = 516;
  for (const line of nameLines) {
    ctx.fillText(line, W / 2, y);
    y += 66;
  }

  // Completion gold badge pill (minimal text label inside canvas card)
  y += 12;
  const completionText = `${synthesis.completedCount} / ${synthesis.totalCount} CHAMBERS · ${synthesis.completionPct}%`;
  ctx.fillStyle = '#E8C987';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(completionText, W / 2, y);

  // Embossed gold divider + seal
  y += 58;
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(150, y);
  ctx.lineTo(W - 150, y);
  ctx.stroke();

  y += 72;

  // Headline thesis
  ctx.fillStyle = '#FAF2E1';
  ctx.font = '700 44px "Cormorant Garamond", Georgia, serif';
  const headlineLines = wrapCanvasText(ctx, synthesis.headline, W - 180, 2);
  for (const line of headlineLines) {
    ctx.fillText(line, W / 2, y);
    y += 56;
  }

  // Archetype highlight card (if completed)
  if (ecosystem.archetype) {
    y += 28;
    const cardX = 108;
    const cardW = W - 216;
    const cardH = 148;
    drawRoundedRect(ctx, cardX, y, cardW, cardH, 26);
    ctx.fillStyle = 'rgba(212, 175, 106, 0.12)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(212, 175, 106, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#D4AF6A';
    ctx.font = '600 21px "JetBrains Mono", monospace';
    ctx.fillText(`64 ARCHETYPES · ${ecosystem.archetype.code}`, W / 2, y + 52);

    ctx.fillStyle = '#FFF8EB';
    ctx.font = '700 36px "Cormorant Garamond", Georgia, serif';
    const archTitle = wrapCanvasText(ctx, ecosystem.archetype.profile.fullName, cardW - 64, 1);
    ctx.fillText(archTitle[0] || ecosystem.archetype.code, W / 2, y + 108);

    y += cardH + 28;
  } else {
    y += 32;
  }

  // Top 2 synthesis threads
  const highlights = synthesis.crossModuleThreads.slice(0, 2);
  for (const thread of highlights) {
    const cardX = 108;
    const cardW = W - 216;
    const cardH = 186;
    drawRoundedRect(ctx, cardX, y, cardW, cardH, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#F0D594';
    ctx.font = '700 32px "Cormorant Garamond", Georgia, serif';
    const tLines = wrapCanvasText(ctx, thread.title, cardW - 72, 1);
    ctx.fillText(tLines[0] || thread.title, cardX + 36, y + 56);

    ctx.fillStyle = '#DCD5C8';
    ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
    const bLines = wrapCanvasText(ctx, thread.body, cardW - 72, 2);
    let by = y + 104;
    for (const line of bLines) {
      ctx.fillText(line, cardX + 36, by);
      by += 36;
    }
    ctx.textAlign = 'center';
    y += cardH + 24;
  }

  // Lucky numbers harmonic (if unlocked)
  const lotteryNumbers = ecosystem.modules.lottery?.numbers;
  if (lotteryNumbers && lotteryNumbers.length > 0 && y < 1450) {
    y += 12;
    ctx.fillStyle = '#D4AF6A';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('LUCKY HARMONIC', W / 2, y);
    y += 50;
    const nums = lotteryNumbers.slice(0, 6);
    const gap = 82;
    const startX = W / 2 - ((nums.length - 1) * gap) / 2;
    nums.forEach((n, idx) => {
      const nx = startX + idx * gap;
      ctx.beginPath();
      ctx.arc(nx, y, 30, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(212, 175, 106, 0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(212, 175, 106, 0.6)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#FFF5DC';
      ctx.font = '600 24px "JetBrains Mono", monospace';
      ctx.fillText(String(n), nx, y + 8);
    });
    y += 66;
  }

  // Daily integration ritual
  if (y < 1610) {
    ctx.fillStyle = 'rgba(212, 175, 106, 0.85)';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText('DAILY RITUAL', W / 2, Math.max(y + 18, 1460));

    ctx.fillStyle = '#E6DEC9';
    ctx.font = '500 26px "Cormorant Garamond", Georgia, serif';
    const rLines = wrapCanvasText(ctx, synthesis.dailyIntegrationRitual, W - 210, 3);
    let ry = Math.max(y + 62, 1506);
    for (const line of rLines) {
      ctx.fillText(line, W / 2, ry);
      ry += 38;
    }
  }

  // Embossed geometric gold seal bottom-right-center
  const sealX = W / 2;
  const sealY = 1710;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 54, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(212, 175, 106, 0.2)';
  ctx.fill();
  ctx.strokeStyle = '#E5C375';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(sealX, sealY, 44, 0, Math.PI * 2);
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = 'rgba(245, 223, 169, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#F6E0A2';
  ctx.font = '700 26px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(`${synthesis.completedCount}/${synthesis.totalCount}`, sealX, sealY + 9);

  // Footer
  ctx.fillStyle = '#C8B894';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(`karmakura.com  ·  ${new Date().toLocaleDateString()}`, W / 2, 1824);

  return canvas.toDataURL('image/png');
}
