import { Language, TarotCardData } from '../types';
import { getTarotAssetManifestEntry, TAROT_DECK_THEMES, TarotDeckTheme } from './tarotDeckManifest';

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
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

function loadCardImage(src: string): Promise<HTMLImageElement | null> {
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
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

interface TarotCardCanvasPalette {
  bgTop: string;
  bgBottom: string;
  frame: string;
  frameAccent: string;
  cardBg: string;
  textPrimary: string;
  textMuted: string;
  badgeBg: string;
  badgeText: string;
  accent: string;
}

const DECK_PALETTES: Record<TarotDeckTheme, TarotCardCanvasPalette> = {
  cute: {
    bgTop: '#FFF4F7',
    bgBottom: '#EFE6FA',
    frame: '#E8B8CE',
    frameAccent: '#D896B4',
    cardBg: '#FFFFFF',
    textPrimary: '#4B3253',
    textMuted: '#7E6586',
    badgeBg: '#F9D8E6',
    badgeText: '#6F3553',
    accent: '#C9789F',
  },
  classic: {
    bgTop: '#F8F1E1',
    bgBottom: '#E9DCC0',
    frame: '#B89452',
    frameAccent: '#8C682B',
    cardBg: '#FBF7ED',
    textPrimary: '#1E1B16',
    textMuted: '#5F5545',
    badgeBg: '#1E3A8A',
    badgeText: '#FBF7ED',
    accent: '#8C682B',
  },
  gothic: {
    bgTop: '#160E1A',
    bgBottom: '#08050B',
    frame: '#8A293B',
    frameAccent: '#D4AF6A',
    cardBg: '#100A14',
    textPrimary: '#F5EBDC',
    textMuted: '#C5B5A8',
    badgeBg: '#8A293B',
    badgeText: '#FBF3E8',
    accent: '#E2B96D',
  },
};

export interface RenderTarotShareCardOptions {
  card: TarotCardData;
  reversed: boolean;
  deck: TarotDeckTheme;
  lang: Language;
  orientationLabel: string;
  positionLabel?: string;
}

export async function renderTarotShareCard({
  card,
  reversed,
  deck,
  lang,
  orientationLabel,
  positionLabel,
}: RenderTarotShareCardOptions): Promise<string> {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const p = DECK_PALETTES[deck];
  const deckMeta = TAROT_DECK_THEMES[deck];
  const entry = getTarotAssetManifestEntry(deck, card);
  const artImg = await loadCardImage(entry.assetPath);

  // Soft vertical atmospheric background
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, p.bgTop);
  grad.addColorStop(1, p.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle top radial glow
  const glow = ctx.createRadialGradient(W / 2, 460, 40, W / 2, 460, 520);
  glow.addColorStop(0, deck === 'gothic' ? 'rgba(200, 62, 77, 0.24)' : 'rgba(212, 175, 106, 0.26)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Outer ornamental frame
  ctx.strokeStyle = p.frame;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 40);
  ctx.stroke();

  ctx.strokeStyle = p.frameAccent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  drawRoundedRect(ctx, 76, 76, W - 152, H - 152, 30);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Header eyebrow
  ctx.textAlign = 'center';
  ctx.fillStyle = p.accent;
  ctx.font = '600 26px system-ui, -apple-system, sans-serif';
  const kicker = [deckMeta.label[lang], positionLabel].filter(Boolean).join('  ·  ');
  ctx.fillText(kicker.toUpperCase(), W / 2, 152);

  // Card image showcase (centered 2:3 ratio)
  const cardW = 540;
  const cardH = 810;
  const cardX = (W - cardW) / 2;
  const cardY = 200;

  ctx.save();
  ctx.shadowColor = deck === 'gothic' ? 'rgba(0,0,0,0.65)' : 'rgba(30,24,18,0.22)';
  ctx.shadowBlur = 42;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = p.cardBg;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.clip();

  if (artImg) {
    ctx.save();
    if (reversed) {
      ctx.translate(cardX + cardW / 2, cardY + cardH / 2);
      ctx.rotate(Math.PI);
      ctx.translate(-(cardX + cardW / 2), -(cardY + cardH / 2));
    }
    const imgRatio = artImg.width / Math.max(1, artImg.height);
    const boxRatio = cardW / cardH;
    let drawW = cardW;
    let drawH = cardH;
    let dx = cardX;
    let dy = cardY;
    if (imgRatio > boxRatio) {
      drawW = cardH * imgRatio;
      dx = cardX - (drawW - cardW) / 2;
    } else {
      drawH = cardW / imgRatio;
      dy = cardY - (drawH - cardH) / 2;
    }
    ctx.drawImage(artImg, dx, dy, drawW, drawH);
    ctx.restore();
  } else {
    ctx.fillStyle = p.cardBg;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.fillStyle = p.accent;
    ctx.font = '700 84px Georgia, serif';
    ctx.fillText(card.numeral, W / 2, cardY + cardH / 2 + 24);
  }
  ctx.restore();

  // Card border outline
  ctx.strokeStyle = p.frame;
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 28);
  ctx.stroke();

  // Upright / Reversed crisp pill badge
  const badgeText = `${card.numeral}  ·  ${orientationLabel}`;
  ctx.font = '700 24px system-ui, -apple-system, sans-serif';
  const badgeW = Math.min(460, ctx.measureText(badgeText).width + 64);
  const badgeH = 54;
  const badgeX = (W - badgeW) / 2;
  const badgeY = cardY + cardH + 40;
  ctx.fillStyle = p.badgeBg;
  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 27);
  ctx.fill();
  ctx.fillStyle = p.badgeText;
  ctx.fillText(badgeText, W / 2, badgeY + 36);

  // Localized Card Title
  const titleY = badgeY + 126;
  ctx.fillStyle = p.textPrimary;
  ctx.font = '700 58px Georgia, serif';
  ctx.fillText(card.name[lang], W / 2, titleY);

  // Keywords subtitle
  const keywords = reversed ? card.reversedKeywords[lang] : card.uprightKeywords[lang];
  ctx.fillStyle = p.accent;
  ctx.font = '600 28px system-ui, -apple-system, sans-serif';
  ctx.fillText(keywords, W / 2, titleY + 52);

  // Meaning body (wrapped cleanly to max 5 lines)
  const meaning = reversed ? card.reversedMeaning[lang] : card.uprightMeaning[lang];
  ctx.fillStyle = p.textMuted;
  ctx.font = '400 32px system-ui, -apple-system, sans-serif';
  const meaningLines = wrapCanvasLines(ctx, meaning, W - 200).slice(0, 5);
  let y = titleY + 126;
  for (const line of meaningLines) {
    ctx.fillText(line, W / 2, y);
    y += 48;
  }

  // Action hint divider + text
  const hintY = Math.max(y + 42, 1600);
  ctx.strokeStyle = p.frame;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, hintY - 36);
  ctx.lineTo(W / 2 + 140, hintY - 36);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = p.textPrimary;
  ctx.font = 'italic 28px Georgia, serif';
  const hintLines = wrapCanvasLines(ctx, card.actionHint[lang], W - 220).slice(0, 2);
  let hy = hintY + 8;
  for (const line of hintLines) {
    ctx.fillText(line, W / 2, hy);
    hy += 42;
  }

  // Footer Brand
  ctx.fillStyle = p.accent;
  ctx.font = '600 24px system-ui, -apple-system, sans-serif';
  ctx.fillText('KARMAKURA.COM', W / 2, H - 110);

  return canvas.toDataURL('image/png');
}
