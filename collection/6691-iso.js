window.pixelBatch("6691-iso",[
function(){
const compact_rice_cooker_iso = (() => {
  // 丸い小型炊飯器（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1e202c"), w0 = C("#a8b2c4"), w1 = C("#dfe6f2"), w2 = C("#ffffff");
  const m0 = C("#566073"), m1 = C("#99a6bd"), r0 = C("#e03c42"), r1 = C("#ff9494");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 58 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const on = Math.sin(f * Math.PI * 2 / 24) > -0.2;
    out.fill(0);
    // Solid smooth rounded white rice cooker body (no speckles!)
    for (let z = 0; z <= 22; z += 0.6) {
      const r = 19 + Math.sin((z / 22) * Math.PI) * 2.5;
      const p = iso(0, 0, z);
      const seam = z < 3 || Math.abs(z - 19) < 0.7;
      ell(p[0], p[1], r, r * 0.52, seam ? m0 : w0);
      if (!seam) {
        ell(p[0] - 1, p[1], r * 0.9, r * 0.46, w1);
        ell(p[0] - 4, p[1], r * 0.5, r * 0.3, w2);
      }
    }
    for (let z = 22; z <= 28; z += 0.6) {
      const t = (z - 22) / 6;
      const r = 19 * Math.sqrt(Math.max(0.18, 1 - t * t * 0.85));
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.5, t > 0.6 ? w2 : w1);
    }
    const vt = iso(-5, -5, 29); ell(vt[0], vt[1], 4, 2, m1); px(vt[0], vt[1], K);
    const pnl = iso(8, 17, 10);
    ell(pnl[0], pnl[1], 7, 4.5, m0);
    ell(pnl[0] - 2, pnl[1], 2.2, 2.2, on ? r1 : r0);
    px(pnl[0] + 3, pnl[1] - 1, w2); px(pnl[0] + 3, pnl[1] + 1, m1);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const sp = iso(-5 + Math.sin(u * 6 + k) * 3, -5, 31 + u * 18);
      ell(sp[0], sp[1], 3 + u * 2.5, 2.2 + u * 1.8, w2);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return compact_rice_cooker_iso;
},
function(){
const colored_marble_jar_iso = (() => {
  // ビー玉のガラス瓶（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#182030"), g0 = C("#5c8ab0"), g1 = C("#bfe6f7"), g2 = C("#eefaff"), W = C("#ffffff");
  const c0 = C("#8c521c"), c1 = C("#cc8842"), mar = [C("#3888eb"), C("#3cc46e"), C("#eb4b5c"), C("#ffd442"), C("#a366eb")];
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const spheres = [
    [-9, 4, 6, 0], [5, 7, 6, 1], [10, -2, 6, 2], [-4, -6, 6, 3], [0, 0, 6, 4],
    [-10, -1, 16, 2], [2, 8, 16, 3], [10, 2, 16, 0], [-1, -5, 16, 1], [2, 0, 23, 4], [-6, 4, 24, 3], [6, 3, 25, 2]
  ];
  const iso = (x, y, z) => [40 + (x - y), 62 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Larger solid smooth translucent glass jar (~78% occ)
    for (let z = 0; z <= 37; z += 0.6) {
      const r = z > 31 ? 15 : 22;
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.5, z < 3.5 ? g0 : g1);
    }
    spheres.forEach(([mx, my, mz, ci], idx) => {
      const p = iso(mx, my, mz);
      ell(p[0], p[1], 6.8, 6.8, mar[ci]);
      const twinkle = ((f + idx * 5) % 24) < 5;
      px(p[0] - 2, p[1] - 2, W);
      if (twinkle) { px(p[0] - 1, p[1] - 2, W); px(p[0] - 2, p[1] - 1, W); px(p[0] - 3, p[1] - 2, W); }
    });
    for (let z = 4; z <= 31; z++) { const p = iso(-17, 11, z); px(p[0], p[1], W); px(p[0] + 1, p[1], g2); }
    const lip = iso(0, 0, 37); ell(lip[0], lip[1], 16, 7.5, g2);
    for (let z = 36; z <= 45; z += 0.65) {
      const r = 12.5 + (z - 36) * 0.3;
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.48, z > 43 ? c1 : c0);
      if (z <= 43) ell(p[0] - 1, p[1], r * 0.85, r * 0.4, c1);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return colored_marble_jar_iso;
},
function(){
const brass_fountain_inkwell_iso = (() => {
  // 万年筆インク壺（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#111728"), i0 = C("#13265c"), i1 = C("#2652a8"), i2 = C("#5694e8"), W = C("#f0f8ff");
  const b0 = C("#6b4610"), b1 = C("#c49022"), b2 = C("#ffe066"), g0 = C("#5c82a3"), g1 = C("#c4e4f7");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 58 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const open = 0.35 + (Math.sin(ph) * 0.5 + 0.5) * 0.65;
    out.fill(0);
    // Heavy faceted indigo glass inkwell base
    box(-16, -16, 0, 32, 32, 18, g1, i1, i0);
    box(-14, -14, 18, 28, 28, 2, g1, g0, g0);
    // Brass neck collar & open dark navy ink surface
    const nk = iso(0, 0, 22);
    for (let z = 20; z <= 25; z++) {
      const p = iso(0, 0, z);
      ell(p[0], p[1], 11, 6, z === 25 ? b2 : b1);
    }
    ell(nk[0], nk[1] - 3, 8.5, 4.4, i0);
    px(nk[0] - 3 + Math.round(Math.sin(ph * 2) * 2), nk[1] - 3, i2);
    px(nk[0] - 2 + Math.round(Math.sin(ph * 2) * 2), nk[1] - 3, W);
    // Hinged brass dome cap lifting back cleanly
    const ang = open * 1.1;
    const cx = nk[0] - Math.sin(ang) * 9, cy = nk[1] - 4 - Math.sin(ang) * 14;
    ell(cx, cy, 10.5, 5.5, b0);
    ell(cx, cy - 2, 10, 5, b2);
    ell(cx, cy - 5, 3, 2, b1);
    // Crisp specular edge highlights on glass cube corners
    for (let z = 2; z <= 17; z++) {
      const p = iso(-15, 15, z); px(p[0], p[1], W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_fountain_inkwell_iso;
},
function(){
const wooden_blanket_chest_iso = (() => {
  // 金具付きの木製収納箱（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1e130c"), w0 = C("#4a2914"), w1 = C("#7d4824"), w2 = C("#b5733c"), w3 = C("#d69a60");
  const m0 = C("#262b38"), m1 = C("#566078"), q0 = C("#c43d48"), q1 = C("#f5e8cc");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 54 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const open = (Math.sin(ph) * 0.5 + 0.5) * 6;
    out.fill(0);
    // Chestnut wooden chest base box
    box(-18, -12, 0, 36, 24, 16, w0, w2, w1);
    // Corner iron straps & latch clasp
    box(-18, 11, 0, 4, 1.5, 16, m1, m0, m0);
    box(14, 11, 0, 4, 1.5, 16, m1, m0, m0);
    box(16.5, -12, 0, 1.5, 4, 16, m1, m0, m0);
    box(16.5, 8, 0, 1.5, 4, 16, m1, m0, m0);
    box(-2, 11, 10, 5, 2, 6, m1, m0, m0);
    // Cozy red-and-cream folded quilt blanket peeking from inside chest
    box(-14, -8, 15, 28, 16, 3 + open * 0.35, q1, q0, q0);
    box(-14, -1, 15, 28, 5, 3.2 + open * 0.35, q0, q0, q0);
    // Hinged timber lid lifting gently at front edge
    const lz = 17 + open;
    box(-19, -13, lz, 38, 26, 6, w3, w2, w1);
    box(-14, -13, lz + 6, 4, 26, 1, m1, m0, m0);
    box(10, -13, lz + 6, 4, 26, 1, m1, m0, m0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_blanket_chest_iso;
},
function(){
const glass_barometer_storm_iso = (() => {
  // 雫型ストームグラス（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#182030"), w0 = C("#4a2914"), w1 = C("#8c582e"), w2 = C("#d19a60");
  const g0 = C("#3d6894"), g1 = C("#9fd4f5"), g2 = C("#e6f6ff"), l0 = C("#24528a"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 58 + (x + y) * 0.5 - z];
  const flakes = [[-5, 2, 0], [4, 4, 10], [-2, -4, 20], [6, -2, 30], [0, 3, 40], [-7, 0, 15], [3, -5, 36]];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Solid turned wooden pedestal stand base
    for (let z = 0; z <= 8; z += 0.6) {
      const r = 19 - z * 0.4;
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.48, z > 7 ? w2 : w0);
      if (z <= 7) ell(p[0] - 1, p[1], r * 0.88, r * 0.42, w1);
    }
    // Solid smooth translucent 3D teardrop glass flask (no moire!)
    for (let z = 8; z <= 46; z += 0.6) {
      const t = (z - 8) / 38;
      const r = Math.max(0.8, 17 * Math.sin(Math.pow(1 - t, 0.72) * Math.PI) * (0.28 + 0.85 * Math.pow(1 - t, 0.55)));
      const p = iso(0, 0, z);
      if (z < 11) ell(p[0], p[1], r, r * 0.5, W);
      else if (z < 26) { ell(p[0], p[1], r, r * 0.5, l0); ell(p[0] - 2, p[1], r * 0.6, r * 0.34, g1); }
      else { ell(p[0], p[1], r, r * 0.5, g0); ell(p[0] - 2, p[1], r * 0.6, r * 0.34, g2); }
    }
    for (const [fx, fy, p0] of flakes) {
      const u = ((f + p0) % 48) / 48;
      const p = iso(fx + Math.sin(u * Math.PI * 3 + p0) * 1.5, fy, 30 - u * 20);
      px(p[0], p[1], W);
      if (p0 % 2 === 0) { px(p[0] + 1, p[1], g2); px(p[0], p[1] - 1, g2); }
    }
    for (let z = 14; z <= 36; z++) {
      const t = (z - 8) / 38;
      const r = 17 * Math.sin(Math.pow(1 - t, 0.72) * Math.PI) * (0.28 + 0.85 * Math.pow(1 - t, 0.55));
      const p = iso(-r * 0.7, r * 0.4, z);
      px(p[0], p[1], W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return glass_barometer_storm_iso;
},
function(){
const vintage_film_projector_iso = (() => {
  // 小型映写機（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#151621"), m0 = C("#262936"), m1 = C("#4b5064"), m2 = C("#828aa3");
  const s0 = C("#8c96ab"), s1 = C("#d8e2f2"), b0 = C("#a87828"), b1 = C("#ffe070");
  const w0 = C("#ffdc85"), w1 = C("#fffbe0"), g0 = C("#5696cc"), g1 = C("#b8e8ff"), r0 = C("#cf3a38");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const iso = (x, y, z) => [38 + (x - y), 58 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.fill(0);
    // Warm flickering projection cone shooting forward-right along +x axis
    const flick = Math.sin(ph * 4) > -0.3;
    const tip = iso(14, 0, 12);
    poly([tip, iso(32, -8, 19), iso(32, 8, 5)], flick ? w0 : w1);
    poly([iso(15, 0, 12), iso(30, -4, 15), iso(30, 4, 8)], w1);
    // Projector plinth & main vintage metal housing
    box(-16, -9, 0, 28, 18, 4, m1, m0, m0);
    box(-14, -7, 4, 24, 14, 18, m2, m1, m0);
    // Louver vents + power LED + brass rivets on visible side
    for (let z = 8; z <= 16; z += 3) { const p1 = iso(-9, 7, z), p2 = iso(2, 7, z); for (let x = p1[0]; x <= p2[0]; x++) px(x, p1[1] + (x - p1[0]) * 0.5, K); }
    const led = iso(6, 7, 7); px(led[0], led[1], r0);
    // Brass lens barrel projecting toward +x
    box(10, -4, 8, 6, 8, 8, b1, b0, m0);
    const lp = iso(16, 0, 12); ell(lp[0], lp[1], 3.5, 4, g0); px(lp[0] - 1, lp[1] - 1, g1);
    // Reel arms rising from top plate
    box(-10, -1, 22, 3, 2, 11, m2, m1, m0);
    box(3, -1, 22, 3, 2, 9, m2, m1, m0);
    // Two spinning metallic film reels (drawn upright parallel to camera-x plane)
    const drawReel = (cx, cy, r, ang) => {
      ell(cx + 1, cy + 1, r, r, s0);
      ell(cx, cy, r, r, s1);
      ell(cx, cy, r * 0.45, r * 0.45, m0);
      for (let k = 0; k < 4; k++) {
        const a = ang + k * Math.PI / 2;
        ell(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, 2.2, 2.2, K);
      }
      ell(cx, cy, 2, 2, b1);
    };
    const r1 = iso(-9, 2, 34), r2 = iso(6, 2, 32);
    drawReel(r1[0], r1[1], 10, ph);
    drawReel(r2[0], r2[1], 8.5, -ph * 1.2);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return vintage_film_projector_iso;
},
function(){
const blue_mail_pillar_box_iso = (() => {
  // 青いレトロ郵便ポスト（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#111a2e"), b0 = C("#1a3768"), b1 = C("#2e66b5"), b2 = C("#6aa8eb"), b3 = C("#b0d9ff");
  const m0 = C("#1e2940"), W = C("#f7faff"), s0 = C("#cbd6e8"), r0 = C("#d6424b");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 62 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const bounce = (f >= 24 && f <= 36) ? Math.sin((f - 24) / 12 * Math.PI) * 2.5 : 0;
    const hScale = 1 - bounce * 0.03;
    out.fill(0);
    // Solid cylindrical pillar base plinth
    for (let z = 0; z <= 5; z++) { const p = iso(0, 0, z); ell(p[0], p[1], 17, 9, z < 3 ? b0 : b1); }
    // Blue cast-iron cylindrical post body (solid horizontal discs stacked smoothly)
    for (let z = 5; z <= 36; z += 0.8) {
      const p = iso(0, 0, z * hScale);
      ell(p[0], p[1], 14, 7.2, b0);
      ell(p[0] - 2, p[1], 12, 6.2, b1);
      ell(p[0] - 5, p[1] - 0.5, 6.5, 4.5, b2);
      if (Math.abs(z - 35) < 0.8) ell(p[0], p[1], 16, 8, b2);
    }
    // Recessed letter slot & envelope emblem on front-left face
    const sl = iso(-3, 13, 27 * hScale);
    for (let i = -5; i <= 5; i++) { px(sl[0] + i, sl[1] + i * 0.5, K); px(sl[0] + i, sl[1] + i * 0.5 + 1, K); }
    const em = iso(-3, 13.5, 13 * hScale);
    for (let j = -2; j <= 2; j++) for (let i = -4; i <= 4; i++) px(em[0] + i, em[1] + j + i * 0.25, W);
    px(em[0], em[1], r0);
    // Domed retro cap + finial knob
    for (let z = 36; z <= 45; z += 0.8) {
      const t = (z - 36) / 9;
      const r = 15 * Math.sqrt(Math.max(0.1, 1 - t * t));
      const p = iso(0, 0, z * hScale);
      ell(p[0], p[1], r, r * 0.52, t > 0.7 ? b3 : b2);
    }
    const fn = iso(0, 0, 46 * hScale); ell(fn[0], fn[1], 3, 2.5, b3);
    // White envelope gliding smoothly into mail slot
    if (f < 25) {
      const u = f / 24;
      const ep = iso(12 - u * 15, 14, 34 - u * 7);
      ell(ep[0], ep[1], 6, 4, u < 0.8 ? W : s0);
      px(ep[0], ep[1], r0);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return blue_mail_pillar_box_iso;
},
function(){
const snowy_pine_valley_iso = (() => {
  // 雪の松林と渓谷（アイソメジオラマ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#121a2d"), s0 = C("#b5d1eb"), s1 = C("#e2f0fc"), W = C("#ffffff");
  const r0 = C("#3c4c63"), r1 = C("#5c7394"), w0 = C("#24598f"), w1 = C("#69b8e8");
  const p0 = C("#1a3b34"), p1 = C("#2d6354"), tr = C("#4f3322");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 49 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const pine = (x, y, z, h) => {
    const t = iso(x, y, z); px(t[0], t[1], tr); px(t[0], t[1] - 1, tr);
    for (let k = 0; k < 3; k++) {
      const bz = z + 2 + k * (h * 0.25), w = 5.5 - k * 1.4, top = bz + h * 0.42;
      poly([iso(x - w, y + w, bz), iso(x, y, top), iso(x + w, y + w, bz)], p1);
      poly([iso(x + w, y + w, bz), iso(x, y, top), iso(x + w, y - w, bz)], p0);
      poly([iso(x - w * 0.65, y + w * 0.65, bz + h * 0.16), iso(x, y, top), iso(x + w * 0.55, y + w * 0.55, bz + h * 0.16)], W);
    }
  };
  const base = new Uint32Array(S * S);
  out.fill(0);
  // Compact floating isometric alpine valley diorama (~80% occ)
  box(-14.5, -14.5, -7, 29, 29, 7, s1, r1, r0);
  box(-14.5, -14.5, 0, 9.5, 29, 5, W, s0, r1);
  box(5, -14.5, 0, 9.5, 29, 4, s1, r1, r0);
  box(-14.5, -14.5, 5, 7, 11, 4, W, s0, r0);
  poly([iso(-5, -14.5, 0.2), iso(5, -14.5, 0.2), iso(5, 14.5, 0.2), iso(-5, 14.5, 0.2)], w0);
  poly([iso(-2.5, -14.5, 0.3), iso(2.5, -14.5, 0.3), iso(2.5, 14.5, 0.3), iso(-2.5, 14.5, 0.3)], w1);
  pine(-10.5, -9, 9, 15);
  pine(10, -8, 4, 14);
  pine(-10, 3, 5, 14);
  pine(9, 5, 4, 13);
  pine(-9, 11, 5, 10);
  rim();
  base.set(out);
  const flakes = Array.from({ length: 14 }, (_, i) => [20 + (i * 13) % 36, (i * 13) % 48, i % 3]);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    const ry = ((f * 2) % 24) - 11;
    const rp = iso(0, ry, 0.5); px(rp[0], rp[1], W); px(rp[0] + 1, rp[1], W);
    for (const [bx, by, spd] of flakes) {
      const u = ((f + by) % 48) / 48;
      const fx = Math.round(16 + ((bx + u * 20) % 46));
      const fy = Math.round(12 + u * 44);
      if (fx > 8 && fy > 8 && fx < S - 8 && fy < S - 8) out[fy * S + fx] = spd === 0 ? W : s1;
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return snowy_pine_valley_iso;
},
function(){
const wooden_dock_pier_end_iso = (() => {
  // 小さな木製桟橋（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#161f2d"), w0 = C("#4a2c16"), w1 = C("#8c5c33"), w2 = C("#c99459"), w3 = C("#e8be84");
  const a0 = C("#17477a"), a1 = C("#2e7cb8"), a2 = C("#72c4ea"), W = C("#f2faff"), rp = C("#dfd0a4");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const poly = (pts, c) => {
    let y0 = 99, y1 = 0; for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 52 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const line = (p0, p1, c) => { const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; px(p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, c); } };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.fill(0);
    // Compact blue harbor water slab (~80% occ)
    box(-15.5, -14, -6, 31, 28, 6, a1, a0, a0);
    for (let k = 0; k < 5; k++) {
      const p = iso(-10 + k * 5, 8 + Math.sin(ph * 2 + k) * 2.5, 0.4);
      px(p[0], p[1], a2); px(p[0] + 1, p[1], W);
    }
    for (const [px0, py0, h] of [[-11, -8, 17], [7.5, -8, 17], [-11, 7, 16], [7.5, 7, 16]]) {
      box(px0, py0, 0, 3.5, 3.5, h, w3, w1, w0);
    }
    for (let i = 0; i < 6; i++) box(-11.5, -8 + i * 3.1, 7, 23, 2.7, 2, i % 2 ? w3 : w2, w1, w0);
    line(iso(-9.5, -6.5, 14), iso(9.5, -6.5, 14), rp);
    const coil = iso(9.5, 8.5, 10);
    for (let k = 0; k < 3; k++) { px(coil[0] - 2 + k, coil[1], rp); px(coil[0], coil[1] + k, rp); }
    for (const [px0, py0] of [[-9, 8.5], [9, 8.5]]) {
      const p = iso(px0, py0, 0.8 + Math.sin(ph * 2) * 0.4);
      for (let k = -3; k <= 3; k++) px(p[0] + k, p[1] + Math.abs(k) * 0.2, W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_dock_pier_end_iso;
},
function(){
const embroidered_denim_cap_iso = (() => {
  // 刺繍入りの青い野球帽（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#131a2c"), d0 = C("#1d3666"), d1 = C("#3561a3"), d2 = C("#689ee0"), d3 = C("#a3ccfa");
  const s0 = C("#dce8f7"), y0 = C("#f4c438"), y1 = C("#fff6a8");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [38 + (x - y), 54 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const bob = Math.sin(f * Math.PI * 2 / N) * 2;
    out.fill(0);
    // Larger bold denim visor & 6-panel crown (~76% occ)
    for (let z = 0; z <= 2.5; z += 0.7) {
      const p = iso(12, 5, z + bob);
      ell(p[0], p[1], 23, 12.5, z > 1.2 ? d2 : d0);
    }
    const vs = iso(16, 7, 3 + bob);
    for (let a = -0.8; a <= 1.2; a += 0.14) px(vs[0] + Math.cos(a) * 12, vs[1] + Math.sin(a) * 6, s0);
    for (let z = 0; z <= 26; z += 0.7) {
      const t = z / 26;
      const r = 22 * Math.sqrt(Math.max(0.1, 1 - t * t));
      const p = iso(-4, -2, z + bob);
      ell(p[0], p[1], r, r * 0.62, d0);
      ell(p[0] - 1, p[1], r * 0.9, r * 0.55, z > 18 ? d3 : d1);
      ell(p[0] - 3, p[1] - 0.5, r * 0.55, r * 0.36, d2);
    }
    const btn = iso(-4, -2, 27 + bob); ell(btn[0], btn[1], 3, 2, d3);
    const st = iso(13, 3, 13 + bob);
    for (let d = -5; d <= 5; d++) { px(st[0] + d, st[1], y0); px(st[0], st[1] + d, y0); }
    ell(st[0], st[1], 2.6, 2.6, y1);
    if (f % 24 < 10) { px(st[0] + 6, st[1] - 8, y1); px(st[0] + 5, st[1] - 7, y0); px(st[0] + 7, st[1] - 7, y0); }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return embroidered_denim_cap_iso;
}
]);
