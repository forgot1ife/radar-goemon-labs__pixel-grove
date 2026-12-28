window.pixelBatch("6521-mono",[
function(){
const wooden_marble_solitaire_mono = (() => {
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
    const p = t < 20 ? t / 20 : 1;
    const hx = 52 + p * 52, hy = 85 - Math.sin(p * Math.PI) * 39;
    mEllipse(b, 78, 100, 56, 32, 2, 1);
    mEllipse(b, 78, 91, 56, 31, (_u, v, x, y) => tone(x, y, 0.52 + (0.5 - v) * 0.25, 'horiz'), 1);
    const holes = [[52,85],[78,85],[104,85],[78,69],[78,100],[58,100],[97,100],[58,69],[97,69]];
    for (const [x, y] of holes) mEllipse(b, x, y, 8.5, 5, 2, 1);
    const marbles = [[78,85,0.22],[78,69,0.45],[78,100,0.68],[58,100,0.42],[97,100,0.28],[58,69,0.72],[97,69,0.32]];
    for (const [mx, my, d] of marbles) {
      mDisc(b, mx, my - 4, 9.5, (u, v, x, y) => Math.hypot(u + 0.3, v + 0.3) < 0.25 ? 1 : tone(x, y, d * 0.5 + mSphere(u, v) * 0.55, 'bayer'), 2);
    }
    mDisc(b, hx, hy - 4, 10.5, (u, v, x, y) => Math.hypot(u + 0.3, v + 0.3) < 0.28 ? 1 : tone(x, y, 0.35 + mSphere(u, v) * 0.65, 'bayer'), 3);
    if (t >= 19 && t < 28) mStar(b, 104, 65, 5, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_marble_solitaire_mono;
},
function(){
const vintage_ink_blotter_mono = (() => {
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
    const tilt = Math.sin(t / 36 * Math.PI * 2) * 0.24;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rot = (lx, ly) => [78 + lx * ca - ly * sa, 104 + lx * sa + ly * ca];
    for (let lx = -48; lx <= 48; lx++) {
      const yB = -Math.pow(lx / 48, 2) * 22 + 2;
      for (let ly = Math.round(yB - 11); ly <= Math.round(yB); ly++) {
        const p = rot(lx, ly);
        const sm = Math.hypot(lx + 9, ly + 2) < 12 || Math.hypot(lx - 19, ly + 4) < 7;
        mset(b, p[0], p[1], sm ? 2 : 1, 1);
      }
    }
    for (let lx = -50; lx <= 50; lx++) {
      const arch = -22 - (1 - Math.pow(lx / 50, 2)) * 20;
      const base = -Math.pow(lx / 50, 2) * 22 - 7;
      for (let ly = Math.round(arch); ly <= Math.round(base); ly++) {
        const p = rot(lx, ly);
        mset(b, p[0], p[1], tone(p[0], p[1], ly < arch + 6 ? 0.85 : 0.42, 'horiz'), 2);
      }
    }
    const h0 = rot(0, -39), h1 = rot(0, -63);
    mLine(b, h0[0], h0[1], h1[0], h1[1], 6, 2, 3);
    mDisc(b, h1[0], h1[1], 14, (u, v, x, y) => tone(x, y, 0.3 + mSphere(u, v) * 0.65, 'horiz'), 3);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return vintage_ink_blotter_mono;
},
function(){
const sliding_wood_tea_tray_mono = (() => {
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
    const tilt = Math.round(Math.sin(ph) * 3), sh = 30 + (t / 48) * 95;
    mPoly(b, [[22,78+tilt],[104,78+tilt],[104,106+tilt],[22,106+tilt]], (_u, _v, x, y) => tone(x, y, 0.25, 'cross'), 1);
    mPoly(b, [[104,78+tilt],[134,48+tilt],[134,76+tilt],[104,106+tilt]], 2, 1);
    mPoly(b, [[22,78+tilt],[52,48+tilt],[134,48+tilt],[104,78+tilt]], (_u, _v, x, y) => {
      if (Math.abs(x - sh + (y - 65) * 0.4) < 6) return 1;
      return ((Math.round(x) % 15 < 2) || (Math.round(y) % 11 < 2)) ? 1 : tone(x, y, 0.4, 'hatch');
    }, 2);
    mRRect(b, 43, 89 + tilt, 39, 7, 0, 2, 1);
    if (t % 24 < 6) mStar(b, 76, 63 + tilt, 5, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return sliding_wood_tea_tray_mono;
},
function(){
const bimetallic_strip_coil_mono = (() => {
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
    const heat = 0.5 + 0.5 * Math.sin(t / 48 * Math.PI * 2);
    mDisc(b, 78, 78, 53, (_u, _v, x, y) => tone(x, y, 0.45, 'cross'), 1);
    mDisc(b, 78, 78, 46, 1, 1);
    const turns = 2.6 + heat * 0.45;
    for (let k = 0; k <= 240; k++) {
      const v = k / 240, a = v * Math.PI * 2 * turns, r = 6 + v * (34 - heat * 5);
      mDisc(b, 78 + Math.cos(a) * (r + 2.8), 78 + Math.sin(a) * (r + 2.8), 3.0, 2, 2);
      mDisc(b, 78 + Math.cos(a) * (r - 2.8), 78 + Math.sin(a) * (r - 2.8), 3.0, (_u, _v, x, y) => tone(x, y, 0.72, 'bayer'), 2);
    }
    const ta = turns * Math.PI * 2;
    mLine(b, 78, 78, 78 + Math.cos(ta) * 41, 78 + Math.sin(ta) * 41, 2.5, 2, 3);
    mDisc(b, 78, 78, 7, 2, 3);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return bimetallic_strip_coil_mono;
},
function(){
const pocket_metronome_clip_mono = (() => {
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
    const pos = t < 12 ? t / 12 : 1 - (t - 12) / 12;
    const atEnd = (t <= 2 || t >= 22 || (t >= 11 && t <= 13));
    mRRect(b, 56, 24, 43, 26, 6, (_u, _v, x, y) => tone(x, y, 0.42, 'cross'), 1);
    mRRect(b, 35, 41, 86, 86, 15, (u, v, x, y) => tone(x, y, 0.14 + mSphere(u - 0.5, v - 0.5) * 0.35, 'bayer'), 2);
    mRRect(b, 45, 52, 65, 35, 6, 2, 2);
    mRRect(b, 52 + Math.round(pos * 48), 56, 6, 26, 0, 1, 2);
    mDisc(b, 56, 104, 7, 1, 2); mDisc(b, 78, 104, 8, (_u, _v, x, y) => tone(x, y, 0.4, 'bayer'), 2); mDisc(b, 100, 104, 7, 1, 2);
    mDisc(b, 78, 119, 4.8, atEnd ? 1 : 2, 2);
    if (atEnd) mStar(b, 78, 30, 6, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return pocket_metronome_clip_mono;
},
function(){
const harbor_tide_gauge_mono = (() => {
  // 港の潮位柱　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    const level = Math.round(100 + Math.sin(p) * 9);
    bake('post', () => {
      // 目盛り柱
      poly([[55, 29], [87, 29], [87, 136], [55, 136]], cyl(55, 87, 0, 0.6), 3);
      for (let i = 0; i < 10; i++) {
        const y = 33 + i * 10;
        if (i % 2 === 0) poly([[58, y], [72, y], [72, y + 10], [58, y + 10]], K, 0);
        else poly([[72, y], [84, y], [84, y + 10], [72, y + 10]], K, 0);
        for (let k = 0; k < 10; k += 3) path([[i % 2 ? 58 : 77, y + k], [i % 2 ? (k ? 63 : 68) : (k ? 82 : 84), y + k]], 1, K);
      }
      poly([[51, 23], [91, 23], [91, 29], [51, 29]], hatch(4, 1, 1, 2), 2);
      poly([[53, 23], [71, 13], [89, 23]], lin(56, 0, 88, 0, 0.1, 0.8), 2);
      ell(71, 13, 4, 4, sph(71, 13, 4, 4), 2);
      // 浮きの案内レール
      for (const y of [36, 122]) poly([[87, y], [106, y], [106, y + 5], [87, y + 5]], 0.5, 2);
      path([[104, 34], [104, 134]], 3, W, 2);
    });
    // 浮き指標
    const fy = level - 3;
    poly([[85, fy], [96, fy - 7], [96, fy + 7]], hatch(3, 1, -1, 2), 2);
    ell(108, fy, 14, 11, sph(108, fy, 14, 11, 0.15, 1), 2);
    path(arc(108, fy - 2, 13, 4, 0.15, Math.PI - 0.15), 3, W);
    ell(104, fy - 6, 3, 2, W, 0);
    // 水面
    const wave = x => level + Math.sin(x * 0.11 - p * 2) * 3 + Math.sin(x * 0.23 + p) * 1.5;
    const top = [];
    for (let x = 15; x <= 141; x += 3) top.push([x, wave(x)]);
    poly(top.concat([[136, 129], [120, 137], [98, 141], [60, 141], [36, 137], [20, 129]]), (x, y) => {
      const d = y - wave(x);
      if (d < 3) return 0;
      if (mod(y - level + Math.sin(x * 0.16 - p * 2) * 2.5, 9) < 2 && hash((x + f * 0) >> 3, y >> 2) > 0.3) return 0.05;
      return clamp(0.3 + d / 62);
    }, 2);
    path(top.map(([x, y]) => [x, y + 3]), 1, K);
    // 柱まわりの波しぶき
    for (let i = 0; i < 4; i++) {
      const t = mod(f + i * 12, 24);
      const dir = i % 2 ? 1 : -1;
      const bx = i % 2 ? 90 : 52;
      if (t < 12) puff(bx + dir * t * 0.9, wave(bx) - Math.sin(t / 12 * Math.PI) * 11, t < 7 ? 2 : 1, 1);
    }
    path(arc(71, level + 3, 25, 5, 0.3, 2.8), 2, W);
    twinkle(f, 48, 6, 33, level + 16, 5);
    twinkle(f, 48, 30, 116, level + 24, 5);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return harbor_tide_gauge_mono;
},
function(){
const moonlit_windy_meadow_mono = (() => {
  // 月夜の銀の草原　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    bake('sky', () => {
      ell(78, 78, 65, 65, (x, y) => {
        const d = Math.hypot(x - 78, y - 55);
        if (d < 34) return 0.55;
        if (d < 44) return 0.78;
        if (hash(x, y) > 0.992) return 0;
        return y > 92 ? 0.82 : 1;
      }, 2);
      ell(78, 55, 27, 27, sph(78, 55, 27, 27, -0.1, 0.4), 1);
      for (const [x, y, r] of [[68, 46, 6], [87, 61, 8], [74, 68, 3], [90, 43, 3], [64, 62, 2]]) {
        ell(x, y, r, r * 0.85, 0.32, 0);
        path(arc(x, y, r, r * 0.85, 3.4, 5.4), 1, K);
      }
      for (const [x, y] of [[32, 48], [43, 30], [119, 36], [128, 64], [26, 71], [108, 20]]) spark(x, y, 2);
    });
    // 雲
    const cx = Math.round(Math.sin(p) * 8);
    path([[36 + cx, 72], [66 + cx, 72]], 3, 0.25, 1);
    path([[48 + cx, 76], [58 + cx, 76]], 2, 0.25, 1);
    path([[92 - cx, 40], [122 - cx, 40]], 2, 0.3, 1);
    // 草の波
    const ring = (x, y) => (x - 78) ** 2 + (y - 78) ** 2 <= 64 * 64;
    const hill = x => 101 + Math.sin(x * 0.045 + 1) * 7;
    bake('hill', () => fill(10, 90, 146, 146, (x, y) => y >= hill(x) && ring(x, y), (x, y) => (y - hill(x) < 2 ? 0 : 0.75), 0));
    const blade = (x, base, h, w, i, t) => {
      const s = Math.sin(p * 2 - x * 0.07) * 8 + Math.sin(p + i) * 1.5 + 4;
      const pts = [[x - w, base], [x - w * 0.6 + s * 0.3, base - h * 0.55], [x + s, base - h], [x + w * 0.4 + s * 0.35, base - h * 0.5], [x + w, base]];
      poly(pts, t, 1);
    };
    for (let i = 0; i < 24; i++) {
      const x = 17 + i * 5.3;
      blade(x, 122 + hash(i, 3) * 6, 20 + hash(i, 7) * 14, 2.4, i, 0.45);
    }
    for (let i = 0; i < 20; i++) {
      const x = 22 + i * 5.9;
      const base = Math.min(140, 78 + Math.sqrt(Math.max(0, 61 * 61 - (x - 78) ** 2)));
      blade(x, base, 24 + hash(i, 11) * 20, 2.8, i + 3, i % 3 === 0 ? 0.2 : 0);
    }
    // 白い蛍
    for (const [x, y, k, ph] of [[34, 92, 1, 0], [56, 80, 2, 2], [100, 86, 1, 4], [122, 96, 2, 1], [78, 108, 1, 3], [112, 62, 1, 5]]) {
      const fx = x + Math.cos(p * k + ph) * 7, fy = y + Math.sin(p + ph * 2) * 6;
      const r = 1.5 + Math.max(0, Math.sin(p * 2 + ph)) * 1.2;
      ell(fx, fy, r + 3, r + 3, (a, b) => ((a + b) % 2 === 0 && (b % 2 === 0) ? 0 : null), 0);
      puff(fx, fy, r, 1.5);
    }
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return moonlit_windy_meadow_mono;
},
function(){
const amber_resin_platform_mono = (() => {
  // 琥珀の岩足場　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    bake('rock', () => {
      poly([[16, 80], [140, 76], [134, 98], [122, 104], [118, 122], [100, 126], [88, 144], [70, 132], [52, 136], [40, 116], [26, 110]], 0.72, 3);
      poly([[18, 82], [44, 86], [40, 114], [27, 108]], 0.45, 1);
      poly([[44, 86], [80, 90], [72, 130], [52, 134], [41, 116]], hatch(4, 1, 1, 1, 0.5), 1);
      poly([[80, 90], [112, 88], [98, 124], [88, 140], [72, 130]], 0.88, 1);
      poly([[112, 88], [138, 78], [133, 97], [121, 102], [117, 120], [100, 124]], hatch(3, 1, -1, 1, 0.7), 1);
      path([[44, 90], [56, 104], [52, 116]], 1, K);
      path([[100, 94], [92, 108], [96, 118]], 1, W);
      path([[28, 88], [36, 94]], 1, W);
    });
    bake('amber', () => {
      // 張り付いた琥珀の塊
      const lump = [[14, 66], [24, 46], [46, 38], [68, 44], [86, 34], [112, 40], [134, 50], [143, 68], [137, 86], [128, 90], [126, 103], [120, 106], [116, 90], [98, 94], [82, 92], [76, 112], [69, 114], [66, 93], [48, 94], [36, 90], [32, 100], [26, 99], [24, 86], [16, 82]];
      poly(lump, lin(40, 40, 110, 100, 0.08, 0.55), 3);
      poly([[24, 46], [46, 38], [68, 44], [86, 34], [112, 40], [134, 50], [118, 60], [92, 56], [70, 64], [42, 58]], lin(30, 40, 120, 60, 0, 0.22), 1);
      poly([[14, 66], [24, 46], [42, 58], [38, 82], [16, 82]], 0.3, 1);
      poly([[42, 58], [70, 64], [64, 90], [38, 82]], 0.14, 1);
      poly([[92, 56], [118, 60], [112, 86], [84, 88]], 0.45, 1);
      poly([[118, 60], [134, 50], [143, 68], [137, 86], [112, 86]], 0.66, 1);
      path([[27, 49], [45, 42], [64, 46]], 3, W);
      path([[76, 42], [88, 39], [108, 43]], 2, W);
      path([[20, 66], [22, 76]], 3, W);
      path([[123, 93], [123, 101]], 1, W);
      path([[71, 98], [71, 108]], 2, W);
      // 閉じ込められた葉
      path(bez([92, 78], [98, 70], [106, 70], [110, 66]), 2, K);
      for (let i = 0; i < 4; i++) {
        ell(94 + i * 4.5, 71 - i * 1.5, 3.5, 1.6, K, 0, -1);
        ell(97 + i * 4.5, 78 - i * 2.5, 3.5, 1.6, K, 0, 0.3);
      }
    });
    // 脈打つ光の粒
    [[30, 70, 0], [54, 76, 2.1], [76, 60, 4.2], [112, 76, 1.1], [128, 66, 3.3], [58, 50, 5.2]].forEach(([x, y, ph], i) => {
      const s = (Math.sin(p * 2 + ph) + 1) / 2;
      const yy = y + Math.sin(p + ph) * 2;
      const r = 4 + s * 5;
      ell(x, yy, r, r, (a, b) => (Math.hypot(a - x, b - yy) > r - 2.5 ? ((a + b) % 2 ? null : 0) : 0), 0);
      puff(x, yy, 1 + s * 2, 1);
      if (s > 0.75) spark(x, yy, 3 + (s - 0.75) * 20 + (i % 2));
    });
    // 光沢の走り
    const sx = -30 + mod(f * 6, 288);
    fill(14, 34, 143, 92, (x, y) => mod(x + y * 0.8 - sx - 50, 400) < 4 && g2(x, y), 0, 0);
    function g2(x, y) { return inside([[24, 48], [86, 36], [134, 52], [138, 82], [100, 90], [28, 84]], x, y); }
    // 立ちのぼる暖かい粒
    for (let i = 0; i < 5; i++) {
      const t = mod(f + i * 10, 48) / 48;
      puff(34 + i * 23 + Math.sin(t * TAU + i) * 3, 36 - t * 22, t < 0.7 ? 1.5 : 0.8, 1);
    }
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return amber_resin_platform_mono;
},
function(){
const pleated_sailor_beret_mono = (() => {
  // リボン付き水兵帽　12fps・24コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    const bob = Math.round(Math.sin(p) * 1.5);
    const ribbon = (ox, oy, len, ph, wide, t) => {
      const top = [], bot = [];
      for (let i = 0; i <= 14; i++) {
        const q = i / 14;
        const x = ox + q * len * 0.62 + Math.sin(q * 4 - p + ph) * 3 * q;
        const y = oy + q * len * 0.68 + Math.sin(q * 6.5 - p * 2 + ph) * 6 * q;
        const w = wide * (0.8 + q * 0.45) * (0.82 + 0.18 * Math.cos(q * 6 - p * 2 + ph));
        top.push([x + w * 0.6, y - w * 0.55]);
        bot.push([x - w * 0.6, y + w * 0.55]);
      }
      const e = top[14], b = bot[14];
      const notch = [(e[0] + b[0]) / 2 - 7, (e[1] + b[1]) / 2 - 7];
      poly(top.concat([notch], bot.slice().reverse()), t, 2);
      path(top.slice(0, 13).map((q, i) => [q[0] * 0.72 + bot[i][0] * 0.28, q[1] * 0.72 + bot[i][1] * 0.28]), 1, W);
    };
    ribbon(110, 90 + bob, 42, 0, 8, 0.82);
    ribbon(102, 96 + bob, 50, 1.9, 8, 1);
    bake('beret', () => {
      const crown = bez([20, 82], [2, 40], [42, 22], [78, 22], 18).concat(bez([78, 22], [118, 22], [152, 44], [134, 80], 18), bez([134, 80], [110, 98], [50, 100], [20, 82], 14));
      poly(crown, (x, y) => {
        const u = (x - 66) / 72, v = (y - 50) / 48;
        return clamp((u * 0.55 + v * 0.8) * 0.8 - 0.05) * 0.7 + (u * u + v * v > 0.95 ? 0.15 : 0);
      }, 3);
      // ひだ
      for (const [a, b, c] of [[[70, 33], [42, 38], [24, 64]], [[74, 34], [56, 52], [44, 88]], [[80, 35], [80, 60], [76, 92]], [[86, 34], [104, 50], [108, 88]], [[89, 32], [118, 38], [134, 66]]]) {
        const l = bez(a, b, b, c);
        path(l.slice(2), 1, K);
        path(l.slice(5, 15).map(q => [q[0] + 3, q[1] + 2]), 2, hatch(3, 1, 1, 2, 0.1));
      }
      ell(79, 29, 9, 6, sph(79, 29, 9, 6, 0, 0.85), 2);
      // 紺の縁取りバンド
      const hi = bez([21, 80], [44, 99], [112, 99], [134, 78], 20);
      const lo = bez([30, 99], [54, 117], [106, 117], [126, 96], 20);
      poly(hi.concat(lo.slice().reverse()), K, 2);
      path(bez([25, 87], [48, 105], [110, 105], [131, 85]), 2, W);
      path(bez([29, 95], [52, 112], [108, 112], [127, 93]), 1, W);
    });
      // 結び目
      ell(110, 94 + bob, 8, 7, 0.85, 2, 0.5);
      path([[106, 91 + bob], [111, 90 + bob], [115, 94 + bob]], 1, W);
    // 潮風
    for (let i = 0; i < 3; i++) {
      const t = mod(f + i * 8, 24);
      const x = 16 + t * 2;
      if (t < 20) path(bez([x, 112 + i * 10], [x + 6, 108 + i * 10], [x + 10, 116 + i * 10], [x + 16, 111 + i * 10], 8), 1, W, 1);
    }
    twinkle(f, 24, 3, 44, 46, 6);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 24);
    g.fill(0);
    art(f, f / 24 * TAU);
    flush();
    return canvas;
  };
})();
return pleated_sailor_beret_mono;
},
function(){
const spiced_chai_glass_mono = (() => {
  // 香辛料のチャイ　12fps・48コマ
  const S = 156, N = S * S, K = 1, W = 0, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const msk = new Uint8Array(N), discs = {}, store = {};
  let g = new Uint8Array(N); // 0=透明 1=黒 2=白

  const clamp = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const mod = (a, n) => ((a % n) + n) % n;
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // t は黒の濃さ(0〜1)か、それを返す関数。null は塗らない
  function ink(t, x, y) {
    const d = typeof t === "function" ? t(x, y) : t;
    return d === null ? 0 : d > (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 2;
  }
  function disc(r) {
    if (discs[r]) return discs[r];
    const o = [], n = Math.ceil(r);
    for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (a * a + b * b <= r * r + 0.3) o.push([a, b]);
    return (discs[r] = o);
  }
  function set(x, y, v) { if (v && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = v; }
  // 形を塗り、外側へ太さ line の黒い輪郭を付ける
  function fill(x0, y0, x1, y1, test, t, line) {
    const xa = Math.max(2, Math.floor(x0)), xb = Math.min(S - 3, Math.ceil(x1));
    const ya = Math.max(2, Math.floor(y0)), yb = Math.min(S - 3, Math.ceil(y1));
    const idx = [];
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) if (test(x, y)) { idx.push(y * S + x); msk[y * S + x] = 1; }
    if (line > 0) {
      const r = disc(line);
      for (const i of idx) {
        if (msk[i - 1] && msk[i + 1] && msk[i - S] && msk[i + S]) continue;
        const x = i % S, y = (i / S) | 0;
        for (const o of r) if (!msk[(y + o[1]) * S + x + o[0]]) set(x + o[0], y + o[1], 1);
      }
    }
    for (const i of idx) {
      const v = ink(t, i % S, (i / S) | 0);
      if (v) g[i] = v;
      msk[i] = 0;
    }
  }
  function ell(cx, cy, rx, ry, t, line = 2, a = 0) {
    const c = Math.cos(a), s = Math.sin(a), R = Math.max(rx, ry);
    fill(cx - R, cy - R, cx + R, cy + R, (x, y) => {
      const u = ((x - cx) * c + (y - cy) * s) / rx, v = ((y - cy) * c - (x - cx) * s) / ry;
      return u * u + v * v <= 1;
    }, t, line);
  }
  function inside(p, x, y) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) r = !r;
    }
    return r;
  }
  function poly(p, t, line = 2) {
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    let row = -1, xs = [];
    fill(a, b, c, d, (x, y) => {
      if (y !== row) {
        row = y; xs = [];
        const v = y + 0.017;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > v) !== (yj > v)) xs.push((xj - xi) * (v - yi) / (yj - yi) + xi);
        }
      }
      let r = false;
      for (const e of xs) if (x + 0.013 < e) r = !r;
      return r;
    }, t, line);
  }
  // 太さが r0→r1 に変わる丸棒
  function cap(x0, y0, x1, y1, r0, r1, t, line = 2) {
    const R = Math.max(r0, r1), ax = x1 - x0, ay = y1 - y0, L = ax * ax + ay * ay || 1;
    fill(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const k = clamp(((x - x0) * ax + (y - y0) * ay) / L);
      const ex = x - x0 - k * ax, ey = y - y0 - k * ay, w = r0 + (r1 - r0) * k;
      return ex * ex + ey * ey <= w * w;
    }, t, line);
  }
  // 太さ w の折れ線。edge があれば黒ふち付き
  function path(p, w = 1, t = K, edge = 0) {
    for (let pass = edge ? 0 : 1; pass < 2; pass++) {
      const o = disc(pass ? w / 2 : w / 2 + edge), c = pass ? t : K;
      for (let i = 1; i < p.length; i++) {
        const [x0, y0] = p[i - 1], [x1, y1] = p[i];
        const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
        for (let k = 0; k <= n; k++) {
          const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n);
          for (const d of o) set(x + d[0], y + d[1], ink(c, x + d[0], y + d[1]));
        }
      }
    }
  }
  function bez(a, b, c, d, n = 16) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      p.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return p;
  }
  function arc(cx, cy, rx, ry, a0, a1, n = 24) {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  }
  function turn(pts, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  }
  // 左上光源の球面陰影
  function sph(cx, cy, rx, ry, lo = 0, hi = 0.8) {
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      return hi - (hi - lo) * clamp((-0.5 * u - 0.6 * v + 0.62 * z) * 1.2);
    };
  }
  // 円柱の陰影
  function cyl(x0, x1, lo = 0, hi = 0.75) {
    return (x, y) => lo + (hi - lo) * clamp(Math.abs((x - x0) / (x1 - x0) * 2 - 0.6) * 0.8 - 0.1);
  }
  function lin(ax, ay, bx, by, d0, d1) {
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    return (x, y) => d0 + (d1 - d0) * clamp(((x - ax) * dx + (y - ay) * dy) / L);
  }
  function hatch(gap, dx, dy, w = 1, bg = 0) {
    return (x, y) => (mod(x * dx + y * dy, gap) < w ? 1 : typeof bg === "function" ? bg(x, y) : bg);
  }
  // 黒ふち付きの白い粒
  function puff(x, y, r, e = 1.5) {
    x = Math.round(x); y = Math.round(y);
    for (const o of disc(r + e)) set(x + o[0], y + o[1], 1);
    for (const o of disc(r)) set(x + o[0], y + o[1], 2);
  }
  // 十字のきらめき
  function spark(x, y, r) {
    r = Math.round(r);
    if (r < 1) return;
    x = Math.round(x); y = Math.round(y);
    for (let i = -r - 1; i <= r + 1; i++) {
      set(x + i, y - 1, 1); set(x + i, y + 1, 1); set(x - 1, y + i, 1); set(x + 1, y + i, 1);
    }
    for (let i = -r; i <= r; i++) { set(x + i, y, 2); set(x, y + i, 2); }
    if (r > 3) for (const a of [-1, 1]) for (const b of [-1, 1]) set(x + a, y + b, 2);
  }
  // 周期 per のうち at から len コマだけ光る
  function twinkle(f, per, at, x, y, r, len = 10) {
    const t = mod(f - at, per);
    if (t < len) spark(x, y, r * Math.sin((t + 0.5) / len * Math.PI));
  }
  // 立ちのぼる湯気
  function steam(x, y, h, f, seed, amp = 4) {
    const pts = [];
    for (let k = 0; k <= h; k++) {
      if (mod(k - f + seed * 7, 24) >= 17) continue;
      const q = k / h;
      pts.push([Math.round(x + Math.sin(k * 0.17 - f * TAU / 24 + seed) * amp * (0.3 + q)), y - k, q < 0.6 ? 2.3 : q < 0.85 ? 1.6 : 1]);
    }
    for (let pass = 0; pass < 2; pass++) for (const [a, b, r] of pts) for (const o of disc(pass ? r : r + 1.2)) set(a + o[0], b + o[1], pass ? 2 : 1);
  }
  // 静止部分は一度だけ描いて再利用
  function bake(key, fn, ox = 0, oy = 0) {
    let L = store[key];
    if (!L) {
      const prev = g;
      g = new Uint8Array(N); fn();
      L = store[key] = [];
      for (let i = 0; i < N; i++) if (g[i]) L.push(i % S, (i / S) | 0, g[i]);
      g = prev;
    }
    const mx = Math.round(ox), my = Math.round(oy);
    for (let k = 0; k < L.length; k += 3) set(L[k] + mx, L[k + 1] + my, L[k + 2]);
  }
  function flush() {
    for (let i = 0; i < N; i++) out[i] = g[i] === 2 ? 0xfffbffff : g[i] === 1 ? 0xff1a1010 : 0;
    ctx.putImageData(img, 0, 0);
  }

  const art = function (f, p) {
    const bodyPts = [[42, 62], [106, 62], [99, 136], [92, 143], [56, 143], [49, 136]];
    bake('glass', () => {
      poly(bodyPts, 0, 3);
      // ミルク色の中身
      poly([[46, 71], [102, 71], [96, 131], [89, 135], [59, 135], [52, 131]], (x, y) => {
        const c = Math.abs((x - 74) / 28 + 0.3);
        return 0.12 + clamp(c - 0.25) * 0.5 + clamp((y - 112) / 40) * 0.3;
      }, 1);
      // 対流の渦
      path(bez([54, 100], [66, 86], [86, 116], [98, 96]), 2, W);
      path(bez([58, 116], [72, 108], [78, 128], [92, 120]), 1, W);
      // 厚い底
      path(bez([52, 136], [66, 140], [82, 140], [96, 136]), 1, K);
      path([[50, 72], [56, 128]], 4, W);
      path([[61, 76], [64, 106]], 1, W);
      path([[98, 68], [93, 128]], 2, W);
    });
    // 液面
    const sy = 68 + Math.round(Math.sin(p) * 1);
    ell(74, 62, 32, 8, 0.0, 2);
    ell(74, sy + 1, 29, 7, lin(44, 60, 104, 76, 0.3, 0.08), 1);
    // シナモン棒
    cap(96, 34, 70, sy, 5.5, 5.5, hatch(5, 1, 1, 2, 0.45), 2);
    path([[93, 33], [70, sy - 4]], 1, W);
    ell(96.5, 34, 5.5, 4, 0.2, 2, 0.8);
    path(arc(96.5, 34, 3, 2, 0, 5), 1, K);
    path(arc(72, sy + 2, 9, 3, 0.2, 2.9), 1, W);
    // 八角
    const ax = 62 + Math.round(Math.cos(p) * 2), ay = sy + 1 + Math.round(Math.sin(p * 2) * 0.8);
    const star = [];
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + 0.2 + Math.sin(p) * 0.15;
      const r = i % 2 ? 4.5 : 13;
      star.push([ax + Math.cos(a) * r, ay + Math.sin(a) * r * 0.48]);
    }
    poly(star, 0.82, 1);
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + 0.2 + Math.sin(p) * 0.15;
      set(Math.round(ax + Math.cos(a) * 7), Math.round(ay + Math.sin(a) * 3.4), 2);
    }
    ell(ax, ay, 2.5, 1.5, W, 1);
    path(arc(74, 62, 32, 8, 0.05, Math.PI - 0.05), 2, W, 1);
    steam(54, 52, 36, f, 0, 4);
    steam(72, 50, 42, f, 1.3, 5);
    steam(112, 56, 34, f, 2.6, 4);
  };

  return function(frame = 0) {
    const f = mod(Math.floor(frame), 48);
    g.fill(0);
    art(f, f / 48 * TAU);
    flush();
    return canvas;
  };
})();
return spiced_chai_glass_mono;
}
]);
