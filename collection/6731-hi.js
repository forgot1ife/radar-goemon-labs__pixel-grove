window.pixelBatch("6731-hi",[
function(){
const painted_nesting_doll_hi = (() => {
  // マトリョーシカ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#261214"), r0: hx("#781822"), r1: hx("#cc2e3d"), r2: hx("#ff7878"),
    y0: hx("#bf8a1c"), y1: hx("#f7cf48"), g0: hx("#1c6e42"), g1: hx("#56ba75"),
    s0: hx("#d49c78"), s1: hx("#ffe0c4"), p0: hx("#ff91a8"), W: hx("#fff6e8"),
    b0: hx("#26529c"), b1: hx("#6ea6e8")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Lower painted wooden matryoshka skirt base
  for (let y = 84; y <= 142; y++) {
    const t = (y - 84) / 58;
    const hw = 44 * Math.sqrt(Math.max(0.45, 1 - ((t - 0.35) / 0.8) ** 2 * 0.65));
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / hw;
      set(base, x, y, y < 88 ? C.y1 : lerp(C.r0, C.r2, 0.72 - u * 0.42 - t * 0.14));
    }
  }
  // Ornate floral apron front
  for (let y = 92; y <= 136; y++) for (let x = 58; x <= 106; x++) {
    const dx = (x - 82) / 24, dy = (y - 114) / 22;
    if (dx * dx + dy * dy <= 1) set(base, x, y, lerp(C.y0, C.W, 0.78 - Math.abs(dx) * 0.25));
  }
  disc(base, 82, 114, 9, C.r1); disc(base, 82, 114, 4, C.y1);
  disc(base, 68, 121, 5, C.b1); disc(base, 96, 121, 5, C.b1);
  disc(base, 72, 102, 4, C.g1); disc(base, 92, 102, 4, C.g1);
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const open = 0.28 + (Math.sin(ph) * 0.5 + 0.5) * 0.72;
    const lift = Math.round(open * 24);
    buf.set(base);
    // Tiny smiling blue-scarfed sister doll peeking from inside!
    const iy = Math.round(84 - open * 16);
    for (let y = iy; y <= 84; y++) {
      const hw = 18;
      for (let x = 82 - hw; x <= 82 + hw; x++) set(buf, x, y, lerp(C.b0, C.b1, 0.72 - (x - 82) / 36));
    }
    disc(buf, 82, iy + 2, 14, lerp(C.b0, C.b1, 0.72));
    disc(buf, 82, iy + 4, 9, C.s1);
    disc(buf, 78, iy + 4, 1.5, C.K); disc(buf, 86, iy + 4, 1.5, C.K);
    // Top hollow painted headscarf half lifting smoothly up
    const ty = -lift;
    for (let y = 26 + ty; y <= 84 + ty; y++) {
      const t = (y - (26 + ty)) / 58;
      const hw = 30 + Math.sin(t * Math.PI * 0.65) * 14;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        const u = (x - 82) / hw;
        set(buf, x, y, y > 80 + ty ? C.y1 : lerp(C.r0, C.r2, 0.78 - u * 0.44 - t * 0.12));
      }
    }
    // Rosy smiling porcelain face framed by red headscarf
    disc(buf, 82, 56 + ty, 19, (dx, dy) => lerp(C.s0, C.s1, 0.8 - dx / 36 - dy / 36));
    // Blonde bangs peeking under shawl
    for (let x = 67; x <= 97; x++) set(buf, x, 41 + ty + Math.abs(x - 82) * 0.25, C.y0);
    for (const ox of [-7, 7]) {
      disc(buf, 82 + ox, 54 + ty, 2.5, C.K); set(buf, 82 + ox - 1, 53 + ty, C.W);
      disc(buf, 82 + ox * 1.6, 61 + ty, 3.6, C.p0);
    }
    for (let x = 78; x <= 86; x++) set(buf, x, 64 + ty + Math.sin((x - 78) / 8 * Math.PI) * 1.5, C.r1);
    // Tiny flowers painted around headscarf rim
    for (const [fx, fy] of [[52, 74], [112, 74], [82, 32]]) { disc(buf, fx, fy + ty, 3.5, C.y1); }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return painted_nesting_doll_hi;
},
function(){
const brass_wall_sconce_lamp_hi = (() => {
  // 壁掛け真鍮燭台（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#26190d"), b0: hx("#5c3a12"), b1: hx("#a87324"), b2: hx("#e5b548"), b3: hx("#fff09c"),
    g0: hx("#c98834"), g1: hx("#ffd678"), g2: hx("#fff6c4"), W: hx("#ffffff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Ornate oval brass wall backplate with rivets
  for (let y = 40; y <= 134; y++) for (let x = 24; x <= 60; x++) {
    const dx = (x - 42) / 18, dy = (y - 87) / 47;
    const e = dx * dx + dy * dy;
    if (e <= 1) set(base, x, y, e > 0.78 ? C.b0 : lerp(C.b1, C.b3, 0.72 - dx * 0.4 - dy * 0.25));
  }
  disc(base, 42, 48, 3, C.b3); disc(base, 42, 126, 3, C.b0);
  // Graceful S-curve forged brass arm extending right
  for (let t = 0; t <= 1; t += 0.015) {
    const ax = 42 + t * 58;
    const ay = 94 + Math.sin(t * Math.PI * 1.4) * 26 - t * 8;
    disc(base, ax, ay, 4.5, (dx, dy) => lerp(C.b0, C.b3, 0.7 - dy / 9));
  }
  // Flared brass saucer bobeche holding frosted glass tulip shade
  for (let y = 84; y <= 94; y++) {
    const hw = 14 + (94 - y) * 1.3;
    for (let x = Math.round(100 - hw); x <= Math.round(100 + hw); x++) set(base, x, y, lerp(C.b0, C.b3, 0.72 - (x - 100) / 46));
  }
  disc(base, 100, 96, 6, C.b2);
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const glow = 0.65 + Math.sin(ph) * 0.25 + Math.cos(ph * 3) * 0.1;
    buf.set(base);
    // Radiant warm halo behind frosted tulip lamp shade
    for (let y = 20; y <= 90; y++) for (let x = 66; x <= 136; x++) {
      const d = Math.hypot(x - 100, y - 54);
      if (d < 33 + glow * 8 && !buf[y * S + x]) set(buf, x, y, d < 28 ? C.g1 : C.g0);
    }
    // Frosted ribbed glass lamp globe glowing warmly from within
    for (let y = 24; y <= 84; y++) {
      const t = (y - 24) / 60;
      const hw = 25 * Math.sin(Math.pow(t, 0.85) * Math.PI * 0.8 + 0.18) + (t < 0.15 ? 4 : 0);
      for (let x = Math.round(100 - hw); x <= Math.round(100 + hw); x++) {
        const u = (x - 100) / hw;
        const rib = Math.cos(u * Math.PI * 5) * 0.08;
        const s = Math.min(1, glow * 0.9 - Math.abs(u) * 0.35 + rib);
        set(buf, x, y, s > 0.78 ? lerp(C.g2, C.W, (s - 0.78) * 3.5) : lerp(C.g0, C.g2, s * 1.15));
      }
    }
    // Scalloped crown trim across glass shade rim
    for (let x = 76; x <= 124; x++) {
      set(buf, x, 24 + Math.sin(x * 0.5) * 1.5, C.b2);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_wall_sconce_lamp_hi;
},
function(){
const striped_bowling_pin_hi = (() => {
  // 赤い二本線のボウリングピン（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#261c24"), w0: hx("#a8b2c4"), w1: hx("#e4ebf5"), w2: hx("#ffffff"),
    r0: hx("#8c1624"), r1: hx("#de3142"), r2: hx("#ff808e"), sh: hx("#3d4454")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const hwAt = t => {
    // Authentic bowling pin profile (t: 0 top, 1 bottom)
    if (t < 0.22) return 15 * Math.sin(Math.pow(t / 0.22, 0.72) * Math.PI * 0.65);
    if (t < 0.42) return 13.5 - Math.sin((t - 0.22) / 0.2 * Math.PI) * 3;
    return 13.5 + Math.sin(Math.pow((t - 0.42) / 0.58, 0.85) * Math.PI * 0.82) * 20;
  };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    // Playful teetering wobble balancing on its foot
    const tilt = Math.sin(ph) * 0.16 * (0.75 + Math.cos(ph * 2) * 0.25);
    const cs = Math.cos(tilt), sn = Math.sin(tilt);
    buf.fill(0);
    // Floor shadow ellipse
    for (let y = 136; y <= 144; y++) for (let x = 58; x <= 106; x++) {
      if (((x - 82) / 24) ** 2 + ((y - 140) / 4) ** 2 <= 1) set(buf, x, y, C.sh);
    }
    const px = 82, py = 138;
    for (let h = 0; h <= 120; h += 0.7) {
      const t = 1 - h / 120;
      const hw = Math.max(2, hwAt(t));
      const stripe = (t >= 0.29 && t <= 0.34) || (t >= 0.38 && t <= 0.43);
      for (let w = -hw; w <= hw; w += 0.7) {
        const u = w / hw;
        const sx = px + w * cs + h * sn;
        const sy = py + w * sn - h * cs;
        const gloss = Math.abs(u + 0.42) < 0.1 ? 0.25 : 0;
        const s = Math.min(1, 0.76 - u * 0.44 + gloss);
        set(buf, sx, sy, stripe ? lerp(C.r0, C.r2, s) : lerp(C.w0, C.w2, s));
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return striped_bowling_pin_hi;
},
function(){
const wooden_ocarina_blue_hi = (() => {
  // 青い陶器のオカリナ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#0e182e"), b0: hx("#163878"), b1: hx("#2660bd"), b2: hx("#5c9ef0"), b3: hx("#aed6ff"),
    g0: hx("#d49c34"), g1: hx("#fff09c"), n0: hx("#78dcff"), n1: hx("#d8f6ff"), W: hx("#ffffff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const note = (b, x, y, c) => {
    disc(b, x, y, 4, c);
    for (let j = -14; j <= 0; j++) { set(b, x + 3, y + j, c); set(b, x + 4, y + j, c); }
    for (let i = 0; i <= 6; i++) { set(b, x + 3 + i, y - 14 + i * 0.4, c); set(b, x + 3 + i, y - 13 + i * 0.4, c); }
  };
  const base = new Uint32Array(S * S);
  // Sculpted glazed cobalt-blue ceramic ocarina chamber
  for (let y = 40; y <= 136; y++) for (let x = 20; x <= 146; x++) {
    const u = (x - 74) / 56;
    const v = (y - 90) / 34;
    const body = u * u + v * v <= 1.0 && (u > -0.3 || v > -0.65);
    const tail = x >= 110 && x <= 145 && Math.abs(y - (86 - (x - 110) * 0.25)) <= (1 - (x - 110) / 36) * 18;
    const mouthpiece = x >= 44 && x <= 68 && y >= 48 && y <= 84 && Math.abs((x - 56) + (y - 68) * 0.42) <= 10;
    if (body || tail || mouthpiece) {
      const s = 0.72 - u * 0.25 - v * 0.36;
      set(base, x, y, s > 0.72 ? lerp(C.b2, C.b3, (s - 0.72) * 2.5) : lerp(C.b0, C.b2, s * 1.15));
    }
  }
  // Decorative gilded band hugging ceramic body waist
  for (let y = 78; y <= 122; y++) {
    const dx = Math.round(92 + Math.sin((y - 78) / 44 * Math.PI) * 5);
    for (let w = -2; w <= 2; w++) if (base[y * S + dx + w]) set(base, dx + w, y, lerp(C.g0, C.g1, 0.7 - w / 4));
  }
  // Glazed dark finger holes across top belly
  for (const [hx0, hy0, r] of [[60, 96, 4.5], [72, 92, 5], [84, 96, 4.5], [66, 108, 3.8], [79, 107, 4], [104, 88, 3.5]]) {
    disc(base, hx0, hy0, r, C.K);
    set(base, hx0 - 1, hy0 - 1, C.b0);
  }
  // Glossy ceramic specular gleam
  for (let x = 58; x <= 90; x++) { set(base, x, 74 + (x - 74) ** 2 * 0.015, C.W); set(base, x, 75 + (x - 74) ** 2 * 0.015, C.b3); }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    buf.set(base);
    // Floating clear azure music notes drifting up from mouthpiece
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const nx = 44 - u * 16 + Math.sin(u * Math.PI * 2) * 5;
      const ny = 50 - u * 26;
      note(buf, nx, ny, u < 0.5 ? C.n1 : C.n0);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_ocarina_blue_hi;
},
function(){
const folded_indigo_fabric_hi = (() => {
  // 藍染め絞りの反物ロール（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#0d1529"), i0: hx("#12244b"), i1: hx("#214282"), i2: hx("#3d68b5"),
    w0: hx("#c8d6eb"), w1: hx("#f2f7ff"), c0: hx("#614021"), c1: hx("#a87b4a")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const shibori = (u, v, lit) => {
    const px = ((Math.round(u) % 24) + 24) % 24 - 12;
    const py = ((Math.round(v) % 22) + 22) % 22 - 11;
    const d = Math.abs(px) + Math.abs(py);
    const ring = (d >= 4 && d <= 6) || d <= 1.5;
    const base = lerp(C.i0, C.i2, lit);
    return ring ? lerp(C.w0, C.w1, lit) : base;
  };
  const base = new Uint32Array(S * S);
  // Rolled horizontal bolt cylinder of traditional shibori-dyed indigo cotton
  for (let y = 32; y <= 98; y++) for (let x = 24; x <= 140; x++) {
    const v = (y - 65) / 33;
    const lit = 0.72 - Math.abs(v + 0.25) * 0.6;
    if (x >= 120) {
      // Spiral end showing tightly rolled fabric layers
      const dx = (x - 128) / 14, dy = v;
      const r = Math.hypot(dx, dy);
      if (r <= 1) {
        const spiral = Math.sin(r * 22 + Math.atan2(dy, dx)) > 0;
        base[y * S + x] = r < 0.24 ? lerp(C.c0, C.c1, 0.7) : spiral ? C.i1 : C.w0;
      }
    } else if (x <= 32) {
      const dx = (x - 32) / 10;
      if (dx * dx + v * v <= 1) base[y * S + x] = shibori(x, y, lit);
    } else {
      base[y * S + x] = shibori(x, y + Math.floor(v * 6), lit);
    }
  }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    buf.set(base);
    // Gently billowing unrolled sheet draping forward from the bolt
    for (let t = 0; t <= 46; t++) {
      const sway = Math.sin(ph - t * 0.08) * (t * 0.14);
      const y = 92 + t;
      for (let x = 26; x <= 122; x++) {
        const wave = Math.sin(x * 0.09 + t * 0.12 - ph) * 0.18;
        const lit = 0.68 - t / 120 + wave;
        set(buf, x + sway, y, shibori(x, t + 4, lit));
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return folded_indigo_fabric_hi;
},
function(){
const wooden_honey_dipper_jar_hi = (() => {
  // 蜂蜜瓶とハニーディッパー（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#26180a"), w0: hx("#5c3514"), w1: hx("#a86e34"), w2: hx("#e0aa64"),
    h0: hx("#9c520a"), h1: hx("#e3961c"), h2: hx("#ffd64d"), h3: hx("#fff6b0"),
    g0: hx("#789ab0"), g1: hx("#d4eef7"), W: hx("#ffffff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Glass honey jar body filled with glowing amber honey
  for (let y = 78; y <= 142; y++) {
    const t = (y - 78) / 64;
    const hw = 40 * Math.sin(0.55 + t * 1.95) + 8;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / hw;
      if (y < 86) base[y * S + x] = lerp(C.g0, C.g1, 0.78 - Math.abs(u) * 0.4);
      else if (y > 134) base[y * S + x] = lerp(C.g0, C.h0, 0.35 + Math.abs(u) * 0.35);
      else {
        let col = lerp(C.h0, C.h2, 0.76 - u * 0.38 - (y - 86) * 0.004);
        if (Math.abs(u) > 0.86) col = C.g1;
        base[y * S + x] = col;
      }
    }
  }
  // Curved glass rim lip & dark open jar neck
  for (let y = 72; y <= 82; y++) for (let x = 52; x <= 112; x++) {
    const dx = (x - 82) / 30, dy = (y - 77) / 5;
    if (dx * dx + dy * dy <= 1) base[y * S + x] = dy < 0.2 ? C.h1 : C.g1;
  }
  // Vertical creamy glass highlight on left shoulder
  for (let y = 88; y <= 128; y++) { set(base, 54, y, C.W); set(base, 55, y, C.h3); }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const lift = Math.round(Math.sin(ph) * 4);
    buf.set(base);
    // Long wooden handle angling up-right
    const hy0 = 40 + lift, hx0 = 82;
    for (let i = 0; i <= 54; i++) {
      const px = hx0 + i * 0.82, py = hy0 - i * 0.5;
      disc(buf, px, py, 4.2, (dx, dy) => lerp(C.w0, C.w2, 0.7 - dy / 8));
    }
    // Grooved bulbous wooden honey dipper head coated in golden honey
    for (let r = -16; r <= 16; r++) {
      const t = (r + 16) / 32;
      const w = 13 * Math.sin(t * Math.PI) + 4;
      const groove = Math.abs(r) % 6 < 2 ? -0.35 : 0.15;
      for (let q = -w; q <= w; q++) {
        const col = r < 2 ? lerp(C.w0, C.w2, 0.65 - q / 24 + groove) : lerp(C.h0, C.h3, 0.72 - q / 24 + groove);
        set(buf, hx0 + q, hy0 + r, col);
      }
    }
    // Thick stretching golden honey ribbon & falling droplet
    const dropLen = 28 + Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 14);
    for (let y = hy0 + 14; y <= 76; y++) {
      const u = (y - (hy0 + 14)) / Math.max(1, 76 - (hy0 + 14));
      const hw = 4.5 - Math.sin(u * Math.PI) * 2.2;
      for (let x = 82 - hw; x <= 82 + hw; x++) set(buf, x, y, x < 82 ? C.h3 : C.h1);
    }
    const dy = Math.round(hy0 + 14 + (f % 24) / 24 * Math.max(8, dropLen - 12));
    disc(buf, 82, Math.min(76, dy), 3.6, C.h2);
    set(buf, 81, Math.min(75, dy), C.W);
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_honey_dipper_jar_hi;
},
function(){
const electric_spark_ring_hi = (() => {
  // 黄色い雷撃リング（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const C = {
    K: hx("#261c08"), y0: hx("#c98a0c"), y1: hx("#ffd633"), y2: hx("#fff694"),
    b0: hx("#42b8ff"), b1: hx("#ccf2ff"), W: hx("#ffffff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, c) => { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(b, x, y, c); };
  const line = (b, x0, y0, x1, y1, th, col) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; disc(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, th, col); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const hash = (a, b) => Math.sin(a * 12.9898 + b * 78.233) * 43758.5453 % 1;
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const step = Math.floor(f / 2);
    const rot = f * Math.PI * 2 / N;
    const segs = 28, pts = [];
    buf.fill(0);
    for (let i = 0; i < segs; i++) {
      const a = rot + i * Math.PI * 2 / segs;
      const rad = 45 + (hash(i, step) - 0.5) * 12;
      pts.push([82 + Math.cos(a) * rad, 82 + Math.sin(a) * rad]);
    }
    for (let i = 0; i < segs; i++) { const p0 = pts[i], p1 = pts[(i + 1) % segs]; line(buf, p0[0], p0[1], p1[0], p1[1], 5, C.y0); }
    for (let i = 0; i < segs; i++) { const p0 = pts[i], p1 = pts[(i + 1) % segs]; line(buf, p0[0], p0[1], p1[0], p1[1], 3, C.y1); }
    for (let i = 0; i < segs; i++) { const p0 = pts[i], p1 = pts[(i + 1) % segs]; line(buf, p0[0], p0[1], p1[0], p1[1], 1.4, C.W); }
    for (let k = 0; k < 6; k++) {
      const p = pts[(k * 5 + step * 3) % segs];
      const a = Math.atan2(p[1] - 82, p[0] - 82);
      const midX = p[0] + Math.cos(a + 0.3) * 8, midY = p[1] + Math.sin(a + 0.3) * 8;
      line(buf, p[0], p[1], midX, midY, 1.8, C.b0);
      line(buf, midX, midY, p[0] + Math.cos(a) * 14, p[1] + Math.sin(a) * 14, 1.2, C.b1);
    }
    for (let k = 0; k < 10; k++) {
      const u = ((f + k * 5) % 24) / 24, a = k * 0.63 + rot * 0.5, r = 49 + u * 16;
      disc(buf, 82 + Math.cos(a) * r, 82 + Math.sin(a) * r, u < 0.5 ? 2.2 : 1.5, k % 2 ? C.W : C.b1);
    }
    const sr = Math.round(7 + Math.sin(f * 0.52) * 3);
    for (let d = -sr; d <= sr; d++) { set(buf, 82 + d, 82, C.y2); set(buf, 82, 82 + d, C.y2); }
    disc(buf, 82, 82, 3, C.W);
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return electric_spark_ring_hi;
},
function(){
const shield_buff_badge_icon_hi = (() => {
  // 防御アップ紋章UI（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#10172b"), s0: hx("#566680"), s1: hx("#b5c6de"), s2: hx("#edf4ff"),
    b0: hx("#163d7a"), b1: hx("#2d73cf"), b2: hx("#6ec4fa"), b3: hx("#c4f0ff"), W: hx("#ffffff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const shieldHW = y => {
    if (y < 24 || y > 142) return -1;
    const t = (y - 24) / 118;
    if (t < 0.48) return 54;
    return 54 * Math.cos(((t - 0.48) / 0.52) * Math.PI * 0.5);
  };
  const base = new Uint32Array(S * S);
  for (let y = 24; y <= 142; y++) {
    const hw = shieldHW(y);
    if (hw < 0) continue;
    const t = (y - 24) / 118;
    const crownDip = y < 32 ? Math.abs((y - 24) / 8) : 1;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const dx = Math.abs(x - 82);
      if (y < 30 && dx < 18 * (1 - (y - 24) / 6)) continue;
      const border = dx > hw - 10 || y < 34 || (t > 0.48 && dx > hw - 11);
      if (border) {
        base[y * S + x] = lerp(C.s0, C.s2, 0.78 - (x - 82) / 110 - t * 0.3);
      } else {
        const half = x < 82 ? 0.14 : -0.14;
        base[y * S + x] = lerp(C.b0, C.b2, 0.58 + half - t * 0.25);
      }
    }
  }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const pulse = Math.sin(ph * 2) * 0.5 + 0.5;
    const ay = Math.round(Math.sin(ph * 2) * 3);
    buf.set(base);
    // Bold upward buff arrow gleaming in center of shield
    for (let y = 52 + ay; y <= 112 + ay; y++) {
      const dy = y - (52 + ay);
      const hw = dy < 24 ? dy * 1.15 : 11;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        buf[y * S + x] = lerp(C.b3, C.W, pulse * 0.6 + (112 - y) / 120);
      }
    }
    // Sweeping diagonal shield sheen bar
    const band = ((f % 36) / 36) * 200 - 100;
    if (f < 36) {
      for (let y = 26; y <= 140; y++) for (let x = 28; x <= 136; x++) {
        const i = y * S + x;
        if (!buf[i]) continue;
        const d = Math.abs((x - 82) + (y - 82) * 0.85 - band);
        if (d < 8) buf[i] = lerp(buf[i], C.W, (1 - d / 8) * 0.65);
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return shield_buff_badge_icon_hi;
},
function(){
const wooden_canal_barge_hi = (() => {
  // 運河の平底船（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#182026"), r0: hx("#781b22"), r1: hx("#bd333a"), r2: hx("#eb6b6b"),
    g0: hx("#1b4d30"), g1: hx("#2e7d4b"), g2: hx("#61b072"),
    y0: hx("#e5b53d"), w0: hx("#5c3a1e"), w1: hx("#9c6b3d"),
    a0: hx("#1c528a"), a1: hx("#3885c4"), a2: hx("#7fd0f2"), W: hx("#f2faff"),
    f0: hx("#f06684"), f1: hx("#ffd64d"), s0: hx("#2d3642"), s1: hx("#78a8cf")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, c) => { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(b, x, y, c); };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 2.5);
    buf.fill(0);
    // Canal narrowboat hull in heritage crimson & forest green
    for (let y = 84 + bob; y <= 116 + bob; y++) {
      const t = (y - (84 + bob)) / 32;
      const xL = 18 + t * 8, xR = 146 - t * 6;
      for (let x = Math.round(xL); x <= Math.round(xR); x++) {
        set(buf, x, y, y < 91 + bob ? C.y0 : lerp(C.r0, C.r2, 0.72 - t * 0.45));
      }
    }
    // Green cabin superstructure + arched roof + brass portholes
    for (let y = 60 + bob; y <= 84 + bob; y++) for (let x = 36; x <= 122; x++) {
      set(buf, x, y, y < 65 + bob ? lerp(C.r0, C.r2, 0.65) : lerp(C.g0, C.g2, 0.68 - (y - (60 + bob)) * 0.015));
    }
    // Cream gold trim stripe & round portholes
    for (let x = 36; x <= 122; x++) set(buf, x, 79 + bob, C.y0);
    for (const px of [52, 74, 96, 112]) {
      disc(buf, px, 71 + bob, 4.5, C.y0);
      disc(buf, px, 71 + bob, 3, C.s1);
    }
    // Tiny potted flower box sitting happily on boat roof
    for (let y = 51 + bob; y <= 59 + bob; y++) for (let x = 62; x <= 88; x++) set(buf, x, y, lerp(C.w0, C.w1, 0.7 - (y - (51 + bob)) * 0.06));
    const sway = Math.round(Math.sin(ph) * 1.5);
    for (const [fx, c] of [[66, C.f0], [74, C.f1], [82, C.f0]]) {
      disc(buf, fx + sway, 46 + bob, 4.2, c); disc(buf, fx + sway, 50 + bob, 3, C.g2);
    }
    // Small chimney stovepipe with drifting puff
    for (let y = 48 + bob; y <= 60 + bob; y++) for (let x = 44; x <= 51; x++) set(buf, x, y, C.s0);
    const pu = (f % 24) / 24;
    disc(buf, 47 - pu * 14, 42 + bob - pu * 12, 3.5 + pu * 3, C.W);
    // Blue rippling canal water hugging bottom of hull
    for (let y = 109; y <= 142; y++) {
      for (let x = 14; x <= 150; x++) {
        const edge = Math.abs(x - 82) / 68;
        const wy = 111 + Math.sin(x * 0.14 + ph * 2) * 2.5 + edge * edge * 4;
        const bot = 136 - edge * edge * 14;
        if (y < wy || y > bot) continue;
        const rip = Math.sin(x * 0.22 + y * 0.5 - ph * 2) * 0.5 + 0.5;
        set(buf, x, y, y < wy + 2.5 ? C.W : rip > 0.78 ? C.a2 : lerp(C.a0, C.a1, 0.75 - (y - wy) / 28));
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_canal_barge_hi;
},
function(){
const stone_well_bucket_roof_hi = (() => {
  // 釣瓶の石積み井戸（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#1c1a1c"), s0: hx("#4b505c"), s1: hx("#828a9c"), s2: hx("#b8c2d6"),
    w0: hx("#4b2c17"), w1: hx("#8c5c33"), w2: hx("#c9945d"),
    r0: hx("#6e2e24"), r1: hx("#b54d38"), r2: hx("#e07c5e"),
    a0: hx("#1d4f82"), a1: hx("#78d4ff"), rp: hx("#d4bc8c")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Two sturdy timber support posts
  for (const px of [40, 114]) for (let y = 48; y <= 104; y++) for (let x = px; x <= px + 10; x++) {
    base[y * S + x] = lerp(C.w0, C.w2, 0.72 - (x - px) / 14);
  }
  // Sloped shingled terracotta gable roof
  for (let y = 20; y <= 58; y++) {
    const hw = 14 + (y - 20) * 1.48;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const sh = (Math.floor(y / 7) % 2) * 0.08 + ((Math.floor(x / 10) + Math.floor(y / 7)) % 2) * 0.04;
      const side = x < 82 ? 0.16 : -0.14;
      base[y * S + x] = lerp(C.r0, C.r2, 0.56 + side + sh - (y - 20) / 80);
    }
  }
  // Dark interior well pit & stone rim cap
  for (let y = 92; y <= 108; y++) for (let x = 36; x <= 128; x++) {
    const e = ((x - 82) / 45) ** 2 + ((y - 100) / 8) ** 2;
    if (e <= 1) base[y * S + x] = e < 0.62 ? C.a0 : lerp(C.s1, C.s2, 0.75 - (x - 82) / 90);
  }
  // Rounded masonry cobble wall
  for (let y = 102; y <= 142; y++) for (let x = 36; x <= 128; x++) {
    const u = (x - 82) / 46;
    const row = Math.floor((y - 102) / 10);
    const mortarY = (y - 102) % 10 === 0;
    const mortarX = ((x + row * 11) % 20) === 0;
    const tint = ((Math.floor((x + row * 11) / 20) * 7 + row * 13) % 5) * 0.06;
    const bot = 136 + Math.sqrt(Math.max(0, 1 - u * u)) * 6;
    if (y <= bot) base[y * S + x] = mortarY || mortarX ? C.s0 : lerp(C.s0, C.s2, 0.65 - u * 0.35 + tint);
  }
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const lift = Math.sin(ph) * 0.5 + 0.5;
    buf.set(base);
    // Horizontal crank axle bar + spinning wooden crank handle
    for (let x = 44; x <= 120; x++) for (let y = 66; y <= 71; y++) buf[y * S + x] = lerp(C.w0, C.w2, 0.7 - (y - 66) / 6);
    const cx = 132 + Math.cos(ph * 2) * 5, cy = 69 + Math.sin(ph * 2) * 7;
    for (let x = 120; x <= cx; x++) set(buf, x, 69 + (cy - 69) * ((x - 120) / Math.max(1, cx - 120)), C.s2);
    for (let j = -2; j <= 2; j++) for (let i = -3; i <= 3; i++) set(buf, cx + i, cy + j, C.w2);
    // Hanging rope & dripping wooden bucket moving up and down
    const by = Math.round(78 + (1 - lift) * 18);
    for (let y = 71; y <= by; y++) { set(buf, 82, y, C.rp); set(buf, 83, y, C.w2); }
    for (let y = by; y <= by + 16; y++) {
      const hw = 9 - (y - by) * 0.14;
      for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
        buf[y * S + x] = (y === by + 4 || y === by + 12) ? C.s2 : lerp(C.w0, C.w2, 0.65 - (x - 82) / 18);
      }
    }
    // Falling water droplets dripping from bucket
    const du = (f % 16) / 16;
    if (by < 94) {
      set(buf, 79, by + 17 + du * 12, C.a1);
      set(buf, 86, by + 17 + ((du + 0.5) % 1) * 12, C.a1);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return stone_well_bucket_roof_hi;
}
]);
