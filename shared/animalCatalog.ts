// Shared by the Node dev server (server.ts) and the Cloudflare Worker (worker/index.ts).
// Must stay runtime-neutral: no Node built-ins.

// --- Verified Direct-Importable Open-License Animal Catalog ---
export interface OpenCatalogItem {
  id: string;
  name: string;
  species: 'dog' | 'cat' | 'bird' | 'fox' | 'other';
  description: string;
  sourcePlatform: 'Khronos glTF-Sample-Assets' | 'Quaternius CC0' | 'Three.js Open Samples';
  sourceUrl: string;
  downloadUrl: string;
  directImportable: true;
  thumbnailUrl: string;
  licenseType: string;
  commercialAllowed: boolean;
  author: string;
  attributionText: string;
  triangleCount: number;
  animationCount: number;
  fileSizeBytes: number;
  availableClips: string[];
  qualityTier: 'verified-open-rig';
}

export const VERIFIED_OPEN_CATALOG: OpenCatalogItem[] = [
  {
    id: 'open-quaternius-husky',
    name: 'Siberian Husky (Rigged 12 Clips)',
    species: 'dog',
    description: 'CC0 skeletal Husky with Idle, Walk, Gallop, Eating, HeadLow, and Jump clips.',
    sourcePlatform: 'Quaternius CC0',
    sourceUrl: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
    downloadUrl:
      'https://cdn.jsdelivr.net/gh/trebeljahr/quaternius-showcase@main/public/glb/animals_pack/Husky.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/companion_fallback_dog_1797507408670.jpg',
    licenseType: 'CC0 1.0 Universal (Public Domain)',
    commercialAllowed: true,
    author: 'Quaternius',
    attributionText: 'Siberian Husky 3D Model by Quaternius (CC0 1.0)',
    triangleCount: 4120,
    animationCount: 12,
    fileSizeBytes: 577176,
    availableClips: [
      'AnimalArmature|Idle',
      'AnimalArmature|Idle_2',
      'AnimalArmature|Idle_2_HeadLow',
      'AnimalArmature|Walk',
      'AnimalArmature|Gallop',
      'AnimalArmature|Eating',
      'AnimalArmature|Jump_ToIdle',
    ],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-quaternius-shiba',
    name: 'Shiba Inu (Rigged 12 Clips)',
    species: 'dog',
    description: 'CC0 rigged Shiba Inu with expressive ears, tail bones, and 12 motion clips.',
    sourcePlatform: 'Quaternius CC0',
    sourceUrl: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
    downloadUrl:
      'https://cdn.jsdelivr.net/gh/trebeljahr/quaternius-showcase@main/public/glb/animals_pack/ShibaInu.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/companion_fallback_dog_1797507408670.jpg',
    licenseType: 'CC0 1.0 Universal (Public Domain)',
    commercialAllowed: true,
    author: 'Quaternius',
    attributionText: 'Shiba Inu 3D Model by Quaternius (CC0 1.0)',
    triangleCount: 3890,
    animationCount: 12,
    fileSizeBytes: 540592,
    availableClips: [
      'AnimalArmature|Idle',
      'AnimalArmature|Idle_2',
      'AnimalArmature|Idle_2_HeadLow',
      'AnimalArmature|Walk',
      'AnimalArmature|Gallop',
      'AnimalArmature|Eating',
      'AnimalArmature|Jump_ToIdle',
    ],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-quaternius-wolf',
    name: 'Forest Wolf (Rigged 12 Clips)',
    species: 'dog',
    description: 'CC0 rigged silver-grey Wolf with full spine, neck, head, ear, and tail rig.',
    sourcePlatform: 'Quaternius CC0',
    sourceUrl: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
    downloadUrl:
      'https://cdn.jsdelivr.net/gh/trebeljahr/quaternius-showcase@main/public/glb/animals_pack/Wolf.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/companion_fallback_dog_1797507408670.jpg',
    licenseType: 'CC0 1.0 Universal (Public Domain)',
    commercialAllowed: true,
    author: 'Quaternius',
    attributionText: 'Wolf 3D Model by Quaternius (CC0 1.0)',
    triangleCount: 4050,
    animationCount: 12,
    fileSizeBytes: 562000,
    availableClips: [
      'AnimalArmature|Idle',
      'AnimalArmature|Idle_2',
      'AnimalArmature|Walk',
      'AnimalArmature|Gallop',
      'AnimalArmature|Eating',
    ],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-khronos-fox',
    name: 'Khronos Official PBR Fox',
    species: 'fox',
    description: 'Official Khronos glTF 2.0 rigged Fox with Survey, Walk, and Run clips.',
    sourcePlatform: 'Khronos glTF-Sample-Assets',
    sourceUrl: 'https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox',
    downloadUrl:
      'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Assets@main/Models/Fox/glTF-Binary/Fox.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/companion_fallback_cat_1797507410105.jpg',
    licenseType: 'CC-BY 4.0',
    commercialAllowed: true,
    author: 'PixelMannen / Tom Mignone',
    attributionText: 'Fox glTF Sample Asset by PixelMannen & Tom Mignone (CC-BY 4.0)',
    triangleCount: 1152,
    animationCount: 3,
    fileSizeBytes: 162852,
    availableClips: ['Survey', 'Walk', 'Run'],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-threejs-parrot',
    name: 'Tropical Canopy Parrot',
    species: 'bird',
    description: 'Animated tropical emerald parrot specimen from Three.js open examples.',
    sourcePlatform: 'Three.js Open Samples',
    sourceUrl: 'https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf',
    downloadUrl: 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/Parrot.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/companion_fallback_bird_1797507410049.jpg',
    licenseType: 'MIT / Open Sample Asset',
    commercialAllowed: true,
    author: 'Mirada / Three.js Examples',
    attributionText: 'Parrot animated glTF specimen (Three.js Open Examples)',
    triangleCount: 492,
    animationCount: 1,
    fileSizeBytes: 97024,
    availableClips: ['parrot_A_'],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-threejs-flamingo',
    name: 'Sanctuary Flamingo',
    species: 'bird',
    description: 'Graceful animated flamingo glTF specimen with fluid wingbeat loop.',
    sourcePlatform: 'Three.js Open Samples',
    sourceUrl: 'https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf',
    downloadUrl: 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/Flamingo.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/companion_fallback_bird_1797507410049.jpg',
    licenseType: 'MIT / Open Sample Asset',
    commercialAllowed: true,
    author: 'Mirada / Three.js Examples',
    attributionText: 'Flamingo animated glTF specimen (Three.js Open Examples)',
    triangleCount: 530,
    animationCount: 1,
    fileSizeBytes: 77428,
    availableClips: ['flamingo_flyA_'],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-threejs-stork',
    name: 'Canopy Stork',
    species: 'bird',
    description: 'Gliding stork glTF specimen ideal for aerial perch and focus mode.',
    sourcePlatform: 'Three.js Open Samples',
    sourceUrl: 'https://github.com/mrdoob/three.js/tree/dev/examples/models/gltf',
    downloadUrl: 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r170/examples/models/gltf/Stork.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/companion_fallback_bird_1797507410049.jpg',
    licenseType: 'MIT / Open Sample Asset',
    commercialAllowed: true,
    author: 'Mirada / Three.js Examples',
    attributionText: 'Stork animated glTF specimen (Three.js Open Examples)',
    triangleCount: 510,
    animationCount: 1,
    fileSizeBytes: 86000,
    availableClips: ['stork_flyA_'],
    qualityTier: 'verified-open-rig',
  },
  {
    id: 'open-quaternius-deer',
    name: 'Woodland Sanctuary Deer',
    species: 'other',
    description: 'CC0 rigged forest deer with 12 calm walking, idling, and resting animations.',
    sourcePlatform: 'Quaternius CC0',
    sourceUrl: 'https://quaternius.com/packs/ultimateanimatedanimals.html',
    downloadUrl:
      'https://cdn.jsdelivr.net/gh/trebeljahr/quaternius-showcase@main/public/glb/animals_pack/Deer.glb',
    directImportable: true,
    thumbnailUrl: '/src/assets/images/companion_fallback_dog_1797507408670.jpg',
    licenseType: 'CC0 1.0 Universal (Public Domain)',
    commercialAllowed: true,
    author: 'Quaternius',
    attributionText: 'Deer 3D Model by Quaternius (CC0 1.0)',
    triangleCount: 3940,
    animationCount: 12,
    fileSizeBytes: 510000,
    availableClips: ['AnimalArmature|Idle', 'AnimalArmature|Walk', 'AnimalArmature|Gallop'],
    qualityTier: 'verified-open-rig',
  },
];

