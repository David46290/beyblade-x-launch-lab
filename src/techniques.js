/**
 * Stadium drawing frame (top-down, shared map):
 *   B side = left edge, X side = right edge
 *   Extreme pocket = bottom, Stall / cat-ears = top
 *
 * Shooter frame (origin at shooter; same landmark meaning on both sides):
 *   +X = toward stadium center
 *   +Y = up (sky)
 *   +Z = toward stall / cat ears
 *   −Z = toward Extreme / over pocket
 *
 * Handedness so that +Z stays on the stall side while facing +X with +Y up:
 *   X side → right-hand rule (+Z is the shooter's right)
 *   B side → left-hand rule  (+Z is the shooter's left)
 *
 * RYP positives under that handedness:
 *   roll + = tilt toward stall (B counterclockwise, X clockwise)
 *   yaw + = turn toward Extreme (B right, X left)
 *   pitch + = nose up on both sides
 * Degrees are approximate community cues, not official specs.
 *
 * User-facing labels, stance, and notes live in src/locales.
 */

import { t } from './i18n.js';

/** Shared technique catalog; per-side overrides live in TECHNIQUE_BY_SIDE. */
export const TECHNIQUE_IDS = [
  'flat',
  'forwardTilt',
  'backwardTilt',
  'dropStall',
  'reverseX',
  'inverseX',
  'slingshot',
  'windUp',
  'centerShot',
  'tungstenDrop',
];

/**
 * Path points use stadium coords:
 *   x: -1 (B) … +1 (X)
 *   z: -1 (Extreme) … +1 (Stall)
 * Optional flags: onRail, stall, dash
 */
function path(...pts) {
  return pts;
}

