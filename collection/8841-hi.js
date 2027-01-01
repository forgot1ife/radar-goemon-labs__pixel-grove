window.pixelBatch("8841-hi",[
function(){
const char_knight_hero_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fxList = [];
  const xsBuf = new Float64Array(64);
  const partCache = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let sx0 = N, sy0 = N, sx1 = -1, sy1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function ramp(list, n) {
    const src = list.map(hex);
    const r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.25));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack(
      (16 + (c & 255) * 0.16) | 0,
      (10 + ((c >> 8) & 255) * 0.14) | 0,
      (24 + ((c >> 16) & 255) * 0.20) | 0
    );
  }

  const R = {
    steel: ramp(["#252c44", "#465578", "#6d84aa", "#9db4d4", "#ceddf0", "#f4f9ff"], 10),
    cape:  ramp(["#121d46", "#1f3574", "#2f56ad", "#4a7de0", "#7fb2fb"], 9),
    tunic: ramp(["#18264e", "#263f78", "#3a60ad", "#5d8cd4"], 8),
    gold:  ramp(["#542d0d", "#965818", "#cf8c22", "#f5c644", "#fff4b4"], 9),
    wood:  ramp(["#381c10", "#61331a", "#8f5129", "#c27d42", "#e8b476"], 9),
    leath: ramp(["#2a1610", "#4b2819", "#724026", "#9f6038", "#c88656"], 8),
    skin:  ramp(["#b86e5c", "#db957c", "#f3bea0", "#ffd9be", "#ffede0"], 8),
    hair:  ramp(["#361912", "#612d1c", "#8f4626", "#bf6936", "#ea9a5a"], 9)
  };
  const C = {
    blush: hex("#f08d86"), blushH: hex("#f7b2a8"),
    eyeD: hex("#221420"), eyeI: hex("#5a3220"), eyeL: hex("#9e5d38"), eyeW: hex("#ffffff"),
    mouth: hex("#9e3844"), tooth: hex("#fff7ef"),
    sparkW: hex("#ffffff"), sparkC: hex("#94dcff"), sparkY: hex("#fff09c"),
    inkWarm: hex("#321a24"), inkSteel: hex("#1a2038"), inkBlue: hex("#141a38")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
    if (cur === main) {
      if (x < sx0) sx0 = x;
      if (x > sx1) sx1 = x;
      if (y < sy0) sy0 = y;
      if (y > sy1) sy1 = y;
    }
  }
  const NT = new Float32Array(4096);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    const v = ((Math.imul(h ^ (h >>> 13), 1274126177) ^ (h >>> 16)) >>> 0) / 4294967296;
    NT[(y << 6) | x] = v - 0.5;
  }
  function texWood(x, y) {
    const v = NT[((y & 63) << 6) | (x & 63)];
    return Math.sin(x * 0.25 + y * 0.08 + v * 2.4) * 0.09 + v * 0.08;
  }
  function texCloth(x, y) {
    return (((x + y) & 1) ? 0.025 : -0.025) + NT[(((y >> 1) & 63) << 6) | ((x >> 1) & 63)] * 0.11;
  }
  function texLeath(x, y) {
    const v = NT[((y & 63) << 6) | (x & 63)];
    return v * 0.12 + (v > 0.44 ? 0.06 : 0);
  }
  function texSteel(x, y) {
    return Math.sin(x * 0.18 + y * 0.09) * 0.06 + NT[((y & 63) << 6) | (x & 63)] * 0.06;
  }

  function ell(cx, cy, rx, ry, r, texFn, d = 0.25, mat = 1) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const isArr = typeof r !== "number";
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r, mat); continue; }
        const nz = Math.sqrt(1 - q);
        let l = 0.24 + (-0.44 * u - 0.56 * v + 0.68 * nz) * 0.72;
        if (v > 0.42 && u > 0.05 && q > 0.65) l += 0.12;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d), mat);
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.22, mat = 1) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    const ax0 = Math.floor(Math.min(x0, x1) - R0), ax1 = Math.ceil(Math.max(x0, x1) + R0);
    const ay0 = Math.floor(Math.min(y0, y1) - R0), ay1 = Math.ceil(Math.max(y0, y1) + R0);
    for (let y = ay0; y <= ay1; y++) {
      for (let x = ax0; x <= ax1; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r, mat); continue; }
        const nx = ex / (rad || 1), ny = ey / (rad || 1), nz = Math.sqrt(1 - q);
        let l = 0.30 + (-0.45 * nx - 0.56 * ny + 0.65 * nz) * 0.65;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d), mat);
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22, mat = 1, customLight) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      let xc = 0;
      const sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) {
          const ix = ax + (sy - ay) * (bx - ax) / (by - ay);
          let m = xc++;
          while (m > 0 && xsBuf[m - 1] > ix) { xsBuf[m] = xsBuf[m - 1]; m--; }
          xsBuf[m] = ix;
        }
      }
      for (let k = 0; k + 1 < xc; k += 2) {
        const xa = Math.ceil(xsBuf[k]), xb = Math.floor(xsBuf[k + 1]);
        for (let x = xa; x <= xb; x++) {
          if (!isArr) { px(x, y, r, mat); continue; }
          let l = customLight ? customLight(x, y, (x - x0) / w, (y - y0) / h) : (0.98 - ((x - x0) / w * 0.42 + (y - y0) / h * 0.56));
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d), mat);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n);
      const sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn, edgeCol, shadowUnder = true) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    if (bx0 < sx0) sx0 = bx0;
    if (bx1 > sx1) sx1 = bx1;
    if (by0 < sy0) sy0 = by0;
    if (by1 > sy1) sy1 = by1;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (layer[i] || !main[i]) continue;
        const nb = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
        if (nb) {
          main[i] = edgeCol || selInk(nb);
        } else if (shadowUnder && (layer[i - N * 2 - 1] || layer[i - N - 2])) {
          main[i] = mix(main[i], 0xff22101c, 0.28);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (layer[i]) {
          main[i] = layer[i];
          layer[i] = 0;
        }
      }
    }
  }
  function stampPart(key, dy, fn, edgeCol, shadowUnder = true) {
    let p = partCache.get(key);
    if (!p) {
      cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
      fn();
      cur = main;
      const idx = [], col = [], olIdx = [], olCol = [], shIdx = [];
      const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
      const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (layer[i]) {
            idx.push(i); col.push(layer[i]);
          } else {
            const nb = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
            if (nb) {
              olIdx.push(i); olCol.push(edgeCol || selInk(nb));
            } else if (shadowUnder && (layer[i - N * 2 - 1] || layer[i - N - 2])) {
              shIdx.push(i);
            }
          }
        }
      }
      for (let i = 0; i < idx.length; i++) layer[idx[i]] = 0;
      p = {
        idx: Int32Array.from(idx), col: Uint32Array.from(col),
        olIdx: Int32Array.from(olIdx), olCol: Uint32Array.from(olCol),
        shIdx: Int32Array.from(shIdx),
        x0: bx0, y0: by0, x1: bx1, y1: by1
      };
      partCache.set(key, p);
    }
    const d = dy * N;
    const ny0 = p.y0 + dy, ny1 = p.y1 + dy;
    if (p.x0 < sx0) sx0 = p.x0;
    if (p.x1 > sx1) sx1 = p.x1;
    if (ny0 < sy0) sy0 = ny0;
    if (ny1 > sy1) sy1 = ny1;
    const sh = p.shIdx;
    for (let k = 0; k < sh.length; k++) {
      const i = sh[k] + d;
      const c = main[i];
      if (c) main[i] = mix(c, 0xff22101c, 0.28);
    }
    const oi = p.olIdx, oc = p.olCol;
    for (let k = 0; k < oi.length; k++) {
      const i = oi[k] + d;
      if (main[i]) main[i] = oc[k];
    }
    const ii = p.idx, ic = p.col;
    for (let k = 0; k < ii.length; k++) main[ii[k] + d] = ic[k];
  }
  function fxPx(x, y, c) { fxList.push(y * N + x, c); }
  function star(x, y, rad, col) {
    x = Math.round(x); y = Math.round(y); rad = Math.round(rad);
    if (rad <= 0 || x < 8 || y < 8 || x > N - 9 || y > N - 9) return;
    fxPx(x, y, C.sparkW);
    for (let k = 1; k <= rad; k++) {
      const c = k > rad * 0.55 ? col : C.sparkW;
      fxPx(x - k, y, c); fxPx(x + k, y, c);
      fxPx(x, y - k, c); fxPx(x, y + k, c);
    }
    if (rad >= 3) {
      fxPx(x - 1, y - 1, col); fxPx(x + 1, y - 1, col);
      fxPx(x - 1, y + 1, col); fxPx(x + 1, y + 1, col);
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 2.0);
    const snap = Math.sin(ph) > 0.25 ? Math.pow((Math.sin(ph) - 0.25) / 0.75, 1.35) : 0;
    const swordTilt = -0.34 + snap * 0.48;
    const blink = f >= 33 && f <= 35;

    // 1. Billowing layered blue wool cape with golden embroidered border (drawn straight onto empty main)
    {
      cur = main;
      const pts = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const w = Math.sin(ph * 2 - t * 2.9) * (2.5 + t * 7.5);
        pts.push([60 - t * 34 + w, 68 + bob + t * 62 - Math.cos(t * 1.4) * 4]);
      }
      const hemL = pts[pts.length - 1];
      const hemC = [48 + Math.sin(ph * 2 - 2.1) * 5.2, 134 + Math.round(bob * 0.4)];
      const hemR = [76 + Math.sin(ph * 2 - 1.4) * 3.0, 127 + bob];
      pts.push([hemL[0] + 5, hemL[1] + 5], hemC, hemR, [94, 82 + bob]);
      poly(pts, R.cape, texCloth, 0.24, 1, (x, y, u, v) => {
        const fold = Math.sin((x - 28 + (y - 68) * 0.42) * 0.24 - Math.sin(ph * 2) * 0.6);
        return 0.56 - v * 0.28 - u * 0.14 + fold * 0.22;
      });
      // Gold embroidered lower hem trim
      const hx1 = hemL[0] + 5, hy1 = hemL[1] + 5;
      seg(hx1, hy1 - 3, hemC[0], hemC[1] - 3, R.gold[7], 2);
      seg(hx1, hy1 - 1, hemC[0], hemC[1] - 1, R.gold[4], 2);
      seg(hemC[0], hemC[1] - 3, hemR[0], hemR[1] - 3, R.gold[6], 2);
      seg(hemC[0], hemC[1] - 1, hemR[0], hemR[1] - 1, R.gold[3], 2);
      // Interior shadow pleats
      seg(56, 74 + bob, hemL[0] + 16, hemL[1] - 6, R.cape[0], 2);
      seg(64, 78 + bob, hemC[0] + 4, hemC[1] - 10, R.cape[1], 2);
      seg(52, 72 + bob, hemL[0] + 7, hemL[1] - 12, R.cape[7], 1);
    }

    // 2. Heroic stance legs, greaves & cuffed leather boots (planted ground contact)
    stampPart("legs:" + bob, 0, () => {
      // Back left leg
      cap(70, 108 + bob, 61, 130, 7.6, 6.2, R.tunic, texCloth);
      // Knee armor plate
      ell(63, 121 + Math.round(bob * 0.5), 5.6, 4.8, R.steel, texSteel);
      px(61, 119 + Math.round(bob * 0.5), R.steel[9]);
      // Boot cuff & foot
      cap(62, 126, 60, 137, 6.8, 6.4, R.leath, texLeath);
      ell(58, 141, 11.4, 6.6, R.leath, texLeath);
      poly([[47, 142], [69, 142], [68, 146], [48, 146]], R.leath[0]);
      seg(50, 137, 64, 137, R.leath[6], 1);
      // Front right leg
      cap(93, 108 + bob, 101, 131, 7.8, 6.4, R.tunic, texCloth);
      ell(99, 121 + Math.round(bob * 0.5), 5.8, 5.0, R.steel, texSteel);
      px(97, 119 + Math.round(bob * 0.5), R.steel[9]);
      cap(100, 127, 103, 138, 7.0, 6.6, R.leath, texLeath);
      ell(105, 142, 12.2, 6.8, R.leath, texLeath);
      poly([[93, 143], [117, 143], [115, 147], [95, 147]], R.leath[0]);
      seg(97, 138, 112, 138, R.leath[6], 1);
      // Brass boot buckle straps
      rect(55, 131, 8, 3, R.leath[1]); rect(54, 131, 3, 3, R.gold[6]);
      rect(98, 132, 8, 3, R.leath[1]); rect(104, 132, 3, 3, R.gold[6]);
    });

    // 3. Tunic skirt, armored tassets, belt & brushed steel cuirass
    stampPart("torso", bob, () => {
      // Blue tunic skirt with gold trim
      poly([[59, 98], [104, 98], [109, 118], [82, 122], [55, 118]], R.tunic, texCloth);
      seg(57, 115, 82, 119, R.gold[6], 2);
      seg(82, 119, 107, 115, R.gold[5], 2);
      seg(72, 102, 69, 117, R.tunic[0], 1);
      seg(92, 102, 95, 117, R.tunic[0], 1);
      // Armored hip tassets
      poly([[57, 99], [71, 100], [69, 112], [55, 109]], R.steel, texSteel);
      poly([[93, 100], [107, 99], [109, 109], [95, 112]], R.steel, texSteel);
      seg(58, 101, 69, 101, R.steel[9], 1);
      seg(95, 101, 105, 101, R.steel[8], 1);
      // Wide leather belt & ornate gold buckle
      poly([[59, 95], [104, 95], [104, 104], [59, 104]], R.leath, texLeath);
      seg(60, 96, 103, 96, R.leath[6], 1);
      rect(76, 94, 12, 10, R.gold[3]);
      rect(77, 95, 10, 8, R.gold[6]);
      rect(79, 97, 6, 4, R.leath[0]);
      seg(77, 95, 86, 95, R.gold[8], 1);
      // Brushed silver steel breastplate
      poly([[57, 68], [107, 68], [104, 96], [60, 96]], R.steel, texSteel, 0.24, 1,
        (x, y, u, v) => 0.78 - Math.abs(u - 0.34) * 0.85 - v * 0.32);
      // Specular bevel & riveted rim
      seg(61, 70, 103, 70, R.steel[9], 2);
      seg(60, 72, 62, 93, R.steel[9], 1);
      seg(103, 72, 102, 93, R.steel[1], 2);
      seg(64, 94, 100, 94, R.steel[0], 1);
      for (const [rx, ry] of [[63, 74], [101, 74], [64, 91], [100, 91]]) px(rx, ry, R.steel[9]);
      // Cross-body leather sword belt & gold clasp
      seg(61, 71, 98, 95, R.leath[1], 5);
      seg(62, 70, 99, 94, R.leath[4], 3);
      seg(63, 70, 92, 89, R.leath[6], 1);
      ell(80, 82, 4.6, 4.6, R.gold, null);
      px(79, 80, R.gold[8]);
      // Layered blue shoulder mantle collar + gold lion clasp
      poly([[52, 65], [112, 65], [106, 75], [82, 79], [58, 75]], R.cape, texCloth);
      seg(55, 67, 109, 67, R.cape[8], 1);
      seg(59, 74, 82, 78, R.gold[6], 1);
      seg(82, 78, 105, 74, R.gold[5], 1);
      ell(82, 71, 5.8, 4.6, R.gold, null);
      ell(82, 71, 3.2, 2.5, R.cape[5], null);
      px(80, 69, R.gold[8]);
    });

    // 4. Right arm + wooden training sword (re-gripping crisply!)
    part(() => {
      const shX = 109, shY = 74 + bob;
      const hx = Math.round(122 + Math.sin(snap * 1.4) * 3.5);
      const hy = Math.round(78 + bob - snap * 12);
      // Layered steel pauldron
      ell(shX - 2, shY - 3, 12.2, 9.2, R.steel, texSteel);
      seg(shX - 11, shY - 1, shX + 9, shY - 1, R.steel[1], 2);
      seg(shX - 10, shY - 8, shX + 2, shY - 10, R.steel[9], 2);
      px(shX - 9, shY - 5, R.gold[7]); px(shX + 5, shY - 4, R.gold[7]);
      // Arm & cuffed leather gauntlet
      cap(shX, shY + 2, hx, hy, 6.2, 5.2, R.tunic, texCloth);
      cap(shX + 7, shY + 4, hx - 2, hy - 1, 5.8, 5.6, R.leath, texLeath);
      ell(hx, hy, 6.8, 6.2, R.leath, texLeath);
      seg(hx - 4, hy - 2, hx + 2, hy - 3, R.leath[6], 1);
      // Sword geometry
      const dx = Math.sin(swordTilt + 0.34), dy = -Math.cos(swordTilt + 0.34);
      const pv = -dy, qv = dx;
      // Pommel + leather grip
      cap(hx - dx * 12, hy - dy * 12, hx + dx * 6, hy + dy * 6, 3.6, 3.2, R.leath, texLeath);
      for (let g = -8; g <= 3; g += 4) {
        seg(hx + dx * g - pv * 3, hy + dy * g - qv * 3, hx + dx * g + pv * 3, hy + dy * g + qv * 3, R.leath[0], 1);
      }
      ell(hx - dx * 14, hy - dy * 14, 4.6, 4.6, R.gold, null);
      px(hx - dx * 15 - 1, hy - dy * 15 - 1, R.gold[8]);
      // Ornate gold crossguard
      cap(hx + dx * 7 - pv * 11, hy + dy * 7 - qv * 11, hx + dx * 7 + pv * 11, hy + dy * 7 + qv * 11, 3.4, 3.4, R.gold, null);
      ell(hx + dx * 7, hy + dy * 7, 3.8, 3.2, R.gold, null);
      // Tapered grained oak practice blade
      const b0x = hx + dx * 10, b0y = hy + dy * 10;
      const tipX = hx + dx * 56, tipY = hy + dy * 56;
      poly([
        [b0x - pv * 5.2, b0y - qv * 5.2],
        [b0x + pv * 5.2, b0y + qv * 5.2],
        [tipX - dx * 9 + pv * 3.6, tipY - dy * 9 + qv * 3.6],
        [tipX, tipY],
        [tipX - dx * 9 - pv * 3.6, tipY - dy * 9 - qv * 3.6]
      ], R.wood, texWood, 0.2);
      // Central beveled blade ridge & subtle fuller
      seg(b0x - pv * 1.1, b0y - qv * 1.1, tipX - dx * 4, tipY - dy * 4, R.wood[8], 2);
      seg(b0x + pv * 0.8, b0y + qv * 0.8, tipX - dx * 10 + pv * 0.6, tipY - dy * 10 + qv * 0.6, R.wood[2], 1);
      seg(b0x + pv * 3.0, b0y + qv * 3.0, tipX - dx * 9 + pv * 2.0, tipY - dy * 9 + qv * 2.0, R.wood[1], 1);
      if (snap > 0.68) star(tipX + 2, tipY - 2, f % 4 < 2 ? 7 : 5, C.sparkY);
    });

    // 5. Left shoulder pauldron & arm behind shield
    stampPart("larm", bob, () => {
      ell(56, 72, 11.4, 8.6, R.steel, texSteel);
      seg(47, 74, 65, 74, R.steel[1], 2);
      seg(48, 67, 60, 65, R.steel[9], 2);
      cap(55, 77, 49, 96, 6.0, 5.2, R.tunic, texCloth);
    });

    // 6. Detailed head, expressive eyes, determined smile, headband & layered hair
    stampPart(blink ? "headB" : "headO", bob, () => {
      // Neck shadow
      rect(74, 59, 16, 10, R.skin[0]);
      // Softly sculpted face
      ell(82, 46, 22.8, 21.0, R.skin, null, 0.14);
      // Soft chin/jaw bounce shadow
      for (let x = 67; x <= 97; x++) {
        const d = Math.abs(x - 82) / 16;
        if (d < 1) seg(x, 63 + (1 - d * d) * 3, x, 64 + (1 - d * d) * 3, R.skin[1], 1);
      }
      // Ears
      ell(59, 49, 4.2, 6.2, R.skin, null);
      ell(105, 49, 4.2, 6.2, R.skin, null);
      px(59, 49, R.skin[1]); px(105, 49, R.skin[1]);
      // Warm cheeks & soft nose bridge
      ell(66, 54, 4.6, 2.5, C.blush);
      ell(98, 54, 4.6, 2.5, C.blush);
      seg(82, 48, 81, 53, R.skin[1], 1);
      px(82, 50, R.skin[7]);
      // Cheerful determined smile
      seg(76, 58, 86, 58, C.mouth, 2);
      px(87, 57, C.mouth);
      seg(78, 57, 85, 57, C.tooth, 1);
      // Detailed multi-tone expressive eyes
      const ey = 46;
      for (const ex of [71, 93]) {
        if (blink) {
          seg(ex - 6, ey + 1, ex + 6, ey + 1, C.eyeD, 2);
          seg(ex - 5, ey + 2, ex + 5, ey + 2, R.hair[1], 1);
        } else {
          ell(ex, ey, 5.8, 6.2, C.eyeW);
          ell(ex, ey + 1, 4.3, 4.8, C.eyeI);
          ell(ex, ey + 2, 2.8, 2.5, C.eyeL);
          ell(ex, ey, 2.4, 2.9, C.eyeD);
          rect(ex - 3, ey - 3, 3, 3, C.eyeW);
          px(ex + 2, ey + 2, C.eyeW);
          seg(ex - 6, ey - 5, ex + 6, ey - 5, C.eyeD, 2);
          seg(ex - 5, ey - 3, ex + 5, ey - 3, R.hair[0], 1);
        }
      }
      // Expressive determined brows
      seg(65, 37, 77, 39, R.hair[0], 3);
      seg(87, 39, 99, 37, R.hair[0], 3);

      // Rich layered chestnut spiky hair
      poly([
        [54, 48], [50, 34], [56, 28], [56, 17],
        [66, 20], [72, 11], [81, 17], [91, 11],
        [98, 19], [108, 17], [108, 28], [115, 34],
        [111, 48], [106, 52], [103, 40], [97, 34],
        [93, 43], [87, 33], [81, 42], [76, 33],
        [70, 42], [64, 34], [59, 44], [57, 52]
      ], R.hair, null, 0.24, 1, (x, y, u, v) => {
        const strand = Math.sin((x - 82) * 0.34 + Math.abs(x - 82) * 0.08);
        return 0.72 - v * 0.48 + strand * 0.14;
      });
      // Glossy top angel-ring hair highlights
      seg(65, 22, 76, 21, R.hair[8], 2);
      seg(85, 21, 96, 22, R.hair[8], 2);
      seg(59, 28, 69, 29, R.hair[6], 2);
      seg(95, 29, 105, 28, R.hair[6], 2);
      // Hair lock shadow grooves
      seg(61, 34, 58, 46, R.hair[0], 2);
      seg(104, 34, 106, 46, R.hair[0], 2);
      seg(76, 17, 74, 28, R.hair[1], 1);
      seg(88, 17, 90, 28, R.hair[1], 1);
      // Royal-blue knight headband + gold crest clasp
      poly([[56, 28], [108, 28], [108, 34], [56, 34]], R.cape, texCloth);
      seg(58, 29, 106, 29, R.cape[8], 1);
      seg(58, 33, 106, 33, R.cape[0], 1);
      rect(77, 26, 10, 9, R.gold[4]);
      rect(78, 27, 8, 7, R.gold[7]);
      px(79, 28, R.gold[8]); px(82, 30, R.cape[4]);
    });

    // 7. Prominent round riveted steel & blue shield (foreground left)
    stampPart("shield", bob, () => {
      const sx = 50, sy = 96;
      ell(sx, sy, 20.5, 22.0, R.steel, texSteel);
      ell(sx, sy, 15.8, 17.0, R.cape, texCloth);
      // Golden cross crest & central domed boss
      rect(sx - 14, sy - 3, 29, 6, R.gold[4]);
      rect(sx - 13, sy - 2, 27, 4, R.gold[6]);
      rect(sx - 3, sy - 15, 6, 31, R.gold[4]);
      rect(sx - 2, sy - 14, 4, 29, R.gold[6]);
      seg(sx - 13, sy - 2, sx + 13, sy - 2, R.gold[8], 1);
      ell(sx, sy, 6.2, 6.2, R.gold, null);
      px(sx - 2, sy - 2, R.gold[8]);
      // Crisp rim rivets & left specular arc
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        const rx = sx + Math.round(Math.cos(a) * 18.0);
        const ry = sy + Math.round(Math.sin(a) * 19.2);
        px(rx, ry, R.steel[9]);
        px(rx + 1, ry + 1, R.steel[1]);
      }
      seg(sx - 18, sy - 8, sx - 19, sy + 2, R.steel[9], 2);
    });
    const gl = (f + 16) % 48;
    if (gl < 8) seg(38 + gl * 3, 82 + bob + gl * 2, 42 + gl * 3, 90 + bob + gl * 2, C.sparkW, 2);

    // 8. Subtle RPG sparkles near hero
    const sp1 = (f + 10) % 48;
    if (sp1 < 10) star(128, 28, [0, 2, 4, 6, 6, 4, 2, 0, 0, 0][sp1], C.sparkC);
    const sp2 = (f + 28) % 48;
    if (sp2 < 10) star(32, 40, [0, 2, 3, 5, 5, 3, 2, 0, 0, 0][sp2], C.sparkY);
  }

  function flush() {
    out.fill(0);
    if (sx1 >= sx0) {
      const y0 = Math.max(1, sy0 - 1), y1 = Math.min(N - 2, sy1 + 1);
      const x0 = Math.max(1, sx0 - 1), x1 = Math.min(N - 2, sx1 + 1);
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          const c = main[i];
          if (c) { out[i] = c; continue; }
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) out[i] = selInk(n);
        }
      }
    }
    for (let i = 0; i < fxList.length; i += 2) out[fxList[i]] = fxList[i + 1];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); fxList.length = 0;
    sx0 = N; sy0 = N; sx1 = -1; sy1 = -1;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_knight_hero_hi;
},
function(){
const char_white_mage_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  const fxDirty = [];
  const xsBuf = new Float64Array(64);
  const partCache = new Map();
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;
  let sx0 = N, sy0 = N, sx1 = -1, sy1 = -1;

  function pack(r, g, b) {
    return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(
      Math.round(r + ((b & 255) - r) * t),
      Math.round(g + (((b >> 8) & 255) - g) * t),
      Math.round(bl + (((b >> 16) & 255) - bl) * t)
    );
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1);
      const k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack(
      (20 + (c & 255) * 0.17) | 0,
      (12 + ((c >> 8) & 255) * 0.14) | 0,
      (26 + ((c >> 16) & 255) * 0.20) | 0
    );
  }

  const R = {
    robe: ramp(["#6c668a", "#9992b5", "#c8c4dc", "#e8e6f4", "#fffefe"], 10),
    red:  ramp(["#541020", "#8d1a2e", "#c4283c", "#eb4d54", "#ff9086"], 9),
    gold: ramp(["#5c3010", "#9c5c18", "#d89624", "#ffd252", "#fff6ba"], 9),
    skin: ramp(["#bc7666", "#e0a08b", "#f6c6b0", "#ffe2d2", "#fff2e8"], 8),
    hair: ramp(["#451e16", "#783824", "#ad5832", "#d8844c", "#f5b47c"], 8),
    wood: ramp(["#381a10", "#61321c", "#8f5129", "#c27d44", "#e8b476"], 9),
    crys: ramp(["#0e3c5e", "#1d709c", "#3eb4d6", "#8cf2f8", "#f6ffff"], 9),
    boot: ramp(["#341a18", "#5c3026", "#884d3a", "#b47358"], 7)
  };
  const C = {
    blush: hex("#f29aa6"), eyeD: hex("#261626"), eyeG: hex("#24745c"), eyeL: hex("#52be96"),
    eyeW: hex("#ffffff"), mouth: hex("#b43a4e"),
    healG: hex("#9effd4"), healY: hex("#fff29c"), healW: hex("#ffffff"), healO: hex("#3d8f7d")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
    if (cur === main) {
      if (x < sx0) sx0 = x; if (x > sx1) sx1 = x;
      if (y < sy0) sy0 = y; if (y > sy1) sy1 = y;
    }
  }
  const NT = new Float32Array(4096);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    NT[(y << 6) | x] = (((Math.imul(h ^ (h >>> 13), 1274126177) ^ (h >>> 16)) >>> 0) / 4294967296) - 0.5;
  }
  function texWool(x, y) {
    return (((x + y) & 1) ? 0.022 : -0.022) + NT[(((y >> 1) & 63) << 6) | ((x >> 1) & 63)] * 0.10;
  }
  function texWood(x, y) {
    return Math.sin(x * 0.35 + y * 0.06 + NT[((y & 63) << 6) | (x & 63)] * 2.2) * 0.09;
  }
  function ell(cx, cy, rx, ry, r, texFn, d = 0.22) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.2) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.30 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22, customLight) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      let xc = 0;
      const sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) {
          const ix = ax + (sy - ay) * (bx - ax) / (by - ay);
          let m = xc++;
          while (m > 0 && xsBuf[m - 1] > ix) { xsBuf[m] = xsBuf[m - 1]; m--; }
          xsBuf[m] = ix;
        }
      }
      for (let k = 0; k + 1 < xc; k += 2) {
        const xa = Math.ceil(xsBuf[k]), xb = Math.floor(xsBuf[k + 1]);
        for (let x = xa; x <= xb; x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = customLight ? customLight(x, y, (x - x0) / w, (y - y0) / h) : (0.98 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52));
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n);
      const sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    if (bx0 < sx0) sx0 = bx0; if (bx1 > sx1) sx1 = bx1;
    if (by0 < sy0) sy0 = by0; if (by1 > sy1) sy1 = by1;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      const row = y * N;
      for (let x = x0; x <= x1; x++) {
        const i = row + x;
        if (layer[i] || !main[i]) continue;
        const nb = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
        if (nb) {
          main[i] = selInk(nb);
        } else if (layer[i - N * 2 - 1] || layer[i - N - 2]) {
          main[i] = mix(main[i], 0xff281630, 0.24);
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; layer[i] = 0; }
      }
    }
  }
  function stampPart(key, dy, fn) {
    let p = partCache.get(key);
    if (!p) {
      cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
      fn();
      cur = main;
      const idx = [], col = [], olIdx = [], olCol = [], shIdx = [];
      const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
      const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (layer[i]) {
            idx.push(i); col.push(layer[i]);
          } else {
            const nb = layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N];
            if (nb) {
              olIdx.push(i); olCol.push(selInk(nb));
            } else if (layer[i - N * 2 - 1] || layer[i - N - 2]) {
              shIdx.push(i);
            }
          }
        }
      }
      for (let i = 0; i < idx.length; i++) layer[idx[i]] = 0;
      p = {
        idx: Int32Array.from(idx), col: Uint32Array.from(col),
        olIdx: Int32Array.from(olIdx), olCol: Uint32Array.from(olCol),
        shIdx: Int32Array.from(shIdx),
        x0: bx0, y0: by0, x1: bx1, y1: by1
      };
      partCache.set(key, p);
    }
    const d = dy * N;
    const ny0 = p.y0 + dy, ny1 = p.y1 + dy;
    if (p.x0 < sx0) sx0 = p.x0; if (p.x1 > sx1) sx1 = p.x1;
    if (ny0 < sy0) sy0 = ny0; if (ny1 > sy1) sy1 = ny1;
    const sh = p.shIdx;
    for (let k = 0; k < sh.length; k++) {
      const i = sh[k] + d;
      if (main[i]) main[i] = mix(main[i], 0xff281630, 0.24);
    }
    const oi = p.olIdx, oc = p.olCol;
    for (let k = 0; k < oi.length; k++) {
      const i = oi[k] + d;
      if (main[i]) main[i] = oc[k];
    }
    const ii = p.idx, ic = p.col;
    for (let k = 0; k < ii.length; k++) main[ii[k] + d] = ic[k];
  }
  function setFx(i, col) {
    if (!fx[i]) fxDirty.push(i);
    fx[i] = col;
  }
  function mote(x, y, rad, col) {
    x = Math.round(x); y = Math.round(y);
    if (rad <= 0 || x < 9 || y < 9 || x > N - 10 || y > N - 10) return;
    if (rad === 1) { setFx(y * N + x, col); setFx(y * N + x + 1, C.healW); return; }
    for (let dy = -rad; dy <= rad; dy++) {
      for (let dx = -rad; dx <= rad; dx++) {
        const man = Math.abs(dx) + Math.abs(dy);
        if (man > rad + 1) continue;
        const i = (y + dy) * N + (x + dx);
        if (man === rad + 1) {
          if (!fx[i] && !main[i]) setFx(i, C.healO);
        } else {
          setFx(i, man < Math.max(1, rad - 1) ? C.healW : col);
        }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.8);
    const sway = Math.sin(ph) * 3.4;
    const blink = f >= 21 && f <= 24;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Back flowing white hood drape & inner robe cloak (drawn straight onto empty main)
    cur = main;
    poly([
      [44, 42 + bob], [96, 44 + bob], [106, 118 + bob],
      [102 + sway, 141], [34 + sway, 141], [38, 108 + bob]
    ], R.robe, texWool, 0.22, (x, y, u, v) => 0.42 - v * 0.22 + (1 - u) * 0.16);

    // 2. Cute leather boots peeking cleanly beneath robe hem
    stampPart("boots", 0, () => {
      ell(56, 143, 10.6, 6.4, R.boot, null);
      ell(86, 143, 10.6, 6.4, R.boot, null);
      seg(50, 140, 61, 140, R.boot[6], 1);
      seg(80, 140, 91, 140, R.boot[6], 1);
      rect(47, 146, 18, 2, R.boot[0]);
      rect(77, 146, 18, 2, R.boot[0]);
    });

    // 3. Flowing white mage robe with iconic crimson zigzag trim
    part(() => {
      poly([
        [49, 76 + bob], [95, 76 + bob], [107 + sway * 0.55, 138],
        [72 + sway * 0.45, 143], [36 + sway * 0.55, 138]
      ], R.robe, texWool, 0.22, (x, y, u, v) => {
        const pleat = Math.sin((x - 72 - sway * 0.35) * 0.26);
        return 0.80 - u * 0.34 - v * 0.24 + pleat * 0.14;
      });
      // Crimson sawtooth triangle hem pattern
      for (let i = 0; i < 6; i++) {
        const tx = Math.round(37 + sway * 0.55 + i * 11.6);
        poly([[tx, 138], [tx + 11.5, 138], [tx + 5.75, 121]], R.red, texWool);
        seg(tx + 5.75, 122, tx + 2.2, 135, R.red[8], 1);
      }
      // Solid crimson & gold border ribbon
      seg(36 + sway * 0.55, 138, 107 + sway * 0.55, 138, R.red[1], 3);
      seg(36 + sway * 0.55, 136, 107 + sway * 0.55, 136, R.red[6], 2);
      seg(36 + sway * 0.55, 134, 107 + sway * 0.55, 134, R.gold[7], 1);
      // Crimson waist sash & gold medallion
      poly([[47, 94 + bob], [97, 94 + bob], [99, 101 + bob], [45, 101 + bob]], R.red, texWool);
      seg(48, 95 + bob, 96, 95 + bob, R.red[7], 1);
      ell(72, 98 + bob, 6.2, 5.2, R.gold, null);
      px(70, 96 + bob, R.gold[8]);
      // Wide scalloped capelet with crimson edging
      poly([[41, 74 + bob], [102, 74 + bob], [109, 92 + bob], [72, 101 + bob], [35, 92 + bob]], R.robe, texWool, 0.2,
        (x, y, u, v) => 0.88 - u * 0.30 - v * 0.22);
      seg(37, 90 + bob, 72, 99 + bob, R.red[5], 3);
      seg(72, 99 + bob, 107, 90 + bob, R.red[4], 3);
      seg(37, 88 + bob, 72, 97 + bob, R.gold[6], 1);
      seg(72, 97 + bob, 107, 88 + bob, R.gold[6], 1);
      // Gold brooch clasp
      ell(72, 82 + bob, 6.4, 6.0, R.gold, null);
      ell(72, 82 + bob, 3.0, 2.8, R.crys[5], null);
      px(70, 80 + bob, R.gold[8]);
    });

    // 4. Rounded mage hood, auburn bob bangs & sweet gentle face
    stampPart(blink ? "hoodB" : "hoodO", bob, () => {
      poly([
        [32, 48], [34, 29], [46, 17], [70, 14],
        [94, 21], [106, 39], [103, 72], [72, 80],
        [36, 73]
      ], R.robe, texWool, 0.22, (x, y, u, v) => 0.90 - u * 0.34 - v * 0.28);
      // Crisp continuous crimson & gold embroidered hood rim
      ell(74, 51, 28.4, 27.2, R.red[3]);
      ell(74, 51, 26.8, 25.6, R.red[6]);
      ell(74, 51, 24.4, 23.2, R.gold[6]);
      // Interior shadow cavity + soft face
      ell(74, 51, 23.0, 22.0, R.robe[0], null);
      ell(74, 53, 20.6, 19.6, R.skin, null, 0.14);
      // Warm auburn bob bangs framing face
      poly([
        [52, 51], [53, 35], [64, 28], [82, 28],
        [93, 37], [96, 53], [90, 42], [83, 38],
        [74, 43], [66, 37], [59, 43]
      ], R.hair, null, 0.2);
      seg(62, 32, 82, 32, R.hair[7], 2);
      seg(57, 39, 55, 54, R.hair[2], 2);
      seg(90, 39, 92, 54, R.hair[2], 2);
      // Rosy cheeks & gentle emerald eyes
      ell(60, 59, 4.4, 2.4, C.blush);
      ell(89, 59, 4.4, 2.4, C.blush);
      const ey = 51;
      for (const ex of [64, 84]) {
        if (blink) {
          seg(ex - 5, ey + 1, ex + 5, ey + 1, C.eyeD, 2);
          seg(ex - 4, ey + 2, ex + 4, ey + 2, R.hair[1], 1);
        } else {
          ell(ex, ey, 5.2, 5.8, C.eyeW);
          ell(ex, ey + 1, 3.8, 4.6, C.eyeG);
          ell(ex, ey + 2, 2.6, 2.4, C.eyeL);
          ell(ex, ey, 2.0, 2.6, C.eyeD);
          rect(ex - 3, ey - 3, 3, 3, C.eyeW);
          px(ex + 2, ey + 2, C.eyeW);
          seg(ex - 5, ey - 4, ex + 5, ey - 4, C.eyeD, 2);
        }
      }
      seg(71, 63, 77, 63, C.mouth, 2);
      px(70, 62, C.mouth); px(78, 62, C.mouth);
      px(74, 56, R.skin[1]);
    });

    // 5. Left bell sleeve resting warmly over heart
    stampPart("lSleeve", bob, () => {
      poly([[42, 79], [60, 81], [66, 98], [39, 102]], R.robe, texWool);
      seg(41, 98, 63, 95, R.red[5], 3);
      seg(41, 96, 63, 93, R.gold[6], 1);
      ell(64, 93, 5.6, 5.0, R.skin, null);
      px(62, 91, R.skin[7]);
    });

    // 6. Grained wooden staff topped with brass crescent cradle & glowing aqua crystal
    part(() => {
      const topX = 126 + sway * 0.45, topY = 48 + bob;
      const botX = 114 - sway * 0.2, botY = 141;
      cap(botX, botY, topX, topY, 4.4, 4.0, R.wood, texWood);
      seg(botX - 2, botY - 4, topX - 2, topY + 6, R.wood[7], 1);
      // Brass end cap & collars
      ell(botX, botY, 5.0, 4.0, R.gold, null);
      ell(topX - 1, topY + 8, 7.6, 3.8, R.gold, null);
      ell(topX - 1, topY + 1, 6.2, 3.2, R.gold, null);
      // Swept crescent cradle arms holding crystal
      cap(topX - 10, topY + 2, topX - 13, topY - 14, 3.6, 2.2, R.gold, null);
      cap(topX + 10, topY + 2, topX + 13, topY - 14, 3.6, 2.2, R.gold, null);
      // Faceted glowing crystal diamond hovering in cradle
      const cy = Math.round(31 + bob + Math.sin(ph * 2 + 0.5) * 2.2);
      const cx = Math.round(topX);
      const cr = glow > 0.6 ? [R.crys[3], R.crys[5], R.crys[7], R.crys[8]] : R.crys;
      poly([[cx, cy - 15], [cx + 12, cy], [cx, cy + 15], [cx - 12, cy]], cr, null, 0.14);
      // Internal crystal facet planes
      poly([[cx, cy - 14], [cx - 11, cy], [cx, cy - 1]], R.crys[7], null);
      poly([[cx, cy - 14], [cx + 11, cy], [cx, cy - 1]], glow > 0.5 ? R.crys[8] : R.crys[5], null);
      poly([[cx, cy + 14], [cx + 11, cy], [cx, cy - 1]], R.crys[2], null);
      seg(cx, cy - 14, cx, cy + 13, R.crys[8], 1);
      rect(cx - 5, cy - 5, 4, 4, R.crys[8]);
    });

    // Right bell sleeve gripping staff
    stampPart("rSleeve", bob, () => {
      poly([[94, 78], [116, 79], [122, 98], [95, 97]], R.robe, texWool);
      seg(114, 80, 119, 96, R.red[5], 3);
      seg(112, 81, 117, 96, R.gold[6], 1);
      ell(120, 88, 6.2, 5.6, R.skin, null);
      px(118, 86, R.skin[7]);
    });

    // 7. Rising soft healing light motes around crystal tip
    const motes = [
      { off: 0, dx: -22, col: C.healG, r: 4 },
      { off: 10, dx: 18, col: C.healY, r: 4 },
      { off: 20, dx: -6, col: C.healG, r: 3 },
      { off: 30, dx: 24, col: C.healW, r: 2 },
      { off: 16, dx: -32, col: C.healY, r: 3 }
    ];
    for (const m of motes) {
      const t = ((f + m.off) % 36) / 36;
      const mx = 126 + m.dx + Math.sin(t * Math.PI * 2 + m.off) * 5.2;
      const my = 46 - t * 34;
      const rad = t < 0.2 ? 2 : t < 0.65 ? m.r : t < 0.88 ? 2 : 0;
      if (rad > 0) mote(mx, my, rad, m.col);
    }
    if (glow > 0.72) mote(126 + sway * 0.45, 16 + bob, 2, C.healW);
  }

  function flush() {
    out.fill(0);
    if (sx1 >= sx0) {
      const y0 = Math.max(1, sy0 - 1), y1 = Math.min(N - 2, sy1 + 1);
      const x0 = Math.max(1, sx0 - 1), x1 = Math.min(N - 2, sx1 + 1);
      for (let y = y0; y <= y1; y++) {
        const row = y * N;
        for (let x = x0; x <= x1; x++) {
          const i = row + x;
          if (main[i]) { out[i] = main[i]; continue; }
          const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
          if (n) out[i] = selInk(n);
        }
      }
    }
    for (let k = 0; k < fxDirty.length; k++) {
      const i = fxDirty[k];
      out[i] = fx[i];
      fx[i] = 0;
    }
    fxDirty.length = 0;
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    sx0 = N; sy0 = N; sx1 = -1; sy1 = -1;
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_white_mage_hi;
},
function(){
const char_thief_rogue_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.25));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((12 + (c & 255) * 0.14) | 0, (12 + ((c >> 8) & 255) * 0.14) | 0, (20 + ((c >> 16) & 255) * 0.18) | 0);
  }

  const R = {
    cl:   ramp(["#0c1e1a", "#173c30", "#27644b", "#40916c", "#6ec292"], 10),
    tn:   ramp(["#141628", "#262942", "#3e4262", "#62688e"], 8),
    lt:   ramp(["#2a1610", "#522c1b", "#7f472a", "#b06a3c", "#d8945e"], 9),
    skin: ramp(["#a86e5c", "#d09278", "#ebb598", "#ffd8be"], 7),
    gold: ramp(["#58300e", "#9a5c18", "#d49422", "#f9cf4c", "#fff5b2"], 9),
    bag:  ramp(["#462212", "#783f20", "#ab6232", "#d88e50"], 8),
    bld:  ramp(["#2f3950", "#5d6e8c", "#96a8c6", "#d2def0", "#ffffff"], 9)
  };
  const C = {
    eyeA: hex("#ffcf40"), eyeW: hex("#fffbe0"), maskD: hex("#171928"), maskL: hex("#323650"),
    cavity: hex("#0e0c18")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const NT = new Float32Array(4096);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    NT[(y << 6) | x] = (((Math.imul(h ^ (h >>> 13), 1274126177) ^ (h >>> 16)) >>> 0) / 4294967296) - 0.5;
  }
  function texCloth(x, y) { return (((x + y) & 1) ? 0.024 : -0.024) + NT[(((y >> 1) & 63) << 6) | ((x >> 1) & 63)] * 0.11; }
  function texLeath(x, y) { const v = NT[((y & 63) << 6) | (x & 63)]; return v * 0.12 + (v > 0.44 ? 0.05 : 0); }

  function ell(cx, cy, rx, ry, r, texFn, d = 0.24) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.22) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.66;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22, customLight) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = customLight ? customLight(x, y, (x - x0) / w, (y - y0) / h) : (0.98 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52));
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - N * 2 - 1] || layer[i - N - 2])) main[i] = mix(main[i], 0xff180c18, 0.30);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }
  function glint(x, y, rad, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 9 || y < 9 || x > N - 10 || y > N - 10 || rad <= 0) return;
    fx[y * N + x] = C.eyeW;
    for (let k = 1; k <= rad; k++) {
      const cc = k === rad ? col : C.eyeW;
      fx[y * N + x - k] = cc; fx[y * N + x + k] = cc;
      fx[(y - k) * N + x] = cc; fx[(y + k) * N + x] = cc;
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bounce = Math.abs(Math.sin(ph * 2));
    const bob = Math.round(-bounce * 5.2);
    const wave = Math.sin(ph * 2 - 0.8) * 7.2;
    const spinT = f >= 14 && f <= 30 ? (f - 14) / 16 : 0;
    const dagAng = -0.78 + spinT * Math.PI * 2 + Math.sin(ph) * 0.14;
    const pouchSw = Math.sin(ph * 2 - 0.6) * 5.0;

    // 1. Dynamic billowing emerald split rogue cloak
    part(() => {
      poly([
        [66, 66 + bob], [38 + wave * 0.85, 81 + bob], [26 + wave * 0.9, 113 + Math.round(bob * 0.4)],
        [41 + wave * 0.75, 125 + Math.round(bob * 0.3)], [48 + wave * 0.5, 108 + bob],
        [54 + wave * 0.45, 130], [79, 118 + bob], [94, 78 + bob]
      ], R.cl, texCloth, 0.24, (x, y, u, v) => {
        const fold = Math.sin((x - 28 + y * 0.32) * 0.22 - Math.sin(ph * 2) * 0.7);
        return 0.54 - v * 0.28 + fold * 0.20;
      });
      seg(60, 74 + bob, 37 + wave * 0.7, 112, R.cl[0], 2);
      seg(51, 73 + bob, 30 + wave * 0.8, 110, R.cl[8], 1);
    });

    // 2. Nimble crouched legs & cuffed leather boots
    part(() => {
      cap(72, 108 + bob, 58, 131, 8.6, 6.8, R.tn, texCloth);
      cap(98, 108 + bob, 112, 131, 8.6, 6.8, R.tn, texCloth);
      // Cuffed rogue boots
      poly([[47, 122], [68, 122], [66, 137], [48, 137]], R.lt, texLeath);
      poly([[44, 120], [70, 120], [68, 128], [46, 128]], R.lt, texLeath);
      seg(47, 121, 68, 121, R.lt[8], 1);
      ell(54, 138, 13.0, 6.8, R.lt, texLeath);
      poly([[42, 139], [66, 139], [64, 143], [44, 143]], R.lt[0]);
      // Right boot
      poly([[102, 122], [123, 122], [122, 137], [103, 137]], R.lt, texLeath);
      poly([[100, 120], [126, 120], [124, 128], [102, 128]], R.lt, texLeath);
      seg(102, 121, 123, 121, R.lt[7], 1);
      ell(115, 138, 13.0, 6.8, R.lt, texLeath);
      poly([[103, 139], [127, 139], [125, 143], [105, 143]], R.lt[0]);
    });

    // 3. Dark slate linen tunic, leather bandolier & belt
    part(() => {
      poly([[63, 74 + bob], [106, 74 + bob], [110, 112 + bob], [59, 112 + bob]], R.tn, texCloth);
      // Diagonal leather strap & buckle
      seg(65, 76 + bob, 105, 102 + bob, R.lt[0], 7);
      seg(67, 75 + bob, 107, 101 + bob, R.lt[4], 4);
      seg(68, 75 + bob, 94, 92 + bob, R.lt[7], 1);
      ell(82, 87 + bob, 3.8, 3.8, R.gold, null);
      // Belt + brass buckle
      poly([[59, 100 + bob], [110, 100 + bob], [110, 109 + bob], [59, 109 + bob]], R.lt, texLeath);
      seg(61, 101 + bob, 108, 101 + bob, R.lt[7], 1);
      rect(81, 99 + bob, 12, 10, R.gold[3]);
      rect(83, 101 + bob, 8, 6, R.gold[7]);
      rect(85, 103 + bob, 4, 2, R.lt[0]);
      // Layered emerald scarf cowl wrap
      poly([[52, 66 + bob], [112, 66 + bob], [117, 81 + bob], [86, 89 + bob], [50, 79 + bob]], R.cl, texCloth);
      seg(56, 70 + bob, 109, 70 + bob, R.cl[8], 2);
      seg(54, 78 + bob, 85, 86 + bob, R.cl[0], 2);
    });

    // 4. Left arm & plump swinging gold coin pouch
    part(() => {
      cap(63, 79 + bob, 53, 98 + bob, 6.2, 5.4, R.tn, texCloth);
      ell(51, 99 + bob, 6.2, 5.8, R.skin, null);
      const px0 = 51 + pouchSw, py0 = 114 + bob;
      ell(px0, py0, 11.2, 10.6, R.bag, texLeath);
      poly([[px0 - 6, py0 - 9], [px0 + 6, py0 - 9], [px0 + 9, py0 - 15], [px0 - 9, py0 - 15]], R.bag, texLeath);
      rect(px0 - 7, py0 - 10, 14, 4, R.gold[6]);
      seg(px0 - 6, py0 - 10, px0 + 6, py0 - 10, R.gold[8], 1);
      // Peeking gold coins!
      ell(px0 - 3, py0 - 15, 3.0, 2.2, R.gold, null);
      ell(px0 + 3, py0 - 16, 3.2, 2.4, R.gold, null);
      px(px0 + 2, py0 - 17, R.gold[8]);
      // Leather pouch stitch detail
      seg(px0 - 6, py0 - 1, px0 - 3, py0 + 6, R.bag[0], 1);
      seg(px0 + 4, py0 - 2, px0 + 5, py0 + 5, R.bag[7], 1);
    });

    // 5. Pointed emerald hood, shadow cavity, bandana mask & sly glowing amber eyes
    part(() => {
      poly([
        [33, 44 + bob], [45, 29 + bob], [66, 17 + bob], [94, 17 + bob],
        [116, 33 + bob], [118, 56 + bob], [107, 73 + bob], [65, 73 + bob],
        [56, 54 + bob], [43, 49 + bob]
      ], R.cl, texCloth, 0.24, (x, y, u, v) => 0.88 - u * 0.30 - v * 0.34);
      seg(44, 32 + bob, 78, 19 + bob, R.cl[8], 2);
      seg(82, 20 + bob, 110, 32 + bob, R.cl[8], 2);
      // Deep atmospheric hood cavity
      ell(88, 51 + bob, 22.4, 19.6, C.cavity);
      // Upper face sliver & lower woven bandana mask
      ell(88, 48 + bob, 18.0, 12.6, R.skin, null);
      poly([[68, 52 + bob], [108, 52 + bob], [107, 67 + bob], [88, 72 + bob], [69, 65 + bob]], C.maskD);
      seg(71, 55 + bob, 105, 55 + bob, C.maskL, 2);
      seg(74, 60 + bob, 101, 62 + bob, C.maskL, 2);
      seg(77, 65 + bob, 96, 66 + bob, C.maskL, 1);
      // Heavy shadow overhanging brow
      poly([[64, 33 + bob], [112, 33 + bob], [110, 47 + bob], [66, 47 + bob]], R.cl[0]);
      // Sly angled glowing amber eyes peeking under hood
      const blink = f >= 40 && f <= 42;
      if (!blink) {
        poly([[73, 45 + bob], [84, 48 + bob], [82, 51 + bob], [74, 50 + bob]], C.eyeA);
        rect(77, 47 + bob, 3, 2, C.eyeW);
        poly([[92, 48 + bob], [103, 45 + bob], [102, 50 + bob], [94, 51 + bob]], C.eyeA);
        rect(96, 47 + bob, 3, 2, C.eyeW);
      } else {
        seg(74, 49 + bob, 84, 49 + bob, C.eyeA, 2);
        seg(92, 49 + bob, 102, 49 + bob, C.eyeA, 2);
      }
      seg(114, 38 + bob, 116, 54 + bob, R.cl[5], 2);
    });

    // 6. Front nimble arm & flourishing curved steel dagger
    part(() => {
      const hx = 120, hy = Math.round(86 + bob - Math.sin(spinT * Math.PI) * 7.5);
      cap(106, 78 + bob, hx, hy, 6.4, 5.4, R.tn, texCloth);
      cap(111, 80 + bob, hx - 3, hy - 1, 6.0, 5.8, R.lt, texLeath);
      ell(hx, hy, 6.4, 6.0, R.skin, null);
      px(hx - 2, hy - 2, R.skin[6]);

      const dx = Math.cos(dagAng), dy = Math.sin(dagAng);
      const pv = -dy, qv = dx;
      // Pommel + wrapped grip + guard
      ell(hx - dx * 12, hy - dy * 12, 4.2, 4.2, R.gold, null);
      cap(hx - dx * 10, hy - dy * 10, hx + dx * 7, hy + dy * 7, 3.2, 3.0, R.lt, texLeath);
      cap(hx + dx * 8 - pv * 8.5, hy + dy * 8 - qv * 8.5, hx + dx * 8 + pv * 8.5, hy + dy * 8 + qv * 8.5, 2.8, 2.8, R.gold, null);
      // Tapered curved gleaming steel dagger blade
      const b0x = hx + dx * 10, b0y = hy + dy * 10;
      const midX = hx + dx * 22 + pv * 2.2, midY = hy + dy * 22 + qv * 2.2;
      const tipX = hx + dx * 32 - pv * 1.8, tipY = hy + dy * 32 - qv * 1.8;
      poly([
        [b0x - pv * 5.0, b0y - qv * 5.0],
        [b0x + pv * 5.0, b0y + qv * 5.0],
        [midX + pv * 3.0, midY + qv * 3.0],
        [tipX, tipY],
        [midX - pv * 4.5, midY - qv * 4.5]
      ], R.bld, null, 0.16);
      seg(b0x + pv * 1.2, b0y + qv * 1.2, tipX, tipY, R.bld[8], 2);
      if (spinT > 0.1 && spinT < 0.9) {
        glint(tipX, tipY, f % 4 < 2 ? 6 : 4, R.gold[7]);
      }
    });

    // Subtle coin glint
    const gt = (f + 8) % 48;
    if (gt < 8) glint(51 + pouchSw + 5, 104 + bob, [0, 2, 4, 5, 4, 2, 1, 0][gt], R.gold[7]);
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_thief_rogue_hi;
},
function(){
const char_martial_monk_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((18 + (c & 255) * 0.16) | 0, (10 + ((c >> 8) & 255) * 0.14) | 0, (22 + ((c >> 16) & 255) * 0.18) | 0);
  }

  const R = {
    gi:   ramp(["#69748e", "#9aa4be", "#cad2e2", "#e9edf5", "#ffffff"], 10),
    blk:  ramp(["#12131e", "#262a40", "#424866", "#6a7294"], 8),
    red:  ramp(["#540f1e", "#8f182c", "#c62836", "#ef4e4c", "#ff9282"], 9),
    skin: ramp(["#9c5640", "#c97a5b", "#e8a882", "#ffd2b4", "#ffeadc"], 9),
    hair: ramp(["#15101a", "#2b1f2a", "#4a3844", "#745c68"], 8)
  };
  const C = {
    blush: hex("#df766e"), eyeD: hex("#1a101c"), eyeW: hex("#ffffff"),
    mouth: hex("#862030"), tooth: hex("#fffcf6"),
    ki: hex("#ffe696"), kiW: hex("#ffffff"), kiO: hex("#df8824")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texGi(x, y) {
    return ((x % 3 === 0) !== (y % 3 === 0) ? -0.028 : 0.02) + (noise(x * 0.16, y * 0.16) - 0.5) * 0.07;
  }
  function ell(cx, cy, rx, ry, r, texFn, d = 0.24) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.44 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.22) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.66;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22, customLight) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = customLight ? customLight(x, y, (x - x0) / w, (y - y0) / h) : (0.98 - ((x - x0) / w * 0.42 + (y - y0) / h * 0.56));
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - N * 2 - 1] || layer[i - N - 2])) main[i] = mix(main[i], 0xff22101c, 0.28);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const dip = Math.sin(ph * 2);
    const bob = Math.round(dip * 4.5);
    const kiai = dip > 0.50;
    const punch = kiai ? 6 : Math.round(Math.max(0, dip) * 4);

    // 1. Streaming twin crimson hachimaki headband tails whipping in the wind
    part(() => {
      for (const [yo, len, phase] of [[0, 42, 0], [8, 32, 0.85]]) {
        const pts = [];
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          pts.push([60 - t * len, 36 + bob + yo + Math.sin(ph * 3 - t * 3.8 + phase) * (3.2 + t * 6.5)]);
        }
        for (let i = 10; i >= 0; i--) {
          const t = i / 10;
          pts.push([60 - t * len, 36 + bob + yo + 7.2 - t * 1.4 + Math.sin(ph * 3 - t * 3.8 + phase) * (3.2 + t * 6.5)]);
        }
        poly(pts, R.red, null);
        seg(58, 38 + bob + yo, 60 - len * 0.8, 38 + bob + yo + Math.sin(ph * 3 - 2.8 + phase) * 6.5, R.red[8], 1);
      }
    });

    // 2. Wide sturdy fighting stance gi trousers & martial cloth slippers
    part(() => {
      cap(70, 108 + bob, 50, 134, 11.4, 9.2, R.gi, texGi);
      cap(102, 108 + bob, 121, 134, 11.4, 9.2, R.gi, texGi);
      // Fold creases at knees
      seg(55, 122 + bob * 0.5, 65, 114 + bob, R.gi[0], 2);
      seg(114, 121 + bob * 0.5, 104, 114 + bob, R.gi[0], 2);
      // Ankles wrapped white + black martial slippers
      rect(43, 131, 14, 5, R.gi[8]);
      rect(114, 131, 14, 5, R.gi[8]);
      ell(47, 139, 13.0, 6.8, R.blk, null);
      ell(124, 139, 13.0, 6.8, R.blk, null);
      seg(40, 136, 52, 136, R.gi[8], 2);
      seg(117, 136, 129, 136, R.gi[8], 2);
    });

    // 3. Textured white cotton gi jacket & thick fluttering black belt
    part(() => {
      poly([[58, 72 + bob], [114, 72 + bob], [120, 115 + bob], [52, 115 + bob]], R.gi, texGi, 0.22,
        (x, y, u, v) => 0.88 - u * 0.34 - v * 0.24 + Math.sin((x - 86) * 0.2) * 0.08);
      // Athletic tan V-chest inside overlapped lapels
      poly([[75, 72 + bob], [97, 72 + bob], [86, 98 + bob]], R.skin, null);
      seg(86, 79 + bob, 86, 91 + bob, R.skin[1], 1);
      // Crisp crossed gi collar lapels
      seg(74, 72 + bob, 88, 99 + bob, R.gi[0], 4);
      seg(72, 72 + bob, 86, 99 + bob, R.gi[9], 2);
      seg(98, 72 + bob, 83, 99 + bob, R.gi[0], 4);
      seg(100, 72 + bob, 85, 99 + bob, R.gi[8], 2);
      // Thick black woven belt + knot + fluttering ends
      poly([[55, 98 + bob], [117, 98 + bob], [117, 108 + bob], [55, 108 + bob]], R.blk, null);
      seg(57, 100 + bob, 115, 100 + bob, R.blk[6], 1);
      const bsw = Math.sin(ph * 2 - 0.5) * 5.0;
      poly([[81, 103 + bob], [91, 103 + bob], [84 + bsw, 128 + bob * 0.4], [74 + bsw, 125 + bob * 0.4]], R.blk, null);
      poly([[85, 103 + bob], [95, 103 + bob], [104 + bsw, 125 + bob * 0.4], [94 + bsw, 128 + bob * 0.4]], R.blk, null);
      ell(86, 103 + bob, 6.8, 5.8, R.blk, null);
      px(84, 101 + bob, R.blk[6]);
    });

    // 4. Rear raised guard fist with crisp cloth wrap
    part(() => {
      cap(63, 78 + bob, 47, 86 + bob, 10.2, 8.2, R.gi, texGi);
      ell(45, 81 + bob, 9.8, 9.2, R.skin, null);
      poly([[37, 83 + bob], [52, 83 + bob], [50, 91 + bob], [39, 91 + bob]], R.gi, texGi);
      seg(39, 77 + bob, 41, 82 + bob, R.skin[1], 1);
      seg(45, 76 + bob, 46, 82 + bob, R.skin[1], 1);
      px(42, 76 + bob, R.skin[8]);
    });

    // 5. Head, fierce eyes, spiky dark hair, crimson hachimaki & kiai expression
    part(() => {
      ell(86, 48 + bob, 23.6, 21.8, R.skin, null, 0.14);
      // Warm jaw bounce shadow & blush
      ell(68, 56 + bob, 4.6, 2.6, C.blush);
      ell(104, 56 + bob, 4.6, 2.6, C.blush);
      // Ears
      ell(62, 50 + bob, 4.2, 6.2, R.skin, null);
      ell(110, 50 + bob, 4.2, 6.2, R.skin, null);
      // Fierce determined eyes & thick angled eyebrows
      for (const ex of [75, 97]) {
        ell(ex, 48 + bob, 5.6, 4.8, C.eyeW);
        ell(ex + (ex < 86 ? 1 : -1), 48 + bob, 3.4, 3.8, C.eyeD);
        rect(ex - 1, 46 + bob, 2, 2, C.eyeW);
      }
      seg(67, 40 + bob, 82, 44 + bob, R.hair[0], 3);
      seg(90, 44 + bob, 105, 40 + bob, R.hair[0], 3);
      px(86, 52 + bob, R.skin[1]);
      // Kiai shout mouth or determined toothy grin
      if (kiai) {
        ell(86, 61 + bob, 7.6, 5.4, C.mouth);
        rect(80, 57 + bob, 12, 2, C.tooth);
      } else {
        seg(80, 60 + bob, 92, 60 + bob, C.mouth, 2);
        seg(81, 59 + bob, 91, 59 + bob, C.tooth, 2);
      }
      // Wild spiky martial-artist hair
      poly([
        [57, 46 + bob], [51, 30 + bob], [63, 30 + bob], [60, 16 + bob],
        [74, 23 + bob], [82, 11 + bob], [93, 22 + bob], [107, 14 + bob],
        [111, 26 + bob], [123, 26 + bob], [115, 40 + bob], [116, 50 + bob],
        [109, 39 + bob], [64, 39 + bob]
      ], R.hair, null, 0.2);
      seg(70, 22 + bob, 86, 17 + bob, R.hair[7], 2);
      seg(94, 22 + bob, 106, 19 + bob, R.hair[7], 2);
      // Bold crimson hachimaki headband
      poly([[60, 32 + bob], [113, 32 + bob], [113, 41 + bob], [60, 41 + bob]], R.red, null);
      seg(62, 33 + bob, 111, 33 + bob, R.red[8], 2);
      seg(62, 40 + bob, 111, 40 + bob, R.red[0], 1);
      seg(69, 36 + bob, 84, 36 + bob, R.red[7], 1);
    });

    // 6. Lead foreground punching arm & wrapped fist
    part(() => {
      cap(108, 79 + bob, 124 + punch, 82 + bob, 10.0, 7.6, R.gi, texGi);
      ell(129 + punch, 82 + bob, 11.2, 10.2, R.skin, null);
      // Crisp white linen hand wrap
      poly([[117 + punch, 74 + bob], [124 + punch, 74 + bob], [124 + punch, 90 + bob], [117 + punch, 90 + bob]], R.gi, texGi);
      // Sculpted knuckles
      seg(134 + punch, 77 + bob, 134 + punch, 87 + bob, R.skin[1], 2);
      px(128 + punch, 76 + bob, R.skin[8]);
      px(132 + punch, 75 + bob, R.skin[8]);
    });

    // 7. Crisp kiai wind-ki crescent arcs at peak punch
    if (kiai) {
      const kx = 148, ky = 82 + bob;
      for (let a = -12; a <= 12; a++) {
        const px0 = kx + Math.round(-Math.abs(a) * 0.42);
        const py0 = ky + a;
        if (px0 < N - 7 && px0 > 7 && py0 > 7 && py0 < N - 7) {
          fx[py0 * N + px0] = Math.abs(a) <= 6 ? C.kiW : C.ki;
          fx[py0 * N + px0 + 1] = C.ki;
          fx[py0 * N + px0 + 2] = C.kiO;
        }
      }
      fx[(ky - 16) * N + (kx - 7)] = C.kiW;
      fx[(ky + 16) * N + (kx - 7)] = C.kiW;
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_martial_monk_hi;
},
function(){
const char_ranger_scout_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((14 + (c & 255) * 0.15) | 0, (14 + ((c >> 8) & 255) * 0.15) | 0, (18 + ((c >> 16) & 255) * 0.16) | 0);
  }

  const R = {
    leaf: ramp(["#152c1a", "#265028", "#427b35", "#6aa847", "#a2d669"], 10),
    tn:   ramp(["#2e1e12", "#523620", "#7c5432", "#ab7a4c", "#d6a874"], 9),
    lt:   ramp(["#26150d", "#482817", "#6f4024", "#9c5f36", "#c68452"], 8),
    red:  ramp(["#5c1220", "#9e1f32", "#d83842", "#ff7666"], 8),
    gold: ramp(["#5c3410", "#9c6018", "#d89c28", "#ffe26a"], 8),
    skin: ramp(["#b87862", "#de9e84", "#f3be9e", "#ffe3ce"], 7),
    hair: ramp(["#341b10", "#61341d", "#945430", "#c67c4a"], 7),
    wood: ramp(["#321a0e", "#5a321a", "#88502a", "#bb7a42"], 8)
  };
  const C = {
    blush: hex("#ef908c"), fletch: hex("#f6efe4"), str: hex("#dce4ee"),
    eyeD: hex("#1d161f"), eyeG: hex("#2e6d3e"), eyeL: hex("#5db268"), eyeW: hex("#ffffff"),
    mouth: hex("#723828"), leafInk: hex("#192918")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  const NT = new Float32Array(4096);
  for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
    const h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    NT[(y << 6) | x] = (((Math.imul(h ^ (h >>> 13), 1274126177) ^ (h >>> 16)) >>> 0) / 4294967296) - 0.5;
  }
  function texWool(x, y) { return (((x + y) & 1) ? 0.025 : -0.025) + NT[(((y >> 1) & 63) << 6) | ((x >> 1) & 63)] * 0.11; }
  function texLeath(x, y) { return NT[((y & 63) << 6) | (x & 63)] * 0.11; }
  function ell(cx, cy, rx, ry, r, texFn, d = 0.22) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.2) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22, customLight) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = customLight ? customLight(x, y, (x - x0) / w, (y - y0) / h) : (0.98 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52));
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - N * 2 - 1] || layer[i - N - 2])) main[i] = mix(main[i], 0xff162014, 0.28);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.8);
    const look = Math.round(Math.sin(ph) * 4.4);
    const sway = Math.sin(ph * 2 - 0.5) * 6.0;

    // 1. Curved wooden shortbow + leather quiver with fletched arrows across back
    part(() => {
      seg(34, 52 + bob, 112, 119 + bob, C.str, 1);
      const bp = [[32, 56 + bob], [42, 41 + bob], [68, 59 + bob], [94, 83 + bob], [114, 105 + bob], [112, 119 + bob]];
      for (let i = 1; i < bp.length; i++) cap(bp[i - 1][0], bp[i - 1][1], bp[i][0], bp[i][1], 4.8, 4.4, R.wood, null);
      // Leather quiver on back
      cap(108, 86 + bob, 118, 48 + bob, 8.6, 9.6, R.lt, texLeath);
      seg(111, 56 + bob, 125, 58 + bob, R.gold[6], 2);
      // Arrow fletchings peeking out!
      for (const [ax, ay] of [[113, 39 + bob], [120, 36 + bob], [125, 43 + bob]]) {
        seg(ax - 2, ay + 12, ax, ay, R.wood[7], 2);
        poly([[ax - 3, ay - 5], [ax + 1, ay - 5], [ax + 2, ay + 2], [ax - 3, ay + 2]], C.fletch);
        seg(ax + 1, ay - 4, ax + 2, ay + 1, R.red[5], 1);
      }
    });

    // 2. Scalloped forest leaf cloak swaying behind
    part(() => {
      const w = sway;
      poly([
        [56, 77 + bob], [39 + w * 0.6, 100 + bob], [31 + w, 125],
        [48 + w * 0.7, 119], [56 + w * 0.85, 132], [73 + w * 0.55, 121],
        [86 + w * 0.45, 130], [103 + w * 0.55, 120], [110 + w * 0.6, 108 + bob],
        [102, 79 + bob]
      ], R.leaf, texWool, 0.24, (x, y, u, v) => {
        const fold = Math.sin((x - 36 + y * 0.2) * 0.22 - sway * 0.08);
        return 0.64 - v * 0.26 - u * 0.14 + fold * 0.16;
      });
      seg(58, 82 + bob, 44 + w * 0.6, 117, R.leaf[0], 2);
      seg(82, 82 + bob, 78 + w * 0.45, 117, R.leaf[0], 2);
    });

    // 3. Sturdy cuffed woodland leather boots & leggings
    part(() => {
      cap(70, 108 + bob, 66, 132, 7.6, 6.4, R.tn, texWool);
      cap(95, 108 + bob, 101, 132, 7.6, 6.4, R.tn, texWool);
      poly([[56, 122], [74, 122], [72, 138], [58, 138]], R.lt, texLeath);
      poly([[92, 122], [110, 122], [109, 138], [94, 138]], R.lt, texLeath);
      ell(63, 139, 11.8, 6.4, R.lt, texLeath);
      ell(103, 139, 11.8, 6.4, R.lt, texLeath);
      seg(57, 123, 73, 123, R.lt[7], 2);
      seg(93, 123, 109, 123, R.lt[7], 2);
    });

    // 4. Olive-tan tunic, quiver strap, belt & scalloped leaf mantle
    part(() => {
      poly([[60, 76 + bob], [105, 76 + bob], [109, 114 + bob], [56, 114 + bob]], R.tn, texWool);
      seg(64, 78 + bob, 101, 104 + bob, R.lt[0], 6);
      seg(65, 77 + bob, 102, 103 + bob, R.lt[4], 3);
      // Belt & buckle
      poly([[57, 102 + bob], [108, 102 + bob], [108, 110 + bob], [57, 110 + bob]], R.lt, texLeath);
      rect(77, 101 + bob, 10, 9, R.gold[3]);
      rect(79, 103 + bob, 6, 5, R.gold[7]);
      // Scalloped leaf shoulder mantle
      poly([
        [49, 73 + bob], [111, 73 + bob], [118, 91 + bob],
        [100, 88 + bob], [92, 97 + bob], [82, 88 + bob],
        [70, 97 + bob], [59, 88 + bob], [45, 91 + bob]
      ], R.leaf, texWool, 0.22);
      seg(55, 76 + bob, 108, 76 + bob, R.leaf[8], 2);
      ell(82, 80 + bob, 5.4, 4.8, R.gold, null);
      px(80, 78 + bob, R.gold[7]);
    });

    // 5. Alert arms & leather scouting gloves
    part(() => {
      cap(53, 81 + bob, 44, 102 + bob, 6.4, 5.4, R.tn, texWool);
      ell(43, 104 + bob, 6.2, 5.8, R.lt, texLeath);
      cap(107, 81 + bob, 117, 100 + bob, 6.4, 5.4, R.tn, texWool);
      ell(118, 102 + bob, 6.2, 5.8, R.lt, texLeath);
    });

    // 6. Head, shifting scouting eyes & feathered forest cap
    part(() => {
      ell(82, 54 + bob, 22.4, 20.6, R.skin, null, 0.14);
      // Wavy chestnut hair peeking beneath hat brim
      poly([[58, 55 + bob], [59, 41 + bob], [105, 41 + bob], [107, 56 + bob], [101, 47 + bob], [64, 47 + bob]], R.hair, null);
      ell(64, 60 + bob, 4.4, 2.5, C.blush);
      ell(100, 60 + bob, 4.4, 2.5, C.blush);
      // Watchful scouting eyes sliding L <-> R
      const blink = f === 24 || f === 25;
      const ex = Math.round(look * 0.65);
      for (const bx of [72, 92]) {
        if (blink) {
          seg(bx - 5, 53 + bob, bx + 5, 53 + bob, C.eyeD, 2);
        } else {
          ell(bx, 53 + bob, 5.4, 5.6, C.eyeW);
          ell(bx + ex, 53 + bob, 3.6, 4.4, C.eyeG);
          ell(bx + ex, 54 + bob, 2.4, 2.2, C.eyeL);
          ell(bx + ex, 53 + bob, 2.0, 2.6, C.eyeD);
          rect(bx + ex - 2, 50 + bob, 2, 2, C.eyeW);
          seg(bx - 5, 48 + bob, bx + 5, 48 + bob, C.eyeD, 2);
        }
      }
      seg(79 + Math.round(ex * 0.5), 65 + bob, 86 + Math.round(ex * 0.5), 65 + bob, C.mouth, 2);
      px(82 + Math.round(ex * 0.3), 58 + bob, R.skin[1]);

      // Iconic jaunty feathered ranger hat
      const hx = Math.round(look * 0.35);
      poly([
        [45 + hx, 44 + bob], [55 + hx, 25 + bob], [73 + hx, 16 + bob],
        [107 + hx, 23 + bob], [115 + hx, 36 + bob], [117 + hx, 43 + bob],
        [81 + hx, 49 + bob]
      ], R.leaf, texWool, 0.24, (x, y, u, v) => 0.90 - u * 0.34 - v * 0.28);
      // Folded hat brim & gold band
      poly([[45 + hx, 44 + bob], [81 + hx, 51 + bob], [117 + hx, 41 + bob], [112 + hx, 34 + bob], [81 + hx, 42 + bob], [53 + hx, 36 + bob]], R.leaf, texWool);
      seg(55 + hx, 41 + bob, 110 + hx, 39 + bob, R.gold[6], 2);
      // Vivid crimson feather swaying gently
      const fw = Math.sin(ph * 2 - 0.3) * 4.0;
      poly([
        [98 + hx, 33 + bob], [114 + hx + fw, 21 + bob],
        [130 + hx + fw * 1.2, 12 + bob], [119 + hx + fw, 26 + bob], [104 + hx, 36 + bob]
      ], R.red, null);
      seg(101 + hx, 34 + bob, 125 + hx + fw, 16 + bob, R.gold[7], 1);
    });

    // 7. Drifting breeze-carried forest leaf (stays cleanly in open space)
    const lt = f / 48;
    const lx = Math.round(138 - lt * 116);
    const ly = Math.round(28 + lt * 80 + Math.sin(lt * Math.PI * 4) * 7.0);
    if (lx > 12 && lx < N - 14 && ly > 12 && ly < N - 14) {
      let clear = true;
      for (let dy = -4; dy <= 5 && clear; dy++) for (let dx = -4; dx <= 5; dx++) {
        if (main[(ly + dy) * N + (lx + dx)]) { clear = false; break; }
      }
      if (clear) {
        const pts = [[-3, 1], [-1, -2], [3, -2], [4, 1], [1, 3], [-2, 3]];
        for (let dy = -3; dy <= 4; dy++) for (let dx = -4; dx <= 5; dx++) {
          const d = dx * dx * 0.45 + dy * dy;
          if (d <= 6.5) fx[(ly + dy) * N + (lx + dx)] = d <= 2.4 ? R.leaf[8] : d <= 4.4 ? R.leaf[6] : C.leafInk;
        }
        fx[ly * N + lx] = R.leaf[9];
        void pts;
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_ranger_scout_hi;
},
function(){
const char_alchemist_girl_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((18 + (c & 255) * 0.16) | 0, (10 + ((c >> 8) & 255) * 0.14) | 0, (22 + ((c >> 16) & 255) * 0.19) | 0);
  }

  const R = {
    hair: ramp(["#562212", "#8e3e1e", "#c8682c", "#f29d44", "#ffdb84"], 10),
    skin: ramp(["#bc7662", "#e0a088", "#f7c7ae", "#ffe4d4", "#fff4ea"], 8),
    sh:   ramp(["#7e7482", "#b4abb4", "#ddd5d8", "#f5f0ec", "#ffffff"], 8),
    ap:   ramp(["#2e1610", "#542a1a", "#824528", "#b4663a", "#da915e"], 9),
    br:   ramp(["#563010", "#985c1a", "#d29228", "#f8cc56", "#fff6b0"], 9),
    gl:   ramp(["#1a4f6c", "#3a8db0", "#76cce6", "#c6f9ff", "#ffffff"], 8),
    pot:  ramp(["#0f2d74", "#1b59bc", "#3694f4", "#7cd4ff", "#dafbff"], 9),
    sk:   ramp(["#221628", "#3d2948", "#624470", "#8d6a9c"], 8)
  };
  const C = {
    blush: hex("#f48c94"), redV: hex("#e4424e"), redH: hex("#ffa09c"),
    grnV: hex("#3cc068"), grnH: hex("#a8ffb8"), cork: hex("#b87b48"), corkH: hex("#e6b682"),
    eyeD: hex("#221422"), eyeB: hex("#2458b8"), eyeL: hex("#66b4ff"), eyeW: hex("#ffffff"),
    mouth: hex("#b03c52"), vapO: hex("#1d5e82")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texCloth(x, y) { return (((x + y) & 1) ? 0.022 : -0.022) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.08; }
  function texLeath(x, y) { return (noise(x * 0.44, y * 0.44) - 0.5) * 0.11 + (hash(x, y) > 0.94 ? 0.05 : 0); }

  function ell(cx, cy, rx, ry, r, texFn, d = 0.22) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.2) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22, customLight) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = customLight ? customLight(x, y, (x - x0) / w, (y - y0) / h) : (0.98 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52));
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - N * 2 - 1] || layer[i - N - 2])) main[i] = mix(main[i], 0xff22101c, 0.24);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 2.2);
    const tilt = Math.sin(ph * 2) * 2.8;

    // 1. Back fluffy ginger hair volume
    part(() => {
      ell(68, 56 + bob, 32.0, 27.6, R.hair, null, 0.22);
      ell(40, 68 + bob, 12.2, 13.8, R.hair, null);
      ell(96, 68 + bob, 12.2, 13.8, R.hair, null);
    });

    // 2. White knee-socks, leather cuffs & boots
    part(() => {
      cap(58, 114 + bob, 54, 133, 6.4, 5.4, R.sh, texCloth);
      cap(80, 114 + bob, 86, 133, 6.4, 5.4, R.sh, texCloth);
      poly([[44, 125], [63, 125], [61, 138], [46, 138]], R.ap, texLeath);
      poly([[76, 125], [95, 125], [93, 138], [78, 138]], R.ap, texLeath);
      ell(51, 139, 11.4, 6.6, R.ap, texLeath);
      ell(89, 139, 11.4, 6.6, R.ap, texLeath);
      seg(45, 126, 62, 126, R.ap[8], 2);
      seg(77, 126, 94, 126, R.ap[8], 2);
    });

    // 3. Pleated plum skirt, cream blouse & buckled leather alchemist apron
    part(() => {
      poly([[44, 102 + bob], [94, 102 + bob], [104, 128 + bob], [34, 128 + bob]], R.sk, texCloth, 0.22,
        (x, y, u, v) => 0.72 - v * 0.26 + Math.sin((x - 68) * 0.34) * 0.16);
      // Cream blouse bodice
      poly([[46, 78 + bob], [92, 78 + bob], [95, 106 + bob], [43, 106 + bob]], R.sh, texCloth);
      // Thick stitched leather apron
      poly([[53, 81 + bob], [85, 81 + bob], [92, 126 + bob], [46, 126 + bob]], R.ap, texLeath);
      seg(55, 79 + bob, 55, 93 + bob, R.ap[0], 4);
      seg(83, 79 + bob, 83, 93 + bob, R.ap[0], 4);
      ell(55, 85 + bob, 2.8, 2.8, R.br, null);
      ell(83, 85 + bob, 2.8, 2.8, R.br, null);
      // Waist belt & brass buckle
      poly([[47, 99 + bob], [91, 99 + bob], [91, 106 + bob], [47, 106 + bob]], R.ap[0]);
      rect(64, 98 + bob, 10, 8, R.br[3]);
      rect(66, 100 + bob, 6, 4, R.br[7]);
      // Front apron pocket holding red & green potion vials
      rect(53, 110 + bob, 32, 12, R.ap[0]);
      rect(55, 112 + bob, 28, 9, R.ap[2]);
      // Red vial
      rect(58, 102 + bob, 7, 10, C.redV);
      rect(59, 104 + bob, 2, 6, C.redH);
      rect(59, 99 + bob, 5, 3, C.cork);
      // Emerald vial
      rect(73, 102 + bob, 7, 10, C.grnV);
      rect(74, 104 + bob, 2, 6, C.grnH);
      rect(74, 99 + bob, 5, 3, C.cork);
      // Leather stitch rim
      seg(54, 120 + bob, 83, 120 + bob, R.ap[7], 1);
    });

    // 4. Left arm resting excitedly at hip
    part(() => {
      cap(48, 84 + bob, 34, 101 + bob, 6.8, 5.4, R.sh, texCloth);
      ell(33, 104 + bob, 6.2, 5.8, R.skin, null);
      px(31, 102 + bob, R.skin[7]);
    });

    // 5. Expressive face, layered ginger bangs & raised brass goggles
    part(() => {
      ell(68, 56 + bob, 24.4, 22.0, R.skin, null, 0.14);
      ell(49, 62 + bob, 4.8, 2.6, C.blush);
      ell(86, 62 + bob, 4.8, 2.6, C.blush);
      const blink = f >= 30 && f <= 32;
      for (const ex of [57, 79]) {
        if (blink) {
          seg(ex - 5, 55 + bob, ex + 5, 55 + bob, C.eyeD, 2);
        } else {
          ell(ex, 55 + bob, 5.4, 6.0, C.eyeW);
          ell(ex, 56 + bob, 4.0, 4.8, C.eyeB);
          ell(ex, 57 + bob, 2.8, 2.5, C.eyeL);
          ell(ex, 55 + bob, 2.2, 2.8, C.eyeD);
          rect(ex - 3, 52 + bob, 3, 3, C.eyeW);
          px(ex + 2, 58 + bob, C.eyeW);
          seg(ex - 5, 50 + bob, ex + 5, 50 + bob, C.eyeD, 2);
        }
      }
      // Curious open happy smile
      ell(68, 67 + bob, 4.6, 3.6, C.mouth);
      ell(68, 69 + bob, 3.2, 1.8, C.blush);
      px(68, 60 + bob, R.skin[1]);
      // Layered orange-copper bob hair & bangs
      poly([
        [37, 56 + bob], [38, 34 + bob], [52, 20 + bob], [73, 18 + bob],
        [93, 25 + bob], [98, 51 + bob], [94, 61 + bob], [89, 44 + bob],
        [80, 50 + bob], [73, 40 + bob], [64, 50 + bob], [56, 42 + bob],
        [47, 52 + bob], [42, 62 + bob]
      ], R.hair, null, 0.22);
      seg(51, 25 + bob, 80, 23 + bob, R.hair[9], 2);
      seg(45, 36 + bob, 43, 54 + bob, R.hair[1], 2);
      // Leather strap & brass forehead goggles with moving lens glint sweep
      rect(42, 34 + bob, 54, 5, R.ap[0]);
      for (const gx of [56, 80]) {
        ell(gx, 32 + bob, 11.2, 10.2, R.br, null);
        ell(gx, 32 + bob, 7.6, 6.8, R.gl, null);
        const gt = ((f + 4) % 48) / 11;
        if (gt < 1) {
          seg(gx - 5 + gt * 8, 27 + bob, gx - 2 + gt * 8, 36 + bob, R.gl[7], 2);
        } else {
          rect(gx - 4, 28 + bob, 3, 3, R.gl[7]);
        }
      }
      rect(64, 30 + bob, 8, 4, R.br[4]);
    });

    // 6. Raised right arm holding round glass flask with sloshing bubbling cobalt potion
    part(() => {
      const fx0 = 123, fy0 = Math.round(78 + bob + tilt * 0.55);
      // Cream puff sleeve & reaching hand
      cap(88, 84 + bob, 108, 88 + bob, 7.2, 5.8, R.sh, texCloth);
      ell(110, 84 + bob, 6.6, 6.2, R.skin, null);
      // Flask neck, rim & cork stopper
      rect(fx0 - 7, fy0 - 34, 14, 19, R.gl[5]);
      rect(fx0 - 5, fy0 - 34, 3, 18, R.gl[7]);
      rect(fx0 - 9, fy0 - 37, 18, 4, R.gl[4]);
      rect(fx0 - 5, fy0 - 44, 10, 8, C.cork);
      rect(fx0 - 5, fy0 - 44, 10, 2, C.corkH);
      // Round borosilicate glass bulb (clearer upper glass dome)
      ell(fx0, fy0 - 4, 21.6, 20.2, R.gl[4]);
      ell(fx0 - 2, fy0 - 6, 18.6, 17.0, R.gl[6]);
      ell(fx0 - 1, fy0 - 5, 16.4, 15.0, R.gl[7]);
      // Sloshing cobalt potion liquid inside lower bulb
      for (let y = fy0 - 18; y <= fy0 + 14; y++) {
        const slosh = Math.sin(ph * 3 + (y - fy0) * 0.12) * 2.4;
        for (let x = fx0 - 19; x <= fx0 + 19; x++) {
          const u = (x - fx0) / 18.6, v = (y - (fy0 - 4)) / 17.2;
          if (u * u + v * v > 0.96) continue;
          const surf = fy0 - 4 + Math.sin(ph * 2 + (x - fx0) * 0.16) * 2.4 + slosh * 0.25;
          if (y >= surf) {
            const depth = (y - surf) / 18.0;
            const col = y <= surf + 2.5 ? R.pot[8] : shade(R.pot, Math.max(0.05, Math.min(0.95, 0.85 - depth * 0.72 - u * 0.18)), x, y, 0.2);
            px(x, y, col);
          }
        }
      }
      // Rising glowing bubbles inside flask
      for (const [bx, off, rad] of [[-7, 0, 2.2], [5, 12, 2.6], [0, 24, 1.8], [-2, 36, 2.0]]) {
        const bt = ((f + off) % 24) / 24;
        const by = fy0 + 10 - bt * 20;
        const cx = fx0 + bx + Math.sin(bt * Math.PI * 2) * 2.2;
        if (bt < 0.86) ell(cx, by, rad, rad, bt > 0.55 ? R.pot[8] : R.gl[7], null);
      }
      // Crisp glass specular arc & bottom bounce rim
      seg(fx0 - 13, fy0 - 15, fx0 - 15, fy0 - 4, R.gl[7], 2);
      px(fx0 - 11, fy0 - 17, R.gl[7]);
      seg(fx0 + 8, fy0 - 14, fx0 + 11, fy0 - 11, R.gl[7], 2);
      seg(fx0 - 8, fy0 + 12, fx0 + 7, fy0 + 12, R.pot[7], 1);
    });

    // 7. Bubbling vapor sparkles popping above cork
    for (const [dx, off, col] of [[-9, 0, R.pot[6]], [9, 14, R.pot[8]], [0, 26, R.gl[7]]]) {
      const t = ((f + off) % 32) / 32;
      const sx = Math.round(123 + dx + Math.sin(t * Math.PI * 2) * 4.2);
      const sy = Math.round(30 + bob - t * 14.0);
      if (sy > 9 && sx > 10 && sx < N - 10 && t < 0.88) {
        const rad = t > 0.22 && t < 0.68 ? 3 : 1;
        for (let dy = -rad; dy <= rad; dy++) for (let dx0 = -rad; dx0 <= rad; dx0++) {
          const d = Math.abs(dx0) + Math.abs(dy);
          if (d <= rad + 1) {
            const i = (sy + dy) * N + (sx + dx0);
            if (d === rad + 1) { if (!fx[i] && !main[i]) fx[i] = C.vapO; }
            else fx[i] = d < Math.max(1, rad - 1) ? R.gl[7] : col;
          }
        }
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_alchemist_girl_hi;
},
function(){
const char_chef_cook_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((18 + (c & 255) * 0.16) | 0, (10 + ((c >> 8) & 255) * 0.14) | 0, (22 + ((c >> 16) & 255) * 0.18) | 0);
  }

  const R = {
    wh: ramp(["#707a96", "#a2acc6", "#d2d9e8", "#edf1f8", "#ffffff"], 10),
    rd: ramp(["#561020", "#921c2c", "#cc2c3a", "#f2524c", "#ff9688"], 9),
    pt: ramp(["#181928", "#30344c", "#4e5470", "#727898"], 8),
    sk: ramp(["#bc765e", "#e0a084", "#f7c6aa", "#ffe6d4"], 8),
    hr: ramp(["#2c1710", "#58301e", "#884e2e", "#bc7848"], 8),
    wd: ramp(["#3f1e0e", "#723c1e", "#a86232", "#d89250", "#f8cb86"], 9)
  };
  const C = {
    blush: hex("#f28c8c"), stW: hex("#ffffff"), stL: hex("#d4dcf0"), stO: hex("#7c8aa8"),
    gold: hex("#ffe466"), goldW: hex("#ffffff"), ink: hex("#261624"), btn: hex("#242434")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texCloth(x, y) { return (((x + y) & 1) ? 0.02 : -0.02) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.07; }
  function texWood(x, y) { return Math.sin(x * 0.3 + y * 0.1 + noise(x * 0.08, y * 0.08) * 3.0) * 0.1; }
  function ell(cx, cy, rx, ry, r, texFn, d = 0.22) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.2) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = 0.98 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52);
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - N * 2 - 1] || layer[i - N - 2])) main[i] = mix(main[i], 0xff22101c, 0.24);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * 3.8);
    const sway = Math.sin(ph * 2) * 2.8;
    const spatAng = -0.35 + Math.sin(ph * 2) * 0.42;

    // 1. Checkered chef trousers & sturdy clogs
    part(() => {
      for (const lx of [58, 84]) {
        const ly = Math.round(118 + bob * 0.35);
        for (let y = 0; y < 22; y++) for (let x = 0; x < 19; x++) {
          const chk = (((x / 5) | 0) + ((y / 5) | 0)) & 1;
          px(lx + x, ly + y, chk ? R.pt[4] : R.pt[1]);
        }
      }
      ell(62, 141, 12.6, 6.8, R.pt, null);
      ell(97, 141, 12.6, 6.8, R.pt, null);
      seg(54, 138, 69, 138, R.pt[6], 1);
      seg(89, 138, 104, 138, R.pt[6], 1);
    });

    // 2. Plump white double-breasted chef jacket & fluttering red neckerchief
    part(() => {
      ell(79, 103 + bob, 32.0, 23.0, R.wh, texCloth);
      // Lower apron panel
      poly([[50, 114 + bob], [108, 114 + bob], [106, 126 + bob], [52, 126 + bob]], R.wh[2], texCloth);
      seg(51, 114 + bob, 107, 114 + bob, R.wh[0], 2);
      // Double-breasted flap seam & buttons
      seg(80, 86 + bob, 80, 122 + bob, R.wh[1], 2);
      for (const by of [95, 105, 114]) {
        ell(68, by + bob, 2.4, 2.4, C.btn); px(67, by + bob - 1, R.wh[8]);
        ell(89, by + bob, 2.4, 2.4, C.btn); px(88, by + bob - 1, R.wh[8]);
      }
      // Vibrant red chef neckerchief + fluttering ends
      const sw = Math.sin(ph * 2 - 0.5) * 4.8;
      poly([[55, 80 + bob], [103, 80 + bob], [98, 92 + bob], [79, 96 + bob], [60, 92 + bob]], R.rd, texCloth);
      poly([[76, 89 + bob], [83, 89 + bob], [74 + sw, 107 + bob], [67 + sw, 104 + bob]], R.rd, texCloth);
      poly([[81, 89 + bob], [88, 89 + bob], [98 + sw, 104 + bob], [91 + sw, 107 + bob]], R.rd, texCloth);
      ell(80, 89 + bob, 6.2, 5.0, R.rd, null);
      px(78, 87 + bob, R.rd[8]);
    });

    // 3. Left arm cheering / resting on belly
    part(() => {
      cap(51, 92 + bob, 36, 107 + bob, 7.6, 6.4, R.wh, texCloth);
      ell(35, 109 + bob, 6.8, 6.4, R.sk, null);
      px(33, 107 + bob, R.sk[7]);
    });

    // 4. Right arm joyfully waving slotted wooden spatula
    part(() => {
      const hx = 117, hy = Math.round(94 + bob - Math.sin(ph * 2) * 7.2);
      cap(105, 92 + bob, hx, hy, 7.8, 6.6, R.wh, texCloth);
      ell(hx, hy, 7.0, 6.6, R.sk, null);
      const dx = Math.sin(spatAng + 0.35), dy = -Math.cos(spatAng + 0.35);
      const pv = -dy, qv = dx;
      // Handle
      cap(hx - dx * 7, hy - dy * 7, hx + dx * 25, hy + dy * 25, 4.0, 3.3, R.wd, texWood);
      // Wide wooden slotted spatula blade
      const cx = hx + dx * 30, cy = hy + dy * 30;
      poly([
        [cx - dx * 5 - pv * 10.5, cy - dy * 5 - qv * 10.5],
        [cx - dx * 5 + pv * 10.5, cy - dy * 5 + qv * 10.5],
        [cx + dx * 14 + pv * 12.2, cy + dy * 14 + qv * 12.2],
        [cx + dx * 16 - pv * 12.2, cy + dy * 16 - qv * 12.2]
      ], R.wd, texWood);
      // Drainage slots
      seg(cx + dx * 2 - pv * 4, cy + dy * 2 - qv * 4, cx + dx * 10 - pv * 4, cy + dy * 10 - qv * 4, R.wd[0], 2);
      seg(cx + dx * 2 + pv * 4, cy + dy * 2 + qv * 4, cx + dx * 10 + pv * 4, cy + dy * 10 + qv * 4, R.wd[0], 2);
      seg(cx - pv * 8, cy - qv * 8, cx + dx * 13 - pv * 9, cy + dy * 13 - qv * 9, R.wd[8], 1);
    });

    // 5. Jolly face, rosy cheeks, curled mustache & tall pleated chef toque hat
    part(() => {
      ell(79, 68 + bob, 24.0, 20.0, R.sk, null, 0.14);
      // Side brown hair tufts
      ell(56, 60 + bob, 5.8, 7.6, R.hr, null);
      ell(102, 60 + bob, 5.8, 7.6, R.hr, null);
      ell(60, 72 + bob, 5.2, 3.0, C.blush);
      ell(97, 72 + bob, 5.2, 3.0, C.blush);
      // Happy curved smiling eyes
      for (const ex of [68, 90]) {
        seg(ex - 5, 65 + bob, ex, 62 + bob, C.ink, 2);
        seg(ex, 62 + bob, ex + 5, 65 + bob, C.ink, 2);
      }
      // Big warm smile under curled mustache
      seg(74, 78 + bob, 84, 78 + bob, R.rd[4], 2);
      ell(72, 73 + bob, 9.2, 4.2, R.hr, null);
      ell(86, 73 + bob, 9.2, 4.2, R.hr, null);
      seg(65, 71 + bob, 72, 70 + bob, R.hr[7], 1);
      seg(86, 70 + bob, 93, 71 + bob, R.hr[7], 1);
      ell(79, 69 + bob, 3.4, 2.6, R.sk, null);

      // Tall pleated iconic white chef's toque hat
      const hx = sway * 0.9;
      poly([[55, 45 + bob], [103, 45 + bob], [103, 59 + bob], [55, 59 + bob]], R.wh, texCloth);
      seg(56, 46 + bob, 102, 46 + bob, R.wh[9], 2);
      seg(56, 58 + bob, 102, 58 + bob, R.wh[0], 2);
      for (const px0 of [65, 79, 93]) seg(px0, 47 + bob, px0, 56 + bob, R.wh[1], 2);
      // Big puffy 3-lobe cloud crown
      ell(56 + hx, 32 + bob, 17.8, 14.6, R.wh, texCloth);
      ell(102 + hx, 32 + bob, 17.8, 14.6, R.wh, texCloth);
      ell(79 + hx, 25 + bob, 22.8, 16.4, R.wh, texCloth);
      seg(63 + hx, 35 + bob, 65 + hx, 45 + bob, R.wh[1], 2);
      seg(79 + hx, 33 + bob, 79 + hx, 45 + bob, R.wh[1], 2);
      seg(95 + hx, 35 + bob, 93 + hx, 45 + bob, R.wh[1], 2);
      ell(72 + hx, 18 + bob, 9.6, 4.2, R.wh[9]);
    });

    // 6. Rising aromatic steam wisps & golden sparkle star above spatula
    for (const [sx0, seed] of [[122, 0], [137, 12]]) {
      for (let k = 0; k < 28; k += 1.4) {
        const phk = ((k - f * 1.1 + seed * 2) % 24 + 24) % 24;
        if (phk >= 14) continue;
        const sx = Math.round(sx0 + Math.sin(k * 0.25 - ph * 2 + seed) * 4.5);
        const sy = Math.round(52 - k);
        const r = Math.max(1, Math.round(2.4 * Math.sin(phk / 14 * Math.PI)));
        for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) {
          const d = dx * dx + dy * dy;
          if (sy + dy <= 8 || sx + dx >= N - 8) continue;
          const idx = (sy + dy) * N + (sx + dx);
          if (d <= r * r) fx[idx] = dy <= 0 ? C.stW : C.stL;
          else if (d <= (r + 1) * (r + 1) && !fx[idx] && !main[idx]) fx[idx] = C.stO;
        }
      }
    }
    const gt = (f + 6) % 36;
    if (gt < 10) {
      const rad = [0, 2, 4, 5, 5, 3, 2, 1, 0, 0][gt];
      const gx = 136, gy = 22;
      if (rad > 0) {
        fx[gy * N + gx] = C.goldW;
        for (let k = 1; k <= rad; k++) {
          const col = k === rad ? C.gold : C.goldW;
          fx[gy * N + gx - k] = col; fx[gy * N + gx + k] = col;
          fx[(gy - k) * N + gx] = col; fx[(gy + k) * N + gx] = col;
        }
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_chef_cook_hi;
},
function(){
const char_mail_carrier_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((18 + (c & 255) * 0.16) | 0, (10 + ((c >> 8) & 255) * 0.14) | 0, (24 + ((c >> 16) & 255) * 0.20) | 0);
  }

  const R = {
    rd:  ramp(["#54101e", "#941d2e", "#cf2f3e", "#f55650", "#ff9a8a"], 9),
    bl:  ramp(["#122048", "#203d7e", "#3464b8", "#5490e4", "#8ac2fa"], 9),
    lt:  ramp(["#2e1810", "#5a321c", "#8c522c", "#c07d44", "#ebb278"], 9),
    env: ramp(["#96a2be", "#c8d0e2", "#eaeff8", "#ffffff"], 7),
    sk:  ramp(["#bc7660", "#e0a084", "#f6c6a8", "#ffe4d2"], 8),
    hr:  ramp(["#2a1710", "#522e1c", "#824e30", "#b2764c"], 7),
    gd:  ramp(["#5e380e", "#a2681a", "#de9e2a", "#ffe064", "#fff9c8"], 8)
  };
  const C = {
    blush: hex("#f2928c"), eyeD: hex("#221622"), eyeW: hex("#ffffff"),
    mouth: hex("#a82c3a")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texCloth(x, y) { return (((x + y) & 1) ? 0.022 : -0.022) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07; }
  function texLeath(x, y) { return (noise(x * 0.44, y * 0.44) - 0.5) * 0.10 + (hash(x, y) > 0.94 ? 0.05 : 0); }
  function ell(cx, cy, rx, ry, r, texFn, d = 0.22) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.2) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = 0.98 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52);
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - N * 2 - 1] || layer[i - N - 2])) main[i] = mix(main[i], 0xff22101c, 0.25);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }
  function drawEnv(x, y, w, h) {
    rect(x, y, w, h, R.env[6]);
    rect(x, y + h - 4, w, 4, R.env[1]);
    seg(x, y, x + w * 0.5, y + h * 0.54, R.env[0], 1);
    seg(x + w - 1, y, x + w * 0.5, y + h * 0.54, R.env[0], 1);
    ell(x + w * 0.5, y + h * 0.54, 3.2, 2.8, R.rd[5], null);
    px(Math.round(x + w * 0.5 - 1), Math.round(y + h * 0.54 - 1), R.rd[8]);
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const stepL = Math.max(0, Math.sin(ph * 2)) * 7.2;
    const stepR = Math.max(0, -Math.sin(ph * 2)) * 7.2;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * -3.4);
    const armSw = Math.sin(ph * 2) * 5.8;
    const blink = f >= 34 && f <= 36;

    // 1. Marching legs & polished leather shoes
    part(() => {
      cap(68, 110 + bob, 61, 131 - stepL, 7.6, 6.6, R.bl, texCloth);
      ell(59, 139 - stepL, 11.8, 6.8, R.lt, texLeath);
      seg(51, 136 - stepL, 65, 136 - stepL, R.lt[8], 1);
      cap(92, 110 + bob, 99, 131 - stepR, 7.6, 6.6, R.bl, texCloth);
      ell(101, 139 - stepR, 11.8, 6.8, R.lt, texLeath);
      seg(93, 136 - stepR, 108, 136 - stepR, R.lt[8], 1);
    });

    // 2. Royal-blue postal uniform jacket, white shirt collar, red tie & buttons
    part(() => {
      poly([[56, 77 + bob], [103, 77 + bob], [106, 116 + bob], [53, 116 + bob]], R.bl, texCloth);
      // Shirt collar & crisp crimson necktie
      poly([[72, 77 + bob], [87, 77 + bob], [79.5, 90 + bob]], R.env[6]);
      poly([[77, 81 + bob], [82, 81 + bob], [81, 93 + bob], [78, 93 + bob]], R.rd[5]);
      // Brass buttons & sleeve pocket
      for (const by of [95, 104]) { ell(80, by + bob, 2.4, 2.4, R.gd, null); px(79, by + bob - 1, R.gd[7]); }
      rect(60, 88 + bob, 11, 2, R.rd[5]);
      // Leather belt & brass buckle
      poly([[55, 108 + bob], [104, 108 + bob], [104, 115 + bob], [55, 115 + bob]], R.lt, texLeath);
      rect(75, 107 + bob, 10, 8, R.gd[3]);
      rect(77, 109 + bob, 6, 4, R.gd[6]);
      // Crossbody leather strap
      seg(93, 79 + bob, 55, 106 + bob, R.lt[0], 7);
      seg(94, 78 + bob, 56, 105 + bob, R.lt[4], 4);
      seg(94, 78 + bob, 62, 100 + bob, R.lt[7], 1);
    });

    // 3. Chunky crossbody leather mail satchel with peeking wax-sealed letters
    part(() => {
      const sy = Math.round(bob + Math.sin(ph * 2 - 0.8) * 2.6);
      // Letters sticking out
      drawEnv(32, 86 + sy, 26, 17);
      rect(39, 80 + sy, 20, 12, R.env[4]);
      px(52, 86 + sy, R.rd[5]);
      // Leather bag body & rounded flap
      poly([[27, 98 + sy], [65, 98 + sy], [62, 128 + sy], [30, 128 + sy]], R.lt, texLeath);
      poly([[26, 98 + sy], [66, 98 + sy], [61, 113 + sy], [31, 113 + sy]], [R.lt[3], R.lt[5], R.lt[7]], texLeath);
      seg(29, 101 + sy, 63, 101 + sy, R.lt[8], 1);
      // Brass clasp buckle
      rect(42, 109 + sy, 8, 10, R.gd[3]);
      rect(44, 111 + sy, 4, 6, R.gd[6]);
      rect(45, 113 + sy, 2, 2, R.lt[0]);
    });

    // 4. Head, kind eyes, rosy cheeks & iconic bright red postal visor cap
    part(() => {
      ell(80, 54 + bob, 23.8, 21.4, R.sk, null, 0.14);
      ell(56, 50 + bob, 6.4, 9.2, R.hr, null);
      ell(104, 50 + bob, 6.4, 9.2, R.hr, null);
      ell(62, 60 + bob, 4.8, 2.6, C.blush);
      ell(97, 60 + bob, 4.8, 2.6, C.blush);
      for (const ex of [69, 90]) {
        if (blink) {
          seg(ex - 4, 53 + bob, ex + 4, 53 + bob, C.eyeD, 2);
        } else {
          ell(ex, 53 + bob, 4.2, 5.2, C.eyeD);
          rect(ex - 2, 49 + bob, 2, 3, C.eyeW);
          px(ex + 1, 55 + bob, C.eyeW);
        }
      }
      seg(74, 65 + bob, 84, 65 + bob, C.mouth, 2);
      px(85, 64 + bob, C.mouth);
      px(80, 58 + bob, R.sk[1]);

      // Bright red postal cap & forward glossy visor
      const cy = Math.round(bob + Math.sin(ph * 2) * 0.9);
      poly([
        [52, 43 + cy], [56, 25 + cy], [74, 17 + cy], [99, 22 + cy], [108, 39 + cy], [52, 43 + cy]
      ], R.rd, texCloth);
      poly([[58, 39 + cy], [116, 37 + cy], [112, 46 + cy], [60, 46 + cy]], R.rd, texCloth);
      seg(64, 41 + cy, 111, 39 + cy, R.rd[8], 2);
      // Crisp red/gold postal emblem badge on crown
      ell(86, 29 + cy, 8.6, 6.2, R.env[6]);
      ell(86, 29 + cy, 6.8, 4.6, R.gd[4]);
      rect(82, 26 + cy, 8, 2, R.rd[4]);
      rect(82, 29 + cy, 8, 2, R.rd[4]);
      rect(85, 29 + cy, 2, 4, R.rd[4]);
    });

    // 5. Right arm cheerily presenting a crisp white envelope
    part(() => {
      const hx = Math.round(118 + armSw * 0.8);
      const hy = Math.round(86 + bob - Math.abs(armSw) * 0.9);
      cap(101, 82 + bob, hx, hy, 6.8, 5.6, R.bl, texCloth);
      ell(hx, hy, 6.4, 5.8, R.sk, null);
      const ex = hx - 4, ey = hy - 18;
      drawEnv(ex, ey, 29, 19);
      const gt = (f + 12) % 48;
      if (gt < 10) {
        const sx = Math.round(ex + 26), sy = Math.round(ey);
        const rad = [0, 2, 4, 5, 5, 3, 2, 1, 0, 0][gt];
        if (rad > 0 && sx < N - 8 && sy > 8) {
          fx[sy * N + sx] = R.gd[7];
          for (let k = 1; k <= rad; k++) {
            const c = k === rad ? R.gd[5] : R.gd[7];
            fx[sy * N + sx - k] = c; fx[sy * N + sx + k] = c;
            fx[(sy - k) * N + sx] = c; fx[(sy + k) * N + sx] = c;
          }
        }
      }
    });
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_mail_carrier_hi;
},
function(){
const char_bus_driver_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((15 + (c & 255) * 0.14) | 0, (13 + ((c >> 8) & 255) * 0.14) | 0, (24 + ((c >> 16) & 255) * 0.20) | 0);
  }

  const R = {
    nv:  ramp(["#0f152e", "#1d2c58", "#304884", "#4d6db4", "#7da0de"], 10),
    sh:  ramp(["#6e8cb4", "#a4bedf", "#d5e4f6", "#f5f9ff"], 8),
    tie: ramp(["#540f1e", "#941d2e", "#d23a46", "#f26e6c"], 7),
    glv: ramp(["#7684a0", "#aeb9ce", "#dce4f0", "#ffffff"], 8),
    gd:  ramp(["#5c360e", "#a2681a", "#de9e2a", "#ffe064", "#fff9c8"], 9),
    wh:  ramp(["#141520", "#2d3246", "#505772", "#848ead", "#bcc6dd"], 9),
    sk:  ramp(["#bc7860", "#dfa084", "#f5c4a6", "#ffe4d0"], 8)
  };
  const C = {
    blush: hex("#e8928a"), hrD: hex("#261a20"), hrM: hex("#4d383e"),
    eyeD: hex("#1e1622"), eyeW: hex("#ffffff")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texWool(x, y) { return (((x + y) & 1) ? 0.022 : -0.022) + (noise(x * 0.18, y * 0.18) - 0.5) * 0.07; }
  function ell(cx, cy, rx, ry, r, texFn, d = 0.22) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.2) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = 0.98 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52);
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - N * 2 - 1] || layer[i - N - 2])) main[i] = mix(main[i], 0xff161224, 0.25);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const look = Math.round(Math.sin(ph) * 5.2);
    const steer = Math.sin(ph) * 0.44;
    const bob = Math.round(Math.sin(ph * 2) * 1.6);

    // 1. Steady legs & polished black dress shoes
    part(() => {
      cap(66, 115, 63, 134, 8.6, 7.2, R.nv, texWool);
      cap(98, 115, 101, 134, 8.6, 7.2, R.nv, texWool);
      ell(61, 141, 12.2, 6.6, R.wh, null);
      ell(103, 141, 12.2, 6.6, R.wh, null);
      seg(53, 138, 67, 138, R.wh[8], 2);
      seg(95, 138, 109, 138, R.wh[8], 2);
    });

    // 2. Crisp navy driver uniform jacket, dress shirt, tie & gold epaulettes
    part(() => {
      poly([[49, 77 + bob], [115, 77 + bob], [113, 122 + bob], [51, 122 + bob]], R.nv, texWool);
      // Gold shoulder epaulettes
      rect(49, 77 + bob, 14, 6, R.gd[4]); rect(51, 77 + bob, 10, 2, R.gd[8]);
      rect(101, 77 + bob, 14, 6, R.gd[4]); rect(103, 77 + bob, 10, 2, R.gd[8]);
      // Light blue shirt V & red striped necktie
      poly([[68, 77 + bob], [96, 77 + bob], [82, 103 + bob]], R.sh, texWool);
      poly([[77, 79 + bob], [87, 79 + bob], [85, 101 + bob], [79, 101 + bob]], R.tie, null);
      seg(79, 86 + bob, 85, 84 + bob, R.gd[6], 2);
      seg(79, 93 + bob, 85, 91 + bob, R.gd[6], 2);
      // Gold name badge & pocket trim
      rect(56, 91 + bob, 10, 7, R.gd[5]);
      px(58, 93 + bob, R.gd[8]);
      rect(94, 92 + bob, 12, 3, R.gd[6]);
      // Jacket lapels
      seg(67, 78 + bob, 81, 104 + bob, R.nv[0], 2);
      seg(97, 78 + bob, 83, 104 + bob, R.nv[0], 2);
    });

    // 3. Navy uniform arms gripping wheel
    part(() => {
      const gxL = 52 + Math.sin(steer) * 7, gyL = 101 + bob - Math.sin(steer) * 8;
      const gxR = 112 + Math.sin(steer) * 7, gyR = 101 + bob + Math.sin(steer) * 8;
      cap(52, 82 + bob, gxL, gyL, 7.8, 6.6, R.nv, texWool);
      cap(112, 82 + bob, gxR, gyR, 7.8, 6.6, R.nv, texWool);
    });

    // 4. Dependable head glancing L <-> R + peaked navy driver cap
    part(() => {
      const hx = 82;
      ell(hx, 54 + bob, 24.8, 22.0, R.sk, null, 0.14);
      ell(58, 52 + bob, 5.6, 8.2, C.hrM);
      ell(106, 52 + bob, 5.6, 8.2, C.hrM);
      const lx = look;
      ell(62 + Math.round(lx * 0.4), 59 + bob, 4.6, 2.5, C.blush);
      ell(101 + Math.round(lx * 0.4), 59 + bob, 4.6, 2.5, C.blush);
      for (const ex of [71 + lx, 92 + lx]) {
        ell(ex, 52 + bob, 4.2, 4.8, C.eyeD);
        rect(ex - 2, 49 + bob, 2, 2, C.eyeW);
      }
      seg(67 + lx, 46 + bob, 77 + lx, 46 + bob, C.hrD, 2);
      seg(87 + lx, 46 + bob, 97 + lx, 46 + bob, C.hrD, 2);
      seg(76 + lx, 65 + bob, 87 + lx, 65 + bob, R.tie[1], 2);
      px(88 + lx, 64 + bob, R.tie[1]);
      px(82 + lx, 57 + bob, R.sk[1]);

      // Iconic peaked navy cap with gold band & winged emblem
      const cx = Math.round(lx * 0.35);
      poly([
        [47 + cx, 35 + bob], [56 + cx, 21 + bob], [82 + cx, 16 + bob],
        [108 + cx, 21 + bob], [117 + cx, 35 + bob], [108 + cx, 45 + bob], [56 + cx, 45 + bob]
      ], R.nv, texWool);
      seg(58 + cx, 23 + bob, 105 + cx, 23 + bob, R.nv[9], 2);
      rect(56 + cx, 37 + bob, 52, 5, R.gd[4]);
      seg(58 + cx, 38 + bob, 92 + cx, 38 + bob, R.gd[8], 2);
      // Glossy black peaked visor
      poly([[54 + cx, 42 + bob], [110 + cx, 42 + bob], [103 + cx, 50 + bob], [61 + cx, 50 + bob]], R.wh, null);
      seg(63 + cx, 44 + bob, 98 + cx, 44 + bob, R.wh[8], 2);
      // Winged gold badge
      ell(82 + cx, 29 + bob, 8.2, 5.8, R.gd, null);
      px(80 + cx, 27 + bob, R.gd[8]);
    });

    // 5. Large tilted steering wheel rotating with white gloved hands
    part(() => {
      const wx = 82, wy = 108 + bob;
      cap(wx, wy + 5, wx, 134, 6.2, 6.8, R.wh, null);
      // Thick circular rim
      for (let a = 0; a < 64; a++) {
        const ang = a * Math.PI * 2 / 64;
        const rx = wx + Math.cos(ang) * 34.0;
        const ry = wy + Math.sin(ang) * 22.0;
        ell(rx, ry, 5.0, 4.4, Math.sin(ang + 0.8) < 0 ? R.wh[6] : R.wh[1], null);
      }
      // 3 rotating spokes
      for (let k = 0; k < 3; k++) {
        const ang = steer + k * Math.PI * 2 / 3 - Math.PI / 2;
        cap(wx, wy, wx + Math.cos(ang) * 31.6, wy + Math.sin(ang) * 20.6, 3.8, 3.2, R.wh, null);
      }
      // Center horn boss with gold emblem
      ell(wx, wy, 10.6, 7.8, R.wh, null);
      ell(wx, wy, 4.6, 3.4, R.gd, null);
      px(wx - 2, wy - 1, R.gd[8]);
      // White gloved hands firmly gripping rim
      for (const side of [-1, 1]) {
        const ang = steer + (side < 0 ? Math.PI + 0.25 : -0.25);
        const hx = wx + Math.cos(ang) * 33.4;
        const hy = wy + Math.sin(ang) * 21.6;
        ell(hx, hy, 8.6, 7.4, R.glv, texWool);
        seg(hx - 4, hy + 5, hx + 4, hy + 5, R.glv[0], 2);
        px(hx - 3, hy - 3, R.glv[7]);
      }
    });

    // Subtle gleam on gold cap badge
    const gt = (f + 10) % 48;
    if (gt < 10) {
      const sx = 82 + Math.round(look * 0.35), sy = 26 + bob;
      const rad = [0, 2, 4, 5, 5, 3, 2, 1, 0, 0][gt];
      if (rad > 0) {
        fx[sy * N + sx] = R.gd[8];
        for (let k = 1; k <= rad; k++) {
          const c = k === rad ? R.gd[6] : R.gd[8];
          fx[sy * N + sx - k] = c; fx[sy * N + sx + k] = c;
          fx[(sy - k) * N + sx] = c; fx[(sy + k) * N + sx] = c;
        }
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_bus_driver_hi;
},
function(){
const char_waitress_cafe_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);
  const fx = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = -1, by1 = -1;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) { const n = parseInt(h.slice(1), 16); return pack((n >> 16) & 255, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r = a & 255, g = (a >> 8) & 255, bl = (a >> 16) & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(g + (((b >> 8) & 255) - g) * t), Math.round(bl + (((b >> 16) & 255) - bl) * t));
  }
  function ramp(list, n) {
    const src = list.map(hex), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, Math.floor(p));
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    return r;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    return hash(xi, yi) * (1 - u) * (1 - v) + hash(xi + 1, yi) * u * (1 - v) +
           hash(xi, yi + 1) * (1 - u) * v + hash(xi + 1, yi + 1) * u * v;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(r, l, x, y, d) {
    const b = d ? ((B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * d : 0;
    const i = Math.floor(l * (r.length - 1) + 0.5 + b * (r.length * 0.24));
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function selInk(c) {
    return pack((20 + (c & 255) * 0.16) | 0, (12 + ((c >> 8) & 255) * 0.14) | 0, (22 + ((c >> 16) & 255) * 0.18) | 0);
  }

  const R = {
    dr: ramp(["#2c161a", "#522828", "#7e443b", "#b06856", "#d89278"], 9),
    wh: ramp(["#767e9a", "#abb4cc", "#d8dee9", "#f2f5fb", "#ffffff"], 9),
    hr: ramp(["#2e1710", "#58301e", "#8e5230", "#c2804a", "#eab278"], 9),
    sk: ramp(["#bc7662", "#e0a088", "#f6c6b0", "#ffe4d4"], 8),
    tr: ramp(["#3e485e", "#6e7b94", "#a8b6cc", "#dce5f2", "#ffffff"], 9)
  };
  const C = {
    blush: hex("#f4929e"), cofD: hex("#2e1610"), cofM: hex("#663622"), cofL: hex("#9a5c3c"),
    gdL: hex("#f8ca52"), eyeD: hex("#241420"), eyeW: hex("#ffffff"), mouth: hex("#b43c54"),
    stW: hex("#ffffff"), stL: hex("#d4dce8")
  };

  function px(x, y, col) {
    x |= 0; y |= 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !col) return;
    cur[y * N + x] = col;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function texCloth(x, y) { return (((x + y) & 1) ? 0.022 : -0.022) + (noise(x * 0.2, y * 0.2) - 0.5) * 0.07; }
  function ell(cx, cy, rx, ry, r, texFn, d = 0.22) {
    const isArr = typeof r !== "number";
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const v = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, q = u * u + v * v;
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.24 + (-0.42 * u - 0.56 * v + 0.68 * Math.sqrt(1 - q)) * 0.72;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function cap(x0, y0, x1, y1, r0, r1, r, texFn, d = 0.2) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, R0 = Math.max(r0, r1) + 1;
    const isArr = typeof r !== "number";
    for (let y = Math.floor(Math.min(y0, y1) - R0); y <= Math.ceil(Math.max(y0, y1) + R0); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R0); x <= Math.ceil(Math.max(x0, x1) + R0); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy, rad = r0 + (r1 - r0) * t;
        const q = (ex * ex + ey * ey) / (rad * rad || 1);
        if (q > 1) continue;
        if (!isArr) { px(x, y, r); continue; }
        let l = 0.28 + (-0.45 * ex / (rad || 1) - 0.56 * ey / (rad || 1) + 0.65 * Math.sqrt(1 - q)) * 0.65;
        if (texFn) l += texFn(x, y);
        px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
      }
    }
  }
  function poly(pts, r, texFn, d = 0.22, customLight) {
    let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
    for (const p of pts) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    const w = x1 - x0 || 1, h = y1 - y0 || 1, isArr = typeof r !== "number";
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const xs = [], sy = y + 0.013;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const ax = pts[i][0], ay = pts[i][1], bx = pts[j][0], by = pts[j][1];
        if ((ay > sy) !== (by > sy)) xs.push(ax + (sy - ay) * (bx - ax) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) {
          if (!isArr) { px(x, y, r); continue; }
          let l = customLight ? customLight(x, y, (x - x0) / w, (y - y0) / h) : (0.98 - ((x - x0) / w * 0.44 + (y - y0) / h * 0.52));
          if (texFn) l += texFn(x, y);
          px(x, y, shade(r, l < 0 ? 0 : l > 1 ? 1 : l, x, y, d));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), h = Math.floor(w / 2);
    for (let i = 0; i <= n; i++) {
      const sx = Math.round(x0 + (x1 - x0) * i / n), sy = Math.round(y0 + (y1 - y0) * i / n);
      for (let dy = 0; dy < w; dy++) for (let dx = 0; dx < w; dx++) px(sx + dx - h, sy + dy - h, col);
    }
  }
  function rect(x, y, w, h, col) {
    const ix = Math.round(x), iy = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(ix + i, iy + j, col);
  }
  function part(fn) {
    cur = layer; bx0 = N; by0 = N; bx1 = -1; by1 = -1;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - 2), x1 = Math.min(N - 3, bx1 + 2);
    const y0 = Math.max(2, by0 - 2), y1 = Math.min(N - 3, by1 + 2);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - N * 2 - 1] || layer[i - N - 2])) main[i] = mix(main[i], 0xff22101c, 0.24);
    }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * N + x;
      if (!layer[i] && main[i] && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
        main[i] = selInk(layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]);
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      const row = y * N;
      for (let x = Math.max(0, bx0); x <= Math.min(N - 1, bx1); x++) {
        if (layer[row + x]) { main[row + x] = layer[row + x]; layer[row + x] = 0; }
      }
    }
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const stepL = Math.max(0, Math.sin(ph * 2)) * 5.8;
    const stepR = Math.max(0, -Math.sin(ph * 2)) * 5.8;
    const bob = Math.round(Math.abs(Math.sin(ph * 2)) * -2.6);
    const sway = Math.sin(ph * 2) * 3.4;
    const blink = f >= 24 && f <= 26;

    // 1. Back wavy chestnut hair & swaying ponytail
    part(() => {
      ell(68, 56 + bob, 31.8, 26.8, R.hr, null, 0.22);
      ell(35 + sway * 0.65, 62 + bob, 11.2, 14.8, R.hr, null);
      ell(40, 49 + bob, 3.8, 3.8, C.gdL);
    });

    // 2. Legs & Mary-Jane cafe shoes stepping happily
    part(() => {
      cap(59, 120 + bob, 57, 134 - stepL, 5.8, 5.2, R.sk, null);
      cap(79, 120 + bob, 82, 134 - stepR, 5.8, 5.2, R.sk, null);
      ell(54, 138 - stepL, 10.2, 5.8, R.dr, null);
      ell(85, 138 - stepR, 10.2, 5.8, R.dr, null);
      seg(51, 134 - stepL, 59, 134 - stepL, R.wh[8], 2);
      seg(80, 134 - stepR, 88, 134 - stepR, R.wh[8], 2);
    });

    // 3. Flared espresso-brown cafe dress & ruffled white frill apron
    part(() => {
      poly([[47, 96 + bob], [92, 96 + bob], [104 + sway * 0.5, 126 + bob], [33 + sway * 0.5, 126 + bob]], R.dr, texCloth, 0.22,
        (x, y, u, v) => 0.72 - v * 0.28 + Math.sin((x - 68) * 0.3) * 0.14);
      // White ruffled underskirt hem trim
      for (let i = 0; i < 6; i++) ell(40 + sway * 0.5 + i * 11.4, 126 + bob, 6.8, 4.4, R.wh, texCloth);
      // Bodice & crisp white collar
      poly([[49, 77 + bob], [89, 77 + bob], [92, 99 + bob], [47, 99 + bob]], R.dr, texCloth);
      poly([[52, 77 + bob], [87, 77 + bob], [80, 90 + bob], [59, 90 + bob]], R.wh, texCloth);
      rect(66, 80 + bob, 7, 5, R.dr[5]);
      // Crisp ruffled white apron panel over skirt
      poly([[54, 96 + bob], [85, 96 + bob], [90 + sway * 0.4, 121 + bob], [49 + sway * 0.4, 121 + bob]], R.wh, texCloth);
      for (let i = 0; i < 5; i++) ell(54 + sway * 0.4 + i * 8.4, 121 + bob, 5.2, 3.6, R.wh[8], null);
      // Waist ribbon sash & cute bow loop
      rect(49, 93 + bob, 40, 7, R.wh[6]);
      ell(47, 96 + bob, 6.0, 4.8, R.wh[8], null);
    });

    // 4. Left arm curved at hip
    part(() => {
      cap(49, 82 + bob, 35, 99 + bob, 5.8, 5.2, R.dr, texCloth);
      ell(35, 102 + bob, 5.6, 5.2, R.sk, null);
    });

    // 5. Smiling face, chestnut bangs & ruffled cafe headband
    part(() => {
      ell(68, 56 + bob, 24.0, 21.8, R.sk, null, 0.14);
      ell(50, 62 + bob, 4.8, 2.6, C.blush);
      ell(86, 62 + bob, 4.8, 2.6, C.blush);
      for (const ex of [57, 79]) {
        if (blink) {
          seg(ex - 5, 55 + bob, ex + 5, 55 + bob, C.eyeD, 2);
        } else {
          ell(ex, 55 + bob, 4.4, 5.4, C.eyeD);
          rect(ex - 2, 51 + bob, 2, 3, C.eyeW);
          px(ex + 1, 57 + bob, C.eyeW);
        }
      }
      seg(63, 66 + bob, 73, 66 + bob, C.mouth, 2);
      px(62, 65 + bob, C.mouth); px(74, 65 + bob, C.mouth);
      px(68, 60 + bob, R.sk[1]);
      // Chestnut glossy bangs
      poly([
        [42, 55 + bob], [42, 36 + bob], [54, 24 + bob], [73, 22 + bob],
        [91, 29 + bob], [94, 51 + bob], [89, 41 + bob], [78, 46 + bob],
        [68, 37 + bob], [59, 46 + bob], [49, 41 + bob]
      ], R.hr, null, 0.2);
      seg(54, 27 + bob, 80, 27 + bob, R.hr[8], 2);
      // Classic ruffled white cafe headband
      for (let i = 0; i < 6; i++) {
        ell(49 + i * 7.8, 28 + bob - Math.sin(i / 5 * Math.PI) * 5.8, 6.4, 5.4, R.wh, texCloth);
      }
      seg(52, 30 + bob, 86, 30 + bob, R.wh[7], 2);
    });

    // 6. Raised right arm balancing gleaming silver tray + porcelain coffee cup
    part(() => {
      const tx = 119, ty = Math.round(77 + bob * 0.6);
      cap(90, 82 + bob, 111, ty + 10, 6.2, 5.2, R.dr, texCloth);
      ell(115, ty + 5, 6.2, 5.2, R.sk, null);
      // Silver oval serving tray
      ell(tx, ty + 3, 24.8, 7.8, R.tr, null);
      ell(tx, ty, 22.6, 5.8, [R.tr[4], R.tr[6], R.tr[8]], null);
      // Porcelain saucer
      ell(tx, ty - 2, 14.8, 4.8, R.wh, null);
      // Cup handle + porcelain coffee cup
      cap(tx + 9, ty - 19, tx + 14, ty - 11, 2.6, 2.6, R.wh, null);
      poly([[tx - 11.5, ty - 22], [tx + 11.5, ty - 22], [tx + 9.2, ty - 4], [tx - 9.2, ty - 4]], R.wh, null);
      // Rich dark coffee surface
      ell(tx, ty - 22, 10.6, 3.4, C.cofM);
      ell(tx, ty - 22, 7.8, 2.2, C.cofD);
      seg(tx - 6, ty - 23, tx - 1, ty - 23, C.cofL, 1);
      seg(tx - 7, ty - 17, tx - 7, ty - 7, R.wh[8], 2);
    });

    // 7. Gentle curling hot coffee steam wisps
    const stO = hex("#8a94b4");
    for (const [dx, seed] of [[-5, 0], [5, 11]]) {
      for (let k = 0; k < 32; k += 1.5) {
        const phk = ((k - f * 1.15 + seed * 2.2) % 24 + 24) % 24;
        if (phk >= 14) continue;
        const sx = Math.round(119 + dx + Math.sin(k * 0.23 - ph * 2 + seed) * 4.4);
        const sy = Math.round(49 + Math.round(bob * 0.6) - k);
        const r = Math.max(1, Math.round(2.4 * Math.sin(phk / 14 * Math.PI)));
        for (let dy = -r - 1; dy <= r + 1; dy++) for (let dx0 = -r - 1; dx0 <= r + 1; dx0++) {
          const d = dx0 * dx0 + dy * dy;
          if (sy + dy <= 9 || sx + dx0 >= N - 9) continue;
          const idx = (sy + dy) * N + (sx + dx0);
          if (d <= r * r) fx[idx] = dy <= 0 ? C.stW : C.stL;
          else if (d <= (r + 1) * (r + 1) && !fx[idx] && !main[idx]) fx[idx] = stO;
        }
      }
    }
  }

  function flush() {
    for (let y = 1; y < N - 1; y++) {
      const row = y * N;
      for (let x = 1; x < N - 1; x++) {
        const i = row + x;
        if (main[i]) { out[i] = main[i]; continue; }
        const n = main[i - N] || main[i - 1] || main[i + 1] || main[i + N];
        out[i] = n ? selInk(n) : 0;
      }
    }
    for (let i = 0; i < N * N; i++) if (fx[i]) out[i] = fx[i];
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0); layer.fill(0); fx.fill(0);
    drawScene(f);
    flush();
    return canvas;
  };
})();
return char_waitress_cafe_hi;
}
]);
