import './style.css';
import { createProjector, drawStadium, drawBey } from './stadium.js';
import { samplePath, buildTrail, createPlayer } from './animation.js';
import {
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
      <span class="field-label" id="side-label">Stadium side</span>
      <div class="side-toggle" role="group" aria-labelledby="side-label">
        <button type="button" class="side-icon" data-side="B" aria-pressed="true" aria-label="B side">
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <rect x="4" y="8" width="40" height="32" rx="10" fill="none" stroke="currentColor" stroke-width="2.5"/>
            <path d="M24 8v32" stroke="currentColor" stroke-width="1.5" opacity="0.45"/>
            <rect x="6" y="10" width="16" height="28" rx="8" fill="currentColor" opacity="0.9"/>
            <text x="14" y="28" text-anchor="middle" font-size="12" font-weight="800" fill="#1a2332">B</text>
          </svg>
          <span>B side</span>
        </button>
        <button type="button" class="side-icon" data-side="X" aria-pressed="false" aria-label="X side">
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <rect x="4" y="8" width="40" height="32" rx="10" fill="none" stroke="currentColor" stroke-width="2.5"/>
            <path d="M24 8v32" stroke="currentColor" stroke-width="1.5" opacity="0.45"/>
            <rect x="26" y="10" width="16" height="28" rx="8" fill="currentColor" opacity="0.9"/>
            <text x="34" y="28" text-anchor="middle" font-size="12" font-weight="800" fill="#1a2332">X</text>
          </svg>
          <span>X side</span>
        </button>
      </div>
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
    RYP sight: roll tilts toward stall when positive, yaw turns toward Extreme when positive, pitch nose-up is +.
    +Z is stall on both sides. X side uses the right-hand rule; B side uses the left-hand rule.
  </p>
`;

const sideButtons = [...document.querySelectorAll('.side-icon')];
const shotEl = document.querySelector('#shot');
let sideId = 'B';
const canvas = document.querySelector('#stage');
const ctx = canvas.getContext('2d');
const metaEl = document.querySelector('#meta');
const aimEl = document.querySelector('#aim');
const rypEl = document.querySelector('#ryp');
const frameHelpEl = document.querySelector('#frameHelp');

for (const t of getTechniqueOptions()) {
  const opt = document.createElement('option');
  opt.value = t.id;
  opt.textContent = t.label;
  shotEl.appendChild(opt);
}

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
  return getTechnique(sideId, shotEl.value);
}

function setSide(next) {
  sideId = next;
  for (const btn of sideButtons) {
    const on = btn.dataset.side === sideId;
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    btn.classList.toggle('on', on);
  }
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
      <dd>${renderLandingBands(landingAxes(technique.side, technique.path), technique.side)}</dd>
    </div>
    <div>
      <dt>Stance</dt>
      <dd>${technique.stance}</dd>
    </div>
  `;
  aimEl.textContent = technique.aimNote;

  rypEl.innerHTML = renderRypSight(technique.ryp, technique.side);

  const hand =
    technique.side === 'B'
      ? 'B side uses the left-hand rule, so +Z (stall) is your left'
      : 'X side uses the right-hand rule, so +Z (stall) is your right';
  frameHelpEl.innerHTML = `
    Origin at shooter on the selected side.<br/>
    <code>+X</code> into center · <code>+Y</code> sky · <code>+Z</code> stall / cat ears · <code>−Z</code> Extreme.<br/>
    ${hand}.<br/>
    Roll + tilts toward stall. Yaw + turns toward Extreme. Pitch + is nose up.
  `;
}

