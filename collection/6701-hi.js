window.pixelBatch("6701-hi",[
function(){
const sparkling_lemon_soda_hi = (() => {
  // レモンソーダグラス（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#1c2432"), g0: hx("#5c8ab0"), g1: hx("#c4e6f7"), g2: hx("#eef9ff"),
    l0: hx("#d4b426"), l1: hx("#f7dc56"), l2: hx("#fff6a8"),
    r0: hx("#c29010"), r1: hx("#ffe45e"), p0: hx("#fffbe0"),
    i0: hx("#b5e5fa"), i1: hx("#f0fcff"), t0: hx("#d84c5c"), t1: hx("#ff8e99"),
    m0: hx("#2d8a4b"), m1: hx("#5ec470"), W: hx("#ffffff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Striped straw sticking out
  for (let i = 0; i < 65; i++) {
    const sx = 96 + i * 0.42, sy = 76 - i * 0.92;
    const stripe = (i % 12) < 6;
    for (let w = -4; w <= 4; w++) set(base, sx + w, sy, lerp(stripe ? C.t0 : C.g2, stripe ? C.t1 : C.W, 0.7 - w / 8));
  }
  // Half lemon wheel tucked behind glass rim
  const lx = 50, ly = 44;
  for (let y = ly - 24; y <= ly + 24; y++) for (let x = lx - 24; x <= lx + 24; x++) {
    const d = Math.hypot(x - lx, y - ly);
    if (d > 23) continue;
    if (d > 19) set(base, x, y, lerp(C.r0, C.r1, 0.7 - (x - lx) / 48 - (y - ly) / 48));
    else if (d > 16.5) set(base, x, y, C.p0);
    else {
      const ang = Math.atan2(y - ly, x - lx);
      const spoke = Math.abs(Math.sin(ang * 4)) < 0.14 || d < 3;
      set(base, x, y, spoke ? C.p0 : lerp(C.l1, C.l2, 0.65 - d / 32));
    }
  }
  // Fresh mint leaves beside lemon
  for (let k = 0; k < 2; k++) {
    const ox = k === 0 ? 112 : 100, oy = k === 0 ? 38 : 30, ang = k === 0 ? 0.5 : -0.4;
    for (let u = -13; u <= 13; u++) for (let v = -6; v <= 6; v++) {
      if ((u / 13) ** 2 + (v / 6) ** 2 <= 1) {
        const px = ox + u * Math.cos(ang) - v * Math.sin(ang);
        const py = oy + u * Math.sin(ang) + v * Math.cos(ang);
        set(base, px, py, Math.abs(v) < 0.8 ? C.m0 : lerp(C.m0, C.m1, 0.7 - v / 12));
      }
    }
  }
  // Tall tapered highball glass
  const hwAt = y => 36 + (142 - y) * 0.12;
  for (let y = 42; y <= 142; y++) {
    const hw = hwAt(y);
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / hw;
      if (y >= 132) {
        set(base, x, y, lerp(C.g0, C.g2, 0.75 - Math.abs(u) * 0.5));
      } else if (y >= 54) {
        let col = lerp(C.l0, C.l2, 0.62 - u * 0.36 + (142 - y) * 0.004);
        if (Math.abs(u) > 0.84) col = lerp(C.g0, C.g2, 0.78 - Math.abs(u) * 0.15);
        set(base, x, y, col);
      } else {
        set(base, x, y, lerp(C.g0, C.g2, 0.88 - Math.abs(u) * 0.4));
      }
    }
  }
  // Submerged floating ice cubes
  const cube = (cx, cy, s, rot) => {
    const cs = Math.cos(rot), sn = Math.sin(rot);
    for (let v = -s; v <= s; v++) for (let u = -s; u <= s; u++) {
      const px = cx + u * cs - v * sn, py = cy + u * sn + v * cs;
      const edge = Math.abs(u) > s - 2 || Math.abs(v) > s - 2;
      set(base, px, py, edge ? C.W : lerp(C.i0, C.i1, 0.7 - u / (s * 3) - v / (s * 3)));
    }
  };
  cube(72, 74, 13, 0.2);
  cube(95, 92, 12, -0.35);
  cube(71, 114, 11, 0.12);
  // Subtle lemon slice inside liquid
  for (let y = 78; y <= 106; y++) for (let x = 50; x <= 74; x++) {
    const d = Math.hypot((x - 62) * 1.15, y - 92);
    if (d < 13 && x > 82 - hwAt(y) + 4) set(base, x, y, d > 10.5 ? C.r0 : d > 9 ? C.p0 : C.l2);
  }
  const bubbles = Array.from({ length: 22 }, (_, i) => [56 + (i * 23) % 52, (i * 11) % 48, (i % 3 === 0) ? 2.5 : 1.5]);
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    buf.set(base);
    // Rising fizzy bubbles inside soda
    for (const [bx, ph0, rad] of bubbles) {
      const u = ((f + ph0) % 48) / 48;
      const by = Math.round(130 - u * 74);
      const sx = Math.round(bx + Math.sin(u * Math.PI * 4 + ph0) * 3);
      for (let j = -rad; j <= rad; j++) for (let i = -rad; i <= rad; i++) {
        if (i * i + j * j <= rad * rad) set(buf, sx + i, by + j, C.W);
      }
    }
    // Wavy sparkling meniscus foam line
    for (let x = 44; x <= 120; x++) {
      const wy = 54 + Math.sin(x * 0.25 + ph * 2) * 1.4;
      set(buf, x, wy, C.W); set(buf, x, wy + 1, C.g2);
    }
    // Vertical glass highlight gleam
    for (let y = 48; y <= 132; y++) {
      const lx0 = Math.round(82 - hwAt(y) * 0.72);
      set(buf, lx0, y, C.W); set(buf, lx0 + 1, y, C.g2);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return sparkling_lemon_soda_hi;
},
function(){
const wooden_spinning_acrobat_hi = (() => {
  // 木製逆立ち人形（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#241712"), w0: hx("#5c3518"), w1: hx("#a8703a"), w2: hx("#e0af6c"),
    r0: hx("#7f1d22"), r1: hx("#cf3a3a"), r2: hx("#ff8070"),
    s0: hx("#d4a47d"), s1: hx("#fbd8b6"), h0: hx("#3b2316"),
    b0: hx("#20497c"), b1: hx("#4b88cf"), g0: hx("#f0c044")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const line = (b, x0, y0, x1, y1, th, col) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; disc(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, th, col); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const press = Math.sin(ph) * 0.5 + 0.5;
    const hop = Math.round(Math.sin(ph * 2) * 3);
    const flex = Math.round(press * 7);
    buf.fill(0);
    // Two tall parallel wooden handle rods squeezed together to flip the acrobat
    for (let y = 28; y <= 142; y++) {
      const t = (142 - y) / 114;
      const dx = (46 - flex * t * 0.4);
      for (let w = -6; w <= 6; w++) {
        const col = lerp(C.w0, C.w2, 0.72 - w / 12 + Math.sin(y * 0.14) * 0.06);
        set(buf, 82 - dx + w, y, col);
        set(buf, 82 + dx + w, y, col);
      }
    }
    // Lower wooden spacer block binding handles
    for (let y = 122; y <= 136; y++) for (let x = 32; x <= 132; x++) {
      set(buf, x, y, lerp(C.w0, C.w2, 0.68 - (y - 122) * 0.05 + Math.sin(x * 0.2) * 0.05));
    }
    // Cross cord spanning between upper posts
    const barY = 58 + hop;
    for (let x = 40; x <= 124; x++) {
      set(buf, x, barY - 1, C.w2); set(buf, x, barY, C.w1); set(buf, x, barY + 1, C.w0);
    }
    // Spinning wooden acrobat pivoted on hands
    const rot = ph * 2;
    const cs = Math.cos(rot), sn = Math.sin(rot);
    const tr = (lx, ly) => [82 + lx * cs - ly * sn, barY + lx * sn + ly * cs];
    // Outstretched arms gripping bar
    const [shL, syL] = tr(-13, 18), [shR, syR] = tr(13, 18);
    const [hdL, hyL] = tr(-18, 0), [hdR, hyR] = tr(18, 0);
    line(buf, shL, syL, hdL, hyL, 5, C.r1);
    line(buf, shR, syR, hdR, hyR, 5, C.r1);
    disc(buf, hdL, hyL, 4.5, C.s1);
    disc(buf, hdR, hyR, 4.5, C.s1);
    // Torso tunic in crimson with gold button stripe
    for (let v = 16; v <= 42; v++) for (let u = -12; u <= 12; u++) {
      const [px, py] = tr(u, v);
      set(buf, px, py, Math.abs(u) < 2 && v % 8 < 4 ? C.g0 : lerp(C.r0, C.r2, 0.72 - u / 24 - (v - 16) / 60));
    }
    // Kicking blue trousers & boots
    const [hipL, hipYL] = tr(-6, 42), [hipR, hipYR] = tr(6, 42);
    const [ftL, ftYL] = tr(-10, 62), [ftR, ftYR] = tr(10, 62);
    line(buf, hipL, hipYL, ftL, ftYL, 5, C.b1);
    line(buf, hipR, hipYR, ftR, ftYR, 5, C.b1);
    disc(buf, ftL, ftYL, 5.5, C.h0);
    disc(buf, ftR, ftYR, 5.5, C.h0);
    // Head & bright painted cap
    const [hx0, hy0] = tr(0, 12);
    disc(buf, hx0, hy0, 12, (dx, dy) => lerp(C.s0, C.s1, 0.72 - dx / 24 - dy / 24));
    for (let u = -11; u <= 11; u++) for (let v = -1; v <= 11; v++) {
      if (u * u + v * v <= 121 && v > 2) {
        const [px, py] = tr(u, 12 - v);
        set(buf, px, py, lerp(C.b0, C.b1, 0.7 - u / 24));
      }
    }
    const [e1x, e1y] = tr(-4, 12), [e2x, e2y] = tr(4, 12);
    disc(buf, e1x, e1y, 1.8, C.K); disc(buf, e2x, e2y, 1.8, C.K);
    // Side brass rivets on handles
    disc(buf, 82 - 46 + flex * 0.25, 58 + hop, 4, C.g0);
    disc(buf, 82 + 46 - flex * 0.25, 58 + hop, 4, C.g0);
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_spinning_acrobat_hi;
},
function(){
const hanging_macrame_plant_hi = (() => {
  // マクラメ吊り鉢グリーン（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#1c241b"), c0: hx("#a89270"), c1: hx("#e3d3b3"), c2: hx("#f7efe0"),
    p0: hx("#783721"), p1: hx("#be633c"), p2: hx("#e38b5d"),
    g0: hx("#1f4d2d"), g1: hx("#418c4e"), g2: hx("#82c975"), r0: hx("#4b3928"), r1: hx("#997856")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const line = (b, x0, y0, x1, y1, th, col) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; disc(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, th, col); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  const leaf = (x, y, rx, ry, ang) => {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    for (let v = -ry; v <= ry; v++) for (let u = -rx; u <= rx; u++) {
      const e = (u / rx) ** 2 + (v / ry) ** 2;
      if (e <= 1) {
        const px = x + u * cs - v * sn, py = y + u * sn + v * cs;
        const vein = Math.abs(v) < 0.8;
        set(buf, px, py, vein ? C.g2 : lerp(C.g0, C.g2, 0.72 - u / (rx * 2.5) - Math.abs(v) / (ry * 2)));
      }
    }
  };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const sway = Math.sin(ph) * 0.065;
    const pivotX = 82, pivotY = 20;
    const px = (lx, ly) => [pivotX + lx * Math.cos(sway) - ly * Math.sin(sway), pivotY + lx * Math.sin(sway) + ly * Math.cos(sway)];
    buf.fill(0);
    // Wooden hanging ring at top
    for (let a = 0; a < Math.PI * 2; a += 0.08) disc(buf, pivotX + Math.cos(a) * 8, pivotY + Math.sin(a) * 8, 2.5, C.r1);
    // Back macrame cords fanning down from ring
    const topL = px(-28, 56), topR = px(28, 56), topC = px(0, 62), rng = px(0, 8);
    line(buf, rng[0], rng[1], topL[0], topL[1], 2.2, C.c0);
    line(buf, rng[0], rng[1], topR[0], topR[1], 2.2, C.c0);
    line(buf, rng[0], rng[1], topC[0], topC[1], 2.2, C.c1);
    // Bushy potted plant foliage & cascading vines behind macrame cradle
    const potTop = px(0, 62);
    for (let k = 0; k < 10; k++) {
      const lx = -22 + k * 5, ly = 56 - Math.sin(k * 0.35) * 16;
      const p = px(lx, ly);
      leaf(p[0], p[1], 11, 6, (k - 4.5) * 0.28 + sway);
    }
    for (const [sx, len, dir] of [[-26, 46, -1], [28, 50, 1], [-12, 34, -0.5], [14, 38, 0.5]]) {
      for (let t = 0; t <= len; t += 7) {
        const vx = sx + Math.sin(t * 0.14 + ph) * 3.5 + dir * t * 0.15;
        const p = px(vx, 62 + t);
        leaf(p[0], p[1], 7.5, 4.5, dir * 0.8 + sway * 1.4);
      }
    }
    // Terracotta pot body
    for (let ly = 64; ly <= 102; ly++) {
      const hw = 28 - (ly - 64) * 0.24;
      for (let lx = -hw; lx <= hw; lx++) {
        const p = px(lx, ly);
        const rimBand = ly <= 71 ? 0.1 : 0;
        const u = lx / hw;
        set(buf, p[0], p[1], lerp(C.p0, C.p2, 0.65 - u * 0.42 + rimBand - (ly - 64) * 0.006));
      }
    }
    // Front macrame diamond lattice & wooden beads
    const knots = [[-26, 66], [26, 66], [-13, 76], [13, 76], [0, 86], [-21, 96], [21, 96], [0, 106]];
    const drawC = (a, b) => { const pa = px(a[0], a[1]), pb = px(b[0], b[1]); line(buf, pa[0], pa[1], pb[0], pb[1], 2, C.c1); };
    drawC([-26, 66], [-13, 76]); drawC([0, 62], [-13, 76]);
    drawC([0, 62], [13, 76]); drawC([26, 66], [13, 76]);
    drawC([-13, 76], [0, 86]); drawC([13, 76], [0, 86]);
    drawC([-13, 76], [-21, 96]); drawC([13, 76], [21, 96]);
    drawC([0, 86], [0, 106]); drawC([-21, 96], [0, 106]); drawC([21, 96], [0, 106]);
    drawC([0, 8], [-26, 66]); drawC([0, 8], [26, 66]);
    for (const [kx, ky] of knots) {
      const p = px(kx, ky);
      disc(buf, p[0], p[1], 3.8, (dx, dy) => lerp(C.c0, C.c2, 0.7 - dx * 0.1 - dy * 0.1));
    }
    // Swinging tassel fringe below pot
    const ts = px(0, 106);
    for (let k = -4; k <= 4; k++) {
      const ex = ts[0] + k * 2.2 + Math.sin(ph + k * 0.3) * 3.5;
      line(buf, ts[0] + k * 0.9, ts[1], ex, ts[1] + 20 - Math.abs(k), 1.4, k % 2 ? C.c1 : C.c2);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return hanging_macrame_plant_hi;
},
function(){
const leather_boxing_glove_hi = (() => {
  // 赤いボクシンググローブ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#261013"), r0: hx("#5c1018"), r1: hx("#a81c28"), r2: hx("#e03842"), r3: hx("#ff8e8e"),
    w0: hx("#b5bcc7"), w1: hx("#eef2f7"), w2: hx("#ffffff"), y0: hx("#ffd966"), W: hx("#fff6e0")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    // Quick sharp jab forward around f=12..22
    const jab = f < 10 ? -Math.sin(f / 10 * Math.PI / 2) * 8 : f < 18 ? -8 + ((f - 10) / 8) * 26 : 18 - ((f - 18) / 30) * 18;
    const jx = Math.round(jab), jy = Math.round(Math.sin(ph) * 2);
    buf.fill(0);
    // White taped wrist cuff
    for (let y = 50 + jy; y <= 112 + jy; y++) for (let x = 18 + jx; x <= 56 + jx; x++) {
      const v = (y - (50 + jy)) / 62;
      const seam = (x - (18 + jx)) % 12 === 0 || (y - (50 + jy)) === 31;
      set(buf, x, y, seam ? C.w0 : lerp(C.w0, C.w2, 0.85 - v * 0.45 - Math.abs(v - 0.35) * 0.12));
    }
    // Red padded cuff piping
    for (let y = 48 + jy; y <= 114 + jy; y++) for (let x = 50 + jx; x <= 58 + jx; x++) {
      const v = (y - (48 + jy)) / 66;
      set(buf, x, y, lerp(C.r0, C.r2, 0.78 - v * 0.55));
    }
    // Rounded glossy leather fist body
    const fx = 88 + jx, fy = 78 + jy;
    for (let y = fy - 48; y <= fy + 46; y++) for (let x = fx - 38; x <= fx + 46; x++) {
      const dx = (x - fx) / (x > fx ? 44 : 36);
      const dy = (y - fy) / (y < fy ? 44 : 42);
      const d = dx * dx + dy * dy;
      if (d <= 1) {
        const s = 0.82 - dx * 0.25 - dy * 0.38 - d * 0.22;
        let col = s > 0.78 ? lerp(C.r2, C.r3, (s - 0.78) * 3.8) : lerp(C.r0, C.r2, s * 1.15);
        // Glossy top knuckle specular arc
        if (dx > -0.45 && dx < 0.45 && dy > -0.78 && dy < -0.42 && (dx * 0.7 + dy + 0.62) ** 2 < 0.025) col = lerp(col, C.W, 0.65);
        set(buf, x, y, col);
      }
    }
    // Tucked thumb lobe along bottom side
    const tx = 80 + jx, ty = 114 + jy;
    for (let y = ty - 18; y <= ty + 20; y++) for (let x = tx - 28; x <= tx + 24; x++) {
      const dx = (x - tx) / 26, dy = (y - ty) / 18;
      const d = dx * dx + dy * dy;
      if (d <= 1) {
        const crease = d > 0.82 && dy < 0;
        set(buf, x, y, crease ? C.r0 : lerp(C.r0, C.r2, 0.72 - dy * 0.35 - dx * 0.15));
      }
    }
    // Crease seam line separating thumb & palm
    for (let x = 58 + jx; x <= 104 + jx; x++) set(buf, x, 98 + jy + Math.sin((x - 58 - jx) * 0.09) * 3, C.r0);
    // Impact motion streaks on peak punch (f 15..24)
    if (f >= 15 && f <= 24) {
      const len = 14 - Math.abs(f - 19) * 1.8;
      for (const oy of [-18, 0, 18]) {
        for (let k = 0; k < len; k++) set(buf, 138 + k, fy + oy + (oy === 0 ? 0 : oy * 0.08 * k), k < 4 ? C.y0 : C.W);
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return leather_boxing_glove_hi;
},
function(){
const wooden_cajon_drum_hi = (() => {
  // 木箱カホン打楽器（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#21150e"), w0: hx("#4b2c18"), w1: hx("#8c582e"), w2: hx("#c68c53"), w3: hx("#e8be84"),
    t0: hx("#7a4a24"), t1: hx("#b57e46"), t2: hx("#e0b277"),
    h0: hx("#1c110c"), s0: hx("#382b24"), n0: hx("#ff9e42"), n1: hx("#ffe46b")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const note = (b, x, y, col) => {
    for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) if ((i / 4) ** 2 + (j / 3) ** 2 <= 1) set(b, x + i, y + j, col);
    for (let j = -13; j <= 0; j++) { set(b, x + 3, y + j, col); set(b, x + 4, y + j, col); }
    for (let i = 0; i <= 6; i++) { set(b, x + 3 + i, y - 13 + i * 0.4, col); set(b, x + 3 + i, y - 12 + i * 0.4, col); }
  };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const hit1 = f >= 4 && f <= 12 ? Math.sin((f - 4) / 8 * Math.PI) : 0;
    const hit2 = f >= 28 && f <= 36 ? Math.sin((f - 28) / 8 * Math.PI) : 0;
    const vib = Math.round((hit1 + hit2) * 2);
    buf.fill(0);
    // Clean 3-face oblique wooden cajon box: Top (y=26..48), Left side (x=30..64), Front tapa (x=64..128)
    // Rubber feet
    for (const fx of [38, 72, 120]) for (let y = 136; y <= 142; y++) for (let x = fx - 5; x <= fx + 5; x++) set(buf, x, y, C.s0);
    // Top seating face parallelogram: back (64,26)-(128,26), front (30,48)-(94,48) -> let's tilt slightly cleanly
    const xL0 = 30, xM0 = 68, xR0 = 128;
    // Left dark walnut side (x=30..68, sloped top from 44 down to 54, bottom 124 to 136)
    for (let x = xL0; x <= xM0; x++) {
      const u = (x - xL0) / (xM0 - xL0);
      const yT = Math.round(44 + u * 10);
      const yB = Math.round(124 + u * 12);
      for (let y = yT; y <= yB; y++) {
        const grain = Math.sin(x * 0.35 + y * 0.09) * 0.07;
        set(buf, x + vib * 0.4, y, lerp(C.w0, C.w1, 0.72 - (y - yT) / 140 + grain));
      }
    }
    // Right birch front striking tapa (x=68..128, sloped top from 54 up to 40, bottom 136 up to 122)
    for (let x = xM0; x <= xR0; x++) {
      const u = (x - xM0) / (xR0 - xM0);
      const yT = Math.round(54 - u * 14);
      const yB = Math.round(136 - u * 14);
      for (let y = yT; y <= yB; y++) {
        const grain = Math.sin(y * 0.3 + Math.sin(x * 0.09) * 2.5) * 0.08;
        const border = x < xM0 + 3 || x > xR0 - 3 || y < yT + 3 || y > yB - 3;
        set(buf, x + vib * 0.4, y, border ? C.w0 : lerp(C.w1, C.w3, 0.74 - u * 0.22 - (y - yT) / 160 + grain));
      }
    }
    // Top diamond seating face connecting all four corners cleanly: (30,44), (90,30), (128,40), (68,54)
    for (let u = 0; u <= 1; u += 0.012) for (let v = 0; v <= 1; v += 0.018) {
      const px = 30 + u * 38 + v * 60;
      const py = 44 + u * 10 - v * 14;
      const grain = Math.sin(px * 0.14 + py * 0.35) * 0.05;
      set(buf, px + vib * 0.4, py, lerp(C.t1, C.t2, 0.78 - u * 0.15 - v * 0.15 + grain));
    }
    // Corner screws along birch tapa face
    for (const [sx, sy] of [[73, 58], [122, 46], [73, 94], [122, 82], [73, 130], [122, 118]]) {
      set(buf, sx + vib * 0.4, sy, C.s0); set(buf, sx + 1 + vib * 0.4, sy, C.s0);
    }
    // Acoustic sound hole carved on left walnut side
    const hx0 = 49 + vib * 0.4, hy0 = 88;
    for (let y = hy0 - 15; y <= hy0 + 15; y++) for (let x = Math.round(hx0 - 10); x <= Math.round(hx0 + 10); x++) {
      const e = ((x - hx0) / 9) ** 2 + ((y - hy0) / 14) ** 2;
      if (e <= 1) set(buf, x, y, e > 0.74 ? C.w2 : C.h0);
    }
    // Sound ripple pulse on hit
    const rp = hit1 || hit2;
    if (rp > 0.15) {
      const rad = 11 + (1 - rp) * 14;
      for (let a = 0; a < Math.PI * 2; a += 0.12) set(buf, 98 + Math.cos(a) * rad, 86 + Math.sin(a) * rad, C.n1);
    }
    const nu1 = f / N, nu2 = ((f + 24) % N) / N;
    note(buf, 118 + Math.sin(nu1 * Math.PI * 2) * 7, 66 - nu1 * 34, nu1 < 0.7 ? C.n1 : C.n0);
    note(buf, 136 + Math.cos(nu2 * Math.PI * 2) * 6, 94 - nu2 * 38, nu2 < 0.65 ? C.n0 : C.n1);
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_cajon_drum_hi;
},
function(){
const cut_beeswax_block_hi = (() => {
  // 天然蜜蝋ブロック（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#2e1c0a"), w0: hx("#8c4f0d"), w1: hx("#c98018"), w2: hx("#ebae34"), w3: hx("#f8d76d"), w4: hx("#fff2b2"),
    c0: hx("#a86412"), c1: hx("#f4c542"), W: hx("#fffbe6")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const hexDist = (x, y, s) => {
    const qx = x / s, qy = y / (s * 0.65);
    const rx = ((qx % 1.732) + 1.732) % 1.732 - 0.866;
    const ry = ((qy % 1.5) + 1.5) % 1.5 - 0.75;
    return Math.max(Math.abs(rx), Math.abs(rx) * 0.5 + Math.abs(ry) * 0.866);
  };
  const base = new Uint32Array(S * S);
  // Warm 3/4 rounded-edge block of raw golden beeswax
  // Top face (diamond with slightly convex edges)
  for (let y = 34; y <= 98; y++) for (let x = 22; x <= 142; x++) {
    const dx = Math.abs(x - 82) / 60, dy = Math.abs(y - 66) / 31;
    if (dx + dy <= 1.03) {
      const h = hexDist(x + y * 0.2, y - x * 0.1, 10);
      const cell = h > 0.68 ? -0.14 : (0.1 - h * 0.1);
      const shade = 0.78 - (x - 82) / 140 - (y - 66) / 90 + cell;
      set(base, x, y, shade > 0.8 ? lerp(C.w3, C.w4, (shade - 0.8) * 3) : lerp(C.w1, C.w3, shade * 1.15));
    }
  }
  // Left vertical cut face
  for (let y = 66; y <= 134; y++) for (let x = 22; x <= 82; x++) {
    const topY = 66 + (x - 22) * 0.51;
    const botY = 104 + (x - 22) * 0.51;
    if (y >= topY && y <= botY) {
      const v = (y - topY) / 38;
      const waxWave = Math.sin(x * 0.18 + y * 0.08) * 0.04;
      set(base, x, y, lerp(C.w0, C.w2, 0.72 - v * 0.36 + waxWave));
    }
  }
  // Right shadowed cut face with small carved corner notch
  for (let y = 66; y <= 134; y++) for (let x = 82; x <= 142; x++) {
    const topY = 97 - (x - 82) * 0.51;
    const botY = 135 - (x - 82) * 0.51;
    if (y >= topY && y <= botY) {
      const v = (y - topY) / 38;
      set(base, x, y, lerp(C.w0, C.w1, 0.68 - v * 0.42 - (x - 82) / 140));
    }
  }
  // Crisp bright highlight along front ridges
  for (let x = 24; x <= 82; x++) set(base, x, 66 + (x - 22) * 0.51, C.w4);
  for (let x = 82; x <= 140; x++) set(base, x, 97 - (x - 82) * 0.51, C.w3);
  for (let y = 97; y <= 134; y++) set(base, 82, y, C.w2);
  // Small cut sliver resting beside block
  for (let y = 114; y <= 138; y++) for (let x = 112; x <= 142; x++) {
    const dx = Math.abs(x - 127) / 15, dy = Math.abs(y - 125) / 11;
    if (dx + dy <= 1) set(base, x, y, y < 126 ? C.w3 : C.w1);
  }
  rim(base, C.K);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    // Warm honeyed luster band sweeping smoothly across embossed top
    const band = (f / N) * 168 - 84;
    for (let y = 36; y <= 96; y++) for (let x = 24; x <= 140; x++) {
      const i = y * S + x;
      if (!out[i] || out[i] === C.K) continue;
      const d = Math.abs((x - 82) * 0.8 + (y - 66) * 1.1 - band);
      if (d < 8) out[i] = lerp(out[i], C.W, (1 - d / 8) * 0.52);
    }
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return cut_beeswax_block_hi;
},
function(){
const wooden_clothes_brush_hi = (() => {
  // 木製洋服ブラシ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#26180f"), w0: hx("#4b2a14"), w1: hx("#8a5328"), w2: hx("#c98a4f"), w3: hx("#e8ba80"),
    b0: hx("#9c8559"), b1: hx("#d4c094"), b2: hx("#f2e4c2"),
    d0: hx("#d4dce8"), d1: hx("#f7fbff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const sw = Math.round(Math.sin(ph) * 8);
    const tilt = Math.sin(ph) * 0.06;
    buf.fill(0);
    // Dense boar bristles flexing gently during sweep
    for (let x = 34; x <= 108; x++) {
      const tuft = Math.sin(x * 0.9) * 0.14;
      for (let y = 84; y <= 118; y++) {
        const v = (y - 84) / 34;
        const bx = x + sw - Math.sin(ph) * v * 4;
        const by = y + (x - 71) * tilt;
        if (Math.abs(v - 0.96) < 0.06 && (x % 4 < 2)) continue;
        set(buf, bx, by, lerp(C.b0, C.b2, 0.55 + v * 0.35 + tuft));
      }
    }
    // Contoured walnut wooden brush head + handle extending right (centered comfortably)
    for (let x = 30; x <= 136; x++) {
      let y0, y1;
      if (x <= 110) {
        const u = (x - 70) / 41;
        y0 = 64 - Math.sqrt(Math.max(0, 1 - u * u)) * 12;
        y1 = 86;
      } else {
        const t = (x - 110) / 26;
        y0 = 61 + t * 5 - Math.sin(t * Math.PI) * 4;
        y1 = 76 + t * 2 - Math.sin(t * Math.PI) * 2;
      }
      for (let y = Math.round(y0); y <= Math.round(y1); y++) {
        const v = (y - y0) / Math.max(1, y1 - y0);
        const grain = Math.sin(y * 0.35 + Math.sin(x * 0.09) * 2.5) * 0.08;
        set(buf, x + sw, y + (x - 71) * tilt, lerp(C.w0, C.w3, 0.78 - v * 0.45 + grain));
      }
    }
    const hx0 = 127 + sw, hy0 = 69 + (127 - 71) * tilt;
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j <= 7) set(buf, hx0 + i, hy0 + j, 0);
    // Compact whisked dust specks staying well inside frame
    for (let k = 0; k < 8; k++) {
      const u = ((f + k * 6) % 48) / 48;
      const dir = k % 2 ? 1 : -1;
      const dx = 72 + dir * (22 + u * 28) + Math.sin(u * 8 + k) * 3;
      const dy = 119 - u * 14 + Math.cos(k * 2) * 4;
      if (u < 0.85) {
        const c = k % 3 === 0 ? C.d1 : C.d0;
        set(buf, dx, dy, c); set(buf, dx + 1, dy, c);
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_clothes_brush_hi;
},
function(){
const healing_clover_aura_hi = (() => {
  // 四つ葉の回復オーラ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#122e1f"), g0: hx("#1e6e3e"), g1: hx("#42b860"), g2: hx("#8ef28d"), g3: hx("#e0ffd4"),
    W: hx("#ffffff"), y0: hx("#f0ff99")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  const drawLeaf = (cx, cy, ang, r) => {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    for (let u = 0; u <= r * 2.1; u++) for (let v = -r * 1.1; v <= r * 1.1; v++) {
      // Heart-like clover petal silhouette
      const nu = u / r - 1.05, nv = Math.abs(v) / r;
      const d = (nu * nu + nv * nv - 0.55) ** 2 + (nv - 0.48) * 0.25;
      const inside = nu * nu + (nv - 0.34) * (nv - 0.34) <= 0.48 && (u > r * 0.3 || nv < 0.25);
      if (inside) {
        const px = cx + u * cs - v * sn, py = cy + u * sn + v * cs;
        const vein = Math.abs(v) < 0.9 && u < r * 1.5;
        set(buf, px, py, vein ? C.g3 : lerp(C.g0, C.g2, 0.35 + (u / (r * 2.1)) * 0.55 - Math.abs(v) / (r * 1.6)));
      }
    }
  };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const cx = 82, cy = 78 + Math.round(Math.sin(ph) * 4);
    buf.fill(0);
    // Double expanding glowing healing rings near bottom
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const rx = 28 + u * 34, ry = 10 + u * 10;
      const ry0 = 122 - u * 54;
      for (let a = 0; a < Math.PI * 2; a += 0.04) {
        const px = cx + Math.cos(a) * rx, py = ry0 + Math.sin(a) * ry;
        const c = u < 0.4 ? C.g3 : u < 0.75 ? C.g2 : C.g1;
        set(buf, px, py, c); set(buf, px, py + 1, c); set(buf, px, py - 1, u < 0.5 ? C.W : c);
      }
    }
    // Curved delicate stem
    for (let t = 0; t <= 42; t++) {
      const sx = cx + Math.sin(t * 0.07) * 5;
      const sy = cy + t;
      set(buf, sx - 1, sy, C.g0); set(buf, sx, sy, C.g1); set(buf, sx + 1, sy, C.g2);
    }
    // Four symmetrical glowing clover leaves
    const pulse = 22 + Math.sin(ph * 2) * 1.6;
    for (let k = 0; k < 4; k++) drawLeaf(cx, cy, ph * 0.25 + k * Math.PI / 2 + Math.PI / 4, pulse);
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (i * i + j * j <= 16) set(buf, cx + i, cy + j, i * i + j * j < 5 ? C.W : C.g3);
    // Floating sparkle motes & mini healing crosses
    for (let k = 0; k < 10; k++) {
      const u = ((f + k * 5) % 48) / 48;
      const mx = cx + Math.sin(k * 2.1 + u * 3) * (36 + (k % 3) * 8);
      const my = 128 - u * 96;
      const cross = k % 3 === 0;
      const col = u < 0.5 ? C.y0 : C.g3;
      set(buf, mx, my, C.W);
      if (cross) { set(buf, mx - 2, my, col); set(buf, mx - 1, my, col); set(buf, mx + 1, my, col); set(buf, mx + 2, my, col); set(buf, mx, my - 2, col); set(buf, mx, my - 1, col); set(buf, mx, my + 1, col); set(buf, mx, my + 2, col); }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return healing_clover_aura_hi;
},
function(){
const golden_star_rating_bar_hi = (() => {
  // 三つ星の評価ランク枠（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#0e1324"), n0: hx("#1a294d"), n1: hx("#2d4780"), n2: hx("#4b6db3"),
    s0: hx("#6f80a3"), s1: hx("#cad8f0"),
    g0: hx("#995c0c"), g1: hx("#e8a422"), g2: hx("#ffe159"), g3: hx("#fff8bf"), W: hx("#ffffff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  const inside = (x, y) => {
    const x0 = 14, y0 = 50, x1 = 150, y1 = 114, r = 16;
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  };
  // Beveled dark navy rank plaque
  for (let y = 50; y <= 114; y++) for (let x = 14; x <= 150; x++) {
    if (!inside(x, y)) continue;
    const inner = x >= 19 && x <= 145 && y >= 55 && y <= 109 && ((Math.max(31 - x, 0, x - 133) ** 2 + Math.max(67 - y, 0, y - 97) ** 2) <= 144);
    base[y * S + x] = inner ? lerp(C.n0, C.n1, 1 - (y - 55) / 54) : lerp(C.s0, C.s1, 0.85 - (y - 50) / 72);
  }
  const star = (b, cx, cy, ro, ri, glow) => {
    for (let y = Math.floor(cy - ro); y <= Math.ceil(cy + ro); y++) for (let x = Math.floor(cx - ro); x <= Math.ceil(cx + ro); x++) {
      const dx = x - cx, dy = y - cy;
      const r = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) + Math.PI / 2;
      const sec = ((a % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
      const lim = ri + (ro - ri) * Math.abs(sec - Math.PI / 5) / (Math.PI / 5);
      if (r <= lim) {
        let col = lerp(C.g0, C.g2, 0.72 - dx / (ro * 2) - dy / (ro * 2));
        if (r > lim - 2.2) col = C.g0;
        if (glow > 0.2) col = lerp(col, C.g3, glow * 0.65);
        set(b, x, y, col);
      }
    }
  };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(base);
    // Sequential pop & sparkle for three golden stars
    const xs = [44, 82, 120];
    for (let k = 0; k < 3; k++) {
      const d = (f - k * 14 + N) % N;
      const pop = d < 12 ? Math.sin(d / 12 * Math.PI) : 0;
      const ro = 17 + pop * 4.5 + (k === 1 ? 2.5 : 0);
      star(buf, xs[k], 82 - (k === 1 ? 2 : 0), ro, ro * 0.44, pop);
      if (pop > 0.45) {
        const sr = Math.round(pop * 7);
        const sx = xs[k] + 10, sy = 64;
        for (let t = -sr; t <= sr; t++) { set(buf, sx + t, sy, C.W); set(buf, sx, sy + t, C.W); }
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return golden_star_rating_bar_hi;
},
function(){
const striped_hot_air_blimp_hi = (() => {
  // 縞模様の可愛い小型飛行船（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#261515"), r0: hx("#7a1b20"), r1: hx("#cf3a3a"), r2: hx("#ff8073"),
    c0: hx("#c4a87e"), c1: hx("#f0e1c2"), c2: hx("#fff8e8"),
    b0: hx("#6b4620"), b1: hx("#b57c3c"), g0: hx("#4f6c8a"), g1: hx("#aee2ff"), m0: hx("#4f586b"), m1: hx("#b6c2d6")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const by = Math.round(Math.sin(ph) * 5);
    const cy = 72 + by;
    buf.fill(0);
    // Top & bottom rear stabilizer fins
    for (let x = 18; x <= 48; x++) {
      const t = (48 - x) / 30;
      for (let y = cy - 42 * t; y <= cy - 8; y++) set(buf, x, y, lerp(C.r0, C.r2, 0.72 - (y - (cy - 42)) / 50));
      for (let y = cy + 8; y <= cy + 40 * t; y++) set(buf, x, y, lerp(C.r0, C.r1, 0.65 - (y - cy) / 50));
    }
    // Suspension cables & wooden gondola cabin
    for (const sx of [68, 102]) {
      for (let y = cy + 32; y <= cy + 49; y++) set(buf, sx, y, C.b0);
    }
    for (let y = cy + 44; y <= cy + 61; y++) {
      const u = (y - (cy + 44)) / 17;
      for (let x = 64; x <= 106; x++) {
        const glass = y >= cy + 47 && y <= cy + 53 && ((x >= 70 && x <= 79) || (x >= 86 && x <= 95));
        set(buf, x, y, glass ? lerp(C.g0, C.g1, 0.75 - (y - (cy + 47)) * 0.12) : lerp(C.b0, C.b1, 0.72 - u * 0.4));
      }
    }
    // Spinning rear propeller mounted on gondola stern
    const pLen = 10 + Math.abs(Math.sin(ph * 6)) * 6;
    for (let j = -pLen; j <= pLen; j++) {
      set(buf, 61, cy + 52 + j, C.m1); set(buf, 62, cy + 52 + j, C.m0);
    }
    // Plump cream-and-crimson striped blimp envelope
    for (let y = cy - 41; y <= cy + 41; y++) for (let x = 22; x <= 146; x++) {
      const dx = (x - 84) / 62;
      const dy = (y - cy) / 40;
      const e = dx * dx + dy * dy;
      if (e <= 1) {
        const stripe = Math.floor((x - 22) / 14) % 2 === 0;
        const s = 0.82 - dy * 0.36 - dx * 0.18 - e * 0.15;
        set(buf, x, y, stripe ? lerp(C.r0, C.r2, s) : lerp(C.c0, C.c2, s));
      }
    }
    // Horizontal belly seam rib & nose cone cap
    for (let x = 26; x <= 140; x++) {
      const t = (x - 84) / 62;
      if (Math.abs(t) < 0.94) set(buf, x, cy + Math.sqrt(1 - t * t) * 14, C.r0);
    }
    for (let y = cy - 12; y <= cy + 12; y++) for (let x = 140; x <= 149; x++) {
      if (((x - 140) / 9) ** 2 + ((y - cy) / 12) ** 2 <= 1) set(buf, x, y, lerp(C.m0, C.m1, 0.72 - (y - cy) / 24));
    }
    // Subtle puffy speed/wind trail behind tail
    const wt = (f % 24) / 24;
    for (let i = 0; i < 8; i++) set(buf, 22 - wt * 10 - i, cy - 2 + Math.sin(ph) * 2, C.c2);
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return striped_hot_air_blimp_hi;
}
]);
