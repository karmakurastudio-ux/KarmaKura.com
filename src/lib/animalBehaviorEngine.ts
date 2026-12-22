import * as THREE from 'three';
import {
  AnimalBehaviorConfig,
  AnimalBehaviorState,
  AnimalPersonality,
  AnimationClipMap,
} from '../types/animalCompanion';

export interface PersonalityProfile {
  id: AnimalPersonality;
  label: string;
  summary: string;
  dwellRangeSec: [number, number];
  stateWeights: Record<AnimalBehaviorState, number>;
  gazeResponsiveness: number;
  timeScaleMultiplier: number;
  curiosityRadiusPx: number;
}

export const PERSONALITY_PROFILES: Record<AnimalPersonality, PersonalityProfile> = {
  calm: {
    id: 'calm',
    label: 'Calm',
    summary: 'Slow, steady breathing, tranquil rests, and gentle head turns.',
    dwellRangeSec: [5.5, 9.5],
    stateWeights: {
      idle: 0.38,
      sit: 0.24,
      sleep: 0.16,
      walk: 0.1,
      curious: 0.06,
      stretch: 0.04,
      happy: 0.02,
      run: 0.0,
    },
    gazeResponsiveness: 0.65,
    timeScaleMultiplier: 0.85,
    curiosityRadiusPx: 180,
  },
  playful: {
    id: 'playful',
    label: 'Playful',
    summary: 'Energetic trots, frequent happy hops, lively ear perks, and curious tilts.',
    dwellRangeSec: [2.8, 5.2],
    stateWeights: {
      idle: 0.16,
      walk: 0.24,
      run: 0.18,
      happy: 0.18,
      curious: 0.14,
      stretch: 0.06,
      sit: 0.04,
      sleep: 0.0,
    },
    gazeResponsiveness: 1.15,
    timeScaleMultiplier: 1.15,
    curiosityRadiusPx: 260,
  },
  curious: {
    id: 'curious',
    label: 'Curious',
    summary: 'Attentive cursor tracking, frequent head tilts, alert ears, and exploratory walks.',
    dwellRangeSec: [3.4, 6.2],
    stateWeights: {
      curious: 0.34,
      idle: 0.2,
      walk: 0.22,
      sit: 0.1,
      happy: 0.07,
      stretch: 0.05,
      run: 0.02,
      sleep: 0.0,
    },
    gazeResponsiveness: 1.3,
    timeScaleMultiplier: 1.0,
    curiosityRadiusPx: 300,
  },
  friendly: {
    id: 'friendly',
    label: 'Friendly',
    summary: 'Warm greetings, balanced strolls, affectionate reactions, and steady presence.',
    dwellRangeSec: [4.0, 7.2],
    stateWeights: {
      idle: 0.26,
      happy: 0.18,
      walk: 0.2,
      curious: 0.14,
      sit: 0.12,
      stretch: 0.06,
      run: 0.02,
      sleep: 0.02,
    },
    gazeResponsiveness: 1.0,
    timeScaleMultiplier: 0.98,
    curiosityRadiusPx: 240,
  },
  sleepy: {
    id: 'sleepy',
    label: 'Sleepy',
    summary: 'Long restful naps, slow blinking, soft stretches, and rare unhurried steps.',
    dwellRangeSec: [6.5, 11.5],
    stateWeights: {
      sleep: 0.42,
      sit: 0.24,
      idle: 0.18,
      stretch: 0.09,
      curious: 0.04,
      walk: 0.03,
      happy: 0.0,
      run: 0.0,
    },
    gazeResponsiveness: 0.45,
    timeScaleMultiplier: 0.72,
    curiosityRadiusPx: 140,
  },
};

export interface DiscoveredRigBones {
  head: THREE.Object3D | null;
  neck: THREE.Object3D | null;
  spine: THREE.Object3D | null;
  leftEar: THREE.Object3D | null;
  rightEar: THREE.Object3D | null;
  tailBones: THREE.Object3D[];
  blinkMorphMeshes: { mesh: THREE.Mesh; indices: number[] }[];
  baseRotations: Map<THREE.Object3D, THREE.Euler>;
  baseScales: Map<THREE.Object3D, THREE.Vector3>;
}

