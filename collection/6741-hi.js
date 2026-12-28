window.pixelBatch("6741-hi",[
function(){
const feathered_ranger_hood_hi = (() => {
  // 羽根飾りの深緑フード（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#0e1c14"), g0: hx("#13301f"), g1: hx("#265938"), g2: hx("#4b8f5e"), g3: hx("#78bd86"),
    d0: hx("#0a1410"), b0: hx("#7a4a18"), b1: hx("#e5b548"),
    r0: hx("#8c1926"), r1: hx("#e03c47"), r2: hx("#ff8e7a"), W: hx("#fff6d6")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const billow = Math.sin(ph) * 4;
    buf.fill(0);
    // Flowing shoulder mantle cloak fluttering softly along bottom edge
    for (let y = 90; y <= 140; y++) {
      const t = (y - 90) / 50;
      const hw = 40 + t * 24;
      const sw = billow * t * t;
      for (let x = Math.round(82 - hw + sw); x <= Math.round(82 + hw + sw); x++) {
        const u = (x - (82 + sw)) / hw;
        const fold = Math.sin(u * Math.PI * 3.5) * 0.14;
        const trim = y > 134 ? 1 : 0;
        set(buf, x, y + Math.sin(u * Math.PI * 2 + ph) * t * 2, trim ? C.b1 : lerp(C.g0, C.g3, 0.58 - u * 0.25 + fold));
      }
    }
    // Deep cowl hood arch draped gracefully over dark face shadow
    for (let y = 26; y <= 104; y++) {
      const t = (y - 26) / 78;
      const hw = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.85) * 44 + 8;
      const sw = (1 - t) * billow * -0.5;
      for (let x = Math.round(82 - hw + sw); x <= Math.round(82 + hw + sw); x++) {
        const u = (x - (82 + sw)) / hw;
        const hole = ((x - 82) / 26) ** 2 + ((y - 72) / 28) ** 2 <= 1 && y > 46;
        if (hole) set(buf, x, y, C.d0);
        else set(buf, x, y, lerp(C.g0, C.g3, 0.72 - Math.abs(u) * 0.35 - t * 0.2));
      }
    }
    // Gold ranger clasp pin at collar throat
    for (let j = -6; j <= 6; j++) for (let i = -8; i <= 8; i++) {
      if ((i / 8) ** 2 + (j / 6) ** 2 <= 1) set(buf, 82 + i, 102 + j, lerp(C.b0, C.b1, 0.72 - i / 16 - j / 12));
    }
    // Fluttering bright crimson feather tucked into side of hood
    const fAng = -0.78 + Math.sin(ph + 0.5) * 0.08;
    const cs = Math.cos(fAng), sn = Math.sin(fAng);
    for (let t = 0; t <= 42; t++) {
      const hw = Math.sin(t / 42 * Math.PI) * 9.5;
      for (let w = -hw; w <= hw; w++) {
        const px = 108 + t * cs - w * sn;
        const py = 54 + t * sn + w * cs;
        const quill = Math.abs(w) < 1;
        set(buf, px, py, quill ? C.W : lerp(C.r0, C.r2, 0.65 - w / 16 + t * 0.008));
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return feathered_ranger_hood_hi;
},
function(){
const opening_cherry_blossom_hi = (() => {
  // 満開の桜一輪（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#381726"), p0: hx("#bd5878"), p1: hx("#f094b2"), p2: hx("#ffd1e2"), p3: hx("#fff2f7"),
    c0: hx("#cf3a66"), g0: hx("#ffd94a"), g1: hx("#b57310"), b0: hx("#4b2e21")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, c) => { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(b, x, y, c); };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const drawPetal = (b, cx, cy, ang, sc) => {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    for (let u = 4; u <= 60 * sc; u++) {
      const t = u / (60 * sc);
      const hw = Math.sin(Math.pow(t, 0.72) * Math.PI) * 28 * sc;
      for (let v = -hw; v <= hw; v++) {
        // Iconic cherry blossom V-notch at tip of petal!
        if (t > 0.8 && Math.abs(v) < (t - 0.8) * 50 * sc) continue;
        const px = cx + u * cs - v * sn, py = cy + u * sn + v * cs;
        const edge = Math.abs(v) / Math.max(1, hw);
        let col = t < 0.28 ? lerp(C.c0, C.p1, t / 0.28) : lerp(C.p1, C.p3, t * 0.85 - edge * 0.25);
        if (t < 0.5 && Math.abs(v) < 1) col = C.p0;
        set(b, px, py, col);
      }
    }
  };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const sway = Math.sin(ph) * 0.06;
    const cx = 82, cy = 80;
    buf.fill(0);
    // Five overlapping delicate sakura petals
    for (let k = 0; k < 5; k++) drawPetal(buf, cx, cy, -Math.PI / 2 + k * Math.PI * 2 / 5 + sway, 1);
    // Golden stamen filaments fanning outward from crimson heart
    disc(buf, cx, cy, 10, C.c0);
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6 + sway;
      const len = 18 + (k % 2) * 5;
      for (let r = 8; r <= len; r++) set(buf, cx + Math.cos(a) * r, cy + Math.sin(a) * r, C.p3);
      disc(buf, cx + Math.cos(a) * len, cy + Math.sin(a) * len, 2.2, k % 3 ? C.g0 : C.g1);
    }
    // Single floating sakura petal drifting gently downward
    const u = f / N;
    const px = 114 + Math.sin(u * Math.PI * 2) * 16 + u * 22;
    const py = 46 + u * 96;
    if (py < 145) {
      const a = u * Math.PI * 2;
      for (let q = -6; q <= 6; q++) for (let p = -4; p <= 4; p++) {
        if ((p / 4) ** 2 + (q / 6) ** 2 <= 1) set(buf, px + p * Math.cos(a) - q * Math.sin(a), py + p * Math.sin(a) + q * Math.cos(a), C.p2);
      }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return opening_cherry_blossom_hi;
},
function(){
const wooden_hand_plane_tool_hi = (() => {
  // 木製かんな道具（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#261a10"), w0: hx("#784b26"), w1: hx("#bd844b"), w2: hx("#ebd0a0"), w3: hx("#fff2d4"),
    s0: hx("#424b5c"), s1: hx("#8a97b0"), s2: hx("#dce4f2"),
    c0: hx("#d4b482"), c1: hx("#f7e6c4")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, c) => { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(b, x, y, c); };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const slide = Math.round(Math.sin(ph) * 9);
    buf.fill(0);
    // Steel angled plane iron blade jutting firmly from plane mouth
    for (let t = 0; t <= 48; t++) {
      const bx = 78 + slide + t * 0.56, by = 96 - t * 0.85;
      for (let w = -8; w <= 8; w++) set(buf, bx + w * 0.72, by + w * 0.45, lerp(C.s0, C.s2, 0.78 - w / 16));
    }
    const x0 = 28 + slide, x1 = 136 + slide;
    // White oak plane block top face
    for (let y = 78; y <= 98; y++) for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / 108, grain = Math.sin(x * 0.14 + y * 0.35) * 0.06;
      const mouth = y > 85 && x > x0 + 40 && x < x0 + 58;
      set(buf, x, y, mouth ? C.K : lerp(C.w1, C.w3, 0.78 - u * 0.25 + grain));
    }
    // Front polished side wall
    for (let y = 98; y <= 130; y++) for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / 108, grain = Math.sin(y * 0.4 + Math.sin(x * 0.09) * 2) * 0.06;
      set(buf, x, y, lerp(C.w0, C.w2, 0.72 - u * 0.22 - (y - 98) / 60 + grain));
    }
    // Smooth continuous ribbon curl spiraling right out of throat mouth
    const wobble = Math.sin(ph) * 0.3;
    for (let i = 0; i <= 75; i++) {
      const t = i / 75;
      const sx = t < 0.35 ? 77 + slide - t * 38 : 63 + slide - Math.sin((t - 0.35) * 6.8 + wobble) * (20 - t * 14);
      const sy = t < 0.35 ? 88 - t * 62 : 66 - (1 - Math.cos((t - 0.35) * 6.8 + wobble)) * (22 - t * 14);
      disc(buf, sx, sy, 4.2, lerp(C.c0, C.c1, 0.55 + Math.sin(t * 10) * 0.35));
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_hand_plane_tool_hi;
},
function(){
const clockwork_beetle_bot_hi = (() => {
  // からくりカブトムシ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#1c140e"), b0: hx("#5c3a16"), b1: hx("#a87028"), b2: hx("#e5b548"), b3: hx("#fff0a6"),
    c0: hx("#4b2e22"), c1: hx("#8c563a"), g0: hx("#d4961c"), g1: hx("#ffe26b"),
    e0: hx("#38f2ff"), s0: hx("#566073"), s1: hx("#cad4e4")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const line = (b, x0, y0, x1, y1, th, col) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4)); for (let i = 0; i <= n; i++) { const t = i / n; disc(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, th, col); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const nod = Math.sin(ph) * 0.14;
    buf.fill(0);
    // Articulated brass spider-like beetle legs
    const legSets = [[46, 108, 30, 128], [76, 114, 68, 134], [108, 110, 122, 132]];
    for (let k = 0; k < 3; k++) {
      const [kx, ky, fx, fy] = legSets[k];
      const step = Math.round(Math.sin(ph * 2 + k * 2.1) * 3);
      line(buf, kx, ky - 8, kx - 6, ky + 6, 3.2, C.b0);
      line(buf, kx - 6, ky + 6, fx, fy + step, 2.8, C.b1);
      disc(buf, kx - 6, ky + 6, 3.8, C.g1);
    }
    // Spinning golden clockwork gear mounted along beetle carapace back
    const gx = 60, gy = 66;
    disc(buf, gx, gy, 17, (dx, dy) => lerp(C.g0, C.g1, 0.65 - dy / 34));
    for (let k = 0; k < 8; k++) {
      const a = ph * 2 + k * Math.PI / 4;
      disc(buf, gx + Math.cos(a) * 18, gy + Math.sin(a) * 18, 4.2, C.g1);
    }
    disc(buf, gx, gy, 6.5, C.c0);
    // Domed riveted brass carapace shell
    for (let y = 66; y <= 116; y++) for (let x = 24; x <= 104; x++) {
      const dx = (x - 64) / 40, dy = (y - 96) / 28;
      if (dx * dx + dy * dy <= 1 && y < 114) {
        const seam = Math.abs(dy - 0.1) < 0.08;
        set(buf, x, y, seam ? C.c0 : lerp(C.b0, C.b3, 0.78 - dy * 0.42 - dx * 0.25));
      }
    }
    for (const [rx, ry] of [[38, 92], [52, 82], [74, 80], [90, 90]]) disc(buf, rx, ry, 2, C.b3);
    // Head housing + glowing cyan lens eye
    for (let y = 74; y <= 110; y++) for (let x = 94; x <= 126; x++) {
      const dx = (x - 110) / 16, dy = (y - 92) / 18;
      if (dx * dx + dy * dy <= 1) set(buf, x, y, lerp(C.c0, C.c1, 0.7 - dy * 0.35 - dx * 0.2));
    }
    disc(buf, 114, 90, 5.2, C.K); disc(buf, 114, 90, 3.5, C.e0);
    // Heroic upward-curving rhinoceros beetle horn lifting proudly
    for (let t = 0; t <= 48; t++) {
      const ang = -0.35 + nod - t * 0.024;
      const hx0 = 114 + Math.cos(ang) * t * 0.85;
      const hy0 = 86 + Math.sin(ang) * t * 0.85 - (t * t) * 0.015;
      const r = 6.5 * (1 - t / 62);
      disc(buf, hx0, hy0, r, (dx, dy) => lerp(C.b0, C.b3, 0.75 - dy / (r * 2)));
    }
    // Small secondary tip prong
    const px0 = 142, py0 = 40 + nod * 18;
    line(buf, 134, 48 + nod * 14, px0, py0, 3.2, C.b2);
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clockwork_beetle_bot_hi;
},
function(){
const florist_bouquet_girl_hi = (() => {
  // 花束のお花屋さん（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#26181c"), h0: hx("#4b2c1d"), h1: hx("#8c5234"),
    s0: hx("#d49c78"), s1: hx("#ffe0c4"), r0: hx("#ff8ca6"),
    a0: hx("#1c5938"), a1: hx("#3d9960"), a2: hx("#78cc88"),
    w0: hx("#e8e2d4"), w1: hx("#fffcf2"), p0: hx("#d4b482"), p1: hx("#f0dcb4"),
    t0: hx("#f04c6e"), t1: hx("#ffd147"), t2: hx("#ff91c2")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Warm chestnut bob hair
  disc(base, 82, 46, 26, (dx, dy) => lerp(C.h0, C.h1, 0.72 - dy / 50));
  for (let y = 44; y <= 76; y++) for (let x = 56; x <= 108; x++) set(base, x, y, lerp(C.h0, C.h1, 0.55 - (x - 56) / 90));
  // Smiling face & bangs
  disc(base, 82, 48, 18, (dx, dy) => lerp(C.s0, C.s1, 0.78 - dx / 36 - dy / 36));
  for (let x = 64; x <= 100; x++) for (let y = 26; y <= 38 + Math.sin((x - 64) * 0.25) * 3; y++) set(base, x, y, lerp(C.h0, C.h1, 0.65));
  disc(base, 74, 48, 2.2, C.K); disc(base, 90, 48, 2.2, C.K);
  disc(base, 70, 54, 3.2, C.r0); disc(base, 94, 54, 3.2, C.r0);
  for (let x = 78; x <= 86; x++) set(base, x, 56 + Math.sin((x - 78) / 8 * Math.PI) * 1.5, C.t0);
  // White blouse & forest-green florist apron
  for (let y = 66; y <= 140; y++) {
    const hw = 26 + (y - 66) * 0.22;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const strap = y < 90 && Math.abs(Math.abs(x - 82) - 13) <= 3;
      const apron = y >= 82 && Math.abs(x - 82) < hw - 5;
      set(base, x, y, apron || strap ? lerp(C.a0, C.a2, 0.68 - (x - 82) / 70 - (y - 82) / 140) : lerp(C.w0, C.w1, 0.8));
    }
  }
  const buf = new Uint32Array(S * S);
  const tulip = (cx, cy, col) => {
    disc(buf, cx, cy, 8, col);
    for (const ox of [-5, 0, 5]) for (let t = 0; t <= 6; t++) set(buf, cx + ox, cy - 6 - t + Math.abs(ox) * 0.3, col);
    set(buf, cx - 2, cy - 1, C.w1);
  };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const sw = Math.round(Math.sin(ph) * 3);
    buf.set(base);
    // Kraft paper bouquet cone held in center
    for (let y = 84; y <= 130; y++) {
      const hw = 28 - (y - 84) * 0.45;
      for (let x = Math.round(82 - hw + sw * 0.4); x <= Math.round(82 + hw + sw * 0.4); x++) {
        set(buf, x, y, lerp(C.p0, C.p1, 0.72 - (x - 82) / 56));
      }
    }
    // Red ribbon bow tying bouquet waist
    disc(buf, 75 + sw * 0.4, 114, 5, C.t0); disc(buf, 89 + sw * 0.4, 114, 5, C.t0); disc(buf, 82 + sw * 0.4, 114, 3.2, C.t1);
    // Fresh green tulip leaves & colorful swaying blossoms
    for (const ox of [-22, 0, 22]) disc(buf, 82 + ox + sw, 82, 9, C.a1);
    tulip(62 + sw, 74, C.t0);
    tulip(82 + sw, 68, C.t1);
    tulip(102 + sw, 74, C.t2);
    tulip(72 + sw, 84, C.t2);
    tulip(92 + sw, 84, C.t0);
    // Florist hands embracing bouquet
    disc(buf, 62 + sw * 0.4, 108, 7, C.s1);
    disc(buf, 102 + sw * 0.4, 108, 7, C.s1);
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return florist_bouquet_girl_hi;
},
function(){
const search_magnifier_scan_hi = (() => {
  // 検索虫眼鏡UI（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#131d30"), b0: hx("#1a3e7d"), b1: hx("#3578d4"), b2: hx("#78baff"),
    g0: hx("#78b5e0"), g1: hx("#cbeeff"), g2: hx("#f0faff"), W: hx("#ffffff"),
    m0: hx("#566680"), m1: hx("#cad8f0")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(ph) * 4);
    const cx = 68, cy = 66 + bob;
    buf.fill(0);
    // Ergonomic thick diagonal handle with metallic ferrule collar
    for (let t = 0; t <= 58; t++) {
      const px = cx + 30 + t * 0.72, py = cy + 30 + t * 0.72;
      const rad = t < 11 ? 7.5 : 10.5;
      disc(buf, px, py, rad, (dx, dy) => t < 11 ? lerp(C.m0, C.m1, 0.72 - (dx + dy) / 14) : lerp(C.b0, C.b2, 0.72 - (dx - dy) / 20));
    }
    // Thick beveled azure magnifier bezel ring
    for (let y = cy - 46; y <= cy + 46; y++) for (let x = cx - 46; x <= cx + 46; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy);
      if (d <= 45 && d >= 34) {
        set(buf, x, y, lerp(C.b0, C.b2, 0.76 - dx / 84 - dy / 84));
      } else if (d < 34) {
        set(buf, x, y, lerp(C.g0, C.g2, 0.75 - dy / 68 - dx / 90));
      }
    }
    // Crisp moving diagonal scan gleam sweeping across clear glass lens
    const band = ((f % 36) / 36) * 90 - 45;
    if (f < 36) {
      for (let y = cy - 33; y <= cy + 33; y++) for (let x = cx - 33; x <= cx + 33; x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= 33 * 33) {
          const d = Math.abs((x - cx) * 0.8 + (y - cy) * 0.8 - band);
          if (d < 7) set(buf, x, y, lerp(buf[y * S + x], C.W, (1 - d / 7) * 0.85));
        }
      }
    }
    // Permanent curved glass lens highlight crescent
    for (let a = -2.4; a <= -1.4; a += 0.05) {
      set(buf, cx + Math.cos(a) * 24, cy + Math.sin(a) * 24, C.W);
      set(buf, cx + Math.cos(a) * 25, cy + Math.sin(a) * 25, C.W);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return search_magnifier_scan_hi;
},
function(){
const alpaca_fluffy_chew_hi = (() => {
  // もふもふアルパカ（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#261c16"), f0: hx("#c4a882"), f1: hx("#e8d9bd"), f2: hx("#fff8ea"),
    s0: hx("#bfa080"), s1: hx("#e8ceb0"), p0: hx("#f09aa6"), g0: hx("#4b9944")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, fn) => { const r2 = r * r; for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) { const dx = x - cx, dy = y - cy; if (dx * dx + dy * dy <= r2) set(b, x, y, typeof fn === "function" ? fn(dx, dy) : fn); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Sturdy cream legs tucked beneath fluffy torso
  for (const lx of [46, 62, 102, 118]) for (let y = 108; y <= 140; y++) for (let x = lx - 6; x <= lx + 6; x++) {
    base[y * S + x] = y > 134 ? C.K : lerp(C.f0, C.f2, 0.72 - (x - lx) / 14);
  }
  // Cloud-fluffy alpaca body puffs
  const puffs = [[56, 98, 28], [84, 96, 30], [112, 98, 26], [42, 100, 18], [128, 92, 12], [68, 86, 22], [98, 88, 22]];
  for (const [px, py, r] of puffs) disc(base, px, py, r, (dx, dy) => lerp(C.f0, C.f2, 0.78 - dy / (r * 2) - dx / (r * 2.8)));
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    const chew = Math.sin(ph * 4) * 2.5;
    const bob = Math.round(Math.sin(ph) * 2);
    const blink = f >= 20 && f <= 23;
    buf.set(base);
    // Long fluffy vertical neck supporting adorable head
    for (let y = 48 + bob; y <= 96; y++) {
      const hw = 18 + Math.sin(y * 0.45) * 2.5;
      for (let x = Math.round(52 - hw); x <= Math.round(52 + hw); x++) {
        set(buf, x, y, lerp(C.f0, C.f2, 0.78 - (x - 52) / 36));
      }
    }
    // Cute fuzzy upright ears
    for (const ex of [38, 66]) {
      for (let t = 0; t <= 16; t++) {
        const hw = (1 - t / 16) * 5.5 + 1;
        for (let w = -hw; w <= hw; w++) set(buf, ex + w, 34 + bob - t, Math.abs(w) < hw * 0.45 ? C.p0 : C.f2);
      }
    }
    // Fluffy wool top tuft & sweet oval face
    disc(buf, 52, 34 + bob, 16, (dx, dy) => lerp(C.f1, C.f2, 0.7 - dy / 30));
    disc(buf, 52, 46 + bob, 18, (dx, dy) => lerp(C.f0, C.f2, 0.78 - dy / 36));
    disc(buf, 48 + chew * 0.6, 54 + bob, 10, (dx, dy) => lerp(C.s0, C.s1, 0.78 - dy / 18));
    // Soft eyes blinking cheerfully
    for (const ex of [42, 62]) {
      if (blink) { for (let k = -3; k <= 3; k++) set(buf, ex + k, 44 + bob, C.K); }
      else { disc(buf, ex, 44 + bob, 3.2, C.K); set(buf, ex - 1, 43 + bob, C.f2); }
      disc(buf, ex + (ex < 52 ? -3 : 3), 50 + bob, 3, C.p0);
    }
    // Chewing mouth & sprig of clover grass blade
    for (let x = 44; x <= 53; x++) set(buf, x + chew * 0.5, 56 + bob + Math.abs(x - 48) * 0.3, C.K);
    for (let t = 0; t <= 12; t++) set(buf, 42 - t + chew * 0.6, 57 + bob + Math.sin(ph * 4 + t * 0.3) * 1.5, C.g0);
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return alpaca_fluffy_chew_hi;
},
function(){
const colorful_macaron_tower_hi = (() => {
  // 三段パステルマカロン（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#2e1a24"), W: hx("#fffdf8"),
    p0: hx("#b5486e"), p1: hx("#f294b2"), p2: hx("#ffd1e2"),
    g0: hx("#4b9c5c"), g1: hx("#8ce099"), g2: hx("#cffcd6"),
    y0: hx("#c9961c"), y1: hx("#fae06b"), y2: hx("#fff7bd"),
    cr: hx("#fff6eb")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  const macaron = (cx, cy, rx, c0, c1, c2) => {
    // Bottom crisp cookie shell
    for (let y = cy + 6; y <= cy + 20; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / rx, dy = (y - (cy + 10)) / 10;
      if (dx * dx + dy * dy <= 1) set(base, x, y, lerp(c0, c1, 0.72 - dx * 0.35 - dy * 0.25));
    }
    // Delicate textured pied feet + creamy filling center
    for (let y = cy + 1; y <= cy + 8; y++) for (let x = cx - rx + 2; x <= cx + rx - 2; x++) {
      const dx = (x - cx) / (rx - 2);
      const bumps = Math.sin(x * 0.9) * 0.14;
      const mid = y >= cy + 3 && y <= cy + 6;
      set(base, x, y, mid ? C.cr : lerp(c0, c1, 0.65 + bumps - dx * 0.25));
    }
    // Glossy domed upper shell
    for (let y = cy - 16; y <= cy + 2; y++) for (let x = cx - rx; x <= cx + rx; x++) {
      const dx = (x - cx) / rx, dy = (y - (cy - 1)) / 15;
      if (dx * dx + dy * dy <= 1) {
        const s = 0.8 - dx * 0.28 - dy * 0.35;
        set(base, x, y, s > 0.78 ? lerp(c1, c2, (s - 0.78) * 3.5) : lerp(c0, c1, s * 1.15));
      }
    }
    // Tiny glossy oval sheen highlight
    for (let y = cy - 12; y <= cy - 8; y++) for (let x = cx - rx * 0.55; x <= cx - rx * 0.22; x++) {
      set(base, x, y, C.W);
    }
  };
  macaron(82, 120, 48, C.p0, C.p1, C.p2);
  macaron(82, 84, 42, C.g0, C.g1, C.g2);
  macaron(82, 48, 36, C.y0, C.y1, C.y2);
  const sparks = [[28, 56, 0], [136, 48, 12], [24, 114, 24], [140, 102, 36], [56, 24, 18], [116, 26, 30]];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    out.set(base);
    // Twinkling sweet sugar stars sparkling around macaron tower
    for (const [sx, sy, ph0] of sparks) {
      const u = ((f + ph0) % 48) / 48;
      if (u < 0.45) {
        const r = Math.round(Math.sin(u / 0.45 * Math.PI) * 6);
        for (let d = -r; d <= r; d++) { set(out, sx + d, sy, C.W); set(out, sx, sy + d, C.W); }
        set(out, sx, sy, C.y1);
      }
    }
    rim(out, C.K);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return colorful_macaron_tower_hi;
},
function(){
const clapping_happy_hands_hi = (() => {
  // 拍手する明るい両手（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#2e1810"), s0: hx("#b87552"), s1: hx("#eba97e"), s2: hx("#ffd9b8"),
    c0: hx("#2e5c94"), c1: hx("#5c94cf"), c2: hx("#b53848"), c3: hx("#eb6b75"),
    y0: hx("#ffab2e"), y1: hx("#fff078"), W: hx("#ffffff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, c) => { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(b, x, y, c); };
  const line = (b, x0, y0, x1, y1, th, col) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6)); for (let i = 0; i <= n; i++) { const t = i / n; disc(b, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, th, col); } };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const buf = new Uint32Array(S * S);
  const drawHand = (side, ang, gap) => {
    // Inverse-mapped pixel filling eliminates rotation holes inside palms & cuffs completely
    const px = 82 + side * gap, py = 112;
    const cs = Math.cos(ang), sn = Math.sin(ang);
    for (let y = 52; y <= 146; y++) for (let x = 20; x <= 144; x++) {
      const dx = (x - px) * side, dy = y - py;
      const u = dx * cs + dy * sn;
      const v = -dx * sn + dy * cs;
      if (v >= 8 && v <= 26 && Math.abs(u) <= 14) {
        set(buf, x, y, side < 0 ? lerp(C.c0, C.c1, 0.7 - u / 28) : lerp(C.c2, C.c3, 0.7 - u / 28));
      } else if (v >= -24 && v <= 10 && (u / 14) ** 2 + ((v + 7) / 17) ** 2 <= 1) {
        set(buf, x, y, lerp(C.s0, C.s2, 0.75 - u / 28 - v / 34));
      }
    }
    const tr = (u, v) => [px + u * side * cs - v * sn * side, py + u * sn * side + v * cs];
    for (let k = 0; k < 4; k++) {
      const fx = -9 + k * 6, len = 25 + (k === 1 || k === 2 ? 7 : 0);
      const a = tr(fx, -18), b = tr(fx - 2, -20 - len);
      line(buf, a[0], a[1], b[0], b[1], 4.2, k === 0 ? C.s2 : C.s1);
    }
    const ta = tr(-12, -5), tb = tr(-21, -19);
    line(buf, ta[0], ta[1], tb[0], tb[1], 4.5, C.s2);
  };
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const clap = Math.sin(((f % 16) / 16) * Math.PI);
    const gap = Math.round(2 + (1 - clap) * 14);
    const ang = (1 - clap) * 0.24;
    buf.fill(0);
    drawHand(-1, ang, gap);
    drawHand(1, ang, gap);
    if (clap > 0.65) {
      const r0 = 16 + (1 - clap) * 18, r1 = r0 + 14;
      for (const a of [-Math.PI / 2, -Math.PI / 2 - 0.55, -Math.PI / 2 + 0.55, -Math.PI / 2 - 1.05, -Math.PI / 2 + 1.05]) {
        line(buf, 82 + Math.cos(a) * r0, 58 + Math.sin(a) * r0, 82 + Math.cos(a) * r1, 58 + Math.sin(a) * r1, 2.2, C.y1);
      }
      disc(buf, 82, 54, 4.5, C.W);
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return clapping_happy_hands_hi;
},
function(){
const ice_pack_cloth_bag_hi = (() => {
  // レトロ氷嚢パック（ハイビット）　12fps・48コマ
  const S = 164, N = 48;
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const hx = h => { const n = parseInt(h.slice(1), 16); return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0; };
  const lerp = (a, b, t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; const r = a & 255, g = a >> 8 & 255, bl = a >> 16 & 255; return (0xff000000 | (Math.round(bl + ((b >> 16 & 255) - bl) * t) << 16) | (Math.round(g + ((b >> 8 & 255) - g) * t) << 8) | Math.round(r + ((b & 255) - r) * t)) >>> 0; };
  const C = {
    K: hx("#132036"), b0: hx("#1f4d8a"), b1: hx("#3d82cf"), b2: hx("#82c2fa"),
    w0: hx("#cbd8ed"), w1: hx("#f2f7ff"), m0: hx("#566680"), m1: hx("#b8c8e0"), W: hx("#ffffff"),
    i0: hx("#56d4ff"), i1: hx("#d4f7ff")
  };
  const set = (b, x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) b[y * S + x] = c; };
  const disc = (b, cx, cy, r, c) => { for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r) set(b, x, y, c); };
  const rim = (b, col) => { const add = []; for (let y = 2; y < S - 2; y++) for (let x = 2; x < S - 2; x++) { const i = y * S + x; if (!b[i] && (b[i - 1] || b[i + 1] || b[i - S] || b[i + S])) add.push(i); } for (const i of add) b[i] = col; };
  const base = new Uint32Array(S * S);
  // Gathered pleated cloth ice bag filled with soothing ice cubes
  for (let y = 44; y <= 140; y++) {
    const t = (y - 44) / 96;
    const hw = t < 0.25 ? 20 + t * 140 : 54 * Math.sin(Math.pow((t - 0.1) / 0.9, 0.72) * Math.PI * 0.85) + 4;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / Math.max(1, hw);
      const pleat = Math.sin(u * Math.PI * 5) * (1 - t) * 0.18;
      // Classic gingham blue & white cloth check pattern
      const cx0 = ((x - 24) % 18) < 9, cy0 = ((y - 44) % 18) < 9;
      let col;
      if (cx0 && cy0) col = lerp(C.b0, C.b1, 0.65 - u * 0.3 + pleat);
      else if (cx0 || cy0) col = lerp(C.b1, C.b2, 0.72 - u * 0.25 + pleat);
      else col = lerp(C.w0, C.w1, 0.82 - u * 0.2 + pleat);
      base[y * S + x] = col;
    }
  }
  // Ribbed silver aluminum clamp collar & screw cap
  for (let y = 32; y <= 46; y++) for (let x = 58; x <= 106; x++) {
    const u = (x - 82) / 24;
    base[y * S + x] = lerp(C.m0, C.W, 0.78 - Math.abs(u) * 0.55);
  }
  for (let y = 20; y <= 32; y++) for (let x = 62; x <= 102; x++) {
    const u = (x - 82) / 20;
    const ridge = (x % 4 === 0) ? -0.18 : 0.12;
    base[y * S + x] = lerp(C.m0, C.m1, 0.78 - Math.abs(u) * 0.45 + ridge);
  }
  const drops = [[30, 74, 0], [134, 82, 16], [42, 118, 32], [126, 112, 8], [26, 98, 24], [138, 60, 40]];
  const buf = new Uint32Array(S * S);
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const ph = f * Math.PI * 2 / N;
    buf.set(base);
    // Cool frosty mist puffs & glistening condensation droplets drifting away
    for (const [dx, dy, p0] of drops) {
      const u = ((f + p0) % 48) / 48;
      const sx = Math.round(dx + Math.sin(u * Math.PI * 2 + p0) * 4);
      const sy = Math.round(dy - u * 16 + (p0 % 2) * u * 24);
      if (u < 0.75) {
        const c = (p0 % 2 === 0) ? C.i1 : C.i0;
        disc(buf, sx, sy, u < 0.4 ? 3 : 2, c);
        if (p0 % 2 === 0) set(buf, sx - 1, sy - 1, C.W);
      }
    }
    // Delicate sparkle star near cap highlight
    const sp = Math.sin(ph * 2) * 0.5 + 0.5;
    if (sp > 0.4) {
      const r = Math.round(sp * 5);
      for (let d = -r; d <= r; d++) { set(buf, 68 + d, 26, C.W); set(buf, 68, 26 + d, C.W); }
    }
    rim(buf, C.K);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return ice_pack_cloth_bag_hi;
}
]);
