import './style.css';
import { createProjector, drawStadium, drawBey } from './stadium.js';
import { samplePath, buildTrail, createPlayer } from './animation.js';
import {
  SIDES,
  getTechniqueOptions,
  getTechnique,
  formatRyp,
  zoneHint,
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
      <h2>Launcher RYP <span class="badge">shooter frame</span></h2>
      <div class="ryp" id="ryp"></div>
      <p class="coords note" id="frameHelp"></p>
    </article>
  </section>

  <p class="footer-note">
    Paths are stylized teaching models for Xtreme Stadium geometry — not physics sims.
    RYP uses the right-hand rule: roll + tips toward +Z (right), yaw + turns toward −Z (left), pitch nose-up +.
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
      <dt>Landing zone</dt>
      <dd>${technique.landingZone}
        <span style="color:var(--muted)"> — ${zoneHint(technique.side, technique.landingZone)}</span>
      </dd>
    </div>
    <div>
      <dt>Stance</dt>
      <dd>${technique.stance}</dd>
    </div>
  `;
  aimEl.textContent = technique.aimNote;

  const f = formatRyp(technique.ryp);
  rypEl.innerHTML = ['roll', 'yaw', 'pitch']
    .map((axis) => {
      const v = technique.ryp[axis];
      const pct = Math.max(-40, Math.min(40, v));
      const width = Math.abs(pct) * 1.15;
      const left = pct >= 0 ? 50 : 50 - width;
      return `
        <div class="ryp-row">
          <strong>${axis}</strong>
          <div>
            <div class="bar" title="${f[axis]}">
              <i></i>
              <b style="left:${left}%;width:${width}%"></b>
            </div>
            <div class="note" style="margin:4px 0 0">${f[axis]}</div>
          </div>
        </div>`;
    })
    .join('');

  const zMeaning =
    technique.side === 'B'
      ? '<code>+Z</code> Extreme (your right) · <code>−Z</code> stall (your left)'
      : '<code>+Z</code> stall (your right) · <code>−Z</code> Extreme (your left)';
  frameHelpEl.innerHTML = `
    Origin at shooter on the selected side.<br/>
    <code>+X</code> into center · <code>+Y</code> sky · ${zMeaning}.<br/>
    RYP positives follow the right-hand rule about those axes.
    Left/Middle/Right landing bands are from your view on the side edge.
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
    landingZone: technique.landingZone,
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
