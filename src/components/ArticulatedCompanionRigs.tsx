import React from 'react';

export type ArticulatedAnimalSpecies =
  | 'golden'
  | 'wolf'
  | 'fox'
  | 'shepherd'
  | 'cat'
  | 'rabbit'
  | 'capybara'
  | 'turtle'
  | 'snail';

export type ArticulatedBirdSpecies =
  | 'raven'
  | 'crow'
  | 'owl'
  | 'robin'
  | 'mystic_bird'
  | 'dino_bird';

export type CompanionGaitMode =
  | 'roam'
  | 'sniff'
  | 'sit'
  | 'sleep'
  | 'stretch'
  | 'crouch'
  | 'greet'
  | 'drink'
  | 'play';

export type BirdFlightPhase =
  | 'perched'
  | 'climb'
  | 'bank'
  | 'glide'
  | 'land_hop';

export interface AnimalRigPose {
  mode: CompanionGaitMode;
  /** Continuous gait cycle phase (radians), advances strictly proportional to ground distance traveled */
  stridePhase: number;
  /** Normalized horizontal speed 0..1 (with natural ease-in/ease-out deceleration) */
  speedNorm: number;
  /** Continuous ambient clock in seconds (breathing, tail flicks, ear twitches, blinking) */
  timeSec: number;
  /** 0..1 transient happy reaction pulse */
  happyPulse: number;
  /** 0..1 blink closure */
  blink: number;
  /** 0..1 ear twitch spike (especially expressive for cat/fox/dog) */
  earTwitch: number;
}

export interface BirdRigPose {
  phase: BirdFlightPhase;
  /** Continuous ambient clock in seconds */
  timeSec: number;
  /** Wingbeat cycle phase in radians */
  wingPhase: number;
  /** Pitch angle in degrees derived from real travel vector (climb negative, descend positive) */
  pitchDeg: number;
  /** Banking roll visual squash/offset -1..1 during turns */
  bankFactor: number;
  /** 0..1 landing hop bounce height */
  hopOffset: number;
  /** 0..1 blink closure */
  blink: number;
  /** Subtle perched head look angle in degrees */
  headTurnDeg: number;
}

