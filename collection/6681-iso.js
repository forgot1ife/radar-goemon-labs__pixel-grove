window.pixelBatch("6681-iso",[
function(){
const crescent_jade_amulet_iso = (() => {
  // 三日月型の翡翠お守り（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#11261e"), j0 = C("#134d36"), j1 = C("#2ca66f"), j2 = C("#72e09d"), j3 = C("#d6ffe0");
  const r0 = C("#781626"), r1 = C("#cf3348"), g1 = C("#fff08a"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 46 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const rot = Math.sin(ph) * 0.22;
    const lift = Math.sin(ph * 2) * 2;
    out.fill(0);
    // Braided crimson cord suspending amulet cleanly
    for (let z = 34; z >= 18; z -= 0.7) {
      const p = iso(-6, -6, z + lift);
      ell(p[0], p[1], 1.8, 1.5, z % 3 < 1.5 ? r1 : r0);
    }
    const knot = iso(-6, -6, 18 + lift);
    ell(knot[0], knot[1], 4.2, 3.2, r1); px(knot[0], knot[1], g1);
    // Scaled-up thick beveled 3D crescent jade pendant (~76% occ)
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let z = -4; z <= 4; z += 0.7) {
      for (let ly = -21; ly <= 21; ly += 0.65) for (let lx = -21; lx <= 21; lx += 0.65) {
        const outer = lx * lx + ly * ly <= 420;
        const inner = (lx - 7.5) * (lx - 7.5) + (ly + 1) * (ly + 1) <= 265;
        if (!outer || inner) continue;
        const rx = lx * cs - ly * sn, ry = lx * sn + ly * cs;
        const p = iso(rx, ry, z + 6 + lift);
        const top = z >= 3;
        px(p[0], p[1], top ? (lx < -6 ? j3 : lx < 5 ? j2 : j1) : (ly > 2 ? j0 : j1));
      }
    }
    for (let k = 0; k < 6; k++) {
      const u = ((f + k * 8) % 48) / 48;
      const mp = iso(-12 + Math.cos(k * 1.9) * 10, Math.sin(k * 1.4) * 12, 4 + u * 26);
      px(mp[0], mp[1], u < 0.5 ? W : j3);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crescent_jade_amulet_iso;
},
function(){
const blooming_blue_hydrangea_iso = (() => {
  // 青い紫陽花の花房（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#141e33"), g0 = C("#1d4f2e"), g1 = C("#3b8a4b"), g2 = C("#72c46d");
  const b0 = C("#264c9c"), b1 = C("#4b88e0"), b2 = C("#8cc4ff"), b3 = C("#d6f0ff"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 53 + (x + y) * 0.5 - z];
  const florets = [
    [-9, -4, 18, b1], [-4, -9, 20, b2], [5, -9, 19, b1], [10, -3, 18, b0],
    [-9, 5, 16, b0], [-3, 1, 24, b2], [5, 0, 23, b3], [10, 5, 15, b0],
    [-5, 8, 17, b1], [3, 9, 17, b0], [0, -4, 26, b3], [-5, -2, 24, b3], [4, -4, 25, b2], [0, 5, 22, b2]
  ];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sw = Math.sin(f * Math.PI * 2 / N) * 1.4;
    out.fill(0);
    // Compact splayed green hydrangea leaves (~80% occ)
    for (const [lx, ly, col] of [[-12, -5, g1], [12, -6, g0], [-11, 11, g1], [12, 10, g0], [0, 12, g1]]) {
      const p = iso(lx + sw * 0.3, ly, 6);
      ell(p[0], p[1], 10, 5.5, col);
      px(p[0] - 2, p[1] - 1, g2); px(p[0], p[1] - 1, g2); px(p[0] + 2, p[1], g2);
    }
    for (let z = 0; z <= 12; z++) { const p = iso(sw * (z / 12), 0, z); px(p[0], p[1], g0); px(p[0] + 1, p[1], g1); }
    for (const [fx, fy, fz, col] of florets) {
      const p = iso(fx + sw, fy, fz);
      for (const [ox, oy] of [[-3, 0], [3, 0], [0, -2.5], [0, 2.5]]) ell(p[0] + ox, p[1] + oy, 3.2, 2.6, col);
      px(p[0], p[1], W);
    }
    const u = (f % 36) / 36;
    if (u < 0.72) {
      const dp = iso(-9 + sw, 10, 16 - u * 18);
      ell(dp[0], dp[1], 1.6, 2.2, b3); px(dp[0], dp[1] - 1, W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return blooming_blue_hydrangea_iso;
},
function(){
const brass_plumb_bob_line_iso = (() => {
  // 真鍮の下げ振り（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#261b0e"), w0 = C("#5c3518"), w1 = C("#a86e34"), w2 = C("#e0a860");
  const b0 = C("#7a5010"), b1 = C("#c99426"), b2 = C("#ffe066"), W = C("#fff8cc"), s0 = C("#e8e2d0");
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
  const iso = (x, y, z) => [40 + (x - y), 26 + (x + y) * 0.5 - z];
  const box = (x, y, z, w, d, h, top, lt, rt) => {
    poly([iso(x, y + d, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x, y + d, z)], lt);
    poly([iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x + w, y + d, z), iso(x + w, y, z)], rt);
    poly([iso(x, y, z + h), iso(x + w, y, z + h), iso(x + w, y + d, z + h), iso(x, y + d, z + h)], top);
  };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const sw = Math.sin(ph) * 4;
    out.fill(0);
    // Wooden isometric spool beam holding plumb line
    box(-14, -7, 4, 28, 14, 7, w2, w1, w0);
    const bx = 40 + sw;
    for (let y = 26; y <= 43; y++) { const t = (y - 26) / 17; px(40 + sw * t, y, s0); px(41 + sw * t, y, b0); }
    // Solidly filled conical brass plumb bob (no speckles)
    for (let h = 0; h <= 24; h += 0.6) {
      const r = h < 5 ? 8.5 : Math.max(0.8, 10 * (1 - (h - 4) / 20));
      const cy = 43 + h;
      const band = Math.floor(h) === 4;
      ell(bx, cy, r, r * 0.45, band ? b0 : b1);
      if (!band && r > 2) {
        ell(bx - r * 0.25, cy, r * 0.55, r * 0.3, b2);
        px(bx - r * 0.45, cy, W);
      }
    }
    for (let k = -5; k <= 5; k++) px(40 + k, 69, b0);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_plumb_bob_line_iso;
},
function(){
const mushroom_cap_slime_iso = (() => {
  // キノコ傘の森スライム（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1c2414"), g0 = C("#2e6e36"), g1 = C("#6ec44b"), g2 = C("#b5f078"), W = C("#fffbe8");
  const r0 = C("#8c1926"), r1 = C("#db3842"), r2 = C("#ff7c7c"), y0 = C("#ffe885");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 58 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const sq = Math.sin(ph * 2) * 0.08;
    const rx = 18 * (1 + sq), h = 21 * (1 - sq);
    out.fill(0);
    // Solid plump translucent lime slime dome
    for (let z = 0; z <= h; z += 0.6) {
      const t = z / h;
      const r = rx * Math.sqrt(Math.max(0.18, 1 - t * t * 0.85));
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.52, g0);
      ell(p[0] - 1, p[1], r * 0.88, r * 0.44, g1);
      ell(p[0] - 4, p[1] - 0.5, r * 0.45, r * 0.26, g2);
    }
    const e1 = iso(-4, 14, h * 0.42), e2 = iso(7, 13, h * 0.42);
    ell(e1[0], e1[1], 2.2, 2.8, K); px(e1[0] - 1, e1[1] - 1, W);
    ell(e2[0], e2[1], 2.2, 2.8, K); px(e2[0] - 1, e2[1] - 1, W);
    // Solid red polka-dot mushroom hat perched on top
    const cz = h - 2;
    for (let z = cz; z <= cz + 18; z += 0.6) {
      const t = (z - cz) / 18;
      const r = Math.max(1, 22 * Math.cos(t * Math.PI * 0.49));
      const p = iso(0, 0, z);
      ell(p[0], p[1], r, r * 0.5, z < cz + 2 ? W : r0);
      if (z >= cz + 2) {
        ell(p[0] - 1, p[1], r * 0.88, r * 0.44, r1);
        ell(p[0] - 4, p[1] - 0.5, r * 0.48, r * 0.26, r2);
      }
    }
    for (const [dx, dy, dz] of [[-12, 8, 6], [4, 13, 7], [14, -2, 6], [-4, -10, 12], [6, 2, 13]]) {
      const dp = iso(dx, dy, cz + dz);
      ell(dp[0], dp[1], 3.2, 2.2, W);
    }
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 9) % 48) / 48;
      const sp = iso(Math.cos(k * 1.4) * 19, Math.sin(k * 1.4) * 17, 12 + u * 24);
      px(sp[0], sp[1], u < 0.5 ? y0 : g2);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mushroom_cap_slime_iso;
},
function(){
const street_crepe_baker_iso = (() => {
  // クレープ焼き職人（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#241914"), s0 = C("#c99472"), s1 = C("#f5cdb0"), W = C("#fffcf2"), w0 = C("#b5bfd1");
  const r0 = C("#992630"), r1 = C("#de424b"), m0 = C("#384052"), m1 = C("#6e7a94");
  const c0 = C("#c98a38"), c1 = C("#f5cf78"), st = C("#8c582e");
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
    out.fill(0);
    // Baker body behind compact isometric crepe counter (~82% occ)
    box(-9, -13, 10, 13, 9, 17, W, r1, r0);
    box(-7, -11, 27, 9, 8, 9, s1, s1, s0);
    box(-8, -12, 36, 11, 10, 7, W, W, w0);
    const e1 = iso(-3, -3, 32), e2 = iso(1, -3, 32);
    px(e1[0], e1[1], K); px(e2[0], e2[1], K);
    box(-14, -4, 0, 28, 17, 14, m1, r1, r0);
    box(-14, -4, 14, 28, 17, 2, w0, r1, r0);
    const g = iso(1, 5, 16.5);
    ell(g[0], g[1], 10, 5.2, m0);
    ell(g[0], g[1], 7.8, 4, c1);
    ell(g[0], g[1], 5.5, 2.8, c0);
    const sp = iso(1 + Math.cos(ph) * 4, 5 + Math.sin(ph) * 3, 18);
    for (let k = -4; k <= 4; k++) px(sp[0] + k, sp[1], st);
    for (let k = 0; k <= 6; k++) px(sp[0], sp[1] - k, st);
    const u = (f % 24) / 24;
    const stm = iso(3, 4, 19 + u * 13);
    ell(stm[0], stm[1], 2 + u * 1.5, 1.5 + u, W);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return street_crepe_baker_iso;
},
function(){
const notification_bell_badge_iso = (() => {
  // 通知ベルと赤バッジ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#26170b"), g0 = C("#8c560d"), g1 = C("#db9a22"), g2 = C("#ffda52"), g3 = C("#fff6b0");
  const r0 = C("#8c1622"), r1 = C("#e0313d"), r2 = C("#ff7878"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 56 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const sw = Math.sin(ph * 2) * 3;
    const pop = Math.sin(ph * 2) * 1.4;
    out.fill(0);
    const cl = iso(sw * 1.3, 0, 2);
    ell(cl[0], cl[1], 4.8, 4, g0);
    // Solid golden 3D isometric flared bell dome (no speckles!)
    for (let z = 6; z <= 36; z += 0.6) {
      const t = (z - 6) / 30;
      const r = t < 0.25 ? 21 - t * 24 : 15 * Math.cos(((t - 0.25) / 0.75) * Math.PI * 0.45);
      const sx = sw * (1 - t);
      const p = iso(sx, 0, z);
      ell(p[0], p[1], r, r * 0.48, g0);
      ell(p[0] - 1, p[1], r * 0.9, r * 0.42, g1);
      ell(p[0] - 4, p[1], r * 0.5, r * 0.28, g2);
      if (z > 12 && r > 5) ell(p[0] - 6, p[1] - 0.5, r * 0.24, r * 0.16, g3);
    }
    const lp = iso(0, 0, 38);
    ell(lp[0], lp[1], 4.5, 3.2, g1); px(lp[0], lp[1], 0);
    // Glossy red notification badge hovering off upper-right shoulder
    const bp = iso(15, -6, 30 + pop);
    ell(bp[0] + 1, bp[1] + 2, 8.5 + pop * 0.4, 8.5 + pop * 0.4, r0);
    ell(bp[0], bp[1], 8.5 + pop * 0.4, 8.5 + pop * 0.4, r1);
    ell(bp[0] - 2, bp[1] - 2, 3, 2, r2);
    for (let j = -4; j <= 1; j++) { px(bp[0], bp[1] + j, W); px(bp[0] + 1, bp[1] + j, W); }
    px(bp[0], bp[1] + 4, W); px(bp[0] + 1, bp[1] + 4, W);
    if (Math.abs(Math.sin(ph * 2)) > 0.55) {
      for (const s of [-1, 1]) for (let k = -3; k <= 3; k++) px(40 + s * 27, 46 + k, g3);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return notification_bell_badge_iso;
},
function(){
const puffin_holding_fish_iso = (() => {
  // 小魚をくわえたツノメドリ（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#141521"), b0 = C("#1e2336"), b1 = C("#363d5c"), W = C("#f8fafc"), g0 = C("#c4cfde");
  const o0 = C("#b84010"), o1 = C("#f57c24"), y0 = C("#ffd447"), r0 = C("#3d5a70"), s0 = C("#a8cce0");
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
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [38 + (x - y), 60 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const flap = Math.sin(ph * 4) * 3;
    const bob = Math.sin(ph) * 1.5;
    out.fill(0);
    // Larger solid rocky sea perch base (~76% occ)
    const rc = iso(0, 0, 2);
    ell(rc[0], rc[1] + 3, 27, 11.5, r0);
    ell(rc[0], rc[1], 26, 10.5, g0);
    for (const [fx, fy] of [[-6, 7], [7, 6]]) { const p = iso(fx, fy, 4); ell(p[0], p[1], 5.5, 3, o1); }
    // Solid plump black-and-white puffin torso
    for (let z = 6; z <= 32; z += 0.7) {
      const t = (z - 6) / 26;
      const r = 13.5 * Math.sin(Math.pow(t, 0.7) * Math.PI * 0.85) + 3.5;
      const p = iso(0, 0, z + bob * 0.4);
      ell(p[0], p[1], r, r * 0.58, b0);
      ell(p[0] - 2, p[1], r * 0.7, r * 0.45, b1);
      ell(p[0] + 2, p[1] + 1, r * 0.65, r * 0.42, W);
    }
    const w = iso(-13, 2, 20 + bob * 0.4);
    ell(w[0] - 2, w[1] + flap, 6, 9, b1);
    const hd = iso(2, 1, 36 + bob);
    ell(hd[0], hd[1], 12, 11, b0);
    ell(hd[0] + 3.5, hd[1] + 1, 7.5, 7.5, W);
    ell(hd[0] + 3.5, hd[1] - 1, 2.2, 2.2, K); px(hd[0] + 2.5, hd[1] - 2, W);
    poly([[hd[0] + 9, hd[1] - 3], [hd[0] + 25, hd[1] + 2], [hd[0] + 9, hd[1] + 7]], o1);
    poly([[hd[0] + 9, hd[1] - 3], [hd[0] + 15, hd[1] - 1], [hd[0] + 12, hd[1] + 6], [hd[0] + 9, hd[1] + 7]], y0);
    const fx = hd[0] + 17, fy = hd[1] + 6 + Math.sin(ph * 2) * 1.2;
    ell(fx, fy, 8, 2.6, s0); px(fx - 8, fy - 1, s0); px(fx - 8, fy + 1, s0); px(fx + 5, fy, W);
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return puffin_holding_fish_iso;
},
function(){
const crispy_shrimp_tempura_iso = (() => {
  // 大海老の天ぷら（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#2e180c"), b0 = C("#8c4f10"), b1 = C("#d48a26"), b2 = C("#f7c852"), b3 = C("#fff0a6");
  const r0 = C("#991f24"), r1 = C("#e04b42"), p0 = C("#b8c2d4"), p1 = C("#edf3fc"), W = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 50 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    // Small oval ceramic tempura plate
    ell(40, 52, 31, 14, p0);
    ell(40, 49, 30, 13, p1);
    ell(40, 48, 24, 9, W);
    // Crisp golden battered shrimp curving across plate in 3D isometric space
    for (let i = 0; i <= 26; i++) {
      const t = i / 26;
      const x = -18 + t * 34;
      const y = -2 + Math.sin(t * Math.PI) * 5;
      const z = 5 + Math.sin(t * Math.PI) * 9;
      const p = iso(x, y, z);
      const r = 6.2 - t * 2.2;
      const bump = ((i * 7) % 3 === 0) ? 1.5 : 0;
      ell(p[0], p[1] + 2, r + bump, r * 0.75 + bump * 0.6, b0);
      ell(p[0], p[1], r + bump, r * 0.75 + bump * 0.6, i % 3 === 0 ? b3 : i % 2 === 0 ? b2 : b1);
    }
    // Red fanned shrimp tail curling proudly up-right
    const tl = iso(16, -2, 8);
    ell(tl[0] + 6, tl[1] - 4, 5, 3, r1);
    ell(tl[0] + 8, tl[1] + 1, 5, 2.5, r0);
    px(tl[0] + 4, tl[1] - 4, W);
    // Rising hot fragrant tempura steam wisps
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48;
      const sp = iso(-10 + k * 9 + Math.sin(u * 6 + k) * 2, 0, 16 + u * 20);
      ell(sp[0], sp[1], 2.2, 1.8, W);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crispy_shrimp_tempura_iso;
},
function(){
const yawning_sleepy_mouth_iso = (() => {
  // 眠たいあくびの口元（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#36151c"), s0 = C("#c47c64"), s1 = C("#f2b8a0"), s2 = C("#ffe2d4");
  const m0 = C("#4a1220"), m1 = C("#9e263d"), t0 = C("#f06684"), W = C("#fffcf7"), b0 = C("#a6dfff"), b1 = C("#ffffff");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  const iso = (x, y, z) => [40 + (x - y), 46 + (x + y) * 0.5 - z];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const yawn = 0.5 + Math.sin(ph) * 0.5;
    out.fill(0);
    // Soft sculpted 3D peach cheek cushion pad in isometric view
    for (let z = -4; z <= 8; z += 1.2) {
      const p = iso(0, 0, z);
      ell(p[0], p[1], 24, 17, z > 4 ? s2 : z > 0 ? s1 : s0);
    }
    // Rosy cheeks flanking yawning lips
    const c1 = iso(-14, 4, 9), c2 = iso(14, -4, 9);
    ell(c1[0], c1[1], 5, 3, t0); ell(c2[0], c2[1], 5, 3, t0);
    // Big round comic yawning mouth cavity stretching open
    const mp = iso(0, 0, 9);
    const ry = 4.5 + yawn * 8.5, rx = 10 + yawn * 3.5;
    ell(mp[0], mp[1], rx + 2, ry + 2, m1);
    ell(mp[0], mp[1], rx, ry, m0);
    ell(mp[0], mp[1] + ry * 0.45, rx * 0.65, ry * 0.42, t0);
    // Tiny top tooth gleam
    if (yawn > 0.25) ell(mp[0], mp[1] - ry + 2, 4, 1.5, W);
    // Floating sleepy cyan snot/sleep bubbles rising gently
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const bp = iso(8 + k * 6, -6, 14 + u * 22);
      const r = 3 + k * 1.5;
      ell(bp[0], bp[1], r, r, b0); px(bp[0] - 1, bp[1] - 1, b1);
    }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return yawning_sleepy_mouth_iso;
},
function(){
const wooden_tongue_depressor_iso = (() => {
  // 木製舌圧子ガラス瓶（アイソメ）　12fps・48コマ
  const S = 80, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const C = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const K = C("#1c2432"), g0 = C("#5682a3"), g1 = C("#b8e0f5"), g2 = C("#ecfaff"), W = C("#ffffff");
  const w0 = C("#9e7242"), w1 = C("#d6a870"), w2 = C("#f7dcb0"), m0 = C("#56647a"), m1 = C("#c4d2e8");
  const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 1 && y > 1 && x < S - 2 && y < S - 2) out[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
  const line = (x0, y0, x1, y1, r, c) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; ell(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r, r, c); } };
  const rim = () => { const add = []; for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const i = y * S + x; if (!out[i] && (out[i - 1] || out[i + 1] || out[i - S] || out[i + S])) add.push(i); } for (const i of add) out[i] = K; };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const sw = Math.sin(f * Math.PI * 2 / N) * 1.4;
    out.fill(0);
    // Taller fanned wooden tongue depressors (~76% occ)
    const sticks = [[-13, -24, w1], [-6, -30, w2], [1, -31, w1], [8, -28, w2], [14, -22, w0]];
    for (const [dx, h, col] of sticks) {
      line(40 + dx * 0.4, 60, 40 + dx + sw, 40 + h, 3.6, col);
      line(40 + dx * 0.4 + 2, 60, 40 + dx + sw + 2, 40 + h, 1.1, w0);
    }
    for (let y = 34; y <= 65; y++) {
      const rx = 21;
      for (let x = 40 - rx; x <= 40 + rx; x++) {
        const u = (x - 40) / rx;
        if (Math.abs(u) > 0.85) px(x, y, g2);
        else if (u < -0.55) px(x, y, W);
        else if (y > 60) px(x, y, g1);
        else if (((x + y) % 5 === 0) && u > -0.35 && u < 0.45) px(x, y, w2);
        else if (y > 38) px(x, y, g0);
      }
    }
    for (let y = 45; y <= 56; y++) for (let x = 24; x <= 56; x++) {
      const dy = Math.sqrt(Math.max(0, 1 - ((x - 40) / 21) ** 2)) * 5;
      px(x, y + dy - 2, (y === 49 || y === 51) ? g0 : W);
    }
    for (let a = 0; a < Math.PI * 2; a += 0.06) {
      px(40 + Math.cos(a) * 22, 34 + Math.sin(a) * 8, m1);
      px(40 + Math.cos(a) * 22, 35 + Math.sin(a) * 8, m0);
    }
    const gy = 38 + Math.round(((f % 36) / 36) * 20);
    if (f < 36) { px(24, gy, W); px(25, gy, W); }
    rim();
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_tongue_depressor_iso;
}
]);
