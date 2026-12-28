window.pixelBatch("6701-iso",[
function(){
const sparkling_lemon_soda_iso = (() => {
  // レモンソーダグラス（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1c2432"), g0 = C("#5c8ab0"), g1 = C("#c4e6f7"), W = C("#ffffff");
  const l0 = C("#c99e16"), l1 = C("#f7dc56"), l2 = C("#fff6a8");
  const r0 = C("#d64b5c"), m0 = C("#2d8a4b"), m1 = C("#69cf78"), i0 = C("#b8e8fa");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 62 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Angled striped sipping straw poking out of rim
    for (let i = 0; i < 24; i++) {
      const p = iso(3 + i * 0.3, -2, 30 + i * 0.9);
      ell(p[0], p[1], 2.2, 1.8, (i % 6 < 3) ? r0 : W);
    }
    // Tall isometric highball glass filled with sparkling lemon soda
    for (let z = 0; z <= 36; z += 0.8) {
      const r = 13 + (z / 36) * 3.5;
      const p = iso(0, 0, z);
      if (z < 4) ell(p[0], p[1], r, r * 0.45, g0);
      else if (z < 30) {
        ell(p[0], p[1], r, r * 0.45, g1);
        ell(p[0], p[1], r - 1.5, (r - 1.5) * 0.45, z < 10 ? l0 : l1);
        ell(p[0] - 2, p[1], r * 0.55, r * 0.25, l2);
      } else ell(p[0], p[1], r, r * 0.45, g1);
    }
    // Top bright meniscus, ice cube & floating lemon wheel
    const top = iso(0, 0, 30); ell(top[0], top[1], 14, 6.2, l2);
    const ice = iso(-3, 2, 30); ell(ice[0], ice[1], 5, 3.5, i0); px(ice[0] - 2, ice[1] - 1, W);
    const lm = iso(-11, -3, 35);
    ell(lm[0], lm[1], 9, 8, l0); ell(lm[0], lm[1], 7, 6.5, W); ell(lm[0], lm[1], 5.5, 5, l1);
    // Mint sprig perched on rim
    const mt = iso(9, -6, 36); ell(mt[0], mt[1], 5.5, 3, m1); ell(mt[0] + 3, mt[1] + 2, 4, 2.5, m0);
    // Glass rim highlight + rising fizzy bubbles
    const rm = iso(0, 0, 36); ell(rm[0], rm[1], 16.5, 7.2, g1); ell(rm[0], rm[1], 14.5, 6, 0);
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 8) % 48) / 48;
      const bp = iso(-6 + (k * 5) % 13, 9, 6 + u * 24);
      px(bp[0], bp[1], W);
    }
    // Vertical glass highlight gleam
    for (let z = 6; z <= 33; z++) { const p = iso(-11, 8, z); px(p[0], p[1], W); }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return sparkling_lemon_soda_iso;
},
function(){
const wooden_spinning_acrobat_iso = (() => {
  // 木製逆立ち人形（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#241712"), w0 = C("#5c3518"), w1 = C("#a8703a"), w2 = C("#e0af6c");
  const r0 = C("#8c1922"), r1 = C("#db3a3a"), b0 = C("#26529c"), b1 = C("#4f8ee0"), s0 = C("#f5cdb0"), g0 = C("#f0c044");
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
  const iso = (x, y, z) => [40 + (x - y), 60 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const line = (p0, p1, r, c) => { const n = Math.max(1, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; ell(p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t, r, r, c); } };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.fill(0);
    // Isometric wooden stand frame & twin upright posts
    box(-18, -5, 0, 36, 10, 5, w2, w1, w0);
    box(-16, -2, 5, 4, 4, 34, w2, w1, w0);
    box(12, -2, 5, 4, 4, 34, w2, w1, w0);
    const barL = iso(-14, 0, 30), barR = iso(14, 0, 30);
    line(barL, barR, 1.4, w2);
    // Acrobat spinning around cross bar in 3D isometric vertical circle
    const ang = ph * 2;
    const pt = (lx, ly, lz) => iso(lx, Math.sin(ang) * lz + ly, 30 + Math.cos(ang) * lz);
    const head = pt(0, 0, -6);
    const hip = pt(0, 0, -18);
    const foot = pt(0, 0, -27);
    const handL = pt(-7, 0, 0), handR = pt(7, 0, 0);
    line(handL, pt(-4, 0, -9), 1.8, r1); line(handR, pt(4, 0, -9), 1.8, r1);
    line(pt(-3, 0, -18), pt(-4, 0, -27), 2, b1); line(pt(3, 0, -18), pt(4, 0, -27), 2, b1);
    line(pt(0, 0, -10), hip, 4.5, r1);
    ell(head[0], head[1], 4.5, 4.5, s0);
    ell(head[0], head[1] - 3, 4.5, 2.2, b0);
    px(head[0] - 1, head[1], K); px(head[0] + 1, head[1], K);
    ell(barL[0], barL[1], 1.8, 1.8, g0); ell(barR[0], barR[1], 1.8, 1.8, g0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_spinning_acrobat_iso;
},
function(){
const hanging_macrame_plant_iso = (() => {
  // マクラメ吊り鉢グリーン（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1c241b"), c0 = C("#a89270"), c1 = C("#e8d9bc"), p0 = C("#783721"), p1 = C("#be633c"), p2 = C("#e38b5d");
  const g0 = C("#1f4d2d"), g1 = C("#418c4e"), g2 = C("#82c975"), r0 = C("#6e4c2e");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; px(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c); } };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sw = Math.sin(f * Math.PI * 2 / N) * 3;
    out.fill(0);
    // Hanging ring anchored near top center
    ell(40, 12, 4, 4, r0); ell(40, 12, 1.5, 1.5, 0);
    const cx = 40 + sw, cy = 44;
    // Terracotta pot & cascading foliage in gentle breeze
    for (const [ox, oy, rx, ry, col] of [[-12, -8, 6, 4, g1], [11, -7, 6, 4, g0], [0, -10, 7, 5, g2], [-14, 4, 4, 6, g1], [14, 5, 4, 6, g0], [-10, 12, 3, 5, g2], [11, 11, 3, 5, g1]]) {
      ell(cx + ox, cy + oy, rx, ry, col);
    }
    for (let z = 0; z <= 17; z += 0.8) {
      const r = 8.5 + (z / 17) * 4.5;
      ell(cx, cy + 9 - z * 0.7, r, r * 0.45, z < 14 ? p1 : p2);
      ell(cx - 2, cy + 9 - z * 0.7, r * 0.6, r * 0.35, z < 14 ? p2 : p2);
    }
    // Crisp isometric macrame rope lattice enveloping pot
    for (const tx of [-12, 0, 12]) { line(40, 15, cx + tx, cy - 3, c1); }
    for (const [a, b] of [[-12, -6], [0, -6], [0, 6], [12, 6]]) line(cx + a, cy - 2, cx + b, cy + 5, c1);
    for (const [a, b] of [[-6, 0], [6, 0]]) line(cx + a, cy + 5, cx + b, cy + 12, c0);
    ell(cx, cy + 12, 3, 2, c1);
    // Swaying tassel fringe underneath
    for (let k = -3; k <= 3; k++) line(cx + k, cy + 13, cx + k * 1.4 + sw * 0.5, cy + 22 - Math.abs(k), k % 2 ? c0 : c1);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return hanging_macrame_plant_iso;
},
function(){
const leather_boxing_glove_iso = (() => {
  // 赤いボクシンググローブ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#261013"), r0 = C("#69121a"), r1 = C("#c42632"), r2 = C("#eb565c"), r3 = C("#ff9e9e");
  const w0 = C("#b5bcc7"), w1 = C("#f0f4fa"), W = C("#ffffff"), y0 = C("#ffe266");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const jab = f < 10 ? -Math.sin(f / 10 * Math.PI / 2) * 3 : f < 18 ? -3 + ((f - 10) / 8) * 10 : 7 - ((f - 18) / 30) * 7;
    out.fill(0);
    // Isometric wrist cuff pointing toward upper-left (-x)
    for (let x = -22; x <= -8; x += 0.9) {
      const p = iso(x + jab, 0, 8);
      ell(p[0], p[1], 6.5, 9, x < -14 ? w1 : w0);
    }
    // Red padded cuff ring
    const cf = iso(-7 + jab, 0, 8); ell(cf[0], cf[1], 7, 10, r0);
    // Large glossy rounded red fist body punching forward-right (+x)
    for (let x = -6; x <= 14; x += 0.9) {
      const t = (x + 6) / 20;
      const rad = 11 + Math.sin(t * Math.PI) * 5;
      const p = iso(x + jab, 0, 10);
      ell(p[0], p[1], rad * 0.85, rad, r0);
      ell(p[0] - 1, p[1] - 2, rad * 0.72, rad * 0.82, r1);
      ell(p[0] - 3, p[1] - 5, rad * 0.45, rad * 0.42, t > 0.6 ? r3 : r2);
    }
    const spec = iso(6 + jab, -5, 20); ell(spec[0], spec[1], 3.5, 2, W);
    // Tucked thumb lobe curving beneath palm
    const th = iso(2 + jab, 11, 5); ell(th[0], th[1], 9, 6, r1); ell(th[0] - 1, th[1] - 1, 5, 3, r2);
    // Crisp golden jab impact speed lines
    if (f >= 15 && f <= 23) {
      for (const oy of [-8, 0, 8]) {
        const sp = iso(22 + jab * 0.3, oy, 11);
        for (let k = 0; k < 5; k++) px(sp[0] + k, sp[1] + k * 0.4, k < 2 ? W : y0);
      }
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return leather_boxing_glove_iso;
},
function(){
const wooden_cajon_drum_iso = (() => {
  // 木箱カホン打楽器（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#21150e"), w0 = C("#4b2c18"), w1 = C("#8c582e"), w2 = C("#c68c53"), w3 = C("#e8be84");
  const h0 = C("#1c110c"), n0 = C("#ff9e42"), n1 = C("#ffe46b");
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
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, typeof c === "function" ? c(x, y) : c);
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
    const hit = (f >= 4 && f <= 12) || (f >= 28 && f <= 36) ? 1 : 0;
    const vx = hit ? 1 : 0;
    out.fill(0);
    // Rubber feet beneath cajon box
    for (const [fx, fy] of [[-12, -11], [10, -11], [-12, 9], [10, 9]]) box(fx, fy, -2, 3, 3, 2, h0, h0, h0);
    // Upright wooden cajon box in crisp true 2:1 isometric projection
    box(-13 + vx, -12, 0, 26, 24, 34, (x, y) => ((x + y) % 5 === 0 ? w2 : w3), (x, y) => (y % 6 === 0 ? w0 : w1), (x, y) => (y % 5 === 0 ? w2 : w3));
    // Dark circular sound hole carved into left walnut panel
    const sh = iso(0 + vx, 12.2, 16);
    ell(sh[0], sh[1], 5.5, 7, w2); ell(sh[0], sh[1], 4.5, 6, h0);
    // Corner screws on right birch tapa striking plate
    for (const [sx, sy, sz] of [[13.2, -9, 4], [13.2, 9, 4], [13.2, -9, 30], [13.2, 9, 30]]) {
      const p = iso(sx + vx, sy, sz); px(p[0], p[1], h0);
    }
    // Floating musical eighth notes rising beside drum
    const u1 = f / N, u2 = ((f + 24) % N) / N;
    const nA = iso(18, 0, 12 + u1 * 18), nB = iso(21, -8, 18 + u2 * 16);
    for (const [p, col] of [[nA, n1], [nB, n0]]) {
      ell(p[0], p[1], 2.2, 1.8, col);
      for (let j = -7; j <= 0; j++) px(p[0] + 2, p[1] + j, col);
      px(p[0] + 3, p[1] - 6, col); px(p[0] + 4, p[1] - 5, col);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_cajon_drum_iso;
},
function(){
const cut_beeswax_block_iso = (() => {
  // 天然蜜蝋ブロック（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#2e1c0a"), w0 = C("#8c4f0d"), w1 = C("#c98018"), w2 = C("#ebae34"), w3 = C("#f8d76d"), W = C("#fff8cc");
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
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const band = (f / N) * 60 - 30;
    out.fill(0);
    // Warm golden raw beeswax block with embossed honeycomb pattern on top
    box(-18, -14, 0, 32, 26, 17, (x, y) => {
      if (Math.abs((x - 40) + (y - 32) - band) < 3) return W;
      const cell = ((x + y) % 6 === 0) || ((x - y + 99) % 6 === 0);
      return cell ? w2 : w3;
    }, w2, w1);
    // Small freshly cut wax slice resting in front
    box(16, -2, 0, 8, 12, 7, w3, w1, w0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return cut_beeswax_block_iso;
},
function(){
const wooden_clothes_brush_iso = (() => {
  // 木製洋服ブラシ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#26180f"), w0 = C("#4b2a14"), w1 = C("#8c562c"), w2 = C("#d19458");
  const b0 = C("#a89266"), b1 = C("#e8d6ad"), d0 = C("#eef5ff");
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
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) px(x, y, typeof c === "function" ? c(x, y) : c);
    }
  };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sw = Math.sin(f * Math.PI * 2 / N) * 4;
    out.fill(0);
    // Dense boar bristle bed beneath contoured walnut block
    box(-17 + sw, -7, 0, 26, 14, 10, b1, (x) => (x % 3 === 0 ? b0 : b1), b0);
    // Polished curved wooden brush head + slim handle
    box(-18 + sw, -8, 10, 28, 16, 6, w2, w1, w0);
    box(10 + sw, -3, 12, 12, 6, 4, w2, w1, w0);
    // Tiny swept dust motes floating away from bristles
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 48) / 48;
      const dp = iso(-10 + (k % 2 ? 18 : -10) + u * 6, 9, 2 + u * 8);
      px(dp[0], dp[1], d0);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_clothes_brush_iso;
},
function(){
const healing_clover_aura_iso = (() => {
  // 四つ葉の回復オーラ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#112c1d"), g0 = C("#1e6e3e"), g1 = C("#42b860"), g2 = C("#8ef28d"), g3 = C("#e0ffd4"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 54 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.fill(0);
    // Tighter rising emerald healing rings (~80% occ)
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const r = 11 + u * 9.5;
      for (let a = 0; a < Math.PI * 2; a += 0.05) {
        const p = iso(Math.cos(a) * r, Math.sin(a) * r, u * 25);
        px(p[0], p[1], u < 0.5 ? g3 : g2); px(p[0], p[1] + 1, g1);
      }
    }
    const cz = 18 + Math.sin(ph) * 3;
    for (let k = 0; k < 4; k++) {
      const a = ph * 0.5 + k * Math.PI / 2 + Math.PI / 4;
      for (let d = 2; d <= 10; d += 1.5) {
        const p = iso(Math.cos(a) * d, Math.sin(a) * d, cz);
        ell(p[0], p[1] + 2, 4.5, 2.8, g0);
        ell(p[0], p[1], 4.5, 2.8, d > 6 ? g2 : g1);
      }
    }
    const c = iso(0, 0, cz + 1); ell(c[0], c[1], 2.5, 1.5, g3); px(c[0], c[1], W);
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 9) % 48) / 48;
      const sp = iso(Math.cos(k * 1.4) * 14, Math.sin(k * 1.4) * 12, 4 + u * 28);
      px(sp[0], sp[1], W); px(sp[0] - 1, sp[1], g3); px(sp[0] + 1, sp[1], g3);
      px(sp[0], sp[1] - 1, g3); px(sp[0], sp[1] + 1, g3);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return healing_clover_aura_iso;
},
function(){
const golden_star_rating_bar_iso = (() => {
  // 三つ星の評価ランク枠（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#11172a"), n0 = C("#142142"), n1 = C("#223a6b"), n2 = C("#4265ad");
  const s0 = C("#6e80a3"), s1 = C("#cbd8f0"), g0 = C("#995c0c"), g1 = C("#e8a422"), g2 = C("#ffe45c"), W = C("#ffffff");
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
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const star = (cx, cy, ro, col) => {
    for (let y = Math.floor(cy - ro); y <= Math.ceil(cy + ro); y++) for (let x = Math.floor(cx - ro); x <= Math.ceil(cx + ro); x++) {
      const dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) + Math.PI / 2;
      const sec = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
      const lim = ro * 0.45 + ro * 0.55 * Math.abs(sec - Math.PI / 5) / (Math.PI / 5);
      if (r <= lim) px(x, y, r < ro * 0.35 ? W : col);
    }
  };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Elongated dark navy isometric rank plaque pedestal with silver bevel
    box(-21, -8, 0, 42, 16, 7, s1, s0, n0);
    box(-19, -6, 7, 38, 12, 2, n2, n1, n0);
    // Three golden stars popping up sequentially above pedestals
    for (let k = 0; k < 3; k++) {
      const d = (f - k * 14 + N) % N;
      const pop = d < 12 ? Math.sin(d / 12 * Math.PI) : 0;
      const p = iso(-13 + k * 13, 0, 14 + pop * 5);
      star(p[0] + 1, p[1] + 2, 7.2 + pop * 1.5, g0);
      star(p[0], p[1], 7.2 + pop * 1.5, pop > 0.3 ? g2 : g1);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return golden_star_rating_bar_iso;
},
function(){
const striped_hot_air_blimp_iso = (() => {
  // 縞模様の小型飛行船（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#261515"), r0 = C("#8c1d22"), r1 = C("#d43a3a"), r2 = C("#ff8073");
  const c0 = C("#c4a87e"), c1 = C("#f5e8cc"), b0 = C("#6b4620"), b1 = C("#b57c3c"), g0 = C("#8fd4ff"), m0 = C("#8c96ab");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 44 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const bob = Math.sin(ph) * 2.5;
    out.fill(0);
    // Wooden gondola cabin suspended underneath blimp belly
    const gd = iso(0, 0, -9 + bob);
    ell(gd[0], gd[1] + 2, 10, 4.5, b0);
    ell(gd[0], gd[1], 10, 4.5, b1);
    px(gd[0] - 2, gd[1], g0); px(gd[0] + 2, gd[1], g0);
    // Spinning rear propeller on tail end of gondola
    const pr = iso(-11, 0, -9 + bob);
    const len = 3 + Math.abs(Math.sin(ph * 6)) * 3;
    for (let j = -len; j <= len; j++) px(pr[0], pr[1] + j, m0);
    // Tail stabilizer fins
    const tl = iso(-19, 0, 10 + bob);
    ell(tl[0], tl[1] - 9, 4, 6, r1); ell(tl[0], tl[1] + 8, 4, 5, r0);
    // Striped red & cream blimp balloon envelope flying along +x axis
    for (let x = -21; x <= 21; x += 0.9) {
      const t = x / 21;
      if (Math.abs(t) > 0.99) continue;
      const rad = 14.5 * Math.sqrt(1 - t * t);
      const stripe = Math.floor((x + 21) / 5.5) % 2 === 0;
      const p = iso(x, 0, 9 + bob);
      ell(p[0], p[1], rad * 0.8, rad, stripe ? r0 : c0);
      ell(p[0] - 1, p[1] - 2, rad * 0.65, rad * 0.78, stripe ? r1 : c1);
      if (stripe) ell(p[0] - 2, p[1] - 5, rad * 0.35, rad * 0.35, r2);
    }
    const ns = iso(22, 0, 9 + bob); ell(ns[0], ns[1], 2.5, 2.5, m0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return striped_hot_air_blimp_iso;
}
]);
