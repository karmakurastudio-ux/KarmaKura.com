import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AnimalBehaviorConfig,
  AnimalBehaviorState,
  AnimalPersonality,
  AnimalViewerMetrics,
  AnimationClipMap,
  RenderQuality,
} from '../types/animalCompanion';
import { AnimalBehaviorController } from '../lib/animalBehaviorEngine';
import { CompanionSilhouetteSvg } from './CompanionSilhouettes';

THREE.Cache.enabled = true;

const DRACO_DECODER_PATH = 'https://www.gstatic.com/draco/versioned/decoders/1.5.6/';
const BASIS_TRANSCODER_PATH =
  'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/libs/basis/';

export interface AnimalViewerProps {
  modelUrl: string;
  fallbackImageUrl: string;
  altLabel?: string;
  animationMap?: AnimationClipMap;
  personality?: AnimalPersonality;
  behaviorConfig?: AnimalBehaviorConfig;
  forcedState?: AnimalBehaviorState | null;
  reactionSignal?: { id: number; state: 'happy' | 'curious' | 'stretch' | 'sleep' } | null;
  gazeRef?: React.RefObject<{ x: number; y: number; proximity: number }>;
  quality?: RenderQuality;
  interactiveOrbit?: boolean;
  transparentBackground?: boolean;
  focusAnchored?: boolean;
  reducedMotion?: boolean;
  enableWebGPU?: boolean;
  lazy?: boolean;
  cosmeticGoldenCollar?: boolean;
  cosmeticFireflyGlow?: boolean;
  className?: string;
  onClipsLoaded?: (info: {
    clips: string[];
    triangleCount: number;
    boneCount: number;
    hasDraco: boolean;
    hasKtx2: boolean;
  }) => void;
  onStateChange?: (state: AnimalBehaviorState) => void;
  onMetrics?: (metrics: AnimalViewerMetrics) => void;
  onError?: (message: string) => void;
}

const DEFAULT_BEHAVIOR_CONFIG: AnimalBehaviorConfig = {
  scale: 1,
  yOffset: 0,
  rotationY: 0.35,
  gazeStrength: 0.72,
  blinkRate: 0.22,
  breathingIntensity: 1,
  soundProfile: 'dog',
};

function isSoftwareWebGL(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    if (!debugExt) return false;
    const rendererName = String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|Software|Mesa OffScreen/i.test(rendererName);
  } catch {
    return false;
  }
}

function resolveInitialQuality(
  requested: RenderQuality,
  softwareGl: boolean
): Exclude<RenderQuality, 'auto'> {
  if (requested !== 'auto') return requested;
  if (softwareGl) return 'low';
  if (typeof window !== 'undefined' && window.innerWidth < 768) return 'medium';
  return 'high';
}

function getQualityParams(tier: Exclude<RenderQuality, 'auto'>) {
  if (tier === 'high') {
    return { maxDpr: 2, shadowMapSize: 1024, shadowsEnabled: true, antialias: true };
  }
  if (tier === 'medium') {
    return { maxDpr: 1.5, shadowMapSize: 512, shadowsEnabled: true, antialias: true };
  }
  return { maxDpr: 1, shadowMapSize: 256, shadowsEnabled: false, antialias: false };
}

function countSceneStats(root: THREE.Object3D): { triangles: number; bones: number } {
  let triangles = 0;
  let bones = 0;
  root.traverse((obj) => {
    if ((obj as THREE.Bone).isBone || obj.type === 'Bone') {
      bones += 1;
    }
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry) {
      const geo = mesh.geometry;
      if (geo.index) {
        triangles += Math.floor(geo.index.count / 3);
      } else if (geo.attributes.position) {
        triangles += Math.floor(geo.attributes.position.count / 3);
      }
    }
  });
  return { triangles, bones };
}