const B = {
  flat: {
    ryp: { roll: 0, yaw: 0, pitch: -8 },
    path: path(
      { x: -0.55, z: 0.05, t: 0 },
      { x: -0.2, z: 0.0, t: 0.12 },
      { x: 0.05, z: -0.15, t: 0.28, onRail: true },
      { x: 0.35, z: -0.45, t: 0.48, onRail: true, dash: true },
      { x: 0.15, z: -0.75, t: 0.7, onRail: true, dash: true },
      { x: -0.1, z: -0.55, t: 0.88 },
      { x: -0.25, z: -0.2, t: 1 },
    ),
  },
  forwardTilt: {
    ryp: { roll: -6, yaw: -4, pitch: -18 },
    path: path(
      { x: -0.5, z: 0.12, t: 0 },
      { x: -0.25, z: 0.22, t: 0.18 },
      { x: 0.0, z: 0.08, t: 0.38 },
      { x: 0.2, z: -0.2, t: 0.55, onRail: true },
      { x: 0.35, z: -0.55, t: 0.75, onRail: true, dash: true },
      { x: 0.05, z: -0.4, t: 0.9 },
      { x: -0.15, z: -0.1, t: 1 },
    ),
  },
  backwardTilt: {
    ryp: { roll: 4, yaw: 2, pitch: 16 },
    path: path(
      { x: -0.52, z: -0.05, t: 0 },
      { x: -0.28, z: -0.18, t: 0.2 },
      { x: -0.05, z: 0.05, t: 0.4 },
      { x: 0.18, z: 0.25, t: 0.58 },
      { x: 0.3, z: -0.1, t: 0.75, onRail: true },
      { x: 0.2, z: -0.5, t: 0.9, onRail: true, dash: true },
      { x: -0.05, z: -0.25, t: 1 },
    ),
  },
  dropStall: {
    ryp: { roll: 8, yaw: -18, pitch: 12 },
    path: path(
      { x: -0.48, z: 0.35, t: 0 },
      { x: -0.3, z: 0.55, t: 0.2 },
      { x: -0.12, z: 0.72, t: 0.4, stall: true },
      { x: -0.05, z: 0.78, t: 0.62, stall: true },
      { x: 0.02, z: 0.7, t: 0.78, stall: true },
      { x: 0.05, z: 0.4, t: 0.9 },
      { x: 0.0, z: 0.1, t: 1 },
    ),
  },
  reverseX: {
    ryp: { roll: -10, yaw: -22, pitch: -14 },
    path: path(
      { x: -0.4, z: 0.45, t: 0 },
      { x: -0.15, z: 0.55, t: 0.15, onRail: true },
      { x: 0.2, z: 0.65, t: 0.35, onRail: true },
      { x: 0.45, z: 0.55, t: 0.5, onRail: true },
      { x: 0.35, z: 0.75, t: 0.68, stall: true },
      { x: 0.15, z: 0.8, t: 0.82, stall: true },
      { x: 0.0, z: 0.55, t: 1 },
    ),
  },
  inverseX: {
    ryp: { roll: -14, yaw: 16, pitch: -12 },
    path: path(
      { x: -0.45, z: -0.35, t: 0 },
      { x: -0.15, z: -0.55, t: 0.2, onRail: true },
      { x: 0.25, z: -0.65, t: 0.4, onRail: true },
      { x: 0.5, z: -0.4, t: 0.58, onRail: true },
      { x: 0.35, z: -0.1, t: 0.75 },
      { x: 0.1, z: 0.05, t: 0.9 },
      { x: -0.05, z: 0.0, t: 1 },
    ),
  },
  slingshot: {
    ryp: { roll: -8, yaw: 10, pitch: -10 },
    path: path(
      { x: -0.55, z: -0.25, t: 0 },
      { x: -0.35, z: -0.4, t: 0.12 },
      { x: -0.1, z: -0.55, t: 0.28, onRail: true },
      { x: 0.25, z: -0.45, t: 0.45, onRail: true, dash: true },
      { x: 0.45, z: 0.05, t: 0.62, onRail: true, dash: true },
      { x: 0.25, z: 0.5, t: 0.8, onRail: true },
      { x: -0.05, z: 0.25, t: 1 },
    ),
  },
  windUp: {
    ryp: { roll: -2, yaw: -6, pitch: -6 },
    path: path(
      { x: -0.35, z: 0.15, t: 0 },
      { x: -0.15, z: 0.35, t: 0.15 },
      { x: 0.1, z: 0.25, t: 0.3 },
      { x: 0.2, z: 0.0, t: 0.45 },
      { x: 0.05, z: -0.25, t: 0.6 },
      { x: -0.1, z: -0.35, t: 0.72, onRail: true },
      { x: 0.2, z: -0.55, t: 0.88, onRail: true, dash: true },
      { x: 0.35, z: -0.2, t: 1 },
    ),
  },
  centerShot: {
    ryp: { roll: 0, yaw: 0, pitch: -4 },
    path: path(
      { x: -0.4, z: 0.0, t: 0 },
      { x: -0.15, z: 0.05, t: 0.25 },
      { x: 0.0, z: 0.0, t: 0.5 },
      { x: 0.06, z: -0.04, t: 0.75 },
      { x: 0.0, z: 0.02, t: 1 },
    ),
  },
  tungstenDrop: {
    ryp: { roll: 12, yaw: -20, pitch: -22 },
    path: path(
      { x: -0.35, z: 0.4, t: 0 },
      { x: 0.05, z: 0.7, t: 0.22, stall: true },
      { x: 0.25, z: 0.82, t: 0.4, stall: true },
      { x: 0.3, z: 0.65, t: 0.55 },
      { x: 0.15, z: 0.25, t: 0.72 },
      { x: 0.0, z: -0.05, t: 0.88 },
      { x: -0.05, z: -0.15, t: 1 },
    ),
  },
};