function renderLandingBands(axes, sideId) {
  if (!axes) return '';
  // Shooter view: B side has +Z on the left, X side has +Z on the right.
  const zCols = sideId === 'B' ? [...LANDING_BANDS].reverse() : LANDING_BANDS;
  const xRows = [...LANDING_BANDS].reverse();
  const zLeft = sideId === 'B' ? 'stall / cat ears · +Z' : 'Extreme / over · −Z';
  const zRight = sideId === 'B' ? 'Extreme / over · −Z' : 'stall / cat ears · +Z';
  const cells = xRows
    .map((x) =>
      zCols
        .map((z) => {
          const on = x === axes.x && z === axes.z;
          return `<span class="land-cell${on ? ' on' : ''}" title="(${x}, ${z})">${on ? '●' : ''}</span>`;
        })
        .join(''),
    )
    .join('');
  return `
    <div class="land">
      <div class="land-coord">(${axes.x}, ${axes.z})</div>
      <div class="land-grid-wrap">
        <span class="land-axis land-x-pos">opponent rail · +X</span>
        <div class="land-z-labels">${zCols.map((z) => `<span>${z}</span>`).join('')}</div>
        <div class="land-x-labels">${xRows.map((x) => `<span>${x}</span>`).join('')}</div>
        <div class="land-grid" role="img" aria-label="Landing grid ${axes.x}, ${axes.z}">
          ${cells}
        </div>
        <span class="land-axis land-x-neg">−X</span>
        <div class="land-player" aria-label="Player">
          ${zCols.map((z) => `<span class="${z === 'M' ? 'on' : ''}">${z === 'M' ? 'Player' : ''}</span>`).join('')}
        </div>
        <div class="land-z-ends">
          <span class="land-axis">${zLeft}</span>
          <span class="land-axis">${zRight}</span>
        </div>
      </div>
      <p class="land-hint">X ${axes.x} · ${axes.xHint}<br/>Z ${axes.z} · ${axes.zHint}</p>
    </div>`;
}

/** Reflex-sight RYP. Positive roll tilts toward stall; positive yaw turns toward Extreme. */
function renderRypSight(ryp, sideId) {
  const clamp = (v, max = 40) => Math.max(-max, Math.min(max, v));
  const roll = clamp(ryp.roll);
  const yaw = clamp(ryp.yaw);
  const pitch = clamp(ryp.pitch);
  const f = formatRyp(ryp, sideId);
  const bSide = sideId === 'B';

  // Map ±40° onto reticle travel (px in viewBox units).
  const travel = 34;
  // X: left yaw +. B: right yaw +.
  const yawX = (bSide ? 1 : -1) * ((yaw / 40) * travel);
  const pitchY = -((pitch / 40) * travel); // up = + (nose up)
  // SVG rotate is clockwise-positive. X +roll is CW; B +roll is CCW.
  const rollDeg = bSide ? -roll : roll;
  const yawPlus = bSide ? 'Y+' : 'Y+';
  const yawPlusX = bSide ? 168 : 22;
  const yawMinusX = bSide ? 22 : 168;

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
        <text x="${yawPlusX}" y="96" class="sight-tag">${yawPlus}</text>
        <text x="${yawMinusX}" y="96" class="sight-tag">Y−</text>
        <text x="104" y="24" class="sight-tag">P+</text>
        <text x="104" y="186" class="sight-tag">P−</text>
        <text x="100" y="14" text-anchor="middle" class="sight-tag roll-label">ROLL</text>

        <!-- Roll diameter + endpoints. +roll tilts toward stall. -->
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
        Circle ends = roll (toward stall +) · horizontal bead = yaw (toward Extreme +) · vertical bead = pitch (up +).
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

function playPath() {
  document.querySelector('#play').textContent = 'Playing…';
  player.play();
}

function reload(keepProgress = false, autoplay = false) {
  player.stop();
  document.querySelector('#play').textContent = 'Play path';
  syncPanels();
  progress = keepProgress ? progress : 0;
  resizeCanvas();
  render();
  if (autoplay) playPath();
}

document.querySelector('#play').addEventListener('click', () => {
  playPath();
});

document.querySelector('#reset').addEventListener('click', () => {
  reload(false);
});

for (const btn of sideButtons) {
  btn.addEventListener('click', () => {
    if (btn.dataset.side === sideId) return;
    setSide(btn.dataset.side);
    reload(false, true);
  });
}
shotEl.addEventListener('change', () => reload(false, true));

window.addEventListener('resize', () => {
  resizeCanvas();
  render();
});

setSide('B');
reload(false, true);
