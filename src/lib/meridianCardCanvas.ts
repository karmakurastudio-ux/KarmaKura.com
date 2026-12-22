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

export interface RenderMeridianShareCardOptions {
  dobYear: string;
  horizonYear: string;
  ledgerCode: string;
  ageLine: string;
  sunrises: string;
  fullMoons: string;
  arcElapsedPercent: number;
  passageRoman: string;
  passageNumber: number;
  passageTitle: string;
  elementalManner: string;
  symbolicHow: string;
  guidingVow: string;
  crossroadsLabel: string;
  crossroadsTheme: string;
  lang: Language;
}

const LABELS: Record<
  Language,
  {
    eyebrow: string;
    sunrises: string;
    fullMoons: string;
    elapsed: string;
    crossroads: string;
    disclaimer: string;
  }
> = {
  th: {
    eyebrow: 'KARMAKURA · หอสังเกตการณ์เมอริเดียน',
    sunrises: 'รุ่งอรุณ',
    fullMoons: 'คืนจันทร์เพ็ญ',
    elapsed: 'ผ่านมาแล้ว',
    crossroads: 'หน้าต่างทางแยกถัดไป',
    disclaimer: 'เพื่อการใคร่ครวญและคติชนเชิงสัญลักษณ์เท่านั้น',
  },
  ja: {
    eyebrow: 'KARMAKURA · メリディアン観測室',
    sunrises: '朝陽',
    fullMoons: '満月',
    elapsed: '経過',
    crossroads: '次の分岐窓',
    disclaimer: '内省と象徴的フォークロアのための表現です',
  },
  ko: {
    eyebrow: 'KARMAKURA · 메리디안 관측실',
    sunrises: '새벽',
    fullMoons: '보름달',
    elapsed: '경과',
    crossroads: '다음 교차로 창',
    disclaimer: '사색과 전통 상징 민속을 위한 콘텐츠입니다',
  },
  zh: {
    eyebrow: 'KARMAKURA · 子午線觀測台',
    sunrises: '晨曦',
    fullMoons: '滿月',
    elapsed: '已行',
    crossroads: '下一個轉折之窗',
    disclaimer: '僅供靜心省思與傳統象徵娛樂之用',
  },
  vi: {
    eyebrow: 'KARMAKURA · ĐÀI QUAN SÁT MERIDIAN',
    sunrises: 'bình minh',
    fullMoons: 'trăng tròn',
    elapsed: 'Đã qua',
    crossroads: 'Cửa sổ ngã rẽ tiếp theo',
    disclaimer: 'Chỉ mang tính chiêm nghiệm biểu tượng và giải trí',
  },
  hi: {
    eyebrow: 'KARMAKURA · मध्याह्न वेधशाला',
    sunrises: 'सूर्योदय',
    fullMoons: 'पूर्णिमा',
    elapsed: 'बीता हुआ',
    crossroads: 'अगले मोड़ की खिड़की',
    disclaimer: 'केवल आत्म-चिंतन और प्रतीकात्मक आनंद हेतु',
  },
  es: {
    eyebrow: 'KARMAKURA · OBSERVATORIO MERIDIANO',
    sunrises: 'amaneceres',
    fullMoons: 'lunas llenas',
    elapsed: 'Vivido',
    crossroads: 'Próxima ventana de encrucijada',
    disclaimer: 'Reflexión de folclore simbólico y entretenimiento',
  },
  en: {
    eyebrow: 'KARMAKURA · MERIDIAN OBSERVATORY',
    sunrises: 'sunrises',
    fullMoons: 'full moons',
    elapsed: 'Elapsed',
    crossroads: 'Next Crossroads Window',
    disclaimer: 'Symbolic folklore reflection for entertainment only',
  },
};

