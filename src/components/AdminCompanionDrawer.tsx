import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Compass,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FileCheck2,
  Library,
  Loader2,
  Play,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Sliders,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  ALL_BEHAVIOR_STATES,
  ALL_PERSONALITIES,
  AnimalBehaviorState,
  AnimalCompanionRecord,
  AnimalPersonality,
  AnimalSpecies,
  AnimalViewerMetrics,
  CompanionAnchorPosition,
  DiscoverySearchResult,
  GlobalCompanionSettings,
  RenderQuality,
  SPECIES_FALLBACK_PORTRAITS,
  SoundProfile,
} from '../types/animalCompanion';
import { autoSuggestAnimationMap, PERSONALITY_PROFILES } from '../lib/animalBehaviorEngine';
import {
  deleteCompanionRecord,
  discoverOpenAnimalModels,
  importModelUrlToServer,
  saveCompanionRecord,
  saveGlobalCompanionSettings,
  ServerGlbUploadResult,
  uploadGlbFileToServer,
} from '../lib/animalFirestore';
import { AnimalViewer } from './AnimalViewer';

interface AdminCompanionDrawerProps {
  open: boolean;
  onClose: () => void;
  companions: AnimalCompanionRecord[];
  globalSettings: GlobalCompanionSettings;
  onSelectActiveLocal: (companionId: string) => void;
}

type AdminTab = 'library' | 'discover' | 'upload' | 'inspector';