const CLIP_FALLBACK_PATTERNS: Record<AnimalBehaviorState, RegExp[]> = {
  idle: [/idle(?!.*hit|.*death)/i, /survey/i, /stand/i, /breathe/i, /rest/i],
  walk: [/walk/i, /stalk/i, /trot/i, /move/i, /fly/i, /glide/i],
  run: [/run/i, /gallop/i, /sprint/i, /dash/i, /fly/i],
  sit: [/sit/i, /idle_2/i, /loaf/i, /perch/i, /idle/i, /survey/i],
  sleep: [/sleep/i, /lie/i, /headlow/i, /rest/i, /idle_2/i, /idle/i],
  stretch: [/stretch/i, /eat/i, /bow/i, /yawn/i, /idle_2/i, /idle/i],
  curious: [/curious/i, /survey/i, /look/i, /idle_2/i, /alert/i, /idle/i],
  happy: [/happy/i, /jump_toidle/i, /jump/i, /play/i, /wag/i, /walk/i, /idle/i],
};

/**
 * Auto-suggests an AnimationClipMap from any loaded GLTF's available clip names.
 */
export function autoSuggestAnimationMap(clipNames: string[]): AnimationClipMap {
  const map: AnimationClipMap = {};
  if (!clipNames.length) return map;

  (Object.keys(CLIP_FALLBACK_PATTERNS) as AnimalBehaviorState[]).forEach((state) => {
    const patterns = CLIP_FALLBACK_PATTERNS[state];
    for (const pattern of patterns) {
      const match = clipNames.find((name) => pattern.test(name));
      if (match) {
        map[state] = match;
        return;
      }
    }
    map[state] = clipNames[0];
  });

  return map;
}

/**
 * Inspects a loaded glTF scene graph to locate anatomical bones and eye-blink morph targets
 * for natural gaze tracking, ear perks, tail sway, breathing, and blinking.
 */
export function discoverRigAnatomy(root: THREE.Object3D): DiscoveredRigBones {
  let head: THREE.Object3D | null = null;
  let neck: THREE.Object3D | null = null;
  let spine: THREE.Object3D | null = null;
  let leftEar: THREE.Object3D | null = null;
  let rightEar: THREE.Object3D | null = null;
  const tailBones: THREE.Object3D[] = [];
  const blinkMorphMeshes: { mesh: THREE.Mesh; indices: number[] }[] = [];
  const baseRotations = new Map<THREE.Object3D, THREE.Euler>();
  const baseScales = new Map<THREE.Object3D, THREE.Vector3>();

  root.traverse((obj) => {
    const name = obj.name || '';
    const isBoneOrNode = (obj as THREE.Bone).isBone || obj.type === 'Bone' || obj.type === 'Object3D';

    if (isBoneOrNode && name) {
      if (!head && /(^|[|._-])head($|[|._0-9])/i.test(name) && !/end/i.test(name)) {
        head = obj;
      } else if (!neck && /(^|[|._-])neck(1|2|_04)?($|[|._0-9])/i.test(name)) {
        neck = obj;
      } else if (!spine && /(^|[|._-])(spine|chest|torso)(1|01|_02)?($|[|._0-9])/i.test(name)) {
        spine = obj;
      } else if (!leftEar && /ear.*(\.l|left|_l)/i.test(name) && !/end|3|4/i.test(name)) {
        leftEar = obj;
      } else if (!rightEar && /ear.*(\.r|right|_r)/i.test(name) && !/end|3|4/i.test(name)) {
        rightEar = obj;
      } else if (/tail/i.test(name) && !/end/i.test(name) && tailBones.length < 4) {
        tailBones.push(obj);
      }
    }

    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && mesh.morphTargetDictionary && mesh.morphTargetInfluences) {
      const indices: number[] = [];
      Object.entries(mesh.morphTargetDictionary).forEach(([morphName, idx]) => {
        if (/blink|eye.*close|eyelid/i.test(morphName)) {
          indices.push(idx);
        }
      });
      if (indices.length > 0) {
        blinkMorphMeshes.push({ mesh, indices });
      }
    }
  });

  [head, neck, spine, leftEar, rightEar, ...tailBones].forEach((bone) => {
    if (bone) {
      baseRotations.set(bone, bone.rotation.clone());
      baseScales.set(bone, bone.scale.clone());
    }
  });

  return {
    head,
    neck,
    spine,
    leftEar,
    rightEar,
    tailBones,
    blinkMorphMeshes,
    baseRotations,
    baseScales,
  };
}

