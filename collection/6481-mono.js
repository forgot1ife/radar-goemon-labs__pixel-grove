window.pixelBatch("6481-mono",[
function(){
const brass_glass_cutter_mono = (() => {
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
    const sl = Math.sin(ph) * 10;
    mLine(b, 30, 115, 100, 115, 2.2, (_t, x, y) => tone(x, y, 0.72, 'horiz'), 9);
    const x0 = 117 + sl * 0.8, y0 = 32 + Math.sin(ph * 2) * 2;
    const x1 = 50 + sl * 0.8, y1 = 95 + Math.sin(ph * 2) * 2;
    mLine(b, x0, y0, x1, y1, 8.5, (_t, x, y) => tone(x, y, ((x + y) % 12 < 3) ? 0.96 : 0.52, 'hatch'), 1);
    mDisc(b, x0 + 4, y0 - 4, 11, (u, v, x, y) => tone(x, y, 0.38 + mSphere(u, v) * 0.62, 'bayer'), 2);
    mPoly(b, [[x1+11,y1-13],[x1-13,y1+9],[x1-6,y1+22],[x1+13,y1+6]], (_u, v, x, y) => tone(x, y, v < 0.4 ? 0.82 : 0.38, 'cross'), 3);
    mDisc(b, x1 - 11, y1 + 17, 7.8, (u, v, x, y) => tone(x, y, mSphere(u, v), 'bayer'), 4);
    mDisc(b, x1 - 11, y1 + 17, 2.8, 2, 4);
    mStar(b, x1 - 15, y1 + 19, t % 12 < 6 ? 7 : 5, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return brass_glass_cutter_mono;
},
function(){
const clockwork_moth_doll_mono = (() => {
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
    const bob = Math.round(Math.sin(ph) * 5), fy = Math.round(Math.sin(ph * 4) * 11);
    const kw = Math.round(Math.abs(Math.cos(ph * 2)) * 9) + 2;
    mRRect(b, 74, 63 + bob, 8, 30, 0, 2, 1);
    mEllipse(b, 78 - kw, 30 + bob, kw, 9, 1, 1);
    mEllipse(b, 78 + kw, 30 + bob, kw, 9, 1, 1);
    mPoly(b, [[69,80+bob],[24,48+bob+fy],[28,95+bob],[61,102+bob]], (_u, v, x, y) => tone(x, y, v < 0.35 ? 0.82 : 0.42, 'hatch'), 2);
    mPoly(b, [[87,80+bob],[132,48+bob+fy],[128,95+bob],[95,102+bob]], (_u, v, x, y) => tone(x, y, v < 0.35 ? 0.82 : 0.42, 'hatch'), 2);
    mDisc(b, 43, 74 + bob + fy * 0.4, 7.5, 2, 2); mDisc(b, 43, 74 + bob + fy * 0.4, 3.2, 1, 2);
    mDisc(b, 113, 74 + bob + fy * 0.4, 7.5, 2, 2); mDisc(b, 113, 74 + bob + fy * 0.4, 3.2, 1, 2);
    mPoly(b, [[61,84+bob],[95,84+bob],[104,128+bob],[52,128+bob]], (u, v, x, y) => tone(x, y, 0.25 + mSphere(u - 0.5, v - 0.5) * 0.55, 'cross'), 3);
    mDisc(b, 78, 104 + bob, 9, 1, 3); mDisc(b, 78, 104 + bob, 3, 2, 3);
    mDisc(b, 78, 61 + bob, 24, (u, v, x, y) => tone(x, y, 0.68 + mSphere(u, v) * 0.32, 'stipple'), 4);
    mEllipse(b, 58, 41 + bob, 9.5, 5.5, 2, 4); mEllipse(b, 98, 41 + bob, 9.5, 5.5, 2, 4);
    mDisc(b, 68, 63 + bob, 4.5, 2, 4); mDisc(b, 67, 61 + bob, 1.6, 1, 4);
    mDisc(b, 88, 63 + bob, 4.5, 2, 4); mDisc(b, 87, 61 + bob, 1.6, 1, 4);
    mStar(b, 35, 113 - (t % 12) * 2, 5, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return clockwork_moth_doll_mono;
},
function(){
const woodblock_printmaker_mono = (() => {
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
    const carve = Math.sin(ph) * 10, nod = Math.round(Math.sin(ph * 2) * 2);
    mPoly(b, [[52,106],[126,89],[134,119],[61,134]], (_u, v, x, y) => tone(x, y, (y % 9 === 0) ? 0.16 : (v > 0.72 ? 0.3 : 0.68), 'horiz'), 1);
    mLine(b, 72, 106, 115, 95, 3.0, 2, 1);
    mRRect(b, 26, 72 + nod, 48, 52, 11, (u, v, x, y) => tone(x, y, 0.18 + mSphere(u - 0.5, v - 0.5) * 0.45, 'cross'), 2);
    mPoly(b, [[43,72+nod],[61,72+nod],[52,87+nod]], 1, 2);
    mDisc(b, 50, 46 + nod, 20, (u, v, x, y) => tone(x, y, 0.58 + mSphere(u, v) * 0.42, 'stipple'), 3);
    mEllipse(b, 48, 32 + nod, 20.5, 10, 2, 3);
    mRRect(b, 30, 32 + nod, 37, 7, 0, 1, 3);
    mLine(b, 28, 35 + nod, 20, 28 + nod, 3, 1, 3);
    mLine(b, 28, 37 + nod, 22, 46 + nod, 3, 1, 3);
    mLine(b, 52, 46 + nod, 59, 46 + nod, 2.0, 2, 3);
    mLine(b, 63, 46 + nod, 69, 46 + nod, 2.0, 2, 3);
    const hx = 84 + carve, hy = 87 + nod;
    mLine(b, 56, 78 + nod, hx - 4, hy, 6.2, (_t, x, y) => tone(x, y, 0.35, 'hatch'), 4);
    mLine(b, hx - 9, hy - 6, hx + 17, hy + 19, 3.5, 1, 5);
    mDisc(b, hx, hy, 6.5, 1, 4);
    const cp = (t % 18) / 18;
    mEllipse(b, 104 + cp * 22, 95 - Math.sin(cp * Math.PI) * 30, 5.5, 3.2, 1, 9);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return woodblock_printmaker_mono;
},
function(){
const filter_slider_bars_mono = (() => {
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
    mRRect(b, 17, 28, 122, 100, 19, (_u, v, x, y) => tone(x, y, v > 0.85 ? 0.58 : 0.98, 'horiz'), 1);
    const rows = [
      { y: 52, pos: 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(ph)) },
      { y: 78, pos: 0.2 + 0.58 * (0.5 + 0.5 * Math.sin(ph + 2.1)) },
      { y: 104, pos: 0.28 + 0.45 * (0.5 + 0.5 * Math.sin(ph + 4.2)) }
    ];
    for (const r of rows) {
      mRRect(b, 35, r.y - 5, 86, 10, 5, (_u, _v, x, y) => tone(x, y, 0.72, 'hatch'), 2);
      const kx = Math.round(39 + r.pos * 78);
      mRRect(b, 35, r.y - 5, Math.max(8, kx - 35), 10, 5, (_u, _v, x, y) => tone(x, y, 0.22, 'cross'), 2);
      mDisc(b, kx, r.y, 11.2, (u, v, x, y) => Math.hypot(u + 0.3, v + 0.3) < 0.28 ? 1 : tone(x, y, 0.35 + mSphere(u, v) * 0.65, 'bayer'), 3);
    }

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return filter_slider_bars_mono;
},
function(){
const climbing_sugar_glider_mono = (() => {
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
    const gy = Math.round(Math.sin(ph) * 10), sway = Math.round(Math.cos(ph) * 5);
    mLine(b, 26, 52 + gy, 48, 52 + gy, 1.3, 2, 9);
    mLine(b, 22, 95 + gy, 41, 95 + gy, 1.3, 2, 9);
    mCurve(b, 56, 87 + gy, 28, 102 + gy + sway, 19, 78 + gy + sway, 10, (_t, x, y) => tone(x, y, 0.45, 'stipple'), 1, 20);
    mDisc(b, 19, 76 + gy + sway, 6.5, 2, 1);
    mPoly(b, [[43,58+gy],[113,52+gy],[126,97+gy],[97,95+gy],[78,100+gy],[52,106+gy],[56,82+gy]], (_u, v, x, y) => tone(x, y, v < 0.28 ? 0.88 : 0.62, 'stipple'), 2);
    mDisc(b, 113, 50 + gy, 6, 1, 3); mDisc(b, 124, 99 + gy, 6, 1, 3); mDisc(b, 52, 106 + gy, 6, 1, 3);
    mEllipse(b, 84, 80 + gy, 22, 18.5, 1, 3);
    const hx = 93, hy = 63 + gy;
    mDisc(b, hx - 15, hy - 17, 7.8, 1, 4); mDisc(b, hx + 15, hy - 17, 7.8, 1, 4);
    mEllipse(b, hx, hy, 22, 18.5, (u, v, x, y) => tone(x, y, 0.48 + mSphere(u, v) * 0.52, 'stipple'), 5);
    mEllipse(b, hx + 2, hy + 4, 15.5, 11, 1, 5);
    mRRect(b, hx - 2, hy - 17, 5, 13, 0, 2, 5);
    mDisc(b, hx - 7, hy, 5.5, 2, 5); mDisc(b, hx - 9, hy - 2, 1.8, 1, 5);
    mDisc(b, hx + 10, hy, 5.5, 2, 5); mDisc(b, hx + 8, hy - 2, 1.8, 1, 5);
    mDisc(b, hx + 2, hy + 6, 3, 2, 5);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return climbing_sugar_glider_mono;
},
function(){
const sesame_ball_plate_mono = (() => {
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
    for (let i = 0; i < 3; i++) {
      const sp = (t / 48 + i * 0.33) % 1;
      mDisc(b, 52 + i * 26 + Math.sin(sp * Math.PI * 2 + i) * 5, 54 - sp * 30, 4.8, 1, 9);
    }
    mEllipse(b, 78, 113, 56, 20, (_u, _v, x, y) => tone(x, y, 0.28, 'cross'), 1);
    mEllipse(b, 78, 106, 56, 19, 1, 1);
    mEllipse(b, 78, 106, 41, 13, (_u, _v, x, y) => tone(x, y, 0.72, 'hatch'), 1);
    function ball(cx, cy, r) {
      mDisc(b, cx, cy, r, (u, v, x, y) => tone(x, y, 0.22 + mSphere(u, v) * 0.56, 'stipple'), 2);
      for (let k = 0; k < 20; k++) {
        const a = k * 2.399, rr = Math.sqrt((k + 0.5) / 20) * (r - 3.5);
        mEllipse(b, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.2, 1.4, 1, 2);
      }
    }
    ball(56, 93, 22); ball(100, 93, 22); ball(78, 72, 23);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return sesame_ball_plate_mono;
},
function(){
const wiggling_toes_foot_mono = (() => {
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
    mEllipse(b, 76, 97, 41, 30, (u, v, x, y) => tone(x, y, 0.58 + mSphere(u, v) * 0.42, 'stipple'), 1);
    mRRect(b, 43, 91, 65, 37, 15, (u, v, x, y) => tone(x, y, 0.55 + mSphere(u - 0.5, v - 0.5) * 0.45, 'stipple'), 1);
    const toes = [[43,58,13.5,16],[67,52,9.5,13.5],[87,56,8.5,12],[104,63,7.8,10.5],[117,74,6.5,9]];
    for (let i = 0; i < 5; i++) {
      const w = Math.max(0, Math.sin(ph * 2 - i * 0.9)) * 10;
      const [tx, ty0, rx, ry] = toes[i];
      const ty = ty0 - w;
      mEllipse(b, tx, ty, rx, ry, (u, v, x, y) => tone(x, y, 0.58 + mSphere(u, v) * 0.42, 'stipple'), 2 + i);
      mEllipse(b, tx, ty - ry * 0.35, rx * 0.55, ry * 0.36, 1, 2 + i);
      if (w >= 6) {
        mLine(b, tx - 4, ty - ry - 6, tx, ty - ry - 11, 1.8, 2, 9);
        mLine(b, tx + 4, ty - ry - 6, tx + 2, ty - ry - 11, 1.8, 2, 9);
      }
    }

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wiggling_toes_foot_mono;
},
function(){
const ice_pack_wrap_band_mono = (() => {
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
    const fy = Math.round(Math.sin(t / 36 * Math.PI * 2) * 4);
    mRRect(b, 17, 63, 122, 43, 17, (_u, v, x, y) => tone(x, y, v < 0.25 ? 0.55 : v < 0.72 ? 0.28 : 0.14, 'cross'), 1);
    mRRect(b, 110, 69, 20, 30, 4, (_u, _v, x, y) => tone(x, y, 0.85, 'stipple'), 1);
    mRRect(b, 48, 52, 61, 61, 13, (u, v, x, y) => tone(x, y, 0.55 + mSphere(u - 0.5, v - 0.5) * 0.45, 'bayer'), 2);
    mRRect(b, 54, 58, 48, 48, 9, (_u, _v, x, y) => tone(x, y, 0.78, 'hatch'), 2);
    const sx = 78, sy = 82;
    mLine(b, sx - 13, sy, sx + 13, sy, 2.2, 1, 2);
    mLine(b, sx, sy - 13, sx, sy + 13, 2.2, 1, 2);
    mLine(b, sx - 9, sy - 9, sx + 9, sy + 9, 1.8, 1, 2);
    mLine(b, sx - 9, sy + 9, sx + 9, sy - 9, 1.8, 1, 2);
    mStar(b, 39, 37 + fy, 7, true);
    mStar(b, 117, 41 - fy, 6, true);
    mStar(b, 78, 128 + fy * 0.6, 5, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return ice_pack_wrap_band_mono;
},
function(){
const compact_shoe_deodorizer_mono = (() => {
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
    const p = (t % 18) / 18;
    for (const [cx, dir] of [[50, -1], [106, 1]]) {
      for (let w = 0; w < 2; w++) {
        const wp = (p + w * 0.5) % 1, r = 9 + wp * 19, cyW = 52 - wp * 24;
        mCurve(b, cx + dir * 4 - r, cyW + 4, cx + dir * 4, cyW - r * 0.55, cx + dir * 4 + r, cyW + 4, 2.0, 2, 9, 14);
      }
      mEllipse(b, cx, 91, 24, 37, (u, v, x, y) => tone(x, y, 0.68 + mSphere(u, v) * 0.32, 'bayer'), 1);
      mEllipse(b, cx, 56, 15, 8, (_u, _v, x, y) => tone(x, y, 0.35, 'bayer'), 1);
      mEllipse(b, cx, 55, 9, 4, 1, 1);
      for (let y = 78; y <= 100; y += 6) mLine(b, cx - 11, y, cx + 11, y, 1.5, 2, 1);
      mDisc(b, cx, 113, 4, (t % 12 < 6) ? 1 : 2, 1);
    }

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return compact_shoe_deodorizer_mono;
},
function(){
const wooden_ring_toss_peg_mono = (() => {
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
    const bp = t / 36;
    const blueY = bp < 0.5 ? (32 + (bp / 0.5) ** 2 * 61) : (93 - Math.sin((bp - 0.5) / 0.5 * Math.PI) * 11);
    const blueX = bp < 0.5 ? (100 - (bp / 0.5) * 22) : 78;
    const rb = (bp >= 0.45 && bp < 0.65) ? Math.sin((bp - 0.45) / 0.2 * Math.PI) * 4 : 0;

    mEllipse(b, 78, 121, 48, 16, 2, 1);
    mEllipse(b, 78, 115, 48, 15, (_u, v, x, y) => tone(x, y, v < 0 ? 0.72 : 0.42, 'horiz'), 1);
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.05) mEllipse(b, 78 + Math.cos(a) * 35, 106 - rb + Math.sin(a) * 11, 6, 5.5, 2, 2);
    mRRect(b, 68, 39, 20, 78, 6, (u, _v, x, y) => tone(x, y, u < 0.35 ? 0.85 : 0.42, 'horiz'), 3);
    mDisc(b, 78, 37, 11, (u, v, x, y) => tone(x, y, mSphere(u, v), 'bayer'), 3);
    for (let a = 0; a <= Math.PI; a += 0.05) mEllipse(b, 78 + Math.cos(a) * 35, 106 - rb + Math.sin(a) * 11, 6.5, 6, (_u, _v, x, y) => tone(x, y, 0.35, 'cross'), 4);
    for (let a = Math.PI; a <= Math.PI * 2; a += 0.05) if (blueY >= 46) mEllipse(b, blueX + Math.cos(a) * 31, blueY + Math.sin(a) * 10, 5.5, 5, 2, 2);
    for (let a = 0; a <= Math.PI; a += 0.05) mEllipse(b, blueX + Math.cos(a) * 31, blueY + Math.sin(a) * 10, 6, 5.5, 1, 5);
    if (bp < 0.48) for (let a = Math.PI; a <= Math.PI * 2; a += 0.05) mEllipse(b, blueX + Math.cos(a) * 31, blueY + Math.sin(a) * 10, 5.5, 5, (_u, _v, x, y) => tone(x, y, 0.65, 'hatch'), 5);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_ring_toss_peg_mono;
}
]);
