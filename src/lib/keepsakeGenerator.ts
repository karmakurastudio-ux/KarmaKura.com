import { Language } from '../types';

export type KeepsakeChamberId =
  | 'holistic'
  | 'crystal'
  | 'birthday'
  | 'tarot'
  | 'oracle_scanner'
  | 'ghost_mirror'
  | 'threshold_check'
  | 'cleanser_reset'
  | 'sign_ledger'
  | 'private_vault';
export type KeepsakePatronTierId = 'complimentary' | 'tier_9' | 'tier_29' | 'tier_99';

export interface KeepsakePayload {
  chamber: KeepsakeChamberId;
  chamberLabel: string;
  headline: string;
  subtitle?: string;
  excerpt: string;
  guidance?: string;
  recipientName: string;
  senderName?: string;
  dedicationNote?: string;
  westernSign?: string;
  westernSymbol?: string;
  asianZodiac?: string;
  lifePathNumber?: number;
  accentHex?: string;
  editionTier: KeepsakePatronTierId;
  serialCode: string;
  issuedDate: string;
  lang: Language;
}

export interface KeepsakeTierOption {
  id: KeepsakePatronTierId;
  priceLabel: string;
  editionSeal: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
}

export const KEEPSAKE_PATRON_TIERS: KeepsakeTierOption[] = [
  {
    id: 'complimentary',
    priceLabel: '$0',
    editionSeal: 'SANCTUARY EDITION',
    title: {
      th: 'ฉบับของขวัญจากวิหาร',
      ja: 'サンクチュアリ版',
      ko: '생츄어리 무료 에디션',
      zh: '聖殿典藏免費版',
      vi: 'Bản Quà Tặng Thánh Đường',
      hi: 'सैंक्चुअरी उपहार संस्करण',
      es: 'Edición Santuario',
      en: 'Complimentary Keepsake',
    },
    subtitle: {
      th: 'การ์ดศิลปะและเอกสาร PDF พร้อมส่งทันทีโดยไม่เสียค่าใช้จ่าย',
      ja: 'ダ・ヴィンチ調カード＆PDFを今すぐ無料で作成・共有',
      ko: '다빈치 아트워크 카드 & PDF를 즉시 무료로 저장·선물',
      zh: '立即免費生成達文西手稿風格卡片與可列印 PDF',
      vi: 'Tạo thẻ nghệ thuật & bản PDF lưu niệm miễn phí ngay',
      hi: 'तुरंत निःशुल्क कार्ड व PDF सहेजें और साझा करें',
      es: 'Tarjeta ilustrada y PDF de archivo gratis al instante',
      en: 'Immediate high-res Da Vinci card & archival PDF',
    },
  },
  {
    id: 'tier_9',
    priceLabel: '$9',
    editionSeal: 'CODEX TICKET · I',
    title: {
      th: 'บัตรของขวัญโคเด็กซ์',
      ja: 'コデックス・ギフト券',
      ko: '코덱스 기프트 티켓',
      zh: '手稿贈禮票券',
      vi: 'Vé Quà Tặng Codex',
      hi: 'कोडेक्स उपहार टिकट',
      es: 'Boleto Codex',
      en: 'Codex Gift Ticket',
    },
    subtitle: {
      th: 'ประทับตราหมายเลขเฉพาะรุ่น พร้อมร่วมสนับสนุนวิหาร',
      ja: 'シリアル刻印入りの贈答エディション（任意の支援）',
      ko: '고유 번호 인장이 담긴 선물 티켓 (선택 후원)',
      zh: '附專屬編號印記與禮贈祝詞，溫柔支持聖殿營運',
      vi: 'Kèm dấu ấn số sê-ri độc bản & tùy chọn ủng hộ',
      hi: 'क्रमांक मुहर सहित व्यक्तिगत उपहार संस्करण',
      es: 'Sello numerado de regalo y patrocinio opcional',
      en: 'Numbered gift seal & optional Sanctuary patronage',
    },
  },
  {
    id: 'tier_29',
    priceLabel: '$29',
    editionSeal: 'ILLUMINATED FOLIO · II',
    title: {
      th: 'ฉบับฟอลิโอทองคำ',
      ja: 'イルミネーテッド版',
      ko: '일루미네이티드 폴리오',
      zh: '金箔插畫典藏版',
      vi: 'Ấn Bản Dát Vàng',
      hi: 'स्वर्ण अलंकृत संस्करण',
      es: 'Folio Iluminado',
      en: 'Illuminated Collector Ticket',
    },
    subtitle: {
      th: 'กรอบอิลลูมิเนตสีทองพร้อมใบรับรองดวงชะตาสำหรับผู้รับคนพิเศษ',
      ja: '金箔装飾フレームと多室統合のコレクター仕様',
      ko: '금박 프레임과 특별 수여 증서가 담긴 컬렉터 티켓',
      zh: '附金箔星盤邊框與完整星象落款，適合珍藏贈禮',
      vi: 'Khung mạ vàng tinh xảo dành tặng người trân quý',
      hi: 'विशेष स्वर्ण-रेखांकित प्रमाणपत्र एवं स्मारिका संस्करण',
      es: 'Marco dorado de coleccionista para un obsequio memorable',
      en: 'Gilded collector framing & archival gift dedication',
    },
  },
  {
    id: 'tier_99',
    priceLabel: '$99',
    editionSeal: 'ATELIER PATRON · III',
    title: {
      th: 'ผู้อุปถัมภ์อาเตอลิเยร์',
      ja: 'アトリエ・パトロン券',
      ko: '아틀리에 패트론 티켓',
      zh: '工坊贊助尊榮票',
      vi: 'Vé Bảo Trợ Atelier',
      hi: 'एटेलियर संरक्षक टिकट',
      es: 'Patrono Atelier',
      en: 'Atelier Patron Ticket',
    },
    subtitle: {
      th: 'สนับสนุนศิลปินและรับสิทธิ์คิวพิเศษสำหรับงานสั่งทำใน Private Sanctuary',
      ja: '高精細印刷用レイアウト＋プライベート相談の優先案内',
      ko: '파인아트 인쇄 사양 + 프라이빗 생츄어리 우선 안내',
      zh: '典藏級印製規格並附 Private Sanctuary 專屬優先席次',
      vi: 'Chuẩn in mỹ thuật cao cấp kèm ưu tiên Private Sanctuary',
      hi: 'फाइन-आर्ट प्रिंट मानक एवं प्राइवेट सैंक्चुअरी प्राथमिकता',
      es: 'Formato de impresión museográfica + acceso prioritario',
      en: 'Fine-art print readiness & Private Sanctuary priority',
    },
  },
];