/**
 * Deterministic Behaviour & Personality State Machine decoupled from any AI model.
 * Drives authentic AnimationMixer clip cross-fading plus subtle anatomical micro-life.
 */
export class AnimalBehaviorController {
  private static readonly MIN_TRANSITION_GAP_SEC = 0.14;

  private mixer: THREE.AnimationMixer;
  private clips: THREE.AnimationClip[];
  private animationMap: AnimationClipMap;
  private personality: AnimalPersonality;
  private config: AnimalBehaviorConfig;
  private anatomy: DiscoveredRigBones;
  private root: THREE.Object3D;
  private clipKeyframedNodes = new Map<string, Set<string>>();

  private activeState: AnimalBehaviorState = 'idle';
  private forcedState: AnimalBehaviorState | null = null;
  private currentAction: THREE.AnimationAction | null = null;
  private activeClipName: string | null = null;
  private lastTransitionAt = -10;
  private dwellTimer = 4.0;
  private reactionOverrideUntil = 0;
  private elapsed = 0;
  private blinkPhase = 0;
  private nextBlinkIn = 3.2;
  private smoothGazeX = 0;
  private smoothGazeY = 0;
  private smoothProximity = 0;
  private rngSeed = 1337;
  private baseRootScaleY = 1;
  private baseRootPosY = 0;

  constructor(options: {
    root: THREE.Object3D;
    clips: THREE.AnimationClip[];
    animationMap: AnimationClipMap;
    personality: AnimalPersonality;
    config: AnimalBehaviorConfig;
    initialState?: AnimalBehaviorState;
  }) {
    this.root = options.root;
    this.baseRootScaleY = Number.isFinite(options.root.scale.y) && options.root.scale.y > 0 ? options.root.scale.y : 1;
    this.baseRootPosY = Number.isFinite(options.root.position.y) ? options.root.position.y : 0;
    this.mixer = new THREE.AnimationMixer(options.root);
    this.clips = (options.clips || []).filter(
      (c) => Boolean(c) && Number.isFinite(c.duration) && c.duration > 0.02 && Array.isArray(c.tracks) && c.tracks.length > 0
    );
    this.clips.forEach((clip) => {
      const nodes = new Set<string>();
      clip.tracks.forEach((track) => {
        const nodeName = track.name.split('.')[0];
        if (nodeName) nodes.add(nodeName);
      });
      this.clipKeyframedNodes.set(clip.name, nodes);
    });
    this.animationMap = options.animationMap;
    this.personality = options.personality;
    this.config = options.config;
    this.anatomy = discoverRigAnatomy(options.root);
    this.rngSeed = Math.floor((Date.now() % 100000) + this.clips.length * 97);

    const startState = options.initialState || 'idle';
    this.transitionTo(startState, 0.05, true);
  }

  public hasValidAnimation(): boolean {
    return this.clips.length > 0;
  }

  private nextRandom(): number {
    // Deterministic LCG for smooth reproducible state cadence without jitter
    this.rngSeed = (this.rngSeed * 1664525 + 1013904223) % 4294967296;
    return this.rngSeed / 4294967296;
  }

  public getActiveState(): AnimalBehaviorState {
    return this.activeState;
  }

