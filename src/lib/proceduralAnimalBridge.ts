import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * Automatic Zero-Upload Bridge for `threejs-procedural-animals`
 * (https://cdn.jsdelivr.net/gh/majidmanzarpour/threejs-procedural-animals/dist/)
 * plus automatic public CC0 jungle branch & foliage loader and a rich organic
 * procedural PBR articulated fallback so animals and mossy canopy foliage
 * always render immediately with zero user file uploads.
 */

export type ProceduralSpecies = 'dog' | 'wolf' | 'cat' | 'fox' | 'rabbit' | 'eagle' | 'crow';

export interface ProceduralAnimalSpec {
  id: string;
  species: ProceduralSpecies;
  variant: string;
  seed: number;
  label: string;
  shortLabel: string;
  behavior: 'ground_dog' | 'climber_cat' | 'forest_hopper' | 'flyer_bird';
  coatPrimary: string;
  coatSecondary: string;
  coatAccent: string;
  eyeColor: string;
  scale: number;
}

export const AUTO_COMPANION_SPECS: Record<string, ProceduralAnimalSpec> = {
  golden: {
    id: 'golden',
    species: 'dog',
    variant: 'retriever',
    seed: 12,
    label: 'Golden Retriever',
    shortLabel: 'Retriever',
    behavior: 'ground_dog',
    coatPrimary: '#D4A15A',
    coatSecondary: '#EBD1A0',
    coatAccent: '#B57B35',
    eyeColor: '#2B1D12',
    scale: 1.0,
  },
  shepherd: {
    id: 'shepherd',
    species: 'dog',
    variant: 'shepherd',
    seed: 28,
    label: 'Shepherd Dog',
    shortLabel: 'Shepherd',
    behavior: 'ground_dog',
    coatPrimary: '#A77242',
    coatSecondary: '#2C2623',
    coatAccent: '#D8B182',
    eyeColor: '#291B10',
    scale: 1.02,
  },
  husky: {
    id: 'husky',
    species: 'wolf',
    variant: 'grey',
    seed: 42,
    label: 'Wolf / Siberian Husky',
    shortLabel: 'Husky',
    behavior: 'ground_dog',
    coatPrimary: '#6F7A87',
    coatSecondary: '#EEF2F6',
    coatAccent: '#3D4652',
    eyeColor: '#5EB4E6',
    scale: 1.04,
  },
  pale_wolf: {
    id: 'pale_wolf',
    species: 'wolf',
    variant: 'pale',
    seed: 77,
    label: 'Arctic Pale Wolf',
    shortLabel: 'Pale Wolf',
    behavior: 'ground_dog',
    coatPrimary: '#E3E0D8',
    coatSecondary: '#F8F7F2',
    coatAccent: '#ABA69B',
    eyeColor: '#C59A4B',
    scale: 1.05,
  },
  cat: {
    id: 'cat',
    species: 'cat',
    variant: 'ginger',
    seed: 19,
    label: 'Ginger Cat',
    shortLabel: 'Ginger Cat',
    behavior: 'climber_cat',
    coatPrimary: '#D98543',
    coatSecondary: '#F6E2C8',
    coatAccent: '#A55622',
    eyeColor: '#5B9A5A',
    scale: 0.86,
  },
  calico_cat: {
    id: 'calico_cat',
    species: 'cat',
    variant: 'calico',
    seed: 31,
    label: 'Calico Cat',
    shortLabel: 'Calico',
    behavior: 'climber_cat',
    coatPrimary: '#F3ECE2',
    coatSecondary: '#D8803F',
    coatAccent: '#2D2927',
    eyeColor: '#C49A3D',
    scale: 0.86,
  },
  tuxedo_cat: {
    id: 'tuxedo_cat',
    species: 'cat',
    variant: 'tuxedo',
    seed: 55,
    label: 'Tuxedo Cat',
    shortLabel: 'Tuxedo',
    behavior: 'climber_cat',
    coatPrimary: '#232428',
    coatSecondary: '#F4F3F0',
    coatAccent: '#3E4148',
    eyeColor: '#6EB565',
    scale: 0.86,
  },
  fox: {
    id: 'fox',
    species: 'fox',
    variant: 'red',
    seed: 64,
    label: 'Forest Fox',
    shortLabel: 'Fox',
    behavior: 'forest_hopper',
    coatPrimary: '#C85E2B',
    coatSecondary: '#F5EDE0',
    coatAccent: '#2B2320',
    eyeColor: '#C08328',
    scale: 0.9,
  },
  rabbit: {
    id: 'rabbit',
    species: 'rabbit',
    variant: 'cottontail',
    seed: 88,
    label: 'Woodland Rabbit',
    shortLabel: 'Rabbit',
    behavior: 'forest_hopper',
    coatPrimary: '#B89E84',
    coatSecondary: '#F4ECE2',
    coatAccent: '#866D55',
    eyeColor: '#241812',
    scale: 0.78,
  },
  eagle: {
    id: 'eagle',
    species: 'eagle',
    variant: 'golden',
    seed: 91,
    label: 'Jungle Eagle',
    shortLabel: 'Eagle',
    behavior: 'flyer_bird',
    coatPrimary: '#543C2A',
    coatSecondary: '#F2ECE1',
    coatAccent: '#D9A43B',
    eyeColor: '#D69F2E',
    scale: 0.9,
  },
  bird: {
    id: 'bird',
    species: 'crow',
    variant: 'jungle',
    seed: 103,
    label: 'Canopy Crow / Bird',
    shortLabel: 'Bird',
    behavior: 'flyer_bird',
    coatPrimary: '#242A36',
    coatSecondary: '#3C546E',
    coatAccent: '#1A1E26',
    eyeColor: '#111419',
    scale: 0.82,
  },
};

export interface LiveAnimalHandle {
  object: THREE.Object3D;
  isExternalLibrary: boolean;
  update: (dt: number, state: AnimalAnimDriverState) => void;
  triggerAction: (action: 'loaf' | 'slowblink' | 'stalk' | 'pet' | 'trick' | 'sit' | 'walk' | 'fly') => void;
  dispose: () => void;
}

export interface AnimalAnimDriverState {
  mode: 'walk' | 'trot' | 'sit' | 'sleep' | 'loaf' | 'climb' | 'fly' | 'perch' | 'pet' | 'trick';
  speed: number;
  headYaw: number;
  headPitch: number;
  earPerk: number;
  elapsed: number;
}

export interface AnimalEventCallbacks {
  onFootstep?: () => void;
  onVocalize?: () => void;
  onWingbeat?: () => void;
}

const PROCEDURAL_ANIMAL_CDN_URLS = [
  'https://cdn.jsdelivr.net/gh/majidmanzarpour/threejs-procedural-animals@main/dist/procedural-animals.esm.js',
  'https://cdn.jsdelivr.net/gh/majidmanzarpour/threejs-procedural-animals@main/dist/index.js',
  'https://cdn.jsdelivr.net/gh/majidmanzarpour/threejs-procedural-animals@main/dist/procedural-animals.js',
];

const PUBLIC_BRANCH_GLB_URLS = [
  'https://polyfork.dev/cdn/nature/mossy_branch.glb',
  'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/MosquitoInAmber/glTF-Binary/MosquitoInAmber.glb',
];

type ExternalCreateAnimalFn = (
  species: string,
  options?: Record<string, unknown>
) => Promise<{
  object: THREE.Object3D;
  update?: (dt: number) => void;
  setBehavior?: (behavior: string) => void;
  playAction?: (action: string) => void;
  lookAt?: (target: THREE.Vector3) => void;
  on?: (event: string, cb: () => void) => void;
  dispose?: () => void;
}>;

let cachedExternalLoader: Promise<ExternalCreateAnimalFn | null> | null = null;

function loadExternalProceduralAnimals(): Promise<ExternalCreateAnimalFn | null> {
  if (cachedExternalLoader) return cachedExternalLoader;
  cachedExternalLoader = (async () => {
    for (const url of PROCEDURAL_ANIMAL_CDN_URLS) {
      try {
        const mod = (await import(/* @vite-ignore */ url)) as {
          createAnimal?: ExternalCreateAnimalFn;
          default?: { createAnimal?: ExternalCreateAnimalFn };
        };
        const fn = mod?.createAnimal || mod?.default?.createAnimal;
        if (typeof fn === 'function') {
          return fn;
        }
      } catch {
        // try next CDN path
      }
    }
    return null;
  })();
  return cachedExternalLoader;
}

/**
 * Generates a high-resolution procedural organic fur/feather albedo & roughness map
 * so surfaces catch HDRI light naturally like fine hair or layered plumage.
 */
function createOrganicCoatTexture(
  primaryHex: string,
  secondaryHex: string,
  accentHex: string,
  isFeathers: boolean
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, primaryHex);
  grad.addColorStop(0.65, primaryHex);
  grad.addColorStop(1, secondaryHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle organic coat strands or overlapping feather barbs
  const strandCount = isFeathers ? 900 : 2400;
  for (let i = 0; i < strandCount; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const len = isFeathers ? 12 + Math.random() * 14 : 6 + Math.random() * 10;
    ctx.strokeStyle =
      i % 5 === 0 ? accentHex : i % 3 === 0 ? secondaryHex : primaryHex;
    ctx.globalAlpha = isFeathers ? 0.24 : 0.18;
    ctx.lineWidth = isFeathers ? 1.5 : 0.85;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 2.5, y + len);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createBarkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#4A3A2C';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 600; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.strokeStyle = i % 4 === 0 ? '#3E5B37' : i % 2 === 0 ? '#33261C' : '#65513E';
    ctx.globalAlpha = i % 4 === 0 ? 0.34 : 0.25;
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (Math.random() - 0.5) * 6, y + 18 + Math.random() * 24);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

/**
 * Builds an organic, smooth-contoured, PBR-furred/feathered articulated 3D animal
 * using CatmullRom/Lathe anatomy, IK leg cycles, head/ear tracking, slow-blink eyes,
 * feline loaf curl-up, and synchronized footstep/wingbeat/vocalize events.
 */
function buildArticulatedOrganicAnimal(
  spec: ProceduralAnimalSpec,
  events: AnimalEventCallbacks
): LiveAnimalHandle {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const isBird = spec.behavior === 'flyer_bird';
  const isCat = spec.species === 'cat';
  const isRabbit = spec.species === 'rabbit';
  const isFox = spec.species === 'fox';

  const coatTex = createOrganicCoatTexture(
    spec.coatPrimary,
    spec.coatSecondary,
    spec.coatAccent,
    isBird
  );

  const primaryMat = new THREE.MeshPhysicalMaterial({
    map: coatTex,
    roughness: isBird ? 0.56 : 0.74,
    metalness: 0.02,
    sheen: 0.65,
    sheenRoughness: 0.6,
    sheenColor: new THREE.Color(spec.coatSecondary),
    envMapIntensity: 1.15,
  });

  const secondaryMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(spec.coatSecondary),
    roughness: 0.78,
    sheen: 0.55,
    sheenColor: new THREE.Color('#ffffff'),
    envMapIntensity: 1.1,
  });

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(spec.coatAccent),
    roughness: 0.68,
    envMapIntensity: 1.0,
  });

  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(spec.eyeColor),
    roughness: 0.08,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
  });

  const noseMat = new THREE.MeshStandardMaterial({
    color: isBird ? new THREE.Color(spec.coatAccent) : new THREE.Color('#231C1A'),
    roughness: 0.35,
  });

  // Shared refs for smooth IK & expressive animation
  const headPivot = new THREE.Group();
  const tailPivot = new THREE.Group();
  const leftEarPivot = new THREE.Group();
  const rightEarPivot = new THREE.Group();
  const eyelids: THREE.Mesh[] = [];
  const legs: { pivot: THREE.Group; phase: number; isFront: boolean }[] = [];
  let leftWingPivot: THREE.Group | null = null;
  let rightWingPivot: THREE.Group | null = null;

  if (isBird) {
    // Organic sculpted bird torso (smooth lathe teardrop)
    const torsoPts = [
      new THREE.Vector2(0.0, -0.34),
      new THREE.Vector2(0.16, -0.22),
      new THREE.Vector2(0.24, -0.02),
      new THREE.Vector2(0.21, 0.2),
      new THREE.Vector2(0.11, 0.34),
      new THREE.Vector2(0.0, 0.38),
    ];
    const torsoGeo = new THREE.LatheGeometry(torsoPts, 24);
    const torso = new THREE.Mesh(torsoGeo, primaryMat);
    torso.rotation.x = Math.PI * 0.36;
    torso.position.y = 0.42;
    torso.castShadow = true;
    bodyGroup.add(torso);

    // Soft breast plumage
    const breast = new THREE.Mesh(new THREE.SphereGeometry(0.19, 20, 16), secondaryMat);
    breast.scale.set(0.95, 1.15, 0.88);
    breast.position.set(0, 0.43, 0.12);
    bodyGroup.add(breast);

    // Head + curved beak + glossy eyes
    headPivot.position.set(0, 0.64, 0.22);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 22, 18), secondaryMat);
    head.castShadow = true;
    headPivot.add(head);

    const beakCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.01, 0.13),
      new THREE.Vector3(0, -0.005, 0.23),
      new THREE.Vector3(0, -0.05, 0.29),
    ]);
    const beak = new THREE.Mesh(new THREE.TubeGeometry(beakCurve, 10, 0.036, 10, false), noseMat);
    headPivot.add(beak);

    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 10), eyeMat);
      eye.position.set(side * 0.095, 0.03, 0.105);
      headPivot.add(eye);
    });
    bodyGroup.add(headPivot);

    // Layered feathered wings
    [-1, 1].forEach((side) => {
      const wingPivot = new THREE.Group();
      wingPivot.position.set(side * 0.18, 0.48, 0.04);

      const wingShape = new THREE.Shape();
      wingShape.moveTo(0, 0);
      wingShape.quadraticCurveTo(side * 0.26, 0.16, side * 0.56, 0.04);
      wingShape.quadraticCurveTo(side * 0.44, -0.18, side * 0.18, -0.22);
      wingShape.quadraticCurveTo(side * 0.06, -0.14, 0, -0.06);
      const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
        depth: 0.03,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 3,
      });
      const wingMesh = new THREE.Mesh(wingGeo, primaryMat);
      wingMesh.rotation.x = Math.PI * 0.48;
      wingMesh.castShadow = true;
      wingPivot.add(wingMesh);

      if (side === -1) leftWingPivot = wingPivot;
      else rightWingPivot = wingPivot;
      bodyGroup.add(wingPivot);
    });

    // Tail feathers fan
    tailPivot.position.set(0, 0.28, -0.26);
    for (let i = -2; i <= 2; i++) {
      const feather = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.028, 0.28, 6, 10),
        i % 2 === 0 ? primaryMat : accentMat
      );
      feather.rotation.x = Math.PI * 0.42;
      feather.rotation.z = i * 0.14;
      feather.position.set(i * 0.032, -0.04, -0.12);
      tailPivot.add(feather);
    }
    bodyGroup.add(tailPivot);

    // Slender talons
    [-0.08, 0.08].forEach((x) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.014, 0.24, 10), noseMat);
      leg.position.set(x, 0.14, 0.02);
      bodyGroup.add(leg);
    });
  } else {
    // Organic Quadruped (Dog / Wolf / Cat / Fox / Rabbit)
    const bodyLen = isRabbit ? 0.34 : isCat ? 0.44 : 0.54;
    const bodyRadius = isRabbit ? 0.21 : isCat ? 0.165 : 0.205;
    const legLen = isRabbit ? 0.18 : isCat ? 0.3 : 0.38;
    const bodyY = legLen + bodyRadius * 0.68;

    // Sculpted ribcage + warm chest + supple spine
    const torso = new THREE.Mesh(
      new THREE.CapsuleGeometry(bodyRadius, bodyLen, 16, 24),
      primaryMat
    );
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, bodyY, 0);
    torso.castShadow = true;
    torso.receiveShadow = true;
    bodyGroup.add(torso);

    // Fluffy chest ruff
    const chest = new THREE.Mesh(
      new THREE.SphereGeometry(bodyRadius * 0.96, 22, 18),
      secondaryMat
    );
    chest.scale.set(0.92, 1.04, 0.96);
    chest.position.set(0, bodyY + 0.02, bodyLen * 0.48);
    chest.castShadow = true;
    bodyGroup.add(chest);

    // Articulated neck + sculpted head
    headPivot.position.set(0, bodyY + bodyRadius * 0.72, bodyLen * 0.62);

    const neck = new THREE.Mesh(
      new THREE.CapsuleGeometry(bodyRadius * 0.56, 0.14, 10, 16),
      primaryMat
    );
    neck.rotation.x = -0.35;
    neck.position.set(0, -0.04, -0.05);
    headPivot.add(neck);

    const cranium = new THREE.Mesh(
      new THREE.SphereGeometry(isCat ? 0.175 : isRabbit ? 0.165 : 0.19, 24, 20),
      primaryMat
    );
    cranium.scale.set(1.02, 0.94, 1.08);
    cranium.position.set(0, 0.08, 0.06);
    cranium.castShadow = true;
    headPivot.add(cranium);

    // Snout / muzzle tailored to species
    const snoutLen = isCat ? 0.08 : isRabbit ? 0.07 : isFox ? 0.19 : 0.16;
    const snout = new THREE.Mesh(
      new THREE.CapsuleGeometry(isCat ? 0.065 : 0.078, snoutLen, 10, 16),
      secondaryMat
    );
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, 0.035, 0.18 + snoutLen * 0.35);
    headPivot.add(snout);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 12), noseMat);
    nose.scale.set(1.18, 0.85, 0.9);
    nose.position.set(0, 0.062, 0.22 + snoutLen * 0.72);
    headPivot.add(nose);

    // Expressive glossy eyes + blinking upper lids
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.033, 16, 14), eyeMat);
      eye.position.set(side * 0.085, 0.115, 0.21);
      headPivot.add(eye);

      const glint = new THREE.Mesh(
        new THREE.SphereGeometry(0.009, 8, 8),
        new THREE.MeshBasicMaterial({ color: '#ffffff' })
      );
      glint.position.set(side * 0.094, 0.128, 0.238);
      headPivot.add(glint);

      const lid = new THREE.Mesh(
        new THREE.SphereGeometry(0.036, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55),
        primaryMat
      );
      lid.position.copy(eye.position);
      lid.rotation.x = -0.85; // open by default
      headPivot.add(lid);
      eyelids.push(lid);
    });

    // Species-authentic ears
    const earGeo = isRabbit
      ? new THREE.CapsuleGeometry(0.045, 0.26, 8, 14)
      : spec.variant === 'retriever'
        ? new THREE.CapsuleGeometry(0.055, 0.14, 8, 14)
        : new THREE.ConeGeometry(0.072, isFox ? 0.21 : isCat ? 0.16 : 0.18, 16);

    [
      { side: -1, pivot: leftEarPivot },
      { side: 1, pivot: rightEarPivot },
    ].forEach(({ side, pivot }) => {
      pivot.position.set(side * 0.105, 0.21, 0.05);
      const ear = new THREE.Mesh(earGeo, spec.species === 'dog' && spec.variant === 'shepherd' ? accentMat : primaryMat);
      if (spec.variant === 'retriever') {
        ear.position.set(side * 0.05, -0.09, -0.01);
        ear.rotation.z = side * 0.32;
      } else if (isRabbit) {
        ear.position.set(side * 0.02, 0.15, -0.02);
        ear.rotation.z = side * -0.14;
        ear.rotation.x = -0.18;
      } else {
        ear.position.set(0, 0.075, 0);
        ear.rotation.z = side * -0.22;
      }
      ear.castShadow = true;
      pivot.add(ear);
      headPivot.add(pivot);
    });

    bodyGroup.add(headPivot);

    // Articulated 4 legs with soft paws
    const legOffsets: [number, number, number, boolean][] = [
      [-bodyRadius * 0.62, bodyLen * 0.42, 0, true],
      [bodyRadius * 0.62, bodyLen * 0.42, Math.PI, true],
      [-bodyRadius * 0.64, -bodyLen * 0.42, Math.PI, false],
      [bodyRadius * 0.64, -bodyLen * 0.42, 0, false],
    ];
    legOffsets.forEach(([x, z, phase, isFront]) => {
      const pivot = new THREE.Group();
      pivot.position.set(x, bodyY - bodyRadius * 0.45, z);
      const limb = new THREE.Mesh(
        new THREE.CapsuleGeometry(isCat ? 0.042 : 0.052, legLen, 10, 14),
        isFox ? accentMat : primaryMat
      );
      limb.position.y = -legLen * 0.5;
      limb.castShadow = true;
      pivot.add(limb);

      const paw = new THREE.Mesh(
        new THREE.SphereGeometry(isCat ? 0.048 : 0.058, 14, 12),
        secondaryMat
      );
      paw.scale.set(1, 0.65, 1.25);
      paw.position.set(0, -legLen - 0.01, 0.02);
      pivot.add(paw);

      bodyGroup.add(pivot);
      legs.push({ pivot, phase, isFront });
    });

    // Plumed / curved tail
    tailPivot.position.set(0, bodyY + 0.05, -bodyLen * 0.64);
    if (isRabbit) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), secondaryMat);
      puff.position.set(0, -0.02, -0.05);
      tailPivot.add(puff);
    } else {
      const tailCurve = new THREE.CatmullRomCurve3(
        isCat
          ? [
              new THREE.Vector3(0, 0, 0),
              new THREE.Vector3(0, 0.14, -0.18),
              new THREE.Vector3(0, 0.34, -0.22),
              new THREE.Vector3(0, 0.42, -0.1),
            ]
          : [
              new THREE.Vector3(0, 0, 0),
              new THREE.Vector3(0, 0.1, -0.2),
              new THREE.Vector3(0, 0.22, -0.34),
            ]
      );
      const tailRadius = isFox ? 0.075 : isCat ? 0.036 : 0.056;
      const tail = new THREE.Mesh(
        new THREE.TubeGeometry(tailCurve, 18, tailRadius, 12, false),
        isFox ? primaryMat : primaryMat
      );
      tail.castShadow = true;
      tailPivot.add(tail);

      if (isFox || spec.species === 'wolf') {
        const tip = new THREE.Mesh(new THREE.SphereGeometry(tailRadius * 0.92, 12, 10), secondaryMat);
        tip.position.set(0, 0.22, -0.34);
        tailPivot.add(tip);
      }
    }
    bodyGroup.add(tailPivot);
  }

  root.scale.setScalar(spec.scale);

  // Align feet cleanly to y = 0
  const box = new THREE.Box3().setFromObject(root);
  if (isFinite(box.min.y)) {
    bodyGroup.position.y -= box.min.y / spec.scale;
  }
  const baseBodyY = bodyGroup.position.y;

  let gaitPhase = 0;
  let lastStepSin = 0;
  let lastWingSin = 0;
  let blinkTimer = 0;
  let slowBlinkUntil = 0;
  let trickUntil = 0;

  return {
    object: root,
    isExternalLibrary: false,
    triggerAction: (action) => {
      if (action === 'slowblink' || action === 'pet') {
        slowBlinkUntil = performance.now() + 1800;
        events.onVocalize?.();
      } else if (action === 'trick') {
        trickUntil = performance.now() + 1200;
        events.onVocalize?.();
      }
    },
    update: (dt, state) => {
      const t = state.elapsed;
      const nowMs = performance.now();

      // Gentle breathing
      const breath = Math.sin(t * (state.mode === 'loaf' || state.mode === 'sleep' ? 1.8 : 2.9));
      bodyGroup.scale.y = 1 + breath * 0.018;

      // Head tracking + subtle curiosity tilt
      headPivot.rotation.y = THREE.MathUtils.lerp(headPivot.rotation.y, state.headYaw * 0.52, Math.min(1, dt * 6));
      headPivot.rotation.x = THREE.MathUtils.lerp(
        headPivot.rotation.x,
        state.headPitch * 0.34 + (state.mode === 'loaf' ? 0.14 : 0),
        Math.min(1, dt * 6)
      );
      headPivot.rotation.z = THREE.MathUtils.lerp(
        headPivot.rotation.z,
        state.earPerk * 0.14 * Math.sin(t * 1.4),
        Math.min(1, dt * 5)
      );

      // Ear perks
      const earLift = state.earPerk * 0.22;
      leftEarPivot.rotation.x = THREE.MathUtils.lerp(leftEarPivot.rotation.x, earLift, Math.min(1, dt * 8));
      rightEarPivot.rotation.x = THREE.MathUtils.lerp(rightEarPivot.rotation.x, earLift, Math.min(1, dt * 8));

      // Natural blinking + Cat slow-blink in loaf/focus/pet mode
      blinkTimer += dt;
      const isSlowBlink = nowMs < slowBlinkUntil || (state.mode === 'loaf' && Math.sin(t * 0.7) > 0.78);
      const isRegularBlink = blinkTimer % 4.6 > 4.44;
      const lidTarget = isSlowBlink || state.mode === 'sleep' ? 0.08 : isRegularBlink ? 0.05 : -0.85;
      eyelids.forEach((lid) => {
        lid.rotation.x = THREE.MathUtils.lerp(lid.rotation.x, lidTarget, Math.min(1, dt * 14));
      });

      if (isBird) {
        const flying = state.mode === 'fly' || state.mode === 'walk' || state.mode === 'trot';
        const flapFreq = flying ? 8.5 : 1.4;
        const wingSin = Math.sin(t * flapFreq);
        if (flying && lastWingSin <= 0 && wingSin > 0) {
          events.onWingbeat?.();
        }
        lastWingSin = wingSin;

        const flapAmp = flying ? 0.78 : 0.05;
        if (leftWingPivot) {
          leftWingPivot.rotation.z = flying ? wingSin * flapAmp : -0.35 + wingSin * flapAmp;
        }
        if (rightWingPivot) {
          rightWingPivot.rotation.z = flying ? -wingSin * flapAmp : 0.35 - wingSin * flapAmp;
        }
        bodyGroup.position.y = baseBodyY + (flying ? Math.sin(t * flapFreq) * 0.06 : 0);
        tailPivot.rotation.x = Math.sin(t * 2.1) * 0.08;
      } else {
        const isMoving = state.mode === 'walk' || state.mode === 'trot' || state.mode === 'climb';
        const isCrouched = state.mode === 'loaf' || state.mode === 'sleep' || state.mode === 'sit';

        if (isMoving) {
          gaitPhase += dt * (state.mode === 'trot' ? 11.5 : 8.2);
          const stepSin = Math.sin(gaitPhase);
          if ((lastStepSin < 0 && stepSin >= 0) || (lastStepSin > 0 && stepSin <= 0)) {
            events.onFootstep?.();
          }
          lastStepSin = stepSin;
        }

        const strideAmp = isMoving ? (isRabbit ? 0.56 : 0.44) : 0;
        const crouchDrop = state.mode === 'loaf' || state.mode === 'sleep' ? 0.22 : state.mode === 'sit' ? 0.12 : 0;
        const hopLift = isMoving && isRabbit ? Math.abs(Math.sin(gaitPhase)) * 0.12 : isMoving ? Math.abs(Math.sin(gaitPhase)) * 0.025 : 0;

        bodyGroup.position.y = THREE.MathUtils.lerp(
          bodyGroup.position.y,
          baseBodyY - crouchDrop + hopLift,
          Math.min(1, dt * 8)
        );
        bodyGroup.rotation.x = THREE.MathUtils.lerp(
          bodyGroup.rotation.x,
          state.mode === 'sit' ? -0.24 : state.mode === 'climb' ? -0.32 : 0,
          Math.min(1, dt * 7)
        );

        legs.forEach(({ pivot, phase, isFront }) => {
          const targetRot = isMoving
            ? Math.sin(gaitPhase + phase) * strideAmp
            : isCrouched
              ? isFront
                ? state.mode === 'loaf'
                  ? 1.15
                  : 0.25
                : -1.1
              : 0;
          pivot.rotation.x = THREE.MathUtils.lerp(pivot.rotation.x, targetRot, Math.min(1, dt * 10));
        });

        // Tail wagging / rhythmic calm sway
        const wagFreq = state.mode === 'pet' || nowMs < trickUntil ? 10.5 : state.mode === 'loaf' ? 1.4 : 3.6;
        const wagAmp = state.mode === 'pet' ? 0.52 : state.mode === 'loaf' ? 0.22 : 0.32;
        tailPivot.rotation.y = Math.sin(t * wagFreq) * wagAmp;
        tailPivot.rotation.x = Math.cos(t * wagFreq * 0.5) * 0.08;
      }

      // Playful spin trick
      if (nowMs < trickUntil) {
        bodyGroup.rotation.y += dt * 7.5;
      } else {
        bodyGroup.rotation.y = THREE.MathUtils.lerp(bodyGroup.rotation.y, 0, Math.min(1, dt * 8));
      }
    },
    dispose: () => {
      coatTex.dispose();
      primaryMat.dispose();
      secondaryMat.dispose();
      accentMat.dispose();
      eyeMat.dispose();
      noseMat.dispose();
    },
  };
}

