import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDownUp,
  Check,
  Copy,
  Download,
  FileJson,
  FileText,
  NotebookPen,
  Pin,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { Language, PortalId, SavedReading } from '../types';
import { PORTALS, t, UI_COPY } from '../lib/i18n';
import { stopSpeaking } from '../lib/soundAndVoice';
import { PortalVisualIcon } from './PortalVisualIcon';
import { InlinePlayButton } from './InlinePlayButton';

interface UnifiedJournalPanelProps {
  lang: Language;
  history: SavedReading[];
  onDeleteReading: (readingId: string) => void;
  onClearHistory: () => void;
  onImportReadings?: (entries: SavedReading[]) => number;
}

type SortOrder = 'newest' | 'oldest';

const JOURNAL_META_KEY = 'karmakura_journal_meta_v1';

export type JournalMoodId = 'calm' | 'hopeful' | 'grateful' | 'reflective' | 'grounded';

const JOURNAL_MOODS: {
  id: JournalMoodId;
  dot: string;
  chipClass: string;
  label: Record<Language, string>;
}[] = [
  {
    id: 'calm',
    dot: '#64A99A',
    chipClass: 'border-[#64A99A]/50 bg-[#64A99A]/14 text-[#165246] dark:text-[#9CE0D0]',
    label: { th: 'สงบใจ', ja: '穏やか', ko: '평온함', zh: '平靜', vi: 'Bình an', hi: 'शांत', es: 'Calma', en: 'Calm' },
  },
  {
    id: 'hopeful',
    dot: '#D4AF6A',
    chipClass: 'border-[#D4AF6A]/55 bg-[#D4AF6A]/15 text-[#785312] dark:text-[#F5DA9A]',
    label: { th: 'มีหวัง', ja: '希望', ko: '희망적', zh: '充滿希望', vi: 'Hy vọng', hi: 'आशावान', es: 'Esperanza', en: 'Hopeful' },
  },
  {
    id: 'grateful',
    dot: '#D97B8D',
    chipClass: 'border-[#D97B8D]/50 bg-[#D97B8D]/14 text-[#7F273B] dark:text-[#F6B4C1]',
    label: { th: 'ซาบซึ้ง', ja: '感謝', ko: '감사함', zh: '感恩', vi: 'Biết ơn', hi: 'कृतज्ञ', es: 'Gratitud', en: 'Grateful' },
  },
  {
    id: 'reflective',
    dot: '#8478C9',
    chipClass: 'border-[#8478C9]/50 bg-[#8478C9]/14 text-[#3F3578] dark:text-[#C5BDF5]',
    label: { th: 'ใคร่ครวญ', ja: '内省', ko: '성찰', zh: '省思', vi: 'Suy ngẫm', hi: 'चिंतनशील', es: 'Reflexión', en: 'Reflective' },
  },
  {
    id: 'grounded',
    dot: '#8A9A6B',
    chipClass: 'border-[#8A9A6B]/50 bg-[#8A9A6B]/14 text-[#3F4D26] dark:text-[#C7D6A7]',
    label: { th: 'มั่นคง', ja: '安心感', ko: '안정감', zh: '踏實', vi: 'Vững vàng', hi: 'स्थिर', es: 'Arraigo', en: 'Grounded' },
  },
];

const VALID_MOOD_IDS = new Set<string>(JOURNAL_MOODS.map((m) => m.id));

function getMoodMeta(mood?: JournalMoodId) {
  if (!mood) return null;
  return JOURNAL_MOODS.find((m) => m.id === mood) || null;
}

interface JournalEntryMeta {
  pinned?: boolean;
  note?: string;
  mood?: JournalMoodId;
  updatedAt?: string;
}

type JournalMetaMap = Record<string, JournalEntryMeta>;

function loadJournalMeta(): JournalMetaMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(JOURNAL_META_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveJournalMeta(meta: JournalMetaMap) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(JOURNAL_META_KEY, JSON.stringify(meta));
  } catch {
    // ignore storage quota errors
  }
}