function disposeObject3D(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.geometry?.dispose();
      const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      materials.forEach((mat) => {
        if (!mat) return;
        const std = mat as THREE.MeshStandardMaterial;
        std.map?.dispose();
        std.normalMap?.dispose();
        std.roughnessMap?.dispose();
        std.metalnessMap?.dispose();
        std.aoMap?.dispose();
        std.emissiveMap?.dispose();
        mat.dispose();
      });
    }
  });
}

type AnyRenderer = {
  domElement: HTMLCanvasElement;
  setPixelRatio: (ratio: number) => void;
  setSize: (w: number, h: number, updateStyle?: boolean) => void;
  render: (scene: THREE.Scene, camera: THREE.Camera) => void;
  dispose: () => void;
  shadowMap?: { enabled: boolean; type?: THREE.ShadowMapType };
  toneMapping?: THREE.ToneMapping;
  toneMappingExposure?: number;
  outputColorSpace?: string;
};

/**
 * Reusable Production 3D AnimalViewer
 * - Pure Three.js with progressive WebGPU enhancement + automatic WebGL2/WebGL1 fallback + 2D studio portrait fallback
 * - Supports GLB/glTF, Draco geometry compression, KTX2 textures, AnimationMixer, PBR + PMREM HDRI + soft shadows
 * - Adaptive quality throttling, FPS monitoring, IntersectionObserver lazy loading, and full GPU disposal
 */
