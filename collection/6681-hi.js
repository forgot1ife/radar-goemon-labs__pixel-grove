window.pixelBatch("6681-hi",[
function(){
const crescent_jade_amulet_hi = (() => {
  // 三日月型の翡翠お守り（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#0e201a"), j0: hx("#0c3828"), j1: hx("#269868"), j2: hx("#96f6be"), W: hx("#f2fff6"), r0: hx("#5c101c"), r1: hx("#d42c3c"), r2: hx("#ff7c70"), g0: hx("#8c5e18"), g1: hx("#fae072") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1 && x > 1 && y > 1 && x < S - 2 && y < S - 2) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const seg = (b, x0, y0, x1, y1, r, c) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) ell(b, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c); };
  const body = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    body.fill(0);
    const a = f * Math.PI * 2 / N, sw = Math.sin(a) * 0.08, ca = Math.cos(sw), sa = Math.sin(sw);
    const rot = (u, v) => [82 + u * ca - v * sa, 23 + u * sa + v * ca];
    seg(body, ...rot(-3, 0), ...rot(-5, 25), 3.2, P.r1); seg(body, ...rot(3, 0), ...rot(5, 25), 3.2, P.r2);
    for (const [ku, kv, r] of [[0, 27, 9.5], [-9, 30, 5.8], [9, 30, 5.8], [0, 36, 6.2]]) ell(body, ...rot(ku, kv), r, r * 0.88, (x, y, u, v) => lerp(P.r0, P.r2, 0.7 - u * 0.25 - v * 0.35));
    for (const side of [-1, 1]) {
      const te = rot(side * 22 + Math.sin(a - 0.6) * 5, 71);
      seg(body, ...rot(side * 10, 31), te[0], te[1], 1.8, P.r1); ell(body, te[0], te[1], 4.2, 4.2, P.g1);
      for (let t = -1; t <= 1; t++) seg(body, te[0] + t * 2, te[1] + 4, te[0] + t * 4 + Math.sin(a - 0.8) * 3, te[1] + 19, 1.3, t === 0 ? P.r2 : P.r0);
    }
    const glow = 0.5 + 0.5 * Math.sin(a * 2);
    for (let v = 39; v <= 125; v += 0.8) for (let u = -49; u <= 49; u += 0.8) {
      const dOut = Math.hypot(u, v - 82), dIn = Math.hypot(u - 19, v - 75);
      if (dOut <= 42 && dIn >= 31) {
        const edge = Math.min(42 - dOut, dIn - 31);
        let l = 0.55 - u / 68 + (v - 82) / 110 + (edge < 7 ? 0.14 : 0) + (Math.sin((u + v) * 0.1 + a) > 0.7 ? 0.25 * glow : 0);
        if (edge < 3) l -= 0.28;
        const p = rot(u, v);
        body[Math.round(p[1]) * S + Math.round(p[0])] = lerp(P.j0, l > 0.82 ? P.W : P.j2, Math.max(0, Math.min(1, l)));
      }
    }
    const clasp = rot(0, 44), bead = rot(8, 70);
    seg(body, clasp[0], clasp[1], bead[0], bead[1] - 5, 1.2, P.g0); ell(body, bead[0], bead[1], 5.6, 5.6, (x, y, u, v) => lerp(P.g0, P.g1, 0.75 - u * 0.4 - v * 0.4));
    rim(body, P.K);
    out.set(body);
    for (const [mx, ph] of [[34, 6], [128, 20], [56, 34]]) {
      const u = ((f + ph) % 48) / 48, x = Math.round(mx + Math.sin(u * Math.PI * 2) * 5), y = Math.round(132 - u * 82);
      for (let k = -3; k <= 3; k++) { out[y * S + (x + k)] = Math.abs(k) < 2 ? P.W : P.j2; out[(y + k) * S + x] = Math.abs(k) < 2 ? P.W : P.j2; }
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crescent_jade_amulet_hi;
},
function(){
const blooming_blue_hydrangea_hi = (() => {
  // 青い紫陽花（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#141b2e"), l0: hx("#1d4024"), l1: hx("#4b9244"), l2: hx("#a8e27c"), b0: hx("#233682"), b1: hx("#4a84e8"), b2: hx("#d4eeff"), p1: hx("#8c80e8"), y: hx("#fff6b0"), W: hx("#ffffff") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const leaf = (b, cx, cy, ang, len, wid) => {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = -len; u <= len; u += 0.8) {
      const t = (u + len) / (2 * len), w = wid * Math.sin(Math.pow(t, 0.72) * Math.PI) * (1 + 0.14 * Math.sin(t * Math.PI * 10));
      for (let v = -w; v <= w; v += 0.8) {
        const x = Math.round(cx + u * ca - v * sa), y = Math.round(cy + u * sa + v * ca);
        const vein = Math.abs(v) < 1.4 || Math.abs(((u * 0.65 - Math.abs(v)) % 12 + 12) % 12) < 1.2;
        b[y * S + x] = lerp(P.l0, P.l2, vein ? 0.85 : (0.55 - v / wid * 0.3));
      }
    }
  };
  const floret = (b, cx, cy, rot, tint) => {
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2, px0 = cx + Math.cos(a) * 10.5, py0 = cy + Math.sin(a) * 10.5;
      for (let dy = -11; dy <= 11; dy++) for (let dx = -11; dx <= 11; dx++) {
        const d = Math.hypot(dx / 9, dy / 7.8);
        if (d <= 1) {
          const x = Math.round(px0 + dx), y = Math.round(py0 + dy);
          b[y * S + x] = d > 0.84 ? P.b0 : lerp(tint, P.b2, 0.72 - d * 0.4 - (dy / 14));
        }
      }
    }
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 9) b[(Math.round(cy) + dy) * S + (Math.round(cx) + dx)] = P.y;
  };
  const cluster = [[58, 46, 0.2, P.b1], [84, 39, 0.6, P.b1], [108, 47, 0.1, P.b0], [44, 68, 0.5, P.b1], [68, 60, 0.9, P.b1], [94, 58, 0.3, P.p1], [120, 70, 0.7, P.b0], [52, 88, 0.1, P.p1], [78, 82, 0.4, P.b1], [105, 84, 0.8, P.b0], [66, 102, 0.6, P.b0], [92, 102, 0.2, P.p1]];
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const a = f * Math.PI * 2 / N, sw = Math.sin(a) * 3.5;
    leaf(buf, 41 + sw * 0.4, 110, -2.55, 31, 17); leaf(buf, 122 + sw * 0.4, 110, -0.58, 31, 17);
    for (let y = 107; y <= 142; y++) for (let dx = -4; dx <= 4; dx++) buf[y * S + Math.round(82 + dx + sw * ((142 - y) / 35) * 0.4)] = lerp(P.l0, P.l2, 0.6 - dx * 0.1);
    for (const [fx, fy, rot, tint] of cluster) floret(buf, fx + sw, fy, rot + Math.sin(a) * 0.04, tint);
    rim(buf, P.K);
    out.set(buf);
    const t = f / N, dy = 112 + (t > 0.55 ? (t - 0.55) / 0.45 * 24 : 0);
    for (let j = -7; j <= 7; j++) for (let i = -5; i <= 5; i++) if ((i / 4.2) ** 2 + (j / 6.2) ** 2 <= 1) out[(Math.round(dy) + j) * S + (112 + i)] = (i < 0 && j < 0) ? P.W : lerp(P.b1, P.b2, 0.6 - j / 12);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return blooming_blue_hydrangea_hi;
},
function(){
const brass_plumb_bob_line_hi = (() => {
  // 真鍮の下げ振り（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#231914"), w0: hx("#4b2c1a"), w1: hx("#a8703c"), w2: hx("#e0aa6c"), b0: hx("#5c3a0e"), b1: hx("#e0aa2e"), b2: hx("#fff6b0"), s0: hx("#4c5666"), s1: hx("#dce6f2"), c0: hx("#9c8f78"), c1: hx("#fffaf0") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const ang = f < 32 ? Math.sin(f / 32 * Math.PI * 4) * Math.pow(1 - f / 32, 1.55) * 0.4 : 0;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pt = (u, v) => [82 + u * ca - v * sa, 44 + u * sa + v * ca];
    for (let y = 21; y <= 42; y++) for (let x = 42; x <= 122; x++) {
      if (x >= 63 && x <= 101) buf[y * S + x] = (x % 3 === 0) ? P.c0 : P.c1;
      else buf[y * S + x] = lerp(P.w0, P.w2, 0.72 - (y - 21) / 28 + Math.sin(x * 0.25) * 0.08);
    }
    for (let y = 42; y <= 48; y++) for (let x = 76; x <= 88; x++) buf[y * S + x] = lerp(P.b0, P.b2, 0.8 - (x - 76) / 14);
    const c0 = pt(0, 4), c1 = pt(0, 48);
    for (let k = 0; k <= 48; k++) { const t = k / 48, x = Math.round(c0[0] + (c1[0] - c0[0]) * t), y = Math.round(c0[1] + (c1[1] - c0[1]) * t); buf[y * S + x] = P.c1; buf[y * S + x + 1] = P.c0; }
    for (let v = 47; v <= 100; v += 0.65) {
      let hw = v < 54 ? 7 : v < 61 ? 11 : v < 68 ? 20 : v < 90 ? 22 * (1 - (v - 68) / 26) : Math.max(1, 4 * (1 - (v - 90) / 11));
      for (let u = -hw; u <= hw; u += 0.65) {
        const n = u / Math.max(1, hw), p = pt(u, v);
        const col = v >= 90 ? lerp(P.s0, P.s1, 0.65 - n * 0.5) : lerp(P.b0, P.b2, (0.58 - n * 0.54) + (n > -0.6 && n < -0.26 ? 0.35 : 0));
        buf[Math.round(p[1]) * S + Math.round(p[0])] = col;
      }
    }
    rim(buf, P.K);
    out.set(buf);
    for (const ty of [148, 154]) out[ty * S + 82] = Math.abs(ang) < 0.03 ? P.b2 : P.c0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_plumb_bob_line_hi;
},
function(){
const mushroom_cap_slime_hi = (() => {
  // キノコ傘の森スライム（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#201a24"), g0: hx("#2a662a"), g1: hx("#78c842"), g2: hx("#e6ffb2"), r0: hx("#641420"), r1: hx("#d83238"), r2: hx("#ff8a78"), c0: hx("#c2b39c"), c1: hx("#fffaf0"), pk: hx("#ff8a9c"), sp: hx("#fff2a8"), W: hx("#ffffff") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const a = f * Math.PI * 2 / N, hop = Math.abs(Math.sin(a * 2)), lift = Math.round(hop * 12), sq = 1 + (0.12 - hop * 0.2);
    const rx = 44 * sq, ry = 32 / sq, baseY = 140 - lift, cy = baseY - ry * 0.72;
    ell(buf, 82, cy, rx, ry, (x, y, u, v) => y > baseY ? 0 : lerp(P.g0, P.g2, 0.56 - 0.35 * u - 0.35 * v));
    ell(buf, 60, cy - 8, 8, 5, P.W);
    for (const side of [-1, 1]) {
      const ex = 82 + side * 16, ey = cy + 6;
      ell(buf, ex, ey, 4.8, 5.8, P.K); ell(buf, ex - 1.4, ey - 1.8, 1.6, 1.6, P.W);
      ell(buf, ex + side * 9, ey + 7, 5.5, 3, P.pk);
    }
    const capY = 82 - Math.round(Math.abs(Math.sin((f - 2) * Math.PI * 4 / N)) * 12);
    ell(buf, 82, capY + 4, 47, 14, (x, y, u, v) => (Math.floor(x / 5) & 1) && v > -0.2 ? P.c0 : P.c1);
    for (let y = capY - 45; y <= capY + 4; y++) {
      const v = (y - (capY + 2)) / 46; if (v < -1 || v > 0.1) continue;
      const hw = 54 * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
        const u = (x - 82) / hw;
        buf[y * S + x] = lerp(P.r0, P.r2, 0.56 - 0.38 * u - 0.44 * v);
      }
    }
    for (const [sx, sy, sr] of [[-26, -12, 9.5], [0, -26, 10.5], [26, -13, 9], [-10, -4, 6.8], [18, -2, 6.2]]) ell(buf, 82 + sx, capY + sy, sr, sr * 0.8, (x, y, u, v) => lerp(P.c0, P.c1, 0.72 - v * 0.4));
    rim(buf, P.K);
    out.set(buf);
    for (const [sx, ph] of [[28, 4], [134, 18], [44, 34]]) { const u = ((f + ph) % 48) / 48; ell(out, sx + Math.sin(u * Math.PI * 3) * 5, 108 - u * 66, 3.2, 3.2, P.sp); }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mushroom_cap_slime_hi;
},
function(){
const street_crepe_baker_hi = (() => {
  // クレープ焼き職人（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#231820"), sk0: hx("#d49272"), sk1: hx("#ffd9be"), pk: hx("#ff8a96"), h0: hx("#3b2218"), h1: hx("#8a5030"), w0: hx("#bcc6d8"), w1: hx("#ffffff"), a0: hx("#1f606e"), a1: hx("#52b8c6"), ir0: hx("#22202a"), ir1: hx("#585468"), cr0: hx("#b87c32"), cr1: hx("#ffe496"), wd0: hx("#522f1c"), wd1: hx("#c48b52") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const rect = (b, x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) b[j * S + i] = typeof fn === "function" ? fn(i, j) : fn; };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const seg = (b, x0, y0, x1, y1, r, c) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))); for (let i = 0; i <= n; i++) ell(b, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c); };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const a = f * Math.PI * 2 / N, bob = Math.round(Math.sin(a * 2) * 2);
    ell(buf, 63, 31 + bob, 14, 12, P.w1); ell(buf, 82, 26 + bob, 15, 13, P.w1); ell(buf, 101, 31 + bob, 14, 12, P.w0);
    rect(buf, 58, 36 + bob, 48, 15, (x, y) => lerp(P.w0, P.w1, 0.9 - (x - 58) / 60 - (x % 9 === 0 ? 0.25 : 0)));
    ell(buf, 82, 68 + bob, 25, 21, (x, y, u) => lerp(P.h0, P.h1, 0.7 - u * 0.4));
    ell(buf, 82, 72 + bob, 21, 17, (x, y, u, v) => lerp(P.sk0, P.sk1, 0.75 - u * 0.2 - v * 0.25));
    rect(buf, 63, 54 + bob, 38, 7, P.h1);
    for (const side of [-1, 1]) {
      const ex = 82 + side * 9;
      rect(buf, ex - 2, 69 + bob, 4, 6, P.K); ell(buf, ex + side * 4.5, 76 + bob, 4, 2.5, P.pk);
    }
    rect(buf, 50, 90 + bob, 64, 34, (x, y) => x >= 60 && x <= 104 ? (Math.floor((x - 60) / 8) & 1 ? P.a1 : P.w1) : P.w0);
    rect(buf, 27, 126, 110, 16, (x, y) => lerp(P.wd0, P.wd1, 0.85 - (y - 126) / 18 + Math.sin(x * 0.14) * 0.1));
    ell(buf, 82, 123, 50, 15, (x, y, u, v) => lerp(P.ir0, P.ir1, 0.65 - u * 0.35 - v * 0.25));
    ell(buf, 82, 122, 32 + Math.sin(a * 2) * 3, 9, (x, y, u, v) => lerp(P.cr0, P.cr1, 0.75 - v * 0.35));
    const hx0 = 82 + Math.cos(a) * 22, hy0 = 120 + Math.sin(a) * 5, wx = 106 + Math.cos(a) * 9, wy = 104 + Math.sin(a) * 4;
    seg(buf, hx0 - Math.sin(a) * 11, hy0 + Math.cos(a) * 2.5, hx0 + Math.sin(a) * 11, hy0 - Math.cos(a) * 2.5, 2.6, P.wd1);
    seg(buf, hx0, hy0, wx, wy, 2.2, P.wd1); ell(buf, wx, wy, 6.8, 5.8, P.sk1);
    rim(buf, P.K);
    out.set(buf);
    for (let s = 0; s < 2; s++) for (let k = 0; k < 22; k++) { if ((k - Math.floor(f / 2) + s * 8 + 48) % 14 >= 8) continue; const sx = Math.round(62 + s * 40 + Math.sin(k * 0.35 - a * 2 + s) * 3), sy = 108 - k; out[sy * S + sx] = P.w1; out[sy * S + sx + 1] = P.w0; }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return street_crepe_baker_hi;
},
function(){
const notification_bell_badge_hi = (() => {
  // 通知ベルと赤バッジ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#25161e"), g0: hx("#6c3e0a"), g1: hx("#f0ae24"), g2: hx("#fff6b0"), r0: hx("#6e101c"), r1: hx("#e62e3a"), r2: hx("#ffa49c"), W: hx("#ffffff") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const buf = new Uint32Array(S * S), badge = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0); badge.fill(0);
    const ang = f < 28 ? Math.sin(f / 28 * Math.PI * 6) * Math.pow(1 - f / 28, 1.3) * 0.22 : 0;
    const clap = f < 28 ? Math.sin(f / 28 * Math.PI * 6 - 0.5) * Math.pow(1 - f / 28, 1.2) * 11 : 0;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (u, v) => [78 + u * ca - v * sa, 42 + u * sa + v * ca];
    ell(buf, ...rot(0, -6), 10.5, 10.5, (x, y, u, v) => u * u + v * v < 0.25 ? 0 : lerp(P.g0, P.g2, 0.7 - u * 0.4 - v * 0.4));
    ell(buf, ...rot(clap, 82), 13, 12, (x, y, u, v) => lerp(P.g0, P.g1, 0.65 - 0.4 * u - 0.4 * v));
    for (let v = 0; v <= 76; v += 0.75) {
      const hw = v < 25 ? 32 * Math.sqrt(Math.max(0.05, 1 - ((25 - v) / 25) ** 2)) : v < 57 ? 32 + (v - 25) * 0.22 : 39 + Math.pow((v - 57) / 19, 1.55) * 12;
      for (let u = -hw; u <= hw; u += 0.75) {
        const n = u / Math.max(1, hw), p = rot(u, v);
        let l = 0.58 - 0.46 * n + (n > -0.62 && n < -0.3 && v > 8 && v < 65 ? 0.34 : 0) - (v > 70 ? 0.3 : 0);
        buf[Math.round(p[1]) * S + Math.round(p[0])] = lerp(P.g0, l > 0.85 ? P.g2 : P.g1, l);
      }
    }
    rim(buf, P.K);
    const pop = f < 24 ? Math.sin(f * Math.PI / 6) * Math.exp(-f / 14) : 0;
    const bx = 116, by = 48 - Math.round(Math.abs(pop) * 4), br = 23 + pop * 3;
    ell(badge, bx, by, br + 3, br + 3, P.W);
    ell(badge, bx, by, br - 1, br - 1, (x, y, u, v) => lerp(P.r0, P.r2, 0.58 - 0.4 * u - 0.45 * v));
    for (let j = -10; j <= 1; j++) for (let i = -3; i <= 2; i++) badge[(by + j) * S + (bx + i)] = P.W;
    ell(badge, bx - 0.5, by + 7, 3.6, 3.6, P.W);
    rim(badge, P.K);
    for (let i = 0; i < S * S; i++) out[i] = badge[i] || buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return notification_bell_badge_hi;
},
function(){
const puffin_holding_fish_hi = (() => {
  // 小魚をくわえたツノメドリ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#1d1624"), b0: hx("#1a1c2c"), b1: hx("#4c5272"), w0: hx("#b8c2d6"), w1: hx("#ffffff"), o0: hx("#a82c18"), o1: hx("#ff882e"), y: hx("#ffdc4c"), f0: hx("#425f88"), f1: hx("#d8ecff") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const poly = (b, pts, fn) => { let y0 = 999, y1 = -999; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) { const xs = []; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[j], c = pts[i]; if ((a[1] <= y && c[1] > y) || (c[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (c[1] - a[1]) * (c[0] - a[0])); } xs.sort((m, n) => m - n); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) b[y * S + x] = typeof fn === "function" ? fn(x, y) : fn; } };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const a = f * Math.PI * 2 / N, flap = Math.sin(a * 4) * 7, bob = Math.round(Math.sin(a * 2) * 2);
    for (const fx of [66, 92]) poly(buf, [[fx - 5, 128], [fx + 6, 128], [fx + 14, 141], [fx - 7, 141]], (x, y) => lerp(P.o0, P.o1, 0.85 - (y - 128) / 14));
    poly(buf, [[34, 102 + bob], [60, 92 + bob], [60, 114 + bob], [40, 116 + bob]], P.b0);
    ell(buf, 78, 96 + bob, 35, 37, (x, y, u, v) => (u < -0.18 || v < -0.68) ? lerp(P.b0, P.b1, 0.5 - v * 0.4 + Math.sin(y * 0.5) * 0.08) : lerp(P.w0, P.w1, 0.9 - Math.max(0, u) * 0.5));
    poly(buf, [[48, 79 + bob], [68, 77 + bob], [64 - flap * 0.6, 114 + bob - flap], [34 - flap * 0.7, 106 + bob - flap * 1.2]], (x, y) => lerp(P.b0, P.b1, 0.5 + Math.sin((x + y) * 0.3) * 0.15));
    ell(buf, 80, 54 + bob, 28, 26, (x, y, u, v) => (v < -0.18 || u < -0.35) ? lerp(P.b0, P.b1, 0.5 - v * 0.4) : P.w1);
    ell(buf, 88, 57 + bob, 18, 17, (x, y, u, v) => lerp(P.w0, P.w1, 0.85 - v * 0.3));
    ell(buf, 85, 52 + bob, 6.5, 6.5, P.o0); ell(buf, 85, 52 + bob, 4.4, 4.4, P.K); ell(buf, 83, 50 + bob, 1.5, 1.5, P.w1);
    poly(buf, [[101, 46 + bob], [134, 54 + bob], [132, 66 + bob], [101, 69 + bob]], (x, y) => x < 110 ? P.b1 : x < 116 ? P.y : lerp(P.o1, P.o0, (y - (46 + bob)) / 24));
    const wg = Math.sin(a * 6) * 3;
    poly(buf, [[106, 68 + bob], [130, 60 + bob], [140, 69 + bob], [123, 76 + bob]], (x, y) => lerp(P.f0, P.f1, 0.9 - (y - (60 + bob)) / 18));
    poly(buf, [[106, 68 + bob], [96, 60 + bob + wg], [97, 75 + bob + wg]], P.f0);
    ell(buf, 132, 67 + bob, 1.6, 1.6, P.K);
    rim(buf, P.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return puffin_holding_fish_hi;
},
function(){
const crispy_shrimp_tempura_hi = (() => {
  // 大海老の天ぷら（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const P = { K: hx("#2d1712"), c0: hx("#783a0e"), c1: hx("#e89a28"), c2: hx("#fff2a2"), r0: hx("#68121a"), r1: hx("#ea4034"), r2: hx("#ff9672"), W: hx("#f8faff"), m0: hx("#9ca2be") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const poly = (b, pts, fn) => { let y0 = 999, y1 = -999; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) { const xs = []; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[j], c = pts[i]; if ((a[1] <= y && c[1] > y) || (c[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (c[1] - a[1]) * (c[0] - a[0])); } xs.sort((m, n) => m - n); for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) b[y * S + x] = typeof fn === "function" ? fn(x, y) : fn; } };
  const base = new Uint32Array(S * S);
  poly(base, [[100, 72], [136, 40], [145, 62], [116, 82]], (x, y) => lerp(P.r0, P.r2, 0.72 - (y - 40) / 50 + Math.sin((x - y) * 0.4) * 0.14));
  poly(base, [[102, 78], [135, 82], [126, 98], [102, 88]], (x, y) => lerp(P.r0, P.r1, 0.75 - (y - 78) / 22));
  for (const [cx, cy, r] of [[36, 120, 20], [48, 115, 22], [63, 105, 23], [78, 94, 22], [92, 84, 20], [104, 76, 15]]) {
    ell(base, cx, cy, r, r * 0.88, (x, y, u, v) => lerp(P.c0, P.c2, 0.56 - 0.34 * u - 0.42 * v + (hash(x >> 1, y >> 1) - 0.5) * 0.35));
  }
  for (const [fx, fy, fr] of [[34, 103, 8.5], [46, 95, 9.5], [59, 88, 9.5], [71, 78, 8.5], [84, 70, 7.5], [44, 132, 7.5], [63, 122, 8.5], [80, 111, 7.5]]) {
    ell(base, fx, fy, fr, fr * 0.72, (x, y, u, v) => lerp(P.c1, P.c2, 0.65 - 0.4 * v + (hash(x, y) - 0.5) * 0.25));
  }
  rim(base, P.K);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.fill(0);
    const dy = Math.round(Math.sin(f * Math.PI * 4 / N) * 2);
    for (let y = 2; y < S - 2; y++) { const sy = y - dy; if (sy < 0 || sy >= S) continue; for (let x = 0; x < S; x++) out[y * S + x] = base[sy * S + x]; }
    for (let s = 0; s < 3; s++) for (let k = 0; k < 32; k++) {
      if ((k - Math.floor(f / 1.5) + s * 9 + 96) % 20 >= 12) continue;
      const sx = Math.round(44 + s * 26 + Math.sin(k * 0.28 - f * Math.PI / 12 + s) * 3.5), sy = 78 - s * 10 - k;
      if (sy > 12) ell(out, sx, sy, 3.2, 2.2, (x, y, u, v) => v > 0.3 ? P.m0 : P.W);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crispy_shrimp_tempura_hi;
},
function(){
const yawning_sleepy_mouth_hi = (() => {
  // 眠たいあくびの口元（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#2c1420"), s0: hx("#de9282"), s1: hx("#ffe2d4"), pk: hx("#ff8ca0"), l0: hx("#a83454"), l1: hx("#f890a4"), m0: hx("#3e0e22"), m1: hx("#781e3e"), t0: hx("#d84c68"), t1: hx("#ff8fa0"), b0: hx("#4c96e0"), b1: hx("#e8faff"), W: hx("#ffffff") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const buf = new Uint32Array(S * S), bub = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0); bub.fill(0);
    const yawn = Math.pow(0.5 - 0.5 * Math.cos(f * Math.PI * 2 / N), 0.75);
    const rx = 56 - yawn * 6, ry = 44 + yawn * 10, cy = 86;
    ell(buf, 82, cy, rx, ry, (x, y, u, v) => lerp(P.s0, P.s1, 0.62 - 0.3 * u - 0.42 * v));
    for (const side of [-1, 1]) ell(buf, 82 + side * (rx - 17), cy - 12, 13, 8, (x, y, u, v) => lerp(P.pk, P.s1, Math.min(1, Math.hypot(u, v) * 0.9)));
    const mRx = 23 + yawn * 7, mRy = 10 + yawn * 21;
    ell(buf, 82, cy + 6, mRx + 5.5, mRy + 5.5, (x, y, u, v) => lerp(P.l0, P.l1, 0.6 - v * 0.45));
    ell(buf, 82, cy + 6, mRx, mRy, (x, y, u, v) => lerp(P.m0, P.m1, 0.4 + v * 0.45));
    if (yawn > 0.18) ell(buf, 82, cy + 6 - mRy + 5, mRx * 0.62, 4.2, P.W);
    ell(buf, 82, cy + 6 + mRy * 0.56, mRx * 0.72, mRy * 0.42 + 2, (x, y, u, v) => lerp(P.t0, P.t1, 0.6 - v * 0.4));
    rim(buf, P.K);
    const t = f / N, br = t < 0.75 ? 5 + Math.sin(t / 0.75 * Math.PI * 0.5) * 15 : 20 * (1 - (t - 0.75) / 0.25);
    if (br > 3) {
      const bx = 112 + t * 10, by = 68 - t * 32;
      ell(bub, bx, by, br, br, (x, y, u, v) => lerp(P.b0, P.b1, 0.35 + (1 - Math.hypot(u, v)) * 0.35 - (u + v) * 0.28));
      ell(bub, bx - br * 0.35, by - br * 0.35, br * 0.26, br * 0.18, P.W);
      rim(bub, P.K);
    }
    for (let i = 0; i < S * S; i++) out[i] = bub[i] || buf[i];
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return yawning_sleepy_mouth_hi;
},
function(){
const wooden_tongue_depressor_hi = (() => {
  // 木製舌圧子ガラス瓶（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = Math.max(0, Math.min(1, t)); const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const P = { K: hx("#202430"), w0: hx("#966c3a"), w1: hx("#f2d08c"), g0: hx("#5c7e9e"), g1: hx("#dff4ff"), m0: hx("#4c586e"), m1: hx("#dce6f5"), W: hx("#ffffff") };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const rect = (b, x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) b[j * S + i] = typeof fn === "function" ? fn(i, j) : fn; };
  const ell = (b, cx, cy, rx, ry, fn) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const u = (x - cx) / rx, v = (y - cy) / ry; if (u * u + v * v <= 1) b[y * S + x] = typeof fn === "function" ? fn(x, y, u, v) : fn; } };
  const stick = (b, cx, botY, ang, len, wid) => {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let v = 0; v <= len; v += 0.7) {
      const cap = v > len - wid ? Math.sqrt(Math.max(0, 1 - ((v - (len - wid)) / wid) ** 2)) : 1, hw = wid * cap;
      for (let u = -hw; u <= hw; u += 0.7) {
        const x = Math.round(cx + u * ca + v * sa), y = Math.round(botY + u * sa - v * ca);
        b[y * S + x] = lerp(P.w0, P.w1, 0.72 - u / hw * 0.35 + Math.sin(u * 1.4 + v * 0.08) * 0.12);
      }
    }
  };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.fill(0);
    const sw = Math.sin(f * Math.PI * 2 / N) * 0.04;
    rect(buf, 46, 50, 72, 82, (x, y) => lerp(P.g0, P.g1, 0.9 - Math.abs(x - 82) / 48));
    ell(buf, 82, 132, 36, 9, (x, y, u, v) => lerp(P.g0, P.g1, 0.7 - v * 0.4));
    stick(buf, 65, 130, -0.2 + sw, 78, 7.6); stick(buf, 99, 130, 0.18 + sw, 80, 7.6);
    stick(buf, 75, 131, -0.09 + sw, 82, 7.8); stick(buf, 90, 131, 0.09 + sw, 81, 7.8);
    stick(buf, 82, 132, 0.0 + sw, 84, 8.0);
    rect(buf, 52, 56, 5, 68, P.W); rect(buf, 46, 50, 3, 82, P.g0); rect(buf, 115, 50, 3, 82, P.g0);
    rect(buf, 53, 98, 58, 24, P.W); rect(buf, 53, 98, 58, 2, P.g0); rect(buf, 53, 120, 58, 2, P.g0);
    rect(buf, 61, 107, 13, 5, P.g0); rect(buf, 65, 103, 5, 13, P.g0);
    rect(buf, 79, 107, 23, 3, P.g0); rect(buf, 79, 112, 16, 2, P.m0);
    rect(buf, 41, 40, 82, 13, (x, y) => lerp(P.m0, P.m1, 0.85 - (x - 41) / 96));
    ell(buf, 82, 36, 40, 8.5, (x, y, u, v) => lerp(P.m0, P.m1, 0.8 - v * 0.4));
    ell(buf, 82, 27, 11.5, 8, (x, y, u, v) => lerp(P.m0, P.W, 0.8 - u * 0.4 - v * 0.4));
    rim(buf, P.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_tongue_depressor_hi;
}
]);
