window.pixelBatch("6471-mono",[
function(){
const wooden_tone_slit_box_mono = (() => {
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  const BLK = 0xff1a1010; // #10101a
  const WHT = 0xfffbffff; // #fffffb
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 = empty, 1 = paper white, 2 = ink black
  function mkM(sz) {
    return {
      sz,
      v: new Uint8Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sv: new Uint8Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrM(b) { b.v.fill(0); b.g.fill(0); }

  // Ink decision from lightness l in [0..1] (1=white, 0=black) with engraving style!
  // Modes: 'bayer' (classic woodcut dither), 'hatch' (45deg pen lines), 'cross' (cross-hatch),
  //        'horiz' (horizontal woodcut lines), 'stipple' (organic ink grain), 'solid' (crisp threshold)
  function tone(x, y, l, mode = 'bayer') {
    const xi = x | 0, yi = y | 0;
    const lc = clamp(l, 0, 1);
    const d = (1 - lc) * 16; // ink density 0..16
    if (mode === 'solid') return lc < 0.45 ? 2 : 1;
    if (mode === 'hatch') {
      if (lc > 0.78) return 1;
      if (lc < 0.16) return 2;
      const line = ((xi + yi) & 3) === 0;
      const line2 = ((xi + yi) & 1) === 0;
      if (lc > 0.56) return line && ((xi ^ yi) & 4) === 0 ? 2 : 1;
      if (lc > 0.34) return line ? 2 : 1;
      return line2 ? 2 : 1;
    }
    if (mode === 'cross') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      const h1 = ((xi + yi) % 4) === 0;
      const h2 = (((xi - yi) % 4) + 4) % 4 === 0;
      if (lc > 0.56) return h1 ? 2 : 1;
      if (lc > 0.34) return (h1 || h2) ? 2 : 1;
      return (h1 || h2 || ((xi + yi) & 1) === 0) ? 2 : 1;
    }
    if (mode === 'horiz') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      if (lc > 0.52) return (yi % 4 === 0) ? 2 : 1;
      if (lc > 0.30) return (yi % 2 === 0) ? 2 : 1;
      return (yi % 2 === 0 || (BAYER[yi & 3][xi & 3] < d * 0.8)) ? 2 : 1;
    }
    if (mode === 'stipple') {
      if (lc > 0.88) return 1;
      if (lc < 0.12) return 2;
      return hash2(xi, yi) < (1 - lc) * 0.95 ? 2 : 1;
    }
    // Classic clean Bayer 4x4 woodcut halftone
    return BAYER[yi & 3][xi & 3] < d ? 2 : 1;
  }

  function mset(b, x, y, pv, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.v[i] = pv;
    b.g[i] = grp;
  }
  function mSphere(u, v) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    return clamp(0.18 + (-0.42 * u - 0.54 * v + 0.68 * nz) * 0.82, 0, 1);
  }
  function mEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const pv = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mDisc(b, cx, cy, r, fn, grp = 1) { mEllipse(b, cx, cy, r, r, fn, grp); }
  function mRRect(b, x, y, w, h, r, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (pv) mset(b, i, j, pv, grp);
        }
      }
    }
  }
  function mPoly(b, pts, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      mDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function mCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      mLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  // Crisp 1-bit diamond sparkle with black ink halo over bright surfaces!
  function mStar(b, cx, cy, r, onLight = true) {
    const ri = Math.round(r);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (onLight) {
      for (let d = -ri - 1; d <= ri + 1; d++) {
        mset(b, x0 + d, y0, 2, 9);
        mset(b, x0, y0 + d, 2, 9);
      }
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) mset(b, x0 + i, y0 + j, 2, 9);
      }
    }
    for (let d = -ri + 1; d <= ri - 1; d++) {
      mset(b, x0 + d, y0, 1, 9);
      mset(b, x0, y0 + d, 1, 9);
    }
    mset(b, x0, y0, 1, 9);
  }
  function mInk(b, thick = 2) {
    const sz = b.sz;
    const sv = b.sv, sg = b.sg, bv = b.v, bg = b.g;
    sv.set(bv); sg.set(bg);
    const s2 = sz + sz, s3 = s2 + sz;
    const cut = (sz * 0.62) | 0;
    for (let y = 3; y < sz - 3; y++) {
      let i = y * sz + 3;
      const sh = y > cut;
      for (let x = 3; x < sz - 3; x++, i++) {
        const cg = sg[i];
        if (sv[i]) {
          if (cg !== 9 && cg !== 0) {
            const a = sg[i - 1], c = sg[i + 1], u = sg[i - sz], d = sg[i + sz];
            if ((a && a !== cg && a !== 9) || (c && c !== cg && c !== 9) ||
                (u && u !== cg && u !== 9) || (d && d !== cg && d !== 9)) {
              bv[i] = 2;
            }
          }
          continue;
        }
        let hit = sv[i - 1] || sv[i + 1] || sv[i - sz] || sv[i + sz] ||
                  sv[i - sz - 1] || sv[i - sz + 1] || sv[i + sz - 1] || sv[i + sz + 1];
        if (!hit && thick >= 2) {
          hit = sv[i - 2] || sv[i + 2] || sv[i - s2] || sv[i + s2] ||
                sv[i - s2 - 1] || sv[i - s2 + 1] || sv[i + s2 - 1] || sv[i + s2 + 1] ||
                sv[i - sz - 2] || sv[i - sz + 2] || sv[i + sz - 2] || sv[i + sz + 2];
        }
        if (!hit && sh) {
          hit = sv[i - s3] || sv[i - s3 - 1] || sv[i - s3 + 1];
        }
        if (hit) { bv[i] = 2; bg[i] = 255; }
      }
    }
  }
  function mFlush(b, data) {
    for (let i = 0; i < b.v.length; i++) {
      const p = b.v[i];
      data[i] = p === 2 ? BLK : p === 1 ? WHT : 0;
    }
  }

  const b = mkM(sz);

  return function(frame = 0) {
    clrM(b);
    const t = frame % 24;
    const hitL = (t < 6) ? Math.sin(t / 6 * Math.PI) : 0;
    const hitR = (t >= 12 && t < 18) ? Math.sin((t - 12) / 6 * Math.PI) : 0;

    mPoly(b, [[26,76],[126,76],[126,126],[26,126]], (_u, v, x, y) => tone(x, y, (y % 14 === 0) ? 0.14 : (v > 0.78 ? 0.25 : 0.48), 'horiz'), 1);
    mPoly(b, [[35,54],[117,54],[126,76],[26,76]], (_u, v, x, y) => tone(x, y, v < 0.35 ? 0.92 : 0.72, 'horiz'), 1);
    mCurve(b, 43, 65, 61, 58, 76, 65, 2.4, 2, 1, 16);
    mCurve(b, 76, 65, 91, 72, 108, 65, 2.4, 2, 1, 16);

    const ly = 61 - hitL * 21, ry = 61 - hitR * 21;
    mLine(b, 22, 30 - hitL * 9, 56, ly, 3.0, 1, 2);
    mDisc(b, 56, ly, 9, (u, v, x, y) => tone(x, y, 0.25 + mSphere(u, v) * 0.65, 'cross'), 2);
    mLine(b, 130, 30 - hitR * 9, 95, ry, 3.0, 1, 2);
    mDisc(b, 95, ry, 9, (u, v, x, y) => tone(x, y, 0.25 + mSphere(u, v) * 0.65, 'cross'), 2);
    if (t >= 4 && t < 11) mCurve(b, 44 - (t - 4) * 2, 50, 56, 36 - (t - 4) * 2, 68 + (t - 4) * 2, 50, 1.5, 2, 9, 14);
    if (t >= 16 && t < 23) mCurve(b, 83 - (t - 16) * 2, 50, 95, 36 - (t - 16) * 2, 107 + (t - 16) * 2, 50, 1.5, 2, 9, 14);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_tone_slit_box_mono;
},
function(){
const carved_wooden_frog_mono = (() => {
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  const BLK = 0xff1a1010; // #10101a
  const WHT = 0xfffbffff; // #fffffb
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 = empty, 1 = paper white, 2 = ink black
  function mkM(sz) {
    return {
      sz,
      v: new Uint8Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sv: new Uint8Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrM(b) { b.v.fill(0); b.g.fill(0); }

  // Ink decision from lightness l in [0..1] (1=white, 0=black) with engraving style!
  // Modes: 'bayer' (classic woodcut dither), 'hatch' (45deg pen lines), 'cross' (cross-hatch),
  //        'horiz' (horizontal woodcut lines), 'stipple' (organic ink grain), 'solid' (crisp threshold)
  function tone(x, y, l, mode = 'bayer') {
    const xi = x | 0, yi = y | 0;
    const lc = clamp(l, 0, 1);
    const d = (1 - lc) * 16; // ink density 0..16
    if (mode === 'solid') return lc < 0.45 ? 2 : 1;
    if (mode === 'hatch') {
      if (lc > 0.78) return 1;
      if (lc < 0.16) return 2;
      const line = ((xi + yi) & 3) === 0;
      const line2 = ((xi + yi) & 1) === 0;
      if (lc > 0.56) return line && ((xi ^ yi) & 4) === 0 ? 2 : 1;
      if (lc > 0.34) return line ? 2 : 1;
      return line2 ? 2 : 1;
    }
    if (mode === 'cross') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      const h1 = ((xi + yi) % 4) === 0;
      const h2 = (((xi - yi) % 4) + 4) % 4 === 0;
      if (lc > 0.56) return h1 ? 2 : 1;
      if (lc > 0.34) return (h1 || h2) ? 2 : 1;
      return (h1 || h2 || ((xi + yi) & 1) === 0) ? 2 : 1;
    }
    if (mode === 'horiz') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      if (lc > 0.52) return (yi % 4 === 0) ? 2 : 1;
      if (lc > 0.30) return (yi % 2 === 0) ? 2 : 1;
      return (yi % 2 === 0 || (BAYER[yi & 3][xi & 3] < d * 0.8)) ? 2 : 1;
    }
    if (mode === 'stipple') {
      if (lc > 0.88) return 1;
      if (lc < 0.12) return 2;
      return hash2(xi, yi) < (1 - lc) * 0.95 ? 2 : 1;
    }
    // Classic clean Bayer 4x4 woodcut halftone
    return BAYER[yi & 3][xi & 3] < d ? 2 : 1;
  }

  function mset(b, x, y, pv, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.v[i] = pv;
    b.g[i] = grp;
  }
  function mSphere(u, v) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    return clamp(0.18 + (-0.42 * u - 0.54 * v + 0.68 * nz) * 0.82, 0, 1);
  }
  function mEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const pv = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mDisc(b, cx, cy, r, fn, grp = 1) { mEllipse(b, cx, cy, r, r, fn, grp); }
  function mRRect(b, x, y, w, h, r, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (pv) mset(b, i, j, pv, grp);
        }
      }
    }
  }
  function mPoly(b, pts, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      mDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function mCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      mLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  // Crisp 1-bit diamond sparkle with black ink halo over bright surfaces!
  function mStar(b, cx, cy, r, onLight = true) {
    const ri = Math.round(r);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (onLight) {
      for (let d = -ri - 1; d <= ri + 1; d++) {
        mset(b, x0 + d, y0, 2, 9);
        mset(b, x0, y0 + d, 2, 9);
      }
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) mset(b, x0 + i, y0 + j, 2, 9);
      }
    }
    for (let d = -ri + 1; d <= ri - 1; d++) {
      mset(b, x0 + d, y0, 1, 9);
      mset(b, x0, y0 + d, 1, 9);
    }
    mset(b, x0, y0, 1, 9);
  }
  function mInk(b, thick = 2) {
    const sz = b.sz;
    const sv = b.sv, sg = b.sg, bv = b.v, bg = b.g;
    sv.set(bv); sg.set(bg);
    const s2 = sz + sz, s3 = s2 + sz;
    const cut = (sz * 0.62) | 0;
    for (let y = 3; y < sz - 3; y++) {
      let i = y * sz + 3;
      const sh = y > cut;
      for (let x = 3; x < sz - 3; x++, i++) {
        const cg = sg[i];
        if (sv[i]) {
          if (cg !== 9 && cg !== 0) {
            const a = sg[i - 1], c = sg[i + 1], u = sg[i - sz], d = sg[i + sz];
            if ((a && a !== cg && a !== 9) || (c && c !== cg && c !== 9) ||
                (u && u !== cg && u !== 9) || (d && d !== cg && d !== 9)) {
              bv[i] = 2;
            }
          }
          continue;
        }
        let hit = sv[i - 1] || sv[i + 1] || sv[i - sz] || sv[i + sz] ||
                  sv[i - sz - 1] || sv[i - sz + 1] || sv[i + sz - 1] || sv[i + sz + 1];
        if (!hit && thick >= 2) {
          hit = sv[i - 2] || sv[i + 2] || sv[i - s2] || sv[i + s2] ||
                sv[i - s2 - 1] || sv[i - s2 + 1] || sv[i + s2 - 1] || sv[i + s2 + 1] ||
                sv[i - sz - 2] || sv[i - sz + 2] || sv[i + sz - 2] || sv[i + sz + 2];
        }
        if (!hit && sh) {
          hit = sv[i - s3] || sv[i - s3 - 1] || sv[i - s3 + 1];
        }
        if (hit) { bv[i] = 2; bg[i] = 255; }
      }
    }
  }
  function mFlush(b, data) {
    for (let i = 0; i < b.v.length; i++) {
      const p = b.v[i];
      data[i] = p === 2 ? BLK : p === 1 ? WHT : 0;
    }
  }

  const b = mkM(sz);

  return function(frame = 0) {
    clrM(b);
    const t = frame % 36;
    const scrape = Math.min(1, t / 36 < 0.55 ? (t / 36) / 0.55 : 1 - (t / 36 - 0.55) / 0.45);
    mEllipse(b, 50, 121, 16, 9, (_u, _v, x, y) => tone(x, y, 0.4, 'horiz'), 1);
    mEllipse(b, 97, 123, 15, 8, (_u, _v, x, y) => tone(x, y, 0.25, 'cross'), 1);
    mEllipse(b, 76, 91, 43, 33, (u, v, x, y) => tone(x, y, 0.28 + mSphere(u * 0.9, v * 0.9) * 0.68, 'horiz'), 1);
    mEllipse(b, 106, 93, 16, 9, 2, 1);
    mDisc(b, 97, 63, 11, (u, v, x, y) => tone(x, y, mSphere(u, v), 'bayer'), 2);
    mDisc(b, 99, 63, 5, 2, 2);
    for (let k = 0; k < 5; k++) {
      const rx = 43 + k * 10, ry = 67 - Math.sin(k / 4 * Math.PI) * 11;
      mPoly(b, [[rx - 4, ry + 6],[rx + 1, ry - 7],[rx + 6, ry + 6]], 1, 3);
    }
    const sx = 37 + scrape * 45, sy = 54 - Math.sin(scrape * Math.PI) * 8;
    mLine(b, sx - 21, sy - 24, sx + 9, sy + 4, 4.2, 1, 4);
    const np = (t / 36 + 0.15) % 1;
    mDisc(b, 117 + np * 17, 87 - np * 52, 5.2, 2, 9);
    mLine(b, 120 + np * 17, 87 - np * 52, 120 + np * 17, 69 - np * 52, 1.8, 2, 9);
    mLine(b, 120 + np * 17, 69 - np * 52, 130 + np * 17, 74 - np * 52, 2.2, 2, 9);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return carved_wooden_frog_mono;
},
function(){
const raw_cobalt_ore_mono = (() => {
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  const BLK = 0xff1a1010; // #10101a
  const WHT = 0xfffbffff; // #fffffb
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 = empty, 1 = paper white, 2 = ink black
  function mkM(sz) {
    return {
      sz,
      v: new Uint8Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sv: new Uint8Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrM(b) { b.v.fill(0); b.g.fill(0); }

  // Ink decision from lightness l in [0..1] (1=white, 0=black) with engraving style!
  // Modes: 'bayer' (classic woodcut dither), 'hatch' (45deg pen lines), 'cross' (cross-hatch),
  //        'horiz' (horizontal woodcut lines), 'stipple' (organic ink grain), 'solid' (crisp threshold)
  function tone(x, y, l, mode = 'bayer') {
    const xi = x | 0, yi = y | 0;
    const lc = clamp(l, 0, 1);
    const d = (1 - lc) * 16; // ink density 0..16
    if (mode === 'solid') return lc < 0.45 ? 2 : 1;
    if (mode === 'hatch') {
      if (lc > 0.78) return 1;
      if (lc < 0.16) return 2;
      const line = ((xi + yi) & 3) === 0;
      const line2 = ((xi + yi) & 1) === 0;
      if (lc > 0.56) return line && ((xi ^ yi) & 4) === 0 ? 2 : 1;
      if (lc > 0.34) return line ? 2 : 1;
      return line2 ? 2 : 1;
    }
    if (mode === 'cross') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      const h1 = ((xi + yi) % 4) === 0;
      const h2 = (((xi - yi) % 4) + 4) % 4 === 0;
      if (lc > 0.56) return h1 ? 2 : 1;
      if (lc > 0.34) return (h1 || h2) ? 2 : 1;
      return (h1 || h2 || ((xi + yi) & 1) === 0) ? 2 : 1;
    }
    if (mode === 'horiz') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      if (lc > 0.52) return (yi % 4 === 0) ? 2 : 1;
      if (lc > 0.30) return (yi % 2 === 0) ? 2 : 1;
      return (yi % 2 === 0 || (BAYER[yi & 3][xi & 3] < d * 0.8)) ? 2 : 1;
    }
    if (mode === 'stipple') {
      if (lc > 0.88) return 1;
      if (lc < 0.12) return 2;
      return hash2(xi, yi) < (1 - lc) * 0.95 ? 2 : 1;
    }
    // Classic clean Bayer 4x4 woodcut halftone
    return BAYER[yi & 3][xi & 3] < d ? 2 : 1;
  }

  function mset(b, x, y, pv, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.v[i] = pv;
    b.g[i] = grp;
  }
  function mSphere(u, v) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    return clamp(0.18 + (-0.42 * u - 0.54 * v + 0.68 * nz) * 0.82, 0, 1);
  }
  function mEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const pv = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mDisc(b, cx, cy, r, fn, grp = 1) { mEllipse(b, cx, cy, r, r, fn, grp); }
  function mRRect(b, x, y, w, h, r, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (pv) mset(b, i, j, pv, grp);
        }
      }
    }
  }
  function mPoly(b, pts, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      mDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function mCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      mLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  // Crisp 1-bit diamond sparkle with black ink halo over bright surfaces!
  function mStar(b, cx, cy, r, onLight = true) {
    const ri = Math.round(r);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (onLight) {
      for (let d = -ri - 1; d <= ri + 1; d++) {
        mset(b, x0 + d, y0, 2, 9);
        mset(b, x0, y0 + d, 2, 9);
      }
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) mset(b, x0 + i, y0 + j, 2, 9);
      }
    }
    for (let d = -ri + 1; d <= ri - 1; d++) {
      mset(b, x0 + d, y0, 1, 9);
      mset(b, x0, y0 + d, 1, 9);
    }
    mset(b, x0, y0, 1, 9);
  }
  function mInk(b, thick = 2) {
    const sz = b.sz;
    const sv = b.sv, sg = b.sg, bv = b.v, bg = b.g;
    sv.set(bv); sg.set(bg);
    const s2 = sz + sz, s3 = s2 + sz;
    const cut = (sz * 0.62) | 0;
    for (let y = 3; y < sz - 3; y++) {
      let i = y * sz + 3;
      const sh = y > cut;
      for (let x = 3; x < sz - 3; x++, i++) {
        const cg = sg[i];
        if (sv[i]) {
          if (cg !== 9 && cg !== 0) {
            const a = sg[i - 1], c = sg[i + 1], u = sg[i - sz], d = sg[i + sz];
            if ((a && a !== cg && a !== 9) || (c && c !== cg && c !== 9) ||
                (u && u !== cg && u !== 9) || (d && d !== cg && d !== 9)) {
              bv[i] = 2;
            }
          }
          continue;
        }
        let hit = sv[i - 1] || sv[i + 1] || sv[i - sz] || sv[i + sz] ||
                  sv[i - sz - 1] || sv[i - sz + 1] || sv[i + sz - 1] || sv[i + sz + 1];
        if (!hit && thick >= 2) {
          hit = sv[i - 2] || sv[i + 2] || sv[i - s2] || sv[i + s2] ||
                sv[i - s2 - 1] || sv[i - s2 + 1] || sv[i + s2 - 1] || sv[i + s2 + 1] ||
                sv[i - sz - 2] || sv[i - sz + 2] || sv[i + sz - 2] || sv[i + sz + 2];
        }
        if (!hit && sh) {
          hit = sv[i - s3] || sv[i - s3 - 1] || sv[i - s3 + 1];
        }
        if (hit) { bv[i] = 2; bg[i] = 255; }
      }
    }
  }
  function mFlush(b, data) {
    for (let i = 0; i < b.v.length; i++) {
      const p = b.v[i];
      data[i] = p === 2 ? BLK : p === 1 ? WHT : 0;
    }
  }

  const b = mkM(sz);

  return function(frame = 0) {
    clrM(b);
    const t = frame % 48;
    mPoly(b, [[26,104],[39,69],[69,56],[106,61],[130,95],[119,126],[74,134],[35,126]], (_u, v, x, y) => tone(x, y, v > 0.7 ? 0.1 : 0.24, 'cross'), 1);
    function spire(pts, ph) {
      const glow = ((t + ph) % 48) < 10;
      const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3;
      mPoly(b, pts, (_u, v, x, y) => x < cx ? (glow ? 1 : tone(x, y, 0.85, 'hatch')) : (v > 0.6 ? 2 : tone(x, y, 0.36, 'cross')), 2);
    }
    spire([[74,22],[93,50],[89,91],[63,91],[59,50]], 0);
    spire([[33,50],[59,63],[65,95],[43,100],[28,74]], 14);
    spire([[121,41],[126,74],[104,102],[89,91],[95,56]], 26);
    spire([[54,89],[76,95],[78,121],[56,119]], 36);
    if (t % 24 < 8) mStar(b, 74, 28, 7, true);
    if ((t + 12) % 24 < 8) mStar(b, 118, 45, 6, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return raw_cobalt_ore_mono;
},
function(){
const woven_bread_basket_mono = (() => {
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  const BLK = 0xff1a1010; // #10101a
  const WHT = 0xfffbffff; // #fffffb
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 = empty, 1 = paper white, 2 = ink black
  function mkM(sz) {
    return {
      sz,
      v: new Uint8Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sv: new Uint8Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrM(b) { b.v.fill(0); b.g.fill(0); }

  // Ink decision from lightness l in [0..1] (1=white, 0=black) with engraving style!
  // Modes: 'bayer' (classic woodcut dither), 'hatch' (45deg pen lines), 'cross' (cross-hatch),
  //        'horiz' (horizontal woodcut lines), 'stipple' (organic ink grain), 'solid' (crisp threshold)
  function tone(x, y, l, mode = 'bayer') {
    const xi = x | 0, yi = y | 0;
    const lc = clamp(l, 0, 1);
    const d = (1 - lc) * 16; // ink density 0..16
    if (mode === 'solid') return lc < 0.45 ? 2 : 1;
    if (mode === 'hatch') {
      if (lc > 0.78) return 1;
      if (lc < 0.16) return 2;
      const line = ((xi + yi) & 3) === 0;
      const line2 = ((xi + yi) & 1) === 0;
      if (lc > 0.56) return line && ((xi ^ yi) & 4) === 0 ? 2 : 1;
      if (lc > 0.34) return line ? 2 : 1;
      return line2 ? 2 : 1;
    }
    if (mode === 'cross') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      const h1 = ((xi + yi) % 4) === 0;
      const h2 = (((xi - yi) % 4) + 4) % 4 === 0;
      if (lc > 0.56) return h1 ? 2 : 1;
      if (lc > 0.34) return (h1 || h2) ? 2 : 1;
      return (h1 || h2 || ((xi + yi) & 1) === 0) ? 2 : 1;
    }
    if (mode === 'horiz') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      if (lc > 0.52) return (yi % 4 === 0) ? 2 : 1;
      if (lc > 0.30) return (yi % 2 === 0) ? 2 : 1;
      return (yi % 2 === 0 || (BAYER[yi & 3][xi & 3] < d * 0.8)) ? 2 : 1;
    }
    if (mode === 'stipple') {
      if (lc > 0.88) return 1;
      if (lc < 0.12) return 2;
      return hash2(xi, yi) < (1 - lc) * 0.95 ? 2 : 1;
    }
    // Classic clean Bayer 4x4 woodcut halftone
    return BAYER[yi & 3][xi & 3] < d ? 2 : 1;
  }

  function mset(b, x, y, pv, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.v[i] = pv;
    b.g[i] = grp;
  }
  function mSphere(u, v) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    return clamp(0.18 + (-0.42 * u - 0.54 * v + 0.68 * nz) * 0.82, 0, 1);
  }
  function mEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const pv = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mDisc(b, cx, cy, r, fn, grp = 1) { mEllipse(b, cx, cy, r, r, fn, grp); }
  function mRRect(b, x, y, w, h, r, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (pv) mset(b, i, j, pv, grp);
        }
      }
    }
  }
  function mPoly(b, pts, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      mDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function mCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      mLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  // Crisp 1-bit diamond sparkle with black ink halo over bright surfaces!
  function mStar(b, cx, cy, r, onLight = true) {
    const ri = Math.round(r);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (onLight) {
      for (let d = -ri - 1; d <= ri + 1; d++) {
        mset(b, x0 + d, y0, 2, 9);
        mset(b, x0, y0 + d, 2, 9);
      }
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) mset(b, x0 + i, y0 + j, 2, 9);
      }
    }
    for (let d = -ri + 1; d <= ri - 1; d++) {
      mset(b, x0 + d, y0, 1, 9);
      mset(b, x0, y0 + d, 1, 9);
    }
    mset(b, x0, y0, 1, 9);
  }
  function mInk(b, thick = 2) {
    const sz = b.sz;
    const sv = b.sv, sg = b.sg, bv = b.v, bg = b.g;
    sv.set(bv); sg.set(bg);
    const s2 = sz + sz, s3 = s2 + sz;
    const cut = (sz * 0.62) | 0;
    for (let y = 3; y < sz - 3; y++) {
      let i = y * sz + 3;
      const sh = y > cut;
      for (let x = 3; x < sz - 3; x++, i++) {
        const cg = sg[i];
        if (sv[i]) {
          if (cg !== 9 && cg !== 0) {
            const a = sg[i - 1], c = sg[i + 1], u = sg[i - sz], d = sg[i + sz];
            if ((a && a !== cg && a !== 9) || (c && c !== cg && c !== 9) ||
                (u && u !== cg && u !== 9) || (d && d !== cg && d !== 9)) {
              bv[i] = 2;
            }
          }
          continue;
        }
        let hit = sv[i - 1] || sv[i + 1] || sv[i - sz] || sv[i + sz] ||
                  sv[i - sz - 1] || sv[i - sz + 1] || sv[i + sz - 1] || sv[i + sz + 1];
        if (!hit && thick >= 2) {
          hit = sv[i - 2] || sv[i + 2] || sv[i - s2] || sv[i + s2] ||
                sv[i - s2 - 1] || sv[i - s2 + 1] || sv[i + s2 - 1] || sv[i + s2 + 1] ||
                sv[i - sz - 2] || sv[i - sz + 2] || sv[i + sz - 2] || sv[i + sz + 2];
        }
        if (!hit && sh) {
          hit = sv[i - s3] || sv[i - s3 - 1] || sv[i - s3 + 1];
        }
        if (hit) { bv[i] = 2; bg[i] = 255; }
      }
    }
  }
  function mFlush(b, data) {
    for (let i = 0; i < b.v.length; i++) {
      const p = b.v[i];
      data[i] = p === 2 ? BLK : p === 1 ? WHT : 0;
    }
  }

  const b = mkM(sz);

  return function(frame = 0) {
    clrM(b);
    const t = frame % 36;
    const wave = Math.sin(t / 36 * Math.PI * 2) * 5;
    mEllipse(b, 78, 65, 50, 18, 2, 1);
    for (let y = 65; y <= 126; y++) {
      const v = (y - 65) / 61, hw = 52 - v * 14;
      for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
        const rb = Math.floor((y - 65) / 9), cb = Math.floor((x - 22) / 11);
        const seam = ((y - 65) % 9 === 0) || ((x - 22) % 11 === 0);
        mset(b, x, y, seam ? 2 : ((rb + cb) % 2 === 0 ? tone(x, y, 0.72, 'horiz') : tone(x, y, 0.34, 'cross')), 1);
      }
    }
    for (let x = 24; x <= 132; x += 4) {
      const u = (x - 78) / 54;
      if (Math.abs(u) <= 1) mEllipse(b, x, 65 + Math.sqrt(1 - u * u) * 15, 5, 5.5, (x % 12 < 6) ? 1 : 2, 2);
    }
    function gingham(px, py) {
      const gx = ((px + 80) % 17) < 8, gy = ((py + 80) % 17) < 8;
      return gx && gy ? 2 : (gx || gy) ? tone(px, py, 0.52, 'hatch') : 1;
    }
    mEllipse(b, 78, 63, 43, 16, (_u, _v, x, y) => gingham(x, y), 3);
    mPoly(b, [[43,72],[113,72],[78 + wave * 3 + 13, 98 + wave * 2],[78 + wave * 3, 111 + wave * 2],[78 + wave * 3 - 17, 96 + wave * 2]], (_u, _v, x, y) => gingham(x - Math.round(wave), y), 4);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return woven_bread_basket_mono;
},
function(){
const starlight_heal_drop_mono = (() => {
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  const BLK = 0xff1a1010; // #10101a
  const WHT = 0xfffbffff; // #fffffb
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 = empty, 1 = paper white, 2 = ink black
  function mkM(sz) {
    return {
      sz,
      v: new Uint8Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sv: new Uint8Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrM(b) { b.v.fill(0); b.g.fill(0); }

  // Ink decision from lightness l in [0..1] (1=white, 0=black) with engraving style!
  // Modes: 'bayer' (classic woodcut dither), 'hatch' (45deg pen lines), 'cross' (cross-hatch),
  //        'horiz' (horizontal woodcut lines), 'stipple' (organic ink grain), 'solid' (crisp threshold)
  function tone(x, y, l, mode = 'bayer') {
    const xi = x | 0, yi = y | 0;
    const lc = clamp(l, 0, 1);
    const d = (1 - lc) * 16; // ink density 0..16
    if (mode === 'solid') return lc < 0.45 ? 2 : 1;
    if (mode === 'hatch') {
      if (lc > 0.78) return 1;
      if (lc < 0.16) return 2;
      const line = ((xi + yi) & 3) === 0;
      const line2 = ((xi + yi) & 1) === 0;
      if (lc > 0.56) return line && ((xi ^ yi) & 4) === 0 ? 2 : 1;
      if (lc > 0.34) return line ? 2 : 1;
      return line2 ? 2 : 1;
    }
    if (mode === 'cross') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      const h1 = ((xi + yi) % 4) === 0;
      const h2 = (((xi - yi) % 4) + 4) % 4 === 0;
      if (lc > 0.56) return h1 ? 2 : 1;
      if (lc > 0.34) return (h1 || h2) ? 2 : 1;
      return (h1 || h2 || ((xi + yi) & 1) === 0) ? 2 : 1;
    }
    if (mode === 'horiz') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      if (lc > 0.52) return (yi % 4 === 0) ? 2 : 1;
      if (lc > 0.30) return (yi % 2 === 0) ? 2 : 1;
      return (yi % 2 === 0 || (BAYER[yi & 3][xi & 3] < d * 0.8)) ? 2 : 1;
    }
    if (mode === 'stipple') {
      if (lc > 0.88) return 1;
      if (lc < 0.12) return 2;
      return hash2(xi, yi) < (1 - lc) * 0.95 ? 2 : 1;
    }
    // Classic clean Bayer 4x4 woodcut halftone
    return BAYER[yi & 3][xi & 3] < d ? 2 : 1;
  }

  function mset(b, x, y, pv, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.v[i] = pv;
    b.g[i] = grp;
  }
  function mSphere(u, v) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    return clamp(0.18 + (-0.42 * u - 0.54 * v + 0.68 * nz) * 0.82, 0, 1);
  }
  function mEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const pv = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mDisc(b, cx, cy, r, fn, grp = 1) { mEllipse(b, cx, cy, r, r, fn, grp); }
  function mRRect(b, x, y, w, h, r, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (pv) mset(b, i, j, pv, grp);
        }
      }
    }
  }
  function mPoly(b, pts, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      mDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function mCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      mLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  // Crisp 1-bit diamond sparkle with black ink halo over bright surfaces!
  function mStar(b, cx, cy, r, onLight = true) {
    const ri = Math.round(r);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (onLight) {
      for (let d = -ri - 1; d <= ri + 1; d++) {
        mset(b, x0 + d, y0, 2, 9);
        mset(b, x0, y0 + d, 2, 9);
      }
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) mset(b, x0 + i, y0 + j, 2, 9);
      }
    }
    for (let d = -ri + 1; d <= ri - 1; d++) {
      mset(b, x0 + d, y0, 1, 9);
      mset(b, x0, y0 + d, 1, 9);
    }
    mset(b, x0, y0, 1, 9);
  }
  function mInk(b, thick = 2) {
    const sz = b.sz;
    const sv = b.sv, sg = b.sg, bv = b.v, bg = b.g;
    sv.set(bv); sg.set(bg);
    const s2 = sz + sz, s3 = s2 + sz;
    const cut = (sz * 0.62) | 0;
    for (let y = 3; y < sz - 3; y++) {
      let i = y * sz + 3;
      const sh = y > cut;
      for (let x = 3; x < sz - 3; x++, i++) {
        const cg = sg[i];
        if (sv[i]) {
          if (cg !== 9 && cg !== 0) {
            const a = sg[i - 1], c = sg[i + 1], u = sg[i - sz], d = sg[i + sz];
            if ((a && a !== cg && a !== 9) || (c && c !== cg && c !== 9) ||
                (u && u !== cg && u !== 9) || (d && d !== cg && d !== 9)) {
              bv[i] = 2;
            }
          }
          continue;
        }
        let hit = sv[i - 1] || sv[i + 1] || sv[i - sz] || sv[i + sz] ||
                  sv[i - sz - 1] || sv[i - sz + 1] || sv[i + sz - 1] || sv[i + sz + 1];
        if (!hit && thick >= 2) {
          hit = sv[i - 2] || sv[i + 2] || sv[i - s2] || sv[i + s2] ||
                sv[i - s2 - 1] || sv[i - s2 + 1] || sv[i + s2 - 1] || sv[i + s2 + 1] ||
                sv[i - sz - 2] || sv[i - sz + 2] || sv[i + sz - 2] || sv[i + sz + 2];
        }
        if (!hit && sh) {
          hit = sv[i - s3] || sv[i - s3 - 1] || sv[i - s3 + 1];
        }
        if (hit) { bv[i] = 2; bg[i] = 255; }
      }
    }
  }
  function mFlush(b, data) {
    for (let i = 0; i < b.v.length; i++) {
      const p = b.v[i];
      data[i] = p === 2 ? BLK : p === 1 ? WHT : 0;
    }
  }

  const b = mkM(sz);

  return function(frame = 0) {
    clrM(b);
    const t = frame % 36;
    const fallEnd = 16;
    const bp = 0.5 + 0.5 * Math.sin(t / 36 * Math.PI * 2);

    mEllipse(b, 78, 115, 37 + bp * 7, 13 + bp * 3, (_u, _v, x, y, r) => r < 0.45 ? 1 : tone(x, y, 0.58, 'bayer'), 1);
    for (let y = 35; y <= 108; y++) {
      const hw = Math.round((7 + bp * 4) * (0.45 + 0.55 * Math.sin((y - 35) / 73 * Math.PI)));
      for (let x = 78 - hw; x <= 78 + hw; x++) mset(b, x, y, Math.abs(x - 78) < 3 ? 1 : tone(x, y, 0.72, 'stipple'), 9);
    }
    if (t >= fallEnd) {
      const p = (t - fallEnd) / (36 - fallEnd);
      for (let a = 0; a < 120; a++) {
        const ang = a / 120 * Math.PI * 2;
        mDisc(b, 78 + Math.cos(ang) * (13 + p * 43), 115 + Math.sin(ang) * (5 + p * 17), 2.0, 2, 2);
      }
    }
    for (const [ox, oy, lag] of [[-28,95,0],[26,82,7],[-17,56,14],[32,61,21],[-35,72,28],[15,41,11]]) {
      const mp = ((t + lag) % 36) / 36;
      mStar(b, 78 + ox, oy - mp * 26, mp < 0.45 ? 7 : 5, true);
    }
    const cy = t < fallEnd ? (39 + (t / fallEnd) ** 2 * 63) : (56 - Math.sin((t - fallEnd) / 20 * Math.PI) * 9);
    mPoly(b, [[78, cy - 26],[97, cy + 2],[78, cy + 13],[59, cy + 2]], 1, 3);
    mDisc(b, 78, cy + 4, 19, (u, v, x, y) => Math.hypot(u, v) < 0.35 ? 1 : tone(x, y, 0.48 + mSphere(u, v) * 0.52, 'bayer'), 3);
    mStar(b, 78, 26, 6, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return starlight_heal_drop_mono;
},
function(){
const desert_sand_yacht_mono = (() => {
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  const BLK = 0xff1a1010; // #10101a
  const WHT = 0xfffbffff; // #fffffb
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 = empty, 1 = paper white, 2 = ink black
  function mkM(sz) {
    return {
      sz,
      v: new Uint8Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sv: new Uint8Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrM(b) { b.v.fill(0); b.g.fill(0); }

  // Ink decision from lightness l in [0..1] (1=white, 0=black) with engraving style!
  // Modes: 'bayer' (classic woodcut dither), 'hatch' (45deg pen lines), 'cross' (cross-hatch),
  //        'horiz' (horizontal woodcut lines), 'stipple' (organic ink grain), 'solid' (crisp threshold)
  function tone(x, y, l, mode = 'bayer') {
    const xi = x | 0, yi = y | 0;
    const lc = clamp(l, 0, 1);
    const d = (1 - lc) * 16; // ink density 0..16
    if (mode === 'solid') return lc < 0.45 ? 2 : 1;
    if (mode === 'hatch') {
      if (lc > 0.78) return 1;
      if (lc < 0.16) return 2;
      const line = ((xi + yi) & 3) === 0;
      const line2 = ((xi + yi) & 1) === 0;
      if (lc > 0.56) return line && ((xi ^ yi) & 4) === 0 ? 2 : 1;
      if (lc > 0.34) return line ? 2 : 1;
      return line2 ? 2 : 1;
    }
    if (mode === 'cross') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      const h1 = ((xi + yi) % 4) === 0;
      const h2 = (((xi - yi) % 4) + 4) % 4 === 0;
      if (lc > 0.56) return h1 ? 2 : 1;
      if (lc > 0.34) return (h1 || h2) ? 2 : 1;
      return (h1 || h2 || ((xi + yi) & 1) === 0) ? 2 : 1;
    }
    if (mode === 'horiz') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      if (lc > 0.52) return (yi % 4 === 0) ? 2 : 1;
      if (lc > 0.30) return (yi % 2 === 0) ? 2 : 1;
      return (yi % 2 === 0 || (BAYER[yi & 3][xi & 3] < d * 0.8)) ? 2 : 1;
    }
    if (mode === 'stipple') {
      if (lc > 0.88) return 1;
      if (lc < 0.12) return 2;
      return hash2(xi, yi) < (1 - lc) * 0.95 ? 2 : 1;
    }
    // Classic clean Bayer 4x4 woodcut halftone
    return BAYER[yi & 3][xi & 3] < d ? 2 : 1;
  }

  function mset(b, x, y, pv, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.v[i] = pv;
    b.g[i] = grp;
  }
  function mSphere(u, v) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    return clamp(0.18 + (-0.42 * u - 0.54 * v + 0.68 * nz) * 0.82, 0, 1);
  }
  function mEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const pv = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mDisc(b, cx, cy, r, fn, grp = 1) { mEllipse(b, cx, cy, r, r, fn, grp); }
  function mRRect(b, x, y, w, h, r, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (pv) mset(b, i, j, pv, grp);
        }
      }
    }
  }
  function mPoly(b, pts, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      mDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function mCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      mLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  // Crisp 1-bit diamond sparkle with black ink halo over bright surfaces!
  function mStar(b, cx, cy, r, onLight = true) {
    const ri = Math.round(r);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (onLight) {
      for (let d = -ri - 1; d <= ri + 1; d++) {
        mset(b, x0 + d, y0, 2, 9);
        mset(b, x0, y0 + d, 2, 9);
      }
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) mset(b, x0 + i, y0 + j, 2, 9);
      }
    }
    for (let d = -ri + 1; d <= ri - 1; d++) {
      mset(b, x0 + d, y0, 1, 9);
      mset(b, x0, y0 + d, 1, 9);
    }
    mset(b, x0, y0, 1, 9);
  }
  function mInk(b, thick = 2) {
    const sz = b.sz;
    const sv = b.sv, sg = b.sg, bv = b.v, bg = b.g;
    sv.set(bv); sg.set(bg);
    const s2 = sz + sz, s3 = s2 + sz;
    const cut = (sz * 0.62) | 0;
    for (let y = 3; y < sz - 3; y++) {
      let i = y * sz + 3;
      const sh = y > cut;
      for (let x = 3; x < sz - 3; x++, i++) {
        const cg = sg[i];
        if (sv[i]) {
          if (cg !== 9 && cg !== 0) {
            const a = sg[i - 1], c = sg[i + 1], u = sg[i - sz], d = sg[i + sz];
            if ((a && a !== cg && a !== 9) || (c && c !== cg && c !== 9) ||
                (u && u !== cg && u !== 9) || (d && d !== cg && d !== 9)) {
              bv[i] = 2;
            }
          }
          continue;
        }
        let hit = sv[i - 1] || sv[i + 1] || sv[i - sz] || sv[i + sz] ||
                  sv[i - sz - 1] || sv[i - sz + 1] || sv[i + sz - 1] || sv[i + sz + 1];
        if (!hit && thick >= 2) {
          hit = sv[i - 2] || sv[i + 2] || sv[i - s2] || sv[i + s2] ||
                sv[i - s2 - 1] || sv[i - s2 + 1] || sv[i + s2 - 1] || sv[i + s2 + 1] ||
                sv[i - sz - 2] || sv[i - sz + 2] || sv[i + sz - 2] || sv[i + sz + 2];
        }
        if (!hit && sh) {
          hit = sv[i - s3] || sv[i - s3 - 1] || sv[i - s3 + 1];
        }
        if (hit) { bv[i] = 2; bg[i] = 255; }
      }
    }
  }
  function mFlush(b, data) {
    for (let i = 0; i < b.v.length; i++) {
      const p = b.v[i];
      data[i] = p === 2 ? BLK : p === 1 ? WHT : 0;
    }
  }

  const b = mkM(sz);

  return function(frame = 0) {
    clrM(b);
    const t = frame % 36;
    const ph = t / 36 * Math.PI * 2;
    const puff = Math.round(Math.sin(ph) * 5);
    const bounce = Math.round(Math.sin(ph * 2) * 2);
    for (let k = 0; k < 3; k++) {
      const p = (t / 36 + k * 0.33) % 1;
      mDisc(b, 41 - p * 22, 121 - Math.sin(p * Math.PI) * 11, 8 * (1 - p * 0.45), (_u, _v, x, y) => tone(x, y, 0.85, 'stipple'), 9);
    }
    mLine(b, 41, 117 + bounce, 115, 117 + bounce, 3.2, 2, 1);
    mLine(b, 56, 104 + bounce, 97, 110 + bounce, 2.8, 1, 1);
    mRRect(b, 58, 97 + bounce, 24, 15, 4, (_u, _v, x, y) => tone(x, y, 0.3, 'cross'), 2);
    const mx = 84;
    mLine(b, mx, 24 + bounce, mx - 4, 113 + bounce, 3.0, 1, 2);
    mPoly(b, [[mx,26+bounce],[mx-39-puff,69+bounce],[mx-35-puff,100+bounce],[mx+9,100+bounce]], (u, v, x, y) => {
      if (v > 0.62 && v < 0.72) return 1;
      return tone(x, y, u < 0.25 ? 0.22 : u > 0.6 ? 0.62 : 0.42, 'hatch');
    }, 3);
    mLine(b, mx - 37 - puff, 100 + bounce, mx + 11, 100 + bounce, 2.8, 2, 3);
    for (const [wx, r] of [[48,13.5],[117,11.5]]) {
      mDisc(b, wx, 119, r, 2, 4); mDisc(b, wx, 119, r - 4, 1, 4);
      mDisc(b, wx, 119, 3.5, 2, 4);
      const sx = Math.cos(ph * 3) * (r - 5), sy = Math.sin(ph * 3) * (r - 5);
      mLine(b, wx - sx, 119 - sy, wx + sx, 119 + sy, 1.3, 2, 4);
    }
    mLine(b, 110, 43, 132, 43, 1.4, 2, 9);
    mLine(b, 104, 61, 126, 61, 1.4, 2, 9);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return desert_sand_yacht_mono;
},
function(){
const combo_flame_counter_mono = (() => {
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  const BLK = 0xff1a1010; // #10101a
  const WHT = 0xfffbffff; // #fffffb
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 = empty, 1 = paper white, 2 = ink black
  function mkM(sz) {
    return {
      sz,
      v: new Uint8Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sv: new Uint8Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrM(b) { b.v.fill(0); b.g.fill(0); }

  // Ink decision from lightness l in [0..1] (1=white, 0=black) with engraving style!
  // Modes: 'bayer' (classic woodcut dither), 'hatch' (45deg pen lines), 'cross' (cross-hatch),
  //        'horiz' (horizontal woodcut lines), 'stipple' (organic ink grain), 'solid' (crisp threshold)
  function tone(x, y, l, mode = 'bayer') {
    const xi = x | 0, yi = y | 0;
    const lc = clamp(l, 0, 1);
    const d = (1 - lc) * 16; // ink density 0..16
    if (mode === 'solid') return lc < 0.45 ? 2 : 1;
    if (mode === 'hatch') {
      if (lc > 0.78) return 1;
      if (lc < 0.16) return 2;
      const line = ((xi + yi) & 3) === 0;
      const line2 = ((xi + yi) & 1) === 0;
      if (lc > 0.56) return line && ((xi ^ yi) & 4) === 0 ? 2 : 1;
      if (lc > 0.34) return line ? 2 : 1;
      return line2 ? 2 : 1;
    }
    if (mode === 'cross') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      const h1 = ((xi + yi) % 4) === 0;
      const h2 = (((xi - yi) % 4) + 4) % 4 === 0;
      if (lc > 0.56) return h1 ? 2 : 1;
      if (lc > 0.34) return (h1 || h2) ? 2 : 1;
      return (h1 || h2 || ((xi + yi) & 1) === 0) ? 2 : 1;
    }
    if (mode === 'horiz') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      if (lc > 0.52) return (yi % 4 === 0) ? 2 : 1;
      if (lc > 0.30) return (yi % 2 === 0) ? 2 : 1;
      return (yi % 2 === 0 || (BAYER[yi & 3][xi & 3] < d * 0.8)) ? 2 : 1;
    }
    if (mode === 'stipple') {
      if (lc > 0.88) return 1;
      if (lc < 0.12) return 2;
      return hash2(xi, yi) < (1 - lc) * 0.95 ? 2 : 1;
    }
    // Classic clean Bayer 4x4 woodcut halftone
    return BAYER[yi & 3][xi & 3] < d ? 2 : 1;
  }

  function mset(b, x, y, pv, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.v[i] = pv;
    b.g[i] = grp;
  }
  function mSphere(u, v) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    return clamp(0.18 + (-0.42 * u - 0.54 * v + 0.68 * nz) * 0.82, 0, 1);
  }
  function mEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const pv = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mDisc(b, cx, cy, r, fn, grp = 1) { mEllipse(b, cx, cy, r, r, fn, grp); }
  function mRRect(b, x, y, w, h, r, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (pv) mset(b, i, j, pv, grp);
        }
      }
    }
  }
  function mPoly(b, pts, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      mDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function mCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      mLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  // Crisp 1-bit diamond sparkle with black ink halo over bright surfaces!
  function mStar(b, cx, cy, r, onLight = true) {
    const ri = Math.round(r);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (onLight) {
      for (let d = -ri - 1; d <= ri + 1; d++) {
        mset(b, x0 + d, y0, 2, 9);
        mset(b, x0, y0 + d, 2, 9);
      }
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) mset(b, x0 + i, y0 + j, 2, 9);
      }
    }
    for (let d = -ri + 1; d <= ri - 1; d++) {
      mset(b, x0 + d, y0, 1, 9);
      mset(b, x0, y0 + d, 1, 9);
    }
    mset(b, x0, y0, 1, 9);
  }
  function mInk(b, thick = 2) {
    const sz = b.sz;
    const sv = b.sv, sg = b.sg, bv = b.v, bg = b.g;
    sv.set(bv); sg.set(bg);
    const s2 = sz + sz, s3 = s2 + sz;
    const cut = (sz * 0.62) | 0;
    for (let y = 3; y < sz - 3; y++) {
      let i = y * sz + 3;
      const sh = y > cut;
      for (let x = 3; x < sz - 3; x++, i++) {
        const cg = sg[i];
        if (sv[i]) {
          if (cg !== 9 && cg !== 0) {
            const a = sg[i - 1], c = sg[i + 1], u = sg[i - sz], d = sg[i + sz];
            if ((a && a !== cg && a !== 9) || (c && c !== cg && c !== 9) ||
                (u && u !== cg && u !== 9) || (d && d !== cg && d !== 9)) {
              bv[i] = 2;
            }
          }
          continue;
        }
        let hit = sv[i - 1] || sv[i + 1] || sv[i - sz] || sv[i + sz] ||
                  sv[i - sz - 1] || sv[i - sz + 1] || sv[i + sz - 1] || sv[i + sz + 1];
        if (!hit && thick >= 2) {
          hit = sv[i - 2] || sv[i + 2] || sv[i - s2] || sv[i + s2] ||
                sv[i - s2 - 1] || sv[i - s2 + 1] || sv[i + s2 - 1] || sv[i + s2 + 1] ||
                sv[i - sz - 2] || sv[i - sz + 2] || sv[i + sz - 2] || sv[i + sz + 2];
        }
        if (!hit && sh) {
          hit = sv[i - s3] || sv[i - s3 - 1] || sv[i - s3 + 1];
        }
        if (hit) { bv[i] = 2; bg[i] = 255; }
      }
    }
  }
  function mFlush(b, data) {
    for (let i = 0; i < b.v.length; i++) {
      const p = b.v[i];
      data[i] = p === 2 ? BLK : p === 1 ? WHT : 0;
    }
  }

  const b = mkM(sz);

  return function(frame = 0) {
    clrM(b);
    const t = frame % 24;
    const ph = t / 24 * Math.PI * 2;
    const jump = Math.round(Math.abs(Math.sin(ph * 2)) * 6);
    for (let k = 0; k < 9; k++) {
      const a = Math.PI * 0.92 + (k / 8) * Math.PI * 1.16;
      const flick = Math.sin(ph * 3 + k * 1.5) * 9;
      const tipR = 52 + (k === 4 ? 15 : (k % 2 ? 6 : 0)) + flick;
      const bx = 78 + Math.cos(a) * 35, by = 87 + Math.sin(a) * 35;
      const tx = 78 + Math.cos(a - 0.1) * tipR, ty = 85 + Math.sin(a) * tipR;
      const px = Math.cos(a + Math.PI / 2) * 14, py = Math.sin(a + Math.PI / 2) * 14;
      mPoly(b, [[bx - px, by - py],[tx, ty],[bx + px, by + py]], (_u, v, x, y) => tone(x, y, v < 0.35 ? 0.85 : 0.32, 'hatch'), 1);
      mPoly(b, [[bx - px * 0.5, by - py * 0.5],[tx * 0.72 + bx * 0.28, ty * 0.72 + by * 0.28],[bx + px * 0.5, by + py * 0.5]], 1, 1);
    }
    mEllipse(b, 78, 110, 39, 22, (_u, _v, x, y) => tone(x, y, 0.35, 'cross'), 1);
    mDisc(b, 78, 87, 38, (u, v, x, y) => tone(x, y, 0.3 + mSphere(u, v) * 0.45, 'bayer'), 2);
    mDisc(b, 78, 87, 30, 2, 2);
    const sy = 87 - jump, sc = 18.5 + (jump > 2 ? 2 : 0);
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * Math.PI * 2 - Math.PI / 2, r = i % 2 === 0 ? sc : sc * 0.46;
      pts.push([78 + Math.cos(a) * r, sy + Math.sin(a) * r]);
    }
    mPoly(b, pts, 1, 3);
    mDisc(b, 76, sy - 2, 4, (_u, _v, x, y) => tone(x, y, 0.75, 'stipple'), 3);
    if (t % 12 < 6) mStar(b, 43, 35 - (t % 6) * 2, 5, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return combo_flame_counter_mono;
},
function(){
const stone_well_pavilion_mono = (() => {
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  const BLK = 0xff1a1010; // #10101a
  const WHT = 0xfffbffff; // #fffffb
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 = empty, 1 = paper white, 2 = ink black
  function mkM(sz) {
    return {
      sz,
      v: new Uint8Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sv: new Uint8Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrM(b) { b.v.fill(0); b.g.fill(0); }

  // Ink decision from lightness l in [0..1] (1=white, 0=black) with engraving style!
  // Modes: 'bayer' (classic woodcut dither), 'hatch' (45deg pen lines), 'cross' (cross-hatch),
  //        'horiz' (horizontal woodcut lines), 'stipple' (organic ink grain), 'solid' (crisp threshold)
  function tone(x, y, l, mode = 'bayer') {
    const xi = x | 0, yi = y | 0;
    const lc = clamp(l, 0, 1);
    const d = (1 - lc) * 16; // ink density 0..16
    if (mode === 'solid') return lc < 0.45 ? 2 : 1;
    if (mode === 'hatch') {
      if (lc > 0.78) return 1;
      if (lc < 0.16) return 2;
      const line = ((xi + yi) & 3) === 0;
      const line2 = ((xi + yi) & 1) === 0;
      if (lc > 0.56) return line && ((xi ^ yi) & 4) === 0 ? 2 : 1;
      if (lc > 0.34) return line ? 2 : 1;
      return line2 ? 2 : 1;
    }
    if (mode === 'cross') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      const h1 = ((xi + yi) % 4) === 0;
      const h2 = (((xi - yi) % 4) + 4) % 4 === 0;
      if (lc > 0.56) return h1 ? 2 : 1;
      if (lc > 0.34) return (h1 || h2) ? 2 : 1;
      return (h1 || h2 || ((xi + yi) & 1) === 0) ? 2 : 1;
    }
    if (mode === 'horiz') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      if (lc > 0.52) return (yi % 4 === 0) ? 2 : 1;
      if (lc > 0.30) return (yi % 2 === 0) ? 2 : 1;
      return (yi % 2 === 0 || (BAYER[yi & 3][xi & 3] < d * 0.8)) ? 2 : 1;
    }
    if (mode === 'stipple') {
      if (lc > 0.88) return 1;
      if (lc < 0.12) return 2;
      return hash2(xi, yi) < (1 - lc) * 0.95 ? 2 : 1;
    }
    // Classic clean Bayer 4x4 woodcut halftone
    return BAYER[yi & 3][xi & 3] < d ? 2 : 1;
  }

  function mset(b, x, y, pv, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.v[i] = pv;
    b.g[i] = grp;
  }
  function mSphere(u, v) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    return clamp(0.18 + (-0.42 * u - 0.54 * v + 0.68 * nz) * 0.82, 0, 1);
  }
  function mEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const pv = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mDisc(b, cx, cy, r, fn, grp = 1) { mEllipse(b, cx, cy, r, r, fn, grp); }
  function mRRect(b, x, y, w, h, r, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (pv) mset(b, i, j, pv, grp);
        }
      }
    }
  }
  function mPoly(b, pts, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      mDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function mCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      mLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  // Crisp 1-bit diamond sparkle with black ink halo over bright surfaces!
  function mStar(b, cx, cy, r, onLight = true) {
    const ri = Math.round(r);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (onLight) {
      for (let d = -ri - 1; d <= ri + 1; d++) {
        mset(b, x0 + d, y0, 2, 9);
        mset(b, x0, y0 + d, 2, 9);
      }
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) mset(b, x0 + i, y0 + j, 2, 9);
      }
    }
    for (let d = -ri + 1; d <= ri - 1; d++) {
      mset(b, x0 + d, y0, 1, 9);
      mset(b, x0, y0 + d, 1, 9);
    }
    mset(b, x0, y0, 1, 9);
  }
  function mInk(b, thick = 2) {
    const sz = b.sz;
    const sv = b.sv, sg = b.sg, bv = b.v, bg = b.g;
    sv.set(bv); sg.set(bg);
    const s2 = sz + sz, s3 = s2 + sz;
    const cut = (sz * 0.62) | 0;
    for (let y = 3; y < sz - 3; y++) {
      let i = y * sz + 3;
      const sh = y > cut;
      for (let x = 3; x < sz - 3; x++, i++) {
        const cg = sg[i];
        if (sv[i]) {
          if (cg !== 9 && cg !== 0) {
            const a = sg[i - 1], c = sg[i + 1], u = sg[i - sz], d = sg[i + sz];
            if ((a && a !== cg && a !== 9) || (c && c !== cg && c !== 9) ||
                (u && u !== cg && u !== 9) || (d && d !== cg && d !== 9)) {
              bv[i] = 2;
            }
          }
          continue;
        }
        let hit = sv[i - 1] || sv[i + 1] || sv[i - sz] || sv[i + sz] ||
                  sv[i - sz - 1] || sv[i - sz + 1] || sv[i + sz - 1] || sv[i + sz + 1];
        if (!hit && thick >= 2) {
          hit = sv[i - 2] || sv[i + 2] || sv[i - s2] || sv[i + s2] ||
                sv[i - s2 - 1] || sv[i - s2 + 1] || sv[i + s2 - 1] || sv[i + s2 + 1] ||
                sv[i - sz - 2] || sv[i - sz + 2] || sv[i + sz - 2] || sv[i + sz + 2];
        }
        if (!hit && sh) {
          hit = sv[i - s3] || sv[i - s3 - 1] || sv[i - s3 + 1];
        }
        if (hit) { bv[i] = 2; bg[i] = 255; }
      }
    }
  }
  function mFlush(b, data) {
    for (let i = 0; i < b.v.length; i++) {
      const p = b.v[i];
      data[i] = p === 2 ? BLK : p === 1 ? WHT : 0;
    }
  }

  const b = mkM(sz);

  return function(frame = 0) {
    clrM(b);
    const t = frame % 48;
    const by = 78 + Math.round(Math.sin(t / 48 * Math.PI * 2) * 10);
    mRRect(b, 43, 56, 9, 48, 0, 2, 1); mRRect(b, 104, 56, 9, 48, 0, 2, 1);
    mLine(b, 78, 56, 78, by, 2.0, 2, 2);
    mRRect(b, 67, by, 22, 17, 3, (_u, _v, x, y) => tone(x, y, 0.65, 'horiz'), 2);
    mRRect(b, 37, 97, 82, 28, 8, (_u, v, x, y) => {
      const mortar = (y % 7 === 0) || (((x + ((y / 7 | 0) % 2 ? 7 : 0)) % 15) === 0);
      return mortar ? 2 : tone(x, y, v > 0.72 ? 0.35 : 0.72, 'stipple');
    }, 3);
    mEllipse(b, 78, 97, 43, 13, 1, 3);
    mEllipse(b, 78, 97, 31, 9, (_u, _v, x, y) => tone(x, y, (y % 3 === 0) ? 0.25 : 0.55, 'horiz'), 3);
    mRRect(b, 32, 54, 9, 52, 0, (_u, _v, x, y) => tone(x, y, 0.55, 'horiz'), 4);
    mRRect(b, 115, 54, 9, 52, 0, (_u, _v, x, y) => tone(x, y, 0.35, 'cross'), 4);
    mRRect(b, 35, 54, 86, 8, 0, (_u, _v, x, y) => tone(x, y, 0.62, 'horiz'), 4);
    mPoly(b, [[22,58],[56,26],[100,26],[134,58]], (_u, v, x, y) => {
      const tile = Math.sin(x * 0.4) > 0.45;
      return v > 0.85 ? 2 : (tile ? 1 : tone(x, y, v < 0.35 ? 0.55 : 0.28, 'cross'));
    }, 5);
    mRRect(b, 50, 19, 56, 10, 4, (_u, _v, x, y) => tone(x, y, 0.25, 'hatch'), 5);
    mDisc(b, 50, 24, 5.5, 1, 5); mDisc(b, 106, 24, 5.5, 1, 5);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return stone_well_pavilion_mono;
},
function(){
const runic_sling_pouch_mono = (() => {
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  const BLK = 0xff1a1010; // #10101a
  const WHT = 0xfffbffff; // #fffffb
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 = empty, 1 = paper white, 2 = ink black
  function mkM(sz) {
    return {
      sz,
      v: new Uint8Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sv: new Uint8Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrM(b) { b.v.fill(0); b.g.fill(0); }

  // Ink decision from lightness l in [0..1] (1=white, 0=black) with engraving style!
  // Modes: 'bayer' (classic woodcut dither), 'hatch' (45deg pen lines), 'cross' (cross-hatch),
  //        'horiz' (horizontal woodcut lines), 'stipple' (organic ink grain), 'solid' (crisp threshold)
  function tone(x, y, l, mode = 'bayer') {
    const xi = x | 0, yi = y | 0;
    const lc = clamp(l, 0, 1);
    const d = (1 - lc) * 16; // ink density 0..16
    if (mode === 'solid') return lc < 0.45 ? 2 : 1;
    if (mode === 'hatch') {
      if (lc > 0.78) return 1;
      if (lc < 0.16) return 2;
      const line = ((xi + yi) & 3) === 0;
      const line2 = ((xi + yi) & 1) === 0;
      if (lc > 0.56) return line && ((xi ^ yi) & 4) === 0 ? 2 : 1;
      if (lc > 0.34) return line ? 2 : 1;
      return line2 ? 2 : 1;
    }
    if (mode === 'cross') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      const h1 = ((xi + yi) % 4) === 0;
      const h2 = (((xi - yi) % 4) + 4) % 4 === 0;
      if (lc > 0.56) return h1 ? 2 : 1;
      if (lc > 0.34) return (h1 || h2) ? 2 : 1;
      return (h1 || h2 || ((xi + yi) & 1) === 0) ? 2 : 1;
    }
    if (mode === 'horiz') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      if (lc > 0.52) return (yi % 4 === 0) ? 2 : 1;
      if (lc > 0.30) return (yi % 2 === 0) ? 2 : 1;
      return (yi % 2 === 0 || (BAYER[yi & 3][xi & 3] < d * 0.8)) ? 2 : 1;
    }
    if (mode === 'stipple') {
      if (lc > 0.88) return 1;
      if (lc < 0.12) return 2;
      return hash2(xi, yi) < (1 - lc) * 0.95 ? 2 : 1;
    }
    // Classic clean Bayer 4x4 woodcut halftone
    return BAYER[yi & 3][xi & 3] < d ? 2 : 1;
  }

  function mset(b, x, y, pv, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.v[i] = pv;
    b.g[i] = grp;
  }
  function mSphere(u, v) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    return clamp(0.18 + (-0.42 * u - 0.54 * v + 0.68 * nz) * 0.82, 0, 1);
  }
  function mEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const pv = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mDisc(b, cx, cy, r, fn, grp = 1) { mEllipse(b, cx, cy, r, r, fn, grp); }
  function mRRect(b, x, y, w, h, r, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (pv) mset(b, i, j, pv, grp);
        }
      }
    }
  }
  function mPoly(b, pts, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      mDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function mCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      mLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  // Crisp 1-bit diamond sparkle with black ink halo over bright surfaces!
  function mStar(b, cx, cy, r, onLight = true) {
    const ri = Math.round(r);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (onLight) {
      for (let d = -ri - 1; d <= ri + 1; d++) {
        mset(b, x0 + d, y0, 2, 9);
        mset(b, x0, y0 + d, 2, 9);
      }
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) mset(b, x0 + i, y0 + j, 2, 9);
      }
    }
    for (let d = -ri + 1; d <= ri - 1; d++) {
      mset(b, x0 + d, y0, 1, 9);
      mset(b, x0, y0 + d, 1, 9);
    }
    mset(b, x0, y0, 1, 9);
  }
  function mInk(b, thick = 2) {
    const sz = b.sz;
    const sv = b.sv, sg = b.sg, bv = b.v, bg = b.g;
    sv.set(bv); sg.set(bg);
    const s2 = sz + sz, s3 = s2 + sz;
    const cut = (sz * 0.62) | 0;
    for (let y = 3; y < sz - 3; y++) {
      let i = y * sz + 3;
      const sh = y > cut;
      for (let x = 3; x < sz - 3; x++, i++) {
        const cg = sg[i];
        if (sv[i]) {
          if (cg !== 9 && cg !== 0) {
            const a = sg[i - 1], c = sg[i + 1], u = sg[i - sz], d = sg[i + sz];
            if ((a && a !== cg && a !== 9) || (c && c !== cg && c !== 9) ||
                (u && u !== cg && u !== 9) || (d && d !== cg && d !== 9)) {
              bv[i] = 2;
            }
          }
          continue;
        }
        let hit = sv[i - 1] || sv[i + 1] || sv[i - sz] || sv[i + sz] ||
                  sv[i - sz - 1] || sv[i - sz + 1] || sv[i + sz - 1] || sv[i + sz + 1];
        if (!hit && thick >= 2) {
          hit = sv[i - 2] || sv[i + 2] || sv[i - s2] || sv[i + s2] ||
                sv[i - s2 - 1] || sv[i - s2 + 1] || sv[i + s2 - 1] || sv[i + s2 + 1] ||
                sv[i - sz - 2] || sv[i - sz + 2] || sv[i + sz - 2] || sv[i + sz + 2];
        }
        if (!hit && sh) {
          hit = sv[i - s3] || sv[i - s3 - 1] || sv[i - s3 + 1];
        }
        if (hit) { bv[i] = 2; bg[i] = 255; }
      }
    }
  }
  function mFlush(b, data) {
    for (let i = 0; i < b.v.length; i++) {
      const p = b.v[i];
      data[i] = p === 2 ? BLK : p === 1 ? WHT : 0;
    }
  }

  const b = mkM(sz);

  return function(frame = 0) {
    clrM(b);
    const t = frame % 36;
    const sw = Math.sin(t / 36 * Math.PI * 2) * 0.38;
    const px = 78, py = 26, bx = px + Math.sin(sw) * 74, by = py + Math.cos(sw) * 74;
    mCurve(b, px - 4, py + 4, (px + bx) * 0.5 - 20, (py + by) * 0.5 + 4, bx - 22, by - 9, 4.2, (_t, x, y) => tone(x, y, 0.45, 'hatch'), 1, 22);
    mCurve(b, px + 4, py + 4, (px + bx) * 0.5 + 20, (py + by) * 0.5 + 4, bx + 22, by - 9, 4.2, (_t, x, y) => tone(x, y, 0.28, 'cross'), 1, 22);
    mEllipse(b, px, py + 4, 11, 9, (_u, _v, x, y) => tone(x, y, 0.4, 'cross'), 2);
    mEllipse(b, px, py + 4, 5, 4, 0, 2);
    mDisc(b, bx, by - 9, 18.5, (u, v, x, y) => Math.hypot(u, v) < 0.36 ? 1 : tone(x, y, 0.55 + mSphere(u, v) * 0.45, 'bayer'), 3);
    mStar(b, bx - 5, by - 13, (t % 18 < 9) ? 7 : 5, true);
    mEllipse(b, bx, by + 6, 29, 16.5, (u, v, x, y) => tone(x, y, 0.18 + mSphere(u, v) * 0.52, 'cross'), 4);
    // Crisp glowing white rune glyphs etched in leather!
    mLine(b, bx - 13, by + 4, bx - 9, by + 13, 1.8, 1, 4);
    mLine(b, bx - 9, by + 13, bx - 4, by + 4, 1.8, 1, 4);
    mLine(b, bx, by + 2, bx, by + 15, 1.8, 1, 4);
    mLine(b, bx + 6, by + 4, bx + 13, by + 13, 1.8, 1, 4);
    mLine(b, bx + 13, by + 4, bx + 6, by + 13, 1.8, 1, 4);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return runic_sling_pouch_mono;
},
function(){
const floating_water_hyacinth_mono = (() => {
  const sz = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = sz;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(sz, sz);
  const data = new Uint32Array(img.data.buffer);

  const BLK = 0xff1a1010; // #10101a
  const WHT = 0xfffbffff; // #fffffb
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
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // 0 = empty, 1 = paper white, 2 = ink black
  function mkM(sz) {
    return {
      sz,
      v: new Uint8Array(sz * sz),
      g: new Uint8Array(sz * sz),
      sv: new Uint8Array(sz * sz),
      sg: new Uint8Array(sz * sz)
    };
  }
  function clrM(b) { b.v.fill(0); b.g.fill(0); }

  // Ink decision from lightness l in [0..1] (1=white, 0=black) with engraving style!
  // Modes: 'bayer' (classic woodcut dither), 'hatch' (45deg pen lines), 'cross' (cross-hatch),
  //        'horiz' (horizontal woodcut lines), 'stipple' (organic ink grain), 'solid' (crisp threshold)
  function tone(x, y, l, mode = 'bayer') {
    const xi = x | 0, yi = y | 0;
    const lc = clamp(l, 0, 1);
    const d = (1 - lc) * 16; // ink density 0..16
    if (mode === 'solid') return lc < 0.45 ? 2 : 1;
    if (mode === 'hatch') {
      if (lc > 0.78) return 1;
      if (lc < 0.16) return 2;
      const line = ((xi + yi) & 3) === 0;
      const line2 = ((xi + yi) & 1) === 0;
      if (lc > 0.56) return line && ((xi ^ yi) & 4) === 0 ? 2 : 1;
      if (lc > 0.34) return line ? 2 : 1;
      return line2 ? 2 : 1;
    }
    if (mode === 'cross') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      const h1 = ((xi + yi) % 4) === 0;
      const h2 = (((xi - yi) % 4) + 4) % 4 === 0;
      if (lc > 0.56) return h1 ? 2 : 1;
      if (lc > 0.34) return (h1 || h2) ? 2 : 1;
      return (h1 || h2 || ((xi + yi) & 1) === 0) ? 2 : 1;
    }
    if (mode === 'horiz') {
      if (lc > 0.78) return 1;
      if (lc < 0.18) return 2;
      if (lc > 0.52) return (yi % 4 === 0) ? 2 : 1;
      if (lc > 0.30) return (yi % 2 === 0) ? 2 : 1;
      return (yi % 2 === 0 || (BAYER[yi & 3][xi & 3] < d * 0.8)) ? 2 : 1;
    }
    if (mode === 'stipple') {
      if (lc > 0.88) return 1;
      if (lc < 0.12) return 2;
      return hash2(xi, yi) < (1 - lc) * 0.95 ? 2 : 1;
    }
    // Classic clean Bayer 4x4 woodcut halftone
    return BAYER[yi & 3][xi & 3] < d ? 2 : 1;
  }

  function mset(b, x, y, pv, grp = 1) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi < 3 || xi >= b.sz - 3 || yi < 3 || yi >= b.sz - 3) return;
    const i = yi * b.sz + xi;
    b.v[i] = pv;
    b.g[i] = grp;
  }
  function mSphere(u, v) {
    const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)));
    return clamp(0.18 + (-0.42 * u - 0.54 * v + 0.68 * nz) * 0.82, 0, 1);
  }
  function mEllipse(b, cx, cy, rx, ry, fn, grp = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const u = (x + 0.5 - cx) / Math.max(0.1, rx);
        const v = (y + 0.5 - cy) / Math.max(0.1, ry);
        const r2 = u * u + v * v;
        if (r2 <= 1) {
          const pv = typeof fn === 'function' ? fn(u, v, x, y, Math.sqrt(r2)) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mDisc(b, cx, cy, r, fn, grp = 1) { mEllipse(b, cx, cy, r, r, fn, grp); }
  function mRRect(b, x, y, w, h, r, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn(u, v, i, j, d / Math.max(0.1, r)) : fn;
          if (pv) mset(b, i, j, pv, grp);
        }
      }
    }
  }
  function mPoly(b, pts, fn, grp = 1) {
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
          const pv = typeof fn === 'function' ? fn((px - minX) / w, (py - minY) / h, x, y) : fn;
          if (pv) mset(b, x, y, pv, grp);
        }
      }
    }
  }
  function mLine(b, x0, y0, x1, y1, r, fn, grp = 1) {
    const dist = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(0.8, r * 0.45)));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      mDisc(b, cx, cy, r, typeof fn === 'function' ? (_u, _v, x, y) => fn(t, x, y) : fn, grp);
    }
  }
  function mCurve(b, x0, y0, cx, cy, x1, y1, r, fn, grp = 1, steps = 40) {
    let px = x0, py = y0;
    for (let s = 1; s <= steps; s++) {
      const t = s / steps, m = 1 - t;
      const nx = m * m * x0 + 2 * m * t * cx + t * t * x1;
      const ny = m * m * y0 + 2 * m * t * cy + t * t * y1;
      mLine(b, px, py, nx, ny, r, typeof fn === 'function' ? (_lt, x, y) => fn(t, x, y) : fn, grp);
      px = nx; py = ny;
    }
  }
  // Crisp 1-bit diamond sparkle with black ink halo over bright surfaces!
  function mStar(b, cx, cy, r, onLight = true) {
    const ri = Math.round(r);
    const x0 = Math.round(cx), y0 = Math.round(cy);
    if (onLight) {
      for (let d = -ri - 1; d <= ri + 1; d++) {
        mset(b, x0 + d, y0, 2, 9);
        mset(b, x0, y0 + d, 2, 9);
      }
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
        if (Math.abs(i) + Math.abs(j) <= 2) mset(b, x0 + i, y0 + j, 2, 9);
      }
    }
    for (let d = -ri + 1; d <= ri - 1; d++) {
      mset(b, x0 + d, y0, 1, 9);
      mset(b, x0, y0 + d, 1, 9);
    }
    mset(b, x0, y0, 1, 9);
  }
  function mInk(b, thick = 2) {
    const sz = b.sz;
    const sv = b.sv, sg = b.sg, bv = b.v, bg = b.g;
    sv.set(bv); sg.set(bg);
    const s2 = sz + sz, s3 = s2 + sz;
    const cut = (sz * 0.62) | 0;
    for (let y = 3; y < sz - 3; y++) {
      let i = y * sz + 3;
      const sh = y > cut;
      for (let x = 3; x < sz - 3; x++, i++) {
        const cg = sg[i];
        if (sv[i]) {
          if (cg !== 9 && cg !== 0) {
            const a = sg[i - 1], c = sg[i + 1], u = sg[i - sz], d = sg[i + sz];
            if ((a && a !== cg && a !== 9) || (c && c !== cg && c !== 9) ||
                (u && u !== cg && u !== 9) || (d && d !== cg && d !== 9)) {
              bv[i] = 2;
            }
          }
          continue;
        }
        let hit = sv[i - 1] || sv[i + 1] || sv[i - sz] || sv[i + sz] ||
                  sv[i - sz - 1] || sv[i - sz + 1] || sv[i + sz - 1] || sv[i + sz + 1];
        if (!hit && thick >= 2) {
          hit = sv[i - 2] || sv[i + 2] || sv[i - s2] || sv[i + s2] ||
                sv[i - s2 - 1] || sv[i - s2 + 1] || sv[i + s2 - 1] || sv[i + s2 + 1] ||
                sv[i - sz - 2] || sv[i - sz + 2] || sv[i + sz - 2] || sv[i + sz + 2];
        }
        if (!hit && sh) {
          hit = sv[i - s3] || sv[i - s3 - 1] || sv[i - s3 + 1];
        }
        if (hit) { bv[i] = 2; bg[i] = 255; }
      }
    }
  }
  function mFlush(b, data) {
    for (let i = 0; i < b.v.length; i++) {
      const p = b.v[i];
      data[i] = p === 2 ? BLK : p === 1 ? WHT : 0;
    }
  }

  const b = mkM(sz);

  return function(frame = 0) {
    clrM(b);
    const t = frame % 48;
    const ph = t / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 5);
    mEllipse(b, 78, 121, 50 + Math.sin(ph) * 4, 11, (_u, _v, x, y) => tone(x, y, 0.65, 'horiz'), 1);
    mEllipse(b, 78, 121, 37, 7, 1, 1);
    for (let k = -2; k <= 2; k++) mCurve(b, 78 + k * 11, 108 + bob, 78 + k * 13 + Math.sin(ph + k) * 4, 121, 78 + k * 11, 134, 2.2, 2, 2, 12);
    for (const [bx, by, rx, ry] of [[43,100,16,13],[65,106,15,12],[91,106,15,12],[113,100,16,13]]) {
      mEllipse(b, bx, by + bob, rx, ry, (u, v, x, y) => tone(x, y, 0.35 + mSphere(u, v) * 0.55, 'hatch'), 3);
    }
    for (const [lx, ly, rx, ry] of [[37,78,18,13],[119,78,18,13],[58,74,15,17],[97,74,15,17]]) {
      mEllipse(b, lx, ly + bob, rx, ry, (u, v, x, y) => tone(x, y, 0.4 + mSphere(u, v) * 0.55, 'cross'), 4);
      mLine(b, lx - rx * 0.55, ly + bob, lx + rx * 0.55, ly + bob, 1.3, 1, 4);
    }
    mRRect(b, 75, 48 + bob, 6, 52, 0, 2, 5);
    for (const [fx, fy] of [[78,32],[63,45],[93,45],[65,61],[91,61],[78,52]]) {
      mEllipse(b, fx, fy + bob, 11.2, 9, (u, v, x, y) => tone(x, y, 0.62 + mSphere(u, v) * 0.38, 'stipple'), 6);
      mDisc(b, fx, fy + bob, 3, 2, 6);
    }
    mStar(b, 78, 32 + bob, 4, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return floating_water_hyacinth_mono;
}
]);
