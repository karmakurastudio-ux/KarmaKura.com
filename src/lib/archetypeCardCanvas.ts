import { ArchetypeResult } from '../data/archetype64Data';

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
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function renderArchetypeShareCard(result: ArchetypeResult): string {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // 1. Deep Obsidian & Astral Indigo Backdrop
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#090B16');
  bg.addColorStop(0.45, '#11162B');
  bg.addColorStop(1, '#080A13');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Luminous radial aura behind radar
  const glow = ctx.createRadialGradient(width / 2, 740, 30, width / 2, 740, 520);
  glow.addColorStop(0, 'rgba(212, 175, 106, 0.22)');
  glow.addColorStop(0.55, 'rgba(116, 94, 198, 0.14)');
  glow.addColorStop(1, 'rgba(9, 11, 22, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Subtle starfield speckles (deterministic)
  for (let i = 0; i < 42; i++) {
    const sx = ((i * 197 + 83) % (width - 140)) + 70;
    const sy = ((i * 313 + 129) % (height - 200)) + 100;
    const sr = (i % 3) * 0.7 + 0.9;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fillStyle = i % 4 === 0 ? 'rgba(232, 201, 135, 0.55)' : 'rgba(220, 228, 255, 0.25)';
    ctx.fill();
  }

  // Double gold hairline frame
  drawRoundedRect(ctx, 54, 54, width - 108, height - 108, 36);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.45)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  drawRoundedRect(ctx, 72, 72, width - 144, height - 144, 28);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.16)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // 2. Eyebrow & Archetype Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('KARMAKURA · 64 MYSTIC ARCHETYPE READING', width / 2, 152);

  // 6-letter monumental code
  ctx.fillStyle = '#FFF6E0';
  ctx.font = '700 108px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(result.code, width / 2, 282);

  // Full Archetype Title
  ctx.fillStyle = '#E8C987';
  ctx.font = '700 48px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(result.profile.baseTitle, width / 2, 354);

  ctx.fillStyle = '#CFC7B8';
  ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`${result.profile.modifierTitle}  ·  ${result.profile.spiritAnimal}`, width / 2, 404);

  // Subtle gold divider
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(width / 2 - 170, 444);
  ctx.lineTo(width / 2 + 170, 444);
  ctx.stroke();

  // 3. Custom 6-Axis Hexagonal Radar Chart
  const cx = width / 2;
  const cy = 735;
  const maxR = 200;

  // Concentric hexagonal rings
  [0.33, 0.66, 1].forEach((scale, ringIdx) => {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      const rx = cx + Math.cos(angle) * maxR * scale;
      const ry = cy + Math.sin(angle) * maxR * scale;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.strokeStyle =
      ringIdx === 2 ? 'rgba(212, 175, 106, 0.36)' : 'rgba(255, 255, 255, 0.12)';
    ctx.lineWidth = ringIdx === 2 ? 1.8 : 1.1;
    ctx.stroke();
  });

  // Spokes + axis vertex labels
  result.axes.forEach((ax, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const xEnd = cx + Math.cos(angle) * maxR;
    const yEnd = cy + Math.sin(angle) * maxR;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(xEnd, yEnd);
    ctx.strokeStyle = 'rgba(212, 175, 106, 0.18)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    const lx = cx + Math.cos(angle) * (maxR + 46);
    const ly = cy + Math.sin(angle) * (maxR + 40);
    ctx.fillStyle = '#F6E2B3';
    ctx.font = '700 22px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(`${ax.dominantCode} ${ax.dominantPct}%`, lx, ly + 7);
  });

  // Filled Radar Polygon
  ctx.beginPath();
  result.axes.forEach((ax, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const norm = Math.max(0.28, ax.dominantPct / 100);
    const px = cx + Math.cos(angle) * maxR * norm;
    const py = cy + Math.sin(angle) * maxR * norm;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fillStyle = 'rgba(212, 175, 106, 0.28)';
  ctx.fill();
  ctx.strokeStyle = '#E8C987';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Glowing polygon vertices
  result.axes.forEach((ax, i) => {
    const angle = (Math.PI / 3) * i - Math.PI / 2;
    const norm = Math.max(0.28, ax.dominantPct / 100);
    const px = cx + Math.cos(angle) * maxR * norm;
    const py = cy + Math.sin(angle) * maxR * norm;
    ctx.beginPath();
    ctx.arc(px, py, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#FFF5D6';
    ctx.fill();
    ctx.strokeStyle = '#B8893A';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  });

  // 4. Compact 6-Axis Dual-Pole Bars (2 columns × 3 rows)
  const barAreaX = 112;
  const colGap = 36;
  const colW = (width - 224 - colGap) / 2;
  const barStartY = 1020;

  result.axes.forEach((ax, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = barAreaX + col * (colW + colGap);
    const by = barStartY + row * 94;

    ctx.textAlign = 'left';
    ctx.fillStyle = ax.leftPct >= ax.rightPct ? '#F7E0AC' : '#9B9589';
    ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(`${ax.leftCode} · ${ax.leftName} ${ax.leftPct}%`, bx, by);

    ctx.textAlign = 'right';
    ctx.fillStyle = ax.rightPct > ax.leftPct ? '#F7E0AC' : '#9B9589';
    ctx.fillText(`${ax.rightPct}% ${ax.rightName} · ${ax.rightCode}`, bx + colW, by);

    // Track
    const trackY = by + 16;
    drawRoundedRect(ctx, bx, trackY, colW, 14, 7);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fill();

    // Fill from dominant side
    const isLeftDom = ax.leftPct >= ax.rightPct;
    const fillW = Math.max(24, (colW * ax.dominantPct) / 100);
    drawRoundedRect(
      ctx,
      isLeftDom ? bx : bx + colW - fillW,
      trackY,
      fillW,
      14,
      7
    );
    const barGrad = ctx.createLinearGradient(bx, trackY, bx + colW, trackY);
    barGrad.addColorStop(0, '#D4AF6A');
    barGrad.addColorStop(1, '#A982F5');
    ctx.fillStyle = barGrad;
    ctx.fill();
  });

  // 5. Essence Summary Card
  const boxX = 108;
  const boxY = 1326;
  const boxW = width - 216;
  const boxH = 382;

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 28);
  ctx.fillStyle = 'rgba(212, 175, 106, 0.08)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.32)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C987';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`CORE ESSENCE  ·  ${result.profile.element.toUpperCase()}`, width / 2, boxY + 54);

  ctx.fillStyle = '#F5EFE3';
  ctx.font = '400 27px "Plus Jakarta Sans", system-ui, sans-serif';
  const summaryLines = wrapLines(ctx, result.profile.essenceSummary, boxW - 92).slice(0, 5);
  let sy = boxY + 110;
  for (const line of summaryLines) {
    ctx.fillText(line, width / 2, sy);
    sy += 42;
  }

  // Top Compatible Code line inside box footer
  const topMatch = result.profile.topCompatible[0];
  if (topMatch) {
    ctx.fillStyle = '#C9B381';
    ctx.font = '600 21px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(
      `TOP RESONANCE MATCH: ${topMatch.code} (${topMatch.bondTitle})`,
      width / 2,
      boxY + boxH - 36
    );
  }

  // 6. Footer Signature
  ctx.fillStyle = '#9D978C';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('64 Archetypes · 6 Cosmic Axes · Client-Side Oracle', width / 2, height - 134);

  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 22px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('karmakura.app', width / 2, height - 92);

  return canvas.toDataURL('image/png');
}
