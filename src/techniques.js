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
 */

export const SIDES = [
  { id: 'B', label: 'B Side' },
  { id: 'X', label: 'X Side' },
];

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

const labels = {
  flat: 'Flat Launch',
  forwardTilt: 'Forward Tilt',
  backwardTilt: 'Backward Tilt',
  dropStall: 'Drop / Stall Launch',
  reverseX: 'Reverse X / Short Reverse X',
  inverseX: 'Inverse X',
  slingshot: 'Slingshot / Reverse Slingshot',
  windUp: 'Wind-Up Launch',
  centerShot: 'Center Shot',
  tungstenDrop: 'Tungsten Drop',
};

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
    landingZone: 'Middle',
    stance: 'Stand center-rear of B side. Launcher aimed at stadium center (+X). Keep the grip level.',
    aimNote: 'Land near mid-floor. Expect an early X-rail bite and aggressive dash — high self-KO risk.',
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
    landingZone: 'Middle',
    stance: 'Center-rear B. Tip the launcher forward into the bowl before the rip.',
    aimNote: 'Bey winds up first, then finds the rail later — safer attack cadence than flat.',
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
    landingZone: 'Middle',
    stance: 'Center-rear B. Tip the launcher back (pitch up) so the bit kisses the floor edged.',
    aimNote: 'Opposite wind-up bias vs forward tilt; useful for delaying the first rail ride.',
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
    landingZone: 'Left',
    stance: 'Shift body toward mid-to-upper B. Point slightly toward the stall end (+Z / your Left).',
    aimNote: 'Classic B-side stall: land on the upper platform / cat-ear approach and park briefly.',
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
    landingZone: 'Left',
    stance: 'Upper B. Aim so the bey can catch rail and ride opposite the usual dash direction.',
    aimNote: 'From B this is a long reverse ride into the +Z stall shelf — great vs early attackers.',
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
    landingZone: 'Right',
    stance: 'Lower B, closer to Extreme. Point between Extreme pocket and the far over-finish line.',
    aimNote: 'Evasive rail skim near Extreme (−Z / your Right); less “park”, more “dodge then re-enter”.',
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
    landingZone: 'Middle',
    stance: 'Lower-to-mid B. Land just inside a pocket lip so the bey rebounds into a full rail run.',
    aimNote: 'B-side strength: longer usable rail. Clean entry → full Extreme Dash cycle.',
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
    landingZone: 'Middle',
    stance: 'Mid B. Drop on the inner-ring outer edge, not the rail itself.',
    aimNote: 'Spiral/coil toward the X-line, then bite. Side disadvantage is smaller with this pattern.',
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
    landingZone: 'Middle',
    stance: 'Dead-center rear of B. Vertical-ish drop into the flat mid bowl.',
    aimNote: 'Stamina / defense default. Minimize rail contact; hold center presence.',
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
    landingZone: 'Left',
    stance: 'Upper B. Aggressive forward tip aimed at the far upper corner shelf.',
    aimNote: 'Hard drop into the top-corner “safe” zone, then fall in for a smash — avoid early rail.',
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
    landingZone: 'Middle',
    stance: 'Center-rear of X side. Level launcher toward center (+X in shooter frame).',
    aimNote: 'Short rail budget. Flat max-power often self-Extremes — use sparingly.',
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
    landingZone: 'Middle',
    stance: 'Mid X. Forward tip to delay the first bite on the short rail.',
    aimNote: 'Winds before committing. Preferred X-side attack baseline vs pure flat.',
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
    landingZone: 'Middle',
    stance: 'Mid X with pitch up. Lets the bey stand up before hunting rail.',
    aimNote: 'Control option when flat keeps pocketing you from X.',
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
    landingZone: 'Right',
    stance: 'Lower-to-mid X body line, but aim the drop toward the stall shelf (+Z = your Right).',
    aimNote: 'Park on the +Z cat-ear / dead space after a short skim. Core X-side survival tech.',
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
    landingZone: 'Right',
    stance: 'Upper X near the Extreme-adjacent pocket. Slight forward tip; point back along the rail.',
    aimNote: 'Short Reverse X: reverse ride, then hover on the top shelf (+Z). X-side staple.',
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
    landingZone: 'Left',
    stance: 'Upper X by the Extreme pocket. Aim between Extreme and the B-side over-finish.',
    aimNote: 'Evasive rail line toward Extreme (−Z / your Left); good when you need movement without a center plant.',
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
    landingZone: 'Left',
    stance: 'Lower X. Land tight to the X-line lip — precision matters more than on B.',
    aimNote: 'Usable Extreme Dash from X, but entry must be near the rail edge or it fizzles.',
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
    landingZone: 'Middle',
    stance: 'Mid X. Same idea as B: inner-ring outer edge, then spiral onto the line.',
    aimNote: 'Best “erase X-side disadvantage” pattern for many builds.',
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
    landingZone: 'Middle',
    stance: 'Center-rear X. Vertical drop into mid — almost side-agnostic.',
    aimNote: 'Stamina/defense comfort pick when you do not need rail tricks from X.',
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
    landingZone: 'Right',
    stance: 'From X, backward-ish tip toward the top stall corner (your Right / shooter +Z).',
    aimNote: 'Cross-stadium tungsten: fly to the upper corner, hover, then dive in.',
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
  return TECHNIQUE_IDS.map((id) => ({ id, label: labels[id] }));
}

export function getTechnique(sideId, techniqueId) {
  const table = sideId === 'X' ? X : B;
  const data = table[techniqueId];
  if (!data) return null;
  return {
    id: techniqueId,
    label: labels[techniqueId],
    side: sideId,
    ...data,
  };
}

export function formatRyp(ryp, sideId) {
  const sign = (n) => (n > 0 ? `+${n}` : `${n}`);
  const hand = sideId === 'B' ? 'LH' : 'RH';
  const rollDir = sideId === 'B' ? 'CCW, tilt toward stall +' : 'CW, tilt toward stall +';
  const yawDir = sideId === 'B' ? 'right, toward Extreme +' : 'left, toward Extreme +';
  return {
    roll: `${sign(ryp.roll)}° about +X (${hand}: ${rollDir})`,
    yaw: `${sign(ryp.yaw)}° about +Y (${hand}: ${yawDir})`,
    pitch: `${sign(ryp.pitch)}° about +Z (${hand}: nose up +)`,
  };
}

/** Shooter-relative zone → shooter-frame Z + stadium landmark */
export function zoneHint(sideId, zone) {
  if (zone === 'Left' && sideId === 'B') return 'Shooter +Z · stall / cat-ears';
  if (zone === 'Right' && sideId === 'B') return 'Shooter −Z · Extreme pocket';
  if (zone === 'Left') return 'Shooter −Z · Extreme pocket';
  if (zone === 'Right') return 'Shooter +Z · stall / cat-ears';
  return 'Stadium mid (center bowl)';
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
  return {
    XP: 'almost on the opponent rail',
    P: 'past center, toward the opponent rail',
    M: 'around stadium center',
    N: 'your half, clear of your rail',
    XN: 'almost on your own rail',
  }[band];
}

function zBandHint(band) {
  return {
    XP: 'almost at the cat ears / stall zone',
    P: 'toward stall, clear of the ears',
    M: 'mid bowl between stall and Extreme',
    N: 'toward Extreme / over, clear of the pocket',
    XN: 'almost at Extreme / over pocket',
  }[band];
}
