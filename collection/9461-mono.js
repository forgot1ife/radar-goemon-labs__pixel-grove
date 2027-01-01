window.pixelBatch("9461-mono",[
function(){
const mon_mud_slime_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const layer = new Uint8Array(N);
  const bodyMask = new Uint8Array(N);
  const active = [];

  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function put(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) layer[iy * S + ix] = c;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    const x0 = Math.floor(cx - r), x1 = Math.ceil(cx + r);
    const y0 = Math.floor(cy - r), y1 = Math.ceil(cy + r);
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) put(x, y, typeof c === 'function' ? c(x, y, dx, dy) : c);
      }
    }
  }
  function strokeCurve(pts, c, rad) {
    for (let i = 1; i < pts.length; i++) {
      const x0 = pts[i - 1][0], y0 = pts[i - 1][1];
      const x1 = pts[i][0], y1 = pts[i][1];
      const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        if (rad <= 0.6) put(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
        else disc(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, rad, c);
      }
    }
  }

  const ring2 = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.6) ring2.push([dx, dy]);
    }
  }

  function drawBubble(cx, cy, r) {
    if (r < 2) return;
    disc(cx, cy, r + 2.3, 1);
    disc(cx, cy, r, (x, y, dx, dy) => {
      const nx = dx / r, ny = dy / r;
      if (nx < -0.05 && ny < -0.05 && nx * nx + ny * ny < 0.56) return 2;
      if (ny > 0.45 && Math.abs(nx) < 0.5) return 2;
      return bayer(x, y) < clamp(0.64 + nx * 0.25 + ny * 0.25, 0.15, 0.90) ? 1 : 2;
    });
    if (r >= 4.5) disc(cx - r * 0.35, cy - r * 0.36, Math.max(1.2, r * 0.22), 2);
  }

  function drawPopRing(cx, cy, prog) {
    const rad = 3 + prog * 9;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + prog * 0.3;
      const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
      disc(px, py, prog < 0.55 ? 2.1 : 1.4, 1);
      if (prog < 0.45) put(px, py, 2);
    }
  }

  function drawSleepyEye(cx, cy, side, droop) {
    for (let y = Math.floor(cy - 8); y <= Math.ceil(cy + 10); y++) {
      const ny = (y - cy) / 7.5;
      for (let x = Math.floor(cx - 12); x <= Math.ceil(cx + 12); x++) {
        const nx = (x - cx) / 10.5;
        if (nx * nx + ny * ny > 1) continue;
        if (ny < -0.10 + droop * 0.16 + nx * side * 0.18) { put(x, y, 1); continue; }
        if (Math.hypot(nx - side * 0.08, ny - 0.28) < 0.44) { put(x, y, 1); continue; }
        put(x, y, 2);
      }
    }
    const brow = [];
    for (let t = -1; t <= 1.01; t += 0.25) {
      brow.push([cx + t * 11, cy - 1.2 + droop * 1.4 + t * side * 1.8 + t * t * 1.4]);
    }
    strokeCurve(brow, 1, 1.8);
    put(cx - 2, cy + 2, 2); put(cx - 1, cy + 2, 2);
    strokeCurve([[cx - 7, cy + 9], [cx, cy + 10.5], [cx + 7, cy + 9]], 1, 0.5);
  }

  // Fast stamp helper for organic lumpy slime silhouette (no expensive per-pixel division loop!)
  function stampDisc(cx, cy, rx, ry) {
    const x0 = Math.max(14, Math.floor(cx - rx)), x1 = Math.min(142, Math.ceil(cx + rx));
    const y0 = Math.max(20, Math.floor(cy - ry)), y1 = Math.min(134, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry, row = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1) {
          const i = row + x;
          if (!bodyMask[i]) { bodyMask[i] = 1; active.push(i); }
        }
      }
    }
  }

  function render(f) {
    layer.fill(0);
    bodyMask.fill(0);
    active.length = 0;

    const ph = (f / 48) * Math.PI * 2;
    const sq = Math.sin(ph) * 0.045;
    const sx = 1 + sq, sy = 1 - sq * 1.1;
    const cx = 78, baseY = 122;
    const wob1 = Math.sin(ph) * 2.5;
    const wob2 = Math.cos(ph) * 2.2;

    // Fast organic stacked mud-slime dome + oozing puddle skirt
    stampDisc(cx, baseY - 26 * sy, 46 * sx, 34 * sy);
    stampDisc(cx - 28 * sx, baseY - 12 * sy, 26 * sx, 20 * sy);
    stampDisc(cx + 28 * sx, baseY - 11 * sy, 26 * sx, 20 * sy);
    stampDisc(cx - 1 + wob1 * 0.5, baseY - 54 * sy, 33 * sx, 29 * sy);
    stampDisc(cx - 19 + wob2 * 0.3, baseY - 65 * sy, 16, 15 * sy);
    stampDisc(cx + 17 - wob1 * 0.3, baseY - 66 * sy, 17, 16 * sy);
    stampDisc(cx + 2 + wob1 * 0.6, baseY - 76 * sy, 19, 13 * sy);
    stampDisc(cx - 42 * sx, baseY + 1, 16 * sx, 9);
    stampDisc(cx + 42 * sx, baseY + 2, 16 * sx, 9);
    stampDisc(cx - 18 * sx, baseY + 4, 24 * sx, 8);
    stampDisc(cx + 18 * sx, baseY + 3, 24 * sx, 8);

    // Boundary-only ink outline stamping
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (bodyMask[i - 1] && bodyMask[i + 1] && bodyMask[i - S] && bodyMask[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let j = 0; j < ring2.length; j++) {
        const nx = x + ring2[j][0], ny = y + ring2[j][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !bodyMask[ny * S + nx]) {
          layer[ny * S + nx] = 1;
        }
      }
    }

    // Sculpted viscous mud fill
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      const x = i % S, y = (i / S) | 0;
      const nx = (x - cx) / 52, ny = (y - (baseY - 42)) / 52;
      let shade = 0.42 + nx * 0.28 + ny * 0.24 + (hash(x >> 1, y >> 1) - 0.5) * 0.09;
      if (y > baseY - 6) shade += (y - (baseY - 6)) * 0.032;
      if (y > 92 && y < 119 && (((x - cx + 100) % 14) < 2)) shade += 0.14;
      if (shade > 0.58 && (((x + y * 2) % 8) + 8) % 8 === 0) { layer[i] = 1; continue; }
      layer[i] = bayer(x, y) < clamp(shade, 0.08, 0.94) ? 1 : 2;
    }

    // Curved white glossy mud highlights
    strokeCurve([[48, 66 - wob2 * 0.4], [52, 54 - wob2 * 0.4], [62, 46 - wob1 * 0.4], [74, 42 - wob1 * 0.4]], 2, 2.3);
    strokeCurve([[36, 98], [38, 88], [43, 81]], 2, 1.8);
    strokeCurve([[90, 48 - wob1 * 0.4], [97, 52 - wob1 * 0.4]], 2, 1.6);
    strokeCurve([[106, 86], [111, 95]], 2, 1.4);

    // Viscous mud drip tongues hanging from crown
    for (const [dx, dy, len] of [[-26, 61, 12], [-5, 48, 9], [22, 58, 11], [35, 84, 10]]) {
      const lx = cx + dx, ly = dy + Math.round(Math.sin(ph + dx) * 1.4);
      strokeCurve([[lx, ly], [lx + 1, ly + len]], 1, 1.8);
      strokeCurve([[lx, ly], [lx, ly + len - 3]], 2, 0.9);
    }

    // Mud blisters clinging to crown
    const bs = Math.round(Math.sin(ph) * 2.2);
    drawBubble(cx + 22, 42 + bs, 8.2 + Math.sin(ph) * 0.6);
    drawBubble(cx - 21, 38 - bs * 0.6, 6.2 + Math.cos(ph) * 0.5);

    // Sleepy mud slime face
    const ey = 85 - Math.round(sq * 18);
    drawSleepyEye(cx - 17, ey, -1, Math.max(0, Math.sin(ph)));
    drawSleepyEye(cx + 17, ey + 1, 1, Math.max(0, Math.sin(ph)));

    const my = 101 - Math.round(sq * 15);
    const mouthPts = [];
    for (let dx = -10; dx <= 10; dx += 2) {
      mouthPts.push([cx + dx, my + Math.sin(dx * 0.5 + ph * 0.4) * 1.6 + Math.abs(dx) * 0.1]);
    }
    strokeCurve(mouthPts, 1, 1.4);
    const dripLen = 4 + Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 4);
    strokeCurve([[cx - 4, my + 2], [cx - 4, my + 2 + dripLen]], 1, 1.2);
    strokeCurve([[cx - 4, my + 2], [cx - 4, my + dripLen]], 2, 0.5);

    const bSpecs = [
      [42, 48, 0, 18, 6.4],
      [111, 64, 16, 18, 7.0],
      [30, 110, 30, 16, 5.2],
      [124, 106, 8, 18, 5.0]
    ];
    for (const [bx, by, lag, dur, maxR] of bSpecs) {
      const t = (f - lag + 48) % 48;
      if (t < dur) {
        const p = t / dur;
        if (p < 0.72) drawBubble(bx, by - p * 11, maxR * Math.sin((p / 0.72) * Math.PI * 0.5));
        else drawPopRing(bx, by - 8, (p - 0.72) / 0.28);
      }
    }

    disc(22, 128, 3.0, 1); put(21, 127, 2);
    disc(133, 127, 2.8, 1); put(132, 126, 2);

    for (let i = 0; i < N; i++) {
      const v = layer[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 48) + 48) % 48);
  };
})();
return mon_mud_slime_mono;
},
function(){
const mon_armor_ghost_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const ringCache = {};

  function getRing(lw) {
    const key = Math.round(lw * 10);
    if (ringCache[key]) return ringCache[key];
    const r = [];
    const rad = Math.ceil(lw);
    const r2 = lw * lw + 0.2;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dy * dy <= r2) r.push([dx, dy]);
      }
    }
    return (ringCache[key] = r);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }
  function shape(pts, shadeFn, lw) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(5, Math.floor(x0)); y0 = Math.max(5, Math.floor(y0));
    x1 = Math.min(S - 6, Math.ceil(x1)); y1 = Math.min(S - 6, Math.ceil(y1));
    const idxs = [], vals = [];
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const i = row + x;
        msk[i] = 1;
        idxs.push(i);
        vals.push(shadeFn(x, y, x0, y0, x1, y1));
      }
    }
    if (lw > 0) {
      const ring = getRing(lw);
      for (let k = 0; k < idxs.length; k++) {
        const i = idxs[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let r = 0; r < ring.length; r++) {
          const nx = x + ring[r][0], ny = y + ring[r][1];
          if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
            buf[ny * S + nx] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idxs.length; k++) {
      buf[idxs[k]] = vals[k];
      msk[idxs[k]] = 0;
    }
  }
  function ellShape(cx, cy, rx, ry, shadeFn, lw) {
    const x0 = Math.max(5, Math.floor(cx - rx)), x1 = Math.min(S - 6, Math.ceil(cx + rx));
    const y0 = Math.max(5, Math.floor(cy - ry)), y1 = Math.min(S - 6, Math.ceil(cy + ry));
    const idxs = [], vals = [];
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry, row = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny > 1) continue;
        const i = row + x;
        msk[i] = 1;
        idxs.push(i);
        vals.push(shadeFn(x, y, x0, y0, x1, y1));
      }
    }
    if (lw > 0) {
      const ring = getRing(lw);
      for (let k = 0; k < idxs.length; k++) {
        const i = idxs[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let r = 0; r < ring.length; r++) {
          const nx = x + ring[r][0], ny = y + ring[r][1];
          if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
            buf[ny * S + nx] = 1;
          }
        }
      }
    }
    for (let k = 0; k < idxs.length; k++) {
      buf[idxs[k]] = vals[k];
      msk[idxs[k]] = 0;
    }
  }
  function steelTone(x, y, x0, y0, x1, y1) {
    const u = (x - x0) / Math.max(1, x1 - x0);
    const v = (y - y0) / Math.max(1, y1 - y0);
    // Bright polished steel plate bevels with crisp dark engraved shadow
    let d = 0.14 + u * 0.44 + v * 0.22;
    if (u > 0.10 && u < 0.32 && v > 0.08 && v < 0.78) return 2;
    if (u > 0.78) d += 0.24;
    if ((((x - y) % 9) + 9) % 9 === 0 && d > 0.46) return 1;
    return bayer(x, y) < clamp(d, 0.03, 0.90) ? 1 : 2;
  }
  function spiritFlame(cx, cy, rx, ry, phase, dir) {
    const pts = [];
    const n = 14;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const y = cy + ry - t * ry * 2;
      const w = rx * Math.sin(t * Math.PI) * (1 - t * 0.28);
      const sway = Math.sin(t * 4.4 - phase) * (4 + t * 5) * dir;
      pts.push([cx + sway - w, y]);
    }
    for (let i = n; i >= 0; i--) {
      const t = i / n;
      const y = cy + ry - t * ry * 2;
      const w = rx * Math.sin(t * Math.PI) * (1 - t * 0.28);
      const sway = Math.sin(t * 4.4 - phase) * (4 + t * 5) * dir;
      pts.push([cx + sway + w, y]);
    }
    shape(pts, (x, y) => {
      const dy = (y - (cy - ry)) / (ry * 2);
      const d = Math.abs(x - cx) / Math.max(1, rx);
      if (dy > 0.36 && d < 0.50) return 2;
      return bayer(x, y) < 0.76 - dy * 0.28 ? 1 : 2;
    }, 1.8);
  }
  function rivet(x, y) {
    ellShape(x, y, 2.1, 2.1, () => 2, 1.2);
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) {
      plot(cx + i, cy, 2); plot(cx, cy + i, 2);
    }
  }

  function render(f) {
    buf.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 4);
    const swBob = Math.round(Math.sin(ph - 0.7) * 5);
    const armLBob = Math.round(Math.sin(ph + 0.6) * 3);
    const hy = bob;

    // Swirling ectoplasm spectral aura behind shoulders and below hollow waist
    spiritFlame(29, 60 + bob, 11, 25, ph, -1);
    spiritFlame(102, 54 + bob, 10, 22, ph + 1.2, 1);
    for (let i = -2; i <= 2; i++) {
      spiritFlame(71 + i * 12, 123 + Math.round(Math.sin(ph + i) * 2), 9, 17 - Math.abs(i) * 2, ph + i * 0.9, i < 0 ? -1 : 1);
    }

    // Floating ethereal soul orbs
    const orb1Y = 54 + Math.round(Math.sin(ph * 2) * 5);
    ellShape(21, orb1Y, 6, 6, (x, y) => Math.hypot(x - 20, y - orb1Y + 1) < 2.8 ? 2 : (bayer(x, y) < 0.70 ? 1 : 2), 1.7);
    const orb2Y = 104 + Math.round(Math.cos(ph * 2) * 5);
    ellShape(102, orb2Y, 4.8, 4.8, (x, y) => Math.hypot(x - 101, y - orb2Y + 1) < 2.2 ? 2 : (bayer(x, y) < 0.72 ? 1 : 2), 1.6);

    // Left arm & gauntlet
    ellShape(35, 84 + armLBob, 10, 11, steelTone, 2.2);
    shape([[26, 91 + armLBob], [43, 91 + armLBob], [45, 105 + armLBob], [29, 106 + armLBob]], steelTone, 2.2);
    for (let i = 0; i < 3; i++) {
      shape([[30 + i * 5, 102 + armLBob], [34 + i * 5, 102 + armLBob], [34 + i * 5, 108 + armLBob], [30 + i * 5, 108 + armLBob]], () => 2, 1.3);
    }

    // Hollow tassets skirt
    shape([
      [44, 96 + hy], [98, 96 + hy], [105, 119 + hy], [92, 116 + hy],
      [79, 121 + hy], [71, 115 + hy], [60, 121 + hy], [47, 115 + hy], [37, 118 + hy]
    ], (x, y, x0, y0, x1, y1) => {
      if (y > 110 + hy && ((x > 49 && x < 58) || (x > 84 && x < 92))) return 1;
      return steelTone(x, y, x0, y0, x1, y1);
    }, 2.4);
    shape([[62, 95 + hy], [80, 95 + hy], [79, 118 + hy], [71, 122 + hy], [63, 118 + hy]], steelTone, 1.9);
    for (let py = 103; py <= 111; py += 6) {
      for (let x = 44; x <= 98; x++) plot(x, py + hy, 1);
    }

    // Belt + gold-toned buckle
    shape([[45, 90 + hy], [97, 90 + hy], [98, 97 + hy], [44, 97 + hy]], (x, y) => bayer(x, y) < 0.72 ? 1 : 2, 1.9);
    shape([[65, 88 + hy], [77, 88 + hy], [77, 98 + hy], [65, 98 + hy]], (x, y) => (x > 68 && x < 74 && y > 91 + hy && y < 95 + hy) ? 1 : 2, 1.7);

    // Polished steel breastplate with embossed cross
    shape([[42, 60 + hy], [100, 60 + hy], [96, 91 + hy], [46, 91 + hy]], (x, y, x0, y0, x1, y1) => {
      if (Math.abs(x - 71) < 2.3) return 2;
      if (y > 70 + hy && y < 74 + hy && Math.abs(x - 71) < 12) return 2;
      if (Math.abs(x - 71) < 3.6 || (y > 69 + hy && y < 75 + hy && Math.abs(x - 71) < 13.5)) return 1;
      return steelTone(x, y, x0, y0, x1, y1);
    }, 2.5);
    for (let x = 48; x <= 94; x++) {
      plot(x, 78 + hy, 1);
      plot(x, 79 + hy, bayer(x, 79) < 0.5 ? 1 : 2);
    }

    // Layered shoulder pauldrons
    ellShape(39, 66 + hy, 17, 13, steelTone, 2.5);
    ellShape(103, 66 + hy, 17, 13, steelTone, 2.5);
    for (const [sx, dir] of [[39, -1], [103, 1]]) {
      for (let a = -0.8; a <= 0.8; a += 0.1) {
        plot(sx + dir * 10 + Math.sin(a) * 5, 67 + hy + Math.cos(a) * 9, 1);
      }
      rivet(sx + dir * 8, 60 + hy);
      rivet(sx - dir * 2, 72 + hy);
    }

    // Right arm & upright spectral broadsword
    ellShape(113, 89 + swBob, 9, 9, steelTone, 2.1);
    ellShape(126, 108 + swBob, 5, 5, () => 2, 1.9);
    shape([[123, 89 + swBob], [129, 89 + swBob], [129, 104 + swBob], [123, 104 + swBob]], (x, y) => ((y - swBob) % 4 < 2) ? 1 : 2, 1.7);
    shape([[111, 84 + swBob], [141, 84 + swBob], [142, 90 + swBob], [110, 90 + swBob]], steelTone, 2.1);
    shape([[120, 84 + swBob], [126, 18 + swBob], [132, 84 + swBob]], (x, y) => {
      const scan = 18 + ((f * 2.2) % 68);
      if (Math.abs((y - swBob) - scan) < 6) return 2;
      if (x < 126) return 2;
      return bayer(x, y) < 0.56 ? 1 : 2;
    }, 2.3);
    for (let y = 26; y <= 82; y++) plot(126, y + swBob, 1);
    shape([[117, 89 + swBob], [133, 89 + swBob], [133, 99 + swBob], [117, 99 + swBob]], steelTone, 1.9);

    // Helmet + crest spike
    shape([[51, 55 + hy], [91, 55 + hy], [96, 62 + hy], [46, 62 + hy]], steelTone, 2.1);
    shape([[67, 17 + hy], [75, 17 + hy], [78, 26 + hy], [64, 26 + hy]], steelTone, 1.9);
    shape([
      [53, 30 + hy], [61, 22 + hy], [81, 22 + hy], [89, 30 + hy],
      [91, 55 + hy], [71, 61 + hy], [51, 55 + hy]
    ], steelTone, 2.6);
    for (let y = 32; y <= 55; y++) {
      plot(56, y + hy, 1);
      plot(86, y + hy, 1);
    }
    shape([[55, 36 + hy], [87, 36 + hy], [87, 45 + hy], [55, 45 + hy]], () => 1, 0);
    for (let y = 36; y <= 54; y++) plot(71, y + hy, 2);
    for (let x = 60; x <= 82; x += 4) {
      if (x === 72) continue;
      for (let y = 49; y <= 54; y++) plot(x, y + hy, 1);
    }
    rivet(58, 32 + hy);
    rivet(84, 32 + hy);
    rivet(71, 27 + hy);

    // Glowing spectral eyes flaring inside hollow visor
    const blink = (f >= 21 && f <= 23) || (f >= 45 && f <= 46);
    if (!blink) {
      const pulse = 0.78 + 0.25 * Math.sin(ph * 2);
      ellShape(63, 40 + hy, 4.1 * pulse, 2.8, () => 2, 0);
      ellShape(79, 40 + hy, 4.1 * pulse, 2.8, () => 2, 0);
      // Tiny horizontal light flare
      for (let dx = -5; dx <= 5; dx++) {
        plot(63 + dx, 40 + hy, 2);
        plot(79 + dx, 40 + hy, 2);
      }
    } else {
      for (let dx = -3; dx <= 3; dx++) {
        plot(63 + dx, 40 + hy, 2);
        plot(79 + dx, 40 + hy, 2);
      }
    }

    const sp = f % 24;
    if (sp < 8) sparkle(126, 22 + swBob, Math.round(5 * Math.sin((sp / 8) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 48) + 48) % 48);
  };
})();
return mon_armor_ghost_mono;
},
function(){
const mon_mini_yeti_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const stamped = [];
  const ringCache = {};

  function getRing(lw) {
    const key = Math.round(lw * 10);
    if (ringCache[key]) return ringCache[key];
    const r = [];
    const rad = Math.ceil(lw), r2 = lw * lw + 0.25;
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        if (dx * dx + dy * dy <= r2) r.push([dx, dy]);
      }
    }
    return (ringCache[key] = r);
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function discMask(cx, cy, r) {
    const r2 = r * r;
    const x0 = Math.max(5, Math.floor(cx - r)), x1 = Math.min(S - 6, Math.ceil(cx + r));
    const y0 = Math.max(5, Math.floor(cy - r)), y1 = Math.min(S - 6, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) {
      const dy = y - cy, row = y * S;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        if (dx * dx + dy * dy <= r2) {
          const i = row + x;
          if (!msk[i]) { msk[i] = 1; stamped.push(i); }
        }
      }
    }
  }
  function commitMask(shadeFn, thick) {
    if (thick > 0) {
      const ring = getRing(thick);
      for (let k = 0; k < stamped.length; k++) {
        const i = stamped[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let r = 0; r < ring.length; r++) {
          const nx = x + ring[r][0], ny = y + ring[r][1];
          if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
            buf[ny * S + nx] = 1;
          }
        }
      }
    }
    for (let k = 0; k < stamped.length; k++) {
      const i = stamped[k];
      const x = i % S, y = (i / S) | 0;
      buf[i] = shadeFn(x, y);
      msk[i] = 0;
    }
    stamped.length = 0;
  }
  function fillEll(cx, cy, rx, ry, fn, lw) {
    const x0 = Math.max(5, Math.floor(cx - rx)), x1 = Math.min(S - 6, Math.ceil(cx + rx));
    const y0 = Math.max(5, Math.floor(cy - ry)), y1 = Math.min(S - 6, Math.ceil(cy + ry));
    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry, row = y * S;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        if (nx * nx + ny * ny <= 1) {
          const i = row + x;
          msk[i] = 1;
          stamped.push(i);
        }
      }
    }
    commitMask(fn, lw);
  }
  function tuftArc(cx, cy, rx, ry) {
    for (let a = 0.28; a <= 2.86; a += 0.14) {
      plot(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, 1);
    }
  }
  function drawHorn(bx, by, dir) {
    for (let t = 0; t <= 1; t += 0.05) {
      discMask(bx + dir * (t * 17 - t * t * 3), by - t * 18, 6.0 * (1 - t * 0.72));
    }
    commitMask((x, y) => {
      const rib = ((y + Math.round(x * 0.4 * dir)) % 5 + 5) % 5 === 0;
      if (rib && y > by - 14) return 1;
      if (y > by - 8 && (x - bx) * dir > 2) return bayer(x, y) < 0.62 ? 1 : 2;
      return bayer(x, y) < 0.12 ? 1 : 2;
    }, 2.2);
  }
  function furShade(cx, cy, rMax) {
    return (x, y) => {
      const nx = (x - cx) / rMax;
      const ny = (y - cy) / rMax;
      let d = 0.01 + Math.max(0, ny * 0.22 + nx * 0.12);
      if (ny > 0.56) d += (ny - 0.56) * 0.42;
      return bayer(x, y) < clamp(d, 0.0, 0.40) ? 1 : 2;
    };
  }
  function drawBreathPuff(x, y, r) {
    if (r < 2) return;
    discMask(x, y, r);
    discMask(x + r * 0.7, y - r * 0.2, r * 0.72);
    discMask(x + r * 0.4, y + r * 0.35, r * 0.55);
    commitMask((px, py) => (py > y + r * 0.25 && bayer(px, py) < 0.26) ? 1 : 2, 1.8);
  }

  function render(f) {
    buf.fill(0);
    const ph = (f / 36) * Math.PI * 2;
    const bounce = Math.round(Math.abs(Math.sin(ph)) * -5);
    const armLift = Math.round(Math.sin(ph) * 15);
    const cx = 74;

    // Cute chunky blue-tinted yeti feet
    fillEll(cx - 20, 126 + Math.round(bounce * 0.3), 13.5, 9.5, (x, y) => {
      if (y > 128) return bayer(x, y) < 0.62 ? 1 : 2;
      return bayer(x, y) < 0.24 ? 1 : 2;
    }, 2.4);
    fillEll(cx + 20, 126 + Math.round(bounce * 0.3), 13.5, 9.5, (x, y) => {
      if (y > 128) return bayer(x, y) < 0.62 ? 1 : 2;
      return bayer(x, y) < 0.24 ? 1 : 2;
    }, 2.4);

    // Ribbed curved horns
    drawHorn(cx - 22, 37 + bounce, -1);
    drawHorn(cx + 22, 37 + bounce, 1);

    // Energetic fluffy bouncing arms extending clearly outward
    const drawArm = (side, lift) => {
      const ax = cx + side * 51;
      const ay = 75 + bounce - lift;
      discMask(cx + side * 38, 80 + bounce - lift * 0.4, 14);
      discMask(ax, ay, 13.5);
      discMask(ax + side * 4, ay - 6, 9);
      discMask(ax + side * 3, ay + 6, 9);
      commitMask(furShade(ax, ay, 25), 2.5);
      fillEll(ax + side * 5, ay - 1, 7, 7.5, (x, y) => bayer(x, y) < 0.28 ? 1 : 2, 2.0);
    };
    drawArm(-1, armLift);
    drawArm(1, armLift);

    // Huge snowy white cloud-like fur body
    const tufts = [
      [cx, 78, 41],
      [cx - 26, 72, 23], [cx + 26, 72, 23],
      [cx - 31, 93, 21], [cx + 31, 93, 21],
      [cx - 19, 108, 20], [cx + 19, 108, 20],
      [cx, 110, 22],
      [cx - 21, 48, 21], [cx + 21, 48, 21],
      [cx, 41, 23], [cx - 8, 28, 12], [cx + 8, 29, 11]
    ];
    for (const [tx, ty, tr] of tufts) discMask(tx, ty + bounce, tr);
    commitMask(furShade(cx, 72 + bounce, 56), 2.7);

    // Delicate hand-engraved U-shaped fur tufts (clean woodcut texture, NO polka dots!)
    const uTufts = [
      [cx - 22, 86, 6, 3.5], [cx - 10, 90, 6.5, 4], [cx + 2, 91, 6.5, 4],
      [cx + 14, 89, 6.5, 4], [cx + 25, 85, 5.5, 3.2],
      [cx - 16, 102, 5.5, 3], [cx - 2, 104, 6, 3.5], [cx + 13, 102, 5.5, 3],
      [cx - 8, 116, 5.5, 3], [cx + 7, 116, 5.5, 3]
    ];
    for (const [ux, uy, rx, ry] of uTufts) tuftArc(ux, uy + bounce, rx, ry);

    // Adorable pale-blue face oval framed cleanly by fur ruff
    fillEll(cx, 62 + bounce, 22, 16.5, (x, y) => {
      const nx = (x - cx) / 22, ny = (y - (62 + bounce)) / 16.5;
      if (Math.hypot(nx + 0.56, ny - 0.30) < 0.25 || Math.hypot(nx - 0.56, ny - 0.30) < 0.25) {
        return bayer(x, y) < 0.50 ? 1 : 2;
      }
      return bayer(x, y) < 0.22 + Math.max(0, ny) * 0.12 ? 1 : 2;
    }, 2.4);

    // Soft scalloped fur bangs along top forehead
    for (const [bx, by, br] of [[cx - 12, 46, 6.5], [cx, 44, 7.2], [cx + 12, 46, 6.5]]) {
      discMask(bx, by + bounce, br);
    }
    commitMask(() => 2, 1.8);

    // Bright shiny eyes with white catchlights
    for (const sx of [-9, 9]) {
      const ex = cx + sx, ey = 61 + bounce;
      fillEll(ex, ey, 4.0, 4.8, () => 1, 0);
      plot(ex - 1, ey - 2, 2); plot(ex, ey - 2, 2); plot(ex - 1, ey - 1, 2);
      plot(ex + 1, ey + 2, 2);
    }

    // Happy little blowing mouth
    const blowP = (f % 36) / 36;
    const mOpen = blowP < 0.65 ? 1 : 0.45;
    fillEll(cx + 1, 70 + bounce, 3.2 * mOpen + 1, 2.7 * mOpen + 1, () => 1, 0);
    plot(cx + 1, 71 + bounce, 2);

    // Fluffy cold breath puffs drifting cleanly out to right-upward
    const p1 = ((f + 8) % 36) / 36;
    drawBreathPuff(cx + 22 + p1 * 34, 65 + bounce - p1 * 18, Math.sin(p1 * Math.PI) * 9.5);
    const p2 = ((f + 24) % 36) / 36;
    drawBreathPuff(cx + 16 + p2 * 26, 66 + bounce - p2 * 10, Math.sin(p2 * Math.PI) * 6.5);

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 36) + 36) % 36);
  };
})();
return mon_mini_yeti_mono;
},
function(){
const mon_star_slime_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.8) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, c);
      }
    }
  }
  function star4(cx, cy, r, halo) {
    if (r < 1) return;
    if (halo) {
      for (let i = -r - 1; i <= r + 1; i++) {
        plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
        plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
      }
      plot(cx - r - 1, cy, 1); plot(cx + r + 1, cy, 1);
      plot(cx, cy - r - 1, 1); plot(cx, cy + r + 1, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
    if (r >= 3) {
      plot(cx - 1, cy - 1, 2); plot(cx + 1, cy - 1, 2);
      plot(cx - 1, cy + 1, 2); plot(cx + 1, cy + 1, 2);
    }
  }

  const innerStars = [
    [-23, -12, 0, 6], [20, -18, 10, 5], [0, -34, 22, 6],
    [-35, 8, 32, 5], [34, 6, 14, 5], [13, 18, 38, 4],
    [-16, 21, 6, 4], [25, -4, 26, 4], [-9, -5, 18, 5],
    [0, -2, 42, 7], [-30, -2, 4, 3], [7, -19, 30, 4]
  ];
  const outerStars = [
    [23, 46, 0, 6], [131, 36, 14, 7], [137, 88, 28, 5], [19, 92, 38, 5]
  ];

  function render(f) {
    buf.fill(0);
    msk.fill(0);
    active.length = 0;

    const ph = (f / 48) * Math.PI * 2;
    const bounce = Math.sin(ph);
    const sx = 1 + bounce * 0.05;
    const sy = 1 - bounce * 0.06;
    const tipLag = Math.sin(ph - 0.9) * 5;
    const cx = 78;
    const baseY = 126;

    // Plump classic JRPG dome slime with soft curled teardrop tip (less triangular!)
    for (let y = 18; y <= 136; y++) {
      const h = (baseY - y) / (97 * sy);
      if (h < -0.09 || h > 1.04) continue;
      let halfW;
      if (h < 0.72) {
        // Plump bulging rounded jelly cheeks
        const t = clamp(h / 0.78, 0, 1);
        halfW = 58 * sx * Math.pow(Math.cos(t * Math.PI * 0.44), 0.72);
      } else {
        // Soft tapered droplet peak curling smoothly upward
        const u = clamp((h - 0.72) / 0.32, 0, 1);
        halfW = 24 * sx * Math.pow(1 - u, 1.35);
      }
      if (h < 0) halfW = 58 * sx * Math.sqrt(Math.max(0, 1 - (h / 0.12) * (h / 0.12) * 0.45));
      const shiftX = cx + (h > 0.55 ? (tipLag + 4) * Math.pow((h - 0.55) / 0.49, 1.7) : 0);
      const row = y * S;
      for (let x = 10; x <= 146; x++) {
        if (Math.abs(x - shiftX) <= halfW && y <= baseY + 6) {
          const i = row + x;
          msk[i] = 1;
          active.push(i);
        }
      }
    }

    // Crisp outer ink rim
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }

    // Translucent midnight sky gradient inside slime body
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      const x = i % S, y = (i / S) | 0;
      const h = (baseY - y) / (97 * sy);
      const shiftX = cx + (h > 0.55 ? (tipLag + 4) * Math.pow((h - 0.55) / 0.49, 1.7) : 0);
      const dx = (x - shiftX) / (58 * sx);
      const dy = (y - (baseY - 40 * sy)) / (54 * sy);
      const dist = Math.hypot(dx, dy);
      let darkness = 0.66 + dist * 0.25 - (1 - Math.abs(dx)) * 0.14 + Math.max(0, dy) * 0.16;
      if (h < 0.08) darkness = 0.88;
      if (hash(x, y) > 0.990 && dist < 0.84) { buf[i] = 2; continue; }
      buf[i] = bayer(x, y) < clamp(darkness, 0.20, 0.96) ? 1 : 2;
    }

    // Bold plump glossy jelly glass bean highlight on upper-left cheek
    for (let t = 0.26; t <= 0.66; t += 0.015) {
      const hy = baseY - t * 94 * sy;
      const tt = clamp(t / 0.78, 0, 1);
      const hw = 58 * sx * Math.pow(Math.cos(tt * Math.PI * 0.44), 0.72);
      const hx = cx - hw + 10;
      disc(hx, hy, t > 0.40 && t < 0.58 ? 4.2 : 2.3, 2);
    }
    disc(cx - 32, baseY - 22, 2.2, 2);
    // Subtle opposite bounce arc on lower-right cheek
    for (let t = 0.12; t <= 0.34; t += 0.02) {
      const hy = baseY - t * 94 * sy;
      const tt = clamp(t / 0.78, 0, 1);
      const hw = 58 * sx * Math.pow(Math.cos(tt * Math.PI * 0.44), 0.72);
      disc(cx + hw - 7, hy, 1.4, 2);
    }
    // Lower caustic bounce rim
    for (let x = Math.round(cx - 43 * sx); x <= Math.round(cx + 43 * sx); x++) {
      const t = (x - cx) / (43 * sx);
      const ry = baseY - 1 + Math.cos(t * Math.PI * 0.5) * 4;
      if (Math.abs(t) < 0.9) {
        plot(x, ry, 2);
        if (Math.abs(t) < 0.75 && x % 3 !== 0) plot(x, ry - 1, 2);
      }
    }

    // Twinkling stars inside translucent body
    for (const [ox, oy, lag, maxR] of innerStars) {
      const px = cx + ox * sx;
      const py = 96 + oy * sy + Math.round(Math.sin(ph + lag) * 2.0);
      if (py < 28 || py > 125 || !msk[Math.round(py) * S + Math.round(px)]) continue;
      const tw = (f - lag + 48) % 48;
      const r = tw < 14 ? Math.round(maxR * Math.sin((tw / 14) * Math.PI)) : 1;
      if (r >= 2) star4(px, py, r, false);
      else disc(px, py, 1.3, 2);
    }

    // Cute glowing eyes & happy 'w' smile
    const ey = 102 + Math.round(bounce * 3);
    for (const ex of [cx - 18, cx + 18]) {
      disc(ex, ey, 6.4, 1);
      disc(ex, ey, 4.6, 2);
      disc(ex + 0.5, ey + 0.8, 2.9, 1);
      plot(ex - 1.5, ey - 1.8, 2); plot(ex - 0.5, ey - 1.8, 2); plot(ex - 1.5, ey - 0.8, 2);
      for (let k = -3; k <= 3; k++) if ((k & 1) === 0) plot(ex + (ex < cx ? -9 : 9) + k, ey + 7, 2);
    }
    const my = ey + 5;
    for (let dx = -5; dx <= 5; dx++) {
      const yy = my + Math.abs(Math.abs(dx) - 2.5) * 0.7;
      plot(cx + dx, yy, 2); plot(cx + dx, yy + 1, 1);
    }

    for (const [sx0, sy0, lag, maxR] of outerStars) {
      const tw = (f - lag + 48) % 48;
      if (tw < 14) {
        const r = Math.round(maxR * Math.sin((tw / 14) * Math.PI));
        if (r >= 2) star4(sx0, sy0 + Math.round(Math.sin(ph + lag) * 3), r, true);
      }
    }

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 48) + 48) % 48);
  };
})();
return mon_star_slime_mono;
},
function(){
const equip_gold_sword_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.6) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    plot(cx - r - 2, cy, 1); plot(cx + r + 2, cy, 1);
    plot(cx, cy - r - 2, 1); plot(cx, cy + r + 2, 1);
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
    if (r >= 4) {
      plot(cx - 1, cy - 1, 2); plot(cx + 1, cy - 1, 2);
      plot(cx - 1, cy + 1, 2); plot(cx + 1, cy + 1, 2);
    }
  }

  const OX = 54, OY = 102;
  const UX = Math.SQRT1_2, UY = -Math.SQRT1_2;
  const VX = -Math.SQRT1_2, VY = -Math.SQRT1_2;

  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      const x = i % S, y = (i / S) | 0;
      const dx = x - OX, dy = y - OY;
      buf[i] = fn(x, y, dx * UX + dy * UY, dx * VX + dy * VY);
      msk[i] = 0;
    }
    active.length = 0;
  }

  function render(f) {
    buf.fill(0);
    const glintU = ((f / 36) * 145) - 22;

    // 1. Pommel ruby jewel & gold setting
    for (let y = 112; y <= 146; y++) {
      const row = y * S;
      for (let x = 10; x <= 44; x++) {
        const u = (x - OX) * UX + (y - OY) * UY;
        const v = (x - OX) * VX + (y - OY) * VY;
        if (Math.hypot(u + 41, v) <= 10.5) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y, u, v) => {
      const d = Math.hypot(u + 41, v);
      if (d < 6.8) {
        if (Math.hypot(u + 39, v - 2.2) < 2.3) return 2;
        return bayer(x, y) < (v < 0 ? 0.84 : 0.62) ? 1 : 2;
      }
      return bayer(x, y) < (v > 0 ? 0.14 : 0.56) ? 1 : 2;
    });

    // 2. Diamond-wrapped grip
    for (let y = 94; y <= 134; y++) {
      const row = y * S;
      for (let x = 20; x <= 60; x++) {
        const u = (x - OX) * UX + (y - OY) * UY;
        const v = (x - OX) * VX + (y - OY) * VY;
        const w = 5.4 + Math.max(0, (-u - 25)) * 0.18;
        if (u >= -33 && u <= -4 && Math.abs(v) <= w) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y, u, v) => {
      const b1 = (((u + v) % 7.5) + 7.5) % 7.5;
      const b2 = (((u - v) % 7.5) + 7.5) % 7.5;
      if (b1 < 1.3 || b2 < 1.3) return 1;
      return bayer(x, y) < (v > 0 ? 0.42 : 0.72) ? 1 : 2;
    });

    // 3. Broad gleaming golden sword blade with crisp beveled facets
    for (let y = 10; y <= 106; y++) {
      const row = y * S;
      for (let x = 44; x <= 146; x++) {
        const u = (x - OX) * UX + (y - OY) * UY;
        const v = (x - OX) * VX + (y - OY) * VY;
        if (u < 0 || u > 112) continue;
        const hw = u < 84 ? 13.8 - (u / 84) * 2.2 : 11.6 * Math.max(0, 1 - (u - 84) / 28);
        if (Math.abs(v) <= hw) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y, u, v) => {
      // Sweeping razor-clean metallic glint band
      if (Math.abs(u - glintU) < 7.5) return 2;
      // Central beveled spine ridge
      if (Math.abs(v) < 1.1) return 1;
      // Sleek tapered fuller strip near hilt
      if (u > 6 && u < 62 && Math.abs(v) < 3.0) {
        if (Math.abs(v) > 2.2) return 1;
        return bayer(x, y) < (v > 0 ? 0.34 : 0.72) ? 1 : 2;
      }
      // Radiant upper-left golden bevel
      if (v > 0) {
        if (v > 8.6) return 2;
        return bayer(x, y) < 0.08 + (1 - clamp(v / 12, 0, 1)) * 0.16 ? 1 : 2;
      }
      // Rich lower-right woodcut shaded bevel with bright razor edge highlight
      if (v < -8.8 && u < 82) return 2;
      return bayer(x, y) < 0.44 + clamp(-v / 12, 0, 1) * 0.20 ? 1 : 2;
    });

    // 4. Ornate winged golden crossguard & framed diamond ruby
    for (let y = 66; y <= 134; y++) {
      const row = y * S;
      for (let x = 22; x <= 90; x++) {
        const u = (x - OX) * UX + (y - OY) * UY;
        const v = (x - OX) * VX + (y - OY) * VY;
        const tipCurve = Math.abs(v) > 15 ? (Math.abs(v) - 15) * 0.36 : 0;
        const thickness = Math.abs(v) < 9 ? 7.8 : 5.4 - Math.max(0, Math.abs(v) - 24) * 0.5;
        if ((Math.abs(v) <= 28.5 && Math.abs(u - tipCurve) <= thickness) || Math.hypot(u - 6.8, Math.abs(v) - 27) <= 4.5) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y, u, v) => {
      const dGem = Math.abs(u) + Math.abs(v);
      if (dGem < 4.5) {
        if (u > 0.5 && v > 0.5) return 2;
        return bayer(x, y) < 0.78 ? 1 : 2;
      }
      if (dGem < 6.4) return 1;
      if (dGem < 8.4) return 2;
      if (u > 1.8) return 2;
      return bayer(x, y) < (u < -1.5 ? 0.58 : 0.22) ? 1 : 2;
    });

    const s1 = f % 36;
    if (s1 >= 10 && s1 < 22) sparkle(96, 60, Math.round(7 * Math.sin(((s1 - 10) / 12) * Math.PI)));
    const s2 = (f + 18) % 36;
    if (s2 >= 18 && s2 < 30) sparkle(128, 28, Math.round(8 * Math.sin(((s2 - 18) / 12) * Math.PI)));
    if (f >= 4 && f < 14) sparkle(41, 86, Math.round(5 * Math.sin(((f - 4) / 10) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 36) + 36) % 36);
  };
})();
return equip_gold_sword_mono;
},
function(){
const equip_iron_spear_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.2) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  const OX = 76, OY = 80;
  const UX = Math.SQRT1_2, UY = -Math.SQRT1_2;
  const VX = -Math.SQRT1_2, VY = -Math.SQRT1_2;

  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      const x = i % S, y = (i / S) | 0;
      const dx = x - OX, dy = y - OY;
      buf[i] = fn(x, y, dx * UX + dy * UY, dx * VX + dy * VY);
      msk[i] = 0;
    }
    active.length = 0;
  }

  function mark(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= S - 6 && iy <= S - 6) {
      const i = iy * S + ix;
      if (!msk[i]) { msk[i] = 1; active.push(i); }
    }
  }

  function drawRibbon(sx, sy, len, width, phase, amp, colBias) {
    for (let t = 0; t <= 1; t += 0.015) {
      const wave = Math.sin(t * 4.5 - phase) * amp * Math.pow(t, 0.9);
      const cx = sx + t * 22 + wave;
      const cy = sy + t * len;
      const hw = width * (1 - t * 0.42) * (t > 0.85 ? (1 - t) / 0.15 + 0.3 : 1);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        mark(cx + dx, cy);
      }
    }
    flush((x, y) => {
      const ty = clamp((y - sy) / len, 0, 1);
      // Woodcut vertical fabric fold strands inside crimson tassel
      const strand = Math.sin((x - sx - ty * 20) * 0.85 + Math.sin(ty * 4.5 - phase) * 2.5);
      if (strand > 0.82) return 1;
      const dark = colBias + ty * 0.20 + (strand < -0.55 ? -0.18 : 0.08);
      return bayer(x, y) < clamp(dark, 0.24, 0.92) ? 1 : 2;
    });
  }

  function render(f) {
    buf.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const glint = ((f / 48) * 110) - 5;

    // 1. Long wooden shaft with metal buttcap ferrule at bottom-left
    for (let y = 36; y <= 146; y++) {
      const row = y * S;
      for (let x = 10; x <= 118; x++) {
        const u = (x - OX) * UX + (y - OY) * UY;
        const v = (x - OX) * VX + (y - OY) * VY;
        if (u >= -81 && u <= 22 && Math.abs(v) <= 4.3) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y, u, v) => {
      // Steel buttcap ferrule tip
      if (u < -66) {
        if (Math.abs(u + 66) < 1.3) return 1;
        return bayer(x, y) < (v > 0.5 ? 0.12 : 0.62) ? 1 : 2;
      }
      // Leather grip wrapping bands
      if (u > -34 && u < -12) {
        const ringBand = (((u + 34) % 5.5) + 5.5) % 5.5;
        if (ringBand < 1.2) return 1;
        return bayer(x, y) < (v > 0 ? 0.44 : 0.78) ? 1 : 2;
      }
      // Cylindrical engraved wood-grain shaft
      const grain = Math.sin(u * 0.28 + Math.sin(v * 0.9)) > 0.86;
      if (grain && v < 1.5) return 1;
      if (v > 2.0) return 2;
      return bayer(x, y) < (v > -0.5 ? 0.28 : 0.66) ? 1 : 2;
    });

    // 2. Flowing crimson tassel ribbons tied right beneath collar (two layered tails)
    drawRibbon(94, 65, 42, 6.2, ph, 7.5, 0.52);
    drawRibbon(98, 69, 36, 4.8, ph + 1.1, 6.0, 0.62);

    // 3. Riveted steel socket collar with winged lugs
    for (let y = 34; y <= 78; y++) {
      const row = y * S;
      for (let x = 76; x <= 122; x++) {
        const u = (x - OX) * UX + (y - OY) * UY;
        const v = (x - OX) * VX + (y - OY) * VY;
        const inCollar = u >= 12 && u <= 30 && Math.abs(v) <= 7.2 - (u - 12) * 0.08;
        const inLug = u >= 21 && u <= 27 && Math.abs(v) <= 13.5;
        if (inCollar || inLug) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y, u, v) => {
      if (Math.abs(u - 16) < 1.2 || Math.abs(u - 28) < 1.2) return 1;
      if (Math.hypot(u - 22, v) < 2.0) return 2;
      if (v > 2.0) return 2;
      return bayer(x, y) < (v > -1 ? 0.25 : 0.68) ? 1 : 2;
    });

    // 4. Sharp beveled leaf-shaped forged steel spearhead
    for (let y = 8; y <= 70; y++) {
      const row = y * S;
      for (let x = 86; x <= 146; x++) {
        const u = (x - OX) * UX + (y - OY) * UY;
        const v = (x - OX) * VX + (y - OY) * VY;
        if (u < 28 || u > 86) continue;
        const t = (u - 28) / 58;
        // Classic wide-bellied leaf spear blade tapering to razor tip
        const hw = 16.5 * Math.sin(Math.pow(t, 0.58) * Math.PI) * (1 - t * 0.14);
        if (Math.abs(v) <= hw) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y, u, v) => {
      const tu = u - 28;
      if (Math.abs(tu - glint) < 7) return 2;
      if (Math.abs(v) < 1.2) return 1;
      // Razor bright upper-left bevel vs mid-dark engraved lower-right steel bevel
      if (v > 0) {
        if (v > 7.5 || tu > 40) return 2;
        return bayer(x, y) < 0.10 + (1 - clamp(v / 14, 0, 1)) * 0.16 ? 1 : 2;
      }
      if (v < -9.5) return 2;
      return bayer(x, y) < 0.44 + clamp(-v / 14, 0, 1) * 0.26 ? 1 : 2;
    });

    // Tied knot cap on tassel
    for (let y = 55; y <= 72; y++) {
      const row = y * S;
      for (let x = 84; x <= 104; x++) {
        if (Math.hypot(x - 94, y - 63) <= 5.5) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y) => bayer(x, y) < (y < 62 ? 0.42 : 0.78) ? 1 : 2);

    // Metallic spear tip sparkle
    const sp = f % 24;
    if (sp < 10) sparkle(131, 25, Math.round(7 * Math.sin((sp / 10) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 48) + 48) % 48);
  };
})();
return equip_iron_spear_mono;
},
function(){
const equip_crystal_wand_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.4) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function mark(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= S - 6 && iy <= S - 6) {
      const i = iy * S + ix;
      if (!msk[i]) { msk[i] = 1; active.push(i); }
    }
  }
  function discMark(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) mark(x, y);
      }
    }
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
    if (r >= 4) {
      plot(cx - 1, cy - 1, 2); plot(cx + 1, cy - 1, 2);
      plot(cx - 1, cy + 1, 2); plot(cx + 1, cy + 1, 2);
    }
  }

  const OX = 66, OY = 90;
  const UX = Math.SQRT1_2, UY = -Math.SQRT1_2;
  const VX = -Math.SQRT1_2, VY = -Math.SQRT1_2;

  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      const x = i % S, y = (i / S) | 0;
      const dx = x - OX, dy = y - OY;
      buf[i] = fn(x, y, dx * UX + dy * UY, dx * VX + dy * VY);
      msk[i] = 0;
    }
    active.length = 0;
  }

  const motes = [
    [134, 24, 0, 5], [82, 22, 12, 6], [138, 66, 24, 5], [96, 68, 36, 4]
  ];

  function render(f) {
    buf.fill(0);
    const ph = (f / 48) * Math.PI * 2;
    const orbX = 110, orbY = 46;

    // 1. Enchanted slender wand shaft + pointed finial pommel
    for (let y = 52; y <= 144; y++) {
      const row = y * S;
      for (let x = 14; x <= 106; x++) {
        const u = (x - OX) * UX + (y - OY) * UY;
        const v = (x - OX) * VX + (y - OY) * VY;
        if (u < -64 || u > 34) continue;
        const hw = u < -50 ? 4.8 * clamp((u + 64) / 14, 0.25, 1) : 4.2 + (u + 50) * 0.025;
        if (Math.abs(v) <= hw) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y, u, v) => {
      if (u < -52) return bayer(x, y) < (v > 0 ? 0.14 : 0.60) ? 1 : 2;
      // Sleek helical silver filigree ribbon coiling around dark enchanted shaft
      const spiral = Math.sin(u * 0.26 + v * 0.35);
      if (spiral > 0.42) return v > -1.5 ? 2 : 1;
      if (spiral > 0.26) return 1;
      return bayer(x, y) < (v > 1 ? 0.48 : 0.78) ? 1 : 2;
    });

    // Extra raised helical silver beads along shaft edges
    for (let u = -42; u <= 22; u += 12) {
      const sv = Math.sin(u * 0.26) * 5.2;
      const sx = OX + u * UX + sv * VX;
      const sy = OY + u * UY + sv * VY;
      discMark(sx, sy, 3.0);
    }
    flush(() => 2);

    // 2. Back crescent claw cradling orb
    for (let a = 1.9; a <= 4.3; a += 0.04) {
      const r = 24.5;
      discMark(orbX + Math.cos(a) * r, orbY + Math.sin(a) * r, 3.0);
    }
    flush((x, y) => bayer(x, y) < 0.36 ? 1 : 2);

    // 3. Large faceted luminous crystal orb (translucent prismatic shimmer!)
    discMark(orbX, orbY, 21.5);
    flush((x, y) => {
      const dx = (x - orbX) / 21.5;
      const dy = (y - orbY) / 21.5;
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      // Rotating prismatic crystal facet planes
      const facet = Math.sin(ang * 3 + ph) * 0.5 + 0.5;
      const pulse = 0.5 + 0.5 * Math.sin(ph * 2 + d * 4);
      // Bright glass crescent highlight on upper-left
      if (d > 0.54 && d < 0.80 && dx < -0.1 && dy < -0.05) return 2;
      if (Math.hypot(dx + 0.38, dy + 0.40) < 0.26) return 2;
      // Sharp inner diamond core glow
      if (Math.abs(dx) + Math.abs(dy) < 0.34 + 0.14 * pulse) return 2;
      // Crisp radial prism rays / facet shading
      let darkness = 0.14 + d * 0.32 + facet * 0.26 - pulse * 0.12;
      if (d > 0.82) darkness += 0.28;
      // Crisp geometric facet dividing lines
      if (Math.abs(Math.sin((ang - 0.3) * 3)) < 0.06 && d > 0.25 && d < 0.92) return 1;
      return bayer(x, y) < clamp(darkness, 0.05, 0.88) ? 1 : 2;
    });

    // 4. Ornate silver chalice collar & front filigree crown prongs
    for (let y = 50; y <= 88; y++) {
      const row = y * S;
      for (let x = 74; x <= 116; x++) {
        const u = (x - OX) * UX + (y - OY) * UY;
        const v = (x - OX) * VX + (y - OY) * VY;
        if (u >= 28 && u <= 42 && Math.abs(v) <= 8.2 + (u - 28) * 0.65) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    // Sweeping front side wing prongs embracing crystal orb
    for (let s = -1; s <= 1; s += 2) {
      for (let t = 0; t <= 1; t += 0.03) {
        const a = Math.PI * 0.75 + s * (0.48 + t * 0.92);
        const r = 22.8;
        discMark(orbX + Math.cos(a) * r, orbY + Math.sin(a) * r, 3.6 * (1 - t * 0.58));
      }
    }
    flush((x, y, u, v) => {
      if (Math.abs(u - 34) < 1.2) return 1;
      if (v > 2.5) return 2;
      return bayer(x, y) < (v > -2 ? 0.24 : 0.62) ? 1 : 2;
    });

    // Outer floating arcane halo sparkle motes drifting upward
    for (const [mx, my, lag, maxR] of motes) {
      const t = (f - lag + 48) % 48;
      if (t < 18) {
        const p = t / 18;
        sparkle(mx, my - Math.round(p * 10), Math.round(maxR * Math.sin(p * Math.PI)));
      }
    }
    // Center orb glint flash
    const core = f % 24;
    if (core < 9) sparkle(orbX - 7, orbY - 7, Math.round(5 * Math.sin((core / 9) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 48) + 48) % 48);
  };
})();
return equip_crystal_wand_mono;
},
function(){
const equip_tower_shield_iron_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.8) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function disc(cx, cy, r, c) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) plot(x, y, c);
      }
    }
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }

  // Heavy tower shield silhouette half-width at normalized height t (0=top, 1=bottom)
  function shieldHW(t) {
    if (t < 0 || t > 1) return -1;
    if (t < 0.08) return 44 + (t / 0.08) * 5;
    if (t < 0.62) return 49 - ((t - 0.08) / 0.54) * 5;
    const u = (t - 0.62) / 0.38;
    return 44 * Math.sqrt(Math.max(0, 1 - u * u * 0.99));
  }
  function shieldTopY(dx) {
    return 18 + Math.abs(dx) * 0.055;
  }

  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = fn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }

  const rivets = [
    [40, 26], [58, 25], [78, 24], [98, 25], [116, 26],
    [35, 42], [35, 62], [36, 82], [40, 102], [52, 120],
    [121, 42], [121, 62], [120, 82], [116, 102], [104, 120],
    [78, 132]
  ];

  function render(f) {
    buf.fill(0);
    const cx = 78;
    const sweep = ((f / 36) * 190) - 35;

    // 1. Thick outer forged iron tower shield body
    for (let y = 16; y <= 140; y++) {
      const row = y * S;
      for (let x = 24; x <= 132; x++) {
        const dx = x - cx;
        const t = (y - shieldTopY(dx)) / 120;
        const hw = shieldHW(t);
        if (hw > 0 && Math.abs(dx) <= hw) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y) => {
      const dx = x - cx;
      const top = shieldTopY(dx);
      const t = (y - top) / 120;
      const hw = shieldHW(t);
      const edgeDist = Math.min(hw - Math.abs(dx), y - top, 120 - (y - top));

      // Sweeping mirror-bright diagonal steel gleam band across entire shield
      const diag = (x - 78) + (y - 78) * 0.72;
      const inGlint = Math.abs(diag - sweep) < 10 || Math.abs(diag - sweep + 19) < 3.5;

      // Thick outer iron frame border (10px wide beveled band)
      if (edgeDist < 10.5) {
        if (inGlint) return 2;
        if (edgeDist > 8.6) return 1;
        if (dx < -4 && edgeDist > 2.2 && edgeDist < 5.0) return 2;
        const dFrame = 0.24 + (dx / 50) * 0.22 + (y / 140) * 0.16;
        return bayer(x, y) < clamp(dFrame, 0.12, 0.72) ? 1 : 2;
      }

      // Heavy raised vertical & horizontal steel cross-bars dividing 4 plates
      const onVert = Math.abs(dx) < 6.8;
      const onHoriz = Math.abs(y - 72) < 6.8;
      if (onVert || onHoriz) {
        if (inGlint) return 2;
        if (Math.abs(Math.abs(dx) - 6.2) < 0.8 && !onHoriz) return 1;
        if (Math.abs(Math.abs(y - 72) - 6.2) < 0.8 && !onVert) return 1;
        if (dx < -1.5 && onVert && Math.abs(dx) < 4.5) return 2;
        if (y < 70 && onHoriz) return 2;
        return bayer(x, y) < 0.34 + (dx > 0 ? 0.22 : 0) ? 1 : 2;
      }

      // Recessed dark steel armor quadrant plates with forged engraving scratches
      if (inGlint) return 2;
      let plate = 0.56 + (dx / 52) * 0.20 + t * 0.18;
      // Subtle cast drop shadow beneath top frame & cross-bars
      if (y - top < 16 || (y > 78 && y < 84) || (dx > 6 && dx < 12)) plate += 0.20;
      if ((((x - y) % 9) + 9) % 9 === 0 && dx > 0) return 1;
      return bayer(x, y) < clamp(plate, 0.28, 0.90) ? 1 : 2;
    });

    // 2. Central raised beveled diamond boss plate (gold-toned emblem centerpiece!)
    for (let y = 52; y <= 92; y++) {
      const row = y * S;
      for (let x = 60; x <= 96; x++) {
        if (Math.abs(x - cx) * 1.15 + Math.abs(y - 72) <= 18.5) {
          const i = row + x; msk[i] = 1; active.push(i);
        }
      }
    }
    flush((x, y) => {
      const dx = x - cx, dy = y - 72;
      const d = Math.abs(dx) * 1.15 + Math.abs(dy);
      if (d > 14 && d < 16) return 1;
      // Crisp 4-facet beveled pyramid highlight
      if (dx <= 0 && dy <= 0) return 2;
      if (dx > 0 && dy <= 0) return bayer(x, y) < 0.26 ? 1 : 2;
      if (dx <= 0 && dy > 0) return bayer(x, y) < 0.34 ? 1 : 2;
      return bayer(x, y) < 0.68 ? 1 : 2;
    });

    // 3. Riveted steel/gold perimeter studs with bright specular dot
    for (const [rx, ry] of rivets) {
      disc(rx, ry, 3.0, 1);
      disc(rx, ry, 1.9, 2);
      plot(rx + 1, ry + 1, 1);
    }

    // Subtle steel battle nick engravings on upper-right plate
    for (let k = 0; k < 6; k++) plot(94 + k, 46 + k, 2);
    for (let k = 0; k < 4; k++) plot(97 + k, 44 + k, 1);

    // Sweeping glint sparkle at central diamond boss & left shoulder
    if (f >= 12 && f < 22) sparkle(cx - 2, 66, Math.round(7 * Math.sin(((f - 12) / 10) * Math.PI)));
    if (f >= 2 && f < 11) sparkle(46, 36, Math.round(5 * Math.sin(((f - 2) / 9) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 36) + 36) % 36);
  };
})();
return equip_tower_shield_iron_mono;
},
function(){
const equip_curved_scimitar_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.5) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function mark(x, y) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix <= S - 6 && iy <= S - 6) {
      const i = iy * S + ix;
      if (!msk[i]) { msk[i] = 1; active.push(i); }
    }
  }
  function discMark(cx, cy, r) {
    const r2 = r * r;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r2) mark(x, y);
      }
    }
  }
  function sparkle(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      plot(cx + i, cy - 1, 1); plot(cx + i, cy + 1, 1);
      plot(cx - 1, cy + i, 1); plot(cx + 1, cy + i, 1);
    }
    for (let i = -r; i <= r; i++) { plot(cx + i, cy, 2); plot(cx, cy + i, 2); }
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }
  function qBezier(p0, p1, p2, t) {
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]];
  }
  // Dramatic sweeping crescent-hook desert scimitar curve!
  const spinePts = [[54, 96], [108, 62], [88, 17]];
  const edgePts = [[62, 106], [150, 74], [88, 17]];
  const bladePoly = [];
  for (let i = 0; i <= 26; i++) bladePoly.push(qBezier(spinePts[0], spinePts[1], spinePts[2], i / 26));
  for (let i = 26; i >= 0; i--) bladePoly.push(qBezier(edgePts[0], edgePts[1], edgePts[2], i / 26));

  function flush(fn) {
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
      const x = i % S, y = (i / S) | 0;
      for (let r = 0; r < ring.length; r++) {
        const nx = x + ring[r][0], ny = y + ring[r][1];
        if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
          buf[ny * S + nx] = 1;
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = fn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }

  function render(f) {
    buf.fill(0);
    const glintT = (f / 36) * 1.25 - 0.12;

    // 1. Hooked golden bird-head pommel
    for (let t = 0; t <= 1; t += 0.04) discMark(33 - t * 6, 125 + t * 8 + t * t * 3, 6.2 - t * 2.2);
    discMark(30, 134, 5.0);
    flush((x, y) => bayer(x, y) < (x + y < 162 ? 0.16 : 0.62) ? 1 : 2);

    // 2. Wrapped curved grip
    for (let t = 0; t <= 1; t += 0.03) discMark(34 + t * 24, 124 - t * 24, 5.6);
    flush((x, y) => {
      if ((((x - y) % 8) + 8) % 8 < 1.5) return 1;
      return bayer(x, y) < (x - y < -66 ? 0.44 : 0.78) ? 1 : 2;
    });

    // 3. Dramatic crescent steel scimitar blade
    for (let y = 16; y <= 108; y++) {
      const row = y * S;
      for (let x = 52; x <= 140; x++) {
        if (inPoly(x, y, bladePoly)) { const i = row + x; msk[i] = 1; active.push(i); }
      }
    }
    flush((x, y) => {
      const t = clamp((101 - y) / 84, 0, 1);
      const sp = qBezier(spinePts[0], spinePts[1], spinePts[2], t);
      const ed = qBezier(edgePts[0], edgePts[1], edgePts[2], t);
      const span = Math.max(1, Math.hypot(ed[0] - sp[0], ed[1] - sp[1]));
      const frac = clamp(Math.hypot(x - sp[0], y - sp[1]) / span, 0, 1);
      if (Math.abs(t - glintT) < 0.09) return 2;
      if (frac > 0.66) return 2;
      if (frac > 0.60 && frac <= 0.66) return 1;
      if (t > 0.12 && t < 0.72 && frac > 0.18 && frac < 0.28) return 1;
      const dark = 0.28 + (1 - frac) * 0.42;
      if ((((x + y) % 7) + 7) % 7 === 0 && frac < 0.46) return 1;
      return bayer(x, y) < clamp(dark, 0.14, 0.80) ? 1 : 2;
    });

    // 4. Ornate golden S-curved desert crossguard
    for (let t = -1; t <= 1; t += 0.04) {
      discMark(57 + t * 18, 101 + t * 18 + Math.sin(t * 2.5) * 4, Math.abs(t) > 0.75 ? 4.4 : 4.2 + (1 - Math.abs(t)) * 2.2);
    }
    flush((x, y) => {
      if (Math.hypot(x - 57, y - 101) < 2.8) return 2;
      return bayer(x, y) < (x + y < 156 ? 0.14 : 0.60) ? 1 : 2;
    });

    if (f >= 16 && f < 28) sparkle(108, 34, Math.round(7 * Math.sin(((f - 16) / 12) * Math.PI)));
    if (f >= 6 && f < 16) sparkle(116, 70, Math.round(5 * Math.sin(((f - 6) / 10) * Math.PI)));

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 36) + 36) % 36);
  };
})();
return equip_curved_scimitar_mono;
},
function(){
const equip_magic_book_thunder_mono = (() => {
  const S = 156;
  const N = S * S;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  const buf = new Uint8Array(N);
  const msk = new Uint8Array(N);
  const active = [];
  const ring = [];
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      if (dx * dx + dy * dy <= 7.5) ring.push([dx, dy]);
    }
  }

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bayer(x, y) { return (BM[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function plot(x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= S - 5 && iy <= S - 5) buf[iy * S + ix] = c;
  }
  function strokeLine(x0, y0, x1, y1, c, rad) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (rad <= 0.6) plot(x, y, c);
      else {
        const r2 = rad * rad;
        for (let dy = -Math.ceil(rad); dy <= Math.ceil(rad); dy++) {
          for (let dx = -Math.ceil(rad); dx <= Math.ceil(rad); dx++) {
            if (dx * dx + dy * dy <= r2) plot(x + dx, y + dy, c);
          }
        }
      }
    }
  }
  function inPoly(px, py, pts) {
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const xi = pts[i][0], yi = pts[i][1];
      const xj = pts[j][0], yj = pts[j][1];
      if (((yi > py) !== (yj > py)) && px < (xj - xi) * (py - yi) / (yj - yi + 1e-9) + xi) inside = !inside;
    }
    return inside;
  }
  function poly(pts, shadeFn, lw) {
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    x0 = Math.max(5, Math.floor(x0)); y0 = Math.max(5, Math.floor(y0));
    x1 = Math.min(S - 6, Math.ceil(x1)); y1 = Math.min(S - 6, Math.ceil(y1));
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        if (!inPoly(x, y, pts)) continue;
        const i = row + x; msk[i] = 1; active.push(i);
      }
    }
    if (lw > 0) {
      for (let k = 0; k < active.length; k++) {
        const i = active[k];
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (let r = 0; r < ring.length; r++) {
          const nx = x + ring[r][0], ny = y + ring[r][1];
          if (nx >= 4 && ny >= 4 && nx <= S - 5 && ny <= S - 5 && !msk[ny * S + nx]) {
            buf[ny * S + nx] = 1;
          }
        }
      }
    }
    for (let k = 0; k < active.length; k++) {
      const i = active[k];
      buf[i] = shadeFn(i % S, (i / S) | 0);
      msk[i] = 0;
    }
    active.length = 0;
  }

  function zap(pts) {
    for (let i = 1; i < pts.length; i++) strokeLine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 1, 2.0);
    for (let i = 1; i < pts.length; i++) strokeLine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 2, 0.9);
  }

  function render(f) {
    buf.fill(0);
    const ph = (f / 40) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 4);
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    const bCov = [[26, 44 + bob], [48, 34 + bob], [122, 118 + bob], [100, 130 + bob]];
    const pages = [[50, 32 + bob], [104, 24 + bob], [128, 96 + bob], [120, 116 + bob], [48, 42 + bob]];
    const spine = [[24, 42 + bob], [38, 34 + bob], [66, 128 + bob], [50, 136 + bob]];
    const front = [[36, 36 + bob], [100, 22 + bob], [124, 100 + bob], [60, 126 + bob]];

    poly(bCov, () => 1, 2.2);
    poly(pages, (x, y) => {
      const rule = ((Math.round((x - 50) * 0.8 + (y - 32 - bob) * 0.35)) % 4 + 4) % 4;
      return rule === 0 ? 1 : 2;
    }, 2.4);

    // Dangling golden bookmark ribbon cleanly in front of back cover & pages!
    const ribSway = Math.round(Math.sin(ph) * 4);
    poly([
      [92, 110 + bob], [102, 106 + bob],
      [109 + ribSway, 136 + bob], [102 + ribSway, 130 + bob], [95 + ribSway, 138 + bob]
    ], (x, y) => bayer(x, y) < 0.22 ? 1 : 2, 2.0);

    poly(spine, (x, y) => {
      const t = (y - (38 + bob)) / 92;
      if ((t > 0.16 && t < 0.22) || (t > 0.48 && t < 0.54) || (t > 0.78 && t < 0.84)) return 2;
      return bayer(x, y) < (x < 34 ? 0.62 : 0.86) ? 1 : 2;
    }, 2.6);

    poly(front, (x, y) => {
      const bx = ((x - 36) * 0.88 + (y - 36 - bob) * -0.22) / 56;
      const by = ((x - 36) * -0.22 + (y - 36 - bob) * 0.90) / 76;
      const isCorner = (bx < 0.22 || bx > 0.80) && (by < 0.18 || by > 0.80);
      if (isCorner && bx > 0.02 && bx < 0.98 && by > 0.02 && by < 0.98) {
        return bayer(x, y) < 0.22 ? 1 : 2;
      }
      if (bx > 0.07 && bx < 0.93 && by > 0.07 && by < 0.93) {
        if (bx < 0.12 || bx > 0.88 || by < 0.11 || by > 0.89) return 2;
      }
      const d = 0.66 + bx * 0.18 + by * 0.14 + (hash(x, y) - 0.5) * 0.10;
      return bayer(x, y) < clamp(d, 0.48, 0.94) ? 1 : 2;
    }, 2.6);

    const mx = 79, my = 72 + bob;
    for (let a = 0; a < Math.PI * 2; a += 0.04) {
      strokeLine(mx + Math.cos(a) * 20, my + Math.sin(a) * 25, mx + Math.cos(a) * 20, my + Math.sin(a) * 25, 1, 2.2);
    }
    for (let a = 0; a < Math.PI * 2; a += 0.05) {
      strokeLine(mx + Math.cos(a) * 20, my + Math.sin(a) * 25, mx + Math.cos(a) * 20, my + Math.sin(a) * 25, 2, 1.0);
    }
    for (let y = my - 21; y <= my + 21; y++) {
      const ny = (y - my) / 21;
      for (let x = mx - 17; x <= mx + 17; x++) {
        const nx = (x - mx) / 17;
        if (nx * nx + ny * ny <= 0.9) {
          buf[y * S + x] = bayer(x, y) < (0.86 - pulse * 0.28) ? 1 : 2;
        }
      }
    }

    poly([
      [mx + 5, my - 19], [mx - 10, my - 1], [mx + 1, my - 1],
      [mx - 6, my + 19], [mx + 11, my - 5], [mx, my - 5]
    ], () => 2, 2.0);

    const zPhase = f % 40;
    if (zPhase < 12) zap([[110, 22 + bob], [122, 15 + bob], [118, 28 + bob], [132, 22 + bob]]);
    else if (zPhase >= 14 && zPhase < 26) zap([[24, 52 + bob], [14, 46 + bob], [20, 62 + bob], [12, 68 + bob]]);
    else if (zPhase >= 26 && zPhase < 38) zap([[126, 86 + bob], [138, 78 + bob], [132, 96 + bob], [141, 102 + bob]]);
    if ((f + 10) % 20 < 8) zap([[62, 19 + bob], [66, 12 + bob], [74, 20 + bob]]);

    for (let i = 0; i < N; i++) {
      const v = buf[i];
      out[i] = v === 1 ? INK : v === 2 ? PAPER : 0;
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  return function(frame = 0) {
    return render(((Math.floor(frame) % 40) + 40) % 40);
  };
})();
return equip_magic_book_thunder_mono;
}
]);
