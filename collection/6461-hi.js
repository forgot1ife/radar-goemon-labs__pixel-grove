window.pixelBatch("6461-hi",[
function(){
const wooden_spice_cabinet_hi = (() => {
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
  const GLASS = mkRamp(["#6e94b0","#a8cee3","#e0f4fc","#ffffff"]);
  const RED = mkRamp(["#661212","#ad2622","#e64c3c","#ff967f"]);
  const YEL = mkRamp(["#7a4c0a","#c98916","#f5be2c","#fff08a"]);
  const GRN = mkRamp(["#113d1e","#246e34","#45ad4f","#96eb85"]);
  const CORK = mkRamp(["#613c1d","#9e6b3a","#d4a068"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, hop = (t < 10) ? Math.round(Math.sin(t / 10 * Math.PI) * 9) : 0;
    const tilt = (t < 10) ? Math.round(Math.sin(t / 10 * Math.PI * 2) * 2) : 0;
    hRRect(b, 25, 30, 114, 112, 7, (_u, v, x, y) => sampleR(WOOD, 0.65 - v * 0.35 + (snoise(x * 0.1, y * 0.35) - 0.5) * 0.16, x, y), 1);
    hRRect(b, 34, 39, 96, 93, 2, (_u, _v, x, y) => sampleR(WOOD, (x % 20 === 0 ? 0.08 : 0.25) + (snoise(x * 0.3, y * 0.08) - 0.5) * 0.1, x, y), 1);
    hRRect(b, 21, 27, 122, 9.5, 2, (_u, v, x, y) => sampleR(WOOD, 0.88 - v * 0.45, x, y), 2);
    hRRect(b, 25, 80, 114, 9.5, 2, (_u, v, x, y) => sampleR(WOOD, 0.88 - v * 0.52, x, y), 2);
    hRRect(b, 21, 132, 122, 12, 2, (_u, v, x, y) => sampleR(WOOD, 0.85 - v * 0.5, x, y), 2);

    function jar(x, y, ramp, sp) {
      hRRect(b, x, y, 23, 32, 5, (u, _v, px, py) => sampleR(GLASS, u < 0.2 ? 0.92 : 0.48, px, py), 3);
      hRRect(b, x + 2, y + 9, 19, 21, 2, (u, _v, px, py) => sampleR(ramp, 0.85 - u * 0.55 + (hash2(px, py) - 0.5) * 0.14, px, py), 3);
      hRRect(b, x + 2, y + 16, 19, 9.5, 0, hex("#f7f0dc"), 3);
      hRRect(b, x + 7, y + 18, 9, 5, 0, ramp[5], 3);
      hLine(b, x + 5, y + 4, x + 5, y + 25, 1.4, hex("#ffffff"), 3);
      hRRect(b, x + 4.5, y - 6.5, 14, 7, 1, (_u, v, px, py) => sampleR(CORK, 0.85 - v * 0.5, px, py), 3);
      if (sp) hStar(b, x + 11.5, y - 14, 6, hex("#d9f4ff"), hex("#ffffff"), 9);
    }
    jar(39, 48, RED, false); jar(71 + tilt, 48 - hop, YEL, hop > 2 || (t >= 18 && t < 24)); jar(102, 48, GRN, false);
    jar(39, 100, GRN, false); jar(71, 100, RED, false); jar(102, 100, YEL, false);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_spice_cabinet_hi;
},
function(){
const prismatic_light_box_hi = (() => {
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

  const BOX   = mkRamp(["#12131f","#272b3d","#434b66","#6e7a99","#a2b0cc"]);
  const PRISM = mkRamp(["#20587d","#52a3cc","#9cdcf5","#dcf6ff","#ffffff"]);
  const RB    = [hex("#ff4545"), hex("#ff9632"), hex("#ffe63b"), hex("#47d466"), hex("#3896ff")];
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, sway = Math.sin(t / 36 * Math.PI * 2) * 5.5;
    for (let k = 0; k < 5; k++) {
      hLine(b, 89, 75 + (k - 2) * 3, 148, 50 + k * 18 + sway * (k * 0.25 + 0.5), 4.0, RB[k], 9);
    }
    hLine(b, 46, 80, 78, 77, 4.0, hex("#ffffff"), 9);
    hRRect(b, 16, 57, 37, 50, 5, (_u, v, x, y) => sampleR(BOX, 0.85 - v * 0.65 + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.08, x, y), 1);
    hRRect(b, 48, 75, 6, 11, 1, hex("#ffffff"), 1);
    hDisc(b, 30, 62, 3.2, hex("#ff6b52"), 1);
    hPoly(b, [[84,43],[57,112],[114,112]], (u, v, x, y) => sampleR(PRISM, v > 0.85 ? 0.16 : u < 0.28 ? 0.96 : 0.55 + Math.abs(u - v * 0.65) * 0.3, x, y), 2);
    hLine(b, 73, 78, 93, 75, 3.2, hex("#ffffff"), 2);
    if (t % 18 < 9) hStar(b, 134, 57 + sway, 6, RB[1], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return prismatic_light_box_hi;
},
function(){
const retro_step_pedometer_hi = (() => {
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

  const YEL  = mkRamp(["#7d480a","#bd7c16","#ebad28","#ffd64a","#fff4ad"]);
  const DARK = mkRamp(["#1a1e29","#333b4d","#57627a","#8895b0"]);
  const LCD  = mkRamp(["#809472","#a8ba95","#d1e0be"]);
  const RED  = mkRamp(["#8c1a1e","#d93232","#ff7f70"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    const hop = Math.round(Math.abs(Math.sin(ph * 2)) * 10), tilt = Math.round(Math.sin(ph * 2) * 3);
    const tick = (t % 18 < 9) ? -1 : 1;
    hRRect(b, 50 + tilt, 25 - hop, 55, 21, 7, (_u, v, x, y) => sampleR(DARK, 0.78 - v * 0.5, x, y), 1);
    hRRect(b, 32 + tilt, 36 - hop, 91, 96, 20, (u, v, x, y) => sampleR(YEL, light3D(u * 1.4 - 0.7, v * 1.4 - 0.7) + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.05, x, y), 2);
    hRRect(b, 43 + tilt, 50 - hop, 68, 39, 7, DARK[1], 2);
    hRRect(b, 48 + tilt, 55 - hop, 59, 30, 5, (_u, v, x, y) => sampleR(LCD, 0.35 + v * 0.6, x, y), 2);
    const sc = Math.floor(t / 9) % 4;
    const digs = [
      [[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[2,2],[0,3],[2,3],[0,4],[1,4],[2,4]],
      [[0,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2],[2,3],[2,4]],
      [[0,0],[1,0],[2,0],[2,1],[0,2],[1,2],[2,2],[0,3],[0,4],[1,4],[2,4]],
      [[0,0],[1,0],[2,0],[2,1],[1,2],[2,2],[2,3],[0,4],[1,4],[2,4]]
    ];
    for (let d = 0; d < 3; d++) for (const [px, py] of digs[(d + (d === 2 ? sc : 0)) % 4]) hRRect(b, 56 + tilt + d * 16 + px * 3, 63 - hop + py * 3, 3, 3, 0, DARK[0], 2);
    hRRect(b, 121 + tilt, 62 - hop, 9.5, 18, 3, (_u, v, x, y) => sampleR(RED, 0.85 - v * 0.5, x, y), 3);
    hRRect(b, 50 + tilt, 98 - hop, 55, 21, 7, DARK[2], 2);
    hRRect(b, 55 + tilt, 102 - hop, 46, 12, 2, LCD[8], 2);
    hLine(b, 78 + tilt, 112 - hop, 78 + tilt + tick * 12, 103 - hop, 2.2, RED[5], 2);
    if (hop >= 7) { hStar(b, 27, 125, 5, hex("#ffcf4a"), hex("#fff9d9"), 9); hStar(b, 128, 123, 5, hex("#ffcf4a"), hex("#fff9d9"), 9); }

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return retro_step_pedometer_hi;
},
function(){
const park_bicycle_pump_hi = (() => {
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

  const RED   = mkRamp(["#520f16","#911a20","#cc2c2e","#ed5247","#ff9c8a"]);
  const METAL = mkRamp(["#2f3747","#5e6d85","#99abc4","#d4e1f0","#ffffff"]);
  const HOSE  = mkRamp(["#171824","#2c2f40","#4e556e"]);
  const AIR   = mkRamp(["#a6e6ff","#dcf8ff","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    const pump = 0.5 + 0.5 * Math.sin(ph), down = Math.round(pump * 27);
    hRRect(b, 32, 130, 68, 14, 4, (_u, v, x, y) => sampleR(METAL, 0.72 - v * 0.55, x, y), 1);
    hRRect(b, 48, 62, 36, 73, 7, (u, _v, x, y) => sampleR(RED, 0.9 - u * 0.72 + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.06, x, y), 2);
    hDisc(b, 66, 82, 12, (u, v, x, y) => sampleR(METAL, light3D(u, v), x, y), 2);
    hDisc(b, 66, 82, 8.2, hex("#f7fbff"), 2);
    const ga = -2.2 + pump * 2.8;
    hLine(b, 66, 82, 66 + Math.cos(ga) * 6.5, 82 + Math.sin(ga) * 6.5, 1.3, RED[5], 2);
    hRRect(b, 46, 55, 41, 9.5, 3, (_u, v, x, y) => sampleR(METAL, 0.92 - v * 0.6, x, y), 2);

    const hy = 25 + down;
    hRRect(b, 62, hy + 4, 9, Math.max(4, 55 - hy), 1, (u, _v, x, y) => sampleR(METAL, 0.85 - u * 0.45, x, y), 3);
    hRRect(b, 36, hy, 59, 13, 6, (_u, v, x, y) => sampleR(HOSE, 0.85 - v * 0.65, x, y), 4);
    hCurve(b, 84, 107, 114, 141, 123, 93, 5.0, (_t, x, y) => sampleR(HOSE, 0.45 + Math.sin(x * 0.3) * 0.15, x, y), 5, 26);
    hRRect(b, 116, 80, 14, 16, 3, (_u, v, x, y) => sampleR(mkRamp(["#8c5812","#e6b038","#fff2a3"]), 0.85 - v * 0.55, x, y), 5);
    for (let k = 0; k < 3; k++) {
      const p = (t / 36 + k * 0.33) % 1;
      hDisc(b, 123 + Math.sin(p * Math.PI * 2 + k) * 6, 68 - p * 40, 6.2 - p * 3.0, (u, v, x, y) => sampleR(AIR, 0.65 + light3D(u, v) * 0.35, x, y), 9);
    }

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return park_bicycle_pump_hi;
},
function(){
const snowy_village_bridge_hi = (() => {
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

  const SKY   = mkRamp(["#0f152b","#1c2a52","#32497a","#5471a6"]);
  const SNOW  = mkRamp(["#8ea6c7","#bfd3eb","#e3eefc","#ffffff"]);
  const STONE = mkRamp(["#34394d","#5c647d","#8a92ad","#bec6db"]);
  const WATER = mkRamp(["#10213d","#1e3d6b","#38689e","#73aedb"]);
  const WOOD  = mkRamp(["#3d2820","#6e4f3d","#a67c60"]);
  const GLOW  = mkRamp(["#b84e12","#f08e24","#ffcf4a","#fff8bd"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48, ph = t / 48 * Math.PI * 2;
    const fl = (t % 12 < 6) ? 0.92 : 0.62;
    hDisc(b, 82, 82, 64, (_u, v, x, y) => sampleR(SKY, 0.15 + (v + 1) * 0.38 + (snoise(x * 0.08, y * 0.08) - 0.5) * 0.1, x, y), 1);
    hDisc(b, 109, 46, 10.5, GLOW[9], 1); hDisc(b, 114, 41, 9.5, SKY[1], 1);
    function cottage(x, y, w, h) {
      hRRect(b, x, y, w, h, 0, (_u, v, px, py) => sampleR(WOOD, 0.72 - v * 0.3, px, py), 1);
      hPoly(b, [[x - 4, y + 2],[x + w / 2, y - 18],[x + w + 4, y + 2]], (_u, v, px, py) => sampleR(SNOW, 0.96 - v * 0.32, px, py), 1);
      hRRect(b, x + 7, y + 9, 9.5, 9.5, 0, sampleR(GLOW, fl, x, y), 1);
    }
    cottage(36, 73, 30, 27); cottage(71, 66, 32, 32); cottage(105, 78, 25, 23);
    for (let y = 105; y <= 143; y++) for (let x = 23; x <= 141; x++) {
      if (Math.hypot(x - 82, y - 82) > 64) continue;
      const rip = Math.sin(x * 0.25 + ph * 2 + y * 0.6) > 0.62;
      hset(b, x, y, sampleR(WATER, rip ? 0.85 : (y > 125 ? 0.12 : 0.42), x, y), 1);
    }
    for (let y = 114; y <= 135; y += 4) hLine(b, 75 + Math.sin(ph + y) * 3, y, 87 + Math.sin(ph + y) * 3, y, 1.0, GLOW[4], 1);
    hEllipse(b, 36, 109, 27, 13, (u, v, x, y) => sampleR(SNOW, light3D(u, v) * 0.6 + 0.4, x, y), 1);
    hEllipse(b, 128, 109, 27, 13, (u, v, x, y) => sampleR(SNOW, light3D(u, v) * 0.6 + 0.4, x, y), 1);
    for (let x = 25; x <= 139; x++) {
      const u = (x - 82) / 57, topY = 93 + u * u * 16;
      const botY = 119 + (Math.abs(u) < 0.62 ? -Math.sqrt(Math.max(0, 1 - (u / 0.62) ** 2)) * 20 : 9);
      for (let y = Math.round(topY); y <= Math.round(botY); y++) {
        const mortar = (x + (y % 8 > 3 ? 5 : 0)) % 11 === 0 || y % 7 === 0;
        hset(b, x, y, mortar ? STONE[0] : (y < topY + 4 ? SNOW[9] : sampleR(STONE, 0.55 + (snoise(x * 0.3, y * 0.3) - 0.5) * 0.25, x, y)), 1);
      }
    }
    for (let k = 0; k < 18; k++) {
      const fx = 30 + ((k * 39 + Math.round(Math.sin(ph + k) * 7)) % 104);
      const fy = 28 + ((k * 25 + t * 2) % 108);
      if (Math.hypot(fx - 82, fy - 82) < 60) hDisc(b, fx, fy, k % 3 === 0 ? 2.4 : 1.5, SNOW[9], 1);
    }
    for (let y = 0; y < sz; y++) for (let x = 0; x < sz; x++) if (Math.hypot(x - 82, y - 82) > 64) { b.c[y * sz + x] = 0; b.g[y * sz + x] = 0; }

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return snowy_village_bridge_hi;
},
function(){
const wind_geyser_vent_hi = (() => {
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

  const ROCK = mkRamp(["#28242e","#4a4452","#736b78","#9e949c","#ccc2c4"]);
  const MOSS = mkRamp(["#1b3d1e","#356e32","#5eab44","#a3e36b"]);
  const WIND = mkRamp(["#8bc5e6","#c2e7fa","#effaff","#ffffff"]);
  const LEAF = mkRamp(["#2e7d32","#6bc74c","#b8f77c"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36;
    for (let s = 0; s < 3; s++) {
      const sp = (t / 36 + s * 0.33) % 1;
      for (let y = 100; y >= 23; y--) {
        const h = (100 - y) / 77, ang = h * 10 - sp * Math.PI * 4 + s * 2.1;
        if (Math.cos(ang) > -0.3) hDisc(b, 82 + Math.sin(ang) * (16 + h * 32), y, h > 0.7 ? 2.5 : 3.8, sampleR(WIND, 0.9 - h * 0.55, 82, y), 9);
      }
    }
    for (let l = 0; l < 3; l++) {
      const lp = (t / 36 + l * 0.33) % 1;
      hEllipse(b, 82 + Math.sin(lp * Math.PI * 4 + l * 2) * (14 + lp * 25), 96 - lp * 70, 6.4, 3.6, (_u, v, x, y) => sampleR(LEAF, 0.85 - v * 0.45, x, y), 9);
    }
    hEllipse(b, 82, 116, 57, 26, (u, v, x, y) => sampleR(ROCK, light3D(u, v * 0.9) + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.18, x, y), 1);
    hEllipse(b, 82, 109, 32, 13, hex("#131521"), 1);
    hEllipse(b, 82, 109, 17, 6.5, WIND[9], 9);
    for (const [rx, ry, rr] of [[41,105,14],[55,123,12.5],[109,123,14],[123,105,12.5],[82,127,14]]) {
      hEllipse(b, rx, ry, rr, rr * 0.65, (u, v, x, y) => sampleR(v < -0.25 ? MOSS : ROCK, light3D(u, v) + (snoise(x * 0.3, y * 0.3) - 0.5) * 0.15, x, y), 2);
    }

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wind_geyser_vent_hi;
},
function(){
const embroidered_folk_apron_hi = (() => {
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

  const CLOTH = mkRamp(["#8fa2bd","#bccbe0","#dde6f2","#f2f6fc","#ffffff"]);
  const RED   = mkRamp(["#69121a","#ab242a","#e0423e","#ff8f80"]);
  const BLUE  = mkRamp(["#102b59","#24529e","#4885d9","#8fc2fa"]);
  const GOLD  = hex("#f0ba3c");
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48, sway = Math.sin(t / 48 * Math.PI * 2) * 5.5;
    hCurve(b, 43, 39, 25, 55 + sway * 0.6, 18 + sway, 87, 6.0, (_t, x, y) => sampleR(RED, 0.62, x, y), 2, 20);
    hCurve(b, 121, 39, 139, 55 - sway * 0.4, 141 + sway, 89, 6.0, (_t, x, y) => sampleR(RED, 0.48, x, y), 2, 20);
    for (let y = 36; y <= 137; y++) {
      const v = (y - 36) / 101, hw = 36 + v * 27, sx = Math.sin(v * Math.PI * 0.9) * sway * 0.9;
      for (let x = Math.round(82 + sx - hw); x <= Math.round(82 + sx + hw); x++) {
        const u = (x - (82 + sx)) / hw;
        const weave = (hash2(x >> 1, y >> 1) - 0.5) * 0.04;
        hset(b, x, y, y > 132 ? RED[5] : sampleR(CLOTH, 0.68 + Math.sin(u * Math.PI * 3.5) * 0.24 + weave, x, y), 1);
      }
    }
    hRRect(b, 41, 27, 82, 16, 4, (_u, v, x, y) => sampleR(CLOTH, 0.95 - v * 0.35, x, y), 3);
    for (let x = 46; x <= 118; x += 9) hDisc(b, x, 33, 2, RED[5], 3);
    const px = 82 + sway * 0.35;
    hRRect(b, px - 18, 57, 36, 30, 6, (_u, v, x, y) => sampleR(CLOTH, 0.96 - v * 0.25, x, y), 4);
    hDisc(b, px, 73, 5, RED[5], 4); hDisc(b, px, 73, 1.8, GOLD, 4);
    const bx = 82 + sway * 0.72;
    hLine(b, bx - 50, 98, bx + 50, 98, 2.2, BLUE[5], 1);
    hLine(b, bx - 54, 123, bx + 54, 123, 2.2, BLUE[5], 1);
    for (let i = -2; i <= 2; i++) {
      const fx = bx + i * 20, fy = 110;
      if (Math.abs(i) % 2 === 0) {
        hDisc(b, fx, fy - 5, 3.2, RED[5], 1); hDisc(b, fx, fy + 5, 3.2, RED[5], 1);
        hDisc(b, fx - 5, fy, 3.2, RED[5], 1); hDisc(b, fx + 5, fy, 3.2, RED[5], 1);
        hDisc(b, fx, fy, 2.2, GOLD, 1);
      } else {
        hPoly(b, [[fx,fy-6.5],[fx+6.5,fy],[fx,fy+6.5],[fx-6.5,fy]], BLUE[5], 1);
        hDisc(b, fx, fy, 2.2, hex("#ffffff"), 1);
      }
    }

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return embroidered_folk_apron_hi;
},
function(){
const sparkling_elderflower_hi = (() => {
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

  const GLASS = mkRamp(["#3e6382","#79a6c4","#b5d9ed","#e0f4fc","#ffffff"]);
  const SODA  = mkRamp(["#8c6618","#c9a232","#f0d463","#fff09e","#fffbe0"]);
  const LEAF  = mkRamp(["#22592c","#4ca64a","#94e07c"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    hEllipse(b, 82, 139, 30, 7.5, (_u, v, x, y) => sampleR(GLASS, 0.72 - v * 0.45, x, y), 1);
    hRRect(b, 75, 107, 14, 32, 0, (u, _v, x, y) => sampleR(GLASS, u < 0.35 ? 0.92 : 0.45, x, y), 1);
    hPoly(b, [[41,39],[123,39],[114,107],[50,107]], (u, _v, x, y) => sampleR(GLASS, u < 0.16 ? 0.9 : u > 0.84 ? 0.25 : 0.65, x, y), 2);
    for (let y = 57; y <= 105; y++) {
      const v = (y - 39) / 68, hw = 36 - v * 8;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const u = (x - (82 - hw)) / (hw * 2), surf = 57 + Math.sin(u * Math.PI * 2 + ph) * 2.5;
        if (y >= surf) hset(b, x, y, sampleR(SODA, y < surf + 4 ? 0.96 : (0.78 - v * 0.38 - Math.abs(u - 0.35) * 0.25), x, y), 2);
      }
    }
    for (let k = 0; k < 12; k++) {
      const bp = (t / 36 + k * 0.09) % 1;
      hDisc(b, 58 + ((k * 13) % 48), 103 - bp * 45, 2.2, hex("#ffffff"), 2);
    }
    for (const [fx, fy] of [[66,57],[96,52]]) {
      for (let p = 0; p < 5; p++) {
        const a = p / 5 * Math.PI * 2 - Math.PI / 2;
        hDisc(b, fx + Math.cos(a) * 5.2, fy + Math.sin(a) * 5.2, 3.2, hex("#ffffff"), 3);
      }
      hDisc(b, fx, fy, 2.5, hex("#ffd438"), 3);
    }
    hEllipse(b, 107, 39, 9, 4.5, (_u, v, x, y) => sampleR(LEAF, 0.8 - v * 0.4, x, y), 3);
    hEllipse(b, 82, 39, 41, 8.2, (_u, v, x, y) => sampleR(GLASS, 0.88 - v * 0.4, x, y), 2);
    hEllipse(b, 82, 39, 36, 5.0, SODA[8], 2);
    hLine(b, 50, 50, 55, 98, 2.5, hex("#ffffff"), 2);
    if (t % 12 < 6) hStar(b, 80, 25, 5, SODA[9], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return sparkling_elderflower_hi;
},
function(){
const wooden_rolling_duck_hi = (() => {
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

  const YEL  = mkRamp(["#7a490c","#bd7e14","#eba926","#ffd449","#fff4ad"]);
  const RED  = mkRamp(["#591015","#9e2226","#d93c36","#ff806e"]);
  const WOOD = mkRamp(["#3d2010","#6e4022","#a86a38","#e0a86a"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 24, ph = t / 24 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 2.5), flap = Math.round(Math.sin(ph * 2) * 4);
    hLine(b, 23, 27, 71, 93 + bob, 5.0, (_t, x, y) => sampleR(WOOD, 0.72 + (snoise(x * 0.3, y * 0.1) - 0.5) * 0.15, x, y), 1);
    hDisc(b, 23, 27, 9.2, (u, v, x, y) => sampleR(RED, light3D(u, v), x, y), 2);
    hEllipse(b, 82 + Math.cos(ph) * 25, 128 + Math.sin(ph) * 11, 12.5, 6.2, RED[2], 3);
    hEllipse(b, 80, 96 + bob, 37, 26, (u, v, x, y) => sampleR(YEL, light3D(u * 0.9, v * 0.9) + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.06, x, y), 4);
    hPoly(b, [[43,87+bob],[32,71+bob],[59,80+bob]], YEL[6], 4);
    hEllipse(b, 77, 93 + bob - flap, 19.5, 11.5, (u, v, x, y) => sampleR(YEL, light3D(u, v) * 0.85 + 0.12, x, y), 5);
    hDisc(b, 107, 66 + bob, 21, (u, v, x, y) => sampleR(YEL, light3D(u, v), x, y), 6);
    hEllipse(b, 130, 68 + bob, 13, 7.5, (_u, v, x, y) => sampleR(RED, 0.75 - v * 0.4, x, y), 6);
    hDisc(b, 112, 61 + bob, 4.5, K, 6); hDisc(b, 110, 59 + bob, 1.6, hex("#ffffff"), 6);
    hDisc(b, 82, 121, 17.5, (u, v, x, y) => sampleR(WOOD, light3D(u, v) + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.12, x, y), 7);
    hDisc(b, 82, 121, 5.5, WOOD[0], 7);
    hEllipse(b, 82 + Math.cos(ph + Math.PI) * 25, 128 + Math.sin(ph + Math.PI) * 11, 14, 7, (_u, v, x, y) => sampleR(RED, 0.8 - v * 0.45, x, y), 8);

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_rolling_duck_hi;
},
function(){
const curling_house_target_hi = (() => {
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

  const ICE   = mkRamp(["#7da3bf","#b8d6ed","#e0f2fc","#ffffff"]);
  const BLUE  = mkRamp(["#0f3466","#1d5ea8","#3a8ee0","#80c2f7"]);
  const RED   = mkRamp(["#63121a","#ab242a","#e0423e","#ff8f80"]);
  const STONE = mkRamp(["#292d38","#525866","#858d9e","#bcc4d4","#eef2f7"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48, cx = 91, cy = 98;
    const sl = t < 20 ? 1 - Math.pow(1 - t / 20, 3) : 1;
    const sx = 39 + sl * 52, sy = 62 + sl * 30;
    hEllipse(b, cx, cy + 7, 57, 35, BLUE[0], 1);
    hEllipse(b, cx, cy, 57, 34, (u, v, x, y) => sampleR(BLUE, 0.5 + light3D(u * 0.4, v * 0.4) * 0.45 + (snoise(x * 0.18, y * 0.18) - 0.5) * 0.08, x, y), 1);
    hEllipse(b, cx, cy, 42, 25.5, ICE[7], 1);
    hEllipse(b, cx, cy, 28.5, 17.5, (_u, _v, x, y) => sampleR(RED, 0.62, x, y), 1);
    hEllipse(b, cx, cy, 14.2, 8.8, ICE[9], 1);
    hLine(b, cx - 54, cy, cx + 54, cy, 0.9, hex("#7d9cb8"), 1);
    hLine(b, cx, cy - 33, cx, cy + 33, 0.9, hex("#7d9cb8"), 1);

    hEllipse(b, sx, sy + 11.5, 24, 11, STONE[0], 2);
    hEllipse(b, sx, sy + 4.5, 24, 12, (_u, v, x, y) => sampleR(STONE, 0.45 - v * 0.25 + (hash2(x, y) - 0.5) * 0.12, x, y), 2);
    hEllipse(b, sx, sy - 2, 22.5, 11, (u, v, x, y) => sampleR(STONE, light3D(u * 0.9, v * 0.9) + (hash2(x, y) - 0.5) * 0.1, x, y), 2);
    hEllipse(b, sx, sy - 4.5, 11, 5.2, RED[5], 3);
    hCurve(b, sx - 6.5, sy - 4.5, sx - 4.5, sy - 20, sx + 11.5, sy - 16, 4.4, (_t, x, y) => sampleR(RED, 0.72, x, y), 3, 18);
    hCurve(b, sx - 5, sy - 6.5, sx - 3, sy - 20, sx + 9.5, sy - 17, 1.5, RED[8], 3, 16);
    if (t >= 20 && t < 32) hStar(b, sx + 21, sy - 16, 6, ICE[9], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return curling_house_target_hi;
}
]);