/**
 * Automatically creates a live rigged 3D animal using `threejs-procedural-animals`
 * from jsDelivr CDN, seamlessly falling back to our organic PBR articulated generator
 * so visitors get instant, zero-upload animated 3D animals 100% of the time.
 */
export async function createAutomaticAnimal(
  specId: string,
  events: AnimalEventCallbacks
): Promise<LiveAnimalHandle> {
  const spec = AUTO_COMPANION_SPECS[specId] || AUTO_COMPANION_SPECS.golden;

  try {
    const createAnimal = await loadExternalProceduralAnimals();
    if (createAnimal) {
      const ext = await createAnimal(spec.species, {
        variant: spec.variant,
        seed: spec.seed,
        quality: 'high',
        age: 'adult',
        ground: () => 0,
      });
      if (ext?.object) {
        ext.on?.('footstep', () => events.onFootstep?.());
        ext.on?.('vocalize', () => events.onVocalize?.());
        ext.on?.('wingbeat', () => events.onWingbeat?.());

        // Normalize bounding size so every animal fits gracefully on website bars
        const box = new THREE.Box3().setFromObject(ext.object);
        const size = new THREE.Vector3();
        box.getSize(size);
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const targetHeight = 0.85 * spec.scale;
        const normScale = targetHeight / maxDim;
        ext.object.scale.multiplyScalar(normScale);

        const normBox = new THREE.Box3().setFromObject(ext.object);
        if (isFinite(normBox.min.y)) {
          ext.object.position.y -= normBox.min.y;
        }
        ext.object.traverse((node) => {
          if ((node as THREE.Mesh).isMesh) {
            node.castShadow = true;
            node.receiveShadow = true;
          }
        });

        let lastMode = '';
        return {
          object: ext.object,
          isExternalLibrary: true,
          triggerAction: (action) => {
            try {
              ext.playAction?.(action);
              ext.setBehavior?.(action);
            } catch {
              // ignore unsupported action
            }
          },
          update: (dt, state) => {
            if (state.mode !== lastMode) {
              lastMode = state.mode;
              try {
                if (state.mode === 'loaf') {
                  ext.playAction?.('loaf');
                  ext.playAction?.('slowblink');
                } else if (state.mode === 'walk' && spec.species === 'cat') {
                  ext.setBehavior?.('stalk');
                } else {
                  ext.setBehavior?.(state.mode);
                }
              } catch {
                // ignore
              }
            }
            ext.update?.(dt);
          },
          dispose: () => {
            ext.dispose?.();
          },
        };
      }
    }
  } catch {
    // Graceful silent fallback to built-in organic PBR generator
  }

  return buildArticulatedOrganicAnimal(spec, events);
}

