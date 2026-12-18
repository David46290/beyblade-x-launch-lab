/** Sample a piecewise-linear path keyed by t ∈ [0,1]. */

export function samplePath(path, t) {
  if (!path?.length) return null;
  if (t <= 0) return { ...path[0], angle: 0 };
  if (t >= 1) {
    const a = path[path.length - 2] || path[0];
    const b = path[path.length - 1];
    return {
      ...b,
      angle: Math.atan2(-(b.z - a.z), b.x - a.x),
    };
  }

  let i = 0;
  while (i < path.length - 1 && path[i + 1].t < t) i += 1;
  const a = path[i];
  const b = path[Math.min(i + 1, path.length - 1)];
  const span = Math.max(1e-6, b.t - a.t);
  const u = (t - a.t) / span;
  const ease = u * u * (3 - 2 * u);
  const x = a.x + (b.x - a.x) * ease;
  const z = a.z + (b.z - a.z) * ease;
  const angle = Math.atan2(-(b.z - a.z), b.x - a.x);

  return {
    x,
    z,
    t,
    angle,
    onRail: !!(a.onRail || b.onRail),
    dash: !!(a.dash || b.dash),
    stall: !!(a.stall || b.stall),
  };
}

export function buildTrail(path, t, steps = 48) {
  const out = [];
  const n = Math.max(2, Math.floor(steps * t));
  for (let i = 0; i <= n; i++) {
    const u = (i / n) * t;
    const p = samplePath(path, u);
    if (p) out.push(p);
  }
  return out;
}

export function createPlayer({ duration = 3200, onFrame, onDone } = {}) {
  let raf = 0;
  let start = 0;
  let playing = false;
  let pausedAt = 0;

  function frame(now) {
    if (!playing) return;
    const t = Math.min(1, (now - start) / duration);
    onFrame?.(t);
    if (t < 1) {
      raf = requestAnimationFrame(frame);
    } else {
      playing = false;
      onDone?.();
    }
  }

  return {
    play() {
      cancelAnimationFrame(raf);
      playing = true;
      start = performance.now() - pausedAt * duration;
      pausedAt = 0;
      raf = requestAnimationFrame(frame);
    },
    stop() {
      playing = false;
      pausedAt = 0;
      cancelAnimationFrame(raf);
      onFrame?.(0);
    },
    get playing() {
      return playing;
    },
  };
}
