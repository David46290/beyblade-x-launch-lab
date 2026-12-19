import './style.css';
import { createProjector, drawStadium, drawBey } from './stadium.js';
import { samplePath, buildTrail, createPlayer } from './animation.js';
import { getLang, otherLang, setLang, t } from './i18n.js';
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
    <div class="top-bar">
      <h1 id="title"></h1>
      <button type="button" class="lang-toggle" id="lang" aria-label="">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/>
          <path d="M3 12h18M12 3c2.6 2.8 3.9 5.8 3.9 9s-1.3 6.2-3.9 9c-2.6-2.8-3.9-5.8-3.9-9S9.4 5.8 12 3z" fill="none" stroke="currentColor" stroke-width="1.8"/>
        </svg>
        <span id="lang-code"></span>
      </button>
    </div>
    <p id="subtitle"></p>
  </header>

  <section class="controls" id="controls" aria-label="">
    <div class="field">
      <span class="field-label" id="side-label"></span>
      <div class="side-toggle" role="group" aria-labelledby="side-label">
        <button type="button" class="side-icon" data-side="B" aria-pressed="true" aria-label="">
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <rect x="4" y="8" width="40" height="32" rx="10" fill="none" stroke="currentColor" stroke-width="2.5"/>
            <path d="M24 8v32" stroke="currentColor" stroke-width="1.5" opacity="0.45"/>
            <rect x="6" y="10" width="16" height="28" rx="8" fill="currentColor" opacity="0.9"/>
            <text x="14" y="28" text-anchor="middle" font-size="12" font-weight="800" fill="#1a2332">B</text>
          </svg>
          <span class="side-name"></span>
        </button>
        <button type="button" class="side-icon" data-side="X" aria-pressed="false" aria-label="">
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <rect x="4" y="8" width="40" height="32" rx="10" fill="none" stroke="currentColor" stroke-width="2.5"/>
            <path d="M24 8v32" stroke="currentColor" stroke-width="1.5" opacity="0.45"/>
            <rect x="26" y="10" width="16" height="28" rx="8" fill="currentColor" opacity="0.9"/>
            <text x="34" y="28" text-anchor="middle" font-size="12" font-weight="800" fill="#1a2332">X</text>
          </svg>
          <span class="side-name"></span>
        </button>
      </div>
    </div>
    <div class="field">
      <label for="shot" id="shot-label"></label>
      <select id="shot"></select>
    </div>
    <div class="actions">
      <button type="button" class="primary" id="play"></button>
      <button type="button" class="ghost" id="reset"></button>
    </div>
  </section>

  <section class="stage-wrap">
    <canvas id="stage" width="900" height="900" aria-label=""></canvas>
    <div class="legend">
      <span><i class="swatch bey"></i> <span id="legend-bey"></span></span>
      <span><i class="swatch rail"></i> <span id="legend-rail"></span></span>
      <span><i class="swatch stall"></i> <span id="legend-stall"></span></span>
      <span id="legend-frame"></span>
    </div>
  </section>

  <section class="panel-grid">
    <article class="card">
      <h2 id="stance-title"></h2>
      <dl class="meta" id="meta"></dl>
      <p class="note" id="aim"></p>
    </article>
    <article class="card">
      <h2><span id="ryp-title"></span> <span class="badge" id="ryp-badge"></span></h2>
      <div class="ryp" id="ryp"></div>
      <p class="coords note" id="frameHelp"></p>
    </article>
  </section>

  <p class="footer-note" id="footer"></p>