function formatBytes(bytes: number): string {
  if (!bytes) return 'External';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const AdminCompanionDrawer: React.FC<AdminCompanionDrawerProps> = ({
  open,
  onClose,
  companions,
  globalSettings,
  onSelectActiveLocal,
}) => {
  const [tab, setTab] = useState<AdminTab>('library');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  // Global Settings draft
  const [settingsDraft, setSettingsDraft] = useState<GlobalCompanionSettings>(globalSettings);
  useEffect(() => {
    setSettingsDraft(globalSettings);
  }, [globalSettings]);

  // Discovery Tab state
  const [searchQuery, setSearchQuery] = useState('');
  const [speciesFilter, setSpeciesFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [animatedOnly, setAnimatedOnly] = useState(true);
  const [discoverBusy, setDiscoverBusy] = useState(false);
  const [discoverResults, setDiscoverResults] = useState<DiscoverySearchResult[]>([]);
  const [discoverLoadedOnce, setDiscoverLoadedOnce] = useState(false);

  // Upload & Import Tab state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importUrlInput, setImportUrlInput] = useState('');
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadedAsset, setUploadedAsset] = useState<ServerGlbUploadResult | null>(null);
  const [uploadForm, setUploadForm] = useState({
    name: '',
    species: 'dog' as AnimalSpecies,
    description: '',
    qualityTier: 'photorealistic' as 'photorealistic' | 'verified-open-rig',
    personality: 'friendly' as AnimalPersonality,
    licenseType: 'CC-BY 4.0',
    author: '',
    sourcePlatform: 'Direct Upload',
    sourceUrl: '',
    attributionText: '',
    commercialAllowed: true,
    published: true,
  });

  // Inspector Tab state
  const [inspectedDraft, setInspectedDraft] = useState<AnimalCompanionRecord | null>(null);
  const [forcedState, setForcedState] = useState<AnimalBehaviorState | null>(null);
  const [previewQuality, setPreviewQuality] = useState<RenderQuality>('auto');
  const [viewerMetrics, setViewerMetrics] = useState<AnimalViewerMetrics | null>(null);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Auto-run initial discovery when user visits Discover tab
  useEffect(() => {
    if (open && tab === 'discover' && !discoverLoadedOnce) {
      setDiscoverLoadedOnce(true);
      void runDiscovery();
    }
  }, [open, tab, discoverLoadedOnce]);

  // Ensure Inspector always has a record selected
  useEffect(() => {
    if (open && tab === 'inspector' && !inspectedDraft && companions.length > 0) {
      const active =
        companions.find((c) => c.id === globalSettings.activeCompanionId) || companions[0];
      setInspectedDraft({ ...active });
    }
  }, [open, tab, inspectedDraft, companions, globalSettings.activeCompanionId]);

  const showToast = (kind: 'ok' | 'err', text: string) => {
    setBanner({ kind, text });
  };

  const runDiscovery = async () => {
    setDiscoverBusy(true);
    setBanner(null);
    try {
      const data = await discoverOpenAnimalModels({
        q: searchQuery.trim(),
        species: speciesFilter,
        source: sourceFilter,
        animatedOnly,
      });
      setDiscoverResults(data.items || []);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Discovery search failed.');
    } finally {
      setDiscoverBusy(false);
    }
  };

  const handleSaveGlobalSettings = async () => {
    setBusyId('global-settings');
    setBanner(null);
    try {
      await saveGlobalCompanionSettings(settingsDraft);
      onSelectActiveLocal(settingsDraft.activeCompanionId);
      showToast('ok', 'Site-wide companion defaults saved to Firestore.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Could not save global settings.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSetActiveCompanion = async (record: AnimalCompanionRecord) => {
    setBusyId(`activate-${record.id}`);
    setBanner(null);
    try {
      if (!record.published) {
        await saveCompanionRecord({ ...record, published: true });
      }
      const nextSettings: GlobalCompanionSettings = {
        ...settingsDraft,
        activeCompanionId: record.id,
      };
      setSettingsDraft(nextSettings);
      await saveGlobalCompanionSettings(nextSettings);
      onSelectActiveLocal(record.id);
      showToast('ok', `"${record.name}" is now the active site companion.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to activate companion.');
    } finally {
      setBusyId(null);
    }
  };

  const handleTogglePublished = async (record: AnimalCompanionRecord) => {
    setBusyId(`pub-${record.id}`);
    setBanner(null);
    try {
      await saveCompanionRecord({ ...record, published: !record.published });
      showToast('ok', `"${record.name}" is now ${!record.published ? 'published' : 'hidden'}.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to update visibility.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteCompanion = async (record: AnimalCompanionRecord) => {
    if (record.isBuiltinStarter) {
      await handleTogglePublished({ ...record, published: true });
      return;
    }
    setBusyId(`del-${record.id}`);
    setBanner(null);
    try {
      await deleteCompanionRecord(record);
      if (inspectedDraft?.id === record.id) {
        setInspectedDraft(null);
      }
      showToast('ok', `Deleted "${record.name}" and cleaned up stored model asset.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to delete companion.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDirectImportDiscovered = async (item: DiscoverySearchResult) => {
    if (!item.downloadUrl) {
      // Sketchfab ToS-compliant workflow: pre-fill Upload tab with license & attribution
      setUploadForm({
        name: item.name.slice(0, 80),
        species: item.species,
        description: item.description.slice(0, 300),
        qualityTier: item.qualityTier,
        personality: item.species === 'cat' ? 'calm' : item.species === 'bird' ? 'curious' : 'friendly',
        licenseType: item.licenseType,
        author: item.author,
        sourcePlatform: item.sourcePlatform,
        sourceUrl: item.sourceUrl,
        attributionText: item.attributionText,
        commercialAllowed: item.commercialAllowed,
        published: true,
      });
      setTab('upload');
      showToast(
        'ok',
        `License & attribution pre-filled for "${item.name}". Download the .glb from Sketchfab and drop it below.`
      );
      return;
    }

    setBusyId(`import-${item.id}`);
    setBanner(null);
    try {
      const imported = await importModelUrlToServer(item.downloadUrl);
      const clips = imported.metadata.availableClips;
      const newId = `comp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const record: AnimalCompanionRecord = {
        id: newId,
        name: item.name.slice(0, 80),
        species: item.species,
        description: item.description.slice(0, 320),
        published: true,
        qualityTier: item.qualityTier,
        modelUrl: imported.modelUrl,
        localFileName: imported.fileName,
        thumbnailUrl: item.thumbnailUrl || SPECIES_FALLBACK_PORTRAITS[item.species],
        fileFormat: 'glb',
        fileSizeBytes: imported.metadata.fileSizeBytes,
        triangleCount: imported.metadata.triangleCount || item.triangleCount,
        boneCount: imported.metadata.boneCount,
        availableClips: clips,
        animationMap: autoSuggestAnimationMap(clips),
        personality: item.species === 'cat' ? 'calm' : item.species === 'bird' ? 'curious' : 'friendly',
        behaviorConfig: {
          scale: 1.0,
          yOffset: item.species === 'bird' ? 0.2 : 0,
          rotationY: 0.35,
          gazeStrength: 0.72,
          blinkRate: 0.22,
          breathingIntensity: 1.0,
          soundProfile:
            item.species === 'cat' ? 'cat' : item.species === 'bird' ? 'bird' : 'dog',
        },
        license: {
          licenseType: item.licenseType,
          author: item.author,
          sourcePlatform: item.sourcePlatform,
          sourceUrl: item.sourceUrl,
          attributionText: item.attributionText,
          commercialAllowed: item.commercialAllowed,
          verifiedAt: new Date().toISOString(),
        },
      };

      await saveCompanionRecord(record);
      setInspectedDraft(record);
      setTab('inspector');
      showToast(
        'ok',
        `Imported "${record.name}" (${clips.length} clips, ${formatBytes(record.fileSizeBytes)}) and saved to Firestore.`
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Model import failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.glb')) {
      showToast('err', 'Please select a binary .glb (glTF 2.0) model file.');
      return;
    }
    setUploadBusy(true);
    setBanner(null);
    try {
      const result = await uploadGlbFileToServer(file);
      setUploadedAsset(result);
      const cleanName = file.name.replace(/\.glb$/i, '').replace(/[_-]+/g, ' ').trim();
      setUploadForm((prev) => ({
        ...prev,
        name: prev.name || cleanName.slice(0, 80),
        attributionText:
          prev.attributionText || `${cleanName} 3D model (${prev.licenseType || 'Licensed Asset'})`,
      }));
      showToast(
        'ok',
        `Validated GLB (${result.metadata.availableClips.length} clips, ${result.metadata.triangleCount.toLocaleString()} tris). Complete license details and save.`
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Upload validation failed.');
    } finally {
      setUploadBusy(false);
    }
  };

  const handleUrlImportInUploadTab = async () => {
    if (!importUrlInput.trim()) return;
    setUploadBusy(true);
    setBanner(null);
    try {
      const result = await importModelUrlToServer(importUrlInput.trim());
      setUploadedAsset(result);
      setUploadForm((prev) => ({
        ...prev,
        sourceUrl: prev.sourceUrl || importUrlInput.trim(),
        sourcePlatform: prev.sourcePlatform === 'Direct Upload' ? 'Open CDN URL' : prev.sourcePlatform,
      }));
      showToast(
        'ok',
        `Imported & validated GLB (${result.metadata.availableClips.length} clips). Complete details and save.`
      );
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Remote import failed.');
    } finally {
      setUploadBusy(false);
    }
  };

  const handleCreateUploadedCompanion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedAsset) {
      showToast('err', 'Upload a .glb file or import a verified URL first.');
      return;
    }
    if (!uploadForm.name.trim() || !uploadForm.licenseType.trim() || !uploadForm.author.trim()) {
      showToast('err', 'Name, License Type, and Author are required for license compliance.');
      return;
    }

    setBusyId('create-upload');
    setBanner(null);
    try {
      const clips = uploadedAsset.metadata.availableClips;
      const newRecord: AnimalCompanionRecord = {
        id: `comp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name: uploadForm.name.trim().slice(0, 80),
        species: uploadForm.species,
        description:
          uploadForm.description.trim() ||
          `Custom verified ${uploadForm.species} companion (${uploadForm.licenseType}).`,
        published: uploadForm.published,
        qualityTier: uploadForm.qualityTier,
        modelUrl: uploadedAsset.modelUrl,
        localFileName: uploadedAsset.fileName,
        thumbnailUrl: SPECIES_FALLBACK_PORTRAITS[uploadForm.species],
        fileFormat: 'glb',
        fileSizeBytes: uploadedAsset.metadata.fileSizeBytes,
        triangleCount: uploadedAsset.metadata.triangleCount,
        boneCount: uploadedAsset.metadata.boneCount,
        availableClips: clips,
        animationMap: autoSuggestAnimationMap(clips),
        personality: uploadForm.personality,
        behaviorConfig: {
          scale: 1.0,
          yOffset: uploadForm.species === 'bird' ? 0.18 : 0,
          rotationY: 0.35,
          gazeStrength: 0.75,
          blinkRate: 0.22,
          breathingIntensity: 1.0,
          soundProfile:
            uploadForm.species === 'cat'
              ? 'cat'
              : uploadForm.species === 'bird'
                ? 'bird'
                : 'dog',
        },
        license: {
          licenseType: uploadForm.licenseType.trim(),
          author: uploadForm.author.trim(),
          sourcePlatform: uploadForm.sourcePlatform.trim() || 'Direct Upload',
          sourceUrl: uploadForm.sourceUrl.trim(),
          attributionText:
            uploadForm.attributionText.trim() ||
            `"${uploadForm.name.trim()}" by ${uploadForm.author.trim()} (${uploadForm.licenseType.trim()})`,
          commercialAllowed: uploadForm.commercialAllowed,
          verifiedAt: new Date().toISOString(),
        },
      };

      await saveCompanionRecord(newRecord);
      setUploadedAsset(null);
      setImportUrlInput('');
      setInspectedDraft(newRecord);
      setTab('inspector');
      showToast('ok', `Saved "${newRecord.name}" to Firestore. Tune animations or activate it below.`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save companion.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveInspected = async () => {
    if (!inspectedDraft) return;
    setBusyId('save-inspected');
    setBanner(null);
    try {
      await saveCompanionRecord(inspectedDraft);
      showToast('ok', `Saved configuration for "${inspectedDraft.name}".`);
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Failed to save companion changes.');
    } finally {
      setBusyId(null);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Admin Animal Companion Studio"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl h-full bg-[#FBF9F5] dark:bg-[#141312] text-stone-900 dark:text-stone-100 border-l border-stone-200 dark:border-stone-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-teal-800 dark:text-teal-300 font-medium">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Admin Companion Studio</span>
            </div>
            <h2 className="text-lg font-display font-semibold tracking-tight whitespace-normal leading-snug">
              Virtual Animal Companion Manager
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Companion Studio"
            className="w-10 h-10 rounded-lg border border-stone-200 dark:border-stone-800 flex items-center justify-center text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Single-Line Segmented Navigation */}
        <div className="px-6 py-2.5 border-b border-stone-200/80 dark:border-stone-800/80 bg-[#F4F0E8]/70 dark:bg-[#1A1817] flex items-center gap-1.5 overflow-x-auto shrink-0">
          {(
            [
              { id: 'library', label: 'Library & Defaults', Icon: Library },
              { id: 'discover', label: 'Discover Models', Icon: Compass },
              { id: 'upload', label: 'Upload / Import .GLB', Icon: Upload },
              { id: 'inspector', label: 'Studio Inspector', Icon: Sliders },
            ] as const
          ).map(({ id, label, Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                  active
                    ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                    : 'text-stone-600 dark:text-stone-300 hover:bg-white/75 dark:hover:bg-stone-800'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback Banner */}
        {banner && (
          <div
            className={`mx-6 mt-4 px-4 py-2.5 rounded-lg text-xs flex items-center justify-between gap-3 border ${
              banner.kind === 'ok'
                ? 'bg-teal-50/80 dark:bg-teal-950/40 border-teal-200 dark:border-teal-800 text-teal-900 dark:text-teal-200'
                : 'bg-rose-50/80 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-200'
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              aria-label="Dismiss notice"
              className="p-1 opacity-70 hover:opacity-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Drawer Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* TAB 1: LIBRARY & GLOBAL SITE DEFAULTS */}
          {tab === 'library' && (
            <div className="space-y-8">
              {/* Global Site Settings */}
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold">Global Visitor Defaults</h3>
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      Changes apply live to all visitors via Firestore with zero code edits.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === 'global-settings'}
                    onClick={() => void handleSaveGlobalSettings()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#0F766E] text-white hover:bg-[#0D5E58] dark:bg-[#2DD4BF] dark:text-[#0F171A] transition-colors whitespace-nowrap min-h-[38px]"
                  >
                    {busyId === 'global-settings' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>Save Defaults</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                  <label className="space-y-1 text-xs">
                    <span className="text-stone-600 dark:text-stone-400">Default Position</span>
                    <select
                      value={settingsDraft.defaultPosition}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          defaultPosition: e.target.value as CompanionAnchorPosition,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A] text-xs"
                    >
                      <option value="bottom-right">Bottom Right</option>
                      <option value="bottom-left">Bottom Left</option>
                      <option value="reading-anchor">Reading Card Anchor</option>
                    </select>
                  </label>

                  <label className="space-y-1 text-xs">
                    <span className="text-stone-600 dark:text-stone-400">Rendering Quality</span>
                    <select
                      value={settingsDraft.defaultQuality}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          defaultQuality: e.target.value as RenderQuality,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A] text-xs"
                    >
                      <option value="auto">Auto Adaptive</option>
                      <option value="high">High (2x DPR + Shadows)</option>
                      <option value="medium">Medium (1.5x DPR)</option>
                      <option value="low">Low (Mobile Saver)</option>
                    </select>
                  </label>

                  <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-800 text-xs cursor-pointer self-end min-h-[38px]">
                    <input
                      type="checkbox"
                      checked={settingsDraft.enabledByDefault}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({ ...s, enabledByDefault: e.target.checked }))
                      }
                      className="accent-teal-700"
                    />
                    <span>Visible by Default</span>
                  </label>

                  <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-stone-200 dark:border-stone-800 text-xs cursor-pointer self-end min-h-[38px]">
                    <input
                      type="checkbox"
                      checked={settingsDraft.soundEnabledByDefault}
                      onChange={(e) =>
                        setSettingsDraft((s) => ({
                          ...s,
                          soundEnabledByDefault: e.target.checked,
                        }))
                      }
                      className="accent-teal-700"
                    />
                    <span>Sound Enabled Default</span>
                  </label>
                </div>
              </section>

              <hr className="border-stone-200 dark:border-stone-800" />

              {/* Companion Library */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">
                    Animal Library ({companions.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => setTab('discover')}
                    className="text-xs font-medium text-teal-800 dark:text-teal-300 hover:underline"
                  >
                    + Discover or Upload New Animal
                  </button>
                </div>

                <div className="divide-y divide-stone-200 dark:divide-stone-800 border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden bg-white/70 dark:bg-[#1A1817]">
                  {companions.map((item) => {
                    const isActive = globalSettings.activeCompanionId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={item.thumbnailUrl || SPECIES_FALLBACK_PORTRAITS[item.species]}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="w-14 h-14 rounded-xl object-cover border border-stone-200 dark:border-stone-700 shrink-0"
                          />
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold whitespace-normal leading-snug">{item.name}</span>
                              {isActive && (
                                <span className="text-[11px] font-medium text-teal-800 dark:text-teal-300">
                                  · Active Live
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-stone-500 dark:text-stone-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 font-mono-tabular">
                              <span className="capitalize">{item.species}</span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">{item.personality}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.availableClips.length} clips</span>
                              <span aria-hidden="true">·</span>
                              <span>{formatBytes(item.fileSizeBytes)}</span>
                              <span aria-hidden="true">·</span>
                              <span>{item.license.licenseType}</span>
                            </div>
                            <div className="text-[11px] text-stone-500 dark:text-stone-400 whitespace-normal leading-snug">
                              {item.published ? 'Published to visitors' : 'Draft (hidden)'} ·{' '}
                              {item.qualityTier === 'photorealistic'
                                ? 'Photorealistic Asset'
                                : 'Verified Open Rig'}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 flex-wrap">
                          <button
                            type="button"
                            disabled={busyId === `activate-${item.id}`}
                            onClick={() => void handleSetActiveCompanion(item)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap min-h-[36px] ${
                              isActive
                                ? 'bg-teal-700/15 dark:bg-teal-400/20 text-teal-900 dark:text-teal-200'
                                : 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 hover:opacity-90'
                            }`}
                          >
                            {isActive ? 'Active' : 'Set Active'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setInspectedDraft({ ...item });
                              setForcedState(null);
                              setTab('inspector');
                            }}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors whitespace-nowrap min-h-[36px]"
                          >
                            Inspect
                          </button>

                          <button
                            type="button"
                            disabled={busyId === `pub-${item.id}`}
                            onClick={() => void handleTogglePublished(item)}
                            title={item.published ? 'Unpublish' : 'Publish'}
                            className="p-2 rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
                          >
                            {item.published ? (
                              <Eye className="w-3.5 h-3.5" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 opacity-60" />
                            )}
                          </button>

                          {!item.isBuiltinStarter && (
                            <button
                              type="button"
                              disabled={busyId === `del-${item.id}`}
                              onClick={() => void handleDeleteCompanion(item)}
                              title="Delete companion & asset"
                              className="p-2 rounded-lg border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: AUTOMATED ASSET DISCOVERY */}
          {tab === 'discover' && (
            <div className="space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runDiscovery();
                }}
                className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end"
              >
                <label className="sm:col-span-5 space-y-1 text-xs">
                  <span className="text-stone-600 dark:text-stone-400">Search Open 3D Libraries</span>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="e.g. golden retriever, cat, owl, husky..."
                      className="w-full pl-8 pr-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A] text-xs"
                    />
                  </div>
                </label>

                <label className="sm:col-span-2 space-y-1 text-xs">
                  <span className="text-stone-600 dark:text-stone-400">Species</span>
                  <select
                    value={speciesFilter}
                    onChange={(e) => setSpeciesFilter(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A] text-xs"
                  >
                    <option value="all">All</option>
                    <option value="dog">Dog</option>
                    <option value="cat">Cat</option>
                    <option value="bird">Bird</option>
                    <option value="fox">Fox</option>
                  </select>
                </label>

                <label className="sm:col-span-3 space-y-1 text-xs">
                  <span className="text-stone-600 dark:text-stone-400">Source</span>
                  <select
                    value={sourceFilter}
                    onChange={(e) => setSourceFilter(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A] text-xs"
                  >
                    <option value="all">All Open APIs</option>
                    <option value="open">Direct Open GLB (CC0/MIT)</option>
                    <option value="sketchfab">Sketchfab Public CC API</option>
                  </select>
                </label>

                <button
                  type="submit"
                  disabled={discoverBusy}
                  className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg bg-[#0F766E] text-white hover:bg-[#0D5E58] dark:bg-[#2DD4BF] dark:text-[#0F171A] min-h-[38px]"
                >
                  {discoverBusy ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Search className="w-3.5 h-3.5" />
                  )}
                  <span>Search</span>
                </button>
              </form>

              <div className="flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={animatedOnly}
                    onChange={(e) => setAnimatedOnly(e.target.checked)}
                    className="accent-teal-700"
                  />
                  <span>Animated rigs only (recommended for lifelike companions)</span>
                </label>
                <span className="font-mono-tabular">{discoverResults.length} models found</span>
              </div>

              {discoverBusy ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-stone-500">
                  <Loader2 className="w-5 h-5 animate-spin text-teal-600" />
                  <span>Querying verified open-license 3D repositories...</span>
                </div>
              ) : discoverResults.length === 0 ? (
                <div className="py-10 text-center text-xs text-stone-500 border border-dashed border-stone-300 dark:border-stone-700 rounded-xl">
                  No matching open-license models found. Try broadening your query or upload a verified .glb directly.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {discoverResults.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/75 dark:bg-[#1A1817] flex flex-col justify-between gap-3"
                    >
                      <div className="flex gap-3">
                        <img
                          src={item.thumbnailUrl}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-20 h-20 rounded-lg object-cover border border-stone-200 dark:border-stone-700 shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="text-sm font-semibold leading-snug line-clamp-1">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-stone-500 dark:text-stone-400 font-mono-tabular">
                            {item.sourcePlatform} · {item.licenseType}
                          </div>
                          <div className="text-[11px] text-stone-500 dark:text-stone-400 font-mono-tabular">
                            {item.triangleCount > 0
                              ? `${item.triangleCount.toLocaleString()} tris`
                              : 'glTF 2.0'}{' '}
                            · {item.animationCount} animations ·{' '}
                            {item.commercialAllowed ? 'Commercial OK' : 'Non-Commercial'}
                          </div>
                          <p className="text-xs text-stone-600 dark:text-stone-300 line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-stone-200/70 dark:border-stone-800">
                        <a
                          href={item.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-stone-600 dark:text-stone-300 hover:text-teal-700 dark:hover:text-teal-300"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Source & License</span>
                        </a>

                        <button
                          type="button"
                          disabled={busyId === `import-${item.id}`}
                          onClick={() => void handleDirectImportDiscovered(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 hover:opacity-90 whitespace-nowrap min-h-[34px]"
                        >
                          {busyId === `import-${item.id}` ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {item.directImportable ? 'Validate & Import' : 'Use License & Upload'}
                          </span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: DIRECT .GLB UPLOAD & VERIFIED URL IMPORT */}
          {tab === 'upload' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* File Upload Dropzone */}
                <div className="p-5 rounded-xl border border-dashed border-stone-300 dark:border-stone-700 bg-white/60 dark:bg-[#1A1817] space-y-3">
                  <div className="text-xs font-semibold">1. Upload Local .GLB Model</div>
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                    Binary glTF 2.0 (.glb, max 25 MB). Server validates binary headers and extracts
                    real animation clips, bones, and polygon counts automatically.
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".glb,model/gltf-binary"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleFileUpload(f);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    disabled={uploadBusy}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 hover:opacity-90 min-h-[38px]"
                  >
                    {uploadBusy ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>Select .GLB File</span>
                  </button>
                </div>

                {/* Allowlisted HTTPS URL Import */}
                <div className="p-5 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-[#1A1817] space-y-3">
                  <div className="text-xs font-semibold">Or Import Verified Open-License URL</div>
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                    Imports and caches a `.glb` from allowlisted HTTPS repositories (jsDelivr,
                    GitHub Raw, Poly Pizza).
                  </p>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={importUrlInput}
                      onChange={(e) => setImportUrlInput(e.target.value)}
                      placeholder="https://cdn.jsdelivr.net/gh/.../Animal.glb"
                      className="flex-1 px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A] text-xs"
                    />
                    <button
                      type="button"
                      disabled={uploadBusy || !importUrlInput.trim()}
                      onClick={() => void handleUrlImportInUploadTab()}
                      className="px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 whitespace-nowrap"
                    >
                      Import
                    </button>
                  </div>
                </div>
              </div>

              {/* Validated Asset Preview & Metadata Extraction Summary */}
              {uploadedAsset && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 p-4 rounded-xl border border-teal-200 dark:border-teal-900/70 bg-teal-50/40 dark:bg-teal-950/20">
                  <div className="md:col-span-5 h-56 rounded-lg overflow-hidden bg-[#EFECE5] dark:bg-[#121110] border border-stone-200 dark:border-stone-800">
                    <AnimalViewer
                      modelUrl={uploadedAsset.modelUrl}
                      fallbackImageUrl={SPECIES_FALLBACK_PORTRAITS[uploadForm.species]}
                      interactiveOrbit={true}
                      transparentBackground={false}
                      lazy={false}
                    />
                  </div>
                  <div className="md:col-span-7 space-y-2 text-xs">
                    <div className="inline-flex items-center gap-1.5 font-semibold text-teal-800 dark:text-teal-300">
                      <FileCheck2 className="w-4 h-4" />
                      <span>GLB Binary Validated & Cached</span>
                    </div>
                    <div className="font-mono-tabular text-stone-600 dark:text-stone-300">
                      {formatBytes(uploadedAsset.metadata.fileSizeBytes)} ·{' '}
                      {uploadedAsset.metadata.triangleCount.toLocaleString()} tris ·{' '}
                      {uploadedAsset.metadata.boneCount} bones ·{' '}
                      {uploadedAsset.metadata.availableClips.length} animation clips
                    </div>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400">
                      Extensions:{' '}
                      {uploadedAsset.metadata.hasDraco ? 'Draco Compressed' : 'Standard Mesh'} ·{' '}
                      {uploadedAsset.metadata.hasKtx2 ? 'KTX2 Textures' : 'Standard Textures'}
                    </div>
                    {uploadedAsset.metadata.availableClips.length > 0 && (
                      <div className="pt-1">
                        <div className="text-[11px] font-medium text-stone-600 dark:text-stone-400 mb-1">
                          Detected Clips:
                        </div>
                        <div className="text-[11px] font-mono-tabular text-stone-700 dark:text-stone-200 leading-relaxed">
                          {uploadedAsset.metadata.availableClips.join(' · ')}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Required License & Companion Metadata Form */}
              <form onSubmit={handleCreateUploadedCompanion} className="space-y-4">
                <h3 className="text-sm font-semibold">2. Companion Details & License Record</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                  <label className="space-y-1">
                    <span className="text-stone-600 dark:text-stone-400">Companion Name *</span>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={uploadForm.name}
                      onChange={(e) => setUploadForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="e.g. Photorealistic Golden Retriever"
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A]"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-stone-600 dark:text-stone-400">Species</span>
                    <select
                      value={uploadForm.species}
                      onChange={(e) =>
                        setUploadForm((f) => ({ ...f, species: e.target.value as AnimalSpecies }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A]"
                    >
                      <option value="dog">Dog</option>
                      <option value="cat">Cat</option>
                      <option value="bird">Bird</option>
                      <option value="fox">Fox</option>
                      <option value="other">Other</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-stone-600 dark:text-stone-400">Visual Fidelity Tier</span>
                    <select
                      value={uploadForm.qualityTier}
                      onChange={(e) =>
                        setUploadForm((f) => ({
                          ...f,
                          qualityTier: e.target.value as 'photorealistic' | 'verified-open-rig',
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A]"
                    >
                      <option value="photorealistic">Photorealistic PBR Asset</option>
                      <option value="verified-open-rig">Verified Open Rig</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-stone-600 dark:text-stone-400">Default Personality</span>
                    <select
                      value={uploadForm.personality}
                      onChange={(e) =>
                        setUploadForm((f) => ({
                          ...f,
                          personality: e.target.value as AnimalPersonality,
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A]"
                    >
                      {ALL_PERSONALITIES.map((p) => (
                        <option key={p} value={p}>
                          {PERSONALITY_PROFILES[p].label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-stone-600 dark:text-stone-400">License Type *</span>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={uploadForm.licenseType}
                      onChange={(e) => setUploadForm((f) => ({ ...f, licenseType: e.target.value }))}
                      placeholder="CC0 1.0, CC-BY 4.0, MIT, Custom Commercial..."
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A]"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="text-stone-600 dark:text-stone-400">Creator / Author *</span>
                    <input
                      type="text"
                      required
                      maxLength={100}
                      value={uploadForm.author}
                      onChange={(e) => setUploadForm((f) => ({ ...f, author: e.target.value }))}
                      placeholder="Original 3D artist or studio name"
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A]"
                    />
                  </label>

                  <label className="space-y-1 sm:col-span-2">
                    <span className="text-stone-600 dark:text-stone-400">Source URL</span>
                    <input
                      type="url"
                      maxLength={400}
                      value={uploadForm.sourceUrl}
                      onChange={(e) => setUploadForm((f) => ({ ...f, sourceUrl: e.target.value }))}
                      placeholder="https://sketchfab.com/3d-models/..."
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A]"
                    />
                  </label>

                  <label className="space-y-1 sm:col-span-2">
                    <span className="text-stone-600 dark:text-stone-400">Attribution Text</span>
                    <input
                      type="text"
                      maxLength={240}
                      value={uploadForm.attributionText}
                      onChange={(e) =>
                        setUploadForm((f) => ({ ...f, attributionText: e.target.value }))
                      }
                      placeholder="Required credit line for CC-BY or source audit"
                      className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <div className="flex items-center gap-4 text-xs">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={uploadForm.commercialAllowed}
                        onChange={(e) =>
                          setUploadForm((f) => ({ ...f, commercialAllowed: e.target.checked }))
                        }
                        className="accent-teal-700"
                      />
                      <span>Commercial Use Permitted</span>
                    </label>
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={uploadForm.published}
                        onChange={(e) =>
                          setUploadForm((f) => ({ ...f, published: e.target.checked }))
                        }
                        className="accent-teal-700"
                      />
                      <span>Publish Immediately</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={!uploadedAsset || busyId === 'create-upload'}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium rounded-lg bg-[#0F766E] text-white hover:bg-[#0D5E58] disabled:opacity-45 dark:bg-[#2DD4BF] dark:text-[#0F171A] min-h-[40px]"
                  >
                    {busyId === 'create-upload' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                    <span>Save Companion to Library</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 4: LIVE 3D STUDIO INSPECTOR & ANIMATION MAPPER */}
          {tab === 'inspector' && inspectedDraft && (
            <div className="space-y-6">
              {/* Top Companion Selector & Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <select
                    value={inspectedDraft.id}
                    onChange={(e) => {
                      const next = companions.find((c) => c.id === e.target.value);
                      if (next) {
                        setInspectedDraft({ ...next });
                        setForcedState(null);
                      }
                    }}
                    className="px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A] text-xs font-medium"
                  >
                    {companions.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.species})
                      </option>
                    ))}
                  </select>

                  <select
                    value={previewQuality}
                    onChange={(e) => setPreviewQuality(e.target.value as RenderQuality)}
                    aria-label="Preview quality"
                    className="px-2.5 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A] text-xs"
                  >
                    <option value="auto">Preview: Auto</option>
                    <option value="high">Preview: High</option>
                    <option value="medium">Preview: Medium</option>
                    <option value="low">Preview: Low</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={busyId === `activate-${inspectedDraft.id}`}
                    onClick={() => void handleSetActiveCompanion(inspectedDraft)}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 whitespace-nowrap min-h-[38px]"
                  >
                    Set Active Live
                  </button>
                  <button
                    type="button"
                    disabled={busyId === 'save-inspected'}
                    onClick={() => void handleSaveInspected()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-[#0F766E] text-white hover:bg-[#0D5E58] dark:bg-[#2DD4BF] dark:text-[#0F171A] whitespace-nowrap min-h-[38px]"
                  >
                    {busyId === 'save-inspected' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>

              {/* Interactive 3D Viewport Stage */}
              <div className="rounded-2xl border border-stone-200 dark:border-stone-800 overflow-hidden bg-gradient-to-b from-[#EFECE5] to-[#E4DED3] dark:from-[#1B1917] dark:to-[#11100F]">
                <div className="h-72 sm:h-80 w-full relative">
                  <AnimalViewer
                    modelUrl={inspectedDraft.modelUrl}
                    fallbackImageUrl={
                      inspectedDraft.thumbnailUrl ||
                      SPECIES_FALLBACK_PORTRAITS[inspectedDraft.species]
                    }
                    altLabel={inspectedDraft.name}
                    animationMap={inspectedDraft.animationMap}
                    personality={inspectedDraft.personality}
                    behaviorConfig={inspectedDraft.behaviorConfig}
                    forcedState={forcedState}
                    quality={previewQuality}
                    interactiveOrbit={true}
                    transparentBackground={true}
                    lazy={false}
                    onClipsLoaded={(info) => {
                      setInspectedDraft((prev) =>
                        prev && prev.availableClips.length === 0 && info.clips.length > 0
                          ? {
                              ...prev,
                              availableClips: info.clips,
                              triangleCount: info.triangleCount || prev.triangleCount,
                              boneCount: info.boneCount || prev.boneCount,
                            }
                          : prev
                      );
                    }}
                    onMetrics={setViewerMetrics}
                  />
                </div>

                {/* Admin-Only Real Renderer Diagnostics Bar */}
                <div className="px-4 py-2.5 border-t border-stone-200/80 dark:border-stone-800 bg-white/75 dark:bg-[#171614] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tabular text-stone-600 dark:text-stone-300">
                  <span>
                    Drag to orbit · Scroll to zoom
                  </span>
                  {viewerMetrics && (
                    <span>
                      {viewerMetrics.rendererBackend.toUpperCase()} · {viewerMetrics.fps} FPS ·{' '}
                      {viewerMetrics.activeQuality} ·{' '}
                      {viewerMetrics.triangleCount.toLocaleString()} tris ·{' '}
                      {viewerMetrics.boneCount} bones · {viewerMetrics.clipCount} clips ·{' '}
                      {viewerMetrics.loadTimeMs}ms
                    </span>
                  )}
                </div>
              </div>

              {/* Live Behaviour State Tester */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">Live Behaviour Preview</span>
                  <button
                    type="button"
                    onClick={() => setForcedState(null)}
                    className={`text-xs ${
                      forcedState === null
                        ? 'text-teal-700 dark:text-teal-300 font-medium'
                        : 'text-stone-500 hover:underline'
                    }`}
                  >
                    Autonomous Mode
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_BEHAVIOR_STATES.map((st) => {
                    const active = forcedState === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setForcedState(st)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs capitalize transition-colors ${
                          active
                            ? 'bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900'
                            : 'border border-stone-300 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800'
                        }`}
                      >
                        <Play className="w-3 h-3" />
                        <span>{st}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Personality & Transform Config */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="space-y-3">
                  <h4 className="text-xs font-semibold">Personality Engine</h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {ALL_PERSONALITIES.map((p) => {
                      const active = inspectedDraft.personality === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() =>
                            setInspectedDraft((prev) => (prev ? { ...prev, personality: p } : prev))
                          }
                          className={`px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors ${
                            active
                              ? 'bg-[#0F766E] text-white dark:bg-[#2DD4BF] dark:text-[#0F171A]'
                              : 'border border-stone-200 dark:border-stone-800 hover:bg-stone-100 dark:hover:bg-stone-800'
                          }`}
                        >
                          {PERSONALITY_PROFILES[p].label}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed">
                    {PERSONALITY_PROFILES[inspectedDraft.personality].summary}
                  </p>

                  <div className="pt-2 space-y-3 text-xs">
                    <label className="block space-y-1">
                      <div className="flex justify-between font-mono-tabular">
                        <span>Scale</span>
                        <span>{inspectedDraft.behaviorConfig.scale.toFixed(2)}x</span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={1.8}
                        step={0.05}
                        value={inspectedDraft.behaviorConfig.scale}
                        onChange={(e) =>
                          setInspectedDraft((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  behaviorConfig: {
                                    ...prev.behaviorConfig,
                                    scale: Number(e.target.value),
                                  },
                                }
                              : prev
                          )
                        }
                        className="w-full accent-teal-700"
                      />
                    </label>

                    <label className="block space-y-1">
                      <div className="flex justify-between font-mono-tabular">
                        <span>Facing Angle</span>
                        <span>{Math.round((inspectedDraft.behaviorConfig.rotationY * 180) / Math.PI)}°</span>
                      </div>
                      <input
                        type="range"
                        min={-3.14}
                        max={3.14}
                        step={0.05}
                        value={inspectedDraft.behaviorConfig.rotationY}
                        onChange={(e) =>
                          setInspectedDraft((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  behaviorConfig: {
                                    ...prev.behaviorConfig,
                                    rotationY: Number(e.target.value),
                                  },
                                }
                              : prev
                          )
                        }
                        className="w-full accent-teal-700"
                      />
                    </label>

                    <label className="block space-y-1">
                      <span className="text-stone-600 dark:text-stone-400">Sound Cue Profile</span>
                      <select
                        value={inspectedDraft.behaviorConfig.soundProfile}
                        onChange={(e) =>
                          setInspectedDraft((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  behaviorConfig: {
                                    ...prev.behaviorConfig,
                                    soundProfile: e.target.value as SoundProfile,
                                  },
                                }
                              : prev
                          )
                        }
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A]"
                      >
                        <option value="dog">Dog (Gentle Sigh / Footsteps)</option>
                        <option value="cat">Cat (Soft Purr)</option>
                        <option value="bird">Bird (Canopy Chirp / Wingbeat)</option>
                        <option value="gentle">Gentle Leaf Rustle</option>
                      </select>
                    </label>
                  </div>
                </section>

                {/* Animation Clip Mapper */}
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-semibold">Animation Clip Assignment</h4>
                    <button
                      type="button"
                      onClick={() =>
                        setInspectedDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                animationMap: autoSuggestAnimationMap(prev.availableClips),
                              }
                            : prev
                        )
                      }
                      className="inline-flex items-center gap-1 text-xs text-teal-800 dark:text-teal-300 hover:underline"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Auto-Map</span>
                    </button>
                  </div>

                  <div className="space-y-2 text-xs">
                    {ALL_BEHAVIOR_STATES.map((stateKey) => (
                      <div key={stateKey} className="grid grid-cols-12 items-center gap-2">
                        <span className="col-span-4 capitalize text-stone-600 dark:text-stone-400">
                          {stateKey}
                        </span>
                        <select
                          value={inspectedDraft.animationMap[stateKey] || ''}
                          onChange={(e) =>
                            setInspectedDraft((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    animationMap: {
                                      ...prev.animationMap,
                                      [stateKey]: e.target.value,
                                    },
                                  }
                                : prev
                            )
                          }
                          className="col-span-8 px-2.5 py-1.5 rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-[#1D1B1A] text-xs font-mono-tabular"
                        >
                          <option value="">Auto-resolve</option>
                          {inspectedDraft.availableClips.map((clipName) => (
                            <option key={clipName} value={clipName}>
                              {clipName}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* License & Origin Audit */}
              <section className="p-4 rounded-xl border border-stone-200 dark:border-stone-800 bg-white/60 dark:bg-[#1A1817] space-y-1.5 text-xs">
                <div className="font-semibold">License & Origin Audit</div>
                <div className="text-stone-600 dark:text-stone-300">
                  {inspectedDraft.license.licenseType} · Author: {inspectedDraft.license.author} ·
                  Source: {inspectedDraft.license.sourcePlatform} ·{' '}
                  {inspectedDraft.license.commercialAllowed
                    ? 'Commercial use allowed'
                    : 'Non-commercial'}
                </div>
                {inspectedDraft.license.attributionText && (
                  <div className="text-stone-500 dark:text-stone-400">
                    Attribution: {inspectedDraft.license.attributionText}
                  </div>
                )}
                {inspectedDraft.license.sourceUrl && (
                  <a
                    href={inspectedDraft.license.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-teal-800 dark:text-teal-300 hover:underline pt-0.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{inspectedDraft.license.sourceUrl}</span>
                  </a>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