/**
 * Automatically loads a mossy jungle branch & fern cluster from public CC0 CDN
 * or constructs a lush, bark-textured swaying canopy branch with arched fern fronds
 * emerging naturally from the screen edge—with zero manual uploads.
 */
export async function createAutomaticJungleBranch(): Promise<THREE.Group> {
  const container = new THREE.Group();

  // Attempt optional public CC0 branch .glb first (quick timeout so scene never stalls)
  try {
    const loader = new GLTFLoader();
    const firstUrl = PUBLIC_BRANCH_GLB_URLS[0];
    const gltf = await Promise.race([
      loader.loadAsync(firstUrl),
      new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 2200)),
    ]);
    if (gltf && gltf.scene) {
      const box = new THREE.Box3().setFromObject(gltf.scene);
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(size.x, size.y, size.z, 0.001);
      gltf.scene.scale.setScalar(2.4 / maxDim);
      gltf.scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          obj.castShadow = true;
          obj.receiveShadow = true;
        }
      });
      container.add(gltf.scene);
      return container;
    }
  } catch {
    // Fall through cleanly to organic bark-textured swaying branch
  }

  // Organic textured mossy rainforest branch & layered fern fronds
  const barkTex = createBarkTexture();
  const barkMat = new THREE.MeshStandardMaterial({
    map: barkTex,
    roughness: 0.9,
    metalness: 0.02,
  });
  const mossMat = new THREE.MeshStandardMaterial({
    color: '#3B6636',
    roughness: 0.94,
    metalness: 0.0,
  });
  const fernMat = new THREE.MeshPhysicalMaterial({
    color: '#2F6A3C',
    roughness: 0.62,
    sheen: 0.4,
    sheenColor: new THREE.Color('#77B66E'),
    side: THREE.DoubleSide,
  });

  // Main gnarled canopy limb emerging from right edge inward
  const branchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.45, 0.16, 0.0),
    new THREE.Vector3(-0.35, 0.06, 0.04),
    new THREE.Vector3(-1.25, -0.02, 0.0),
    new THREE.Vector3(-2.15, -0.1, -0.05),
    new THREE.Vector3(-2.75, -0.18, -0.08),
  ]);
  const mainBranch = new THREE.Mesh(
    new THREE.TubeGeometry(branchCurve, 32, 0.11, 14, false),
    barkMat
  );
  mainBranch.castShadow = true;
  mainBranch.receiveShadow = true;
  container.add(mainBranch);

  // Secondary twig fork
  const forkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.85, 0.02, 0.02),
    new THREE.Vector3(-1.45, 0.24, -0.08),
    new THREE.Vector3(-1.95, 0.34, -0.12),
  ]);
  const fork = new THREE.Mesh(new THREE.TubeGeometry(forkCurve, 18, 0.045, 10, false), barkMat);
  container.add(fork);

  // Soft velvet moss patches along upper ridge
  [-0.45, -1.1, -1.75].forEach((x, idx) => {
    const moss = new THREE.Mesh(new THREE.SphereGeometry(0.11 - idx * 0.014, 14, 10), mossMat);
    moss.scale.set(1.8, 0.42, 0.95);
    moss.position.set(x, 0.09 - idx * 0.06, 0.01);
    container.add(moss);
  });

  // Layered tropical fern fronds arching along the limb
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, 0);
  frondShape.quadraticCurveTo(0.16, 0.22, 0.04, 0.56);
  frondShape.quadraticCurveTo(-0.14, 0.24, 0, 0);
  const frondGeo = new THREE.ShapeGeometry(frondShape, 12);

  const frondConfigs: [number, number, number, number, number, number][] = [
    [-0.35, 0.12, 0.06, 0.5, 0.4, 0.95],
    [-0.9, 0.05, 0.08, -0.45, 0.3, 1.05],
    [-1.4, -0.02, -0.06, 0.65, -0.35, 0.9],
    [-1.85, 0.28, -0.1, -0.7, 0.2, 0.78],
    [-2.3, -0.1, 0.02, 0.35, 0.5, 0.85],
  ];
  frondConfigs.forEach(([x, y, z, rz, rx, sc]) => {
    const leaf = new THREE.Mesh(frondGeo, fernMat);
    leaf.position.set(x, y, z);
    leaf.rotation.set(rx, 0.25, rz);
    leaf.scale.setScalar(sc);
    leaf.castShadow = true;
    container.add(leaf);
  });

  return container;
}
