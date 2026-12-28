window.pixelBatch("6501-hi",[
function(){
const rowing_oar_pair_hi = (() => {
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

  const WOOD   = mkRamp(["#381e10","#784722","#b87a42","#edd095"]);
  const BLUE   = mkRamp(["#103363","#2464b5","#5ca3ed"]);
  const SPLASH = mkRamp(["#2288c7","#7cdbff","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, rowAng = Math.sin(t / 36 * Math.PI * 2) * 0.16;
    function oar(cx, cy, dir) {
      const a = dir * 0.72 + rowAng * dir, ca = Math.cos(a), sa = Math.sin(a);
      const tx = cx + sa * 59, ty = cy - ca * 59, bx = cx - sa * 36, by = cy + ca * 36;
      hLine(b, tx, ty, bx, by, 4.2, (_t, x, y) => sampleR(WOOD, 0.72, x, y), 1);
      hLine(b, tx, ty, cx + sa * 48, cy - ca * 48, 5.5, WOOD[0], 2);
      const p1x = bx - sa * 30, p1y = by + ca * 30, px = ca * 12, py = sa * 12;
      hPoly(b, [[bx-px*0.5,by-py*0.5],[bx+px*0.5,by+py*0.5],[p1x+px,p1y+py],[p1x-px,p1y-py]], (_u, v, x, y) => (v > 0.3 && v < 0.56) ? hex("#ffffff") : sampleR(BLUE, 0.72 - v * 0.35, x, y), 2);
    }
    oar(82, 75, -1); oar(82, 75, 1);
    for (let k = 0; k < 4; k++) {
      const p = (t / 36 + k * 0.25) % 1;
      hDisc(b, 46 + k * 23, 128 - Math.sin(p * Math.PI) * 16, 4.5, sampleR(SPLASH, 0.85, 82, 120), 9);
    }
    hEllipse(b, 82, 130, 52, 8.5, SPLASH[3], 1);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return rowing_oar_pair_hi;
},
function(){
const ceramic_moon_vase_hi = (() => {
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

  const PORC = mkRamp(["#7d90ab","#b8c7db","#e3ebf7","#ffffff"]);
  const STEM = mkRamp(["#1a4d26","#3e8f48","#7ad46a"]);
  const YEL  = mkRamp(["#a66b0e","#f0b826","#ffe86b","#fffbe0"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48, sway = Math.sin(t / 48 * Math.PI * 2) * 5;
    hRRect(b, 50, 130, 55, 14, 4, (_u, v, x, y) => sampleR(PORC, 0.48 - v * 0.2, x, y), 1);
    for (let y = 21; y <= 132; y++) for (let x = 21; x <= 141; x++) {
      const dOut = Math.hypot(x - 77, y - 77), dCut = Math.hypot(x - 98, y - 68);
      if (dOut <= 57 && dCut >= 40) hset(b, x, y, sampleR(PORC, light3D((x - 77) / 57, (y - 77) / 57) * 0.65 + 0.35, x, y), 2);
    }
    hCurve(b, 43, 46, 32, 77, 43, 112, 2.6, hex("#ffffff"), 2, 18);
    const fx = 112 + sway, fy = 50;
    hCurve(b, 93, 105, 105, 80, fx, fy + 4, 2.8, STEM[3], 3, 18);
    hEllipse(b, 112 + sway * 0.5, 80, 11, 5.8, (_u, v, x, y) => sampleR(STEM, 0.8 - v * 0.4, x, y), 3);
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * Math.PI * 2 + sway * 0.05;
      hDisc(b, fx + Math.cos(a) * 11.5, fy + Math.sin(a) * 11.5, 7.2, (u, v, x, y) => sampleR(YEL, light3D(u, v) * 0.6 + 0.4, x, y), 4);
    }
    hDisc(b, fx, fy, 5.8, hex("#965214"), 4);

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return ceramic_moon_vase_hi;
},
function(){
const mini_thumb_harp_hi = (() => {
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

  const WOOD  = mkRamp(["#381e10","#6e4022","#b3753d","#e6b06e","#fff0bd"]);
  const STEEL = mkRamp(["#3c4659","#7d8ea6","#cad7e8","#ffffff"]);
  const NOTE  = mkRamp(["#19639c","#54bdff","#e0f7ff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, pluck = Math.floor(t / 6) % 5, vib = (t % 6 < 3) ? 3.2 : 0;
    hRRect(b, 39, 39, 87, 100, 20, (u, _v, x, y) => sampleR(WOOD, 0.82 - u * 0.42 + (snoise(x * 0.3, y * 0.08) - 0.5) * 0.16, x, y), 1);
    hDisc(b, 82, 105, 21, WOOD[0], 1); hDisc(b, 82, 105, 16, hex("#211009"), 1);
    hRRect(b, 50, 52, 64, 9.5, 3, STEEL[4], 2);
    const lens = [36, 46, 55, 46, 36];
    for (let i = 0; i < 5; i++) {
      const tx = 59 + i * 11.5, dx = i === pluck ? vib : 0;
      hRRect(b, tx - 3.2 + dx, 55, 6.8, lens[i], 2.2, i === pluck ? STEEL[9] : (_u, v, x, y) => sampleR(STEEL, 0.88 - v * 0.35, x, y), 3);
    }
    const np = (t % 18) / 18;
    hDisc(b, 100 + np * 23, 46 - np * 27, 5.2, NOTE[5], 9);
    hLine(b, 103 + np * 23, 46 - np * 27, 103 + np * 23, 30 - np * 27, 2.0, NOTE[2], 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return mini_thumb_harp_hi;
},
function(){
const raw_malachite_slice_hi = (() => {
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

  const GREEN = mkRamp(["#092618","#144d30","#267d47","#4cb866","#9ef098","#e6ffe8"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48, sheen = 23 + (t / 48) * 132;
    hEllipse(b, 82, 96, 55, 41, hex("#24242b"), 1);
    for (let y = 32; y <= 125; y++) for (let x = 25; x <= 139; x++) {
      const u = (x - 82) / 55, v = (y - 78) / 43;
      if (Math.hypot(u, v) <= 0.96 + Math.sin(u * 3.1) * 0.14 + Math.cos(v * 2.5) * 0.1) {
        const ring = Math.min(Math.hypot((x - 64) * 0.9, y - 78), Math.hypot((x - 102) * 1.1, y - 84) * 1.15);
        const val = 0.25 + (Math.sin(ring * 0.55) * 0.5 + 0.5) * 0.62;
        const ds = Math.abs(x + (y - 78) * 0.5 - sheen);
        hset(b, x, y, ds < 5.5 ? hex("#f0fff2") : sampleR(GREEN, ds < 10 ? Math.max(val, 0.85) : val, x, y), 2);
      }
    }
    if (t % 24 < 6) hStar(b, 62, 57, 6, GREEN[8], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return raw_malachite_slice_hi;
},
function(){
const bamboo_rice_paddle_stand_hi = (() => {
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

  const BAMB = mkRamp(["#5e3e16","#9e722e","#d6a84e","#f7db88","#fff4c2"]);
  const PORC = mkRamp(["#8598b3","#c4d4e8","#eef4fc","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, sway = Math.sin(t / 36 * Math.PI * 2) * 0.12;
    const ca = Math.cos(sway), sa = Math.sin(sway);
    const rot = (lx, ly) => [82 + lx * ca - ly * sa, 123 + lx * sa + ly * ca];
    hEllipse(b, 82, 132, 39, 12, PORC[1], 1);
    hEllipse(b, 82, 125, 39, 11, (_u, v, x, y) => sampleR(PORC, 0.96 - v * 0.3, x, y), 1);
    for (let ly = -100; ly <= 0; ly++) {
      const v = (ly + 100) / 100, hw = v < 0.56 ? (9.5 + Math.sin(v / 0.56 * Math.PI) * 21) : 9.5;
      for (let lx = -Math.round(hw); lx <= Math.round(hw); lx++) {
        const p = rot(lx, ly), dimp = v < 0.52 && ((lx + 40) % 9 === 0) && ((ly + 120) % 9 === 0);
        hset(b, p[0], p[1], dimp ? BAMB[1] : sampleR(BAMB, 0.85 - (lx + hw) / (hw * 2) * 0.45 + (snoise(p[0] * 0.3, p[1] * 0.08) - 0.5) * 0.1, p[0], p[1]), 2);
      }
    }
    hEllipse(b, 82, 123, 26, 8.2, PORC[8], 3); hEllipse(b, 82, 123, 14, 4.2, PORC[1], 3);

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return bamboo_rice_paddle_stand_hi;
},
function(){
const ember_phoenix_spiral_hi = (() => {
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

  const EMBER = mkRamp(["#6e0f0c","#bd2e14","#f06e1e","#ffaf2b","#ffe65c","#fffbe0"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    for (let s = 0; s < 2; s++) {
      for (let k = 0; k < 48; k++) {
        const v = k / 47, ang = v * Math.PI * 5 - ph * 2 + s * Math.PI;
        const px = 82 + Math.cos(ang) * ((1 - v * 0.65) * 41), py = 134 - v * 105;
        const front = Math.sin(ang) >= -0.2;
        hDisc(b, px, py, front ? 7.2 - v * 3 : 4.5, sampleR(EMBER, front ? (0.35 + v * 0.6) : 0.14, px, py), 1);
      }
    }
    for (let i = 0; i < 6; i++) {
      const sp = (t / 36 + i * 0.17) % 1;
      hDisc(b, 82 + Math.sin(sp * 9 + i * 2) * (36 - sp * 23), 128 - sp * 102, 3.5, EMBER[8], 9);
    }
    hStar(b, 82, 34, 10 + Math.round(Math.sin(ph * 2) * 3), EMBER[7], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return ember_phoenix_spiral_hi;
},
function(){
const vintage_milk_float_hi = (() => {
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

  const WHITE = mkRamp(["#889bb5","#c4d4e8","#eaf1fa","#ffffff"]);
  const BLUE  = mkRamp(["#103363","#2464b5","#5ca3ed"]);
  const GLASS = mkRamp(["#385c7d","#80bce0","#d8f4ff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 24, ph = t / 24 * Math.PI * 2;
    const chug = Math.round(Math.sin(ph * 2) * 2), clink = Math.round(Math.cos(ph * 2) * 2);
    hRRect(b, 25, 80 + chug, 55, 34, 4, BLUE[1], 1);
    for (let i = 0; i < 4; i++) {
      hRRect(b, 32 + i * 11.5, 66 + chug + (i % 2 ? clink : -clink), 9, 23, 0, WHITE[9], 2);
      hRRect(b, 34 + i * 11.5, 62 + chug + (i % 2 ? clink : -clink), 5, 5, 0, BLUE[7], 2);
    }
    hRRect(b, 80, 52 + chug, 52, 62, 11, (_u, v, x, y) => sampleR(WHITE, 0.96 - v * 0.4, x, y), 3);
    hRRect(b, 23, 100 + chug, 112, 18, 4, (_u, v, x, y) => v < 0.45 ? WHITE[8] : sampleR(BLUE, 0.65 - v * 0.25, x, y), 3);
    hRRect(b, 93, 62 + chug, 32, 25, 6, (_u, v, x, y) => sampleR(GLASS, 0.85 - v * 0.55, x, y), 3);
    hLine(b, 98, 64 + chug, 107, 82 + chug, 2.2, hex("#ffffff"), 3);
    hDisc(b, 128, 100 + chug, 6.8, hex("#ffcf4a"), 4); hDisc(b, 126, 98 + chug, 2.2, hex("#fff7b8"), 4);
    hRRect(b, 91, 43 + chug, 16, 9, 3, BLUE[7], 3);
    for (const wx of [48, 107]) {
      hDisc(b, wx, 125, 14, hex("#1d1e2b"), 5); hDisc(b, wx, 125, 7.2, WHITE[6], 5);
      hDisc(b, wx + Math.cos(ph * 2) * 5, 125 + Math.sin(ph * 2) * 5, 1.8, hex("#474d61"), 5);
    }
    if (t % 12 < 6) hDisc(b, 16, 114, 4.8, WHITE[9], 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return vintage_milk_float_hi;
},
function(){
const mana_flask_slot_hi = (() => {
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

  const FRAME = mkRamp(["#171424","#2e2942","#524a70","#8e85ad"]);
  const MANA  = mkRamp(["#0f347a","#1d6cd4","#47adff","#c7f4ff","#ffffff"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 36, ph = t / 36 * Math.PI * 2;
    hRRect(b, 16, 46, 132, 77, 11, (_u, v, x, y) => sampleR(FRAME, 0.85 - v * 0.6 + (snoise(x * 0.25, y * 0.25) - 0.5) * 0.12, x, y), 1);
    for (let s = 0; s < 3; s++) {
      const sx = 25 + s * 41, fx = sx + 17;
      hRRect(b, sx, 55, 34, 59, 6, hex("#0e0c17"), 1);
      hRRect(b, fx - 6, 64, 12, 9, 0, hex("#c7e2f5"), 2);
      hRRect(b, fx - 7, 62, 14, 5, 0, hex("#c28e54"), 2);
      hDisc(b, fx, 89, 13.2, hex("#7a99b8"), 2);
      const lvl = s === 0 ? 0.55 + Math.sin(ph) * 0.15 : s === 1 ? 0.82 : 0.4;
      for (let y = 77; y <= 100; y++) for (let x = fx - 11; x <= fx + 11; x++) {
        if (Math.hypot(x - fx, y - 89) <= 10.8 && y >= 100 - lvl * 23 + (s === 0 ? Math.sin(x * 0.35 + ph * 2) * 2.2 : 0)) {
          hset(b, x, y, sampleR(MANA, y < 103 - lvl * 23 ? 0.92 : (0.65 - (y - 77) / 40), x, y), 2);
        }
      }
      hDisc(b, fx - 6, 84, 2.2, hex("#ffffff"), 2);
    }
    hStar(b, 41 + Math.sin(ph) * 4, 36 - (t % 18) / 18 * 10, 5, MANA[6], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return mana_flask_slot_hi;
},
function(){
const timber_watch_gate_hi = (() => {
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

  const WOOD = mkRamp(["#30180d","#5e341b","#9e5e32","#d49257","#f0c78c"]);
  const FLAG = mkRamp(["#5e1217","#b32626","#f05d4f","#ffaba0"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 24, wave = Math.sin(t / 24 * Math.PI * 2) * 5;
    for (let x = 27; x <= 59; x += 9.5) {
      hRRect(b, x, 55, 9.5, 82, 2, (u, _v, px, py) => sampleR(WOOD, 0.78 - u * 0.42 + (snoise(px * 0.3, py * 0.1) - 0.5) * 0.12, px, py), 1);
      hPoly(b, [[x,55],[x+4.8,43],[x+9.5,55]], WOOD[6], 1);
    }
    for (let x = 100; x <= 132; x += 9.5) {
      hRRect(b, x, 55, 9.5, 82, 2, (u, _v, px, py) => sampleR(WOOD, 0.72 - u * 0.42, px, py), 1);
      hPoly(b, [[x,55],[x+4.8,43],[x+9.5,55]], WOOD[6], 1);
    }
    hRRect(b, 55, 66, 55, 23, 0, (_u, v, x, y) => sampleR(WOOD, 0.8 - v * 0.45, x, y), 2);
    hRRect(b, 71, 71, 23, 14, 0, (t % 12 < 6) ? hex("#ffe67d") : hex("#ffaa2b"), 2);
    hLine(b, 82, 25, 82, 66, 2.6, WOOD[0], 3);
    hPoly(b, [[84,25],[128,34+wave],[84,46]], (_u, v, x, y) => sampleR(FLAG, 0.82 - v * 0.45, x, y), 3);
    hRRect(b, 55, 89, 55, 48, 0, hex("#2b180e"), 1);
    for (let x = 62; x <= 102; x += 9) hLine(b, x, 89, x, 137, 1.4, WOOD[1], 1);
    hRRect(b, 27, 105, 32, 8.5, 0, WOOD[2], 2); hRRect(b, 100, 105, 37, 8.5, 0, WOOD[2], 2);

    hOutline(b);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return timber_watch_gate_hi;
},
function(){
const amber_bead_rosary_hi = (() => {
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

  const AMBER = mkRamp(["#592108","#9e4710","#db7d18","#f7b538","#ffe67d","#fffbe0"]);
  const CORD  = mkRamp(["#540f12","#9e2226","#e34e46"]);
  return function(frame = 0) {
    clrH(b);
    const t = frame % 48, sway = Math.sin(t / 48 * Math.PI * 2) * 5, glow = Math.floor(t / 4) % 12;
    const tx = 82 + sway * 1.4;
    hLine(b, 82, 109, tx, 128, 3.0, CORD[2], 1);
    hPoly(b, [[tx - 4, 123],[tx + 4, 123],[tx + 12, 141],[tx - 12, 141]], (_u, v, x, y) => sampleR(CORD, 0.78 - v * 0.45 + (x % 4 === 0 ? -0.15 : 0.1), x, y), 2);
    hDisc(b, 82, 112, 6.4, CORD[6], 2);
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2 - Math.PI / 2;
      const bx = 82 + Math.cos(a) * 41 + sway * 0.25, by = 68 + Math.sin(a) * 41;
      hDisc(b, bx, by, k === 0 || k === 6 ? 11.8 : 10.2, (u, v, x, y) => sampleR(AMBER, k === glow ? 0.92 : light3D(u, v), x, y), 3);
      hDisc(b, bx - 3.5, by - 3.5, 2.2, hex("#ffffff"), 3);
    }
    const ga = glow / 12 * Math.PI * 2 - Math.PI / 2;
    if (t % 16 < 6) hStar(b, 82 + Math.cos(ga) * 41, 68 + Math.sin(ga) * 41 - 9, 5, AMBER[7], hex("#ffffff"), 9);

    hOutline(b, 9);
    data.set(b.c); ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return amber_bead_rosary_hi;
}
]);
