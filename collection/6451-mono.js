window.pixelBatch("6451-mono",[
function(){
const teapot_steam_cat_mono = (() => {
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
    const pop = 0.5 + 0.5 * Math.sin(ph);
    const lift = Math.round(pop * 11);
    const ear = (t % 16 === 2 || t % 16 === 3) ? 3 : 0;
    const blink = (t === 22 || t === 23);

    // Handle loop left (engraved woodcut shading)
    mCurve(b, 42, 85, 13, 78, 34, 114, 10, (_t, x, y) => tone(x, y, y < 95 ? 0.65 : 0.35, 'cross'), 2, 28);
    // Spout right
    mPoly(b, [[104,88],[136,68],[141,75],[118,105],[104,106]], (_u, v, x, y) => tone(x, y, v < 0.3 ? 0.72 : v < 0.7 ? 0.48 : 0.25, 'hatch'), 3);
    mEllipse(b, 138, 72, 4, 5, 2, 3);

    // Steam kitten emerging with pure white paper fur & delicate stipple ears!
    const cy = 62 - Math.round(pop * 9);
    mPoly(b, [[54,cy-2],[48-ear,cy-28-ear],[68,cy-12]], 1, 8);
    mPoly(b, [[56,cy-6],[52-ear,cy-21-ear],[64,cy-12]], (_u, _v, x, y) => tone(x, y, 0.72, 'stipple'), 8);
    mPoly(b, [[94,cy-2],[103+ear,cy-25+ear],[81,cy-12]], 1, 8);
    mPoly(b, [[92,cy-6],[98+ear,cy-19+ear],[85,cy-12]], (_u, _v, x, y) => tone(x, y, 0.62, 'stipple'), 8);
    mEllipse(b, 74, cy + 16, 20, 17, (u, v, x, y) => tone(x, y, 0.62 + mSphere(u, v) * 0.38, 'stipple'), 8);
    mEllipse(b, 74, cy + 2, 26, 20, (u, v, x, y) => tone(x, y, 0.68 + mSphere(u, v) * 0.32, 'stipple'), 8);
    // Cute cat face ink marks
    if (blink) {
      mLine(b, 60, cy + 2, 68, cy + 2, 1.5, 2, 8);
      mLine(b, 80, cy + 2, 88, cy + 2, 1.5, 2, 8);
    } else {
      mEllipse(b, 64, cy + 2, 3.2, 4.4, 2, 8); mDisc(b, 63, cy, 1.3, 1, 8);
      mEllipse(b, 84, cy + 2, 3.2, 4.4, 2, 8); mDisc(b, 83, cy, 1.3, 1, 8);
    }
    mDisc(b, 74, cy + 7, 2.2, 2, 8);
    mLine(b, 74, cy + 9, 71, cy + 12, 1.1, 2, 8);
    mLine(b, 74, cy + 9, 77, cy + 12, 1.1, 2, 8);
    // Whisker pen strokes
    mLine(b, 50, cy + 6, 58, cy + 7, 0.9, 2, 8);
    mLine(b, 90, cy + 7, 98, cy + 6, 0.9, 2, 8);
    mDisc(b, 59, 77, 6.5, 1, 8);
    mDisc(b, 89, 77, 6.5, 1, 8);

    // Floating steam curls
    const sp = (t * 0.5) % 12;
    mDisc(b, 35 + Math.sin(ph) * 4, 38 - sp * 1.4, 5.2 - sp * 0.2, 1, 9);
    mDisc(b, 118 + Math.cos(ph) * 4, 42 - ((t + 20) * 0.5 % 12) * 1.3, 4.4, 1, 9);

    // Round clay teapot body with rich engraved halftone & crisp white band
    mEllipse(b, 76, 134, 27, 6, 2, 1);
    mEllipse(b, 76, 105, 44, 30, (u, v, x, y) => {
      let l = mSphere(u * 0.88, v * 0.88) * 0.82;
      if (Math.hypot(u + 0.36, v + 0.24) < 0.25) return 1; // crisp glazed highlight!
      return tone(x, y, l, 'cross');
    }, 1);
    // Decorative white porcelain-style engraved band
    for (let x = 38; x <= 114; x++) {
      const y = Math.round(114 + Math.sin((x - 38) / 76 * Math.PI) * 7);
      mLine(b, x, y, x, y + 3, 0.9, 1, 1);
    }
    mEllipse(b, 76, 79, 28, 8.2, (_u, _v, x, y) => tone(x, y, 0.55, 'hatch'), 1);
    mEllipse(b, 76, 79, 23, 5.4, 2, 1);

    // Popped-up clay lid
    const ly = 28 - Math.round(lift * 0.6);
    mEllipse(b, 76 + pop * 4, ly + 6, 27, 7.2, (_u, _v, x, y) => tone(x, y, 0.38, 'cross'), 4);
    mEllipse(b, 76 + pop * 4, ly + 3, 25, 7.4, (u, v, x, y) => tone(x, y, 0.3 + mSphere(u, v) * 0.7, 'hatch'), 4);
    mDisc(b, 76 + pop * 4, ly - 5, 7.0, (u, v, x, y) => tone(x, y, mSphere(u, v), 'bayer'), 4);
    mDisc(b, 74 + pop * 4, ly - 8, 2.2, 1, 4);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return teapot_steam_cat_mono;
},
function(){
const harbor_net_mender_mono = (() => {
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
    const bob = Math.round(Math.sin(ph) * 2.5);
    const sewX = Math.sin(ph) * 11;
    const sewY = Math.cos(ph * 2) * 3;

    // Wooden pier crate stool with wood grain lines!
    mRRect(b, 25, 100, 48, 36, 4, (_u, v, x, y) => tone(x, y, (y % 12 === 0) ? 0.15 : v < 0.3 ? 0.75 : 0.45, 'horiz'), 1);
    // Boots & legs
    mRRect(b, 38, 115, 26, 20, 4, (_u, _v, x, y) => tone(x, y, 0.25, 'cross'), 2);
    mRRect(b, 56, 122, 24, 15, 4, 2, 2);

    // Harbor jacket torso (bold midtone crosshatch with white collar)
    mRRect(b, 34, 60 + bob, 42, 48, 11, (u, v, x, y) => tone(x, y, 0.18 + mSphere(u * 1.4 - 0.5, v * 1.4 - 0.6) * 0.55, 'hatch'), 3);
    mPoly(b, [[50,60+bob],[68,60+bob],[59,74+bob]], 1, 3);
    mDisc(b, 56, 81 + bob, 2.2, 1, 3);
    mDisc(b, 56, 92 + bob, 2.2, 1, 3);

    // Friendly fisherman head & striped knit beanie
    mDisc(b, 56, 41 + bob, 18.5, (u, v, x, y) => tone(x, y, 0.55 + mSphere(u, v) * 0.45, 'stipple'), 4);
    mEllipse(b, 46, 39 + bob, 6, 11, 2, 4);
    mEllipse(b, 54, 28 + bob, 20, 12, (_u, _v, x, y) => tone(x, y, (x % 6 < 3) ? 0.25 : 0.55, 'horiz'), 4);
    mRRect(b, 35, 30 + bob, 39, 7, 3, (_u, _v, x, y) => tone(x, y, 0.22, 'cross'), 4);
    mDisc(b, 62, 41 + bob, 2.2, 2, 4);
    mDisc(b, 70, 41 + bob, 2.0, 2, 4);
    mCurve(b, 62, 49 + bob, 66, 52 + bob, 70, 48 + bob, 1.3, 2, 4, 14);

    // Big crisp cross-mesh fishing net draped across lap!
    const netLift = Math.round(Math.sin(ph) * 3);
    const pts = [[52,91],[96,80+netLift],[136,93+netLift],[130,132],[86,137],[48,124]];
    mPoly(b, pts, (_u, _v, x, y) => {
      const gx = (x + Math.round(Math.sin(y * 0.09 + ph) * 2)) % 13;
      const gy = (y + Math.round(Math.cos(x * 0.09) * 2)) % 13;
      if (Math.abs(gx - gy) < 2.2 || Math.abs(gx + gy - 13) < 2.2) return 2;
      return 1;
    }, 5);
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], c = pts[(i + 1) % pts.length];
      mLine(b, a[0], a[1], c[0], c[1], 3.2, (_t, x, y) => tone(x, y, 0.35, 'bayer'), 5);
    }
    mDisc(b, 74, 130, 5, 1, 5); mDisc(b, 104, 134, 5, 1, 5); mDisc(b, 127, 128, 5, 1, 5);

    // Hands & wooden netting needle gliding across mesh
    mLine(b, 43, 74 + bob, 63, 96 + netLift, 6.5, (_t, x, y) => tone(x, y, 0.4, 'hatch'), 6);
    mDisc(b, 65, 96 + netLift, 6, 1, 6);
    const hx = 94 + sewX, hy = 76 + sewY + bob;
    mLine(b, 67, 72 + bob, hx - 4, hy + 2, 6.5, (_t, x, y) => tone(x, y, 0.35, 'hatch'), 7);
    mLine(b, hx - 13, hy + 6, hx + 18, hy - 6, 3.8, 1, 8);
    mCurve(b, hx + 15, hy - 4, hx + 24, hy + 13, 104, 100 + netLift, 1.4, 2, 8, 18);
    mDisc(b, hx, hy, 6.5, 1, 7);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return harbor_net_mender_mono;
},
function(){
const pin_note_toggle_mono = (() => {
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
    let press = 0, ringP = -1;
    if (t < 10) press = t / 10;
    else if (t < 24) { press = 1; ringP = (t - 10) / 14; }
    else if (t < 32) press = 1 - (t - 24) / 8;
    const ease = press * press * (3 - 2 * press);

    // Paper note card base
    mRRect(b, 30, 100, 96, 38, 8, (_u, v, x, y) => tone(x, y, v > 0.78 ? 0.55 : 0.96, 'horiz'), 1);
    mRRect(b, 44, 113, 52, 4, 2, (_u, _v, x, y) => tone(x, y, 0.5, 'bayer'), 1);
    mRRect(b, 44, 124, 34, 4, 2, (_u, _v, x, y) => tone(x, y, 0.65, 'bayer'), 1);
    const tx = 78, ty = 109;
    mEllipse(b, tx, ty, 7, 3.8, 2, 1);

    // Expanding engraved shockwave ring!
    if (ringP >= 0 && ringP < 1) {
      const rx = 11 + ringP * 44;
      const ry = 5.5 + ringP * 17;
      for (let a = 0; a < 140; a++) {
        const ang = a / 140 * Math.PI * 2;
        if (a % 3 === 0 && ringP > 0.6) continue;
        mDisc(b, tx + Math.cos(ang) * rx, ty + Math.sin(ang) * ry, ringP < 0.6 ? 2.4 : 1.5, 2, 9);
      }
      if (ringP < 0.45) { mStar(b, tx - 30, ty - 14, 6, true); mStar(b, tx + 32, ty - 11, 5, true); }
    }

    // Diagonal pushpin pressing straight down
    const ang = -0.32 * (1 - ease);
    const ox = tx + (1 - ease) * 18, oy = ty - (1 - ease) * 16;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (lx, ly) => [ox + lx * ca - ly * sa, oy + lx * sa + ly * ca];
    const n0 = rot(0, 0), n1 = rot(0, -24);
    mLine(b, n0[0], n0[1], n1[0], n1[1], 3.4, 1, 2);
    mLine(b, n0[0] + 1.2, n0[1], n1[0] + 1.2, n1[1], 1.2, 2, 2);
    const fC = rot(0, -26);
    mEllipse(b, fC[0], fC[1], 22, 9.5, (_u, v, x, y) => tone(x, y, v < 0 ? 0.55 : 0.2, 'cross'), 3);
    for (let k = -28; k >= -48; k -= 2) {
      const p = rot(0, k);
      const w = 12 + (Math.abs(k + 38) / 10) * 4.5;
      mEllipse(b, p[0], p[1], w, 5.5, (u, _v, x, y) => tone(x, y, 0.25 + (0.6 - u) * 0.45, 'hatch'), 3);
    }
    const hC = rot(0, -54);
    mEllipse(b, hC[0], hC[1], 26, 18, (u, v, x, y) => {
      if (Math.hypot(u + 0.34, v + 0.34) < 0.26) return 1;
      return tone(x, y, mSphere(u, v) * 0.85, 'bayer');
    }, 4);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return pin_note_toggle_mono;
},
function(){
const curious_meerkat_pup_mono = (() => {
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
    const look = t < 16 ? -1 : t < 24 ? 0 : t < 40 ? 1 : 0;
    const bob = Math.round(Math.sin(ph * 2) * 2.5);
    const pawBob = Math.round(Math.sin(ph * 4) * 3);
    const blink = (t === 18 || t === 19);

    mEllipse(b, 78, 134, 40, 10, (_u, v, x, y) => tone(x, y, v < 0 ? 0.68 : 0.32, 'stipple'), 1);
    mCurve(b, 87, 113, 113, 121, 121, 132, 9, (tt, x, y) => tone(x, y, tt > 0.7 ? 0.2 : 0.55, 'hatch'), 2, 22);
    mEllipse(b, 63, 126, 10, 9.5, (u, v, x, y) => tone(x, y, mSphere(u, v), 'stipple'), 3);
    mEllipse(b, 91, 126, 10, 9.5, (u, v, x, y) => tone(x, y, mSphere(u, v), 'stipple'), 3);

    // Standing furry torso with subtle dark woodcut back stripes
    mEllipse(b, 78, 91 + bob, 25, 36, (u, v, x, y) => {
      if (Math.abs(u) > 0.68 && (Math.abs(y % 11) < 4)) return 2;
      return tone(x, y, 0.28 + mSphere(u, v) * 0.58, 'stipple');
    }, 4);
    mEllipse(b, 78 + look * 2, 95 + bob, 16, 29, (_u, _v, x, y) => tone(x, y, 0.88, 'stipple'), 4);

    // Bobbing paws
    mLine(b, 60, 78 + bob, 65, 89 + bob + pawBob, 5.5, 1, 5);
    mDisc(b, 65, 92 + bob + pawBob, 5.2, 2, 5);
    mLine(b, 96, 78 + bob, 91, 89 + bob - pawBob, 5.5, 1, 5);
    mDisc(b, 91, 92 + bob - pawBob, 5.2, 2, 5);

    // Alert turning head with iconic black eye patches!
    const hx = 78 + look * 5, hy = 46 + bob;
    mDisc(b, hx - 21, hy - 4, 7.2, 2, 6);
    mDisc(b, hx + 21, hy - 4, 7.2, 2, 6);
    mEllipse(b, hx, hy, 23, 21, (u, v, x, y) => tone(x, y, 0.4 + mSphere(u, v) * 0.55, 'stipple'), 7);
    mEllipse(b, hx + look * 2, hy + 5, 18, 13, 1, 7);
    mEllipse(b, hx - 9 + look * 2, hy - 2, 8.2, 6.8, 2, 7);
    mEllipse(b, hx + 9 + look * 2, hy - 2, 8.2, 6.8, 2, 7);
    if (blink) {
      mLine(b, hx - 12 + look * 2, hy - 2, hx - 6 + look * 2, hy - 2, 1.3, 1, 7);
      mLine(b, hx + 6 + look * 2, hy - 2, hx + 12 + look * 2, hy - 2, 1.3, 1, 7);
    } else {
      mDisc(b, hx - 9 + look * 3, hy - 2, 2.2, 1, 7);
      mDisc(b, hx + 9 + look * 3, hy - 2, 2.2, 1, 7);
    }
    mEllipse(b, hx + look * 3.5, hy + 6, 4.6, 3.3, 2, 7);
    mDisc(b, hx + look * 3.5 - 1.5, hy + 4.5, 1.1, 1, 7);
    if (t >= 24 && t <= 27 || t >= 40 && t <= 42) mStar(b, hx + (look >= 0 ? 32 : -32), hy - 22, 6, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return curious_meerkat_pup_mono;
},
function(){
const warm_melon_pan_butter_mono = (() => {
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
    const drip = Math.round((0.5 + 0.5 * Math.sin(ph)) * 7);

    // Delicate engraved steam wisps rising above
    for (let i = 0; i < 3; i++) {
      const sp = (t / 48 + i * 0.33) % 1;
      mDisc(b, 52 + i * 26 + Math.sin(sp * Math.PI * 2 + i) * 7, 54 - sp * 35, 5.5 - sp * 2.2, 1, 9);
    }

    // Bottom fluffy bread half
    mEllipse(b, 78, 104, 54, 29, (u, v, x, y) => tone(x, y, 0.35 + mSphere(u, v) * 0.65, 'stipple'), 1);
    mEllipse(b, 78, 95, 52, 20, 1, 1);

    // Thick butter slab peeking out cleanly with white top & engraved side!
    mPoly(b, [[35,89],[119,80],[132,96],[56,106]], (_u, v, x, y) => tone(x, y, v < 0.4 ? 0.96 : 0.85, 'bayer'), 2);
    mPoly(b, [[56,106],[132,96],[132,111],[56,121]], (_u, _v, x, y) => tone(x, y, 0.52, 'horiz'), 2);
    mLine(b, 74, 114, 74, 120 + drip, 4.5, 1, 2);
    mLine(b, 102, 110, 102, 117 + (7 - drip), 4.0, 1, 2);

    // Iconic diamond lattice cookie-crust melon pan dome!
    mEllipse(b, 76, 73, 53, 36, (u, v, x, y) => {
      const px = x - 76, py = y - 73;
      const g1 = Math.abs(((px + py * 0.55 + py * py * 0.005 + 200) % 19) - 9.5);
      const g2 = Math.abs(((-px * 0.65 + py + px * px * 0.004 + 200) % 19) - 9.5);
      if (g1 < 1.8 || g2 < 1.8) return 2;
      if (hash2(x >> 1, y >> 1) > 0.93) return 1;
      return tone(x, y, 0.35 + mSphere(u * 0.85, v * 0.9) * 0.65, 'stipple');
    }, 3);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return warm_melon_pan_butter_mono;
},
function(){
const smiling_dimple_cheek_mono = (() => {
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
    const smile = 0.5 + 0.5 * Math.sin(t / 36 * Math.PI * 2);
    const puff = Math.round(smile * 5);

    mDisc(b, 122, 78, 13, 1, 2);
    mDisc(b, 122, 78, 6, (_u, _v, x, y) => tone(x, y, 0.4, 'hatch'), 2);
    mEllipse(b, 76, 85 - puff * 0.5, 49, 43 + puff * 0.5, (u, v, x, y) => tone(x, y, 0.62 + mSphere(u * 0.8, v * 0.8) * 0.38, 'stipple'), 1);

    // Rich engraved sweeping hair bangs
    mEllipse(b, 78, 46, 48, 22, (_u, _v, x, y) => tone(x, y, (Math.sin(x * 0.28) > 0.2) ? 0.55 : 0.24, 'hatch'), 3);
    mPoly(b, [[28,43],[48,39],[39,89],[26,76]], (_u, _v, x, y) => tone(x, y, 0.28, 'hatch'), 3);
    mPoly(b, [[108,39],[128,52],[126,74],[110,63]], (_u, _v, x, y) => tone(x, y, 0.24, 'hatch'), 3);
    mPoly(b, [[43,43],[69,41],[54,63]], (_u, _v, x, y) => tone(x, y, 0.38, 'hatch'), 3);
    mPoly(b, [[74,39],[106,46],[93,63]], (_u, _v, x, y) => tone(x, y, 0.32, 'hatch'), 3);

    // Cute soft hatched blush ovals on both cheeks!
    mEllipse(b, 50, 91 - puff, 13, 7.5, (_u, _v, x, y) => ((x + y) % 5 === 0) ? 2 : 1, 1);
    mEllipse(b, 104, 91 - puff, 13, 7.5, (_u, _v, x, y) => ((x + y) % 5 === 0) ? 2 : 1, 1);

    // Happy curved squinting eyes & cute upturned dimple smile!
    mCurve(b, 48, 74 - puff * 0.5, 59, 62 - puff, 70, 74 - puff * 0.5, 2.8, 2, 1, 20);
    mCurve(b, 86, 74 - puff * 0.5, 97, 62 - puff, 108, 74 - puff * 0.5, 2.8, 2, 1, 20);
    mDisc(b, 78, 84 - puff * 0.3, 1.5, 2, 1);
    mCurve(b, 58, 104, 78, 115 - puff, 98, 100 - puff, 2.6, 2, 1, 24);
    mCurve(b, 99, 91 - puff, 105, 96 - puff, 101, 102 - puff, 2.0, 2, 1, 12);

    if (smile > 0.42) {
      mStar(b, 30, 104 - Math.round(smile * 4), 7, true);
      mStar(b, 122, 43 - Math.round(smile * 4), 5, true);
    }

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return smiling_dimple_cheek_mono;
},
function(){
const wooden_pill_counting_tray_mono = (() => {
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
    const ph = t / 48;

    mPoly(b, [[22,106],[84,26],[136,100],[126,122],[32,122]], (_u, v, x, y) => tone(x, y, v > 0.8 ? 0.22 : 0.48, 'cross'), 1);
    mPoly(b, [[74,35],[93,22],[102,35],[85,50]], 1, 1);
    mPoly(b, [[78,35],[91,26],[95,35],[82,45]], 2, 1);
    mPoly(b, [[35,106],[84,44],[121,100],[112,110],[43,110]], (_u, v, x, y) => tone(x, y, v < 0.35 ? 0.28 : 0.56, 'horiz'), 1);

    const fixed = [[84,61],[80,72],[76,82],[71,93]];
    for (const [px, py] of fixed) {
      mDisc(b, px, py, 6.8, (u, v, x, y) => tone(x, y, 0.58 + mSphere(u, v) * 0.42, 'bayer'), 2);
      mLine(b, px - 3, py - 3, px + 3, py + 3, 0.9, 2, 2);
    }
    for (let k = 0; k < 3; k++) {
      const p = (ph + k * 0.33) % 1;
      const e = p < 0.65 ? p / 0.65 : 1;
      const sx = 108 - k * 9, sy = 95 - k * 4;
      const tx = 89 + k * 4, ty = 69 + k * 13;
      const x = sx + (tx - sx) * e, y = sy + (ty - sy) * e - Math.sin(e * Math.PI) * 5;
      mDisc(b, x, y, 6.8, (u, v, px, py) => tone(px, py, 0.6 + mSphere(u, v) * 0.4, 'bayer'), 2);
      const a = p * Math.PI * 4;
      mLine(b, x - Math.cos(a) * 3, y - Math.sin(a) * 3, x + Math.cos(a) * 3, y + Math.sin(a) * 3, 0.9, 2, 2);
    }
    if (t % 24 < 6) mStar(b, 114, 84, 6, true);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return wooden_pill_counting_tray_mono;
},
function(){
const electric_butter_churner_mono = (() => {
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
    const clump = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(ph));

    mRRect(b, 37, 100, 82, 36, 9, (_u, v, x, y) => tone(x, y, v < 0.25 ? 0.85 : v < 0.72 ? 0.6 : 0.3, 'horiz'), 1);
    mDisc(b, 65, 117, 9, (u, v, x, y) => tone(x, y, mSphere(u, v), 'bayer'), 1);
    mLine(b, 65, 117, 65 + Math.cos(ph) * 6, 117 + Math.sin(ph) * 6, 1.3, 2, 1);
    mDisc(b, 93, 117, 5, (t % 12 < 6) ? 1 : 2, 1);

    // Clear glass jar with stippled milk & spinning paddles
    mRRect(b, 43, 37, 70, 67, 13, (u, _v, x, y) => u < 0.14 ? 1 : u > 0.86 ? tone(x, y, 0.35, 'hatch') : tone(x, y, 0.9, 'bayer'), 2);
    for (let y = 56; y <= 100; y++) {
      for (let x = 47; x <= 107; x++) {
        const u = (x - 77) / 30;
        if (y >= 62 + Math.sin(u * Math.PI + ph * 3) * 4) mset(b, x, y, tone(x, y, y < 68 ? 0.96 : 0.72, 'stipple'), 2);
      }
    }
    const pw = Math.round(Math.abs(Math.cos(ph * 4)) * 20) + 3;
    mLine(b, 78, 28, 78, 95, 2.2, 2, 2);
    mRRect(b, 78 - pw, 69, pw * 2, 5, 1, 2, 2);
    mRRect(b, 78 - pw, 84, pw * 2, 5, 1, 2, 2);
    for (let k = 0; k < 6; k++) {
      const a = ph * 3 + k * Math.PI / 3;
      mDisc(b, 78 + Math.cos(a) * (17 - clump * 8), 78 + Math.sin(a) * 8 + (k % 2 ? -4 : 4), 4 + clump * 3, (u, v, x, y) => tone(x, y, mSphere(u, v) * 0.9, 'cross'), 2);
    }
    mLine(b, 50, 45, 50, 91, 2.2, 1, 2);
    mRRect(b, 39, 26, 78, 15, 6, (_u, v, x, y) => tone(x, y, v < 0.35 ? 0.85 : 0.38, 'hatch'), 3);
    mRRect(b, 63, 15, 30, 13, 6, (u, v, x, y) => tone(x, y, 0.28 + mSphere(u, v) * 0.6, 'bayer'), 3);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return electric_butter_churner_mono;
},
function(){
const bamboo_dragonfly_launcher_mono = (() => {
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
    const launch = Math.max(0, Math.sin(ph));
    const lift = Math.round(launch * 32);
    const bladeW = Math.round(Math.abs(Math.cos(t * 1.7)) * 45) + 9;
    const pull = Math.round((t < 10 ? t / 10 : Math.max(0, 1 - (t - 10) / 14)) * 22);

    mLine(b, 89, 100, 110 + pull, 106, 2.2, 2, 1);
    mDisc(b, 115 + pull, 107, 8, (u, v, x, y) => tone(x, y, mSphere(u, v), 'cross'), 2);
    mDisc(b, 115 + pull, 107, 3, 1, 2);

    mRRect(b, 63, 82, 30, 52, 9, (u, _v, x, y) => tone(x, y, u < 0.28 ? 0.82 : (y % 11 === 0 ? 0.16 : 0.48), 'horiz'), 3);
    mRRect(b, 60, 84, 36, 9, 3, (_u, _v, x, y) => tone(x, y, 0.28, 'cross'), 3);

    const ry = 63 - lift;
    mRRect(b, 75, ry - 9, 6, 39, 2, 1, 4);
    mEllipse(b, 78, ry - 9, bladeW, 8, (_u, v, x, y) => tone(x, y, v < 0 ? 0.78 : 0.32, 'hatch'), 5);
    if (bladeW > 26) {
      mCurve(b, 78 - bladeW - 4, ry - 15, 78, ry - 22, 78 + bladeW + 4, ry - 15, 1.4, 2, 9, 18);
      mCurve(b, 78 - bladeW - 4, ry - 3, 78, ry + 4, 78 + bladeW + 4, ry - 3, 1.4, 2, 9, 18);
    }
    mDisc(b, 78, ry - 9, 6, 1, 5);
    if (lift > 8) {
      mLine(b, 67, 76, 67, 76 - Math.min(18, lift - 4), 1.3, 2, 9);
      mLine(b, 89, 74, 89, 74 - Math.min(18, lift - 4), 1.3, 2, 9);
    }

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return bamboo_dragonfly_launcher_mono;
},
function(){
const glass_dip_pen_rest_mono = (() => {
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
    const sheenX = 26 + (t / 48) * 108;
    for (let x = 22; x <= 134; x++) {
      const u = (x - 22) / 112;
      const wave = -Math.cos(u * Math.PI * 4) * 11;
      const ends = Math.min(u, 1 - u);
      const pinch = ends < 0.09 ? (1 - ends / 0.09) * 12 : 0;
      const y0 = Math.round(58 + wave - u * 8 + pinch);
      const y1 = Math.round(102 + Math.sin(u * Math.PI) * 5 - u * 8 + wave * 0.25 - pinch);
      for (let y = y0; y <= y1; y++) {
        const v = (y - y0) / Math.max(1, y1 - y0);
        const dSheen = Math.abs(x - sheenX + (v - 0.3) * 22);
        if (dSheen < 5) { mset(b, x, y, 1, 1); continue; }
        mset(b, x, y, tone(x, y, v < 0.22 ? 0.94 : v < 0.55 ? 0.65 : v < 0.8 ? 0.42 : 0.2, 'hatch'), 1);
      }
      if (y0 + 3 < y1) mLine(b, x, y0 + 2, x, y0 + 3, 0.8, 1, 1);
    }
    if (Math.abs(sheenX - 78) < 20) mStar(b, 78, 43, 7, true);
    mEllipse(b, 78, 117, 46, 5, (_u, _v, x, y) => tone(x, y, 0.55, 'horiz'), 9);

    mInk(b, 2);
    mFlush(b, data);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
  
})();
return glass_dip_pen_rest_mono;
}
]);