  public setPersonality(personality: AnimalPersonality): void {
    this.personality = personality;
  }

  public setAnimationMap(animationMap: AnimationClipMap): void {
    this.animationMap = animationMap;
    this.transitionTo(this.activeState, 0.3, true);
  }

  public setBehaviorConfig(config: AnimalBehaviorConfig): void {
    this.config = config;
  }

  public setForcedState(state: AnimalBehaviorState | null): void {
    this.forcedState = state;
    if (state) {
      this.transitionTo(state, 0.35, true);
    }
  }

  public triggerReaction(state: 'happy' | 'curious' | 'stretch' | 'sleep', durationSec = 2.6): void {
    this.reactionOverrideUntil = this.elapsed + durationSec;
    this.transitionTo(state, 0.24, true);
  }

  private resolveClip(state: AnimalBehaviorState): THREE.AnimationClip | null {
    if (!this.clips.length) return null;

    const mappedName = this.animationMap[state];
    if (mappedName) {
      const exact = this.clips.find((c) => c.name === mappedName);
      if (exact) return exact;
    }

    const patterns = CLIP_FALLBACK_PATTERNS[state];
    for (const pattern of patterns) {
      const matched = this.clips.find((c) => pattern.test(c.name));
      if (matched) return matched;
    }

    return this.clips[0];
  }

  private getStateTimeScale(state: AnimalBehaviorState): number {
    const profile = PERSONALITY_PROFILES[this.personality];
    const base = profile.timeScaleMultiplier;
    switch (state) {
      case 'sleep':
        return base * 0.42;
      case 'sit':
        return base * 0.68;
      case 'stretch':
        return base * 0.78;
      case 'curious':
        return base * 0.92;
      case 'run':
        return base * 1.2;
      case 'happy':
        return base * 1.12;
      default:
        return base;
    }
  }

  public transitionTo(nextState: AnimalBehaviorState, fadeDuration = 0.42, force = false): void {
    if (
      !force &&
      this.currentAction &&
      this.activeState === nextState &&
      this.elapsed - this.lastTransitionAt < AnimalBehaviorController.MIN_TRANSITION_GAP_SEC
    ) {
      return;
    }

    this.activeState = nextState;
    const clip = this.resolveClip(nextState);
    if (!clip) {
      this.activeClipName = null;
      return;
    }

    const safeFade = Number.isFinite(fadeDuration)
      ? THREE.MathUtils.clamp(fadeDuration, 0.05, 1.2)
      : 0.42;

    const nextAction = this.mixer.clipAction(clip);
    const desiredScale = this.getStateTimeScale(nextState);
    nextAction.timeScale = Number.isFinite(desiredScale) ? THREE.MathUtils.clamp(desiredScale, 0.15, 2.5) : 1;

    if (this.currentAction === nextAction) {
      if (!nextAction.isRunning()) {
        nextAction.reset().setEffectiveWeight(1).play();
      }
      this.activeClipName = clip.name;
      return;
    }

    nextAction.enabled = true;
    nextAction.reset();
    nextAction.setEffectiveWeight(1);
    nextAction.play();

    if (this.currentAction && this.currentAction.isRunning()) {
      this.currentAction.crossFadeTo(nextAction, safeFade, true);
    } else if (safeFade > 0.05) {
      nextAction.fadeIn(safeFade);
    }

    this.currentAction = nextAction;
    this.activeClipName = clip.name;
    this.lastTransitionAt = this.elapsed;
  }

  private pickNextAutonomousState(): AnimalBehaviorState {
    const profile = PERSONALITY_PROFILES[this.personality];
    const entries = Object.entries(profile.stateWeights) as [AnimalBehaviorState, number][];
    const total = entries.reduce((sum, [, w]) => sum + w, 0) || 1;
    let roll = this.nextRandom() * total;
    for (const [state, weight] of entries) {
      roll -= weight;
      if (roll <= 0) return state;
    }
    return 'idle';
  }

