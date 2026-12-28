window.pixelBatch("6481-hi",[
function(){
const brass_glass_cutter_hi = (() => {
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

  const BRASS = mkRamp(["#4f2f0c","#8f5e19","#cc942d","#f5cb52","#fff8c2"]);
  const STEEL = mkRamp(["#343d4f","#687891","#a6b8d1","#e6f0fa","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2, sl = Math.sin(ph) * 10;
    hLine(b, 32, 121, 105, 121, 2.2, hex("#88cce8"), 9);
    const x0 = 123 + sl * 0.8, y0 = 34 + Math.sin(ph * 2) * 2;
    const x1 = 52 + sl * 0.8, y1 = 100 + Math.sin(ph * 2) * 2;
    hLine(b, x0, y0, x1, y1, 9.0, (tt, x, y) => sampleR(BRASS, 0.72 - Math.abs(tt - ((t / 36) % 1)) * 0.5 + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.1, x, y), 1);
    hDisc(b, x0 + 4.5, y0 - 4.5, 11.5, (u, v, x, y) => sampleR(BRASS, light3D(u, v), x, y), 2);
    hPoly(b, [[x1+11,y1-14],[x1-14,y1+9],[x1-7,y1+23],[x1+14,y1+7]], (_u, v, x, y) => sampleR(STEEL, 0.85 - v * 0.45, x, y), 3);
    hDisc(b, x1 - 11, y1 + 18, 8.2, (u, v, x, y) => sampleR(STEEL, light3D(u, v), x, y), 4);
    hDisc(b, x1 - 11, y1 + 18, 3.0, STEEL[0], 4);
    hStar(b, x1 - 16, y1 + 20, t % 12 < 6 ? 7 : 5, hex("#dcf7ff"), hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return brass_glass_cutter_hi;
},
function(){
const clockwork_moth_doll_hi = (() => {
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

  const PORC  = mkRamp(["#8c9ab3","#bccae0","#e3ebf5","#ffffff"]);
  const BRASS = mkRamp(["#4d2e0c","#8f5e19","#cf942e","#f7cd54","#fff8bd"]);
  const TEAL  = mkRamp(["#133e4a","#247080","#42a8b5","#99ebea"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 24, ph = t / 24 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 5), fy = Math.round(Math.sin(ph * 4) * 11);
    const kw = Math.round(Math.abs(Math.cos(ph * 2)) * 9.5) + 2;
    hRRect(b, 78, 66 + bob, 8.5, 32, 0, BRASS[4], 1);
    hEllipse(b, 82 - kw, 32 + bob, kw, 9.5, BRASS[6], 1);
    hEllipse(b, 82 + kw, 32 + bob, kw, 9.5, BRASS[6], 1);
    hPoly(b, [[73,84+bob],[25,50+bob+fy],[30,100+bob],[64,107+bob]], (_u, v, x, y) => sampleR(BRASS, 0.85 - v * 0.45 + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.1, x, y), 2);
    hPoly(b, [[91,84+bob],[139,50+bob+fy],[134,100+bob],[100,107+bob]], (_u, v, x, y) => sampleR(BRASS, 0.85 - v * 0.45 + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.1, x, y), 2);
    for (const wx of [46, 118]) { hDisc(b, wx, 78 + bob + fy * 0.4, 7.8, TEAL[5], 2); hDisc(b, wx, 78 + bob + fy * 0.4, 3.2, BRASS[8], 2); }
    hPoly(b, [[64,89+bob],[100,89+bob],[109,134+bob],[55,134+bob]], (u, v, x, y) => sampleR(TEAL, light3D(u - 0.5, v - 0.5), x, y), 3);
    hDisc(b, 82, 109 + bob, 9.5, (u, v, x, y) => sampleR(BRASS, light3D(u, v), x, y), 3);
    hDisc(b, 82, 109 + bob, 3.2, hex("#3b2310"), 3);
    hDisc(b, 82, 64 + bob, 25.5, (u, v, x, y) => sampleR(PORC, light3D(u, v), x, y), 4);
    hEllipse(b, 62, 43 + bob, 10, 5.8, TEAL[5], 4); hEllipse(b, 102, 43 + bob, 10, 5.8, TEAL[5], 4);
    hDisc(b, 72, 66 + bob, 4.8, TEAL[1], 4); hDisc(b, 71, 64 + bob, 1.6, hex("#ffffff"), 4);
    hDisc(b, 92, 66 + bob, 4.8, TEAL[1], 4); hDisc(b, 91, 64 + bob, 1.6, hex("#ffffff"), 4);
    hEllipse(b, 64, 73 + bob, 4.5, 2.4, hex("#f59eab"), 4); hEllipse(b, 100, 73 + bob, 4.5, 2.4, hex("#f59eab"), 4);
    hStar(b, 36, 118 - (t % 12) * 2, 5, BRASS[8], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return clockwork_moth_doll_hi;
},
function(){
const woodblock_printmaker_hi = (() => {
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

  const SKIN = mkRamp(["#7a4430","#b87556","#d89470","#f2ba96","#ffe3cc"]);
  const BLUE = mkRamp(["#101a2e","#1f3354","#325282","#5982bd","#9ec2ed"]);
  const WOOD = mkRamp(["#381e10","#6b3f22","#a86a3a","#db9f62","#f7cc8c"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    const carve = Math.sin(ph) * 10, nod = Math.round(Math.sin(ph * 2) * 2);
    hPoly(b, [[55,112],[132,93],[141,125],[64,141]], (_u, v, x, y) => sampleR(WOOD, (y % 9 === 0 ? 0.14 : 0.78 - v * 0.4) + (snoise(x * 0.08, y * 0.35) - 0.5) * 0.16, x, y), 1);
    hLine(b, 75, 112, 121, 100, 3.0, WOOD[0], 1);
    hRRect(b, 27, 75 + nod, 50, 55, 12, (u, v, x, y) => sampleR(BLUE, light3D(u - 0.5, v - 0.5), x, y), 2);
    hPoly(b, [[46,75+nod],[64,75+nod],[55,91+nod]], hex("#f7f9fc"), 2);
    hDisc(b, 52, 48 + nod, 21, (u, v, x, y) => sampleR(SKIN, light3D(u, v), x, y), 3);
    hEllipse(b, 50, 34 + nod, 21.5, 11, hex("#261c24"), 3);
    hRRect(b, 32, 34 + nod, 39, 7, 0, hex("#f7f9fc"), 3);
    hRRect(b, 34, 36 + nod, 35, 2.5, 0, hex("#d93c34"), 3);
    hLine(b, 30, 36 + nod, 21, 30 + nod, 3, hex("#f7f9fc"), 3);
    hLine(b, 30, 39 + nod, 23, 48 + nod, 3, hex("#f7f9fc"), 3);
    hLine(b, 55, 48 + nod, 62, 48 + nod, 2.0, K, 3);
    hLine(b, 66, 48 + nod, 73, 48 + nod, 2.0, K, 3);
    const hx = 89 + carve, hy = 91 + nod;
    hLine(b, 59, 82 + nod, hx - 4, hy, 6.5, BLUE[5], 4);
    hLine(b, hx - 9, hy - 7, hx + 18, hy + 20, 3.8, WOOD[8], 5);
    hDisc(b, hx, hy, 6.8, (u, v, x, y) => sampleR(SKIN, light3D(u, v), x, y), 4);
    const cp = (t % 18) / 18;
    hEllipse(b, 109 + cp * 23, 100 - Math.sin(cp * Math.PI) * 32, 5.8, 3.4, hex("#fff7e0"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return woodblock_printmaker_hi;
},
function(){
const filter_slider_bars_hi = (() => {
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

  const CARD = mkRamp(["#a6b5cc","#d1dced","#eef3fa","#ffffff"]);
  const BAR  = mkRamp(["#424d63","#78859e","#bcc8db"]);
  const BLUE = mkRamp(["#0f3466","#1e62b5","#4096e8","#99d1ff","#e0f4ff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48, ph = t / 48 * Math.PI * 2;
    hRRect(b, 18, 30, 128, 105, 20, (_u, v, x, y) => sampleR(CARD, 0.98 - v * 0.45, x, y), 1);
    const rows = [
      { y: 55, pos: 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(ph)) },
      { y: 82, pos: 0.2 + 0.58 * (0.5 + 0.5 * Math.sin(ph + 2.1)) },
      { y: 109, pos: 0.28 + 0.45 * (0.5 + 0.5 * Math.sin(ph + 4.2)) }
    ];
    for (const r of rows) {
      hRRect(b, 36, r.y - 5, 91, 10, 5, (_u, v, x, y) => sampleR(BAR, 0.25 + v * 0.65, x, y), 2);
      const kx = Math.round(41 + r.pos * 82);
      hRRect(b, 36, r.y - 5, Math.max(8, kx - 36), 10, 5, (_u, v, x, y) => sampleR(BLUE, 0.72 - v * 0.35, x, y), 2);
      hDisc(b, kx, r.y, 12, (u, v, x, y) => sampleR(BLUE, light3D(u, v), x, y), 3);
      hDisc(b, kx - 3.5, r.y - 3.8, 2.8, hex("#ffffff"), 3);
    }

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return filter_slider_bars_hi;
},
function(){
const climbing_sugar_glider_hi = (() => {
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

  const FUR   = mkRamp(["#3c4052","#666d85","#99a0b8","#cfd5e6","#f0f4fa"]);
  const CREAM = mkRamp(["#bfc2cc","#e6e8f0","#ffffff"]);
  const PINK  = mkRamp(["#c9707d","#f5a6b0","#ffd6dc"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    const gy = Math.round(Math.sin(ph) * 10), sway = Math.round(Math.cos(ph) * 5);
    hLine(b, 27, 55 + gy, 50, 55 + gy, 1.3, hex("#d8f0ff"), 9);
    hLine(b, 23, 100 + gy, 43, 100 + gy, 1.3, hex("#d8f0ff"), 9);
    hCurve(b, 59, 91 + gy, 30, 107 + gy + sway, 21, 82 + gy + sway, 10.5, (_t, x, y) => sampleR(FUR, 0.58 + (snoise(x * 0.3, y * 0.3) - 0.5) * 0.14, x, y), 1, 20);
    hDisc(b, 21, 80 + gy + sway, 6.8, hex("#2d2a38"), 1);
    hPoly(b, [[46,62+gy],[119,55+gy],[132,102+gy],[102,100+gy],[82,105+gy],[55,112+gy],[59,87+gy]], (_u, v, x, y) => sampleR(CREAM, 0.9 - v * 0.35 + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.08, x, y), 2);
    hDisc(b, 119, 52 + gy, 6.2, PINK[5], 3); hDisc(b, 130, 105 + gy, 6.2, PINK[5], 3); hDisc(b, 55, 112 + gy, 6.2, PINK[5], 3);
    hEllipse(b, 89, 84 + gy, 23, 19.5, (u, v, x, y) => sampleR(CREAM, light3D(u, v), x, y), 3);
    const hx = 98, hy = 66 + gy;
    hDisc(b, hx - 16, hy - 18, 8.2, FUR[6], 4); hDisc(b, hx - 16, hy - 18, 4, PINK[5], 4);
    hDisc(b, hx + 16, hy - 18, 8.2, FUR[6], 4); hDisc(b, hx + 16, hy - 18, 4, PINK[5], 4);
    hEllipse(b, hx, hy, 23, 19.5, (u, v, x, y) => sampleR(FUR, light3D(u, v) + (snoise(x * 0.3, y * 0.3) - 0.5) * 0.1, x, y), 5);
    hEllipse(b, hx + 2, hy + 4.5, 16.5, 11.5, CREAM[9], 5);
    hRRect(b, hx - 2.5, hy - 18, 5.5, 14, 0, hex("#2d2a38"), 5);
    hDisc(b, hx - 7, hy, 5.8, K, 5); hDisc(b, hx - 9, hy - 2, 1.8, hex("#ffffff"), 5);
    hDisc(b, hx + 11, hy, 5.8, K, 5); hDisc(b, hx + 9, hy - 2, 1.8, hex("#ffffff"), 5);
    hDisc(b, hx + 2, hy + 6.5, 3.2, PINK[5], 5);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return climbing_sugar_glider_hi;
},
function(){
const sesame_ball_plate_hi = (() => {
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

  const PLATE  = mkRamp(["#596985","#99abc7","#d2dfed","#ffffff"]);
  const GOLD   = mkRamp(["#59280d","#a35418","#d98a2e","#f7bc54","#ffeb9e"]);
  const STEAM  = mkRamp(["#d2dfed","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48;
    for (let i = 0; i < 3; i++) {
      const sp = (t / 48 + i * 0.33) % 1;
      hDisc(b, 55 + i * 27 + Math.sin(sp * Math.PI * 2 + i) * 5, 57 - sp * 32, 5.0, (u, v, x, y) => sampleR(STEAM, 0.7 + light3D(u, v) * 0.3, x, y), 9);
    }
    hEllipse(b, 82, 119, 59, 21, PLATE[1], 1);
    hEllipse(b, 82, 112, 59, 20, (_u, v, x, y) => sampleR(PLATE, 0.96 - v * 0.25, x, y), 1);
    hEllipse(b, 82, 112, 43, 14, PLATE[3], 1);
    function ball(cx, cy, r) {
      hDisc(b, cx, cy, r, (u, v, x, y) => sampleR(GOLD, light3D(u, v) + (snoise(x * 0.35, y * 0.35) - 0.5) * 0.14, x, y), 2);
      for (let k = 0; k < 22; k++) {
        const a = k * 2.399, rr = Math.sqrt((k + 0.5) / 22) * (r - 3.5);
        const glint = ((t + k * 5) % 24) < 5;
        hEllipse(b, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.4, 1.5, glint ? hex("#ffffff") : hex("#fff3d4"), 2);
      }
    }
    ball(59, 98, 23); ball(105, 98, 23); ball(82, 75, 24);

    hCrease(b, 2, 1, 0.58); hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return sesame_ball_plate_hi;
},
function(){
const wiggling_toes_foot_hi = (() => {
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

  const SKIN = mkRamp(["#9e5c4a","#c9866d","#e9a98e","#fbd0b5","#ffecdc"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    hEllipse(b, 80, 102, 43, 32, (u, v, x, y) => sampleR(SKIN, light3D(u, v) + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.05, x, y), 1);
    hRRect(b, 46, 96, 68, 39, 16, (u, v, x, y) => sampleR(SKIN, light3D(u - 0.5, v - 0.5), x, y), 1);
    const toes = [[46,62,14,17],[71,55,10,14],[91,59,9,12.5],[109,66,8.2,11],[123,78,6.8,9.5]];
    for (let i = 0; i < 5; i++) {
      const w = Math.max(0, Math.sin(ph * 2 - i * 0.9)) * 10.5;
      const [tx, ty0, rx, ry] = toes[i], ty = ty0 - w;
      hEllipse(b, tx, ty, rx, ry, (u, v, x, y) => sampleR(SKIN, light3D(u, v), x, y), 2 + i);
      hEllipse(b, tx, ty - ry * 0.35, rx * 0.55, ry * 0.36, hex("#fff2eb"), 2 + i);
      if (w >= 6.5) {
        hLine(b, tx - 4, ty - ry - 6, tx, ty - ry - 11, 1.8, hex("#ffd86b"), 9);
        hLine(b, tx + 4, ty - ry - 6, tx + 2, ty - ry - 11, 1.8, hex("#ffd86b"), 9);
      }
    }

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wiggling_toes_foot_hi;
},
function(){
const ice_pack_wrap_band_hi = (() => {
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

  const BELT = mkRamp(["#102c59","#24559e","#4588db","#8cc2fa"]);
  const PACK = mkRamp(["#227aa3","#5cbfe3","#aef0ff","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, fy = Math.round(Math.sin(t / 36 * Math.PI * 2) * 4);
    hRRect(b, 18, 66, 128, 45, 18, (_u, v, x, y) => sampleR(BELT, 0.85 - v * 0.62 + (Math.sin(x * 0.5) * 0.04), x, y), 1);
    hRRect(b, 116, 73, 21, 32, 4, (_u, _v, x, y) => sampleR(mkRamp(["#b8c7db","#eef4fc"]), 0.6 + (hash2(x, y) - 0.5) * 0.3, x, y), 1);
    hRRect(b, 50, 55, 64, 64, 14, (u, v, x, y) => sampleR(PACK, light3D(u - 0.5, v - 0.5), x, y), 2);
    hRRect(b, 57, 61, 50, 50, 9, (_u, v, x, y) => sampleR(PACK, 0.78 - v * 0.28, x, y), 2);
    const sx = 82, sy = 87;
    hLine(b, sx - 14, sy, sx + 14, sy, 2.3, hex("#ffffff"), 2);
    hLine(b, sx, sy - 14, sx, sy + 14, 2.3, hex("#ffffff"), 2);
    hLine(b, sx - 10, sy - 10, sx + 10, sy + 10, 1.8, hex("#ffffff"), 2);
    hLine(b, sx - 10, sy + 10, sx + 10, sy - 10, 1.8, hex("#ffffff"), 2);
    hStar(b, 41, 39 + fy, 7, PACK[6], hex("#ffffff"), 9);
    hStar(b, 123, 43 - fy, 6, PACK[5], hex("#ffffff"), 9);
    hStar(b, 82, 134 + fy * 0.6, 5, PACK[6], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return ice_pack_wrap_band_hi;
},
function(){
const compact_shoe_deodorizer_hi = (() => {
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

  const SHELL = mkRamp(["#73859e","#b3c2d6","#e0eaf5","#ffffff"]);
  const AQUA  = mkRamp(["#167da6","#42c4ed","#b8f4ff","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, p = (t % 18) / 18;
    for (const [cx, dir] of [[52, -1], [112, 1]]) {
      for (let w = 0; w < 2; w++) {
        const wp = (p + w * 0.5) % 1, r = 9 + wp * 20, cyW = 55 - wp * 25;
        hCurve(b, cx + dir * 4 - r, cyW + 4, cx + dir * 4, cyW - r * 0.55, cx + dir * 4 + r, cyW + 4, 2.2, sampleR(AQUA, 1 - wp * 0.45, cx, cyW), 9, 14);
      }
      hEllipse(b, cx, 96, 25, 39, (u, v, x, y) => sampleR(SHELL, light3D(u, v), x, y), 1);
      hEllipse(b, cx, 59, 16, 8.2, AQUA[4], 1); hEllipse(b, cx, 58, 10, 4.4, hex("#ffffff"), 1);
      for (let y = 82; y <= 105; y += 6.5) hLine(b, cx - 11.5, y, cx + 11.5, y, 1.5, hex("#455066"), 1);
      hDisc(b, cx, 119, 4.2, (t % 12 < 6) ? AQUA[7] : AQUA[1], 1);
    }

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return compact_shoe_deodorizer_hi;
},
function(){
const wooden_ring_toss_peg_hi = (() => {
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

  const WOOD = mkRamp(["#381e10","#6b3e20","#a86a38","#e0a86a","#f7d699"]);
  const RED  = mkRamp(["#5e1217","#a32426","#e3443c","#ff9685"]);
  const BLUE = mkRamp(["#0f3466","#1e62b5","#459be8","#a6dcff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, bp = t / 36;
    const blueY = bp < 0.5 ? (34 + (bp / 0.5) ** 2 * 64) : (98 - Math.sin((bp - 0.5) / 0.5 * Math.PI) * 11);
    const blueX = bp < 0.5 ? (105 - (bp / 0.5) * 23) : 82;
    const rb = (bp >= 0.45 && bp < 0.65) ? Math.sin((bp - 0.45) / 0.2 * Math.PI) * 4.5 : 0;
    hEllipse(b, 82, 128, 50, 17, WOOD[0], 1);
    hEllipse(b, 82, 121, 50, 16, (_u, v, x, y) => sampleR(WOOD, 0.85 - v * 0.35 + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.12, x, y), 1);
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.05) hEllipse(b, 82 + Math.cos(a) * 36, 112 - rb + Math.sin(a) * 12, 6.2, 5.8, RED[1], 2);
    hRRect(b, 72, 41, 20.5, 82, 6.5, (u, _v, x, y) => sampleR(WOOD, 0.88 - u * 0.52, x, y), 3);
    hDisc(b, 82, 39, 11.5, (u, v, x, y) => sampleR(WOOD, light3D(u, v), x, y), 3);
    for (let a = 0; a <= Math.PI; a += 0.05) hEllipse(b, 82 + Math.cos(a) * 36, 112 - rb + Math.sin(a) * 12, 6.8, 6.2, sampleR(RED, 0.55 + Math.sin(a) * 0.3, 82, 112), 4);
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.05) if (blueY >= 48) hEllipse(b, blueX + Math.cos(a) * 33, blueY + Math.sin(a) * 10.5, 5.8, 5.2, BLUE[1], 2);
    for (let a = 0; a <= Math.PI; a += 0.05) hEllipse(b, blueX + Math.cos(a) * 33, blueY + Math.sin(a) * 10.5, 6.2, 5.8, BLUE[7], 5);
    if (bp < 0.48) for (let a = Math.PI; a <= Math.PI * 2; a += 0.05) hEllipse(b, blueX + Math.cos(a) * 33, blueY + Math.sin(a) * 10.5, 5.8, 5.2, BLUE[5], 5);

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_ring_toss_peg_hi;
}
]);
