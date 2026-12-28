window.pixelBatch("6741-iso",[
function(){
const feathered_ranger_hood_iso = (() => {
  // 羽根飾りの深緑フード（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#0e1c14"), g0 = C("#13301f"), g1 = C("#265938"), g2 = C("#56a36a"), d0 = C("#0a1410");
  const r0 = C("#991f2a"), r1 = C("#e8424d"), b0 = C("#f0c852"), W = C("#fff6d6");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 60 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sw = Math.sin(f * Math.PI * 2 / N) * 1.4;
    out.fill(0);
    // Larger draped ranger cloak & hood (~78% occ)
    for (let z = 0; z <= 17; z += 0.75) {
      const r = 26 - z * 0.55;
      const p = iso(sw * (1 - z / 17), 0, z);
      ell(p[0], p[1], r, r * 0.52, z < 2.5 ? b0 : g0);
      ell(p[0] - 1, p[1], r * 0.88, r * 0.46, z < 2.5 ? b0 : g1);
    }
    for (let z = 17; z <= 42; z += 0.75) {
      const t = (z - 17) / 25;
      const r = 18 * Math.sqrt(Math.max(0.15, 1 - t * t * 0.8));
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.65, g0);
      ell(p[0] - 1, p[1] - 0.5, r * 0.85, r * 0.55, t > 0.6 ? g2 : g1);
    }
    const op = iso(5, 12, 26); ell(op[0], op[1], 8.5, 9.5, d0);
    const cl = iso(4, 14, 14); ell(cl[0], cl[1], 3.5, 2.5, b0);
    for (let t = 0; t <= 22; t++) {
      const p = iso(12 + t * 0.35 + sw * 0.5, -2, 32 + t * 0.85);
      ell(p[0], p[1], 3 - t * 0.08, 2.2, t % 4 === 0 ? W : (t > 12 ? r1 : r0));
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return feathered_ranger_hood_iso;
},
function(){
const opening_cherry_blossom_iso = (() => {
  // 満開の桜一輪（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#381726"), p0 = C("#c45c7d"), p1 = C("#f599b8"), p2 = C("#ffd6e6"), p3 = C("#fff4f8");
  const c0 = C("#cf3a66"), g0 = C("#ffd94a"), b0 = C("#5c3a28");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const sw = Math.sin(ph) * 0.08;
    out.fill(0);
    // Small woody cherry blossom twig anchoring flower
    for (let t = -22; t <= 16; t += 0.9) { const p = iso(t, 4, 2); ell(p[0], p[1], 2.2, 1.8, b0); }
    // Five rounded sakura petals splayed gracefully in isometric perspective
    for (let k = 0; k < 5; k++) {
      const a = k * Math.PI * 2 / 5 + sw;
      for (let d = 4; d <= 16; d += 1.5) {
        const p = iso(Math.cos(a) * d, Math.sin(a) * d, 10 + d * 0.16);
        ell(p[0], p[1] + 2, 7.2, 4.4, p0);
        ell(p[0], p[1], 7, 4.2, d < 8 ? c0 : d < 12 ? p1 : p3);
      }
      const n = iso(Math.cos(a) * 19, Math.sin(a) * 19, 13); px(n[0], n[1], p0);
    }
    // Deep crimson blossom heart & delicate golden stamens
    const ct = iso(0, 0, 12); ell(ct[0], ct[1], 5, 3, c0);
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + sw;
      const st = iso(Math.cos(a) * 6, Math.sin(a) * 6, 17);
      px(st[0], st[1], g0);
    }
    // Single floating sakura petal drifting across blossom
    const u = f / N;
    const fp = iso(10 + Math.sin(u * Math.PI * 2) * 8, 6, 30 - u * 24);
    ell(fp[0], fp[1], 3, 2, p2);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return opening_cherry_blossom_iso;
},
function(){
const wooden_hand_plane_tool_iso = (() => {
  // 木製かんな道具（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#261a10"), w0 = C("#784b26"), w1 = C("#bd844b"), w2 = C("#ebd0a0"), w3 = C("#fff2d4");
  const s0 = C("#424b5c"), s1 = C("#8a97b0"), s2 = C("#dce4f2"), c0 = C("#e0c492"), c1 = C("#fff0d4");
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
  const iso = (x, y, z) => [40 + (x - y), 54 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sl = Math.sin(f * Math.PI * 2 / N) * 4;
    out.fill(0);
    // Smooth rectangular white oak plane block (kanna)
    box(-18 + sl, -8, 0, 36, 16, 10, w3, w2, w1);
    box(-2 + sl, -5, 10, 6, 10, 1, K, K, K);
    // Angled steel blade rising firmly from throat slot
    for (let z = 9; z <= 23; z += 0.8) {
      const p = iso(-1 + sl + (z - 9) * 0.45, 0, z);
      ell(p[0], p[1], 5, 2, z > 20 ? s2 : s1);
    }
    // Delicate curling wood shaving ribbon spiraling out of mouth
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const sx = -2 + sl - Math.sin(t * 5.2) * (6 - t * 3);
      const sz = 11 + t * 14 + Math.cos(t * 5.2) * 3;
      const p = iso(sx, 0, sz);
      ell(p[0], p[1], 2.2, 1.8, i % 2 ? c1 : c0);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_hand_plane_tool_iso;
},
function(){
const clockwork_beetle_bot_iso = (() => {
  // からくりカブトムシ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1c140e"), b0 = C("#5c3a16"), b1 = C("#b0782c"), b2 = C("#ebbc50"), b3 = C("#fff0a6");
  const c0 = C("#4b2e22"), c1 = C("#8c563a"), g0 = C("#ffd64d"), e0 = C("#38f2ff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const line = (x0, y0, x1, y1, r, c) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c); } };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 56 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const nod = Math.sin(ph) * 2.5;
    out.fill(0);
    // Larger clockwork rhinoceros beetle (~78% occ)
    for (const [lx, ly, sx, sy] of [[-10, 10, -15, 19], [0, 12, 0, 21], [11, 9, 14, 19], [-9, -11, -13, -18], [2, -11, 5, -19]]) {
      const a = iso(lx, ly, 8), b = iso(sx, sy, 0);
      line(a[0], a[1], b[0], b[1], 1.6, b0);
    }
    for (let x = -18; x <= 8; x += 0.85) {
      const t = (x + 18) / 26;
      const r = 13.5 * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.9) + 2.5;
      const p = iso(x, 0, 11);
      ell(p[0], p[1], r * 0.85, r * 0.85, b0);
      ell(p[0] - 1, p[1] - 2, r * 0.7, r * 0.65, b1);
      ell(p[0] - 2.5, p[1] - 4.5, r * 0.38, r * 0.32, b2);
    }
    const gr = iso(-7, 0, 25);
    ell(gr[0], gr[1], 7.5, 4, g0);
    for (let k = 0; k < 6; k++) { const a = ph * 2 + k * Math.PI / 3; px(gr[0] + Math.cos(a) * 8, gr[1] + Math.sin(a) * 4.2, b3); }
    ell(gr[0], gr[1], 2.5, 1.5, c0);
    const hd = iso(12, 0, 12); ell(hd[0], hd[1], 7.5, 7, c1);
    const ey = iso(15, 5, 12); ell(ey[0], ey[1], 2.3, 2.3, e0);
    for (let i = 0; i <= 21; i++) {
      const t = i / 21;
      const p = iso(15 + t * 10, 0, 13 + t * t * 21 + nod * t);
      ell(p[0], p[1], 2.9 - t * 1.5, 2.4 - t, t > 0.6 ? b3 : b2);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clockwork_beetle_bot_iso;
},
function(){
const florist_bouquet_girl_iso = (() => {
  // 花束のお花屋さん（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#26181c"), h0 = C("#4b2c1d"), h1 = C("#8c5234"), s0 = C("#d49c78"), s1 = C("#ffe0c4");
  const a0 = C("#1c5938"), a1 = C("#3d9960"), a2 = C("#78cc88"), p0 = C("#d4b482"), p1 = C("#f0dcb4");
  const t0 = C("#f04c6e"), t1 = C("#ffd147"), t2 = C("#ff91c2"), W = C("#fffcf2"), r0 = C("#ff8ca6");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 65 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sw = Math.sin(f * Math.PI * 2 / N) * 1.6;
    out.fill(0);
    // Larger charming florist character (~76% occ)
    const sh = iso(0, 0, 0); ell(sh[0], sh[1], 17, 8, a0);
    for (let z = 0; z <= 27; z += 0.75) {
      const r = 13.5 - z * 0.18;
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.52, z > 22 ? W : a0);
      ell(p[0] - 1, p[1], r * 0.86, r * 0.44, z > 22 ? W : a1);
    }
    const hd = iso(0, 0, 38); ell(hd[0], hd[1], 12, 12, h0); ell(hd[0] - 1, hd[1] - 1, 10.5, 10, h1);
    ell(hd[0] + 1, hd[1] + 2.5, 9, 7.8, s1);
    px(hd[0] - 2, hd[1] + 2, K); px(hd[0] + 5, hd[1] + 2, K);
    px(hd[0] - 3, hd[1] + 4.5, r0); px(hd[0] + 6, hd[1] + 4.5, r0);
    const bq = iso(6, 10, 17);
    for (let k = 0; k < 12; k++) ell(bq[0], bq[1] + 6 - k, 3.5 + k * 0.65, 3, k % 2 ? p1 : p0);
    ell(bq[0], bq[1] + 1, 3, 2.2, t0);
    for (const [ox, oy, c] of [[-6, -8, t0], [0, -11, t1], [6, -8, t2], [-3, -5, a2], [3, -5, a2]]) {
      ell(bq[0] + ox + sw, bq[1] + oy, 3.8, 3.8, c);
    }
    ell(bq[0] - 7, bq[1] + 1, 3, 3, s1); ell(bq[0] + 7, bq[1] + 1, 3, 3, s0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return florist_bouquet_girl_iso;
},
function(){
const search_magnifier_scan_iso = (() => {
  // 検索虫眼鏡UI（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#131d30"), b0 = C("#1a3e7d"), b1 = C("#3578d4"), b2 = C("#78baff");
  const g0 = C("#78b5e0"), g1 = C("#cbeeff"), W = C("#ffffff"), m0 = C("#b5c6de");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 49 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const bob = Math.sin(f * Math.PI * 2 / N) * 2.5;
    const sweep = ((f % 36) / 36) * 28 - 14;
    out.fill(0);
    // Larger isometric magnifier (~78% occ)
    for (let x = 14; x <= 31; x += 0.85) {
      const p = iso(x, 5, 4 + bob);
      ell(p[0], p[1], 4.5, 4.5, x < 18 ? m0 : (x % 3 < 1.5 ? b1 : b2));
    }
    for (let z = 0; z <= 6; z += 0.75) {
      const p = iso(-4, -2, z + bob);
      ell(p[0], p[1], 25, 14.5, z > 4.2 ? b2 : b0);
      if (z > 4.2) {
        for (let dy = -13; dy <= 13; dy++) for (let dx = -19; dx <= 19; dx++) {
          if ((dx / 18.5) ** 2 + (dy / 10.8) ** 2 <= 1) {
            const scan = f < 36 && Math.abs(dx + dy - sweep) < 3.4;
            px(p[0] + dx, p[1] + dy, scan ? W : (dy < -2 ? g1 : g0));
          }
        }
        ell(p[0] - 7, p[1] - 5, 5, 1.8, W);
      }
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return search_magnifier_scan_iso;
},
function(){
const alpaca_fluffy_chew_iso = (() => {
  // もふもふアルパカ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#261c16"), f0 = C("#c4a882"), f1 = C("#e8d9bd"), f2 = C("#fff8ea"), s0 = C("#e8ceb0"), p0 = C("#f09aa6"), g0 = C("#4b9944");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 60 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const chew = Math.sin(ph * 4) * 1.2;
    const blink = f >= 20 && f <= 23;
    out.fill(0);
    // Four sturdy cream legs on isometric ground
    for (const [lx, ly] of [[-11, -5], [-11, 5], [7, -5], [7, 5]]) {
      for (let z = 0; z <= 14; z += 1.2) { const p = iso(lx, ly, z); ell(p[0], p[1], 3, 2.5, z < 2 ? K : f1); }
    }
    // Fluffy wool cloud torso oriented along isometric x-axis
    for (const [tx, ty, tz, r] of [[-10, 0, 17, 10], [-1, 0, 18, 12], [9, 0, 17, 10], [16, 0, 19, 5]]) {
      const p = iso(tx, ty, tz); ell(p[0], p[1] + 2, r, r * 0.85, f0); ell(p[0] - 1, p[1], r * 0.9, r * 0.78, f2);
    }
    // Tall fluffy neck rising from front shoulder
    for (let z = 20; z <= 36; z += 1.1) { const p = iso(-10, 0, z); ell(p[0], p[1], 6.5, 4.5, f1); ell(p[0] - 1, p[1], 5, 3.5, f2); }
    // Adorable oval face + fuzzy ears + chewing grass blade
    const hd = iso(-10, 0, 39); ell(hd[0], hd[1], 8.5, 8, f2);
    ell(hd[0] - 5, hd[1] - 8, 2.5, 4.5, f2); px(hd[0] - 5, hd[1] - 8, p0);
    ell(hd[0] + 5, hd[1] - 8, 2.5, 4.5, f1); px(hd[0] + 5, hd[1] - 8, p0);
    ell(hd[0] - 1 + chew * 0.5, hd[1] + 3, 4.5, 3, s0);
    if (blink) { px(hd[0] - 4, hd[1] - 1, K); px(hd[0] + 3, hd[1] - 1, K); }
    else { ell(hd[0] - 4, hd[1] - 1, 1.4, 1.4, K); ell(hd[0] + 3, hd[1] - 1, 1.4, 1.4, K); }
    for (let k = 0; k < 5; k++) px(hd[0] - 6 - k + chew * 0.6, hd[1] + 4 + (k % 2), g0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return alpaca_fluffy_chew_iso;
},
function(){
const colorful_macaron_tower_iso = (() => {
  // 三段パステルマカロン（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#2e1a24"), W = C("#fffdf8"), cr = C("#fff6eb");
  const p0 = C("#b5486e"), p1 = C("#f294b2"), p2 = C("#ffd1e2");
  const g0 = C("#4b9c5c"), g1 = C("#8ce099"), g2 = C("#cffcd6");
  const y0 = C("#c9961c"), y1 = C("#fae06b"), y2 = C("#fff7bd");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const mac = (cx, cy, r, c0, c1, c2) => {
    ell(cx, cy, r, r * 0.45, c0);
    ell(cx, cy - 3, r, r * 0.45, c1);
    ell(cx, cy - 5, r * 0.96, r * 0.43, cr);
    ell(cx, cy - 8, r, r * 0.45, c1);
    ell(cx - 2, cy - 10, r * 0.65, r * 0.3, c2);
    ell(cx - r * 0.4, cy - 10, 3, 1.4, W);
  };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    mac(40, 58, 22, p0, p1, p2);
    mac(40, 42, 19, g0, g1, g2);
    mac(40, 27, 16, y0, y1, y2);
    for (const [sx, sy, p] of [[16, 30, 0], [64, 24, 16], [14, 52, 32], [65, 50, 8]]) {
      const u = ((f + p) % 48) / 48;
      if (u < 0.4) {
        const r = Math.round(Math.sin(u / 0.4 * Math.PI) * 3);
        for (let d = -r; d <= r; d++) { px(sx + d, sy, W); px(sx, sy + d, W); }
      }
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return colorful_macaron_tower_iso;
},
function(){
const clapping_happy_hands_iso = (() => {
  // 拍手する明るい両手（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#2e1810"), s0 = C("#b87552"), s1 = C("#eba97e"), s2 = C("#ffd9b8");
  const c0 = C("#3572c4"), c1 = C("#d44252"), y1 = C("#fff078"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const line = (x0, y0, x1, y1, r, c) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c); } };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 62 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const clap = Math.sin(((f % 16) / 16) * Math.PI);
    const gap = 3.5 + (1 - clap) * 7;
    out.fill(0);
    // Larger joyful clapping hands (~76% occ)
    for (const [side, col] of [[-1, c0], [1, c1]]) {
      const w = iso(side * gap, 0, 5); ell(w[0], w[1], 8.5, 6, col);
      const pm = iso(side * gap, 0, 17); ell(pm[0], pm[1], 9, 11, side < 0 ? s2 : s1);
      for (const oy of [-6, -1.5, 3, 7.5]) {
        const f0 = iso(side * gap, oy, 24), f1 = iso(side * (gap - 2), oy * 0.8, 36);
        line(f0[0], f0[1], f1[0], f1[1], 2.5, side < 0 ? s2 : s0);
      }
    }
    if (clap > 0.65) {
      const c = iso(0, 0, 38);
      for (const a of [-Math.PI / 2, -Math.PI / 2 - 0.6, -Math.PI / 2 + 0.6, -Math.PI / 2 - 1.1, -Math.PI / 2 + 1.1]) {
        line(c[0] + Math.cos(a) * 6, c[1] + Math.sin(a) * 6, c[0] + Math.cos(a) * 14, c[1] + Math.sin(a) * 14, 1.3, y1);
      }
      ell(c[0], c[1], 3, 3, W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clapping_happy_hands_iso;
},
function(){
const ice_pack_cloth_bag_iso = (() => {
  // レトロ氷嚢パック（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#132036"), b0 = C("#1f4d8a"), b2 = C("#82c2fa");
  const W = C("#ffffff"), m0 = C("#5c6c8a"), m1 = C("#cbd8ed"), i0 = C("#69d9ff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const gingham = (cx, cy, rx, ry) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) {
        const cx0 = (Math.floor(x / 5) & 1), cy0 = (Math.floor(y / 5) & 1);
        px(x, y, cx0 && cy0 ? b0 : cx0 || cy0 ? b2 : W);
      }
    }
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 58 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Solidly filled gingham blue-and-white cloth ice bag (zero gaps!)
    for (let z = 0; z <= 28; z += 0.65) {
      const t = z / 28;
      const r = t > 0.75 ? 18 - (t - 0.75) * 32 : 20 * Math.sin(Math.pow(t / 0.75, 0.7) * Math.PI * 0.8 + 0.25);
      const p = iso(0, 0, z);
      gingham(p[0], p[1], r, r * 0.52);
    }
    for (let z = 28; z <= 35; z += 0.7) {
      const r = z > 32 ? 8 : 9.5;
      const p = iso(0, 0, z); ell(p[0], p[1], r, r * 0.48, z > 32 ? m1 : m0);
    }
    const cap = iso(0, 0, 35); ell(cap[0], cap[1], 8, 3.8, W);
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % 48) / 48;
      const sp = iso(k % 2 ? 22 : -22, (k < 2 ? 6 : -6), 14 + u * 12);
      ell(sp[0], sp[1], 1.8, 1.8, k % 2 ? i0 : W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ice_pack_cloth_bag_iso;
}
]);