function safeNum(v: number, fallback = 0): number {
  return Number.isFinite(v) ? v : fallback;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

interface CanidPalette {
  body: string;
  belly: string;
  accent: string;
  earInner: string;
  tailTip: string;
  nose: string;
  earStyle: 'floppy' | 'pointed';
  tailFluff: number;
  legScale: number;
}

const CANID_PALETTES: Record<'golden' | 'wolf' | 'fox' | 'shepherd', CanidPalette> = {
  golden: {
    body: '#D8A352',
    belly: '#F4DFB3',
    accent: '#B97E32',
    earInner: '#A86E2B',
    tailTip: '#F2D8A2',
    nose: '#2C2119',
    earStyle: 'floppy',
    tailFluff: 1.15,
    legScale: 1,
  },
  wolf: {
    body: '#8B96A6',
    belly: '#E4E8EE',
    accent: '#546072',
    earInner: '#B7BFC9',
    tailTip: '#404A59',
    nose: '#1E242E',
    earStyle: 'pointed',
    tailFluff: 1.2,
    legScale: 1.05,
  },
  fox: {
    body: '#D36B36',
    belly: '#FBF1E4',
    accent: '#9E421B',
    earInner: '#36231C',
    tailTip: '#FFF6EB',
    nose: '#231712',
    earStyle: 'pointed',
    tailFluff: 1.35,
    legScale: 0.94,
  },
  shepherd: {
    body: '#B78952',
    belly: '#E5CAA0',
    accent: '#493729',
    earInner: '#7B5A3C',
    tailTip: '#3A2C21',
    nose: '#201813',
    earStyle: 'pointed',
    tailFluff: 1.05,
    legScale: 1.04,
  },
};

/**
 * Multi-part articulated Dog / Wolf / Fox rig:
 * - Diagonal-pair trotting gait (FL+BR, FR+BL) with real vertical trot bounce & paw lift arcs
 * - Articulated upper/lower limbs, head nod, ear bounce/twitch, blinking eye, and expressive wagging tail
 * - Distinct articulated poses for roam, sniff, sit, sleep, and play-bow stretch
 */
const ArticulatedCanidSvg: React.FC<{
  species: 'golden' | 'wolf' | 'fox' | 'shepherd';
  pose: AnimalRigPose;
}> = ({ species, pose }) => {
  const pal = CANID_PALETTES[species];
  const t = safeNum(pose.timeSec);
  const spd = clamp(safeNum(pose.speedNorm), 0, 1);
  const phase = safeNum(pose.stridePhase);
  const breath = Math.sin(t * (pose.mode === 'sleep' ? 1.5 : 2.6));

  const isRoam = pose.mode === 'roam';
  const isSit = pose.mode === 'sit';
  const isSleep = pose.mode === 'sleep';
  const isSniff = pose.mode === 'sniff';
  const isStretch = pose.mode === 'stretch';
  const isGreet = pose.mode === 'greet';
  const isDrink = pose.mode === 'drink';
  const isPlay = pose.mode === 'play';

  // Diagonal trot gait angles (degrees) — coupled to actual traveled stridePhase
  const diagA = isRoam ? Math.sin(phase) * 28 * spd : isPlay ? Math.sin(t * 14) * 20 : 0;
  const diagB = isRoam ? Math.sin(phase + Math.PI) * 28 * spd : isPlay ? Math.sin(t * 14 + Math.PI) * 20 : 0;
  const liftA = isRoam ? Math.max(0, -Math.cos(phase)) * 5.5 * spd : isPlay ? Math.max(0, -Math.cos(t * 14)) * 4.5 : 0;
  const liftB = isRoam ? Math.max(0, -Math.cos(phase + Math.PI)) * 5.5 * spd : isPlay ? Math.max(0, -Math.cos(t * 14 + Math.PI)) * 4.5 : 0;

  // Natural trotting vertical body bounce (peaks twice per full stride cycle)
  const trotBounce = isRoam ? -Math.abs(Math.sin(phase)) * 4.2 * spd : 0;
  const greetBounce = isGreet ? -Math.abs(Math.sin(t * 7.5)) * 4.5 : 0;
  const playBounce = isPlay ? -Math.abs(Math.sin(t * 9.5)) * 6.5 : 0;
  const happyBounce = -Math.abs(Math.sin(t * 10)) * 7 * safeNum(pose.happyPulse);
  const bodyY =
    (isSleep ? 18 : isSit ? 3 : isStretch || isDrink ? 4 : 0) +
    trotBounce +
    greetBounce +
    playBounce +
    happyBounce +
    breath * (isSleep ? 0.85 : 0.65);

  const bodyPitch = isSit
    ? -18
    : isStretch
      ? 15
      : isDrink
        ? 11 + Math.sin(t * 7.2) * 3.5
        : isSniff
          ? 8
          : isPlay
            ? -6 + Math.sin(t * 8) * 5
            : isGreet
              ? -5 + Math.sin(t * 4) * 3
              : isRoam
                ? Math.sin(phase * 2) * 2.4 * spd
                : 0;

  // Tail wagging: fast joyful wag on play/trot/petting/greet, calm sway when sitting, curled low when sleeping
  const wagFreq = pose.happyPulse > 0.1 || isGreet || isPlay ? 14 : isRoam ? 8.5 : isDrink ? 5.5 : isSit ? 4.2 : 1.5;
  const wagAmp = pose.happyPulse > 0.1 || isGreet || isPlay ? 32 : isRoam ? 18 * spd + 5 : isDrink ? 12 : isSleep ? 3 : 10;
  const tailBaseAngle = (isSleep ? 54 : isSit ? 18 : isStretch ? -30 : -18) + Math.sin(t * wagFreq) * wagAmp;

  // Head pitch & ear micro-life
  const headPitch =
    isDrink
      ? 31 + Math.sin(t * 9.5) * 6.5
      : isSniff
        ? 24 + Math.sin(t * 7.5) * 4
        : isPlay
          ? -14 + Math.sin(t * 7.5) * 7
          : isGreet
            ? -12 + Math.sin(t * 5.5) * 5
            : isSleep
              ? 14
              : isStretch
                ? 20
                : isSit
                  ? 14 + Math.sin(t * 1.4) * 3
                  : Math.sin(phase * 2) * 3 * spd;
  const earBounce = (isRoam ? Math.sin(phase * 2 - 0.5) * 8 * spd : isPlay ? Math.sin(t * 12) * 10 : 0) + safeNum(pose.earTwitch) * 14;
  const eyeScaleY = isSleep ? 0.12 : Math.max(0.1, 1 - safeNum(pose.blink) * 0.9);

  // Back/front leg angles per posture (grounded on shadow cy=77)
  const flAngle = isSit ? 6 : isStretch ? -38 : diagA;
  const frAngle = isSit ? 11 : isStretch ? -32 : diagB;
  const blAngle = isStretch ? 12 : diagB;
  const brAngle = isStretch ? 16 : diagA;

  const gradId = `canid-coat-${species}`;
  const bellyGradId = `canid-belly-${species}`;
  return (
    <svg viewBox="0 0 120 84" className="w-full h-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={pal.body} />
          <stop offset="55%" stopColor={pal.body} />
          <stop offset="100%" stopColor={pal.accent} />
        </linearGradient>
        <linearGradient id={bellyGradId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={pal.belly} />
          <stop offset="100%" stopColor={pal.body} stopOpacity="0.65" />
        </linearGradient>
        <radialGradient id={`canid-shadow-${species}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(8,6,12,0.55)" />
          <stop offset="100%" stopColor="rgba(8,6,12,0)" />
        </radialGradient>
      </defs>

      {/* Soft layered atmospheric contact shadow */}
      <ellipse
        cx="60"
        cy="77"
        rx={isSleep ? 39 : isSit ? 29 : 35 - Math.abs(trotBounce) * 0.6}
        ry="5.5"
        fill={`url(#canid-shadow-${species})`}
      />

      <g transform={`translate(0, ${bodyY.toFixed(2)})`} style={{ filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.32))' }}>
        {/* Far-side legs (hidden into clean tucked resting paws while sleeping) */}
        {!isSleep && !isSit && (
          <g transform={`translate(39, 51) rotate(${blAngle.toFixed(1)}) translate(0, ${(-liftB).toFixed(1)})`}>
            <path
              d="M-3.5,0 C-5,9 -5,17 -3,23 L2.5,23 C3,16 3.5,8 3.5,0 Z"
              fill={pal.accent}
            />
            <ellipse cx="0.5" cy="23.5" rx="4.2" ry="2.4" fill={pal.accent} />
          </g>
        )}
        {!isSleep && (
          <g transform={`translate(76, 49) rotate(${frAngle.toFixed(1)}) translate(0, ${(-liftB).toFixed(1)})`}>
            <path
              d="M-3,0 C-3.5,9 -3,17 -2,24 L3,24 C3.5,16 3.5,8 3,0 Z"
              fill={pal.accent}
            />
            <ellipse cx="1" cy="24.5" rx="4" ry="2.3" fill={pal.accent} />
          </g>
        )}

        {/* Articulated Plumed Tail with atmospheric sheen */}
        <g transform={`translate(${isSleep ? 31 : 32}, ${isSleep ? 48 : 43}) rotate(${tailBaseAngle.toFixed(1)})`}>
          <path
            d="M2,2 C-8,-2 -19,-11 -24,-21 C-16,-24 -7,-17 -2,-8 C0,-4 2,-1 3,2 Z"
            fill={`url(#${gradId})`}
            stroke="rgba(255,245,225,0.22)"
            strokeWidth="0.6"
            transform={`scale(${pal.tailFluff.toFixed(2)}, 1)`}
          />
          <path
            d="M-15,-14 C-19,-18 -23,-20 -24,-21 C-19,-23 -13,-19 -9,-14 C-11,-12 -13,-12 -15,-14 Z"
            fill={pal.tailTip}
            transform={`scale(${pal.tailFluff.toFixed(2)}, 1)`}
          />
        </g>

        {/* Torso + Layered Fur Chest */}
        <g transform={`translate(58, 46) rotate(${bodyPitch.toFixed(1)}) translate(-58, -46)`}>
          <path
            d={
              isSleep
                ? 'M29,48 C30,36 45,32 61,33 C76,34 86,41 86,50 C86,56 76,59 58,59 C40,59 29,56 29,48 Z'
                : 'M32,44 C32,33 46,30 62,31 C76,32 85,37 86,46 C87,54 78,58 62,57 C45,56 32,54 32,44 Z'
            }
            fill={`url(#${gradId})`}
            stroke="rgba(255,240,210,0.24)"
            strokeWidth="0.65"
          />
          {/* Subtle moonlight dorsal rim highlight */}
          <path
            d="M39,35 C52,31.5 69,32.5 81,38.5 C71,35.8 53,35 39,38 Z"
            fill="#FFF7E8"
            opacity="0.34"
          />
          {/* Layered chest & belly fur ruff */}
          <path
            d="M44,54 C54,57.5 73,57.5 83,50.5 C81,45.5 72,45.5 60,47.5 C50,49 45,51 44,54 Z"
            fill={`url(#${bellyGradId})`}
          />
          <path
            d="M71,33.5 C78,33.5 84.5,38 86.5,44.5 C82,47 76.5,45.5 72.5,41 Z"
            fill={pal.belly}
            opacity="0.82"
          />
          {/* Subtle fur stroke details */}
          <path
            d="M52,41 Q57,43 62,41 M66,43 Q71,45 75,42"
            fill="none"
            stroke="rgba(255,248,232,0.22)"
            strokeWidth="0.8"
            strokeLinecap="round"
          />

          {/* Articulated Head & Neck */}
          <g transform={`translate(${isSleep ? 81 : 80}, ${isSleep ? 43 : 38}) rotate(${headPitch.toFixed(1)})`}>
            {/* Neck bridge (smoothly integrated into shoulders for all pitches) */}
            <path d="M-11,9 C-7,-3 3,-7 11,-4 L7,11 Z" fill={pal.body} />
            {/* Far ear */}
            {pal.earStyle === 'pointed' ? (
              <g transform={`translate(7, -11) rotate(${(-10 - earBounce * 0.5).toFixed(1)})`}>
                <path d="M-3,3 L2,-11 L7,2 Z" fill={pal.accent} />
              </g>
            ) : (
              <g transform={`translate(8, -7) rotate(${(12 + earBounce * 0.5).toFixed(1)})`}>
                <ellipse cx="0" cy="5" rx="4.2" ry="8" fill={pal.accent} />
              </g>
            )}
            {/* Head cranium */}
            <ellipse cx="9" cy="-4" rx="11.5" ry="9.5" fill={pal.body} />
            {/* Muzzle */}
            <path d="M15,-7 C23,-6 27,-3 26,1 C25,5 19,5.5 13,4 Z" fill={pal.belly} />
            {/* Nose */}
            <ellipse cx="25.2" cy="-1.8" rx="2.6" ry="2" fill={pal.nose} />
            {/* Gentle smile / mouth line */}
            <path
              d="M21,2.2 Q18,4 15.5,2.6"
              fill="none"
              stroke={pal.nose}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            {/* Blinking eye */}
            <g transform={`translate(14.5, -5.5) scale(1, ${eyeScaleY.toFixed(2)})`}>
              <circle cx="0" cy="0" r="2.1" fill="#1C1510" />
              {!isSleep && <circle cx="0.6" cy="-0.6" r="0.65" fill="#FFFDF8" />}
            </g>
            {/* Near ear */}
            {pal.earStyle === 'pointed' ? (
              <g transform={`translate(3, -11) rotate(${(-16 + earBounce).toFixed(1)})`}>
                <path d="M-4,4 L0,-12 L6,3 Z" fill={pal.body} />
                <path d="M-1.8,2 L0.2,-7.5 L3.4,1.8 Z" fill={pal.earInner} />
              </g>
            ) : (
              <g transform={`translate(3, -7) rotate(${(18 + earBounce).toFixed(1)})`}>
                <path d="M-4,-1 C-6,6 -5,13 0,14 C4,14 5,7 3,-1 Z" fill={pal.accent} />
              </g>
            )}
          </g>
        </g>

        {/* Near-side legs: cleanly tucked in sleep, folded haunches in sit, full gait otherwise */}
        {isSleep ? (
          <>
            {/* Folded resting hind haunch & tucked front paws sitting flush on shadow */}
            <ellipse cx="42" cy="54" rx="12" ry="6.5" fill={pal.accent} opacity="0.88" />
            <ellipse cx="49" cy="57.5" rx="6.5" ry="2.8" fill={pal.belly} />
            <path d="M75,53 C82,53 91,54 94,57 C91,60 81,60 74,58 Z" fill={pal.body} />
            <ellipse cx="92" cy="57.5" rx="5" ry="2.6" fill={pal.belly} />
          </>
        ) : isSit ? (
          <>
            {/* Cohesive folded seated hind haunch */}
            <path d="M35,51 C30,59 32,71 42,73 L56,73 C59,71 57,67 51,67 L46,66 C48,60 47,53 43,50 Z" fill={pal.body} />
            <ellipse cx="54" cy="72.5" rx="5.2" ry="2.7" fill={pal.belly} />
            {/* Grounded upright front leg */}
            <g transform={`translate(78, 50) rotate(${flAngle.toFixed(1)})`}>
              <path d="M-3.5,0 C-3.8,9 -3.2,17 -2,23 L3.2,23 C3.8,15 4,8 3.5,0 Z" fill={pal.body} />
              <ellipse cx="1.2" cy="23.5" rx="4.2" ry="2.4" fill={pal.belly} />
            </g>
          </>
        ) : (
          <>
            <g transform={`translate(43, 52) rotate(${brAngle.toFixed(1)}) translate(0, ${(-liftA).toFixed(1)})`}>
              <path d="M-4,0 C-5,9 -4.5,17 -2.8,23 L3,23 C3.8,16 4,8 3.6,0 Z" fill={pal.body} />
              <ellipse cx="0.8" cy="23.5" rx="4.4" ry="2.5" fill={pal.belly} />
            </g>
            <g transform={`translate(79, 50) rotate(${flAngle.toFixed(1)}) translate(0, ${(-liftA).toFixed(1)})`}>
              <path d="M-3.5,0 C-3.8,9 -3.2,17 -2,24 L3.2,24 C3.8,16 4,8 3.5,0 Z" fill={pal.body} />
              <ellipse cx="1.2" cy="24.5" rx="4.2" ry="2.4" fill={pal.belly} />
            </g>
          </>
        )}
      </g>
    </svg>
  );
};

/**
 * Multi-part articulated Temple Cat rig:
 * - Sleek edge-prowling quadruped stride (4 distinct footfall phases, zero ice-gliding)
 * - 3-segment sinuous flicking tail
 * - Crouch-and-settle idle, occasional crisp ear twitch, curled sleep, and arched back stretch
 */
const ArticulatedCatSvg: React.FC<{ pose: AnimalRigPose }> = ({ pose }) => {
  const t = safeNum(pose.timeSec);
  const spd = clamp(safeNum(pose.speedNorm), 0, 1);
  const phase = safeNum(pose.stridePhase);
  const breath = Math.sin(t * (pose.mode === 'sleep' ? 1.4 : 2.3));

  const isRoam = pose.mode === 'roam';
  const isSit = pose.mode === 'sit';
  const isCrouch = pose.mode === 'crouch' || pose.mode === 'sniff';
  const isSleep = pose.mode === 'sleep';
  const isStretch = pose.mode === 'stretch';
  const isGreet = pose.mode === 'greet';
  const isDrink = pose.mode === 'drink';
  const isPlay = pose.mode === 'play';

  // Feline 4-beat lateral walk cycle (never glides; clean folded postures for sit/crouch/sleep)
  const fl = isRoam ? Math.sin(phase) * 26 * spd : isSit ? 6 : isStretch ? -38 : isPlay ? Math.sin(t * 13) * 18 : 0;
  const fr = isRoam ? Math.sin(phase + Math.PI) * 26 * spd : isSit ? 10 : isStretch ? -32 : isPlay ? Math.sin(t * 13 + Math.PI) * 18 : 0;
  const bl = isRoam ? Math.sin(phase + Math.PI * 0.5) * 25 * spd : isStretch ? 14 : 0;
  const br = isRoam ? Math.sin(phase + Math.PI * 1.5) * 25 * spd : isStretch ? 18 : 0;

  const liftFL = isRoam ? Math.max(0, -Math.cos(phase)) * 4.6 * spd : isPlay ? Math.max(0, -Math.cos(t * 13)) * 4.2 : 0;
  const liftFR = isRoam ? Math.max(0, -Math.cos(phase + Math.PI)) * 4.6 * spd : isPlay ? Math.max(0, -Math.cos(t * 13 + Math.PI)) * 4.2 : 0;
  const liftBL = isRoam ? Math.max(0, -Math.cos(phase + Math.PI * 0.5)) * 4.4 * spd : 0;
  const liftBR = isRoam ? Math.max(0, -Math.cos(phase + Math.PI * 1.5)) * 4.4 * spd : 0;

  const prowlLow = isRoam ? 2.2 * spd + Math.sin(phase * 2) * 1.5 * spd : 0;
  const greetHop = isGreet ? -Math.abs(Math.sin(t * 6.5)) * 3.5 : 0;
  const playHop = isPlay ? -Math.abs(Math.sin(t * 8.8)) * 5.6 : 0;
  const bodyY =
    (isSleep ? 17 : isCrouch ? 13 : isSit ? 3 : isStretch || isDrink ? 2 : 0) +
    prowlLow +
    greetHop +
    playHop -
    Math.abs(Math.sin(t * 9)) * 5 * safeNum(pose.happyPulse) +
    breath * 0.6;

  const spinePitch = isSit ? -20 : isStretch ? 14 : isDrink ? 10 + Math.sin(t * 8) * 3 : isPlay ? -5 + Math.sin(t * 7) * 4 : isCrouch ? 3 : 0;

  // 3-segment expressive feline tail (graceful S-curve + sudden flicks!)
  const flickWave = Math.sin(t * (isCrouch || isPlay ? 6.4 : 2.8)) + Math.sin(t * 7.1) * 0.25;
  const tailSeg1 = (isSleep ? 68 : isSit ? 26 : isCrouch ? 18 : -28) + flickWave * (isSleep ? 2.5 : isPlay ? 22 : 16);
  const tailSeg2 = (isSleep ? 24 : -18) + Math.sin(t * 3.4 - 0.9) * (isSleep ? 3 : 22);
  const tailSeg3 = (isSleep ? 16 : -16) + Math.sin(t * 4.1 - 1.7) * (isSleep ? 2.5 : 24);

  // Sharp crisp cat ear twitch
  const twitchDeg = safeNum(pose.earTwitch) * 26;
  const eyeScaleY = isSleep ? 0.1 : Math.max(0.12, 1 - safeNum(pose.blink) * 0.88);
  const headPitch = isDrink ? 28 + Math.sin(t * 9.5) * 6 : isSleep ? 12 : isPlay ? -10 + Math.sin(t * 8) * 5 : isCrouch ? 5 : isSit ? 16 : isStretch ? 14 : 2;
  const groundedLegs = !isSleep && !isCrouch;

  return (
    <svg viewBox="0 0 116 80" className="w-full h-full overflow-visible" aria-hidden="true">
      <ellipse
        cx="58"
        cy="74"
        rx={isSleep ? 33 : isCrouch ? 31 : 28}
        ry="3.8"
        fill="rgba(24, 18, 14, 0.22)"
      />

      <g transform={`translate(0, ${bodyY.toFixed(2)})`}>
        {/* Far legs (tucked cleanly when sleeping or crouching so limbs never overhang shadow) */}
        {groundedLegs && !isSit && (
          <g transform={`translate(38, 49) rotate(${bl.toFixed(1)}) translate(0, ${(-liftBL).toFixed(1)})`}>
            <path d="M-2.8,0 C-3.6,8 -3.5,15 -2,21 L2,21 C2.6,14 2.8,7 2.8,0 Z" fill="#B67747" />
            <ellipse cx="0.6" cy="21.5" rx="3.5" ry="2" fill="#F5E5CF" />
          </g>
        )}
        {groundedLegs && (
          <g transform={`translate(74, 48) rotate(${fr.toFixed(1)}) translate(0, ${(-liftFR).toFixed(1)})`}>
            <path d="M-2.5,0 C-3,8 -2.8,15 -1.6,22 L2.2,22 C2.8,14 2.8,7 2.5,0 Z" fill="#B67747" />
            <ellipse cx="0.8" cy="22.5" rx="3.4" ry="2" fill="#F5E5CF" />
          </g>
        )}

        {/* 3-Segment Articulated Feline Tail */}
        <g transform={`translate(33, ${isSleep ? 48 : 43}) rotate(${tailSeg1.toFixed(1)})`}>
          <path d="M0,0 C-6,-3 -11,-8 -14,-14" fill="none" stroke="#D5955D" strokeWidth="5.2" strokeLinecap="round" />
          <g transform={`translate(-14, -14) rotate(${tailSeg2.toFixed(1)})`}>
            <path d="M0,0 C-5,-5 -8,-10 -9,-15" fill="none" stroke="#C5824B" strokeWidth="4.4" strokeLinecap="round" />
            <g transform={`translate(-9, -15) rotate(${tailSeg3.toFixed(1)})`}>
              <path d="M0,0 C-2,-5 -1,-9 2,-12" fill="none" stroke="#8C532B" strokeWidth="3.6" strokeLinecap="round" />
            </g>
          </g>
        </g>

        {/* Sleek Feline Torso */}
        <g transform={`translate(56, 45) rotate(${spinePitch.toFixed(1)}) translate(-56, -45)`}>
          <path
            d={
              isStretch
                ? 'M32,46 C36,30 50,24 66,35 C76,42 82,45 81,51 C76,55 58,54 34,53 Z'
                : isSleep || isCrouch
                  ? 'M29,47 C32,35 46,32 61,33 C74,34 83,40 83,49 C83,55 72,57 56,57 C39,57 29,54 29,47 Z'
                  : 'M32,45 C34,35 46,33 61,34 C74,35 82,39 82,47 C82,53 72,56 56,55 C41,54 32,52 32,45 Z'
            }
            fill="#DE9E65"
          />
          {/* Cream chest & subtle tabby stripes */}
          <path d="M46,53 C56,56 71,55 78,49 C74,45 64,46 53,48 Z" fill="#F6E8D3" />
          <path d="M48,35 L46,42 M55,34 L54,42 M62,35 L61,42" stroke="#A66537" strokeWidth="2.1" strokeLinecap="round" opacity="0.72" />

          {/* Articulated Cat Head with Independent Twitching Ears */}
          <g transform={`translate(${isSleep ? 78 : 79}, ${isSleep ? 42 : 37}) rotate(${headPitch.toFixed(1)})`}>
            {/* Far ear */}
            <g transform={`translate(7, -9) rotate(${(-6 - twitchDeg * 0.45).toFixed(1)})`}>
              <path d="M-3,3 L1,-11 L6,3 Z" fill="#B67747" />
            </g>
            {/* Rounded feline skull */}
            <ellipse cx="6" cy="-2" rx="10.5" ry="9" fill="#DE9E65" />
            {/* Cheek puff */}
            <ellipse cx="11.5" cy="1.5" rx="6" ry="4.5" fill="#F6E8D3" />
            {/* Pink nose */}
            <polygon points="15.8,-1.2 17.6,0.6 14.4,0.6" fill="#D87D7B" />
            {/* Delicate whiskers */}
            <path d="M14,2 L21,1 M14,3.2 L20.5,4.2" stroke="#6F4C36" strokeWidth="0.75" opacity="0.65" />
            {/* Almond emerald-amber eye */}
            <g transform={`translate(11.5, -3.5) scale(1, ${eyeScaleY.toFixed(2)})`}>
              <ellipse cx="0" cy="0" rx="2.4" ry="2" fill="#46725B" />
              <ellipse cx="0.2" cy="0" rx="0.95" ry="1.8" fill="#18120F" />
              {!isSleep && <circle cx="-0.6" cy="-0.6" r="0.55" fill="#FFFDF8" />}
            </g>
            {/* Near ear (crisp twitch) */}
            <g transform={`translate(1.5, -9) rotate(${(-14 + twitchDeg).toFixed(1)})`}>
              <path d="M-4,4 L0,-11 L5.5,3 Z" fill="#DE9E65" />
              <path d="M-1.8,2.2 L0.3,-6.8 L3.2,2 Z" fill="#E8A9A1" />
            </g>
          </g>
        </g>

        {/* Near legs: tucked loaf paws for sleep/crouch, folded haunch for sit, full 4-beat gait otherwise */}
        {isSleep || isCrouch ? (
          <>
            {/* Folded feline haunch resting flush on ground shadow */}
            <ellipse cx="42" cy={isSleep ? 53 : 55} rx="11.5" ry="6.2" fill="#C6834D" />
            <ellipse cx="49" cy={isSleep ? 56.5 : 59.5} rx="5.6" ry="2.4" fill="#F6E8D3" />
            {/* Tucked front paws */}
            <path
              d={isSleep ? 'M71,53 C78,52 86,54 89,56.5 C85,59 76,59 70,57 Z' : 'M72,53 C79,54 85,56 87,59 C83,61 75,61 70,59 Z'}
              fill="#DE9E65"
            />
            <ellipse cx={isSleep ? 87 : 85} cy={isSleep ? 56.5 : 59.5} rx="4.4" ry="2.2" fill="#F6E8D3" />
          </>
        ) : isSit ? (
          <>
            <path d="M35,50 C31,58 33,69 43,70 L55,70 C58,68 56,65 51,65 L46,64 C47,58 46,52 42,49 Z" fill="#DE9E65" />
            <ellipse cx="53.5" cy="69.5" rx="4.5" ry="2.3" fill="#F6E8D3" />
            <g transform={`translate(76, 49) rotate(${fl.toFixed(1)})`}>
              <path d="M-2.8,0 C-3.2,8 -2.8,15 -1.6,21 L2.5,21 C3,14 3,7 2.8,0 Z" fill="#DE9E65" />
              <ellipse cx="1" cy="21.5" rx="3.5" ry="2.1" fill="#F6E8D3" />
            </g>
          </>
        ) : (
          <>
            <g transform={`translate(42, 50) rotate(${br.toFixed(1)}) translate(0, ${(-liftBR).toFixed(1)})`}>
              <path d="M-3,0 C-3.8,8 -3.5,15 -2,21 L2.2,21 C2.8,14 3,7 2.8,0 Z" fill="#DE9E65" />
              <ellipse cx="0.8" cy="21.5" rx="3.6" ry="2.1" fill="#F6E8D3" />
            </g>
            <g transform={`translate(76, 49) rotate(${fl.toFixed(1)}) translate(0, ${(-liftFL).toFixed(1)})`}>
              <path d="M-2.8,0 C-3.2,8 -2.8,15 -1.6,22 L2.5,22 C3,14 3,7 2.8,0 Z" fill="#DE9E65" />
              <ellipse cx="1" cy="22.5" rx="3.5" ry="2.1" fill="#F6E8D3" />
            </g>
          </>
        )}
      </g>
    </svg>
  );
};

/**
 * Multi-part articulated Sacred Turtle rig:
 * - Slow alternating diagonal leg gait with gentle shell sway per step
 * - Extendable/retractable head when resting/sleeping
 */
const ArticulatedTurtleSvg: React.FC<{ pose: AnimalRigPose }> = ({ pose }) => {
  const t = safeNum(pose.timeSec);
  const spd = clamp(safeNum(pose.speedNorm), 0, 1);
  const phase = safeNum(pose.stridePhase);
  const isRoam = pose.mode === 'roam';
  const isSleep = pose.mode === 'sleep';
  const isSit = pose.mode === 'sit';

  // Slow deliberate alternating leg swing
  const legA = isRoam ? Math.sin(phase) * 24 * spd : 0;
  const legB = isRoam ? Math.sin(phase + Math.PI) * 24 * spd : 0;
  const liftA = isRoam ? Math.max(0, -Math.cos(phase)) * 3.2 * spd : 0;
  const liftB = isRoam ? Math.max(0, -Math.cos(phase + Math.PI)) * 3.2 * spd : 0;
  const shellSway = isRoam ? Math.sin(phase) * 2.2 * spd : 0;
  const headSlideX = isSleep ? -11 : isSit ? -4 : Math.sin(t * 1.6) * 1.4;
  const eyeScaleY = isSleep ? 0.12 : Math.max(0.12, 1 - safeNum(pose.blink) * 0.88);
  const bodyY = (isSleep ? 7 : 0) - Math.abs(Math.sin(t * 6)) * 3 * safeNum(pose.happyPulse);

  return (
    <svg viewBox="0 0 112 72" className="w-full h-full overflow-visible" aria-hidden="true">
      <ellipse cx="56" cy="65" rx={isSleep ? 33 : 34} ry="4" fill="rgba(18, 28, 24, 0.24)" />

      <g transform={`translate(0, ${bodyY.toFixed(2)})`}>
        {/* Far legs (tucked cleanly into shell while sleeping) */}
        {!isSleep && (
          <>
            <g transform={`translate(38, 49) rotate(${legB.toFixed(1)}) translate(0, ${(-liftB).toFixed(1)})`}>
              <path d="M-4.2,0 C-5.2,6 -4.8,12 -1.6,14.2 C1.8,14.8 4.4,13.2 4.6,9.8 C4.8,6 4,2 3.2,0 Z" fill="#4E7C6B" />
            </g>
            <g transform={`translate(71, 49) rotate(${legA.toFixed(1)}) translate(0, ${(-liftA).toFixed(1)})`}>
              <path d="M-4,0 C-4.4,6 -3.6,12 -0.6,14.2 C2.8,14.8 5.2,13.2 5.4,9.8 C5.4,6 4.6,2 3.8,0 Z" fill="#4E7C6B" />
            </g>
          </>
        )}

        {/* Rounded tapered tail */}
        <path d="M28,48 C23,49 20,51 20,52.5 C22,53.5 25,53 29,52 Z" fill="#5D927E" />

        {/* Extendable Neck & Head */}
        <g transform={`translate(${(80 + headSlideX).toFixed(1)}, 44)`}>
          <path d="M-10,4 C-2,4 5,2 10,-2 C14,-5 19,-4 21,0 C22,4 18,8 10,8 L-10,9 Z" fill="#6AA18B" />
          <g transform={`translate(15.5, -0.5) scale(1, ${eyeScaleY.toFixed(2)})`}>
            <circle cx="0" cy="0" r="1.9" fill="#18221D" />
            {!isSleep && <circle cx="0.5" cy="-0.5" r="0.55" fill="#FFFDF8" />}
          </g>
          <path d="M16,4.2 Q19,4.4 20.5,3.2" fill="none" stroke="#2D4A3E" strokeWidth="1" strokeLinecap="round" />
        </g>

        {/* Domed Sacred Shell */}
        <g transform={`translate(54, 44) rotate(${shellSway.toFixed(1)}) translate(-54, -44)`}>
          <path
            d="M25,48 C25,25 40,18 55,18 C71,18 82,27 83,48 Z"
            fill="#476D5C"
            stroke="#2B4439"
            strokeWidth="1.6"
          />
          {/* Soft upper dome sheen */}
          <path d="M37,25 C46,20 62,20 71,26 C62,23 47,23 37,27 Z" fill="#E6D5AA" opacity="0.28" />
          {/* Hexagonal sacred gold-ochre scutes */}
          <polygon points="46,24 62,24 68,35 61,44 47,44 40,35" fill="#5D8A74" stroke="#D5B36E" strokeWidth="1.2" />
          <path d="M46,24 L37,29 M62,24 L72,29 M40,35 L29,40 M68,35 L79,40" stroke="#D5B36E" strokeWidth="1.1" opacity="0.82" />
          {/* Rim */}
          <path d="M23,48 Q54,53 85,48 Q84,53 54,55 Q24,53 23,48 Z" fill="#C9A86A" />
        </g>

        {/* Near legs (cleanly tucked pads when sleeping) */}
        {isSleep ? (
          <>
            <ellipse cx="41" cy="56" rx="5.5" ry="2.6" fill="#5D927E" />
            <ellipse cx="69" cy="56" rx="5.5" ry="2.6" fill="#5D927E" />
          </>
        ) : (
          <>
            <g transform={`translate(42, 50) rotate(${legA.toFixed(1)}) translate(0, ${(-liftA).toFixed(1)})`}>
              <path d="M-4.5,0 C-5.2,6 -4.4,12 -1.2,14.2 C2.2,14.8 4.8,13 5,9.6 C5,6 4.4,2 3.6,0 Z" fill="#6AA18B" />
            </g>
            <g transform={`translate(74, 50) rotate(${legB.toFixed(1)}) translate(0, ${(-liftB).toFixed(1)})`}>
              <path d="M-4.5,0 C-4.2,6 -3.2,12 -0.2,14.2 C3.2,14.8 5.8,13 5.8,9.6 C5.8,6 5,2 4.2,0 Z" fill="#6AA18B" />
            </g>
          </>
        )}
      </g>
    </svg>
  );
};

/**
 * Multi-part articulated Moon Rabbit (real coiled hop arc), Calm Capybara (alternating walk),
 * and Stillness Snail (muscular wave + swaying antennae).
 */
const ArticulatedWoodlandSvg: React.FC<{
  species: 'rabbit' | 'capybara' | 'snail';
  pose: AnimalRigPose;
}> = ({ species, pose }) => {
  const t = safeNum(pose.timeSec);
  const spd = clamp(safeNum(pose.speedNorm), 0, 1);
  const phase = safeNum(pose.stridePhase);
  const isRoam = pose.mode === 'roam';
  const isSleep = pose.mode === 'sleep';
  const eyeScaleY = isSleep ? 0.12 : Math.max(0.12, 1 - safeNum(pose.blink) * 0.88);

  if (species === 'rabbit') {
    const hopSin = isRoam ? Math.max(0, Math.sin(phase)) : 0;
    const hopY = -hopSin * 11 * spd - Math.abs(Math.sin(t * 9)) * 6 * safeNum(pose.happyPulse);
    const bodyTilt = isRoam ? Math.cos(phase) * 14 * spd : isSleep ? 4 : 0;
    const hindKick = isRoam ? Math.sin(phase) * 32 * spd : 0;
    const earLag = -12 - hopSin * 18 * spd + safeNum(pose.earTwitch) * 16;

    return (
      <svg viewBox="0 0 100 78" className="w-full h-full overflow-visible" aria-hidden="true">
        <ellipse cx="50" cy="72" rx={22 - hopSin * 5} ry="3.6" fill="rgba(25,20,18,0.22)" />
        <g transform={`translate(0, ${(hopY + (isSleep ? 8 : 0)).toFixed(1)})`}>
          <g transform={`translate(50, 50) rotate(${bodyTilt.toFixed(1)}) translate(-50, -50)`}>
            {/* Fluffy cotton tail */}
            <circle cx="29" cy="54" r="6.5" fill="#FFFBF5" />
            {/* Articulated hind leg */}
            <g transform={`translate(40, 55) rotate(${hindKick.toFixed(1)})`}>
              <ellipse cx="-2" cy="5" rx="9" ry="6.5" fill="#DFD5C5" />
              <ellipse cx="3" cy="12" rx="8" ry="3.2" fill="#F2ECE0" />
            </g>
            {/* Torso */}
            <ellipse cx="49" cy="50" rx="18" ry="13.5" fill="#EFE8DC" />
            {/* Front paw */}
            <g transform={`translate(62, 56) rotate(${(-hindKick * 0.7).toFixed(1)})`}>
              <ellipse cx="2" cy="7" rx="3.8" ry="6.5" fill="#EFE8DC" />
            </g>
            {/* Head + long articulated ears */}
            <g transform="translate(65, 39)">
              <g transform={`translate(-3, -7) rotate(${(earLag - 10).toFixed(1)})`}>
                <ellipse cx="0" cy="-10" rx="3.8" ry="11.5" fill="#DFD5C5" />
              </g>
              <g transform={`translate(2, -7) rotate(${earLag.toFixed(1)})`}>
                <ellipse cx="0" cy="-11" rx="4" ry="12" fill="#EFE8DC" />
                <ellipse cx="0.2" cy="-10.5" rx="1.9" ry="8.5" fill="#E8B9BA" />
              </g>
              <ellipse cx="3" cy="0" rx="10.5" ry="8.8" fill="#F5F0E6" />
              <circle cx="12.8" cy="0.4" r="1.8" fill="#DF9A9E" />
              <g transform={`translate(6.5, -1.8) scale(1, ${eyeScaleY.toFixed(2)})`}>
                <circle cx="0" cy="0" r="2" fill="#2A1E1B" />
                {!isSleep && <circle cx="0.6" cy="-0.6" r="0.6" fill="#FFF" />}
              </g>
            </g>
          </g>
        </g>
      </svg>
    );
  }

  if (species === 'snail') {
    const wave = isRoam ? Math.sin(phase * 1.4) * 2.5 * spd : 0;
    const antSway = Math.sin(t * 2.4) * 7;
    return (
      <svg viewBox="0 0 96 64" className="w-full h-full overflow-visible" aria-hidden="true">
        <ellipse cx="48" cy="58" rx="30" ry="3.4" fill="rgba(22,18,14,0.2)" />
        {/* Muscular foot */}
        <path
          d={`M18,54 Q36,${(52 + wave).toFixed(1)} 56,54 Q70,54 78,48 C81,45 77,41 70,42 L26,46 C20,47 16,51 18,54 Z`}
          fill="#D6C29F"
        />
        {/* Spiral shell */}
        <g transform={`translate(45, 34) rotate(${(wave * 1.2).toFixed(1)})`}>
          <circle cx="0" cy="0" r="18" fill="#A67C52" stroke="#6E4E2E" strokeWidth="1.6" />
          <path
            d="M0,-12 A12,12 0 1,1 -11,4 A8,8 0 1,1 5,5 A4,4 0 1,1 -2,-2"
            fill="none"
            stroke="#EAD1A1"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </g>
        {/* Swaying eye stalks */}
        <g transform={`translate(73, 42) rotate(${antSway.toFixed(1)})`}>
          <line x1="0" y1="0" x2="6" y2="-12" stroke="#BFA780" strokeWidth="2" strokeLinecap="round" />
          <circle cx="6.5" cy="-13" r="2.2" fill="#2A2018" />
        </g>
        <g transform={`translate(69, 43) rotate(${(-antSway * 0.7).toFixed(1)})`}>
          <line x1="0" y1="0" x2="3" y2="-10" stroke="#BFA780" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="3.3" cy="-11" r="1.9" fill="#2A2018" />
        </g>
      </svg>
    );
  }

  // Calm Capybara — smooth organic barrel silhouette & alternating quadruped stroll (zero boxy rects)
  const legA = isRoam ? Math.sin(phase) * 20 * spd : 0;
  const legB = isRoam ? Math.sin(phase + Math.PI) * 20 * spd : 0;
  const liftA = isRoam ? Math.max(0, -Math.cos(phase)) * 3.2 * spd : 0;
  const liftB = isRoam ? Math.max(0, -Math.cos(phase + Math.PI)) * 3.2 * spd : 0;
  const bob = isRoam ? -Math.abs(Math.sin(phase)) * 2.2 * spd : 0;
  const breath = Math.sin(t * (isSleep ? 1.4 : 2.1)) * 0.6;
  return (
    <svg viewBox="0 0 116 78" className="w-full h-full overflow-visible" aria-hidden="true">
      <ellipse cx="58" cy="72" rx={isSleep ? 35 : 33} ry="4" fill="rgba(22,18,14,0.24)" />
      <g transform={`translate(0, ${(bob + (isSleep ? 12 : 0) + breath).toFixed(1)})`}>
        {/* Far tapered legs (tucked cleanly when sleeping) */}
        {!isSleep && (
          <>
            <g transform={`translate(40, 51) rotate(${legB.toFixed(1)}) translate(0, ${(-liftB).toFixed(1)})`}>
              <path d="M-4,0 C-4.8,6 -4.5,13 -2.5,18 L3,18 C3.8,13 4,6 3.5,0 Z" fill="#6F533A" />
              <ellipse cx="0.6" cy="18.2" rx="4.2" ry="2.2" fill="#5A422D" />
            </g>
            <g transform={`translate(73, 51) rotate(${legA.toFixed(1)}) translate(0, ${(-liftA).toFixed(1)})`}>
              <path d="M-3.8,0 C-4.2,6 -3.8,13 -2.2,18 L3,18 C3.8,13 3.8,6 3.4,0 Z" fill="#6F533A" />
              <ellipse cx="0.8" cy="18.2" rx="4" ry="2.2" fill="#5A422D" />
            </g>
          </>
        )}

        {/* Organic rounded barrel torso */}
        <path
          d="M27,45 C27,31 41,26 57,27 C72,27 83,33 84,45 C84,55 73,59 55,59 C38,59 27,55 27,45 Z"
          fill="#9A7654"
        />
        {/* Warm coat highlight & belly shade */}
        <path d="M36,32 C48,28 65,28 76,34 C67,32 49,31 36,35 Z" fill="#D4B592" opacity="0.34" />
        <path d="M36,53 C47,58 67,58 78,52 C71,48 48,48 36,53 Z" fill="#826143" opacity="0.55" />

        {/* Smooth contoured capybara head (organic curves, gentle rounded snout) */}
        <g transform={`translate(${isSleep ? 79 : 80}, ${isSleep ? 40 : 35}) rotate(${(isSleep ? 10 : Math.sin(t * 1.3) * 2).toFixed(1)})`}>
          {/* Far ear */}
          <ellipse cx="4.5" cy="-9.5" rx="3.2" ry="3.8" fill="#73553A" />
          {/* Contoured skull & muzzle */}
          <path
            d="M-6,-4 C-4,-10 5,-11 14,-9 C20,-8 23,-4 22.5,2 C22,7 17,9.5 9,9 C1,8.5 -5,6 -6,-4 Z"
            fill="#A6815D"
          />
          {/* Darker nose bridge */}
          <path d="M13,-7.5 C19,-7 22,-4 22,1 C19,2 16,1 13,-1 Z" fill="#7D5D41" opacity="0.52" />
          {/* Soft nostril & calm smile */}
          <ellipse cx="19.5" cy="-1.2" rx="1.7" ry="2.1" fill="#3B2B1E" />
          <path d="M17.5,4.2 Q14.5,5.5 11.5,4.4" fill="none" stroke="#4D3827" strokeWidth="1.1" strokeLinecap="round" />
          {/* Serene half-lidded capybara eye */}
          <g transform={`translate(9.5, -2.8) scale(1, ${eyeScaleY.toFixed(2)})`}>
            <ellipse cx="0" cy="0" rx="2.1" ry="1.6" fill="#211812" />
            {!isSleep && <circle cx="0.6" cy="-0.4" r="0.5" fill="#FFFDF8" />}
          </g>
          {/* Near ear */}
          <ellipse cx="0.5" cy="-9" rx="3.4" ry="4.2" fill="#8D6B4B" />
          <ellipse cx="0.8" cy="-8.6" rx="1.6" ry="2.2" fill="#6D4F35" />
        </g>

        {/* Near tapered legs (or cozy tucked paws when sleeping) */}
        {isSleep ? (
          <>
            <ellipse cx="43" cy="58" rx="7.5" ry="3.2" fill="#7A5B3F" />
            <ellipse cx="75" cy="58" rx="7" ry="3.1" fill="#8B694A" />
          </>
        ) : (
          <>
            <g transform={`translate(44, 52) rotate(${legA.toFixed(1)}) translate(0, ${(-liftA).toFixed(1)})`}>
              <path d="M-4.2,0 C-4.8,6 -4.4,13 -2.2,18 L3.4,18 C4.2,13 4.2,6 3.8,0 Z" fill="#8B694A" />
              <ellipse cx="0.8" cy="18.2" rx="4.4" ry="2.3" fill="#6F533A" />
            </g>
            <g transform={`translate(76, 52) rotate(${legB.toFixed(1)}) translate(0, ${(-liftB).toFixed(1)})`}>
              <path d="M-4,0 C-4.4,6 -3.8,13 -2,18 L3.4,18 C4.2,13 4.2,6 3.8,0 Z" fill="#8B694A" />
              <ellipse cx="1" cy="18.2" rx="4.2" ry="2.3" fill="#6F533A" />
            </g>
          </>
        )}
      </g>
    </svg>
  );
};

export const ArticulatedAnimalRig: React.FC<{
  species: ArticulatedAnimalSpecies;
  pose: AnimalRigPose;
}> = ({ species, pose }) => {
  if (species === 'cat') return <ArticulatedCatSvg pose={pose} />;
  if (species === 'turtle') return <ArticulatedTurtleSvg pose={pose} />;
  if (species === 'rabbit' || species === 'capybara' || species === 'snail') {
    return <ArticulatedWoodlandSvg species={species} pose={pose} />;
  }
  return <ArticulatedCanidSvg species={species} pose={pose} />;
};

/**
 * Multi-part articulated Songbird / Mystic Bird rig:
 * - Articulated far & near wings with full flapping climb, banking turn dihedral,
 *   outstretched gliding arc, folded perching posture, and landing hops
 * - Facing derived from real travel vector + pitch tilt
 */
export const ArticulatedBirdRig: React.FC<{
  species: ArticulatedBirdSpecies;
  pose: BirdRigPose;
}> = ({ species, pose }) => {
  const isMystic = species === 'mystic_bird';
  const isRaven = species === 'raven';
  const isCrow = species === 'crow';
  const isOwl = species === 'owl';
  const isDino = species === 'dino_bird';

  const t = safeNum(pose.timeSec);
  const wPhase = safeNum(pose.wingPhase);
  const phase = pose.phase;
  const isAirborne = phase === 'climb' || phase === 'bank' || phase === 'glide';
  const isGlide = phase === 'glide';
  const isHop = phase === 'land_hop';
  const pitch = clamp(safeNum(pose.pitchDeg), -32, 32);
  const eyeScaleY = Math.max(0.12, 1 - safeNum(pose.blink) * 0.88);

  if (isDino) {
    const dinoFlap = isGlide
      ? -10 + Math.sin(t * 2.2) * 6
      : isAirborne
        ? Math.sin(wPhase) * 42 - 6
        : 6 + Math.sin(t * 1.6) * 4;
    const dinoScaleY = isGlide ? 0.88 : isAirborne ? 0.52 + Math.cos(wPhase) * 0.42 : 0.72;
    const tailWave = Math.sin(t * 2.8) * 6;
    return (
      <svg viewBox="-18 -20 116 86" className="w-full h-full overflow-visible" aria-hidden="true">
        <g transform={`translate(42, 26) rotate(${pitch.toFixed(1)}) translate(-42, -26)`}>
          {/* Far sweeping pterosaur wing */}
          <g transform={`translate(38, 26) rotate(${(-dinoFlap * 0.85 - 10).toFixed(1)}) scale(1, ${clamp(dinoScaleY, 0.3, 1.15).toFixed(2)})`}>
            <path
              d="M2,0 C-6,-18 -24,-30 -44,-22 C-34,-12 -22,-5 -14,2 C-8,-2 -2,0 2,0 Z"
              fill="#355C54"
              stroke="#1B322E"
              strokeWidth="0.9"
              opacity="0.9"
            />
          </g>
          {/* Tapered prehistoric tail rudder */}
          <g transform={`translate(22, 28) rotate(${tailWave.toFixed(1)})`}>
            <path d="M4,-1 L-24,2 L-30,-4 L-28,6 L-22,4 L4,3 Z" fill="#2A4A44" />
            <path d="M-24,2 L-34,1 L-29,6 Z" fill="#D4AF6A" opacity="0.88" />
          </g>
          {/* Sleek body torso */}
          <path d="M22,27 C28,19 46,19 56,25 C50,33 31,35 22,27 Z" fill="#467A6E" />
          <path d="M27,29 C35,33 47,33 53,27 C45,28 34,28 27,29 Z" fill="#D4AF6A" opacity="0.45" />
          {/* Neck, swept crest & elongated beak */}
          <g transform={`translate(54, 24) rotate(${(isAirborne ? -pitch * 0.3 : safeNum(pose.headTurnDeg) * 0.6).toFixed(1)})`}>
            {/* Iconic swept cranial crest */}
            <path d="M-2,-4 L-16,-14 L4,-8 Z" fill="#C97B4B" />
            <path d="M-4,-3 L-11,-9 L2,-6 Z" fill="#EAD5A7" opacity="0.65" />
            {/* Head */}
            <ellipse cx="4" cy="-2" rx="7.5" ry="5.5" fill="#467A6E" />
            {/* Long tapered dino-bird beak */}
            <path d="M9,-4.5 L30,1 L9,3.5 Z" fill="#D4A25E" />
            <path d="M10,0 L28,1 L10,2 Z" fill="#8C6226" opacity="0.55" />
            {/* Warm amber eye */}
            <g transform={`translate(6.2, -2.5) scale(1, ${eyeScaleY.toFixed(2)})`}>
              <circle cx="0" cy="0" r="1.9" fill="#F5D37E" />
              <circle cx="0.3" cy="0" r="0.95" fill="#141816" />
              <circle cx="0.6" cy="-0.6" r="0.45" fill="#FFFDF5" />
            </g>
          </g>
          {/* Near sweeping wing with warm golden membrane highlight */}
          <g transform={`translate(40, 27) rotate(${dinoFlap.toFixed(1)}) scale(1, ${clamp(dinoScaleY, 0.3, 1.15).toFixed(2)})`}>
            <path
              d="M4,0 C-4,-20 -26,-34 -48,-24 C-36,-11 -22,-3 -10,4 C-4,1 1,2 4,0 Z"
              fill="#4E8A7C"
              stroke="#203B36"
              strokeWidth="1"
            />
            <path
              d="M-2,-3 C-10,-15 -26,-23 -40,-18 C-28,-10 -16,-3 -4,1 Z"
              fill="#D4AF6A"
              opacity="0.3"
            />
          </g>
        </g>
      </svg>
    );
  }

  const bodyColor = isRaven
    ? '#16161E'
    : isCrow
      ? '#1E222B'
      : isOwl
        ? '#5C4A3D'
        : isMystic
          ? '#2E4369'
          : '#6A5B4E';
  const breastColor = isRaven
    ? '#2C2A3B'
    : isCrow
      ? '#343A4A'
      : isOwl
        ? '#CFC1AD'
        : isMystic
          ? '#E3B963'
          : '#D9663B';
  const wingPrimary = isRaven
    ? '#0E0E14'
    : isCrow
      ? '#161922'
      : isOwl
        ? '#3E3127'
        : isMystic
          ? '#1F2E4D'
          : '#52443A';
  const wingSecondary = isRaven
    ? '#3D3B56'
    : isCrow
      ? '#49526A'
      : isOwl
        ? '#8D7A67'
        : isMystic
          ? '#C99E4C'
          : '#857364';
  const beakColor = isRaven
    ? '#32303D'
    : isCrow
      ? '#3E424F'
      : isOwl
        ? '#D99E43'
        : isMystic
          ? '#F0CE7E'
          : '#3A2E26';
  const eyeColor = isOwl ? '#F5B942' : isRaven ? '#D8DCE6' : '#17120F';

  // Articulated wingbeat math: rapid deep strokes on climb, asymmetric bank dihedral, steady glide span, folded on perch
  const nearWingAngle = isGlide
    ? -16 + Math.sin(t * 2.4) * 4
    : isAirborne
      ? Math.sin(wPhase) * (phase === 'climb' ? 62 : 46) - 10
      : isHop
        ? -24
        : 12 + Math.sin(t * 1.4) * 2.5;
  const farWingAngle = isGlide
    ? -26 - safeNum(pose.bankFactor) * 14
    : isAirborne
      ? Math.sin(wPhase + 0.35) * (phase === 'climb' ? 56 : 42) - 18
      : isHop
        ? -30
        : 14;
  const wingScaleY = isGlide ? 0.72 : isAirborne ? 0.55 + Math.cos(wPhase) * 0.45 : 0.48;
  const tailFanAngle = isAirborne ? -8 + Math.sin(wPhase) * 8 : Math.sin(t * 2.1) * 5;
  const hopY = -safeNum(pose.hopOffset) * 8;
  const headTilt = isAirborne ? -pitch * 0.35 : safeNum(pose.headTurnDeg);

  return (
    <svg viewBox="-8 -12 92 76" className="w-full h-full overflow-visible" aria-hidden="true">
      {/* Perch contact shadow (fades out while flying) */}
      {!isAirborne && (
        <ellipse
          cx="38"
          cy="54"
          rx={12 - safeNum(pose.hopOffset) * 4}
          ry="2.4"
          fill="rgba(20, 16, 12, 0.28)"
        />
      )}

      <g transform={`translate(38, ${(32 + hopY).toFixed(1)}) rotate(${pitch.toFixed(1)}) translate(-38, -32)`}>
        {/* Far Wing (anchored deeply inside shoulder socket so wings never detach during climb/bank) */}
        {(isAirborne || isHop) && (
          <g transform={`translate(37, 29) rotate(${farWingAngle.toFixed(1)}) scale(1, ${clamp(wingScaleY, 0.25, 1.1).toFixed(2)})`}>
            <path
              d="M3,2 C-4,-14 -17,-22 -28,-16 C-22,-7 -12,0 3,4 Z"
              fill={wingSecondary}
              opacity="0.92"
            />
          </g>
        )}

        {/* Articulated Tail Feathers */}
        <g transform={`translate(25, 34) rotate(${tailFanAngle.toFixed(1)})`}>
          <path d="M2,0 L-18,-5 L-16,1 L-19,5 L2,4 Z" fill={wingPrimary} />
          {isMystic && <path d="M-12,-2 L-22,-6 L-15,2 Z" fill={breastColor} opacity="0.85" />}
        </g>

        {/* Jointed Legs & Claws (tucked cleanly during flight, extended on perch/hop) */}
        {!isAirborne ? (
          <g stroke="#4E3F34" strokeWidth="1.6" strokeLinecap="round" fill="none">
            <path d="M35,41 L34,51 M31,51 L38,51" />
            <path d="M41,41 L42,51 M39,51 L46,51" />
          </g>
        ) : (
          <path d="M34,40 L28,43 M38,40 L33,43" stroke="#4E3F34" strokeWidth="1.3" strokeLinecap="round" />
        )}

        {/* Streamlined Torso */}
        <ellipse cx="38" cy="33" rx="14.5" ry="10" fill={bodyColor} />
        {/* Warm Robin / Golden Mystic Breast */}
        <path
          d="M36,26 C46,26 52,31 51,37 C49,42 40,43 34,40 C37,36 37,30 36,26 Z"
          fill={breastColor}
        />

        {/* Articulated Head, Crest & Beak */}
        <g transform={`translate(50, 24) rotate(${headTilt.toFixed(1)})`}>
          <circle cx="0" cy="0" r={isOwl ? 8.6 : 7.4} fill={bodyColor} />
          {isMystic && (
            <path d="M-3,-6 L-10,-12 L-1,-8 L-6,-14 L2,-7 Z" fill={breastColor} />
          )}
          {isOwl && (
            <>
              <path d="M-6,-5 L-9,-12 L-2,-7 Z" fill={wingPrimary} />
              <path d="M3,-6 L6,-12 L7,-4 Z" fill={wingPrimary} />
              <ellipse cx="1.8" cy="-0.6" rx="4.4" ry="4.2" fill={breastColor} opacity="0.55" />
            </>
          )}
          {/* Beak */}
          <polygon
            points={isRaven ? '6.2,-2.2 17.5,0.6 6.2,3.4' : isOwl ? '5.6,-1.2 11.4,1.2 5.4,2.8' : '6.4,-1.8 14.5,0.4 6.4,2.8'}
            fill={beakColor}
          />
          {/* Blinking eye */}
          <g transform={`translate(2.6, -1.2) scale(1, ${eyeScaleY.toFixed(2)})`}>
            <circle cx="0" cy="0" r={isOwl ? 2.25 : 1.75} fill={eyeColor} />
            <circle cx="0" cy="0" r={isOwl ? 1.05 : 0.85} fill="#110E12" />
            <circle cx="0.5" cy="-0.5" r="0.55" fill="#FFFDF8" />
          </g>
        </g>

        {/* Near Wing (articulated foreground wing with seamless shoulder covert socket) */}
        <g
          transform={`translate(39, 31) rotate(${nearWingAngle.toFixed(1)}) scale(1, ${
            isAirborne || isHop ? clamp(wingScaleY, 0.25, 1.15).toFixed(2) : '1'
          })`}
        >
          {isAirborne || isHop ? (
            <>
              <ellipse cx="0" cy="1" rx="5.5" ry="3.8" fill={wingPrimary} />
              <path
                d="M3,0 C-4,-17 -19,-24 -30,-16 C-24,-6 -13,2 4,4.5 Z"
                fill={wingPrimary}
              />
              <path
                d="M-2,-3 C-10,-12 -19,-16 -26,-12 C-19,-6 -11,-1 0,1.5 Z"
                fill={wingSecondary}
                opacity="0.88"
              />
            </>
          ) : (
            <path
              d="M4,-2 C-4,-3 -13,2 -16,9 C-8,11 1,8 6,3 Z"
              fill={wingPrimary}
            />
          )}
        </g>
      </g>
    </svg>
  );
};