export function generateKeepsakeSerial(chamber: KeepsakeChamberId, seed: string): string {
  let hash = 2166136261;
  const raw = `${chamber}|${seed}|${new Date().toISOString().slice(0, 10)}`;
  for (let i = 0; i < raw.length; i++) {
    hash ^= raw.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (Math.abs(hash) % 0xffffff).toString(16).toUpperCase().padStart(6, '0');
  const prefix = chamber.slice(0, 3).toUpperCase();
  return `KK-${prefix}-${hex}`;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const hasSpaces = /\s/.test(clean);
  const tokens = hasSpaces ? clean.split(' ') : Array.from(clean);
  const joiner = hasSpaces ? ' ' : '';
  const lines: string[] = [];
  let current = '';

  for (const token of tokens) {
    const candidate = current ? `${current}${joiner}${token}` : token;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = token;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines) {
    const last = lines[maxLines - 1];
    if (last.length > 4 && ctx.measureText(`${last}…`).width <= maxWidth + 24) {
      lines[maxLines - 1] = last.replace(/[.,;:\s]+$/, '') + '…';
    }
  }
  return lines;
}

/**
 * Draws a museum-grade Leonardo da Vinci / Renaissance Codex 1080x1440 keepsake card
 * onto an HTMLCanvasElement and returns a crisp PNG data URL.
 */
export function renderDaVinciKeepsakePng(payload: KeepsakePayload): string {
  const W = 1080;
  const H = 1440;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const tierMeta =
    KEEPSAKE_PATRON_TIERS.find((item) => item.id === payload.editionTier) ||
    KEEPSAKE_PATRON_TIERS[0];

  // 1. Deep Renaissance Obsidian & Warm Sepia Manuscript Backdrop
  const bgGrad = ctx.createRadialGradient(W * 0.5, H * 0.28, 60, W * 0.5, H * 0.5, H * 0.78);
  bgGrad.addColorStop(0, '#231C15');
  bgGrad.addColorStop(0.55, '#15110D');
  bgGrad.addColorStop(1, '#0B0907');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle archival paper grain lines (fine diagonal Renaissance ink hatching)
  ctx.save();
  ctx.strokeStyle = 'rgba(201, 162, 94, 0.032)';
  ctx.lineWidth = 1;
  for (let x = -H; x < W + H; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + H * 0.35, H);
    ctx.stroke();
  }
  ctx.restore();

  // 2. Outer Museum Double-Border Frame + Drafting Corner Ticks
  ctx.strokeStyle = 'rgba(201, 162, 94, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  ctx.strokeStyle = 'rgba(201, 162, 94, 0.18)';
  ctx.lineWidth = 1;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  // Corner brass flourishes
  const corners = [
    [42, 42, 1, 1],
    [W - 42, 42, -1, 1],
    [42, H - 42, 1, -1],
    [W - 42, H - 42, -1, -1],
  ];
  ctx.strokeStyle = '#EAD5A7';
  ctx.lineWidth = 2.2;
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 34);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * 34, cy);
    ctx.stroke();
  }

  // 3. Leonardo da Vinci Vitruvian Astrolabe & Golden Ratio Compass Engraving (Upper Centerpiece)
  const cx = W / 2;
  const cy = 435;
  ctx.save();
  ctx.translate(cx, cy);

  // Outer celestial degree ring
  ctx.strokeStyle = 'rgba(201, 162, 94, 0.32)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 210, 0, Math.PI * 2);
  ctx.stroke();

  // Inscribed Vitruvian square
  ctx.strokeStyle = 'rgba(201, 162, 94, 0.24)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(-148, -148, 296, 296);

  // Rotated diamond square (sacred octagram)
  ctx.save();
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = 'rgba(234, 213, 167, 0.16)';
  ctx.strokeRect(-148, -148, 296, 296);
  ctx.restore();

  // Inner dashed orbital rings
  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = 'rgba(201, 162, 94, 0.36)';
  ctx.beginPath();
  ctx.arc(0, 0, 162, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 108, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Astrolabe degree tick marks (36 ticks)
  for (let i = 0; i < 36; i++) {
    const angle = (i * Math.PI * 2) / 36;
    const inner = i % 3 === 0 ? 194 : 202;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(234, 213, 167, 0.5)' : 'rgba(201, 162, 94, 0.25)';
    ctx.lineWidth = i % 3 === 0 ? 1.5 : 1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    ctx.lineTo(Math.cos(angle) * 210, Math.sin(angle) * 210);
    ctx.stroke();
  }

  // Golden ratio crosshairs & meridian lines
  ctx.strokeStyle = 'rgba(201, 162, 94, 0.20)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-248, 0);
  ctx.lineTo(248, 0);
  ctx.moveTo(0, -238);
  ctx.lineTo(0, 238);
  ctx.stroke();

  // Accent luminous glow inside astrolabe core
  const coreGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, 96);
  coreGlow.addColorStop(0, `${payload.accentHex || '#C9A25E'}42`);
  coreGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = coreGlow;
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.fill();

  // Center zodiac or compass star emblem
  ctx.fillStyle = '#F5E3BC';
  ctx.font = '600 68px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(payload.westernSymbol || '✦', 0, 4);
  ctx.restore();

  // 4. Top Masthead & Edition Seal
  ctx.textAlign = 'center';
  ctx.fillStyle = '#C9A25E';
  ctx.font = '600 18px system-ui, -apple-system, sans-serif';
  ctx.fillText(`KARMAKURA  ·  ${tierMeta.editionSeal}`, cx, 110);

  ctx.fillStyle = 'rgba(234, 213, 167, 0.65)';
  ctx.font = '500 15px system-ui, -apple-system, sans-serif';
  ctx.fillText(payload.chamberLabel.toUpperCase(), cx, 146);

  // Horizontal hairline beneath masthead
  ctx.strokeStyle = 'rgba(201, 162, 94, 0.26)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(190, 174);
  ctx.lineTo(W - 190, 174);
  ctx.stroke();

  // 5. Personalized Recipient + Zodiac / Life Path Line
  const astroTokens = [
    payload.westernSign,
    payload.asianZodiac,
    payload.lifePathNumber ? `Life Path ${payload.lifePathNumber}` : null,
  ].filter(Boolean);

  ctx.fillStyle = 'rgba(234, 213, 167, 0.72)';
  ctx.font = 'italic 22px Georgia, "Times New Roman", serif';
  ctx.fillText(`Inscribed for ${payload.recipientName}`, cx, 706);

  if (astroTokens.length > 0) {
    ctx.fillStyle = '#C9A25E';
    ctx.font = '600 17px system-ui, -apple-system, sans-serif';
    ctx.fillText(astroTokens.join('  ·  '), cx, 744);
  }

  // 6. Primary Reading Title & Subtitle
  ctx.fillStyle = '#F7F0E2';
  ctx.font = '600 44px Georgia, "Times New Roman", serif';
  const headlineLines = wrapCanvasText(ctx, payload.headline, W - 180, 2);
  let cursorY = 816;
  for (const line of headlineLines) {
    ctx.fillText(line, cx, cursorY);
    cursorY += 54;
  }

  if (payload.subtitle) {
    ctx.fillStyle = '#D9BE87';
    ctx.font = 'italic 23px Georgia, "Times New Roman", serif';
    const subLines = wrapCanvasText(ctx, payload.subtitle, W - 200, 1);
    for (const line of subLines) {
      ctx.fillText(line, cx, cursorY + 8);
      cursorY += 38;
    }
  }

  // Decorative divider
  ctx.strokeStyle = 'rgba(201, 162, 94, 0.32)';
  ctx.beginPath();
  ctx.moveTo(cx - 110, cursorY + 18);
  ctx.lineTo(cx + 110, cursorY + 18);
  ctx.stroke();
  cursorY += 62;

  // 7. Reading Excerpt
  ctx.fillStyle = 'rgba(243, 236, 224, 0.88)';
  ctx.font = '400 24px Georgia, "Times New Roman", serif';
  const excerptLines = wrapCanvasText(ctx, payload.excerpt, W - 180, 5);
  for (const line of excerptLines) {
    ctx.fillText(line, cx, cursorY);
    cursorY += 38;
  }

  // Optional Personal Gift Dedication Note
  if (payload.dedicationNote && payload.dedicationNote.trim()) {
    cursorY = Math.max(cursorY + 26, 1130);
    ctx.fillStyle = 'rgba(201, 162, 94, 0.08)';
    ctx.strokeStyle = 'rgba(201, 162, 94, 0.30)';
    ctx.lineWidth = 1;
    ctx.fillRect(118, cursorY - 26, W - 236, 108);
    ctx.strokeRect(118, cursorY - 26, W - 236, 108);

    ctx.fillStyle = '#F5E3BC';
    ctx.font = 'italic 21px Georgia, "Times New Roman", serif';
    const noteLines = wrapCanvasText(ctx, `“${payload.dedicationNote.trim()}”`, W - 290, 2);
    let noteY = cursorY + 12;
    for (const nl of noteLines) {
      ctx.fillText(nl, cx, noteY);
      noteY += 30;
    }
    if (payload.senderName && payload.senderName.trim()) {
      ctx.fillStyle = 'rgba(201, 162, 94, 0.85)';
      ctx.font = '500 15px system-ui, -apple-system, sans-serif';
      ctx.fillText(`— ${payload.senderName.trim()}`, cx, cursorY + 68);
    }
  }

  // 8. Archival Colophon Footer
  ctx.strokeStyle = 'rgba(201, 162, 94, 0.22)';
  ctx.beginPath();
  ctx.moveTo(96, H - 126);
  ctx.lineTo(W - 96, H - 126);
  ctx.stroke();

  ctx.fillStyle = 'rgba(234, 213, 167, 0.65)';
  ctx.font = '500 15px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`FOLIO ${payload.serialCode}`, 96, H - 86);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#C9A25E';
  ctx.font = '600 16px Georgia, "Times New Roman", serif';
  ctx.fillText('karmakura.com', cx, H - 86);

  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(234, 213, 167, 0.65)';
  ctx.font = '500 15px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(payload.issuedDate, W - 96, H - 86);

  return canvas.toDataURL('image/png');
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Generates and prints a museum-grade Archival PDF Keepsake via an isolated hidden iframe
 * (zero popups / zero window.open calls so iframe environments stay completely clean).
 */
