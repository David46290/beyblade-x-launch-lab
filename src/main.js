import './style.css';
import { createProjector, drawStadium, drawBey } from './stadium.js';
import { samplePath, buildTrail, createPlayer } from './animation.js';
import {
  SIDES,
  getTechniqueOptions,
  getTechnique,
  formatRyp,
  landingAxes,
  LANDING_BANDS,
} from './techniques.js';

const app = document.querySelector('#app');

app.innerHTML = `
  <header class="top">
    <h1>Beyblade X Launch Lab</h1>
    <p>Pick a side and shot. Replay the post-landing path with shooter-frame RYP cues.</p>
  </header>

  <section class="controls" aria-label="Launch controls">
    <div class="field">
      <label for="side">Stadium side</label>
      <select id="side"></select>
    </div>
    <div class="field">
      <label for="shot">Shot technique</label>
      <select id="shot"></select>
    </div>
    <div class="actions">
      <button type="button" class="primary" id="play">Play path</button>
      <button type="button" class="ghost" id="reset">Reset</button>
    </div>
  </section>

  <section class="stage-wrap">
    <canvas id="stage" width="900" height="900" aria-label="Stadium trajectory canvas"></canvas>
    <div class="legend">
      <span><i class="swatch bey"></i> Bey / trail</span>
      <span><i class="swatch rail"></i> On rail / dash</span>
      <span><i class="swatch stall"></i> Stall / park</span>
      <span>Orange YOU = shooter · teal arrow = shooter +Z</span>
    </div>
  </section>

  <section class="panel-grid">
    <article class="card">
      <h2>Stance & landing</h2>
      <dl class="meta" id="meta"></dl>
      <p class="note" id="aim"></p>
    </article>
    <article class="card">
      <h2>Launcher RYP <span class="badge">reflex sight</span></h2>
      <div class="ryp" id="ryp"></div>
      <p class="coords note" id="frameHelp"></p>
    </article>
  </section>

  <p class="footer-note">
    Paths are stylized teaching models for Xtreme Stadium geometry — not physics sims.
    RYP sight: roll on the circle (CW +), yaw on the horizontal (left +), pitch on the vertical (up +).
    Shooter +Z is Extreme on B side and stall on X side.
  </p>
`;

const sideEl = document.querySelector('#side');
const shotEl = document.querySelector('#shot');
const canvas = document.querySelector('#stage');
const ctx = canvas.getContext('2d');
const metaEl = document.querySelector('#meta');
const aimEl = document.querySelector('#aim');
const rypEl = document.querySelector('#ryp');
const frameHelpEl = document.querySelector('#frameHelp');

for (const s of SIDES) {
  const opt = document.createElement('option');
  opt.value = s.id;
  opt.textContent = s.label;
  sideEl.appendChild(opt);
}

for (const t of getTechniqueOptions()) {
  const opt = document.createElement('option');
  opt.value = t.id;
  opt.textContent = t.label;
  shotEl.appendChild(opt);
}

sideEl.value = 'B';
shotEl.value = 'dropStall';

let progress = 0;
let technique = null;

const player = createPlayer({
  duration: 3400,
  onFrame(t) {
    progress = t;
    render();
  },
  onDone() {
    document.querySelector('#play').textContent = 'Replay path';
  },
});

function current() {
  return getTechnique(sideEl.value, shotEl.value);
}

function syncPanels() {
  technique = current();
  if (!technique) return;

  metaEl.innerHTML = `
    <div>
      <dt>Side</dt>
      <dd>${technique.side} Side</dd>
    </div>
    <div>
      <dt>Technique</dt>
      <dd>${technique.label}</dd>
    </div>
    <div>
      <dt>Landing</dt>
      <dd>${renderLandingBands(landingAxes(technique.side, technique.path))}</dd>
    </div>
    <div>
      <dt>Stance</dt>
      <dd>${technique.stance}</dd>
    </div>
  `;
  aimEl.textContent = technique.aimNote;

  rypEl.innerHTML = renderRypSight(technique.ryp);

  const zMeaning =
    technique.side === 'B'
      ? '<code>+Z</code> Extreme (your right) · <code>−Z</code> stall (your left)'
      : '<code>+Z</code> stall (your right) · <code>−Z</code> Extreme (your left)';
  frameHelpEl.innerHTML = `
    Origin at shooter on the selected side.<br/>
    <code>+X</code> into center · <code>+Y</code> sky · ${zMeaning}.<br/>
    RYP positives follow the right-hand rule about those axes.
    Landing uses a separate frame: +X toward the opponent rail, +Z toward stall / cat ears.
  `;
}

function renderLandingBands(axes) {
  if (!axes) return '';
  const row = (axis, band, hint) => `
    <div class="land-row">
      <strong>${axis}</strong>
      <div class="land-scale" aria-label="${axis} landing ${band}">
        ${LANDING_BANDS.map(
          (id) => `<span class="${id === band ? 'on' : ''}">${id}</span>`,
        ).join('')}
      </div>
      <span class="land-hint">${band} · ${hint}</span>
    </div>`;
  return `
    <div class="land">
      ${row('X', axes.x, axes.xHint)}
      ${row('Z', axes.z, axes.zHint)}
    </div>`;
}

