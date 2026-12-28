window.pixelBatch("6681-mono",[
function(){
const crescent_jade_amulet_mono = (() => {
  // 三日月型の翡翠お守り（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const seg = (x0, y0, x1, y1, r, c) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  };
  function outline(buf, w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && buf[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) buf[i] = 1;
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    for (let k = -r - 2; k <= r + 2; k++) { dot(cx + k, cy, 1); dot(cx, cy + k, 1); }
    for (let k = -r; k <= r; k++) { dot(cx + k, cy, 2); dot(cx, cy + k, 2); }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const sw = Math.sin(a) * 0.08;
    const ca = Math.cos(sw), sa = Math.sin(sw);
    const rot = (u, v) => [78 + u * ca - v * sa, 22 + u * sa + v * ca];

    // Hanging braided knot cords & tassels
    seg(...rot(-3, 0), ...rot(-5, 24), 3, 1);
    seg(...rot(3, 0), ...rot(5, 24), 3, 2);
    for (const [ku, kv, r] of [[0, 26, 9], [-9, 29, 5.5], [9, 29, 5.5], [0, 35, 6]]) {
      ell(...rot(ku, kv), r, r * 0.88, (x, y, u, v) => bay(x, y) < 0.45 - v * 0.25 ? 2 : 1);
    }
    for (const side of [-1, 1]) {
      const te = rot(side * 22 + Math.sin(a - 0.6) * 5, 68);
      seg(...rot(side * 10, 30), te[0], te[1], 1.8, 1);
      ell(te[0], te[1], 4, 4, 2);
      for (let t = -1; t <= 1; t++) seg(te[0] + t * 2, te[1] + 4, te[0] + t * 4 + Math.sin(a - 0.8) * 3, te[1] + 19, 1.3, t === 0 ? 2 : 1);
    }
    // Engraved translucent jade crescent moon pendant!
    for (let v = 38; v <= 120; v += 0.9) for (let u = -48; u <= 48; u += 0.9) {
      const dOut = Math.hypot(u, v - 79);
      const dIn = Math.hypot(u - 18, v - 72);
      if (dOut <= 40 && dIn >= 30) {
        const edge = Math.min(40 - dOut, dIn - 30);
        const p = rot(u, v);
        let light = 0.72 - u / 72 + (v - 79) / 110;
        if (edge < 3.5) light = 0.0;
        else if (edge < 7.5 && u < -4) light = 1.0;
        if (Math.abs(Math.hypot(u + 14, v - 84) - 14) < 1.8 && u < -8) light = 0.05;
        dot(p[0], p[1], bay(Math.round(p[0]), Math.round(p[1])) < light ? 2 : 1);
      }
    }
    // Suspended inner pearl bead
    const clasp = rot(0, 42);
    const bead = rot(8, 67);
    seg(clasp[0], clasp[1], bead[0], bead[1] - 4, 1.2, 1);
    ell(bead[0], bead[1], 5.5, 5.5, (x, y, u, v) => u + v < -0.2 ? 2 : (bay(x, y) < 0.3 ? 2 : 1));
    outline(g, 3);
    // Mystical light star motes rising around jade crescent
    for (const [mx, ph] of [[32, 6], [122, 20], [54, 34]]) {
      const u = ((f + ph) % 48) / 48;
      star(Math.round(mx + Math.sin(u * Math.PI * 2) * 5), Math.round(126 - u * 78), u > 0.25 && u < 0.75 ? 5 : 2);
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crescent_jade_amulet_mono;
},
function(){
const blooming_blue_hydrangea_mono = (() => {
  // 青い紫陽花（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  function leaf(cx, cy, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let u = -len; u <= len; u += 0.9) {
      const t = (u + len) / (2 * len);
      const w = wid * Math.sin(Math.pow(t, 0.72) * Math.PI) * (1 + 0.14 * Math.sin(t * Math.PI * 10));
      for (let v = -w; v <= w; v += 0.9) {
        const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca;
        const vein = Math.abs(v) < 1.6 || Math.abs(((u * 0.65 - Math.abs(v)) % 11 + 11) % 11) < 1.3;
        const edge = Math.abs(v) > w - 2.4;
        dot(x, y, edge || vein ? 1 : bay(Math.round(x), Math.round(y)) < (v < 0 ? 0.56 : 0.25) ? 2 : 1);
      }
    }
  }
  function floret(cx, cy, rot, shade) {
    for (let k = 0; k < 4; k++) {
      const a = rot + k * Math.PI / 2;
      const px0 = cx + Math.cos(a) * 10, py0 = cy + Math.sin(a) * 10;
      for (let dy = -10; dy <= 10; dy++) for (let dx = -10; dx <= 10; dx++) {
        const d = Math.hypot(dx / 8.5, dy / 7.2);
        if (d <= 1) {
          const x = Math.round(px0 + dx), y = Math.round(py0 + dy);
          if (d > 0.78) dot(x, y, 1);
          else dot(x, y, bay(x, y) < (shade + (k === 0 || k === 3 ? 0.16 : -0.14)) ? 2 : 1);
        }
      }
    }
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= 9) dot(cx + dx, cy + dy, dx * dx + dy * dy < 3 ? 2 : 1);
  }
  const cluster = [
    [56, 44, 0.2, 0.75], [80, 38, 0.6, 0.85], [104, 46, 0.1, 0.6],
    [42, 66, 0.5, 0.65], [66, 58, 0.9, 0.88], [92, 56, 0.3, 0.82], [116, 68, 0.7, 0.45],
    [50, 84, 0.1, 0.55], [76, 78, 0.4, 0.92], [102, 80, 0.8, 0.52],
    [64, 98, 0.6, 0.42], [88, 98, 0.2, 0.48]
  ];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const sw = Math.sin(a) * 3.5;
    leaf(39 + sw * 0.4, 105, -2.55, 30, 16);
    leaf(116 + sw * 0.4, 105, -0.58, 30, 16);
    for (let y = 102; y <= 136; y++) for (let dx = -4; dx <= 4; dx++) dot(78 + dx + sw * ((136 - y) / 34) * 0.4, y, dx < 1 ? 2 : 1);
    for (const [fx, fy, rot, sh] of cluster) floret(fx + sw, fy, rot + Math.sin(a) * 0.04, sh);
    outline(3);
    // Crisp engraved falling raindrop beside right leaf
    const t = f / N;
    const dy = 108 + (t > 0.55 ? (t - 0.55) / 0.45 * 22 : 0);
    for (let j = -7; j <= 7; j++) for (let i = -5; i <= 5; i++) {
      if ((i / 4.2) ** 2 + (j / 6.2) ** 2 <= 1) dot(108 + i, dy + j, (i < 0 && j < 0) ? 2 : ((i / 4.2) ** 2 + (j / 6.2) ** 2 > 0.62 ? 1 : 2));
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return blooming_blue_hydrangea_mono;
},
function(){
const brass_plumb_bob_line_mono = (() => {
  // 真鍮の下げ振り（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const ang = f < 32 ? Math.sin(f / 32 * Math.PI * 4) * Math.pow(1 - f / 32, 1.55) * 0.4 : 0;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pt = (u, v) => [78 + u * ca - v * sa, 42 + u * sa + v * ca];

    // Carved wooden twine spool block
    for (let y = 20; y <= 40; y++) for (let x = 40; x <= 116; x++) {
      if (x >= 60 && x <= 96) {
        dot(x, y, (x % 4 === 0) ? 1 : 2); // coiled twine cord
      } else {
        const grain = (y === 24 || y === 31 || y === 36);
        dot(x, y, grain ? 1 : bay(x, y) < (y < 29 ? 0.72 : 0.35) ? 2 : 1);
      }
    }
    for (let y = 41; y <= 46; y++) for (let x = 72; x <= 84; x++) dot(x, y, x < 77 ? 2 : 1);

    // Taut vertical plumb cord
    const c0 = pt(0, 4), c1 = pt(0, 46);
    for (let k = 0; k <= 44; k++) {
      const t = k / 44;
      const x = c0[0] + (c1[0] - c0[0]) * t, y = c0[1] + (c1[1] - c0[1]) * t;
      dot(x - 1, y, 2); dot(x, y, 1); dot(x + 1, y, 1);
    }

    // Turned brass conical plumb weight with crisp engraved specular band
    for (let v = 45; v <= 95; v += 0.7) {
      let hw = v < 52 ? 7 : v < 58 ? 11 : v < 65 ? 19 : v < 85 ? 21 * (1 - (v - 65) / 24) : Math.max(1, 3.8 * (1 - (v - 85) / 11));
      for (let u = -hw; u <= hw; u += 0.7) {
        const n = u / Math.max(1, hw);
        const p = pt(u, v);
        let light = 0.65 - 0.56 * n;
        if (n > -0.6 && n < -0.26) light = 0.98;
        if (Math.abs(v - 52) < 1.2 || Math.abs(v - 58) < 1.5 || Math.abs(v - 65) < 1.5 || Math.abs(v - 85) < 1.1) light = 0.05;
        dot(p[0], p[1], bay(Math.round(p[0]), Math.round(p[1])) < light ? 2 : 1);
      }
    }
    outline(3);
    // Dashed center plumb reference marks below tip
    for (const ty of [141, 147]) { dot(78, ty, 1); dot(79, ty, 1); }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return brass_plumb_bob_line_mono;
},
function(){
const mushroom_cap_slime_mono = (() => {
  // キノコ傘の森スライム（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const hop = Math.abs(Math.sin(a * 2));
    const lift = Math.round(hop * 12);
    const sq = 1 + (0.12 - hop * 0.2);

    // Translucent slime body with soft stippled lower shading
    const rx = 42 * sq, ry = 31 / sq, baseY = 134 - lift;
    const cy = baseY - ry * 0.72;
    ell(78, cy, rx, ry, (x, y, u, v) => {
      if (y > baseY) return 0;
      const light = 0.85 - 0.35 * u - 0.35 * v;
      return bay(x, y) < light ? 2 : 1;
    });
    // Cute eyes, rosy hatched cheeks & smile
    for (const side of [-1, 1]) {
      const ex = 78 + side * 15, ey = cy + 6;
      ell(ex, ey, 4.5, 5.5, 1); dot(ex - 1, ey - 2, 2); dot(ex - 2, ey - 2, 2);
      for (let dx = -4; dx <= 4; dx += 2) dot(ex + side * 9 + dx, ey + 7, 1);
    }
    for (let dx = -5; dx <= 5; dx++) dot(78 + dx, cy + 12 + (Math.abs(dx) < 3 ? 2 : 0), 1);

    // Mushroom gills beneath red toadstool cap
    const capY = 78 - Math.round(Math.abs(Math.sin((f - 2) * Math.PI * 4 / N)) * 12);
    ell(78, capY + 4, 45, 14, (x, y, u, v) => ((Math.floor(x / 5) & 1) && v > -0.2) ? 1 : 2);
    // Bold dark-hatched toadstool cap with crisp bright white polka dots!
    for (let y = capY - 43; y <= capY + 4; y++) {
      const v = (y - (capY + 2)) / 44;
      if (v < -1 || v > 0.1) continue;
      const hw = 52 * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.floor(78 - hw); x <= Math.ceil(78 + hw); x++) {
        const u = (x - 78) / hw;
        const hatch = ((x + y) % 5 === 0) ? 2 : 1;
        dot(x, y, (u < -0.2 && v < -0.2) ? (bay(x, y) < 0.45 ? 2 : 1) : hatch);
      }
    }
    for (const [sx, sy, sr] of [[-25, -12, 9], [0, -25, 10], [25, -13, 8.5], [-10, -4, 6.5], [18, -2, 6]]) {
      ell(78 + sx, capY + sy, sr, sr * 0.8, 2);
    }
    outline(3);
    // Rising spore dots
    for (const [sx, ph] of [[28, 4], [128, 18], [42, 34]]) {
      const u = ((f + ph) % 48) / 48;
      ell(sx + Math.sin(u * Math.PI * 3) * 5, 104 - u * 64, 3, 3, (x, y, uu, vv) => uu * uu + vv * vv > 0.4 ? 1 : 2);
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return mushroom_cap_slime_mono;
},
function(){
const street_crepe_baker_mono = (() => {
  // クレープ焼き職人（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, typeof fn === "function" ? fn(i, j) : fn); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const seg = (x0, y0, x1, y1, r, c) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) ell(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, r, c);
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const bob = Math.round(Math.sin(a * 2) * 2);

    // Tall puffy pleated white chef hat
    ell(60, 30 + bob, 13, 11, 2);
    ell(78, 25 + bob, 14, 12, 2);
    ell(96, 30 + bob, 13, 11, (x, y, u) => u > 0.3 ? (bay(x, y) < 0.5 ? 2 : 1) : 2);
    rect(55, 34 + bob, 46, 14, (x, y) => y > 44 + bob ? 1 : (x % 10 === 0 ? 1 : 2));
    // Hair & smiling chef face
    ell(78, 65 + bob, 24, 20, 1);
    ell(78, 69 + bob, 20, 16, 2);
    rect(60, 52 + bob, 36, 6, 1);
    for (const side of [-1, 1]) {
      const ex = 78 + side * 9;
      rect(ex - 2, 66 + bob, 4, 6, 1); dot(ex - 1, 67 + bob, 2);
      for (let dx = -3; dx <= 3; dx += 2) dot(ex + side * 4 + dx, 73 + bob, 1);
    }
    for (let dx = -5; dx <= 5; dx++) dot(78 + dx, 76 + bob + (Math.abs(dx) < 3 ? 2 : 0), 1);
    // Striped apron torso
    rect(48, 86 + bob, 60, 32, (x, y) => x >= 58 && x <= 98 ? (Math.floor((x - 58) / 8) & 1 ? 1 : 2) : (bay(x, y) < 0.85 ? 2 : 1));
    rect(58, 86 + bob, 40, 4, 1);

    // Round dark cast-iron griddle atop wooden cart counter
    rect(26, 120, 104, 15, (x, y) => (y === 120 || y === 126 || y === 134) ? 1 : (bay(x, y) < 0.45 ? 2 : 1));
    ell(78, 117, 47, 14, 1);
    ell(78, 115, 42, 11, (x, y, u, v) => bay(x, y) < 0.72 - Math.abs(u) * 0.25 ? 2 : 1);
    // Wooden spreader rotating in a smooth circle over crepe batter!
    const hx = 78 + Math.cos(a) * 20, hy = 114 + Math.sin(a) * 5;
    const wx = 100 + Math.cos(a) * 8, wy = 99 + Math.sin(a) * 4;
    seg(hx - Math.sin(a) * 10, hy + Math.cos(a) * 2.5, hx + Math.sin(a) * 10, hy - Math.cos(a) * 2.5, 2.5, 1);
    seg(hx, hy, wx, wy, 2.2, 2);
    ell(wx, wy, 6.5, 5.5, 2);
    outline(3);
    // Sweet steam wisps rising off griddle
    for (let s = 0; s < 2; s++) {
      const bx = 58 + s * 40;
      for (let k = 0; k < 22; k++) {
        if ((k - Math.floor(f / 2) + s * 8 + 48) % 14 >= 8) continue;
        const sx = bx + Math.sin(k * 0.35 - a * 2 + s) * 3;
        dot(sx, 103 - k, 1); dot(sx + 1, 103 - k, 2); dot(sx + 2, 103 - k, 2); dot(sx + 3, 103 - k, 1);
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return street_crepe_baker_mono;
},
function(){
const notification_bell_badge_mono = (() => {
  // 通知ベルと赤バッジ（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(buf, w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && buf[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) buf[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const ang = f < 28 ? Math.sin(f / 28 * Math.PI * 6) * Math.pow(1 - f / 28, 1.3) * 0.22 : 0;
    const clap = f < 28 ? Math.sin(f / 28 * Math.PI * 6 - 0.5) * Math.pow(1 - f / 28, 1.2) * 10 : 0;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const rot = (u, v) => [74 + u * ca - v * sa, 40 + u * sa + v * ca];

    ell(...rot(0, -6), 10, 10, (x, y, u, v) => u * u + v * v < 0.25 ? 0 : 2);
    ell(...rot(clap, 78), 12, 11, (x, y, u, v) => bay(x, y) < 0.55 - 0.45 * u - 0.35 * v ? 2 : 1);
    for (let v = 0; v <= 72; v += 0.8) {
      const hw = v < 24 ? 30 * Math.sqrt(Math.max(0.05, 1 - ((24 - v) / 24) ** 2)) : v < 54 ? 30 + (v - 24) * 0.22 : 36.6 + Math.pow((v - 54) / 18, 1.55) * 12;
      for (let u = -hw; u <= hw; u += 0.8) {
        const n = u / Math.max(1, hw);
        const p = rot(u, v);
        let light = 0.65 - 0.5 * n;
        if (n > -0.62 && n < -0.3 && v > 8 && v < 62) light = 0.98;
        if (v > 66) light -= 0.4;
        dot(p[0], p[1], bay(Math.round(p[0]), Math.round(p[1])) < light ? 2 : 1);
      }
    }
    outline(g, 3);
    // Sound ripple arcs during ring
    if (f < 22 && f % 6 < 4) {
      for (const side of [-1, 1]) {
        for (let k = -12; k <= 12; k++) {
          const x = (side < 0 ? 28 : 120) + side * Math.round(Math.cos(k * 0.1) * 5 - 5);
          dot(x, 66 + k, 1); dot(x + side, 66 + k, 1);
        }
      }
    }
    // Bouncy bold black exclamation badge at top-right with white halo!
    const badge = new Uint8Array(S * S);
    const prev = g; g = badge;
    const pop = f < 24 ? Math.sin(f * Math.PI / 6) * Math.exp(-f / 14) : 0;
    const bx = 110, by = 46 - Math.round(Math.abs(pop) * 4), br = 22 + pop * 3;
    ell(bx, by, br + 3, br + 3, 2);
    ell(bx, by, br - 1, br - 1, 1);
    for (let j = -10; j <= 1; j++) for (let i = -3; i <= 2; i++) dot(bx + i, by + j, 2);
    ell(bx - 0.5, by + 7, 3.5, 3.5, 2);
    g = prev;
    outline(badge, 2);
    for (let i = 0; i < S * S; i++) if (badge[i]) g[i] = badge[i];
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return notification_bell_badge_mono;
},
function(){
const puffin_holding_fish_mono = (() => {
  // 小魚をくわえたツノメドリ（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const poly = (pts, fn) => {
    let y0 = 999, y1 = -999;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const flap = Math.sin(a * 4) * 7;
    const bob = Math.round(Math.sin(a * 2) * 2);

    // Webbed feet
    for (const fx of [62, 88]) poly([[fx - 5, 122], [fx + 6, 122], [fx + 14, 134], [fx - 7, 134]], (x, y) => bay(x, y) < 0.62 ? 2 : 1);
    // Tail feathers
    poly([[32, 98 + bob], [58, 88 + bob], [58, 110 + bob], [38, 112 + bob]], 1);
    // Upright black-backed white-bellied puffin body
    ell(74, 92 + bob, 33, 35, (x, y, u, v) => (u < -0.18 || v < -0.68) ? (((x - y) % 7 === 0) ? 2 : 1) : (u > 0.45 && v > 0.25 ? (bay(x, y) < 0.72 ? 2 : 1) : 2));
    // Flapping wing with engraved feather lines
    poly([[46, 76 + bob], [66, 74 + bob], [62 - flap * 0.6, 110 + bob - flap], [32 - flap * 0.7, 102 + bob - flap * 1.2]], (x, y) => ((x + y) % 6 === 0) ? 2 : 1);
    // Head + crisp white cheek mask
    ell(76, 51 + bob, 27, 25, (x, y, u, v) => (v < -0.18 || u < -0.35) ? 1 : 2);
    ell(84, 54 + bob, 17, 16, 2);
    ell(81, 49 + bob, 6, 6, 1); dot(79, 47 + bob, 2); dot(80, 47 + bob, 2);
    // Striped iconic puffin parrot beak
    poly([[97, 43 + bob], [128, 51 + bob], [126, 62 + bob], [97, 65 + bob]], (x, y) => Math.floor((x - 97) / 8) & 1 ? 2 : (bay(x, y) < 0.55 ? 2 : 1));
    // Gleaming silver fish held crosswise with wiggling tail
    const wg = Math.sin(a * 6) * 3;
    poly([[102, 64 + bob], [124, 57 + bob], [134, 66 + bob], [118, 72 + bob]], (x, y) => y < 63 + bob ? 2 : (bay(x, y) < 0.6 ? 2 : 1));
    poly([[102, 64 + bob], [92, 57 + bob + wg], [93, 71 + bob + wg]], 1);
    dot(127, 64 + bob, 1); dot(128, 64 + bob, 1);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return puffin_holding_fish_mono;
},
function(){
const crispy_shrimp_tempura_mono = (() => {
  // 大海老の天ぷら（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  const poly = (pts, fn) => {
    let y0 = 999, y1 = -999;
    for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] <= y && b[1] > y) || (b[1] <= y && a[1] > y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
      }
      xs.sort((m, n) => m - n);
      for (let k = 0; k + 1 < xs.length; k += 2) for (let x = Math.ceil(xs[k]); x <= Math.floor(xs[k + 1]); x++) dot(x, y, typeof fn === "function" ? fn(x, y) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  const base = new Uint8Array(S * S);
  const prev = g;
  // Dark hatched fanned shrimp tail curving up-right
  poly([[95, 68], [130, 38], [138, 60], [110, 78]], (x, y) => ((x - y) % 5 === 0) ? 2 : 1);
  poly([[97, 74], [128, 78], [120, 94], [97, 84]], (x, y) => bay(x, y) < 0.35 ? 2 : 1);
  // Crisp textured tempura batter lobes ("hana-koromo")
  for (const [cx, cy, r] of [[34, 114, 19], [46, 110, 21], [60, 100, 22], [74, 90, 21], [88, 80, 19], [99, 72, 14]]) {
    ell(cx, cy, r, r * 0.88, (x, y, u, v) => {
      const light = 0.66 - 0.36 * u - 0.44 * v + (hash(x >> 1, y >> 1) - 0.5) * 0.42;
      return bay(x, y) < light ? 2 : 1;
    });
  }
  for (const [fx, fy, fr] of [[32, 98, 8], [44, 90, 9], [56, 84, 9], [68, 74, 8], [80, 66, 7], [42, 126, 7], [60, 116, 8], [76, 106, 7]]) {
    ell(fx, fy, fr, fr * 0.72, (x, y, u, v) => bay(x, y) < 0.76 - 0.45 * v ? 2 : 1);
  }
  outline(3);
  base.set(prev);

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    const dy = Math.round(Math.sin(f * Math.PI * 4 / N) * 2);
    g.fill(0);
    for (let y = 3; y < S - 3; y++) {
      const sy = y - dy;
      if (sy < 0 || sy >= S) continue;
      for (let x = 0; x < S; x++) g[y * S + x] = base[sy * S + x];
    }
    // Engraved steam puffs curling up above crispy shrimp
    for (let s = 0; s < 3; s++) {
      const bx = 42 + s * 25, by = 74 - s * 10;
      for (let k = 0; k < 30; k++) {
        if ((k - Math.floor(f / 1.5) + s * 9 + 96) % 20 >= 12) continue;
        const sx = bx + Math.sin(k * 0.28 - f * Math.PI / 12 + s) * 3.5;
        ell(sx, by - k, 3.2, 2.2, 1);
        ell(sx, by - k, 1.8, 1.2, 2);
      }
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return crispy_shrimp_tempura_mono;
},
function(){
const yawning_sleepy_mouth_mono = (() => {
  // 眠たいあくびの口元（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(buf, w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (buf[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && buf[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) buf[i] = 1;
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const a = f * Math.PI * 2 / N;
    const yawn = Math.pow(0.5 - 0.5 * Math.cos(a), 0.75);
    const rx = 54 - yawn * 6, ry = 42 + yawn * 10;
    const cy = 82;
    ell(78, cy, rx, ry, (x, y, u, v) => bay(x, y) < (0.94 - Math.max(0, u * u + v * v - 0.5) * 0.7) ? 2 : 1);
    // Cheek engraving hatch strokes
    for (const side of [-1, 1]) {
      for (let i = -3; i <= 3; i++) {
        for (let k = 0; k < 10; k++) dot(78 + side * 34 + i * 3 + k * 0.3, cy - 16 + k, (k & 1) ? 1 : 2);
      }
    }
    // Wide open yawning mouth cavity + tongue + upper teeth edge
    const mRx = 22 + yawn * 7, mRy = 10 + yawn * 20;
    ell(78, cy + 6, mRx + 5, mRy + 5, (x, y, u, v) => Math.hypot(u, v) > 0.85 ? 1 : (bay(x, y) < 0.65 ? 2 : 1));
    ell(78, cy + 6, mRx, mRy, 1);
    if (yawn > 0.18) ell(78, cy + 6 - mRy + 5, mRx * 0.6, 4, 2);
    ell(78, cy + 6 + mRy * 0.56, mRx * 0.7, mRy * 0.42 + 2, (x, y, u, v) => bay(x, y) < 0.62 - v * 0.3 ? 2 : 1);
    outline(g, 3);
    // Floating woodcut sleepy bubble!
    const t = f / N;
    const br = t < 0.75 ? 5 + Math.sin(t / 0.75 * Math.PI * 0.5) * 14 : 19 * (1 - (t - 0.75) / 0.25);
    if (br > 3) {
      const bb = new Uint8Array(S * S); const prev = g; g = bb;
      const bx = 106 + t * 10, by = 64 - t * 30;
      ell(bx, by, br, br, (x, y, u, v) => Math.hypot(u, v) > 0.82 ? 1 : (u + v < -0.3 ? 2 : (bay(x, y) < 0.82 ? 2 : 1)));
      ell(bx - br * 0.35, by - br * 0.35, br * 0.24, br * 0.18, 2);
      g = prev;
      outline(bb, 2);
      for (let i = 0; i < S * S; i++) if (bb[i]) g[i] = bb[i];
    }
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return yawning_sleepy_mouth_mono;
},
function(){
const wooden_tongue_depressor_mono = (() => {
  // 木製舌圧子ガラス瓶（1-bit 版画）　12fps・48コマ
  const S = 156, N = 48, INK = 0xff1a1010, PAP = 0xfffbffff;
  const BM = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const cv = document.createElement("canvas"); cv.width = cv.height = S;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const g = new Uint8Array(S * S);
  const bay = (x, y) => (BM[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x > 2 && y > 2 && x < S - 3 && y < S - 3) g[y * S + x] = c; };
  const rect = (x, y, w, h, fn) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dot(i, j, typeof fn === "function" ? fn(i, j) : fn); };
  const ell = (cx, cy, rx, ry, fn) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      if (u * u + v * v <= 1) dot(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
    }
  };
  function outline(w) {
    const add = [];
    for (let y = 3; y < S - 3; y++) for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (g[i]) continue;
      let hit = false;
      for (let dy = -w; dy <= w && !hit; dy++) for (let dx = -w; dx <= w; dx++) {
        if (dx * dx + dy * dy <= w * w + 0.5 && g[(y + dy) * S + (x + dx)]) { hit = true; break; }
      }
      if (hit) add.push(i);
    }
    for (const i of add) g[i] = 1;
  }
  function stick(cx, botY, ang, len, wid) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let v = 0; v <= len; v += 0.8) {
      const cap = v > len - wid ? Math.sqrt(Math.max(0, 1 - ((v - (len - wid)) / wid) ** 2)) : 1;
      const hw = wid * cap;
      for (let u = -hw; u <= hw; u += 0.8) {
        const x = cx + u * ca + v * sa, y = botY + u * sa - v * ca;
        const edge = Math.abs(u) > hw - 1.5;
        const grain = Math.abs(u) < 1.2 || ((Math.floor(u + 40) % 5 === 0) && bay(Math.round(x), Math.round(y)) > 0.45);
        dot(x, y, edge ? 1 : grain ? 1 : 2);
      }
    }
  }
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g.fill(0);
    const sw = Math.sin(f * Math.PI * 2 / N) * 0.04;
    // Glass cylinder interior backdrop
    rect(44, 48, 68, 78, (x, y) => bay(x, y) < 0.9 ? 2 : 1);
    ell(78, 126, 34, 9, (x, y, u, v) => v > 0.35 ? 1 : 2);
    // Fanned birch wooden tongue depressors pointing UP
    stick(62, 123, -0.2 + sw, 74, 7.2);
    stick(94, 123, 0.18 + sw, 76, 7.2);
    stick(71, 124, -0.09 + sw, 78, 7.4);
    stick(86, 124, 0.09 + sw, 77, 7.4);
    stick(78, 125, 0.0 + sw, 80, 7.5);
    // Medical glass jar vertical reflections & medical cross label
    rect(49, 54, 5, 64, 2); rect(44, 48, 3, 78, 1); rect(109, 48, 3, 78, 1);
    rect(50, 94, 56, 22, 1); rect(52, 96, 52, 18, 2);
    rect(58, 102, 12, 5, 1); rect(62, 99, 5, 12, 1);
    rect(75, 102, 22, 3, 1); rect(75, 107, 16, 2, 1);
    // Steel lid with knob
    rect(39, 39, 78, 12, (x, y) => x < 58 ? 2 : (bay(x, y) < 0.45 ? 2 : 1));
    ell(78, 35, 38, 8, (x, y, u, v) => v < 0 ? 2 : 1);
    ell(78, 26, 11, 8, (x, y, u, v) => u + v < -0.1 ? 2 : 1);
    outline(3);
    for (let i = 0; i < S * S; i++) out[i] = g[i] === 2 ? PAP : g[i] === 1 ? INK : 0;
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return wooden_tongue_depressor_mono;
}
]);
