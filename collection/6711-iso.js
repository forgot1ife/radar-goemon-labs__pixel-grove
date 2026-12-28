window.pixelBatch("6711-iso",[
function(){
const wooden_apiary_hive_box_iso = (() => {
  // 木製の養蜂巣箱（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#261a0e"), y0 = C("#b57e22"), y1 = C("#e8b648"), y2 = C("#fce286");
  const r0 = C("#5c3a1e"), r1 = C("#9c6b3d"), r2 = C("#d1985e"), g0 = C("#2c5f2d"), g1 = C("#69b856"), f0 = C("#ff7894"), W = C("#ffffff");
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
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const base = new Uint32Array(S * S);
  out.fill(0);
  // Compact grassy base plot (~80% occ)
  box(-14.5, -14.5, -5, 29, 29, 5, g1, g0, r0);
  for (const [fx, fy] of [[-10, 10], [9, 11], [-11, -5], [10, -7]]) { const p = iso(fx, fy, 0.5); px(p[0], p[1], f0); px(p[0] + 1, p[1], y2); }
  box(-8, -8, 0, 16, 16, 4, r2, r1, r0);
  box(-10, -10, 4, 20, 20, 2, r2, r1, r0);
  for (let i = 0; i < 3; i++) box(-9, -9, 6 + i * 8.5, 18, 18, 7.8, y2, y1, y0);
  box(-4.5, 8.8, 6.5, 9, 1, 2.5, K, K, K);
  poly([iso(-11, 11, 30.5), iso(0, 11, 40), iso(11, 11, 30.5)], r1);
  poly([iso(-11, -11, 30.5), iso(0, -11, 40), iso(0, 11, 40), iso(-11, 11, 30.5)], r2);
  poly([iso(0, -11, 40), iso(11, -11, 30.5), iso(11, 11, 30.5), iso(0, 11, 40)], r0);
  rim();
  base.set(out);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.set(base);
    for (const [off, rad, hz] of [[0, 13.5, 14], [3.1, 12.5, 22]]) {
      const bp = iso(Math.cos(ph + off) * rad, Math.sin(ph + off) * rad, hz + Math.sin(ph * 3 + off) * 3);
      px(bp[0], bp[1], y2); px(bp[0] + 1, bp[1], K); px(bp[0], bp[1] - 1, W);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_apiary_hive_box_iso;
},
function(){
const silver_rapier_guard_iso = (() => {
  // 籠柄の銀の細身レイピア（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#161b29"), s0 = C("#566682"), s1 = C("#a8bcd9"), s2 = C("#e2eeff"), W = C("#ffffff");
  const g0 = C("#a87822"), g1 = C("#f0d066"), l0 = C("#263554");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const gl = ((f % 36) / 36);
    out.fill(0);
    // Display rack velvet base pad
    const pl = iso(0, 0, -4);
    for (let x = -22; x <= 22; x += 2) { const p = iso(x, 0, -6); ell(p[0], p[1], 4, 2, l0); }
    // Wrapped leather grip + golden pommel floating over velvet display
    for (let i = 0; i <= 14; i++) {
      const p = iso(-24 + i * 0.9, 0, 2 + i * 0.4);
      ell(p[0], p[1], 2.5, 2.5, i % 3 === 0 ? g1 : l0);
    }
    const pm = iso(-25, 0, 2); ell(pm[0], pm[1], 4, 4, g0); px(pm[0] - 1, pm[1] - 1, g1);
    // Slender silver rapier blade angling upward-right across isometric axis
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const p = iso(-8 + t * 34, 0, 8 + t * 18);
      const shine = (f < 36 && Math.abs(t - gl) < 0.08);
      ell(p[0], p[1], 2 - t * 1.1, 1.8 - t * 0.9, shine ? W : (t > 0.7 ? s2 : s1));
      px(p[0], p[1] + 1, s0);
    }
    // Ornate swept-hilt basket guard cage
    const gd = iso(-9, 0, 8);
    ell(gd[0], gd[1], 8, 9, s0); ell(gd[0], gd[1], 6, 7, 0);
    for (let k = -9; k <= 9; k++) { const q = iso(-9, k, 8); px(q[0], q[1], s2); }
    ell(gd[0], gd[1], 3.5, 3.5, g1);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return silver_rapier_guard_iso;
},
function(){
const ripe_pomegranate_split_iso = (() => {
  // 宝石粒の真っ赤なザクロ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#260c14"), r0 = C("#5c0f1e"), r1 = C("#b01e38"), r2 = C("#e8425e"), r3 = C("#ff96a3");
  const p0 = C("#f7ebd0"), a0 = C("#7a0822"), a1 = C("#d91c48"), W = C("#fff2f5");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const seeds = [[-6, 14, 18], [0, 17, 23], [6, 14, 19], [-4, 18, 12], [4, 18, 13], [0, 19, 17], [-8, 13, 25], [6, 13, 25]];
  const iso = (x, y, z) => [40 + (x - y), 60 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const bob = Math.sin(f * Math.PI * 2 / N) * 1.4;
    out.fill(0);
    // Larger plump crimson pomegranate (~76% occ)
    for (let z = 0; z <= 42; z += 0.8) {
      const t = z / 42;
      const r = 27 * Math.sin(Math.pow(t, 0.72) * Math.PI);
      const p = iso(0, 0, z + bob);
      ell(p[0], p[1], r, r * 0.65, r0);
      ell(p[0] - 1, p[1] - 1, r * 0.88, r * 0.56, r1);
      ell(p[0] - 5, p[1] - 2, r * 0.45, r * 0.35, t > 0.65 ? r3 : r2);
    }
    const cr = iso(0, 0, 44 + bob);
    for (const ox of [-5, 0, 5]) ell(cr[0] + ox, cr[1] - 3, 3.2, 5, ox < 0 ? r2 : r1);
    const cv0 = iso(5, 18, 19 + bob);
    ell(cv0[0], cv0[1], 14, 13, p0);
    ell(cv0[0], cv0[1], 11.5, 10.5, a0);
    seeds.forEach(([sx, sy, sz], i) => {
      const p = iso(sx + 5, sy, sz + bob);
      ell(p[0], p[1], 3.1, 3.1, a1);
      if ((f + i * 7) % 24 < 6) px(p[0] - 1, p[1] - 1, W);
    });
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ripe_pomegranate_split_iso;
},
function(){
const forged_garden_trowel_iso = (() => {
  // 鍛造の園芸スコップ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1c1a1c"), i0 = C("#262b36"), i1 = C("#5c667a"), i2 = C("#a8b4c9"), W = C("#f7faff");
  const w0 = C("#5c3518"), w1 = C("#a86e34"), w2 = C("#e0a860"), d0 = C("#4b301f");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 52 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Larger garden soil mound + bold trowel (~78% occ)
    const sl = iso(16, 3, -2); ell(sl[0], sl[1], 14, 7, d0);
    for (let u = -28; u <= -6; u += 0.85) {
      const p = iso(u, -2, 18 - (u + 28) * 0.25);
      ell(p[0], p[1], 4.4, 4.4, w0); ell(p[0] - 0.5, p[1] - 1, 3.2, 3.2, u < -20 ? w2 : w1);
    }
    for (let u = -6; u <= 25; u += 0.85) {
      const t = (u + 6) / 31;
      const hw = u < 2 ? 2.4 : Math.max(1.2, Math.sin(Math.pow(1 - t, 0.72) * Math.PI * 0.85) * 13);
      const p = iso(u, -2, 12.5 - t * 9);
      ell(p[0], p[1] + 1, hw, hw * 0.56, i0);
      ell(p[0], p[1], hw * 0.9, hw * 0.46, i1);
      if (t > 0.2 && t < 0.7) ell(p[0] - 1, p[1] - 0.5, hw * 0.45, hw * 0.25, i2);
    }
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const dp = iso(16 + k * 2, 0, 12 - u * 14);
      px(dp[0], dp[1], d0);
    }
    if (f < 30) {
      const gp = iso(4 + (f / 30) * 18, -2, 11 - (f / 30) * 8);
      px(gp[0], gp[1], W); px(gp[0] + 1, gp[1], W); px(gp[0], gp[1] - 1, W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return forged_garden_trowel_iso;
},
function(){
const teacup_mimic_imp_iso = (() => {
  // ティーカップのいたずら妖精（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1c1824"), p0 = C("#a8b4cf"), p1 = C("#e4ebf7"), W = C("#ffffff");
  const g0 = C("#996c16"), g1 = C("#f0c858"), f0 = C("#df587d"), i0 = C("#24123b"), i1 = C("#4b2373"), e0 = C("#ffe459"), h0 = C("#d4537c");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 58 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const peek = 0.45 + (Math.sin(ph) * 0.5 + 0.5) * 0.55;
    const lift = peek * 12;
    out.fill(0);
    // Porcelain saucer dish
    const sc = iso(0, 0, 1); ell(sc[0], sc[1] + 2, 27, 13, p0); ell(sc[0], sc[1], 27, 13, W); ell(sc[0], sc[1], 22, 10, g1); ell(sc[0], sc[1], 20, 9, p1);
    // Cup handle extending toward right
    const hd = iso(16, -3, 14); ell(hd[0], hd[1], 6, 8, W); ell(hd[0], hd[1], 3, 5, 0);
    // Solid porcelain teacup walls painted with dainty blossoms
    for (let z = 3; z <= 22; z += 0.8) {
      const r = 12 + (z / 22) * 5.5;
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.48, z > 20 ? g1 : p0);
      ell(p[0] - 1, p[1], r * 0.9, r * 0.42, z > 20 ? g1 : W);
    }
    const fl = iso(1, 16, 12); ell(fl[0], fl[1], 2.5, 2.5, f0); px(fl[0], fl[1], g1);
    // Dark mischievous imp hiding inside teacup & lifting porcelain lid
    for (let z = 21; z <= 21 + lift; z += 0.9) {
      const p = iso(0, 0, z); ell(p[0], p[1], 15, 7, i0); ell(p[0] - 2, p[1], 10, 5, i1);
    }
    const e1 = iso(-4, 13, 21 + lift * 0.45), e2 = iso(5, 12, 21 + lift * 0.45);
    ell(e1[0], e1[1], 2.5, 2.5, e0); px(e1[0], e1[1], K);
    ell(e2[0], e2[1], 2.5, 2.5, e0); px(e2[0], e2[1], K);
    const hr1 = iso(-11, 5, 23 + lift), hr2 = iso(11, -3, 23 + lift);
    ell(hr1[0], hr1[1], 2, 3.5, h0); ell(hr2[0], hr2[1], 2, 3.5, h0);
    // Lifted porcelain lid & gold knob floating above imp
    const lid = iso(0, 0, 23 + lift);
    ell(lid[0], lid[1] + 1, 18.5, 8.5, g1);
    ell(lid[0], lid[1] - 1, 18, 8, W);
    ell(lid[0], lid[1] - 4, 11, 4.8, p1);
    ell(lid[0], lid[1] - 7, 3.5, 3, g0); px(lid[0] - 1, lid[1] - 8, g1);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return teacup_mimic_imp_iso;
},
function(){
const potter_shaping_vase_iso = (() => {
  // ろくろで壺を挽く陶芸家（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#211814"), h0 = C("#4a2d20"), s0 = C("#c99472"), s1 = C("#f5cdb0");
  const sh0 = C("#355c78"), sh1 = C("#6196b8"), a0 = C("#9e7042"), a1 = C("#d4ab82");
  const c0 = C("#7a442d"), c1 = C("#b56b48"), c2 = C("#e09972"), m0 = C("#566073"), m1 = C("#cbd4e4");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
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
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const shape = Math.sin(ph) * 1.5;
    out.fill(0);
    // Potter standing gently behind wheel (apron + head)
    box(-10, -14, 6, 14, 10, 20, sh1, a1, a0);
    const hd = iso(-3, -9, 32); ell(hd[0], hd[1], 7, 7, s1); ell(hd[0], hd[1] - 4, 7, 4, h0);
    px(hd[0] - 2, hd[1], K); px(hd[0] + 2, hd[1], K);
    // Wooden pottery wheel pedestal + spinning metal wheel plate
    box(-8, -2, 0, 16, 16, 6, a0, a1, a0);
    const wh = iso(2, 6, 8);
    ell(wh[0], wh[1] + 2, 16, 8, m0); ell(wh[0], wh[1], 16, 8, m1);
    const tk = iso(2 + Math.cos(ph * 2) * 13, 6 + Math.sin(ph * 2) * 13, 8);
    px(tk[0], tk[1], K);
    // Spinning terracotta clay vase expanding gently
    const topZ = 24 + shape;
    for (let z = 9; z <= topZ; z += 0.8) {
      const t = (z - 9) / (topZ - 9);
      const r = 4.5 + Math.sin(t * Math.PI) * (5 + shape * 0.6);
      const p = iso(2, 6, z);
      ell(p[0], p[1], r, r * 0.45, c0);
      ell(p[0] - 1, p[1], r * 0.85, r * 0.36, Math.sin(z * 1.4 - ph * 4) > 0 ? c2 : c1);
    }
    const op = iso(2, 6, topZ + 1); ell(op[0], op[1], 4, 2, K);
    // Potter's hands cradling spinning vase sides
    const hL = iso(-6, 5, 16 + Math.cos(ph) * 2), hR = iso(10, 5, 16 + Math.cos(ph) * 2);
    ell(hL[0], hL[1], 2.5, 2.5, s1); ell(hR[0], hR[1], 2.5, 2.5, s0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return potter_shaping_vase_iso;
},
function(){
const bookmark_ribbon_pop_iso = (() => {
  // しおりが弾むブックマークUI（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1c2033"), p0 = C("#b5c2d9"), p1 = C("#e8eef8"), W = C("#ffffff"), l0 = C("#c6d1e5");
  const r0 = C("#8c192b"), r1 = C("#e0384e"), r2 = C("#ff808e"), g0 = C("#ffe266");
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
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const t = f / N;
    const pop = t < 0.3 ? Math.sin(t / 0.3 * Math.PI) * 7 : 0;
    out.fill(0);
    // Crisp isometric 3D white article page block
    box(-18, -16, 0, 36, 32, 8, W, p1, p0);
    // Subtle skeleton text lines across page face
    for (const ty of [-9, -1, 7]) box(-13, ty, 8, 22, 2.5, 0.5, l0, l0, l0);
    // Raised glossy crimson swallowtail ribbon draping down front edge
    const rz = 9 + pop;
    box(3, -17, rz, 10, 26, 2, r2, r1, r0);
    box(3, 9, rz - 8, 10, 2, 10, r1, r1, r0);
    // Popping golden sparkle cross above ribbon
    if (t < 0.5) {
      const sp = iso(8, -6, rz + 7);
      px(sp[0], sp[1], W); px(sp[0] - 2, sp[1], g0); px(sp[0] + 2, sp[1], g0);
      px(sp[0] - 1, sp[1], g0); px(sp[0] + 1, sp[1], g0);
      px(sp[0], sp[1] - 2, g0); px(sp[0], sp[1] + 2, g0);
      px(sp[0], sp[1] - 1, g0); px(sp[0], sp[1] + 1, g0);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return bookmark_ribbon_pop_iso;
},
function(){
const hedgehog_curled_peek_iso = (() => {
  // 丸まって顔を出すハリネズミ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#211610"), q0 = C("#3d2518"), q1 = C("#784c2f"), q2 = C("#c49a6c");
  const f0 = C("#c9a27e"), f1 = C("#f5e3c6"), p0 = C("#e89aa0"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 58 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const tw = Math.sin(f * Math.PI * 2 / N * 4) * 1.4;
    const blink = f >= 20 && f <= 23;
    out.fill(0);
    // Larger adorable hedgehog (~76% occ) with bolder cream-tipped spines
    for (const [fx, fy] of [[-6, 18], [9, 17]]) { const p = iso(fx, fy, 1); ell(p[0], p[1], 4, 2.5, p0); }
    for (let z = 2; z <= 35; z += 0.8) {
      const t = (z - 2) / 33;
      const r = 26 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.9);
      const p = iso(-2, -2, z);
      ell(p[0], p[1], r, r * 0.65, q0);
      ell(p[0] - 1, p[1] - 1, r * 0.88, r * 0.56, q1);
    }
    for (const [qx, qy, qz] of [[-16, -10, 22], [-6, -16, 30], [8, -16, 28], [-19, 3, 16], [-8, -5, 34], [4, -8, 33], [14, -5, 24], [-14, 10, 22]]) {
      const p = iso(qx, qy, qz); ell(p[0], p[1], 2.2, 2.2, q2);
    }
    const fc = iso(11, 13, 14);
    ell(fc[0], fc[1], 14, 12.5, f0);
    ell(fc[0] - 1, fc[1] - 1, 12, 11, f1);
    ell(fc[0] - 10, fc[1] - 9, 4, 4, f1); ell(fc[0] + 10, fc[1] - 9, 4, 4, f0);
    ell(fc[0] - 10, fc[1] - 9, 1.8, 1.8, p0);
    if (blink) {
      px(fc[0] - 5, fc[1] - 1, K); px(fc[0] - 4, fc[1] - 1, K); px(fc[0] - 3, fc[1] - 1, K);
      px(fc[0] + 3, fc[1] - 1, K); px(fc[0] + 4, fc[1] - 1, K); px(fc[0] + 5, fc[1] - 1, K);
    } else {
      ell(fc[0] - 4.5, fc[1] - 1, 2.2, 2.2, K); px(fc[0] - 5, fc[1] - 2, W);
      ell(fc[0] + 4.5, fc[1] - 1, 2.2, 2.2, K); px(fc[0] + 4, fc[1] - 2, W);
    }
    ell(fc[0] + tw * 0.5, fc[1] + 5, 2.8, 2.2, K); px(fc[0] - 1, fc[1] + 4, W);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return hedgehog_curled_peek_iso;
},
function(){
const fluffy_souffle_pancake_iso = (() => {
  // 厚焼きスフレパンケーキ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#2e1a10"), p0 = C("#b5c2d9"), W = C("#ffffff");
  const c0 = C("#d49c4b"), c1 = C("#f7d586"), t0 = C("#9e521e"), t1 = C("#cf782e");
  const b0 = C("#f5cf38"), b1 = C("#fff6a8"), s0 = C("#b85810"), s1 = C("#f5a624");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const j1 = Math.sin(ph * 2) * 1.4, j2 = Math.sin(ph * 2 - 0.6) * 2.4;
    out.fill(0);
    // Ceramic dessert plate
    ell(40, 58, 30, 14, p0); ell(40, 55, 29, 13, W);
    // Two tall fluffy souffle pancake stacks jiggling independently
    const cake = (cx, cy, r, h) => {
      for (let z = 0; z <= h; z += 0.8) {
        ell(cx, cy - z, r, r * 0.44, z < 2 ? c0 : c1);
      }
      ell(cx, cy - h, r, r * 0.44, t1);
      ell(cx - 2, cy - h - 0.5, r * 0.72, r * 0.3, t0);
    };
    cake(40 + j1, 52, 20, 11);
    cake(40 + j2, 39, 19, 11);
    // Glossy maple syrup drizzle cascading over top edges
    const tx = 40 + j2, ty = 28;
    ell(tx, ty, 13, 5.5, s1);
    for (const [dx, len] of [[-11, 7], [-3, 10], [6, 8], [11, 5]]) {
      for (let j = 0; j < len; j++) { px(tx + dx, ty + 2 + j, s0); px(tx + dx + 1, ty + 2 + j, s1); }
    }
    // Melting golden butter pat wobbling on top
    ell(tx - 1, ty - 2, 6, 3.2, b0); ell(tx - 1, ty - 4, 6, 3.2, b1); px(tx - 3, ty - 5, W);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return fluffy_souffle_pancake_iso;
},
function(){
const pointing_finger_spark_iso = (() => {
  // ひらめきを指す人差し指（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#2e1812"), s0 = C("#b57350"), s1 = C("#e8aa7e"), s2 = C("#ffd9b8");
  const c0 = C("#2e5c94"), c1 = C("#6199d4"), y0 = C("#e8a21e"), y1 = C("#ffe252"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 60 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const bob = Math.sin(ph * 2) * 2;
    out.fill(0);
    // Blue shirt cuff cylinder at wrist base
    for (let z = 0; z <= 8; z += 0.9) { const p = iso(0, 0, z + bob); ell(p[0], p[1], 11, 5.5, z < 3 ? c0 : c1); }
    // Sculpted palm rising upward in 3D isometric space
    for (let z = 8; z <= 22; z += 0.9) {
      const p = iso(0, 0, z + bob);
      ell(p[0], p[1], 12, 7, s0); ell(p[0] - 1, p[1], 10, 5.8, s1); ell(p[0] - 3, p[1], 5, 3.5, s2);
    }
    // Curled fingers folded beside palm
    for (const [fx, fy] of [[5, 3], [9, -2], [11, -7]]) {
      const p = iso(fx, fy, 19 + bob); ell(p[0], p[1], 3.8, 5, s1); px(p[0] - 1, p[1] - 2, s2);
    }
    // Raised index finger pointing skyward toward spark
    for (let z = 20; z <= 37; z += 0.8) {
      const p = iso(-4, 2, z + bob);
      ell(p[0], p[1], 4.8, 3, z > 35 ? W : s2);
    }
    // Radiant golden eureka star hovering above fingertip
    const sp = iso(-4, 2, 46 + bob * 0.5);
    const pulse = 5 + Math.sin(ph * 2) * 1.5;
    for (let d = -Math.round(pulse); d <= Math.round(pulse); d++) {
      px(sp[0] + d, sp[1], y1); px(sp[0], sp[1] + d, y1);
    }
    ell(sp[0], sp[1], 2.5, 2.5, W);
    for (const [ox, oy] of [[-7, -5], [7, -5], [-9, 2], [9, 2]]) px(sp[0] + ox, sp[1] + oy, y0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pointing_finger_spark_iso;
}
]);