const X = {
  flat: {
    ryp: { roll: 0, yaw: 0, pitch: -8 },
    path: path(
      { x: 0.55, z: 0.0, t: 0 },
      { x: 0.25, z: -0.05, t: 0.12 },
      { x: 0.05, z: -0.25, t: 0.28, onRail: true },
      { x: -0.15, z: -0.55, t: 0.5, onRail: true, dash: true },
      { x: 0.05, z: -0.78, t: 0.7, onRail: true, dash: true },
      { x: 0.25, z: -0.45, t: 0.88 },
      { x: 0.2, z: -0.15, t: 1 },
    ),
  },
  forwardTilt: {
    ryp: { roll: -6, yaw: -4, pitch: -18 },
    path: path(
      { x: 0.5, z: 0.1, t: 0 },
      { x: 0.28, z: 0.22, t: 0.2 },
      { x: 0.05, z: 0.1, t: 0.4 },
      { x: -0.15, z: -0.2, t: 0.58, onRail: true },
      { x: -0.25, z: -0.55, t: 0.78, onRail: true, dash: true },
      { x: 0.05, z: -0.35, t: 0.92 },
      { x: 0.15, z: -0.05, t: 1 },
    ),
  },
  backwardTilt: {
    ryp: { roll: 4, yaw: 2, pitch: 16 },
    path: path(
      { x: 0.52, z: -0.08, t: 0 },
      { x: 0.3, z: -0.2, t: 0.2 },
      { x: 0.08, z: 0.05, t: 0.4 },
      { x: -0.12, z: 0.22, t: 0.58 },
      { x: -0.25, z: -0.05, t: 0.75, onRail: true },
      { x: -0.1, z: -0.45, t: 0.9, onRail: true, dash: true },
      { x: 0.1, z: -0.2, t: 1 },
    ),
  },
  dropStall: {
    ryp: { roll: 10, yaw: -14, pitch: -16 },
    path: path(
      { x: 0.5, z: -0.15, t: 0 },
      { x: 0.3, z: 0.15, t: 0.18, onRail: true },
      { x: 0.15, z: 0.45, t: 0.35 },
      { x: 0.05, z: 0.72, t: 0.52, stall: true },
      { x: -0.02, z: 0.8, t: 0.7, stall: true },
      { x: 0.05, z: 0.5, t: 0.88 },
      { x: 0.08, z: 0.15, t: 1 },
    ),
  },
  reverseX: {
    ryp: { roll: -12, yaw: -8, pitch: -15 },
    path: path(
      { x: 0.55, z: 0.35, t: 0 },
      { x: 0.35, z: 0.55, t: 0.15, onRail: true },
      { x: 0.1, z: 0.7, t: 0.35, onRail: true },
      { x: -0.15, z: 0.75, t: 0.52, stall: true },
      { x: -0.05, z: 0.82, t: 0.7, stall: true },
      { x: 0.1, z: 0.65, t: 0.85, stall: true },
      { x: 0.15, z: 0.3, t: 1 },
    ),
  },
  inverseX: {
    ryp: { roll: -10, yaw: 18, pitch: -14 },
    path: path(
      { x: 0.55, z: -0.45, t: 0 },
      { x: 0.25, z: -0.65, t: 0.2, onRail: true },
      { x: -0.1, z: -0.7, t: 0.4, onRail: true },
      { x: -0.4, z: -0.4, t: 0.58, onRail: true },
      { x: -0.25, z: -0.05, t: 0.75 },
      { x: 0.0, z: 0.1, t: 0.9 },
      { x: 0.1, z: 0.05, t: 1 },
    ),
  },
  slingshot: {
    ryp: { roll: -8, yaw: 12, pitch: -11 },
    path: path(
      { x: 0.55, z: -0.2, t: 0 },
      { x: 0.3, z: -0.4, t: 0.15 },
      { x: 0.05, z: -0.55, t: 0.3, onRail: true },
      { x: -0.3, z: -0.4, t: 0.5, onRail: true, dash: true },
      { x: -0.4, z: 0.1, t: 0.68, onRail: true, dash: true },
      { x: -0.15, z: 0.45, t: 0.85, onRail: true },
      { x: 0.1, z: 0.2, t: 1 },
    ),
  },
  windUp: {
    ryp: { roll: -2, yaw: -6, pitch: -6 },
    path: path(
      { x: 0.35, z: 0.12, t: 0 },
      { x: 0.15, z: 0.32, t: 0.15 },
      { x: -0.08, z: 0.22, t: 0.3 },
      { x: -0.18, z: -0.02, t: 0.45 },
      { x: -0.02, z: -0.28, t: 0.6 },
      { x: 0.12, z: -0.38, t: 0.72, onRail: true },
      { x: -0.15, z: -0.55, t: 0.88, onRail: true, dash: true },
      { x: -0.3, z: -0.15, t: 1 },
    ),
  },
  centerShot: {
    ryp: { roll: 0, yaw: 0, pitch: -4 },
    path: path(
      { x: 0.4, z: 0.0, t: 0 },
      { x: 0.15, z: -0.04, t: 0.25 },
      { x: 0.0, z: 0.0, t: 0.5 },
      { x: -0.05, z: 0.04, t: 0.75 },
      { x: 0.0, z: -0.02, t: 1 },
    ),
  },
  tungstenDrop: {
    ryp: { roll: 14, yaw: -18, pitch: 18 },
    path: path(
      { x: 0.4, z: 0.15, t: 0 },
      { x: 0.1, z: 0.55, t: 0.2 },
      { x: -0.2, z: 0.78, t: 0.4, stall: true },
      { x: -0.28, z: 0.85, t: 0.55, stall: true },
      { x: -0.15, z: 0.5, t: 0.72 },
      { x: 0.0, z: 0.1, t: 0.88 },
      { x: 0.05, z: -0.1, t: 1 },
    ),
  },
};

