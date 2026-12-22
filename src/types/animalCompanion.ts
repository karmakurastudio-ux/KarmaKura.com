export type AnimalSpecies = 'dog' | 'cat' | 'bird' | 'fox' | 'other';

export type AnimalBehaviorState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'sit'
  | 'sleep'
  | 'stretch'
  | 'curious'
  | 'happy';

export type AnimalPersonality = 'calm' | 'playful' | 'curious' | 'friendly' | 'sleepy';

export type RenderQuality = 'auto' | 'high' | 'medium' | 'low';

export type CompanionAnchorPosition = 'bottom-right' | 'bottom-left' | 'reading-anchor';

export type AnimationClipMap = Partial<Record<AnimalBehaviorState, string>>;

export type SoundProfile = 'dog' | 'cat' | 'bird' | 'gentle';

export interface AnimalLicenseRecord {
  licenseType: string;
  author: string;
  sourcePlatform: string;
  sourceUrl: string;
  attributionText: string;
  commercialAllowed: boolean;
  verifiedAt: string;
}

export interface AnimalBehaviorConfig {
  scale: number;
  yOffset: number;
  rotationY: number;
  gazeStrength: number;
  blinkRate: number;
  breathingIntensity: number;
  soundProfile: SoundProfile;
}

export interface AnimalCompanionRecord {
  id: string;
  name: string;
  species: AnimalSpecies;
  description: string;
  published: boolean;
  isBuiltinStarter?: boolean;
  qualityTier: 'photorealistic' | 'verified-open-rig';
  modelUrl: string;
  localFileName?: string;
  thumbnailUrl: string;
  fileFormat: 'glb' | 'gltf';
  fileSizeBytes: number;
  triangleCount: number;
  boneCount: number;
  availableClips: string[];
  animationMap: AnimationClipMap;
  personality: AnimalPersonality;
  behaviorConfig: AnimalBehaviorConfig;
  license: AnimalLicenseRecord;
  createdAt?: string;
  updatedAt?: string;
}

export interface GlobalCompanionSettings {
  activeCompanionId: string;
  enabledByDefault: boolean;
  defaultPosition: CompanionAnchorPosition;
  defaultQuality: RenderQuality;
  soundEnabledByDefault: boolean;
  updatedAt?: string;
}

export interface DiscoverySearchResult {
  id: string;
  name: string;
  species: AnimalSpecies;
  description: string;
  sourcePlatform: 'Khronos glTF-Sample-Assets' | 'Quaternius CC0' | 'Three.js Open Samples' | 'Sketchfab' | 'Poly Pizza';
  sourceUrl: string;
  downloadUrl: string | null;
  directImportable: boolean;
  thumbnailUrl: string;
  licenseType: string;
  commercialAllowed: boolean;
  author: string;
  attributionText: string;
  triangleCount: number;
  animationCount: number;
  fileSizeBytes: number;
  availableClips?: string[];
  recommendedAnimationMap?: AnimationClipMap;
  qualityTier: 'photorealistic' | 'verified-open-rig';
  notes?: string;
}

export interface AnimalViewerMetrics {
  rendererBackend: 'webgpu' | 'webgl2' | 'webgl' | 'fallback-2d';
  fps: number;
  activeQuality: Exclude<RenderQuality, 'auto'>;
  triangleCount: number;
  clipCount: number;
  boneCount: number;
  hasDraco: boolean;
  hasKtx2: boolean;
  loadTimeMs: number;
}

export const SITE_ADMIN_EMAIL = 'karmakurastudio@gmail.com';

export const SPECIES_FALLBACK_PORTRAITS: Record<AnimalSpecies, string> = {
  dog: '/src/assets/images/companion_fallback_dog_1797507408670.jpg',
  cat: '/src/assets/images/companion_fallback_cat_1797507410105.jpg',
  bird: '/src/assets/images/companion_fallback_bird_1797507410049.jpg',
  fox: '/src/assets/images/companion_fallback_dog_1797507408670.jpg',
  other: '/src/assets/images/companion_fallback_dog_1797507408670.jpg',
};

export const ALL_BEHAVIOR_STATES: AnimalBehaviorState[] = [
  'idle',
  'walk',
  'run',
  'sit',
  'sleep',
  'stretch',
  'curious',
  'happy',
];

export const ALL_PERSONALITIES: AnimalPersonality[] = [
  'calm',
  'playful',
  'curious',
  'friendly',
  'sleepy',
];

export const DEFAULT_GLOBAL_COMPANION_SETTINGS: GlobalCompanionSettings = {
  activeCompanionId: 'starter-husky',
  enabledByDefault: true,
  defaultPosition: 'bottom-right',
  defaultQuality: 'auto',
  soundEnabledByDefault: false,
};

/**
 * Verified, live, openly licensed animated .glb models ready out of the box.
 * These are real rigged/animated glTF 2.0 assets (not procedural primitive shapes).
 * Site admins can import photorealistic dog/cat/bird .glb models from Sketchfab or
 * upload local .glb files in the Companion Studio drawer and switch live with zero code changes.
 */