export function printArchivalKeepsakePdf(payload: KeepsakePayload): void {
  if (typeof document === 'undefined') return;
  const tierMeta =
    KEEPSAKE_PATRON_TIERS.find((item) => item.id === payload.editionTier) ||
    KEEPSAKE_PATRON_TIERS[0];

  const astroLine = [
    payload.westernSign,
    payload.asianZodiac,
    payload.lifePathNumber ? `Life Path ${payload.lifePathNumber}` : null,
  ]
    .filter(Boolean)
    .join(' · ');

  const html = `<!doctype html>
<html lang="${escapeHtml(payload.lang)}">
<head>
<meta charset="utf-8" />
<title>Karmakura Keepsake — ${escapeHtml(payload.recipientName)}</title>
<style>
  @page { size: A4 portrait; margin: 14mm; }
  body {
    margin: 0;
    padding: 0;
    background: #120F0C;
    color: #F3ECE0;
    font-family: Georgia, "Times New Roman", serif;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .folio {
    min-height: 262mm;
    box-sizing: border-box;
    padding: 18mm 16mm;
    background: radial-gradient(circle at 50% 22%, #231C15 0%, #14100C 60%, #0C0A08 100%);
    border: 1.5px solid rgba(201, 162, 94, 0.52);
    outline: 1px solid rgba(201, 162, 94, 0.22);
    outline-offset: -8px;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    text-align: center;
  }
  .masthead {
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 11px;
    letter-spacing: 0.22em;
    text-transform: uppercase;
    color: #C9A25E;
  }
  .chamber {
    margin-top: 6px;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 10px;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: rgba(234, 213, 167, 0.68);
  }
  .astrolabe {
    width: 176px;
    height: 176px;
    margin: 22px auto 14px;
  }
  .inscribed {
    font-style: italic;
    font-size: 15px;
    color: rgba(234, 213, 167, 0.78);
    margin: 0;
  }
  .astro {
    margin-top: 6px;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 11px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #C9A25E;
  }
  h1 {
    font-size: 30px;
    font-weight: 600;
    color: #F7F0E2;
    margin: 18px auto 8px;
    line-height: 1.24;
    max-width: 86%;
  }
  .sub {
    font-style: italic;
    font-size: 15px;
    color: #D9BE87;
    margin: 0 auto 18px;
  }
  .rule {
    width: 96px;
    height: 1px;
    background: rgba(201, 162, 94, 0.42);
    margin: 0 auto 20px;
  }
  .body {
    font-size: 15px;
    line-height: 1.8;
    color: rgba(243, 236, 224, 0.9);
    max-width: 84%;
    margin: 0 auto 16px;
  }
  .guidance {
    font-size: 13px;
    line-height: 1.7;
    color: #D8C9B4;
    max-width: 80%;
    margin: 0 auto 20px;
    font-style: italic;
  }
  .dedication {
    margin: 14px auto 0;
    max-width: 78%;
    padding: 14px 18px;
    border: 1px solid rgba(201, 162, 94, 0.32);
    background: rgba(201, 162, 94, 0.06);
  }
  .dedication p { margin: 0; font-style: italic; font-size: 14px; color: #F5E3BC; }
  .dedication span { display: block; margin-top: 6px; font-family: system-ui, sans-serif; font-size: 11px; color: #C9A25E; }
  .colophon {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 14px;
    border-top: 1px solid rgba(201, 162, 94, 0.24);
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 10px;
    color: rgba(234, 213, 167, 0.7);
  }
</style>
</head>
<body>
  <div class="folio">
    <div>
      <div class="masthead">KARMAKURA · ${escapeHtml(tierMeta.editionSeal)}</div>
      <div class="chamber">${escapeHtml(payload.chamberLabel)}</div>
      <svg class="astrolabe" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="100" cy="100" r="88" stroke="#C9A25E" stroke-opacity="0.48" stroke-width="1.2" />
        <rect x="38" y="38" width="124" height="124" stroke="#C9A25E" stroke-opacity="0.34" stroke-width="1" />
        <rect x="38" y="38" width="124" height="124" transform="rotate(45 100 100)" stroke="#EAD5A7" stroke-opacity="0.22" stroke-width="0.9" />
        <circle cx="100" cy="100" r="64" stroke="#C9A25E" stroke-opacity="0.45" stroke-width="0.9" stroke-dasharray="3 4" />
        <line x1="6" y1="100" x2="194" y2="100" stroke="#C9A25E" stroke-opacity="0.25" stroke-width="0.8" />
        <line x1="100" y1="6" x2="100" y2="194" stroke="#C9A25E" stroke-opacity="0.25" stroke-width="0.8" />
        <text x="100" y="111" text-anchor="middle" fill="#F5E3BC" font-size="34" font-family="Georgia, serif">${escapeHtml(payload.westernSymbol || '✦')}</text>
      </svg>
      <p class="inscribed">Inscribed for ${escapeHtml(payload.recipientName)}</p>
      ${astroLine ? `<div class="astro">${escapeHtml(astroLine)}</div>` : ''}
      <h1>${escapeHtml(payload.headline)}</h1>
      ${payload.subtitle ? `<p class="sub">${escapeHtml(payload.subtitle)}</p>` : ''}
      <div class="rule"></div>
      <p class="body">${escapeHtml(payload.excerpt)}</p>
      ${payload.guidance ? `<p class="guidance">${escapeHtml(payload.guidance)}</p>` : ''}
      ${
        payload.dedicationNote && payload.dedicationNote.trim()
          ? `<div class="dedication"><p>“${escapeHtml(payload.dedicationNote.trim())}”</p>${
              payload.senderName && payload.senderName.trim()
                ? `<span>— ${escapeHtml(payload.senderName.trim())}</span>`
                : ''
            }</div>`
          : ''
      }
    </div>
    <div class="colophon">
      <span>FOLIO ${escapeHtml(payload.serialCode)}</span>
      <span style="font-family:Georgia,serif;color:#C9A25E;font-size:11px;">karmakura.com</span>
      <span>${escapeHtml(payload.issuedDate)}</span>
    </div>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    iframe.remove();
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();

  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      window.setTimeout(() => iframe.remove(), 1200);
    }
  }, 180);
}
