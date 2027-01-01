window.pixelBatch("9091-hi",[
function(){
const body_open_hand_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const h2 = (x, y) => {
    let s = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.4) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#2d1921");
  const WHT = hex("#ffffff");
  const GOLD = hex("#ffe48c");
  const SKIN = ["#824139", "#a35748", "#c2705b", "#db8c72", "#eda98c", "#f7c2a6", "#ffd9c2", "#ffede0"].map(hex);
  const BLUSH = ["#d46c72", "#ed9494", "#ffc2be"].map(hex);
  const CREASE = hex("#a6584b");

  function capsule(px, py, x0, y0, r0, x1, y1, r1) {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((px - x0) * dx + (py - y0) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (x0 + dx * t), py - (y0 + dy * t)) - (r0 + (r1 - r0) * t);
  }
  const smin = (a, b, k) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  };

  // Sculpted hand segments in local wrist-pivot coords (pointing upward)
  const PARTS = [
    [-14.0, -6.0, 11.2, 15.5, -6.0, 11.2],
    [-21.5, -34.0, 16.0, 21.5, -37.0, 16.0],
    [-15.5, -52.5, 15.5, 18.0, -54.5, 15.5],
    [-16.0, -18.5, 12.2, 16.0, -18.5, 12.2],
    [-23.5, -35.0, 11.5, -44.8, -59.5, 9.0],
    [-15.8, -60.0, 8.6, -25.4, -104.0, 7.6],
    [-1.2, -63.5, 8.8, -2.2, -114.8, 7.9],
    [13.4, -61.5, 8.4, 19.6, -106.2, 7.4],
    [24.5, -54.0, 7.6, 37.8, -86.8, 6.7]
  ];
  const TIPS = [
    [-44.8, -59.5],
    [-25.4, -104.0],
    [-2.2, -114.8],
    [19.6, -106.2],
    [37.8, -86.8]
  ];

  function handSDF(lx, ly) {
    let d = 999;
    for (let i = 0; i < PARTS.length; i++) {
      const c = PARTS[i];
      const cd = capsule(lx, ly, c[0], c[1], c[2], c[3], c[4], c[5]);
      d = i < 5 ? smin(d, cd, 3.8) : smin(d, cd, 2.5);
    }
    return d;
  }

  // Pre-bake canonical local hand distance + shaded RGBA buffer once at init (ultra-fast per-frame!)
  const BW = 128, BH = 148;
  const oxB = 64, oyB = 132;
  const bake = new Uint32Array(BW * BH);
  const dGrid = new Float32Array(BW * BH);
  for (let j = 0; j < BH; j++) {
    const ly = j - oyB;
    for (let i = 0; i < BW; i++) {
      dGrid[j * BW + i] = handSDF(i - oxB, ly);
    }
  }
  for (let j = 2; j < BH - 2; j++) {
    const ly = j - oyB;
    for (let i = 2; i < BW - 2; i++) {
      const idx = j * BW + i;
      const d = dGrid[idx];
      if (d > 0) continue;
      const lx = i - oxB;
      const gx = dGrid[idx + 1] - dGrid[idx - 1];
      const gy = dGrid[idx + BW] - dGrid[idx - BW];
      const gl = Math.hypot(gx, gy) || 1;
      const nx = gx / gl, ny = gy / gl;
      const inner = Math.min(1, -d / 9.5);
      const nz = Math.sqrt(Math.max(0, inner));
      const tex = (h2(Math.floor(lx * 0.8), Math.floor(ly * 0.8)) - 0.5) * 0.03;

      let val = 0.44 + (-0.38 * nx - 0.46 * ny + 0.68 * nz) * 0.46 - (lx / 65) * 0.12 - (ly / 140) * 0.04 + tex;
      const thenar = Math.max(0, 1 - Math.hypot((lx + 15.5) / 14.5, (ly + 30.0) / 16.0));
      const hypothenar = Math.max(0, 1 - Math.hypot((lx - 14.5) / 12.5, (ly + 32.0) / 17.0));
      val += thenar * 0.14 + hypothenar * 0.11;
      const hollow = Math.max(0, 1 - Math.hypot((lx + 1.0) / 11.5, (ly + 42.0) / 12.0));
      val -= hollow * 0.09;
      if (ly > -9.0) val -= 0.18 + (ly + 9.0) * 0.025;
      if (d > -2.4 && (lx > 10 || ly > -28)) val -= 0.24;

      let col = pick(SKIN, clamp(val, 0.04, 0.99), i, j, 0.38);

      // Cute soft rosy finger pads on each rounded fingertip
      for (let k = 0; k < TIPS.length; k++) {
        const td = Math.hypot(lx - TIPS[k][0], ly - TIPS[k][1]);
        if (td < 5.6) {
          const bl = (lx - TIPS[k][0] < 0 && ly - TIPS[k][1] < 0) ? 0.90 : 0.50 + (1 - td / 5.6) * 0.20;
          col = td < 2.8 && lx < TIPS[k][0] && ly < TIPS[k][1] ? SKIN[7] : pick(BLUSH, bl, i, j, 0.28);
        }
      }

      // Clean natural curved palm creases (no crossing triangle!)
      // Heart line arching smoothly beneath fingers on right/center
      if (lx >= -10 && lx <= 24) {
        const hy = -57.5 + Math.pow((lx - 10) * 0.06, 2) * 8.0 + (lx < 4 ? (4 - lx) * 0.12 : 0);
        if (Math.abs(ly - hy) < 0.95) col = CREASE;
      }
      // Subtle life line curving gently outward from inner index base around thumb pad
      if (lx >= -18 && lx <= -2 && ly >= -44 && ly <= -18) {
        const t = (ly + 44) / 26;
        const lifeX = -15.5 + Math.sin(t * Math.PI * 0.62) * 12.2;
        if (Math.abs(lx - lifeX) < 0.95) col = CREASE;
      }
      // Subtle finger knuckle pips
      for (const [kx, ky] of [[-22.2, -79], [-1.8, -87], [17.2, -82], [32.0, -69], [-34.0, -49]]) {
        if (Math.abs(ly - ky) < 0.85 && Math.abs(lx - kx) < 3.6) col = SKIN[2];
      }
      if (Math.abs(ly + 16.0) < 0.9 && Math.abs(lx) < 12.5) col = CREASE;

      bake[idx] = col;
    }
  }

  function waveArc(side, ang, rad, col, thick) {
    const cx = 82, cy = 112;
    const base = side < 0 ? Math.PI + 0.52 : -0.52;
    for (let k = -0.22; k <= 0.22; k += 0.03) {
      const a = base + k + ang * 0.42;
      const mx = cx + Math.cos(a) * rad, my = cy + Math.sin(a) * rad;
      for (let dy = -thick; dy <= thick; dy++) {
        for (let dx = -thick; dx <= thick; dx++) {
          const px = Math.round(mx + dx), py = Math.round(my + dy);
          if (px > 5 && py > 5 && px < N - 5 && py < N - 5 && dx * dx + dy * dy <= thick * thick + 0.2) {
            scene[py * N + px] = col;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    part.fill(0);

    const wave = Math.sin((f / 24) * Math.PI * 2);
    const ang = wave * 0.175;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px0 = 82, py0 = 132, invS = 1 / 0.83;

    for (let y = 16; y <= 146; y++) {
      const dy = (y - py0) * invS;
      for (let x = 16; x <= 147; x++) {
        const dx = (x - px0) * invS;
        const bi = Math.round(dx * ca + dy * sa + oxB);
        const bj = Math.round(-dx * sa + dy * ca + oyB);
        if (bi >= 0 && bj >= 0 && bi < BW && bj < BH) {
          const col = bake[bj * BW + bi];
          if (col) part[y * N + x] = col;
        }
      }
    }

    for (let y = 14; y <= 148; y++) {
      for (let x = 14; x <= 149; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = INK;
      }
    }

    if (wave > 0.48) {
      waveArc(1, ang, 69, GOLD, 2);
      if (wave > 0.74) waveArc(1, ang, 75, WHT, 1);
    }
    if (wave < -0.48) {
      waveArc(-1, ang, 69, GOLD, 2);
      if (wave < -0.74) waveArc(-1, ang, 75, WHT, 1);
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_open_hand_hi;
},
function(){
const body_white_tooth_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.36) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#21213b");
  const WHT = hex("#ffffff");
  const GOLD = hex("#ffeb80");
  const ENAMEL = ["#7388b5", "#94a8cf", "#b4c5e3", "#cfdcf2", "#e4ecf9", "#f2f6fd", "#fafcff", "#ffffff"].map(hex);
  const GLINT_C = ["#3b9be8", "#7ed1ff", "#c7f0ff"].map(hex);

  const smin = (a, b, k) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  };
  const ellD = (x, y, cx, cy, rx, ry) => (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry);
  const capD = (x, y, x0, y0, r0, x1, y1, r1) => {
    const dx = x1 - x0, dy = y1 - y0;
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1);
    return Math.hypot(x - (x0 + dx * t), y - (y0 + dy * t)) - (r0 + (r1 - r0) * t);
  };

  function toothSDF(x, y) {
    const cL = ellD(x, y, 59.0, 50.0, 31.5, 29.5);
    const cR = ellD(x, y, 105.0, 50.0, 31.5, 29.5);
    let d = smin(cL, cR, 11.0);
    const belly = ellD(x, y, 82.0, 70.5, 45.5, 30.5);
    d = smin(d, belly, 10.2);
    const rL = capD(x, y, 56.5, 87.0, 21.5, 55.0, 128.0, 12.6);
    const rR = capD(x, y, 107.5, 87.0, 21.5, 109.0, 128.0, 12.6);
    d = smin(d, Math.min(rL, rR), 6.0);
    const cleft = capD(x, y, 82.0, 116.0, 8.8, 82.0, 152.0, 15.0);
    return Math.max(d, -cleft);
  }

  // Pre-bake base tooth sprite + static shading value field once at init for <0.4ms frames
  const base = new Uint32Array(N * N);
  const innerMask = new Uint8Array(N * N);
  const baseVal = new Float32Array(N * N);
  const dBuf = new Float32Array(N * N);
  for (let y = 12; y <= 152; y++) {
    for (let x = 18; x <= 146; x++) dBuf[y * N + x] = toothSDF(x, y);
  }
  for (let y = 14; y <= 150; y++) {
    for (let x = 20; x <= 144; x++) {
      const i = y * N + x;
      const d = dBuf[i];
      if (d > 0) continue;
      const gx = dBuf[i + 1] - dBuf[i - 1];
      const gy = dBuf[i + N] - dBuf[i - N];
      const gl = Math.hypot(gx, gy) || 1;
      const nx = gx / gl, ny = gy / gl;
      const inner = Math.min(1, -d / 11.5);
      const nz = Math.sqrt(Math.max(0, inner));
      let val = 0.54 + (-0.36 * nx - 0.44 * ny + 0.65 * nz) * 0.44 - ((y - 30) / 145) * 0.14;
      if (d > -3.5 && (nx > 0.25 || ny > 0.35)) val -= 0.28;
      if (y > 94 && Math.abs(x - 82) < 20) val -= 0.32 * (1 - Math.abs(x - 82) / 20);
      if (Math.abs(x - 82) < 16 && y > 28 && y < 54) {
        const dc = Math.abs(y - (38.5 - Math.abs(x - 82) * 0.26));
        if (dc < 2.6) val -= (1 - dc / 2.6) * 0.22;
      }
      baseVal[i] = val;
      if (d > -6.0 && d < -2.0 && x < 58 && y > 66 && y < 108) {
        base[i] = GLINT_C[2];
      } else if (Math.hypot((x - 54) / 10.2, (y - 47) / 14.5) <= 1.0 && inner > 0.24) {
        base[i] = WHT;
      } else if (Math.hypot((x - 53) / 4.4, (y - 70) / 5.4) <= 1.0) {
        base[i] = WHT;
      } else if (x >= 106 && x <= 118 && y >= 33 && y <= 42 && inner > 0.32) {
        base[i] = WHT;
      } else {
        innerMask[i] = 1;
        base[i] = pick(ENAMEL, clamp(val, 0.04, 0.99), x, y, 0.34);
      }
    }
  }
  const baked = base.slice();
  for (let y = 12; y <= 152; y++) {
    for (let x = 18; x <= 146; x++) {
      const i = y * N + x;
      if (!base[i] && (base[i - 1] || base[i + 1] || base[i - N] || base[i + N])) baked[i] = INK;
    }
  }

  function sparkle(cx, cy, r, onWhite) {
    if (r <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const rim = onWhite ? GLINT_C[0] : GLINT_C[1];
    const tip = onWhite ? GLINT_C[1] : GOLD;
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? tip : WHT;
      if (onWhite) {
        if (cx - k >= 6 && cy - 1 >= 6) scene[(cy - 1) * N + cx - k] = rim;
        if (cx - k >= 6 && cy + 1 < N - 6) scene[(cy + 1) * N + cx - k] = rim;
        if (cx + k < N - 6 && cy - 1 >= 6) scene[(cy - 1) * N + cx + k] = rim;
        if (cx + k < N - 6 && cy + 1 < N - 6) scene[(cy + 1) * N + cx + k] = rim;
        if (cy - k >= 6 && cx - 1 >= 6) scene[(cy - k) * N + cx - 1] = rim;
        if (cy - k >= 6 && cx + 1 < N - 6) scene[(cy - k) * N + cx + 1] = rim;
        if (cy + k < N - 6 && cx - 1 >= 6) scene[(cy + k) * N + cx - 1] = rim;
        if (cy + k < N - 6 && cx + 1 < N - 6) scene[(cy + k) * N + cx + 1] = rim;
      }
      if (cx - k >= 5) scene[cy * N + cx - k] = c;
      if (cx + k < N - 5) scene[cy * N + cx + k] = c;
      if (cy - k >= 5) scene[(cy - k) * N + cx] = c;
      if (cy + k < N - 5) scene[(cy + k) * N + cx] = c;
    }
    scene[cy * N + cx] = WHT;
    if (r >= 5) {
      scene[(cy - 1) * N + cx - 1] = WHT; scene[(cy - 1) * N + cx + 1] = WHT;
      scene[(cy + 1) * N + cx - 1] = WHT; scene[(cy + 1) * N + cx + 1] = WHT;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    const gleam = ((f % 48) / 48) * 164 - 24;
    const bob = Math.round(Math.sin((f / 48) * Math.PI * 2) * 1.8);

    for (let y = 12; y <= 152; y++) {
      const sy = y + bob;
      if (sy < 6 || sy >= N - 6) continue;
      for (let x = 18; x <= 146; x++) {
        const i = y * N + x;
        const c = baked[i];
        if (!c) continue;
        if (innerMask[i]) {
          const diag = (x - 34) * 0.72 + (y - 24) * 0.58 - gleam;
          if (Math.abs(diag) < 10.5) {
            scene[sy * N + x] = pick(ENAMEL, clamp(baseVal[i] + (1 - Math.abs(diag) / 10.5) * 0.30, 0.04, 0.99), x, sy, 0.30);
            continue;
          }
        }
        scene[sy * N + x] = c;
      }
    }

    const s1 = f < 16 ? [0, 2, 5, 7, 10, 12, 10, 8, 5, 3, 2, 1, 0, 0, 0, 0][f] : 0;
    const s2 = f >= 14 && f < 31 ? [0, 2, 5, 7, 10, 12, 10, 8, 5, 3, 2, 1, 0, 0, 0, 0, 0][f - 14] : 0;
    const s3 = f >= 30 && f < 47 ? [0, 2, 5, 7, 10, 12, 10, 8, 5, 3, 2, 1, 0, 0, 0, 0, 0][f - 30] : 0;

    sparkle(51, 34 + bob, s1, true);
    sparkle(114, 70 + bob, s2, true);
    sparkle(46, 104 + bob, s3, false);
    if (f >= 23 && f <= 31) sparkle(128, 36 + bob, [0, 2, 4, 5, 4, 2, 1, 0, 0][f - 23], false);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_white_tooth_hi;
},
function(){
const body_brain_idea_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.38) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#2b1426");
  const WHT = hex("#ffffff");
  const PINK = ["#7d2a4d", "#a63d63", "#c9587a", "#e67796", "#f798b2", "#ffb9cc", "#ffd9e3", "#fff3f7"].map(hex);
  const STEM = ["#8a3d56", "#b05570", "#cf728b"].map(hex);
  const IDEA = ["#a8620c", "#d98d14", "#ffb924", "#ffde59", "#fff4ad", "#ffffff"].map(hex);

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };
  const flush = (edge, xA, yA, xB, yB) => {
    for (let y = yA; y <= yB; y++) {
      for (let x = xA; x <= xB; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edge;
      }
    }
    part.fill(0);
  };

  // Pre-render the canonical plush twin-hemisphere brain with soft curved sulci creases once at init!
  const brainBase = new Uint32Array(N * N);
  const cxB = 82, cyB = 97;
  const blobs = [
    [-25.5, -19.5, 25.0, 22.5],
    [-31.5, 1.5, 25.5, 23.0],
    [-22.0, 18.2, 23.0, 20.0],
    [25.5, -19.5, 25.0, 22.5],
    [31.5, 1.5, 25.5, 23.0],
    [22.0, 18.2, 23.0, 20.0]
  ];
  // Base silhouette & pillowy brain shading
  for (let y = 46; y <= 142; y++) {
    for (let x = 20; x <= 144; x++) {
      const lx = x - cxB, ly = y - cyB;
      let best = 999;
      for (let k = 0; k < blobs.length; k++) {
        const b = blobs[k];
        const d = Math.hypot((lx - b[0]) / b[2], (ly - b[1]) / b[3]);
        if (d < best) best = d;
      }
      if (best > 1.0 || (Math.abs(lx) < 2.2 && Math.abs(ly) > 29)) continue;
      const lit = 0.48 - (lx / 60) * 0.18 - (ly / 46) * 0.28 + (1 - best) * 0.36;
      part[y * N + x] = pick(PINK, clamp(lit, 0.12, 0.94), x, y, 0.38);
    }
  }
  // Cute soft curved sulcus grooves carved gently into each rounded pink lobe (not heavy fists!)
  function groove(pts, width, darkIdx, hiIdx) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
        for (let dy = -Math.ceil(width); dy <= Math.ceil(width); dy++) {
          for (let dx = -Math.ceil(width); dx <= Math.ceil(width); dx++) {
            const d = Math.hypot(dx, dy);
            if (d > width) continue;
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            if (part[py * N + px]) {
              part[py * N + px] = d < width * 0.62 ? PINK[darkIdx] : PINK[Math.max(darkIdx, 1)];
            }
          }
        }
        // Subtle sunlit upper rim cushion hugging each crease
        const hx = Math.round(cx), hy = Math.round(cy - width - 1.5);
        if (part[hy * N + hx]) part[hy * N + hx] = PINK[hiIdx];
        if (part[(hy - 1) * N + hx]) part[(hy - 1) * N + hx] = PINK[Math.min(7, hiIdx + 1)];
      }
    }
  }
  // Smooth organic C-shaped brain gyri creases mirrored gently left & right
  for (const s of [-1, 1]) {
    // Upper frontal curl
    groove([[cxB + s * 10, cyB - 24], [cxB + s * 24, cyB - 24], [cxB + s * 32, cyB - 14], [cxB + s * 27, cyB - 6]], 1.8, 1, 5);
    // Mid winding wave sulcus
    groove([[cxB + s * 42, cyB - 2], [cxB + s * 29, cyB + 2], [cxB + s * 16, cyB - 6], [cxB + s * 9, cyB + 4]], 1.9, 1, 5);
    // Lower temporal curl
    groove([[cxB + s * 12, cyB + 14], [cxB + s * 24, cyB + 12], [cxB + s * 34, cyB + 20]], 1.8, 1, 5);
    // Extra inner lobe dimple
    groove([[cxB + s * 22, cyB + 24], [cxB + s * 14, cyB + 28]], 1.6, 1, 4);
  }
  // Gentle central longitudinal sulcus dividing left & right brain halves
  for (let y = cyB - 36; y <= cyB + 32; y++) {
    const wx = Math.round(Math.sin(y * 0.22) * 1.1);
    part[y * N + cxB + wx] = PINK[0];
    part[y * N + cxB + wx - 1] = PINK[1];
    part[y * N + cxB + wx + 1] = PINK[1];
  }
  // Glossy specular arcs on upper crowns
  for (let dx = -8; dx <= 8; dx++) {
    const px = cxB - 24 + dx, py = Math.round(cyB - 30 + dx * dx * 0.045);
    if (part[py * N + px]) part[py * N + px] = PINK[7];
    if (part[(py + 1) * N + px]) part[(py + 1) * N + px] = PINK[6];
  }
  for (let dx = -7; dx <= 7; dx++) {
    const px = cxB + 23 + dx, py = Math.round(cyB - 30 + dx * dx * 0.045);
    if (part[py * N + px]) part[py * N + px] = PINK[7];
    if (part[(py + 1) * N + px]) part[(py + 1) * N + px] = PINK[6];
  }
  brainBase.set(part);
  part.fill(0);

  // Pre-bake brain stem
  const stemBase = new Uint32Array(N * N);
  for (let y = 120; y <= 143; y++) {
    const w = 10.2 - (y - 120) * 0.32;
    for (let x = Math.round(cxB - w); x <= Math.round(cxB + w); x++) {
      const nx = (x - cxB) / w;
      stemBase[y * N + x] = pick(STEM, clamp(0.62 - nx * 0.42 - (y > 137 ? 0.25 : 0), 0.06, 0.92), x, y, 0.3);
    }
  }

  function star(cx, cy, r) {
    if (r <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    if (cx < 7 || cy < 7 || cx >= N - 7 || cy >= N - 7) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.5 ? IDEA[3] : WHT;
      scene[cy * N + cx + k] = c;
      scene[(cy + k) * N + cx] = c;
    }
    const core = Math.floor(r * 0.3);
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) {
        scene[(cy + dy) * N + cx + dx] = WHT;
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    const pulse = Math.sin((f / 24) * Math.PI * 2);
    const invSc = 1 / (1.0 + pulse * 0.042);

    // 1. Brain stem
    part.fill(0);
    for (let y = 119; y <= 144; y++) {
      for (let x = 70; x <= 94; x++) {
        if (stemBase[y * N + x]) part[y * N + x] = stemBase[y * N + x];
      }
    }
    flush(INK, 68, 118, 96, 146);

    // 2. Smoothly pulsing plush brain (nearest lookup from pre-baked crisp sprite)
    for (let y = 46; y <= 142; y++) {
      const sy = Math.round((y - cyB) * invSc + cyB);
      if (sy < 46 || sy > 142) continue;
      for (let x = 20; x <= 144; x++) {
        const sx = Math.round((x - cxB) * invSc + cxB);
        if (sx < 20 || sx > 144) continue;
        const c = brainBase[sy * N + sx];
        if (c) part[y * N + x] = c;
      }
    }
    flush(INK, 18, 44, 146, 144);

    // 3. Radiant golden eureka spark burst popping above the brain
    const glow = 0.5 + 0.5 * pulse;
    const spY = 29;
    const coreR = 6.2 + glow * 2.6;
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const euc = Math.hypot(dx, dy);
        const man = Math.abs(dx) + Math.abs(dy);
        if (euc <= coreR) ppx(cxB + dx, spY + dy, euc < coreR * 0.52 ? WHT : IDEA[4]);
        else if (man <= 14 + glow * 4 && (Math.abs(dx) <= 2.4 || Math.abs(dy) <= 2.4)) {
          ppx(cxB + dx, spY + dy, man < 10 ? IDEA[3] : IDEA[2]);
        }
      }
    }
    flush(IDEA[0], 62, 10, 102, 48);

    const rayS = 18 + Math.round(glow * 3.5);
    const rayL = 7 + Math.round(glow * 4.5);
    const angs = [-Math.PI * 0.5, -Math.PI * 0.78, -Math.PI * 0.22, -Math.PI * 0.94, -Math.PI * 0.06];
    for (let i = 0; i < angs.length; i++) {
      const a = angs[i];
      for (let k = rayS; k <= rayS + rayL - (i & 1) * 2; k++) {
        const rx = Math.round(cxB + Math.cos(a) * k);
        const ry = Math.round(spY + 7 + Math.sin(a) * k);
        if (rx > 6 && ry > 6 && rx < N - 6 && ry < N - 6) {
          const c = k < rayS + 2 ? WHT : k < rayS + 5 ? IDEA[3] : IDEA[2];
          scene[ry * N + rx] = c; scene[ry * N + rx + 1] = c;
          if (k < rayS + 4) scene[(ry + 1) * N + rx] = c;
        }
      }
    }

    const m1 = (f + 4) % 24;
    if (m1 < 12) star(31, 48 - Math.floor(m1 * 1.4), [1, 3, 5, 7, 6, 5, 3, 2, 1, 0, 0, 0][m1]);
    const m2 = (f + 16) % 24;
    if (m2 < 12) star(133, 50 - Math.floor(m2 * 1.4), [1, 3, 5, 7, 6, 5, 3, 2, 1, 0, 0, 0][m2]);
    const m3 = (f + 10) % 24;
    if (m3 < 10) star(115, 28 - Math.floor(m3 * 0.7), [0, 2, 4, 5, 4, 3, 2, 1, 0, 0][m3]);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_brain_idea_hi;
},
function(){
const body_lungs_breath_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const h2 = (x, y) => {
    let s = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.4) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#2a1420");
  const WHT = hex("#ffffff");
  const CORAL = ["#6b1e30", "#912d40", "#b84050", "#db5a64", "#f2787a", "#ff9d98", "#ffc4be", "#ffe6e1"].map(hex);
  const TRACH = ["#586f8c", "#7c94b0", "#a1b8d1", "#c5d8eb", "#e3effa", "#f7fbff"].map(hex);
  const AIR = ["#7dd3ff", "#c4efff", "#f2fcff"].map(hex);
  const BRONCH = hex("#ffd4d4");

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };
  const tube = (x0, y0, x1, y1, col, rad) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const mx = x0 + (x1 - x0) * t, my = y0 + (y1 - y0) * t;
      const rr = Math.ceil(rad);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= rad * rad + 0.25) ppx(mx + dx, my + dy, col);
        }
      }
    }
  };
  const flush = (edge) => {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edge;
      }
    }
    part.fill(0);
  };

  function lungSDF(x, y, side, cx, cy, sx, sy) {
    const lx = (x - cx) * side;
    const ly = y - cy;
    const cShift = 29.8 + ly * 0.16;
    const rx = (25.0 + Math.max(0, ly * 0.12)) * sx;
    const ry = 45.5 * sy;
    const nx = (lx - cShift) / rx;
    const ny = ly / ry;
    const innerFlat = lx < 14.5 ? (14.5 - lx) * 0.24 : 0;
    let d = Math.hypot(nx, ny) - 1.0 + innerFlat * 0.11;
    if (ny > 0.60 && Math.abs(nx) < 0.72) {
      d += (0.72 - Math.abs(nx)) * (ny - 0.60) * 0.85;
    }
    return d;
  }

  // Pre-bake rest-state lung lobes & ringed trachea once at init for ultra-fast smooth breathing animation
  function makeLobe(side, glowBright) {
    const buf = new Uint32Array(N * N);
    part.fill(0);
    const cx = 82, cy = 92;
    const xA = side < 0 ? 12 : 84, xB = side < 0 ? 80 : 152;
    for (let y = 32; y <= 148; y++) {
      for (let x = xA; x <= xB; x++) {
        const d = lungSDF(x, y, side, cx, cy, 1.0, 1.0);
        if (d > 0) continue;
        const lx = (x - cx) * side, ly = y - cy;
        const inner = Math.min(1, -d * 2.2);
        const alveo = (h2(Math.floor(x * 0.55), Math.floor(y * 0.55)) - 0.5) * 0.055;
        let val = 0.44 - ((x - cx) / 62) * 0.16 - (ly / 48) * 0.22 + inner * 0.36 + (glowBright ? 0.07 : 0) + alveo;
        if (d > -0.10 && (x > cx + 8 || ly > 20)) val -= 0.26;
        if (side === -1) {
          if (Math.abs(ly - (lx * -0.38 + 11.0)) < 1.35 && d < -0.13) val -= 0.34;
        } else {
          if (Math.abs(ly - (lx * -0.35 + 4.5)) < 1.35 && d < -0.13) val -= 0.34;
          if (Math.abs(ly - (lx * 0.25 + 15.5)) < 1.25 && lx > 24 && d < -0.15) val -= 0.32;
        }
        const hx = (x - (cx + side * 29 - 4.5)) / 8.0, hy = (y - (cy - 24)) / 13.5;
        if (Math.hypot(hx, hy) <= 1.0 && d < -0.22) val = Math.max(val, side === -1 ? 0.94 : 0.84);
        ppx(x, y, pick(CORAL, clamp(val, 0.04, 0.98), x, y, 0.40));
      }
    }
    const bCol = glowBright ? WHT : BRONCH;
    tube(cx + side * 14, 72, cx + side * 34, 84, bCol, 1.4);
    tube(cx + side * 34, 84, cx + side * 41, 72, bCol, 1.0);
    tube(cx + side * 34, 84, cx + side * 39, 102, bCol, 1.0);
    tube(cx + side * 34, 84, cx + side * 27, 109, bCol, 1.0);
    tube(cx + side * 39, 102, cx + side * 43, 112, bCol, 0.7);
    for (let y = 30; y <= 150; y++) {
      for (let x = xA - 2; x <= xB + 2; x++) {
        const i = y * N + x;
        if (part[i]) buf[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) buf[i] = INK;
      }
    }
    part.fill(0);
    return buf;
  }

  const LOBE_L0 = makeLobe(-1, false), LOBE_L1 = makeLobe(-1, true);
  const LOBE_R0 = makeLobe(1, false), LOBE_R1 = makeLobe(1, true);

  const trachBuf = new Uint32Array(N * N);
  {
    const cx = 82;
    part.fill(0);
    tube(cx - 2, 60, cx - 24, 75, TRACH[2], 5.4);
    tube(cx + 2, 60, cx + 24, 75, TRACH[1], 5.4);
    tube(cx - 2, 58, cx - 24, 73, TRACH[4], 2.2);
    tube(cx + 2, 58, cx + 24, 73, TRACH[3], 2.2);
    for (let y = 24; y <= 65; y++) {
      const rPhase = (y - 24) % 8, isRing = rPhase < 4;
      for (let dx = -7.5; dx <= 7.5; dx += 0.7) {
        const nx = dx / 7.5;
        let val = (isRing ? 0.68 : 0.42) - nx * 0.34 + Math.exp(-Math.pow(nx + 0.38, 2) * 8) * 0.28;
        if (rPhase === 4) val -= 0.14;
        ppx(cx + dx, y, pick(TRACH, clamp(val, 0.08, 0.99), Math.round(cx + dx), y, 0.25));
      }
    }
    for (let dx = -8; dx <= 8; dx++) {
      ppx(cx + dx, 22, TRACH[5]);
      ppx(cx + dx, 23, Math.abs(dx) < 6 ? TRACH[0] : TRACH[3]);
      if (Math.abs(dx) < 5) ppx(cx + dx, 24, TRACH[0]);
    }
    for (let y = 20; y <= 82; y++) {
      for (let x = 50; x <= 114; x++) {
        const i = y * N + x;
        if (part[i]) trachBuf[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) trachBuf[i] = INK;
      }
    }
    part.fill(0);
  }
  void flush;

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    const breath = 0.5 - 0.5 * Math.cos((f / 48) * Math.PI * 2);
    const invSX = 1 / (0.94 + breath * 0.17);
    const invSY = 1 / (0.96 + breath * 0.095);
    const cx = 82, cy = 92 - breath * 2.8;
    const L = breath > 0.52 ? LOBE_L1 : LOBE_L0;
    const R = breath > 0.52 ? LOBE_R1 : LOBE_R0;

    for (let y = 30; y <= 150; y++) {
      const sy = Math.round((y - cy) * invSY + 92);
      if (sy < 30 || sy > 150) continue;
      for (let x = 10; x <= 154; x++) {
        const sx = Math.round((x - cx) * invSX + cx);
        if (sx < 10 || sx > 154) continue;
        const c = sx <= 82 ? L[sy * N + sx] : R[sy * N + sx];
        if (c) scene[y * N + x] = c;
      }
    }

    for (let y = 20; y <= 82; y++) {
      for (let x = 50; x <= 114; x++) {
        const c = trachBuf[y * N + x];
        if (c) scene[y * N + x] = c;
      }
    }

    if (f < 22) {
      const dy = Math.floor((f / 22) * 11);
      if (9 + dy < 20) {
        scene[(9 + dy) * N + (cx - 4)] = AIR[0]; scene[(10 + dy) * N + (cx - 4)] = AIR[1];
        scene[(8 + dy) * N + (cx + 4)] = AIR[1]; scene[(9 + dy) * N + (cx + 4)] = WHT;
      }
    } else if (f >= 26 && f < 44) {
      const dy = Math.floor(((f - 26) / 18) * 10);
      const y = 18 - dy;
      if (y > 8) {
        scene[y * N + (cx - 5)] = AIR[0]; scene[(y - 1) * N + (cx - 5)] = AIR[1];
        scene[y * N + (cx + 5)] = AIR[1]; scene[(y - 1) * N + (cx + 5)] = WHT;
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_lungs_breath_hi;
},
function(){
const body_footprint_pair_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const h2 = (x, y) => {
    let s = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.4) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#2c1721");
  const WHT = hex("#ffffff");
  const GOLD = hex("#fff099");

  const REST = ["#692e2b", "#8a423a", "#ad5c4d", "#cc7760", "#e3967a", "#f5b699", "#ffd8c2", "#ffede0"].map(hex);
  const LIT = ["#823a2f", "#a8543f", "#cf7252", "#ed9468", "#ffb682", "#ffd2a6", "#ffebcc", "#fff8e8"].map(hex);

  const smin = (a, b, k) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  };
  const ellD = (x, y, cx, cy, rx, ry) => (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1) * Math.min(rx, ry);

  const TOES = [
    [-12.2, -37.5, 9.0, 10.4],
    [0.5, -40.8, 6.1, 7.5],
    [10.2, -36.8, 5.6, 6.8],
    [18.2, -30.5, 5.1, 6.1],
    [24.4, -22.2, 4.6, 5.4]
  ];

  // Natural softer inner arch curve (gentler waist, no sharp bite!)
  function footSDF(tx, ly) {
    const ball = ellD(tx, ly, 0.2, -8.5, 21.6, 18.8);
    const bridge = ellD(tx, ly, 6.2, 15.0, 14.5, 20.0);
    const heel = ellD(tx, ly, 1.0, 33.2, 16.5, 18.0);
    let d = smin(ball, bridge, 8.8);
    d = smin(d, heel, 9.0);
    const archCut = ellD(tx, ly, -19.2, 14.0, 9.5, 14.8);
    d = Math.max(d, -archCut);
    for (const [cx0, cy0, rx, ry] of TOES) {
      const td = ellD(tx, ly, cx0, cy0, rx, ry);
      if (td < d) d = td;
    }
    return d;
  }

  // Pre-bake left & right canonical footprints (rest + lit variants) once at init (<1ms per frame!)
  const FW = 76, FH = 124, FCX = 38, FCY = 62;
  function makeFoot(side, isLit) {
    const pal = isLit ? LIT : REST;
    const glow = isLit ? 0.85 : 0.0;
    const ang = side * 0.14;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const buf = new Uint32Array(FW * FH);
    const dMap = new Float32Array(FW * FH);
    for (let j = 0; j < FH; j++) {
      const dy = j - FCY;
      for (let i = 0; i < FW; i++) {
        const dx = i - FCX;
        const tx = (dx * ca + dy * sa) * side;
        const ly = -dx * sa + dy * ca;
        dMap[j * FW + i] = footSDF(tx, ly);
      }
    }
    for (let j = 2; j < FH - 2; j++) {
      const dy = j - FCY;
      for (let i = 2; i < FW - 2; i++) {
        const dx = i - FCX;
        const idx = j * FW + i;
        const d = dMap[idx];
        if (d > 0) continue;
        const tx = (dx * ca + dy * sa) * side;
        const ly = -dx * sa + dy * ca;
        const gx = dMap[idx + 1] - dMap[idx - 1];
        const gy = dMap[idx + FW] - dMap[idx - FW];
        const gl = Math.hypot(gx, gy) || 1;
        const nx = gx / gl, ny = gy / gl;
        const inner = Math.min(1, -d / 7.2);
        const nz = Math.sqrt(Math.max(0, inner));
        const grain = (h2(Math.floor(dx * 0.8), Math.floor(dy * 0.8)) - 0.5) * 0.04;
        let val = 0.42 + (-0.36 * nx - 0.46 * ny + 0.66 * nz) * 0.46 + glow * 0.15 + grain;
        if (d > -2.0 && (dx > 0 || dy > 0)) val -= 0.24;
        if (Math.hypot(tx + 13.5, ly + 40.0) <= 3.0) val = Math.max(val, isLit ? 0.99 : 0.90);
        if (Math.hypot(tx + 4.4, ly + 13.4) <= 4.0 && inner > 0.45) val = Math.max(val, 0.88);
        buf[idx] = pick(pal, clamp(val, 0.04, 0.99), i, j, 0.36);
      }
    }
    const outF = buf.slice();
    for (let j = 1; j < FH - 1; j++) {
      for (let i = 1; i < FW - 1; i++) {
        const idx = j * FW + i;
        if (!buf[idx] && (buf[idx - 1] || buf[idx + 1] || buf[idx - FW] || buf[idx + FW])) outF[idx] = INK;
      }
    }
    return outF;
  }

  const L_REST = makeFoot(-1, false), L_LIT = makeFoot(-1, true);
  const R_REST = makeFoot(1, false), R_LIT = makeFoot(1, true);

  function blitFoot(ox, oy, sprite, sc) {
    const invS = 1 / sc;
    const hw = Math.ceil((FW * 0.5) * sc), hh = Math.ceil((FH * 0.5) * sc);
    for (let dy = -hh; dy <= hh; dy++) {
      const py = oy + dy;
      if (py < 5 || py >= N - 5) continue;
      const bj = Math.round(dy * invS + FCY);
      if (bj < 0 || bj >= FH) continue;
      for (let dx = -hw; dx <= hw; dx++) {
        const px = ox + dx;
        if (px < 5 || px >= N - 5) continue;
        const bi = Math.round(dx * invS + FCX);
        if (bi < 0 || bi >= FW) continue;
        const c = sprite[bj * FW + bi];
        if (c) scene[py * N + px] = c;
      }
    }
  }

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.55 ? col : WHT;
      scene[y * N + x + k] = c;
      scene[(y + k) * N + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    part.fill(0);

    let lB = 0, rB = 0;
    if (f >= 2 && f <= 18) lB = Math.sin(((f - 2) / 16) * Math.PI);
    if (f >= 26 && f <= 42) rB = Math.sin(((f - 26) / 16) * Math.PI);

    const lY = Math.round(73 - lB * 8.5);
    const rY = Math.round(94 - rB * 8.5);
    blitFoot(51, lY, lB > 0.35 ? L_LIT : L_REST, 0.94 + lB * 0.075);
    blitFoot(111, rY, rB > 0.35 ? R_LIT : R_REST, 0.94 + rB * 0.075);

    if (lB > 0.25) {
      star(29, lY - 34, lB > 0.72 ? 7 : lB > 0.45 ? 5 : 3, GOLD);
      const d = 6 + Math.round(lB * 7);
      scene[(lY - 46 - d) * N + 41] = WHT; scene[(lY - 46 - d) * N + 42] = WHT;
      scene[(lY - 49 - d) * N + 56] = GOLD; scene[(lY - 49 - d) * N + 57] = GOLD;
    }
    if (rB > 0.25) {
      star(135, rY - 34, rB > 0.72 ? 7 : rB > 0.45 ? 5 : 3, GOLD);
      const d = 6 + Math.round(rB * 7);
      scene[(rY - 46 - d) * N + 101] = WHT; scene[(rY - 46 - d) * N + 102] = WHT;
      scene[(rY - 49 - d) * N + 116] = GOLD; scene[(rY - 49 - d) * N + 117] = GOLD;
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return body_footprint_pair_hi;
},
function(){
const sci_test_tube_rack_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const h2 = (x, y) => {
    let s = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
  };
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.36) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#221524");
  const WHT = hex("#ffffff");

  const WOOD = ["#301911", "#4a2718", "#69381f", "#8a4d29", "#ab6636", "#c9854c", "#e6ab6e", "#f7cfa0"].map(hex);
  const BRASS = ["#6e460d", "#a66f1b", "#d99f2e", "#f7d05c", "#fff4b8"].map(hex);
  const GLASS = ["#537796", "#7aa0bd", "#a4c6de", "#cbe4f5", "#e6f5ff", "#ffffff"].map(hex);
  const LIQS = {
    red:   ["#520c1c", "#7d1428", "#ab2133", "#d4363e", "#f25852", "#ff8b7d", "#ffccc2"].map(hex),
    blue:  ["#0d2552", "#143d7d", "#1e59ab", "#2d7dd4", "#4ba6f2", "#82ccff", "#c9edff"].map(hex),
    green: ["#0b3624", "#125739", "#1b7d4e", "#28a662", "#42cc78", "#7ce89e", "#c9ffdb"].map(hex)
  };

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };
  const woodBox = (x0, y0, w, h, shadeBias, grainHoriz) => {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const x = x0 + i, y = y0 + j;
        const g = grainHoriz
          ? Math.sin(y * 0.42 + vnoise(x * 0.08, y * 0.18) * 5.0) * 0.10
          : Math.sin(x * 0.46 + vnoise(x * 0.18, y * 0.08) * 5.0) * 0.10;
        let v = shadeBias + g;
        if (j === 0) v += 0.24;
        else if (j === 1) v += 0.12;
        else if (j === h - 1) v -= 0.28;
        if (i === 0 && !grainHoriz) v += 0.18;
        if (i === w - 1 && !grainHoriz) v -= 0.22;
        ppx(x, y, pick(WOOD, clamp(v, 0.04, 0.99), x, y, 0.34));
      }
    }
  };
  const flush = (edge) => {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edge;
      }
    }
    part.fill(0);
  };

  function drawTube(cx, yTop, yBot, liqTop, pal, f, phase) {
    const hw = 10.8;
    part.fill(0);

    for (let y = yTop; y <= yBot; y++) {
      let half = hw;
      if (y > yBot - hw) {
        const dy = y - (yBot - hw);
        half = Math.sqrt(Math.max(0, hw * hw - dy * dy));
      }
      const wave = Math.sin((f / 24) * Math.PI * 2 + phase) * 1.6;
      for (let x = Math.ceil(cx - half); x <= Math.floor(cx + half); x++) {
        const nx = (x - cx) / (half || 1);
        const surfY = liqTop + Math.sin(nx * 2.5 + (f / 24) * Math.PI * 2 + phase) * 1.45 + wave * 0.4;

        if (y >= surfY) {
          const depth = (y - surfY) / (yBot - surfY || 1);
          let v = 0.56 - nx * 0.30 - depth * 0.12;
          if (y < surfY + 4.4) v = Math.abs(nx) > 0.72 ? 0.62 : 0.90; // bright glowing meniscus
          else if (y > yBot - 5.2) v -= 0.20;
          // U-bottom internal caustic bounce highlight
          if (y >= yBot - 11 && y <= yBot - 5 && nx > -0.68 && nx < -0.05) v += 0.34;
          // Borosilicate glass wall reflection streaks across liquid
          if (Math.abs(nx + 0.52) < 0.14 && y < yBot - 5) v = 0.96;
          if (Math.abs(nx - 0.76) < 0.08 && y < yBot - 8) v = Math.max(v, 0.76);
          ppx(x, y, pick(pal, clamp(v, 0.05, 0.99), x, y, 0.32));
        } else {
          let v = 0.50 - nx * 0.24 + Math.exp(-Math.pow(nx + 0.50, 2) * 14) * 0.54 + Math.exp(-Math.pow(nx - 0.74, 2) * 20) * 0.24;
          if (Math.abs(nx) > 0.85) v = nx < 0 ? 0.78 : 0.22;
          ppx(x, y, pick(GLASS, clamp(v, 0.06, 0.99), x, y, 0.26));
        }
      }
    }

    // Rising effervescent bubbles + popping meniscus droplets
    for (let b = 0; b < 4; b++) {
      const cyc = ((f + phase * 6 + b * 12) % 48) / 48;
      const by = Math.round(yBot - 5 - cyc * (yBot - liqTop + 10));
      const bx = Math.round(cx + Math.sin(cyc * Math.PI * 2 + b * 1.9) * 4.2);
      const r = b === 0 ? 2.4 : b === 1 ? 1.8 : 1.4;
      if (by > liqTop + 2 && by < yBot - 3) {
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) ppx(bx + dx, by + dy, dx < 0 && dy < 0 ? WHT : d > r - 0.8 ? pal[6] : pal[4]);
          }
        }
      } else if (by <= liqTop && by >= liqTop - 12) {
        ppx(bx, by, b % 2 === 0 ? WHT : pal[6]);
        if (b === 0) { ppx(bx + 1, by, pal[6]); ppx(bx, by - 1, WHT); }
      }
    }

    // Flared thick rolled glass top lip
    for (let x = Math.round(cx - 14.5); x <= Math.round(cx + 14.5); x++) {
      const nx = (x - cx) / 14.5;
      ppx(x, yTop - 1, Math.abs(nx) < 0.72 && nx < 0.2 ? WHT : GLASS[4]);
      ppx(x, yTop, pick(GLASS, clamp(0.84 - nx * 0.32, 0.2, 0.99), x, yTop, 0.2));
      ppx(x, yTop + 1, pick(GLASS, clamp(0.32 + Math.abs(nx) * 0.3, 0.1, 0.8), x, yTop + 1, 0.2));
      ppx(x, yTop + 2, GLASS[0]);
    }
    flush(INK);
  }

  function brassPin(px, py) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 2.3) continue;
        ppx(px + dx, py + dy, pick(BRASS, clamp(0.75 - dx * 0.18 - dy * 0.22, 0.1, 0.99), px + dx, py + dy, 0.15));
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    // 1. Rear hardwood rack structure (drawn behind test tubes)
    part.fill(0);
    woodBox(28, 56, 108, 12, 0.28, true);
    woodBox(24, 41, 13, 94, 0.32, false);
    woodBox(127, 41, 13, 94, 0.26, false);
    woodBox(22, 123, 120, 17, 0.36, true);
    woodBox(22, 137, 25, 8, 0.26, true);
    woodBox(117, 137, 25, 8, 0.24, true);
    flush(INK);

    // 2. Three crystal borosilicate test tubes with vibrant sloshing liquids
    drawTube(49, 25, 121, 70, LIQS.red, f, 0.0);
    drawTube(82, 25, 121, 58, LIQS.blue, f, 2.1);
    drawTube(115, 25, 121, 75, LIQS.green, f, 4.2);

    // 3. Front clamping hardwood rack posts, crossbar & base plinth
    part.fill(0);
    woodBox(19, 39, 15, 96, 0.54, false);
    woodBox(130, 39, 15, 96, 0.44, false);
    woodBox(28, 63, 108, 12, 0.56, true);
    woodBox(19, 125, 126, 15, 0.52, true);
    brassPin(26, 69); brassPin(137, 69);
    brassPin(26, 132); brassPin(137, 132);
    flush(INK);

    // Crisp sparkling glint above center blue tube
    if (f >= 14 && f <= 24) {
      const r = [1, 3, 5, 7, 6, 4, 3, 2, 1, 0, 0][f - 14];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? LIQS.blue[6] : WHT;
        scene[29 * N + 74 + k] = c;
        scene[(29 + k) * N + 74] = c;
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_test_tube_rack_hi;
},
function(){
const sci_glass_beaker_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.34) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#181f33");
  const WHT = hex("#ffffff");
  const GLASS = ["#4a6e91", "#7097ba", "#99bee0", "#c2dff5", "#e2f3ff", "#f7fcff"].map(hex);
  const BLUE = ["#0c2454", "#123c82", "#1a5cb0", "#2680de", "#47a8f5", "#7ecbff", "#bae8ff", "#e8f8ff"].map(hex);

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };

  const BUBBLES = [
    { x0: 60, phase: 0, speed: 1, r: 4.8 },
    { x0: 87, phase: 16, speed: 1, r: 5.8 },
    { x0: 106, phase: 31, speed: 1, r: 3.9 },
    { x0: 72, phase: 22, speed: 2, r: 3.4 },
    { x0: 97, phase: 8, speed: 2, r: 3.7 }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);
    part.fill(0);

    const cx = 84, hw = 43.5;
    const yRim = 32, yBot = 132, liqY = 66;

    // 1. Thick refractive cylindrical borosilicate beaker & sloshing cobalt liquid
    for (let y = yRim; y <= yBot + 10; y++) {
      let curHW = hw;
      if (y > yBot - 5) {
        const dy = (y - (yBot - 5)) / 14.5;
        if (dy > 1) continue;
        curHW = hw * Math.sqrt(Math.max(0, 1 - dy * dy * 0.16));
      }
      for (let x = Math.ceil(cx - curHW); x <= Math.floor(cx + curHW); x++) {
        const nx = (x - cx) / (curHW || 1);
        const botCurve = (1 - nx * nx) * 5.8;
        const localBot = yBot + botCurve;
        if (y > localBot + 5.2) continue;

        const wF = Math.sin(nx * 2.8 + (f / 24) * Math.PI * 2) * 3.2 + Math.cos((f / 48) * Math.PI * 2) * 1.4;
        const frontArc = liqY + Math.sqrt(Math.max(0, 1 - nx * nx * 0.85)) * 7.2 + wF;
        const backArc = liqY - Math.sqrt(Math.max(0, 1 - nx * nx * 0.85)) * 6.0 - wF * 0.5;

        let col;
        if (y >= localBot - 3.6) {
          // Refractive thick curved glass bottom base
          const v = clamp(0.56 - nx * 0.36 - (y - localBot) * 0.08, 0.04, 0.96);
          col = pick(GLASS, v, x, y, 0.28);
        } else if (y >= frontArc) {
          const depth = (y - frontArc) / (localBot - frontArc || 1);
          if (Math.abs(nx) > 0.875) {
            col = pick(nx < 0 ? GLASS : BLUE, nx < 0 ? 0.86 : 0.14, x, y, 0.22);
          } else {
            let v = 0.62 - nx * 0.24 - depth * 0.34;
            // Bright front meniscus crest edge
            if (y - frontArc < 2.8 && Math.abs(nx) < 0.9) v = 0.94;
            // Luminous curved internal caustic glow along lower fluid floor
            if (depth > 0.78 && depth < 0.90 && nx > -0.58 && nx < 0.28) v += 0.34;
            col = pick(BLUE, clamp(v, 0.04, 0.99), x, y, 0.34);
          }
        } else if (y >= backArc && Math.abs(nx) < 0.91) {
          // Top elliptical perspective liquid surface
          let v = 0.86 - nx * 0.16;
          if (y - backArc < 2.4) v -= 0.26;
          col = pick(BLUE, clamp(v, 0.25, 0.99), x, y, 0.28);
        } else {
          // Hollow clear upper glass cylinder wall
          let v = 0.56 - nx * 0.20 + Math.exp(-Math.pow(nx + 0.56, 2) * 14) * 0.42;
          if (Math.abs(nx) > 0.84) v = nx < 0 ? 0.88 : 0.14;
          col = pick(GLASS, clamp(v, 0.06, 0.99), x, y, 0.28);
        }

        // Bold crisp vertical glass reflection strip on front-left wall
        if (x >= cx - 29 && x <= cx - 22 && y >= yRim + 9 && y <= yBot - 5) {
          const bandC = x >= cx - 27 && x <= cx - 24;
          col = bandC ? WHT : (y >= frontArc ? BLUE[6] : GLASS[4]);
        }
        // Subtle narrow secondary cyan bounce strip on right glass wall
        if (x >= cx + 33 && x <= cx + 35 && y >= yRim + 12 && y <= yBot - 9) {
          col = y >= frontArc ? BLUE[4] : GLASS[4];
        }
        ppx(x, y, col);
      }
    }

    // 2. Flared rounded top rim ellipse & graceful left pouring spout lip
    for (let x = cx - hw - 14; x <= cx + hw + 5; x++) {
      if (x < cx - hw) {
        const t = (cx - hw - x) / 14.0;
        const sy = yRim + 1.2 - t * 2.0;
        ppx(x, sy - 2, GLASS[4]); ppx(x, sy - 1, WHT);
        ppx(x, sy, WHT); ppx(x, sy + 1, GLASS[2]);
        ppx(x, sy + 2, GLASS[1]); ppx(x, sy + 3, GLASS[0]);
        continue;
      }
      const nx = (x - cx) / hw;
      if (Math.abs(nx) > 1.07) continue;
      const arc = Math.sqrt(Math.max(0, 1 - Math.min(1, nx * nx))) * 9.2;
      const backY = yRim - arc, frontY = yRim + arc;
      ppx(x, backY - 2, GLASS[4]); ppx(x, backY - 1, GLASS[5]); ppx(x, backY, GLASS[2]); ppx(x, backY + 1, GLASS[1]);
      ppx(x, frontY - 2, GLASS[4]); ppx(x, frontY - 1, nx < 0.25 ? WHT : GLASS[4]);
      ppx(x, frontY, nx < 0.3 ? WHT : GLASS[3]); ppx(x, frontY + 1, GLASS[1]); ppx(x, frontY + 2, GLASS[0]);
    }

    // 3. White ceramic enamel graduation tick marks (zero text/numbers!)
    for (let i = 0; i < 5; i++) {
      const ty = 54 + i * 17;
      const major = (i & 1) === 0;
      const len = major ? 22 : 13;
      for (let k = 0; k < len; k++) {
        ppx(cx + 3 + k, ty, WHT);
        ppx(cx + 3 + k, ty + 1, k === 0 ? WHT : (ty >= liqY + 4 ? BLUE[7] : GLASS[5]));
        if (major && k < 18) ppx(cx + 3 + k, ty + 2, ty >= liqY + 4 ? BLUE[1] : GLASS[0]);
      }
    }

    // 4. Glossy effervescent bubbles rising & bursting at meniscus
    for (const b of BUBBLES) {
      const t = (((f * b.speed) + b.phase) % 48) / 48;
      const by = Math.round(yBot - 5 - t * (yBot - liqY + 14));
      const bx = Math.round(b.x0 + Math.sin(t * Math.PI * 2) * 3.4);
      if (by > liqY + 3 && by < yBot - 3) {
        const r = b.r;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d = Math.hypot(dx, dy);
            if (d > r) continue;
            let col = BLUE[5];
            if (dx < -r * 0.15 && dy < -r * 0.15 && d < r * 0.72) col = WHT;
            else if (d > r - 1.2) col = dx + dy > 0 ? BLUE[7] : BLUE[4];
            ppx(bx + dx, by + dy, col);
          }
        }
      } else if (by <= liqY + 3 && by >= liqY - 10) {
        ppx(bx, by, WHT);
        ppx(bx + 1, by, BLUE[7]);
        ppx(bx, by - 1, WHT);
      }
    }

    // Flush crisp dark-navy outline
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = INK;
      }
    }

    // Sparkling glint popping near pouring spout
    if (f >= 18 && f <= 28) {
      const r = [0, 2, 4, 6, 7, 5, 4, 2, 1, 0, 0][f - 18];
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) > r * 0.55 ? BLUE[6] : WHT;
        scene[29 * N + 38 + k] = c;
        scene[(29 + k) * N + 38] = c;
      }
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_glass_beaker_hi;
},
function(){
const sci_pipette_petri_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const h2 = (x, y) => {
    let s = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    s = Math.imul(s ^ (s >>> 13), 1274126177);
    return ((s ^ (s >>> 16)) >>> 0) / 4294967296;
  };
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.34) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#1b1c2e");
  const WHT = hex("#ffffff");
  const GLASS = ["#4a6e91", "#7097ba", "#99bee0", "#c2dff5", "#e2f3ff", "#ffffff"].map(hex);
  const BLUE = ["#0d2b5c", "#14458c", "#1f66bd", "#318ce3", "#57b5fa", "#91d6ff", "#ccf0ff", "#f2fbff"].map(hex);
  const RUBBER = ["#591222", "#821e31", "#ab2f40", "#d1464f", "#ed6a6b", "#ff9b96", "#ffd4cf"].map(hex);

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };
  const flush = (edge) => {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edge;
      }
    }
    part.fill(0);
  };

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    let squeeze = 0;
    if (f <= 11) squeeze = Math.sin((f / 11) * Math.PI * 0.5);
    else if (f <= 18) squeeze = Math.cos(((f - 11) / 7) * Math.PI * 0.5);

    const pcx = 82, pcy = 120;
    const prx = 59.5, pry = 21.5;
    const wallH = 15.8;

    // 1. Wide 3/4 oval crystal glass Petri dish filled with blue liquid
    part.fill(0);
    for (let y = Math.floor(pcy); y <= Math.ceil(pcy + pry + wallH); y++) {
      for (let x = Math.ceil(pcx - prx); x <= Math.floor(pcx + prx); x++) {
        const nx = (x - pcx) / prx;
        const nyB = (y - (pcy + wallH)) / pry;
        const dBot = Math.hypot(nx, nyB);
        if (y <= pcy + wallH && Math.abs(nx) <= 1.0) {
          let v = 0.50 - nx * 0.28 - (y - pcy) * 0.015;
          if (y >= pcy + wallH - 3.0) v -= 0.24;
          ppx(x, y, pick(dBot > 0.90 ? GLASS : BLUE, clamp(v, 0.06, 0.96), x, y, 0.3));
        } else if (dBot <= 1.0) {
          let v = 0.44 - nx * 0.26;
          if (dBot > 0.88) {
            ppx(x, y, pick(GLASS, clamp(0.28 - nx * 0.22, 0.06, 0.85), x, y, 0.26));
          } else {
            ppx(x, y, pick(BLUE, clamp(v, 0.06, 0.88), x, y, 0.3));
          }
        }
      }
    }

    // Inner bright aqua culture surface + expanding concentric ripples
    for (let y = Math.ceil(pcy - pry); y <= Math.floor(pcy + pry); y++) {
      for (let x = Math.ceil(pcx - prx); x <= Math.floor(pcx + prx); x++) {
        const nx = (x - pcx) / prx;
        const ny = (y - pcy) / pry;
        const d = Math.hypot(nx, ny);
        if (d > 1.0) continue;

        if (d > 0.89) {
          const rimV = ny < 0.22 && nx < 0.32 ? 0.96 : ny < 0 ? 0.80 : 0.44;
          ppx(x, y, pick(GLASS, rimV, x, y, 0.22));
          continue;
        }
        let v = d > 0.80 ? (ny < 0 ? 0.26 : 0.72) : 0.58 - nx * 0.14 - ny * 0.12;
        if (f >= 23 && f <= 45) {
          const t1 = (f - 23) / 18;
          if (t1 < 1.0 && Math.abs(d - t1 * 0.82) < 0.065) {
            ppx(x, y, ny > 0 || t1 < 0.42 ? WHT : BLUE[6]);
            continue;
          }
          if (f >= 29) {
            const t2 = (f - 29) / 16;
            if (t2 < 1.0 && Math.abs(d - t2 * 0.74) < 0.055) {
              ppx(x, y, BLUE[6]);
              continue;
            }
          }
        }
        ppx(x, y, pick(BLUE, clamp(v, 0.14, 0.98), x, y, 0.32));
      }
    }

    // Specular curved glass highlight streak along front-left wall
    for (let x = Math.round(pcx - 42); x <= Math.round(pcx - 21); x++) {
      const nx = (x - pcx) / prx;
      const sy = Math.round(pcy + Math.sqrt(Math.max(0, 1 - nx * nx)) * pry + 7.2);
      ppx(x, sy, WHT); ppx(x, sy + 1, WHT);
      ppx(x, sy + 2, BLUE[5]); ppx(x, sy + 3, BLUE[4]);
    }
    flush(INK);

    // 2. Splash crown ticks right as droplet strikes surface
    if (f >= 23 && f <= 28) {
      const sp = f - 23;
      const col = sp < 3 ? WHT : BLUE[5];
      const off = 5 + sp * 4;
      const h = Math.round(10 - sp * 1.6);
      for (let s = 0; s < 3; s++) {
        scene[(pcy - h + s) * N + Math.round(pcx - off)] = col;
        scene[(pcy - h + s) * N + Math.round(pcx + off)] = col;
        if (sp <= 2) scene[(pcy - h - 4 + s) * N + pcx] = WHT;
      }
    }

    // 3. Precision glass dropper pipette with velvety coral-red rubber squeeze bulb
    const pipY = Math.round(squeeze * 2.4);
    part.fill(0);

    for (let y = 18 + pipY; y <= 45 + pipY; y++) {
      const t = (y - (18 + pipY)) / 27.0;
      const baseH = t < 0.55 ? 7.8 + Math.sin((t / 0.55) * Math.PI * 0.5) * 7.6 : 15.4 - (t - 0.55) * 12.6;
      const half = Math.max(5.5, baseH - squeeze * (2.8 - Math.abs(t - 0.45) * 3.5));
      for (let x = Math.ceil(pcx - half); x <= Math.floor(pcx + half); x++) {
        const nx = (x - pcx) / (half || 1);
        const matte = (h2(x, y) - 0.5) * 0.04;
        let v = 0.56 - nx * 0.36 + matte;
        if (y >= 40 + pipY) v -= 0.16;
        if (nx > -0.68 && nx < -0.22 && t > 0.15 && t < 0.48) v += 0.28;
        if (nx > -0.58 && nx < -0.34 && t > 0.21 && t < 0.36) v = 0.99;
        ppx(x, y, pick(RUBBER, clamp(v, 0.06, 0.99), x, y, 0.32));
      }
    }
    // Molded flange collar gripping glass stem
    for (let y = 44 + pipY; y <= 48 + pipY; y++) {
      for (let x = pcx - 12; x <= pcx + 12; x++) {
        const nx = (x - pcx) / 12;
        const v = clamp(0.60 - nx * 0.38 - (y >= 47 + pipY ? 0.22 : 0), 0.08, 0.96);
        ppx(x, y, pick(RUBBER, v, x, y, 0.26));
      }
    }

    // Tapered borosilicate glass pipette nozzle filled with luminous blue reagent
    for (let y = 49 + pipY; y <= 84 + pipY; y++) {
      const half = y > 64 + pipY ? 7.8 - ((y - (64 + pipY)) / 20.0) * 5.0 : 7.8;
      const liqLv = 54 + pipY + (f >= 12 && f <= 30 ? 3.5 : 0);
      for (let x = Math.ceil(pcx - half); x <= Math.floor(pcx + half); x++) {
        const nx = (x - pcx) / (half || 1);
        if (y >= liqLv) {
          let v = 0.62 - nx * 0.30 + (Math.abs(nx + 0.50) < 0.18 ? 0.36 : 0);
          ppx(x, y, pick(BLUE, clamp(v, 0.10, 0.99), x, y, 0.26));
        } else {
          let v = 0.62 - nx * 0.28 + (Math.abs(nx + 0.50) < 0.18 ? 0.38 : 0);
          ppx(x, y, pick(GLASS, clamp(v, 0.10, 0.99), x, y, 0.24));
        }
      }
    }
    flush(INK);

    // 4. Growing & falling teardrop reagent droplet
    if (f <= 22) {
      part.fill(0);
      let dropY = 88 + pipY, rx = 4.8, ry = 5.8;
      if (f <= 11) {
        const g = f / 11;
        rx = 2.6 + g * 3.4; ry = 3.2 + g * 4.6;
        dropY = 86 + pipY + g * 4.2;
      } else {
        const t = (f - 11) / 11;
        dropY = 90 + t * t * 31.0;
        rx = 5.1; ry = 7.4 + t * 2.0;
      }
      for (let dy = -Math.ceil(ry + 2); dy <= Math.ceil(ry + 2); dy++) {
        for (let dx = -Math.ceil(rx + 2); dx <= Math.ceil(rx + 2); dx++) {
          const taper = dy < 0 ? 1 + (dy / ry) * 0.55 : 1;
          const d = Math.hypot(dx / (rx * Math.max(0.25, taper)), dy / ry);
          if (d > 1) continue;
          if (dx < 0 && dy < 1.2 && dy > -2.4 && d < 0.72) {
            ppx(pcx + dx, dropY + dy, WHT);
          } else {
            const v = clamp(0.62 + (dy / ry) * 0.24 - (dx / rx) * 0.28, 0.08, 0.99);
            ppx(pcx + dx, dropY + dy, pick(BLUE, v, Math.round(pcx + dx), Math.round(dropY + dy), 0.24));
          }
        }
      }
      flush(INK);
    }

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_pipette_petri_hi;
},
function(){
const sci_prism_rainbow_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.34) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#1d1936");
  const WHT = hex("#ffffff");
  const GOLD = hex("#fff49e");

  const GLASS = ["#3e618f", "#648fbd", "#8db8de", "#b8dbf5", "#dcf1ff", "#f7fcff"].map(hex);
  const BEAM = ["#8db2e3", "#cbe4fc", "#eef7ff", "#ffffff"].map(hex);

  const BANDS = [
    ["#e62c44", "#ff6b78", "#ffc2c8"],
    ["#f5741d", "#ffa857", "#ffe0b8"],
    ["#f5d220", "#ffe96e", "#fff9bd"],
    ["#2bbf5a", "#66e388", "#c2ffd1"],
    ["#1faef5", "#6bd1ff", "#c7f0ff"],
    ["#315ce8", "#7095ff", "#bfd1ff"],
    ["#8c3de0", "#bd7eff", "#e6ccff"]
  ].map(a => a.map(hex));

  const ppx = (x, y, c) => {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 5 && iy >= 5 && ix < N - 5 && iy < N - 5) part[iy * N + ix] = c;
  };

  function inTri(px, py, a, b, c) {
    const sgn = (p1, p2, p3) => (p1[0] - p3[0]) * (p2[1] - p3[1]) - (p2[0] - p3[0]) * (p1[1] - p3[1]);
    const d1 = sgn([px, py], a, b), d2 = sgn([px, py], b, c), d3 = sgn([px, py], c, a);
    return !(((d1 < 0) || (d2 < 0) || (d3 < 0)) && ((d1 > 0) || (d2 > 0) || (d3 > 0)));
  }

  function star(cx, cy, r, col) {
    if (r <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    if (cx < 6 || cy < 6 || cx >= N - 6 || cy >= N - 6) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.55 ? col : WHT;
      scene[cy * N + cx + k] = c;
      scene[(cy + k) * N + cx] = c;
    }
    const core = Math.floor(r * 0.3);
    for (let dy = -core; dy <= core; dy++) {
      for (let dx = -core; dx <= core; dx++) {
        scene[(cy + dy) * N + cx + dx] = WHT;
      }
    }
  }

  const A = [75, 31], B = [32, 124], D = [107, 129];
  const E = [88, 36], F = [120, 119];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene.fill(0);

    const pulsePos = (f / 48) * 68;
    const wavePhase = (f / 24) * Math.PI * 2;

    // 1. Luminous white incident beam from lower-left entering left crystal facet
    part.fill(0);
    for (let x = 12; x <= 61; x++) {
      const t = (x - 12) / 49.0;
      const cy = 107 - t * 31.5;
      const hw = 4.6 + Math.sin(t * Math.PI) * 0.8;
      for (let dy = -Math.ceil(hw); dy <= Math.ceil(hw); dy++) {
        const y = Math.round(cy + dy);
        const core = Math.abs(dy) <= 2.2;
        const pulse = Math.abs((x - 12) - (pulsePos % 52)) < 5.5;
        ppx(x, y, pulse || core ? WHT : BEAM[1]);
      }
    }
    for (let y = 58; y < 122; y++) {
      for (let x = 10; x < 63; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = BEAM[0];
      }
    }
    part.fill(0);

    // 2. Waving 7-band rainbow dispersion fan emerging from right facet
    for (let x = 86; x <= 151; x++) {
      const t = (x - 86) / 65.0;
      const wave = Math.sin(t * 5.2 - wavePhase) * 2.2 * t;
      const yTop = 65.5 - t * 14.5 + wave;
      const yBot = 87.5 + t * 41.5 + wave;
      for (let y = Math.ceil(yTop); y <= Math.floor(yBot); y++) {
        const frac = clamp((y - yTop) / (yBot - yTop || 1), 0, 0.999);
        const bi = Math.floor(frac * 7);
        const shim = Math.sin(t * 8.5 - wavePhase + bi * 0.72);
        const bPal = BANDS[bi];
        const edgeBand = Math.abs((frac * 7) - bi - 0.5) > 0.38;
        ppx(x, y, shim > 0.78 ? bPal[2] : shim > 0.25 || !edgeBand ? bPal[1] : bPal[0]);
      }
    }
    for (let y = 40; y < 142; y++) {
      for (let x = 84; x < 154; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - N] || part[i + N]) scene[i] = INK;
      }
    }
    part.fill(0);

    // 3. Heavy optical-grade equilateral triangular glass prism with beveled side facet
    for (let y = 28; y <= 134; y++) {
      for (let x = 72; x <= 125; x++) {
        if (inTri(x, y, A, E, F) || inTri(x, y, A, F, D)) {
          let col = pick(GLASS, clamp(0.62 - (y - 30) * 0.0055, 0.14, 0.88), x, y, 0.28);
          if (y >= 63 && y <= 92 && x >= 83 && x <= 108) {
            const bi = clamp(Math.floor(((y - 63) / 29) * 7), 0, 6);
            col = BANDS[bi][1];
          }
          ppx(x, y, col);
        }
      }
    }

    for (let y = 28; y <= 134; y++) {
      for (let x = 28; x <= 112; x++) {
        if (!inTri(x, y, A, B, D)) continue;
        const u = (x - 32) / 75.0, v = (y - 31) / 98.0;
        let val = 0.72 - u * 0.24 - v * 0.34;
        if (v > 0.82) val -= 0.20;
        let col = pick(GLASS, clamp(val, 0.10, 0.96), x, y, 0.32);

        // Internal refracted white-to-spectrum fan beam inside prism crystal
        if (x >= 51 && x <= 97 && y >= 64 && y <= 95) {
          const tIn = (x - 51) / 46.0;
          const yLo = 75.5 - tIn * 8.5, yHi = 78.0 + tIn * 12.2;
          if (y >= yLo && y <= yHi) {
            if (x < 68) col = WHT;
            else {
              const frac = clamp((y - yLo) / (yHi - yLo || 1), 0, 0.999);
              col = BANDS[Math.floor(frac * 7)][x < 78 ? 2 : 1];
            }
          }
        }

        // Sharp crystalline diagonal specular streak along left face
        if (Math.abs((y - 36) - (75 - x) * 2.08) < 2.8 && y < 109) col = WHT;
        // Crisp inner bevel bounce along lower edge
        if (y >= 119 && y <= 124 && x > 43 && x < 98) col = GLASS[4];
        ppx(x, y, col);
      }
    }

    // Crisp luminous facet ridge separating front and right crystal faces
    for (let i = 0; i <= 98; i++) {
      const t = i / 98;
      ppx(A[0] + (D[0] - A[0]) * t, A[1] + (D[1] - A[1]) * t, WHT);
      ppx(A[0] + (D[0] - A[0]) * t + 1, A[1] + (D[1] - A[1]) * t, GLASS[4]);
    }
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = INK;
      }
    }

    // 4. Sparkling prism apex & rainbow spectrum starlights
    if (f >= 4 && f <= 14) star(75, 29, [1, 3, 5, 7, 6, 4, 3, 2, 1, 0, 0][f - 4], WHT);
    if (f >= 18 && f <= 28) star(131, 66, [0, 2, 4, 7, 6, 4, 3, 2, 1, 0, 0][f - 18], GOLD);
    if (f >= 32 && f <= 42) star(138, 109, [0, 2, 4, 6, 5, 3, 2, 1, 0, 0, 0][f - 32], WHT);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_prism_rainbow_hi;
},
function(){
const sci_dna_helix_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const scene = new Uint32Array(N * N);
  const part = new Uint32Array(N * N);

  const pack = (r, g, b) => (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  const hex = (h) => { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const b4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const pick = (r, v, x, y, amt = 0.34) => {
    const d = (b4[((y & 3) << 2) | (x & 3)] / 16 - 0.46875) * amt;
    return r[clamp(Math.floor(v * r.length + d), 0, r.length - 1)];
  };

  const INK = hex("#1b1429");
  const WHT = hex("#ffffff");
  const GOLD_S = hex("#fff3a3");

  const BLUE = ["#0d2252", "#143880", "#1e55b5", "#2d7be0", "#54a4f7", "#8ccbff", "#c9ebff", "#f2faff"].map(hex);
  const RED = ["#520e1e", "#7a172b", "#a82436", "#d4363e", "#f25852", "#ff8d80", "#ffc9c2", "#fff0ed"].map(hex);
  const YEL = ["#754a0a", "#a66f14", "#d69a22", "#f5c43b", "#ffe375", "#fff7c4"].map(hex);
  const GRN = ["#0b3b26", "#13613e", "#1e8c54", "#33ba6c", "#6de392", "#c4ffd4"].map(hex);
  const BOND = ["#6d7a96", "#9aa8c4", "#cbd5e8", "#f2f6ff", "#ffffff"].map(hex);

  function bead(cx, cy, r, pal, depth) {
    const rr = Math.ceil(r);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > r + 0.15) continue;
        const x = Math.round(cx + dx), y = Math.round(cy + dy);
        if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) continue;
        const nd = d / (r || 1);
        const nz = Math.sqrt(Math.max(0, 1 - nd * nd));
        const spec = Math.max(0, -0.36 * (dx / r) - 0.44 * (dy / r) + 0.82 * nz);
        let v = 0.28 + 0.56 * Math.max(0, -0.44 * (dx / r) - 0.52 * (dy / r) + 0.65 * nz) + depth * 0.20;
        if (spec > 0.94 && depth > -0.15) v = 0.99;
        part[y * N + x] = pick(pal, clamp(v, 0.04, 0.99), x, y, 0.28);
      }
    }
  }

  const flush = (edge) => {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (part[i]) scene[i] = part[i];
        else if (part[i - 1] || part[i + 1] || part[i - N] || part[i + N]) scene[i] = edge;
      }
    }
    part.fill(0);
  };

  function star(x, y, r, col) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x >= N - 6 || y >= N - 6) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) > r * 0.55 ? col : WHT;
      scene[y * N + x + k] = c;
      scene[(y + k) * N + x] = c;
    }
  }

  const CX = 82, CY = 82;
  const TILT = 0.44;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);
  const HALF_LEN = 53.0;
  const AMP = 30.8;
  const toScreen = (u, v) => [CX + u * CT - v * ST, CY + u * ST + v * CT];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    scene.fill(0);

    const rot = (f * Math.PI * 2) / 36;
    const drawList = [];

    // 9 alternating emerald-green & golden-yellow nucleotide base-pair rungs with silver hydrogen-bond joint
    const RUNGS = 9;
    for (let i = 0; i < RUNGS; i++) {
      const frac = i / (RUNGS - 1);
      const v = -HALF_LEN + 6.0 + frac * (HALF_LEN * 2 - 12.0);
      const ang = frac * Math.PI * 2.2 + rot;
      const uA = Math.sin(ang) * AMP, zA = Math.cos(ang);
      const uB = -uA, zB = -zA;
      const swap = (i & 1) === 1;
      const steps = 16;
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const u = uA + (uB - uA) * t;
        const z = zA + (zB - zA) * t;
        const [px, py] = toScreen(u, v);
        const pal = t < 0.45 ? (swap ? GRN : YEL) : t > 0.55 ? (swap ? YEL : GRN) : BOND;
        drawList.push({ z: z - 0.14, x: px, y: py, r: 4.8 + z * 0.65, pal, d: z });
      }
    }

    // Twin continuous glossy sugar-phosphate helical backbone ribbons (blue & ruby-red)
    const STEPS = 66;
    for (let i = 0; i <= STEPS; i++) {
      const frac = i / STEPS;
      const v = -HALF_LEN + frac * (HALF_LEN * 2);
      const ang = frac * Math.PI * 2.2 + rot;

      const uA = Math.sin(ang) * AMP, zA = Math.cos(ang);
      const [ax, ay] = toScreen(uA, v);
      drawList.push({ z: zA, x: ax, y: ay, r: 7.4 + zA * 1.65, pal: BLUE, d: zA });

      const uB = -uA, zB = -zA;
      const [bx, by] = toScreen(uB, v);
      drawList.push({ z: zB, x: bx, y: by, r: 7.4 + zB * 1.65, pal: RED, d: zB });
    }

    drawList.sort((a, b) => a.z - b.z);

    // Split back half and front half so foreground twists overlap cleanly with crisp inner outlines
    part.fill(0);
    for (const it of drawList) {
      if (it.z <= 0) bead(it.x, it.y, it.r, it.pal, it.d);
    }
    flush(INK);

    part.fill(0);
    for (const it of drawList) {
      if (it.z > 0) bead(it.x, it.y, it.r, it.pal, it.d);
    }
    flush(INK);

    // Floating twinkling science sparkle motes
    if (f >= 4 && f <= 14) star(38, 41, [1, 3, 5, 7, 6, 4, 3, 2, 1, 0, 0][f - 4], GOLD_S);
    if (f >= 20 && f <= 30) star(127, 117, [1, 3, 5, 7, 6, 4, 3, 2, 1, 0, 0][f - 20], WHT);
    if (f >= 12 && f <= 20) star(118, 39, [0, 2, 4, 5, 4, 2, 1, 0, 0][f - 12], BLUE[6]);

    out.set(scene);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sci_dna_helix_hi;
}
]);
