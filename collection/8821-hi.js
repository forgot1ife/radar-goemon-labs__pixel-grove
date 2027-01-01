window.pixelBatch("8821-hi",[
function(){
const drink_cold_brew_bottle_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixC(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function pick(ramp, v, x, y, dith = 0.45) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const i = Math.floor((v + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const CAP_R = ["#141521", "#222436", "#353952", "#4b516d", "#6d7494", "#98a0be"].map(hex);
  const GLASS_R = ["#4a5e78", "#6d88a2", "#9bb5cb", "#c8dde9", "#e6f3fa", "#ffffff"].map(hex);
  const COFFEE_R = ["#160907", "#26100b", "#3c1810", "#5a2414", "#7e381b", "#a85124", "#ce7434", "#ea9e54"].map(hex);
  const PAPER_R = ["#a89e92", "#c6bcb0", "#dfd6c7", "#eee8dc", "#f9f5ec"].map(hex);
  const BEAN_R = ["#2b140e", "#4d2316", "#713822", "#9b5a37", "#c68255"].map(hex);
  const OUT_DARK = rgb(28, 17, 26);
  const OUT_GLASS = rgb(44, 54, 72);
  const OUT_CAP = rgb(18, 18, 30);

  const cx = 82;
  function bottleHalfW(y) {
    if (y < 16 || y > 148) return 0;
    if (y < 36) return 15.5;
    if (y < 43) return 16.5 + (y - 36) * 0.4;
    if (y < 51) return 15.8;
    if (y < 71) {
      const t = (y - 51) / 20;
      return 15.8 + (t * t * (3 - 2 * t)) * 17.7;
    }
    if (y <= 140) return 33.5;
    if (y <= 148) {
      const t = (y - 140) / 8;
      return 33.5 - t * t * 6.5;
    }
    return 0;
  }
  function capHalfW(y) {
    if (y < 15 || y > 37) return 0;
    if (y < 18) return 14.5 + (y - 15) * 1.1;
    if (y <= 34) return 17.8;
    if (y <= 37) return 18.6;
    return 0;
  }

  // Precompute complete static bottle into baseBuf for ultra-fast animation frames
  const baseBuf = new Uint32Array(N * N);
  const baseRGB = new Float32Array(N * N * 3);
  const bottleMask = new Uint8Array(N * N);
  const labelMask = new Uint8Array(N * N);
  const occ = new Uint8Array(N * N);
  const kind = new Uint8Array(N * N);

  for (let y = 14; y <= 150; y++) {
    const ch = capHalfW(y), bh = bottleHalfW(y);
    for (let x = 40; x <= 124; x++) {
      const dx = Math.abs(x - cx);
      if (ch > 0 && dx <= ch) { occ[y * N + x] = 1; kind[y * N + x] = 1; }
      else if (bh > 0 && dx <= bh) { occ[y * N + x] = 1; kind[y * N + x] = 2; }
    }
  }

  for (let y = 13; y <= 151; y++) {
    const ch = capHalfW(y), bh = bottleHalfW(y);
    for (let x = 39; x <= 125; x++) {
      const i = y * N + x;
      if (!occ[i]) {
        if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
          baseBuf[i] = y < 39 ? OUT_CAP : (y < 59 || y > 138 ? OUT_GLASS : OUT_DARK);
        }
        continue;
      }
      const dx = x - cx;
      let col;
      if (kind[i] === 1) {
        const u = dx / Math.max(1, ch);
        const nz = Math.sqrt(Math.max(0.01, 1 - u * u));
        let l = 0.24 + 0.50 * nz - 0.22 * u;
        if (y <= 18) l += 0.24 * (1 - (y - 15) / 4);
        if (y >= 20 && y <= 33) {
          l += Math.sin(Math.asin(Math.max(-1, Math.min(1, u))) * 15) * 0.14;
          if (y === 20 || y === 33) l -= 0.15;
        }
        l += Math.exp(-Math.pow((u + 0.42) * 5.5, 2)) * 0.30;
        if (y === 34) l -= 0.24;
        if (y >= 35) l += 0.08;
        col = pick(CAP_R, l, x, y, 0.38);
      } else {
        bottleMask[i] = 1;
        const u = dx / Math.max(1, bh);
        const nz = Math.sqrt(Math.max(0.01, 1 - u * u));
        const thickGlass = Math.abs(u) > 0.84;
        const innerU = u / 0.84;
        const inLabelY = y >= 84 && y <= 116;

        if (y > 136) {
          const bt = (y - 136) / 12;
          col = pick(GLASS_R, 0.25 + 0.55 * nz - 0.18 * u + (bt > 0.55 ? 0.14 : 0), x, y, 0.3);
          const caust = Math.exp(-Math.pow((y - 140) * 0.48, 2)) * Math.pow(nz, 1.4);
          if (caust > 0.35) col = pick(COFFEE_R, 0.72 + caust * 0.22, x, y, 0.25);
          if (y >= 144 && y <= 146 && u < 0.25 && u > -0.75) col = GLASS_R[5];
          if (Math.abs(u) > 0.78) col = GLASS_R[0];
        } else if (y >= 60 && Math.abs(u) < 0.89) {
          const depthT = (y - 60) / 76;
          let cl = 0.13 + 0.28 * Math.pow(Math.abs(innerU), 2.8) + 0.22 * (1 - nz);
          cl += 0.24 * Math.exp(-Math.pow((y - 129) * 0.13, 2)) * nz;
          cl += 0.16 * Math.exp(-Math.pow((u + 0.34) * 3.2, 2)) * (1 - depthT * 0.5);
          cl += (noise(x * 0.08, y * 0.08) - 0.5) * 0.08;
          if (y >= 133) cl -= (y - 133) / 4 * 0.25;
          col = pick(COFFEE_R, cl, x, y, 0.34);
          if (thickGlass) col = mixC(col, pick(GLASS_R, u < 0 ? 0.65 : 0.42, x, y, 0.25), u < 0 ? 0.55 : 0.38);
        } else {
          let gl = 0.42 + 0.34 * nz - 0.18 * u;
          if (y < 44) gl += 0.15;
          if (y === 43 || y === 44) gl -= 0.2;
          if (Math.abs(u) < 0.75) gl -= 0.14;
          col = pick(GLASS_R, gl, x, y, 0.3);
        }

        if (inLabelY && Math.abs(u) <= 0.94) {
          labelMask[i] = 1;
          const grain = (noise(x * 0.45, y * 0.45) - 0.5) * 0.08;
          let pl = 0.24 + 0.68 * nz - 0.18 * u + grain;
          if (y === 84 || y === 116) pl -= 0.26;
          col = pick(PAPER_R, pl, x, y, 0.28);
          if (y === 86 || y === 114) col = nz > 0.35 ? [72, 48, 40] : [48, 30, 26];
          if (y === 88 || y === 112) col = [152, 128, 112];
          // Coffee bean emblem (no text)
          const bx = (x - cx) * 0.85, by = (y - 100) * 0.95;
          const rx = bx * 0.86 + by * 0.5, ry = -bx * 0.5 + by * 0.86;
          const bd = (rx * rx) / 36 + (ry * ry) / 62;
          if (bd <= 1.0) {
            const bl = 0.18 + 0.70 * Math.sqrt(1 - bd) - 0.18 * (rx / 6) - 0.14 * (ry / 8);
            col = pick(BEAN_R, bl, x, y, 0.25);
            if (Math.abs(rx - Math.sin(ry * 0.42) * 1.45) < 0.92) col = BEAN_R[0];
            if (bd > 0.82) col = BEAN_R[0];
          }
          if (Math.abs(u) > 0.89) col = [58, 42, 46];
        }

        // Fixed outer glass edge reflections
        if (Math.abs(u + 0.64) < 0.08 && y > 46 && y < 141) {
          col = mixC(col, GLASS_R[5], inLabelY ? 0.16 : 0.70);
        }
        if (Math.abs(u - 0.80) < 0.06 && y > 48 && y < 140) {
          col = mixC(col, GLASS_R[4], inLabelY ? 0.12 : 0.48);
        }
        if (y >= 54 && y <= 69 && u > -0.78 && u < -0.34 && Math.abs((y - 54) * 0.06 - (u + 0.34) * (-0.42)) < 0.07) {
          col = GLASS_R[5];
        }
        if (y === 117) col = mixC(col, [18, 9, 8], 0.40);
      }
      baseRGB[i * 3] = col[0]; baseRGB[i * 3 + 1] = col[1]; baseRGB[i * 3 + 2] = col[2];
      baseBuf[i] = rgb(col[0], col[1], col[2]);
    }
  }

  // Subtle condensation beads baked cleanly
  const drops = [
    { x: 58, y: 74, r: 2.1 },
    { x: 105, y: 70, r: 1.8 },
    { x: 64, y: 126, r: 2.2 },
    { x: 103, y: 131, r: 1.9 },
    { x: 55, y: 95, r: 1.6 }
  ];
  for (const dr of drops) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const x = dr.x + dx, y = dr.y + dy;
        const i = y * N + x;
        if (!bottleMask[i]) continue;
        const d = Math.hypot(dx, dy / 1.18);
        if (d <= dr.r + 0.6) {
          if (d > dr.r && dy > 0) baseBuf[i] = rgb(24, 15, 18);
          else if (dx < 0 && dy < 0 && d <= dr.r) baseBuf[i] = rgb(255, 255, 255);
          else if (dy > dr.r * 0.3 && d <= dr.r) baseBuf[i] = rgb(228, 240, 252);
        }
      }
    }
  }

  function drawStar(sx, sy, r, coreCol, haloCol) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r <= 0) return;
    const set = (x, y, col) => { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) px32[y * N + x] = col; };
    set(sx, sy, coreCol);
    for (let k = 1; k <= r; k++) {
      const col = k <= Math.max(1, r * 0.45) ? coreCol : haloCol;
      set(sx - k, sy, col); set(sx + k, sy, col); set(sx, sy - k, col); set(sx, sy + k, col);
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const tilt = Math.sin(ph) * 2.4;
    const bob = Math.sin(ph * 2 + 0.5) * 0.7;
    const sheenX = -32 + (f / totalFrames) * 68;

    px32.set(baseBuf);

    // 1) Animated rocking liquid meniscus inside neck/shoulder (y=51..68)
    for (let y = 51; y <= 67; y++) {
      const bh = bottleHalfW(y);
      const maxDx = Math.floor(bh * 0.87);
      for (let x = cx - maxDx; x <= cx + maxDx; x++) {
        const u = (x - cx) / bh;
        const nz = Math.sqrt(Math.max(0.01, 1 - u * u));
        const frontY = 58.6 + tilt * u + bob + Math.sin(u * 2.8 + ph * 2) * 0.75;
        const backY = 58.6 - tilt * u * 0.45 + bob - 2.4 * nz;
        const i = y * N + x;
        if (y >= frontY) {
          const dy = y - frontY;
          if (dy < 2.2) px32[i] = rgb(232, 158, 84);
          else if (dy < 4.0) px32[i] = rgb(168, 81, 36);
          else px32[i] = rgb(88, 36, 20);
        } else if (y >= backY && Math.abs(y - backY) < 1.2) {
          px32[i] = rgb(188, 118, 62);
        } else if (y < 60 && Math.abs(u) < 0.78) {
          const gl = 0.42 + 0.30 * nz - 0.16 * u - 0.14;
          const gc = pick(GLASS_R, gl, x, y, 0.25);
          px32[i] = rgb(gc[0], gc[1], gc[2]);
        }
      }
    }

    // 2) Animated diagonal glass reflection sweep
    for (let y = 48; y <= 139; y++) {
      const sx = Math.round(cx + sheenX - (y - 90) * 0.28);
      for (let d = -2; d <= 2; d++) {
        const x = sx + d;
        if (x < 45 || x > 119) continue;
        const i = y * N + x;
        if (!bottleMask[i] || labelMask[i]) continue;
        const k = d === 0 ? 0.42 : Math.abs(d) === 1 ? 0.24 : 0.12;
        const c = baseBuf[i];
        const r = (c & 255), g = (c >> 8) & 255, b = (c >> 16) & 255;
        px32[i] = rgb(r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k);
      }
    }

    // 3) Sparkling glass glints
    const g1 = Math.max(0, Math.sin(ph * 2 - 0.3));
    if (g1 > 0.35) drawStar(61, 61, Math.round((g1 - 0.35) * 8), rgb(255, 255, 255), rgb(186, 228, 255));
    const g2 = Math.max(0, Math.sin(ph * 2 + 2.4));
    if (g2 > 0.42) drawStar(108, 137, Math.round((g2 - 0.42) * 7), rgb(255, 252, 240), rgb(255, 220, 168));
    const g3 = Math.max(0, Math.sin(ph + 1.1));
    if (g3 > 0.5) drawStar(117, 50, Math.round((g3 - 0.5) * 7), rgb(255, 255, 255), rgb(210, 236, 255));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_cold_brew_bottle_hi;
},
function(){
const drink_iced_tea_lemon_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixC(a, b, t) {
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  function pick(ramp, v, x, y, dith = 0.42) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const i = Math.floor((v + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const TEA_R = ["#4a170c", "#732711", "#a23c12", "#cf6116", "#ec8a1c", "#fcb53a", "#ffdf7c"].map(hex);
  const GLASS_R = ["#4a627a", "#7896b0", "#aac4d8", "#d6e9f5", "#f2faff"].map(hex);
  const MINT_R = ["#163c24", "#246038", "#3b8e48", "#62b858", "#9cde76"].map(hex);
  const PEEL_R = ["#985e0c", "#cc9214", "#f0c224", "#ffe24e", "#fff49c"].map(hex);
  const PULP_R = ["#c48612", "#e4b226", "#f8da4c", "#ffec8c", "#fff8cc"].map(hex);
  const OUT_BROWN = rgb(58, 28, 22);
  const OUT_GREEN = rgb(24, 52, 34);
  const OUT_GLASS = rgb(52, 68, 88);

  const gcx = 76, gTop = 44, gBot = 148;
  function glassHalfW(y) {
    if (y < gTop || y > gBot) return 0;
    return 33.5 - ((y - gTop) / (gBot - gTop)) * 6.8;
  }

  function pointInLeaf(x, y, lx, ly, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rx = (x - lx) * ca + (y - ly) * sa;
    const ry = -(x - lx) * sa + (y - ly) * ca;
    if (rx < -2 || rx > len + 1) return null;
    const u = Math.max(0, Math.min(1, rx / len));
    const env = Math.sin(Math.pow(u, 0.72) * Math.PI) * wid * (1 + 0.08 * Math.sin(u * Math.PI * 10));
    if (Math.abs(ry) > env) return null;
    return { u, v: env > 0.01 ? ry / env : 0 };
  }

  function stampLeaf(buf, occ, lx, ly, ang, len, wid, edgeCol) {
    const pad = Math.ceil(len + wid + 4);
    const x0 = Math.max(2, Math.floor(lx - pad)), x1 = Math.min(N - 3, Math.ceil(lx + pad));
    const y0 = Math.max(2, Math.floor(ly - pad)), y1 = Math.min(N - 3, Math.ceil(ly + pad));
    const w = x1 - x0 + 1;
    const local = new Uint8Array(w * (y1 - y0 + 1));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const hit = pointInLeaf(x, y, lx, ly, ang, len, wid);
        if (!hit) continue;
        local[(y - y0) * w + (x - x0)] = 1;
        let l = 0.28 + 0.45 * hit.u - 0.16 * hit.v + (hit.v < 0 ? 0.14 : -0.10) + (noise(x * 0.3, y * 0.3) - 0.5) * 0.08;
        if (Math.abs(hit.v) < 0.09) l += 0.28;
        else if (Math.abs(Math.sin((hit.u - Math.abs(hit.v) * 0.24) * 18)) > 0.92 && Math.abs(hit.v) > 0.12 && hit.u < 0.9) l += 0.14;
        const c = pick(MINT_R, l, x, y, 0.36);
        buf[y * N + x] = rgb(c[0], c[1], c[2]);
        occ[y * N + x] = 2;
      }
    }
    for (let y = y0 + 1; y < y1; y++) {
      for (let x = x0 + 1; x < x1; x++) {
        if (local[(y - y0) * w + (x - x0)]) continue;
        if (local[(y - y0) * w + (x - x0 - 1)] || local[(y - y0) * w + (x - x0 + 1)] ||
            local[(y - y0 - 1) * w + (x - x0)] || local[(y - y0 + 1) * w + (x - x0)]) {
          if (!occ[y * N + x]) { buf[y * N + x] = edgeCol; occ[y * N + x] = 3; }
        }
      }
    }
  }

  function makeLemonSprite(r, angle) {
    const sz = Math.ceil(r * 2 + 6);
    const half = Math.floor(sz / 2);
    const arr = new Uint32Array(sz * sz);
    const occ = new Uint8Array(sz * sz);
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        const dx = x - half, dy = y - half;
        const d = Math.hypot(dx, dy);
        if (d > r) continue;
        occ[y * sz + x] = 1;
        const rn = d / r, ang = Math.atan2(dy, dx) + angle;
        let col;
        if (rn > 0.87) {
          col = pick(PEEL_R, 0.44 + 0.36 * (-(dx / r) * 0.4 - (dy / r) * 0.6) + (noise(x * 0.7, y * 0.7) - 0.5) * 0.16, x, y, 0.36);
        } else if (rn > 0.75) {
          col = [250, 240, 200];
        } else {
          const seg = ((ang / (Math.PI * 2)) * 8 + 8) % 1;
          if (Math.min(seg, 1 - seg) * rn < 0.044 || rn < 0.12) col = [255, 246, 208];
          else col = pick(PULP_R, 0.38 + 0.36 * (1 - rn * 0.45) - (dy / r) * 0.24 + Math.sin(rn * 22) * 0.08, x, y, 0.36);
        }
        arr[y * sz + x] = rgb(col[0], col[1], col[2]);
      }
    }
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const k = y * sz + x;
        if (occ[k]) continue;
        if (occ[k - 1] || occ[k + 1] || occ[k - sz] || occ[k + sz]) arr[k] = rgb(104, 60, 14);
      }
    }
    return { arr, sz, half };
  }

  function makeIceSprite(halfSz, rot) {
    const sz = Math.ceil(halfSz * 3 + 4);
    const mid = Math.floor(sz / 2);
    const arr = new Uint32Array(sz * sz);
    const alpha = new Float32Array(sz * sz);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        const rx = (x - mid) * ca + (y - mid) * sa;
        const ry = -(x - mid) * sa + (y - mid) * ca;
        const rr = halfSz * 0.32;
        const qx = Math.max(Math.abs(rx) - (halfSz - rr), 0);
        const qy = Math.max(Math.abs(ry) - (halfSz - rr), 0);
        const d = Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(rx) - (halfSz - rr), Math.abs(ry) - (halfSz - rr)), 0) - rr;
        if (d > 0) continue;
        const edge = Math.max(0, 1 + d / 3.0);
        let col = [248, 224, 168];
        if (rx < -halfSz * 0.14 && ry < -halfSz * 0.14) col = [255, 253, 240];
        else if (rx + ry > halfSz * 0.45) col = [176, 86, 22];
        if (edge > 0.38) col = (rx < 0 || ry < 0) ? [255, 255, 248] : [224, 152, 64];
        arr[y * sz + x] = rgb(col[0], col[1], col[2]);
        alpha[y * sz + x] = edge > 0.45 ? 0.78 : 0.48;
      }
    }
    return { arr, alpha, sz, mid };
  }

  // Precompute base static layer (mint, lemon behind, glass + tea body + outline)
  const baseBuf = new Uint32Array(N * N);
  const baseOcc = new Uint8Array(N * N);
  const teaMask = new Uint8Array(N * N);
  const lemonBack = makeLemonSprite(23, -0.35);
  const ice1 = makeIceSprite(12.8, 0.18);
  const ice2 = makeIceSprite(13.6, -0.24);
  const ice3 = makeIceSprite(13.0, 0.10);

  stampLeaf(baseBuf, baseOcc, 61, 44, -2.55, 29, 10.5, OUT_GREEN);
  stampLeaf(baseBuf, baseOcc, 65, 42, -1.78, 27, 9.5, OUT_GREEN);
  stampLeaf(baseBuf, baseOcc, 64, 46, -3.10, 19, 8.0, OUT_GREEN);

  // Stamp full lemon behind rim once
  for (let sy = 0; sy < lemonBack.sz; sy++) {
    for (let sx = 0; sx < lemonBack.sz; sx++) {
      const c = lemonBack.arr[sy * lemonBack.sz + sx];
      if (!c) continue;
      const x = 106 - lemonBack.half + sx, y = 46 - lemonBack.half + sy;
      baseBuf[y * N + x] = c; baseOcc[y * N + x] = 4;
    }
  }

  const gOcc = new Uint8Array(N * N);
  const liqTop = 53, teaBase = 136;
  for (let y = gTop; y <= gBot; y++) {
    const hw = glassHalfW(y);
    for (let x = Math.floor(gcx - hw); x <= Math.ceil(gcx + hw); x++) {
      const u = (x - gcx) / Math.max(1, hw);
      if (Math.abs(u) > 1.0) continue;
      const i = y * N + x;
      gOcc[i] = 1;
      const nz = Math.sqrt(Math.max(0.01, 1 - u * u));
      let col;
      if (y > teaBase) {
        col = pick(GLASS_R, 0.34 + 0.44 * nz - 0.16 * u + ((y - teaBase) / 12 > 0.6 ? 0.18 : 0), x, y, 0.3);
        if (Math.exp(-Math.pow((y - 139) * 0.45, 2)) * nz > 0.35) col = pick(TEA_R, 0.80, x, y, 0.25);
        if (Math.abs(u) > 0.82) col = GLASS_R[0];
      } else if (y < liqTop - 4.0 * nz) {
        col = pick(GLASS_R, 0.48 + 0.36 * nz - 0.18 * u, x, y, 0.3);
      } else {
        teaMask[i] = 1;
        const depth = (y - liqTop) / (teaBase - liqTop);
        const backlit = Math.exp(-Math.pow(u * 1.35, 2)) * Math.exp(-Math.pow((depth - 0.45) * 1.8, 2));
        let tl = 0.28 + 0.58 * backlit + 0.18 * (1 - depth);
        if (Math.abs(u) > 0.72) tl -= 0.24 * ((Math.abs(u) - 0.72) / 0.28);
        if (y > teaBase - 7) tl -= 0.18 * ((y - (teaBase - 7)) / 7);
        col = pick(TEA_R, tl, x, y, 0.38);
      }
      baseBuf[i] = rgb(col[0], col[1], col[2]);
      baseOcc[i] = 1;
    }
  }
  for (let y = gTop - 1; y <= gBot + 1; y++) {
    for (let x = 35; x <= 120; x++) {
      const i = y * N + x;
      if (gOcc[i]) continue;
      if (gOcc[i - 1] || gOcc[i + 1] || gOcc[i - N] || gOcc[i + N]) {
        baseBuf[i] = y < 56 || y > 136 ? OUT_GLASS : OUT_BROWN;
      }
    }
  }

  // Re-stamp foreground right arc of lemon wheel on static glass overlay
  const fgGlassMask = new Uint8Array(N * N);
  for (let y = gTop; y <= gBot; y++) {
    const hw = glassHalfW(y);
    for (let x = Math.floor(gcx - hw); x <= Math.ceil(gcx + hw); x++) {
      const u = (x - gcx) / Math.max(1, hw);
      if (Math.abs(u) > 1.0) continue;
      const nz = Math.sqrt(Math.max(0.01, 1 - u * u));
      if (Math.abs(u) > 0.88 || (Math.abs(u + 0.68) < 0.06 && y > 48 && y < 142) || (Math.abs(u - 0.78) < 0.05 && y > 48 && y < 142) || (Math.abs(y - (gTop + 4.4 * nz)) < 1.25 || y < gTop + 1.5)) {
        fgGlassMask[y * N + x] = 1;
      }
    }
  }

  function blitIce(spr, icx, icy) {
    const ox = Math.round(icx - spr.mid), oy = Math.round(icy - spr.mid);
    for (let sy = 0; sy < spr.sz; sy++) {
      const y = oy + sy;
      if (y < liqTop || y > teaBase - 1) continue;
      for (let sx = 0; sx < spr.sz; sx++) {
        const a = spr.alpha[sy * spr.sz + sx];
        if (!a) continue;
        const x = ox + sx, i = y * N + x;
        if (!teaMask[i]) continue;
        const sc = spr.arr[sy * spr.sz + sx], bg = px32[i];
        const r = (bg & 255) + ((sc & 255) - (bg & 255)) * a;
        const g = ((bg >> 8) & 255) + (((sc >> 8) & 255) - ((bg >> 8) & 255)) * a;
        const b = ((bg >> 16) & 255) + (((sc >> 16) & 255) - ((bg >> 16) & 255)) * a;
        px32[i] = rgb(r, g, b);
      }
    }
  }

  const frontLemon = makeLemonSprite(14.5, 0.25);
  const mintFront = new Uint32Array(N * N);
  const mintOcc = new Uint8Array(N * N);
  stampLeaf(mintFront, mintOcc, 62, 47, 2.38, 16, 6.2, OUT_GREEN);
  const mintList = [];
  for (let i = 0; i < N * N; i++) if (mintFront[i]) mintList.push(i, mintFront[i]);

  function drawStar(sx, sy, r, coreCol, haloCol) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r <= 0) return;
    const set = (x, y, col) => { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) px32[y * N + x] = col; };
    set(sx, sy, coreCol);
    for (let k = 1; k <= r; k++) {
      const col = k <= Math.max(1, r * 0.45) ? coreCol : haloCol;
      set(sx - k, sy, col); set(sx + k, sy, col); set(sx, sy - k, col); set(sx, sy + k, col);
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const b1 = Math.sin(ph) * 2.4;
    const b2 = Math.sin(ph + 1.9) * 2.0;
    const b3 = Math.sin(ph + 3.7) * 1.8;

    px32.set(baseBuf);

    // Bobbing faceted ice cubes inside glowing amber tea
    blitIce(ice1, 66, 70 + b1);
    blitIce(ice2, 86, 86 + b2);
    blitIce(ice3, 71, 114 + b3);

    // Submerged front lemon slice bobbing softly near top right inside tea
    const flx = 89, fly = Math.round(61 + b1 * 0.5);
    for (let sy = 0; sy < frontLemon.sz; sy++) {
      const y = fly - frontLemon.half + sy;
      if (y < liqTop || y > 80) continue;
      for (let sx = 0; sx < frontLemon.sz; sx++) {
        const c = frontLemon.arr[sy * frontLemon.sz + sx];
        if (!c) continue;
        const x = flx - frontLemon.half + sx, i = y * N + x;
        if (!teaMask[i]) continue;
        const bg = px32[i];
        px32[i] = rgb((bg & 255) * 0.32 + (c & 255) * 0.68, ((bg >> 8) & 255) * 0.32 + ((c >> 8) & 255) * 0.68, ((bg >> 16) & 255) * 0.32 + ((c >> 16) & 255) * 0.68);
      }
    }

    // Meniscus shimmer line & glass specular highlights
    for (let y = gTop; y <= gBot; y++) {
      const hw = glassHalfW(y);
      const xl = Math.floor(gcx - hw), xr = Math.ceil(gcx + hw);
      for (let x = xl; x <= xr; x++) {
        const i = y * N + x;
        if (!gOcc[i]) continue;
        const u = (x - gcx) / hw;
        const nz = Math.sqrt(Math.max(0.01, 1 - u * u));
        if (Math.abs(y - (liqTop + Math.sin(u * 2.6 + ph) * 0.8 + 4.4 * nz)) < 1.2 && Math.abs(u) < 0.88) {
          px32[i] = rgb(255, 240, 174);
        } else if (fgGlassMask[i]) {
          const isRim = y <= gTop + 6;
          if (isRim) px32[i] = rgb(248, 253, 255);
          else if (u < -0.60 && u > -0.74) px32[i] = rgb(255, 255, 255);
          else if (u > 0.72 && u < 0.84) px32[i] = rgb(232, 244, 255);
          else if (Math.abs(u) > 0.88) px32[i] = u < 0 ? rgb(206, 228, 244) : rgb(138, 166, 192);
        }
      }
    }

    // Foreground right arc of lemon wheel
    for (let sy = 0; sy < lemonBack.sz; sy++) {
      for (let sx = 0; sx < lemonBack.sz; sx++) {
        const c = lemonBack.arr[sy * lemonBack.sz + sx];
        if (!c) continue;
        const x = 106 - lemonBack.half + sx, y = 46 - lemonBack.half + sy;
        if (x >= 100 || (y <= 47 && x >= 88)) px32[y * N + x] = c;
      }
    }
    // Front mint leaf curling over rim
    for (let k = 0; k < mintList.length; k += 2) px32[mintList[k]] = mintList[k + 1];

    // Sparkling amber glints
    const s1 = Math.max(0, Math.sin(ph * 2));
    if (s1 > 0.35) drawStar(56, 68, Math.round((s1 - 0.35) * 8), rgb(255, 255, 255), rgb(255, 224, 128));
    const s2 = Math.max(0, Math.sin(ph * 2 + 2.2));
    if (s2 > 0.42) drawStar(92, 118, Math.round((s2 - 0.42) * 7), rgb(255, 254, 240), rgb(255, 210, 120));
    const s3 = Math.max(0, Math.sin(ph + 3.8));
    if (s3 > 0.48) drawStar(124, 34, Math.round((s3 - 0.48) * 7), rgb(255, 255, 236), rgb(255, 232, 130));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_tea_lemon_hi;
},
function(){
const drink_pink_lemonade_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pick(ramp, v, x, y, dith = 0.40) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const i = Math.floor((v + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  const PINK_R = ["#8c1c44", "#b82e5c", "#de4e7e", "#f67ea4", "#ffaac6", "#ffd6e4"].map(hex);
  const GLASS_R = ["#546080", "#8292b2", "#b2c2da", "#dbe6f4", "#f4f8ff"].map(hex);
  const BERRY_R = ["#580a22", "#941436", "#ce244c", "#f44a6a", "#ff8ca0"].map(hex);
  const PEEL_R = ["#a0660e", "#d49818", "#f6cc2e", "#ffea62", "#fff6ae"].map(hex);
  const PULP_R = ["#d2941e", "#f0c638", "#ffe46c", "#fff4ac"].map(hex);
  const OUT_ROSE = rgb(78, 28, 48);
  const OUT_GLASS = rgb(58, 66, 92);

  const gcx = 76;
  function glassHalfW(y) {
    if (y < 42 || y > 147) return 0;
    if (y < 54) return 35.5 - (y - 42) * 0.14;
    if (y < 108) return 33.8 - (y - 54) * 0.08;
    if (y < 121) { const t = (y - 108) / 13; return 29.5 * (1 - t * t * 0.56); }
    if (y < 134) return 12.2 - Math.sin(((y - 121) / 13) * Math.PI) * 1.4;
    if (y < 141) return 12.2 + ((y - 134) / 7) * 17.6;
    if (y <= 147) { const t = (y - 141) / 6; return 29.8 - t * t * 4.5; }
    return 0;
  }

  function makeBerry(r) {
    const sz = Math.ceil(r * 3 + 4), mid = Math.floor(sz / 2);
    const arr = new Uint32Array(sz * sz);
    const pips = [[0, -0.58], [-0.46, -0.32], [0.46, -0.32], [-0.62, 0.16], [0, -0.02], [0.62, 0.16], [-0.38, 0.54], [0.38, 0.54], [0, 0.6]];
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        let best = 9, bx = 0, by = 0, md = 99;
        for (const [px, py] of pips) {
          const dx = x - (mid + px * r * 0.72), dy = y - (mid + py * r * 0.72), pr = r * 0.52;
          const d = Math.hypot(dx, dy) / pr;
          if (d < md) md = d;
          if (d <= 1.0 && d < best) { best = d; bx = dx / pr; by = dy / pr; }
        }
        if (best <= 1.0) {
          const nz = Math.sqrt(Math.max(0.01, 1 - best * best));
          const l = 0.25 + 0.62 * Math.max(0, -0.45 * bx - 0.55 * by + 0.68 * nz);
          const col = (-0.4 * bx - 0.5 * by + 0.75 * nz > 0.94) ? [255, 240, 246] : pick(BERRY_R, l, x, y, 0.25);
          arr[y * sz + x] = rgb(col[0], col[1], col[2]);
        } else if (md < 1.24) {
          arr[y * sz + x] = rgb(72, 16, 34);
        }
      }
    }
    return { arr, sz, mid };
  }

  function makeLemon(r, angle) {
    const sz = Math.ceil(r * 2 + 6), mid = Math.floor(sz / 2);
    const arr = new Uint32Array(sz * sz);
    const occ = new Uint8Array(sz * sz);
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        const dx = x - mid, dy = y - mid, d = Math.hypot(dx, dy);
        if (d > r) continue;
        occ[y * sz + x] = 1;
        const rn = d / r, ang = Math.atan2(dy, dx) + angle;
        let col;
        if (rn > 0.86) col = pick(PEEL_R, 0.48 + 0.32 * (-dy / r - dx / r * 0.3) + (noise(x * 0.7, y * 0.7) - 0.5) * 0.14, x, y, 0.34);
        else if (rn > 0.74) col = [254, 246, 212];
        else {
          const seg = ((ang / (Math.PI * 2)) * 8 + 8) % 1;
          col = (Math.min(seg, 1 - seg) * rn < 0.044 || rn < 0.12) ? [255, 248, 220] : pick(PULP_R, 0.44 + 0.32 * (1 - rn * 0.4) - (dy / r) * 0.22, x, y, 0.34);
        }
        arr[y * sz + x] = rgb(col[0], col[1], col[2]);
      }
    }
    for (let y = 1; y < sz - 1; y++) {
      for (let x = 1; x < sz - 1; x++) {
        const k = y * sz + x;
        if (!occ[k] && (occ[k - 1] || occ[k + 1] || occ[k - sz] || occ[k + sz])) arr[k] = rgb(108, 62, 18);
      }
    }
    return { arr, sz, mid };
  }

  function makeIce(halfSz, rot) {
    const sz = Math.ceil(halfSz * 3 + 4), mid = Math.floor(sz / 2);
    const arr = new Uint32Array(sz * sz);
    const alpha = new Float32Array(sz * sz);
    const ca = Math.cos(rot), sa = Math.sin(rot);
    for (let y = 0; y < sz; y++) {
      for (let x = 0; x < sz; x++) {
        const rx = (x - mid) * ca + (y - mid) * sa;
        const ry = -(x - mid) * sa + (y - mid) * ca;
        const rr = halfSz * 0.34;
        const qx = Math.max(Math.abs(rx) - (halfSz - rr), 0), qy = Math.max(Math.abs(ry) - (halfSz - rr), 0);
        const d = Math.hypot(qx, qy) + Math.min(Math.max(Math.abs(rx) - (halfSz - rr), Math.abs(ry) - (halfSz - rr)), 0) - rr;
        if (d > 0) continue;
        const edge = Math.max(0, 1 + d / 3.0);
        let col = [255, 232, 244];
        if (rx < -halfSz * 0.12 && ry < -halfSz * 0.12) col = [255, 255, 255];
        else if (rx + ry > halfSz * 0.50) col = [208, 72, 118];
        if (edge > 0.38) col = (rx < 0 || ry < 0) ? [255, 255, 255] : [248, 178, 206];
        arr[y * sz + x] = rgb(col[0], col[1], col[2]);
        alpha[y * sz + x] = edge > 0.45 ? 0.78 : 0.46;
      }
    }
    return { arr, alpha, sz, mid };
  }

  const baseBuf = new Uint32Array(N * N);
  const bowlMask = new Uint8Array(N * N);
  const gOcc = new Uint8Array(N * N);
  const lemon = makeLemon(22.5, -0.4);
  const berryL = makeBerry(7.8), berryM = makeBerry(8.8), berryR = makeBerry(7.2);
  const ice1 = makeIce(12.2, 0.2), ice2 = makeIce(12.8, -0.22);

  // Stamp lemon peeking behind right rim
  for (let sy = 0; sy < lemon.sz; sy++) for (let sx = 0; sx < lemon.sz; sx++) {
    const c = lemon.arr[sy * lemon.sz + sx];
    if (c) baseBuf[(43 - lemon.mid + sy) * N + (108 - lemon.mid + sx)] = c;
  }

  // Footed glass bowl + vivid pink lemonade
  const liqTop = 52, bowlBot = 118;
  for (let y = 42; y <= 147; y++) {
    const hw = glassHalfW(y);
    for (let x = Math.floor(gcx - hw); x <= Math.ceil(gcx + hw); x++) {
      const u = (x - gcx) / Math.max(1, hw);
      if (Math.abs(u) > 1.0) continue;
      const i = y * N + x;
      gOcc[i] = 1;
      const nz = Math.sqrt(Math.max(0.01, 1 - u * u));
      let col;
      if (y >= 121) {
        let gl = 0.34 + 0.48 * nz - 0.16 * u + (y >= 143 ? 0.18 * nz : 0);
        col = pick(GLASS_R, gl, x, y, 0.3);
        if (nz > 0.55 && y < 131) col = pick(PINK_R, 0.65, x, y, 0.25);
        if (u < -0.50 && u > -0.78) col = GLASS_R[4];
      } else if (y < liqTop - 3.5 * nz) {
        col = pick(GLASS_R, 0.48 + 0.34 * nz - 0.18 * u, x, y, 0.28);
      } else {
        bowlMask[i] = 1;
        const depth = (y - liqTop) / (bowlBot - liqTop);
        const coreGlow = Math.exp(-Math.pow(u * 1.25, 2)) * Math.exp(-Math.pow((depth - 0.42) * 1.7, 2));
        let pl = 0.26 + 0.50 * coreGlow + 0.22 * (1 - depth);
        if (Math.abs(u) > 0.72) pl -= 0.24 * ((Math.abs(u) - 0.72) / 0.28);
        if (y > bowlBot - 11) pl -= 0.22 * ((y - (bowlBot - 11)) / 11);
        col = pick(PINK_R, pl, x, y, 0.36);
        if (y > 111) col = pick(GLASS_R, 0.42 + 0.34 * nz, x, y, 0.26);
        // Subtle submerged berry shadow
        if (Math.hypot(x - 63, y - 96) < 6.4) col = PINK_R[1];
      }
      // Static outer wall sheen
      if (Math.abs(u) > 0.88 && y < 121) col = u < 0 ? GLASS_R[3] : GLASS_R[1];
      if (u < -0.60 && u > -0.73 && y > 46 && y < 118) col = [255, 255, 255];
      if (u > 0.72 && u < 0.83 && y > 46 && y < 118) col = GLASS_R[4];
      if ((Math.abs(y - (42 + 4.4 * nz)) < 1.25 || y < 43.5) && y <= 48) col = [255, 255, 255];
      baseBuf[i] = rgb(col[0], col[1], col[2]);
    }
  }
  for (let y = 41; y <= 148; y++) {
    for (let x = 35; x <= 118; x++) {
      const i = y * N + x;
      if (!gOcc[i] && (gOcc[i - 1] || gOcc[i + 1] || gOcc[i - N] || gOcc[i + N])) {
        baseBuf[i] = y >= 118 || y <= 46 ? OUT_GLASS : OUT_ROSE;
      }
    }
  }

  // Stamp plump ruby raspberries clearly visible sitting proudly on top rim
  function blit(spr, cx0, cy0) {
    for (let sy = 0; sy < spr.sz; sy++) for (let sx = 0; sx < spr.sz; sx++) {
      const c = spr.arr[sy * spr.sz + sx];
      if (c) px32[(cy0 - spr.mid + sy) * N + (cx0 - spr.mid + sx)] = c;
    }
  }
  function blitIce(spr, icx, icy) {
    const ox = Math.round(icx - spr.mid), oy = Math.round(icy - spr.mid);
    for (let sy = 0; sy < spr.sz; sy++) {
      const y = oy + sy;
      if (y < liqTop || y > 110) continue;
      for (let sx = 0; sx < spr.sz; sx++) {
        const a = spr.alpha[sy * spr.sz + sx];
        if (!a) continue;
        const x = ox + sx, i = y * N + x;
        if (!bowlMask[i]) continue;
        const sc = spr.arr[sy * spr.sz + sx], bg = px32[i];
        px32[i] = rgb((bg & 255) + ((sc & 255) - (bg & 255)) * a, ((bg >> 8) & 255) + (((sc >> 8) & 255) - ((bg >> 8) & 255)) * a, ((bg >> 16) & 255) + (((sc >> 16) & 255) - ((bg >> 16) & 255)) * a);
      }
    }
  }

  // Precompute foreground lemon right arc
  const fgLemonList = [];
  for (let sy = 0; sy < lemon.sz; sy++) for (let sx = 0; sx < lemon.sz; sx++) {
    const c = lemon.arr[sy * lemon.sz + sx];
    if (!c) continue;
    const x = 108 - lemon.mid + sx, y = 43 - lemon.mid + sy;
    if (x >= 104 || y <= 42) fgLemonList.push(y * N + x, c);
  }

  const bubbles = [];
  for (let i = 0; i < 24; i++) {
    bubbles.push({ x: 52 + hash(i, 1) * 48, phase: hash(i, 2), r: hash(i, 3) > 0.55 ? 2 : 1, wob: 1.5 + hash(i, 4) * 2.2, speed: i % 2 === 0 ? 1 : 2 });
  }

  function drawStar(sx, sy, r, coreCol, haloCol) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r <= 0) return;
    const set = (x, y, col) => { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) px32[y * N + x] = col; };
    set(sx, sy, coreCol);
    for (let k = 1; k <= r; k++) {
      const col = k <= Math.max(1, r * 0.45) ? coreCol : haloCol;
      set(sx - k, sy, col); set(sx + k, sy, col); set(sx, sy - k, col); set(sx, sy + k, col);
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const bob = Math.sin(ph) * 1.8;

    px32.set(baseBuf);

    // Bobbing crystal ice cubes inside pink lemonade
    blitIce(ice1, 65, 70 + bob * 0.9);
    blitIce(ice2, 87, 82 - bob * 0.8);

    // Continuous rising carbonation bubbles
    for (const b of bubbles) {
      const t = (b.phase + (f / totalFrames) * b.speed) % 1;
      const by = Math.round(112 - t * 60);
      const bx = Math.round(b.x + Math.sin(t * Math.PI * 4 + b.phase * 10) * b.wob);
      if (by < 53 || by > 111 || !bowlMask[by * N + bx]) continue;
      if (b.r === 2) {
        px32[by * N + bx] = rgb(255, 255, 255);
        px32[by * N + bx + 1] = rgb(255, 224, 238);
        px32[(by + 1) * N + bx] = rgb(255, 224, 238);
        px32[(by + 1) * N + bx + 1] = rgb(255, 198, 220);
      } else {
        px32[by * N + bx] = rgb(255, 255, 255);
      }
    }

    // Crisp berries perched visibly on top surface
    blit(berryL, 58, Math.round(41 + bob * 0.35));
    blit(berryM, 75, Math.round(37 - bob * 0.3));
    blit(berryR, 88, Math.round(43 + bob * 0.3));

    // Foreground lemon arc over rim
    for (let k = 0; k < fgLemonList.length; k += 2) px32[fgLemonList[k]] = fgLemonList[k + 1];

    // Popping fizz bubbles rising above rim
    for (let k = 0; k < 5; k++) {
      const t = ((f / totalFrames) * 2 + k * 0.21) % 1;
      const py = Math.round(39 - t * 22);
      const px = Math.round(52 + k * 10 + Math.sin(t * 7 + k) * 3);
      if (t < 0.9 && py > 13) {
        px32[py * N + px] = rgb(255, 255, 255);
        if (k % 2 === 0 && t < 0.7) {
          px32[py * N + px + 1] = rgb(255, 200, 224);
          px32[(py + 1) * N + px] = rgb(255, 200, 224);
        }
      }
    }

    // Sparkling accents
    const s1 = Math.max(0, Math.sin(ph * 2 + 0.5));
    if (s1 > 0.35) drawStar(54, 70, Math.round((s1 - 0.35) * 8), rgb(255, 255, 255), rgb(255, 198, 224));
    const s2 = Math.max(0, Math.sin(ph * 2 + 2.8));
    if (s2 > 0.42) drawStar(126, 30, Math.round((s2 - 0.42) * 7), rgb(255, 255, 240), rgb(255, 228, 128));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_pink_lemonade_hi;
},
function(){
const drink_peach_juice_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pick(ramp, v, x, y, dith = 0.38) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const i = Math.floor((v + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Richer velvety white-peach juice ramp for crisp readability
  const PEACH_JUICE = ["#b25250", "#d17268", "#e89484", "#f7b6a4", "#ffd2c2", "#ffeae0"].map(hex);
  const GLASS_R = ["#5a647c", "#8896ae", "#b6c4d8", "#dce6f4", "#f8fbff"].map(hex);
  const STRAW_R = ["#8c92a8", "#bcc2d2", "#e2e6ef", "#ffffff"].map(hex);
  const PEACH_SKIN = ["#7c1a30", "#b82e48", "#e25866", "#f78a7e", "#ffbfa0"].map(hex);
  const PEACH_FLESH = ["#d88072", "#f0aa9e", "#fcccb8", "#ffe4d6", "#fff4ec"].map(hex);
  const OUT_PEACH = rgb(88, 36, 42);
  const OUT_GLASS = rgb(58, 64, 82);

  const gcx = 76, gTop = 52, gBot = 148;
  function glassHalfW(y) {
    if (y < gTop || y > gBot) return 0;
    return 32.8 - ((y - gTop) / (gBot - gTop)) * 6.0;
  }

  const baseBuf = new Uint32Array(N * N);
  const juiceMask = new Uint8Array(N * N);
  const gOcc = new Uint8Array(N * N);

  function stampStraw(yMin, yMax, inside) {
    const x1 = 72, y1 = 92, x2 = 47, y2 = 17, dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy, r = 4.6;
    const local = new Uint8Array(N * N);
    for (let y = yMin; y <= yMax; y++) {
      for (let x = 34; x <= 86; x++) {
        const s = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / len2));
        const px = x1 + dx * s + (inside ? 1.8 : 0), py = y1 + dy * s;
        const nx = (x - px) * (-dy) + (y - py) * dx, dist = Math.abs(nx) / Math.sqrt(len2);
        if (dist <= r && y >= y2 && y <= y1) {
          local[y * N + x] = 1;
          const u = (nx / Math.sqrt(len2)) / r;
          let col = pick(STRAW_R, 0.26 + 0.66 * Math.sqrt(Math.max(0.01, 1 - u * u)) - 0.18 * u, x, y, 0.28);
          if (y < y2 + 3.2 && dist < r * 0.72) col = [110, 112, 130];
          if (inside) {
            const bg = baseBuf[y * N + x];
            baseBuf[y * N + x] = rgb((bg & 255) * 0.62 + col[0] * 0.38, ((bg >> 8) & 255) * 0.62 + col[1] * 0.38, ((bg >> 16) & 255) * 0.62 + col[2] * 0.38);
          } else {
            baseBuf[y * N + x] = rgb(col[0], col[1], col[2]);
          }
        }
      }
    }
    if (!inside) {
      for (let y = yMin - 1; y <= yMax + 1; y++) {
        for (let x = 33; x <= 87; x++) {
          if (!local[y * N + x] && (local[y * N + x - 1] || local[y * N + x + 1] || local[(y - 1) * N + x] || local[(y + 1) * N + x])) {
            baseBuf[y * N + x] = rgb(78, 76, 98);
          }
        }
      }
    }
  }

  stampStraw(16, 56, false);

  const liqTop = 64, baseY = 136;
  for (let y = gTop; y <= gBot; y++) {
    const hw = glassHalfW(y);
    for (let x = Math.floor(gcx - hw); x <= Math.ceil(gcx + hw); x++) {
      const u = (x - gcx) / Math.max(1, hw);
      if (Math.abs(u) > 1.0) continue;
      const i = y * N + x;
      gOcc[i] = 1;
      const nz = Math.sqrt(Math.max(0.01, 1 - u * u));
      let col;
      if (y > baseY) {
        const bt = (y - baseY) / (gBot - baseY);
        col = pick(GLASS_R, 0.36 + 0.48 * nz - 0.16 * u + (bt > 0.6 ? 0.18 : 0), x, y, 0.28);
        if (Math.exp(-Math.pow((y - 139) * 0.45, 2)) * nz > 0.35) col = pick(PEACH_JUICE, 0.58, x, y, 0.24);
      } else if (y < liqTop - 3.6 * nz) {
        col = pick(GLASS_R, 0.46 + 0.34 * nz - 0.18 * u, x, y, 0.28);
      } else {
        juiceMask[i] = 1;
        const depth = (y - liqTop) / (baseY - liqTop);
        const pulp = (noise(x * 0.34, y * 0.26) - 0.5) * 0.12;
        let jl = 0.28 + 0.50 * nz - 0.16 * u + 0.14 * (1 - depth) + pulp;
        if (y > baseY - 14) jl -= 0.22 * ((y - (baseY - 14)) / 14);
        if (Math.abs(u) > 0.72) jl -= 0.16 * ((Math.abs(u) - 0.72) / 0.28);
        col = pick(PEACH_JUICE, jl, x, y, 0.34);
      }
      if (Math.abs(u) > 0.87) col = u < 0 ? GLASS_R[3] : GLASS_R[1];
      if (u < -0.58 && u > -0.71 && y > gTop + 4 && y < 140) col = [255, 255, 255];
      if (u > 0.72 && u < 0.84 && y > gTop + 4 && y < 140) col = GLASS_R[4];
      const rimFront = gTop + 4.4 * nz;
      if ((Math.abs(y - rimFront) < 1.25 || y < gTop + 1.5) && y <= gTop + 6) col = [255, 255, 255];
      baseBuf[i] = rgb(col[0], col[1], col[2]);
    }
  }
  stampStraw(54, 65, true);

  // Dew beads baked cleanly
  const drops = [{ x: 55, y: 78, r: 2.2 }, { x: 96, y: 92, r: 2.0 }, { x: 60, y: 118, r: 2.3 }, { x: 92, y: 128, r: 2.0 }, { x: 53, y: 100, r: 1.7 }];
  for (const dr of drops) {
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy / 1.18), i = (dr.y + dy) * N + (dr.x + dx);
      if (d <= dr.r + 0.5 && gOcc[i]) {
        if (d > dr.r && dy > 0) baseBuf[i] = rgb(138, 72, 70);
        else if (dx < 0 && dy < 0 && d <= dr.r) baseBuf[i] = rgb(255, 255, 255);
        else if (dy > dr.r * 0.3 && d <= dr.r) baseBuf[i] = rgb(255, 238, 232);
      }
    }
  }
  for (let y = gTop - 1; y <= gBot + 1; y++) for (let x = 35; x <= 116; x++) {
    const i = y * N + x;
    if (!gOcc[i] && (gOcc[i - 1] || gOcc[i + 1] || gOcc[i - N] || gOcc[i + N])) {
      baseBuf[i] = y < 60 || y > 135 ? OUT_GLASS : OUT_PEACH;
    }
  }

  // Plump fresh white-peach wedge on right rim
  const localP = new Uint8Array(N * N);
  const pcx = 108, pcy = 56, ca = Math.cos(0.42), sa = Math.sin(0.42);
  for (let y = 30; y <= 98; y++) for (let x = 76; x <= 140; x++) {
    const tx = x - pcx, ty = y - pcy;
    const rx = tx * ca + ty * sa, ry = -tx * sa + ty * ca;
    const dO = Math.hypot(rx * 1.02, ry * 0.96), dC = rx + 6.5 - ry * ry * 0.015;
    if (dO <= 25.5 && dC >= 0) {
      localP[y * N + x] = 1;
      let col;
      if (dO > 18.8) {
        col = pick(PEACH_SKIN, 0.25 + 0.56 * (-ry / 26) + (noise(x * 0.45, y * 0.45) - 0.5) * 0.14, x, y, 0.34);
      } else {
        const fiber = Math.sin(Math.atan2(ry, rx) * 16 + noise(x * 0.25, y * 0.25) * 1.8) * 0.07;
        let fl = 0.40 + 0.34 * (1 - dC / 48) - 0.18 * (ry / 24) + fiber;
        if (dO > 16.5) fl -= 0.15;
        if (dC < 2.2) fl += 0.24;
        col = pick(PEACH_FLESH, fl, x, y, 0.34);
        if (Math.abs(dC - 1.5) < 2.8 && Math.abs(ry) < 9) col = PEACH_SKIN[2];
        if (dC > 2.2 && dC < 6.0 && ry < -6 && ry > -15) col = [255, 255, 255];
      }
      baseBuf[y * N + x] = rgb(col[0], col[1], col[2]);
    }
  }
  for (let y = 29; y <= 99; y++) for (let x = 75; x <= 141; x++) {
    if (!localP[y * N + x] && (localP[y * N + x - 1] || localP[y * N + x + 1] || localP[(y - 1) * N + x] || localP[(y + 1) * N + x])) {
      baseBuf[y * N + x] = rgb(100, 30, 42);
    }
  }

  function drawStar(sx, sy, r, coreCol, haloCol) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r <= 0) return;
    const set = (x, y, col) => { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) px32[y * N + x] = col; };
    set(sx, sy, coreCol);
    for (let k = 1; k <= r; k++) {
      const col = k <= Math.max(1, r * 0.45) ? coreCol : haloCol;
      set(sx - k, sy, col); set(sx + k, sy, col); set(sx, sy - k, col); set(sx, sy + k, col);
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const tilt = Math.sin(ph) * 1.5;

    px32.set(baseBuf);

    // Animated velvety juice meniscus wave (y=60..71)
    for (let y = 60; y <= 70; y++) {
      const hw = glassHalfW(y);
      const maxDx = Math.floor(hw * 0.87);
      for (let x = gcx - maxDx; x <= gcx + maxDx; x++) {
        const i = y * N + x;
        if (localP[i]) continue;
        const u = (x - gcx) / hw;
        const nz = Math.sqrt(Math.max(0.01, 1 - u * u));
        const wave = Math.sin(u * 2.5 + ph * 2) * 0.8 + tilt * u * 0.5;
        const frontY = liqTop + wave + 4.0 * nz;
        if (Math.abs(y - frontY) < 1.3) px32[i] = rgb(255, 246, 240);
        else if (y < frontY && y > liqTop + wave - 3.4 * nz) px32[i] = rgb(252, 212, 198);
      }
    }

    // Subtle moving shimmer along glass surface
    const sx0 = Math.round(76 + Math.sin(ph) * 14);
    for (let y = 74; y <= 132; y++) {
      const x = sx0 - Math.round((y - 100) * 0.14);
      const i = y * N + x;
      if (juiceMask[i] && !localP[i]) {
        const c = px32[i];
        px32[i] = rgb((c & 255) * 0.72 + 71, ((c >> 8) & 255) * 0.72 + 70, ((c >> 16) & 255) * 0.72 + 68);
      }
    }

    // Sparkling dewdrop & rim glints
    const s1 = Math.max(0, Math.sin(ph * 2));
    if (s1 > 0.35) drawStar(55, 76, Math.round((s1 - 0.35) * 8), rgb(255, 255, 255), rgb(255, 214, 204));
    const s2 = Math.max(0, Math.sin(ph * 2 + 2.5));
    if (s2 > 0.42) drawStar(99, 126, Math.round((s2 - 0.42) * 7), rgb(255, 255, 255), rgb(255, 224, 212));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_peach_juice_hi;
},
function(){
const drink_banana_shake_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function pick(ramp, v, x, y, dith = 0.36) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const i = Math.floor((v + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  // Slightly richer buttercream-banana shading for contrast against light bg
  const SHAKE_R = ["#a07438", "#c4964c", "#dfbc6c", "#f2d88e", "#fae8b4", "#fff6d8"].map(hex);
  const WHIP_R = ["#92889c", "#beb4c6", "#e0d8e4", "#f4f0f6", "#ffffff"].map(hex);
  const GLASS_R = ["#5a6680", "#8694ae", "#b6c4da", "#dce6f4", "#f8fbff"].map(hex);
  const BAN_PEEL = ["#8f6b14", "#cc9e1c", "#f2cc2e", "#ffea68"].map(hex);
  const BAN_FLESH = ["#c2a464", "#e0c888", "#f4e0ac", "#fff4d2"].map(hex);
  const STRAW_R = ["#a47010", "#d89e1a", "#f8d438", "#ffea6c", "#fff8b8"].map(hex);
  const OUT_CREAM = rgb(88, 66, 48);
  const OUT_WHIP = rgb(82, 70, 90);
  const OUT_GLASS = rgb(58, 66, 86);

  const gcx = 82;
  function glassHalfW(y) {
    if (y < 68 || y > 148) return 0;
    if (y < 80) return 34.5 - (y - 68) * 0.16;
    if (y < 116) return 32.6 - Math.pow((y - 80) / 36, 1.4) * 14.5;
    if (y < 126) return 18.1 * (1 - ((y - 116) / 10) * 0.50);
    if (y < 136) return 9.0 + Math.sin(((y - 126) / 10) * Math.PI) * 1.8;
    if (y < 142) return 9.0 + ((y - 136) / 6) * 20.5;
    if (y <= 148) return 29.5 - Math.pow((y - 142) / 6, 2) * 3.8;
    return 0;
  }

  // Precompute glass + shake + straw static base
  const baseBuf = new Uint32Array(N * N);
  const gOcc = new Uint8Array(N * N);
  for (let y = 68; y <= 148; y++) {
    const hw = glassHalfW(y);
    for (let x = Math.floor(gcx - hw); x <= Math.ceil(gcx + hw); x++) {
      const u = (x - gcx) / Math.max(1, hw);
      if (Math.abs(u) > 1.0) continue;
      const i = y * N + x;
      gOcc[i] = 1;
      const nz = Math.sqrt(Math.max(0.01, 1 - u * u));
      let col;
      if (y >= 126) {
        let gl = 0.34 + 0.48 * nz - 0.16 * u + (y >= 143 ? 0.18 * nz : 0);
        col = pick(GLASS_R, gl, x, y, 0.28);
        if (y < 135 && nz > 0.5) col = pick(SHAKE_R, 0.65, x, y, 0.25);
        if (u < -0.52 && u > -0.80) col = GLASS_R[4];
      } else {
        const depth = (y - 68) / 58;
        let sl = 0.32 + 0.46 * nz - 0.16 * u + 0.16 * (1 - depth) + (noise(x * 0.12, y * 0.22) - 0.5) * 0.08;
        if (hash(x, y) > 0.965) sl -= 0.18;
        if (y > 114) sl -= 0.20 * ((y - 114) / 12);
        if (y < 76) sl -= 0.24 * (1 - (y - 68) / 8);
        col = pick(SHAKE_R, sl, x, y, 0.34);
        if (y > 119) col = pick(GLASS_R, 0.44 + 0.34 * nz, x, y, 0.25);
        if (y < Math.sin(u * 9 + 0.7) * 2.5 + 73) col = SHAKE_R[5];
      }
      if (Math.abs(u) > 0.87 && y < 126) col = u < 0 ? GLASS_R[3] : GLASS_R[1];
      if (u < -0.60 && u > -0.72 && y > 72 && y < 122) col = [255, 255, 255];
      if (u > 0.73 && u < 0.84 && y > 72 && y < 122) col = GLASS_R[4];
      if (Math.abs(y - (68 + 4.4 * nz)) < 1.3 && y < 74) col = [255, 255, 255];
      baseBuf[i] = rgb(col[0], col[1], col[2]);
    }
  }
  for (let y = 67; y <= 149; y++) for (let x = 42; x <= 122; x++) {
    const i = y * N + x;
    if (!gOcc[i] && (gOcc[i - 1] || gOcc[i + 1] || gOcc[i - N] || gOcc[i + N])) {
      baseBuf[i] = y >= 122 ? OUT_GLASS : OUT_CREAM;
    }
  }
  for (const [bx, by] of [[57, 86], [105, 96], [62, 108]]) {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (Math.hypot(dx, dy / 1.2) <= 2.1 && gOcc[(by + dy) * N + (bx + dx)]) {
        baseBuf[(by + dy) * N + (bx + dx)] = (dx < 0 && dy < 0) ? rgb(255, 255, 255) : rgb(250, 232, 184);
      }
    }
  }

  // Yellow straw
  const x1 = 71, y1 = 56, x2 = 50, y2 = 16, sdx = x2 - x1, sdy = y2 - y1, slen = Math.hypot(sdx, sdy), sr = 4.5;
  const locS = new Uint8Array(N * N);
  for (let y = 14; y <= 60; y++) for (let x = 40; x <= 82; x++) {
    const s = ((x - x1) * sdx + (y - y1) * sdy) / (slen * slen);
    if (s < 0 || s > 1) continue;
    const perp = ((x - (x1 + sdx * s)) * (-sdy) + (y - (y1 + sdy * s)) * sdx) / slen;
    if (Math.abs(perp) <= sr) {
      locS[y * N + x] = 1;
      const u = perp / sr;
      const col = (s > 0.94 && Math.abs(u) < 0.72) ? [142, 98, 20] : pick(STRAW_R, 0.25 + 0.68 * Math.sqrt(Math.max(0.01, 1 - u * u)) - 0.18 * u, x, y, 0.28);
      baseBuf[y * N + x] = rgb(col[0], col[1], col[2]);
    }
  }
  for (let y = 13; y <= 61; y++) for (let x = 39; x <= 83; x++) {
    if (!locS[y * N + x] && (locS[y * N + x - 1] || locS[y * N + x + 1] || locS[(y - 1) * N + x] || locS[(y + 1) * N + x])) {
      baseBuf[y * N + x] = rgb(100, 66, 20);
    }
  }

  // Precompute whipped cream sprite once
  function makeWhipSprite(jig) {
    const wArr = [];
    const loc = new Uint8Array(N * N);
    const colMap = new Uint32Array(N * N);
    const tiers = [
      { cy: 65, rx: 28.5, ry: 9.8, fl: 7, tw: 0.4 },
      { cy: 55 + jig * 0.4, rx: 22.8, ry: 9.2, fl: 6, tw: 0.9 },
      { cy: 45 + jig * 0.7, rx: 16.2, ry: 8.6, fl: 5, tw: 1.4 },
      { cy: 36 + jig, rx: 9.6, ry: 7.4, fl: 4, tw: 1.9 }
    ];
    for (let y = 21; y <= 76; y++) for (let x = 48; x <= 116; x++) {
      let bestL = -1, hit = false;
      const tTip = (y - (24 + jig)) / 15;
      if (tTip >= 0 && tTip <= 1) {
        const tx = 87 - tTip * 5 + Math.sin(tTip * Math.PI) * -3, tw = 1.6 + tTip * 7.8;
        const dx = (x - tx) / tw;
        if (Math.abs(dx) <= 1.0) { bestL = 0.45 + 0.45 * Math.sqrt(Math.max(0.01, 1 - dx * dx)) - 0.16 * dx + (1 - tTip) * 0.16; hit = true; }
      }
      for (const tr of tiers) {
        const dx = (x - gcx) / tr.rx, dy = (y - tr.cy) / tr.ry, d = dx * dx + dy * dy;
        if (d <= 1.0) {
          const nz = Math.sqrt(Math.max(0.01, 1 - d));
          const ridge = Math.sin(dx * tr.fl + tr.tw + dy * 1.4);
          let l = 0.36 + 0.44 * nz - 0.18 * dx - 0.24 * dy + ridge * 0.18;
          if (dy > 0.36) l -= (dy - 0.36) * 0.62;
          bestL = l; hit = true;
        }
      }
      if (hit) {
        loc[y * N + x] = 1;
        const c = pick(WHIP_R, bestL, x, y, 0.28);
        colMap[y * N + x] = rgb(c[0], c[1], c[2]);
      }
    }
    for (let y = 20; y <= 77; y++) for (let x = 47; x <= 117; x++) {
      const i = y * N + x;
      if (loc[i]) wArr.push(i, colMap[i]);
      else if (loc[i - 1] || loc[i + 1] || loc[i - N] || loc[i + N]) wArr.push(i, OUT_WHIP);
    }
    return Int32Array.from(wArr);
  }
  const whipStates = [-1.0, -0.5, 0, 0.5, 1.0].map(makeWhipSprite);

  // Banana slice sprite
  const banList = [];
  const locB = new Uint8Array(N * N), colB = new Uint32Array(N * N);
  const bcx = 105, bcy = 58, ca = Math.cos(-0.35), sa = Math.sin(-0.35);
  for (let y = 40; y <= 76; y++) for (let x = 86; x <= 124; x++) {
    const dx = x - bcx, dy = y - bcy;
    const ux = (dx * ca + dy * sa) / 14.5, uy = (-dx * sa + dy * ca) / 12.0;
    const d = Math.hypot(ux, uy);
    if (d > 1.0) continue;
    locB[y * N + x] = 1;
    let col;
    if (d > 0.80) col = pick(BAN_PEEL, 0.44 + 0.36 * (-uy * 0.6 - ux * 0.3), x, y, 0.28);
    else {
      const ray = Math.cos(Math.atan2(uy, ux) * 3) * Math.exp(-Math.pow((d - 0.35) * 4, 2));
      col = pick(BAN_FLESH, 0.54 + 0.28 * (1 - d * 0.5) - 0.14 * uy - Math.max(0, ray) * 0.14, x, y, 0.28);
      for (const a0 of [0.4, 2.5, 4.6]) {
        if (Math.hypot(ux - Math.cos(a0) * 0.22, uy - Math.sin(a0) * 0.22) < 0.08) col = [118, 86, 48];
      }
    }
    colB[y * N + x] = rgb(col[0], col[1], col[2]);
  }
  for (let y = 39; y <= 77; y++) for (let x = 85; x <= 125; x++) {
    const i = y * N + x;
    if (locB[i]) banList.push(i, colB[i]);
    else if (locB[i - 1] || locB[i + 1] || locB[i - N] || locB[i + N]) banList.push(i, rgb(118, 86, 30));
  }

  function drawStar(sx, sy, r, coreCol, haloCol) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r <= 0) return;
    const set = (x, y, col) => { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) px32[y * N + x] = col; };
    set(sx, sy, coreCol);
    for (let k = 1; k <= r; k++) {
      const col = k <= Math.max(1, r * 0.45) ? coreCol : haloCol;
      set(sx - k, sy, col); set(sx + k, sy, col); set(sx, sy - k, col); set(sx, sy + k, col);
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const wi = Math.max(0, Math.min(4, Math.round((Math.sin(ph * 2) + 1) * 2)));
    const wArr = whipStates[wi];
    const banDy = Math.round((wi - 2) * 0.25) * N;

    px32.set(baseBuf);
    for (let k = 0; k < wArr.length; k += 2) px32[wArr[k]] = wArr[k + 1];
    for (let k = 0; k < banList.length; k += 2) px32[banList[k] + banDy] = banList[k + 1];

    // Sparkling accents on whip & glass
    const s1 = Math.max(0, Math.sin(ph * 2));
    if (s1 > 0.36) drawStar(64, 42, Math.round((s1 - 0.36) * 8), rgb(255, 255, 255), rgb(255, 238, 172));
    const s2 = Math.max(0, Math.sin(ph * 2 + 2.4));
    if (s2 > 0.42) drawStar(106, 98, Math.round((s2 - 0.42) * 7), rgb(255, 255, 255), rgb(255, 240, 188));
    const s3 = Math.max(0, Math.sin(ph + 1.4));
    if (s3 > 0.5) drawStar(118, 36, Math.round((s3 - 0.5) * 7), rgb(255, 255, 242), rgb(255, 236, 152));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_banana_shake_hi;
},
function(){
const ani_black_cat_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.36) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const i = Math.floor((v + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const v0x = cx - ax, v0y = cy - ay, v1x = bx - ax, v1y = by - ay, v2x = px - ax, v2y = py - ay;
    const d00 = v0x * v0x + v0y * v0y, d01 = v0x * v1x + v0y * v1y, d02 = v0x * v2x + v0y * v2y;
    const d11 = v1x * v1x + v1y * v1y, d12 = v1x * v2x + v1y * v2y;
    const inv = 1 / (d00 * d11 - d01 * d01);
    const u = (d11 * d02 - d01 * d12) * inv, v = (d00 * d12 - d01 * d02) * inv;
    return u >= 0 && v >= 0 && u + v <= 1;
  }

  const FUR = ["#0d0a16", "#18132b", "#272144", "#3d3662", "#595282", "#7d78aa"].map(hex);
  const EAR_IN = ["#3c223c", "#683652", "#9e5874", "#ce869e"].map(hex);
  const RED_COL = ["#480e1c", "#821828", "#be2838", "#ec4852", "#ff7e7c"].map(hex);
  const GOLD = ["#68400c", "#a87016", "#e4aa2c", "#ffdc5c", "#fff5a8"].map(hex);
  const EYE_GOLD = ["#6b3406", "#b6680c", "#eaa418", "#ffd83e", "#fff49c"].map(hex);
  const OUT = rgb(8, 6, 16);

  function furShade(x, y, baseL) {
    const g = (noise(x * 0.36 + y * 0.08, y * 0.16) - 0.5) * 0.20;
    const c = pick(FUR, baseL + g, x, y, 0.34);
    return rgb(c[0], c[1], c[2]);
  }
  function stampBox(buf, x0, y0, x1, y1, fn, edgeCol = OUT) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else {
        const l = x > x0 && loc[k - 1], r = x < x1 && loc[k + 1], u = y > y0 && loc[k - w], d = y < y1 && loc[k + w];
        if ((l || r || u || d) && !buf[i]) buf[i] = edgeCol;
      }
    }
  }
  function stampOver(buf, x0, y0, x1, y1, fn, edgeCol = OUT) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        buf[i] = edgeCol;
      }
    }
  }

  // Graceful S-curve black tail behind left haunch
  const tailBuf = new Uint32Array(N * N);
  const tailPts = [[64, 134], [47, 129], [38, 114], [42, 92], [52, 70], [45, 50], [36, 42]];
  const tailR = [8.5, 8.2, 7.6, 7.0, 6.4, 5.8, 4.4];
  stampBox(tailBuf, 24, 34, 78, 145, (x, y) => {
    let best = 999, bestL = 0;
    for (let k = 0; k < tailPts.length - 1; k++) {
      const s = distSeg(x, y, tailPts[k][0], tailPts[k][1], tailPts[k + 1][0], tailPts[k + 1][1]);
      const r = tailR[k] + (tailR[k + 1] - tailR[k]) * s.t;
      if (s.d <= r && s.d / r < best) {
        best = s.d / r;
        const nx = (x - s.qx) / r, ny = (y - s.qy) / r, nz = Math.sqrt(Math.max(0.01, 1 - best * best));
        bestL = 0.24 + 0.56 * Math.max(0, -0.45 * nx - 0.5 * ny + 0.72 * nz);
      }
    }
    return best <= 1.0 ? furShade(x, y, bestL) : null;
  });

  // Grounded sleek seated cat body (flat base at y=141!)
  const bodyBuf = new Uint32Array(N * N);
  // 1) Plump rounded hind thigh/haunch tucked neatly on left
  stampBox(bodyBuf, 44, 94, 98, 143, (x, y) => {
    if (y > 140) return null;
    const ux = (x - 68) / 21, uy = (y - 119) / 22;
    const d = ux * ux + uy * uy;
    if (d > 1.0) return null;
    const l = 0.20 + 0.54 * Math.max(0, -0.45 * ux - 0.52 * uy + 0.7 * Math.sqrt(1 - d));
    return furShade(x, y, y > 136 ? l - 0.14 : l);
  });
  // Hind tucked foot peeking neatly on left
  stampOver(bodyBuf, 46, 131, 74, 144, (x, y) => {
    const ux = (x - 59) / 10, uy = (y - 137) / 4.8;
    if (ux * ux + uy * uy <= 1.0 && y <= 141) {
      return furShade(x, y, 0.28 + 0.48 * Math.sqrt(1 - ux * ux - uy * uy) - (uy > 0.35 ? 0.22 : 0));
    }
    return null;
  });
  // 2) Graceful tapered seated torso (slimmer neck, curved chest, narrower grounded hip)
  stampBox(bodyBuf, 60, 68, 120, 142, (x, y) => {
    if (y > 139) return null;
    const t = (y - 72) / 67;
    if (t < 0) return null;
    const cx0 = 88 - t * 6;
    const hw = 14.5 + Math.sin(t * Math.PI * 0.92) * 8.5 + t * 2.5;
    const ux = (x - cx0) / hw;
    if (Math.abs(ux) > 1.0) return null;
    const nz = Math.sqrt(Math.max(0.01, 1 - ux * ux));
    let l = 0.24 + 0.54 * Math.max(0, -0.45 * ux - 0.35 * (t - 0.4) + 0.72 * nz);
    if (ux > 0.48 && t < 0.7) l += 0.16; // soft moonlight rim
    if (y > 135) l -= 0.18;
    return furShade(x, y, l);
  });
  // 3) Slender forelegs + grounded side-by-side paws resting firmly at y=141
  for (const [lx, px0] of [[84, 86], [100, 102]]) {
    stampOver(bodyBuf, lx - 12, 92, lx + 14, 144, (x, y) => {
      if (y <= 139) {
        const s = distSeg(x, y, lx, 98, px0, 136);
        const r = 7.4 - s.t * 0.9;
        if (s.d <= r) {
          const ux = (x - s.qx) / r, nz = Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2));
          return furShade(x, y, 0.28 + 0.54 * Math.max(0, -0.42 * ux + 0.72 * nz));
        }
      }
      const pu = (x - (px0 + 1.5)) / 8.8, pv = (y - 137.5) / 4.4;
      if (pu * pu + pv * pv <= 1.0 && y <= 141) {
        let l = 0.32 + 0.50 * Math.max(0, -0.4 * pu - 0.45 * pv + 0.7 * Math.sqrt(1 - pu * pu - pv * pv));
        if ((Math.abs(pu + 0.3) < 0.09 || Math.abs(pu - 0.32) < 0.09) && pv > 0.0) l -= 0.3;
        return furShade(x, y, l);
      }
      return null;
    });
  }
  // 4) Crimson collar curving cleanly around slender neck
  stampOver(bodyBuf, 64, 68, 114, 88, (x, y) => {
    const dx = (x - 89) / 18.5;
    const cy0 = 76.5 + (1 - Math.min(1, dx * dx)) * 4.0;
    if (Math.abs(dx) <= 1.0 && Math.abs(y - cy0) <= 3.5) {
      const v = (y - (cy0 - 3.5)) / 7.0, nz = Math.sqrt(Math.max(0.01, 1 - dx * dx));
      let l = 0.26 + 0.50 * nz - 0.34 * v + (v < 0.28 && nz > 0.5 ? 0.22 : 0);
      const c = pick(RED_COL, l, x, y, 0.3);
      return rgb(c[0], c[1], c[2]);
    }
    return null;
  });
  // 5) Gleaming golden bell
  stampOver(bodyBuf, 81, 78, 99, 96, (x, y) => {
    const ux = (x - 90) / 5.8, uy = (y - 84.5) / 5.8, d = ux * ux + uy * uy;
    if (d > 1.0) return null;
    if (Math.abs(uy - 0.14) < 0.14) return rgb(118, 72, 16);
    if (ux * ux + (uy - 0.44) ** 2 < 0.09) return rgb(58, 30, 8);
    if (Math.abs(ux) < 0.16 && uy > 0.25 && uy < 0.72) return rgb(64, 34, 8);
    const c = pick(GOLD, 0.24 + 0.76 * Math.max(0, -0.45 * ux - 0.55 * uy + 0.7 * Math.sqrt(1 - d)), x, y, 0.28);
    return rgb(c[0], c[1], c[2]);
  });

  // 6) Tall pointed ears
  for (const [outT, inT] of [
    [[64, 48, 66, 17, 83, 36], [68, 44, 68.5, 25, 79, 36]],
    [[96, 36, 113, 18, 114, 48], [100, 36, 110, 26, 110, 44]]
  ]) {
    stampOver(bodyBuf, 60, 15, 118, 52, (x, y) => {
      if (!inTri(x, y, ...outT)) return null;
      if (inTri(x, y, ...inT)) {
        const c = pick(EAR_IN, 0.26 + 0.54 * ((y - 22) / 22), x, y, 0.32);
        return rgb(c[0], c[1], c[2]);
      }
      return furShade(x, y, 0.30 + 0.44 * (1 - (y - 17) / 30));
    });
  }
  // 7) Graceful feline head (softly triangular cheekbones, delicate muzzle)
  stampOver(bodyBuf, 56, 30, 122, 80, (x, y) => {
    const dx = x - 89.5, dy = y - 54;
    const cheek = dy > 2 && dy < 15 ? Math.sin(((dy - 2) / 13) * Math.PI) * 3.5 : 0;
    const rx = 24.5 + cheek - Math.max(0, dy - 10) * 0.45;
    const ry = 20.5;
    const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
    if (d > 1.0) return null;
    const ux = dx / rx, uy = dy / ry, nz = Math.sqrt(1 - d);
    let l = 0.24 + 0.56 * Math.max(0, -0.45 * ux - 0.50 * uy + 0.72 * nz);
    if (uy < -0.25 && Math.abs(ux) < 0.65) l += 0.14;
    if (uy > 0.5) l -= 0.14;
    return furShade(x, y, l);
  });
  // Delicate rosy nose, sleek feline smile & whiskers
  for (let y = 59; y <= 62; y++) for (let x = 87; x <= 93; x++) {
    if (Math.abs(x - 90) <= (62.5 - y) * 0.8 + 0.5) bodyBuf[y * N + x] = y === 59 ? rgb(238, 168, 186) : rgb(184, 102, 126);
  }
  for (const [mx, my] of [[86, 64], [87, 65], [88, 65], [89, 64], [90, 63], [91, 64], [92, 65], [93, 65], [94, 64]]) bodyBuf[my * N + mx] = rgb(112, 104, 138);
  for (const [p0, p1] of [[[70, 58], [50, 54]], [[69, 61], [48, 62]], [[70, 64], [52, 68]], [[108, 58], [128, 54]], [[109, 61], [130, 62]], [[108, 64], [126, 68]]]) {
    for (let k = 0; k <= 22; k++) {
      const t = k / 22;
      bodyBuf[Math.round(p0[1] + (p1[1] - p0[1]) * t) * N + Math.round(p0[0] + (p1[0] - p0[0]) * t)] = t < 0.5 ? rgb(146, 148, 182) : rgb(192, 198, 228);
    }
  }

  function drawStar(sx, sy, r, coreCol, haloCol) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r <= 0) return;
    const set = (x, y, col) => { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) px32[y * N + x] = col; };
    set(sx, sy, coreCol);
    for (let k = 1; k <= r; k++) {
      const col = k <= Math.max(1, r * 0.45) ? coreCol : haloCol;
      set(sx - k, sy, col); set(sx + k, sy, col); set(sx, sy - k, col); set(sx, sy + k, col);
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const sway = Math.sin(ph) * 8.5;
    const breath = Math.round(Math.sin(ph * 2) * 0.6);

    px32.fill(0);

    // 1) Swaying sleek black tail
    for (let y = 34; y < 145; y++) {
      const flex = Math.max(0, (128 - y) / 86);
      const dx = Math.round(sway * flex * flex);
      for (let x = 24; x < 78; x++) {
        const c = tailBuf[y * N + x];
        if (c) px32[y * N + (x + dx)] = c;
      }
    }

    // 2) Grounded black cat body + subtle breathing on head/shoulders
    for (let y = 14; y < 146; y++) {
      const srcY = y - (y < 86 ? breath : 0);
      if (srcY < 14 || srcY >= 145) continue;
      for (let x = 40; x < 134; x++) {
        const c = bodyBuf[srcY * N + x];
        if (c) px32[y * N + x] = c;
      }
    }

    // 3) Luminous almond-round golden eyes with sleek vertical slits & blink
    const bState = (f === 22 || f === 25) ? 1 : (f === 23 || f === 24) ? 2 : 0;
    for (const ecx of [79.0, 100.5]) {
      const ecy = 52.5 + breath;
      const ryOpen = bState === 0 ? 5.6 : bState === 1 ? 2.4 : 0.7;
      if (bState === 2) {
        for (let dx = -6; dx <= 6; dx++) {
          const y = Math.round(ecy + 1.2 - (dx * dx) / 28);
          px32[y * N + Math.round(ecx + dx)] = rgb(255, 226, 108);
          px32[(y + 1) * N + Math.round(ecx + dx)] = OUT;
        }
      } else {
        for (let y = Math.floor(ecy - ryOpen - 1); y <= Math.ceil(ecy + ryOpen + 1); y++) {
          for (let x = Math.floor(ecx - 8); x <= Math.ceil(ecx + 8); x++) {
            const ux = (x - ecx) / 6.4, uy = (y - ecy) / ryOpen, d = ux * ux + uy * uy;
            if (d > 1.0 && d <= 1.32) { px32[y * N + x] = OUT; continue; }
            if (d > 1.0) continue;
            if (Math.abs(ux) < 0.25 && Math.abs(uy) < 0.84) px32[y * N + x] = rgb(12, 8, 18);
            else {
              let l = 0.30 + 0.52 * (uy * 0.5 + 0.5) + 0.22 * (1 - d * 0.5);
              if (uy < -0.35) l -= 0.26;
              const c = pick(EYE_GOLD, l, x, y, 0.26);
              px32[y * N + x] = rgb(c[0], c[1], c[2]);
            }
            if (Math.hypot(x - (ecx - 2.1), y - (ecy - ryOpen * 0.36)) <= 1.6) px32[y * N + x] = rgb(255, 255, 250);
          }
        }
      }
    }

    // 4) Bell glint
    const g1 = Math.max(0, Math.sin(ph * 2 + 0.7));
    if (g1 > 0.45) drawStar(88, 82 + breath, Math.round((g1 - 0.45) * 6), rgb(255, 255, 250), rgb(255, 224, 118));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_black_cat_hi;
},
function(){
const ani_white_cat_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const i = Math.floor((v + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const v0x = cx - ax, v0y = cy - ay, v1x = bx - ax, v1y = by - ay, v2x = px - ax, v2y = py - ay;
    const d00 = v0x * v0x + v0y * v0y, d01 = v0x * v1x + v0y * v1y, d02 = v0x * v2x + v0y * v2y;
    const d11 = v1x * v1x + v1y * v1y, d12 = v1x * v2x + v1y * v2y;
    const inv = 1 / (d00 * d11 - d01 * d01);
    const u = (d11 * d02 - d01 * d12) * inv, v = (d00 * d12 - d01 * d02) * inv;
    return u >= 0 && v >= 0 && u + v <= 1;
  }

  const FUR = ["#7882a6", "#9aa4c4", "#bec6de", "#dce2f0", "#eef1f8", "#ffffff"].map(hex);
  const PINK = ["#c06c80", "#e290a2", "#f6b6c4", "#ffd6de"].map(hex);
  const EYE_BLUE = ["#12346c", "#2062b6", "#429ee6", "#88d4ff", "#d4f2ff"].map(hex);
  const OUT = rgb(80, 88, 122);

  function furShade(x, y, baseL) {
    const g = (noise(x * 0.34 + y * 0.1, y * 0.18) - 0.5) * 0.22;
    const c = pick(FUR, baseL + g, x, y, 0.32);
    return rgb(c[0], c[1], c[2]);
  }
  function stampBox(buf, x0, y0, x1, y1, fn, edgeCol = OUT) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (!buf[i]) buf[i] = edgeCol;
      }
    }
  }
  function stampOver(buf, x0, y0, x1, y1, fn, edgeCol = OUT) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        buf[i] = edgeCol;
      }
    }
  }

  // Luxurious feathery white plume tail
  const tailBuf = new Uint32Array(N * N);
  const tailPts = [[64, 134], [46, 126], [37, 106], [42, 82], [49, 60], [38, 44]];
  const tailR = [11.0, 13.0, 13.0, 11.8, 10.2, 7.2];
  stampBox(tailBuf, 16, 32, 78, 146, (x, y) => {
    let best = 999, bestL = 0;
    for (let k = 0; k < tailPts.length - 1; k++) {
      const s = distSeg(x, y, tailPts[k][0], tailPts[k][1], tailPts[k + 1][0], tailPts[k + 1][1]);
      const r = tailR[k] + (tailR[k + 1] - tailR[k]) * s.t + Math.sin(s.t * 14 + k * 2) * 1.4;
      if (s.d <= r && s.d / r < best) {
        best = s.d / r;
        const nx = (x - s.qx) / r, ny = (y - s.qy) / r, nz = Math.sqrt(Math.max(0.01, 1 - best * best));
        bestL = 0.28 + 0.56 * Math.max(0, -0.45 * nx - 0.5 * ny + 0.72 * nz);
      }
    }
    return best <= 1.0 ? furShade(x, y, bestL) : null;
  });

  // Grounded fluffy Persian-style white cat body (flat base at y=141!)
  const bodyBuf = new Uint32Array(N * N);
  // 1) Fluffy hind haunch on left
  stampBox(bodyBuf, 44, 96, 100, 143, (x, y) => {
    if (y > 140) return null;
    const ux = (x - 69) / 22.5, uy = (y - 119) / 22;
    const d = ux * ux + uy * uy;
    if (d > 1.0) return null;
    return furShade(x, y, 0.28 + 0.56 * Math.max(0, -0.42 * ux - 0.52 * uy + 0.72 * Math.sqrt(1 - d)) - (y > 136 ? 0.14 : 0));
  });
  stampOver(bodyBuf, 46, 131, 74, 144, (x, y) => {
    const ux = (x - 59) / 10, uy = (y - 137) / 4.8;
    if (ux * ux + uy * uy <= 1.0 && y <= 141) return furShade(x, y, 0.34 + 0.5 * Math.sqrt(1 - ux * ux - uy * uy) - (uy > 0.35 ? 0.2 : 0));
    return null;
  });
  // 2) Graceful tapered seated torso
  stampBox(bodyBuf, 58, 68, 122, 142, (x, y) => {
    if (y > 139) return null;
    const t = (y - 72) / 67;
    if (t < 0) return null;
    const cx0 = 89 - t * 6, hw = 16.5 + Math.sin(t * Math.PI * 0.9) * 8.5 + t * 2.5;
    const ux = (x - cx0) / hw;
    if (Math.abs(ux) > 1.0) return null;
    const nz = Math.sqrt(Math.max(0.01, 1 - ux * ux));
    return furShade(x, y, 0.30 + 0.56 * Math.max(0, -0.45 * ux - 0.35 * (t - 0.4) + 0.74 * nz) - (y > 135 ? 0.16 : 0));
  });
  // 3) Neat fluffy front legs & grounded paws at y=141
  for (const [lx, px0] of [[84, 86], [100, 102]]) {
    stampOver(bodyBuf, lx - 12, 92, lx + 14, 144, (x, y) => {
      if (y <= 139) {
        const s = distSeg(x, y, lx, 98, px0, 136);
        const r = 7.8 - s.t * 0.8;
        if (s.d <= r) {
          const ux = (x - s.qx) / r, nz = Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2));
          return furShade(x, y, 0.34 + 0.52 * Math.max(0, -0.4 * ux + 0.74 * nz));
        }
      }
      const pu = (x - (px0 + 1.5)) / 9.0, pv = (y - 137.5) / 4.4;
      if (pu * pu + pv * pv <= 1.0 && y <= 141) {
        let l = 0.36 + 0.50 * Math.max(0, -0.4 * pu - 0.45 * pv + 0.7 * Math.sqrt(1 - pu * pu - pv * pv));
        if ((Math.abs(pu + 0.3) < 0.09 || Math.abs(pu - 0.32) < 0.09) && pv > 0.0) l -= 0.28;
        return furShade(x, y, l);
      }
      return null;
    });
  }
  // 4) Plush scalloped fluffy chest ruff overlapping upper legs
  stampOver(bodyBuf, 64, 68, 118, 104, (x, y) => {
    const dx = (x - 91) / 20.0, dy = (y - 83) / 14.2;
    const scallop = 0.09 * Math.sin(Math.atan2(dy, dx) * 9);
    const d = dx * dx + dy * dy;
    if (d > 1.0 + scallop) return null;
    return furShade(x, y, 0.38 + 0.54 * Math.sqrt(Math.max(0.01, 1 - Math.min(0.99, d))) - dy * 0.22);
  });
  // 5) Right static ear
  stampOver(bodyBuf, 94, 15, 118, 50, (x, y) => {
    if (!inTri(x, y, 96, 36, 113, 18, 114, 48)) return null;
    if (inTri(x, y, 100, 36, 110, 26, 110, 44)) {
      const c = pick(PINK, 0.28 + 0.54 * ((y - 22) / 22), x, y, 0.32);
      return rgb(c[0], c[1], c[2]);
    }
    return furShade(x, y, 0.38 + 0.44 * (1 - (y - 18) / 28));
  });
  // 6) Fluffy white head with delicate scalloped cheek fluff
  stampOver(bodyBuf, 54, 30, 126, 80, (x, y) => {
    const dx = x - 89.5, dy = y - 54;
    const tuft = dy > 2 && dy < 18 ? Math.sin(((dy - 2) / 16) * Math.PI) * 5.2 + Math.sin(dy * 1.4) * 1.1 : 0;
    const rx = 24.5 + tuft - Math.max(0, dy - 11) * 0.45;
    const ry = 20.5;
    const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
    if (d > 1.0) return null;
    const ux = dx / rx, uy = dy / ry, nz = Math.sqrt(1 - d);
    return furShade(x, y, 0.32 + 0.58 * Math.max(0, -0.45 * ux - 0.50 * uy + 0.72 * nz));
  });
  // Rosy nose, cute mouth, soft blush & delicate whiskers
  for (let y = 59; y <= 62; y++) for (let x = 87; x <= 92; x++) {
    if (Math.abs(x - 89.5) <= (62.5 - y) * 0.8 + 0.5) bodyBuf[y * N + x] = y === 59 ? rgb(255, 206, 218) : rgb(228, 134, 156);
  }
  for (const [mx, my] of [[86, 64], [87, 65], [88, 65], [89, 64], [90, 63], [91, 64], [92, 65], [93, 65], [94, 64]]) bodyBuf[my * N + mx] = OUT;
  for (const cx0 of [71, 108]) for (let dy = -3; dy <= 3; dy++) for (let dx = -5; dx <= 5; dx++) {
    if (dx * dx / 25 + dy * dy / 9 <= 1 && B4[((62 + dy) & 3) * 4 + ((cx0 + dx) & 3)] > 6) {
      bodyBuf[(62 + dy) * N + (cx0 + dx)] = rgb(255, 206, 218);
    }
  }
  for (const [p0, p1] of [[[69, 59], [50, 56]], [[68, 62], [49, 63]], [[109, 59], [128, 56]], [[110, 62], [129, 63]]]) {
    for (let k = 0; k <= 20; k++) {
      const t = k / 20;
      bodyBuf[Math.round(p0[1] + (p1[1] - p0[1]) * t) * N + Math.round(p0[0] + (p1[0] - p0[0]) * t)] = rgb(138, 146, 178);
    }
  }

  function makeEar(tipX, tipY) {
    const arr = [], w = 36, h = 38, x0 = 52, y0 = 14;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      if (!inTri(x, y, 64, 48, tipX, tipY, 83, 36)) continue;
      const k = (y - y0) * w + (x - x0);
      loc[k] = 1;
      if (inTri(x, y, 68, 44, tipX + 2, tipY + 6, 79, 36)) {
        const c = pick(PINK, 0.28 + 0.54 * ((y - tipY) / 22), x, y, 0.32);
        col[k] = rgb(c[0], c[1], c[2]);
      } else col[k] = furShade(x, y, 0.36 + 0.44 * (1 - (y - tipY) / 28));
    }
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const k = (y - y0) * w + (x - x0);
      if (loc[k]) arr.push(y * N + x, col[k]);
      else if ((x > x0 && loc[k - 1]) || (x < x0 + w - 1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y0 + h - 1 && loc[k + w])) arr.push(y * N + x, OUT);
    }
    return Int32Array.from(arr);
  }
  const earRest = makeEar(66, 17);
  const earTwitch = makeEar(58, 23);

  function drawStar(sx, sy, r, coreCol, haloCol) {
    sx = Math.round(sx); sy = Math.round(sy); r = Math.round(r);
    if (r <= 0) return;
    const set = (x, y, col) => { if (x > 1 && y > 1 && x < N - 2 && y < N - 2) px32[y * N + x] = col; };
    set(sx, sy, coreCol);
    for (let k = 1; k <= r; k++) {
      const col = k <= Math.max(1, r * 0.45) ? coreCol : haloCol;
      set(sx - k, sy, col); set(sx + k, sy, col); set(sx, sy - k, col); set(sx, sy + k, col);
    }
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const sway = Math.sin(ph) * 7.8;
    const breath = Math.round(Math.sin(ph * 2) * 0.6);

    px32.fill(0);

    // 1) Swaying feathery plume tail
    for (let y = 32; y < 146; y++) {
      const flex = Math.max(0, (128 - y) / 86);
      const dx = Math.round(sway * flex * flex);
      for (let x = 16; x < 78; x++) {
        const c = tailBuf[y * N + x];
        if (c) px32[y * N + (x + dx)] = c;
      }
    }

    // 2) Twitching left ear behind head
    const ear = (f === 12 || f === 13 || f === 16 || f === 17) ? earTwitch : earRest;
    for (let k = 0; k < ear.length; k += 2) px32[ear[k] + breath * N] = ear[k + 1];

    // 3) Grounded white cat body + gentle breath
    for (let y = 14; y < 146; y++) {
      const srcY = y - (y < 86 ? breath : 0);
      if (srcY < 14 || srcY >= 145) continue;
      for (let x = 40; x < 134; x++) {
        const c = bodyBuf[srcY * N + x];
        if (c) px32[y * N + x] = c;
      }
    }

    // 4) Clear sapphire-blue eyes + natural blink
    const bState = (f === 32 || f === 35) ? 1 : (f === 33 || f === 34) ? 2 : 0;
    for (const ecx of [79.0, 100.5]) {
      const ecy = 52.5 + breath;
      const ryOpen = bState === 0 ? 5.6 : bState === 1 ? 2.4 : 0.7;
      if (bState === 2) {
        for (let dx = -6; dx <= 6; dx++) px32[Math.round(ecy + 1.2 - (dx * dx) / 28) * N + Math.round(ecx + dx)] = OUT;
      } else {
        for (let y = Math.floor(ecy - ryOpen - 1); y <= Math.ceil(ecy + ryOpen + 1); y++) {
          for (let x = Math.floor(ecx - 8); x <= Math.ceil(ecx + 8); x++) {
            const ux = (x - ecx) / 6.4, uy = (y - ecy) / ryOpen, d = ux * ux + uy * uy;
            if (d > 1.0 && d <= 1.32) { px32[y * N + x] = OUT; continue; }
            if (d > 1.0) continue;
            if (Math.abs(ux) < 0.28 && Math.abs(uy) < 0.72) px32[y * N + x] = rgb(16, 22, 46);
            else {
              let l = 0.26 + 0.56 * (uy * 0.55 + 0.5) + 0.2 * (1 - d * 0.5);
              if (uy < -0.35) l -= 0.28;
              const c = pick(EYE_BLUE, l, x, y, 0.26);
              px32[y * N + x] = rgb(c[0], c[1], c[2]);
            }
            if (Math.hypot(x - (ecx - 2.1), y - (ecy - ryOpen * 0.34)) <= 1.7) px32[y * N + x] = rgb(255, 255, 255);
          }
        }
      }
    }

    const s1 = Math.max(0, Math.sin(ph * 2));
    if (s1 > 0.44) drawStar(124, 34, Math.round((s1 - 0.44) * 7), rgb(255, 255, 255), rgb(168, 222, 255));
    const s2 = Math.max(0, Math.sin(ph * 2 + 2.6));
    if (s2 > 0.48) drawStar(30, 82, Math.round((s2 - 0.48) * 6), rgb(255, 255, 255), rgb(186, 232, 255));

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_white_cat_hi;
},
function(){
const ani_orange_tabby_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const vv = Number.isFinite(v) ? v : 0.5;
    const i = Math.floor((vv + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const v0x = cx - ax, v0y = cy - ay, v1x = bx - ax, v1y = by - ay, v2x = px - ax, v2y = py - ay;
    const d00 = v0x * v0x + v0y * v0y, d01 = v0x * v1x + v0y * v1y, d02 = v0x * v2x + v0y * v2y;
    const d11 = v1x * v1x + v1y * v1y, d12 = v1x * v2x + v1y * v2y;
    const inv = 1 / (d00 * d11 - d01 * d01);
    const u = (d11 * d02 - d01 * d12) * inv, v = (d00 * d12 - d01 * d02) * inv;
    return u >= 0 && v >= 0 && u + v <= 1;
  }

  const ORANGE = ["#843612", "#b85016", "#de7420", "#f49836", "#ffbc5e", "#ffdc94"].map(hex);
  const STRIPE = ["#4c1c0c", "#6e2c12", "#964018", "#bc5c22"].map(hex);
  const CREAM = ["#b89678", "#dec2a4", "#f4e0c8", "#fff6e8"].map(hex);
  const EAR_IN = ["#b46864", "#df9088", "#f6b8ac", "#ffdcd2"].map(hex);
  const EYE_GREEN = ["#284414", "#508420", "#8ec034", "#d6ec7c"].map(hex);
  const OUT = rgb(58, 28, 18);

  function furCol(x, y, baseL, isStripe = false, isCream = false) {
    const g = (noise(x * 0.34 + y * 0.08, y * 0.16) - 0.5) * 0.20;
    const c = pick(isCream ? CREAM : isStripe ? STRIPE : ORANGE, baseL + g, x, y, 0.32);
    return rgb(c[0], c[1], c[2]);
  }
  function stampBox(buf, x0, y0, x1, y1, fn) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (!buf[i]) buf[i] = OUT;
      }
    }
  }
  function stampOver(buf, x0, y0, x1, y1, fn) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) buf[i] = OUT;
    }
  }

  // Plump ring-striped tail curling up cozy left side
  const tailBuf = new Uint32Array(N * N);
  const tailPts = [[62, 134], [45, 129], [36, 112], [38, 92], [45, 74], [41, 60]];
  const tailR = [10.4, 10.6, 10.4, 9.8, 9.0, 7.6];
  stampBox(tailBuf, 18, 48, 76, 146, (x, y) => {
    let best = 999, bestL = 0, band = false;
    for (let k = 0; k < tailPts.length - 1; k++) {
      const s = distSeg(x, y, tailPts[k][0], tailPts[k][1], tailPts[k + 1][0], tailPts[k + 1][1]);
      const r = tailR[k] + (tailR[k + 1] - tailR[k]) * s.t;
      if (s.d <= r && s.d / r < best) {
        best = s.d / r;
        const nx = (x - s.qx) / r, ny = (y - s.qy) / r, nz = Math.sqrt(Math.max(0.01, 1 - best * best));
        bestL = 0.26 + 0.56 * Math.max(0, -0.45 * nx - 0.5 * ny + 0.72 * nz);
        band = ((k + s.t) % 0.85 < 0.34) || (k === 4 && s.t > 0.52);
      }
    }
    return best <= 1.0 ? furCol(x, y, bestL, band, false) : null;
  });

  // Plump chonky seated orange tabby body (grounded flat at y=141!)
  const bodyBuf = new Uint32Array(N * N);
  stampBox(bodyBuf, 40, 94, 104, 143, (x, y) => {
    if (y > 140) return null;
    const ux = (x - 68) / 25, uy = (y - 119) / 22.5;
    if (ux * ux + uy * uy > 1.0) return null;
    const stripe = Math.sin((y - 102) * 0.42 + ux * 1.8) > 0.52 && ux < 0.4;
    return furCol(x, y, 0.26 + 0.54 * Math.max(0, -0.45 * ux - 0.5 * uy + 0.72 * Math.sqrt(1 - ux * ux - uy * uy)) - (y > 136 ? 0.14 : 0), stripe, false);
  });
  // Hind cream paw peeking on left
  stampOver(bodyBuf, 44, 131, 74, 144, (x, y) => {
    const ux = (x - 58) / 10.5, uy = (y - 137) / 4.8;
    if (ux * ux + uy * uy <= 1.0 && y <= 141) return furCol(x, y, 0.34 + 0.52 * Math.sqrt(1 - ux * ux - uy * uy) - (uy > 0.35 ? 0.22 : 0), false, true);
    return null;
  });
  // Plump seated torso with warm cream chest bib & tabby stripes
  stampBox(bodyBuf, 54, 70, 128, 142, (x, y) => {
    if (y > 139) return null;
    const t = (y - 74) / 65;
    if (t < 0) return null;
    const cx0 = 89 - t * 4, hw = 18.5 + Math.sin(t * Math.PI * 0.88) * 10.5 + t * 3.0;
    const ux = (x - cx0) / hw;
    if (Math.abs(ux) > 1.0) return null;
    const nz = Math.sqrt(Math.max(0.01, 1 - ux * ux));
    const isBib = Math.abs(ux - 0.08) < 0.45 - t * 0.14 && t < 0.90;
    const stripe = !isBib && Math.sin(y * 0.46 + Math.abs(ux) * 2.0) > 0.52;
    return furCol(x, y, 0.26 + 0.56 * Math.max(0, -0.45 * ux - 0.35 * (t - 0.4) + 0.72 * nz) - (y > 135 ? 0.16 : 0), stripe, isBib);
  });
  // Chunky front legs & cozy cream paw socks grounded at y=141
  for (const [lx, px0] of [[84, 86], [102, 104]]) {
    stampOver(bodyBuf, lx - 13, 94, lx + 15, 144, (x, y) => {
      if (y <= 139) {
        const s = distSeg(x, y, lx, 100, px0, 136);
        const r = 8.4 - s.t * 0.5;
        if (s.d <= r) {
          const sock = y > 130;
          const ws = !sock && ((y >= 111 && y <= 114) || (y >= 121 && y <= 124));
          return furCol(x, y, 0.30 + 0.54 * Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2)), ws, sock);
        }
      }
      const pu = (x - (px0 + 1.0)) / 9.8, pv = (y - 137.5) / 4.4;
      if (pu * pu + pv * pv <= 1.0 && y <= 141) {
        let l = 0.36 + 0.50 * Math.max(0, -0.4 * pu - 0.45 * pv + 0.7 * Math.sqrt(1 - pu * pu - pv * pv));
        if ((Math.abs(pu + 0.3) < 0.09 || Math.abs(pu - 0.32) < 0.09) && pv > 0.0) l -= 0.28;
        return furCol(x, y, l, false, true);
      }
      return null;
    });
  }
  // Slightly shorter, cozy rounded tabby ears
  for (const [outT, inT] of [
    [[62, 50, 65, 25, 81, 40], [66, 46, 68, 31, 77, 40]],
    [[96, 40, 113, 25, 116, 50], [100, 40, 110, 31, 112, 46]]
  ]) {
    stampOver(bodyBuf, 58, 22, 120, 54, (x, y) => {
      if (!inTri(x, y, ...outT)) return null;
      if (inTri(x, y, ...inT)) {
        const c = pick(EAR_IN, 0.28 + 0.52 * ((y - 26) / 20), x, y, 0.32);
        return rgb(c[0], c[1], c[2]);
      }
      return furCol(x, y, 0.32 + 0.44 * (1 - (y - 25) / 26), y < 32, false);
    });
  }
  // Round plump cheeks tabby head with iconic M-mark
  stampOver(bodyBuf, 54, 34, 126, 82, (x, y) => {
    const dx = x - 89.5, dy = y - 56.5;
    const rx = 28.0 + (dy > 3 && dy < 16 ? Math.sin(((dy - 3) / 13) * Math.PI) * 3.8 : 0);
    const ry = 21.0;
    const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
    if (d > 1.0) return null;
    const ux = dx / rx, uy = dy / ry, nz = Math.sqrt(1 - d);
    const inMuzzle = (dx * dx) / 172 + ((dy - 9.2) * (dy - 9.2)) / 74 <= 1.0;
    const mMark = uy < -0.25 && uy > -0.82 && (Math.abs(Math.abs(dx) - 6.5) < 2.2 || (Math.abs(dx) < 1.8 && uy > -0.72));
    const cStripe = Math.abs(dx) > 15 && Math.abs(dy - 2) < 10 && (Math.abs(dy + 3) < 1.7 || Math.abs(dy - 3) < 1.7 || Math.abs(dy - 8) < 1.5);
    return furCol(x, y, 0.26 + 0.56 * Math.max(0, -0.45 * ux - 0.5 * uy + 0.72 * nz), !inMuzzle && (mMark || cStripe), inMuzzle);
  });
  for (let y = 60; y <= 63; y++) for (let x = 87; x <= 92; x++) {
    if (Math.abs(x - 89.5) <= (63.5 - y) * 0.8 + 0.5) bodyBuf[y * N + x] = y === 60 ? rgb(255, 198, 196) : rgb(198, 96, 102);
  }
  for (const [mx, my] of [[86, 65], [87, 66], [88, 66], [89, 65], [90, 64], [91, 65], [92, 66], [93, 66], [94, 65]]) bodyBuf[my * N + mx] = OUT;

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const sway = Math.sin(ph) * 8.0;
    const breath = Math.round(Math.sin(ph * 2) * 0.6);

    px32.fill(0);
    for (let y = 48; y < 146; y++) {
      const flex = Math.max(0, (128 - y) / 76);
      const dx = Math.round(sway * flex * flex);
      for (let x = 18; x < 76; x++) {
        const c = tailBuf[y * N + x];
        if (c) px32[y * N + (x + dx)] = c;
      }
    }
    for (let y = 20; y < 146; y++) {
      const srcY = y - (y < 88 ? breath : 0);
      if (srcY < 20 || srcY >= 145) continue;
      for (let x = 40; x < 134; x++) {
        const c = bodyBuf[srcY * N + x];
        if (c) px32[y * N + x] = c;
      }
    }
    const bState = (f === 18 || f === 21) ? 1 : (f === 19 || f === 20) ? 2 : 0;
    for (const ecx of [78.5, 100.5]) {
      const ecy = 55.0 + breath;
      const ryOpen = bState === 0 ? 5.6 : bState === 1 ? 2.4 : 0.7;
      if (bState === 2) {
        for (let dx = -6; dx <= 6; dx++) px32[Math.round(ecy + 1.2 - (dx * dx) / 28) * N + Math.round(ecx + dx)] = OUT;
      } else {
        for (let y = Math.floor(ecy - ryOpen - 1); y <= Math.ceil(ecy + ryOpen + 1); y++) {
          for (let x = Math.floor(ecx - 8); x <= Math.ceil(ecx + 8); x++) {
            const ux = (x - ecx) / 6.4, uy = (y - ecy) / ryOpen, d = ux * ux + uy * uy;
            if (d > 1.0 && d <= 1.32) { px32[y * N + x] = OUT; continue; }
            if (d > 1.0) continue;
            if (Math.abs(ux) < 0.25 && Math.abs(uy) < 0.8) px32[y * N + x] = rgb(24, 18, 16);
            else {
              let l = 0.28 + 0.56 * (uy * 0.5 + 0.5) + 0.2 * (1 - d * 0.5);
              if (uy < -0.35) l -= 0.26;
              const c = pick(EYE_GREEN, l, x, y, 0.26);
              px32[y * N + x] = rgb(c[0], c[1], c[2]);
            }
            if (Math.hypot(x - (ecx - 2.1), y - (ecy - ryOpen * 0.34)) <= 1.6) px32[y * N + x] = rgb(255, 255, 250);
          }
        }
      }
    }
    const wTwitch = (f >= 8 && f <= 13) ? Math.sin(((f - 8) / 5) * Math.PI) * 3.0 : 0;
    for (const [p0, p1] of [
      [[68, 61 + breath], [48, 58 + breath - wTwitch]],
      [[67, 64 + breath], [47, 65 + breath + wTwitch * 0.5]],
      [[110, 61 + breath], [130, 58 + breath - wTwitch]],
      [[111, 64 + breath], [131, 65 + breath + wTwitch * 0.5]]
    ]) {
      for (let k = 0; k <= 20; k++) {
        const t = k / 20;
        px32[Math.round(p0[1] + (p1[1] - p0[1]) * t) * N + Math.round(p0[0] + (p1[0] - p0[0]) * t)] = t < 0.6 ? rgb(246, 232, 212) : rgb(212, 184, 152);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_orange_tabby_hi;
},
function(){
const ani_tuxedo_cat_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const i = Math.floor((v + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }
  function inTri(px, py, ax, ay, bx, by, cx, cy) {
    const v0x = cx - ax, v0y = cy - ay, v1x = bx - ax, v1y = by - ay, v2x = px - ax, v2y = py - ay;
    const d00 = v0x * v0x + v0y * v0y, d01 = v0x * v1x + v0y * v1y, d02 = v0x * v2x + v0y * v2y;
    const d11 = v1x * v1x + v1y * v1y, d12 = v1x * v2x + v1y * v2y;
    const inv = 1 / (d00 * d11 - d01 * d01);
    const u = (d11 * d02 - d01 * d12) * inv, v = (d00 * d12 - d01 * d02) * inv;
    return u >= 0 && v >= 0 && u + v <= 1;
  }

  const DARK = ["#121222", "#1f2036", "#313350", "#4b4f72", "#6e739a"].map(hex);
  const WHITE = ["#969cb8", "#c2c7de", "#e2e6f2", "#f4f6fb", "#ffffff"].map(hex);
  const EAR_IN = ["#9c6e80", "#c896a6", "#e8c0cc", "#ffe0e8"].map(hex);
  const EYE_GREEN = ["#144e2a", "#268a46", "#56c664", "#aaf09c"].map(hex);
  const OUT = rgb(14, 14, 28);

  function coat(x, y, baseL, isWhite) {
    const g = (noise(x * 0.34 + y * 0.08, y * 0.16) - 0.5) * 0.20;
    const c = pick(isWhite ? WHITE : DARK, baseL + g, x, y, 0.32);
    return rgb(c[0], c[1], c[2]);
  }
  function stampBox(buf, x0, y0, x1, y1, fn) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (!buf[i]) buf[i] = OUT;
      }
    }
  }
  function stampOver(buf, x0, y0, x1, y1, fn) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) buf[i] = OUT;
    }
  }

  // Jaunty white-tipped tail curving up left
  const tailBuf = new Uint32Array(N * N);
  const tailPts = [[64, 134], [47, 128], [39, 110], [42, 88], [50, 68], [41, 50]];
  const tailR = [8.8, 8.6, 8.0, 7.6, 7.2, 6.0];
  stampBox(tailBuf, 22, 38, 76, 146, (x, y) => {
    let best = 999, bestL = 0, isTip = false;
    for (let k = 0; k < tailPts.length - 1; k++) {
      const s = distSeg(x, y, tailPts[k][0], tailPts[k][1], tailPts[k + 1][0], tailPts[k + 1][1]);
      const r = tailR[k] + (tailR[k + 1] - tailR[k]) * s.t;
      if (s.d <= r && s.d / r < best) {
        best = s.d / r;
        const nx = (x - s.qx) / r, ny = (y - s.qy) / r, nz = Math.sqrt(Math.max(0.01, 1 - best * best));
        bestL = 0.24 + 0.56 * Math.max(0, -0.45 * nx - 0.5 * ny + 0.72 * nz);
        isTip = (k === 4) || (k === 3 && s.t > 0.72);
      }
    }
    return best <= 1.0 ? coat(x, y, bestL, isTip) : null;
  });

  // Grounded tuxedo body (flat stance at y=141!)
  const bodyBuf = new Uint32Array(N * N);
  stampBox(bodyBuf, 44, 96, 100, 143, (x, y) => {
    if (y > 140) return null;
    const ux = (x - 69) / 21.5, uy = (y - 119) / 22;
    if (ux * ux + uy * uy > 1.0) return null;
    return coat(x, y, 0.22 + 0.56 * Math.max(0, -0.45 * ux - 0.5 * uy + 0.72 * Math.sqrt(1 - ux * ux - uy * uy)) - (y > 136 ? 0.14 : 0), false);
  });
  stampOver(bodyBuf, 46, 131, 74, 144, (x, y) => {
    const ux = (x - 59) / 10, uy = (y - 137) / 4.8;
    if (ux * ux + uy * uy <= 1.0 && y <= 141) return coat(x, y, 0.34 + 0.5 * Math.sqrt(1 - ux * ux - uy * uy) - (uy > 0.35 ? 0.2 : 0), true);
    return null;
  });
  stampBox(bodyBuf, 60, 70, 122, 142, (x, y) => {
    if (y > 139) return null;
    const t = (y - 74) / 65;
    if (t < 0) return null;
    const cx0 = 89 - t * 5, hw = 16.0 + Math.sin(t * Math.PI * 0.9) * 8.5 + t * 2.5;
    const ux = (x - cx0) / hw;
    if (Math.abs(ux) > 1.0) return null;
    const nz = Math.sqrt(Math.max(0.01, 1 - ux * ux));
    const bib = Math.abs(ux - 0.04) < (0.48 - Math.abs(t - 0.32) * 0.42) && t < 0.92;
    return coat(x, y, 0.26 + 0.56 * Math.max(0, -0.45 * ux - 0.3 * (t - 0.4) + 0.74 * nz) - (y > 135 ? 0.14 : 0), bib);
  });
  // Crisp paired front legs with neat snowy-white mittens resting flat at y=141
  for (const [lx, px0] of [[85, 86], [100, 101]]) {
    stampOver(bodyBuf, lx - 12, 92, lx + 14, 144, (x, y) => {
      if (y <= 139) {
        const s = distSeg(x, y, lx, 98, px0, 136);
        const r = 7.4 - s.t * 0.7;
        if (s.d <= r) return coat(x, y, 0.28 + 0.54 * Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2)), y > 125);
      }
      const pu = (x - (px0 + 1.0)) / 8.8, pv = (y - 137.5) / 4.4;
      if (pu * pu + pv * pv <= 1.0 && y <= 141) {
        let l = 0.36 + 0.52 * Math.max(0, -0.4 * pu - 0.45 * pv + 0.7 * Math.sqrt(1 - pu * pu - pv * pv));
        if ((Math.abs(pu + 0.3) < 0.09 || Math.abs(pu - 0.32) < 0.09) && pv > 0.0) l -= 0.28;
        return coat(x, y, l, true);
      }
      return null;
    });
  }

  // Head buffer centered around pivot (89.5, 69) for charming tilt poses
  const headBuf = new Uint32Array(N * N);
  for (const [outT, inT] of [
    [[64, 48, 66, 19, 83, 37], [68, 44, 69, 26, 79, 37]],
    [[96, 37, 113, 19, 114, 48], [100, 37, 110, 26, 110, 44]]
  ]) {
    stampOver(headBuf, 60, 16, 118, 52, (x, y) => {
      if (!inTri(x, y, ...outT)) return null;
      if (inTri(x, y, ...inT)) {
        const c = pick(EAR_IN, 0.28 + 0.54 * ((y - 22) / 22), x, y, 0.32);
        return rgb(c[0], c[1], c[2]);
      }
      return coat(x, y, 0.30 + 0.44 * (1 - (y - 19) / 28), false);
    });
  }
  stampOver(headBuf, 56, 30, 122, 80, (x, y) => {
    const dx = x - 89.5, dy = y - 55;
    const cheek = dy > 2 && dy < 15 ? Math.sin(((dy - 2) / 13) * Math.PI) * 3.2 : 0;
    const rx = 25.0 + cheek - Math.max(0, dy - 10) * 0.45;
    const ry = 20.5;
    const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
    if (d > 1.0) return null;
    const ux = dx / rx, uy = dy / ry, nz = Math.sqrt(1 - d);
    // Iconic inverted-V "八の字" white blaze
    const isWhite = dy > -12.0 && Math.abs(dx) < Math.min(20.0, (dy + 12.0) * 0.92);
    return coat(x, y, 0.24 + 0.58 * Math.max(0, -0.45 * ux - 0.5 * uy + 0.72 * nz), isWhite);
  });
  for (let y = 59; y <= 62; y++) for (let x = 87; x <= 92; x++) {
    if (Math.abs(x - 89.5) <= (62.5 - y) * 0.8 + 0.5) headBuf[y * N + x] = y === 59 ? rgb(255, 208, 218) : rgb(214, 126, 146);
  }
  for (const [mx, my] of [[86, 64], [87, 65], [88, 65], [89, 64], [90, 63], [91, 64], [92, 65], [93, 65], [94, 64]]) headBuf[my * N + mx] = OUT;
  for (const [p0, p1] of [[[70, 59], [50, 56]], [[69, 62], [49, 64]], [[109, 59], [129, 56]], [[110, 62], [130, 64]]]) {
    for (let k = 0; k <= 20; k++) {
      const t = k / 20;
      headBuf[Math.round(p0[1] + (p1[1] - p0[1]) * t) * N + Math.round(p0[0] + (p1[0] - p0[0]) * t)] = rgb(198, 202, 224);
    }
  }

  const pivX = 89.5, pivY = 69.0;
  function buildHeadPose(ang, blink) {
    const out = [], ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 14; y <= 82; y++) for (let x = 44; x <= 135; x++) {
      const sx = Math.round(pivX + (x - pivX) * ca + (y - pivY) * sa);
      const sy = Math.round(pivY - (x - pivX) * sa + (y - pivY) * ca);
      if (sx < 0 || sy < 0 || sx >= N || sy >= N) continue;
      let c = headBuf[sy * N + sx];
      if (!c) continue;
      for (const ecx of [79.0, 100.5]) {
        const ecy = 53.0, ryOpen = blink ? 0.7 : 5.6;
        const ux = (sx - ecx) / 6.4, uy = (sy - ecy) / ryOpen, d = ux * ux + uy * uy;
        if (blink) {
          if (Math.abs(sx - ecx) <= 6 && Math.abs(sy - (ecy + 1.2 - (sx - ecx) ** 2 / 28)) < 0.8) c = OUT;
        } else if (d <= 1.32 && d > 1.0) c = OUT;
        else if (d <= 1.0) {
          if (Math.abs(ux) < 0.25 && Math.abs(uy) < 0.78) c = rgb(14, 14, 26);
          else {
            let l = 0.28 + 0.56 * (uy * 0.5 + 0.5) + 0.2 * (1 - d * 0.5);
            if (uy < -0.35) l -= 0.26;
            const ec = pick(EYE_GREEN, l, sx, sy, 0.26);
            c = rgb(ec[0], ec[1], ec[2]);
          }
          if (Math.hypot(sx - (ecx - 2.1), sy - (ecy - 2.0)) <= 1.6) c = rgb(255, 255, 255);
        }
      }
      out.push(y * N + x, c);
    }
    return Int32Array.from(out);
  }
  const headPoses = [-0.08, -0.05, -0.02, 0.01, 0.04, 0.07, 0.09].map(a => buildHeadPose(a, false));
  const headBlink = buildHeadPose(0.04, true);

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const sway = Math.sin(ph) * 8.2;

    px32.fill(0);
    for (let y = 38; y < 146; y++) {
      const flex = Math.max(0, (128 - y) / 84);
      const dx = Math.round(sway * flex * flex);
      for (let x = 22; x < 76; x++) {
        const c = tailBuf[y * N + x];
        if (c) px32[y * N + (x + dx)] = c;
      }
    }
    for (let y = 70; y < 146; y++) for (let x = 40; x < 126; x++) {
      const c = bodyBuf[y * N + x];
      if (c) px32[y * N + x] = c;
    }
    const pi = Math.max(0, Math.min(6, Math.round((Math.sin(ph + 0.5) + 1) * 3)));
    const hp = (f === 28 || f === 29) ? headBlink : headPoses[pi];
    for (let k = 0; k < hp.length; k += 2) px32[hp[k]] = hp[k + 1];

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_tuxedo_cat_hi;
},
function(){
const ani_corgi_dog_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px32 = new Uint32Array(img.data.buffer);
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function rgb(r, g, b) {
    r = r < 0 ? 0 : r > 255 ? 255 : r | 0;
    g = g < 0 ? 0 : g > 255 ? 255 : g | 0;
    b = b < 0 ? 0 : b > 255 ? 255 : b | 0;
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function pick(ramp, v, x, y, dith = 0.34) {
    const d = ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * dith;
    const i = Math.floor((v + d) * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  function distSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / l2));
    return { d: Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t)), t, qx: x1 + dx * t, qy: y1 + dy * t };
  }

  const TAN = ["#7d4018", "#b26022", "#dc8230", "#f4a84c", "#ffc972", "#ffe2a2"].map(hex);
  const WHITE = ["#a8a2b2", "#d0cada", "#ece8ef", "#f8f6f8", "#ffffff"].map(hex);
  const EAR_IN = ["#9c5c5c", "#d08882", "#efb2aa", "#ffd8ce"].map(hex);
  const TONGUE = ["#9c2c42", "#d24860", "#f27284", "#ff9ea8"].map(hex);
  const OUT = rgb(58, 30, 22);

  function fur(x, y, baseL, isWhite) {
    const g = (noise(x * 0.34 + y * 0.08, y * 0.18) - 0.5) * 0.20;
    const c = pick(isWhite ? WHITE : TAN, baseL + g, x, y, 0.32);
    return rgb(c[0], c[1], c[2]);
  }
  function stampBox(buf, x0, y0, x1, y1, fn) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) {
        if (!buf[i]) buf[i] = OUT;
      }
    }
  }
  function stampOver(buf, x0, y0, x1, y1, fn) {
    const w = x1 - x0 + 1, h = y1 - y0 + 1;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const r = fn(x, y);
      if (r !== null) { const k = (y - y0) * w + (x - x0); loc[k] = 1; col[k] = r; }
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const k = (y - y0) * w + (x - x0), i = y * N + x;
      if (loc[k]) buf[i] = col[k];
      else if ((x > x0 && loc[k - 1]) || (x < x1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y1 && loc[k + w])) buf[i] = OUT;
    }
  }

  const bodyBuf = new Uint32Array(N * N);

  // Far back & far front legs (shaded darker for depth!)
  for (const lx of [56, 89]) {
    stampBox(bodyBuf, lx - 14, 102, lx + 18, 144, (x, y) => {
      if (y > 138) return null;
      const s = distSeg(x, y, lx, 108, lx + 2, 134);
      if (s.d <= 7.6) return fur(x, y, 0.14 + 0.42 * Math.sqrt(Math.max(0.01, 1 - (s.d / 7.6) ** 2)), true);
      const pu = (x - (lx + 5)) / 8.0, pv = (y - 135) / 4.2;
      if (pu * pu + pv * pv <= 1.0 && y <= 138) return fur(x, y, 0.20 + 0.44 * Math.sqrt(1 - pu * pu - pv * pv), true);
      return null;
    });
  }
  // Plump loaf-of-bread golden-tan torso & belly
  stampOver(bodyBuf, 18, 68, 128, 132, (x, y) => {
    const s = distSeg(x, y, 47, 98, 98, 96);
    const r = 24.0 + Math.sin(s.t * Math.PI) * 3.0;
    if (s.d > r) return null;
    const uy = (y - s.qy) / r, nz = Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2));
    // Soft organic fur-wave white belly edge
    const bellyWave = 0.44 + Math.sin(x * 0.28) * 0.08;
    const isWhite = uy > bellyWave;
    return fur(x, y, 0.28 + 0.56 * Math.max(0, -0.35 * (s.t - 0.5) - 0.55 * uy + 0.72 * nz), isWhite);
  });
  // Near hind thigh with fluffy curved hock & flat little white paw (blend smoothly into orange body!)
  stampOver(bodyBuf, 24, 110, 74, 145, (x, y) => {
    if (y > 140) return null;
    const s = distSeg(x, y, 42, 114, 46, 136);
    if (s.d <= 7.8) return fur(x, y, 0.34 + 0.52 * Math.sqrt(Math.max(0.01, 1 - (s.d / 7.8) ** 2)), true);
    const pu = (x - 50) / 8.8, pv = (y - 137.5) / 4.2;
    if (pu * pu + pv * pv <= 1.0 && y <= 140) return fur(x, y, 0.36 + 0.52 * Math.sqrt(Math.max(0, 1 - pu * pu - pv * pv)), true);
    return null;
  });
  for (let x = 35; x <= 60; x++) {
    const y = Math.round(123 + Math.sin(((x - 35) / 25) * Math.PI) * 2.2);
    bodyBuf[y * N + x] = rgb(146, 86, 40);
  }
  // Plush scalloped white chest ruff
  stampOver(bodyBuf, 82, 76, 126, 120, (x, y) => {
    const dx = (x - 103) / 18.0, dy = (y - 98) / 18.5;
    if (dx * dx + dy * dy <= 1.0 + 0.08 * Math.sin(Math.atan2(dy, dx) * 8)) {
      return fur(x, y, 0.36 + 0.56 * Math.sqrt(Math.max(0.01, 1 - Math.min(0.99, dx * dx + dy * dy))) - dy * 0.22, true);
    }
    return null;
  });
  // Near short front leg grounded cleanly at y=140
  stampOver(bodyBuf, 90, 98, 124, 145, (x, y) => {
    if (y > 140) return null;
    const s = distSeg(x, y, 102, 104, 103, 136);
    if (s.d <= 8.4) return fur(x, y, 0.34 + 0.52 * Math.sqrt(Math.max(0.01, 1 - (s.d / 8.4) ** 2)), y > 118);
    const pu = (x - 107) / 9.2, pv = (y - 137.5) / 4.2;
    if (pu * pu + pv * pv <= 1.0 && y <= 140) return fur(x, y, 0.36 + 0.52 * Math.sqrt(1 - pu * pu - pv * pv), true);
    return null;
  });

  function makeStubTail(ang) {
    const arr = [], w = 38, h = 48, x0 = 6, y0 = 62;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h);
    const bx = 28, by = 88, tx = bx - Math.cos(ang) * 16, ty = by - Math.sin(ang) * 16;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const s = distSeg(x, y, bx, by, tx, ty), r = 7.4 - s.t * 1.4;
      if (s.d <= r) {
        const k = (y - y0) * w + (x - x0);
        loc[k] = 1;
        col[k] = fur(x, y, 0.32 + 0.56 * Math.sqrt(Math.max(0.01, 1 - (s.d / r) ** 2)), s.t > 0.52);
      }
    }
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const k = (y - y0) * w + (x - x0);
      if (loc[k]) arr.push(y * N + x, col[k]);
      else if ((x > x0 && loc[k - 1]) || (x < x0 + w - 1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y0 + h - 1 && loc[k + w])) arr.push(y * N + x, OUT);
    }
    return Int32Array.from(arr);
  }
  const tailPoses = [-0.1, 0.25, 0.60, 0.95, 1.25].map(makeStubTail);

  function makeEar(cx0, cy0, rx, ry, ang) {
    const arr = [], x0 = Math.floor(cx0 - 24), y0 = Math.floor(cy0 - 26), w = 48, h = 52;
    const loc = new Uint8Array(w * h), col = new Uint32Array(w * h), ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const dx = x - cx0, dy = y - cy0;
      const ux = (dx * ca + dy * sa) / rx, uy = (-dx * sa + dy * ca) / ry;
      const env = 1 - Math.max(0, -uy) * 0.42;
      if ((ux / env) ** 2 + uy * uy <= 1.0) {
        const k = (y - y0) * w + (x - x0);
        loc[k] = 1;
        if ((ux / (env * 0.65)) ** 2 + ((uy - 0.14) / 0.72) ** 2 <= 1.0) {
          const c = pick(EAR_IN, 0.30 + 0.52 * (uy * 0.5 + 0.5) - 0.16 * ux, x, y, 0.32);
          col[k] = rgb(c[0], c[1], c[2]);
        } else col[k] = fur(x, y, 0.32 + 0.48 * Math.max(0, -0.3 * ux - 0.5 * uy + 0.65), false);
      }
    }
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const k = (y - y0) * w + (x - x0);
      if (loc[k]) arr.push(y * N + x, col[k]);
      else if ((x > x0 && loc[k - 1]) || (x < x0 + w - 1 && loc[k + 1]) || (y > y0 && loc[k - w]) || (y < y0 + h - 1 && loc[k + w])) arr.push(y * N + x, OUT);
    }
    return Int32Array.from(arr);
  }
  const earLPoses = [-0.28, -0.22, -0.16].map(a => makeEar(92, 41, 13.5, 22, a));
  const earRPoses = [0.22, 0.28, 0.34].map(a => makeEar(126, 40, 12.5, 21, a));

  const headBuf = new Uint32Array(N * N);
  stampBox(headBuf, 78, 38, 152, 90, (x, y) => {
    const ux = (x - 109) / 24.5, uy = (y - 65) / 22.0, d = ux * ux + uy * uy;
    if (d <= 1.0) {
      const blaze = (Math.abs(ux - 0.18) < 0.22 && uy > -0.82) || (uy > 0.14 && Math.abs(ux - 0.14) < 0.72);
      return fur(x, y, 0.28 + 0.58 * Math.max(0, -0.35 * ux - 0.52 * uy + 0.72 * Math.sqrt(1 - d)), blaze);
    }
    const su = (x - 131) / 14.5, sv = (y - 71.5) / 11.2;
    if (su * su + sv * sv <= 1.0) return fur(x, y, 0.36 + 0.52 * Math.sqrt(1 - su * su - sv * sv) - sv * 0.2, true);
    return null;
  });
  for (const [ex, ey] of [[105, 62], [123, 62]]) {
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 4.3) headBuf[(ey + dy) * N + (ex + dx)] = d <= 3.0 ? rgb(26, 16, 18) : rgb(88, 52, 34);
    }
    headBuf[(ey - 2) * N + (ex - 1)] = rgb(255, 255, 255);
    headBuf[(ey - 2) * N + ex] = rgb(255, 255, 255);
    headBuf[(ey - 1) * N + (ex - 1)] = rgb(255, 246, 232);
  }
  for (let dy = -4; dy <= 4; dy++) for (let dx = -5; dx <= 5; dx++) {
    if ((dx * dx) / 25 + (dy * dy) / 16 <= 1.0) headBuf[(69 + dy) * N + (141 + dx)] = (dx < -1 && dy < -1) ? rgb(120, 120, 146) : rgb(24, 18, 28);
  }
  for (let x = 123; x <= 141; x++) {
    const my = Math.round(76 + Math.sin(((x - 123) / 18) * Math.PI) * 3.8);
    headBuf[my * N + x] = OUT;
    headBuf[(my - 1) * N + x] = OUT;
  }

  const totalFrames = 48;
  return function(frame = 0) {
    const f = ((Math.floor(frame) % totalFrames) + totalFrames) % totalFrames;
    const ph = (f / totalFrames) * Math.PI * 2;
    const wag = Math.max(0, Math.min(4, Math.round((Math.sin(ph * 4) + 1) * 2)));
    const bounce = Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * -1.4);
    const ei = Math.max(0, Math.min(2, Math.round((Math.sin(ph * 2 + 0.6) + 1))));

    px32.fill(0);
    const tp = tailPoses[wag];
    for (let k = 0; k < tp.length; k += 2) px32[tp[k] + bounce * N] = tp[k + 1];
    for (let y = 66; y < 146; y++) for (let x = 16; x < 130; x++) {
      const c = bodyBuf[y * N + x];
      if (c) px32[(y < 122 ? y + bounce : y) * N + x] = c;
    }
    const el = earLPoses[ei], er = earRPoses[2 - ei];
    for (let k = 0; k < el.length; k += 2) px32[el[k] + bounce * N] = el[k + 1];
    for (let k = 0; k < er.length; k += 2) px32[er[k] + bounce * N] = er[k + 1];
    for (let y = 38; y < 90; y++) for (let x = 78; x < 152; x++) {
      const c = headBuf[y * N + x];
      if (c) px32[(y + bounce) * N + x] = c;
    }
    const pant = Math.sin(ph * 4) * 1.4;
    for (let y = 78; y <= Math.round(86 + pant); y++) {
      const t = (y - 78) / (8 + pant), hw = Math.sin(t * Math.PI * 0.65 + 0.9) * 4.4;
      for (let x = Math.floor(132 - hw); x <= Math.ceil(132 + hw); x++) {
        const c = pick(TONGUE, 0.35 + 0.55 * (1 - t * 0.45) - (Math.abs(x - 132) < 0.7 ? 0.25 : 0), x, y, 0.25);
        px32[(y + bounce) * N + x] = rgb(c[0], c[1], c[2]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ani_corgi_dog_hi;
}
]);