function formatReadingDate(iso: string, lang: Language): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(lang, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

function buildMarkdownExport(
  items: SavedReading[],
  lang: Language,
  metaMap: JournalMetaMap
): string {
  const lines: string[] = [
    `# Karmakura — Saved Readings (${items.length})`,
    `Exported: ${new Date().toISOString().slice(0, 10)}`,
    '',
  ];

  for (const item of items) {
    const meta = metaMap[item.id];
    const moodMeta = getMoodMeta(meta?.mood);
    const portalTitle = PORTALS[item.portal]?.shortTitle[lang] || item.portal;
    const dateStr = formatReadingDate(item.createdAt, lang);
    lines.push(`## ${meta?.pinned ? '📌 ' : ''}${item.title}`);
    lines.push(
      `- **Realm:** ${portalTitle}${item.isDeep ? ' · Deep Insight' : ''}${meta?.pinned ? ' · Pinned' : ''}${moodMeta ? ` · Mood: ${moodMeta.label[lang]}` : ''}`
    );
    if (dateStr) lines.push(`- **Date:** ${dateStr}`);
    if (item.numbers && item.numbers.length > 0) {
      lines.push(`- **Numbers:** ${item.numbers.join(' · ')}`);
    }
    lines.push('');
    lines.push(item.summary);
    if (item.hint) {
      lines.push('');
      lines.push(`> ${item.hint}`);
    }
    if (meta?.note && meta.note.trim()) {
      lines.push('');
      lines.push(`**Personal Note:** ${meta.note.trim()}`);
    }
    lines.push('');
    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}

function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const UnifiedJournalPanel: React.FC<UnifiedJournalPanelProps> = ({
  lang,
  history,
  onDeleteReading,
  onClearHistory,
  onImportReadings,
}) => {
  const copy = UI_COPY[lang];
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [portalFilter, setPortalFilter] = useState<PortalId | 'all'>('all');
  const [moodFilter, setMoodFilter] = useState<JournalMoodId | 'all'>('all');
  const [deepOnly, setDeepOnly] = useState(false);
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [metaMap, setMetaMap] = useState<JournalMetaMap>(() => loadJournalMeta());
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [moodPickerId, setMoodPickerId] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const updateMeta = (readingId: string, patch: Partial<JournalEntryMeta>) => {
    setMetaMap((prev) => {
      const next: JournalMetaMap = {
        ...prev,
        [readingId]: {
          ...prev[readingId],
          ...patch,
          updatedAt: new Date().toISOString(),
        },
      };
      saveJournalMeta(next);
      return next;
    });
  };

  const togglePin = (readingId: string) => {
    const currentlyPinned = Boolean(metaMap[readingId]?.pinned);
    updateMeta(readingId, { pinned: !currentlyPinned });
  };

  const toggleMood = (readingId: string, mood: JournalMoodId) => {
    const current = metaMap[readingId]?.mood;
    updateMeta(readingId, { mood: current === mood ? undefined : mood });
    setMoodPickerId(null);
  };

  const startEditNote = (readingId: string) => {
    setEditingNoteId(readingId);
    setNoteDraft(metaMap[readingId]?.note || '');
  };

  const saveNote = (readingId: string) => {
    updateMeta(readingId, { note: noteDraft.trim() });
    setEditingNoteId(null);
    setNoteDraft('');
  };

  const portalCounts = useMemo(() => {
    const map = new Map<PortalId, number>();
    for (const entry of history) {
      map.set(entry.portal, (map.get(entry.portal) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [history]);

  const hasDeepEntries = useMemo(() => history.some((h) => h.isDeep), [history]);
  const pinnedCount = useMemo(
    () => history.filter((h) => Boolean(metaMap[h.id]?.pinned)).length,
    [history, metaMap]
  );

  const moodCounts = useMemo(() => {
    const map = new Map<JournalMoodId, number>();
    for (const entry of history) {
      const mood = metaMap[entry.id]?.mood;
      if (mood) map.set(mood, (map.get(mood) || 0) + 1);
    }
    return JOURNAL_MOODS.filter((m) => (map.get(m.id) || 0) > 0).map((m) => ({
      mood: m,
      count: map.get(m.id) || 0,
    }));
  }, [history, metaMap]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = history.filter((item) => {
      if (portalFilter !== 'all' && item.portal !== portalFilter) return false;
      if (moodFilter !== 'all' && metaMap[item.id]?.mood !== moodFilter) return false;
      if (deepOnly && !item.isDeep) return false;
      if (pinnedOnly && !metaMap[item.id]?.pinned) return false;
      if (!q) return true;
      const portalLabel = PORTALS[item.portal]?.shortTitle[lang]?.toLowerCase() || '';
      const personalNote = metaMap[item.id]?.note || '';
      const moodMeta = getMoodMeta(metaMap[item.id]?.mood);
      const haystack = [
        item.title,
        item.summary,
        item.hint || '',
        personalNote,
        moodMeta ? `${moodMeta.id} ${moodMeta.label[lang]}` : '',
        (item.numbers || []).join(' '),
        portalLabel,
        item.portal,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    return list.slice().sort((a, b) => {
      const pa = metaMap[a.id]?.pinned ? 1 : 0;
      const pb = metaMap[b.id]?.pinned ? 1 : 0;
      if (pa !== pb) return pb - pa;
      const ta = new Date(a.createdAt).getTime() || 0;
      const tb = new Date(b.createdAt).getTime() || 0;
      return sortOrder === 'newest' ? tb - ta : ta - tb;
    });
  }, [history, portalFilter, moodFilter, deepOnly, pinnedOnly, searchQuery, sortOrder, lang, metaMap]);

  const hasActiveFilters =
    portalFilter !== 'all' ||
    moodFilter !== 'all' ||
    deepOnly ||
    pinnedOnly ||
    searchQuery.trim().length > 0;

  const showTempNotice = (msg: string) => {
    setExportNotice(msg);
    window.setTimeout(() => {
      setExportNotice((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const handleExportMarkdown = () => {
    const target = filtered.length > 0 ? filtered : history;
    if (target.length === 0) return;
    const stamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      `karmakura-journal-${stamp}.md`,
      buildMarkdownExport(target, lang, metaMap),
      'text/markdown;charset=utf-8'
    );
    showTempNotice(
      t(lang, {
        th: `ส่งออก ${target.length} รายการเป็นไฟล์ Markdown แล้ว`,
        ja: `${target.length}件をMarkdownで書き出しました`,
        ko: `${target.length}건을 Markdown으로 내보냈습니다`,
        zh: `已匯出 ${target.length} 筆 Markdown 紀錄`,
        vi: `Đã xuất ${target.length} mục sang Markdown`,
        hi: `${target.length} प्रविष्टियाँ Markdown में निर्यात हुईं`,
        es: `${target.length} lecturas exportadas en Markdown`,
        en: `Exported ${target.length} entries to Markdown`,
      })
    );
  };

  const handleExportJson = () => {
    const target = filtered.length > 0 ? filtered : history;
    if (target.length === 0) return;
    const stamp = new Date().toISOString().slice(0, 10);
    triggerFileDownload(
      `karmakura-journal-${stamp}.json`,
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          count: target.length,
          entries: target.map((entry) => ({
            ...entry,
            pinned: Boolean(metaMap[entry.id]?.pinned),
            note: metaMap[entry.id]?.note || undefined,
            mood: metaMap[entry.id]?.mood || undefined,
          })),
        },
        null,
        2
      ),
      'application/json;charset=utf-8'
    );
    showTempNotice(
      t(lang, {
        th: `สำรองบันทึก ${target.length} รายการเรียบร้อยแล้ว`,
        ja: `${target.length}件の記録を保存しました`,
        ko: `${target.length}건의 기록을 백업했습니다`,
        zh: `已備份 ${target.length} 筆紀錄`,
        vi: `Đã sao lưu ${target.length} mục`,
        hi: `${target.length} प्रविष्टियाँ सहेजी गईं`,
        es: `${target.length} lecturas respaldadas`,
        en: `Saved backup of ${target.length} entries`,
      })
    );
  };

  const handleCopyExport = async () => {
    const target = filtered.length > 0 ? filtered : history;
    if (target.length === 0) return;
    try {
      await navigator.clipboard.writeText(buildMarkdownExport(target, lang, metaMap));
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleDeleteOne = (readingId: string) => {
    stopSpeaking();
    onDeleteReading(readingId);
  };

  const handleImportJsonFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      const list = Array.isArray(parsed)
        ? parsed
        : parsed && Array.isArray(parsed.entries)
          ? parsed.entries
          : null;
      if (!list) {
        showTempNotice(
          t(lang, {
            th: 'ไม่สามารถอ่านไฟล์สำรองนี้ได้',
            ja: 'バックアップ形式を確認してください',
            ko: '올바른 백업 파일이 아닙니다',
            zh: '備份檔案格式不正確',
            vi: 'Tệp sao lưu không hợp lệ',
            hi: 'अमान्य बैकअप फ़ाइल',
            es: 'Archivo de respaldo no válido',
            en: 'Invalid backup file',
          })
        );
        return;
      }

      const validEntries: SavedReading[] = [];
      const importedMeta: JournalMetaMap = {};
      for (const row of list) {
        if (!row || typeof row !== 'object') continue;
        if (typeof row.title !== 'string' || typeof row.summary !== 'string' || typeof row.portal !== 'string') {
          continue;
        }
        const id =
          typeof row.id === 'string' && row.id.trim()
            ? row.id.trim()
            : `imp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        validEntries.push({
          id,
          portal: row.portal as PortalId,
          title: row.title,
          summary: row.summary,
          hint: typeof row.hint === 'string' ? row.hint : undefined,
          numbers: Array.isArray(row.numbers)
            ? row.numbers.filter((n: unknown): n is string => typeof n === 'string')
            : undefined,
          isDeep: Boolean(row.isDeep),
          createdAt: typeof row.createdAt === 'string' ? row.createdAt : new Date().toISOString(),
        });
        const importedMood =
          typeof row.mood === 'string' && VALID_MOOD_IDS.has(row.mood)
            ? (row.mood as JournalMoodId)
            : undefined;
        if (row.pinned || (typeof row.note === 'string' && row.note.trim()) || importedMood) {
          importedMeta[id] = {
            pinned: Boolean(row.pinned),
            note: typeof row.note === 'string' ? row.note.trim() : undefined,
            mood: importedMood,
            updatedAt: new Date().toISOString(),
          };
        }
      }

      if (Object.keys(importedMeta).length > 0) {
        setMetaMap((prev) => {
          const next = { ...prev, ...importedMeta };
          saveJournalMeta(next);
          return next;
        });
      }

      const added = onImportReadings ? onImportReadings(validEntries) : validEntries.length;
      showTempNotice(
        t(lang, {
          th: `นำเข้า ${added} รายการใหม่แล้ว`,
          ja: `${added}件の記録を復元しました`,
          ko: `${added}건의 기록을 복원했습니다`,
          zh: `已匯入 ${added} 筆新紀錄`,
          vi: `Đã khôi phục ${added} mục mới`,
          hi: `${added} नई प्रविष्टियाँ जोड़ी गईं`,
          es: `Se restauraron ${added} lecturas nuevas`,
          en: `Restored ${added} new entries`,
        })
      );
    } catch {
      showTempNotice(
        t(lang, {
          th: 'ไม่สามารถอ่านไฟล์สำรองข้อมูลได้',
          ja: 'バックアップを読み込めませんでした',
          ko: '백업 파일을 읽을 수 없습니다',
          zh: '無法讀取此備份檔案',
          vi: 'Không thể đọc tệp sao lưu',
          hi: 'बैकअप फ़ाइल पढ़ी नहीं जा सकी',
          es: 'No se pudo leer el archivo',
          en: 'Could not read backup file',
        })
      );
    }
  };

  const notesCount = useMemo(
    () => history.filter((h) => Boolean(metaMap[h.id]?.note?.trim())).length,
    [history, metaMap]
  );

  const topRealm = portalCounts[0]?.[0];

  const hiddenImportInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept=".json,application/json"
      onChange={(e) => void handleImportJsonFile(e)}
      className="hidden"
    />
  );

  if (history.length === 0) {
    return (
      <div className="p-6 py-10 text-center space-y-3">
        {hiddenImportInput}
        <p className="text-sm text-stone-500 dark:text-stone-400">{copy.noSavedYet}</p>
        <p className="text-xs text-stone-400 dark:text-stone-500">
          {t(lang, {
            th: 'บันทึกคำทำนายจากทุกศาสตร์เพื่อค้นหา กรอง และส่งออกได้ที่นี่',
            ja: '各タブの鑑定を保存すると、ここで検索・絞り込み・書き出しができます。',
            ko: '각 영역의 풀이를 저장하면 이곳에서 검색·필터·내보내기가 가능합니다.',
            zh: '收藏各領域的占卜後，即可在此搜尋、篩選與匯出備份。',
            vi: 'Lưu lời giải từ mọi mục để tìm kiếm, lọc và xuất tại đây.',
            hi: 'यहाँ खोजने, फ़िल्टर करने और निर्यात करने के लिए किसी भी रीडिंग को सहेजें।',
            es: 'Guarda lecturas de cualquier portal para buscar, filtrar y exportar aquí.',
            en: 'Save readings from any realm to search, filter, and export them here.',
          })}
        </p>
        {onImportReadings && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[38px]"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>
                {t(lang, {
                  th: 'นำเข้าไฟล์สำรอง',
                  ja: 'バックアップを復元',
                  ko: '백업 가져오기',
                  zh: '匯入備份',
                  vi: 'Nhập bản sao lưu',
                  hi: 'बैकअप आयात करें',
                  es: 'Importar respaldo',
                  en: 'Import Backup',
                })}
              </span>
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 space-y-3.5 sm:space-y-4">
      {hiddenImportInput}

      {/* Compact Insights Bar */}
      <div className="grid grid-cols-3 gap-2">
        <div className="px-2.5 py-2 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200/80 dark:border-stone-800 text-center">
          <div className="font-mono-tabular text-base font-bold text-stone-900 dark:text-stone-100">
            {history.length}
          </div>
          <div className="text-[11px] text-stone-500 dark:text-stone-400 whitespace-normal leading-snug">
            {t(lang, { th: 'ทั้งหมด', ja: '合計', ko: '전체', zh: '總紀錄', vi: 'Tổng số', hi: 'कुल', es: 'Total', en: 'Saved' })}
          </div>
        </div>
        <div className="px-2.5 py-2 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200/80 dark:border-stone-800 text-center min-w-0">
          <div className="text-[13px] sm:text-sm font-semibold text-[#1E3A8A] dark:text-[#E5C878] whitespace-normal leading-snug">
            {topRealm ? PORTALS[topRealm]?.shortTitle[lang] || topRealm : '—'}
          </div>
          <div className="text-[11px] text-stone-500 dark:text-stone-400 whitespace-normal leading-snug">
            {t(lang, { th: 'ศาสตร์หลัก', ja: 'よく使う', ko: '최다 기록', zh: '最常占卜', vi: 'Nhiều nhất', hi: 'मुख्य', es: 'Principal', en: 'Top Realm' })}
          </div>
        </div>
        <div className="px-2.5 py-2 rounded-xl bg-[#F7F4EE] dark:bg-[#141311] border border-stone-200/80 dark:border-stone-800 text-center">
          <div className="font-mono-tabular text-base font-bold text-[#8A6D3B] dark:text-[#E5C878]">
            {pinnedCount} / {notesCount}
          </div>
          <div className="text-[11px] text-stone-500 dark:text-stone-400 whitespace-normal leading-snug">
            {t(lang, { th: 'หมุด / โน้ต', ja: 'ピン/メモ', ko: '고정/메모', zh: '置頂/筆記', vi: 'Ghim/Ghi chú', hi: 'पिन/नोट', es: 'Fij./Nota', en: 'Pin / Note' })}
          </div>
        </div>
      </div>
      {/* Search + Sort Row */}
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-stone-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t(lang, {
              th: 'ค้นหาบันทึก คำสำคัญ หรือตัวเลข...',
              ja: 'タイトル・内容・数字で検索...',
              ko: '제목, 내용, 숫자 검색...',
              zh: '搜尋標題、內容或幸運數字...',
              vi: 'Tìm theo tiêu đề, nội dung hoặc số...',
              hi: 'शीर्षक, सारांश या अंक खोजें...',
              es: 'Buscar por título, resumen o números...',
              en: 'Search title, insight, or numbers...',
            })}
            className="w-full ps-9 pe-9 py-2 text-sm rounded-xl bg-white dark:bg-[#191816] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 min-h-[40px] focus:outline-none focus:border-[#B88A3B] dark:focus:border-[#E5C878]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute end-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'))}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#191816] text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap min-h-[40px] shrink-0"
        >
          <ArrowDownUp className="w-3.5 h-3.5 shrink-0" />
          <span>
            {sortOrder === 'newest'
              ? t(lang, {
                  th: 'ใหม่ล่าสุด',
                  ja: '新しい順',
                  ko: '최신순',
                  zh: '由新到舊',
                  vi: 'Mới nhất',
                  hi: 'नवीनतम',
                  es: 'Más recientes',
                  en: 'Newest',
                })
              : t(lang, {
                  th: 'เก่าสุด',
                  ja: '古い順',
                  ko: '오래된순',
                  zh: '由舊到新',
                  vi: 'Cũ nhất',
                  hi: 'सबसे पुराना',
                  es: 'Más antiguas',
                  en: 'Oldest',
                })}
          </span>
        </button>
      </div>

      {/* Portal Filter Chips + Deep Filter */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setPortalFilter('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
            portalFilter === 'all'
              ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] dark:bg-[#C6A052] dark:text-[#121110] dark:border-[#C6A052]'
              : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
          }`}
        >
          {t(lang, {
            th: 'ทั้งหมด',
            ja: 'すべて',
            ko: '전체',
            zh: '全部',
            vi: 'Tất cả',
            hi: 'सभी',
            es: 'Todas',
            en: 'All',
          })}{' '}
          ({history.length})
        </button>

        {portalCounts.map(([pId, count]) => {
          const active = portalFilter === pId;
          return (
            <button
              key={pId}
              type="button"
              onClick={() => setPortalFilter(active ? 'all' : pId)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
                active
                  ? 'bg-[#1E3A8A] text-white border-[#1E3A8A] dark:bg-[#C6A052] dark:text-[#121110] dark:border-[#C6A052]'
                  : 'border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
              }`}
            >
              <PortalVisualIcon portal={pId} className="w-3.5 h-3.5 shrink-0" />
              <span>{PORTALS[pId]?.shortTitle[lang] || pId}</span>
              <span className="opacity-70 font-mono-tabular">({count})</span>
            </button>
          );
        })}

        {pinnedCount > 0 && (
          <button
            type="button"
            onClick={() => setPinnedOnly((p) => !p)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
              pinnedOnly
                ? 'border-[#B88A3B] bg-[#D4AF6A]/22 text-[#7A5413] dark:text-[#F0D08A]'
                : 'border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            <Pin className="w-3 h-3 shrink-0" />
            <span>
              {t(lang, {
                th: 'ปักหมุด',
                ja: 'ピン留め',
                ko: '고정됨',
                zh: '已置頂',
                vi: 'Đã ghim',
                hi: 'पिन की गई',
                es: 'Fijadas',
                en: 'Pinned',
              })}
            </span>
            <span className="opacity-70 font-mono-tabular">({pinnedCount})</span>
          </button>
        )}

        {hasDeepEntries && (
          <button
            type="button"
            onClick={() => setDeepOnly((d) => !d)}
            className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 min-h-[34px] ${
              deepOnly
                ? 'border-[#B88A3B] bg-[#D4AF6A]/20 text-[#7A5413] dark:text-[#F0D08A]'
                : 'border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
            }`}
          >
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>
              {t(lang, {
                th: 'เชิงลึก',
                ja: '深層',
                ko: '심층',
                zh: '深度',
                vi: 'Chuyên sâu',
                hi: 'गहन',
                es: 'Profundas',
                en: 'Deep',
              })}
            </span>
          </button>
        )}
      </div>

      {/* Mood Tag Filter Chips (Shown once user has tagged any entry) */}
      {moodCounts.length > 0 && (
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {moodCounts.map(({ mood, count }) => {
            const active = moodFilter === mood.id;
            return (
              <button
                key={mood.id}
                type="button"
                onClick={() => setMoodFilter(active ? 'all' : mood.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 min-h-[30px] ${
                  active
                    ? mood.chipClass
                    : 'border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: mood.dot }}
                  aria-hidden="true"
                />
                <span>{mood.label[lang]}</span>
                <span className="opacity-70 font-mono-tabular">({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Export & Management Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-stone-200 dark:border-stone-800">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleExportMarkdown}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 transition-colors min-h-[34px]"
          >
            <FileText className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t(lang, {
                th: 'บันทึกข้อความ',
                ja: 'テキスト',
                ko: '노트 저장',
                zh: '文字筆記',
                vi: 'Ghi chú',
                hi: 'नोट्स',
                es: 'Notas',
                en: 'Notes',
              })}
            </span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 transition-colors min-h-[34px]"
          >
            <FileJson className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t(lang, {
                th: 'สำรองข้อมูล',
                ja: 'バックアップ',
                ko: '백업',
                zh: '備份',
                vi: 'Sao lưu',
                hi: 'बैकअप',
                es: 'Respaldo',
                en: 'Backup',
              })}
            </span>
          </button>
          {onImportReadings && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[34px]"
            >
              <Upload className="w-3.5 h-3.5 shrink-0" />
              <span>
                {t(lang, {
                  th: 'นำเข้า',
                  ja: '復元',
                  ko: '복원',
                  zh: '匯入',
                  vi: 'Nhập',
                  hi: 'आयात',
                  es: 'Importar',
                  en: 'Import',
                })}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleCopyExport()}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 disabled:opacity-40 transition-colors min-h-[34px]"
          >
            {copiedNotice ? (
              <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <Copy className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {copiedNotice
                ? t(lang, {
                    th: 'คัดลอกแล้ว',
                    ja: 'コピー済み',
                    ko: '복사됨',
                    zh: '已複製',
                    vi: 'Đã chép',
                    hi: 'कॉपी हुआ',
                    es: 'Copiado',
                    en: 'Copied',
                  })
                : t(lang, {
                    th: 'คัดลอก',
                    ja: 'コピー',
                    ko: '복사',
                    zh: '複製',
                    vi: 'Sao chép',
                    hi: 'कॉपी',
                    es: 'Copiar',
                    en: 'Copy',
                  })}
            </span>
          </button>
          {hasActiveFilters && (
            <span className="text-xs text-stone-500 dark:text-stone-400 font-mono-tabular px-1">
              {filtered.length}/{history.length}
            </span>
          )}
        </div>

        {confirmClearAll ? (
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setConfirmClearAll(false);
                onClearHistory();
              }}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-red-600 text-white hover:bg-red-700 min-h-[34px]"
            >
              {t(lang, {
                th: 'ยืนยันลบทั้งหมด',
                ja: 'すべて削除',
                ko: '모두 삭제 확인',
                zh: '確認清除',
                vi: 'Xác nhận xóa',
                hi: 'हटाने की पुष्टि',
                es: 'Confirmar',
                en: 'Confirm Clear',
              })}
            </button>
            <button
              type="button"
              onClick={() => setConfirmClearAll(false)}
              className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 min-h-[34px]"
            >
              {t(lang, {
                th: 'ยกเลิก',
                ja: '戻る',
                ko: '취소',
                zh: '取消',
                vi: 'Hủy',
                hi: 'रद्द करें',
                es: 'Cancelar',
                en: 'Cancel',
              })}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClearAll(true)}
            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-red-700 dark:hover:text-red-400 min-h-[34px]"
          >
            <Trash2 className="w-3.5 h-3.5 shrink-0" />
            <span>{copy.clearHistory}</span>
          </button>
        )}
      </div>

      {exportNotice && (
        <div
          role="status"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300"
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>{exportNotice}</span>
        </div>
      )}

      {/* Results List */}
      {filtered.length === 0 ? (
        <div className="py-8 text-center space-y-2">
          <p className="text-sm text-stone-500 dark:text-stone-400">
            {t(lang, {
              th: 'ไม่พบบันทึกที่ตรงกับคำค้นหรือตัวกรอง',
              ja: '条件に一致する記録が見つかりません。',
              ko: '검색어 또는 필터와 일치하는 기록이 없습니다.',
              zh: '找不到符合條件的紀錄。',
              vi: 'Không tìm thấy mục nào khớp bộ lọc.',
              hi: 'इस खोज या फ़िल्टर से कोई रिकॉर्ड नहीं मिला।',
              es: 'No hay lecturas que coincidan con tu filtro.',
              en: 'No saved readings match your search or filter.',
            })}
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setPortalFilter('all');
              setMoodFilter('all');
              setDeepOnly(false);
              setPinnedOnly(false);
            }}
            className="text-xs font-semibold text-[#1E3A8A] dark:text-[#E5C878] hover:underline underline-offset-4"
          >
            {t(lang, {
              th: 'ล้างตัวกรอง',
              ja: 'フィルターをリセット',
              ko: '필터 초기화',
              zh: '重設篩選條件',
              vi: 'Đặt lại bộ lọc',
              hi: 'फ़िल्टर साफ़ करें',
              es: 'Restablecer filtros',
              en: 'Reset filters',
            })}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((item) => {
            const entryMeta = metaMap[item.id];
            const isPinned = Boolean(entryMeta?.pinned);
            const savedNote = entryMeta?.note?.trim() || '';
            const savedMood = getMoodMeta(entryMeta?.mood);
            const isEditingThis = editingNoteId === item.id;
            const isPickingMood = moodPickerId === item.id;

            return (
              <article
                key={item.id}
                className={`p-3.5 sm:p-4 rounded-xl border space-y-2 transition-colors ${
                  isPinned
                    ? 'bg-[#FDF9F0] dark:bg-[#1E1A15] border-[#B88A3B]/55 dark:border-[#D4AF6A]/45'
                    : 'bg-white dark:bg-[#191816] border-stone-200 dark:border-stone-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2 text-xs text-stone-500 dark:text-stone-400">
                  <span className="inline-flex flex-wrap items-center gap-1.5 min-w-0">
                    <PortalVisualIcon portal={item.portal} className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-normal leading-snug">
                      {PORTALS[item.portal]?.shortTitle[lang] || item.portal} ·{' '}
                      {formatReadingDate(item.createdAt, lang)}
                    </span>
                    {isPinned && (
                      <Pin className="w-3 h-3 text-[#B88A3B] dark:text-[#E5C878] shrink-0 fill-current" />
                    )}
                    {item.isDeep && (
                      <span className="inline-flex items-center gap-0.5 text-[#8A6D3B] dark:text-[#E5C878] font-semibold shrink-0">
                        <Sparkles className="w-3 h-3" />
                      </span>
                    )}
                    {savedMood && (
                      <button
                        type="button"
                        onClick={() => setMoodPickerId(isPickingMood ? null : item.id)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-medium shrink-0 ${savedMood.chipClass}`}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: savedMood.dot }}
                          aria-hidden="true"
                        />
                        <span>{savedMood.label[lang]}</span>
                      </button>
                    )}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => togglePin(item.id)}
                      aria-label={isPinned ? 'Unpin reading' : 'Pin reading'}
                      title={
                        isPinned
                          ? t(lang, {
                              th: 'เลิกปักหมุด',
                              ja: 'ピン解除',
                              ko: '고정 해제',
                              zh: '取消置頂',
                              vi: 'Bỏ ghim',
                              hi: 'पिन हटाएँ',
                              es: 'Desfijar',
                              en: 'Unpin',
                            })
                          : t(lang, {
                              th: 'ปักหมุดรายการโปรด',
                              ja: 'ピン留め',
                              ko: '즐겨찾기 고정',
                              zh: '置頂收藏',
                              vi: 'Ghim yêu thích',
                              hi: 'पिन करें',
                              es: 'Fijar',
                              en: 'Pin favorite',
                            })
                      }
                      className={`p-1 rounded-md transition-colors ${
                        isPinned
                          ? 'text-[#B88A3B] dark:text-[#E5C878] hover:bg-[#D4AF6A]/15'
                          : 'text-stone-400 hover:text-[#B88A3B] dark:hover:text-[#E5C878]'
                      }`}
                    >
                      <Pin className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`} />
                    </button>

                    <button
                      type="button"
                      onClick={() => setMoodPickerId(isPickingMood ? null : item.id)}
                      aria-label={savedMood ? `Mood: ${savedMood.label[lang]}` : 'Tag mood'}
                      title={t(lang, {
                        th: 'แท็กความรู้สึก',
                        ja: '気分タグ',
                        ko: '감정 태그',
                        zh: '心情標籤',
                        vi: 'Gắn tâm trạng',
                        hi: 'भाव टैग',
                        es: 'Etiqueta de ánimo',
                        en: 'Mood tag',
                      })}
                      className={`p-1 rounded-md transition-colors ${
                        savedMood || isPickingMood
                          ? 'bg-[#D4AF6A]/15'
                          : 'text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800'
                      }`}
                    >
                      <span
                        className="block w-3 h-3 rounded-full border border-black/15 dark:border-white/25"
                        style={{ backgroundColor: savedMood ? savedMood.dot : 'transparent' }}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        isEditingThis ? setEditingNoteId(null) : startEditNote(item.id)
                      }
                      aria-label={savedNote ? 'Edit personal note' : 'Add personal note'}
                      title={t(lang, {
                        th: 'บันทึกส่วนตัว',
                        ja: 'メモを追加',
                        ko: '개인 메모',
                        zh: '個人筆記',
                        vi: 'Ghi chú cá nhân',
                        hi: 'व्यक्तिगत टिप्पणी',
                        es: 'Nota personal',
                        en: 'Personal note',
                      })}
                      className={`p-1 rounded-md transition-colors ${
                        savedNote || isEditingThis
                          ? 'text-[#1E3A8A] dark:text-[#E5C878] bg-[#D4AF6A]/12'
                          : 'text-stone-400 hover:text-stone-700 dark:hover:text-stone-200'
                      }`}
                    >
                      <NotebookPen className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteOne(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="p-1 rounded-md text-stone-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="font-display text-base sm:text-lg font-semibold text-stone-900 dark:text-stone-100 leading-snug whitespace-normal">
                  {item.title}
                </h3>
                <div className="flow-root">
                  <InlinePlayButton
                    text={[item.title, item.summary, item.hint].filter(Boolean).join('. ')}
                    matchProbe={item.summary}
                    lang={lang}
                  />
                  <p className="text-[13px] sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed whitespace-normal">
                    {item.summary}
                  </p>
                </div>
                {item.hint && (
                  <p className="text-xs text-stone-500 dark:text-stone-400 italic leading-snug whitespace-normal">
                    {item.hint}
                  </p>
                )}
                {item.numbers && item.numbers.length > 0 && (
                  <div className="font-mono-tabular text-xs font-medium text-[#1E3A8A] dark:text-[#E5C878] pt-0.5">
                    {item.numbers.join(' · ')}
                  </div>
                )}

                {isPickingMood && (
                  <div className="pt-2 border-t border-stone-200 dark:border-stone-800 flex flex-wrap items-center gap-1.5">
                    {JOURNAL_MOODS.map((m) => {
                      const active = entryMeta?.mood === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => toggleMood(item.id, m.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors min-h-[30px] ${
                            active
                              ? m.chipClass
                              : 'border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800'
                          }`}
                        >
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: m.dot }}
                            aria-hidden="true"
                          />
                          <span>{m.label[lang]}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {isEditingThis ? (
                  <div className="pt-2 space-y-2 border-t border-stone-200 dark:border-stone-800">
                    <textarea
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      rows={2}
                      placeholder={t(lang, {
                        th: 'จดความรู้สึกหรือสิ่งที่เกิดขึ้นจริงภายหลัง...',
                        ja: '感じたことや後日の気づきを記録...',
                        ko: '느낀 점이나 나중에 일어난 일을 기록하세요...',
                        zh: '寫下當下的心情或後來的應驗紀錄...',
                        vi: 'Ghi lại cảm nhận hoặc điều xảy ra sau đó...',
                        hi: 'अपनी भावना या बाद का अनुभव लिखें...',
                        es: 'Escribe tu reflexión o lo que ocurrió después...',
                        en: 'Write a personal reflection or what unfolded later...',
                      })}
                      className="w-full px-3 py-2 text-xs sm:text-sm rounded-lg bg-[#F7F4EE] dark:bg-[#131210] border border-stone-300 dark:border-stone-700 text-stone-900 dark:text-stone-100 focus:outline-none focus:border-[#B88A3B] dark:focus:border-[#E5C878]"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveNote(item.id)}
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1E3A8A] text-white dark:bg-[#C6A052] dark:text-[#121110] min-h-[32px]"
                      >
                        {t(lang, {
                          th: 'บันทึกโน้ต',
                          ja: '保存',
                          ko: '저장',
                          zh: '儲存筆記',
                          vi: 'Lưu ghi chú',
                          hi: 'सहेजें',
                          es: 'Guardar',
                          en: 'Save Note',
                        })}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingNoteId(null);
                          setNoteDraft('');
                        }}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 text-stone-600 dark:text-stone-300 min-h-[32px]"
                      >
                        {t(lang, {
                          th: 'ยกเลิก',
                          ja: 'キャンセル',
                          ko: '취소',
                          zh: '取消',
                          vi: 'Hủy',
                          hi: 'रद्द करें',
                          es: 'Cancelar',
                          en: 'Cancel',
                        })}
                      </button>
                    </div>
                  </div>
                ) : savedNote ? (
                  <button
                    type="button"
                    onClick={() => startEditNote(item.id)}
                    className="w-full text-left mt-1 px-3 py-2 rounded-lg bg-[#F7F4EE] dark:bg-[#141311] border border-[#B88A3B]/25 text-xs text-stone-700 dark:text-stone-300 hover:border-[#B88A3B]/55 transition-colors flex items-start gap-2"
                  >
                    <NotebookPen className="w-3.5 h-3.5 text-[#8A6D3B] dark:text-[#E5C878] shrink-0 mt-0.5" />
                    <span className="leading-relaxed whitespace-pre-wrap">{savedNote}</span>
                  </button>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