export function renderMeridianShareCard(opts: RenderMeridianShareCardOptions): string {
  const width = 1080;
  const height = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const labels = LABELS[opts.lang] || LABELS.en;

  // 1. Deep Crimson-Obsidian Astronomical Observatory Backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#180B12');
  bg.addColorStop(0.5, '#09060B');
  bg.addColorStop(1, '#120A10');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const aura = ctx.createRadialGradient(width / 2, 520, 40, width / 2, 520, 560);
  aura.addColorStop(0, 'rgba(200, 62, 77, 0.28)');
  aura.addColorStop(0.48, 'rgba(212, 175, 106, 0.14)');
  aura.addColorStop(1, 'rgba(9, 6, 11, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, width, height);

  // Outer crimson-gold observatory frame
  drawRoundedRect(ctx, 56, 56, width - 112, height - 112, 36);
  ctx.strokeStyle = 'rgba(200, 62, 77, 0.48)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Top crimson→gold precision hairline
  const topLine = ctx.createLinearGradient(140, 0, width - 140, 0);
  topLine.addColorStop(0, 'rgba(200, 62, 77, 0)');
  topLine.addColorStop(0.5, '#C83E4D');
  topLine.addColorStop(1, 'rgba(212, 175, 106, 0)');
  ctx.fillStyle = topLine;
  ctx.fillRect(140, 56, width - 280, 3);

  // 2. Eyebrow & Ledger Code Pill
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E8C987';
  ctx.font = '600 23px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.eyebrow, width / 2, 162);

  ctx.font = '600 21px "JetBrains Mono", ui-monospace, monospace';
  const pillW = Math.min(width - 200, Math.max(340, ctx.measureText(opts.ledgerCode).width + 68));
  drawRoundedRect(ctx, (width - pillW) / 2, 196, pillW, 52, 26);
  ctx.fillStyle = 'rgba(200, 62, 77, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#F6DFB0';
  ctx.fillText(opts.ledgerCode, width / 2, 230);

  // 3. Precision Semicircular Horizon Dial
  const cx = width / 2;
  const cy = 620;
  const r = 270;
  const pct = Math.max(0, Math.min(100, opts.arcElapsedPercent));

  // Reticle hairlines
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - r - 56, cy);
  ctx.lineTo(cx + r + 56, cy);
  ctx.stroke();

  ctx.setLineDash([5, 7]);
  ctx.strokeStyle = 'rgba(200, 62, 77, 0.34)';
  ctx.beginPath();
  ctx.moveTo(cx, cy - r - 40);
  ctx.lineTo(cx, cy + 32);
  ctx.stroke();
  ctx.setLineDash([]);

  // Base semicircle track
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.13)';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
  ctx.stroke();

  // Inner concentric dashed guide arc
  ctx.setLineDash([6, 10]);
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 52, Math.PI, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Illuminated elapsed arc
  const endAngle = Math.PI + (pct / 100) * Math.PI;
  const arcGrad = ctx.createLinearGradient(cx - r, cy, cx + r, cy);
  arcGrad.addColorStop(0, '#D4AF6A');
  arcGrad.addColorStop(1, '#D94B5C');
  ctx.strokeStyle = arcGrad;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(cx, cy, r, Math.PI, endAngle);
  ctx.stroke();

  // Present-moment meridian marker
  const mx = cx + Math.cos(endAngle) * r;
  const my = cy + Math.sin(endAngle) * r;
  ctx.beginPath();
  ctx.arc(mx, my, 22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(200, 62, 77, 0.32)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(mx, my, 10, 0, Math.PI * 2);
  ctx.fillStyle = '#FFF0CA';
  ctx.fill();
  ctx.strokeStyle = '#C83E4D';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Dial center readout
  ctx.fillStyle = '#F6DFB0';
  ctx.font = '700 84px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(opts.passageRoman, cx, cy - 86);

  ctx.fillStyle = '#C9B7AA';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`SIGN ${opts.passageNumber} / 9  ·  ${labels.elapsed.toUpperCase()} ${pct.toFixed(1)}%`, cx, cy - 36);

  // Horizon endpoint years
  ctx.textAlign = 'left';
  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 24px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(opts.dobYear, cx - r - 8, cy + 44);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#EC8A96';
  ctx.fillText(opts.horizonYear, cx + r + 8, cy + 44);
  ctx.textAlign = 'center';

  // 4. Living Light Age Line & Stats
  ctx.fillStyle = '#FFF5E6';
  ctx.font = '700 42px "Cormorant Garamond", Georgia, serif';
  const ageLines = wrapLines(ctx, opts.ageLine, width - 180).slice(0, 2);
  let ay = 742;
  for (const line of ageLines) {
    ctx.fillText(line, width / 2, ay);
    ay += 50;
  }

  ctx.fillStyle = '#EC8A96';
  ctx.font = '500 24px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText(`${opts.sunrises} ${labels.sunrises}  ·  ${opts.fullMoons} ${labels.fullMoons}`, width / 2, ay + 14);

  // 5. Passage Sign Panel
  const panelX = 104;
  const panelW = width - 208;
  const signY = ay + 66;
  const signH = 408;
  drawRoundedRect(ctx, panelX, signY, panelW, signH, 28);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(212, 175, 106, 0.3)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#FFF5E6';
  ctx.font = '700 48px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(wrapLines(ctx, opts.passageTitle, panelW - 80)[0] || opts.passageTitle, width / 2, signY + 76);

  ctx.fillStyle = '#E8C889';
  ctx.font = '600 23px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(opts.elementalManner, width / 2, signY + 124);

  ctx.fillStyle = '#E4D8CC';
  ctx.font = '400 28px "Plus Jakarta Sans", system-ui, sans-serif';
  const howLines = wrapLines(ctx, opts.symbolicHow, panelW - 92).slice(0, 5);
  let hy = signY + 184;
  for (const line of howLines) {
    ctx.fillText(line, width / 2, hy);
    hy += 42;
  }

  // 6. Guiding Vow Quote + Next Crossroads Window
  const crossY = signY + signH + 34;
  drawRoundedRect(ctx, panelX, crossY, panelW, 256, 26);
  ctx.fillStyle = 'rgba(200, 62, 77, 0.1)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 62, 77, 0.38)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#EC8A96';
  ctx.font = '600 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.crossroads.toUpperCase(), width / 2, crossY + 52);

  ctx.fillStyle = '#FFF6EA';
  ctx.font = '700 36px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(opts.crossroadsLabel, width / 2, crossY + 104);

  ctx.fillStyle = '#D4AF6A';
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(opts.crossroadsTheme, width / 2, crossY + 144);

  ctx.fillStyle = '#F3DFAF';
  ctx.font = 'italic 26px "Cormorant Garamond", Georgia, serif';
  const vowLines = wrapLines(ctx, `“${opts.guidingVow}”`, panelW - 88).slice(0, 2);
  let vy = crossY + 198;
  for (const line of vowLines) {
    ctx.fillText(line, width / 2, vy);
    vy += 34;
  }

  // 7. Footer
  ctx.fillStyle = '#A99A90';
  ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(labels.disclaimer, width / 2, height - 130);

  ctx.fillStyle = '#D4AF6A';
  ctx.font = '600 20px "JetBrains Mono", ui-monospace, monospace';
  ctx.fillText('karmakura.app', width / 2, height - 88);

  return canvas.toDataURL('image/png');
}
