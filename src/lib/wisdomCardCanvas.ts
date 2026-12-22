import { Language } from '../types';
import {
  pickSacredText,
  SACRED_TRADITIONS,
  SacredTraditionId,
  SacredVerseEntry,
} from '../data/sacredWisdomData';

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      // Support languages without spaces (like Thai) by slicing gracefully if a single token overflows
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

function drawSacredGeometryWatermark(
  ctx: CanvasRenderingContext2D,
  tradition: SacredTraditionId,
  cx: number,
  cy: number,
  r: number,
  strokeColor: string
) {
  ctx.save();
  ctx.strokeStyle = strokeColor;
  ctx.globalAlpha = 0.14;
  ctx.lineWidth = 2;

  if (tradition === 'monk') {
    // 8-petal Dharma lotus & concentric sanctuary rings
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.96, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.16);
      ctx.quadraticCurveTo(r * 0.24, -r * 0.56, 0, -r * 0.94);
      ctx.quadraticCurveTo(-r * 0.24, -r * 0.56, 0, -r * 0.16);
      ctx.stroke();
      ctx.restore();
    }
  } else if (tradition === 'rabbi') {
    // Minimal Kabbalistic Tree of Life (10 Sefirot constellation)
    const nodes: [number, number][] = [
      [0, -0.88], // Keter
      [-0.44, -0.58], // Binah
      [0.44, -0.58], // Chokhmah
      [-0.44, -0.18], // Gevurah
      [0.44, -0.18], // Chesed
      [0, 0.0], // Tiferet
      [-0.44, 0.34], // Hod
      [0.44, 0.34], // Netzach
      [0, 0.58], // Yesod
      [0, 0.9], // Malkhut
    ];
    const edges: [number, number][] = [
      [0, 1], [0, 2], [1, 2], [1, 3], [2, 4], [1, 5], [2, 5],
      [3, 4], [3, 5], [4, 5], [3, 6], [4, 7], [5, 6], [5, 7],
      [5, 8], [6, 7], [6, 8], [7, 8], [8, 9],
    ];
    edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(cx + nodes[a][0] * r, cy + nodes[a][1] * r);
      ctx.lineTo(cx + nodes[b][0] * r, cy + nodes[b][1] * r);
      ctx.stroke();
    });
    nodes.forEach(([nx, ny]) => {
      ctx.beginPath();
      ctx.arc(cx + nx * r, cy + ny * r, r * 0.085, 0, Math.PI * 2);
      ctx.stroke();
    });
  } else if (tradition === 'priest') {
    // Cathedral rose-window trefoil geometry
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.95, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r * 0.52, cy + Math.sin(a) * r * 0.52, r * 0.24, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    // 8-point Rub el Hizb Islamic geometric star rosette
    for (let rot = 0; rot < 2; rot++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((rot * Math.PI) / 4);
      const s = r * 1.18;
      ctx.strokeRect(-s / 2, -s / 2, s, s);
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.94, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.45, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

export interface WisdomCardRenderOptions {
  verse: SacredVerseEntry;
  lang: Language;
  hebrewRtlMode: boolean;
  includeOriginalScript: boolean;
}

/**
 * Renders a crisp 1080x1920 vertical 9:16 Illuminated Wisdom Story Card
 * (Instagram Stories / WhatsApp Status / LINE) styled in the active tradition's palette.
 */
export function renderIlluminatedWisdomCard({
  verse,
  lang,
  hebrewRtlMode,
  includeOriginalScript,
}: WisdomCardRenderOptions): string {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;

  const trad = SACRED_TRADITIONS[verse.tradition];
  const pal = trad.colors;

  // 1. Candlelit gradient background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, pal.canvasBgTop);
  bg.addColorStop(0.5, pal.canvasBgBottom);
  bg.addColorStop(1, pal.canvasBgTop);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle candlelit radial glow at center
  const glow = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.42, 620);
  glow.addColorStop(0, `${pal.canvasAccent}24`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // 2. Subtle sacred geometry watermark behind central verse
  drawSacredGeometryWatermark(ctx, verse.tradition, W / 2, H * 0.46, 360, pal.canvasBorder);

  // 3. Illuminated double manuscript border with corner ornaments
  ctx.strokeStyle = pal.canvasBorder;
  ctx.globalAlpha = 0.58;
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(74, 74, W - 148, H - 148);
  ctx.globalAlpha = 1;

  // Corner diamonds
  const corners: [number, number][] = [
    [74, 74],
    [W - 74, 74],
    [74, H - 74],
    [W - 74, H - 74],
  ];
  ctx.fillStyle = pal.canvasAccent;
  corners.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.moveTo(x, y - 10);
    ctx.lineTo(x + 10, y);
    ctx.lineTo(x, y + 10);
    ctx.lineTo(x - 10, y);
    ctx.closePath();
    ctx.fill();
  });

  // 4. Header: Tradition Title & Alignment Seal Label
  ctx.textAlign = 'center';
  ctx.direction = hebrewRtlMode ? 'rtl' : 'ltr';
  ctx.fillStyle = pal.canvasAccent;
  ctx.font = '600 28px "Plus Jakarta Sans", "Noto Sans Thai", sans-serif';
  ctx.fillText(pickSacredText(trad.alignmentSealShort, lang, hebrewRtlMode), W / 2, 178);

  ctx.fillStyle = pal.canvasMuted;
  ctx.font = '500 24px "Plus Jakarta Sans", "Noto Sans Thai", sans-serif';
  ctx.fillText(pickSacredText(trad.title, lang, hebrewRtlMode), W / 2, 226);

  // Delicate top divider
  ctx.strokeStyle = pal.canvasBorder;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, 272);
  ctx.lineTo(W / 2 + 140, 272);
  ctx.stroke();
  ctx.globalAlpha = 1;

  let cursorY = 390;

  // 5. Optional Original Classical Script (Hebrew / Arabic / Pali / Greek-Latin)
  if (includeOriginalScript && verse.originalScript) {
    ctx.save();
    ctx.direction = verse.originalScriptDir;
    ctx.fillStyle = pal.canvasAccent;
    const isArabic = verse.tradition === 'imam';
    const isHebrew = verse.tradition === 'rabbi';
    ctx.font = isArabic
      ? '400 44px "Amiri", Georgia, serif'
      : isHebrew
        ? '500 44px "Frank Ruhl Libre", Georgia, serif'
        : 'italic 500 34px "Cormorant Garamond", Georgia, serif';

    const origLines = wrapTextLines(ctx, verse.originalScript, W - 220);
    origLines.slice(0, 4).forEach((line) => {
      ctx.fillText(line, W / 2, cursorY);
      cursorY += isArabic || isHebrew ? 66 : 48;
    });
    ctx.restore();
    cursorY += 44;
  }

  // 6. Translated Classical Quote (Centerpiece)
  ctx.direction = hebrewRtlMode ? 'rtl' : 'ltr';
  ctx.fillStyle = pal.canvasInk;
  const quoteText = `“${pickSacredText(verse.quote, lang, hebrewRtlMode)}”`;
  ctx.font = hebrewRtlMode
    ? '500 50px "Frank Ruhl Libre", Georgia, serif'
    : lang === 'th'
      ? '600 44px "Noto Serif Thai", Georgia, serif'
      : 'italic 600 54px "Cormorant Garamond", Georgia, serif';

  const quoteLines = wrapTextLines(ctx, quoteText, W - 200);
  const lineH = lang === 'th' ? 72 : 70;
  quoteLines.slice(0, 8).forEach((line) => {
    ctx.fillText(line, W / 2, cursorY);
    cursorY += lineH;
  });

  // 7. Citation & Sage Attribution
  cursorY += 34;
  ctx.fillStyle = pal.canvasAccent;
  ctx.font = '600 28px "Plus Jakarta Sans", "Noto Sans Thai", sans-serif';
  const citeLines = wrapTextLines(ctx, pickSacredText(verse.citation, lang, hebrewRtlMode), W - 220);
  citeLines.forEach((line) => {
    ctx.fillText(line, W / 2, cursorY);
    cursorY += 40;
  });

  cursorY += 8;
  ctx.fillStyle = pal.canvasMuted;
  ctx.font = '400 24px "Plus Jakarta Sans", "Noto Sans Thai", sans-serif';
  const sageLines = wrapTextLines(ctx, pickSacredText(verse.sageAttribution, lang, hebrewRtlMode), W - 240);
  sageLines.slice(0, 2).forEach((line) => {
    ctx.fillText(line, W / 2, cursorY);
    cursorY += 36;
  });

  // 8. Daily Practice Card at Bottom Third
  const boxY = Math.max(cursorY + 54, 1340);
  const boxH = 260;
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(116, boxY, W - 232, boxH);
  ctx.strokeStyle = pal.canvasBorder;
  ctx.globalAlpha = 0.35;
  ctx.strokeRect(116, boxY, W - 232, boxH);
  ctx.globalAlpha = 1;

  ctx.fillStyle = pal.canvasAccent;
  ctx.font = '600 24px "Plus Jakarta Sans", "Noto Sans Thai", sans-serif';
  ctx.fillText(
    pickSacredText(verse.dailyPracticeTitle, lang, hebrewRtlMode),
    W / 2,
    boxY + 56
  );

  ctx.fillStyle = pal.canvasInk;
  ctx.font = '400 25px "Plus Jakarta Sans", "Noto Sans Thai", sans-serif';
  const pracLines = wrapTextLines(
    ctx,
    pickSacredText(verse.dailyPracticeSteps, lang, hebrewRtlMode),
    W - 300
  );
  let pracY = boxY + 104;
  pracLines.slice(0, 4).forEach((line) => {
    ctx.fillText(line, W / 2, pracY);
    pracY += 38;
  });

  // 9. Crisp Karmakura.com Watermark Footer
  ctx.fillStyle = pal.canvasAccent;
  ctx.font = '600 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Karmakura.com', W / 2, H - 142);

  ctx.fillStyle = pal.canvasMuted;
  ctx.font = '400 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Sacred Traditions & Spiritual Wisdom', W / 2, H - 104);

  return canvas.toDataURL('image/png');
}