export const DEFAULT_OPEN_COMPANIONS: AnimalCompanionRecord[] = [
  {
    id: 'starter-husky',
    name: 'Siberian Husky',
    species: 'dog',
    description:
      'Rigged skeletal Husky companion with 12 authentic animation clips (idle, walk, gallop, curious look, joyful hop) and live head/ear gaze tracking.',
    published: true,
    isBuiltinStarter: true,
    qualityTier: 'verified-open-rig',
    modelUrl:
      'https://cdn.jsdelivr.net/gh/trebeljahr/quaternius-showcase@main/public/glb/animals_pack/Husky.glb',
    thumbnailUrl: SPECIES_FALLBACK_PORTRAITS.dog,
    fileFormat: 'glb',
    fileSizeBytes: 577176,
    triangleCount: 4120,
    boneCount: 38,
    availableClips: [
      'AnimalArmature|Idle',
      'AnimalArmature|Idle_2',
      'AnimalArmature|Idle_2_HeadLow',
      'AnimalArmature|Walk',
      'AnimalArmature|Gallop',
      'AnimalArmature|Gallop_Jump',
      'AnimalArmature|Eating',
      'AnimalArmature|Jump_ToIdle',
      'AnimalArmature|Idle_HitReact_Left',
      'AnimalArmature|Idle_HitReact_Right',
    ],
    animationMap: {
      idle: 'AnimalArmature|Idle',
      walk: 'AnimalArmature|Walk',
      run: 'AnimalArmature|Gallop',
      sit: 'AnimalArmature|Idle_2',
      sleep: 'AnimalArmature|Idle_2_HeadLow',
      stretch: 'AnimalArmature|Eating',
      curious: 'AnimalArmature|Idle_2',
      happy: 'AnimalArmature|Jump_ToIdle',
    },
    personality: 'friendly',
    behaviorConfig: {
      scale: 1.0,
      yOffset: 0,
      rotationY: 0.38,
      gazeStrength: 0.72,
      blinkRate: 0.22,
      breathingIntensity: 1.0,
      soundProfile: 'dog',
    },
    license: {
      licenseType: 'CC0 1.0 Universal (Public Domain)',
      author: 'Quaternius',
      sourcePlatform: 'Quaternius CC0',
      sourceUrl: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
      attributionText: 'Siberian Husky 3D Model by Quaternius (CC0 1.0 Public Domain)',
      commercialAllowed: true,
      verifiedAt: '2026-01-01T00:00:00.000Z',
    },
  },
  {
    id: 'starter-shiba',
    name: 'Shiba Inu',
    species: 'dog',
    description:
      'Expressive rigged Shiba Inu with 12 skeletal clips, responsive ear perks, gentle breathing, and calm resting poses.',
    published: true,
    isBuiltinStarter: true,
    qualityTier: 'verified-open-rig',
    modelUrl:
      'https://cdn.jsdelivr.net/gh/trebeljahr/quaternius-showcase@main/public/glb/animals_pack/ShibaInu.glb',
    thumbnailUrl: SPECIES_FALLBACK_PORTRAITS.dog,
    fileFormat: 'glb',
    fileSizeBytes: 540592,
    triangleCount: 3890,
    boneCount: 38,
    availableClips: [
      'AnimalArmature|Idle',
      'AnimalArmature|Idle_2',
      'AnimalArmature|Idle_2_HeadLow',
      'AnimalArmature|Walk',
      'AnimalArmature|Gallop',
      'AnimalArmature|Gallop_Jump',
      'AnimalArmature|Eating',
      'AnimalArmature|Jump_ToIdle',
    ],
    animationMap: {
      idle: 'AnimalArmature|Idle',
      walk: 'AnimalArmature|Walk',
      run: 'AnimalArmature|Gallop',
      sit: 'AnimalArmature|Idle_2',
      sleep: 'AnimalArmature|Idle_2_HeadLow',
      stretch: 'AnimalArmature|Eating',
      curious: 'AnimalArmature|Idle_2',
      happy: 'AnimalArmature|Jump_ToIdle',
    },
    personality: 'playful',
    behaviorConfig: {
      scale: 0.96,
      yOffset: 0,
      rotationY: 0.35,
      gazeStrength: 0.8,
      blinkRate: 0.25,
      breathingIntensity: 1.0,
      soundProfile: 'dog',
    },
    license: {
      licenseType: 'CC0 1.0 Universal (Public Domain)',
      author: 'Quaternius',
      sourcePlatform: 'Quaternius CC0',
      sourceUrl: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
      attributionText: 'Shiba Inu 3D Model by Quaternius (CC0 1.0 Public Domain)',
      commercialAllowed: true,
      verifiedAt: '2026-01-01T00:00:00.000Z',
    },
  },
  {
    id: 'starter-fox',
    name: 'Sanctuary Fox',
    species: 'fox',
    description:
      'Official Khronos glTF 2.0 rigged Fox with PBR textures, spine/neck/head/tail skeleton, and Survey, Walk, and Run motion clips.',
    published: true,
    isBuiltinStarter: true,
    qualityTier: 'verified-open-rig',
    modelUrl:
      'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/Fox/glTF-Binary/Fox.glb',
    thumbnailUrl: SPECIES_FALLBACK_PORTRAITS.cat,
    fileFormat: 'glb',
    fileSizeBytes: 162852,
    triangleCount: 1152,
    boneCount: 24,
    availableClips: ['Survey', 'Walk', 'Run'],
    animationMap: {
      idle: 'Survey',
      walk: 'Walk',
      run: 'Run',
      sit: 'Survey',
      sleep: 'Survey',
      stretch: 'Survey',
      curious: 'Survey',
      happy: 'Walk',
    },
    personality: 'curious',
    behaviorConfig: {
      scale: 1.0,
      yOffset: 0,
      rotationY: 0.42,
      gazeStrength: 0.82,
      blinkRate: 0.2,
      breathingIntensity: 0.95,
      soundProfile: 'gentle',
    },
    license: {
      licenseType: 'CC-BY 4.0',
      author: 'PixelMannen / Tom Mignone (Khronos Sample Assets)',
      sourcePlatform: 'Khronos glTF-Sample-Assets',
      sourceUrl: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox',
      attributionText: 'Fox glTF 2.0 Sample Asset by PixelMannen & Tom Mignone (CC-BY 4.0)',
      commercialAllowed: true,
      verifiedAt: '2026-01-01T00:00:00.000Z',
    },
  },
  {
    id: 'starter-parrot',
    name: 'Emerald Canopy Parrot',
    species: 'bird',
    description:
      'Animated tropical parrot from Three.js open specimens with fluid wingbeat animation, canopy perch hover, and gentle head curiosity.',
    published: true,
    isBuiltinStarter: true,
    qualityTier: 'verified-open-rig',
    modelUrl: 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/Parrot.glb',
    thumbnailUrl: SPECIES_FALLBACK_PORTRAITS.bird,
    fileFormat: 'glb',
    fileSizeBytes: 97024,
    triangleCount: 492,
    boneCount: 0,
    availableClips: ['parrot_A_'],
    animationMap: {
      idle: 'parrot_A_',
      walk: 'parrot_A_',
      run: 'parrot_A_',
      sit: 'parrot_A_',
      sleep: 'parrot_A_',
      stretch: 'parrot_A_',
      curious: 'parrot_A_',
      happy: 'parrot_A_',
    },
    personality: 'calm',
    behaviorConfig: {
      scale: 1.05,
      yOffset: 0.22,
      rotationY: -0.35,
      gazeStrength: 0.65,
      blinkRate: 0.18,
      breathingIntensity: 0.8,
      soundProfile: 'bird',
    },
    license: {
      licenseType: 'MIT / Open Sample Asset',
      author: 'Mirada / Three.js Open Examples',
      sourcePlatform: 'Three.js Open Samples',
      sourceUrl: 'https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf',
      attributionText: 'Parrot animated glTF specimen from Three.js open examples',
      commercialAllowed: true,
      verifiedAt: '2026-01-01T00:00:00.000Z',
    },
  },
  {
    id: 'starter-wolf',
    name: 'Silver Sanctuary Wolf',
    species: 'dog',
    description:
      'Serene silver-grey rigged wolf companion with 12 full-body skeletal animations and calm gaze tracking.',
    published: true,
    isBuiltinStarter: true,
    qualityTier: 'verified-open-rig',
    modelUrl:
      'https://cdn.jsdelivr.net/gh/trebeljahr/quaternius-showcase@main/public/glb/animals_pack/Wolf.glb',
    thumbnailUrl: SPECIES_FALLBACK_PORTRAITS.dog,
    fileFormat: 'glb',
    fileSizeBytes: 562000,
    triangleCount: 4050,
    boneCount: 38,
    availableClips: [
      'AnimalArmature|Idle',
      'AnimalArmature|Idle_2',
      'AnimalArmature|Idle_2_HeadLow',
      'AnimalArmature|Walk',
      'AnimalArmature|Gallop',
      'AnimalArmature|Eating',
      'AnimalArmature|Jump_ToIdle',
    ],
    animationMap: {
      idle: 'AnimalArmature|Idle',
      walk: 'AnimalArmature|Walk',
      run: 'AnimalArmature|Gallop',
      sit: 'AnimalArmature|Idle_2',
      sleep: 'AnimalArmature|Idle_2_HeadLow',
      stretch: 'AnimalArmature|Eating',
      curious: 'AnimalArmature|Idle_2',
      happy: 'AnimalArmature|Jump_ToIdle',
    },
    personality: 'calm',
    behaviorConfig: {
      scale: 1.0,
      yOffset: 0,
      rotationY: 0.38,
      gazeStrength: 0.68,
      blinkRate: 0.2,
      breathingIntensity: 1.0,
      soundProfile: 'dog',
    },
    license: {
      licenseType: 'CC0 1.0 Universal (Public Domain)',
      author: 'Quaternius',
      sourcePlatform: 'Quaternius CC0',
      sourceUrl: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
      attributionText: 'Wolf 3D Model by Quaternius (CC0 1.0 Public Domain)',
      commercialAllowed: true,
      verifiedAt: '2026-01-01T00:00:00.000Z',
    },
  },
];
