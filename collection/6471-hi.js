window.pixelBatch("6471-hi",[
function(){
const wooden_tone_slit_box_hi = (() => {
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

  const WOOD = mkRamp(["#361b0e","#63371d","#9e5e32","#cf8d51","#f2c282"]);
  const RED  = mkRamp(["#5e1217","#a32426","#e3443c","#ff9685"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 24;
    const hitL = (t < 6) ? Math.sin(t / 6 * Math.PI) : 0;
    const hitR = (t >= 12 && t < 18) ? Math.sin((t - 12) / 6 * Math.PI) : 0;
    hPoly(b, [[27,80],[132,80],[132,132],[27,132]], (_u, v, x, y) => sampleR(WOOD, (y % 14 === 0 ? 0.14 : 0.68 - v * 0.4) + (snoise(x * 0.08, y * 0.3) - 0.5) * 0.16, x, y), 1);
    hPoly(b, [[36,57],[123,57],[132,80],[27,80]], (_u, v, x, y) => sampleR(WOOD, 0.92 - v * 0.3 + (snoise(x * 0.08, y * 0.3) - 0.5) * 0.12, x, y), 1);
    hCurve(b, 46, 68, 64, 61, 80, 68, 2.5, hex("#26120b"), 1, 16);
    hCurve(b, 80, 68, 96, 75, 114, 68, 2.5, hex("#26120b"), 1, 16);
    const ly = 64 - hitL * 22, ry = 64 - hitR * 22;
    hLine(b, 23, 32 - hitL * 9, 59, ly, 3.2, WOOD[8], 2);
    hDisc(b, 59, ly, 9.5, (u, v, x, y) => sampleR(RED, light3D(u, v), x, y), 2);
    hLine(b, 137, 32 - hitR * 9, 100, ry, 3.2, WOOD[8], 2);
    hDisc(b, 100, ry, 9.5, (u, v, x, y) => sampleR(RED, light3D(u, v), x, y), 2);
    if (t >= 4 && t < 11) hCurve(b, 46 - (t - 4) * 2, 52, 59, 38 - (t - 4) * 2, 72 + (t - 4) * 2, 52, 1.8, hex("#ffd86b"), 9, 14);
    if (t >= 16 && t < 23) hCurve(b, 87 - (t - 16) * 2, 52, 100, 38 - (t - 16) * 2, 113 + (t - 16) * 2, 52, 1.8, hex("#ffd86b"), 9, 14);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_tone_slit_box_hi;
},
function(){
const carved_wooden_frog_hi = (() => {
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

  const WOOD = mkRamp(["#30180c","#5e321a","#96572e","#cc884e","#f0bf7d"]);
  const NOTE = mkRamp(["#195e2d","#3cb552","#a6f7ad"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, scrape = Math.min(1, t / 36 < 0.55 ? (t / 36) / 0.55 : 1 - (t / 36 - 0.55) / 0.45);
    hEllipse(b, 52, 128, 17, 9.5, (_u, v, x, y) => sampleR(WOOD, 0.55 - v * 0.25, x, y), 1);
    hEllipse(b, 102, 130, 16, 8.5, WOOD[1], 1);
    hEllipse(b, 80, 96, 45, 35, (u, v, x, y) => sampleR(WOOD, light3D(u * 0.9, v * 0.9) + (snoise(x * 0.08, y * 0.35) - 0.5) * 0.16, x, y), 1);
    hEllipse(b, 112, 98, 17, 9.5, hex("#26120a"), 1);
    hDisc(b, 102, 66, 11.8, (u, v, x, y) => sampleR(WOOD, light3D(u, v), x, y), 2);
    hDisc(b, 105, 66, 5.5, hex("#26120a"), 2);
    for (let k = 0; k < 5; k++) {
      const rx = 46 + k * 10.2, ry = 71 - Math.sin(k / 4 * Math.PI) * 12;
      hPoly(b, [[rx - 4.5, ry + 7],[rx + 1, ry - 7],[rx + 6.5, ry + 7]], WOOD[k % 2 ? 8 : 6], 3);
    }
    const sx = 39 + scrape * 48, sy = 57 - Math.sin(scrape * Math.PI) * 8;
    hLine(b, sx - 23, sy - 25, sx + 9, sy + 4, 4.5, WOOD[8], 4);
    const np = (t / 36 + 0.15) % 1;
    hDisc(b, 123 + np * 18, 91 - np * 55, 5.5, NOTE[5], 9);
    hLine(b, 126 + np * 18, 91 - np * 55, 126 + np * 18, 73 - np * 55, 2.0, NOTE[4], 9);
    hLine(b, 126 + np * 18, 73 - np * 55, 137 + np * 18, 78 - np * 55, 2.4, NOTE[8], 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return carved_wooden_frog_hi;
},
function(){
const raw_cobalt_ore_hi = (() => {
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

  const ROCK = mkRamp(["#161724","#2a2d40","#454a66","#6b7391"]);
  const COB  = mkRamp(["#091e54","#1442a8","#2675eb","#54b0ff","#b3eeff","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48;
    hPoly(b, [[27,109],[41,73],[73,59],[112,64],[137,100],[125,132],[77,141],[36,132]], (_u, v, x, y) => sampleR(ROCK, 0.72 - v * 0.5 + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.22, x, y), 1);
    function spire(pts, ph) {
      const glow = ((t + ph) % 48) < 10;
      const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3;
      hPoly(b, pts, (_u, v, x, y) => sampleR(COB, (x < cx ? (glow ? 0.96 : 0.72) : (0.48 - v * 0.35)) + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.08, x, y), 2);
    }
    spire([[77,23],[98,52],[93,96],[66,96],[62,52]], 0);
    spire([[34,52],[62,66],[68,100],[46,105],[30,77]], 14);
    spire([[128,43],[132,77],[109,107],[93,96],[100,59]], 26);
    spire([[57,93],[80,100],[82,128],[59,125]], 36);
    if (t % 24 < 8) hStar(b, 77, 29, 7, COB[7], hex("#ffffff"), 9);
    if ((t + 12) % 24 < 8) hStar(b, 124, 47, 6, COB[7], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return raw_cobalt_ore_hi;
},
function(){
const woven_bread_basket_hi = (() => {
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

  const RATTAN = mkRamp(["#452612","#784722","#b3753b","#deb06a","#f7dca6"]);
  const RED    = mkRamp(["#6e151a","#ad262a","#e04242","#ff948c"]);
  const WHITE  = mkRamp(["#bcc9db","#e3ebf5","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, wave = Math.sin(t / 36 * Math.PI * 2) * 5;
    hEllipse(b, 82, 68, 52, 19, RATTAN[0], 1);
    for (let y = 68; y <= 132; y++) {
      const v = (y - 68) / 64, hw = 55 - v * 15;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const rb = Math.floor((y - 68) / 9), cb = Math.floor((x - 24) / 11);
        const seam = ((y - 68) % 9 === 0) || ((x - 24) % 11 === 0);
        const over = (rb + cb) % 2 === 0;
        hset(b, x, y, seam ? RATTAN[0] : sampleR(RATTAN, (over ? 0.78 : 0.42) - v * 0.25 + (snoise(x * 0.3, y * 0.3) - 0.5) * 0.1, x, y), 1);
      }
    }
    for (let x = 25; x <= 139; x += 4) {
      const u = (x - 82) / 57;
      if (Math.abs(u) <= 1) hEllipse(b, x, 68 + Math.sqrt(1 - u * u) * 16, 5.2, 5.8, sampleR(RATTAN, (x % 12 < 6) ? 0.85 : 0.55, x, 68), 2);
    }
    function gingham(px, py) {
      const gx = ((px + 80) % 18) < 9, gy = ((py + 80) % 18) < 9;
      return gx && gy ? RED[2] : (gx || gy) ? RED[5] : WHITE[8];
    }
    hEllipse(b, 82, 66, 46, 16.5, (_u, _v, x, y) => gingham(x, y), 3);
    hPoly(b, [[46,75],[119,75],[82 + wave * 3 + 14, 103 + wave * 2],[82 + wave * 3, 117 + wave * 2],[82 + wave * 3 - 18, 101 + wave * 2]], (_u, _v, x, y) => gingham(x - Math.round(wave), y), 4);

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return woven_bread_basket_hi;
},
function(){
const starlight_heal_drop_hi = (() => {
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

  const GOLD = mkRamp(["#a66b10","#e3a324","#ffcf4a","#fff2a3","#ffffff"]);
  const AQUA = mkRamp(["#166d91","#2ea8d4","#66dcff","#ccf7ff","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, fallEnd = 16, bp = 0.5 + 0.5 * Math.sin(t / 36 * Math.PI * 2);
    hEllipse(b, 82, 121, 39 + bp * 7, 14 + bp * 3, (_u, _v, x, y, r) => sampleR(AQUA, 1 - r * 0.55, x, y), 1);
    for (let y = 36; y <= 114; y++) {
      const hw = Math.round((7 + bp * 4) * (0.45 + 0.55 * Math.sin((y - 36) / 78 * Math.PI)));
      for (let x = 82 - hw; x <= 82 + hw; x++) hset(b, x, y, sampleR(AQUA, 0.96 - Math.abs(x - 82) / Math.max(1, hw) * 0.45, x, y), 9);
    }
    if (t >= fallEnd) {
      const p = (t - fallEnd) / (36 - fallEnd);
      for (let a = 0; a < 120; a++) {
        const ang = a / 120 * Math.PI * 2;
        hDisc(b, 82 + Math.cos(ang) * (14 + p * 45), 121 + Math.sin(ang) * (5 + p * 18), 2.2, sampleR(AQUA, 1 - p * 0.5, 82, 121), 2);
      }
    }
    for (const [ox, oy, lag] of [[-30,100,0],[27,87,7],[-18,59,14],[34,64,21],[-36,75,28],[16,43,11]]) {
      const mp = ((t + lag) % 36) / 36;
      hStar(b, 82 + ox, oy - mp * 27, mp < 0.45 ? 7 : 5, lag % 2 === 0 ? GOLD[6] : AQUA[7], hex("#ffffff"), 9);
    }
    const cy = t < fallEnd ? (41 + (t / fallEnd) ** 2 * 66) : (59 - Math.sin((t - fallEnd) / 20 * Math.PI) * 9);
    hPoly(b, [[82, cy - 27],[102, cy + 2],[82, cy + 14],[62, cy + 2]], (_u, v, x, y) => sampleR(GOLD, 0.96 - v * 0.35, x, y), 3);
    hDisc(b, 82, cy + 4, 20, (u, v, x, y) => sampleR(v > 0.25 ? AQUA : GOLD, light3D(u, v) * 0.72 + 0.28, x, y), 3);
    hStar(b, 82, 27, 6, GOLD[7], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return starlight_heal_drop_hi;
},
function(){
const desert_sand_yacht_hi = (() => {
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

  const SAIL  = mkRamp(["#61121a","#ab242a","#e3463c","#f78368","#ffd1be"]);
  const FRAME = mkRamp(["#262c3b","#4d5973","#8595b0","#c7d4e6"]);
  const SAND  = mkRamp(["#996b38","#cca062","#f0ce92","#fff0cc"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    const puff = Math.round(Math.sin(ph) * 5), bounce = Math.round(Math.sin(ph * 2) * 2);
    for (let k = 0; k < 3; k++) {
      const p = (t / 36 + k * 0.33) % 1;
      hDisc(b, 43 - p * 23, 128 - Math.sin(p * Math.PI) * 11, 8.5 * (1 - p * 0.45), (u, v, x, y) => sampleR(SAND, 0.72 + light3D(u, v) * 0.28, x, y), 9);
    }
    hLine(b, 43, 123 + bounce, 121, 123 + bounce, 3.4, FRAME[5], 1);
    hLine(b, 59, 109 + bounce, 102, 116 + bounce, 2.8, FRAME[7], 1);
    hRRect(b, 62, 102 + bounce, 25, 16, 4, hex("#593a24"), 2);
    const mx = 89;
    hLine(b, mx, 25 + bounce, mx - 4, 119 + bounce, 3.2, FRAME[7], 2);
    hPoly(b, [[mx,27+bounce],[mx-41-puff,73+bounce],[mx-36-puff,105+bounce],[mx+9,105+bounce]], (u, v, x, y) => {
      if (v > 0.62 && v < 0.72) return hex("#fff5dc");
      return sampleR(SAIL, 0.35 + u * 0.52 + (snoise(x * 0.16, y * 0.16) - 0.5) * 0.1, x, y);
    }, 3);
    hLine(b, mx - 39 - puff, 105 + bounce, mx + 11, 105 + bounce, 2.8, FRAME[1], 3);
    for (const [wx, r] of [[50,14],[123,12]]) {
      hDisc(b, wx, 125, r, hex("#1d1e2b"), 4); hDisc(b, wx, 125, r - 4, FRAME[5], 4);
      hDisc(b, wx, 125, 3.5, FRAME[8], 4);
      const sx = Math.cos(ph * 3) * (r - 5), sy = Math.sin(ph * 3) * (r - 5);
      hLine(b, wx - sx, 125 - sy, wx + sx, 125 + sy, 1.3, FRAME[1], 4);
    }
    hLine(b, 116, 46, 139, 46, 1.5, hex("#d9effa"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return desert_sand_yacht_hi;
},
function(){
const combo_flame_counter_hi = (() => {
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

  const FIRE = mkRamp(["#751412","#c72c1e","#f06420","#ffa624","#ffdf4a","#fff9c2"]);
  const RIM  = mkRamp(["#22182e","#4a3a5c","#7c6894","#b8a6cf","#ece2f7"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 24, ph = t / 24 * Math.PI * 2;
    const jump = Math.round(Math.abs(Math.sin(ph * 2)) * 6.5);
    for (let k = 0; k < 9; k++) {
      const a = Math.PI * 0.92 + (k / 8) * Math.PI * 1.16, flick = Math.sin(ph * 3 + k * 1.5) * 9;
      const tipR = 55 + (k === 4 ? 16 : (k % 2 ? 7 : 0)) + flick;
      const bx = 82 + Math.cos(a) * 36, by = 91 + Math.sin(a) * 36;
      const tx = 82 + Math.cos(a - 0.1) * tipR, ty = 89 + Math.sin(a) * tipR;
      const px = Math.cos(a + Math.PI / 2) * 15, py = Math.sin(a + Math.PI / 2) * 15;
      hPoly(b, [[bx - px, by - py],[tx, ty],[bx + px, by + py]], (_u, v, x, y) => sampleR(FIRE, 0.25 + (1 - v) * 0.55, x, y), 1);
      hPoly(b, [[bx - px * 0.5, by - py * 0.5],[tx * 0.72 + bx * 0.28, ty * 0.72 + by * 0.28],[bx + px * 0.5, by + py * 0.5]], FIRE[7], 1);
    }
    hEllipse(b, 82, 116, 41, 23, FIRE[3], 1);
    hDisc(b, 82, 91, 40, (u, v, x, y) => sampleR(RIM, light3D(u, v), x, y), 2);
    hDisc(b, 82, 91, 31.5, hex("#1c1229"), 2);
    const sy = 91 - jump, sc = 19.5 + (jump > 2 ? 2 : 0);
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 === 0 ? sc : sc * 0.46;
      pts.push([82 + Math.cos(a) * r, sy + Math.sin(a) * r]);
    }
    hPoly(b, pts, (_u, v, x, y) => sampleR(FIRE, 0.96 - v * 0.35, x, y), 3);
    hDisc(b, 80, sy - 2, 4.5, hex("#ffffff"), 3);
    if (t % 12 < 6) hDisc(b, 46, 36 - (t % 6) * 2, 3.2, FIRE[7], 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return combo_flame_counter_hi;
},
function(){
const stone_well_pavilion_hi = (() => {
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

  const TILE  = mkRamp(["#142847","#244878","#3c72b0","#6ba4de","#b0d6f7"]);
  const WOOD  = mkRamp(["#331a0d","#63381d","#9e5e32","#d49257","#f2c588"]);
  const STONE = mkRamp(["#2f3240","#575d73","#8890a8","#bcc3d6","#e6e9f2"]);
  const WATER = mkRamp(["#123d63","#246fa3","#4cb0e0","#b3ecff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48, by = 82 + Math.round(Math.sin(t / 48 * Math.PI * 2) * 10);
    hRRect(b, 46, 59, 9.5, 50, 0, WOOD[1], 1); hRRect(b, 109, 59, 9.5, 50, 0, WOOD[1], 1);
    hLine(b, 82, 59, 82, by, 2.0, hex("#bfa06c"), 2);
    hRRect(b, 71, by, 23, 18, 3, (u, _v, x, y) => sampleR(WOOD, 0.85 - u * 0.45, x, y), 2);
    hRRect(b, 39, 102, 86, 30, 9, (_u, v, x, y) => {
      const mortar = (y % 7 === 0) || (((x + ((y / 7 | 0) % 2 ? 7 : 0)) % 15) === 0);
      return mortar ? STONE[0] : sampleR(STONE, 0.72 - v * 0.38 + (snoise(x * 0.3, y * 0.3) - 0.5) * 0.18, x, y);
    }, 3);
    hEllipse(b, 82, 102, 45, 14, STONE[7], 3);
    hEllipse(b, 82, 102, 33, 9.5, (_u, _v, x, y) => sampleR(WATER, 0.35 + Math.sin(x * 0.2 + t * 0.2) * 0.25, x, y), 3);
    hRRect(b, 34, 57, 9.5, 55, 0, WOOD[5], 4); hRRect(b, 121, 57, 9.5, 55, 0, WOOD[3], 4);
    hRRect(b, 36, 57, 91, 8, 0, WOOD[5], 4);
    hPoly(b, [[23,62],[59,27],[105,27],[141,62]], (_u, v, x, y) => {
      const wv = Math.sin(x * 0.42) * 0.16;
      return sampleR(TILE, 0.82 - v * 0.58 + wv, x, y);
    }, 5);
    hRRect(b, 52, 20, 59, 10.5, 4, (_u, v, x, y) => sampleR(TILE, 0.9 - v * 0.65, x, y), 5);
    hDisc(b, 52, 25, 5.8, STONE[8], 5); hDisc(b, 111, 25, 5.8, STONE[6], 5);

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return stone_well_pavilion_hi;
},
function(){
const runic_sling_pouch_hi = (() => {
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

  const LEATHER = mkRamp(["#331a0d","#63351d","#9e5c32","#cc824b","#e8ad76"]);
  const RUNE    = mkRamp(["#165994","#329de0","#7ee0ff","#e8fbff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, sw = Math.sin(t / 36 * Math.PI * 2) * 0.38;
    const px = 82, py = 27, bx = px + Math.sin(sw) * 78, by = py + Math.cos(sw) * 78;
    hCurve(b, px - 4, py + 4, (px + bx) * 0.5 - 21, (py + by) * 0.5 + 4, bx - 23, by - 9, 4.5, (_t, x, y) => sampleR(LEATHER, 0.62, x, y), 1, 22);
    hCurve(b, px + 4, py + 4, (px + bx) * 0.5 + 21, (py + by) * 0.5 + 4, bx + 23, by - 9, 4.5, (_t, x, y) => sampleR(LEATHER, 0.42, x, y), 1, 22);
    hEllipse(b, px, py + 4, 11.5, 9.5, LEATHER[4], 2); hEllipse(b, px, py + 4, 5.5, 4.2, 0, 2);
    hDisc(b, bx, by - 9, 19.5, (u, v, x, y) => sampleR(RUNE, light3D(u, v) * 0.65 + 0.35, x, y), 3);
    hStar(b, bx - 5, by - 14, (t % 18 < 9) ? 7 : 5, RUNE[8], hex("#ffffff"), 9);
    hEllipse(b, bx, by + 6, 30, 17, (u, v, x, y) => sampleR(LEATHER, light3D(u, v) + (snoise(x * 0.3, y * 0.3) - 0.5) * 0.14, x, y), 4);
    hLine(b, bx - 14, by + 4, bx - 9, by + 14, 1.9, RUNE[8], 4);
    hLine(b, bx - 9, by + 14, bx - 4, by + 4, 1.9, RUNE[8], 4);
    hLine(b, bx, by + 2, bx, by + 16, 1.9, RUNE[9], 4);
    hLine(b, bx + 6, by + 4, bx + 14, by + 14, 1.9, RUNE[8], 4);
    hLine(b, bx + 14, by + 4, bx + 6, by + 14, 1.9, RUNE[8], 4);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return runic_sling_pouch_hi;
},
function(){
const floating_water_hyacinth_hi = (() => {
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

  const LEAF  = mkRamp(["#133d1e","#286b33","#4ca84a","#87db6b","#d0ffa3"]);
  const PURP  = mkRamp(["#341654","#66309c","#9c5cd4","#cca1f0","#f5e3ff"]);
  const WATER = mkRamp(["#1c5e8c","#3ea2d4","#9ee6ff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48, ph = t / 48 * Math.PI * 2, bob = Math.round(Math.sin(ph) * 5);
    hEllipse(b, 82, 128, 52 + Math.sin(ph) * 4, 11.5, WATER[3], 1);
    hEllipse(b, 82, 128, 39, 7.5, WATER[7], 1);
    for (let k = -2; k <= 2; k++) hCurve(b, 82 + k * 11, 114 + bob, 82 + k * 13 + Math.sin(ph + k) * 4, 128, 82 + k * 11, 141, 2.2, hex("#3d2d3d"), 2, 12);
    for (const [bx, by, rx, ry] of [[46,105,17,14],[68,112,16,13],[96,112,16,13],[119,105,17,14]]) {
      hEllipse(b, bx, by + bob, rx, ry, (u, v, x, y) => sampleR(LEAF, light3D(u, v) + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.08, x, y), 3);
    }
    for (const [lx, ly, rx, ry] of [[39,82,19,14],[125,82,19,14],[62,78,16,18],[102,78,16,18]]) {
      hEllipse(b, lx, ly + bob, rx, ry, (u, v, x, y) => sampleR(LEAF, light3D(u, v) + (snoise(x * 0.2, y * 0.2) - 0.5) * 0.08, x, y), 4);
      hLine(b, lx - rx * 0.55, ly + bob, lx + rx * 0.55, ly + bob, 1.3, LEAF[8], 4);
    }
    hRRect(b, 79, 50 + bob, 6.5, 55, 0, LEAF[3], 5);
    for (const [fx, fy] of [[82,34],[66,48],[98,48],[68,64],[96,64],[82,55]]) {
      hEllipse(b, fx, fy + bob, 12, 9.5, (u, v, x, y) => sampleR(PURP, light3D(u, v) * 0.8 + 0.2, x, y), 6);
      hDisc(b, fx, fy + bob, 3.2, hex("#ffda4f"), 6);
    }

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return floating_water_hyacinth_hi;
}
]);
