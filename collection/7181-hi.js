window.pixelBatch("7181-hi",[
function(){
const crystal_ice_cave_glow_hi = (() => {
  // 青い氷が透き通る氷河洞窟内　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.48) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length + b * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  const CK = hex("#101730");
  const CW = hex("#ffffff");
  const GLOW_C = hex("#e8faff");
  const ICE = R("#0b1538", "#122459", "#19367d", "#234da3", "#3168c9", "#4788e6", "#64abf2", "#88c9fa", "#b0e2ff", "#d4f2ff", "#f0fcff");

  const cx = 82, cy = 89;
  function inArch(x, y) {
    const baseY = 141;
    if (y > baseY || y < 19) return false;
    if (y >= 82) {
      const taper = (y - 82) / (baseY - 82);
      const hw = 66 - Math.pow(taper, 3) * 8.5;
      return Math.abs(x - cx) <= hw;
    }
    const u = (x - cx) / 66;
    const v = (y - 82) / 61;
    return u * u + v * v <= 1;
  }

  // Precompute tunnel arch pixels & foreground overlay mask for super-fast per-frame lighting
  const archMask = new Uint8Array(N * N);
  const tunnelPixels = [];
  const staticFg = new Uint32Array(N * N);
  const fgMask = new Uint8Array(N * N);

  for (let y = 16; y <= 145; y++) {
    for (let x = 12; x <= 152; x++) {
      if (!inArch(x, y)) continue;
      const i = y * N + x;
      archMask[i] = 1;
      const dx = x - cx, dy = y - cy;
      const dist = Math.hypot(dx, dy * 1.15);
      const norm = dist / 67.5;
      const n = snoise(x * 0.08, y * 0.08);
      const ang = Math.atan2(dy, dx);
      if (y >= 111) {
        const fDist = (y - 111) / 31;
        tunnelPixels.push({ i, x, y, kind: 2, dx, fDist, n });
      } else if (dist < 19.5) {
        tunnelPixels.push({ i, x, y, kind: 1, dist, n });
      } else {
        const facet = Math.sin(ang * 10 + norm * 3.4 + n * 1.4) * 0.065;
        const rib = Math.sin(norm * 24 + n * 1.8) * 0.085;
        const vein = Math.abs(snoise(x * 0.14 + 5, y * 0.14 - 2) - 0.5) < 0.03 ? 0.14 : 0;
        tunnelPixels.push({ i, x, y, kind: 0, norm, baseMod: rib + facet + vein + (hash2(x, y) - 0.5) * 0.04 });
      }
    }
  }

  // Draw crisp translucent hanging icicles along cave ceiling onto static foreground layer
  const icicles = [
    [34, 52, 23, 5.2], [47, 39, 19, 4.4], [61, 31, 15, 3.8],
    [79, 27, 21, 4.8], [98, 31, 16, 4.0], [114, 39, 20, 4.6], [126, 51, 18, 4.2]
  ];
  for (const [ix, iy, len, baseW] of icicles) {
    for (let k = 0; k < len; k++) {
      const w = Math.max(0, 1 - k / len) * baseW;
      for (let dx = -Math.ceil(w); dx <= Math.ceil(w); dx++) {
        if (Math.abs(dx) > w) continue;
        const tx = ix + dx, ty = iy + k;
        if (!archMask[ty * N + tx]) continue;
        const i = ty * N + tx;
        fgMask[i] = 1;
        staticFg[i] = dx < -w * 0.35 ? ICE[9] : dx < 0.2 ? ICE[7] : dx < w * 0.55 ? ICE[4] : ICE[1];
      }
    }
    const tipI = (iy + len - 1) * N + ix;
    if (archMask[tipI]) { staticFg[tipI] = CW; fgMask[tipI] = 1; }
  }

  // Jagged faceted foreground crystal ice clusters framing lower left & right tunnel mouth
  const clusters = [
    { a: [24, 137], b: [35, 105], c: [49, 137], ridge: 33 },
    { a: [42, 139], b: [53, 114], c: [64, 139], ridge: 52 },
    { a: [101, 139], b: [115, 109], c: [128, 139], ridge: 114 },
    { a: [118, 137], b: [131, 99], c: [142, 137], ridge: 129 }
  ];
  for (const cl of clusters) {
    for (let y = cl.b[1]; y <= cl.a[1]; y++) {
      const u = (y - cl.b[1]) / (cl.a[1] - cl.b[1]);
      const xL = Math.round(cl.b[0] + (cl.a[0] - cl.b[0]) * u);
      const xR = Math.round(cl.b[0] + (cl.c[0] - cl.b[0]) * u);
      const rX = cl.b[0] + (cl.ridge - cl.b[0]) * u;
      for (let x = xL; x <= xR; x++) {
        if (!archMask[y * N + x]) continue;
        const i = y * N + x;
        fgMask[i] = 1;
        const isLeft = x < rX;
        const isEdge = x === xL || x === Math.round(rX);
        const l = isEdge ? 0.86 : isLeft ? 0.62 - u * 0.22 : 0.34 - u * 0.16;
        staticFg[i] = pick(ICE, l + (hash2(x, y) - 0.5) * 0.05, x, y, 0.4);
      }
    }
    for (let k = 0; k < 14; k++) {
      const tx = cl.b[0] - Math.floor(k * 0.25), ty = cl.b[1] + k;
      if (archMask[ty * N + tx]) { staticFg[ty * N + tx] = CW; fgMask[ty * N + tx] = 1; }
    }
  }

  // Outer arched cave rim highlight line + crisp deep indigo-navy border outline
  const outlineMask = new Uint8Array(N * N);
  for (let y = 14; y < N - 14; y++) {
    for (let x = 10; x < N - 10; x++) {
      const i = y * N + x;
      if (archMask[i]) continue;
      if (archMask[i - 1] || archMask[i + 1] || archMask[i - N] || archMask[i + N] ||
          archMask[i - 2] || archMask[i + 2] || archMask[i - 2 * N] || archMask[i + 2 * N]) {
        outlineMask[i] = 1;
      }
    }
  }

  function putOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && archMask[y * N + x]) out[y * N + x] = c;
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    putOut(x, y, CW);
    for (let k = 1; k <= r; k++) {
      const c = k >= r - 1 ? ICE[7] : CW;
      putOut(x - k, y, c); putOut(x + k, y, c);
      putOut(x, y - k, c); putOut(x, y + k, c);
    }
  }

  const twinkles = [
    [2, 46, 63, 5], [12, 113, 58, 5], [22, 82, 47, 4],
    [32, 57, 96, 5], [40, 117, 98, 5], [18, 99, 77, 4]
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(t);
    out.fill(0);

    for (let p = 0; p < tunnelPixels.length; p++) {
      const q = tunnelPixels[p];
      if (q.kind === 1) {
        const cL = 0.85 + (1 - q.dist / 19.5) * 0.20 + pulse * 0.08;
        out[q.i] = cL > 0.96 ? CW : cL > 0.87 ? GLOW_C : ICE[9];
      } else if (q.kind === 2) {
        const ref = Math.exp(-Math.pow(q.dx / (19 + q.fDist * 26), 2));
        const ripple = Math.sin(q.y * 0.48 - t * 2) * 0.075;
        const wave = Math.sin(q.fDist * 5.2 - t) * 0.06;
        const l = 0.24 + ref * (0.58 + pulse * 0.14) - q.fDist * 0.28 + ripple + wave;
        out[q.i] = pick(ICE, l, q.x, q.y, 0.44);
      } else {
        const waveGlow = Math.sin(q.norm * 10.5 - t * 2) * 0.085;
        const l = (1 - Math.min(1, q.norm * 0.98)) * 0.80 + 0.07 + q.baseMod + waveGlow + (1 - q.norm) * pulse * 0.15;
        out[q.i] = pick(ICE, l, q.x, q.y, 0.48);
      }
    }

    // Subtle diagonal volumetric light shaft glints streaming out from rear opening
    const rayOff = Math.sin(t) * 4.5;
    for (let k = 0; k < 32; k++) {
      const u = k / 32;
      const rx = cx - 9 + rayOff + u * 27;
      const ry = cy + u * 36;
      if ((k % 3) !== 2) putOut(rx, ry, u < 0.42 ? CW : ICE[9]);
      if ((k % 4) === 0) putOut(rx + 4, ry - 2, ICE[8]);
    }

    // Crisp mirrored floor light bars
    const refY = 121 + Math.round(Math.sin(t) * 3.0);
    for (let dx = -12; dx <= 12; dx++) putOut(cx + dx, refY, Math.abs(dx) < 6 ? CW : ICE[9]);
    for (let dx = -8; dx <= 8; dx++) putOut(cx + dx, refY + 9, ICE[8]);

    // Foreground static icicles & crystal clusters overlaid on top
    for (let i = 0; i < N * N; i++) {
      if (fgMask[i]) out[i] = staticFg[i];
      else if (outlineMask[i]) out[i] = CK;
    }

    // Inner ceiling arch specular rim line
    for (let s = 0; s <= 40; s++) {
      const ang = Math.PI * 1.12 + (s / 40) * Math.PI * 0.76;
      putOut(cx + Math.cos(ang) * 60.5, 82 + Math.sin(ang) * 55.5, ICE[6]);
    }

    // Drifting pale glowing frost dust particles rising from cavern depths
    for (let i = 0; i < 4; i++) {
      const ph = ((f + i * 12) % 48) / 48;
      const mx = cx + Math.sin(ph * Math.PI * 2 + i * 1.8) * 14;
      const my = 110 - ph * 46;
      putOut(mx, my, ph > 0.78 ? ICE[7] : CW);
      putOut(mx + 1, my, ICE[9]);
    }

    // Sequential crystalline star glints illuminating translucent ice walls
    for (const [at, gx, gy, mr] of twinkles) {
      const dt = (f - at + 48) % 48;
      if (dt < 8) {
        const r = [0, 2, 4, mr, mr, 4, 2, 0][dt];
        if (r > 0) star(gx, gy, r);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_ice_cave_glow_hi;
},
function(){
const giant_bubble_hoop_play_hi = (() => {
  // 大輪で作る巨大シャボン玉遊び　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.42) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length + b * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  const CK = hex("#1b213b");
  const CE = hex("#382b73");
  const CW = hex("#ffffff");
  const WAND = R("#11264f", "#1b3f80", "#275bb0", "#3a7cd9", "#5ea1f2", "#8ec7ff", "#c7e7ff");
  const CORE = R("#a8d8f7", "#bfe3fa", "#d6eefc", "#e8f6ff", "#f5fcff");
  const RAINBOW = R("#40dbeb", "#57edca", "#7af79e", "#ffe85c", "#ff9e85", "#ff75a8", "#ba7cf7", "#6eb5ff");
  const RAIN_LO = R("#28b5cc", "#3ed1a8", "#59de7f", "#f0cb3c", "#f27d63", "#ed5892", "#9e5ce6", "#4f96e8");

  function drawLayer(fn, edge) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    function pT(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
      tmp[y * N + x] = c;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    function oT(cx, cy, rx, ry, fn0) {
      for (let y = Math.ceil(cy - ry - 1); y <= Math.floor(cy + ry + 1); y++) {
        for (let x = Math.ceil(cx - rx - 1); x <= Math.floor(cx + rx + 1); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          if (u * u + v * v <= 1) pT(x, y, typeof fn0 === "function" ? fn0(x, y, u, v) : fn0);
        }
      }
    }
    function lT(xA, yA, xB, yB, r, fn0) {
      const n = Math.max(1, Math.ceil(Math.hypot(xB - xA, yB - yA) * 1.4));
      for (let i = 0; i <= n; i++) {
        oT(xA + (xB - xA) * i / n, yA + (yB - yA) * i / n, r, r, fn0);
      }
    }
    fn(pT, oT, lT);
    if (x1 < x0) return;
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const i = y * N + x;
        if (tmp[i]) { out[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
            tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N]) {
          out[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // Precompute static big blue plastic bubble wand hoop & ergonomic handle
  const wandBuf = new Uint32Array(N * N);
  const wandMask = new Uint8Array(N * N);
  {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    function pT(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
      tmp[y * N + x] = c;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    function oT(cx, cy, r, fn0) {
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) pT(cx + dx, cy + dy, typeof fn0 === "function" ? fn0(cx + dx, cy + dy, dx, dy) : fn0);
        }
      }
    }
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const hx = 24 + u * 25;
      const hy = 139 - u * 25;
      const gripGroove = (i % 10 < 3) && u > 0.15 && u < 0.78 ? -0.18 : 0;
      oT(hx, hy, 5.2, (px, py, dx, dy) => {
        const l = 0.50 - (dx + dy) * 0.08 + gripGroove;
        return pick(WAND, l, px, py, 0.35);
      });
    }
    oT(22, 141, 6.0, (px, py, dx, dy) => pick(WAND, 0.44 - dx * 0.08 - dy * 0.09, px, py, 0.3));
    pT(20, 139, CW);

    const hx = 58, hy = 94, hrx = 15.0, hry = 25.6;
    const tilt = -0.35;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    for (let i = 0; i < 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const lx = Math.cos(a) * hrx, ly = Math.sin(a) * hry;
      const wx = hx + lx * ct - ly * st;
      const wy = hy + lx * st + ly * ct;
      const rimShade = 0.52 - (ly / hry) * 0.25 - (lx / hrx) * 0.16;
      oT(wx, wy, 4.4, (px, py, dx, dy) => pick(WAND, rimShade - (dx * 0.06 + dy * 0.08), px, py, 0.32));
    }
    for (let i = 45; i <= 76; i++) {
      const a = (i / 120) * Math.PI * 2;
      const lx = Math.cos(a) * hrx, ly = Math.sin(a) * hry;
      pT(hx + lx * ct - ly * st, hy + lx * st + ly * ct, CW);
    }
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const i = y * N + x;
        if (tmp[i]) { wandBuf[i] = tmp[i]; wandMask[i] = 1; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
            tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N]) {
          wandBuf[i] = CK; wandMask[i] = 1;
        }
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // Ultra-fast giant bubble renderer (tight bounds, integer checks, no sin/cos inside inner core)
  const INV_TAU = 1 / (Math.PI * 2);
  const bMask = new Uint8Array(N * N);
  const rLen = RAINBOW.length;
  const c1 = CORE[1], c2 = CORE[2], c3 = CORE[3], c4 = CORE[4];
  const SIN_N = 256;
  const sinLut = new Float32Array(SIN_N);
  for (let i = 0; i < SIN_N; i++) sinLut[i] = Math.sin((i / SIN_N) * Math.PI * 2);

  function renderBubbleDisk(cx, cy, rx, ry, t, phase, rimStart, isMain) {
    const xMin = Math.max(5, Math.floor(cx - rx - 3));
    const xMax = Math.min(N - 6, Math.ceil(cx + rx + 3));
    const yMin = Math.max(5, Math.floor(cy - ry - 3));
    const yMax = Math.min(N - 6, Math.ceil(cy + ry + 3));
    const invRx = 1 / rx, invRy = 1 / ry;
    const tNorm = t * INV_TAU;
    const rim2 = rimStart * rimStart;
    const sOff = Math.round(tNorm * 2 * SIN_N);
    const inv2Pi = SIN_N * INV_TAU;

    for (let y = yMin; y <= yMax; y++) {
      const v = (y - cy) * invRy;
      const v2 = v * v;
      const row = y * N;
      const vTerm = v * 2.3;
      const rowMax = 1.0 - v2;
      if (rowMax < 0) continue;
      const halfSpan = Math.sqrt(rowMax) * rx;
      const ix0 = Math.max(5, Math.ceil(cx - halfSpan));
      const ix1 = Math.min(N - 6, Math.floor(cx + halfSpan));
      for (let x = ix0; x <= ix1; x++) {
        const u = (x - cx) * invRx;
        const r2 = u * u + v2;
        const i = row + x;
        bMask[i] = 1;
        if (r2 > rim2) {
          const r = Math.sqrt(r2);
          const ang = Math.atan2(v, u);
          const flow = (((ang * INV_TAU + tNorm + phase + (isMain ? r * 0.35 : 0)) * (isMain ? 2 : 1)) % 1 + 1) % 1;
          const ri = (flow * rLen) | 0;
          out[i] = r > 0.89 ? RAIN_LO[ri] : RAINBOW[ri];
        } else if (isMain) {
          const sIdx = (Math.round((u * 2.8 + vTerm) * inv2Pi) - sOff) & 255;
          if (sinLut[sIdx] > 0.72) {
            const pos = (((u - v) * 0.65 + tNorm) % 1 + 1) % 1;
            out[i] = RAINBOW[(pos * rLen) | 0];
          } else {
            out[i] = r2 > 0.23 ? c1 : r2 > 0.0625 ? c2 : c4;
          }
        } else {
          out[i] = r2 > 0.176 ? c1 : c3;
        }
      }
      // Left & right crisp 2px outline caps right at row edges
      for (let k = 1; k <= 2; k++) {
        if (ix0 - k >= 4 && !bMask[row + ix0 - k]) out[row + ix0 - k] = CE;
        if (ix1 + k < N - 4 && !bMask[row + ix1 + k]) out[row + ix1 + k] = CE;
      }
    }
    // Top & bottom crisp 2px outline scan (only within tight box edges where bMask changes)
    for (let y = yMin - 2; y <= yMax + 2; y++) {
      const row = y * N;
      for (let x = xMin; x <= xMax; x++) {
        const i = row + x;
        if (!bMask[i] && (bMask[i - N] || bMask[i + N] || bMask[i - 2 * N] || bMask[i + 2 * N])) {
          out[i] = CE;
        }
      }
    }
    for (let y = yMin; y <= yMax; y++) {
      bMask.fill(0, y * N + xMin, y * N + xMax + 1);
    }

    // Glossy specular highlights
    if (isMain) {
      for (let s = 0; s <= 28; s++) {
        const a = Math.PI * 0.92 + (s / 28) * Math.PI * 0.46;
        const hx = Math.round(cx + Math.cos(a) * rx * 0.72);
        const hy = Math.round(cy + Math.sin(a) * ry * 0.72);
        const w = s > 5 && s < 23 ? 3 : 2;
        for (let dy = -w; dy <= w; dy++) {
          for (let dx = -w; dx <= w; dx++) {
            if (dx * dx + dy * dy <= w * w) out[(hy + dy) * N + (hx + dx)] = CW;
          }
        }
      }
      const px = Math.round(cx - rx * 0.26), py = Math.round(cy - ry * 0.68);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
        if ((dx / 5) * (dx / 5) + (dy / 3) * (dy / 3) <= 1) out[(py + dy) * N + (px + dx)] = CW;
      }
      for (let s = 0; s <= 12; s++) {
        const a = Math.PI * 0.12 + (s / 12) * Math.PI * 0.26;
        const hx = Math.round(cx + Math.cos(a) * rx * 0.78);
        const hy = Math.round(cy + Math.sin(a) * ry * 0.78);
        out[hy * N + hx] = CW; out[hy * N + hx + 1] = CW;
      }
    } else {
      const hx = Math.round(cx - rx * 0.36), hy = Math.round(cy - ry * 0.38);
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4) out[(hy + dy) * N + (hx + dx)] = CW;
      }
      out[Math.round(cy + ry * 0.46) * N + Math.round(cx + rx * 0.46)] = CW;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const wobbleX = Math.sin(t * 2) * 3.8;
    const wobbleY = Math.cos(t * 2) * 3.4;
    const floatY = Math.sin(t) * 4.2;

    out.fill(0);

    const bx = 97 + Math.cos(t) * 1.8;
    const by = 64 + floatY;
    const rx = 44.5 + wobbleX;
    const ry = 40.0 + wobbleY;

    // Fast soap-film tapered neck bridge connecting hoop & giant bubble
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const nx = 54 + (bx - 54) * u * 0.56;
      const ny = 99 + (by - 99) * u * 0.56;
      const nrx = 16 + u * 11, nry = 12 + u * 8;
      const ny0 = Math.floor(ny - nry), ny1 = Math.ceil(ny + nry);
      for (let y = ny0; y <= ny1; y++) {
        const v = (y - ny) / nry;
        if (Math.abs(v) > 1) continue;
        const hw = Math.sqrt(1 - v * v) * nrx;
        const x0 = Math.ceil(nx - hw), x1 = Math.floor(nx + hw);
        const row = y * N;
        out[row + x0 - 1] = CE; out[row + x0 - 2] = CE;
        out[row + x1 + 1] = CE; out[row + x1 + 2] = CE;
        for (let x = x0; x <= x1; x++) {
          const d = Math.abs(x - nx) / nrx;
          out[row + x] = d > 0.78 ? RAINBOW[((f >> 2) + k) % rLen] : c1;
        }
      }
    }

    // Giant shimmering rainbow soap bubble
    renderBubbleDisk(bx, by, rx, ry, t, 0, 0.65, true);

    // Stamp foreground big blue plastic bubble wand hoop
    for (let i = 0; i < N * N; i++) if (wandMask[i]) out[i] = wandBuf[i];

    // Two delicate floating mini rainbow bubbles bobbing softly
    renderBubbleDisk(30, 44 + Math.sin(t + 1.2) * 5.2, 10.6, 10.6, t, 1.0 * INV_TAU, 0.68, false);
    renderBubbleDisk(128, 121 + Math.cos(t + 0.5) * 4.8, 8.8, 8.8, -t, 2.4 * INV_TAU, 0.68, false);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return giant_bubble_hoop_play_hi;
},
function(){
const wooden_lint_comb_sweater_hi = (() => {
  // 毛玉を梳かす小さな木製ニットくし　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.44) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length + b * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  const CK = hex("#221a28");
  const OUT_W = hex("#321a10");
  const CW = hex("#ffffff");
  const KNIT = R("#1a2f45", "#24405c", "#315478", "#416c94", "#5685b0", "#73a2cc", "#99c3e6", "#c4e0f7");
  const WOOD = R("#472614", "#66371e", "#874c29", "#a86438", "#c9804c", "#e3a16a", "#f2c394", "#fae0bf");
  const BRASS = R("#422e0b", "#634612", "#8c651c", "#b88a28", "#dea93a", "#f5ce5c", "#fff3a6");
  const LINT = R("#b8c4d9", "#d6e0f0", "#eef3fc", "#ffffff");

  // 1. Pre-build cozy folded blue knitted wool sweater swatch (true V-stitch column texture!)
  const staticBg = new Uint32Array(N * N);
  {
    const x0 = 23, y0 = 96, w = 118, h = 40, r = 14;
    let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const dx = i < r ? r - i - 0.5 : i >= w - r ? i - (w - r) + 0.5 : 0;
        const dy = j < r ? r - j - 0.5 : j >= h - r ? j - (h - r) + 0.5 : 0;
        if (dx * dx + dy * dy > r * r) continue;
        const colW = 10;
        const cxCol = (i % colW) - colW * 0.5;
        const side = cxCol < 0 ? -1 : 1;
        // Authentic knitted V-loop chevron geometry
        const vPhase = ((j + Math.abs(cxCol) * 1.15) % 8.5) / 8.5;
        const strand = Math.sin(vPhase * Math.PI);
        const ribShade = Math.abs(cxCol) > 3.6 ? -0.18 : 0.08;
        const fuzz = (hash2(i, j) - 0.5) * 0.07;
        const bevelTop = j < 6 ? 0.20 : 0;
        const bevelBot = j > h - 8 ? -0.28 : 0;
        const sideShade = side < 0 ? 0.06 : -0.04;
        const l = 0.42 + strand * 0.22 + ribShade + bevelTop + bevelBot + sideShade + fuzz;
        const tx = x0 + i, ty = y0 + j;
        tmp[ty * N + tx] = pick(KNIT, l, tx, ty, 0.36);
        if (tx < bx0) bx0 = tx; if (tx > bx1) bx1 = tx;
        if (ty < by0) by0 = ty; if (ty > by1) by1 = ty;
      }
    }
    for (let y = by0 - 2; y <= by1 + 2; y++) {
      for (let x = bx0 - 2; x <= bx1 + 2; x++) {
        const i = y * N + x;
        if (tmp[i]) { staticBg[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
            tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N]) {
          staticBg[i] = CK;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 2. Pre-build sculpted wooden lint comb sprite (ergonomic curved wood paddle + brass mesh head)
  const combW = 104, combH = 68;
  const combBuf = new Uint32Array(combW * combH);
  const combMask = new Uint8Array(combW * combH);
  const meshPixels = [];
  {
    const cTmp = new Uint32Array(combW * combH);
    const cx = 52;
    // Ergonomic curved beechwood handle body
    for (let y = 5; y <= 44; y++) {
      const u = (y - 5) / 39;
      const hw = u < 0.56
        ? 40.5 * Math.sin(Math.pow(u / 0.56, 0.72) * Math.PI * 0.5)
        : 40.5 - (u - 0.56) * 26.5;
      for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
        const dx = x - cx;
        // Silky horizontal beechwood grain waves
        const grain = Math.sin(y * 0.34 + Math.sin(x * 0.065) * 2.2) * 0.075;
        const l = 0.78 - u * 0.42 - (dx / 52) * 0.12 + grain;
        cTmp[y * combW + x] = pick(WOOD, l, x, y, 0.28);
      }
    }
    // Satin top contour sheen ribbon on wood handle
    for (let x = cx - 20; x <= cx + 15; x++) {
      const hy = Math.round(12 + Math.abs(x - cx) * 0.15);
      cTmp[hy * combW + x] = x < cx ? WOOD[7] : WOOD[6];
      cTmp[(hy + 1) * combW + x] = WOOD[6];
    }
    // Circular leather lanyard hang hole
    for (let dy = -5; dy <= 5; dy++) {
      for (let dx = -5; dx <= 5; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.4) cTmp[(24 + dy) * combW + (cx + 23 + dx)] = 0;
        else if (d <= 5.6) cTmp[(24 + dy) * combW + (cx + 23 + dx)] = WOOD[0];
      }
    }
    // Two domed antique brass rivets fastening handle to blade head
    for (const rx of [cx - 17, cx + 17]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 3.1) cTmp[(39 + dy) * combW + (rx + dx)] = pick(BRASS, 0.62 - dx * 0.1 - dy * 0.12, rx + dx, 39 + dy, 0.25);
        }
      }
      cTmp[38 * combW + (rx - 1)] = CW;
    }

    // Slim woven brass mesh shaving blade head riveted below handle
    const mx = cx - 46, my = 44, mw = 92, mh = 18;
    for (let j = 0; j < mh; j++) {
      for (let i = 0; i < mw; i++) {
        const dx = i < 4 ? 4 - i - 0.5 : i >= mw - 4 ? i - (mw - 4) + 0.5 : 0;
        const dy = j < 4 ? 4 - j - 0.5 : j >= mh - 4 ? j - (mh - 4) + 0.5 : 0;
        if (dx * dx + dy * dy > 16) continue;
        const px = mx + i, py = my + j;
        const idx = py * combW + px;
        if (j < 2) cTmp[idx] = BRASS[5];
        else if (j >= mh - 2) cTmp[idx] = BRASS[0];
        else {
          const cross = ((i + j) % 4 < 2) ^ ((i - j + 200) % 4 < 2);
          const base = j > 12 ? (cross ? 2 : 0) : (cross ? 4 : 1);
          cTmp[idx] = BRASS[base];
          meshPixels.push({ x: px, y: py, u: i / mw, base });
        }
      }
    }
    // Fine individual brass combing teeth along bottom edge
    for (let i = 4; i <= mw - 5; i += 4) {
      const px = mx + i;
      for (let d = 0; d < 4; d++) {
        const c = d === 3 ? BRASS[0] : (i % 8 === 0 ? BRASS[4] : BRASS[2]);
        cTmp[(my + mh + d) * combW + px] = c;
        cTmp[(my + mh + d) * combW + px + 1] = BRASS[0];
      }
    }

    // Crisp 2px dark walnut outline around wooden comb assembly
    for (let y = 2; y < combH - 2; y++) {
      for (let x = 2; x < combW - 2; x++) {
        const i = y * combW + x;
        if (cTmp[i]) { combBuf[i] = cTmp[i]; combMask[i] = 1; continue; }
        if (cTmp[i - 1] || cTmp[i + 1] || cTmp[i - combW] || cTmp[i + combW] ||
            cTmp[i - 2] || cTmp[i + 2] || cTmp[i - 2 * combW] || cTmp[i + 2 * combW]) {
          combBuf[i] = OUT_W; combMask[i] = 1;
        }
      }
    }
  }

  function drawPuff(cx, cy, r) {
    cx = Math.round(cx); cy = Math.round(cy);
    const ri = Math.ceil(r) + 2;
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx / (r + 1.3), dy / (r * 0.85 + 1.3));
        if (d <= 1) {
          const tx = cx + dx, ty = cy + dy;
          if (tx >= 4 && ty >= 4 && tx < N - 4 && ty < N - 4) out[ty * N + tx] = CK;
        }
      }
    }
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx / r, dy / (r * 0.85));
        if (d <= 1) {
          const tx = cx + dx, ty = cy + dy;
          if (tx >= 4 && ty >= 4 && tx < N - 4 && ty < N - 4) {
            const c = dy < -r * 0.2 && dx < r * 0.2 ? LINT[3] : dy > r * 0.3 ? LINT[0] : LINT[2];
            out[ty * N + tx] = c;
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const sweepX = Math.round(Math.sin(t) * 10.5);
    const sweepY = Math.round(Math.abs(Math.sin(t)) * 2.5);
    const shineU = (f % 24) / 24;

    out.set(staticBg);

    // Waiting little white wool lint pills resting on knitted sweater surface
    drawPuff(40, 111, 4.4);
    drawPuff(119, 113, 3.8);

    // Stamp sculpted wooden lint comb gliding gently left-right across knit
    const ox = 30 + sweepX;
    const oy = 32 + sweepY;
    for (let j = 0; j < combH; j++) {
      for (let i = 0; i < combW; i++) {
        const si = j * combW + i;
        if (!combMask[si]) continue;
        const tx = ox + i, ty = oy + j;
        if (tx >= 4 && ty >= 4 && tx < N - 4 && ty < N - 4) out[ty * N + tx] = combBuf[si];
      }
    }
    // Dynamic metallic glint sweeping smoothly across woven brass mesh blade
    for (let k = 0; k < meshPixels.length; k++) {
      const m = meshPixels[k];
      if (Math.abs(m.u - shineU) < 0.10) {
        const tx = ox + m.x, ty = oy + m.y;
        if (tx >= 4 && ty >= 4 && tx < N - 4 && ty < N - 4) out[ty * N + tx] = m.base > 1 ? BRASS[6] : BRASS[5];
      }
    }

    // Three fluffy white lint balls popping gracefully free & drifting up
    const lints = [
      { ph: 0, x0: 60, y0: 99, dir: -1 },
      { ph: 16, x0: 87, y0: 101, dir: 1 },
      { ph: 32, x0: 106, y0: 98, dir: 1 }
    ];
    for (const ln of lints) {
      const u = ((f + ln.ph) % 48) / 48;
      if (u < 0.65) {
        const p = u / 0.65;
        const lx = ln.x0 + ln.dir * p * 25 + Math.sin(p * Math.PI * 2) * 3.0;
        const ly = ln.y0 - Math.sin(p * Math.PI) * 22 - p * 8;
        const lr = p > 0.8 ? 2.4 : 4.2 - p * 0.9;
        drawPuff(lx, ly, lr);
      }
    }

    // Crisp motion breeze flick lines trailing behind gliding brass blade
    if (Math.abs(Math.cos(t)) > 0.42) {
      const dir = Math.cos(t) > 0 ? -1 : 1;
      const sx = ox + 52 + dir * 53;
      for (let k = 0; k < 5; k++) {
        const tx = sx + dir * k;
        if (tx >= 5 && tx < N - 5) {
          out[84 * N + tx] = k < 3 ? CW : LINT[0];
          if (k < 4) out[91 * N + (tx + dir * 2)] = k < 2 ? CW : LINT[0];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_lint_comb_sweater_hi;
},
function(){
const stained_glass_owl_kin_hi = (() => {
  // 色ガラスの羽を持つフクロウ精　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const CK = hex("#141c36");
  const CW = hex("#ffffff");
  const LEAD = R("#162847", "#1f3a66", "#2e5591", "#4576bf", "#73a4e8");
  const RUBY = R("#6e1026", "#991a36", "#c92845", "#eb465c", "#ff7082", "#ffb0ba");
  const GOLD = R("#874d09", "#ba7111", "#e69f1e", "#ffc436", "#ffdc5e", "#fff4a8");
  const AQUA = R("#0e4663", "#166d91", "#2296bf", "#3ab8e0", "#69d6f2", "#bcf5ff");
  const EYE = R("#5c3006", "#995a0a", "#d99214", "#f7c62d", "#ffeb6e", "#fff9bf");

  // Render a stained-glass panel with subtle antique glass bubbles & cobalt blue lead came outline
  function glassLayer(fn, leadEdge = LEAD[1], thick = 2) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    function pT(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
      tmp[y * N + x] = c;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    fn(pT);
    if (x1 < x0) return;
    for (let y = y0 - thick; y <= y1 + thick; y++) {
      for (let x = x0 - thick; x <= x1 + thick; x++) {
        const i = y * N + x;
        if (tmp[i]) { out[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) out[i] = leadEdge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  function pane(cx, cy, rx, ry, ramp, shimmer) {
    glassLayer((pT) => {
      for (let y = Math.ceil(cy - ry - 1); y <= Math.floor(cy + ry + 1); y++) {
        for (let x = Math.ceil(cx - rx - 1); x <= Math.floor(cx + rx + 1); x++) {
          const u = (x - cx) / rx, v = (y - cy) / ry;
          if (u * u + v * v > 1) continue;
          // Cathedral-glass seeded micro bubbles & gentle internal swirl
          const bub = hash2(x >> 1, y >> 1) > 0.96 ? 0.20 : 0;
          const swirl = Math.sin(x * 0.22 + y * 0.14) * 0.08;
          const lv = (shimmer ? 0.28 : 0) + 0.56 - 0.34 * u - 0.42 * v + swirl + bub;
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor(lv * ramp.length)));
          pT(x, y, ramp[idx]);
        }
      }
      // Glossy diagonal glass specular pip
      pT(cx - rx * 0.36, cy - ry * 0.36, CW);
      pT(cx - rx * 0.36 + 1, cy - ry * 0.36, CW);
      pT(cx - rx * 0.36, cy - ry * 0.36 + 1, ramp[ramp.length - 1]);
    }, LEAD[1], 2);
  }

  function featherPane(cx, cy, len, wid, ang, ramp, shimmer) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    glassLayer((pT) => {
      for (let j = -Math.ceil(len); j <= Math.ceil(len); j += 0.5) {
        const u = j / len;
        if (Math.abs(u) > 1) continue;
        const w = wid * Math.sin(Math.pow((u + 1) * 0.5, 0.78) * Math.PI);
        for (let i = -Math.ceil(w); i <= Math.ceil(w); i += 0.5) {
          if (Math.abs(i) > w) continue;
          const x = cx + j * ca - i * sa;
          const y = cy + j * sa + i * ca;
          const bub = hash2(Math.round(x) >> 1, Math.round(y) >> 1) > 0.965 ? 0.18 : 0;
          const lv = (shimmer ? 0.28 : 0) + 0.62 - (i / (wid + 1)) * 0.28 - u * 0.25 + bub;
          const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor(lv * ramp.length)));
          pT(x, y, ramp[idx]);
        }
      }
      pT(cx - ca * len * 0.36 + sa * wid * 0.32, cy - sa * len * 0.36 - ca * wid * 0.32, CW);
      pT(cx - ca * len * 0.30 + sa * wid * 0.30, cy - sa * len * 0.30 - ca * wid * 0.30, ramp[ramp.length - 1]);
    }, LEAD[1], 2);
  }

  function putOut(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) out[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.sin(t) * 3.6;
    const flap = Math.sin(t - 0.7) * 5.0;
    const blink = (f >= 12 && f <= 16) || (f >= 38 && f <= 41);
    const shimmer = (f / 48) * 6;
    const cx = 82, cy = 83 + bob;

    out.fill(0);

    // 1. Tail stained-glass feather fan (bottom)
    for (const [ox, ramp, si] of [[-12, AQUA, 0], [0, RUBY, 1], [12, GOLD, 2]]) {
      featherPane(cx + ox, cy + 41, 14.2, 7.2, Math.PI / 2, ramp, Math.abs(si - shimmer % 3) < 0.7);
    }

    // 2. Outstretched stained-glass wings flapping gracefully
    for (const sgn of [-1, 1]) {
      const wx = cx + sgn * 37.5;
      const wy = cy + 2 + flap;
      const baseTilt = sgn > 0 ? 0 : Math.PI;
      featherPane(wx + sgn * 12.8, wy - 10.2, 18.6, 9.2, baseTilt + sgn * -0.35, AQUA, Math.abs(1 - shimmer % 3) < 0.65);
      featherPane(wx + sgn * 14.2, wy + 4.4, 17.6, 8.6, baseTilt + sgn * 0.15, GOLD, Math.abs(2 - shimmer % 3) < 0.65);
      featherPane(wx + sgn * 9.2, wy + 17.5, 15.2, 7.8, baseTilt + sgn * 0.65, RUBY, Math.abs(0 - shimmer % 3) < 0.65);
      pane(wx - sgn * 1.2, wy - 3.0, 10.6, 13.8, sgn < 0 ? RUBY : AQUA, Math.abs(1.5 - shimmer % 3) < 0.5);
    }

    // 3. Cute sculpted golden talons
    for (const sgn of [-1, 1]) {
      glassLayer((pT) => {
        for (let dy = 0; dy < 7; dy++) for (let dx = -5; dx <= 4; dx++) {
          pT(cx + sgn * 14.5 + dx, cy + 43 + dy, dy < 2 ? GOLD[4] : dx > 2 ? GOLD[0] : GOLD[2]);
        }
        pT(cx + sgn * 14.5 - 3, cy + 44, GOLD[5]);
      }, CK, 2);
    }

    // 4. Rounded lead-came owl torso frame
    glassLayer((pT) => {
      for (let y = Math.ceil(cy - 38); y <= Math.floor(cy + 47); y++) {
        for (let x = Math.ceil(cx - 39); x <= Math.floor(cx + 39); x++) {
          const u = (x - cx) / 38.2, v = (y - (cy + 5)) / 41.8;
          if (u * u + v * v <= 1) {
            const idx = Math.max(0, Math.min(4, Math.floor((0.6 - 0.3 * u - 0.3 * v) * 4.2)));
            pT(x, y, LEAD[idx]);
          }
        }
      }
    }, CK, 2);

    // 5. Scalloped stained-glass belly scale feathers
    const rows = [
      { y: cy + 12, xs: [-19.5, 0, 19.5], ramps: [GOLD, RUBY, AQUA] },
      { y: cy + 26.5, xs: [-12, 12], ramps: [AQUA, GOLD] },
      { y: cy + 36.5, xs: [0], ramps: [RUBY] }
    ];
    for (let r = 0; r < rows.length; r++) {
      for (let i = 0; i < rows[r].xs.length; i++) {
        const shim = Math.abs((r + i) - shimmer % 4) < 0.65;
        pane(cx + rows[r].xs[i], rows[r].y, 11.6, 10.2, rows[r].ramps[i], shim);
      }
    }

    // 6. Perky triangular stained-glass ear tufts
    for (const sgn of [-1, 1]) {
      glassLayer((pT) => {
        for (let j = 0; j < 20; j++) {
          const w = Math.max(1.5, 12.2 - j * 0.56);
          for (let dx = -Math.floor(w); dx <= Math.floor(w); dx++) {
            const ramp = sgn < 0 ? (j < 10 ? GOLD : RUBY) : (j < 10 ? AQUA : RUBY);
            const c = j < 5 ? ramp[4] : j < 13 ? ramp[3] : ramp[1];
            pT(cx + sgn * (24 + j * 0.96) + dx, cy - 29 - j, c);
          }
        }
        pT(cx + sgn * 32, cy - 41, CW);
      }, LEAD[1], 2);
    }

    // 7. Rounded aqua facial glass disc with arched golden brow crown
    glassLayer((pT) => {
      for (let y = Math.ceil(cy - 41); y <= Math.floor(cy + 12); y++) {
        for (let x = Math.ceil(cx - 34); x <= Math.floor(cx + 34); x++) {
          const u = (x - cx) / 33.4, v = (y - (cy - 14.5)) / 25.8;
          if (u * u + v * v <= 1) {
            const lv = 0.44 - u * 0.16 - v * 0.22 + (hash2(x >> 1, y >> 1) > 0.96 ? 0.14 : 0);
            pT(x, y, AQUA[Math.max(0, Math.min(5, Math.floor(lv * 6)))]);
          }
        }
      }
      // Graceful golden V-brow crown framed in stained glass
      for (const sgn of [-1, 1]) {
        for (let s = 0; s <= 40; s++) {
          const u = s / 40;
          const bx = cx + sgn * u * 27;
          const by = cy - 34 + u * 10;
          for (let dy = -3; dy <= 3; dy++) pT(bx, by + dy, dy < -1 ? GOLD[5] : dy > 1 ? GOLD[1] : GOLD[3]);
        }
      }
      pT(cx, cy - 34, CW); pT(cx - 1, cy - 33, CW);
    }, LEAD[1], 2);

    // 8. Large luminous golden eyes with adorable blinking blue-lead eyelids
    for (const sgn of [-1, 1]) {
      const ex = cx + sgn * 15.0;
      const ey = cy - 12.5;
      glassLayer((pT) => {
        for (let dy = -13; dy <= 13; dy++) {
          for (let dx = -13; dx <= 13; dx++) {
            const u = dx / 12.6, v = dy / 12.2;
            if (u * u + v * v > 1) continue;
            if (blink) {
              pT(ex + dx, ey + dy, v < -0.2 ? AQUA[4] : AQUA[2]);
            } else {
              const lv = 0.72 - u * 0.30 - v * 0.32;
              pT(ex + dx, ey + dy, EYE[Math.max(0, Math.min(5, Math.floor(lv * 6)))]);
            }
          }
        }
        if (blink) {
          for (let dx = -8; dx <= 8; dx++) {
            const cyL = ey + Math.cos(dx / 8 * Math.PI * 0.5) * 4.0;
            pT(ex + dx, cyL, LEAD[0]); pT(ex + dx, cyL + 1, LEAD[0]); pT(ex + dx, cyL + 2, LEAD[1]);
          }
          pT(ex - 3, ey - 3, CW);
        } else {
          for (let dy = -7; dy <= 7; dy++) {
            for (let dx = -6; dx <= 6; dx++) {
              if ((dx / 5.5) * (dx / 5.5) + (dy / 6.3) * (dy / 6.3) <= 1) {
                pT(ex + sgn * 0.8 + dx, ey + 0.5 + dy, CK);
              }
            }
          }
          // Sparkling dual catchlights
          for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 9) pT(ex - 3.2 + dx, ey - 3.4 + dy, CW);
          }
          pT(ex + 3, ey + 3, EYE[5]); pT(ex + 4, ey + 3, EYE[4]);
        }
      }, LEAD[1], 2);
    }

    // 9. Sculpted faceted diamond golden beak
    glassLayer((pT) => {
      for (let j = -5; j <= 8; j++) {
        const w = Math.max(0, 6.0 - Math.abs(j) * 0.82);
        for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
          if (Math.abs(i) <= w) {
            pT(cx + i, cy - 2 + j, j < -1 ? GOLD[5] : i <= 0 ? GOLD[3] : GOLD[1]);
          }
        }
      }
      pT(cx - 2, cy - 4, CW); pT(cx - 1, cy - 3, CW);
    }, LEAD[0], 2);

    // 10. Two twinkling arcane starlight motes floating beside its wings
    const mx1 = 24 + Math.cos(t) * 6.0;
    const my1 = 44 + Math.sin(t * 2) * 8.5;
    putOut(mx1, my1, GOLD[5]);
    if (f % 16 < 9) {
      putOut(mx1 - 2, my1, CW); putOut(mx1 + 2, my1, CW);
      putOut(mx1 - 1, my1, CW); putOut(mx1 + 1, my1, CW);
      putOut(mx1, my1 - 2, GOLD[4]); putOut(mx1, my1 + 2, GOLD[4]);
    }
    const mx2 = 140 + Math.sin(t) * 6.0;
    const my2 = 48 + Math.cos(t * 2) * 8.5;
    putOut(mx2, my2, AQUA[5]);
    if ((f + 8) % 16 < 9) {
      putOut(mx2, my2 - 2, CW); putOut(mx2, my2 + 2, CW);
      putOut(mx2, my2 - 1, CW); putOut(mx2, my2 + 1, CW);
      putOut(mx2 - 2, my2, AQUA[4]); putOut(mx2 + 2, my2, AQUA[4]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stained_glass_owl_kin_hi;
},
function(){
const wooden_nut_boat_candle_hi = (() => {
  // くるみ殻に灯る小さな浮き蝋燭　12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...a) { return a.map(hex); }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(ramp, l, x, y, d = 0.44) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(Math.max(0, Math.min(0.999, l)) * ramp.length + b * d);
    return ramp[Math.max(0, Math.min(ramp.length - 1, i))];
  }

  const CK = hex("#1d1628");
  const OUT_S = hex("#2d160c");
  const OUT_F = hex("#8f1c11");
  const CW = hex("#ffffff");
  const WATER = R("#11295c", "#183e82", "#2257ad", "#3276cf", "#4c99eb", "#7dc1f7", "#b5e0ff", "#e8f7ff");
  const SHELL = R("#26120a", "#3d1f11", "#572d18", "#753f22", "#96542e", "#b86f40", "#d4915e", "#ebb585");
  const WAX = R("#94a2bd", "#b3c0d9", "#cfd9eb", "#e6edf8", "#f4f7fc", "#ffffff");
  const WARM_WAX = R("#ffca63", "#ffe08c", "#fff3c2");
  const FLAME = R("#b82910", "#e35214", "#fa831e", "#ffb82e", "#ffe86b", "#fff9bd", "#ffffff");
  const WICK = hex("#26140f");

  function drawLayer(fn, edge = CK, thick = 2) {
    let x0 = N, y0 = N, x1 = 0, y1 = 0;
    function pT(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
      tmp[y * N + x] = c;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    fn(pT);
    if (x1 < x0) return;
    for (let y = y0 - thick; y <= y1 + thick; y++) {
      for (let x = x0 - thick; x <= x1 + thick; x++) {
        const i = y * N + x;
        if (tmp[i]) { out[i] = tmp[i]; continue; }
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { hit = true; break; }
        }
        if (hit) out[i] = edge;
      }
    }
    for (let y = y0; y <= y1; y++) tmp.fill(0, y * N + x0, y * N + x1 + 1);
  }

  // Precompute elliptical water pool typed arrays for super-fast per-frame ripples
  const wcx = 82, wcy = 114, wrx = 63, wry = 28;
  const wpMax = 6500;
  const wpIdx = new Uint32Array(wpMax);
  const wpR = new Float32Array(wpMax);
  const wpGlow = new Float32Array(wpMax);
  const wpBase = new Uint32Array(wpMax);
  const wpRingMod = new Uint8Array(wpMax);
  const waterStaticBg = new Uint32Array(N * N);
  let wpCount = 0;
  const wpMask = new Uint8Array(N * N);
  for (let y = Math.ceil(wcy - wry - 1); y <= Math.floor(wcy + wry + 1); y++) {
    for (let x = Math.ceil(wcx - wrx - 1); x <= Math.floor(wcx + wrx + 1); x++) {
      const u = (x - wcx) / wrx, v = (y - wcy) / wry;
      const r = Math.hypot(u, v);
      if (r > 1) continue;
      const i = y * N + x;
      wpMask[i] = 1;
      wpIdx[wpCount] = i;
      wpR[wpCount] = r;
      wpGlow[wpCount] = Math.exp(-Math.pow(u * 2.5, 2) - Math.pow((v - 0.35) * 2.2, 2));
      wpBase[wpCount] = pick(WATER, 0.56 - r * 0.44 - v * 0.14, x, y, 0.4);
      wpRingMod[wpCount] = (x + y) % 3;
      wpCount++;
    }
  }
  for (let y = Math.ceil(wcy - wry - 3); y <= Math.floor(wcy + wry + 3); y++) {
    for (let x = Math.ceil(wcx - wrx - 3); x <= Math.floor(wcx + wrx + 3); x++) {
      const i = y * N + x;
      if (wpMask[i]) continue;
      if (wpMask[i - 1] || wpMask[i + 1] || wpMask[i - N] || wpMask[i + N] ||
          wpMask[i - 2] || wpMask[i + 2] || wpMask[i - 2 * N] || wpMask[i + 2 * N]) {
        waterStaticBg[i] = CK;
      }
    }
  }

  // Precompute local walnut shell boat + beeswax interior sprite once at init
  const BW = 104, BH = 72, BCX = 52, BCY = 34;
  const boatBuf = new Uint32Array(BW * BH);
  const boatTmp = new Uint32Array(BW * BH);
  {
    let x0 = BW, y0 = BH, x1 = 0, y1 = 0;
    function pB(u, v, c) {
      const x = Math.round(BCX + u), y = Math.round(BCY + v);
      if (x < 2 || y < 2 || x >= BW - 2 || y >= BH - 2 || !c) return;
      boatTmp[y * BW + x] = c;
      if (x < x0) x0 = x; if (x > x1) x1 = x;
      if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    // Outer wrinkled half walnut shell
    for (let v = -5; v <= 32; v += 0.5) {
      const hRatio = Math.max(0, (v + 5) / 37);
      const halfW = 47.0 * Math.sqrt(Math.max(0, 1 - Math.pow(hRatio, 1.82)));
      for (let u = -halfW; u <= halfW; u += 0.5) {
        const furrow = Math.sin(u * 0.27 + snoise(u * 0.10, v * 0.12) * 3.8) * 0.18;
        const pit = (hash2(Math.round(u), Math.round(v)) - 0.5) * 0.08;
        const rim = v < 1.5 ? 0.18 : 0;
        const l = 0.58 - (u / 58) * 0.24 - hRatio * 0.42 + furrow + pit + rim;
        pB(u, v, pick(SHELL, l, Math.round(BCX + u), Math.round(BCY + v), 0.46));
      }
    }
    for (let u = -44.5; u <= 44.5; u += 0.5) {
      const lift = Math.pow(Math.abs(u) / 44.5, 2.2) * 8.0;
      const yy = -2.5 - lift + Math.sin(u * 0.08) * 1.2;
      const cTop = u < 8 ? SHELL[7] : SHELL[4];
      pB(u, yy, cTop); pB(u, yy + 1, cTop); pB(u, yy + 2, SHELL[2]);
    }
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const i = y * BW + x;
        if (boatTmp[i]) boatBuf[i] = boatTmp[i];
        else if (boatTmp[i - 1] || boatTmp[i + 1] || boatTmp[i - BW] || boatTmp[i + BW] ||
                 boatTmp[i - 2] || boatTmp[i + 2] || boatTmp[i - 2 * BW] || boatTmp[i + 2 * BW]) {
          boatBuf[i] = OUT_S;
        }
      }
    }
    boatTmp.fill(0); x0 = BW; y0 = BH; x1 = 0; y1 = 0;
    // Creamy melted white beeswax interior pool, plump mound, drip & wick
    for (let v = -15.5; v <= 6.2; v += 0.5) {
      for (let u = -40.0; u <= 40.0; u += 0.5) {
        if ((u * u) / (40.0 * 40.0) + ((v + 4.8) * (v + 4.8)) / (11.5 * 11.5) > 1) continue;
        const dCenter = Math.hypot(u / 18.5, (v + 4.8) / 7.2);
        if (dCenter < 1.0) {
          pB(u, v, dCenter < 0.48 ? WARM_WAX[2] : dCenter < 0.78 ? WARM_WAX[1] : WARM_WAX[0]);
          continue;
        }
        const l = 0.68 - (u / 44) * 0.18 - ((v + 4.8) / 14) * 0.22;
        pB(u, v, pick(WAX, l, Math.round(BCX + u), Math.round(BCY + v), 0.36));
      }
    }
    for (let dy = -13; dy <= 13; dy++) {
      for (let dx = -12; dx <= 12; dx++) {
        if (Math.hypot(dx / 11.2, dy / 12.6) > 1) continue;
        const u = dx / 11.2;
        const c = dy < -4 ? WARM_WAX[2] : dy < 0 ? WARM_WAX[1] : u < -0.22 ? CW : u > 0.35 ? WAX[1] : WAX[3];
        pB(dx, -12.5 + dy, c);
      }
    }
    for (let dy = -5; dy <= 6; dy++) for (let dx = -3; dx <= 3; dx++) {
      if (Math.hypot(dx / 3.0, dy / 5.4) <= 1) pB(-7.5 + dx, -7.0 + dy, dx < 0 ? CW : WAX[3]);
    }
    for (let dy = -5; dy <= 5; dy++) { pB(0, -25.5 + dy, WICK); pB(1, -25.5 + dy, WICK); }
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        const i = y * BW + x;
        if (boatTmp[i]) boatBuf[i] = boatTmp[i];
        else if (boatTmp[i - 1] || boatTmp[i + 1] || boatTmp[i - BW] || boatTmp[i + BW] ||
                 boatTmp[i - 2] || boatTmp[i + 2] || boatTmp[i - 2 * BW] || boatTmp[i + 2 * BW]) {
          boatBuf[i] = CK;
        }
      }
    }
    // Crisp continuous front walnut shell rim lip wrapping neatly across front edge of beeswax pool
    for (let u = -42.5; u <= 42.5; u += 0.5) {
      const nu = u / 42.5;
      const frontY = 2.0 + Math.sqrt(Math.max(0, 1 - nu * nu)) * 5.2 - Math.pow(Math.abs(nu), 3.0) * 6.0;
      const cTop = u < 8 ? SHELL[7] : SHELL[5];
      const ix = Math.round(BCX + u), iy = Math.round(BCY + frontY);
      if (ix >= 2 && ix < BW - 2 && iy >= 2 && iy < BH - 3) {
        boatBuf[(iy - 1) * BW + ix] = OUT_S;
        boatBuf[iy * BW + ix] = cTop;
        boatBuf[(iy + 1) * BW + ix] = SHELL[4];
        boatBuf[(iy + 2) * BW + ix] = SHELL[1];
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.sin(t) * 3.4;
    const tilt = Math.sin(t - 0.5) * 0.08;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const cx = 82, boatY = 94 + bob;
    const halfF = f >> 1;

    out.set(waterStaticBg);

    // 1. Expanding elliptical blue water ripple basin with warm candlelight reflections
    for (let k = 0; k < wpCount; k++) {
      const r = wpR[k];
      const ring = Math.sin(r * 13.5 - t * 2);
      if (ring > 0.72 && r > 0.44 && r < 0.94) {
        out[wpIdx[k]] = r > 0.80 ? WATER[6] : WATER[7];
      } else if (ring > 0.42 && r > 0.38 && r < 0.94) {
        out[wpIdx[k]] = WATER[5];
      } else {
        const g = wpGlow[k];
        if (g > 0.42 && ((wpRingMod[k] + halfF) % 3 !== 0)) {
          out[wpIdx[k]] = g > 0.68 ? WARM_WAX[1] : WARM_WAX[0];
        } else {
          out[wpIdx[k]] = wpBase[k];
        }
      }
    }
    const gx = Math.round(48 + Math.sin(t) * 7.5);
    out[126 * N + gx] = CW; out[126 * N + gx + 1] = CW; out[126 * N + gx + 2] = WATER[6];
    const gx2 = Math.round(115 - Math.cos(t) * 5.0);
    out[123 * N + gx2] = CW; out[123 * N + gx2 + 1] = WATER[6];

    // 2. Inverse-rotated crisp walnut shell boat + beeswax interior stamp
    const xMin = Math.max(4, Math.floor(cx - 56));
    const xMax = Math.min(N - 5, Math.ceil(cx + 56));
    const yMin = Math.max(4, Math.floor(boatY - 40));
    const yMax = Math.min(N - 5, Math.ceil(boatY + 40));
    for (let y = yMin; y <= yMax; y++) {
      const dy = y - boatY;
      const row = y * N;
      for (let x = xMin; x <= xMax; x++) {
        const dx = x - cx;
        const u = Math.round(dx * ct + dy * st) + BCX;
        const v = Math.round(-dx * st + dy * ct) + BCY;
        if (u >= 0 && u < BW && v >= 0 && v < BH) {
          const c = boatBuf[v * BW + u];
          if (c) out[row + x] = c;
        }
      }
    }
    // Tiny foam splash pips at bow & stern waterline
    const byi = Math.round(boatY + 9);
    out[byi * N + (cx - 46)] = WATER[7]; out[(byi + 1) * N + (cx - 47)] = WATER[6];
    out[byi * N + (cx + 46)] = WATER[7]; out[(byi + 1) * N + (cx + 47)] = WATER[6];

    // 3. Living dancing orange-amber candle flame + rising ember spark
    const sway = Math.sin(t * 2 + 0.4) * 3.4;
    const flickH = 29.0 + Math.sin(t * 3) * 3.8 + Math.cos(t * 5) * 1.4;
    const fx0 = cx + 31.5 * st;
    const fy0 = boatY - 31.5 * ct;
    drawLayer((pT) => {
      for (let j = 0; j <= flickH; j += 0.5) {
        const u = j / flickH;
        const w = 11.2 * Math.sin(Math.pow(u, 0.58) * Math.PI);
        const cxF = fx0 + sway * Math.pow(u, 1.5);
        const cyF = fy0 - j;
        for (let i = -Math.ceil(w); i <= Math.ceil(w); i++) {
          if (Math.abs(i) > w) continue;
          const d = Math.abs(i) / (w || 1);
          if (u < 0.36 && d < 0.42) pT(cxF + i, cyF, FLAME[6]);
          else if (u < 0.54 && d < 0.62) pT(cxF + i, cyF, FLAME[5]);
          else if (u < 0.68 && d < 0.74) pT(cxF + i, cyF, FLAME[4]);
          else if (u < 0.80 && d < 0.85) pT(cxF + i, cyF, FLAME[3]);
          else pT(cxF + i, cyF, u > 0.88 ? FLAME[0] : u > 0.76 ? FLAME[1] : FLAME[2]);
        }
      }
    }, OUT_F, 2);

    // Floating tiny candle ember spark above flame tip
    const spPh = f % 16;
    if (spPh < 10) {
      const sx = Math.round(fx0 + sway + Math.sin(f * 0.6) * 3.4);
      const sy = Math.round(fy0 - flickH - 6 - spPh * 1.1);
      if (sy >= 8 && sx >= 8 && sx < N - 8) {
        out[sy * N + sx] = spPh < 5 ? FLAME[4] : FLAME[2];
        out[sy * N + sx + 1] = FLAME[5];
      }
    }

    // Soft floating warm candlelight motes around shell boat
    const p1 = (f % 24) / 24;
    if (p1 < 0.72) {
      const mx = Math.round(fx0 - 20 - Math.sin(t) * 4);
      const my = Math.round(fy0 - 10 - p1 * 16);
      out[my * N + mx] = p1 < 0.35 ? FLAME[4] : FLAME[2];
      out[my * N + mx + 1] = CW;
    }
    const p2 = ((f + 12) % 24) / 24;
    if (p2 < 0.72) {
      const mx = Math.round(fx0 + 20 + Math.cos(t) * 4);
      const my = Math.round(fy0 - 7 - p2 * 16);
      out[my * N + mx] = p2 < 0.35 ? FLAME[4] : CW;
      out[my * N + mx - 1] = FLAME[5];
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_nut_boat_candle_hi;
},
function(){
const perforated_ticket_roll_hi = (() => {
  // ミシン目入りのロール回数券 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const tag = new Uint8Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.32) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const R = ramp("#4a0917", "#6b0f22", "#8f182c", "#b52236", "#d63140", "#eb464b", "#f76a65", "#ff9687", "#ffc2b5");
  const CR = ramp("#7d624c", "#9c7f66", "#baa082", "#d4be9f", "#e8d6bc", "#f4e8d3", "#fcf5e6", "#fffdf7");
  const CB = ramp("#2e1812", "#47271c", "#633828", "#854f38", "#a8694c", "#c98b68", "#e3ad88");
  const GD = ramp("#78480c", "#ab6e16", "#d69724", "#f5c23b", "#ffe16b", "#fff5a8", "#ffffff");
  const OUT_D = rgb("#300d17"), OUT_M = rgb("#5c1824"), OUT_L = rgb("#8a352c");
  const OUT_GD = rgb("#6b400b");
  const CORE_HOLE = rgb("#211114");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function dot(x, y, r, c) {
    const cx = Math.round(x), cy = Math.round(y);
    const rr = r * r;
    for (let j = Math.floor(cy - r); j <= Math.ceil(cy + r); j++) {
      for (let i = Math.floor(cx - r); i <= Math.ceil(cx + r); i++) {
        if ((i - cx) * (i - cx) + (j - cy) * (j - cy) <= rr) px(i, j, c);
      }
    }
  }
  function commit(draw, edgeMode = 0) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          if (edgeMode === 1) buf[i] = OUT_GD;
          else buf[i] = (y > 96 || x > 118) ? OUT_D : (y < 48 ? OUT_L : OUT_M);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rosetteValue(u, v) {
    const r = Math.hypot(u, v);
    const a = Math.atan2(v, u);
    const star = 0.72 + 0.28 * Math.cos(a * 8);
    if (r < 0.24) return 3;
    if (r < 0.42 && Math.abs(Math.cos(a * 4)) > 0.35) return 2;
    if (r < star * 0.92 && r > star * 0.62) return 1;
    if (Math.abs(r - 0.96) < 0.08) return 1;
    return 0;
  }

  function drawStrip(t) {
    const ph = (t / P) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.8;
    const flapA = Math.sin(ph) * 3.0;
    const flapB = Math.sin(ph - 0.85) * 6.8;
    const stripLen = 84;
    const perfAt = 42;
    const halfW = 20.5;
    const cosT = 0.945, sinT = 0.326;
    const nxBase = -sinT, nyBase = cosT;

    commit(() => {
      for (let s = 0; s <= stripLen; s += 0.8) {
        const isFirst = s < perfAt;
        const localU = isFirst ? (s / perfAt) : ((s - perfAt) / (stripLen - perfAt));
        const wave = isFirst
          ? Math.sin(localU * Math.PI) * 1.2 + flapA * localU * 0.55
          : flapA * 0.55 + Math.sin(localU * 1.85) * flapB + localU * localU * Math.sin(ph - 0.35) * 2.5;
        const curlDrop = isFirst ? 0 : Math.pow(localU, 1.8) * 1.8;
        const bx = 56 + s * cosT;
        const by = 86 + bob + s * sinT + wave + curlDrop;
        const dWave = isFirst
          ? Math.cos(localU * Math.PI) * 0.08
          : Math.cos(localU * 1.85) * flapB * 0.032;
        const shadeWave = clamp(0.62 + dWave * 2.4 - (isFirst ? (1 - localU) * 0.22 : 0), 0.15, 0.96);
        const isPerfCol = Math.abs(s - perfAt) < 1.1;
        const isEnd = s > stripLen - 1.2;

        for (let v = -halfW; v <= halfW; v += 0.8) {
          const av = Math.abs(v);
          if (isPerfCol) {
            if (av < 4.5 || av > halfW - 3.0) continue;
            if (((Math.round(v + 40) % 6) < 2)) continue;
          }
          if (isEnd && av < 4.2) continue;
          if (isEnd && av > halfW - 2.2) continue;

          const pxX = Math.round(bx + nxBase * v);
          const pxY = Math.round(by + nyBase * v);
          const fiber = (noise(Math.round(s * 2), Math.round(v * 2)) - 0.5) * 0.12;
          const vShade = shadeWave - (v / halfW) * 0.14 + fiber;
          // Roll cast shadow onto first ticket
          const cast = isFirst && s < 15 ? (1 - s / 15) * 0.28 : 0;

          if (isPerfCol) {
            px(pxX, pxY, pick(CR, 0.22 + fiber, pxX, pxY, 0.15));
            continue;
          }
          const nearPerf = Math.abs(s - perfAt) < 3.6;
          const onOuterRed = av > halfW - 4.4 || s < 3.0 || isEnd || (nearPerf && av > 4.2);
          const onGoldLine = !onOuterRed && (Math.abs(av - (halfW - 6.0)) < 0.75 || Math.abs(s - (isFirst ? 5.2 : perfAt + 5.6)) < 0.7 || Math.abs(s - (isFirst ? perfAt - 5.6 : stripLen - 4.8)) < 0.7);
          const onInnerRed = !onOuterRed && !onGoldLine && Math.abs(av - (halfW - 7.8)) < 0.7;

          if (onOuterRed) {
            const bevel = av > halfW - 1.2 && v < 0 ? 0.18 : (av > halfW - 1.2 && v > 0 ? -0.18 : 0);
            px(pxX, pxY, pick(R, vShade + bevel - cast, pxX, pxY, 0.26));
          } else if (onGoldLine) {
            px(pxX, pxY, pick(GD, vShade + 0.08 - cast, pxX, pxY, 0.2));
          } else if (onInnerRed) {
            px(pxX, pxY, pick(R, vShade - 0.1 - cast, pxX, pxY, 0.2));
          } else {
            const ls = isFirst ? (s - perfAt * 0.5) : (s - (perfAt + (stripLen - perfAt) * 0.5));
            const u = ls / 10.2, w = v / 9.2;
            const ros = rosetteValue(u, w);
            // Tiny side ticket stub notches (no letters)
            const decoDot = Math.abs(Math.abs(ls) - 12.2) < 1.3 && Math.abs(av - 5.0) < 1.3;
            const decoBar = Math.abs(ls) > 10.8 && Math.abs(ls) < 13.6 && Math.abs(v) < 2.2;
            if (ros === 3) {
              px(pxX, pxY, pick(GD, 0.74 - cast + dWave, pxX, pxY, 0.15));
            } else if (ros === 2) {
              px(pxX, pxY, pick(R, 0.62 - cast + dWave, pxX, pxY, 0.2));
            } else if (ros === 1) {
              px(pxX, pxY, pick(R, 0.34 - cast, pxX, pxY, 0.18));
            } else if (decoDot) {
              px(pxX, pxY, pick(GD, 0.64 - cast, pxX, pxY, 0.15));
            } else if (decoBar) {
              px(pxX, pxY, pick(R, 0.44 - cast, pxX, pxY, 0.18));
            } else {
              // Subtle cream paper horizontal cotton ridges
              const ridge = Math.sin(v * 0.9) * 0.025;
              px(pxX, pxY, pick(CR, vShade + 0.16 + ridge - cast, pxX, pxY, 0.28));
            }
          }
        }
      }
      // Subtle paper thickness edge on lower border of fluttering tip
      for (let s = 44; s <= stripLen - 2; s += 1) {
        const localU = (s - perfAt) / (stripLen - perfAt);
        const wave = flapA * 0.55 + Math.sin(localU * 1.85) * flapB + localU * localU * Math.sin(ph - 0.35) * 2.5;
        const bx = 56 + s * cosT + nxBase * (halfW + 0.8);
        const by = 86 + bob + s * sinT + wave + Math.pow(localU, 1.8) * 1.8 + nyBase * (halfW + 0.8);
        px(bx, by, R[1]);
        const tx = 56 + s * cosT - nxBase * (halfW - 0.6);
        const ty = 86 + bob + s * sinT + wave + Math.pow(localU, 1.8) * 1.8 - nyBase * (halfW - 0.6);
        px(tx, ty, R[7]);
      }
    }, 0);
  }

  // Precompute the cylindrical red roll barrel + wound spiral cross-section once at init
  const rollBuf = new Uint32Array(N * N);
  let rMinX = N, rMinY = N, rMaxX = 0, rMaxY = 0;
  function buildRoll() {
    const cx = 48, cy = 58;
    const rx = 28.5, ry = 28.0;
    const len = 43;
    const dx = 0.85, dy = -0.37;
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    for (let d = len; d >= 0; d -= 0.65) {
      const ox = cx + d * dx;
      const oy = cy + d * dy;
      const uLen = d / len;
      for (let y = Math.floor(oy - ry); y <= Math.ceil(oy + ry); y++) {
        for (let x = Math.floor(ox - rx); x <= Math.ceil(ox + rx); x++) {
          const nx = (x - ox) / rx, ny = (y - oy) / ry;
          const d2 = nx * nx + ny * ny;
          if (d2 > 1.0) continue;
          if (d > 0.7 && d2 < 0.72) continue;
          const nz = Math.sqrt(Math.max(0, 1 - d2));
          const lit = clamp(0.32 + 0.64 * Math.max(0, -0.32 * nx - 0.78 * ny + 0.42 * nz), 0, 1);
          const grain = (noise(Math.round(d * 2), Math.round((Math.atan2(ny, nx) + 4) * 18)) - 0.5) * 0.08;
          const isCenterBand = Math.abs(uLen - 0.5) < 0.14;
          const isGoldEdge = Math.abs(Math.abs(uLen - 0.5) - 0.155) < 0.03;
          const isSideStripe = Math.abs(uLen - 0.14) < 0.03 || Math.abs(uLen - 0.86) < 0.03;
          const isBackRim = uLen > 0.96;

          if (isCenterBand) {
            const seam = Math.abs(ny) < 0.08 && uLen > 0.45 && uLen < 0.55 ? -0.1 : 0;
            px(x, y, pick(CR, lit + 0.08 + grain + seam, x, y, 0.25));
          } else if (isGoldEdge) {
            px(x, y, pick(GD, lit + 0.06, x, y, 0.18));
          } else if (isSideStripe) {
            px(x, y, pick(CR, lit * 0.95, x, y, 0.2));
          } else if (isBackRim) {
            px(x, y, pick(R, lit - 0.14, x, y, 0.2));
          } else {
            px(x, y, pick(R, lit + 0.04 + grain, x, y, 0.28));
          }
        }
      }
    }
    for (let d = 2; d < len - 2; d += 0.6) {
      const uLen = d / len;
      if (Math.abs(uLen - 0.5) < 0.14) continue;
      const sx = cx + d * dx - 11.5;
      const sy = cy + d * dy - 23.0;
      px(sx, sy, R[7]);
      px(sx + 1, sy + 1, R[8]);
    }
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const rad = Math.hypot(nx, ny);
        if (rad > 1.0) continue;
        const ang = Math.atan2(ny, nx);
        const lit = clamp(0.45 + 0.55 * (-0.36 * nx - 0.52 * ny + 0.42), 0, 1);
        const fine = (noise(x, y) - 0.5) * 0.07;

        if (rad < 0.23) {
          const innerX = (x - (cx + 2.2)) / (rx * 0.23);
          const innerY = (y - (cy - 1.2)) / (ry * 0.23);
          if (Math.hypot(innerX, innerY) < 0.78) px(x, y, CORE_HOLE);
          else px(x, y, pick(CB, 0.22 + (nx + ny) * 0.15, x, y, 0.15));
        } else if (rad < 0.37) {
          const flute = Math.sin(ang * 18) * 0.06;
          const ring = Math.abs(rad - 0.30) < 0.015 ? -0.22 : 0;
          px(x, y, pick(CB, lit + 0.06 + flute + ring + fine, x, y, 0.22));
        } else if (rad > 0.87) {
          const bevel = rad > 0.96 ? -0.22 : (rad < 0.90 ? -0.14 : 0.08);
          px(x, y, pick(R, lit + bevel + fine, x, y, 0.22));
        } else {
          const spiral = ((rad - 0.37) * 14.5 + (ang / (Math.PI * 2))) % 1;
          const seam = spiral < 0.24;
          const shadowEdge = spiral > 0.86;
          if (seam) px(x, y, pick(R, lit * 0.72 + 0.08 + fine, x, y, 0.2));
          else if (shadowEdge) px(x, y, pick(CR, lit * 0.62 + fine, x, y, 0.2));
          else px(x, y, pick(CR, lit + 0.08 + fine, x, y, 0.26));
        }
      }
    }
    for (let a = 3.15; a < 4.55; a += 0.05) {
      px(cx + Math.cos(a) * (rx - 2.6), cy + Math.sin(a) * (ry - 2.6), R[8]);
    }
    cur = buf;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) rollBuf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          rollBuf[i] = (y > 96 || x > 118) ? OUT_D : (y < 48 ? OUT_L : OUT_M);
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    rMinX = x0; rMinY = y0; rMaxX = x1; rMaxY = y1;
  }
  buildRoll();

  function drawRoll(t) {
    const ph = (t / P) * Math.PI * 2;
    const dy = Math.round(Math.sin(ph) * 1.8);
    for (let y = rMinY; y <= rMaxY; y++) {
      const ty = y + dy;
      if (ty < 4 || ty > N - 5) continue;
      const srcRow = y * N;
      const dstRow = ty * N;
      for (let x = rMinX; x <= rMaxX; x++) {
        const col = rollBuf[srcRow + x];
        if (col) buf[dstRow + x] = col;
      }
    }
  }

  function sparkle(cx, cy, r, col, core) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    commit(() => {
      for (let i = -r; i <= r; i++) {
        const p = Math.abs(i) / r;
        const c = p < 0.45 ? core : (p < 0.8 ? col : GD[3]);
        px(cx + i, cy, c);
        px(cx, cy + i, c);
        if (p < 0.55) { px(cx + i, cy - 1, c); px(cx + i, cy + 1, c); px(cx - 1, cy + i, c); px(cx + 1, cy + i, c); }
      }
      const d = Math.round(r * 0.45);
      for (let i = -d; i <= d; i++) { px(cx + i, cy + i, col); px(cx + i, cy - i, col); }
    }, 1);
  }

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.8;
    drawStrip(t);
    drawRoll(t);

    // Traveling golden gleam gliding down the perforated tear line
    const flapA = Math.sin(ph) * 3.0;
    const sweep = (t % 24) / 23;
    const perfX = 56 + 42 * 0.945;
    const perfY = 86 + bob + 42 * 0.326 + flapA * 0.55;
    if (sweep < 0.78) {
      const sv = (sweep / 0.78) * 38 - 19;
      const sx = perfX - 0.326 * sv;
      const sy = perfY + 0.945 * sv;
      const sr = Math.sin((sweep / 0.78) * Math.PI) * 5.2;
      sparkle(sx, sy, sr, GD[4], GD[6]);
    }
    const p1 = Math.max(0, Math.sin(((t - 7) / 14) * Math.PI));
    const p2 = Math.max(0, Math.sin(((t - 27) / 14) * Math.PI));
    if (t >= 7 && t <= 21) sparkle(perfX + 4, perfY - 19, p1 * 8.5, GD[4], GD[6]);
    if (t >= 27 && t <= 41) sparkle(128, 92 + bob + Math.sin(ph - 0.85) * 3.5, p2 * 7.2, GD[4], GD[6]);
  }

  return function(frame = 0) {
    buf.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return perforated_ticket_roll_hi;
},
function(){
const fair_isle_wool_socks_hi = (() => {
  // 雪結晶柄の厚手ウール靴下 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.3) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const RD = ramp("#420b1a", "#661226", "#8c1b32", "#b3283d", "#d43d48", "#eb5857", "#fa8075", "#ffb0a3");
  const NV = ramp("#0c142e", "#14224a", "#1e3269", "#2a478c", "#3a60b0", "#5580cf", "#7da6eb", "#b0ceff");
  const CR = ramp("#706b7d", "#8e8896", "#aba5ad", "#c9c2c4", "#e3dbd6", "#f2ebe2", "#faf4eb", "#fffdf7");
  const WM = ramp("#d98b1c", "#f5b836", "#ffe170", "#fff5b8", "#ffffff");
  const OUT_R = rgb("#330e1c"), OUT_N = rgb("#101733"), OUT_W = rgb("#8a5410");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const pad = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const r = r0 + (r1 - r0) * s;
        const d2 = ex * ex + ey * ey;
        if (d2 <= r * r) {
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const l = clamp(0.28 + 0.68 * (-0.42 * (ex / r) - 0.48 * (ey / r) + 0.56 * nz), 0, 1);
          px(x, y, fn(x, y, s, ex / r, ey / r, l));
        }
      }
    }
  }

  function commit(draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          buf[i] = edgeCol;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Authentic chunky knit V-stitch height modulation
  function vStitch(u, v) {
    const col = ((u % 4) + 4) % 4;
    const row = ((v % 4) + 4) % 4;
    if (col === 0 && (row === 1 || row === 2)) return 0.11;
    if (col === 2 && (row === 1 || row === 2)) return 0.09;
    if (col === 1 && (row === 2 || row === 3)) return -0.10;
    if (col === 3 && row === 0) return -0.09;
    return 0.02;
  }

  // Crisp 8-point Nordic Fair Isle snowflake cell (repeats every 18px horizontally)
  function isSnowflake(lx, ly) {
    const cx = (((lx + 27) % 18) + 18) % 18 - 9;
    const cy = ly;
    const ax = Math.abs(cx), ay = Math.abs(cy);
    if (ax <= 1 && ay <= 7) return true;
    if (ay <= 1 && ax <= 7) return true;
    if (Math.abs(ax - ay) <= 1 && ax <= 5) return true;
    if (ax === 6 && ay === 2) return true;
    if (ay === 6 && ax === 2) return true;
    if (ax === 4 && ay === 1) return false;
    return false;
  }

  function drawSock(ox, oy, lift, toeFlex, dim) {
    const bias = dim ? -0.16 : 0.05;
    const heelX = ox - 2, heelY = oy + 69 - lift * 0.5;
    const toeX = ox + 42 + toeFlex * 2.5, toeY = oy + 81 - toeFlex * 3.8;

    commit(() => {
      // Foot & rounded toe box
      capsule(heelX, heelY, toeX, toeY, 21.5, 18.0, (x, y, s, ux, uy, l) => {
        const u = Math.round(x - ox), v = Math.round(y - oy);
        const stitch = vStitch(u, v);
        const wool = (noise(x, y) - 0.5) * 0.06;
        const lit = l + bias + stitch + wool;
        if (s > 0.72) {
          // Toe seam ridge
          const seam = Math.abs(s - 0.75) < 0.03 ? -0.18 : 0;
          return pick(RD, lit + 0.06 + seam, x, y, 0.25);
        }
        if (s < 0.26) {
          return pick(NV, lit + 0.02, x, y, 0.25);
        }
        // Fair Isle instep mini-stars & diamond dots on cream wool
        const pu = (((u + 16) % 10) + 10) % 10 - 5;
        const pv = (((v - 66) % 10) + 10) % 10 - 5;
        const md = Math.abs(pu) + Math.abs(pv);
        if (md <= 1) return pick(RD, lit + 0.08, x, y, 0.2);
        if (md === 3 && Math.abs(pu) > 0 && Math.abs(pv) > 0) return pick(NV, lit + 0.04, x, y, 0.2);
        return pick(CR, lit + 0.08, x, y, 0.28);
      });

      // Reinforced navy knitted heel gusset cup
      capsule(heelX - 4, heelY + 2, heelX + 5, heelY + 7, 15.0, 12.2, (x, y, s, ux, uy, l) => {
        const stitch = vStitch(Math.round(x - ox), Math.round(y - oy));
        const rim = Math.hypot(ux, uy) > 0.85 ? -0.16 : 0;
        return pick(NV, l + bias + stitch + rim, x, y, 0.25);
      });

      // Leg cylinder with chunky folded ribbed cuff & Nordic Fair Isle bands
      capsule(ox, oy + 2, ox, oy + 64, 23.0, 21.8, (x, y, s, ux, uy, l) => {
        const lx = Math.round(x - ox);
        const ly = Math.round(y - oy);
        const wool = (noise(x, y) - 0.5) * 0.06;
        // Ribbed top cuff (vertical knit columns)
        if (ly < 18) {
          const rib = ((lx + 40) % 5 < 2) ? 0.14 : -0.12;
          const lit = l + bias + rib + wool;
          if (ly >= 11 && ly <= 14) return pick(CR, lit + 0.12, x, y, 0.24);
          if (ly >= 15 && ly <= 17) return pick(NV, lit + 0.04, x, y, 0.22);
          return pick(RD, lit + 0.08, x, y, 0.24);
        }
        const stitch = vStitch(lx, ly);
        const lit = l + bias + stitch + wool;
        // Upper white dotted divider row
        if (ly < 22) {
          if (ly === 19 || ly === 20) return pick(CR, lit + 0.1, x, y, 0.2);
          return pick(RD, lit + 0.06, x, y, 0.2);
        }
        // Main navy Nordic snowflake band
        if (ly < 46) {
          const my = ly - 34;
          if (Math.abs(my) === 10 && (((lx + 40) % 4) < 2)) return pick(RD, lit + 0.1, x, y, 0.18);
          if (Math.abs(my) === 8 && (((lx + 40) % 6) === 0)) return pick(CR, lit + 0.14, x, y, 0.18);
          if (isSnowflake(lx, my)) return pick(CR, lit + 0.18, x, y, 0.18);
          return pick(NV, lit + 0.04, x, y, 0.25);
        }
        // Cream chevron zig-zag mountain band
        if (ly < 56) {
          const zig = Math.abs((((lx + 48) % 10) + 10) % 10 - 5);
          const dy = (ly - 48) - zig;
          if (Math.abs(dy) <= 1.2) return pick(RD, lit + 0.1, x, y, 0.2);
          if (ly === 46 || ly === 55) return pick(NV, lit + 0.02, x, y, 0.2);
          return pick(CR, lit + 0.12, x, y, 0.24);
        }
        // Crimson lower diamond band
        const dx = (((lx + 44) % 12) + 12) % 12 - 6;
        const dy = ly - 61;
        if (Math.abs(dx) + Math.abs(dy) === 4 || (Math.abs(dx) <= 1 && Math.abs(dy) <= 1)) {
          return pick(CR, lit + 0.15, x, y, 0.2);
        }
        return pick(RD, lit + 0.06, x, y, 0.25);
      });

      // Soft warm ribbed top edge highlight + inner opening shadow
      for (let i = -18; i <= 18; i++) {
        const edgeY = Math.round(oy + Math.sqrt(Math.max(0, 1 - (i / 22) * (i / 22))) * 2.5 - 19);
        px(ox + i, edgeY + 1, dim ? RD[3] : RD[6]);
        if (Math.abs(i) < 15) {
          px(ox + i, edgeY + 2, RD[2]);
        }
      }
      // Cozy plush highlight along toe dome
      capsule(toeX - 5, toeY - 8, toeX + 6, toeY - 4, 5.2, 3.2, (x, y, s, ux, uy, l) => {
        return pick(RD, l + (dim ? 0.16 : 0.34), x, y, 0.22);
      });
      // Subtle knit fuzz dots around heel/cuff edge
      for (let i = 0; i < 6; i++) {
        px(ox - 23, oy + 6 + i * 9, i % 2 ? RD[3] : NV[3]);
      }
    }, dim ? OUT_N : OUT_R);
  }

  function warmStar(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    commit(() => {
      for (let i = -r; i <= r; i++) {
        const p = Math.abs(i) / r;
        const c = p < 0.45 ? WM[4] : (p < 0.78 ? WM[2] : WM[1]);
        px(x + i, y, c);
        px(x, y + i, c);
      }
      if (r >= 4) {
        px(x - 1, y - 1, WM[3]); px(x + 1, y - 1, WM[3]);
        px(x - 1, y + 1, WM[3]); px(x + 1, y + 1, WM[3]);
      }
    }, OUT_W);
  }

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const bounce1 = Math.abs(Math.sin(ph)) * 6.5;
    const bounce2 = Math.abs(Math.sin(ph + Math.PI * 0.5)) * 6.5;
    const flex1 = Math.sin(ph * 2) * 1.1;
    const flex2 = Math.sin(ph * 2 + Math.PI) * 1.1;

    // Rear sock (upper-left, cooler shadow)
    drawSock(48, 36 - Math.round(bounce1), bounce1, flex1, true);
    // Front sock (lower-right, rich warm light)
    drawSock(84, 52 - Math.round(bounce2), bounce2, flex2, false);

    // Cozy warmth twinkles around toe, heel, and cuff
    const w1 = Math.max(0, Math.sin(((t - 4) / 14) * Math.PI));
    const w2 = Math.max(0, Math.sin(((t - 22) / 14) * Math.PI));
    const w3 = Math.max(0, Math.sin(((t - 34) / 12) * Math.PI));
    if (t >= 4 && t <= 18) warmStar(136, 118 - w1 * 5, w1 * 7.5);
    if (t >= 22 && t <= 36) warmStar(26, 94 - w2 * 5, w2 * 6.8);
    if (t >= 34 && t <= 46) warmStar(114, 29 - w3 * 4, w3 * 6.2);

    // Gently rising tiny cozy warmth motes
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 12) % P) / P;
      const mx = 42 + i * 28 + Math.sin(k * Math.PI * 2 + i) * 5;
      const my = 32 - k * 14;
      if (k > 0.1 && k < 0.86) {
        const c = k < 0.45 ? WM[3] : WM[1];
        const rx = Math.round(mx), ry = Math.round(my);
        for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) px(rx + dx, ry + dy, c);
        px(rx + 1, ry + 1, WM[4]);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fair_isle_wool_socks_hi;
},
function(){
const alchemist_bandolier_kit_hi = (() => {
  // 三色小瓶が並ぶ革の斜め掛け帯 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.28) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const LTH = ramp("#29130b", "#3d1e12", "#542c1a", "#703e25", "#8f5334", "#ad6c46", "#c9895f", "#e3ac7f");
  const BR = ramp("#472a0b", "#704613", "#9e671c", "#c98c28", "#edb53c", "#ffd969", "#fff2a8", "#ffffff");
  const CK = ramp("#3b2112", "#5c361e", "#82512e", "#a87045", "#c99463", "#e6b888");
  const GL = ramp("#435d78", "#6586a6", "#8fb3d4", "#bad9f2", "#e0f2ff", "#f7fcff", "#ffffff");
  const STITCH = rgb("#edd4a8");

  const R_RED = ramp("#4a0918", "#751226", "#a81c32", "#d92f3e", "#f25555", "#ff8b85", "#ffc7c2", "#fff0ef");
  const R_BLU = ramp("#0b1a4d", "#143180", "#1f53b8", "#2d7ce3", "#52a8ff", "#8fd0ff", "#ccebff", "#f0faff");
  const R_GRN = ramp("#07361c", "#0f592d", "#1c8541", "#2db554", "#55db72", "#91f59b", "#ccffd0", "#f0fff2");

  const OUT_L = rgb("#21100a");
  const OUT_S = rgb("#1f2e42");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const pad = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const r = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= r * r) {
          px(x, y, fn(x, y, s, ex / r, ey / r, Math.hypot(ex, ey)));
        }
      }
    }
  }
  function commit(draw, edgeCol = OUT_L) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) buf[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawVial(cx, cy, liq, phase, f, outCol) {
    commit(() => {
      // Tapered porous cork stopper
      for (let y = cy - 36; y <= cy - 25; y++) {
        const v = (y - (cy - 36)) / 11;
        const hw = 6.2 - v * 1.1;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          const pore = noise(x * 3, y * 3) > 0.78 ? -0.22 : (noise(x * 2, y * 2) - 0.5) * 0.14;
          const l = clamp(0.56 - u * 0.34 - v * 0.18 + pore, 0, 1);
          px(x, y, pick(CK, l, x, y, 0.25));
        }
      }
      // Glass neck and rolled lip collar
      for (let y = cy - 26; y <= cy - 16; y++) {
        const lip = y < cy - 22;
        const hw = lip ? 8.2 : 6.0;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          const u = (x - cx) / hw;
          const gl = clamp(0.52 - Math.abs(u - -0.42) * 0.85 + (lip ? 0.16 : 0), 0.08, 0.98);
          if (Math.abs(u + 0.45) < 0.2) px(x, y, GL[6]);
          else px(x, y, pick(GL, gl, x, y, 0.18));
        }
      }

      // Spherical glass flask with dynamic sloshing potion
      const rOuter = 16.5;
      ellipse(cx, cy, rOuter, rOuter, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const tilt = Math.sin(phase) * 0.22;
        const ripple = Math.sin(u * 4.5 + phase * 1.6) * 0.075;
        const level = -0.14 + u * tilt + ripple;

        // Thick glass shell rim
        if (d2 > 0.76) {
          const rimLit = clamp(0.38 - 0.38 * u - 0.34 * v + 0.28 * z, 0, 1);
          if (u < -0.5 && v < -0.1) return GL[6];
          if (v > 0.5 && u > -0.35 && u < 0.45) return liq[5];
          return pick(GL, rimLit + 0.14, x, y, 0.18);
        }
        if (v > level) {
          // Potion liquid with glowing inner caustic core and meniscus band
          const depth = clamp((v - level) * 0.75, 0, 1);
          if (v < level + 0.11) return liq[6];
          const caustic = Math.max(0, 1 - Math.hypot(u - 0.16, v - 0.45) * 1.9) * 0.34;
          const lit = clamp(0.46 - depth * 0.42 - 0.30 * u + 0.38 * z + caustic, 0, 1);
          return pick(liq, lit, x, y, 0.25);
        }
        // Empty clear glass upper dome
        const gl = clamp(0.28 - 0.38 * u - 0.36 * v + 0.34 * z, 0, 1);
        return pick(GL, gl, x, y, 0.2);
      });

      // Rising luminous bubbles inside elixir
      for (let b = 0; b < 3; b++) {
        const k = ((f + b * 10 + Math.round(phase * 5)) % 24) / 24;
        const bx = cx - 4 + b * 4.5 + Math.sin(k * Math.PI * 2 + phase + b) * 2.5;
        const by = cy + 10 - k * 12;
        if (by > cy - 2 && Math.hypot(bx - cx, by - cy) < rOuter - 4) {
          ellipse(bx, by, b === 0 ? 2.1 : 1.5, b === 0 ? 2.1 : 1.5, () => liq[7]);
          px(bx - 1, by - 1, GL[6]);
        }
      }
      // Crisp curved glass specular highlights
      ellipse(cx - 8.2, cy - 6.8, 2.2, 4.2, () => GL[6]);
      px(cx - 6.5, cy - 10.5, GL[6]);
      px(cx - 5.5, cy - 11.2, GL[5]);
      // Soft lower caustic bounce dot
      ellipse(cx + 5.5, cy + 7.5, 3.0, 1.5, () => liq[6]);

      // Front leather retaining strap + twin brass studs holding the vial tight
      for (let x = cx - 15; x <= cx + 15; x++) {
        const u = (x - cx) / 15;
        const curve = Math.round((1 - u * u) * 2.0);
        for (let dy = 0; dy < 5; dy++) {
          const yy = cy + 5 + curve + dy;
          const pebble = (noise(x * 2, yy * 2) - 0.5) * 0.14;
          const lit = clamp(0.62 - Math.abs(u) * 0.36 - dy * 0.11 + pebble, 0, 1);
          px(x, yy, dy === 2 && ((x + 40) % 4 === 0) ? STITCH : pick(LTH, lit, x, yy, 0.22));
        }
      }
      for (const sx of [cx - 12, cx + 12]) {
        ellipse(sx, cy + 7, 2.4, 2.4, (x, y, u, v) => pick(BR, 0.62 - 0.35 * u - 0.35 * v, x, y, 0.14));
        px(sx - 1, cy + 6, BR[7]);
      }
    }, outCol);
  }

  function sparkle(x, y, r, col) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    commit(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) < r * 0.45 ? GL[6] : col);
        px(x, y + i, Math.abs(i) < r * 0.45 ? GL[6] : col);
      }
    }, OUT_S);
  }

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 4.2) - 2;

    // 1. Heavy stitched saddle-leather diagonal bandolier strap
    commit(() => {
      const x0 = 32, y0 = 123 + bob, x1 = 132, y1 = 46 + bob;
      const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy);
      capsule(x0, y0, x1, y1, 15.2, 15.2, (x, y, s) => {
        const dSigned = ((x - x0) * (-dy) + (y - y0) * dx) / L;
        const ad = Math.abs(dSigned);
        const pebble = (noise(x * 2, y * 2) - 0.5) * 0.18 + (noise(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.1;
        const burnish = ad > 12.0 ? -0.26 : 0;
        const edgeHi = dSigned < -9.8 && dSigned > -12.0 ? 0.16 : 0;
        const lit = clamp(0.58 - dSigned * 0.022 - s * 0.08 + pebble + burnish + edgeHi, 0, 1);
        // Pale waxed linen stitching along both borders
        if (Math.abs(ad - 10.0) < 0.95 && ((Math.round(s * L) % 9) < 4)) return STITCH;
        return pick(LTH, lit, x, y, 0.25);
      });

      // Upper leather tab & brushed brass D-ring loop
      capsule(122, 38 + bob, 136, 52 + bob, 8.2, 8.2, (x, y, s, ux, uy) => {
        const r = Math.hypot(ux, uy);
        if (r < 0.44) return pick(LTH, 0.25, x, y, 0.15);
        return pick(BR, 0.62 - 0.35 * ux - 0.35 * uy, x, y, 0.18);
      });

      // Lower-left cast brass buckle frame & prong
      ellipse(36, 120 + bob, 11.6, 10.8, (x, y, u, v) => {
        if (Math.hypot(u, v) < 0.48) return pick(LTH, 0.34, x, y, 0.15);
        return pick(BR, 0.60 - 0.35 * u - 0.36 * v, x, y, 0.18);
      });
      capsule(30, 120 + bob, 42, 120 + bob, 1.8, 1.8, () => BR[6]);
      // Leather decorative brass rivets along strap
      for (const [rx, ry] of [[70, 96], [98, 74], [122, 55]]) {
        ellipse(rx, ry + bob, 2.8, 2.8, (x, y, u, v) => pick(BR, 0.62 - 0.3 * u - 0.35 * v, x, y, 0.14));
        px(rx - 1, ry - 1 + bob, BR[7]);
      }
    }, OUT_L);

    // 2. Leather holster cradle backs
    const vials = [
      { x: 58, y: 97 + bob, r: R_RED, ph: ph * 2, out: rgb("#380a16") },
      { x: 86, y: 74 + bob, r: R_BLU, ph: ph * 2 + 2.1, out: rgb("#0d1b3d") },
      { x: 114, y: 52 + bob, r: R_GRN, ph: ph * 2 + 4.2, out: rgb("#0a2e1a") }
    ];
    for (const v of vials) {
      commit(() => {
        for (let y = v.y - 8; y <= v.y + 15; y++) {
          for (let x = v.x - 18; x <= v.x + 18; x++) {
            const u = (x - v.x) / 18;
            const pebble = (noise(x * 2, y * 2) - 0.5) * 0.12;
            px(x, y, pick(LTH, 0.36 - Math.abs(u) * 0.16 + pebble, x, y, 0.2));
          }
        }
      }, OUT_L);
    }

    // 3. Three plump spherical glass elixir vials
    for (const v of vials) {
      drawVial(v.x, v.y, v.r, v.ph, t, v.out);
    }

    // 4. Staggered crisp glass gleams
    const sp = (at, x, y, col) => {
      const k = (t - at + P) % P;
      if (k < 10) {
        const r = [0, 2, 4, 6, 7, 5, 3, 2, 0, 0][k];
        sparkle(x, y, r, col);
      }
    };
    sp(4, 48, 86 + bob, R_RED[6]);
    sp(20, 78, 62 + bob, R_BLU[6]);
    sp(36, 108, 38 + bob, R_GRN[6]);
  }

  return function(frame = 0) {
    buf.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return alchemist_bandolier_kit_hi;
},
function(){
const ear_wax_curette_light_hi = (() => {
  // 先端が光る診察用耳かきライト 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.28) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }

  const WHT = ramp("#5f748f", "#7e96b3", "#a2b9d4", "#c5d8eb", "#e3eef7", "#f2f8fc", "#fafdff", "#ffffff");
  const MTL = ramp("#334459", "#4f6680", "#738da8", "#9bb5cf", "#c7daeb", "#e8f3fc", "#ffffff");
  const TEL = ramp("#0f424f", "#186475", "#24899c", "#3eb0bf", "#73d6de", "#b8f4f5");
  const ACR = ramp("#3e87a8", "#65b3d1", "#98d8eb", "#ccf2fc", "#edfbff", "#ffffff");
  const LGT = ramp("#f08d1d", "#ffba3b", "#ffda6b", "#fff0a6", "#fffbe0", "#ffffff");
  const LED = ramp("#1ca856", "#5ef291", "#d9ffe6");
  const OUT_BODY = rgb("#1f2e42");
  const OUT_LGT = rgb("#b36410");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const pad = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const r = r0 + (r1 - r0) * s;
        const d2 = ex * ex + ey * ey;
        if (d2 <= r * r) {
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const l = clamp(0.46 - 0.56 * (ex / r) - 0.56 * (ey / r) + 0.14 * nz, 0, 1);
          px(x, y, fn(x, y, s, ex / r, ey / r, l));
        }
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ellipse(x, y, w * 0.5, w * 0.5, () => c);
    }
  }
  function commit(draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) buf[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r, cOuter, cCore, edgeCol) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    commit(() => {
      for (let i = -r; i <= r; i++) {
        const p = Math.abs(i) / r;
        const c = p < 0.45 ? cCore : cOuter;
        px(cx + i, cy, c);
        px(cx, cy + i, c);
        if (p < 0.5) {
          px(cx + i, cy - 1, c); px(cx + i, cy + 1, c);
          px(cx - 1, cy + i, c); px(cx + 1, cy + i, c);
        }
      }
    }, edgeCol);
  }

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);
    const tipX = 119, tipY = 45;

    // 1. Warm radiating light rays & Bayer-dithered opaque glow halo
    const auraR = 22 + glow * 8.5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + ph * 0.25;
      const inner = 13;
      const outer = (i % 2 === 0 ? 27 : 19) + glow * 7.5;
      line(
        tipX + Math.cos(a) * inner,
        tipY + Math.sin(a) * inner,
        tipX + Math.cos(a) * outer,
        tipY + Math.sin(a) * outer,
        i % 2 === 0 ? LGT[2] : LGT[3],
        i % 2 === 0 ? 2.4 : 1.5
      );
      if (i % 2 === 0 && glow > 0.35) {
        ellipse(tipX + Math.cos(a) * (outer + 4), tipY + Math.sin(a) * (outer + 4), 1.6, 1.6, () => LGT[1]);
      }
    }
    commit(() => {
      ellipse(tipX, tipY, auraR * 0.78, auraR * 0.78, (x, y, u, v, d2) => {
        const d = Math.sqrt(d2);
        if (d < 0.45) return LGT[5];
        if (d < 0.72) return bd(x, y) > (d - 0.45) * 3.0 ? LGT[4] : LGT[3];
        if (bd(x, y) > (d - 0.72) * 3.5) return LGT[2];
        return 0;
      });
    }, OUT_LGT);

    // 2. Precision white medical ear-light handle & transparent spoon tip
    commit(() => {
      // Sterile white cylindrical pen barrel
      capsule(30, 134, 86, 78, 12.2, 13.8, (x, y, s, ux, uy, l) => {
        // Ergonomic anti-slip grip grooves near lower grip zone
        const groove = s > 0.16 && s < 0.42 && ((Math.round((x - y) * 0.7) % 6) === 0) ? -0.22 : 0;
        // Subtle seam line between battery tube and collar
        const seam = Math.abs(s - 0.56) < 0.015 ? -0.28 : 0;
        return pick(WHT, l + 0.08 + groove + seam, x, y, 0.25);
      });

      // Teal medical silicone end-cap
      capsule(25, 139, 32, 132, 10.6, 11.8, (x, y, s, ux, uy, l) => pick(TEL, l + 0.08, x, y, 0.24));

      // Brushed steel pocket clip along side of barrel
      line(38, 116, 66, 88, MTL[2], 5.0);
      line(39, 115, 65, 89, MTL[5], 2.2);
      ellipse(39, 115, 3.0, 3.0, () => MTL[6]);

      // Teal textured grip collar ring
      capsule(66, 98, 75, 89, 14.0, 14.0, (x, y, s, ux, uy, l) => {
        const knurl = ((x + y) % 4 === 0) ? -0.14 : 0.08;
        return pick(TEL, l + 0.1 + knurl, x, y, 0.22);
      });

      // Tactile chrome power button & pulsing green indicator LED
      capsule(53, 102, 60, 95, 5.2, 5.2, (x, y, s, ux, uy, l) => pick(MTL, l + 0.14, x, y, 0.18));
      ellipse(55, 99, 2.2, 2.2, () => glow > 0.45 ? LED[2] : LED[0]);

      // Lathe-turned stepped chrome ferrule
      capsule(84, 80, 97, 67, 12.2, 8.8, (x, y, s, ux, uy, l) => {
        const sheen = Math.sin(ph + s * 5.0) * 0.18;
        const ring = Math.abs(s - 0.5) < 0.06 ? -0.22 : 0;
        return pick(MTL, l + 0.14 + sheen + ring, x, y, 0.2);
      });

      // Clear optical acrylic light-guide stem glowing warm amber toward tip
      capsule(96, 68, 113, 51, 6.4, 4.6, (x, y, s, ux, uy, l) => {
        const fiberCore = Math.abs(ux - uy) < 0.35;
        if (s > 0.45 && fiberCore) return pick(LGT, l + glow * 0.45, x, y, 0.18);
        if (s > 0.55) return pick([ACR[2], LGT[3], LGT[4], LGT[5]], l + glow * 0.35, x, y, 0.18);
        return pick(ACR, l + 0.18, x, y, 0.2);
      });

      // Delicate cupped translucent spoon ear curette radiating warm bright glow
      ellipse(tipX, tipY, 13.0, 9.6, (x, y, u, v, d2) => {
        const d = Math.sqrt(d2);
        // Hollow concave illuminated scoop interior
        if (d < 0.62) {
          const innerLit = clamp(0.45 + glow * 0.48 - v * 0.18 - u * 0.14, 0, 1);
          return pick(LGT, innerLit, x, y, 0.18);
        }
        if (u < -0.15 && v < -0.2 && d < 0.85) return LGT[5];
        return pick(ACR, clamp(0.54 + glow * 0.25 - u * 0.2 - v * 0.2, 0, 1), x, y, 0.2);
      });

      // Continuous clean pearl-white specular highlight along upper-left edge of handle
      line(34, 123, 81, 76, WHT[7], 2.2);
      // Traveling bright optical glint sweeping into spoon tip
      const sw = (t % 24) / 23;
      const sx = 95 + sw * 26, sy = 69 - sw * 26;
      ellipse(sx, sy - 2, 2.2, 2.2, () => LGT[5]);
    }, OUT_BODY);

    // 3. Clean rhythmic diagnostic sparkles
    const s1 = Math.max(0, Math.sin(((t - 5) / 14) * Math.PI));
    const s2 = Math.max(0, Math.sin(((t - 25) / 14) * Math.PI));
    const s3 = Math.max(0, Math.sin(((t - 15) / 12) * Math.PI));
    if (t >= 5 && t <= 19) star(142, 29, s1 * 8.8, LGT[2], LGT[5], OUT_LGT);
    if (t >= 25 && t <= 39) star(95, 24, s2 * 7.8, ACR[3], LGT[5], OUT_BODY);
    if (t >= 15 && t <= 27) star(88, 60, s3 * 5.8, ACR[3], LGT[5], OUT_BODY);
  }

  return function(frame = 0) {
    buf.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ear_wax_curette_light_hi;
},
function(){
const marimba_yarn_mallets_hi = (() => {
  // 毛糸巻き頭の二本マリンバばち 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.28) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const RT = ramp("#3b200c", "#5e3616", "#875224", "#b07238", "#d49650", "#edba72", "#fad89d", "#fff0c9");
  const BL = ramp("#0b1845", "#122a6e", "#1b43a1", "#2861d4", "#3d85f5", "#69abff", "#9cd0ff", "#d4ebff");
  const RD = ramp("#450918", "#6b1024", "#991b30", "#c72a3c", "#eb464e", "#fa736e", "#ffa399", "#ffd9d1");
  const YL = ramp("#d98b14", "#f5bd2e", "#ffe670", "#fff8b8", "#ffffff");
  const OUT_B = rgb("#101b3d"), OUT_R = rgb("#380e1a"), OUT_Y = rgb("#82520b");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const pad = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const r = r0 + (r1 - r0) * s;
        const d2 = ex * ex + ey * ey;
        if (d2 <= r * r) {
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const l = clamp(0.42 - 0.42 * (ex / r) - 0.36 * (ey / r) + 0.24 * nz, 0, 1);
          px(x, y, fn(x, y, s, ex / r, ey / r, l));
        }
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1.6) {
    const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      ellipse(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w * 0.5, w * 0.5, () => c);
    }
  }
  function commit(draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) buf[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawMallet(hx, hy, bx, by, yarn, outCol, squish, twist) {
    commit(() => {
      // Natural slender rattan shaft with bamboo-like node rings
      capsule(bx, by, hx, hy, 5.2, 3.6, (x, y, s, ux, uy, l) => {
        const fiber = Math.sin((ux * 2 + uy * 2) * 3.0) * 0.05;
        const node = (Math.abs(s - 0.34) < 0.015 || Math.abs(s - 0.68) < 0.015) ? -0.2 : 0;
        const buttGrip = s < 0.14 ? 0.06 : 0;
        return pick(RT, l + 0.08 + fiber + node + buttGrip, x, y, 0.24);
      });
      // Turned rattan handle end knob
      ellipse(bx, by, 6.8, 6.0, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        return pick(RT, 0.42 + 0.46 * (-0.3 * u - 0.4 * v + 0.6 * z), x, y, 0.22);
      });
      // Small binding collar where yarn wraps onto shaft
      const colX = hx + (bx - hx) * 0.24;
      const colY = hy + (by - hy) * 0.24;
      capsule(colX, colY, hx, hy, 5.2, 7.5, (x, y, s, ux, uy, l) => pick(yarn, l * 0.72, x, y, 0.2));

      // Plump wound-yarn mallet head with criss-cross wool strands & fuzzy fiber detail
      const rx = 25.5 + squish * 3.8;
      const ry = 22.8 - squish * 3.8;
      ellipse(hx, hy, rx, ry, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const warp = Math.atan2(v, u) * 0.12;
        const strandA = Math.sin((u * 5.2 + v * 4.4 + twist + warp) * Math.PI * 1.15);
        const strandB = Math.sin((u * 4.4 - v * 5.4 - twist * 0.6 - warp) * Math.PI * 1.15);
        const strandC = Math.sin((v * 7.5 + u * 1.8) * Math.PI);
        const groove = (strandA > 0.55 || strandB > 0.6) ? 0.14 : ((strandA < -0.6 && strandB < -0.5) ? -0.18 : 0.04 * strandC);
        const fuzz = (noise(x * 3, y * 3) - 0.5) * 0.09;
        const lit = clamp(0.24 + 0.72 * Math.max(0, -0.46 * u - 0.54 * v + 0.62 * z) + groove + fuzz, 0, 1);
        return pick(yarn, lit, x, y, 0.26);
      });
      // Soft wool sheen arc on upper-left crown
      arc(hx - 4, hy - 5, 11.5, 8.2, 3.25, 4.95, yarn[7], 2.2);
      // Warm rim bounce on lower-right curve
      arc(hx + 4, hy + 5, 14.0, 12.0, 0.35, 1.35, yarn[4], 1.5);
    }, outCol);
  }

  function tapRipple(cx, cy, age, col) {
    if (age < 0 || age > 9) return;
    const p = age / 9;
    const r = 10 + p * 19;
    arc(cx, cy + 15, r, r * 0.42, 0.18, Math.PI - 0.18, age < 4 ? YL[4] : col, 2.0);
    if (age < 7) {
      for (const side of [-1, 1]) {
        const sx = cx + side * (18 + age * 2.8);
        const sy = cy + 6 - Math.sin(p * Math.PI) * 12;
        ellipse(sx, sy, 2.2, 2.2, () => YL[4]);
        ellipse(sx + side * 3, sy - 3, 1.5, 1.5, () => col);
      }
    }
  }

  function star(cx, cy, r, col, outCol) {
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    if (r < 2) return;
    commit(() => {
      for (let i = -r; i <= r; i++) {
        px(cx + i, cy, Math.abs(i) < r * 0.45 ? YL[4] : col);
        px(cx, cy + i, Math.abs(i) < r * 0.45 ? YL[4] : col);
      }
    }, outCol);
  }

  function art(t) {
    const tp = (t + 6) % P;
    const ph = (t / P) * Math.PI * 2;
    const beatL = (tp % 24) / 24;
    const beatR = ((tp + 12) % 24) / 24;
    const liftL = Math.pow(Math.abs(Math.sin(beatL * Math.PI)), 0.78);
    const liftR = Math.pow(Math.abs(Math.sin(beatR * Math.PI)), 0.78);
    const ageL = tp % 24;
    const ageR = (tp + 12) % 24;
    const sqL = ageL < 3 ? (3 - ageL) * 0.34 : 0;
    const sqR = ageR < 3 ? (3 - ageR) * 0.34 : 0;

    const lhx = 50 + (1 - liftL) * 4.0;
    const lhy = 64 - liftL * 24 + sqL * 4.2;
    const rhx = 114 - (1 - liftR) * 4.0;
    const rhy = 64 - liftR * 24 + sqR * 4.2;

    if (ageL < 9) tapRipple(52, 68, ageL, BL[5]);
    if (ageR < 9) tapRipple(112, 68, ageR, RD[5]);

    if (liftL > liftR) {
      drawMallet(lhx, lhy, 92, 137, BL, OUT_B, sqL, 0.25 * Math.sin(ph));
      drawMallet(rhx, rhy, 72, 137, RD, OUT_R, sqR, -0.25 * Math.sin(ph));
    } else {
      drawMallet(rhx, rhy, 72, 137, RD, OUT_R, sqR, -0.25 * Math.sin(ph));
      drawMallet(lhx, lhy, 92, 137, BL, OUT_B, sqL, 0.25 * Math.sin(ph));
    }

    const sp = (at, x, y, col) => {
      const k = (t - at + P) % P;
      if (k < 8) {
        const r = [2, 5, 7, 5, 3, 2, 0, 0][k];
        if (r > 0) star(x, y, r, col, OUT_Y);
      }
    };
    sp(0, 29, 56, YL[2]);
    sp(12, 135, 56, YL[2]);
    sp(24, 34, 44, BL[5]);
    sp(36, 130, 44, RD[5]);
  }

  return function(frame = 0) {
    buf.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return marimba_yarn_mallets_hi;
}
]);