export const AnimalViewer: React.FC<AnimalViewerProps> = ({
  modelUrl,
  fallbackImageUrl,
  altLabel = 'Virtual animal companion',
  animationMap = {},
  personality = 'calm',
  behaviorConfig = DEFAULT_BEHAVIOR_CONFIG,
  forcedState = null,
  reactionSignal = null,
  gazeRef,
  quality = 'auto',
  interactiveOrbit = false,
  transparentBackground = true,
  focusAnchored = false,
  reducedMotion = false,
  enableWebGPU = true,
  lazy = true,
  cosmeticGoldenCollar = false,
  cosmeticFireflyGlow = false,
  className = '',
  onClipsLoaded,
  onStateChange,
  onMetrics,
  onError,
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(!lazy);
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'fallback'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [fallbackImgError, setFallbackImgError] = useState(false);

  useEffect(() => {
    setFallbackImgError(false);
  }, [fallbackImageUrl]);

  const controllerRef = useRef<AnimalBehaviorController | null>(null);
  const focusRef = useRef(focusAnchored);
  focusRef.current = focusAnchored;
  const reducedRef = useRef(reducedMotion);
  reducedRef.current = reducedMotion;
  const collarRef = useRef(cosmeticGoldenCollar);
  collarRef.current = cosmeticGoldenCollar;
  const fireflyRef = useRef(cosmeticFireflyGlow);
  fireflyRef.current = cosmeticFireflyGlow;
  const configRef = useRef(behaviorConfig);
  configRef.current = behaviorConfig;
  const callbacksRef = useRef({ onClipsLoaded, onStateChange, onMetrics, onError });
  callbacksRef.current = { onClipsLoaded, onStateChange, onMetrics, onError };

  // Lazy load via IntersectionObserver so 3D assets never block initial page paint
  useEffect(() => {
    if (!lazy || inView) return;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: '120px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [lazy, inView]);

  // Live prop synchronization without tearing down the GPU context
  useEffect(() => {
    controllerRef.current?.setPersonality(personality);
  }, [personality]);

  useEffect(() => {
    controllerRef.current?.setAnimationMap(animationMap);
  }, [animationMap]);

  useEffect(() => {
    controllerRef.current?.setBehaviorConfig(behaviorConfig);
  }, [behaviorConfig]);

  useEffect(() => {
    controllerRef.current?.setForcedState(forcedState);
  }, [forcedState]);

  useEffect(() => {
    if (reactionSignal) {
      controllerRef.current?.triggerReaction(reactionSignal.state, 2.5);
    }
  }, [reactionSignal]);

  // Core Three.js Renderer + GLTF/Draco/KTX2 Pipeline
  useEffect(() => {
    if (!inView) return;
    const host = hostRef.current;
    if (!host) return;

    if (!modelUrl || reducedMotion) {
      setStatus('fallback');
      callbacksRef.current.onMetrics?.({
        rendererBackend: 'fallback-2d',
        fps: 0,
        activeQuality: 'low',
        triangleCount: 0,
        clipCount: 0,
        boneCount: 0,
        hasDraco: false,
        hasKtx2: false,
        loadTimeMs: 0,
      });
      return;
    }

    let disposed = false;
    let rafId = 0;
    let renderer: AnyRenderer | null = null;
    let webglRenderer: THREE.WebGLRenderer | null = null;
    let controls: OrbitControls | null = null;
    let pmrem: THREE.PMREMGenerator | null = null;
    let envTex: THREE.Texture | null = null;
    let dracoLoader: DRACOLoader | null = null;
    let ktx2Loader: KTX2Loader | null = null;
    let loadedModelRoot: THREE.Object3D | null = null;
    let resizeObserver: ResizeObserver | null = null;

    setStatus('loading');
    setErrorMessage(null);
    setLoadProgress(6);

    const startTime = performance.now();

    const boot = async () => {
      const width = Math.max(host.clientWidth, 160);
      const height = Math.max(host.clientHeight, 160);

      let backend: AnimalViewerMetrics['rendererBackend'] = 'webgl2';
      let softwareGl = false;

      // Progressive WebGPU Enhancement (only when requested, supported, and non-transparent studio or supported alpha)
      const navWithGpu = navigator as Navigator & { gpu?: { requestAdapter?: () => Promise<unknown> } };
      let webgpuReady = false;
      if (enableWebGPU && typeof navWithGpu.gpu?.requestAdapter === 'function') {
        try {
          const adapter = await navWithGpu.gpu.requestAdapter();
          if (adapter && !disposed) {
            const webgpuModule = (await import('three/webgpu')) as unknown as {
              WebGPURenderer?: new (opts: Record<string, unknown>) => AnyRenderer & {
                init: () => Promise<void>;
              };
            };
            if (webgpuModule?.WebGPURenderer) {
              const gpuRenderer = new webgpuModule.WebGPURenderer({
                antialias: true,
                alpha: transparentBackground,
                powerPreference: 'high-performance',
              });
              await gpuRenderer.init();
              if (!disposed) {
                renderer = gpuRenderer;
                backend = 'webgpu';
                webgpuReady = true;
              } else {
                gpuRenderer.dispose();
                return;
              }
            }
          }
        } catch {
          // Gracefully fall back to WebGL2/WebGL1
        }
      }

      if (!webgpuReady) {
        try {
          const glRenderer = new THREE.WebGLRenderer({
            antialias: quality !== 'low',
            alpha: transparentBackground,
            powerPreference: 'high-performance',
          });
          webglRenderer = glRenderer;
          renderer = glRenderer;
          softwareGl = isSoftwareWebGL(glRenderer);
          backend = glRenderer.capabilities.isWebGL2 ? 'webgl2' : 'webgl';
        } catch (err) {
          if (!disposed) {
            setStatus('fallback');
            setErrorMessage(err instanceof Error ? err.message : 'WebGL unavailable on this device.');
            callbacksRef.current.onError?.('WebGL unavailable; switched to 2D portrait fallback.');
          }
          return;
        }
      }

      if (disposed || !renderer) return;

      let activeQuality = resolveInitialQuality(quality, softwareGl);
      const qParams = getQualityParams(activeQuality);

      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, qParams.maxDpr));
      renderer.setSize(width, height);
      if ('outputColorSpace' in renderer) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }
      if ('toneMapping' in renderer) {
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
      }
      if (renderer.shadowMap) {
        renderer.shadowMap.enabled = qParams.shadowsEnabled;
        if (webglRenderer) {
          webglRenderer.shadowMap.type = THREE.PCFSoftShadowMap;
        }
      }

      const canvas = renderer.domElement;
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      canvas.style.outline = 'none';
      host.innerHTML = '';
      host.appendChild(canvas);

      const handleContextLost = (e: Event) => {
        e.preventDefault();
        setContextLost(true);
      };
      const handleContextRestored = () => {
        setContextLost(false);
      };
      canvas.addEventListener('webglcontextlost', handleContextLost);
      canvas.addEventListener('webglcontextrestored', handleContextRestored);

      const scene = new THREE.Scene();

      // Prefiltered Studio HDRI IBL Reflections (WebGL PMREM)
      if (webglRenderer) {
        pmrem = new THREE.PMREMGenerator(webglRenderer);
        envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
      }

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.08, 60);
      camera.position.set(0, 0.95, 3.05);
      camera.lookAt(0, 0.45, 0);

      // Calibrated Three-Point Photorealistic Lighting (Warm Key + Cool Fill + Canopy Rim)
      const hemiLight = new THREE.HemisphereLight('#FFF8EE', '#32483E', 1.12);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight('#FFF0D6', 1.85);
      keyLight.position.set(3.8, 6.2, 4.6);
      keyLight.castShadow = qParams.shadowsEnabled;
      keyLight.shadow.mapSize.set(qParams.shadowMapSize, qParams.shadowMapSize);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 18;
      keyLight.shadow.camera.left = -2.2;
      keyLight.shadow.camera.right = 2.2;
      keyLight.shadow.camera.top = 2.2;
      keyLight.shadow.camera.bottom = -2.2;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.radius = 3.5;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#B6E4D8', 0.65);
      rimLight.position.set(-4.2, 2.8, -3.5);
      scene.add(rimLight);

      // Ground contact shadow catcher
      const shadowCatcher = new THREE.Mesh(
        new THREE.CircleGeometry(1.45, 32),
        new THREE.ShadowMaterial({ opacity: 0.24 })
      );
      shadowCatcher.rotation.x = -Math.PI / 2;
      shadowCatcher.position.y = 0.002;
      shadowCatcher.receiveShadow = true;
      scene.add(shadowCatcher);

      // Optional studio pedestal subtle ring (only when interactiveOrbit studio mode is enabled)
      if (interactiveOrbit) {
        const ring = new THREE.Mesh(
          new THREE.RingGeometry(0.95, 0.97, 48),
          new THREE.MeshBasicMaterial({
            color: '#C7A97A',
            transparent: true,
            opacity: 0.32,
            side: THREE.DoubleSide,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.004;
        scene.add(ring);
      }

      // Optional Karmakura Cosmetics (Golden Collar + Firefly Night Glow)
      const stageRoot = new THREE.Group();
      scene.add(stageRoot);

      const goldenCollar = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.018, 10, 28),
        new THREE.MeshStandardMaterial({
          color: '#E5B94E',
          metalness: 0.85,
          roughness: 0.22,
          emissive: '#7A5411',
          emissiveIntensity: 0.22,
        })
      );
      goldenCollar.position.set(0, 0.62, 0.24);
      goldenCollar.rotation.x = Math.PI * 0.42;
      goldenCollar.visible = collarRef.current;
      stageRoot.add(goldenCollar);

      const fireflyGroup = new THREE.Group();
      const fireflies: { mesh: THREE.Mesh; phase: number; radius: number; speed: number }[] = [];
      const fireflyMat = new THREE.MeshBasicMaterial({
        color: '#FDE68A',
        transparent: true,
        opacity: 0.85,
      });
      for (let i = 0; i < 8; i++) {
        const fMesh = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), fireflyMat);
        fireflyGroup.add(fMesh);
        fireflies.push({
          mesh: fMesh,
          phase: (i / 8) * Math.PI * 2,
          radius: 0.62 + (i % 3) * 0.2,
          speed: 0.75 + (i % 4) * 0.2,
        });
      }
      fireflyGroup.visible = fireflyRef.current;
      stageRoot.add(fireflyGroup);

      if (interactiveOrbit) {
        controls = new OrbitControls(camera, canvas);
        controls.enableDamping = true;
        controls.dampingFactor = 0.07;
        controls.enablePan = false;
        controls.minDistance = 1.4;
        controls.maxDistance = 6.2;
        controls.maxPolarAngle = Math.PI * 0.52;
        controls.target.set(0, 0.52, 0);
        controls.update();
      }

      // Configure GLTFLoader with Draco + KTX2 compression decoders
      const gltfLoader = new GLTFLoader();
      dracoLoader = new DRACOLoader();
      dracoLoader.setDecoderPath(DRACO_DECODER_PATH);
      gltfLoader.setDRACOLoader(dracoLoader);

      if (webglRenderer) {
        try {
          ktx2Loader = new KTX2Loader();
          ktx2Loader.setTranscoderPath(BASIS_TRANSCODER_PATH);
          ktx2Loader.detectSupport(webglRenderer);
          gltfLoader.setKTX2Loader(ktx2Loader);
        } catch {
          // KTX2 optional if transcoder unavailable
        }
      }

      try {
        const gltf = await new Promise<import('three/addons/loaders/GLTFLoader.js').GLTF>(
          (resolve, reject) => {
            gltfLoader.load(
              modelUrl,
              resolve,
              (evt) => {
                if (disposed) return;
                if (evt.lengthComputable && evt.total > 0) {
                  setLoadProgress(Math.min(96, Math.round((evt.loaded / evt.total) * 100)));
                } else {
                  setLoadProgress((prev) => Math.min(90, prev + 8));
                }
              },
              reject
            );
          }
        );

        if (disposed) {
          disposeObject3D(gltf.scene);
          return;
        }

        const model = gltf.scene;
        loadedModelRoot = model;

        // Normalize bounding size and ground feet cleanly at y = 0
        const rawBox = new THREE.Box3().setFromObject(model);
        const rawSize = new THREE.Vector3();
        const rawCenter = new THREE.Vector3();
        rawBox.getSize(rawSize);
        rawBox.getCenter(rawCenter);

        const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z, 0.001);
        const normalizedScale = (1.32 / maxDim) * (configRef.current.scale || 1);
        model.scale.setScalar(normalizedScale);

        const scaledBox = new THREE.Box3().setFromObject(model);
        const scaledCenter = new THREE.Vector3();
        scaledBox.getCenter(scaledCenter);

        model.position.x -= scaledCenter.x;
        model.position.z -= scaledCenter.z;
        if (Number.isFinite(scaledBox.min.y)) {
          model.position.y -= scaledBox.min.y;
        }
        model.position.y += configRef.current.yOffset || 0;

        // Enhance PBR material response and shadows
        model.traverse((node) => {
          const mesh = node as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = qParams.shadowsEnabled;
            mesh.receiveShadow = qParams.shadowsEnabled;
            const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
            mats.forEach((m) => {
              if (m && 'envMapIntensity' in m) {
                (m as THREE.MeshStandardMaterial).envMapIntensity = 1.05;
              }
            });
          }
        });

        stageRoot.rotation.y = configRef.current.rotationY ?? 0.35;
        stageRoot.add(model);

        const { triangles, bones } = countSceneStats(model);
        const validClips = (gltf.animations || []).filter(
          (c) =>
            Boolean(c) &&
            Number.isFinite(c.duration) &&
            c.duration > 0.02 &&
            Array.isArray(c.tracks) &&
            c.tracks.length > 0
        );
        const clipNames = validClips.map((c) => c.name);
        const usedExts: string[] = Array.isArray(gltf.parser?.json?.extensionsUsed)
          ? gltf.parser.json.extensionsUsed
          : [];
        const hasDraco = usedExts.includes('KHR_draco_mesh_compression');
        const hasKtx2 = usedExts.includes('KHR_texture_basisu');

        // T-Pose Safety Guard: a skeletal rig with zero valid animation clips must fall back cleanly
        if (bones > 0 && validClips.length === 0) {
          setStatus('fallback');
          setErrorMessage('Rigged model has no valid animation clips; showing silhouette/portrait fallback.');
          callbacksRef.current.onClipsLoaded?.({
            clips: [],
            triangleCount: triangles,
            boneCount: bones,
            hasDraco,
            hasKtx2,
          });
          return;
        }

        const controller = new AnimalBehaviorController({
          root: model,
          clips: validClips,
          animationMap,
          personality,
          config: configRef.current,
          initialState: forcedState || 'idle',
        });
        controllerRef.current = controller;

        const loadTimeMs = Math.round(performance.now() - startTime);
        setLoadProgress(100);
        setStatus('ready');

        callbacksRef.current.onClipsLoaded?.({
          clips: clipNames,
          triangleCount: triangles,
          boneCount: bones,
          hasDraco,
          hasKtx2,
        });

        // Responsive container resize observer
        resizeObserver = new ResizeObserver((entries) => {
          const rect = entries[0]?.contentRect;
          if (!rect || rect.width < 10 || rect.height < 10 || !renderer) return;
          camera.aspect = rect.width / rect.height;
          camera.updateProjectionMatrix();
          renderer.setSize(rect.width, rect.height);
        });
        resizeObserver.observe(host);

        // Adaptive Frame Loop with rolling FPS monitor
        const clock = new THREE.Clock();
        let frameCount = 0;
        let fpsAccumulator = 0;
        let lastReportedState: AnimalBehaviorState = controller.getActiveState();
        let elapsed = 0;

        const tick = () => {
          if (disposed || !renderer) return;
          rafId = window.requestAnimationFrame(tick);

          const rawDt = clock.getDelta();
          try {
            const dt = Number.isFinite(rawDt) ? Math.min(Math.max(rawDt, 0), 0.05) : 0;
            elapsed += dt;

            // Update optional cosmetics
            goldenCollar.visible = collarRef.current;
            fireflyGroup.visible = fireflyRef.current;
            if (fireflyRef.current) {
              fireflies.forEach((f) => {
                const ang = elapsed * f.speed + f.phase;
                f.mesh.position.set(
                  Math.cos(ang) * f.radius,
                  0.55 + Math.sin(ang * 1.4) * 0.28,
                  Math.sin(ang) * f.radius * 0.55
                );
              });
            }

            // Smoothly apply live rotationY changes from Admin Inspector
            if (!interactiveOrbit) {
              const desiredRotY = configRef.current.rotationY ?? 0.35;
              stageRoot.rotation.y = THREE.MathUtils.lerp(
                stageRoot.rotation.y,
                desiredRotY,
                Math.min(1, dt * 6)
              );
            }

            const gaze = gazeRef?.current || { x: 0, y: 0, proximity: 0 };
            controller.update(dt, {
              gazeX: gaze.x,
              gazeY: gaze.y,
              proximity: gaze.proximity,
              reducedMotion: reducedRef.current,
              focusAnchored: focusRef.current,
            });

            const currentState = controller.getActiveState();
            if (currentState !== lastReportedState) {
              lastReportedState = currentState;
              callbacksRef.current.onStateChange?.(currentState);
            }

            controls?.update();
            renderer.render(scene, camera);
          } catch (frameErr) {
            window.cancelAnimationFrame(rafId);
            if (!disposed) {
              const msg =
                frameErr instanceof Error ? frameErr.message : '3D companion render error.';
              setStatus('fallback');
              setErrorMessage(msg);
              callbacksRef.current.onError?.(msg);
            }
            return;
          }

          // Adaptive FPS & rendering quality telemetry (every ~1.5s)
          frameCount += 1;
          fpsAccumulator += rawDt;
          if (fpsAccumulator >= 1.5) {
            const fps = Math.round(frameCount / Math.max(0.1, fpsAccumulator));
            frameCount = 0;
            fpsAccumulator = 0;

            if (quality === 'auto' && fps < 26 && activeQuality !== 'low') {
              activeQuality = activeQuality === 'high' ? 'medium' : 'low';
              const nextParams = getQualityParams(activeQuality);
              renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, nextParams.maxDpr));
              if (renderer.shadowMap) {
                renderer.shadowMap.enabled = nextParams.shadowsEnabled;
              }
              keyLight.castShadow = nextParams.shadowsEnabled;
            }

            callbacksRef.current.onMetrics?.({
              rendererBackend: backend,
              fps,
              activeQuality,
              triangleCount: triangles,
              clipCount: clipNames.length,
              boneCount: bones,
              hasDraco,
              hasKtx2,
              loadTimeMs,
            });
          }
        };

        rafId = window.requestAnimationFrame(tick);
      } catch (err) {
        if (!disposed) {
          const msg = err instanceof Error ? err.message : 'Failed to load 3D animal model.';
          setStatus('fallback');
          setErrorMessage(msg);
          callbacksRef.current.onError?.(msg);
        }
      }
    };

    void boot();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      controllerRef.current?.dispose();
      controllerRef.current = null;
      controls?.dispose();
      if (loadedModelRoot) disposeObject3D(loadedModelRoot);
      dracoLoader?.dispose();
      ktx2Loader?.dispose();
      envTex?.dispose();
      pmrem?.dispose();
      renderer?.dispose();
      if (host) {
        host.innerHTML = '';
      }
    };
    // Re-init only when model URL, quality mode, orbit mode, background mode, WebGPU flag, or reducedMotion changes
  }, [modelUrl, quality, interactiveOrbit, transparentBackground, enableWebGPU, reducedMotion, inView]);

  return (
    <div className={`relative w-full h-full overflow-hidden select-none ${className}`}>
      {/* Three.js Canvas Mount */}
      <div
        ref={hostRef}
        className={`w-full h-full transition-opacity duration-300 ${
          status === 'ready' && !contextLost ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Graceful 2D Studio Portrait or Species Silhouette Fallback */}
      {(status === 'fallback' || contextLost) && (
        <div className="absolute inset-0 flex items-center justify-center p-2">
          <div className="relative w-full h-full max-w-[220px] max-h-[220px] rounded-full overflow-hidden shadow-lg border border-stone-200/70 dark:border-stone-700/70 bg-[#F4EFE6] dark:bg-[#1E1C1A] flex items-center justify-center">
            {fallbackImageUrl && !fallbackImgError ? (
              <img
                src={fallbackImageUrl}
                alt={altLabel}
                referrerPolicy="no-referrer"
                onError={() => setFallbackImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <CompanionSilhouetteSvg species={altLabel} className="w-24 h-24" />
            )}
            {errorMessage && interactiveOrbit && (
              <div className="absolute inset-x-0 bottom-0 bg-black/70 text-white text-[10px] px-2 py-1 text-center truncate">
                2D fallback active
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subtle Loading Shimmer Ring */}
      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 pointer-events-none">
          <div className="w-12 h-12 rounded-full border-2 border-stone-300/60 dark:border-stone-700/60 border-t-amber-600 dark:border-t-amber-400 animate-spin" />
          <span className="text-[10px] font-mono-tabular text-stone-600 dark:text-stone-300 bg-[#FDF8F4]/80 dark:bg-[#181615]/80 px-2 py-0.5 rounded-md">
            {loadProgress}%
          </span>
        </div>
      )}
    </div>
  );
};
