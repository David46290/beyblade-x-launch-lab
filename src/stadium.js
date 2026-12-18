/** Draw Xtreme-style stadium in stadium coords: x∈[-1,1], z∈[-1,1]. */

export function createProjector(canvas, padding = 28) {
  const w = Math.max(1, canvas.clientWidth);
  const h = Math.max(1, canvas.clientHeight);
  const size = Math.max(48, Math.min(w, h) - padding * 2);
  const ox = (w - size) / 2;
  const oy = (h - size) / 2;

  // Map a slightly wider world so the shooter marker (+/-1.22) stays on-canvas.
  const world = 1.35;
  return {
    w,
    h,
    size,
    toScreen(x, z) {
      // x: B(-1)→X(+1) maps left→right
      // z: Extreme(-1)→Stall(+1) maps bottom→top
      return {
        sx: ox + ((x + world) / (2 * world)) * size,
        sy: oy + ((world - z) / (2 * world)) * size,
      };
    },
    stadiumRect: { ox, oy, size },
  };
}

export function drawStadium(ctx, proj, { side, landingZone, trail = [] }) {
  const { w, h, toScreen } = proj;

  ctx.clearRect(0, 0, w, h);

  // Atmosphere
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#d7e3f0');
  bg.addColorStop(1, '#b8c8da');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Bowl extent in stadium coords (±1)
  const tl = toScreen(-1, 1);
  const br = toScreen(1, -1);
  const bowlX = tl.sx;
  const bowlY = tl.sy;
  const bowlW = br.sx - tl.sx;
  const bowlH = br.sy - tl.sy;
  const bowlSize = Math.min(bowlW, bowlH);
  const cx = bowlX + bowlW / 2;
  const cy = bowlY + bowlH / 2;

  // Bowl floor
  const floor = ctx.createRadialGradient(
    cx,
    cy + bowlSize * 0.02,
    Math.max(1, bowlSize * 0.08),
    cx,
    cy,
    Math.max(2, bowlSize * 0.55),
  );
  floor.addColorStop(0, '#3d4f63');
  floor.addColorStop(0.55, '#2a3848');
  floor.addColorStop(1, '#1c2633');

  roundRectPath(ctx, bowlX, bowlY, bowlW, bowlH, bowlSize * 0.18);
  ctx.fillStyle = floor;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Inner ring
  ctx.beginPath();
  ctx.ellipse(cx, cy, bowlSize * 0.28, bowlSize * 0.3, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(232,238,246,0.12)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // X-rail (simplified gear ring + X channels)
  drawRail(ctx, proj);

  // Extreme pocket (-Z)
  drawPocket(ctx, toScreen(0, -0.92), bowlSize * 0.11, '#c45c3a', 'EXTREME');

  // Over finishes (approx)
  drawPocket(ctx, toScreen(-0.72, -0.55), bowlSize * 0.07, '#6b7c8f', 'OVER');
  drawPocket(ctx, toScreen(0.72, -0.55), bowlSize * 0.07, '#6b7c8f', 'OVER');

  // Cat ears / stall shelves (+Z)
  drawCatEars(ctx, proj);

  // Side labels (inset from shooter marker)
  label(ctx, toScreen(-0.82, 0.18), 'B', side === 'B');
  label(ctx, toScreen(0.82, 0.18), 'X', side === 'X');
  // Shooter-frame Z flips by side: B +Z→Extreme, X +Z→Stall
  if (side === 'B') {
    label(ctx, toScreen(0, 0.92), '−Z STALL', false, 11);
    label(ctx, toScreen(0, -0.78), '+Z EXT', false, 11);
  } else {
    label(ctx, toScreen(0, 0.92), '+Z STALL', false, 11);
    label(ctx, toScreen(0, -0.78), '−Z EXT', false, 11);
  }

  // Zone bands for selected side
  drawZoneBands(ctx, proj, side, landingZone);

  // Shooter marker
  drawShooter(ctx, proj, side);

  // Trail
  if (trail.length > 1) {
    ctx.beginPath();
    trail.forEach((p, i) => {
      const { sx, sy } = toScreen(p.x, p.z);
      if (i === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    });
    ctx.strokeStyle = 'rgba(240,160,48,0.55)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Ghost dashes on rail segments
    ctx.beginPath();
    let drawing = false;
    trail.forEach((p) => {
      const { sx, sy } = toScreen(p.x, p.z);
      if (p.onRail || p.dash) {
        if (!drawing) {
          ctx.moveTo(sx, sy);
          drawing = true;
        } else ctx.lineTo(sx, sy);
      } else {
        drawing = false;
      }
    });
    ctx.strokeStyle = 'rgba(80,200,220,0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function drawRail(ctx, proj) {
  const { toScreen } = proj;
  const pts = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2 - Math.PI / 2;
    // Slightly oval rail biased toward Extreme channel
    const rx = 0.62 + 0.04 * Math.cos(2 * a);
    const rz = 0.58 + 0.08 * Math.sin(a);
    pts.push(toScreen(Math.cos(a) * rx * 0.85, Math.sin(a) * rz));
  }
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy)));
  ctx.closePath();
  ctx.strokeStyle = 'rgba(90,200,210,0.55)';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(30,40,50,0.65)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // X channels toward Extreme
  ctx.beginPath();
  const a = toScreen(-0.22, -0.15);
  const b = toScreen(0.22, -0.15);
  const c = toScreen(0, -0.72);
  ctx.moveTo(a.sx, a.sy);
  ctx.lineTo(c.sx, c.sy);
  ctx.lineTo(b.sx, b.sy);
  ctx.strokeStyle = 'rgba(90,200,210,0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawCatEars(ctx, proj) {
  const { toScreen } = proj;
  const tl = toScreen(-1, 1);
  const br = toScreen(1, -1);
  const r = Math.min(br.sx - tl.sx, br.sy - tl.sy) * 0.055;
  const left = toScreen(-0.22, 0.82);
  const right = toScreen(0.22, 0.82);
  for (const p of [left, right]) {
    ctx.beginPath();
    ctx.ellipse(p.sx, p.sy, r * 1.1, r * 0.85, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(232,238,246,0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,160,48,0.55)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  const mid = toScreen(0, 0.88);
  ctx.fillStyle = 'rgba(240,160,48,0.85)';
  ctx.font = `600 10px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('CAT EARS', mid.sx, mid.sy - r * 1.6);
}

function drawPocket(ctx, p, r, color, text) {
  ctx.beginPath();
  ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.font = `700 ${Math.max(8, r * 0.45)}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, p.sx, p.sy);
}