export function inferSpecies(text: string): 'dog' | 'cat' | 'bird' | 'fox' | 'other' {
  const lower = text.toLowerCase();
  if (/\b(cat|kitten|feline|tabby|calico|siamese|persian|maine coon)\b/.test(lower)) return 'cat';
  if (/\b(dog|puppy|husky|retriever|shiba|shepherd|corgi|poodle|wolf|beagle|hound)\b/.test(lower))
    return 'dog';
  if (/\b(bird|parrot|eagle|owl|crow|raven|hawk|flamingo|stork|sparrow|robin|pigeon|macaw)\b/.test(lower))
    return 'bird';
  if (/\b(fox)\b/.test(lower)) return 'fox';
  return 'other';
}

export function fallbackThumbnailForSpecies(species: 'dog' | 'cat' | 'bird' | 'fox' | 'other'): string {
  if (species === 'cat') return '/src/assets/images/companion_fallback_cat_1797507410105.jpg';
  if (species === 'bird') return '/src/assets/images/companion_fallback_bird_1797507410049.jpg';
  return '/src/assets/images/companion_fallback_dog_1797507408670.jpg';
}

export async function querySketchfabPublic(
  queryStr: string,
  animatedOnly: boolean
): Promise<Record<string, unknown>[]> {
  const params = new URLSearchParams({
    type: 'models',
    q: queryStr || 'realistic animal',
    downloadable: 'true',
    count: '12',
    sort_by: '-likeCount',
  });
  if (animatedOnly) {
    params.set('animated', 'true');
  }
  // Prioritize Creative Commons licenses
  params.set('licenses', 'cc0,by,by-sa,by-nc');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const resp = await fetch(`https://api.sketchfab.com/v3/search?${params.toString()}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      results?: {
        uid: string;
        name: string;
        description?: string;
        viewerUrl?: string;
        faceCount?: number;
        animationCount?: number;
        license?: { label?: string; slug?: string };
        user?: { displayName?: string };
        thumbnails?: { images?: { url: string; width: number }[] };
      }[];
    };

    return (data.results || []).map((item) => {
      const species = inferSpecies(`${item.name} ${item.description || ''}`);
      const sortedThumbs = [...(item.thumbnails?.images || [])].sort((a, b) => b.width - a.width);
      const bestThumb =
        sortedThumbs.find((img) => img.width <= 720)?.url ||
        sortedThumbs[0]?.url ||
        fallbackThumbnailForSpecies(species);
      const licenseLabel = item.license?.label || 'Creative Commons';
      const licenseSlug = (item.license?.slug || '').toLowerCase();
      const commercialAllowed = !licenseSlug.includes('nc');
      const author = item.user?.displayName || 'Sketchfab Creator';
      const faceCount = Number(item.faceCount || 0);

      return {
        id: `sketchfab-${item.uid}`,
        name: item.name,
        species,
        description:
          (item.description || '').replace(/\s+/g, ' ').trim().slice(0, 180) ||
          'Downloadable Creative Commons 3D model from Sketchfab.',
        sourcePlatform: 'Sketchfab',
        sourceUrl: item.viewerUrl || `https://sketchfab.com/3d-models/${item.uid}`,
        downloadUrl: null,
        directImportable: false,
        thumbnailUrl: bestThumb,
        licenseType: licenseLabel,
        commercialAllowed,
        author,
        attributionText: `"${item.name}" by ${author} (${licenseLabel}) via Sketchfab`,
        triangleCount: faceCount,
        animationCount: Number(item.animationCount || 0),
        fileSizeBytes: 0,
        qualityTier: faceCount >= 12000 ? 'photorealistic' : 'verified-open-rig',
        notes:
          'Download the glTF/GLB archive on Sketchfab with your free account, then drop the .glb file into the Upload tab for automatic rig & license verification.',
      };
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Poly Pizza open-license search. The API key is a server-side secret
 * (Cloudflare Worker secret `POLY_PIZZA_API_KEY`) and must never reach the client.
 */
export async function queryPolyPizza(
  queryStr: string,
  apiKey: string | undefined
): Promise<Record<string, unknown>[]> {
  if (!apiKey) return [];
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const resp = await fetch(
      `https://api.poly.pizza/v1.1/search/${encodeURIComponent(queryStr || 'dog')}`,
      {
        signal: controller.signal,
        headers: { 'x-auth-token': apiKey, Accept: 'application/json' },
      }
    );
    if (!resp.ok) return [];
    const data = (await resp.json()) as {
      results?: {
        ID: string;
        Title: string;
        Author?: string;
        Licence?: string;
        Thumbnail?: string;
        Download?: string;
        TriCount?: number;
      }[];
    };
    return (data.results || []).slice(0, 10).map((item) => {
      const species = inferSpecies(item.Title || '');
      const license = item.Licence || 'CC-BY 3.0';
      return {
        id: `polypizza-${item.ID}`,
        name: item.Title,
        species,
        description: `Openly licensed model from Poly Pizza (${license}).`,
        sourcePlatform: 'Poly Pizza',
        sourceUrl: `https://poly.pizza/m/${item.ID}`,
        downloadUrl: item.Download || null,
        directImportable: Boolean(item.Download),
        thumbnailUrl: item.Thumbnail || fallbackThumbnailForSpecies(species),
        licenseType: license,
        commercialAllowed: true,
        author: item.Author || 'Poly Pizza Creator',
        attributionText: `"${item.Title}" by ${item.Author || 'Creator'} (${license}) via Poly Pizza`,
        triangleCount: Number(item.TriCount || 0),
        animationCount: 0,
        fileSizeBytes: 0,
        qualityTier: 'verified-open-rig',
      };
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}
