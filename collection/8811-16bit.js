window.pixelBatch("8811-16bit",[
function(){
const food_shrimp_gratin_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function hsh(x, y) {
    const s = Math.sin(x * 97.3 + y * 223.9) * 35129.7;
    return s - Math.floor(s);
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const dishRamp = ["#8f9db0", "#bac7d6", "#dee6ef", "#f4f7fb", "#ffffff"];
  const cheeseRamp = ["#59250e", "#8f4216", "#c96c20", "#eda334", "#ffd56b", "#fff5b8"];
  const shrimpRamp = ["#871e1a", "#c93d2b", "#f06848", "#ffa98c", "#ffdfd0"];
  const macRamp = ["#bfa578", "#e3cfa3", "#f7ebc8"];

  const base = buf();
  ell(base, 34, 57, 23, 3.6, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Ear loop handles protruding from left & right sides of baking dish
  const ears = buf();
  ell(ears, 11.5, 40, 4.2, 3.2, (x, y, u, v) => (u * u + v * v < 0.35 ? null : v < 0 ? "#f4f7fb" : "#bac7d6"));
  ell(ears, 56.5, 40, 4.2, 3.2, (x, y, u, v) => (u * u + v * v < 0.35 ? null : v < 0 ? "#dee6ef" : "#8f9db0"));
  stamp(base, ears, K);

  // Fluted oval white porcelain gratin dish
  const dish = buf();
  for (let y = 37; y <= 54; y++) {
    const t = (y - 37) / 17;
    const hw = 22.0 - t * 3.0;
    for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
      const nx = (x - 34) / hw;
      // Classic fluted vertical porcelain ridges
      const flute = Math.sin(x * 1.15) * 0.14;
      const lum = 0.58 - 0.28 * nx - 0.18 * t + flute;
      px(dish, x, y, dishRamp[Math.max(0, Math.min(4, Math.floor(lum * 5)))]);
    }
  }
  // Curved dish base rounded bottom
  ell(dish, 34, 52, 18.8, 4.0, (x, y, u) => dishRamp[Math.max(0, Math.min(3, Math.floor((0.45 - 0.25 * u) * 4)))]);
  // Top rim with subtle oven-browned crust flecks
  ell(dish, 34, 38, 22.4, 10.6, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.8) {
      if (hsh(x, y) > 0.84) return "#995729";
      return v < -0.1 ? "#ffffff" : "#d0dbe6";
    }
    // Blistered golden broiled cheese crust
    const bub = Math.sin(x * 0.72) * Math.cos(y * 0.82) * 0.22;
    const toast = (hsh(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.34;
    let lum = 0.62 - 0.22 * u - 0.22 * v + bub + toast;
    if (d > 0.64) lum -= 0.26; // crispy browned edge ring
    return cheeseRamp[Math.max(0, Math.min(5, Math.floor(lum * 6)))];
  });
  stamp(base, dish, K);

  // Peeking macaroni tubes and plump coral-red curled shrimp
  const top = buf();
  for (const [mx, my, ang] of [[21, 39, -0.5], [44, 41, 0.4], [33, 44, -0.15]]) {
    ell(top, mx, my, 4.2, 2.2, (x, y, u, v) => {
      if (Math.abs(v) < 0.22 && Math.abs(u) < 0.4) return "#8f4216";
      return macRamp[Math.max(0, Math.min(2, Math.floor((0.7 - 0.35 * v - 0.2 * u) * 3)))];
    }, ang);
  }
  function shrimp(cx, cy, ang) {
    ell(top, cx, cy, 6.2, 3.8, (x, y, u, v) => {
      if (u > -0.25 && u < 0.45 && v > 0.28) return null; // curl hollow
      const stripe = Math.sin((u + 0.2) * 8) > 0.45;
      let lum = 0.58 - 0.28 * u - 0.32 * v;
      if (stripe) lum += 0.28; // pale white-coral shrimp band
      return shrimpRamp[Math.max(0, Math.min(4, Math.floor(lum * 5)))];
    }, ang);
    // Cute fanned tail tip
    px(top, cx + (ang < 0 ? 5 : -5), cy + 1, "#c93d2b");
    px(top, cx + (ang < 0 ? 6 : -6), cy, "#871e1a");
  }
  shrimp(27, 34, -0.35);
  shrimp(40, 35, 0.35);

  // Fresh green parsley sprig in center
  for (const [gx, gy] of [[33, 38], [34, 38], [35, 37], [34, 37], [32, 37], [33, 36]]) {
    px(top, gx, gy, gy === 36 ? "#82d463" : gy === 37 ? "#4a9c3e" : "#245928");
  }
  stamp(base, top, "#3d1614");

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const bubEdge = u32("#8f4216"), bubMid = u32("#ffe48c"), bubHi = u32("#ffffff");
  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");

  function bubble(target, x, y, phase) {
    // 0: hidden/flat, 1: small, 2: swollen glossy, 3: popping ring
    if (phase === 0) return;
    if (phase === 1) {
      target[y * S + x] = bubMid;
      target[y * S + x + 1] = bubEdge;
    } else if (phase === 2) {
      for (const [dx, dy] of [[-1, 0], [0, -1], [1, -1], [2, 0], [1, 1], [0, 1]]) {
        target[(y + dy) * S + (x + dx)] = bubEdge;
      }
      target[y * S + x] = bubHi;
      target[y * S + x + 1] = bubMid;
    } else {
      target[(y - 1) * S + x - 1] = bubMid;
      target[(y - 1) * S + x + 1] = bubMid;
      target[(y + 1) * S + x] = bubEdge;
    }
  }

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.45 - f * Math.PI / 24 + ph) * 2.1);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  const seq = [0, 0, 1, 2, 2, 3, 0, 0, 0, 0, 0, 0, 1, 2, 1, 0];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Simmering bubbling cheese blisters across the broiled surface
    bubble(out, 21, 33, seq[f % 16]);
    bubble(out, 36, 30, seq[(f + 6) % 16]);
    bubble(out, 47, 37, seq[(f + 11) % 16]);
    bubble(out, 26, 43, seq[(f + 3) % 16]);

    // Piping hot rising oven steam
    steam(out, 20, 25, 14, f, 0);
    steam(out, 34, 23, 15, f, 2);
    steam(out, 47, 25, 14, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_shrimp_gratin_16bit;
},
function(){
const food_beef_stew_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const potRamp = ["#3b111b", "#661d2b", "#992e3b", "#c94c52", "#eb8482"];
  const stewRamp = ["#210e0b", "#381812", "#57261a", "#7d3a24", "#a35334"];
  const beefRamp = ["#260f0c", "#421b14", "#692e20", "#8f4630"];
  const brocRamp = ["#184222", "#2d6e35", "#52a84a", "#8fd46e"];
  const carRamp = ["#a33814", "#d95d1e", "#f78e38", "#ffc270"];

  const base = buf();
  ell(base, 34, 58, 22, 3.6, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Cast-iron cocotte side ear handles
  const handles = buf();
  ell(handles, 12.5, 39, 4.2, 2.6, (x, y, u, v) => (v < 0 ? "#c94c52" : "#661d2b"));
  ell(handles, 55.5, 39, 4.2, 2.6, (x, y, u, v) => (v < 0 ? "#992e3b" : "#3b111b"));
  stamp(base, handles, K);

  // Sturdy burgundy enameled casserole pot body
  const pot = buf();
  for (let y = 33; y <= 55; y++) {
    const t = (y - 33) / 22;
    const hw = 21.0 - Math.pow(t, 2.4) * 3.0;
    for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
      const nx = (x - 34) / hw;
      let lum = 0.52 - 0.34 * nx - 0.14 * t;
      // Sleek curved enamel sheen on left side
      if (nx > -0.68 && nx < -0.44 && t > 0.15 && t < 0.78) lum += 0.38;
      // Raised rim molding line
      if (y === 39) lum += 0.2;
      if (y === 40) lum -= 0.18;
      px(pot, x, y, potRamp[Math.max(0, Math.min(4, Math.floor(lum * 5)))]);
    }
  }
  ell(pot, 34, 54, 17.8, 3.2, (x, y, u) => potRamp[Math.max(0, Math.min(3, Math.floor((0.4 - 0.25 * u) * 4)))]);
  // Thick metallic enameled top rim & velvety dark demi-glace surface
  ell(pot, 34, 33, 21.2, 10.0, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.84) return v < 0 ? "#ebdfd3" : "#b8a89a";
    if (d > 0.75) return "#210e0b";
    const l = 0.52 - 0.22 * d - 0.16 * u - 0.14 * v;
    return stewRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
  });
  stamp(base, pot, K);

  // Hearty chunks floating in the velvety demi-glace
  const chunks = buf();
  // Large braised beef cube 1 & 2
  ell(chunks, 27, 32, 6.2, 4.4, (x, y, u, v) => {
    const fiber = Math.sin(x * 0.9 - y * 0.5) * 0.12;
    return beefRamp[Math.max(0, Math.min(3, Math.floor((0.55 - 0.3 * u - 0.3 * v + fiber) * 4)))];
  }, -0.2);
  ell(chunks, 42, 34, 5.4, 3.8, (x, y, u, v) => beefRamp[Math.max(0, Math.min(3, Math.floor((0.52 - 0.3 * u - 0.3 * v) * 4)))], 0.25);

  // Glazed rounded orange carrot chunks
  ell(chunks, 35, 29, 3.6, 2.8, (x, y, u, v) => carRamp[Math.max(0, Math.min(3, Math.floor((0.68 - 0.3 * u - 0.3 * v) * 4)))]);
  ell(chunks, 22, 36, 3.4, 2.6, (x, y, u, v) => carRamp[Math.max(0, Math.min(3, Math.floor((0.65 - 0.28 * u - 0.32 * v) * 4)))]);

  // Tender golden potato chunk peek
  ell(chunks, 34, 37, 4.0, 2.7, (x, y, u, v) => (v < 0 ? "#edd08c" : "#ba904c"));

  // Vivid green broccoli floret tucked right-back
  for (const [bx, by, br] of [[44, 29, 2.8], [47, 30, 2.4], [42, 31, 2.2], [45, 27, 2.1]]) {
    ell(chunks, bx, by, br, br * 0.85, (x, y, u, v) => brocRamp[Math.max(0, Math.min(3, Math.floor((0.6 - 0.25 * u - 0.35 * v) * 4)))]);
  }
  stamp(base, chunks, "#1c0a09");

  // Elegant heavy-cream swirl ribbon gracefully floating on the surface
  const creamCoords = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const ang = t * Math.PI * 2.1 - 0.6;
    const rad = 2.0 + t * 9.5;
    const cx = Math.round(32 + Math.cos(ang) * rad * 1.15);
    const cy = Math.round(33 + Math.sin(ang) * rad * 0.45);
    if (cx > 17 && cx < 49 && cy > 25 && cy < 40) {
      px(base, cx, cy, "#ffffff");
      creamCoords.push([cx, cy]);
      if (i > 6 && i < 30) px(base, cx, cy + 1, "#dfd6cb");
    }
  }

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const brRim = u32("#c9724e"), brHi = u32("#ffe3b8");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.44 - f * Math.PI / 24 + ph) * 2.2);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 2 === 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  function simmer(target, x, y, st) {
    if (st === 0) return;
    if (st === 1) {
      target[y * S + x] = brRim;
    } else if (st === 2) {
      target[y * S + x] = brHi;
      target[y * S + x + 1] = brRim;
      target[(y + 1) * S + x] = brRim;
    } else {
      target[(y - 1) * S + x - 1] = brRim;
      target[(y - 1) * S + x + 1] = brRim;
      target[(y + 1) * S + x] = brRim;
    }
  }

  const seq = [0, 0, 1, 2, 2, 1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Gentle cream highlight traveling along swirl + slow simmering bubbles
    const hiIdx = Math.floor((f / 48) * creamCoords.length);
    for (let k = 0; k < 4; k++) {
      const p = creamCoords[(hiIdx + k) % creamCoords.length];
      if (p) out[p[1] * S + p[0]] = brHi;
    }
    simmer(out, 20, 31, seq[f % 16]);
    simmer(out, 39, 39, seq[(f + 8) % 16]);
    simmer(out, 28, 38, seq[(f + 12) % 16]);

    // Cozy swirling steam wisps
    steam(out, 22, 24, 15, f, 0);
    steam(out, 34, 21, 16, f, 2);
    steam(out, 46, 23, 14, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_beef_stew_16bit;
},
function(){
const food_minestrone_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function seg(b, x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      ell(b, x, y, w || 1, w || 1, c);
    }
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const bowlRamp = ["#8f9db0", "#bac7d6", "#dee6ef", "#f5f8fc", "#ffffff"];
  const soupRamp = ["#6e1616", "#a8241c", "#d94028", "#f2683e", "#ff9666"];
  const woodRamp = ["#59341d", "#875230", "#bd7e4c", "#e3ab74"];

  const base = buf();
  ell(base, 34, 58, 17, 3.0, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Charming wooden soup spoon leaning behind bowl right edge
  const spoon = buf();
  seg(spoon, 42, 32, 57, 13, woodRamp[1], 2.0);
  seg(spoon, 42, 31, 56, 12, woodRamp[2], 1.1);
  ell(spoon, 57, 13, 2.2, 2.0, woodRamp[3]);
  stamp(base, spoon, "#2e1a12");

  // Footed ceramic white soup bowl with cheerful terracotta stripe
  const bowl = buf();
  ell(bowl, 33, 55, 11.5, 3.0, (x, y, u) => bowlRamp[Math.max(0, Math.min(3, Math.floor((0.5 - 0.3 * u) * 4)))]);
  for (let y = 30; y <= 55; y++) {
    const t = (y - 30) / 25;
    const hw = 24.0 * Math.sqrt(Math.max(0.24, 1 - Math.pow(t, 2.0) * 0.78));
    for (let x = Math.round(33 - hw); x <= Math.round(33 + hw); x++) {
      const nx = (x - 33) / hw;
      if (y === 41 || y === 42) { px(bowl, x, y, nx > 0.35 ? "#993c28" : "#d96545"); continue; }
      const lum = 0.58 - 0.34 * nx - 0.12 * t;
      px(bowl, x, y, bowlRamp[Math.max(0, Math.min(4, Math.floor(lum * 5)))]);
    }
  }
  // Vibrant glossy tomato soup ellipse
  ell(bowl, 33, 31, 24.0, 9.8, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.84) return v < 0 ? "#ffffff" : "#d0dbe6";
    if (d > 0.74) return "#80201a";
    const l = 0.58 - 0.25 * d - 0.15 * u - 0.18 * v;
    return soupRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
  });
  stamp(base, bowl, K);

  // Outer silhouette plum outline before drawing bobbing veggie toppings
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  // Colorful bobbing veggie & bean helpers
  const cOut = u32("#3b1214");
  function drawBean(target, x, y) {
    for (const [dx, dy, c] of [
      [-1, 0, "#ebe2cf"], [0, -1, "#fffaf0"], [1, -1, "#fffaf0"],
      [2, 0, "#cfc2ab"], [1, 1, "#cfc2ab"], [0, 1, "#ebe2cf"], [0, 0, "#fffaf0"], [1, 0, "#ebe2cf"]
    ]) target[(y + dy) * S + (x + dx)] = u32(c);
  }
  function drawCarrot(target, x, y) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      target[(y + dy) * S + (x + dx)] = u32(dy === -1 ? "#ffae61" : dx === 1 ? "#b54218" : "#ed7528");
    }
  }
  function drawZucc(target, x, y) {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      target[(y + dy) * S + (x + dx)] = u32(dy === -1 ? "#9ee070" : dx === 1 ? "#245928" : "#4da642");
    }
  }
  function drawPasta(target, x, y) {
    for (const [dx, dy, c] of [[-2, 0, "#f2cf7c"], [-1, -1, "#fff0bd"], [0, -1, "#fff0bd"], [1, 0, "#f2cf7c"], [0, 1, "#c49642"], [-1, 1, "#c49642"]]) {
      target[(y + dy) * S + (x + dx)] = u32(c);
    }
    target[y * S + x] = cOut;
  }
  function drawParsley(target, x, y) {
    target[y * S + x] = u32("#235c28");
    target[y * S + x + 1] = u32("#54b349");
    target[(y - 1) * S + x] = u32("#92e06e");
  }

  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const oilW = u32("#fff2c2"), oilO = u32("#ffab6b");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.44 - f * Math.PI / 24 + ph) * 2.1);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    const b1 = Math.sin(f * Math.PI / 12) > 0.4 ? 1 : 0;
    const b2 = Math.sin(f * Math.PI / 12 + 2.1) > 0.4 ? 1 : 0;
    const b3 = Math.sin(f * Math.PI / 12 + 4.2) > 0.4 ? 1 : 0;

    drawBean(out, 21, 30 + b1);
    drawBean(out, 41, 34 + b2);
    drawBean(out, 28, 35 + b3);
    drawCarrot(out, 29, 26 + b2);
    drawCarrot(out, 46, 30 + b3);
    drawCarrot(out, 19, 34 + b1);
    drawZucc(out, 24, 33 + b3);
    drawZucc(out, 37, 27 + b1);
    drawZucc(out, 44, 33 + b2);
    drawPasta(out, 34, 33 + b2);
    drawPasta(out, 26, 28 + b1);
    drawPasta(out, 40, 29 + b3);
    drawParsley(out, 31, 30 + b1);
    drawParsley(out, 38, 32 + b3);
    drawParsley(out, 33, 25 + b2);

    // Glistening tomato broth oil shimmer dots
    const p = f % 24;
    out[28 * S + 18] = p < 12 ? oilW : oilO;
    out[36 * S + 31] = p >= 8 && p < 20 ? oilW : oilO;
    out[33 * S + 48] = p >= 14 ? oilW : oilO;

    // Warm rising aromatic steam
    steam(out, 20, 23, 14, f, 0);
    steam(out, 32, 20, 15, f, 2);
    steam(out, 43, 22, 13, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_minestrone_16bit;
},
function(){
const food_anpan_sesame_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function hsh(x, y) {
    const s = Math.sin(x * 107.1 + y * 239.3) * 31917.5;
    return s - Math.floor(s);
  }

  const glazeRamp = ["#592610", "#8c4218", "#c26c24", "#e89c3c", "#f9c86b", "#ffe9a8"];
  const skirtRamp = ["#b57c3a", "#dba55c", "#f2cb85", "#fae2aa"];
  const beanDeep = "#33121e", beanMid = "#521d2f";

  // Pre-build ground shadow and subtle bakery crumbs
  const ground = new Uint32Array(S * S);
  const gTmp = buf();
  ell(gTmp, 34, 57, 25, 3.6, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));
  px(gTmp, 14, 58, "#e89c3c"); px(gTmp, 15, 58, "#8c4218");
  px(gTmp, 53, 57, "#f2cb85"); px(gTmp, 54, 58, "#8c4218");
  for (let i = 0; i < S * S; i++) ground[i] = u32(gTmp[i]);

  const K32 = u32(K);
  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const glW = u32("#ffffff"), glY = u32("#fff2b0");

  // Render pillowy plump sesame anpan with soft vertical breathing bounce
  function renderBun(target, squish) {
    const b = buf();
    const rx = 25.0 + squish * 0.9;
    const ry = 17.5 - squish * 0.7;
    const cy = 39 + squish * 0.6;

    // Lower pale baked golden skirt ring
    ell(b, 34, cy + 5.2, rx * 0.98, ry * 0.68, (x, y, u, v) => {
      const l = 0.64 - 0.34 * u - 0.25 * v;
      return skirtRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
    });
    // Main glossy domed chestnut-golden baked top
    ell(b, 34, cy - 0.8, rx, ry, (x, y, u, v) => {
      if (v > 0.62) return null; // leave golden baked waist ring visible
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const grain = (hsh(x, y) - 0.5) * 0.08;
      let lum = 0.2 + 0.82 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z) + grain;
      // Soft curved glaze sheen arc upper-left
      if (u > -0.68 && u < -0.25 && v > -0.68 && v < -0.25 && Math.abs(Math.hypot(u, v) - 0.6) < 0.14) {
        lum += 0.26;
      }
      // Classic pressed dimple shadow ring in center-top
      const du = (x - 34) / 7.5, dv = (y - (cy - 6.5)) / 4.2;
      const dd = du * du + dv * dv;
      if (dd < 1.0) lum -= (1 - dd) * 0.52;
      if (dd < 0.42) return v < -0.42 ? beanMid : beanDeep;
      return glazeRamp[Math.max(0, Math.min(5, Math.floor(lum * 6)))];
    });

    // Crisp glossy bakery glaze highlight spot
    px(b, 20, cy - 8, "#fff5d6"); px(b, 21, cy - 9, "#ffffff");
    px(b, 22, cy - 9, "#fff5d6"); px(b, 20, cy - 7, "#ffe9a8");

    // Scattered nutty black sesame seeds nestled inside the pressed dimple
    const seeds = [
      [31, -8], [34, -9], [37, -8], [32, -6], [35, -6], [38, -6],
      [30, -5], [33, -4], [36, -5], [34, -7], [37, -4], [31, -4]
    ];
    for (const [ox, oy] of seeds) {
      const sx = 34 + (ox - 34), sy = Math.round(cy + oy);
      px(b, sx, sy, "#17111e");
      px(b, sx + 1, sy, "#3d3347");
      px(b, sx, sy - 1, "#261d2e");
    }
    px(b, 33, Math.round(cy - 8), "#80738a");
    px(b, 36, Math.round(cy - 6), "#80738a");

    // Stamp outline + pixels onto target
    for (let y = 16; y <= 60; y++) {
      for (let x = 5; x <= 63; x++) {
        const i = y * S + x;
        if (b[i]) continue;
        if (b[i - 1] || b[i + 1] || b[i - S] || b[i + S]) target[i] = K32;
      }
    }
    for (let i = 0; i < S * S; i++) if (b[i]) target[i] = u32(b[i]);
  }

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.44 - f * Math.PI / 24 + ph) * 2.1);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  function star(target, x, y, r) {
    if (r < 0) return;
    target[y * S + x] = glW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? glY : glW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  // Pre-bake 3 quantized puff states (squish -1, 0, +1) for blazing fast 60fps
  const stateBufs = [-1, 0, 1].map((sq) => {
    const u = new Uint32Array(ground);
    renderBun(u, sq);
    return u;
  });

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const wave = Math.sin(f * Math.PI / 12);
    const stateIdx = wave > 0.55 ? 2 : wave < -0.55 ? 0 : 1;
    out.set(stateBufs[stateIdx]);

    const tA = (f - 6 + 48) % 48;
    if (tA < 8) star(out, 21, 29, [0, 1, 2, 3, 2, 1, 0, 0][tA]);
    const tB = (f - 30 + 48) % 48;
    if (tB < 7) star(out, 46, 33, [0, 1, 2, 2, 1, 0, 0][tB]);

    steam(out, 23, 20, 13, f, 0);
    steam(out, 34, 17, 12, f, 2);
    steam(out, 46, 21, 13, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_anpan_sesame_16bit;
},
function(){
const food_salt_butter_roll_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn, ang) {
    const ca = Math.cos(ang || 0), sa = Math.sin(ang || 0), R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const crustRamp = ["#663314", "#9e561e", "#cf8230", "#edb052", "#ffd682", "#fff2bd"];
  const innerDough = ["#c48f48", "#e8be72", "#fae0a2"];
  const butterGlow = ["#d4921e", "#f7c43e", "#fff09e"];

  const base = buf();
  // Ground shadow with subtle golden melted butter pool tucked right beneath center
  ell(base, 34, 52, 24, 3.6, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));
  ell(base, 34, 49.5, 11.5, 2.2, (x, y, u, v) => (u * u + v * v < 0.45 ? butterGlow[1] : butterGlow[0]));

  // Overlapping crescent rolled dough layers (outer tips -> mid -> plump center)
  function rollBand(cx, cy, rx, ry, ang, isCenter) {
    const b = buf();
    ell(b, cx, cy, rx, ry, (x, y, u, v) => {
      // Exposed flaky pale dough seam near underside crease
      if (v > 0.65 && !isCenter) return innerDough[u < 0 ? 2 : 1];
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      let lum = 0.24 + 0.78 * Math.max(0, -0.35 * u - 0.55 * v + 0.72 * z);
      // Warm buttery sheen near bottom
      if (v > 0.55 && Math.abs(u) < 0.55) return butterGlow[lum > 0.5 ? 1 : 0];
      if (isCenter && v < -0.25 && Math.abs(u) < 0.55) lum += 0.14;
      return crustRamp[Math.max(0, Math.min(5, Math.floor(lum * 6)))];
    }, ang);
    stamp(base, b, "#3d1b0c");
  }

  // Tapered left & right crescent horns curving gently forward
  rollBand(13, 47, 7.2, 5.2, -0.55, false);
  rollBand(55, 47, 7.2, 5.2, 0.55, false);
  rollBand(19, 43, 9.2, 7.6, -0.38, false);
  rollBand(49, 43, 9.2, 7.6, 0.38, false);
  rollBand(26, 39, 10.6, 9.8, -0.18, false);
  rollBand(42, 39, 10.6, 9.8, 0.18, false);
  rollBand(34, 38, 12.2, 11.4, 0, true);

  // Cute tucked rolled dough flap seam on the very top peak
  const flap = buf();
  ell(flap, 34, 31, 6.2, 2.8, (x, y, u, v) => (v < 0 ? "#ffd682" : "#9e561e"), 0.08);
  stamp(base, flap, "#592810");

  // Crisp faceted sparkling rock salt crystals (gan-en) resting on top
  const saltPts = [[24, 34], [29, 31], [35, 34], [40, 32], [45, 36], [31, 38]];
  const salt = buf();
  for (const [sx, sy] of saltPts) {
    px(salt, sx, sy, "#ffffff");
    px(salt, sx + 1, sy, "#dce6f2");
    px(salt, sx, sy + 1, "#c7d6e8");
  }
  stamp(base, salt, "#7a6875");

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const glW = u32("#ffffff"), glIce = u32("#d6f0ff"), glBut = u32("#fff2a6");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.44 - f * Math.PI / 24 + ph) * 2.1);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  function star(target, x, y, r, col) {
    if (r < 0) return;
    target[y * S + x] = glW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? col : glW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Sparkling rock salt crystal twinkles across top ridge
    const tA = (f - 4 + 48) % 48;
    if (tA < 8) star(out, 29, 31, [0, 1, 2, 3, 2, 1, 0, 0][tA], glIce);
    const tB = (f - 20 + 48) % 48;
    if (tB < 8) star(out, 40, 32, [0, 1, 2, 2, 1, 1, 0, 0][tB], glIce);
    const tC = (f - 36 + 48) % 48;
    if (tC < 7) star(out, 31, 38, [0, 1, 2, 2, 1, 0, 0][tC], glBut);

    // Warm buttery sheen pulsing along base puddle
    if ((f % 24) < 12) {
      out[53 * S + 31] = glW;
      out[53 * S + 37] = glBut;
    }

    steam(out, 22, 26, 15, f, 0);
    steam(out, 34, 23, 15, f, 2);
    steam(out, 46, 26, 14, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_salt_butter_roll_16bit;
},
function(){
const drink_iced_matcha_latte_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function seg(b, x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      ell(b, x, y, w || 1, w || 1, c);
    }
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const milkRamp = ["#c2cbd6", "#dde3eb", "#f2f5f9", "#ffffff"];
  const mixRamp = ["#5ea85b", "#8bc979", "#bae09e"];
  const matchaRamp = ["#184220", "#29692f", "#43943f", "#6ec255", "#a6e082"];
  const strawRamp = ["#153d22", "#266e3c", "#4aa85d", "#94e0a0"];
  const glassHi = "#e8f6ff", glassRim = "#9cb4c9";

  const base = buf();
  ell(base, 33, 60, 15, 2.8, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Single crisp green diagonal cafe straw emerging seamlessly through top opening
  const straw = buf();
  for (let t = 0; t <= 22; t++) {
    const sx = 37 + t * 0.46;
    const sy = 25 - t * 0.82;
    for (let w = -2; w <= 2; w++) {
      const col = w === -2 ? strawRamp[3] : w === -1 ? strawRamp[2] : w === 0 ? strawRamp[1] : strawRamp[0];
      px(straw, sx + w, sy, col);
    }
  }
  // Cut oval top opening of straw
  ell(straw, 47, 7, 2.4, 1.3, "#102b18");
  stamp(base, straw, K);

  // Tapered clear plastic iced cafe cup body (with green matcha + creamy white milk layers)
  const cup = buf();
  const topY = 23, botY = 58;
  const layerCoords = [];
  for (let y = topY; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const hw = 16.0 - t * 3.8;
    for (let x = Math.round(33 - hw); x <= Math.round(33 + hw); x++) {
      const nx = (x - 33) / hw;
      if (Math.abs(nx) > 0.9) {
        px(cup, x, y, nx < 0 ? glassHi : glassRim);
        continue;
      }
      // Curved bottom lip of clear plastic cup
      if (y > 55) {
        px(cup, x, y, nx < 0 ? "#cce0eb" : "#8ea7bf");
        continue;
      }
      // Wavy marbled interface between deep matcha top & creamy milk bottom
      const swirl = Math.sin((x - 20) * 0.36) * 2.2 + Math.cos((x - 16) * 0.2) * 1.4;
      const border = 39 + swirl;
      let col;
      if (y < border - 1.5) {
        // Rich deep matcha green upper layer
        let l = 0.56 - 0.3 * nx - (y - topY) * 0.012;
        if (Math.abs(nx + 0.55) < 0.14) l += 0.22; // crisp cup gloss reflection
        col = matchaRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      } else if (y < border + 2.8) {
        // Soft marbled green-milk swirling band
        const m = ((y - (border - 1.5)) / 4.3);
        const l = 0.2 + m * 0.7 - 0.18 * nx;
        col = mixRamp[Math.max(0, Math.min(2, Math.floor(l * 3)))];
        layerCoords.push([x, y]);
      } else {
        // Creamy ivory-white milk bottom layer
        let l = 0.68 - 0.28 * nx - (y - 42) * 0.01;
        if (Math.abs(nx + 0.55) < 0.14) l += 0.25;
        col = milkRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      }
      px(cup, x, y, col);
    }
  }
  // Curved bottom ellipse finish
  ell(cup, 33, 57, 12.2, 2.5, (x, y, u) => (u < -0.1 ? "#dce9f2" : "#96afc7"));
  // Top oval liquid matcha surface + snap-on clear flat cafe cup rim
  ell(cup, 33, 23, 16.5, 5.2, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.84) return v < 0 ? "#ffffff" : "#9fb8cc";
    if (d > 0.74) return "#d8ebf7";
    return matchaRamp[Math.max(1, Math.min(4, Math.floor((0.68 - 0.22 * u - 0.2 * v) * 5)))];
  });
  // Thick curved lip ring around rim
  ell(cup, 33, 25, 16.6, 5.0, (x, y, u, v) => {
    const d = u * u + v * v;
    if (v > 0.25 && d > 0.76 && d < 1.0) return "#e8f6ff";
    return null;
  });
  // Re-draw straw segment emerging through the top opening cleanly
  for (let t = 0; t <= 18; t++) {
    const sx = 37 + t * 0.46, sy = 25 - t * 0.82;
    for (let w = -2; w <= 2; w++) {
      px(cup, sx + w, sy, w === -2 ? strawRamp[3] : w === -1 ? strawRamp[2] : w === 0 ? strawRamp[1] : strawRamp[0]);
    }
  }
  stamp(base, cup, K);

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  // Translucent faceted ice cubes floating & gently bobbing
  const iceDark = u32("#6bb080"), iceMid = u32("#cceee0"), iceHi = u32("#f2fff9"), iceW = u32("#ffffff");
  function drawIceCube(target, cx, cy, size) {
    const x0 = Math.round(cx), y0 = Math.round(cy);
    for (let dy = -size; dy <= size; dy++) {
      for (let dx = -size; dx <= size; dx++) {
        const edge = Math.abs(dx) === size || Math.abs(dy) === size;
        if (edge && Math.abs(dx) + Math.abs(dy) === size * 2) continue;
        const c = edge ? iceDark : (dx + dy < -1 ? iceW : dx + dy < 1 ? iceHi : iceMid);
        target[(y0 + dy) * S + (x0 + dx)] = c;
      }
    }
  }

  const glW = u32("#ffffff"), glG = u32("#c8ffad");
  function star(target, x, y, r) {
    if (r < 0) return;
    target[y * S + x] = glW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? glG : glW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  // Subtle glass reflection streaks on front-left wall
  const streakPts = [];
  for (let y = 29; y <= 52; y++) {
    streakPts.push([Math.round(21 + (y - 29) * 0.14), y]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Bobbing translucent ice cubes
    const bob1 = Math.sin(f * Math.PI / 24) > 0.35 ? -1 : 0;
    const bob2 = Math.sin(f * Math.PI / 24 + 2.2) > 0.35 ? -1 : 0;
    drawIceCube(out, 27, 29 + bob1, 3);
    drawIceCube(out, 37, 32 + bob2, 3);
    drawIceCube(out, 31, 24 + bob2, 2);

    // Shimmer wave across the marbled matcha-milk band
    const sw = (f % 24) * 1.6 - 4;
    for (const [x, y] of layerCoords) {
      const d = Math.abs((x - 18) - sw);
      if (d < 1.3) out[y * S + x] = glG;
    }

    // Crisp plastic cup sheen line
    for (const [sx, sy] of streakPts) {
      if (sy % 5 !== 0) out[sy * S + sx] = glW;
    }

    const tA = (f - 6 + 48) % 48;
    if (tA < 8) star(out, 24, 33, [0, 1, 2, 2, 1, 1, 0, 0][tA]);
    const tB = (f - 28 + 48) % 48;
    if (tB < 7) star(out, 41, 47, [0, 1, 2, 2, 1, 0, 0][tB]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_matcha_latte_16bit;
},
function(){
const drink_hojicha_latte_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function hsh(x, y) {
    const s = Math.sin(x * 83.7 + y * 227.3) * 26519.1;
    return s - Math.floor(s);
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const mugGlaze = ["#a89684", "#ccbba8", "#e8ddd0", "#f7f1e8", "#fffdf9"];
  const clayBase = ["#5c4333", "#85624c", "#ab8367", "#ccaa8c"];
  const teaRamp = ["#4f2b16", "#7d4928", "#ab7044", "#cf9c6d"];
  const foamRamp = ["#d6cabd", "#ebe3d8", "#f7f2eb", "#ffffff"];

  const base = buf();
  ell(base, 31, 58, 19, 3.2, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Chunky rounded stoneware mug handle on right side
  const handle = buf();
  for (let y = 34; y <= 50; y++) {
    for (let x = 44; x <= 57; x++) {
      const u = (x - 47.5) / 8.5, v = (y - 42) / 7.5;
      const d = u * u + v * v;
      if (d > 1.0 || d < 0.34 || x < 46) continue;
      const l = 0.62 - 0.35 * u - 0.32 * v;
      px(handle, x, y, mugGlaze[Math.max(0, Math.min(4, Math.floor(l * 5)))]);
    }
  }
  stamp(base, handle, K);

  // Cozy wide rounded stoneware cafe mug body (speckled clay base band!)
  const mug = buf();
  for (let y = 29; y <= 56; y++) {
    const t = (y - 29) / 27;
    const hw = 19.0 - Math.pow(Math.max(0, t - 0.55) / 0.45, 1.8) * 3.8;
    for (let x = Math.round(30 - hw); x <= Math.round(30 + hw); x++) {
      const nx = (x - 30) / hw;
      // Speckled unglazed stoneware bottom band
      if (y >= 49) {
        let l = 0.55 - 0.32 * nx - (y - 49) * 0.04;
        if (hsh(x, y) > 0.85) l -= 0.25;
        px(mug, x, y, clayBase[Math.max(0, Math.min(3, Math.floor(l * 4)))]);
        continue;
      }
      // Subtle wavy ceramic drip seam where glaze meets clay
      if (y === 48 && Math.sin(x * 0.7) > 0.2) {
        px(mug, x, y, clayBase[0]);
        continue;
      }
      let lum = 0.6 - 0.36 * nx - 0.1 * t;
      if (nx > -0.68 && nx < -0.45 && t > 0.2 && t < 0.82) lum += 0.28; // warm glaze gleam
      if (hsh(x * 2, y * 2) > 0.94) lum -= 0.25; // tiny stoneware speckles
      px(mug, x, y, mugGlaze[Math.max(0, Math.min(4, Math.floor(lum * 5)))]);
    }
  }
  ell(mug, 30, 56, 15.0, 2.8, (x, y, u) => clayBase[Math.max(0, Math.min(2, Math.floor((0.45 - 0.3 * u) * 3)))]);

  // Top wide oval mouth showing roasted brown hojicha tea + creamy microfoam swirl
  const foamCoords = [];
  ell(mug, 30, 30, 19.0, 8.6, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.84) return v < 0 ? "#ffffff" : "#d4c5b6";
    if (d > 0.72) return teaRamp[0];
    // Warm roasted brown hojicha ring around edge + creamy marbled foam swirl inside
    if (d > 0.52) return teaRamp[Math.max(1, Math.min(3, Math.floor((0.7 - 0.25 * u) * 4)))];
    const swirl = Math.sin(Math.atan2(v, u) * 2 + d * 6) * 0.25;
    if (d < 0.35 && v < 0.15) foamCoords.push([x, y]);
    const fl = 0.7 - 0.2 * u - 0.25 * v + swirl;
    return fl < 0.38 ? teaRamp[3] : foamRamp[Math.max(0, Math.min(3, Math.floor(fl * 4)))];
  });
  // Delicate roasted hojicha tea leaf powder dusting across top foam
  for (const [dx, dy] of [
    [25, 29], [28, 27], [32, 28], [35, 30], [29, 31], [23, 30], [33, 27], [37, 29], [27, 32], [31, 30]
  ]) {
    px(mug, dx, dy, hsh(dx, dy) > 0.45 ? "#6b4024" : "#8f5934");
  }
  // Tiny delicate heart/swirl center accent
  px(mug, 29, 29, "#a36c42"); px(mug, 31, 29, "#a36c42"); px(mug, 30, 30, "#a36c42");
  stamp(base, mug, K);

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const glW = u32("#ffffff"), glWarm = u32("#fae8c8");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.42 - f * Math.PI / 24 + ph) * 2.2);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 2 === 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Soft velvety sheen breathing over foam swirl
    const sw = (f % 24) * 1.4 - 6;
    for (const [x, y] of foamCoords) {
      if (Math.abs((x - 22) - sw) < 1.3) out[y * S + x] = glW;
    }
    if ((f % 24) < 10) out[28 * S + 27] = glWarm;

    // Gentle fragrant steam rising from warm mug
    steam(out, 21, 22, 15, f, 0);
    steam(out, 30, 19, 15, f, 2);
    steam(out, 39, 22, 14, f, 1);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_hojicha_latte_16bit;
},
function(){
const drink_chai_latte_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function hsh(x, y) {
    const s = Math.sin(x * 71.9 + y * 197.3) * 29147.7;
    return s - Math.floor(s);
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const mugRamp = ["#1e3836", "#2f5752", "#4d8278", "#7cb0a4", "#b2d9ce"];
  const teaRamp = ["#6b3c20", "#9c5e34", "#c98952", "#e8b37b"];
  const foamRamp = ["#d6ccc0", "#ede6dc", "#f9f5ee", "#ffffff"];
  const cinRamp = ["#3b170e", "#6b2e1b", "#9e4d2b", "#cf7546"];

  const base = buf();
  ell(base, 36, 58, 17, 3.0, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Curved sage-teal ceramic mug handle on LEFT side for clear variety
  const handle = buf();
  for (let y = 35; y <= 51; y++) {
    for (let x = 11; x <= 23; x++) {
      const u = (x - 19.5) / 8.0, v = (y - 43) / 7.5;
      const d = u * u + v * v;
      if (d > 1.0 || d < 0.34 || x > 22) continue;
      const l = 0.65 + 0.25 * u - 0.32 * v;
      px(handle, x, y, mugRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))]);
    }
  }
  stamp(base, handle, K);

  // Tall rustic sage-teal glazed mug
  const mug = buf();
  for (let y = 30; y <= 56; y++) {
    const t = (y - 30) / 26;
    const hw = 16.5 - Math.pow(t, 1.8) * 1.8;
    for (let x = Math.round(37 - hw); x <= Math.round(37 + hw); x++) {
      const nx = (x - 37) / hw;
      let lum = 0.56 - 0.36 * nx - 0.14 * t;
      if (nx > -0.68 && nx < -0.44 && t > 0.15 && t < 0.85) lum += 0.3;
      if (y === 33) lum += 0.14;
      px(mug, x, y, mugRamp[Math.max(0, Math.min(4, Math.floor(lum * 5)))]);
    }
  }
  ell(mug, 37, 56, 14.6, 2.6, (x, y, u) => mugRamp[Math.max(0, Math.min(3, Math.floor((0.45 - 0.3 * u) * 4)))]);
  // Rim showing rich warm milk-tea chai ring beneath fluffy foam
  ell(mug, 37, 30, 16.8, 6.8, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.82) return v < 0 ? "#b2d9ce" : "#4d8278";
    return teaRamp[Math.max(0, Math.min(3, Math.floor((0.58 - 0.25 * u - 0.15 * v) * 4)))];
  });
  stamp(base, mug, K);

  // Pillowy whipped foam dome crowned with warm cinnamon dusting
  const foam = buf();
  for (const [fx, fy, rx, ry] of [
    [37, 29, 13.8, 5.8], [30, 27, 6.5, 4.4], [43, 27, 6.2, 4.2], [36, 24, 7.6, 4.8]
  ]) {
    ell(foam, fx, fy, rx, ry, (x, y, u, v) => {
      const l = 0.72 - 0.25 * u - 0.34 * v + (hsh(x, y) - 0.5) * 0.08;
      return foamRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
    });
  }
  // Aromatic cinnamon powder speckles dusted over the foam crown
  for (let i = 0; i < 24; i++) {
    const dx = Math.round(28 + hsh(i, 4) * 17);
    const dy = Math.round(22 + hsh(7, i) * 9);
    if (foam[dy * S + dx]) px(foam, dx, dy, i % 3 === 0 ? "#6e2e16" : "#a85228");
  }
  stamp(base, foam, "#5c4d49");

  // Rolled brown cinnamon stick tucked diagonally upper-right out of the foam
  const stick = buf();
  for (let t = 0; t <= 19; t++) {
    const sx = 41 + t * 0.7;
    const sy = 26 - t * 0.74;
    for (let w = -2; w <= 2; w++) {
      const col = w === -2 ? cinRamp[3] : w === -1 ? cinRamp[2] : w === 0 ? cinRamp[1] : cinRamp[0];
      px(stick, sx + w, sy, col);
    }
  }
  // Iconic hollow rolled spiral cut end of cinnamon stick
  ell(stick, 54, 12, 2.5, 2.0, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d < 0.3) return "#240d09";
    return v < 0 ? cinRamp[3] : cinRamp[1];
  });
  stamp(base, stick, "#240c0a");

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const sEdge = u32("#9990b8"), sCore = u32("#f7f9ff");
  const glW = u32("#ffffff"), glWarm = u32("#ffdb9e");

  function steam(target, x0, y0, h, f, ph) {
    const pts = [];
    for (let k = 0; k < h; k++) {
      if ((k + Math.floor(f * 0.5) + ph * 4) % 13 >= 8) continue;
      const sx = Math.round(x0 + Math.sin(k * 0.44 - f * Math.PI / 24 + ph) * 2.1);
      const sy = Math.round(y0 - k);
      if (sx > 4 && sx < S - 5 && sy > 4 && sy < S - 5) {
        pts.push([sx, sy]);
        if (k < h - 3 && k % 3 !== 0) pts.push([sx + 1, sy]);
      }
    }
    for (const [sx, sy] of pts) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const idx = (sy + dy) * S + (sx + dx);
        if (!target[idx]) target[idx] = sEdge;
      }
    }
    for (const [sx, sy] of pts) target[sy * S + sx] = sCore;
  }

  function star(target, x, y, r) {
    if (r < 0) return;
    target[y * S + x] = glW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? glWarm : glW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    const tA = (f - 8 + 48) % 48;
    if (tA < 8) star(out, 32, 22, [0, 1, 2, 2, 1, 1, 0, 0][tA]);
    const tB = (f - 30 + 48) % 48;
    if (tB < 7) star(out, 51, 15, [0, 1, 2, 2, 1, 0, 0][tB]);

    // Spice-scented warm rising steam
    steam(out, 27, 19, 13, f, 0);
    steam(out, 37, 18, 13, f, 2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_chai_latte_16bit;
},
function(){
const drink_iced_cafe_latte_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const espRamp = ["#33180c", "#592b15", "#8a4620", "#b86b35", "#de9758"];
  const swirlRamp = ["#a36b42", "#c79468", "#e3c09c"];
  const milkRamp = ["#c8d0db", "#e2e6ed", "#f5f7fa", "#ffffff"];
  const glassBase = ["#7c98b0", "#adc5d9", "#d6e8f5", "#f2faff"];

  const base = buf();
  ell(base, 34, 60, 17, 2.8, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Tall sturdy straight-sided clear cafe tumbler glass
  const glass = buf();
  const hw = 16.5;
  for (let y = 13; y <= 57; y++) {
    for (let x = Math.round(34 - hw); x <= Math.round(34 + hw); x++) {
      const nx = (x - 34) / hw;
      // Heavy transparent bottom glass block
      if (y >= 52) {
        const l = 0.55 - 0.32 * nx - (y - 52) * 0.06;
        px(glass, x, y, glassBase[Math.max(0, Math.min(3, Math.floor(l * 4)))]);
        continue;
      }
      // Clear outer side glass wall thickness
      if (Math.abs(nx) > 0.87) {
        px(glass, x, y, nx < 0 ? glassBase[3] : glassBase[1]);
        continue;
      }
      // Upper empty glass rim zone
      if (y < 19) {
        px(glass, x, y, Math.abs(nx + 0.5) < 0.14 ? "#ffffff" : nx > 0.35 ? "#b8cfe0" : "#e3eff7");
        continue;
      }
      // Marbled espresso melting smoothly into creamy white milk!
      const wave = Math.sin((x - 19) * 0.35) * 3.0 + Math.cos((x - 24) * 0.52) * 1.6;
      const mid = 34 + wave;
      let col;
      if (y < mid - 2.0) {
        let l = 0.55 - 0.28 * nx - (y - 19) * 0.015;
        if (Math.abs(nx + 0.52) < 0.13) l += 0.22;
        col = espRamp[Math.max(0, Math.min(4, Math.floor(l * 5)))];
      } else if (y < mid + 4.5) {
        const m = (y - (mid - 2.0)) / 6.5;
        const l = 0.15 + m * 0.72 - 0.16 * nx;
        col = swirlRamp[Math.max(0, Math.min(2, Math.floor(l * 3)))];
      } else {
        let l = 0.68 - 0.24 * nx - (y - 40) * 0.012;
        if (Math.abs(nx + 0.52) < 0.13) l += 0.22;
        col = milkRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      }
      px(glass, x, y, col);
    }
  }
  ell(glass, 34, 57, 16.0, 2.8, (x, y, u) => glassBase[Math.max(0, Math.min(2, Math.floor((0.5 - 0.3 * u) * 3)))]);
  // Top glass mouth rim ellipse showing deep espresso pool
  ell(glass, 34, 13, 16.8, 5.2, (x, y, u, v) => {
    const d = u * u + v * v;
    if (d > 0.84) return v < 0 ? "#ffffff" : "#9eb8cf";
    return "#cfe3f2";
  });
  ell(glass, 34, 19, 14.8, 4.4, (x, y, u, v) => espRamp[Math.max(1, Math.min(4, Math.floor((0.68 - 0.25 * u - 0.18 * v) * 5)))]);
  // Left crisp glass specular highlight strip
  for (let y = 17; y <= 50; y++) {
    if (y % 6 !== 0) { px(glass, 22, y, "#ffffff"); px(glass, 23, y, "#f0f8ff"); }
  }
  stamp(base, glass, K);

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  // Translucent espresso-tinted ice cubes bobbing near top
  const iEdge = u32("#5c311a"), iMid = u32("#d9b99c"), iHi = u32("#f7e8d6"), iW = u32("#ffffff");
  function cube(target, cx, cy, r) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) === r && Math.abs(dy) === r) continue;
        const border = Math.abs(dx) === r || Math.abs(dy) === r;
        const core = (dx >= -1 && dy >= -1 && dx <= 1 && dy <= 1) ? (dx + dy < 0 ? iW : iHi) : iMid;
        target[(cy + dy) * S + (cx + dx)] = border ? iEdge : core;
      }
    }
  }

  // Crisp glistening condensation water droplets on glass exterior
  const dShad = u32("#6e8ea8"), dMid = u32("#c4e4fa"), dHi = u32("#ffffff");
  function droplet(target, x, y, bright) {
    target[y * S + x] = bright ? dHi : dMid;
    target[(y + 1) * S + x] = dShad;
    target[y * S + x + 1] = dShad;
  }

  const glGold = u32("#f5d4a6");
  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    const b1 = Math.sin(f * Math.PI / 24) > 0.35 ? -1 : 0;
    const b2 = Math.sin(f * Math.PI / 24 + 2.4) > 0.35 ? -1 : 0;
    cube(out, 27, 25 + b1, 4);
    cube(out, 39, 28 + b2, 3);
    cube(out, 33, 21 + b2, 3);

    // Subtle shimmer sweeping across the marbled espresso-milk border
    const sx = 19 + Math.floor((f % 24) * 1.25);
    if (sx > 19 && sx < 49) {
      const sy = Math.round(35 + Math.sin((sx - 19) * 0.35) * 3.0);
      out[sy * S + sx] = glGold;
      out[sy * S + sx + 1] = iW;
    }

    // Sparkling condensation droplets + 1 slowly sliding droplet
    droplet(out, 19, 32, (f % 24) < 8);
    droplet(out, 46, 36, ((f + 10) % 24) < 8);
    droplet(out, 24, 46, ((f + 18) % 24) < 8);
    const slideY = 26 + Math.floor((f % 48) / 8);
    droplet(out, 48, slideY, true);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_iced_cafe_latte_16bit;
},
function(){
const drink_caramel_macchiato_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const K = "#251728";

  const cache = {};
  function u32(hex) {
    if (!hex) return 0;
    let v = cache[hex];
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      v = cache[hex] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return v;
  }
  function buf() { return new Array(S * S).fill(null); }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 3 && y >= 3 && x < S - 3 && y < S - 3 && c) b[y * S + x] = c;
  }
  function ell(b, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(b, x, y, typeof fn === "string" ? fn : fn(x, y, u, v));
      }
    }
  }
  function seg(b, x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(b, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function stamp(dst, src, edgeCol) {
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - S] || src[i + S]) dst[i] = edgeCol;
      }
    }
    for (let i = 0; i < S * S; i++) if (src[i]) dst[i] = src[i];
  }

  const milkRamp = ["#c8ced9", "#e3e7ee", "#f5f7fa", "#ffffff"];
  const midRamp = ["#7d411c", "#ab622b", "#d48942", "#ebad63"];
  const darkEsp = ["#2e130b", "#4f2213", "#783820", "#9e502f"];
  const foamRamp = ["#d6cdc4", "#eee8e0", "#faf7f2", "#ffffff"];
  const carRamp = ["#8a3d0a", "#c46816", "#ed9d2b", "#ffd65c"];
  const glassBase = ["#85a0b8", "#b4cadb", "#dff0fa", "#f5fbff"];

  const base = buf();
  ell(base, 33, 60, 15, 2.8, (x, y, u, v) => (u * u + v * v < 0.5 ? "#43384f" : "#6b5e78"));

  // Slender amber-clear bent cafe straw rising upper-right
  const straw = buf();
  for (let t = 0; t <= 26; t++) {
    const sx = 39 + t * 0.42, sy = 22 - t * 0.62;
    for (let w = -1; w <= 1; w++) px(straw, sx + w, sy, w === -1 ? "#fff2c2" : w === 0 ? "#ed9d2b" : "#8a3d0a");
  }
  ell(straw, 50, 6, 1.8, 1.2, "#4f2213");
  stamp(base, straw, K);

  // Sleek tall three-layered cafe glass (white -> caramel brown -> dark espresso)
  const glass = buf();
  const topY = 23, botY = 58;
  const bandCoords = [];
  for (let y = topY; y <= botY; y++) {
    const t = (y - topY) / (botY - topY);
    const hw = 15.2 - t * 2.2;
    for (let x = Math.round(33 - hw); x <= Math.round(33 + hw); x++) {
      const nx = (x - 33) / hw;
      if (y >= 54) {
        const l = 0.56 - 0.3 * nx;
        px(glass, x, y, glassBase[Math.max(0, Math.min(3, Math.floor(l * 4)))]);
        continue;
      }
      if (Math.abs(nx) > 0.89) {
        px(glass, x, y, nx < 0 ? glassBase[3] : glassBase[1]);
        continue;
      }
      // Crisp 3-layer horizontal bands with subtle natural wave
      const w = Math.round(Math.sin(x * 0.4) * 0.6);
      let col;
      if (y < 32 + w) {
        // Top thin dark roasted espresso band
        let l = 0.52 - 0.32 * nx;
        if (Math.abs(nx + 0.54) < 0.14) l += 0.25;
        col = darkEsp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
        if (y === 31 + w) bandCoords.push([x, y]);
      } else if (y < 43 + w) {
        // Middle golden-caramel coffee band
        let l = 0.58 - 0.3 * nx;
        if (Math.abs(nx + 0.54) < 0.14) l += 0.25;
        col = midRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
        if (y === 42 + w) bandCoords.push([x, y]);
      } else {
        // Bottom creamy velvety white milk layer
        let l = 0.7 - 0.26 * nx;
        if (Math.abs(nx + 0.54) < 0.14) l += 0.22;
        col = milkRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
      }
      px(glass, x, y, col);
    }
  }
  ell(glass, 33, 57, 13.0, 2.5, (x, y, u) => glassBase[Math.max(0, Math.min(2, Math.floor((0.5 - 0.3 * u) * 3)))]);
  stamp(base, glass, K);

  // Fluffy domed whipped milk foam crown rising cleanly over the glass rim
  const foam = buf();
  for (const [fx, fy, rx, ry] of [
    [33, 22, 14.8, 5.2], [25, 20, 6.2, 4.2], [40, 20, 6.2, 4.2], [33, 17, 8.6, 5.4]
  ]) {
    ell(foam, fx, fy, rx, ry, (x, y, u, v) => {
      const l = 0.74 - 0.24 * u - 0.32 * v;
      return foamRamp[Math.max(0, Math.min(3, Math.floor(l * 4)))];
    });
  }
  // Iconic golden caramel drizzle lattice crisscrossing neatly over white foam
  for (const [x0, y0, x1, y1] of [
    [23, 17, 36, 24], [27, 14, 42, 22], [32, 13, 45, 19],
    [23, 22, 36, 14], [28, 24, 43, 15], [34, 24, 46, 19]
  ]) {
    seg(foam, x0, y0 + 1, x1, y1 + 1, carRamp[0]);
    seg(foam, x0, y0, x1, y1, carRamp[2]);
  }
  // Tiny tempting caramel drip running down front glass rim
  px(foam, 27, 25, carRamp[1]); px(foam, 27, 26, carRamp[2]); px(foam, 27, 27, carRamp[3]);
  px(foam, 38, 25, carRamp[1]); px(foam, 38, 26, carRamp[2]);
  stamp(base, foam, "#523a35");

  // Outer silhouette plum outline
  const solid = buf();
  for (let i = 0; i < S * S; i++) if (base[i] && base[i] !== "#43384f" && base[i] !== "#6b5e78") solid[i] = "1";
  const staticU32 = new Uint32Array(S * S);
  for (let i = 0; i < S * S; i++) staticU32[i] = u32(base[i]);
  const K32 = u32(K);
  for (let y = 3; y < S - 3; y++) {
    for (let x = 3; x < S - 3; x++) {
      const i = y * S + x;
      if (base[i]) continue;
      if (solid[i - 1] || solid[i + 1] || solid[i - S] || solid[i + S]) staticU32[i] = K32;
    }
  }

  const bubW = u32("#ffffff"), bubGold = u32("#ffe38a");
  function star(target, x, y, r) {
    if (r < 0) return;
    target[y * S + x] = bubW;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? bubGold : bubW;
      target[y * S + x - k] = c; target[y * S + x + k] = c;
      target[(y - k) * S + x] = c; target[(y + k) * S + x] = c;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    out.set(staticU32);

    // Glistening sweep across the 3-layer separation bands
    const sw = (f % 24) * 1.5 - 4;
    for (const [x, y] of bandCoords) {
      if (Math.abs((x - 19) - sw) < 1.3) out[y * S + x] = bubGold;
    }

    // Rising delicate micro-bubbles gliding up the straw & layers
    const b1y = 51 - Math.floor((f % 48) * 0.5);
    if (b1y > 26 && b1y < 52) {
      out[b1y * S + 37] = bubW;
      out[(b1y + 1) * S + 37] = bubGold;
    }
    const b2y = 50 - Math.floor(((f + 24) % 48) * 0.5);
    if (b2y > 26 && b2y < 52) out[b2y * S + 29] = bubW;
    // Bubble traveling up diagonal straw exterior gleam
    const st = (f % 24);
    const bsx = Math.round(39 + st * 0.42);
    const bsy = Math.round(22 - st * 0.62);
    if (bsy > 8 && bsy < 22) out[bsy * S + bsx] = bubW;

    // Caramel drizzle twinkle sparkles
    const tA = (f - 6 + 48) % 48;
    if (tA < 8) star(out, 31, 17, [0, 1, 2, 3, 2, 1, 0, 0][tA]);
    const tB = (f - 28 + 48) % 48;
    if (tB < 7) star(out, 27, 27, [0, 1, 2, 2, 1, 0, 0][tB]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return drink_caramel_macchiato_16bit;
}
]);
