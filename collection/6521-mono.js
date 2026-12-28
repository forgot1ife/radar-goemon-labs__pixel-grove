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
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 68;
  const SC = 2.294118;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,0],W:[0.00,0],L:[0.08,0],S:[0.24,0],D:[0.64,2],N:[0.82,2],R:[0.44,1],r:[0.24,1],d:[0.64,1],M:[0.44,1],m:[0.24,1],h:[0.82,1],B:[0.64,2],b:[0.44,2],c:[0.08,2],C:[0.00,2],G:[0.44,0],g:[0.24,0]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const wave = Math.sin(t * Math.PI / 12);
      const wl = Math.round(48 + wave * 3);
      // Wooden post shadow & back base
      rect("h", 26, 56, 16, 4);
      // Main striped tide pillar (x: 27..41, y: 12..56)
      for (let y = 14; y <= 55; y++) {
        const band = Math.floor((y - 14) / 6) % 2;
        for (let x = 27; x <= 40; x++) {
          const u = x - 27;
          let col;
          if (band === 0) col = u < 3 ? "W" : u < 10 ? "L" : "V";
          else col = u < 3 ? "D" : u < 11 ? "N" : "K";
          // Side black tick marks
          if (u >= 1 && u <= 4 && (y - 14) % 3 === 0) col = band === 0 ? "N" : "L";
          if (u === 0 && band === 0) col = "W";
          dot(col, x, y);
        }
      }
      // Subtle moss near lower post
      for (let x = 27; x <= 39; x++) {
        if (h2(x, 7) > 0.52) dot(x < 33 ? "g" : "G", x, wl - 1);
      }
      // Wooden cap and mounting iron bands
      poly("m", [[24,14],[34,8],[43,14]]);
      poly("M", [[34,8],[43,14],[34,14]]);
      rect("m", 24, 13, 19, 3);
      rect("M", 34, 13, 9, 3);
      rect("h", 25, 16, 17, 1);
      dot("W", 29, 12); dot("W", 30, 11); dot("W", 31, 10);
      // Rope collar
      rect("M", 26, 19, 16, 2);
      rect("m", 26, 19, 8, 1);
      rect("h", 37, 20, 4, 1);
      // Brass rail bar for float indicator
      rect("D", 41, 18, 2, 34);
      rect("V", 41, 18, 1, 34);
      // Red float marker tracking water smoothly
      const fy = wl - 4;
      oval("d", 44, fy + 1, 6, 4);
      oval("R", 43, fy, 6, 4);
      oval("r", 41, fy - 1, 3, 2);
      dot("W", 40, fy - 2);
      // Pointer arrow toward scale ticks
      poly("R", [[34, fy], [39, fy - 3], [39, fy + 3]]);
      line("W", 35, fy, 38, fy - 2);
      // Iron bottom anchor ring
      rect("D", 25, 51, 17, 2);
      // Harbor water waves lapping around pillar
      for (let x = 10; x <= 57; x++) {
        const w1 = Math.sin((x - 10) * 0.28 + t * Math.PI / 12) * 2.2;
        const w2 = Math.cos((x - 10) * 0.42 - t * Math.PI / 6) * 1.1;
        const sy = Math.round(wl + w1 + w2);
        const edge = Math.abs(x - 33.5) / 24;
        const bot = Math.round(57 - edge * edge * 5);
        for (let y = sy; y <= bot; y++) {
          let c = y === sy ? "C" : y === sy + 1 ? "c" : y < sy + 4 ? "b" : "B";
          if (y === bot) c = "N";
          else if (y > bot - 2) c = "B";
          if (x > 26 && x < 41 && y < sy + 3 && Math.abs(w1) > 1.2) c = y === sy ? "W" : "C";
          dot(c, x, y);
        }
      }
      // Small splashing water droplets on wave crests
      const sp = (t % 12);
      if (sp < 6) {
        dot("C", 23 - sp, wl - 4 - (sp < 3 ? sp : 6 - sp));
        dot("W", 48 + sp, wl - 5 - (sp < 3 ? sp : 6 - sp));
      }
      if (t >= 8 && t < 15) {
        dot("C", 18, wl - 6 - ((t - 8) % 3));
        dot("W", 25, wl - 5 - (t % 2));
      }
    engrave();
    return canvas;
  };
})();
return harbor_tide_gauge_mono;
},
function(){
const moonlit_windy_meadow_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 72;
  const SC = 2.166667;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,2],S0:[0.96,2],S1:[0.82,2],S2:[0.82,2],S3:[0.64,2],M0:[0.08,2],M1:[0.00,2],M2:[0.00,0],MC:[0.24,2],H0:[0.82,2],H1:[0.82,2],H2:[0.64,2],H3:[0.44,2],H4:[0.08,0],G:[0.00,0],W:[0.00,0],B:[0.00,1],F:[0.96,0]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  function inCard(x, y) {
        const dx = Math.max(0, Math.abs(x - 35.5) - 21);
        const dy = Math.max(0, Math.abs(y - 35.5) - 21);
        return dx * dx + dy * dy <= 49;
      }
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 36;
      const ph = t * Math.PI / 18;
      // Night sky rounded scenic vignette
      for (let y = 7; y <= 64; y++) {
        for (let x = 7; x <= 64; x++) {
          if (!inCard(x, y)) continue;
          const v = (y - 7) / 57;
          let c = v < 0.28 ? "S0" : v < 0.52 ? "S1" : v < 0.72 ? "S2" : "S3";
          if (bayer[y & 3][x & 3] < 4 && v > 0.22 && v < 0.34) c = "S1";
          if (bayer[y & 3][x & 3] < 4 && v > 0.46 && v < 0.58) c = "S2";
          dot(c, x, y);
        }
      }
      // Subtle stars twinkling
      const stars = [[14,15],[22,12],[54,14],[58,24],[12,26],[28,22],[52,29]];
      stars.forEach(([sx, sy], i) => {
        const tw = ((t + i * 5) % 18) < 9;
        dot(tw ? "W" : "M0", sx, sy);
        if (tw && i % 2 === 0) { dot("M1", sx - 1, sy); dot("M1", sx + 1, sy); }
      });
      // Large silver full moon halo & craters
      for (let y = 10; y <= 38; y++) {
        for (let x = 28; x <= 56; x++) {
          const d = Math.hypot(x - 42, y - 24);
          if (d < 13 && d >= 10 && bayer[y & 3][x & 3] < 6) dot("S3", x, y);
          else if (d < 10) {
            let c = d < 6.5 ? "M2" : "M1";
            if (x - 42 > 4 || y - 24 > 5) c = "M0";
            if (Math.hypot(x - 39, y - 21) < 2.2 || Math.hypot(x - 45, y - 26) < 2.0) c = "MC";
            if (Math.hypot(x - 44, y - 19) < 1.2) c = "M0";
            dot(c, x, y);
          }
        }
      }
      // Distant rolling hill silhouette
      for (let x = 7; x <= 64; x++) {
        const hy = Math.round(41 - Math.sin((x - 8) * 0.1) * 4 - Math.cos(x * 0.06) * 2);
        for (let y = hy; y <= 64; y++) {
          if (!inCard(x, y)) continue;
          dot(y < hy + 2 ? "H2" : y < hy + 6 ? "H1" : "H0", x, y);
        }
      }
      // Mid grass ridge swaying gently
      for (let x = 7; x <= 64; x++) {
        const ry = Math.round(49 - Math.cos((x - 16) * 0.11) * 3);
        for (let y = ry; y <= 64; y++) {
          if (!inCard(x, y)) continue;
          dot(y < ry + 2 ? "H3" : y < ry + 6 ? "H2" : "H1", x, y);
        }
      }
      // Tall waving silver-green grass blades
      for (let i = 0; i < 24; i++) {
        const bx = 9 + i * 2.3;
        const base = 60 - (i % 3) * 3;
        const h = 11 + (i % 4) * 3;
        const gust = Math.sin(ph - bx * 0.13) * 4.5 + 1.5;
        for (let s = 0; s <= h; s++) {
          const p = s / h;
          const gx = bx + gust * p * p;
          const gy = base - s;
          if (!inCard(gx, gy)) continue;
          const c = p > 0.78 ? "H4" : p > 0.45 ? "H3" : p > 0.2 ? "H2" : "H1";
          dot(c, gx, gy);
        }
      }
      // Foreground silver grass sheen tips
      for (let i = 0; i < 12; i++) {
        const bx = 11 + i * 4.5;
        const gust = Math.sin(ph - bx * 0.15) * 5;
        const tx = Math.round(bx + gust), ty = Math.round(47 + (i % 2) * 3);
        if (inCard(tx, ty)) dot("G", tx, ty);
      }
      // Floating white fireflies dancing across meadow
      for (let i = 0; i < 5; i++) {
        const ang = ph + i * 1.3;
        const fx = 16 + i * 10 + Math.sin(ang * 2) * 4;
        const fy = 33 + (i % 2) * 6 + Math.cos(ang) * 5;
        if (!inCard(fx, fy)) continue;
        const bright = Math.sin(ph * 2 + i * 1.7) > 0;
        if (bright) {
          dot("M1", fx - 1, fy); dot("M1", fx + 1, fy);
          dot("M1", fx, fy - 1); dot("M1", fx, fy + 1);
          dot("W", fx, fy);
        } else dot("B", fx, fy);
      }
      // Crisp frame inner highlight on rounded vignette
      for (let y = 7; y <= 64; y++) {
        for (let x = 7; x <= 64; x++) {
          if (inCard(x, y) && (!inCard(x - 1, y) || !inCard(x + 1, y) || !inCard(x, y - 1) || !inCard(x, y + 1))) {
            dot(y < 30 ? "M0" : "F", x, y);
          }
        }
      }
    engrave();
    return canvas;
  };
})();
return moonlit_windy_meadow_mono;
},
function(){
const amber_resin_platform_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 68;
  const SC = 2.294118;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,0],R0:[0.82,0],R1:[0.64,0],R2:[0.44,0],R3:[0.24,1],A0:[0.82,1],A1:[0.64,1],A2:[0.24,1],A3:[0.24,1],A4:[0.08,1],A5:[0.00,1],W:[0.00,0],M:[0.64,0],m:[0.24,1]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI / 12);
      // Craggy dark rock underside platform
      poly("R0", [[12,35],[18,52],[29,57],[44,55],[54,48],[57,34],[48,29],[20,29]]);
      poly("R1", [[13,34],[22,49],[35,51],[50,44],[55,34],[45,29],[19,29]]);
      poly("R2", [[15,34],[23,41],[37,43],[52,37],[54,32],[19,30]]);
      // Rock facet lines & bevel cracks
      line("R0", 23, 41, 20, 52);
      line("R0", 38, 42, 42, 54);
      line("R3", 17, 33, 28, 33);
      line("R3", 46, 33, 53, 33);
      // Tiny moss tufts clinging to rock sides
      oval("M", 15, 34, 4, 2); dot("m", 14, 33); dot("m", 16, 33);
      oval("M", 53, 35, 3, 2); dot("m", 52, 34);
      // Golden translucent amber resin dome & dripping lobes
      poly("A1", [[12,27],[19,17],[35,13],[50,18],[56,28],[53,36],[44,39],[32,41],[20,38],[12,33]]);
      // Main rounded amber plateau top
      oval("A2", 34, 26, 22, 11);
      oval("A3", 33, 23, 19, 8);
      oval("A4", 29, 20, 12, 4);
      // Thick golden dripping amber lobes hanging over front rock face
      oval("A1", 21, 37, 4, 6); oval("A2", 20, 36, 3, 4); dot("A4", 19, 34);
      oval("A1", 33, 40, 5, 7); oval("A2", 32, 39, 4, 5); dot("A4", 31, 36);
      oval("A1", 46, 36, 4, 5); oval("A2", 45, 35, 3, 4); dot("A3", 44, 33);
      // Subtle translucent internal shading
      for (let y = 16; y <= 39; y++) {
        for (let x = 14; x <= 53; x++) {
          if (y > 32 && Math.hypot(x - 33, y - 30) < 16 && bayer[y & 3][x & 3] < 5) {
            if (raw[y * V + x] === "A2") dot("A1", x, y);
          }
        }
      }
      // Upper glossy specular streak
      line("A5", 20, 19, 34, 16, 2);
      line("W", 22, 18, 29, 17);
      dot("W", 41, 18); dot("A5", 42, 18);
      // Trapped warm glowing light specks pulsing inside amber
      const specks = [[24,25,0],[35,28,0.4],[44,24,0.8],[29,31,0.2],[40,32,0.6]];
      specks.forEach(([sx, sy, off], idx) => {
        const g = 0.5 + 0.5 * Math.sin(t * Math.PI / 12 + off * Math.PI * 2);
        const by = sy + Math.round(Math.sin(t * Math.PI / 12 + idx) * 1);
        if (g > 0.65) {
          dot("A4", sx - 1, by); dot("A4", sx + 1, by);
          dot("A4", sx, by - 1); dot("A4", sx, by + 1);
          dot("W", sx, by);
        } else if (g > 0.3) {
          dot("A5", sx, by);
        } else dot("A3", sx, by);
      });
      // Outer gleam twinkle on top surface
      if (pulse > 0.72) {
        dot("A5", 48, 21); dot("W", 49, 21); dot("A5", 50, 21);
        dot("A5", 49, 20); dot("A5", 49, 22);
      }
    engrave();
    return canvas;
  };
})();
return amber_resin_platform_mono;
},
function(){
const pleated_sailor_beret_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 68;
  const SC = 2.294118;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,2],W:[0.00,0],C:[0.00,0],S:[0.08,2],D:[0.44,2],N0:[0.82,2],N1:[0.82,2],N2:[0.64,2],N3:[0.44,2],G:[0.08,1],g:[0.24,1],R:[0.44,1]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 24;
      const ph = t * Math.PI / 12;
      // Back fluttering navy ribbons swaying in sea breeze
      for (let r = 0; r < 2; r++) {
        const baseX = r === 0 ? 45 : 49;
        const baseY = r === 0 ? 34 : 33;
        const len = r === 0 ? 22 : 19;
        for (let s = 0; s < len; s++) {
          const p = s / len;
          const rx = baseX + p * (r === 0 ? 7 : 10) + Math.sin(ph - p * 3.8 + r * 0.9) * (2.6 * p);
          const ry = baseY + s * 0.92;
          const w = p > 0.85 ? 2 : 3;
          for (let dx = -1; dx <= w - 2; dx++) {
            const c = dx === -1 ? "N2" : dx === 1 ? "N0" : "N1";
            dot(c, rx + dx, ry);
          }
          // Gold stripe near ribbon swallow-tail end
          if (s === len - 4) { dot("G", rx - 1, ry); dot("G", rx, ry); }
        }
      }
      // White puffy sailor beret dome tilted slightly left
      const tilt = Math.round(Math.sin(ph) * 0.6);
      oval("V", 30, 29 + tilt, 21, 14);
      oval("C", 29, 27 + tilt, 21, 13);
      oval("W", 27, 24 + tilt, 17, 10);
      // Soft radial pleats across beret top
      const pleats = [
        [27, 15, 13, 27], [27, 15, 21, 33], [27, 15, 31, 35],
        [27, 15, 41, 31], [27, 15, 47, 23]
      ];
      for (const [x0, y0, x1, y1] of pleats) {
        line("V", x0, y0 + tilt, x1, y1 + tilt);
        line("W", x0 - 1, y0 + tilt, x1 - 1, y1 - 1 + tilt);
      }
      // Top white pom-button on crown
      oval("V", 27, 15 + tilt, 3, 2);
      oval("W", 27, 14 + tilt, 2, 1.5);
      // Navy headband brim curving below dome
      for (let x = 14; x <= 48; x++) {
        const u = (x - 31) / 17;
        if (Math.abs(u) > 1) continue;
        const top = Math.round(35 + tilt + u * u * 3);
        const bot = top + 7;
        for (let y = top; y <= bot; y++) {
          let c = y === top ? "N3" : y === top + 1 ? "N2" : y < bot - 1 ? "N1" : "N0";
          if (y === top + 3 && x % 2 === 0) c = u < 0 ? "W" : "C";
          dot(c, x, y);
        }
      }
      // Side knot bow where ribbons attach
      oval("N0", 46, 35, 5, 4);
      oval("N2", 45, 34, 4, 3);
      dot("N3", 44, 33);
      // Small gold anchor emblem on front band
      rect("G", 23, 37 + tilt, 2, 4);
      dot("G", 22, 39 + tilt); dot("G", 25, 39 + tilt);
      dot("g", 23, 41 + tilt); dot("W", 23, 37 + tilt);
      // Soft breeze streak lines
      const wx = 53 + (t % 6);
      if (t % 12 < 6) { line("C", wx, 42, wx + 4, 42); line("C", wx + 1, 47, wx + 5, 47); }
    engrave();
    return canvas;
  };
})();
return pleated_sailor_beret_mono;
},
function(){
const spiced_chai_glass_mono = (() => {
  const canvas = document.createElement("canvas");
  const M = 156;
  const V = 70;
  const SC = 2.228571;
  canvas.width = canvas.height = M;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(M, M);
  const px = new Uint32Array(img.data.buffer);
  const BLACK = 0xff1a1010;
  const WHITE = 0xfffbffff;
  const raw = new Array(V * V);
  const hiInk = new Array(M * M);
  const tones = {K:[1.00,0],G0:[0.44,2],G1:[0.08,2],G2:[0.00,2],W:[0.00,0],T0:[0.64,1],T1:[0.44,1],T2:[0.24,1],T3:[0.08,1],F:[0.00,1],C0:[0.82,1],C1:[0.64,1],C2:[0.44,1],S0:[0.82,1],S1:[0.82,1],S2:[0.64,1],U:[0.00,0],u:[0.08,0]};
  const bayer = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function h2(x, y) {
    let h = Math.imul(x|0, 374761393) + Math.imul(y|0, 668265263);
    h = (h ^ (h >>> 13)) * 1274126177;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function dot(c, x, y) {
    const xi = Math.round(x), yi = Math.round(y);
    if (xi >= 2 && xi < V - 2 && yi >= 2 && yi < V - 2) raw[yi * V + xi] = c || "";
    const mx = Math.round(x * SC), my = Math.round(y * SC);
    const rad = Math.ceil(SC * 0.52);
    for (let j = my - rad + 1; j <= my + rad - 1; j++) {
      for (let i = mx - rad + 1; i <= mx + rad - 1; i++) {
        if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
      }
    }
  }
  function rect(c, x, y, w, h) {
    const x0 = Math.round(x), y0 = Math.round(y), x1 = x0 + Math.round(w), y1 = y0 + Math.round(h);
    for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) {
      if (i >= 2 && i < V - 2 && j >= 2 && j < V - 2) raw[j * V + i] = c || "";
    }
    const mx0 = Math.round(x * SC), my0 = Math.round(y * SC);
    const mx1 = Math.round((x + w) * SC), my1 = Math.round((y + h) * SC);
    for (let j = my0; j < my1; j++) for (let i = mx0; i < mx1; i++) {
      if (i >= 4 && i < M - 4 && j >= 4 && j < M - 4) hiInk[j * M + i] = c || "";
    }
  }
  function oval(c, cx, cy, rx, ry) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 && x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
    const mcx = cx * SC, mcy = cy * SC, mrx = rx * SC, mry = ry * SC;
    const x0 = Math.floor(mcx - mrx), x1 = Math.ceil(mcx + mrx);
    const y0 = Math.floor(mcy - mry), y1 = Math.ceil(mcy + mry);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (((x - mcx) / mrx) ** 2 + ((y - mcy) / mry) ** 2 <= 1 && x >= 4 && x < M - 4 && y >= 4 && y < M - 4) {
          hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function disc(c, cx, cy, r) { oval(c, cx, cy, r, r); }
  function line(c, x0, y0, x1, y1, th = 1) {
    const r = Math.max(0.55, th * 0.52);
    const dx = x1 - x0, dy = y1 - y0, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      oval(c, x0 + dx * u, y0 + dy * u, r, r);
    }
  }
  function poly(c, pts) {
    let minY = V, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 2 && x < V - 2 && y >= 2 && y < V - 2) raw[y * V + x] = c || "";
        }
      }
    }
    const mpts = pts.map(p => [p[0] * SC, p[1] * SC]);
    let mMinY = M, mMaxY = 0;
    for (const p of mpts) { if (p[1] < mMinY) mMinY = p[1]; if (p[1] > mMaxY) mMaxY = p[1]; }
    for (let y = Math.floor(mMinY); y <= Math.ceil(mMaxY); y++) {
      const xs = [];
      for (let i = 0, j = mpts.length - 1; i < mpts.length; j = i++) {
        const xi = mpts[i][0], yi = mpts[i][1], xj = mpts[j][0], yj = mpts[j][1];
        if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (x >= 4 && x < M - 4 && y >= 4 && y < M - 4) hiInk[y * M + x] = c || "";
        }
      }
    }
  }
  function engrave() {
    px.fill(0);
    for (let y = 0; y < M; y++) {
      const row = y * M;
      for (let x = 0; x < M; x++) {
        const i = row + x;
        const g = hiInk[i];
        if (g) {
          // Crisp internal engraved seam wherever tone jumps steeply between neighbors
          const t = tones[g] || [0.3, 0];
          let d = t[0];
          const ht = t[1];
          // Check neighboring tonal edge for delicate 1px comic ink contour lines inside object
          if (x > 2 && x < M - 3 && y > 2 && y < M - 3) {
            const gL = hiInk[i - 1], gU = hiInk[i - M], gR = hiInk[i + 1], gD = hiInk[i + M];
            if ((gL && gL !== g && Math.abs((tones[gL]?.[0] || 0) - d) > 0.24) ||
                (gU && gU !== g && Math.abs((tones[gU]?.[0] || 0) - d) > 0.24)) {
              px[i] = BLACK; continue;
            }
            if ((gR && gR !== g && Math.abs((tones[gR]?.[0] || 0) - d) > 0.34) ||
                (gD && gD !== g && Math.abs((tones[gD]?.[0] || 0) - d) > 0.34)) {
              px[i] = d > 0.6 ? WHITE : BLACK; continue;
            }
          }
          // Combine Bayer 4x4 halftone with woodcut diagonal engraving strokes
          let ink = false;
          if (d >= 0.94) ink = true;
          else if (d <= 0.02) ink = false;
          else if (ht === 1 && d >= 0.2 && d <= 0.78) {
            const diag = ((x + y) % 4) === 0;
            const cross = d > 0.56 && ((x - y + 400) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else if (ht === 2 && d >= 0.2 && d <= 0.78) {
            const diag = ((x - y + 400) % 4) === 0;
            const cross = d > 0.56 && ((x + y) % 5) === 0;
            ink = diag || cross || (bayer[y & 3][x & 3] < d * 10);
          } else {
            ink = bayer[y & 3][x & 3] < d * 16;
          }
          px[i] = ink ? BLACK : WHITE;
        } else if (x >= 2 && x < M - 2 && y >= 2 && y < M - 2) {
          // Firm 2.5px hand-engraved black ink outer silhouette (slightly thicker on shadow bottom/right)
          const near1 = hiInk[i - 1] || hiInk[i + 1] || hiInk[i - M] || hiInk[i + M];
          const near2 = hiInk[i - 2] || hiInk[i + 2] || hiInk[i - M * 2] || hiInk[i + M * 2] || hiInk[i - M - 1] || hiInk[i + M + 1];
          const near3 = (y > 2 && hiInk[i - M * 3]) || (x > 2 && hiInk[i - 3]);
          if (near1 || near2 || near3) px[i] = BLACK;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  
  return function(frame = 0) {
    raw.fill("");
    hiInk.fill("");
    const f = ((frame | 0) % 1200 + 1200) % 1200;
    const t = f % 36;
      const ph = t * Math.PI / 18;
      // Rising soft white aromatic steam curls above glass
      for (let i = 0; i < 3; i++) {
        const bx = 25 + i * 8;
        const drift = (t + i * 12) % 36;
        const p = drift / 36;
        const y0 = 26 - p * 17;
        for (let s = 0; s < 8; s++) {
          const sx = bx + Math.sin(ph + i * 2.1 + s * 0.6) * 2.6;
          const sy = y0 + s;
          if (sy < 7 || sy > 26) continue;
          dot(s < 4 ? "W" : "U", sx, sy);
          if (s >= 2 && s <= 5 && p < 0.7) dot("u", sx + 1, sy);
        }
      }
      // Glass handle loop on right side
      for (let a = -1.3; a <= 1.3; a += 0.12) {
        const hx = 47 + Math.cos(a) * 8;
        const hy = 41 + Math.sin(a) * 9;
        oval("G1", hx, hy, 2.2, 2.2);
        dot("G2", hx - 1, hy - 1);
      }
      oval("G0", 47, 41, 4, 5);
      // Clear inner cutout inside handle loop
      for (let y = 35; y <= 47; y++) {
        for (let x = 46; x <= 53; x++) {
          if (Math.hypot((x - 47.5) / 5, (y - 41) / 5.5) < 0.9) raw[y * V + x] = "";
        }
      }
      // Slim tall glass foot & pedestal base
      oval("G0", 34, 60, 12, 3);
      oval("G2", 34, 59, 11, 2.5);
      rect("G1", 31, 53, 6, 6);
      rect("W", 31, 54, 2, 4);
      // Glass silhouette body (tapered slim chai glass)
      for (let y = 26; y <= 55; y++) {
        const q = (y - 26) / 29;
        const half = Math.round(14 - q * 3);
        for (let x = 34 - half; x <= 34 + half; x++) {
          const u = (x - 34) / half;
          if (y >= 31) {
            // Warm milky spiced chai liquid
            const d = (y - 31) / 24;
            let c = u < -0.45 ? "T3" : u < 0.25 ? "T2" : u < 0.68 ? "T1" : "T0";
            if (d > 0.78) c = "T0";
            else if (d < 0.16 && u < 0.4) c = "F";
            else if (Math.abs(u) > 0.85) c = u < 0 ? "G2" : "G0";
            dot(c, x, y);
          } else {
            dot(Math.abs(u) > 0.8 ? "G1" : u < -0.2 ? "G2" : "G0", x, y);
          }
        }
      }
      // Cinnamon stick angled out right rim
      for (let s = 0; s <= 14; s++) {
        const cx = 40 + s * 0.55;
        const cy = 32 - s * 0.82;
        oval("C0", cx, cy, 2, 2);
        dot("C2", cx - 1, cy - 1);
        dot("C1", cx, cy);
      }
      dot("C0", 48, 21); dot("C2", 47, 20);
      // Surface foam ellipse with gently bobbing star anise
      const bob = Math.sin(ph) * 0.9;
      oval("F", 34, 31 + bob * 0.4, 12, 3.5);
      oval("T3", 34, 31.5 + bob * 0.4, 10, 2.2);
      // Star anise floating left-center
      const ax = 30, ay = Math.round(31 + bob * 0.5);
      for (let k = 0; k < 6; k++) {
        const ang = k * Math.PI / 3 + Math.sin(ph) * 0.15;
        line("S0", ax, ay, ax + Math.cos(ang) * 4, ay + Math.sin(ang) * 2);
        dot("S2", ax + Math.cos(ang) * 2.5, ay + Math.sin(ang) * 1.2);
      }
      dot("S1", ax, ay);
      // Curved rim lip & specular vertical shine on glass
      for (let a = 0; a <= Math.PI * 2; a += 0.08) {
        const rx = 34 + Math.cos(a) * 14.5;
        const ry = 26 + Math.sin(a) * 3.5;
        dot(Math.sin(a) >= 0 ? "W" : "G1", rx, ry);
      }
      line("W", 23, 33, 25, 50);
      line("G2", 24, 34, 26, 49);
      line("G2", 43, 35, 42, 48);
    engrave();
    return canvas;
  };
})();
return spiced_chai_glass_mono;
}
]);