  private applySafeBoneOffset(
    bone: THREE.Object3D | null,
    dx: number,
    dy: number,
    dz: number
  ): void {
    if (!bone) return;
    const keyframedNodes = this.activeClipName
      ? this.clipKeyframedNodes.get(this.activeClipName)
      : undefined;
    const isAnimatedByClip = Boolean(keyframedNodes && bone.name && keyframedNodes.has(bone.name));

    if (!isAnimatedByClip) {
      const base = this.anatomy.baseRotations.get(bone);
      if (base) {
        bone.rotation.copy(base);
      }
    }

    bone.rotation.x += THREE.MathUtils.clamp(dx, -0.45, 0.45);
    bone.rotation.y += THREE.MathUtils.clamp(dy, -0.55, 0.55);
    bone.rotation.z += THREE.MathUtils.clamp(dz, -0.38, 0.38);
  }

  public update(
    rawDt: number,
    inputs: {
      gazeX: number; // -1 to 1
      gazeY: number; // -1 to 1
      proximity: number; // 0 (far) to 1 (cursor right next to companion)
      reducedMotion?: boolean;
      focusAnchored?: boolean;
    }
  ): void {
    const safeRawDt = Number.isFinite(rawDt) ? rawDt : 0;
    const dt = Math.min(Math.max(safeRawDt, 0), 0.05);
    this.elapsed += dt;

    if (inputs.reducedMotion) {
      // Gentle minimal breathing without rapid motion
      this.mixer.update(dt * 0.15);
      return;
    }

    const safeGazeX = Number.isFinite(inputs.gazeX) ? THREE.MathUtils.clamp(inputs.gazeX, -1, 1) : 0;
    const safeGazeY = Number.isFinite(inputs.gazeY) ? THREE.MathUtils.clamp(inputs.gazeY, -1, 1) : 0;
    const safeProximity = Number.isFinite(inputs.proximity)
      ? THREE.MathUtils.clamp(inputs.proximity, 0, 1)
      : 0;

    // 1. State Machine Step
    const profile = PERSONALITY_PROFILES[this.personality];
    if (this.forcedState) {
      if (this.activeState !== this.forcedState) {
        this.transitionTo(this.forcedState, 0.35);
      }
    } else if (this.elapsed < this.reactionOverrideUntil) {
      // Hold triggered user reaction (pet / stretch / greeting)
    } else if (inputs.focusAnchored) {
      if (this.activeState !== 'sit' && this.activeState !== 'sleep' && this.activeState !== 'idle') {
        this.transitionTo('sit', 0.5);
      }
    } else {
      // Cursor proximity nudges companion into attentive curiosity
      if (safeProximity > 0.72 && this.activeState === 'sleep') {
        this.transitionTo('curious', 0.45);
        this.dwellTimer = 3.2;
      } else {
        this.dwellTimer -= dt;
        if (this.dwellTimer <= 0) {
          const next = this.pickNextAutonomousState();
          const [minDwell, maxDwell] = profile.dwellRangeSec;
          this.dwellTimer = minDwell + this.nextRandom() * (maxDwell - minDwell);
          this.transitionTo(next, 0.48);
        }
      }
    }

    // 2. Advance authentic skeletal AnimationMixer
    this.mixer.update(dt);

    // 3. Layer subtle anatomical micro-life on top of the active pose
    const gazeLerp = Math.min(1, dt * 5.2 * profile.gazeResponsiveness);
    this.smoothGazeX = THREE.MathUtils.lerp(this.smoothGazeX, safeGazeX, gazeLerp);
    this.smoothGazeY = THREE.MathUtils.lerp(this.smoothGazeY, safeGazeY, gazeLerp);
    this.smoothProximity = THREE.MathUtils.lerp(
      this.smoothProximity,
      safeProximity,
      Math.min(1, dt * 6)
    );

    const breathFreq = this.activeState === 'sleep' ? 1.45 : this.activeState === 'run' ? 4.2 : 2.35;
    const breathWave = Math.sin(this.elapsed * breathFreq);
    const breathAmp = 0.014 * this.config.breathingIntensity;

    // Gentle chest/body breathing expansion
    this.root.scale.y = this.baseRootScaleY * (1 + breathWave * breathAmp);

    // Subtle sleeping/sitting posture settle if model has limited clips
    const crouchOffset =
      this.activeState === 'sleep' ? -0.055 : this.activeState === 'sit' ? -0.025 : 0;
    const happyHop =
      this.activeState === 'happy' ? Math.abs(Math.sin(this.elapsed * 5.5)) * 0.035 : 0;
    this.root.position.y = THREE.MathUtils.lerp(
      this.root.position.y,
      this.baseRootPosY + crouchOffset + happyHop,
      Math.min(1, dt * 6)
    );

    // Anatomical head & neck gaze tracking (guarded against cumulative drift)
    const gazeWeight = this.config.gazeStrength * (this.activeState === 'sleep' ? 0.12 : 1.0);
    if (this.anatomy.head) {
      const curiosityTilt =
        (this.activeState === 'curious' ? 0.16 : 0) +
        this.smoothProximity * 0.09 * Math.sin(this.elapsed * 1.3);
      this.applySafeBoneOffset(
        this.anatomy.head,
        -this.smoothGazeY * 0.22 * gazeWeight,
        this.smoothGazeX * 0.36 * gazeWeight,
        curiosityTilt
      );
    }
    if (this.anatomy.neck) {
      this.applySafeBoneOffset(
        this.anatomy.neck,
        -this.smoothGazeY * 0.1 * gazeWeight,
        this.smoothGazeX * 0.18 * gazeWeight,
        0
      );
    }

    // Alert ear perks on proximity or curiosity
    const earPerkAngle =
      (this.activeState === 'curious' ? 0.16 : 0) +
      this.smoothProximity * 0.14 +
      Math.sin(this.elapsed * 1.9) * 0.025;
    this.applySafeBoneOffset(this.anatomy.leftEar, earPerkAngle, 0, 0);
    this.applySafeBoneOffset(this.anatomy.rightEar, earPerkAngle, 0, 0);

    // Expressive tail wagging / calm sway
    if (this.anatomy.tailBones.length > 0) {
      const tailFreq =
        this.activeState === 'happy' ? 9.2 : this.activeState === 'sleep' ? 1.1 : 3.1;
      const tailAmp =
        this.activeState === 'happy'
          ? 0.32
          : this.activeState === 'sleep'
            ? 0.04
            : 0.12 + this.smoothProximity * 0.12;
      this.anatomy.tailBones.forEach((bone, idx) => {
        this.applySafeBoneOffset(
          bone,
          0,
          Math.sin(this.elapsed * tailFreq - idx * 0.45) * tailAmp,
          0
        );
      });
    }

    // Natural eye blinking via morph targets when supported by the rig
    this.nextBlinkIn -= dt;
    if (this.nextBlinkIn <= 0) {
      this.blinkPhase = 1.0;
      const baseInterval = Math.max(1.8, 1 / Math.max(0.08, this.config.blinkRate));
      this.nextBlinkIn = baseInterval * (0.65 + this.nextRandom() * 0.8);
    }
    if (this.blinkPhase > 0) {
      this.blinkPhase = Math.max(0, this.blinkPhase - dt * 6.5);
    }
    const blinkValue =
      this.activeState === 'sleep'
        ? 0.92
        : Math.sin(this.blinkPhase * Math.PI);
    if (this.anatomy.blinkMorphMeshes.length > 0) {
      this.anatomy.blinkMorphMeshes.forEach(({ mesh, indices }) => {
        if (!mesh.morphTargetInfluences) return;
        indices.forEach((idx) => {
          mesh.morphTargetInfluences![idx] = blinkValue;
        });
      });
    }
  }

  public dispose(): void {
    this.mixer.stopAllAction();
    this.mixer.uncacheRoot(this.root);
  }
}