`;

const sideButtons = [...document.querySelectorAll('.side-icon')];
const shotEl = document.querySelector('#shot');
const langBtn = document.querySelector('#lang');
let sideId = 'B';
const canvas = document.querySelector('#stage');
const ctx = canvas.getContext('2d');
const metaEl = document.querySelector('#meta');
const aimEl = document.querySelector('#aim');
const rypEl = document.querySelector('#ryp');
const frameHelpEl = document.querySelector('#frameHelp');
const playBtn = document.querySelector('#play');

let progress = 0;
let technique = null;
let playState = 'idle';

const player = createPlayer({
  duration: 3400,
  onFrame(tFrame) {
    progress = tFrame;
    render();
  },
  onDone() {
    playState = 'replay';
    playBtn.textContent = t('replayPath');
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

function fillShotOptions() {
  const selected = shotEl.value || 'dropStall';
  shotEl.replaceChildren();
  for (const item of getTechniqueOptions()) {
    const opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = item.label;
    shotEl.appendChild(opt);
  }
  shotEl.value = selected;
}

function applyStaticCopy() {
  document.documentElement.lang = getLang();
  document.title = t('docTitle');
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', t('docDescription'));

  document.querySelector('#title').textContent = t('title');
  document.querySelector('#subtitle').textContent = t('subtitle');
  document.querySelector('#controls').setAttribute('aria-label', t('controlsLabel'));
  document.querySelector('#side-label').textContent = t('stadiumSide');
  document.querySelector('#shot-label').textContent = t('shotTechnique');
  document.querySelector('#reset').textContent = t('reset');
  canvas.setAttribute('aria-label', t('canvasLabel'));
  document.querySelector('#legend-bey').textContent = t('legendBey');
  document.querySelector('#legend-rail').textContent = t('legendRail');
  document.querySelector('#legend-stall').textContent = t('legendStall');
  document.querySelector('#legend-frame').textContent = t('legendFrame');
  document.querySelector('#stance-title').textContent = t('stanceLanding');
  document.querySelector('#ryp-title').textContent = t('rypTitle');
  document.querySelector('#ryp-badge').textContent = t('rypBadge');
  document.querySelector('#footer').textContent = t('footer');

  langBtn.setAttribute('aria-label', t('langSwitchTo'));
  langBtn.title = t('langSwitchTo');
  document.querySelector('#lang-code').textContent = t('langCode');

  for (const btn of sideButtons) {
    const side = btn.dataset.side;
    btn.querySelector('.side-name').textContent = t(side === 'B' ? 'bSide' : 'xSide');
    btn.setAttribute('aria-label', t(side === 'B' ? 'bSideAria' : 'xSideAria'));
  }

  if (playState === 'playing') playBtn.textContent = t('playing');
  else if (playState === 'replay') playBtn.textContent = t('replayPath');
  else playBtn.textContent = t('playPath');

  fillShotOptions();
}

function syncPanels() {
  technique = current();
  if (!technique) return;

  metaEl.innerHTML = `
    <div>
      <dt>${t('side')}</dt>
      <dd>${t('sideValue', { side: technique.side })}</dd>
    </div>
    <div>
      <dt>${t('technique')}</dt>
      <dd>${technique.label}</dd>
    </div>
    <div>
      <dt>${t('landing')}</dt>
      <dd>${renderLandingBands(landingAxes(technique.side, technique.path), technique.side)}</dd>
    </div>
    <div>
      <dt>${t('stance')}</dt>
      <dd>${technique.stance}</dd>
    </div>
  `;
  aimEl.textContent = technique.aimNote;

  rypEl.innerHTML = renderRypSight(technique.ryp, technique.side);

  const hand = technique.side === 'B' ? t('handB') : t('handX');
  frameHelpEl.innerHTML = `
    ${t('frameOrigin')}<br/>
    <code>+X</code> ${t('axisX')} · <code>+Y</code> ${t('axisY')} · <code>+Z</code> ${t('axisZPos')} · <code>−Z</code> ${t('axisZNeg')}${t('sentenceEnd')}<br/>
    ${hand}${t('sentenceEnd')}<br/>
    ${t('rypSigns')}
  `;
}

function renderLandingBands(axes, shotSide) {
  if (!axes) return '';
  // Shooter view: B side has +Z on the left, X side has +Z on the right.
  const zCols = shotSide === 'B' ? [...LANDING_BANDS].reverse() : LANDING_BANDS;
  const xRows = [...LANDING_BANDS].reverse();
  const zLeft = shotSide === 'B' ? t('stallPosZ') : t('extremeNegZ');
  const zRight = shotSide === 'B' ? t('extremeNegZ') : t('stallPosZ');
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
  const playerLabel = t('player');
  return `
    <div class="land">
      <div class="land-coord">(${axes.x}, ${axes.z})</div>
      <div class="land-grid-wrap">
        <span class="land-axis land-x-pos">${t('opponentRail')}</span>
        <div class="land-z-labels">${zCols.map((z) => `<span>${z}</span>`).join('')}</div>
        <div class="land-x-labels">${xRows.map((x) => `<span>${x}</span>`).join('')}</div>
        <div class="land-grid" role="img" aria-label="${t('landingGridAria', { x: axes.x, z: axes.z })}">
          ${cells}
        </div>
        <span class="land-axis land-x-neg">−X</span>
        <div class="land-player" aria-label="${playerLabel}">
          ${zCols.map((z) => `<span class="${z === 'M' ? 'on' : ''}">${z === 'M' ? playerLabel : ''}</span>`).join('')}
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
function renderRypSight(ryp, shotSide) {
  const clamp = (v, max = 40) => Math.max(-max, Math.min(max, v));
  const roll = clamp(ryp.roll);
  const yaw = clamp(ryp.yaw);
  const pitch = clamp(ryp.pitch);
  const f = formatRyp(ryp, shotSide);
  const bSide = shotSide === 'B';

  // Map ±40° onto reticle travel (px in viewBox units).
  const travel = 34;
  // X: left yaw +. B: right yaw +.
  const yawX = (bSide ? 1 : -1) * ((yaw / 40) * travel);
  const pitchY = -((pitch / 40) * travel); // up = + (nose up)
  // SVG rotate is clockwise-positive. X +roll is CW; B +roll is CCW.
  const rollDeg = bSide ? -roll : roll;
  const yawPlus = 'Y+';
  const yawPlusX = bSide ? 168 : 22;
  const yawMinusX = bSide ? 22 : 168;

  return `
    <div class="sight-wrap">
      <svg class="sight" viewBox="0 0 200 200" role="img" aria-label="${t('sightAria')}">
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
        <text x="100" y="14" text-anchor="middle" class="sight-tag roll-label">${t('rollAxis')}</text>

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
        <li><span class="dot roll"></span><strong>${t('roll')}</strong> ${f.roll}</li>
        <li><span class="dot yaw"></span><strong>${t('yaw')}</strong> ${f.yaw}</li>
        <li><span class="dot pitch"></span><strong>${t('pitch')}</strong> ${f.pitch}</li>
      </ul>
      <p class="sight-key note">${t('sightKey')}</p>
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
    copy: t('canvas'),
  });
  const bey = samplePath(technique.path, progress);
  if (bey) {
    drawBey(ctx, proj, bey.x, bey.z, bey.angle + progress * Math.PI * 8, bey);
  }
}

function playPath() {
  playState = 'playing';
  playBtn.textContent = t('playing');
  player.play();
}

function reload(keepProgress = false, autoplay = false) {
  player.stop();
  playState = 'idle';
  playBtn.textContent = t('playPath');
  syncPanels();
  progress = keepProgress ? progress : 0;
  resizeCanvas();
  render();
  if (autoplay) playPath();
}

function applyLanguage(next) {
  setLang(next);
  applyStaticCopy();
  syncPanels();
  render();
}

langBtn.addEventListener('click', () => {
  applyLanguage(otherLang());
});

playBtn.addEventListener('click', () => {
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

setLang(getLang());
applyStaticCopy();
setSide('B');
reload(false, true);
