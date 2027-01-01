window.pixelBatch("9491-mono",[
function(){
const ui_share_nodes_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const struts = new Uint8Array(N);
  const nodes = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function px(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) arr[y * S + x] = c;
  }
  const outlineCache = {};
  function getOffs(lw) {
    if (outlineCache[lw]) return outlineCache[lw];
    const a = [];
    for (let oy = -lw; oy <= lw; oy++) for (let ox = -lw; ox <= lw; ox++) {
      if (ox * ox + oy * oy <= lw * lw + 1 && (ox || oy)) a.push(oy * S + ox);
    }
    return (outlineCache[lw] = a);
  }
  function composite(layer, lw = 3) {
    const offs = getOffs(lw);
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = row + x;
        if (!layer[i]) continue;
        if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
        for (let k = 0; k < offs.length; k++) {
          const j = i + offs[k];
          if (!layer[j]) out[j] = INK;
        }
      }
    }
    for (let i = 0; i < N; i++) {
      const v = layer[i];
      if (v) out[i] = v === 2 ? PAPER : INK;
    }
  }

  function drawStrut(x0, y0, x1, y1, pulseU) {
    const dx = x1 - x0, dy = y1 - y0;
    const L = dx * dx + dy * dy;
    const sL = Math.sqrt(L);
    const r = 8.2;
    for (let y = Math.floor(Math.min(y0, y1) - r - 2); y <= Math.ceil(Math.max(y0, y1) + r + 2); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r - 2); x <= Math.ceil(Math.max(x0, x1) + r + 2); x++) {
        const u = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - (x0 + u * dx), ey = y - (y0 + u * dy);
        const d = Math.hypot(ex, ey);
        if (d > r) continue;

        const perp = (ex * -dy + ey * dx) / sL;
        let dens = perp < -3.0 ? 0.14 : perp < 1.8 ? 0.42 : 0.88;
        const pd = Math.abs(u - pulseU);
        if (pulseU >= -0.05 && pulseU <= 1.05 && pd < 0.16) {
          if (pd < 0.08 && d < 5.6) { px(struts, x, y, 2); continue; }
          dens = 0.1;
        }
        px(struts, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }
  }

  function drawOrb(cx, cy, r, boost) {
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / (r * r)));
        const l = -0.46 * dx / r - 0.52 * dy / r + 0.68 * z + boost * 0.34;
        if (Math.hypot(dx + r * 0.35, dy + r * 0.35) < r * 0.24) { px(nodes, x, y, 2); continue; }
        if (boost > 0.5 && d < 7.0) { px(nodes, x, y, 2); continue; }
        let dens = 0.88 - l * 0.85;
        if (d > r - 2.6 && dx + dy > 5) dens = 0.96;
        if (Math.hypot(dx + r * 0.28, dy + r * 0.28) < r * 0.4) dens = Math.min(dens, 0.12);
        px(nodes, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }
  }

  function spark(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      out[(y - 1) * S + (x + i)] = INK; out[(y + 1) * S + (x + i)] = INK;
      out[(y + i) * S + (x - 1)] = INK; out[(y + i) * S + (x + 1)] = INK;
    }
    for (let i = -r; i <= r; i++) { out[y * S + (x + i)] = PAPER; out[(y + i) * S + x] = PAPER; }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    struts.fill(0);
    nodes.fill(0);
    out.fill(0);

    const nL = [41, 78];
    const nT = [113, 39];
    const nB = [113, 117];

    let pT = -1, pB = -1;
    let bL = 0, bT = 0, bB = 0;
    if (t >= 0 && t < 5) bL = Math.sin((t / 5) * Math.PI);
    if (t >= 4 && t <= 22) pT = (t - 4) / 18;
    if (t >= 6 && t <= 24) pB = (t - 6) / 18;
    if (t >= 20 && t < 28) bT = Math.sin(((t - 20) / 8) * Math.PI);
    if (t >= 22 && t < 30) bB = Math.sin(((t - 22) / 8) * Math.PI);

    drawStrut(nL[0], nL[1], nT[0], nT[1], pT);
    drawStrut(nL[0], nL[1], nB[0], nB[1], pB);
    drawOrb(nL[0], nL[1], 19.6 + bL * 2.0, bL);
    drawOrb(nT[0], nT[1], 19.2 + bT * 2.2, bT);
    drawOrb(nB[0], nB[1], 19.2 + bB * 2.2, bB);

    composite(struts, 3);
    composite(nodes, 3);

    if (t >= 21 && t <= 27) spark(129, 21, [0, 2, 4, 6, 4, 2, 0][t - 21]);
    if (t >= 23 && t <= 29) spark(129, 134, [0, 2, 4, 6, 4, 2, 0][t - 23]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_share_nodes_mono;
},
function(){
const ui_bookmark_star_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  const offs = [];
  for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
    if (ox * ox + oy * oy <= 9 && (ox || oy)) offs.push(oy * S + ox);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) buf[y * S + x] = c;
  }

  function starSDF(qx0, qy0, rOut, rIn, rot, round) {
    const ang = Math.atan2(qy0, qx0) - rot + Math.PI * 0.5;
    const sec = (Math.PI * 2) / 5;
    let a = ((ang % sec) + sec) % sec;
    if (a > sec * 0.5) a = sec - a;
    const p1x = Math.sin(sec * 0.5) * rIn;
    const p1y = Math.cos(sec * 0.5) * rIn;
    const r = Math.hypot(qx0, qy0);
    const qx = Math.sin(a) * r, qy = Math.cos(a) * r;
    const ex = p1x, ey = p1y - rOut;
    const wx = qx, wy = qy - rOut;
    const t = Math.max(0, Math.min(1, (wx * ex + wy * ey) / (ex * ex + ey * ey)));
    const dist = Math.hypot(qx - ex * t, qy - (rOut + ey * t));
    const sign = (ex * wy - ey * wx) > 0 ? 1 : -1;
    return dist * sign - round;
  }

  function sparkle(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      px(x + i, y - 1, 1); px(x + i, y + 1, 1);
      px(x - 1, y + i, 1); px(x + 1, y + i, 1);
    }
    px(x - r - 2, y, 1); px(x + r + 2, y, 1);
    px(x, y - r - 2, 1); px(x, y + r + 2, 1);
    for (let i = -r; i <= r; i++) { px(x + i, y, 2); px(x, y + i, 2); }
    if (r > 3) {
      px(x - 1, y - 1, 2); px(x + 1, y - 1, 2);
      px(x - 1, y + 1, 2); px(x + 1, y + 1, 2);
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    buf.fill(0);
    out.fill(0);

    let sx = 1.0, sy = 1.0, rot = 0.0, dyOff = 0;
    if (t >= 3 && t < 7) { sx = 1.07; sy = 0.93; dyOff = 2; }
    else if (t >= 7 && t < 12) { sx = 0.95; sy = 1.07; dyOff = -5; rot = -0.05; }
    else if (t >= 12 && t < 17) { sx = 1.04; sy = 0.97; dyOff = 0; rot = 0.04; }
    else if (t >= 17 && t < 22) { sx = 0.98; sy = 1.02; dyOff = -2; rot = -0.015; }

    const cx = 78, cy = 83 + dyOff;
    const shine = -58 + t * 5.0;
    const sec = (Math.PI * 2) / 5;

    for (let y = 18; y < S - 16; y++) {
      const dy = (y - cy) / sy;
      const dy2 = dy * dy;
      if (dy2 > 3900) continue;
      for (let x = 14; x < S - 14; x++) {
        const dx = (x - cx) / sx;
        if (dx * dx + dy2 > 3900) continue;
        const d = starSDF(dx, -dy, 52.5, 24.4, rot, 7.5);
        if (d > 0) continue;

        const ang = Math.atan2(-dy, dx) - rot + Math.PI * 0.5;
        const a = ((ang % sec) + sec) % sec;
        const half = a < sec * 0.5 ? -1 : 1;
        const rNorm = Math.hypot(dx, dy) / 59;

        // Faceted 10-bevel monochrome star shading
        let light = 0.56 + 0.32 * (-0.55 * (dx / 56) - 0.65 * (dy / 56)) + (half < 0 ? 0.22 : -0.20);
        if (d > -6.0) {
          light = (dy > 5 || dx > 12) ? 0.08 : (dx < -4 && dy < 7 ? 0.96 : 0.48);
        } else if (rNorm < 0.28 && dy < 4) {
          light += 0.24;
        }
        // Crisp inner ridge lines radiating from center
        if (Math.abs(a - sec * 0.5) < 0.05 && d < -5) light -= 0.35;
        if ((a < 0.045 || a > sec - 0.045) && d < -5) light += 0.32;

        // Sweeping white shine wave
        const sd = Math.abs((dx + dy * 0.65) - shine);
        if (sd < 8.5 && d < -4) light = 1.0;
        else if (sd < 15 && d < -4) light = Math.max(light, 0.85);

        let c = bayer(x, y) < (0.88 - light * 0.86) ? 1 : 2;
        // Clean diagonal engraving on shaded facets for tactile woodcut craft
        if (half > 0 && d < -6.5 && sd >= 15 && ((x + y) % 5 === 0) && light < 0.58) c = 1;
        px(x, y, c);
      }
    }

    // Crisp outer ink outline (boundary-only fast pass)
    for (let y = 16; y < S - 14; y++) {
      const row = y * S;
      for (let x = 12; x < S - 12; x++) {
        const i = row + x;
        if (!buf[i]) continue;
        if (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S]) continue;
        for (let k = 0; k < offs.length; k++) {
          const j = i + offs[k];
          if (!buf[j]) out[j] = INK;
        }
      }
    }
    for (let i = 0; i < N; i++) {
      const v = buf[i];
      if (v) out[i] = v === 2 ? PAPER : INK;
    }

    // Three lively twinkling pixel sparkles around star
    const sparks = [
      [129, 29, 4, [0, 2, 4, 6, 8, 6, 4, 2, 0]],
      [25, 36, 14, [0, 2, 4, 6, 6, 4, 2, 0, 0]],
      [133, 115, 21, [0, 2, 4, 6, 4, 2, 0, 0, 0]]
    ];
    for (const [sx0, sy0, start, seq] of sparks) {
      if (t >= start && t < start + seq.length) {
        const r = seq[t - start];
        if (r >= 2) {
          buf.fill(0);
          sparkle(sx0, sy0, r);
          for (let i = 0; i < N; i++) if (buf[i]) out[i] = buf[i] === 2 ? PAPER : INK;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_bookmark_star_mono;
},
function(){
const ui_heart_like_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) buf[y * S + x] = c;
  }
  function heartVal(nx, ny) {
    const x = nx * 1.18, y = -ny * 1.18 + 0.16;
    const a = x * x + y * y - 1.0;
    return a * a * a - x * x * y * y * y;
  }
  function droplet(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (r < 2 || cx < 8 || cy < 8 || cx > S - 9 || cy > S - 9) return;
    for (let j = -r - 1; j <= r + 1; j++) {
      for (let i = -r - 1; i <= r + 1; i++) {
        const d2 = i * i + j * j;
        if (d2 <= (r + 1) * (r + 1)) px(cx + i, cy + j, d2 <= (r - 1) * (r - 1) ? 2 : 1);
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    buf.fill(0);
    out.fill(0);

    let sx = 1.0, sy = 1.0, dyOff = 0;
    if (t >= 2 && t < 5) { sx = 1.06; sy = 0.92; dyOff = 4; }
    else if (t >= 5 && t < 9) { sx = 0.95; sy = 1.10; dyOff = -5; }
    else if (t >= 9 && t < 13) { sx = 1.09; sy = 1.04; dyOff = -2; }
    else if (t >= 13 && t < 17) { sx = 0.98; sy = 0.97; dyOff = 2; }
    else if (t >= 17 && t < 20) { sx = 1.04; sy = 1.02; dyOff = 0; }
    else if (t >= 20 && t < 23) { sx = 0.99; sy = 0.99; dyOff = 0; }

    const cx = 78, cy = 80 + dyOff;
    const scale = 52.5;

    for (let y = 6; y < S - 6; y++) {
      for (let x = 6; x < S - 6; x++) {
        const nx = (x - cx) / (scale * sx);
        const ny = (y - cy) / (scale * sy);
        const v = heartVal(nx, ny);
        if (v > 0) continue;

        const gx = heartVal(nx + 0.04, ny) - v;
        const gy = heartVal(nx, ny + 0.04) - v;
        const gl = Math.hypot(gx, gy) || 1;
        const rim = Math.min(1, -v * 1.45);
        let light = 0.44 + 0.36 * (-0.52 * nx - 0.62 * ny) + 0.25 * rim - 0.14 * (gx * 0.5 + gy * 0.5) / gl;

        // Glossy jelly-bean curved white highlight pill on upper-left lobe
        const lx = nx + 0.42, ly = ny + 0.38;
        const ld = Math.hypot(lx * 1.1 + ly * 0.45, ly * 0.9 - lx * 0.35);
        if (ld < 0.19) { px(x, y, 2); continue; }
        if (ld < 0.28 && nx < -0.08 && bayer(x, y) < 0.2) { px(x, y, 2); continue; }
        if (Math.hypot(nx + 0.18, ny + 0.18) < 0.085) { px(x, y, 2); continue; }
        if (Math.hypot(nx - 0.35, ny + 0.42) < 0.075 && bayer(x, y) < 0.55) { px(x, y, 2); continue; }

        // Deep dark lush monochrome heart underside & smooth organic rim shadow
        let dens = 0.88 - light * 0.70;
        const rimDir = Math.max(0, Math.min(1, nx * 0.68 + ny * 0.74 + 0.12));
        if (v > -0.38) {
          const edge = Math.max(0, 1 + v / 0.38);
          dens += edge * edge * rimDir * 0.72;
        }
        const bd = Math.hypot((nx - 0.36) / 0.24, (ny + 0.30) / 0.20);
        if (bd < 1.0 && v < -0.10) dens -= (1.0 - bd) * 0.22;

        px(x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }

    // Crisp outer ink outline
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) { out[i] = buf[i] === 2 ? PAPER : INK; continue; }
        let edge = false;
        for (let oy = -3; oy <= 3 && !edge; oy++) {
          for (let ox = -3; ox <= 3; ox++) {
            if (ox * ox + oy * oy <= 9 && buf[(y + oy) * S + (x + ox)]) { edge = true; break; }
          }
        }
        if (edge) out[i] = INK;
      }
    }

    // Popping white-core light droplets on beat
    if (t >= 7 && t <= 18) {
      buf.fill(0);
      const p = (t - 7) / 11;
      const r1 = p < 0.65 ? 4 : 2;
      droplet(33 - p * 14, 39 - p * 18, r1);
      droplet(123 + p * 14, 37 - p * 16, r1);
      if (t >= 9 && t <= 17) {
        const q = (t - 9) / 8;
        droplet(25 - q * 7, 103 - q * 16, 2);
        droplet(131 + q * 7, 98 - q * 14, 2);
      }
      for (let i = 0; i < N; i++) if (buf[i]) out[i] = buf[i] === 2 ? PAPER : INK;
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_heart_like_mono;
},
function(){
const ui_comment_bubble_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) buf[y * S + x] = c;
  }
  function rrectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function drawBar(x0, x1, cy, frac, glow) {
    if (frac <= 0.02) return;
    const endX = x0 + (x1 - x0) * frac;
    const r = 4.6;
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r + 3.5); y++) {
      for (let x = Math.floor(x0 - r); x <= Math.ceil(endX + r); x++) {
        const cx = x < x0 ? x0 : x > endX ? endX : x;
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r) {
          px(x, y, (glow || y <= cy + 2.2) ? 2 : (bayer(x, y) < 0.14 ? 1 : 2));
        } else if (d <= r + 2.8 && y > cy) {
          px(x, y, 1);
        }
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const bob = Math.round(Math.sin((t / 36) * Math.PI * 2) * 3.2);
    buf.fill(0);
    out.fill(0);

    const cx = 78, cy = 71 + bob;
    const hw = 56.0, hh = 43.5, rad = 20.5;

    for (let y = 8; y < S - 8; y++) {
      for (let x = 8; x < S - 8; x++) {
        const dBox = rrectSDF(x, y, cx, cy, hw, hh, rad);
        const ty = y - (110 + bob);
        let inTail = false;
        if (ty >= -5 && ty <= 25) {
          const leftE = 41 - ty * 0.55;
          const rightE = 66 - ty * 1.45;
          if (x >= leftE && x <= rightE) inTail = true;
        }
        if (dBox > 0 && !inTail) continue;

        const u = (x - (cx - hw)) / (hw * 2);
        const v = (y - (cy - hh)) / (hh * 2);
        let dens = 0.36 + u * 0.22 + v * 0.28;
        if (dBox > -6.0 && !inTail) {
          if (y < cy - hh + 9) dens = 0.06;
          else if (x < cx - hw + 9 && y < cy + 10) dens = 0.16;
          else if (y > cy + hh - 7.0 || x > cx + hw - 6.0) dens = 0.94;
        }
        if (inTail && dBox > -1.0) dens = x < 46 ? 0.28 : (ty > 14 ? 0.95 : 0.72);
        px(x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }

    // Crisp glossy highlight pill along upper-left corner curve
    for (let i = 0; i < 25; i++) {
      for (let oy = 0; oy < 3; oy++) px(36 + i, 32 + bob + oy, 2);
    }
    for (let j = 0; j < 6; j++) { px(29, 38 + bob + j, 2); px(30, 38 + bob + j, 2); }

    // Three neat white message bars animated sequentially (frame 0 shows all 3!)
    let f1 = 1, f2 = 1, f3 = 1;
    let g1 = false, g2 = false, g3 = false;
    if (t >= 8 && t < 16) {
      f1 = Math.min(1, (t - 8) / 5); f2 = 0; f3 = 0; g1 = t >= 12;
    } else if (t >= 16 && t < 23) {
      f1 = 1; f2 = Math.min(1, (t - 16) / 5); f3 = 0; g2 = t >= 20;
    } else if (t >= 23 && t < 30) {
      f1 = 1; f2 = 1; f3 = Math.min(1, (t - 23) / 4); g3 = t >= 26;
    } else if (t >= 30) {
      g1 = g2 = g3 = true;
    }

    drawBar(46, 110, 50 + bob, f1, g1);
    drawBar(46, 110, 69 + bob, f2, g2);
    drawBar(46, 90, 88 + bob, f3, g3);

    // Crisp outer ink outline
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) { out[i] = buf[i] === 2 ? PAPER : INK; continue; }
        let edge = false;
        for (let oy = -3; oy <= 3 && !edge; oy++) {
          for (let ox = -3; ox <= 3; ox++) {
            if (ox * ox + oy * oy <= 9 && buf[(y + oy) * S + (x + ox)]) { edge = true; break; }
          }
        }
        if (edge) out[i] = INK;
      }
    }

    // Small twinkle spark when all 3 lines glow
    if (t >= 30 && t <= 34) {
      const r = [2, 4, 6, 4, 2][t - 30];
      const sx = 131, sy = 25 + bob;
      for (let i = -r - 1; i <= r + 1; i++) {
        out[(sy - 1) * S + (sx + i)] = INK; out[(sy + 1) * S + (sx + i)] = INK;
        out[(sy + i) * S + (sx - 1)] = INK; out[(sy + i) * S + (sx + 1)] = INK;
      }
      for (let i = -r; i <= r; i++) { out[sy * S + (sx + i)] = PAPER; out[(sy + i) * S + sx] = PAPER; }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_comment_bubble_mono;
},
function(){
const ui_check_circle_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  const offs = [];
  for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
    if (ox * ox + oy * oy <= 9 && (ox || oy)) offs.push(oy * S + ox);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) buf[y * S + x] = c;
  }
  function distSeg(px0, py0, x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = Math.max(0, Math.min(1, ((px0 - x0) * dx + (py0 - y0) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(px0 - (x0 + t * dx), py0 - (y0 + t * dy));
  }
  function sparkle(x, y, r) {
    if (r < 2) return;
    for (let i = -r - 1; i <= r + 1; i++) {
      out[(y - 1) * S + (x + i)] = INK; out[(y + 1) * S + (x + i)] = INK;
      out[(y + i) * S + (x - 1)] = INK; out[(y + i) * S + (x + 1)] = INK;
    }
    for (let i = -r; i <= r; i++) { out[y * S + (x + i)] = PAPER; out[(y + i) * S + x] = PAPER; }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    out.fill(0);

    let r = 56.2;
    if (t >= 20 && t < 24) r = [57.8, 59.2, 58.2, 56.9][t - 20];
    const cx = 78, cy = 78;
    const shine = -74 + t * 5.8;

    // 1. Beveled engraved circular badge medallion
    for (let y = 10; y < S - 10; y++) {
      for (let x = 10; x < S - 10; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;

        let dens = 0.5;
        if (d > r - 8.2) {
          // Outer raised bevel rim
          const l = -0.58 * dx / r - 0.62 * dy / r + 0.5;
          dens = Math.max(0.04, Math.min(0.95, 0.85 - l * 0.85));
          if (d > r - 3.0 && dx + dy > 18) dens = 0.96;
        } else if (d > r - 10.8) {
          // Recessed inner groove ring
          dens = dx + dy < 0 ? 0.96 : 0.08;
        } else {
          // Convex badge interior shaded cleanly in Bayer halftone
          const ri = r - 7.0;
          const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / (ri * ri)));
          const l = -0.45 * dx / r - 0.52 * dy / r + 0.65 * z;
          dens = 0.86 - l * 0.68;
          const sd = Math.abs((dx + dy * 0.7) - shine);
          if (sd < 7.0) dens -= 0.42;
          else if (sd < 13.0) dens -= 0.22;
        }
        // Top-left curved glass specular pill
        if (d < r - 12.6 && d > r - 23.5 && dx < -9 && dy < -16 && dx > -39) dens = 0.0;
        px(x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }

    // 2. Bold chunky rounded white checkmark drawing smoothly (frame 0 = full crisp mark!)
    let prog = 1.0, cb = 0;
    if (t >= 8 && t < 20) prog = (t - 8) / 11;
    else if (t >= 20 && t < 25) cb = [-2, -4, -2, 0, 0][t - 20];

    const p0x = 48, p0y = 78 + cb;
    const p1x = 69, p1y = 99 + cb;
    const p2x = 108, p2y = 57 + cb;
    const l1 = Math.hypot(p1x - p0x, p1y - p0y);
    const l2 = Math.hypot(p2x - p1x, p2y - p1y);
    const dLen = (l1 + l2) * Math.min(1, prog);

    function cDist(qx, qy) {
      if (dLen <= 0.5) return 999;
      if (dLen <= l1) {
        const u = dLen / l1;
        return distSeg(qx, qy, p0x, p0y, p0x + (p1x - p0x) * u, p0y + (p1y - p0y) * u);
      }
      const d1 = distSeg(qx, qy, p0x, p0y, p1x, p1y);
      const u2 = (dLen - l1) / l2;
      const d2 = distSeg(qx, qy, p1x, p1y, p1x + (p2x - p1x) * u2, p1y + (p2y - p1y) * u2);
      return Math.min(d1, d2);
    }

    for (let y = 38; y <= 122; y++) {
      for (let x = 32; x <= 124; x++) {
        if (cDist(x - 2, y - 5.2) <= 9.6) px(x, y, 1);
      }
    }
    for (let y = 38; y <= 122; y++) {
      for (let x = 32; x <= 124; x++) {
        const d = cDist(x, y);
        if (d <= 8.4) px(x, y, 2);
      }
    }

    // Crisp outer ink outline (boundary-only fast pass)
    for (let y = 14; y < S - 14; y++) {
      const row = y * S;
      for (let x = 14; x < S - 14; x++) {
        const i = row + x;
        if (!buf[i]) continue;
        if (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S]) continue;
        for (let k = 0; k < offs.length; k++) {
          const j = i + offs[k];
          if (!buf[j]) out[j] = INK;
        }
      }
    }
    for (let i = 0; i < N; i++) {
      const v = buf[i];
      if (v) out[i] = v === 2 ? PAPER : INK;
    }

    // Celebration twinkle sparks bursting around check
    if (t >= 20 && t <= 28) {
      sparkle(128, 30, [0, 2, 4, 7, 7, 4, 2, 0, 0][t - 20]);
      sparkle(29, 41, [0, 0, 2, 4, 4, 2, 0, 0, 0][t - 20]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_check_circle_mono;
},
function(){
const ui_alert_triangle_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  const offs = [];
  for (let oy = -3; oy <= 3; oy++) for (let ox = -3; ox <= 3; ox++) {
    if (ox * ox + oy * oy <= 9 && (ox || oy)) offs.push(oy * S + ox);
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) buf[y * S + x] = c;
  }
  function triSDF(qx, qy, ax, ay, bx, by, cx, cy, round) {
    function sd(x0, y0, x1, y1) {
      const dx = x1 - x0, dy = y1 - y0;
      const t = Math.max(0, Math.min(1, ((qx - x0) * dx + (qy - y0) * dy) / (dx * dx + dy * dy)));
      return Math.hypot(qx - (x0 + t * dx), qy - (y0 + t * dy));
    }
    const d = Math.min(sd(ax, ay, bx, by), sd(bx, by, cx, cy), sd(cx, cy, ax, ay));
    const s1 = (qx - bx) * (ay - by) - (ax - bx) * (qy - by);
    const s2 = (qx - cx) * (by - cy) - (bx - cx) * (qy - cy);
    const s3 = (qx - ax) * (cy - ay) - (cx - ax) * (qy - ay);
    const inside = (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
    return (inside ? -d : d) - round;
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    buf.fill(0);
    out.fill(0);

    const shakeSeq = [
      0, 0, -3, 4, -4, 4, -2, 2, 0, 0, 0, 0, 0, 0, 0, 0,
      0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0
    ];
    const sx = shakeSeq[t];
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    const cx = 78 + sx;
    const ax = cx, ay = 39;
    const bx = cx - 47.0, by = 115;
    const dxT = cx + 47.0, dyT = 115;

    // 1. Bright rounded warning triangle with crisp raised bevel frame
    for (let y = 24; y <= 132; y++) {
      const halfSpan = 20 + Math.max(0, (y - 24) * 0.56);
      const xMin = Math.max(12, Math.floor(cx - halfSpan));
      const xMax = Math.min(S - 12, Math.ceil(cx + halfSpan));
      for (let x = xMin; x <= xMax; x++) {
        const d = triSDF(x, y, ax, ay, bx, by, dxT, dyT, 12.8);
        if (d > 0) continue;

        let dens = 0.08;
        if (d > -7.2) {
          // Outer beveled rim frame
          if (y > 120) dens = 0.92;
          else if (x < cx - 5 && y < 102) dens = 0.04;
          else if (x > cx + 5 && y > 60) dens = 0.65;
          else dens = 0.22;
        } else if (d > -10.5) {
          // Recessed inner rim separating bright face from outer frame
          dens = (y > 113 || x > cx + 12) ? 0.14 : 0.92;
        } else {
          // Airy light halftone interior pulsing gently with attention energy
          const v = (y - 32) / 92;
          const u = (x - (cx - 50)) / 100;
          dens = Math.max(0.0, 0.08 + v * 0.16 + u * 0.12 - pulse * 0.12);
          if (pulse > 0.78 && Math.hypot(x - cx, y - 78) < 28) dens = 0.0;
        }
        px(x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }

    // Crisp glossy specular streak strictly inside upper-left slope
    for (let k = 0; k < 18; k++) {
      const gx = Math.round(cx - 8 - k * 2.15);
      const gy = Math.round(39 + k * 3.45);
      if (triSDF(gx, gy, ax, ay, bx, by, dxT, dyT, 12.8) < -2.0) {
        px(gx, gy, 2); px(gx + 1, gy, 2);
        px(gx, gy + 1, 2); px(gx + 1, gy + 1, 2);
      }
    }

    // 2. Bold solid-ink exclamation mark (!) centered cleanly
    for (let y = 57; y <= 90; y++) {
      const u = (y - 57) / 33;
      let hw = 8.8 - u * 3.2;
      if (y <= 59) hw = 5.6;
      else if (y <= 61) hw = 7.6;
      else if (y >= 88) hw = 4.2;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const edgeHi = x <= Math.floor(cx - hw) + 1 && y >= 61 && y <= 69;
        px(x, y, edgeHi ? 2 : 1);
      }
    }
    for (let y = 97; y <= 114; y++) {
      for (let x = Math.floor(cx - 9); x <= Math.ceil(cx + 9); x++) {
        const dist = Math.hypot(x - cx, y - 105.5);
        if (dist <= 7.2) {
          px(x, y, (x - cx < -2.4 && y - 105.5 < -2.4) ? 2 : 1);
        }
      }
    }

    // Crisp outer ink outline (boundary-only fast pass)
    for (let y = 22; y <= 134; y++) {
      const row = y * S;
      for (let x = 10; x < S - 10; x++) {
        const i = row + x;
        if (!buf[i]) continue;
        if (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S]) continue;
        for (let k = 0; k < offs.length; k++) {
          const j = i + offs[k];
          if (!buf[j]) out[j] = INK;
        }
      }
    }
    for (let i = 0; i < N; i++) {
      const v = buf[i];
      if (v) out[i] = v === 2 ? PAPER : INK;
    }

    // Pulsing radial alert pips above triangle apex
    if (pulse > 0.65 || (t >= 2 && t <= 7)) {
      const pips = [
        [cx, 13, 0, -1],
        [cx - 21, 21, -0.5, -0.8],
        [cx + 21, 21, 0.5, -0.8]
      ];
      for (const [rx, ry, vx, vy] of pips) {
        for (let k = -3; k <= 3; k++) {
          const xx = Math.round(rx + vx * k);
          const yy = Math.round(ry + vy * k);
          if (xx >= 5 && xx < S - 5 && yy >= 5 && yy < S - 5) {
            out[(yy - 1) * S + xx] = INK;
            out[(yy + 1) * S + xx] = INK;
            out[yy * S + (xx - 1)] = INK;
            out[yy * S + (xx + 1)] = INK;
          }
        }
        for (let k = -2; k <= 2; k++) {
          const xx = Math.round(rx + vx * k);
          const yy = Math.round(ry + vy * k);
          if (xx >= 5 && xx < S - 5 && yy >= 5 && yy < S - 5) out[yy * S + xx] = PAPER;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_alert_triangle_mono;
},
function(){
const ui_info_circle_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) buf[y * S + x] = c;
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    const breath = Math.sin(ph);
    buf.fill(0);
    out.fill(0);

    const r = 56.0 + breath * 2.6;
    const cx = 78, cy = 78;
    const shine = -78 + t * 5.8;

    // 1. Calm engraved circular medallion badge
    for (let y = 10; y < S - 10; y++) {
      for (let x = 10; x < S - 10; x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;

        let dens = 0.5;
        if (d > r - 8.2) {
          const l = -0.58 * dx / r - 0.62 * dy / r + 0.5;
          dens = Math.max(0.05, Math.min(0.95, 0.85 - l * 0.84));
          if (d > r - 3.0 && dx + dy > 18) dens = 0.96;
        } else if (d > r - 10.8) {
          dens = dx + dy < 0 ? 0.96 : 0.08;
        } else {
          const ri = r - 7.0;
          const z = Math.sqrt(Math.max(0, 1 - (dx * dx + dy * dy) / (ri * ri)));
          const l = -0.45 * dx / r - 0.52 * dy / r + 0.65 * z + breath * 0.08;
          dens = 0.84 - l * 0.66;
          const sd = Math.abs((dx + dy * 0.7) - shine);
          if (sd < 6.5) dens -= 0.42;
          else if (sd < 12.5) dens -= 0.22;
        }
        if (d < r - 12.6 && d > r - 23.5 && dx < -9 && dy < -16 && dx > -39) dens = 0.0;
        px(x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }

    // 2. Clean bold lowercase-style white info glyph (dot + serif stem) with crisp drop shadow
    for (let y = 41; y <= 118; y++) {
      for (let x = 59; x <= 101; x++) {
        if (Math.hypot(x - (cx + 2.5), y - 55.0) <= 8.6) px(x, y, 1);
        if (y >= 71 && y <= 112 && Math.abs(x - (cx + 2.5)) <= 7.8) px(x, y, 1);
        if (y >= 105 && y <= 112 && Math.abs(x - (cx + 2.5)) <= 12.8) px(x, y, 1);
        if (y >= 71 && y <= 78 && x >= cx - 9 && x <= cx + 5) px(x, y, 1);
      }
    }
    // Bright white top dot
    for (let y = 41; y <= 62; y++) {
      for (let x = cx - 9; x <= cx + 9; x++) {
        if (Math.hypot(x - cx, y - 51.0) <= 8.3) px(x, y, 2);
      }
    }
    // Bright white vertical rounded stem with subtle friendly top flag & foot
    for (let y = 66; y <= 108; y++) {
      for (let x = cx - 14; x <= cx + 14; x++) {
        let hit = false;
        if (y >= 71 && y <= 103 && Math.abs(x - cx) <= 7.6) hit = true;
        if (y >= 66 && y <= 76 && Math.hypot(x - cx, y - 71.8) <= 7.6) hit = true;
        if (y >= 66 && y <= 73 && x >= cx - 12 && x <= cx) hit = true;
        if (y >= 101 && y <= 108 && x >= cx - 12.8 && x <= cx + 12.8) {
          if (!((y === 108 || y === 101) && Math.abs(x - cx) > 10.6)) hit = true;
        }
        if (hit) px(x, y, 2);
      }
    }

    // Crisp outer ink outline
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) { out[i] = buf[i] === 2 ? PAPER : INK; continue; }
        let edge = false;
        for (let oy = -3; oy <= 3 && !edge; oy++) {
          for (let ox = -3; ox <= 3; ox++) {
            if (ox * ox + oy * oy <= 9 && buf[(y + oy) * S + (x + ox)]) { edge = true; break; }
          }
        }
        if (edge) out[i] = INK;
      }
    }

    // Soft star glint on upper-left rim
    if (t >= 10 && t <= 18) {
      const r1 = [0, 2, 4, 6, 4, 2, 0, 0, 0][t - 10];
      if (r1 >= 2) {
        const sx = 39, sy = 34;
        for (let i = -r1 - 1; i <= r1 + 1; i++) {
          out[(sy - 1) * S + (sx + i)] = INK; out[(sy + 1) * S + (sx + i)] = INK;
          out[(sy + i) * S + (sx - 1)] = INK; out[(sy + i) * S + (sx + 1)] = INK;
        }
        for (let i = -r1; i <= r1; i++) { out[sy * S + (sx + i)] = PAPER; out[(sy + i) * S + sx] = PAPER; }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_info_circle_mono;
},
function(){
const ui_refresh_arrows_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  const TAU = Math.PI * 2;
  const rMid = 43.0, hw = 10.6, hw2 = hw * hw;
  const rIn = rMid - hw, rOut = rMid + hw;
  const arcLen = 2.08;
  const cosArc = Math.cos(arcLen);
  const tipA = arcLen + 0.44, baseA = arcLen - 0.08;
  const ax = Math.cos(tipA) * (rMid + 0.4), ay = Math.sin(tipA) * (rMid + 0.4);
  const bx = Math.cos(baseA) * (rMid - 22.5), by = Math.sin(baseA) * (rMid - 22.5);
  const cxH = Math.cos(baseA) * (rMid + 22.5), cyH = Math.sin(baseA) * (rMid + 22.5);
  const abx = ax - bx, aby = ay - by;
  const bcx = bx - cxH, bcy = by - cyH;
  const cax = cxH - ax, cay = cyH - ay;
  const hMinX = Math.min(ax, bx, cxH), hMaxX = Math.max(ax, bx, cxH);
  const hMinY = Math.min(ay, by, cyH), hMaxY = Math.max(ay, by, cyH);
  const cx = 78, cy = 78;

  const offs = [];
  for (let oy = -3; oy <= 3; oy++) {
    for (let ox = -3; ox <= 3; ox++) {
      if (ox * ox + oy * oy <= 9 && (ox || oy)) offs.push(oy * S + ox);
    }
  }
  const offLen = offs.length;

  function testLocal(lx, ly, r) {
    const inArc = ly >= 0 && lx >= r * cosArc && r >= rIn && r <= rOut;
    let inHead = false;
    if (lx >= hMinX && lx <= hMaxX && ly >= hMinY && ly <= hMaxY) {
      const s1 = (lx - bx) * aby - abx * (ly - by);
      const s2 = (lx - cxH) * bcy - bcx * (ly - cyH);
      const s3 = (lx - ax) * cay - cax * (ly - ay);
      inHead = (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
    }
    if (!inArc && !inHead) {
      const dx0 = lx - rMid;
      if (dx0 * dx0 + ly * ly > hw2) return 0;
    }
    return inHead ? 2 : 1;
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    out.fill(0);

    const spin = (t / 36) * Math.PI;
    const b1 = -2.25 + spin;
    const cb = Math.cos(-b1), sb = Math.sin(-b1);

    const y0 = 12, y1 = S - 12;
    const x0 = 12, x1 = S - 12;
    let rowLx0 = (x0 - cx) * cb - (y0 - cy) * sb;
    let rowLy0 = (x0 - cx) * sb + (y0 - cy) * cb;

    for (let y = y0; y <= y1; y++) {
      const dy = y - cy;
      const dy2 = dy * dy;
      const row = y * S;
      let lx = rowLx0;
      let ly = rowLy0;
      for (let x = x0; x <= x1; x++) {
        const dx = x - cx;
        const r2 = dx * dx + dy2;
        if (r2 >= 360 && r2 <= 4420) {
          const r = Math.sqrt(r2);
          let kind = testLocal(lx, ly, r);
          let ux = lx, uy = ly;
          if (!kind) {
            ux = -lx;
            uy = -ly;
            kind = testLocal(ux, uy, r);
          }
          if (kind) {
            const ang = Math.atan2(uy, ux);
            const a = ang < 0 ? ang + TAU : ang;
            const inHead = kind === 2;
            const invR = 1 / r;
            let light = 0.56 + 0.34 * (-0.52 * (dx * invR) - 0.58 * (dy * invR));
            const rEdge = r - rMid;
            if (!inHead) {
              if (rEdge < -6.6) light += (dy < 0 ? 0.25 : -0.18);
              else if (rEdge > 6.6) light += (dy < 0 ? 0.16 : -0.28);
            }
            light += (a / 2.6 - 0.45) * 0.22;
            if (a > 1.55 && a < 2.08 && !inHead && rEdge > -5.0 && rEdge < 5.0 && dy < 14) {
              light += 0.26;
            }
            if (dx < -16 && dy < -16 && rEdge < -2.6 && rEdge > -7.5) light = 0.98;
            if (dy > 32 && rEdge > 6.2) light = 0.06;

            const v = bayer(x, y) < (0.90 - light * 0.85) ? 1 : 2;
            const idx = row + x;
            buf[idx] = v;
            out[idx] = v === 2 ? PAPER : INK;
          }
        }
        lx += cb;
        ly += sb;
      }
      rowLx0 -= sb;
      rowLy0 += cb;
    }

    // Crisp outer ink outline (boundary-only fast pass)
    for (let y = y0; y <= y1; y++) {
      const row = y * S;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (!buf[i]) continue;
        if (buf[i - 1] && buf[i + 1] && buf[i - S] && buf[i + S]) continue;
        for (let k = 0; k < offLen; k++) {
          const j = i + offs[k];
          if (!buf[j]) out[j] = INK;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_refresh_arrows_mono;
},
function(){
const ui_print_preview_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const backBuf = new Uint8Array(N);
  const bodyBuf = new Uint8Array(N);
  const outBuf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function px(arr, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) arr[y * S + x] = c;
  }
  const outlineCache = {};
  function getOffs(lw) {
    if (outlineCache[lw]) return outlineCache[lw];
    const a = [];
    for (let oy = -lw; oy <= lw; oy++) for (let ox = -lw; ox <= lw; ox++) {
      if (ox * ox + oy * oy <= lw * lw + 1 && (ox || oy)) a.push(oy * S + ox);
    }
    return (outlineCache[lw] = a);
  }
  function composite(layer, lw = 2) {
    const offs = getOffs(lw);
    for (let y = 4; y < S - 4; y++) {
      const row = y * S;
      for (let x = 4; x < S - 4; x++) {
        const i = row + x;
        if (!layer[i]) continue;
        if (layer[i - 1] && layer[i + 1] && layer[i - S] && layer[i + S]) continue;
        for (let k = 0; k < offs.length; k++) {
          const j = i + offs[k];
          if (!layer[j]) out[j] = INK;
        }
      }
    }
    for (let i = 0; i < N; i++) {
      const v = layer[i];
      if (v) out[i] = v === 2 ? PAPER : INK;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    backBuf.fill(0);
    bodyBuf.fill(0);
    outBuf.fill(0);
    out.fill(0);

    let outLen = 41, inDip = 0, shakeY = 0;
    if (t < 12) {
      outLen = 39 + Math.round((t / 12) * 7);
      inDip = Math.round((t / 12) * 5);
    } else if (t < 16) {
      outLen = 46; inDip = 5;
    } else {
      const p = (t - 16) / 20;
      outLen = Math.round(16 + p * 23);
      inDip = Math.round((1 - p) * 7);
      shakeY = (t % 4 === 0 && t < 32) ? 2 : 0;
    }
    const cx = 78;

    // 1. Rear dark feeder tray + blank white input paper sheet
    for (let y = 23; y <= 55; y++) {
      for (let x = 37; x <= 119; x++) {
        if (y === 23 && (x <= 39 || x >= 117)) continue;
        const dens = x < 43 ? 0.58 : (x > 112 ? 0.96 : 0.84);
        px(backBuf, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }
    const inTop = 21 + inDip;
    for (let y = inTop; y <= 55; y++) {
      for (let x = 46; x <= 110; x++) {
        const dens = y > 48 ? 0.14 : (x > 103 ? 0.12 : 0.0);
        px(backBuf, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }

    // 2. Compact white rounded 3D printer body
    const byT = 48 + shakeY, byB = 110 + shakeY;
    for (let y = byT; y <= byB; y++) {
      const hw = y < byT + 9 ? 52.8 + (y - byT) * 0.45 : 56.2;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        if (y <= byT + 1 && Math.abs(x - cx) > 46) continue;
        if (y >= byB - 1 && Math.abs(x - cx) > 50) continue;
        const u = (x - (cx - hw)) / (hw * 2);
        let dens = 0.0;
        if (y < byT + 14) dens = u > 0.78 ? 0.18 : 0.0;
        else if (y === byT + 14 || y === byT + 15) dens = 0.95; // crisp seam crease
        else if (y <= byT + 17) dens = 0.0;
        else if (y > byB - 9) dens = u > 0.65 ? 0.58 : 0.34; // rounded chin shade
        else dens = u < 0.2 ? 0.0 : u < 0.7 ? 0.04 : u < 0.88 ? 0.16 : 0.32;
        px(bodyBuf, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }
    // Top slot opening bevel
    for (let x = 41; x <= 115; x++) {
      for (let k = 2; k <= 6; k++) px(bodyBuf, x, byT + k, k < 4 ? 1 : (bayer(x, byT + k) < 0.78 ? 1 : 2));
    }
    // Left cheek side ventilation slits
    for (const vx of [30, 35, 40]) {
      for (let y = byT + 30; y <= byT + 42; y++) { px(bodyBuf, vx, y, 1); px(bodyBuf, vx + 1, y, 1); }
    }
    // Control panel strip: dark housing + blinking status LED + 2 mini round buttons
    for (let y = byT + 22; y <= byT + 31; y++) {
      for (let x = 89; x <= 122; x++) px(bodyBuf, x, y, 1);
    }
    const ledOn = (t % 12) < 9;
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      if (i * i + j * j <= 5) {
        px(bodyBuf, 115 + i, byT + 26 + j, ledOn ? 2 : (bayer(i, j) < 0.7 ? 1 : 2));
        px(bodyBuf, 104 + i, byT + 26 + j, 2);
        px(bodyBuf, 94 + i, byT + 26 + j, (i + j < 1) ? 2 : 1);
      }
    }

    // Deep dark front output slot cavity
    const sT = 87 + shakeY, sB = 105 + shakeY;
    for (let y = sT; y <= sB; y++) {
      for (let x = 37; x <= 119; x++) {
        if (y === sT && (x <= 39 || x >= 117)) continue;
        const dens = y < sT + 7 ? 0.96 : (x < 44 || x > 112 ? 0.85 : 0.72);
        px(bodyBuf, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }
    for (let x = 39; x <= 117; x++) px(bodyBuf, x, sB + 1, 1);

    // 3. Emerging crisp white printed sheet with neat abstract banner & horizontal bars (zero text!)
    const shT = 94 + shakeY, shB = Math.min(135, shT + outLen);
    for (let y = shT; y <= shB; y++) {
      const p = (y - shT) / 44;
      const hw = 31.0 + p * 5.0;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        let dens = 0.0;
        if (y < shT + 5) dens = 0.45;
        else if (y === shB) dens = 0.35;
        else if (x > cx + hw - 5) dens = 0.14;
        px(outBuf, x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }
    const bars = [
      { dy: 9, w: 21, h: 5, d: 0.95 },
      { dy: 18, w: 23, h: 3, d: 0.65 },
      { dy: 25, w: 25, h: 3, d: 0.48 },
      { dy: 32, w: 18, h: 3, d: 0.48 },
      { dy: 39, w: 23, h: 3, d: 0.65 }
    ];
    for (const b of bars) {
      const py = shT + b.dy;
      if (py + b.h > shB - 2) continue;
      for (let h = 0; h < b.h; h++) {
        for (let x = cx - b.w; x <= cx + b.w - 3; x++) {
          px(outBuf, x, py + h, bayer(x, py + h) < b.d ? 1 : 2);
        }
      }
    }

    composite(backBuf, 3);
    composite(bodyBuf, 3);
    composite(outBuf, 3);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_print_preview_mono;
},
function(){
const ui_camera_photo_mono = (() => {
  const S = 156;
  const N = S * S;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint8Array(N);

  const bayer = (x, y) => (BAYER[y & 3][x & 3] + 0.5) / 16;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < S - 4 && y < S - 4) buf[y * S + x] = c;
  }
  function rrectSDF(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - (hw - r);
    const qy = Math.abs(y - cy) - (hh - r);
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }
  function flare(cx, cy, r) {
    if (r < 2) return;
    for (let i = -r - 2; i <= r + 2; i++) {
      if (cy - 2 >= 4) out[(cy - 2) * S + (cx + i)] = INK;
      if (cy + 2 < S - 4) out[(cy + 2) * S + (cx + i)] = INK;
      if (cx - 2 >= 4) out[(cy + i) * S + (cx - 2)] = INK;
      if (cx + 2 < S - 4) out[(cy + i) * S + (cx + 2)] = INK;
    }
    for (let i = -r - 1; i <= r + 1; i++) {
      out[(cy - 1) * S + (cx + i)] = PAPER;
      out[(cy + 1) * S + (cx + i)] = PAPER;
      out[(cy + i) * S + (cx - 1)] = PAPER;
      out[(cy + i) * S + (cx + 1)] = PAPER;
    }
    for (let i = -r; i <= r; i++) { out[cy * S + (cx + i)] = PAPER; out[(cy + i) * S + cx] = PAPER; }
    if (r >= 9) {
      const d = Math.floor(r * 0.58);
      for (let i = 1; i <= d; i++) {
        out[(cy - i) * S + (cx - i)] = PAPER;
        out[(cy - i) * S + (cx + i)] = PAPER;
        out[(cy + i) * S + (cx - i)] = PAPER;
        out[(cy + i) * S + (cx + i)] = PAPER;
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);
    out.fill(0);

    const snap = t >= 11 && t <= 14;
    const btnDy = snap ? 4 : 0;
    const rec = (t === 13 || t === 14) ? 2 : 0;
    const flashPow = t >= 12 && t <= 19 ? [1.0, 1.0, 0.9, 0.7, 0.5, 0.3, 0.15, 0.05][t - 12] : 0;
    const blink = (t === 13 || t === 14) ? (t === 13 ? 0.55 : 0.25) : 1.0;

    const cx = 78, cy = 85 + rec;

    // 1. Top shutter button & viewfinder prism bulge
    for (let y = 32 + btnDy + rec; y <= 46 + rec; y++) {
      for (let x = 32; x <= 53; x++) {
        if (y === 32 + btnDy + rec && (x === 32 || x === 53)) continue;
        px(x, y, y <= 35 + btnDy + rec ? 2 : (x < 44 ? 2 : (bayer(x, y) < 0.6 ? 1 : 2)));
      }
    }
    for (let y = 30 + rec; y <= 48 + rec; y++) {
      const hw = y <= 32 + rec ? 17 : y <= 35 + rec ? 22 : 26;
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
        const dens = y <= 32 + rec ? 0.15 : (x < cx - 7 ? 0.45 : x > cx + 12 ? 0.92 : 0.72);
        px(x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }

    // 2. Main chunky dark-navy compact camera body
    for (let y = 39 + rec; y <= 131 + rec; y++) {
      for (let x = 14; x <= 142; x++) {
        const d = rrectSDF(x, y, cx, cy, 57.5, 40.2, 14.2);
        if (d > 0) continue;

        let dens = 0.76;
        if (y < 57 + rec) {
          // Lighter slate-metal top deck plate
          dens = y < 48 + rec ? 0.34 : 0.56;
          if (x > 119) dens = 0.85;
          if (y >= 46 + rec && y <= 48 + rec && x < 96) dens = 0.06;
        } else if (y >= 57 + rec && y <= 59 + rec) {
          dens = 0.98; // trim groove
        } else if (d > -5.5) {
          dens = (y > 115 + rec || x > 126) ? 0.96 : 0.38;
        } else {
          dens = x < 41 ? 0.66 : x < 106 ? 0.82 : 0.92;
        }

        // Ribbed left grip pad texture
        if (x >= 25 && x <= 37 && y >= 64 + rec && y <= 119 + rec) {
          px(x, y, ((x - 25) % 4) < 2 ? 1 : (bayer(x, y) < 0.45 ? 1 : 2));
          continue;
        }
        px(x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }

    // Self-timer indicator LED
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
      if (i * i + j * j <= 5) px(114 + i, 49 + rec + j, snap ? 2 : (i + j < 0 ? 2 : 1));
    }

    // 3. Glossy white rectangular FLASH lamp panel
    for (let y = 62 + rec; y <= 76 + rec; y++) {
      for (let x = 108; x <= 129; x++) {
        if ((y === 62 + rec || y === 76 + rec) && (x === 108 || x === 129)) continue;
        if (y <= 63 + rec || y >= 75 + rec || x <= 109 || x >= 128) {
          px(x, y, flashPow > 0.3 ? 2 : 1);
          continue;
        }
        px(x, y, flashPow > 0.25 ? 2 : (((x + y) % 6) < 2 ? 1 : 2));
      }
    }

    // 4. Big centerpiece round protruding camera lens
    const lcx = cx - 2, lcy = cy + 2;
    const rOut = 31.5;
    for (let y = Math.floor(lcy - rOut); y <= Math.ceil(lcy + rOut); y++) {
      for (let x = Math.floor(lcx - rOut); x <= Math.ceil(lcx + rOut); x++) {
        const dx = x - lcx, dy = y - lcy;
        const d = Math.hypot(dx, dy);
        if (d > rOut) continue;

        // Outer brushed silver bezel ring
        if (d > 26.2) {
          const l = -0.55 * dx / rOut - 0.62 * dy / rOut + 0.52;
          px(x, y, bayer(x, y) < (0.85 - l * 0.85) ? 1 : 2);
          continue;
        }
        // Dark ribbed focus collar
        if (d > 22.8) {
          const notch = ((Math.round(Math.atan2(dy, dx) * 14)) & 1) === 0;
          px(x, y, (dx + dy < 0 && notch) ? 2 : 1);
          continue;
        }
        // Inner bright chrome collar
        if (d > 20.2) {
          px(x, y, dx + dy < -4 ? 2 : 1);
          continue;
        }

        // Concave optical lens glass with aperture shutter blink
        if (blink < 1.0 && d > 20.2 * blink) { px(x, y, 1); continue; }
        let dens = 0.78;
        if (d < 7.8) dens = 0.98;
        else {
          if (dx < -2 && dy < -2 && d > 9.5 && d < 18.8) dens = 0.25;
          else if (dx > 3.5 && dy > 3.5 && d > 10.5 && d < 18.0) dens = 0.42;
          else dens = 0.68;
        }
        // Crisp glossy white lens specular pills
        if (Math.hypot(dx + 8.6, dy + 8.6) < 4.2) dens = 0.0;
        else if (Math.hypot(dx - 8.2, dy - 9.2) < 2.6) dens = 0.0;
        else if (Math.hypot(dx + 4.1, dy + 12.8) < 2.2) dens = 0.0;
        if (flashPow > 0.65 && d < 10.5) dens -= 0.45;
        px(x, y, bayer(x, y) < dens ? 1 : 2);
      }
    }

    // Crisp outer ink outline
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (buf[i]) { out[i] = buf[i] === 2 ? PAPER : INK; continue; }
        let edge = false;
        for (let oy = -3; oy <= 3 && !edge; oy++) {
          for (let ox = -3; ox <= 3; ox++) {
            if (ox * ox + oy * oy <= 9 && buf[(y + oy) * S + (x + ox)]) { edge = true; break; }
          }
        }
        if (edge) out[i] = INK;
      }
    }

    // Dramatic white flash burst flare radiating from flash lamp
    if (flashPow > 0) {
      flare(118, 69 + rec, Math.min(22, Math.round(flashPow * 22)));
    }
    if (t >= 22 && t <= 29) {
      const r = [0, 2, 4, 7, 5, 3, 0, 0][t - 22];
      if (r >= 2) flare(64, 76 + rec, r);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_camera_photo_mono;
}
]);
