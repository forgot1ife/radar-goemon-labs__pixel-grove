window.pixelBatch("6711-hi",[
function(){
const wooden_apiary_hive_box_hi = (() => {
  // 木製の養蜂巣箱（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#261a0e"), y0: hx("#b57e22"), y1: hx("#e8b648"), y2: hx("#fce286"),
    r0: hx("#5c3a1e"), r1: hx("#9c6b3d"), r2: hx("#c9945d"),
    g0: hx("#2c5f2d"), g1: hx("#61a84f"), f0: hx("#f06684"), f1: hx("#ffd659"),
    h0: hx("#26160a"), W: hx("#ffffff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, c) => { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(b, x, y, c); };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Grassy base & wooden stilt legs
  for (let y = 122; y <= 142; y++) for (let x = 24; x <= 140; x++) {
    const u = (x - 82) / 58, v = (y - 132) / 10;
    if (u * u + v * v <= 1) set(base, x, y, lerp(C.g0, C.g1, 0.72 - v * 0.45 + Math.sin(x * 0.4) * 0.1));
  }
  for (const lx of [46, 108]) for (let y = 118; y <= 134; y++) for (let x = lx; x <= lx + 10; x++) set(base, x, y, lerp(C.r0, C.r1, (118 + 10 - x + lx) * 0.04));
  // Stacked pastel-yellow wooden brood boxes
  for (let b = 0; b < 3; b++) {
    const y0 = 58 + b * 20, y1 = y0 + 19;
    for (let y = y0; y <= y1; y++) for (let x = 42; x <= 122; x++) {
      const shade = 0.78 - (x - 42) / 110 - (y === y1 ? 0.35 : 0);
      const join = (x < 46 || x > 118) && ((y - y0) % 5 < 2);
      set(base, x, y, join ? C.y0 : lerp(C.y0, C.y2, shade));
    }
    // Side cleat grip bar
    for (let y = y0 + 7; y <= y0 + 11; y++) for (let x = 66; x <= 98; x++) set(base, x, y, y === y0 + 11 ? C.y0 : C.y2);
  }
  // Landing board & dark bee entrance slit
  for (let y = 114; y <= 118; y++) for (let x = 58; x <= 106; x++) set(base, x, y, C.h0);
  for (let y = 118; y <= 122; y++) for (let x = 36; x <= 128; x++) set(base, x, y, lerp(C.r0, C.r2, 0.78 - (y - 118) * 0.18));
  // Sloped cedar shingle gable roof
  for (let y = 26; y <= 58; y++) {
    const hw = 14 + (y - 26) * 1.45;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const side = x < 82 ? 0.2 : -0.1;
      const sh = (Math.floor(y / 6) % 2) * 0.08;
      set(base, x, y, lerp(C.r0, C.r2, 0.58 + side + sh - (y - 26) / 68));
    }
  }
  // Wildflowers clustered along grass base
  for (const [fx, fy, c] of [[28, 128, C.f0], [36, 134, C.f1], [128, 130, C.f1], [134, 125, C.f0]]) {
    disc(base, fx, fy, 4.2, c); disc(base, fx, fy, 1.5, C.y2);
  }
  const buf = new Uint32Array(S * S);
  const drawBee = (x, y, flap) => {
    for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) if ((i / 4) ** 2 + (j / 3) ** 2 <= 1) set(buf, x + i, y + j, (i % 3 === 0) ? C.K : C.y2);
    const wy = flap ? -5 : -3;
    disc(buf, x - 1, y + wy, 2.2, C.W); disc(buf, x + 2, y + wy, 2, C.W);
  };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    buf.set(base);
    drawBee(82 + Math.cos(ph) * 44, 98 + Math.sin(ph * 2) * 12, f % 2 === 0);
    drawBee(82 + Math.cos(ph + 2.6) * 34, 112 + Math.sin(ph * 3 + 1) * 9, f % 2 === 1);
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_apiary_hive_box_hi;
},
function(){
const silver_rapier_guard_hi = (() => {
  // 籠柄の銀の細身レイピア（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#161b29"), s0: hx("#4f5f7a"), s1: hx("#99aec9"), s2: hx("#d4e4f7"), W: hx("#ffffff"),
    g0: hx("#5c4119"), g1: hx("#b58638"), g2: hx("#f0d07a"),
    l0: hx("#263554"), l1: hx("#4a669c"), c0: hx("#9ce8ff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Diagonal slender steel blade from guard toward top-right corner
  for (let i = 0; i <= 110; i++) {
    const t = i / 110;
    const cx = 54 + t * 88, cy = 108 - t * 86;
    const hw = 4.6 * (1 - t * 0.72);
    for (let w = -hw; w <= hw; w++) {
      const col = w < 0 ? lerp(C.s1, C.W, 0.75 + w / 8) : lerp(C.s0, C.s1, 1 - w / hw);
      set(base, cx + w * 0.7, cy + w * 0.7, col);
    }
  }
  // Ornate swept-hilt basket guard & S-quillions
  for (let a = 0; a < Math.PI * 2; a += 0.04) {
    const gx = 54 + Math.cos(a) * 19 - Math.sin(a) * 9;
    const gy = 108 + Math.cos(a) * 11 + Math.sin(a) * 18;
    disc(base, gx, gy, 2.2, lerp(C.s0, C.s2, 0.65 - Math.sin(a) * 0.3));
  }
  // Crossbar quillion bars & curved knuckle bow
  for (let i = -30; i <= 30; i++) {
    const qx = 52 + i * 0.72, qy = 106 + i * 0.72;
    disc(base, qx, qy, 2.6, Math.abs(i) > 25 ? C.g2 : C.s2);
  }
  for (let t = 0; t <= 1; t += 0.03) {
    const bx = 54 - t * 30 - Math.sin(t * Math.PI) * 10;
    const by = 108 + t * 28 - Math.sin(t * Math.PI) * 16;
    disc(base, bx, by, 2.2, lerp(C.s1, C.W, 0.6));
  }
  // Leather wire-wrapped grip & spherical pommel
  for (let i = 0; i <= 32; i++) {
    const gx = 50 - i * 0.85, gy = 112 + i * 0.82;
    disc(base, gx, gy, 4.4, (i % 5 < 2) ? C.g2 : lerp(C.l0, C.l1, 0.65));
  }
  disc(base, 22, 140, 7.5, (dx, dy) => lerp(C.s0, C.W, 0.72 - dx / 16 - dy / 16));
  // Center jewel cup inside guard
  disc(base, 54, 108, 6.5, (dx, dy) => lerp(C.g0, C.g2, 0.7 - dx / 12 - dy / 12));
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(base);
    // Razor-sharp glint sweeping up the rapier blade
    const u = (f % 36) / 36;
    if (f < 36) {
      const cx = 56 + u * 86, cy = 106 - u * 84;
      for (let d = -9; d <= 9; d++) {
        set(buf, cx + d, cy, Math.abs(d) < 4 ? C.W : C.c0);
        set(buf, cx, cy + d, Math.abs(d) < 4 ? C.W : C.c0);
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return silver_rapier_guard_hi;
},
function(){
const ripe_pomegranate_split_hi = (() => {
  // 宝石粒の真っ赤なザクロ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#260c14"), r0: hx("#5c0f1e"), r1: hx("#a81c36"), r2: hx("#d93b52"), r3: hx("#ff8e99"),
    p0: hx("#e8d4b0"), p1: hx("#fff6df"),
    a0: hx("#6e0820"), a1: hx("#cc143e"), a2: hx("#ff5478"), W: hx("#fff2f5")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const arils = [];
  for (let row = -5; row <= 5; row++) for (let col = -5; col <= 5; col++) {
    const ax = 90 + col * 7.5 + (row % 2) * 3.5;
    const ay = 90 + row * 7.2;
    const d = Math.hypot((ax - 90) / 31, (ay - 90) / 29);
    if (d < 0.88 && (Math.abs(col) + Math.abs(row) * 0.4) > 0.4) arils.push([ax, ay, (row * 13 + col * 7) % 48]);
  }
  const base = new Uint32Array(S * S);
  // Flared pomegranate calyx crown
  for (const [ox, h] of [[-12, 18], [-4, 24], [5, 22], [13, 17]]) {
    for (let t = 0; t <= h; t++) {
      const hw = (1 - t / h) * 6;
      for (let w = -hw; w <= hw; w++) set(base, 78 + ox + w + ox * 0.1 * (t / h), 36 - t, lerp(C.r0, C.r2, 0.55 - w / 12));
    }
  }
  // Plump glossy crimson body
  for (let y = 32; y <= 138; y++) for (let x = 24; x <= 140; x++) {
    const dx = (x - 78) / 52, dy = (y - 86) / 50;
    const e = dx * dx + dy * dy;
    if (e <= 1.02) {
      const spec = Math.hypot(dx + 0.42, dy + 0.36) < 0.28 ? 0.3 : 0;
      const s = 0.72 - dx * 0.28 - dy * 0.35 - e * 0.14 + spec;
      set(base, x, y, s > 0.8 ? lerp(C.r2, C.r3, (s - 0.8) * 3.5) : lerp(C.r0, C.r2, s * 1.15));
    }
  }
  // Creamy white inner pith revealing jewel aril cavity
  for (let y = 54; y <= 126; y++) for (let x = 52; x <= 128; x++) {
    const dx = (x - 90) / 36, dy = (y - 90) / 34;
    if (dx * dx + dy * dy <= 1) set(base, x, y, lerp(C.p0, C.p1, 0.72 - dx * 0.25));
  }
  for (let y = 58; y <= 122; y++) for (let x = 56; x <= 124; x++) {
    const dx = (x - 90) / 31, dy = (y - 90) / 29;
    if (dx * dx + dy * dy <= 1) set(base, x, y, C.a0);
  }
  for (const [ax, ay] of arils) {
    disc(base, ax, ay, 4.3, (dx, dy) => lerp(C.a1, C.a2, 0.7 - dx / 9 - dy / 9));
    set(base, ax - 1, ay - 1, C.W);
  }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const dy = Math.round(Math.sin(ph) * 2.5);
    buf.fill(0);
    for (let y = 14; y <= 142; y++) {
      const ty = y + dy;
      if (ty < 3 || ty >= S - 3) continue;
      for (let x = 20; x <= 142; x++) {
        const c = base[y * S + x];
        if (c) buf[ty * S + x] = c;
      }
    }
    // Twinkling ruby glints across pomegranate seeds
    for (const [ax, ay, p0] of arils) {
      const g = ((f + p0) % 24) / 24;
      if (g < 0.14) {
        const ty = Math.round(ay + dy), tx = Math.round(ax);
        set(buf, tx, ty, C.W); set(buf, tx - 1, ty, C.W); set(buf, tx + 1, ty, C.W);
        set(buf, tx, ty - 1, C.W); set(buf, tx, ty + 1, C.W);
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ripe_pomegranate_split_hi;
},
function(){
const forged_garden_trowel_hi = (() => {
  // 鍛造の園芸スコップ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#1c1a1c"), i0: hx("#262b36"), i1: hx("#505a6e"), i2: hx("#8a97b0"), i3: hx("#ced9eb"),
    w0: hx("#4f2c14"), w1: hx("#996234"), w2: hx("#d49b60"),
    d0: hx("#402a1d"), d1: hx("#785239"), W: hx("#ffffff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  const cs = Math.cos(-Math.PI / 4), sn = Math.sin(-Math.PI / 4);
  const pt = (u, v) => [82 + u * cs - v * sn, 82 + u * sn + v * cs];
  // Turned ash wood handle + leather hanging loop
  for (let u = -72; u <= -18; u++) {
    const t = (u + 72) / 54;
    const hw = 10.5 + Math.sin(t * Math.PI) * 3.5;
    for (let v = -hw; v <= hw; v++) {
      const p = pt(u, v);
      const grain = Math.sin(u * 0.25 + v * 0.5) * 0.06;
      set(base, p[0], p[1], lerp(C.w0, C.w2, 0.72 - v / (hw * 1.8) + grain));
    }
  }
  const hp = pt(-62, 0);
  disc(base, hp[0], hp[1], 3.5, 0);
  // Forged iron neck & ferrule collar
  for (let u = -18; u <= 6; u++) {
    const hw = u < -10 ? 9.5 : 5;
    for (let v = -hw; v <= hw; v++) {
      const p = pt(u, v);
      set(base, p[0], p[1], lerp(C.i0, C.i3, 0.75 - v / (hw * 1.6)));
    }
  }
  // Curved forged garden scoop blade
  for (let u = 6; u <= 76; u++) {
    const t = (u - 6) / 70;
    const hw = Math.max(0, Math.sin(Math.pow(1 - t, 0.72) * Math.PI * 0.85) * 28);
    for (let v = -hw; v <= hw; v++) {
      const p = pt(u, v);
      const vn = v / Math.max(1, hw);
      const scoop = 0.58 - vn * vn * 0.25 + (vn < 0 ? 0.16 : -0.1);
      const edge = Math.abs(vn) > 0.88;
      let col = edge ? lerp(C.i2, C.i3, 0.7) : lerp(C.i0, C.i2, scoop - t * 0.18);
      if (t > 0.45 && Math.abs(vn) < 0.55) col = lerp(col, C.d0, 0.35);
      set(base, p[0], p[1], col);
    }
  }
  const crumbs = [[66, 20], [50, 32], [74, 42], [44, 14], [58, 36]];
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    buf.set(base);
    // Falling specks of rich potting soil
    for (const [cu, ph0] of crumbs) {
      const u = ((f + ph0) % 48) / 48;
      const p = pt(cu, 12);
      const sy = Math.round(p[1] + u * 54);
      const sx = Math.round(p[0] + Math.sin(u * 6 + ph0) * 3);
      if (sy < 148 && u < 0.82) disc(buf, sx, sy, u < 0.4 ? 2.5 : 1.8, (ph0 % 2) ? C.d1 : C.d0);
    }
    // Sweeping glint along steel trowel rim
    const gu = 10 + ((f % 36) / 36) * 62;
    if (f < 36) {
      const gp = pt(gu, -14 * Math.sin(((gu - 6) / 70) * Math.PI));
      for (let d = -5; d <= 5; d++) { set(buf, gp[0] + d, gp[1], C.W); set(buf, gp[0], gp[1] + d, C.W); }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return forged_garden_trowel_hi;
},
function(){
const teacup_mimic_imp_hi = (() => {
  // ティーカップのいたずら妖精（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#1c1824"), p0: hx("#a8b4cf"), p1: hx("#e4ebf7"), p2: hx("#ffffff"),
    g0: hx("#996c16"), g1: hx("#f0c858"), f0: hx("#df587d"), f1: hx("#388856"),
    i0: hx("#24123b"), i1: hx("#4b2373"), e0: hx("#ffe459"), h0: hx("#d4537c")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  for (let y = 114; y <= 142; y++) for (let x = 22; x <= 142; x++) {
    const dx = (x - 82) / 58, dy = (y - 128) / 14;
    if (dx * dx + dy * dy <= 1) set(base, x, y, dy > 0.35 ? C.p0 : lerp(C.p1, C.p2, 0.72 - dx * 0.25));
  }
  for (let a = 0; a < Math.PI * 2; a += 0.04) set(base, 82 + Math.cos(a) * 52, 127 + Math.sin(a) * 11, C.g1);
  for (let a = -Math.PI / 2; a <= Math.PI / 2; a += 0.05) {
    disc(base, 120 + Math.cos(a) * 18, 94 + Math.sin(a) * 17, 4.2, lerp(C.p0, C.p2, 0.65 - Math.sin(a) * 0.25));
  }
  for (let y = 70; y <= 128; y++) {
    const t = (y - 70) / 58;
    const hw = 45 * Math.sqrt(Math.max(0.22, 1 - t * t * 0.76));
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / hw;
      set(base, x, y, y <= 74 ? C.g1 : lerp(C.p0, C.p2, 0.75 - u * 0.42 - t * 0.14));
    }
  }
  for (const fx of [56, 82, 108]) {
    disc(base, fx, 101, 6.2, C.f0); disc(base, fx, 101, 2.2, C.g1);
    disc(base, fx - 7, 106, 3, C.f1); disc(base, fx + 7, 106, 3, C.f1);
  }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const peek = 0.45 + (Math.sin(ph) * 0.5 + 0.5) * 0.55;
    const eyeShift = Math.round(Math.sin(ph * 2) * 3);
    const lift = Math.round(peek * 22);
    buf.set(base);
    // Solid rounded purple imp head peeking neatly above rim
    const topY = Math.round(70 - lift);
    for (let y = topY; y <= 72; y++) for (let x = 40; x <= 124; x++) {
      const u = (x - 82) / 42;
      if (u * u <= 1) set(buf, x, y, lerp(C.i0, C.i1, 0.55 - Math.abs(u) * 0.3));
    }
    const ey = Math.round(72 - lift * 0.52);
    for (const ox of [-15, 15]) {
      disc(buf, 82 + ox, ey, 6, C.e0);
      disc(buf, 82 + ox + eyeShift * 0.5, ey, 2.4, C.K);
      set(buf, 82 + ox - 2, ey - 2, C.p2);
    }
    // Cute curved horns flanking lifted lid
    for (const side of [-1, 1]) {
      for (let t = 0; t <= 11; t++) {
        const hw = (1 - t / 11) * 4;
        for (let w = -hw; w <= hw; w++) set(buf, 82 + side * (28 + t * 0.2) + w, topY + 2 - t, C.h0);
      }
    }
    // Cleanly lifted porcelain lid sitting right over imp head
    const ly = 66 - lift;
    const tilt = peek * -0.14;
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    for (let y = -18; y <= 4; y++) for (let x = -46; x <= 46; x++) {
      const nx = x / 46, ny = (y - 3) / 21;
      if (nx * nx + ny * ny <= 1 && y <= 3) {
        const px = 82 + x * cs - y * sn, py = ly + x * sn + y * cs;
        set(buf, px, py, y > 0 ? C.g1 : lerp(C.p0, C.p2, 0.78 - nx * 0.35));
      }
    }
    disc(buf, 82 + 22 * sn, ly - 22 * cs, 6, lerp(C.g0, C.g1, 0.75));
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return teacup_mimic_imp_hi;
},
function(){
const potter_shaping_vase_hi = (() => {
  // ろくろで壺を挽く陶芸家（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#211814"), h0: hx("#38231a"), h1: hx("#5c3d2d"),
    s0: hx("#c99472"), s1: hx("#f5cdb0"),
    sh0: hx("#355c78"), sh1: hx("#6196b8"),
    a0: hx("#785233"), a1: hx("#b58458"), a2: hx("#d4ab82"),
    c0: hx("#7a442d"), c1: hx("#b56b48"), c2: hx("#e09972"),
    w0: hx("#4b5060"), w1: hx("#8c94a8"), w2: hx("#cbd4e4"), r0: hx("#f09488")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Head & gentle smile behind pottery wheel
  disc(base, 82, 42, 18, (dx, dy) => lerp(C.s0, C.s1, 0.72 - dx / 36 - dy / 36));
  for (let y = 21; y <= 46; y++) for (let x = 60; x <= 104; x++) {
    const d = Math.hypot((x - 82) / 20, (y - 36) / 16);
    if (d <= 1 && (y < 33 || Math.abs(x - 82) > 15)) set(base, x, y, lerp(C.h0, C.h1, 0.6 - (y - 21) / 35));
  }
  disc(base, 82, 23, 6.5, lerp(C.h0, C.h1, 0.5));
  // Soft eyes & rosy cheeks
  disc(base, 74, 43, 1.9, C.K); disc(base, 90, 43, 1.9, C.K);
  disc(base, 70, 48, 3, C.r0); disc(base, 94, 48, 3, C.r0);
  for (let x = 78; x <= 86; x++) set(base, x, 50 + Math.sin((x - 78) / 8 * Math.PI) * 1.5, C.h0);
  // Slate-blue shirt & warm canvas apron
  for (let y = 59; y <= 122; y++) {
    const hw = 25 + Math.min(8, (y - 59) * 0.35);
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / hw;
      const strap = y < 86 && Math.abs(Math.abs(x - 82) - 12) <= 3;
      const apron = y >= 72 && Math.abs(x - 82) < 18;
      set(base, x, y, apron || strap ? lerp(C.a0, C.a2, 0.72 - u * 0.35 - (y - 72) * 0.005) : lerp(C.sh0, C.sh1, 0.72 - u * 0.4));
    }
  }
  // Wooden wheel pedestal stand
  for (let y = 128; y <= 142; y++) for (let x = 58; x <= 106; x++) set(base, x, y, lerp(C.w0, C.w1, 0.65 - (x - 58) / 70));
  // Spinning metal wheel disc
  for (let y = 114; y <= 132; y++) for (let x = 32; x <= 132; x++) {
    const e = ((x - 82) / 48) ** 2 + ((y - 123) / 9) ** 2;
    if (e <= 1) set(base, x, y, y > 125 ? C.w0 : lerp(C.w1, C.w2, 0.72 - (x - 82) / 96));
  }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    buf.set(base);
    // Rotating highlight ticks on wheel rim
    for (let k = 0; k < 6; k++) {
      const a = ph * 2 + k * Math.PI / 3;
      if (Math.sin(a) > 0) set(buf, 82 + Math.cos(a) * 44, 126 + Math.sin(a) * 5, C.w2);
    }
    // Clay vase pulsing softly as potter throws it taller & fuller
    const shape = Math.sin(ph) * 3;
    const topY = Math.round(78 - shape * 0.8);
    for (let y = topY; y <= 122; y++) {
      const t = (122 - y) / (122 - topY);
      const belly = Math.sin(t * Math.PI) * (15 + shape * 0.7);
      const neck = t > 0.75 ? -Math.sin((t - 0.75) / 0.25 * Math.PI) * 5 : 0;
      const hw = 10 + belly + neck;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const u = (x - 82) / hw;
        const swirl = Math.sin(y * 0.55 - f * 0.5) * 0.08;
        set(buf, x, y, lerp(C.c0, C.c2, 0.72 - u * 0.45 + swirl));
      }
    }
    // Dark opening inside vase rim
    for (let y = topY - 2; y <= topY + 2; y++) for (let x = 73; x <= 91; x++) {
      if (((x - 82) / 9) ** 2 + ((y - topY) / 2.2) ** 2 <= 1) set(buf, x, y, C.K);
    }
    // Forearms & clay-dusted hands gently cradling the vase
    const handY = Math.round(98 + Math.cos(ph) * 4);
    for (const side of [-1, 1]) {
      for (let i = 0; i <= 24; i++) {
        const t = i / 24;
        const ax = 82 + side * (36 - t * 14);
        const ay = 76 + t * (handY - 76);
        disc(buf, ax, ay, 5.2, t > 0.65 ? C.s1 : C.sh1);
      }
      disc(buf, 82 + side * 20, handY, 6, (dx, dy) => lerp(C.c1, C.s1, 0.65 - dy / 10));
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return potter_shaping_vase_hi;
},
function(){
const bookmark_ribbon_pop_hi = (() => {
  // しおりが弾むブックマークUI（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#1c2033"), p0: hx("#b8c3d9"), p1: hx("#e8eef8"), p2: hx("#ffffff"),
    l0: hx("#c6d1e5"), r0: hx("#8c192b"), r1: hx("#d9324b"), r2: hx("#ff7888"),
    g0: hx("#e0a626"), g1: hx("#fff094")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  const inside = (x, y) => {
    const x0 = 26, y0 = 26, x1 = 138, y1 = 142, r = 16;
    if (x < x0 || x > x1 || y < y0 || y > y1) return false;
    const dx = Math.max(x0 + r - x, 0, x - (x1 - r));
    const dy = Math.max(y0 + r - y, 0, y - (y1 - r));
    return dx * dx + dy * dy <= r * r;
  };
  // Clean rounded white article card with subtle skeleton lines
  for (let y = 26; y <= 142; y++) for (let x = 26; x <= 138; x++) {
    if (!inside(x, y)) continue;
    const drop = y > 134 ? 0 : 1;
    let col = drop ? lerp(C.p1, C.p2, 1 - (y - 26) / 145) : C.p0;
    if ((y >= 54 && y <= 60 && x >= 40 && x <= 74) || (y >= 74 && y <= 80 && x >= 40 && x <= 122) ||
        (y >= 92 && y <= 98 && x >= 40 && x <= 116) || (y >= 110 && y <= 116 && x >= 40 && x <= 102)) col = C.l0;
    base[y * S + x] = col;
  }
  const star = (b, cx, cy, r, col) => {
    for (let d = -r; d <= r; d++) { set(b, cx + d, cy, col); set(b, cx, cy + d, col); }
    const k = Math.floor(r * 0.5);
    for (let d = -k; d <= k; d++) { set(b, cx + d, cy + d, C.g0); set(b, cx + d, cy - d, C.g0); }
  };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    // Ribbon drops down & springs lightly into place
    const t = f / N;
    let ry = 10;
    if (t < 0.25) ry = Math.sin(t / 0.25 * Math.PI / 2) * 14;
    else if (t < 0.45) ry = 14 - Math.sin((t - 0.25) / 0.2 * Math.PI) * 9;
    else if (t < 0.6) ry = 14 + Math.sin((t - 0.45) / 0.15 * Math.PI) * 4;
    else ry = 14 + (1 - (t - 0.6) / 0.4) * 0;
    const drop = Math.round(ry);
    const len = 76 + drop;
    buf.set(base);
    // Crisp soft shadow cast by ribbon onto card
    for (let y = 26; y <= len + 2; y++) for (let x = 84; x <= 125; x++) {
      if (inside(x, y) && buf[y * S + x] === C.p2) buf[y * S + x] = C.p1;
    }
    // Glossy crimson ribbon bookmark notched like swallowtail
    for (let y = 16; y <= len; y++) for (let x = 80; x <= 120; x++) {
      const notch = y - (len - 18);
      if (notch > 0 && Math.abs(x - 100) < notch * 1.1) continue;
      const u = (x - 80) / 40;
      const edge = x < 84 || x > 116;
      const shine = Math.abs(u - 0.26) < 0.08 ? 0.3 : 0;
      const col = edge ? C.r0 : lerp(C.r1, C.r2, 0.55 - u * 0.25 + shine);
      set(buf, x, y, col);
    }
    // Pop sparkles flanking the ribbon notch
    if (t >= 0.18 && t <= 0.62) {
      const sc = Math.sin((t - 0.18) / 0.44 * Math.PI);
      const r = Math.round(2 + sc * 7);
      star(buf, 128, 36, r, C.g1);
      star(buf, 70, len - 6, Math.max(2, r - 2), C.g1);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return bookmark_ribbon_pop_hi;
},
function(){
const hedgehog_curled_peek_hi = (() => {
  // 丸まって顔を出すハリネズミ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#211610"), q0: hx("#382318"), q1: hx("#6b442b"), q2: hx("#a87b53"), q3: hx("#e0c49a"),
    f0: hx("#a8805c"), f1: hx("#e0c29e"), f2: hx("#f7ebd2"),
    p0: hx("#d47e82"), p1: hx("#f7b2b5"), W: hx("#ffffff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Radial spiky brown quill mantle
  const cx = 82, cy = 86;
  for (let y = 24; y <= 138; y++) for (let x = 22; x <= 142; x++) {
    const dx = x - cx, dy = y - cy;
    const ang = Math.atan2(dy, dx);
    const r = Math.hypot(dx / 1.05, dy / 0.92);
    const spike = Math.sin(ang * 19) * 6.5 + Math.cos(ang * 31) * 3;
    if (r <= 49 + spike && y <= 130) {
      const tip = r > 44;
      const band = ((Math.floor(r / 6) + Math.floor((ang + 4) * 5)) % 3 === 0);
      set(base, x, y, tip ? C.q3 : band ? C.q2 : lerp(C.q0, C.q1, 0.72 - dy / 90));
    }
  }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const rock = Math.round(Math.sin(ph) * 2);
    const twitch = Math.round(Math.sin(ph * 4) * 1.5);
    const blink = f >= 20 && f <= 23;
    buf.set(base);
    // Soft curled cream belly & tiny rounded feet
    disc(buf, cx, cy + 16 + rock * 0.4, 34, (dx, dy) => lerp(C.f0, C.f2, 0.75 - dy / 50 - Math.abs(dx) / 70));
    for (const fx of [58, 106]) disc(buf, fx, 126 + rock * 0.4, 8, lerp(C.p0, C.p1, 0.65));
    // Rounded ears peeking at sides of face
    for (const side of [-1, 1]) {
      disc(buf, cx + side * 26, 76 + rock, 8.5, lerp(C.f0, C.f1, 0.65));
      disc(buf, cx + side * 26, 76 + rock, 4.5, C.p0);
    }
    // Warm cream face peeking out from center of quill ball
    for (let y = 64 + rock; y <= 122 + rock; y++) for (let x = cx - 32; x <= cx + 32; x++) {
      const dx = (x - cx) / 31, dy = (y - (94 + rock)) / 26;
      if (dx * dx + dy * dy <= 1) set(buf, x, y, lerp(C.f0, C.f2, 0.78 - dy * 0.3 - Math.abs(dx) * 0.15));
    }
    // Glossy beady black eyes (with periodic blink)
    for (const ox of [-13, 13]) {
      if (blink) {
        for (let k = -4; k <= 4; k++) set(buf, cx + ox + k, 90 + rock, C.K);
      } else {
        disc(buf, cx + ox, 89 + rock, 4.8, C.K);
        set(buf, cx + ox - 1.5, 87 + rock, C.W);
      }
      disc(buf, cx + ox * 1.45, 97 + rock, 4, C.p1);
    }
    // Twitching dark button snout
    disc(buf, cx + twitch * 0.5, 100 + rock + twitch * 0.4, 4.8, (dx, dy) => lerp(C.K, C.q1, dx < 0 && dy < 0 ? 0.5 : 0));
    set(buf, cx + twitch * 0.5 - 1, 98 + rock, C.W);
    // Tiny smiling whiskers
    set(buf, cx - 3, 106 + rock, C.K); set(buf, cx, 107 + rock, C.K); set(buf, cx + 3, 106 + rock, C.K);
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return hedgehog_curled_peek_hi;
},
function(){
const fluffy_souffle_pancake_hi = (() => {
  // 厚焼きスフレパンケーキ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#2e1a10"), p0: hx("#b5c2d9"), p1: hx("#eaf0fa"), p2: hx("#ffffff"),
    c0: hx("#d49c4b"), c1: hx("#f7d586"), c2: hx("#fff2be"),
    t0: hx("#8c4416"), t1: hx("#c96e26"), b0: hx("#e8b622"), b1: hx("#fff080"),
    s0: hx("#b85810"), s1: hx("#f59e24"), s2: hx("#ffd66b"), W: hx("#fffdf2")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const plate = new Uint32Array(S * S);
  for (let y = 112; y <= 144; y++) for (let x = 16; x <= 148; x++) {
    const dx = (x - 82) / 65, dy = (y - 128) / 16;
    if (dx * dx + dy * dy <= 1) plate[y * S + x] = dy > 0.3 ? C.p0 : lerp(C.p1, C.p2, 0.72 - dx * 0.25);
  }
  const buf = new Uint32Array(S * S);
  const drawCake = (cx, cy, rx, ry, h) => {
    // Tall fluffy cream-yellow side wall with airy pores
    for (let y = cy - h; y <= cy; y++) {
      const v = (cy - y) / h;
      const swell = Math.sin(v * Math.PI) * 3;
      const hw = rx + swell;
      for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
        const u = (x - cx) / hw;
        const pore = ((x * 11 + y * 17) % 53 === 0) ? -0.18 : 0;
        const col = lerp(C.c0, C.c2, 0.65 - Math.abs(u) * 0.35 + v * 0.14 + pore);
        set(buf, x, y + Math.sqrt(Math.max(0, 1 - u * u)) * ry * 0.55, col);
      }
    }
    // Golden toasted top ellipse
    for (let y = Math.round(cy - h - ry); y <= Math.round(cy - h + ry); y++) {
      for (let x = Math.round(cx - rx - 1); x <= Math.round(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - (cy - h)) / ry;
        if (u * u + v * v <= 1) {
          const edge = Math.hypot(u, v) > 0.72;
          set(buf, x, y, edge ? lerp(C.c1, C.t1, 0.45) : lerp(C.t0, C.t1, 0.75 - Math.hypot(u + 0.15, v + 0.15) * 0.35));
        }
      }
    }
  };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    // Signature fluffy souffle jiggle!
    const wig1 = Math.sin(ph * 2) * 3.5;
    const wig2 = Math.sin(ph * 2 - 0.65) * 5.2;
    const sq1 = Math.cos(ph * 2) * 2;
    buf.set(plate);
    drawCake(82 + wig1 * 0.4, 120 + sq1 * 0.4, 46, 15, 32 - sq1);
    drawCake(82 + wig2, 86 + sq1, 44, 15, 32 + sq1 * 0.5);
    // Glossy maple syrup drizzle cascading over top edges
    const tx = 82 + wig2, ty = 54 + sq1;
    for (let x = Math.round(tx - 32); x <= Math.round(tx + 32); x++) {
      const dx = (x - tx) / 32;
      const dlen = Math.max(0, 12 + Math.sin(x * 0.25) * 14 + Math.cos(x * 0.13) * 8);
      for (let y = Math.round(ty - 11); y <= Math.round(ty + 6 + dlen); y++) {
        const insideTop = dx * dx + ((y - ty) / 11) ** 2 <= 1;
        const drip = y >= ty + 4 && y <= ty + 6 + dlen && Math.abs(x - tx) < 30 && Math.sin(x * 0.24) > -0.2;
        if (insideTop || drip) {
          set(buf, x, y, y < ty ? lerp(C.s1, C.s2, 0.72 - dx * 0.3) : lerp(C.s0, C.s1, 0.7 - (y - ty) * 0.02));
        }
      }
    }
    // Melting butter pat wobbling on top
    const bx = Math.round(tx - 3), by = Math.round(ty - 6);
    for (let y = by - 9; y <= by + 6; y++) for (let x = bx - 12; x <= bx + 12; x++) {
      const rot = (x - bx) * 0.12;
      set(buf, x, y + rot, y < by - 2 ? C.b1 : C.b0);
    }
    set(buf, bx - 6, by - 6, C.W); set(buf, bx - 5, by - 6, C.W);
    // Powdered sugar speckles on top surface
    for (const [sx, sy] of [[-22, -4], [-14, 5], [16, -2], [22, 4], [8, -8], [-6, 8]]) {
      set(buf, tx + sx, ty + sy, C.W);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return fluffy_souffle_pancake_hi;
},
function(){
const pointing_finger_spark_hi = (() => {
  // ひらめきを指す人差し指（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#2e1812"), s0: hx("#b57350"), s1: hx("#e5a87d"), s2: hx("#ffd6b5"), s3: hx("#ffe9d6"),
    n0: hx("#f0e4e8"), y0: hx("#e8a21e"), y1: hx("#ffe252"), W: hx("#ffffff"),
    c0: hx("#2e5c94"), c1: hx("#5c94cf")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph * 2) * 3);
    buf.fill(0);
    // Blue shirt cuff
    for (let y = 124 + bob; y <= 139 + bob; y++) for (let x = 58; x <= 104; x++) {
      set(buf, x, y, lerp(C.c0, C.c1, 0.72 - (x - 58) / 70));
    }
    // Smooth solid palm connecting cuff cleanly to all fingers
    for (let y = 84 + bob; y <= 126 + bob; y++) for (let x = 54; x <= 110; x++) {
      const dx = (x - 82) / 28, dy = (y - (105 + bob)) / 22;
      if (dx * dx + dy * dy <= 1.06) set(buf, x, y, lerp(C.s0, C.s2, 0.72 - dx * 0.35 - dy * 0.22));
    }
    // Raised index finger
    for (let y = 44 + bob; y <= 94 + bob; y++) for (let x = 60; x <= 80; x++) {
      const u = (x - 70) / 10;
      const cap = y < 54 + bob ? Math.sqrt(Math.max(0, 1 - ((54 + bob - y) / 10) ** 2)) : 1;
      if (Math.abs(u) <= cap) set(buf, x, y, lerp(C.s0, C.s3, 0.75 - u * 0.42));
    }
    for (let y = 47 + bob; y <= 55 + bob; y++) for (let x = 65; x <= 75; x++) {
      if (((x - 70) / 5) ** 2 + ((y - (51 + bob)) / 4.2) ** 2 <= 1) set(buf, x, y, C.n0);
    }
    // Three curled fingers nestled seamlessly
    for (let k = 0; k < 3; k++) {
      const fx = 83 + k * 9.5, fy = 91 + k * 3.5 + bob;
      for (let j = -13; j <= 13; j++) for (let i = -7; i <= 7; i++) {
        if ((i / 7) ** 2 + (j / 13) ** 2 <= 1) set(buf, fx + i, fy + j, lerp(C.s0, C.s2, 0.65 - i / 14 - j / 30));
      }
      for (let j = -6; j <= 2; j++) set(buf, fx - 6, fy + j, C.s0);
    }
    // Thumb crossing gently across front of palm
    for (let t = 0; t <= 22; t++) {
      disc(buf, 58 + t * 1.1, 108 + bob - Math.sin(t / 22 * Math.PI) * 7, 8, (dx, dy) => lerp(C.s0, C.s3, 0.72 - dy / 14));
    }
    // Compact golden eureka spark star
    const pulse = 0.78 + Math.sin(ph * 2) * 0.22;
    const sx = 70, sy = 28 + bob * 0.4;
    const sr = Math.round(9 * pulse);
    for (let y = sy - sr; y <= sy + sr; y++) for (let x = sx - sr; x <= sx + sr; x++) {
      const d = Math.abs(x - sx) + Math.abs(y - sy);
      if (d <= sr || (Math.abs(x - sx) <= 2 && Math.abs(y - sy) <= sr + 3) || (Math.abs(y - sy) <= 2 && Math.abs(x - sx) <= sr + 3)) {
        set(buf, x, y, d <= 4 ? C.W : lerp(C.y0, C.y1, 1 - d / (sr + 3)));
      }
    }
    for (let k = 0; k < 6; k++) {
      const a = k * Math.PI / 3 + 0.35;
      for (let r = 15; r <= 18 + pulse * 4; r++) set(buf, sx + Math.cos(a) * r, sy + Math.sin(a) * r, r < 18 ? C.y1 : C.y0);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return pointing_finger_spark_hi;
}
]);
