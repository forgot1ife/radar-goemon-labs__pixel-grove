window.pixelBatch("6731-iso",[
function(){
const painted_nesting_doll_iso = (() => {
  // マトリョーシカ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#261214"), r0 = C("#781822"), r1 = C("#cc2e3d"), r2 = C("#ff7878");
  const y0 = C("#f7cf48"), s0 = C("#ffe0c4"), p0 = C("#ff91a8"), W = C("#fff6e8"), b0 = C("#3572c4"), b1 = C("#78b0f0");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 62 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const open = 0.25 + (Math.sin(f * Math.PI * 2 / N) * 0.5 + 0.5) * 0.75;
    const lift = open * 9;
    out.fill(0);
    // Painted wooden matryoshka lower skirt cylinder
    for (let z = 0; z <= 19; z += 0.8) {
      const r = 13 + Math.sin((z / 19) * Math.PI * 0.75) * 3;
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.5, z > 17 ? y0 : r0);
      ell(p[0] - 1, p[1], r * 0.88, r * 0.44, z > 17 ? y0 : r1);
    }
    const ap = iso(2, 13, 9); ell(ap[0], ap[1], 7, 7, W); ell(ap[0], ap[1], 3, 3, r1); px(ap[0], ap[1], y0);
    // Smaller blue-scarfed sister doll peeking from inside open seam
    for (let z = 18; z <= 22 + lift * 0.6; z += 0.9) {
      const p = iso(0, 0, z); ell(p[0], p[1], 7, 4, z > 20 ? b1 : b0);
    }
    const sis = iso(2, 4, 21 + lift * 0.55); ell(sis[0], sis[1], 4, 3.5, s0); px(sis[0] - 1, sis[1], K); px(sis[0] + 1, sis[1], K);
    // Top hollow painted headscarf half lifting cleanly
    for (let z = 19; z <= 39; z += 0.8) {
      const t = (z - 19) / 20;
      const r = 14.5 * Math.sqrt(Math.max(0.15, 1 - t * t * 0.85));
      const p = iso(0, 0, z + lift);
      ell(p[0], p[1], r, r * 0.52, z < 21 ? y0 : r0);
      ell(p[0] - 1, p[1], r * 0.88, r * 0.45, z < 21 ? y0 : (t > 0.6 ? r2 : r1));
    }
    // Rosy porcelain face framed inside lifted red scarf
    const fc = iso(3, 10, 29 + lift);
    ell(fc[0], fc[1], 7.5, 6.5, s0);
    px(fc[0] - 3, fc[1] - 1, K); px(fc[0] + 2, fc[1] - 1, K);
    px(fc[0] - 4, fc[1] + 2, p0); px(fc[0] + 3, fc[1] + 2, p0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return painted_nesting_doll_iso;
},
function(){
const brass_wall_sconce_lamp_iso = (() => {
  // 壁掛け真鍮燭台（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#26190d"), b0 = C("#6b4614"), b1 = C("#ba8228"), b2 = C("#f0c858");
  const g0 = C("#c98834"), g1 = C("#ffd678"), g2 = C("#fff6c4"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const line = (x0, y0, x1, y1, r, c) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c); } };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [39 + (x - y), 57 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const glow = Math.sin(f * Math.PI * 2 / N) * 0.5 + 0.5;
    out.fill(0);
    // Larger classical brass wall sconce (~78% occ)
    const bp = iso(-17, 0, 18); ell(bp[0], bp[1], 8.5, 22, b0); ell(bp[0] - 1, bp[1], 6.5, 19.5, b1);
    px(bp[0], bp[1] - 16, b2); px(bp[0], bp[1] + 16, b0);
    const p0 = iso(-15, 0, 12), p1 = iso(0, 0, 4), p2 = iso(12, 0, 13);
    line(p0[0], p0[1], p1[0], p1[1], 2.6, b1);
    line(p1[0], p1[1], p2[0], p2[1], 2.6, b2);
    ell(p2[0], p2[1] + 2, 12, 6, b0); ell(p2[0], p2[1], 12, 6, b2);
    ell(p2[0], p2[1] - 16, 17 + glow * 3, 17 + glow * 3, g0);
    for (let z = 14; z <= 38; z += 0.7) {
      const t = (z - 14) / 24;
      const r = 12.5 * Math.sin(Math.pow(t, 0.85) * Math.PI * 0.78 + 0.25);
      const p = iso(12, 0, z);
      ell(p[0], p[1], r, r * 0.55, glow > 0.4 ? g2 : g1);
      if (r > 4) ell(p[0] - 2, p[1], r * 0.45, r * 0.3, W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_wall_sconce_lamp_iso;
},
function(){
const striped_bowling_pin_iso = (() => {
  // 赤い二本線のボウリングピン（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#261c24"), w0 = C("#a8b2c4"), w1 = C("#e4ebf5"), W = C("#ffffff");
  const r0 = C("#8c1624"), r1 = C("#de3142"), sh = C("#3d4454");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 64 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const tilt = Math.sin(f * Math.PI * 2 / N) * 0.14;
    out.fill(0);
    // Contact shadow pad
    ell(40, 64, 15, 7, sh);
    // Teetering 3D isometric maple bowling pin with classic double red neck stripes
    for (let z = 0; z <= 48; z += 0.7) {
      const t = 1 - z / 48;
      let r;
      if (t < 0.22) r = 6.5 * Math.sin(Math.pow(t / 0.22, 0.72) * Math.PI * 0.65);
      else if (t < 0.42) r = 6 - Math.sin((t - 0.22) / 0.2 * Math.PI) * 1.4;
      else r = 6 + Math.sin(Math.pow((t - 0.42) / 0.58, 0.85) * Math.PI * 0.82) * 8.5;
      const stripe = (t >= 0.28 && t <= 0.34) || (t >= 0.38 && t <= 0.44);
      const p = iso(Math.sin(tilt) * z, 0, Math.cos(tilt) * z);
      ell(p[0], p[1], r, r * 0.5, stripe ? r0 : w0);
      ell(p[0] - 1, p[1], r * 0.86, r * 0.44, stripe ? r1 : w1);
      if (!stripe && r > 3) ell(p[0] - r * 0.35, p[1] - 0.5, r * 0.28, r * 0.22, W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return striped_bowling_pin_iso;
},
function(){
const wooden_ocarina_blue_iso = (() => {
  // 青い陶器のオカリナ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#0e182e"), b0 = C("#163878"), b1 = C("#2660bd"), b2 = C("#5c9ef0"), b3 = C("#aed6ff");
  const g0 = C("#f0cf52"), n0 = C("#78dcff"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 54 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Larger glazed cobalt ceramic ocarina (~76% occ)
    for (let x = -25; x <= 25; x += 0.85) {
      const t = (x + 25) / 50;
      const r = t > 0.72 ? (1 - t) / 0.28 * 11 : 16.5 * Math.sin(Math.pow(t / 0.72, 0.7) * Math.PI * 0.85) + 2.5;
      const p = iso(x, 0, 10);
      ell(p[0], p[1] + 2, r, r * 0.65, b0);
      ell(p[0], p[1], r, r * 0.65, Math.abs(x - 7) < 2 ? g0 : (t > 0.35 && t < 0.6 ? b2 : b1));
      if (r > 7) ell(p[0] - 2.5, p[1] - 4, r * 0.35, r * 0.25, b3);
    }
    for (let y = 7; y <= 21; y += 0.85) { const p = iso(-5, y, 11); ell(p[0], p[1], 5.5, 4.8, y > 17 ? b2 : b1); }
    for (const [hx, hy] of [[-11, 2.5], [-4, -1.5], [2.5, 1], [-6, -6]]) {
      const p = iso(hx, hy, 18.5); ell(p[0], p[1], 2.5, 1.7, K);
    }
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const p = iso(-8, 19, 19 + u * 24);
      ell(p[0], p[1], 2.6, 2, k === 0 ? W : n0);
      for (let j = -7; j <= 0; j++) px(p[0] + 2, p[1] + j, n0);
      px(p[0] + 3, p[1] - 6, n0);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_ocarina_blue_iso;
},
function(){
const folded_indigo_fabric_iso = (() => {
  // 藍染め絞りの反物ロール（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#0d1529"), i0 = C("#12244b"), i1 = C("#214282"), i2 = C("#3d68b5"), w0 = C("#d4e2f7"), c0 = C("#996e3c");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    out.fill(0);
    // Unrolled shibori-dyed indigo cloth draping forward in gentle wave
    for (let y = 0; y <= 22; y += 0.8) {
      const wave = Math.sin(ph - y * 0.25) * 1.4;
      for (let x = -18; x <= 14; x += 0.8) {
        const p = iso(x, y, wave);
        const dot = (Math.abs((x + 20) % 7 - 3.5) + Math.abs((y + 4) % 7 - 3.5)) < 1.5;
        px(p[0], p[1], dot ? w0 : (wave > 0 ? i2 : i1));
        if (y > 21) px(p[0], p[1] + 1, i0);
      }
    }
    // Thick rolled horizontal bolt cylinder along rear edge
    for (let x = -18; x <= 14; x += 0.8) {
      const p = iso(x, -2, 10);
      ell(p[0], p[1], 7, 10, i0);
      ell(p[0] - 1, p[1] - 1, 6, 8.5, ((Math.floor((x + 20) / 5) % 2) === 0 ? i1 : i2));
      const dot = (Math.abs((x + 20) % 7 - 3.5) < 1.2);
      if (dot) px(p[0] - 1, p[1] - 4, w0);
    }
    // Spiral end cross-section facing front-right (+x)
    const end = iso(14, -2, 10);
    ell(end[0], end[1], 6.5, 9.5, w0);
    ell(end[0], end[1], 5, 7.5, i1);
    ell(end[0], end[1], 3.5, 5, w0);
    ell(end[0], end[1], 1.8, 2.5, c0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return folded_indigo_fabric_iso;
},
function(){
const wooden_honey_dipper_jar_iso = (() => {
  // 蜂蜜瓶とハニーディッパー（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#26180a"), w0 = C("#5c3514"), w1 = C("#a86e34"), w2 = C("#e0aa64");
  const h0 = C("#9c520a"), h1 = C("#e3961c"), h2 = C("#ffd64d"), h3 = C("#fff6b0"), g0 = C("#d4eef7"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const line = (x0, y0, x1, y1, r, c) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c); } };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 62 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const lift = Math.sin(f * Math.PI * 2 / N) * 2.5;
    out.fill(0);
    // Amber glass honey jar body
    for (let z = 0; z <= 22; z += 0.8) {
      const r = 13 + Math.sin((z / 22) * Math.PI) * 5;
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.48, z > 19 ? g0 : h0);
      ell(p[0] - 1, p[1], r * 0.88, r * 0.42, z > 19 ? g0 : h1);
      ell(p[0] - 4, p[1], r * 0.45, r * 0.25, z > 19 ? W : h2);
    }
    // Open honey rim meniscus
    const rm = iso(0, 0, 22); ell(rm[0], rm[1], 14, 6.5, g0); ell(rm[0], rm[1], 11.5, 5.2, h2);
    // Vertical glass highlight gleam
    for (let z = 4; z <= 18; z++) { const p = iso(-11, 8, z); px(p[0], p[1], W); }
    // Dripping golden honey thread descending into jar
    const dp = iso(0, 0, 34 + lift);
    line(dp[0], dp[1] + 5, rm[0], rm[1], 1.4, h2);
    const du = (f % 24) / 24;
    ell(rm[0], dp[1] + 5 + du * (rm[1] - dp[1] - 5), 1.8, 2.2, h3);
    // Grooved wooden honey dipper head + angled handle
    const end = iso(14, -8, 46 + lift);
    line(dp[0], dp[1], end[0], end[1], 1.8, w1);
    for (let k = -5; k <= 5; k += 2) {
      const r = 6 - Math.abs(k) * 0.5;
      ell(dp[0], dp[1] + k, r, r * 0.48, k > 0 ? h2 : (Math.abs(k) % 4 === 0 ? w0 : w2));
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_honey_dipper_jar_iso;
},
function(){
const electric_spark_ring_iso = (() => {
  // 黄色い雷撃リング（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#261c08"), y0 = C("#c98a0c"), y1 = C("#ffd633"), b0 = C("#42b8ff"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const line = (x0, y0, x1, y1, r, c) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c); } };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const hash = (a, b) => Math.sin(a * 12.9898 + b * 78.233) * 43758.5453 % 1;
  const iso = (x, y, z) => [40 + (x - y), 46 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const step = Math.floor(f / 2), rot = f * Math.PI * 2 / N;
    out.fill(0);
    // Compact crackling isometric electric ring (~80% occ)
    const segs = 20, pts = [];
    for (let i = 0; i < segs; i++) {
      const a = rot + i * Math.PI * 2 / segs;
      const r = 17 + (hash(i, step) - 0.5) * 4.5;
      const z = (hash(i + 9, step) - 0.5) * 6.5;
      pts.push(iso(Math.cos(a) * r, Math.sin(a) * r, z));
    }
    for (let i = 0; i < segs; i++) { const a = pts[i], b = pts[(i + 1) % segs]; line(a[0], a[1], b[0], b[1], 2.2, y0); }
    for (let i = 0; i < segs; i++) { const a = pts[i], b = pts[(i + 1) % segs]; line(a[0], a[1], b[0], b[1], 1.3, y1); }
    for (let i = 0; i < segs; i++) { const a = pts[i], b = pts[(i + 1) % segs]; line(a[0], a[1], b[0], b[1], 0.6, W); }
    const core = iso(0, 0, 8 + Math.sin(rot * 2) * 2.5);
    ell(core[0], core[1], 4, 4, b0); ell(core[0], core[1], 2.2, 2.2, W);
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 8) % 24) / 24, a = k * 1.05 + rot * 0.5;
      const sp = iso(Math.cos(a) * (19 + u * 4), Math.sin(a) * (19 + u * 4), 5 - u * 8);
      px(sp[0], sp[1], k % 2 ? W : b0);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return electric_spark_ring_iso;
},
function(){
const shield_buff_badge_icon_iso = (() => {
  // 防御アップ紋章UI（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#10172b"), s0 = C("#566680"), s1 = C("#b5c6de"), s2 = C("#edf4ff");
  const b0 = C("#163d7a"), b1 = C("#2d73cf"), b2 = C("#6ec4fa"), b3 = C("#c4f0ff"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 46 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const bob = Math.sin(ph) * 2;
    const sweep = ((f % 36) / 36) * 44 - 22;
    out.fill(0);
    // Larger beveled 3D isometric kite shield (~76% occ)
    for (let z = 0; z <= 8; z += 0.85) {
      const top = z >= 7.1;
      for (let lx = -19; lx <= 19; lx += 0.7) for (let ly = -19; ly <= 21; ly += 0.7) {
        const t = (ly + 19) / 40;
        const hw = t < 0.45 ? 19 : 19 * Math.cos(((t - 0.45) / 0.55) * Math.PI * 0.5);
        if (Math.abs(lx) > hw) continue;
        const border = Math.abs(lx) > hw - 3.5 || ly < -15.5;
        const p = iso(lx, ly, z + bob);
        let col;
        if (!top) col = border ? s0 : b0;
        else if (border) col = lx < 0 ? s2 : s1;
        else col = lx < 0 ? b2 : b1;
        if (top && f < 36 && Math.abs(lx + ly - sweep) < 3.2) col = W;
        px(p[0], p[1], col);
      }
    }
    const az = 9 + bob;
    for (let ly = -12; ly <= 12; ly += 0.75) {
      const hw = ly < -1 ? (ly + 12) * 0.92 : 4;
      for (let lx = -hw; lx <= hw; lx += 0.75) {
        const p = iso(lx, ly, az); px(p[0], p[1], Math.sin(ph * 2) > 0 ? W : b3);
      }
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return shield_buff_badge_icon_iso;
},
function(){
const wooden_canal_barge_iso = (() => {
  // 運河の平底船（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#182026"), r0 = C("#781b22"), r1 = C("#c4333a"), g0 = C("#1b4d30"), g1 = C("#368a52"), y0 = C("#f0c23c");
  const a0 = C("#1a4d82"), a1 = C("#3582c4"), a2 = C("#78ccf2"), W = C("#f2faff"), f0 = C("#ff7894"), s0 = C("#2d3642"), s1 = C("#78b0d9");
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
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const bob = Math.sin(ph) * 1.6;
    out.fill(0);
    // Blue canal water slab block
    box(-21, -13, -6, 42, 26, 6, a1, a0, a0);
    for (let k = 0; k < 5; k++) { const p = iso(-14 + k * 7, 8 + Math.sin(ph * 2 + k) * 2, 0.4); px(p[0], p[1], a2); px(p[0] + 1, p[1], W); }
    // Heritage red flat-bottomed canal barge hull
    box(-18, -7, bob, 36, 14, 5, y0, r1, r0);
    // Green narrowboat cabin with brass portholes
    box(-12, -6, 5 + bob, 24, 12, 8, r1, g1, g0);
    for (const wx of [-6, 1, 7]) { const p = iso(wx, 6.2, 9 + bob); ell(p[0], p[1], 1.8, 1.8, s1); }
    // Small roof flower box & chimney stove pipe
    box(-3, -3, 13 + bob, 9, 6, 3, g1, r0, r0);
    const fl = iso(1, 0, 17 + bob); ell(fl[0], fl[1], 2.5, 2, f0); px(fl[0] + 2, fl[1] - 1, y0);
    box(-10, -2, 13 + bob, 3, 4, 6, s0, s0, s0);
    const pu = (f % 24) / 24;
    const sm = iso(-9 - pu * 8, 0, 21 + bob + pu * 8); ell(sm[0], sm[1], 2 + pu * 1.5, 1.5 + pu, W);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_canal_barge_iso;
},
function(){
const stone_well_bucket_roof_iso = (() => {
  // 釣瓶の石積み井戸（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1c1a1c"), s0 = C("#4b505c"), s1 = C("#828a9c"), s2 = C("#c4cdd9");
  const w0 = C("#4b2c17"), w1 = C("#8c5c33"), w2 = C("#c9945d");
  const r0 = C("#6e2e24"), r1 = C("#b54d38"), r2 = C("#e07c5e"), a0 = C("#1d548c"), a1 = C("#78d4ff"), rp = C("#dfd0a4");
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
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const iso = (x, y, z) => [40 + (x - y), 60 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const lift = Math.sin(f * Math.PI * 2 / N) * 0.5 + 0.5;
    out.fill(0);
    // Cylindrical cobbled stone well base
    for (let z = 0; z <= 15; z += 0.8) {
      const p = iso(0, 0, z);
      ell(p[0], p[1], 16, 8.2, z > 13 ? s2 : s0);
      ell(p[0] - 1, p[1], 14, 7.2, (Math.floor(z / 4) % 2) ? s2 : s1);
    }
    // Deep blue water shaft inside stone rim
    const top = iso(0, 0, 15.5); ell(top[0], top[1], 11.5, 5.8, a0);
    // Timber support posts rising on either side
    box(-14, -2, 14, 3, 4, 18, w2, w1, w0);
    box(11, -2, 14, 3, 4, 18, w2, w1, w0);
    // Hanging rope & dripping wooden bucket moving up and down
    const bz = 14 + lift * 9;
    for (let z = bz + 4; z <= 27; z++) { const p = iso(0, 0, z); px(p[0], p[1], rp); }
    for (let z = bz; z <= bz + 5; z += 0.8) { const p = iso(0, 0, z); ell(p[0], p[1], 4.2, 2.2, z === bz + 3 ? s2 : w1); }
    if (lift > 0.3) { const dp = iso(-1, 1, bz - (f % 12) * 0.4); px(dp[0], dp[1], a1); }
    // Crank bar & pitched shingled roof cap
    box(-12, -1, 25, 24, 2, 2, w2, w1, w0);
    poly([iso(-16, 12, 31), iso(0, 12, 42), iso(16, 12, 31)], r1);
    poly([iso(-16, -12, 31), iso(0, -12, 42), iso(0, 12, 42), iso(-16, 12, 31)], r2);
    poly([iso(0, -12, 42), iso(16, -12, 31), iso(16, 12, 31), iso(0, 12, 42)], r0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return stone_well_bucket_roof_iso;
}
]);