export function getTechniqueOptions() {
  return TECHNIQUE_IDS.map((id) => ({ id, label: t(`techniques.${id}.label`) }));
}

export function getTechnique(sideId, techniqueId) {
  const table = sideId === 'X' ? X : B;
  const data = table[techniqueId];
  if (!data) return null;
  const copy = t(`techniques.${techniqueId}.${sideId}`);
  return {
    id: techniqueId,
    label: t(`techniques.${techniqueId}.label`),
    side: sideId,
    stance: copy.stance,
    aimNote: copy.aimNote,
    ...data,
  };
}

export function formatRyp(ryp, sideId) {
  const sign = (n) => (n > 0 ? `+${n}` : `${n}`);
  const hand = sideId === 'B' ? t('ryp.handLh') : t('ryp.handRh');
  const rollDir = sideId === 'B' ? t('ryp.rollB') : t('ryp.rollX');
  const yawDir = sideId === 'B' ? t('ryp.yawB') : t('ryp.yawX');
  return {
    roll: t('ryp.roll', { sign: sign(ryp.roll), hand, dir: rollDir }),
    yaw: t('ryp.yaw', { sign: sign(ryp.yaw), hand, dir: yawDir }),
    pitch: t('ryp.pitch', { sign: sign(ryp.pitch), hand, dir: t('ryp.pitchDir') }),
  };
}

/**
 * Landing frame (same on B and X):
 *   +X = toward the opponent rail
 *   −X = toward your own rail
 *   +Z = toward stall / cat ears
 *   −Z = toward Extreme / over pocket
 * N is Negative (the step between Middle and Extra Negative).
 */
export const LANDING_BANDS = ['XN', 'N', 'M', 'P', 'XP'];

export function bandFor(value) {
  if (value > 0.6) return 'XP';
  if (value > 0.2) return 'P';
  if (value >= -0.2) return 'M';
  if (value >= -0.6) return 'N';
  return 'XN';
}

export function landingAxes(sideId, path) {
  const land = path?.[0];
  if (!land) return null;
  const x = sideId === 'B' ? land.x : -land.x;
  const z = land.z;
  return {
    x: bandFor(x),
    z: bandFor(z),
    xHint: xBandHint(bandFor(x)),
    zHint: zBandHint(bandFor(z)),
  };
}

function xBandHint(band) {
  return t(`bands.x.${band}`);
}

function zBandHint(band) {
  return t(`bands.z.${band}`);
}