/** Reflex-sight RYP: circle=roll, horizontal=yaw (left+), vertical=pitch (up+). */
function renderRypSight(ryp) {
  const clamp = (v, max = 40) => Math.max(-max, Math.min(max, v));
  const roll = clamp(ryp.roll);
  const yaw = clamp(ryp.yaw);
  const pitch = clamp(ryp.pitch);
  const f = formatRyp(ryp);

  // Map ±40° onto reticle travel (px in viewBox units).
  const travel = 34;
  const yawX = -((yaw / 40) * travel); // left = +
  const pitchY = -((pitch / 40) * travel); // up = + (nose up)
  // SVG rotate is clockwise-positive; +roll: top→Q1, bottom→Q3.
  const rollDeg = roll;

  return `
    <div class="sight-wrap">
      <svg class="sight" viewBox="0 0 200 200" role="img" aria-label="Roll yaw pitch reflex sight">
        <defs>
          <radialGradient id="sightGlass" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stop-color="#f4f8fc"/>
            <stop offset="70%" stop-color="#d9e4ef"/>
            <stop offset="100%" stop-color="#b8c8da"/>
          </radialGradient>
        </defs>
        <circle cx="100" cy="100" r="88" fill="url(#sightGlass)" stroke="#3d4f63" stroke-width="3"/>
        <circle cx="100" cy="100" r="52" fill="none" stroke="#5a6b7d" stroke-width="1.5" stroke-dasharray="2 3" opacity="0.45"/>
        <circle cx="100" cy="100" r="52" fill="none" stroke="#2a9aaa" stroke-width="2.5" class="roll-ring"/>

        <!-- Crosshair -->
        <line x1="100" y1="28" x2="100" y2="172" stroke="#1a2332" stroke-width="1.4" opacity="0.55"/>
        <line x1="28" y1="100" x2="172" y2="100" stroke="#1a2332" stroke-width="1.4" opacity="0.55"/>
        <circle cx="100" cy="100" r="2.5" fill="#1a2332"/>

        <!-- Axis cues -->
        <text x="22" y="96" class="sight-tag">Y+</text>
        <text x="168" y="96" class="sight-tag">Y−</text>
        <text x="104" y="24" class="sight-tag">P+</text>
        <text x="104" y="186" class="sight-tag">P−</text>
        <text x="100" y="14" text-anchor="middle" class="sight-tag roll-label">ROLL</text>

        <!-- Roll diameter + endpoints (0° = vertical; +rotates CW) -->
        <g transform="rotate(${rollDeg} 100 100)">
          <line x1="100" y1="48" x2="100" y2="152" stroke="#d8891f" stroke-width="1.5" stroke-dasharray="3 3" opacity="0.7"/>
          <circle cx="100" cy="48" r="5.5" fill="#d8891f" stroke="#1a2332" stroke-width="1"/>
          <circle cx="100" cy="152" r="5.5" fill="#d8891f" stroke="#1a2332" stroke-width="1"/>
        </g>

        <!-- Yaw bead on horizontal -->
        <g transform="translate(${yawX} 0)">
          <rect x="94" y="94" width="12" height="12" rx="2" fill="#2a9aaa" stroke="#1a2332" stroke-width="1"
            transform="rotate(45 100 100)"/>
        </g>

        <!-- Pitch bead on vertical -->
        <g transform="translate(0 ${pitchY})">
          <rect x="94" y="94" width="12" height="12" rx="2" fill="#c45c3a" stroke="#1a2332" stroke-width="1"
            transform="rotate(45 100 100)"/>
        </g>
      </svg>
      <ul class="sight-readout">
        <li><span class="dot roll"></span><strong>Roll</strong> ${f.roll}</li>
        <li><span class="dot yaw"></span><strong>Yaw</strong> ${f.yaw}</li>
        <li><span class="dot pitch"></span><strong>Pitch</strong> ${f.pitch}</li>
      </ul>
      <p class="sight-key note">
        Circle ends = roll (CW +) · horizontal bead = yaw (left +) · vertical bead = pitch (up +).
      </p>
    </div>
  `;
}

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = canvas.clientWidth;
  const cssH = canvas.clientHeight;
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function render() {
  if (!technique) return;
  const proj = createProjector(canvas);
  const trail = buildTrail(technique.path, Math.max(progress, 0.001));
  drawStadium(ctx, proj, {
    side: technique.side,
    trail,
  });
  const bey = samplePath(technique.path, progress);
  if (bey) {
    drawBey(ctx, proj, bey.x, bey.z, bey.angle + progress * Math.PI * 8, bey);
  }
}

function reload(keepProgress = false) {
  player.stop();
  document.querySelector('#play').textContent = 'Play path';
  syncPanels();
  progress = keepProgress ? progress : 0;
  resizeCanvas();
  render();
}

document.querySelector('#play').addEventListener('click', () => {
  document.querySelector('#play').textContent = 'Playing…';
  player.play();
});

document.querySelector('#reset').addEventListener('click', () => {
  reload(false);
});

sideEl.addEventListener('change', () => reload(false));
shotEl.addEventListener('change', () => reload(false));

window.addEventListener('resize', () => {
  resizeCanvas();
  render();
});

reload(false);

// Auto-play once so phone users see motion immediately
requestAnimationFrame(() => {
  document.querySelector('#play').textContent = 'Playing…';
  player.play();
});