function drawZoneBands(ctx, proj, side, landingZone) {
  const { toScreen } = proj;
  const xEdge = side === 'B' ? -0.78 : 0.78;
  const zones =
    side === 'B'
      ? [
          { id: 'Left', z0: 0.35, z1: 0.95 },
          { id: 'Middle', z0: -0.35, z1: 0.35 },
          { id: 'Right', z0: -0.95, z1: -0.35 },
        ]
      : [
          { id: 'Left', z0: -0.95, z1: -0.35 },
          { id: 'Middle', z0: -0.35, z1: 0.35 },
          { id: 'Right', z0: 0.35, z1: 0.95 },
        ];

  for (const z of zones) {
    const a = toScreen(xEdge, z.z1);
    const b = toScreen(xEdge, z.z0);
    const active = z.id === landingZone;
    ctx.beginPath();
    ctx.moveTo(a.sx, a.sy);
    ctx.lineTo(b.sx, b.sy);
    ctx.strokeStyle = active ? 'rgba(240,160,48,0.95)' : 'rgba(255,255,255,0.2)';
    ctx.lineWidth = active ? 5 : 2;
    ctx.lineCap = 'round';
    ctx.stroke();

    const mid = toScreen(xEdge + (side === 'B' ? -0.12 : 0.12), (z.z0 + z.z1) / 2);
    ctx.fillStyle = active ? '#f0a030' : 'rgba(255,255,255,0.45)';
    ctx.font = `${active ? 700 : 500} 10px "Segoe UI", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(z.id[0], mid.sx, mid.sy);
  }
}

function drawShooter(ctx, proj, side) {
  const { toScreen } = proj;
  // Sit outside the bowl so YOU does not collide with B/X side labels.
  const p = toScreen(side === 'B' ? -1.22 : 1.22, 0);
  ctx.beginPath();
  ctx.arc(p.sx, p.sy, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#f0a030';
  ctx.fill();
  ctx.fillStyle = '#1a2332';
  ctx.font = '700 9px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('YOU', p.sx, p.sy);

  // +X arrow toward center
  const tip = toScreen(side === 'B' ? -0.78 : 0.78, 0);
  arrow(ctx, p.sx, p.sy, tip.sx, tip.sy, '#e8eef6');
  // +Z arrow: B → Extreme (down), X → Stall (up)
  const zTip = toScreen(
    side === 'B' ? -1.22 : 1.22,
    side === 'B' ? -0.42 : 0.42,
  );
  arrow(ctx, p.sx, p.sy, zTip.sx, zTip.sy, '#7fd4de');
}

function arrow(ctx, x0, y0, x1, y1, color) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  const ang = Math.atan2(y1 - y0, x1 - x0);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - 7 * Math.cos(ang - 0.4), y1 - 7 * Math.sin(ang - 0.4));
  ctx.lineTo(x1 - 7 * Math.cos(ang + 0.4), y1 - 7 * Math.sin(ang + 0.4));
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function label(ctx, p, text, active, size = 14) {
  ctx.fillStyle = active ? '#f0a030' : 'rgba(255,255,255,0.7)';
  ctx.font = `${active ? 800 : 600} ${size}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, p.sx, p.sy);
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBey(ctx, proj, x, z, angle, flags = {}) {
  const { sx, sy } = proj.toScreen(x, z);
  const r = 11;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);

  if (flags.stall) {
    ctx.beginPath();
    ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(240,160,48,0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  if (flags.dash) {
    ctx.beginPath();
    ctx.moveTo(-18, 0);
    ctx.lineTo(-8, 0);
    ctx.strokeStyle = 'rgba(80,200,220,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = flags.onRail ? '#5ec8d4' : '#f0a030';
  ctx.fill();
  ctx.strokeStyle = '#1a2332';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, -r + 2);
  ctx.lineTo(3, -2);
  ctx.lineTo(0, 0);
  ctx.lineTo(-3, -2);
  ctx.closePath();
  ctx.fillStyle = '#1a2332';
  ctx.fill();
  ctx.restore();
}
