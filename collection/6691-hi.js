window.pixelBatch("6691-hi",[
function(){
const compact_rice_cooker_hi = (() => {
  // 丸い小型炊飯器（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#241b28"), w0: hx("#a8b2c4"), w1: hx("#ffffff"), s0: hx("#4f586c"), s1: hx("#bcc6d8"), r0: hx("#7d1826"), r1: hx("#ff5858"), d0: hx("#1d2638"), d1: hx("#56c4d8"), st0: hx("#9ea8c2") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const rect = (b, x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) b[j * S + i] = typeof fn === "function" ? fn(i, j) : fn; };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const buf = new Uint32Array(S * S), st = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0); st.fill(0);
    const ly = 80 + (f % 16 < 2 ? -2 : 0);
    rect(buf, 48, 134, 15, 7, P.s0); rect(buf, 101, 134, 15, 7, P.s0);
    ell(buf, 82, 102, 52, 40, (x, y, u, v) => lerp(P.w0, P.w1, 0.72 - 0.38 * u - 0.25 * v));
    for (let x = 34; x <= 130; x++) { const u = (x - 82) / 48, sy = ly + Math.sqrt(Math.max(0, 1 - u * u)) * 10; rect(buf, x, Math.round(sy), 1, 3, P.s0); }
    ell(buf, 82, ly - 2, 49, 25, (x, y, u, v) => lerp(P.w0, P.w1, 0.76 - 0.38 * u - 0.28 * v));
    for (let x = 50; x <= 90; x++) { const t = (x - 70) / 20; rect(buf, x, Math.round(ly - 29 + t * t * 14), 1, 6, P.s1); }
    ell(buf, 96, ly - 11, 8.5, 5, P.d0);
    rect(buf, 63, 101, 38, 24, P.s1); rect(buf, 67, 105, 30, 10, P.d0); rect(buf, 71, 108, 12, 4, P.d1);
    ell(buf, 82, 118, 5, 3.6, f % 16 < 8 ? P.r1 : P.r0);
    rim(buf, P.K);
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 12) % 48) / 48, sx = 96 + Math.sin(u * Math.PI * 3 + i) * 9, sy = 60 - u * 42, r = 5 + Math.sin(u * Math.PI) * 8.5;
      if (sy > 14) ell(st, sx, sy, r, r * 0.85, (x, y, u0, v0) => lerp(P.st0, P.w1, 0.8 - v0 * 0.4));
    }
    rim(st, P.st0);
    for (let i = 0; i < S * S; i++) out[i] = st[i] || buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return compact_rice_cooker_hi;
},
function(){
const colored_marble_jar_hi = (() => {
  // ビー玉のガラス瓶（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#1d1e2e"), g0: hx("#5c7e9e"), g1: hx("#dff4ff"), c0: hx("#7a4c26"), c1: hx("#e2aa68"), W: hx("#ffffff") };
  const mPals = [[hx("#183c8c"), hx("#8cd0ff")], [hx("#166434"), hx("#96f8ae")], [hx("#8c1a26"), hx("#ff968e")], [hx("#9c6010"), hx("#fff088")], [hx("#52268c"), hx("#e0b8ff")], [hx("#187482"), hx("#aef8ff")]];
  const marbles = [[60, 123, 13, 0], [82, 125, 13.5, 2], [104, 123, 13, 1], [54, 104, 12.2, 3], [75, 105, 13, 4], [96, 105, 12.8, 5], [113, 104, 11, 0], [63, 86, 12.8, 2], [84, 86, 12.8, 1], [105, 86, 12.2, 3], [69, 69, 11.8, 5], [91, 69, 12.2, 0], [82, 58, 11.2, 4]];
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  for (let y = 47; y <= 136; y++) { const hw = y < 58 ? 28 + (y - 47) * 1.2 : y > 124 ? 42 - (y - 124) * 1.2 : 42; for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) base[y * S + x] = lerp(P.g0, P.g1, 0.85 - Math.abs(x - 82) / 56); }
  marbles.forEach(([mx, my, mr, idx], i) => {
    const [d, h] = mPals[idx];
    ell(base, mx, my, mr, mr, (x, y, u, v) => {
      const swirl = Math.max(0, 1 - Math.abs(u * 0.75 + v * 0.55 - Math.sin(u * 2.5 + i) * 0.22) * 3.5);
      return lerp(d, h, 0.45 - (u + v) * 0.28 + swirl * 0.45);
    });
    ell(base, mx - mr * 0.36, my - mr * 0.36, 3.2, 2.2, P.W);
  });
  for (let y = 55; y <= 124; y++) { base[y * S + 47] = P.W; base[y * S + 48] = P.W; base[y * S + 49] = P.g1; }
  for (let y = 38; y <= 48; y++) for (let x = 52; x <= 112; x++) base[y * S + x] = lerp(P.g0, P.W, y === 42 ? 0.9 : 0.65 - (x - 52) / 76);
  for (let y = 21; y <= 38; y++) { const hw = 22 + (38 - y) * 0.4; for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) base[y * S + x] = lerp(P.c0, P.c1, 0.72 - (x - 82) / 48 - (((x * 7 + y * 13) % 13 === 0) ? 0.3 : 0)); }
  rim(base, P.K);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    for (const [mIdx, at] of [[0, 0], [5, 10], [10, 20], [2, 30], [8, 40]]) {
      const t = (f - at + 48) % 48;
      if (t < 10) {
        const [mx, my] = marbles[mIdx], r = [0, 2, 4, 6, 8, 6, 4, 2, 1, 0][t];
        for (let k = -r; k <= r; k++) { out[Math.round(my - 3) * S + Math.round(mx - 3 + k)] = P.W; out[Math.round(my - 3 + k) * S + Math.round(mx - 3)] = P.W; }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return colored_marble_jar_hi;
},
function(){
const brass_fountain_inkwell_hi = (() => {
  // 万年筆インク壺（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#141224"), g0: hx("#1a2856"), g1: hx("#4c78c8"), g2: hx("#cfe4ff"), i0: hx("#0a122e"), i1: hx("#2e66b8"), b0: hx("#5c3d10"), b1: hx("#e0b23e"), b2: hx("#fff2a8"), W: hx("#ffffff") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const poly = (b, pts, fn) => { let y0 = 999, y1 = -999; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) { const xs = []; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[j], c = pts[i]; if ((a[1] <= y && c[1] > y) || (c[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (c[1] - a[1]) * (c[0] - a[0])); } xs.sort((m, n) => m - n); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) b[y * S + x] = typeof fn === "function" ? fn(x, y) : fn; } };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const rect = (b, x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) b[j * S + i] = typeof fn === "function" ? fn(i, j) : fn; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const a = f * Math.PI * 2 / N, open = 0.25 + 0.72 * (0.5 - 0.5 * Math.cos(a));
    poly(buf, [[38, 76], [126, 76], [134, 90], [134, 126], [118, 140], [46, 140], [30, 126], [30, 90]], P.g0);
    poly(buf, [[30, 90], [52, 82], [52, 132], [30, 126]], (x, y) => lerp(P.g1, P.g2, 0.85 - (y - 82) / 60));
    poly(buf, [[52, 82], [112, 82], [112, 132], [52, 132]], (x, y) => lerp(P.i1, P.i0, (y - 82) / 48));
    poly(buf, [[112, 82], [134, 90], [134, 126], [112, 132]], (x, y) => lerp(P.g1, P.g0, 0.4 + (x - 112) / 44));
    poly(buf, [[52, 82], [112, 82], [118, 76], [46, 76]], P.g2);
    rect(buf, 36, 97, 5, 23, P.W);
    rect(buf, 61, 98, 42, 23, P.W); rect(buf, 69, 106, 26, 2, P.g0); rect(buf, 72, 112, 20, 2, P.b0);
    rect(buf, 58, 65, 48, 13, (x, y) => lerp(P.b0, P.b2, 0.85 - (x - 58) / 52));
    ell(buf, 82, 65, 21, 7.5, P.i0); ell(buf, 82 + Math.sin(a * 4) * 3, 65, 9, 2.5, P.i1);
    const ang = -open * 1.15, ca = Math.cos(ang), sa = Math.sin(ang);
    const pt = (u, v) => [60 + u * ca - v * sa, 62 + u * sa + v * ca];
    poly(buf, [pt(-2, 0), pt(46, 0), pt(46, -11), pt(36, -21), pt(10, -21), pt(-2, -11)], (x, y) => lerp(P.b0, P.b2, 0.78 - (x - 60) / 70));
    ell(buf, ...pt(22, -25), 7.5, 5.5, P.b2);
    rim(buf, P.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_fountain_inkwell_hi;
},
function(){
const wooden_blanket_chest_hi = (() => {
  // 金具付きの木製収納箱（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#201412"), w0: hx("#3e1e10"), w1: hx("#8c4f28"), w2: hx("#c8844c"), i0: hx("#1c1d28"), i1: hx("#6a728a"), b0: hx("#b8423e"), b1: hx("#fff6e4") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const rect = (b, x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) b[j * S + i] = typeof fn === "function" ? fn(i, j) : fn; };
  const poly = (b, pts, fn) => { let y0 = 999, y1 = -999; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) { const xs = []; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[j], c = pts[i]; if ((a[1] <= y && c[1] > y) || (c[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (c[1] - a[1]) * (c[0] - a[0])); } xs.sort((m, n) => m - n); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) b[y * S + x] = typeof fn === "function" ? fn(x, y) : fn; } };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const lift = Math.round(Math.pow(0.5 - 0.5 * Math.cos(f * Math.PI * 2 / N), 0.7) * 19);
    rect(buf, 29, 76 - lift, 106, lift + 8, P.w0);
    if (lift >= 4) rect(buf, 34, Math.max(60, 80 - lift), 96, 18, (x, y) => (Math.floor(y / 6) & 1) ? P.b1 : P.b0);
    rect(buf, 24, 124, 18, 10, P.w0); rect(buf, 122, 124, 18, 10, P.w0);
    rect(buf, 24, 76, 116, 52, (x, y) => {
      if (y === 93 || y === 110 || y === 127) return P.w0;
      const g = Math.sin(y * 0.45 + Math.sin(x * 0.08) * 1.5) * 0.14;
      return lerp(P.w0, P.w2, 0.58 - (x - 24) / 260 + g);
    });
    for (const sx of [24, 51, 105, 132]) rect(buf, sx, 76, 8, 52, (x, y) => lerp(P.i0, P.i1, ((x - sx) === 2 && y % 12 === 0) ? 0.95 : 0.45 - (x - sx) / 14));
    rect(buf, 72, 79, 20, 22, P.i0); rect(buf, 74, 81, 16, 18, P.i1); rect(buf, 80, 86, 4, 8, P.K);
    const ly = 51 - lift;
    poly(buf, [[19, ly + 25], [145, ly + 25], [134, ly], [30, ly]], (x, y) => lerp(P.w1, P.w2, 0.85 - (y - ly) / 26));
    for (const sx of [51, 105]) poly(buf, [[sx, ly + 25], [sx + 8, ly + 25], [sx + 5, ly], [sx - 3, ly]], P.i1);
    rect(buf, 77, ly + 21, 10, 13, P.i1);
    rim(buf, P.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_blanket_chest_hi;
},
function(){
const glass_barometer_storm_hi = (() => {
  // 雫型ストームグラス（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#1d1e2b"), w0: hx("#422516"), w1: hx("#d19860"), g0: hx("#446c98"), g1: hx("#e6f6ff"), l0: hx("#265c96"), l1: hx("#9bd4f8"), W: hx("#ffffff") };
  const dropW = y => { if (y < 21 || y > 120) return 0; const t = (y - 21) / 99; return 38 * Math.sin(Math.pow(t, 0.78) * Math.PI) * (0.28 + 0.85 * Math.pow(t, 0.55)); };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  ell(base, 82, 132, 46, 10.5, (x, y, u, v) => lerp(P.w0, P.w1, 0.65 - 0.4 * u - 0.35 * v));
  for (let y = 117; y <= 132; y++) { const hw = 40 + (y - 117) * 0.8; for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) base[y * S + x] = lerp(P.w0, P.w1, 0.65 - (x - 82) / 68); }
  for (let y = 21; y <= 120; y++) {
    const hw = dropW(y);
    for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
      const u = (x - 82) / Math.max(1, hw);
      base[y * S + x] = y >= 53 ? lerp(P.l0, P.l1, 0.72 - Math.abs(u) * 0.35 - (y - 53) * 0.006) : lerp(P.g0, P.g1, 0.85 - Math.abs(u) * 0.3);
    }
  }
  ell(base, 82, 111, 27, 7.5, P.W);
  rim(base, P.K);
  const flakes = [[68, 0, 1], [84, 9, 0], [99, 18, 1], [76, 27, 0], [92, 36, 1], [63, 14, 0], [82, 22, 1], [100, 30, 0]];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    for (const [fx, ph, big] of flakes) {
      const u = ((f + ph) % 48) / 48, y = 56 + u * 52, hw = Math.max(4, dropW(y) - 8);
      const x = Math.round(82 + Math.max(-hw, Math.min(hw, (fx - 82) + Math.sin(u * Math.PI * 3 + ph) * 5)));
      out[Math.round(y) * S + x] = P.W;
      if (big) { out[Math.round(y) * S + x - 1] = P.g1; out[Math.round(y) * S + x + 1] = P.g1; out[(Math.round(y) - 1) * S + x] = P.g1; out[(Math.round(y) + 1) * S + x] = P.g1; }
    }
    for (let y = 36; y <= 105; y++) { const hw = dropW(y); if (hw > 9) { const sx = Math.round(82 - hw * 0.62); out[y * S + sx] = P.W; out[y * S + sx + 1] = P.g1; } }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return glass_barometer_storm_hi;
},
function(){
const vintage_film_projector_hi = (() => {
  // 小型映写機（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#181822"), m0: hx("#262936"), m1: hx("#4b5064"), m2: hx("#82889f"),
    b0: hx("#6c4b1e"), b1: hx("#d49c4a"), f0: hx("#1f1512"), f1: hx("#4d382c"),
    s0: hx("#9aa2b4"), s1: hx("#dce4f4"), w0: hx("#ffd98a"), w1: hx("#fff6d4"),
    g0: hx("#355c82"), g1: hx("#9fd8ff"), r0: hx("#c94338")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const box = (b, x0, y0, x1, y1, fn) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(b, x, y, typeof fn === "function" ? fn(x, y) : fn); };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(x, y, dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const line = (b, x0, y0, x1, y1, th, col) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= steps; i++) { const t = i / steps; disc(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, th, col); }
  };
  const body = new Uint32Array(S * S);
  // Base plinth and rubber feet
  box(body, 22, 130, 102, 137, (x, y) => lerp(C.m0, C.m1, 0.7 - (y - 130) * 0.08));
  box(body, 24, 137, 36, 141, C.m0);
  box(body, 88, 137, 100, 141, C.m0);
  // Main projector housing with ventilation louvers
  box(body, 24, 78, 96, 130, (x, y) => {
    const u = (x - 24) / 72, v = (y - 78) / 52;
    let c = lerp(C.m0, C.m1, 0.85 - v * 0.55 - u * 0.2);
    if (x < 28 || y < 82) c = lerp(c, C.m2, 0.45);
    if (y >= 92 && y <= 118 && x >= 34 && x <= 74 && (y - 92) % 6 < 2) c = C.K;
    return c;
  });
  // Recessed side plate & brass nameplate
  box(body, 78, 86, 92, 122, (x, y) => lerp(C.m1, C.m2, 0.5 - (y - 86) / 60));
  disc(body, 85, 96, 4.5, (x, y, dx, dy) => lerp(C.b0, C.b1, 0.7 - dx * 0.1 - dy * 0.1));
  disc(body, 85, 112, 4.5, (x, y, dx, dy) => lerp(C.b0, C.b1, 0.7 - dx * 0.1 - dy * 0.1));
  disc(body, 36, 124, 2.5, C.r0);
  // Carry handle & reel support arms
  line(body, 40, 78, 48, 52, 4, C.m1);
  line(body, 80, 78, 90, 56, 4, C.m1);
  line(body, 40, 78, 48, 52, 1.5, C.m2);
  line(body, 80, 78, 90, 56, 1.5, C.m2);
  // Lens barrel
  box(body, 96, 88, 116, 118, (x, y) => lerp(C.m0, C.m2, 1 - Math.abs(y - 101) / 18));
  box(body, 108, 85, 114, 121, (x, y) => lerp(C.b0, C.b1, 1 - Math.abs(y - 99) / 20));
  for (let y = 89; y <= 117; y++) {
    const t = Math.abs(y - 103) / 14;
    for (let x = 116; x <= 120; x++) set(body, x, y, lerp(C.g0, C.g1, 1 - t * 0.75 - (x - 116) * 0.08));
  }
  const drawReel = (b, cx, cy, r, ang) => {
    disc(b, cx, cy, r, (x, y, dx, dy) => {
      const d = Math.hypot(dx, dy);
      if (d > r - 3.5) return lerp(C.s0, C.s1, 0.72 - dx / (r * 2.2) - dy / (r * 2.2));
      if (d < r * 0.52) return lerp(C.f0, C.f1, 0.5 + Math.sin(d * 0.9) * 0.25);
      return lerp(C.s0, C.s1, 0.58 - dy / (r * 2.5));
    });
    for (let k = 0; k < 4; k++) {
      const th = ang + k * Math.PI / 2;
      const hx0 = cx + Math.cos(th) * r * 0.62, hy0 = cy + Math.sin(th) * r * 0.62;
      disc(b, hx0, hy0, r * 0.19, C.K);
    }
    disc(b, cx, cy, 4.5, (x, y, dx, dy) => lerp(C.b0, C.b1, 0.7 - dx * 0.12 - dy * 0.12));
  };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    buf.set(body);
    // Warm flickering projection cone
    const flick = 0.72 + Math.sin(ph * 3) * 0.1 + Math.cos(ph * 7) * 0.07;
    for (let x = 121; x <= 148; x++) {
      const t = (x - 121) / 27;
      const hw = 10 + t * 23;
      for (let y = Math.round(103 - hw); y <= Math.round(103 + hw); y++) {
        const edge = 1 - Math.abs(y - 103) / hw;
        const alpha = edge * (1 - t * 0.45) * flick;
        if (alpha > 0.18) {
          const dust = ((x * 7 + y * 13 + f * 5) % 41 === 0) ? 1 : 0;
          set(buf, x, y, dust ? C.w1 : lerp(C.w0, C.w1, alpha));
        }
      }
    }
    drawReel(buf, 48, 49, 25, ph);
    drawReel(buf, 92, 54, 21, -ph * 1.2);
    // Moving film strip connecting reels
    for (let t = 0; t <= 1; t += 0.025) {
      const sx = 64 + (78 - 64) * t, sy = 70 + Math.sin(t * Math.PI) * 7 + (72 - 70) * t;
      set(buf, sx, sy, C.f0); set(buf, sx, sy + 1, C.f1);
    }
    rim(buf, C.K);
    // Specular glint on front lens
    set(buf, 118, 97, C.w1); set(buf, 118, 98, C.w1);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return vintage_film_projector_hi;
},
function(){
const blue_mail_pillar_box_hi = (() => {
  // 青いレトロ郵便ポスト（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#131c2e"), b0: hx("#1a3768"), b1: hx("#2b63ad"), b2: hx("#68a6ea"), b3: hx("#a6d4ff"),
    g0: hx("#0e1c36"), m0: hx("#2a3142"), m1: hx("#67738d"), w0: hx("#d4dce8"), w1: hx("#ffffff"), r0: hx("#d64b4b")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const drawPost = (b, byOff, sqX, sqY) => {
    const cx = 82;
    const xMap = x => cx + (x - cx) * sqX;
    const yMap = y => 142 + (y - 142) * sqY + byOff;
    // Heavy cast-iron base plinth
    for (let y = 128; y <= 142; y++) {
      const hw = 43 + (y - 128) * 0.45;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw;
        set(b, xMap(x), yMap(y), lerp(C.b0, C.b1, 0.72 - u * 0.42 - (y - 128) * 0.02));
      }
    }
    // Cylindrical pillar body
    for (let y = 48; y <= 129; y++) {
      const hw = 37;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw;
        const shade = 0.62 - u * 0.52 - Math.abs(u + 0.35) * 0.12;
        let col = shade > 0.68 ? lerp(C.b2, C.b3, (shade - 0.68) * 2.2) : lerp(C.b0, C.b2, shade * 1.15);
        if (Math.abs(u + 0.42) < 0.08 && y > 54 && y < 122) col = lerp(col, C.b3, 0.45);
        if (y === 94 || y === 126) col = lerp(col, C.b0, 0.4);
        set(b, xMap(x), yMap(y), col);
      }
    }
    // Recessed letter slot & hood visor
    for (let y = 60; y <= 71; y++) for (let x = cx - 22; x <= cx + 22; x++) {
      set(b, xMap(x), yMap(y), y < 63 ? C.b2 : y < 69 ? C.g0 : C.b0);
    }
    // Collection door seam & metal handle
    for (let y = 97; y <= 124; y++) { set(b, xMap(cx - 21), yMap(y), C.g0); set(b, xMap(cx + 21), yMap(y), C.g0); }
    for (let x = cx - 21; x <= cx + 21; x++) { set(b, xMap(x), yMap(97), C.g0); set(b, xMap(x), yMap(124), C.g0); }
    for (let y = 107; y <= 113; y++) for (let x = cx + 12; x <= cx + 16; x++) set(b, xMap(x), yMap(y), lerp(C.m0, C.m1, (113 - y) / 6));
    // White envelope emblem plate
    for (let y = 100; y <= 114; y++) for (let x = cx - 15; x <= cx + 7; x++) {
      const lx = x - (cx - 15), ly = y - 100;
      const border = lx === 0 || lx === 22 || ly === 0 || ly === 14;
      const diag = Math.abs(ly - Math.min(lx, 22 - lx) * 0.65) < 1.2 && ly <= 8;
      set(b, xMap(x), yMap(y), border || diag ? C.b0 : C.w1);
    }
    // Molded collar rim
    for (let y = 44; y <= 50; y++) {
      const hw = 43 - Math.abs(y - 47) * 0.6;
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / hw;
        set(b, xMap(x), yMap(y), lerp(C.b0, C.b3, 0.72 - u * 0.45 - (y - 44) * 0.06));
      }
    }
    // Domed retro cap + finial knob
    for (let y = 24; y <= 44; y++) {
      const t = (44 - y) / 20;
      const hw = 40 * Math.sqrt(Math.max(0, 1 - t * t));
      for (let x = cx - hw; x <= cx + hw; x++) {
        const u = (x - cx) / Math.max(1, hw);
        const s = 0.78 - u * 0.44 - (1 - t) * 0.25;
        set(b, xMap(x), yMap(y), s > 0.7 ? lerp(C.b2, C.b3, (s - 0.7) * 2.5) : lerp(C.b0, C.b2, s * 1.1));
      }
    }
    for (let y = 18; y <= 24; y++) {
      const hw = 7 - Math.abs(y - 21) * 0.8;
      for (let x = cx - hw; x <= cx + hw; x++) set(b, xMap(x), yMap(y), lerp(C.b1, C.b3, 0.65 - (x - cx) / 10));
    }
  };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    // Bounce triggered when envelope slips into slot (f 24..36)
    let byOff = 0, sqX = 1, sqY = 1;
    if (f >= 22 && f <= 36) {
      const u = (f - 22) / 14;
      const imp = Math.sin(u * Math.PI * 2) * (1 - u);
      sqY = 1 - imp * 0.07; sqX = 1 + imp * 0.05;
      byOff = Math.round(Math.max(0, -imp) * 3);
    }
    drawPost(buf, byOff, sqX, sqY);
    // Floating envelope sliding smoothly into slot (f 0..24)
    if (f < 25) {
      const u = f / 24;
      const ease = u * u * (3 - 2 * u);
      const ey = Math.round(30 + ease * 36);
      const ex = Math.round(126 - ease * 44);
      const tilt = (1 - ease) * -0.28;
      const cos = Math.cos(tilt), sin = Math.sin(tilt);
      const vis = u < 0.7 ? 1 : (1 - u) / 0.3;
      const hw = 16, hh = Math.round(10 * Math.max(0.25, vis));
      for (let ly = -hh; ly <= hh; ly++) for (let lx = -hw; lx <= hw; lx++) {
        const px = ex + lx * cos - ly * sin;
        const py = ey + lx * sin + ly * cos;
        if (py > 67 && u > 0.65) continue;
        const edge = Math.abs(lx) === hw || Math.abs(ly) === hh;
        const flap = Math.abs(ly + hh - Math.abs(lx) * 0.55) < 1.2 && ly <= 1;
        const seal = lx * lx + (ly + 1) * (ly + 1) <= 9;
        set(buf, px, py, seal ? C.r0 : edge || flap ? C.m1 : lerp(C.w0, C.w1, 0.75 - ly / 20));
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return blue_mail_pillar_box_hi;
},
function(){
const snowy_pine_valley_hi = (() => {
  // 雪の松林と渓谷（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const C = {
    K: hx("#121a2d"), s0: hx("#18325f"), s1: hx("#356199"), s2: hx("#78a7d6"), s3: hx("#c6e1f7"),
    m0: hx("#3c5b82"), m1: hx("#6f94bd"), w0: hx("#c5dcf2"), w1: hx("#eff7ff"), w2: hx("#ffffff"),
    p0: hx("#17332e"), p1: hx("#265249"), p2: hx("#3d7564"), r0: hx("#264f78"), r1: hx("#6ba7d4")
  };
  const inside = (x, y) => {
    const x0 = 13, y0 = 13, x1 = 150, y1 = 150, rad = 22;
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + rad - x, 0, x - (x1 - rad));
    const dy = Math.max(y0 + rad - y, 0, y - (y1 - rad));
    return dx * dx + dy * dy <= rad * rad;
  };
  const scene = new Uint32Array(S * S);
  const pine = (cx, topY, h, w) => {
    for (let k = 0; k < 4; k++) {
      const ty = topY + k * h * 0.21, th = h * 0.36, tw = w * (0.48 + k * 0.19);
      for (let y = Math.floor(ty); y <= Math.ceil(ty + th); y++) {
        const u = (y - ty) / th, hw = tw * u;
        for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x++) {
          if (!inside(x, y)) continue;
          const lu = (x - cx) / Math.max(1, hw);
          const snow = u < 0.34 - Math.abs(lu) * 0.14;
          scene[y * S + x] = snow ? lerp(C.w0, C.w2, 0.72 - lu * 0.25) : lerp(C.p0, C.p2, 0.55 - lu * 0.38 - u * 0.22);
        }
      }
    }
  };
  for (let y = 13; y <= 150; y++) for (let x = 13; x <= 150; x++) {
    if (!inside(x, y)) continue;
    const d = (BM[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.05;
    const sy = (y - 13) / 78 + d;
    let col = sy < 0.5 ? lerp(C.s0, C.s1, sy * 2) : lerp(C.s1, C.s2, (sy - 0.5) * 2);
    // Distant alpine peaks layered cleanly (back peak drawn first, then foreground peaks)
    const pk2 = 62 - Math.abs(x - 104) * 0.72 + Math.cos(x * 0.07) * 4;
    if (y >= pk2) {
      col = x < 104 ? lerp(C.w0, C.w2, 0.68 - (y - pk2) * 0.012) : lerp(C.m0, C.m1, 0.55 - (y - pk2) * 0.01);
    }
    const pk1 = 68 - Math.abs(x - 46) * 0.8 + Math.sin(x * 0.09) * 3.5;
    if (y >= pk1) {
      col = x < 46 ? lerp(C.w0, C.w2, 0.76 - (y - pk1) * 0.014) : lerp(C.m0, C.m1, 0.62 - (y - pk1) * 0.012);
    }
    // Soft valley snow banks meeting smoothly at stream bed
    const leftBank = 84 + Math.max(0, x - 13) * 0.38 + Math.sin(x * 0.05) * 3.5;
    const rightBank = 84 + Math.max(0, 150 - x) * 0.36 + Math.cos(x * 0.05) * 3.5;
    if (y >= rightBank) {
      col = lerp(C.w0, C.w1, 0.64 - (y - rightBank) * 0.008);
    }
    if (y >= leftBank) {
      col = lerp(C.w0, C.w2, 0.74 - (y - leftBank) * 0.009);
    }
    // Winding icy valley stream
    const rvCx = 82 + Math.sin((y - 96) * 0.085) * 13;
    const rvW = 5 + Math.max(0, y - 96) * 0.36;
    if (y > 97 && Math.abs(x - rvCx) < rvW) {
      const edge = Math.abs(x - rvCx) / rvW;
      col = edge > 0.78 ? C.w2 : lerp(C.r0, C.r1, 0.68 - edge * 0.42 + Math.sin(y * 0.35 + x * 0.1) * 0.1);
    }
    scene[y * S + x] = col;
  }
  for (let y = 24; y <= 46; y++) for (let x = 114; x <= 136; x++) {
    const d = Math.hypot(x - 125, y - 35);
    if (d <= 9) scene[y * S + x] = lerp(C.s3, C.w2, 1 - d / 11);
  }
  pine(28, 72, 62, 24); pine(48, 86, 54, 21); pine(134, 70, 66, 25);
  pine(114, 88, 52, 20); pine(68, 96, 36, 14); pine(97, 94, 38, 15);
  const add = [];
  for (let y = 11; y <= 152; y++) for (let x = 11; x <= 152; x++) {
    const i = y * S + x;
    if (!scene[i] && (scene[i - 1] || scene[i + 1] || scene[i - S] || scene[i + S])) add.push(i);
  }
  for (const i of add) scene[i] = C.K;
  const flakes = Array.from({ length: 34 }, (_, i) => [20 + (i * 37) % 124, (i * 19) % 136, (i % 3 === 0) ? 1 : 0, 1 + (i % 2)]);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(scene);
    for (let y = 104; y <= 146; y += 6) {
      const rvCx = Math.round(82 + Math.sin((y - 96) * 0.085) * 13 + Math.sin(f * 0.26 + y) * 3);
      if (inside(rvCx, y)) { out[y * S + rvCx] = C.w2; out[y * S + rvCx + 1] = C.w2; }
    }
    for (const [bx, by, big, spd] of flakes) {
      const u = ((f * spd + by) % 136) / 136;
      const sx = Math.round(16 + ((bx + u * 52 + Math.sin(u * Math.PI * 4 + bx) * 4) % 132));
      const sy = Math.round(15 + u * 134);
      if (inside(sx, sy)) {
        out[sy * S + sx] = C.w2;
        if (big && inside(sx + 1, sy) && inside(sx, sy + 1)) { out[sy * S + sx + 1] = C.w1; out[(sy + 1) * S + sx] = C.w1; }
      }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return snowy_pine_valley_hi;
},
function(){
const wooden_dock_pier_end_hi = (() => {
  // 小さな木製桟橋（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#161f2d"), w0: hx("#4b2c17"), w1: hx("#8c5c33"), w2: hx("#c99259"), w3: hx("#e5ba82"),
    p0: hx("#382315"), p1: hx("#744d2e"), p2: hx("#ad7c4b"),
    a0: hx("#1b4f82"), a1: hx("#2e7bb8"), a2: hx("#6ec4ea"), f0: hx("#eefaff"),
    r0: hx("#a88b5b"), r1: hx("#dfd0a4"), n0: hx("#2a2626")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  const drawPost = (cx, y0, y1, r) => {
    for (let y = y0; y <= y1; y++) for (let x = cx - r; x <= cx + r; x++) {
      const u = (x - cx) / r;
      const wet = y > y1 - 14 ? 0.35 : 0;
      const grain = Math.sin(x * 0.9 + y * 0.08) * 0.06;
      set(base, x, y, lerp(C.p0, C.p2, 0.62 - u * 0.45 - wet + grain));
    }
    for (let y = y0 - 4; y <= y0 + 2; y++) for (let x = cx - r; x <= cx + r; x++) {
      const u = (x - cx) / r, v = (y - (y0 - 1)) / 3.5;
      if (u * u + v * v <= 1) set(base, x, y, lerp(C.w2, C.w3, 0.6 - u * 0.3 - v * 0.25));
    }
  };
  // Back posts
  drawPost(38, 42, 118, 9);
  drawPost(126, 42, 118, 9);
  // Rope sagging between rear posts
  for (let x = 44; x <= 120; x++) {
    const t = (x - 44) / 76;
    const ry = 54 + Math.sin(t * Math.PI) * 14;
    for (let j = -2; j <= 2; j++) set(base, x, ry + j, lerp(C.r0, C.r1, 0.7 - j * 0.18 + Math.sin(x * 0.8) * 0.15));
  }
  // Wooden pier deck planks receding in gentle perspective
  for (let i = 0; i < 6; i++) {
    const y0 = 60 + i * 7, y1 = y0 + 6;
    const xL = 32 - i * 2.5, xR = 132 + i * 2.5;
    for (let y = y0; y <= y1; y++) for (let x = Math.round(xL); x <= Math.round(xR); x++) {
      const u = (x - 82) / ((xR - xL) * 0.5);
      const grain = Math.sin(x * 0.14 + i * 2.1 + y * 0.35) * 0.08;
      const col = y === y1 ? C.w0 : lerp(C.w1, C.w3, 0.58 - u * 0.18 + grain - (y === y0 ? -0.16 : 0));
      set(base, x, y, col);
    }
    set(base, xL + 8, y0 + 3, C.n0); set(base, xR - 8, y0 + 3, C.n0);
  }
  // Thick front fascia beam & side joists
  for (let y = 102; y <= 112; y++) for (let x = 18; x <= 146; x++) {
    set(base, x, y, lerp(C.w0, C.w2, 0.65 - (y - 102) * 0.06 + Math.sin(x * 0.25) * 0.06));
  }
  // Submerged pier legs under front beam
  drawPost(30, 102, 134, 10);
  drawPost(82, 102, 134, 9);
  drawPost(134, 102, 134, 10);
  // Coiled rope wrapping right front post
  for (let y = 84; y <= 98; y += 4) for (let x = 123; x <= 145; x++) {
    set(base, x, y, C.r1); set(base, x, y + 1, C.r0);
  }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    buf.set(base);
    // Gentle rolling blue water around pilings with white foam crests
    for (let y = 114; y <= 146; y++) {
      for (let x = 15; x <= 149; x++) {
        const edge = Math.abs(x - 82) / 67;
        const wy = 116 + Math.sin(x * 0.1 + ph) * 2.5 + edge * edge * 5;
        const bot = 142 - edge * edge * 14 + Math.cos(x * 0.08 - ph) * 2.5;
        if (y < wy || y > bot) continue;
        const depth = (y - wy) / Math.max(1, bot - wy);
        const ripple = Math.sin(x * 0.18 + y * 0.45 - ph * 2) * 0.5 + 0.5;
        let col = ripple > 0.78 ? lerp(C.a1, C.a2, 0.75) : lerp(C.a0, C.a1, 0.8 - depth * 0.55);
        const nearPost = [30, 82, 134].some(px => Math.abs(x - px) < 15 && y < 130);
        if (y < wy + 3 || (nearPost && Math.sin(x * 0.35 + ph * 2) > 0.2 && y < 126)) col = C.f0;
        set(buf, x, y, col);
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_dock_pier_end_hi;
},
function(){
const embroidered_denim_cap_hi = (() => {
  // 刺繍入りの青い野球帽（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#131a2c"), d0: hx("#1f3a6e"), d1: hx("#3561a3"), d2: hx("#6194d6"), d3: hx("#99c3f0"),
    s0: hx("#d4e4f7"), y0: hx("#b87b16"), y1: hx("#f4c438"), y2: hx("#fff2a6"), sh: hx("#16294f")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const star = (b, cx, cy, ro, ri) => {
    for (let y = Math.floor(cy - ro); y <= Math.ceil(cy + ro); y++) for (let x = Math.floor(cx - ro); x <= Math.ceil(cx + ro); x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) + Math.PI / 2;
      const sec = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
      const t = Math.abs(sec - Math.PI / 5) / (Math.PI / 5);
      const lim = ri + (ro - ri) * t;
      if (r <= lim) set(b, x, y, r < ro * 0.45 ? C.y2 : lerp(C.y0, C.y2, 0.72 - dx / (ro * 2) - dy / (ro * 2)));
    }
  };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 4);
    const tilt = Math.sin(ph) * 0.04;
    const sqY = 1 + Math.cos(ph * 2) * 0.025;
    const cx = 74, cy = 86 + bob;
    buf.fill(0);
    // Soft underside brim drop
    const bx = 94, by = 109 + bob;
    for (let y = 94 + bob; y <= 132 + bob; y++) for (let x = 44; x <= 148; x++) {
      const dx = x - 86, dy = (y - (107 + bob)) * 1.65;
      const d = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      if (ang < -0.35 || ang > 2.45) continue;
      if (d > 58) continue;
      const twill = ((x + y) % 3 === 0) ? 0.06 : 0;
      const shade = 0.65 - (x - 86) / 110 - (y - (105 + bob)) / 65 + twill;
      const stitch = Math.abs(d - 52) < 1.1 && ((x + y) & 3) < 2;
      const stitch2 = Math.abs(d - 44) < 1.1 && ((x + y) & 3) < 2;
      set(buf, x, y, stitch || stitch2 ? C.s0 : lerp(C.d0, C.d3, shade));
    }
    // Rounded thick front rim of visor
    for (let x = 50; x <= 143; x++) {
      const t = (x - 96) / 48;
      const vy = 108 + bob + Math.sqrt(Math.max(0, 1 - t * t)) * 20;
      if (Math.abs(t) <= 0.99) for (let j = 0; j < 4; j++) set(buf, x, vy + j, j === 0 ? C.d1 : C.sh);
    }
    // Six-panel denim dome crown
    for (let y = Math.round(cy - 54 * sqY); y <= Math.round(cy + 14); y++) {
      const t = (cy + 10 - y) / (60 * sqY);
      const hw = 54 * Math.sqrt(Math.max(0, 1 - Math.max(0, t) * Math.max(0, t) * 0.94));
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / Math.max(1, hw);
        const twill = (((x - y) % 4) === 0 ? 0.05 : -0.02);
        const seam = Math.abs(u - 0.34) < 0.028 || Math.abs(u + 0.34) < 0.028;
        const py = y + Math.round(u * tilt * 30);
        let col = lerp(C.d0, C.d3, 0.72 - u * 0.42 - (1 - t) * 0.25 + twill);
        if (seam) col = (y % 5 < 3) ? C.s0 : C.d0;
        if (y > cy + 2) col = lerp(col, C.sh, 0.3);
        set(buf, x, py, col);
      }
    }
    // Air eyelets on side panels
    for (const [ex, ey] of [[cx - 32, cy - 19], [cx + 26, cy - 23]]) {
      for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) {
        const d = Math.hypot(i, j);
        if (d < 3.4) set(buf, ex + i, ey + j, d < 1.6 ? C.K : C.s0);
      }
    }
    // Top button nub
    for (let j = -4; j <= 4; j++) for (let i = -6; i <= 6; i++) {
      if ((i / 6) ** 2 + (j / 4) ** 2 <= 1) set(buf, cx + i, cy - 53 * sqY + j, lerp(C.d1, C.d3, 0.65 - i / 12 - j / 8));
    }
    // Embroidered yellow star on front crown
    star(buf, cx + 10, cy - 20, 15, 6.5);
    // Floating sparkle near star crest
    const sp = Math.sin(ph * 2) * 0.5 + 0.5;
    if (sp > 0.35) {
      const lx = cx + 26, ly = cy - 35;
      const r = Math.round(sp * 5);
      for (let d = -r; d <= r; d++) { set(buf, lx + d, ly, C.y2); set(buf, lx, ly + d, C.y2); }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return embroidered_denim_cap_hi;
}
]);
