window.pixelBatch("6521-hi",[
function(){
const wooden_marble_solitaire_hi = (() => {
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, bl) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : (r | 0);
    const cg = g < 0 ? 0 : g > 255 ? 255 : (g | 0);
    const cb = bl < 0 ? 0 : bl > 255 ? 255 : (bl | 0);
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  // Build a silky 10-step hue-shifted painterly ramp from dark shadow -> mid -> warm highlight!
  function mkRamp(stops) {
    const out = new Uint32Array(10);
    const parsed = stops.map(hex);
    for (let i = 0; i < 10; i++) {
      const t = (i / 9) * (parsed.length - 1);
      const a = Math.min(parsed.length - 2, Math.floor(t));
      const f = t - a;
      const c0 = parsed[a], c1 = parsed[a + 1];
      out[i] = rgb(
        (c0 & 255) + ((c1 & 255) - (c0 & 255)) * f,
        ((c0 >>> 8) & 255) + (((c1 >>> 8) & 255) - ((c0 >>> 8) & 255)) * f,
        ((c0 >>> 16) & 255) + (((c1 >>> 16) & 255) - ((c0 >>> 16) & 255)) * f
      );
    }
    return out;
  }
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Sample painterly ramp with Bayer dithering + optional subtle bounce rim!
  function sampleR(ramp, val, x, y, dAmt = 0.45) {
    const d = (BAYER[y & 3][x & 3] / 16 - 0.5) * dAmt;
    const i = Math.round(clamp(val, 0, 1) * 9 + d);
    return ramp[i < 0 ? 0 : i > 9 ? 9 : i];
  }
  // Smooth volumetric lighting for spherical/rounded forms with upper-left key + subtle bottom rim bounce
  function light3D(u, v) {
    const r2 = u * u + v * v;
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
    const key = -0.45 * u - 0.58 * v + 0.68 * nz;
    const rim = (r2 > 0.62 && v > 0.15) ? (r2 - 0.62) * 0.42 : 0; // warm subtle bounce rim!
    const spec = Math.pow(Math.max(0, -0.4 * u - 0.52 * v + 0.75 * nz), 10) * 0.25;
    return clamp(0.18 + key * 0.68 + rim + spec, 0, 1);
  }

  function mkH(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrH(b) { b.c.fill(0); b.g.fill(0); }
  function hset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp;
  }
  function hEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const col = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (col) hset(b, x, y, col, grp);
        }
      }
    }
  }
  function hDisc(b, cx, cy, r, fn, grp = 1) { hEllipse(b, cx, cy, r, r, fn, grp); }
  function hRRect(b, x, y, w, h, r, fn, grp = 1) {
    const x0 = Math.floor(x), x1 = Math.ceil(x + w);
    const y0 = Math.floor(y), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = Math.max(Math.abs(i + 0.5 - cx) - hw, 0);
        const dy = Math.max(Math.abs(j + 0.5 - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (i + 0.5 - x) / Math.max(1, w);
          const v = (j + 0.5 - y) / Math.max(1, h);
          const col = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (col) hset(b, i, j, col, grp);
        }
      }
    }
  }
  function hPoly(b, pts, fn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        const px = x + 0.5, py = y + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (col) hset(b, x, y, col, grp);
        }
      }
    }
  }
  function hLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      hDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function hCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 32) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      hLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  function hStar(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r), x0 = Math.round(cx), y0 = Math.round(cy);
    for (let d = -ri; d <= ri; d++) { hset(b, x0 + d, y0, col, grp); hset(b, x0, y0 + d, col, grp); }
    if (ri >= 4) {
      hset(b, x0 - 1, y0 - 1, col, grp); hset(b, x0 + 1, y0 - 1, col, grp);
      hset(b, x0 - 1, y0 + 1, col, grp); hset(b, x0 + 1, y0 + 1, col, grp);
    }
    if (coreCol) hset(b, x0, y0, coreCol, grp);
  }
  // Painterly selective outline (matches tamagoyaki_hi!):
  // Derives dark edge directly from neighboring material hue (darker bottom-right, softer lit top-left!)
  // Fast preallocated 1-pass check (<0.4ms on 164x164!).
  function hOutline(b, skipGrp = 0) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    const cut = (sz * 0.56) | 0;
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      const bot = y > cut;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        const n = (sg[i - 1] && sg[i - 1] !== skipGrp) ? sc[i - 1]
                : (sg[i + 1] && sg[i + 1] !== skipGrp) ? sc[i + 1]
                : (sg[i - sz] && sg[i - sz] !== skipGrp) ? sc[i - sz]
                : (sg[i + sz] && sg[i + sz] !== skipGrp) ? sc[i + sz] : 0;
        if (n) {
          const f = bot ? 0.34 : 0.48;
          bc[i] = rgb((n & 255) * f + 24 * (1 - f), ((n >>> 8) & 255) * f + 14 * (1 - f), ((n >>> 16) & 255) * f + 22 * (1 - f));
          bg[i] = 255;
        }
      }
    }
    // Second subtle 1px darkening exclusively beneath lower silhouettes
    for (let y = cut; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (!bc[i] && sc[i - sz] && !sc[i + sz] && sg[i - sz] !== skipGrp) {
          const n = sc[i - sz];
          bc[i] = rgb((n & 255) * 0.24 + 22 * 0.76, ((n >>> 8) & 255) * 0.20 + 12 * 0.80, ((n >>> 16) & 255) * 0.26 + 20 * 0.74);
          bg[i] = 255;
        }
      }
    }
  }
  // Subtle internal shadow crease between overlapping groups
  function hCrease(b, gA, gB, amt = 0.55) {
    const sz = b.sz;
    const sg = b.sg, bc = b.c;
    sg.set(b.g);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          const n = bc[i];
          bc[i] = rgb((n & 255) * amt, ((n >>> 8) & 255) * amt, ((n >>> 16) & 255) * amt);
        }
      }
    }
  }

  const b = mkH(sz);
  const K = hex("#2c1926");

  const WOOD = mkRamp(["#381e10","#6e4022","#b3743b","#e6b06c","#fff0bd"]);
  const M_B  = mkRamp(["#0f3370","#2670d4","#75c4ff","#ffffff"]);
  const M_R  = mkRamp(["#5e1217","#cc2a2e","#ff8f80","#ffffff"]);
  const M_G  = mkRamp(["#114222","#389e4c","#94eb8d","#ffffff"]);
  const M_Y  = mkRamp(["#7a4c0a","#e0a324","#ffe666","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, p = t < 20 ? t / 20 : 1;
    const hx = 55 + p * 55, hy = 89 - Math.sin(p * Math.PI) * 41;
    hEllipse(b, 82, 105, 59, 34, WOOD[0], 1);
    hEllipse(b, 82, 96, 59, 33, (u, v, x, y) => sampleR(WOOD, light3D(u * 0.6, v * 0.6) + (snoise(x * 0.08, y * 0.35) - 0.5) * 0.14, x, y), 1);
    for (const [x, y] of [[55,89],[82,89],[109,89],[82,73],[82,105],[62,105],[102,105],[62,73],[102,73]]) hEllipse(b, x, y, 9, 5.5, WOOD[0], 1);
    for (const [mx, my, rm] of [[82,89,M_R],[82,73,M_G],[82,105,M_Y],[62,105,M_G],[102,105,M_R],[62,73,M_Y],[102,73,M_R]]) {
      hDisc(b, mx, my - 4.5, 10, (u, v, x, y) => sampleR(rm, light3D(u, v), x, y), 2);
      hDisc(b, mx - 3, my - 8, 2.2, hex("#ffffff"), 2);
    }
    hDisc(b, hx, hy - 4.5, 11, (u, v, x, y) => sampleR(M_B, light3D(u, v), x, y), 3);
    hDisc(b, hx - 3.2, hy - 8, 2.4, hex("#ffffff"), 3);
    if (t >= 19 && t < 28) hStar(b, 109, 68, 6, M_B[6], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_marble_solitaire_hi;
},
function(){
const vintage_ink_blotter_hi = (() => {
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, bl) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : (r | 0);
    const cg = g < 0 ? 0 : g > 255 ? 255 : (g | 0);
    const cb = bl < 0 ? 0 : bl > 255 ? 255 : (bl | 0);
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  // Build a silky 10-step hue-shifted painterly ramp from dark shadow -> mid -> warm highlight!
  function mkRamp(stops) {
    const out = new Uint32Array(10);
    const parsed = stops.map(hex);
    for (let i = 0; i < 10; i++) {
      const t = (i / 9) * (parsed.length - 1);
      const a = Math.min(parsed.length - 2, Math.floor(t));
      const f = t - a;
      const c0 = parsed[a], c1 = parsed[a + 1];
      out[i] = rgb(
        (c0 & 255) + ((c1 & 255) - (c0 & 255)) * f,
        ((c0 >>> 8) & 255) + (((c1 >>> 8) & 255) - ((c0 >>> 8) & 255)) * f,
        ((c0 >>> 16) & 255) + (((c1 >>> 16) & 255) - ((c0 >>> 16) & 255)) * f
      );
    }
    return out;
  }
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Sample painterly ramp with Bayer dithering + optional subtle bounce rim!
  function sampleR(ramp, val, x, y, dAmt = 0.45) {
    const d = (BAYER[y & 3][x & 3] / 16 - 0.5) * dAmt;
    const i = Math.round(clamp(val, 0, 1) * 9 + d);
    return ramp[i < 0 ? 0 : i > 9 ? 9 : i];
  }
  // Smooth volumetric lighting for spherical/rounded forms with upper-left key + subtle bottom rim bounce
  function light3D(u, v) {
    const r2 = u * u + v * v;
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
    const key = -0.45 * u - 0.58 * v + 0.68 * nz;
    const rim = (r2 > 0.62 && v > 0.15) ? (r2 - 0.62) * 0.42 : 0; // warm subtle bounce rim!
    const spec = Math.pow(Math.max(0, -0.4 * u - 0.52 * v + 0.75 * nz), 10) * 0.25;
    return clamp(0.18 + key * 0.68 + rim + spec, 0, 1);
  }

  function mkH(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrH(b) { b.c.fill(0); b.g.fill(0); }
  function hset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp;
  }
  function hEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const col = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (col) hset(b, x, y, col, grp);
        }
      }
    }
  }
  function hDisc(b, cx, cy, r, fn, grp = 1) { hEllipse(b, cx, cy, r, r, fn, grp); }
  function hRRect(b, x, y, w, h, r, fn, grp = 1) {
    const x0 = Math.floor(x), x1 = Math.ceil(x + w);
    const y0 = Math.floor(y), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = Math.max(Math.abs(i + 0.5 - cx) - hw, 0);
        const dy = Math.max(Math.abs(j + 0.5 - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (i + 0.5 - x) / Math.max(1, w);
          const v = (j + 0.5 - y) / Math.max(1, h);
          const col = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (col) hset(b, i, j, col, grp);
        }
      }
    }
  }
  function hPoly(b, pts, fn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        const px = x + 0.5, py = y + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (col) hset(b, x, y, col, grp);
        }
      }
    }
  }
  function hLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      hDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function hCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 32) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      hLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  function hStar(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r), x0 = Math.round(cx), y0 = Math.round(cy);
    for (let d = -ri; d <= ri; d++) { hset(b, x0 + d, y0, col, grp); hset(b, x0, y0 + d, col, grp); }
    if (ri >= 4) {
      hset(b, x0 - 1, y0 - 1, col, grp); hset(b, x0 + 1, y0 - 1, col, grp);
      hset(b, x0 - 1, y0 + 1, col, grp); hset(b, x0 + 1, y0 + 1, col, grp);
    }
    if (coreCol) hset(b, x0, y0, coreCol, grp);
  }
  // Painterly selective outline (matches tamagoyaki_hi!):
  // Derives dark edge directly from neighboring material hue (darker bottom-right, softer lit top-left!)
  // Fast preallocated 1-pass check (<0.4ms on 164x164!).
  function hOutline(b, skipGrp = 0) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    const cut = (sz * 0.56) | 0;
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      const bot = y > cut;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        const n = (sg[i - 1] && sg[i - 1] !== skipGrp) ? sc[i - 1]
                : (sg[i + 1] && sg[i + 1] !== skipGrp) ? sc[i + 1]
                : (sg[i - sz] && sg[i - sz] !== skipGrp) ? sc[i - sz]
                : (sg[i + sz] && sg[i + sz] !== skipGrp) ? sc[i + sz] : 0;
        if (n) {
          const f = bot ? 0.34 : 0.48;
          bc[i] = rgb((n & 255) * f + 24 * (1 - f), ((n >>> 8) & 255) * f + 14 * (1 - f), ((n >>> 16) & 255) * f + 22 * (1 - f));
          bg[i] = 255;
        }
      }
    }
    // Second subtle 1px darkening exclusively beneath lower silhouettes
    for (let y = cut; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (!bc[i] && sc[i - sz] && !sc[i + sz] && sg[i - sz] !== skipGrp) {
          const n = sc[i - sz];
          bc[i] = rgb((n & 255) * 0.24 + 22 * 0.76, ((n >>> 8) & 255) * 0.20 + 12 * 0.80, ((n >>> 16) & 255) * 0.26 + 20 * 0.74);
          bg[i] = 255;
        }
      }
    }
  }
  // Subtle internal shadow crease between overlapping groups
  function hCrease(b, gA, gB, amt = 0.55) {
    const sz = b.sz;
    const sg = b.sg, bc = b.c;
    sg.set(b.g);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          const n = bc[i];
          bc[i] = rgb((n & 255) * amt, ((n >>> 8) & 255) * amt, ((n >>> 16) & 255) * amt);
        }
      }
    }
  }

  const b = mkH(sz);
  const K = hex("#2c1926");

  const WOOD  = mkRamp(["#30180d","#5e341b","#9e5e32","#d49257","#f0c78c"]);
  const PAPER = mkRamp(["#b0a691","#e3dcc9","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, tilt = Math.sin(t / 36 * Math.PI * 2) * 0.24;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rot = (lx, ly) => [82 + lx * ca - ly * sa, 109 + lx * sa + ly * ca];
    for (let lx = -50; lx <= 50; lx++) {
      const yB = -Math.pow(lx / 50, 2) * 23 + 2;
      for (let ly = Math.round(yB - 12); ly <= Math.round(yB); ly++) {
        const p = rot(lx, ly), sm = Math.hypot(lx + 9, ly + 2) < 13 || Math.hypot(lx - 20, ly + 4) < 7.5;
        hset(b, p[0], p[1], sm ? hex("#26386e") : sampleR(PAPER, ly > yB - 4 ? 0.96 : 0.65, p[0], p[1]), 1);
      }
    }
    for (let lx = -52; lx <= 52; lx++) {
      const arch = -23 - (1 - Math.pow(lx / 52, 2)) * 21, base = -Math.pow(lx / 52, 2) * 23 - 7;
      for (let ly = Math.round(arch); ly <= Math.round(base); ly++) {
        const p = rot(lx, ly);
        hset(b, p[0], p[1], sampleR(WOOD, (ly < arch + 6 ? 0.85 : 0.45) + (snoise(p[0] * 0.08, p[1] * 0.3) - 0.5) * 0.14, p[0], p[1]), 2);
      }
    }
    const h0 = rot(0, -41), h1 = rot(0, -66);
    hLine(b, h0[0], h0[1], h1[0], h1[1], 6.4, hex("#b07824"), 3);
    hDisc(b, h1[0], h1[1], 14.8, (u, v, x, y) => sampleR(WOOD, light3D(u, v), x, y), 3);

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return vintage_ink_blotter_hi;
},
function(){
const sliding_wood_tea_tray_hi = (() => {
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, bl) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : (r | 0);
    const cg = g < 0 ? 0 : g > 255 ? 255 : (g | 0);
    const cb = bl < 0 ? 0 : bl > 255 ? 255 : (bl | 0);
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  // Build a silky 10-step hue-shifted painterly ramp from dark shadow -> mid -> warm highlight!
  function mkRamp(stops) {
    const out = new Uint32Array(10);
    const parsed = stops.map(hex);
    for (let i = 0; i < 10; i++) {
      const t = (i / 9) * (parsed.length - 1);
      const a = Math.min(parsed.length - 2, Math.floor(t));
      const f = t - a;
      const c0 = parsed[a], c1 = parsed[a + 1];
      out[i] = rgb(
        (c0 & 255) + ((c1 & 255) - (c0 & 255)) * f,
        ((c0 >>> 8) & 255) + (((c1 >>> 8) & 255) - ((c0 >>> 8) & 255)) * f,
        ((c0 >>> 16) & 255) + (((c1 >>> 16) & 255) - ((c0 >>> 16) & 255)) * f
      );
    }
    return out;
  }
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Sample painterly ramp with Bayer dithering + optional subtle bounce rim!
  function sampleR(ramp, val, x, y, dAmt = 0.45) {
    const d = (BAYER[y & 3][x & 3] / 16 - 0.5) * dAmt;
    const i = Math.round(clamp(val, 0, 1) * 9 + d);
    return ramp[i < 0 ? 0 : i > 9 ? 9 : i];
  }
  // Smooth volumetric lighting for spherical/rounded forms with upper-left key + subtle bottom rim bounce
  function light3D(u, v) {
    const r2 = u * u + v * v;
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
    const key = -0.45 * u - 0.58 * v + 0.68 * nz;
    const rim = (r2 > 0.62 && v > 0.15) ? (r2 - 0.62) * 0.42 : 0; // warm subtle bounce rim!
    const spec = Math.pow(Math.max(0, -0.4 * u - 0.52 * v + 0.75 * nz), 10) * 0.25;
    return clamp(0.18 + key * 0.68 + rim + spec, 0, 1);
  }

  function mkH(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrH(b) { b.c.fill(0); b.g.fill(0); }
  function hset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp;
  }
  function hEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const col = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (col) hset(b, x, y, col, grp);
        }
      }
    }
  }
  function hDisc(b, cx, cy, r, fn, grp = 1) { hEllipse(b, cx, cy, r, r, fn, grp); }
  function hRRect(b, x, y, w, h, r, fn, grp = 1) {
    const x0 = Math.floor(x), x1 = Math.ceil(x + w);
    const y0 = Math.floor(y), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = Math.max(Math.abs(i + 0.5 - cx) - hw, 0);
        const dy = Math.max(Math.abs(j + 0.5 - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (i + 0.5 - x) / Math.max(1, w);
          const v = (j + 0.5 - y) / Math.max(1, h);
          const col = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (col) hset(b, i, j, col, grp);
        }
      }
    }
  }
  function hPoly(b, pts, fn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        const px = x + 0.5, py = y + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (col) hset(b, x, y, col, grp);
        }
      }
    }
  }
  function hLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      hDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function hCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 32) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      hLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  function hStar(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r), x0 = Math.round(cx), y0 = Math.round(cy);
    for (let d = -ri; d <= ri; d++) { hset(b, x0 + d, y0, col, grp); hset(b, x0, y0 + d, col, grp); }
    if (ri >= 4) {
      hset(b, x0 - 1, y0 - 1, col, grp); hset(b, x0 + 1, y0 - 1, col, grp);
      hset(b, x0 - 1, y0 + 1, col, grp); hset(b, x0 + 1, y0 + 1, col, grp);
    }
    if (coreCol) hset(b, x0, y0, coreCol, grp);
  }
  // Painterly selective outline (matches tamagoyaki_hi!):
  // Derives dark edge directly from neighboring material hue (darker bottom-right, softer lit top-left!)
  // Fast preallocated 1-pass check (<0.4ms on 164x164!).
  function hOutline(b, skipGrp = 0) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    const cut = (sz * 0.56) | 0;
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      const bot = y > cut;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        const n = (sg[i - 1] && sg[i - 1] !== skipGrp) ? sc[i - 1]
                : (sg[i + 1] && sg[i + 1] !== skipGrp) ? sc[i + 1]
                : (sg[i - sz] && sg[i - sz] !== skipGrp) ? sc[i - sz]
                : (sg[i + sz] && sg[i + sz] !== skipGrp) ? sc[i + sz] : 0;
        if (n) {
          const f = bot ? 0.34 : 0.48;
          bc[i] = rgb((n & 255) * f + 24 * (1 - f), ((n >>> 8) & 255) * f + 14 * (1 - f), ((n >>> 16) & 255) * f + 22 * (1 - f));
          bg[i] = 255;
        }
      }
    }
    // Second subtle 1px darkening exclusively beneath lower silhouettes
    for (let y = cut; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (!bc[i] && sc[i - sz] && !sc[i + sz] && sg[i - sz] !== skipGrp) {
          const n = sc[i - sz];
          bc[i] = rgb((n & 255) * 0.24 + 22 * 0.76, ((n >>> 8) & 255) * 0.20 + 12 * 0.80, ((n >>> 16) & 255) * 0.26 + 20 * 0.74);
          bg[i] = 255;
        }
      }
    }
  }
  // Subtle internal shadow crease between overlapping groups
  function hCrease(b, gA, gB, amt = 0.55) {
    const sz = b.sz;
    const sg = b.sg, bc = b.c;
    sg.set(b.g);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          const n = bc[i];
          bc[i] = rgb((n & 255) * amt, ((n >>> 8) & 255) * amt, ((n >>> 16) & 255) * amt);
        }
      }
    }
  }

  const b = mkH(sz);
  const K = hex("#2c1926");

  const WOOD = mkRamp(["#1f0e08","#3d1e12","#6e3a20","#a86235","#e0a365"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48, ph = t / 48 * Math.PI * 2;
    const tilt = Math.round(Math.sin(ph) * 3), sh = 32 + (t / 48) * 100;
    hPoly(b, [[23,82+tilt],[109,82+tilt],[109,112+tilt],[23,112+tilt]], (_u, v, x, y) => sampleR(WOOD, 0.48 - v * 0.25, x, y), 1);
    hPoly(b, [[109,82+tilt],[141,50+tilt],[141,80+tilt],[109,112+tilt]], WOOD[1], 1);
    hPoly(b, [[23,82+tilt],[55,50+tilt],[141,50+tilt],[109,82+tilt]], (_u, _v, x, y) => {
      if (Math.abs(x - sh + (y - 68) * 0.4) < 6) return WOOD[9];
      return ((Math.round(x) % 16 < 2) || (Math.round(y) % 12 < 2)) ? WOOD[7] : sampleR(WOOD, 0.45 + (snoise(x * 0.1, y * 0.35) - 0.5) * 0.12, x, y);
    }, 2);
    hRRect(b, 46, 93 + tilt, 41, 7, 0, hex("#1a0c08"), 1);
    if (t % 24 < 6) hStar(b, 80, 66 + tilt, 5, hex("#ffdc8a"), hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return sliding_wood_tea_tray_hi;
},
function(){
const bimetallic_strip_coil_hi = (() => {
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, bl) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : (r | 0);
    const cg = g < 0 ? 0 : g > 255 ? 255 : (g | 0);
    const cb = bl < 0 ? 0 : bl > 255 ? 255 : (bl | 0);
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  // Build a silky 10-step hue-shifted painterly ramp from dark shadow -> mid -> warm highlight!
  function mkRamp(stops) {
    const out = new Uint32Array(10);
    const parsed = stops.map(hex);
    for (let i = 0; i < 10; i++) {
      const t = (i / 9) * (parsed.length - 1);
      const a = Math.min(parsed.length - 2, Math.floor(t));
      const f = t - a;
      const c0 = parsed[a], c1 = parsed[a + 1];
      out[i] = rgb(
        (c0 & 255) + ((c1 & 255) - (c0 & 255)) * f,
        ((c0 >>> 8) & 255) + (((c1 >>> 8) & 255) - ((c0 >>> 8) & 255)) * f,
        ((c0 >>> 16) & 255) + (((c1 >>> 16) & 255) - ((c0 >>> 16) & 255)) * f
      );
    }
    return out;
  }
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Sample painterly ramp with Bayer dithering + optional subtle bounce rim!
  function sampleR(ramp, val, x, y, dAmt = 0.45) {
    const d = (BAYER[y & 3][x & 3] / 16 - 0.5) * dAmt;
    const i = Math.round(clamp(val, 0, 1) * 9 + d);
    return ramp[i < 0 ? 0 : i > 9 ? 9 : i];
  }
  // Smooth volumetric lighting for spherical/rounded forms with upper-left key + subtle bottom rim bounce
  function light3D(u, v) {
    const r2 = u * u + v * v;
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
    const key = -0.45 * u - 0.58 * v + 0.68 * nz;
    const rim = (r2 > 0.62 && v > 0.15) ? (r2 - 0.62) * 0.42 : 0; // warm subtle bounce rim!
    const spec = Math.pow(Math.max(0, -0.4 * u - 0.52 * v + 0.75 * nz), 10) * 0.25;
    return clamp(0.18 + key * 0.68 + rim + spec, 0, 1);
  }

  function mkH(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrH(b) { b.c.fill(0); b.g.fill(0); }
  function hset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp;
  }
  function hEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const col = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (col) hset(b, x, y, col, grp);
        }
      }
    }
  }
  function hDisc(b, cx, cy, r, fn, grp = 1) { hEllipse(b, cx, cy, r, r, fn, grp); }
  function hRRect(b, x, y, w, h, r, fn, grp = 1) {
    const x0 = Math.floor(x), x1 = Math.ceil(x + w);
    const y0 = Math.floor(y), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = Math.max(Math.abs(i + 0.5 - cx) - hw, 0);
        const dy = Math.max(Math.abs(j + 0.5 - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (i + 0.5 - x) / Math.max(1, w);
          const v = (j + 0.5 - y) / Math.max(1, h);
          const col = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (col) hset(b, i, j, col, grp);
        }
      }
    }
  }
  function hPoly(b, pts, fn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        const px = x + 0.5, py = y + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (col) hset(b, x, y, col, grp);
        }
      }
    }
  }
  function hLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      hDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function hCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 32) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      hLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  function hStar(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r), x0 = Math.round(cx), y0 = Math.round(cy);
    for (let d = -ri; d <= ri; d++) { hset(b, x0 + d, y0, col, grp); hset(b, x0, y0 + d, col, grp); }
    if (ri >= 4) {
      hset(b, x0 - 1, y0 - 1, col, grp); hset(b, x0 + 1, y0 - 1, col, grp);
      hset(b, x0 - 1, y0 + 1, col, grp); hset(b, x0 + 1, y0 + 1, col, grp);
    }
    if (coreCol) hset(b, x0, y0, coreCol, grp);
  }
  // Painterly selective outline (matches tamagoyaki_hi!):
  // Derives dark edge directly from neighboring material hue (darker bottom-right, softer lit top-left!)
  // Fast preallocated 1-pass check (<0.4ms on 164x164!).
  function hOutline(b, skipGrp = 0) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    const cut = (sz * 0.56) | 0;
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      const bot = y > cut;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        const n = (sg[i - 1] && sg[i - 1] !== skipGrp) ? sc[i - 1]
                : (sg[i + 1] && sg[i + 1] !== skipGrp) ? sc[i + 1]
                : (sg[i - sz] && sg[i - sz] !== skipGrp) ? sc[i - sz]
                : (sg[i + sz] && sg[i + sz] !== skipGrp) ? sc[i + sz] : 0;
        if (n) {
          const f = bot ? 0.34 : 0.48;
          bc[i] = rgb((n & 255) * f + 24 * (1 - f), ((n >>> 8) & 255) * f + 14 * (1 - f), ((n >>> 16) & 255) * f + 22 * (1 - f));
          bg[i] = 255;
        }
      }
    }
    // Second subtle 1px darkening exclusively beneath lower silhouettes
    for (let y = cut; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (!bc[i] && sc[i - sz] && !sc[i + sz] && sg[i - sz] !== skipGrp) {
          const n = sc[i - sz];
          bc[i] = rgb((n & 255) * 0.24 + 22 * 0.76, ((n >>> 8) & 255) * 0.20 + 12 * 0.80, ((n >>> 16) & 255) * 0.26 + 20 * 0.74);
          bg[i] = 255;
        }
      }
    }
  }
  // Subtle internal shadow crease between overlapping groups
  function hCrease(b, gA, gB, amt = 0.55) {
    const sz = b.sz;
    const sg = b.sg, bc = b.c;
    sg.set(b.g);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          const n = bc[i];
          bc[i] = rgb((n & 255) * amt, ((n >>> 8) & 255) * amt, ((n >>> 16) & 255) * amt);
        }
      }
    }
  }

  const b = mkH(sz);
  const K = hex("#2c1926");

  const SILVER = mkRamp(["#384257","#73859e","#c2d2e8","#ffffff"]);
  const COPPER = mkRamp(["#59210d","#a64a1c","#e68845","#ffd1a3"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48, heat = 0.5 + 0.5 * Math.sin(t / 48 * Math.PI * 2);
    hDisc(b, 82, 82, 56, (u, v, x, y) => sampleR(SILVER, light3D(u, v), x, y), 1);
    hDisc(b, 82, 82, 49, hex("#eef5fc"), 1);
    const turns = 2.6 + heat * 0.45;
    for (let k = 0; k <= 240; k++) {
      const v = k / 240, a = v * Math.PI * 2 * turns, r = 6.5 + v * (36 - heat * 5);
      hDisc(b, 82 + Math.cos(a) * (r + 3.0), 82 + Math.sin(a) * (r + 3.0), 3.4, COPPER[6], 2);
      hDisc(b, 82 + Math.cos(a) * (r - 3.0), 82 + Math.sin(a) * (r - 3.0), 3.4, SILVER[6], 2);
    }
    const ta = turns * Math.PI * 2;
    hLine(b, 82, 82, 82 + Math.cos(ta) * 43, 82 + Math.sin(ta) * 43, 2.6, hex("#db3232"), 3);
    hDisc(b, 82, 82, 7.5, (u, v, x, y) => sampleR(COPPER, light3D(u, v), x, y), 3);

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return bimetallic_strip_coil_hi;
},
function(){
const pocket_metronome_clip_hi = (() => {
  const sz = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rgb(r, g, bl) {
    const cr = r < 0 ? 0 : r > 255 ? 255 : (r | 0);
    const cg = g < 0 ? 0 : g > 255 ? 255 : (g | 0);
    const cb = bl < 0 ? 0 : bl > 255 ? 255 : (bl | 0);
    return (0xff000000 | (cb << 16) | (cg << 8) | cr) >>> 0;
  }
  // Build a silky 10-step hue-shifted painterly ramp from dark shadow -> mid -> warm highlight!
  function mkRamp(stops) {
    const out = new Uint32Array(10);
    const parsed = stops.map(hex);
    for (let i = 0; i < 10; i++) {
      const t = (i / 9) * (parsed.length - 1);
      const a = Math.min(parsed.length - 2, Math.floor(t));
      const f = t - a;
      const c0 = parsed[a], c1 = parsed[a + 1];
      out[i] = rgb(
        (c0 & 255) + ((c1 & 255) - (c0 & 255)) * f,
        ((c0 >>> 8) & 255) + (((c1 >>> 8) & 255) - ((c0 >>> 8) & 255)) * f,
        ((c0 >>> 16) & 255) + (((c1 >>> 16) & 255) - ((c0 >>> 16) & 255)) * f
      );
    }
    return out;
  }
  const BAYER = [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5]
  ];
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // Sample painterly ramp with Bayer dithering + optional subtle bounce rim!
  function sampleR(ramp, val, x, y, dAmt = 0.45) {
    const d = (BAYER[y & 3][x & 3] / 16 - 0.5) * dAmt;
    const i = Math.round(clamp(val, 0, 1) * 9 + d);
    return ramp[i < 0 ? 0 : i > 9 ? 9 : i];
  }
  // Smooth volumetric lighting for spherical/rounded forms with upper-left key + subtle bottom rim bounce
  function light3D(u, v) {
    const r2 = u * u + v * v;
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, r2)));
    const key = -0.45 * u - 0.58 * v + 0.68 * nz;
    const rim = (r2 > 0.62 && v > 0.15) ? (r2 - 0.62) * 0.42 : 0; // warm subtle bounce rim!
    const spec = Math.pow(Math.max(0, -0.4 * u - 0.52 * v + 0.75 * nz), 10) * 0.25;
    return clamp(0.18 + key * 0.68 + rim + spec, 0, 1);
  }

  function mkH(sz) {
    return {
      sz,
      c: new Uint32Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sc: new Uint32Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrH(b) { b.c.fill(0); b.g.fill(0); }
  function hset(b, x, y, col, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.c[i] = col; b.g[i] = grp;
  }
  function hEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const col = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (col) hset(b, x, y, col, grp);
        }
      }
    }
  }
  function hDisc(b, cx, cy, r, fn, grp = 1) { hEllipse(b, cx, cy, r, r, fn, grp); }
  function hRRect(b, x, y, w, h, r, fn, grp = 1) {
    const x0 = Math.floor(x), x1 = Math.ceil(x + w);
    const y0 = Math.floor(y), y1 = Math.ceil(y + h);
    const cx = x + w * 0.5, cy = y + h * 0.5;
    const hw = Math.max(0.1, w * 0.5 - r), hh = Math.max(0.1, h * 0.5 - r);
    for (let j = y0; j <= y1; j++) {
      for (let i = x0; i <= x1; i++) {
        const dx = Math.max(Math.abs(i + 0.5 - cx) - hw, 0);
        const dy = Math.max(Math.abs(j + 0.5 - cy) - hh, 0);
        const d = Math.hypot(dx, dy);
        if (d <= r) {
          const u = (i + 0.5 - x) / Math.max(1, w);
          const v = (j + 0.5 - y) / Math.max(1, h);
          const col = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (col) hset(b, i, j, col, grp);
        }
      }
    }
  }
  function hPoly(b, pts, fn, grp = 1) {
    let minX = 999, maxX = -999, minY = 999, maxY = -999;
    for (const p of pts) {
      if (p[0] < minX) minX = p[0]; if (p[0] > maxX) maxX = p[0];
      if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1];
    }
    const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      for (let x = Math.floor(minX); x <= Math.ceil(maxX); x++) {
        const px = x + 0.5, py = y + 0.5;
        let ins = false;
        for (let a = 0, c = pts.length - 1; a < pts.length; c = a++) {
          const xi = pts[a][0], yi = pts[a][1], xj = pts[c][0], yj = pts[c][1];
          if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) ins = !ins;
        }
        if (ins) {
          const col = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (col) hset(b, x, y, col, grp);
        }
      }
    }
  }
  function hLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      hDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function hCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 32) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      hLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  function hStar(b, cx, cy, r, col, coreCol, grp = 9) {
    const ri = Math.round(r), x0 = Math.round(cx), y0 = Math.round(cy);
    for (let d = -ri; d <= ri; d++) { hset(b, x0 + d, y0, col, grp); hset(b, x0, y0 + d, col, grp); }
    if (ri >= 4) {
      hset(b, x0 - 1, y0 - 1, col, grp); hset(b, x0 + 1, y0 - 1, col, grp);
      hset(b, x0 - 1, y0 + 1, col, grp); hset(b, x0 + 1, y0 + 1, col, grp);
    }
    if (coreCol) hset(b, x0, y0, coreCol, grp);
  }
  // Painterly selective outline (matches tamagoyaki_hi!):
  // Derives dark edge directly from neighboring material hue (darker bottom-right, softer lit top-left!)
  // Fast preallocated 1-pass check (<0.4ms on 164x164!).
  function hOutline(b, skipGrp = 0) {
    const sz = b.sz;
    const sc = b.sc, sg = b.sg, bc = b.c, bg = b.g;
    sc.set(bc); sg.set(bg);
    const cut = (sz * 0.56) | 0;
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      const bot = y > cut;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sc[i]) continue;
        const n = (sg[i - 1] && sg[i - 1] !== skipGrp) ? sc[i - 1]
                : (sg[i + 1] && sg[i + 1] !== skipGrp) ? sc[i + 1]
                : (sg[i - sz] && sg[i - sz] !== skipGrp) ? sc[i - sz]
                : (sg[i + sz] && sg[i + sz] !== skipGrp) ? sc[i + sz] : 0;
        if (n) {
          const f = bot ? 0.34 : 0.48;
          bc[i] = rgb((n & 255) * f + 24 * (1 - f), ((n >>> 8) & 255) * f + 14 * (1 - f), ((n >>> 16) & 255) * f + 22 * (1 - f));
          bg[i] = 255;
        }
      }
    }
    // Second subtle 1px darkening exclusively beneath lower silhouettes
    for (let y = cut; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (!bc[i] && sc[i - sz] && !sc[i + sz] && sg[i - sz] !== skipGrp) {
          const n = sc[i - sz];
          bc[i] = rgb((n & 255) * 0.24 + 22 * 0.76, ((n >>> 8) & 255) * 0.20 + 12 * 0.80, ((n >>> 16) & 255) * 0.26 + 20 * 0.74);
          bg[i] = 255;
        }
      }
    }
  }
  // Subtle internal shadow crease between overlapping groups
  function hCrease(b, gA, gB, amt = 0.55) {
    const sz = b.sz;
    const sg = b.sg, bc = b.c;
    sg.set(b.g);
    for (let y = 2; y < sz - 2; y++) {
      let i = y * sz + 2;
      for (let x = 2; x < sz - 2; x++, i++) {
        if (sg[i] !== gA) continue;
        if (sg[i - 1] === gB || sg[i + 1] === gB || sg[i - sz] === gB || sg[i + sz] === gB) {
          const n = bc[i];
          bc[i] = rgb((n & 255) * amt, ((n >>> 8) & 255) * amt, ((n >>> 16) & 255) * amt);
        }
      }
    }
  }

  const b = mkH(sz);
  const K = hex("#2c1926");

  const CASE = mkRamp(["#151621","#2c3045","#525978","#8e99b8"]);
  const BLUE = mkRamp(["#1c82bd","#5ee0ff","#e8fbff"]);
  const RED  = mkRamp(["#591c1c","#eb3838","#ffa8a8"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 24, pos = t < 12 ? t / 12 : 1 - (t - 12) / 12;
    const atEnd = (t <= 2 || t >= 22 || (t >= 11 && t <= 13));
    hRRect(b, 59, 21, 46, 28, 7, CASE[4], 1);
    hRRect(b, 36, 40, 91, 98, 16, (u, v, x, y) => sampleR(CASE, light3D(u - 0.5, v - 0.5) + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.08, x, y), 2);
    hRRect(b, 48, 53, 68, 38, 7, hex("#122436"), 2);
    hRRect(b, 55 + Math.round(pos * 50), 57, 6.5, 29, 0, BLUE[6], 2);
    hRRect(b, 57 + Math.round(pos * 50), 57, 2.2, 29, 0, hex("#ffffff"), 2);
    hDisc(b, 59, 111, 7.2, CASE[8], 2); hDisc(b, 82, 111, 8.6, CASE[1], 2); hDisc(b, 105, 111, 7.2, CASE[8], 2);
    hDisc(b, 82, 128, 5.0, atEnd ? RED[7] : RED[0], 2);
    if (atEnd) hStar(b, 82, 29, 6, RED[5], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return pocket_metronome_clip_hi;
},
function(){
const harbor_tide_gauge_hi = (() => {
  // 港の白黒目盛りの潮位柱　12fps・48コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 48;
  const WHITE = R("1c2033 5d6785 8e98ad b7bfca d9ddd9 efeee4 fffcef");
  const NAVY = R("10111f 1b2038 252d49 34405f 4a5878 66769a 8c9bbb");
  const BRONZE = R("2a1a1c 58301f 7e4a26 a66a30 c99243 e6bd66 fbe39a");
  const RED = R("3d0d1c 7d1526 b0222c da3a31 f4603f ff9066 ffc9a0");
  const STONE = R("1e1c2a 3b3a4a 54545f 6f706f 8b8c83 a9a997 c6c4ab");
  const MOSS = R("10261f 1f4a2e 33692f 528a35 7aab43 a9cc5c");
  const SEA = R("0c1a3c 122a58 184278 1f5e99 2b7eb8 3f9fd0 6cc4e4 a7e4f2 e8fcff");
  const base = layer(() => {
    cyl(70, 126, 140, 27, STONE, { ry: 8, top: 8, tex: (x, y, v) => v + (noise(x / 4, y / 3) - 0.5) * 0.45 - (y === 133 || (y > 133 && (x + 4) % 13 === 0) ? 0.3 : 0) });
    cyl(70, 34, 128, 16, WHITE, {
      ry: 5,
      col: (x, y, v, u) => {
        const k = y - 34 - Math.round((1 - u * u) * 3), band = Math.floor(k / 14) & 1;
        const m = ((k % 14) + 14) % 14;
        let ramp = band ? NAVY : WHITE;
        const long = m === 0 || m === 7;
        if (u > -0.72 && u < (long ? 0.12 : -0.32) && (long || m % 3 === 1)) ramp = band ? WHITE : NAVY;
        if (noise(x / 2.5, y / 9) > 0.78) v -= 0.14;
        return tone(ramp, v, x, y);
      }
    });
    for (const y of [34, 118]) cyl(70, y, y + 5, 18, BRONZE, { ry: 5 });
    for (let x = 56; x <= 84; x += 7) { px(x, 39 + (x > 60 && x < 80 ? 4 : 2), BRONZE[6]); px(x, 123 + (x > 60 && x < 80 ? 4 : 2), BRONZE[6]); }
    cyl(70, 26, 33, 19, BRONZE, { ry: 4 });
    poly([[50, 27], [70, 14], [90, 27], [70, 31]], BRONZE, { v: (x, y) => (x < 70 ? 0.78 : 0.36) - ((y + x / 3) % 5 < 1 ? 0.18 : 0) });
    ell(70, 13, 4, 4, BRONZE);
    for (let i = 0; i < 90; i++) {
      const x = 55 + hash(i, 3) * 30, y = 108 + Math.pow(hash(i, 9), 0.6) * 20;
      disc(x, y, hash(i, 5) > 0.7 ? 1 : 0, MOSS[1 + (hash(i, 7) * 4 | 0)]);
    }
    tube([[99, 30], [99, 126]], 2.4, 2.4, BRONZE);
    tube([[84, 36], [99, 31]], 2, 2, BRONZE);
    tube([[84, 120], [99, 126]], 2, 2, BRONZE);
    for (let y = 44; y < 112; y += 10) rect(102, y, 4, 1, NAVY[2]);
  });
  function draw(t, a) {
    const tide = 104 + Math.sin(a) * 9;
    blit(base);
    const fy = Math.round(tide - 10 + Math.sin(a * 3) * 1.5);
    // float indicator riding the rail
    rect(95, fy - 11, 9, 5, NAVY[2]);
    ell(104, fy, 15, 11, RED, { col: (x, y, v) => (Math.abs(y - fy + 1) < 2.5 ? tone(WHITE, v, x, y) : 0) });
    ell(104, fy - 13, 3, 3, RED);
    px(97, fy - 6, WHITE[6]); px(98, fy - 7, WHITE[6]); px(99, fy - 7, WHITE[6]);
    poly([[80, fy], [91, fy - 6], [91, fy + 6]], RED, { v: (x, y) => (y < fy ? 0.8 : 0.45) });
    // waves wrapped round the footing
    for (let x = 16; x <= 148; x++) {
      const u = (x - 82) / 66, k = Math.sqrt(Math.max(0, 1 - u * u));
      const top = Math.round(tide + 3.4 * Math.sin(x * 0.105 + a * 2) + 1.8 * Math.sin(x * 0.23 - a * 3) + (1 - k) * 12);
      const bot = Math.round(130 + 19 * k);
      for (let y = top; y <= bot; y++) {
        const d = y - top;
        let v = 0.82 - d / 52 - u * 0.12;
        const c = Math.sin(x * 0.19 + Math.sin(y * 0.31 + a) * 2 + a) + Math.sin(y * 0.55 - x * 0.07);
        if (d > 4 && c > 1.55) v += 0.26;
        px(x, y, tone(SEA, v, x, y));
      }
      px(x, top, SEA[9 - 1]); px(x, top + 1, Math.sin(x * 0.31 + a * 2) > 0.2 ? SEA[8] : SEA[7]);
      px(x, top - 1, SEA[2]); px(x, bot + 1, SEA[0]);
    }
    for (let i = 0; i < 7; i++) {
      const k = (t / 24 + i / 7) % 1, side = i & 1 ? 1 : -1;
      const x = 70 + side * (20 + k * 24 + i), y = tide - Math.sin(k * Math.PI) * (13 + i) + 1;
      disc(x, y, k < 0.5 ? 1.5 : 1, SEA[7]); px(x, y - 1, SEA[8]);
    }
    spark(126, tide + 12, (t % 24 < 8 ? 4 - Math.abs((t % 24) - 4) : 0), SEA[8], SEA[7]);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return harbor_tide_gauge_hi;
},
function(){
const moonlit_windy_meadow_hi = (() => {
  // 月夜にそよぐ銀の草原　12fps・48コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 48;
  const SKY = R("0a0b1f 101334 171d48 1f2a5f 2a3b76 3a528c 5570a2");
  const MOON = R("3a4470 8d9ac0 b6c1da d6def0 eef2fb ffffff");
  const HILL = R("0b1228 142446 1b3152 24405e");
  const FAR = R("081426 14343f 1f4a50 306464 4a827a");
  const MID = R("06131c 123439 1f524c 33746a 5a9b8c 8cc4b4");
  const NEAR = R("040c12 0c2428 184240 2f6a60 63a096 a8d8cc e6fff6");
  const GLOW = R("24406a 6fa8c8 bfe8ee ffffff");
  const L = 20, T = 20, Rg = 143, B = 143;
  function inside(x, y) {
    const cx = clamp(x, L + 12, Rg - 12), cy = clamp(y, T + 12, B - 12);
    return (x - cx) * (x - cx) + (y - cy) * (y - cy) <= 150;
  }
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) px(x, y, c);
  }
  const sky = layer(() => {
    for (let y = T; y <= B; y++) for (let x = L; x <= Rg; x++) {
      let v = (y - T) / 100 + (noise(x / 16, y / 7) - 0.5) * 0.25;
      const d = Math.hypot(x - 102, y - 57);
      if (d < 40) v += (40 - d) / 55;
      dot(x, y, tone(SKY, v, x, y));
    }
    for (let y = 30; y <= 86; y++) for (let x = 76; x <= 128; x++) {
      const dx = x - 102, dy = y - 57, d = Math.hypot(dx, dy) / 23;
      if (d > 1) continue;
      let v = 0.86 - Math.max(0, (dx + dy) / 70) - (d > 0.9 ? 0.08 : 0);
      const n = noise(x / 6, y / 5) * 0.7 + noise(x / 3, y / 3) * 0.3;
      if (n > 0.6) v -= 0.3;
      dot(x, y, tone(MOON, v, x, y));
    }
    for (const [cx, cy, r] of [[94, 49, 4], [111, 66, 5], [108, 45, 2.5], [92, 68, 3]]) {
      disc(cx, cy, r, MOON[2]); disc(cx + 1, cy + 1, r - 1, MOON[3]); dot(cx - r + 1, cy - 1, MOON[1]);
    }
    for (let x = L; x <= Rg; x++) {
      const h1 = Math.round(92 + Math.sin(x * 0.045) * 7 + noise(x / 7, 1) * 5);
      for (let y = h1; y <= B; y++) dot(x, y, y === h1 ? HILL[3] : tone(HILL, 0.6 - (y - h1) / 40, x, y));
      const h2 = Math.round(108 + Math.sin(x * 0.06 + 2) * 5 + noise(x / 5, 4) * 4);
      for (let y = h2; y <= B; y++) dot(x, y, y === h2 ? FAR[4] : tone(FAR, 0.55 - (y - h2) / 46 + (noise(x / 2, y / 6) - 0.5) * 0.4, x, y));
    }
  });
  function blades(count, seed, ramp, baseY, hmin, hvar, amp, a, silver) {
    for (let i = 0; i < count; i++) {
      const x0 = L + (i + hash(i, seed)) * (Rg - L) / count;
      const h = hmin + hash(i, seed + 1) * hvar, y0 = baseY + hash(i, seed + 2) * 8;
      const sway = (Math.sin(a - x0 * 0.055 + hash(i, seed + 3) * 0.7) * 0.75 + Math.sin(2 * a - x0 * 0.11) * 0.25) * amp + 3;
      const lean = (hash(i, seed + 4) - 0.5) * 10;
      const steps = Math.ceil(h * 1.3);
      for (let s = 0; s <= steps; s++) {
        const k = s / steps;
        const x = x0 + (lean + sway) * k * k, y = y0 - h * k + Math.abs(sway) * k * k * k * 0.5;
        const v = 0.15 + k * 0.85 + (sway > 6 ? 0.12 : 0);
        const c = silver && k > 0.82 && sway > 5 ? ramp[ramp.length - 1] : tone(ramp, v * 0.9, Math.round(x), Math.round(y));
        dot(x, y, c);
        if (k < 0.55) dot(x + 1, y, ramp[1]);
      }
      if (silver && i % 6 === 2) {
        const tx = x0 + lean + sway, ty = y0 - h + Math.abs(sway) * 0.5;
        for (let s = 0; s < 7; s++) { dot(tx + s * sway * 0.12, ty + s * 1.4, NEAR[6]); dot(tx + s * sway * 0.12 - 2 + (s & 1) * 4, ty + s * 1.4, NEAR[5]); }
      }
    }
  }
  function draw(t, a) {
    blit(sky);
    for (let i = 0; i < 30; i++) {
      const x = L + 4 + hash(i, 11) * 116, y = T + 4 + hash(i, 12) * 56;
      if (Math.hypot(x - 102, y - 57) < 29) continue;
      const s = Math.sin(a * (1 + i % 2) + i * 2.3);
      dot(x, y, s > 0 ? MOON[4] : SKY[6]);
      if (s > 0.86 && i % 3 === 0) { dot(x - 1, y, MOON[1]); dot(x + 1, y, MOON[1]); dot(x, y - 1, MOON[1]); dot(x, y + 1, MOON[1]); }
    }
    for (let x = L; x <= Rg; x++) {
      const y = Math.round(36 + Math.sin(x * 0.05) * 3);
      if (noise((x - t * 124 / P) / 12, 3) > 0.56 && x < 100) { dot(x, y + 8, SKY[5]); dot(x + 1, y + 9, SKY[4]); }
    }
    blades(70, 21, FAR, 118, 12, 12, 5, a, false);
    blades(58, 41, MID, 132, 20, 18, 9, a - 0.5, false);
    blades(46, 61, NEAR, 143, 22, 30, 13, a - 1.0, true);
    for (let i = 0; i < 9; i++) {
      const ph = a + i * 2.1;
      const x = 30 + i * 12.5 + Math.sin(ph) * 7, y = 100 - hash(i, 71) * 30 + Math.sin(ph * 2) * 4 + Math.cos(ph) * 5;
      const g = 0.5 + 0.5 * Math.sin(a * 2 + i * 1.7);
      if (g > 0.35) for (let j = -3; j <= 3; j++) for (let q = -3; q <= 3; q++)
        if (j * j + q * q <= 10 && j * j + q * q > 2 && bay(Math.round(x) + q, Math.round(y) + j) < g * 0.35) dot(x + q, y + j, GLOW[1]);
      disc(Math.round(x), Math.round(y), 1, g > 0.35 ? GLOW[2] : GLOW[1]);
      dot(x, y, GLOW[3]);
    }
    for (let y = T - 2; y <= B + 2; y++) for (let x = L - 2; x <= Rg + 2; x++) {
      if (inside(x, y)) {
        if (!inside(x - 2, y) || !inside(x + 2, y) || !inside(x, y - 2) || !inside(x, y + 2)) px(x, y, x + y < 164 ? MOON[1] : HILL[3]);
      } else if (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1)) px(x, y, SKY[0]);
    }
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moonlit_windy_meadow_hi;
},
function(){
const amber_resin_platform_hi = (() => {
  // 琥珀樹脂の輝く岩足場　12fps・48コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 48;
  const AMBER = R("3a1308 6e2607 9a3f06 c35c06 e37f0a f7a114 ffc22c ffde5c fff2a0 fffbe0");
  const ROCK = R("17131f 2b2533 3f3846 554d58 6e656c 8a8079 a79d8c");
  const MOSS = R("10261f 27512c 43732f 6b9a39 9cc14d cfe277");
  const LEAF = R("3a1a0a 5a2b08 7d4409 9c6210");
  function shard(pts, v, seed) {
    poly(pts, ROCK, { v: (x, y) => v + (noise(x / 5 + seed, y / 4) - 0.5) * 0.4 + (noise(x / 2, y / 2) - 0.5) * 0.18 - (y - 100) / 220 });
  }
  const rock = layer(() => {
    shard([[20, 74], [44, 72], [52, 108], [38, 114], [24, 96]], 0.72, 1);
    shard([[44, 72], [86, 80], [80, 130], [52, 108]], 0.55, 5);
    shard([[86, 80], [122, 74], [112, 116], [80, 130]], 0.36, 9);
    shard([[122, 74], [146, 72], [140, 98], [112, 116]], 0.2, 13);
    shard([[52, 108], [80, 130], [74, 144], [58, 126]], 0.4, 17);
    shard([[80, 130], [112, 116], [96, 138], [74, 144]], 0.2, 21);
    shard([[24, 96], [38, 114], [44, 122], [30, 112]], 0.34, 25);
    for (const c of [[44, 74, 51, 106], [86, 82, 80, 128], [122, 76, 113, 113], [62, 96, 70, 112], [100, 92, 94, 110]]) {
      line(c[0], c[1], c[2], c[3], ROCK[1]);
      line(c[0] + 1, c[1] + 1, c[2] + 1, c[3] - 2, ROCK[5]);
    }
  });
  const dome = layer(() => {
    const under = x => {
      let y = 82 + Math.sin((x - 18) / 130 * Math.PI) * 11 + noise(x / 9, 2) * 6;
      for (const [dx, len, w] of [[36, 13, 4], [58, 24, 5], [89, 16, 4], [112, 27, 5], [132, 10, 4]]) {
        const d = Math.abs(x - dx) / w;
        if (d < 1.6) y += len * Math.exp(-d * d * d);
      }
      return y;
    };
    for (let x = 17; x <= 147; x++) {
      const u = (x - 82) / 65.5, k = Math.sqrt(Math.max(0, 1 - u * u));
      const top = 66 - 40 * Math.pow(k, 0.62) + (noise(x / 11, 8) - 0.5) * 4, bot = under(x) - (1 - k) * 14;
      for (let y = Math.round(top); y <= bot; y++) {
        const surface = 57 - 8 * k;
        let v;
        if (y < surface + 19 * k) v = 0.74 - u * 0.2 - (y - top) / 130 + (noise(x / 13, y / 8) - 0.5) * 0.34;
        else v = 0.48 - u * 0.2 + (noise(x / 8, y / 15) - 0.5) * 0.52 - Math.max(0, y - 88) / 130;
        const lip = surface + 19 * k;
        if (Math.abs(y - lip) < 1.5 && k > 0.3) v += 0.22;
        if (bot - y < 3) v += 0.24;
        if (x - 17 < 4) v += 0.12;
        put(x, y, tone(AMBER, v, x, y));
      }
    }
    seal(AMBER[0]);
    // fern frond and bubbles trapped inside
    const stem = curve([46, 86], [58, 72], [74, 76], 20);
    for (let i = 1; i < stem.length; i++) {
      const [x, y] = stem[i], s = 7 - i * 0.28;
      line(stem[i - 1][0], stem[i - 1][1], x, y, LEAF[1]);
      if (i % 2 === 0) { line(x, y, x + s * 0.4, y - s, LEAF[2]); line(x, y, x + s, y + s * 0.6, LEAF[2]); }
    }
    for (const [x, y, r] of [[104, 80, 4], [118, 62, 3], [96, 92, 2], [38, 70, 2.5], [126, 78, 2]]) {
      disc(x, y, r, AMBER[4]); disc(x + 0.5, y + 0.5, r - 1, AMBER[6]); px(x - 1, y - 1, AMBER[9]);
    }
    for (let i = 0; i < 26; i++) {
      const y = 38 - Math.sin(i / 25 * Math.PI) * 7 + (i > 12 ? 1 : 0);
      if (i % 9 !== 7) rect(36 + i * 1.6, y, 2, i < 14 ? 3 : 2, AMBER[9]);
    }
    ell(31, 49, 3, 5, AMBER, { flat: 1, ink: 0, rot: 0.6 });
    line(130, 50, 139, 62, AMBER[8], 2);
  });
  const tufts = layer(() => {
    for (const [bx, by, n] of [[21, 72, 9], [143, 70, 10], [64, 132, 6]]) {
      for (let i = 0; i < n; i++) ell(bx + (hash(i, bx) - 0.5) * 13, by + (hash(i, by) - 0.5) * 6, 3.4, 2.8, MOSS);
    }
  });
  function draw(t, a) {
    blit(rock);
    blit(dome);
    blit(tufts);
    const motes = [[52, 60], [70, 52], [92, 66], [110, 54], [84, 84], [58, 92], [112, 100], [46, 78], [100, 74], [122, 68], [76, 68]];
    motes.forEach(([x, y], i) => {
      const g = 0.5 + 0.5 * Math.sin(a * 2 - i * 1.9);
      const ox = x + Math.sin(a + i) * 2.2, oy = y + Math.cos(a + i * 2) * 1.8;
      const r = 2 + g * 4;
      for (let j = -6; j <= 6; j++) for (let q = -6; q <= 6; q++) {
        const d = Math.hypot(q, j) / r, X = Math.round(ox) + q, Y = Math.round(oy) + j;
        if (d <= 1 && bay(X, Y) < (1 - d) * (0.4 + g * 0.7)) px(X, Y, d < 0.4 ? AMBER[9] : AMBER[8]);
      }
      disc(ox, oy, g > 0.6 ? 1.5 : 0.8, AMBER[9]);
    });
    const k = t % 48;
    if (k < 12) spark(54, 32, 7 - Math.abs(k - 6), AMBER[9], AMBER[8]);
    if (k >= 24 && k < 36) spark(124, 43, 6 - Math.abs(k - 30), AMBER[9], AMBER[8]);
    const fall = (t % 48) / 48;
    const dy = fall < 0.5 ? 118 : 118 + Math.pow((fall - 0.5) * 2, 2) * 22;
    const rr = fall < 0.5 ? 1 + fall * 5 : 3;
    ell(112, dy, rr * 0.85, rr, AMBER, { flat: 0.7 });
    px(111, dy - 1, AMBER[9]);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return amber_resin_platform_hi;
},
function(){
const pleated_sailor_beret_hi = (() => {
  // リボン付きの白い水兵帽　12fps・36コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 36;
  const CLOTH = R("20264a 6b74a0 929cc0 b6bfd9 d5dcec eceff7 fbfcff ffffff");
  const NAVY = R("0b0d22 131a3c 1c2857 273a75 355095 4a6db4 7496d0");
  const GOLD = R("3d2408 7a4c0e b77d16 e3ac24 ffd445 fff09a");
  const cap = layer(() => {
    cyl(72, 100, 116, t => 40 - t * 1.5, NAVY, {
      ry: 11,
      tex: (x, y, v) => v + ((x + y) % 3 === 0 ? -0.1 : 0),
      col: (x, y, v, u) => {
        const k = y - Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 10);
        return k >= 105 && k <= 108 ? tone(CLOTH, v, x, y) : 0;
      }
    });
    const ax = 70, ay = 36;
    ell(72, 73, 60, 34, CLOTH, {
      rot: -0.06,
      tex: (x, y, v) => {
        const ang = Math.atan2((y - ay) * 1.5, x - ax), d = Math.hypot(x - ax, (y - ay) * 1.4);
        const fold = ((ang / Math.PI * 9) % 1 + 1) % 1;
        let k = 0;
        if (d > 14) k = fold < 0.1 ? -0.3 : fold < 0.22 ? 0.12 : -fold * 0.09 + 0.04;
        if (y > 90) k -= (y - 90) / 40;
        return v + k * Math.min(1, d / 30) + ((x * 3 + y) % 7 === 0 ? -0.05 : 0) + 0.08;
      }
    });
    for (let x = 34; x <= 110; x += 3) {
      const u = (x - 72) / 46;
      px(x, 100 + Math.round((1 - u * u) * 5), CLOTH[2]);
    }
    ell(70, 39, 8, 5, CLOTH);
    px(67, 37, CLOTH[7]); px(68, 37, CLOTH[7]);
    // anchor badge
    disc(61, 117, 9, NAVY[0]);
    disc(61, 117, 8, NAVY[2]);
    line(61, 111, 61, 123, GOLD[4], 2);
    line(58, 114, 65, 114, GOLD[4]);
    for (let i = -5; i <= 5; i++) { const y = 123 - Math.round(i * i / 7); px(61 + i, y, GOLD[3]); px(61 + i, y - 1, GOLD[4]); }
    disc(61, 110, 2, GOLD[4]); px(61, 110, NAVY[0]); px(60, 109, GOLD[5]);
  });
  function ribbon(x0, y0, dx, dy, phase, a, ramp, len) {
    const up = [], down = [];
    const n = 16;
    let last;
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      const x = x0 + dx * k * len + Math.sin(a + phase - k * 3) * 3 * k;
      const y = y0 + dy * k * len + Math.sin(a * 2 + phase - k * 6) * 7 * k;
      const h = 5 + k * 3.5;
      up.push([x + h * 0.55, y - h * 0.8]);
      down.unshift([x - h * 0.55, y + h * 0.8]);
      last = [x, y];
    }
    const notch = [last[0] - dx * 9, last[1] - dy * 9];
    const vAt = (x, y) => {
      const k = clamp(Math.hypot(x - x0, y - y0) / (len * 1.1), 0, 1);
      return 0.5 + Math.cos(a * 2 + phase - k * 6) * 0.34 * Math.min(1, k * 2);
    };
    poly(up.concat([notch], down), ramp, { v: vAt });
    for (let i = 2; i < n - 2; i++) {
      const u = up[i], d = down[n - i];
      px(u[0] * 0.72 + d[0] * 0.28, u[1] * 0.72 + d[1] * 0.28, CLOTH[4]);
    }
  }
  function draw(t, a) {
    const bob = Math.round(Math.sin(a) * 1.4);
    ribbon(108, 100 + bob, 0.93, 0.34, 0, a, NAVY, 40);
    ribbon(105, 105 + bob, 0.66, 0.75, 2.1, a, NAVY, 42);
    blit(cap, 0, bob);
    ell(110, 103 + bob, 8, 7, NAVY, { rot: 0.5 });
    line(106, 99 + bob, 113, 106 + bob, NAVY[2]);
    for (let i = 0; i < 4; i++) {
      const k = (t / P + i / 4) % 1, x = 8 + k * 26, y = 36 + i * 9 + Math.sin(k * TAU) * 3;
      if (k > 0.1 && k < 0.85) { line(x, y, x + 9 * Math.sin(k * Math.PI), y, NAVY[6]); px(x + 10 * Math.sin(k * Math.PI), y - 1, NAVY[5]); }
    }
    if (t < 12) spark(46, 56 + bob, 6 - Math.abs(t - 6), CLOTH[7], CLOTH[3]);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pleated_sailor_beret_hi;
},
function(){
const spiced_chai_glass_hi = (() => {
  // 香辛料浮かぶガラス杯チャイ　12fps・48コマ
  const W = 164, N = W * W, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, W);
  const out = new Uint32Array(img.data.buffer);
  let fb = out;
  const mask = new Uint8Array(N), touched = new Int32Array(N), depth = new Float32Array(N);
  let nt = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(s) { return s.split(" ").map(h => hex("#" + h)); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bay(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  // ramp[0] is the outline ink, the rest run from shadow to highlight
  function tone(ramp, v, x, y) {
    const n = ramp.length - 1;
    const i = 1 + Math.floor(v * n + (bay(x, y) - 0.5) * 0.6);
    return ramp[i < 1 ? 1 : i > n ? n : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < W) fb[y * W + x] = c;
  }
  function put(x, y, c) {
    if (x < 1 || y < 1 || x >= W - 1 || y >= W - 1) return;
    const i = y * W + x;
    fb[i] = c;
    if (!mask[i]) { mask[i] = 1; touched[nt++] = i; }
  }
  function seal(ink) {
    if (ink) {
      for (let k = 0; k < nt; k++) {
        const i = touched[k];
        if (!mask[i - 1]) fb[i - 1] = ink;
        if (!mask[i + 1]) fb[i + 1] = ink;
        if (!mask[i - W]) fb[i - W] = ink;
        if (!mask[i + W]) fb[i + W] = ink;
      }
    }
    for (let k = 0; k < nt; k++) mask[touched[k]] = 0;
    nt = 0;
  }
  function fill(x, y, ramp, v, o, s, q) {
    if (o.tex) v = o.tex(x, y, v, s, q);
    const c = o.col ? o.col(x, y, v, s, q) : 0;
    put(x, y, c || tone(ramp, v, x, y));
  }
  function finish(ramp, o) { seal(o.ink === undefined ? ramp[0] : o.ink); }
  function lit(nx, ny, nz) {
    const d = -0.5 * nx - 0.62 * ny + 0.6 * nz;
    return 0.08 + 0.9 * (d > 0 ? d : 0);
  }
  // shaded ellipsoid
  function ell(cx, cy, rx, ry, ramp, o = {}) {
    const a = o.rot || 0, ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let y = Math.floor(cy - m); y <= cy + m; y++) {
      for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, w = (dy * ca - dx * sa) / ry, d = u * u + w * w;
        if (d > 1) continue;
        const nx = u * ca - w * sa, ny = u * sa + w * ca;
        let v = o.flat !== undefined ? o.flat - nx * 0.14 - ny * 0.18 : lit(nx, ny, Math.sqrt(1 - d));
        if (o.flat === undefined && d > 0.7 && nx * 0.5 + ny > 0.4) v += 0.16;
        fill(x, y, ramp, v, o, u, w);
      }
    }
    finish(ramp, o);
  }
  // vertical body of revolution: half width may be a function of height ratio
  function cyl(cx, y0, y1, hw, ramp, o = {}) {
    const f = typeof hw === "function" ? hw : () => hw;
    const ry = o.ry || 0;
    for (let y = y0 - (o.top || 0); y <= y1 + ry; y++) {
      const t = clamp((y - y0) / (y1 - y0 || 1), 0, 1), h = f(t);
      for (let x = Math.ceil(cx - h); x <= cx + h; x++) {
        const u = (x - cx) / (h + 0.5), k = Math.sqrt(Math.max(0, 1 - u * u));
        if (y > y1 + ry * k || y < y0 - (o.top || 0) * k) continue;
        let v = lit(u * 0.95, -0.1, k);
        if (u > 0.78) v += 0.17;
        fill(x, y, ramp, v, o, u, t);
      }
    }
    finish(ramp, o);
  }
  // polygon with constant or positional light value
  function poly(pts, ramp, o = {}) {
    let a = 1e9, b = -1e9;
    for (const p of pts) { if (p[1] < a) a = p[1]; if (p[1] > b) b = p[1]; }
    for (let y = Math.ceil(a); y <= b; y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= xs[k + 1]; x++) {
          const v = typeof o.v === "function" ? o.v(x, y) : o.v === undefined ? 0.6 : o.v;
          fill(x, y, ramp, v, o, 0, 0);
        }
      }
    }
    finish(ramp, o);
  }
  // thick rounded stroke along points, radius tapering from r0 to r1
  function tube(pts, r0, r1, ramp, o = {}) {
    let total = 0;
    const len = [];
    for (let i = 1; i < pts.length; i++) {
      const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      len.push(l); total += l;
    }
    let run = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], dx = bx - ax, dy = by - ay, L = len[i - 1] || 1;
      const rm = Math.max(r0, r1) + 1;
      for (let y = Math.floor(Math.min(ay, by) - rm); y <= Math.max(ay, by) + rm; y++) {
        for (let x = Math.floor(Math.min(ax, bx) - rm); x <= Math.max(ax, bx) + rm; x++) {
          const t = clamp(((x - ax) * dx + (y - ay) * dy) / (L * L), 0, 1);
          const s = run + t * L, r = r0 + (r1 - r0) * (s / (total || 1));
          const ex = x - ax - dx * t, ey = y - ay - dy * t, d = Math.hypot(ex, ey) / (r + 0.3);
          if (d > 1 || x < 1 || y < 1 || x >= W - 1 || y >= W - 1) continue;
          const idx = y * W + x;
          if (mask[idx] && depth[idx] <= d) continue;
          depth[idx] = d;
          const nx = ex / (r + 0.3), ny = ey / (r + 0.3);
          fill(x, y, ramp, lit(nx, ny, Math.sqrt(1 - d * d)), o, s, (ex * -dy + ey * dx) / L / (r + 0.3));
        }
      }
      run += L;
    }
    finish(ramp, o);
  }
  function curve(p0, p1, p2, n = 14) {
    const r = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, s = 1 - t;
      r.push([s * s * p0[0] + 2 * s * t * p1[0] + t * t * p2[0], s * s * p0[1] + 2 * s * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function line(x0, y0, x1, y1, c, th = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = (th - 1) >> 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      if (th === 1) px(x, y, c);
      else rect(x - h, y - h, th, th, c);
    }
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r + 0.3) px(x, y, c);
  }
  // four point glint
  function spark(x, y, r, c, edge) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r <= 0) return;
    for (let i = 1; i <= r; i++) {
      const k = i > r / 2 ? edge || c : c;
      px(x + i, y, k); px(x - i, y, k); px(x, y + i, k); px(x, y - i, k);
    }
    px(x, y, c);
    if (r > 3) { px(x + 1, y + 1, edge || c); px(x - 1, y - 1, edge || c); px(x + 1, y - 1, edge || c); px(x - 1, y + 1, edge || c); }
  }
  // rising vapour made of dithered puffs, loops with phase a
  function wisp(x0, y0, h, amp, a, shift, cols) {
    for (let i = 0; i < 26; i++) {
      const k = ((i / 26 + a / TAU + shift) % 1 + 1) % 1;
      const y = y0 - k * h, x = x0 + Math.sin(k * 7 - a + shift * 9) * amp * (0.35 + k);
      const r = 1.2 + Math.sin(k * Math.PI) * 2.6, den = Math.sin(k * Math.PI) * 0.85;
      for (let j = Math.floor(y - r); j <= y + r; j++)
        for (let q = Math.floor(x - r); q <= x + r; q++) {
          const d = Math.hypot(q - x, j - y) / r;
          if (d <= 1 && bay(q, j) < den * (1.15 - d * 0.6)) px(q, j, cols[d < 0.45 && den > 0.5 ? 0 : 1]);
        }
    }
  }
  function layer(fn) {
    const buf = new Uint32Array(N), prev = fb;
    fb = buf; fn(); fb = prev;
    return buf;
  }
  function blit(buf, dx = 0, dy = 0) {
    dx = Math.round(dx); dy = Math.round(dy);
    const x0 = Math.max(0, -dx), x1 = Math.min(W, W - dx);
    for (let y = Math.max(0, -dy); y < Math.min(W, W - dy); y++) {
      const s = y * W, d = (y + dy) * W + dx;
      for (let x = x0; x < x1; x++) { const c = buf[s + x]; if (c) fb[d + x] = c; }
    }
  }
  // rotate a layer around a pivot (nearest pixel)
  function spin(buf, cx, cy, ang, dx = 0, dy = 0) {
    const c = Math.cos(ang), s = Math.sin(ang);
    for (let y = 1; y < W - 1; y++) {
      const ry = y - cy - dy;
      for (let x = 1; x < W - 1; x++) {
        const rx = x - cx - dx;
        const sx = Math.round(cx + rx * c + ry * s), sy = Math.round(cy - rx * s + ry * c);
        if (sx < 0 || sy < 0 || sx >= W || sy >= W) continue;
        const k = buf[sy * W + sx];
        if (k) fb[y * W + x] = k;
      }
    }
  }

  const P = 48;
  const GLASS = R("2b3550 7f97b8 a9c3dc c9ddee e2eef8 f5fbff ffffff");
  const CHAI = R("3b1a10 6e361b 8e4c24 ae672f c9843f dea055 eebd78 f9d9a4");
  const FOAM = R("5a321c a9743f cf9f66 e6c28c f3daad fdefd0 fffaec");
  const SPICE = R("210b07 45180b 6a2710 8d3a17 ab5422 c97637 e39d5a");
  const STEAM = R("8a94b0 ffffff c3cde0");
  const glass = layer(() => {
    ell(80, 143, 46, 8, GLASS, { flat: 0.45 });
    ell(80, 141, 34, 5, GLASS, { flat: 0.75, ink: GLASS[1] });
    // handle behind the body
    tube(curve([104, 80], [134, 78], [126, 103], 12).concat(curve([126, 103], [120, 122], [102, 122], 10)), 5, 5, GLASS);
    cyl(79, 62, 135, t => 29 - t * 5, CHAI, {
      ry: 6,
      col: (x, y, v, u, t) => {
        if (y < 74) return tone(GLASS, v * 0.8 + 0.1, x, y);
        if (y > 130 + (1 - u * u) * 3) return tone(GLASS, v - 0.05, x, y);
        let k = v * 0.55 + 0.34 - (y - 74) / 190;
        k += (noise(x / 9 + noise(y / 6, 3) * 2, y / 5) - 0.5) * 0.35 * Math.max(0, 1 - (y - 74) / 45);
        if (y < 88) k += (88 - y) / 45;
        return tone(CHAI, k, x, y);
      }
    });
    for (let y = 76; y < 128; y++) {
      const x = 79 - (29 - (y - 62) / 73 * 5);
      rect(x + 5, y, 3, 1, y % 17 < 13 ? GLASS[5] : CHAI[6]);
      if (y % 23 > 5) px(x + 11, y, FOAM[5]);
      px(158 - x - 4, y, GLASS[4]);
    }
    ell(79, 75, 27, 7, FOAM, { flat: 0.72, ink: FOAM[1], tex: (x, y, v) => v + (noise(x / 3, y / 2) - 0.5) * 0.5 });
    for (let i = 0; i < 34; i++) {
      const x = 56 + hash(i, 1) * 46, y = 71 + hash(i, 2) * 9;
      if (((x - 79) / 25) ** 2 + ((y - 75) / 6) ** 2 < 1) px(x, y, hash(i, 3) > 0.6 ? SPICE[3] : FOAM[6]);
    }
    for (let ang = 0; ang < TAU; ang += 0.05) {
      px(79 + Math.cos(ang) * 29, 62 + Math.sin(ang) * 7, ang > 1.6 && ang < 3 ? GLASS[6] : GLASS[2]);
      px(79 + Math.cos(ang) * 30, 62 + Math.sin(ang) * 8, GLASS[0]);
      if (Math.sin(ang) > 0) px(79 + Math.cos(ang) * 29, 63 + Math.sin(ang) * 7, GLASS[5]);
    }
  });
  const stick = layer(() => {
    tube([[86, 76], [116, 36]], 5.5, 5.5, SPICE, { tex: (x, y, v, s, q) => v + (Math.abs(q + 0.15) < 0.13 ? -0.4 : 0) + (noise(s / 6, q * 5) - 0.5) * 0.3 });
    ell(116, 36, 5.8, 4.4, SPICE, { rot: 0.65, flat: 0.8 });
    disc(116, 36, 2.4, SPICE[2]); disc(115, 36, 1, SPICE[5]);
  });
  const anise = layer(() => {
    for (let i = 0; i < 8; i++) {
      const g = i / 8 * TAU + 0.25, x = 66 + Math.cos(g) * 12, y = 75 + Math.sin(g) * 6.5;
      tube([[66, 75], [x, y]], 3.6, 1.2, SPICE);
      px(66 + Math.cos(g) * 6, 74 + Math.sin(g) * 3.4, SPICE[6]);
      px(67 + Math.cos(g) * 6, 74 + Math.sin(g) * 3.4, FOAM[5]);
    }
    disc(66, 74, 2.2, SPICE[4]); px(65, 73, SPICE[6]);
  });
  function draw(t, a) {
    wisp(62, 56, 40, 7, a, 0, [STEAM[1], STEAM[2]]);
    wisp(86, 54, 44, 8, a, 0.37, [STEAM[1], STEAM[2]]);
    wisp(74, 58, 36, 5, a, 0.71, [STEAM[2], STEAM[0]]);
    blit(glass);
    blit(stick, Math.round(Math.sin(a) * 0.7), 0);
    blit(anise, Math.round(Math.sin(a) * 2), Math.round(Math.cos(a)));
    const k = t % 24;
    if (k < 8) spark(t < 24 ? 58 : 98, t < 24 ? 92 : 64, 5 - Math.abs(k - 4), GLASS[6], GLASS[4]);
  }

  return function(frame = 0) {
    const t = ((frame | 0) % P + P) % P;
    fb = out;
    out.fill(0);
    draw(t, t / P * TAU);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return spiced_chai_glass_hi;
}
]);
