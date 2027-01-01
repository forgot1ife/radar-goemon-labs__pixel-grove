window.pixelBatch("9051-hi",[
function(){
const mat_magic_dust_pile_hi = (() => {
  // 光る魔力の粉 164pxハイビット・12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const moundMask = new Uint8Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#1c1230");
  const K_L = rgb("#46396b");
  const CLOTH = ["#7b729c", "#a097bf", "#c4bcdb", "#e0daf0", "#f3f0fc", "#ffffff"].map(rgb);
  const TRIM = ["#303673", "#535eb3", "#7e8ae0"].map(rgb);
  const DUST = ["#1d1957", "#2c369c", "#3e59d6", "#6444e0", "#9748eb", "#cb61f5", "#4cdfff", "#c7f8ff"].map(rgb);
  const W = rgb("#ffffff");
  const CY = rgb("#8cf0ff");
  const PK = rgb("#ff99f5");

  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function flush(target, edgeL, edgeD) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    tmp.fill(0);
  }

  function polyFill(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.02;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > sy) !== (b[1] > sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) setP(tmp, x, y, fn(x, y));
      }
    }
  }

  const grains = [
    [40, 120, 2], [46, 127, 4], [58, 132, 6], [108, 130, 3], [118, 124, 1],
    [125, 117, 5], [76, 136, 6], [92, 134, 2], [53, 116, 4], [120, 112, 6],
    [43, 123, 5], [64, 135, 3], [101, 135, 6], [114, 127, 4], [83, 138, 5]
  ];

  function buildBase() {
    baseLayer.fill(0);
    tmp.fill(0);

    // Woven ivory linen diamond kerchief with soft ruffled fold ridges & indigo stitched hem
    const clothPts = [[82, 82], [146, 108], [136, 124], [84, 148], [30, 125], [18, 108]];
    polyFill(clothPts, (x, y) => {
      const dx = (x - 82) / 64, dy = (y - 114) / 34;
      const dist = Math.hypot(dx, dy);
      const weave = ((x % 3 === 0) !== (y % 3 === 0)) ? -0.04 : 0.02;
      const fold = Math.sin(Math.atan2(dy, dx) * 7) * 0.08 + (noise(x * 0.14, y * 0.14) - 0.5) * 0.08;
      let l = 0.72 + fold - dx * 0.18 - dy * 0.14 + weave;
      // Soft indigo ambient shadow tucked around the dust mound base
      if (dist < 0.64) l -= (0.64 - dist) * 0.65;
      if (y > 132) l -= 0.22;
      // Subtle stitched border trim following outer edge
      if (dist > 0.85 && dist < 0.92 && ((x + y) % 5 < 2)) return sample(TRIM, 0.55 - dx * 0.3, 0);
      return sample(CLOTH, l, bayer(x, y) * 0.24);
    });
    // Crisp linen corner crease folds
    for (let k = 0; k < 18; k++) {
      setP(tmp, 29 + k, Math.round(108 + k * 0.45), CLOTH[1]);
      setP(tmp, 134 - k, Math.round(108 + k * 0.38), CLOTH[1]);
      setP(tmp, Math.round(82 + k * 0.2), Math.round(132 + k * 0.68), CLOTH[0]);
    }
    flush(baseLayer, K_L, K);

    // Conical sparkling mound of blue-violet enchanted stardust
    tmp.fill(0);
    const peakY = 48, baseY = 123;
    for (let y = peakY; y <= baseY; y++) {
      const v = (y - peakY) / (baseY - peakY);
      const hw = 1.6 + Math.pow(v, 1.14) * 51.0 + Math.sin(v * Math.PI * 3.2) * 1.8;
      for (let x = Math.ceil(82 - hw); x <= Math.floor(82 + hw); x++) {
        const u = (x - 82) / (hw || 1);
        if (y > 110 && u * u + ((y - 110) / 13.5) ** 2 > 1.05) continue;
        const sparkleN = hash2(x * 7, y * 13);
        const swirl = Math.sin(u * 4.5 + v * 6.5) * 0.14;
        const fine = (noise(x * 0.35, y * 0.35) - 0.5) * 0.16;
        let l = 0.44 - u * 0.28 - v * 0.22 + swirl + fine;
        if (v < 0.20) l += 0.26;
        if (sparkleN > 0.93) l += 0.34;
        else if (sparkleN < 0.08) l -= 0.22;
        setP(tmp, x, y, sample(DUST, l, bayer(x, y) * 0.28));
        if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4) moundMask[y * N + x] = 1;
      }
    }
    flush(baseLayer, K_L, K);
  }
  buildBase();

  function drawStar(x, y, r, tint) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.5 ? tint : W;
      setP(buf, x - k, y, c); setP(buf, x + k, y, c);
      setP(buf, x, y - k, c); setP(buf, x, y + k, c);
    }
    if (r >= 4) {
      setP(buf, x - 1, y - 1, W); setP(buf, x + 1, y - 1, W);
      setP(buf, x - 1, y + 1, W); setP(buf, x + 1, y + 1, W);
    }
  }

  // Pre-seed twinkling facets inside mound for ultra-fast animation
  const facets = [];
  for (let i = 0; i < 68; i++) {
    const fx = 34 + Math.floor(hash2(i * 11, 7) * 96);
    const fy = 52 + Math.floor(hash2(3, i * 17) * 68);
    if (moundMask[fy * N + fx]) {
      facets.push([fx, fy, (i * 5) % 48, i % 3]);
    }
  }

  const motes = [
    { bx: 82, by: 52, off: 0, col: CY, big: true },
    { bx: 58, by: 68, off: 8, col: PK, big: false },
    { bx: 106, by: 66, off: 16, col: CY, big: true },
    { bx: 70, by: 58, off: 24, col: PK, big: true },
    { bx: 94, by: 60, off: 32, col: CY, big: false },
    { bx: 48, by: 82, off: 40, col: PK, big: false },
    { bx: 118, by: 78, off: 20, col: CY, big: false }
  ];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(baseLayer);

    // Animated glittering crystal facets flashing across the blue-violet powder mound
    for (let i = 0; i < facets.length; i++) {
      const [fx, fy, off, kind] = facets[i];
      const ph = (f + off) % 48;
      if (ph < 9) {
        buf[fy * N + fx] = ph < 4 ? W : kind === 0 ? CY : kind === 1 ? PK : DUST[7];
      }
    }

    // Scattered spilled crystal dust grains gleaming on white cloth
    for (const [gx, gy, ci] of grains) {
      const lit = (f + gx + gy) % 18 < 4;
      setP(buf, gx, gy, lit ? W : DUST[ci]);
      setP(buf, gx + 1, gy, lit ? CY : DUST[Math.max(0, ci - 1)]);
    }

    // Rising magic star motes drifting gently upward
    for (const m of motes) {
      const p = (f + m.off) % 48;
      if (p < 32) {
        const u = p / 32;
        const my = Math.round(m.by - u * 34);
        const mx = Math.round(m.bx + Math.sin(u * Math.PI * 2 + m.off) * 7.5);
        if (m.big) {
          const r = u < 0.25 ? 1 : u < 0.65 ? 3 : u < 0.85 ? 2 : 0;
          if (r > 0) drawStar(mx, my, r, m.col);
          else setP(buf, mx, my, m.col);
        } else {
          const c = u < 0.45 ? W : m.col;
          setP(buf, mx, my, c);
          if (u > 0.2 && u < 0.7) {
            setP(buf, mx - 1, my, m.col); setP(buf, mx + 1, my, m.col);
            setP(buf, mx, my - 1, m.col); setP(buf, mx, my + 1, m.col);
          }
        }
      }
    }

    const pTop = f % 24;
    if (pTop < 12) drawStar(82, 48, [0, 1, 2, 4, 5, 4, 3, 2, 2, 1, 1, 0][pTop], CY);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mat_magic_dust_pile_hi;
},
function(){
const inst_soprano_ukulele_hi = (() => {
  // ソプラノウクレレ 164pxハイビット・12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#241317");
  const K_L = rgb("#52231c");
  const MAH = ["#451713", "#662519", "#8d3820", "#b5522b", "#d6743b", "#ec9b59", "#f9c484", "#ffe4b5"].map(rgb);
  const SIDE = ["#2e1010", "#4d1b16", "#732c1d", "#994126"].map(rgb);
  const NECK = ["#2e1813", "#49271e", "#693b2c", "#8f553f"].map(rgb);
  const HOLE = rgb("#160a0d");
  const ROS_CREAM = rgb("#f7e8c3");
  const ROS_TEAL = rgb("#46bfb5");
  const PEG = ["#9ea9bf", "#cfd8e8", "#edf2fa", "#ffffff"].map(rgb);
  const STR = [rgb("#fff8e8"), rgb("#ffd985")];
  const W = rgb("#ffffff");
  const YL = rgb("#ffe86b");

  // Diagonal orientation: body lower-left -> headstock upper-right (-45 deg)
  const ANG = -0.785398;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  const OX = 78, OY = 86;

  function toScreen(u, v) { return [OX + u * CA - v * SA, OY + u * SA + v * CA]; }
  function fromScreen(sx, sy) {
    const dx = sx - OX, dy = sy - OY;
    return [dx * CA + dy * SA, -dx * SA + dy * CA];
  }
  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function flush(target, edgeL, edgeD) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    tmp.fill(0);
  }

  function inBody(u, v) {
    const lower = ((u + 31) / 32) ** 2 + (v / 31) ** 2;
    const upper = ((u - 2.5) / 22) ** 2 + (v / 22.5) ** 2;
    return lower <= 1 || upper <= 1 || (u > -31 && u < 2.5 && Math.abs(v) < 18.8);
  }

  function buildBase() {
    baseLayer.fill(0);
    // 3D curved mahogany side body depth wall
    tmp.fill(0);
    for (let y = 26; y <= 148; y++) {
      for (let x = 14; x <= 130; x++) {
        const [u, v] = fromScreen(x - 6, y - 7);
        if (!inBody(u, v)) continue;
        const l = 0.52 - v / 62 - (u + 20) / 140;
        setP(tmp, x, y, sample(SIDE, l, bayer(x, y) * 0.2));
      }
    }
    flush(baseLayer, K_L, K);

    // Rich glossy figured mahogany soundboard plate
    tmp.fill(0);
    for (let y = 20; y <= 144; y++) {
      for (let x = 12; x <= 126; x++) {
        const [u, v] = fromScreen(x, y);
        if (!inBody(u, v)) continue;
        const grain = Math.sin(v * 0.78 + noise(u * 0.08, v * 0.2) * 2.4) * 0.08;
        const curl = (noise(u * 0.16, v * 0.06) - 0.5) * 0.14;
        let l = 0.54 - v / 56 + (u + 22) / 120 + grain + curl;
        // Subtle bevel highlight hugging outer top-left bout curve
        const onRim = !inBody(u, v - 2.2) || !inBody(u - 2.2, v);
        if (onRim && v < 8) l += 0.22;
        setP(tmp, x, y, sample(MAH, l, bayer(x, y) * 0.24));
      }
    }

    // Crisp turquoise & ivory acoustic soundhole rosette + deep interior cavity
    for (let y = 40; y <= 128; y++) {
      for (let x = 32; x <= 116; x++) {
        const [u, v] = fromScreen(x, y);
        const d = Math.hypot(u + 13, v);
        if (d < 10.2) setP(tmp, x, y, HOLE);
        else if (d < 12.6) {
          const ang = Math.atan2(v, u + 13);
          const pat = Math.floor((ang + Math.PI) * 8);
          setP(tmp, x, y, (pat & 1) ? ROS_CREAM : ROS_TEAL);
        } else if (d < 13.4) setP(tmp, x, y, SIDE[0]);
      }
    }

    // Carved dark walnut tie-bridge + gleaming bone saddle strip
    for (let y = 78; y <= 138; y++) {
      for (let x = 22; x <= 82; x++) {
        const [u, v] = fromScreen(x, y);
        if (Math.abs(v) <= 13.2 && u >= -46.5 && u <= -39.5) {
          const l = u > -41.5 ? 0.85 : u > -44.5 ? 0.48 : 0.18;
          setP(tmp, x, y, sample(NECK, l, 0));
          if (Math.abs(u + 42.8) < 1.0 && Math.abs(v) <= 9.2) setP(tmp, x, y, W);
        }
      }
    }

    // Glossy lacquer specular highlight curve across lower bout
    for (let k = -10; k <= 10; k += 0.5) {
      const [sx, sy] = toScreen(-37 + k * 1.7, -21.5 + Math.abs(k) * 0.6);
      setP(tmp, Math.round(sx), Math.round(sy), Math.abs(k) < 3 ? W : MAH[7]);
      setP(tmp, Math.round(sx), Math.round(sy) + 1, MAH[6]);
    }
    flush(baseLayer, K_L, K);

    // Slim rosewood fretboard + nickel frets + pearl dot inlays + sculpted mahogany crown headstock
    tmp.fill(0);
    for (let y = 10; y <= 98; y++) {
      for (let x = 66; x <= 148; x++) {
        const [u, v] = fromScreen(x, y);
        if (u >= 19 && u <= 67.5) {
          const hw = 6.2 + (67.5 - u) * 0.025;
          if (Math.abs(v) <= hw) {
            let c = sample(NECK, 0.58 - (v / hw) * 0.38, 0);
            if (Math.abs((u - 21) % 9.5) < 0.7 && u < 66) c = PEG[1]; // gleaming fret wire
            if (u >= 66.2) c = W; // ivory nut
            setP(tmp, x, y, c);
          }
        } else if (u > 67.5 && u <= 90) {
          const tH = (u - 67.5) / 22.5;
          const hw = 7.4 + Math.sin(tH * Math.PI * 0.88) * 4.4;
          if (Math.abs(v) <= hw) {
            setP(tmp, x, y, sample(MAH, 0.60 - (v / hw) * 0.34, bayer(x, y) * 0.18));
          }
        }
      }
    }
    // Pearloid fretboard dot markers
    for (const fu of [33, 52]) {
      const [fx, fy] = toScreen(fu, 0);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1) setP(tmp, Math.round(fx + dx), Math.round(fy + dy), W);
      }
    }
    flush(baseLayer, K_L, K);

    // 4 gleaming ivory-white tuning pegs (2 each side) on metal shafts
    tmp.fill(0);
    for (const [pu, pv] of [[73.5, -13.8], [84, -14.2], [73.5, 13.8], [84, 14.2]]) {
      const [mx, my] = toScreen(pu, pv * 0.66);
      const [sx, sy] = toScreen(pu, pv);
      for (let k = 0; k <= 5; k++) {
        setP(tmp, Math.round(mx + (sx - mx) * k / 5), Math.round(my + (sy - my) * k / 5), PEG[0]);
      }
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 10) setP(tmp, Math.round(sx + dx), Math.round(sy + dy), sample(PEG, 0.72 - dx * 0.14 - dy * 0.14, 0));
        }
      }
    }
    flush(baseLayer, K_L, K);
  }
  buildBase();

  function drawStar(x, y, r, tint) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.5 ? tint : W;
      setP(buf, x - k, y, c); setP(buf, x + k, y, c);
      setP(buf, x, y - k, c); setP(buf, x, y + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const t = (f / 36) * Math.PI * 2;
    buf.set(baseLayer);

    // 4 crisp nylon strings vibrating sequentially around the 36-frame loop
    const vOffsets = [-5.0, -1.7, 1.7, 5.0];
    for (let s = 0; s < 4; s++) {
      const pluck = (f + s * 9) % 36;
      const amp = pluck < 11 ? Math.sin(pluck * 2.2) * (1 - pluck / 11) * 2.8 : 0;
      const col = pluck < 5 ? W : STR[s & 1];
      for (let u = -42; u <= 66; u += 0.6) {
        const env = Math.sin(((u + 42) / 108) * Math.PI);
        const [sx, sy] = toScreen(u, vOffsets[s] + amp * env);
        setP(buf, Math.round(sx), Math.round(sy), col);
      }
    }

    // Playful tropical sparkles bouncing beside soundhole
    const p1 = (f + 4) % 36;
    if (p1 < 10) drawStar(36, 52, [0, 1, 2, 4, 5, 4, 3, 2, 1, 0][p1], YL);
    const p2 = (f + 22) % 36;
    if (p2 < 10) drawStar(108, 126, [0, 1, 2, 4, 4, 3, 2, 1, 0, 0][p2], ROS_TEAL);
    const p3 = (f + 13) % 36;
    if (p3 < 8) drawStar(62, 48 + Math.round(Math.sin(t) * 3), [0, 1, 2, 3, 2, 1, 0, 0][p3], YL);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_soprano_ukulele_hi;
},
function(){
const inst_classic_guitar_hi = (() => {
  // クラシックギター 164pxハイビット・12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#241315");
  const K_L = rgb("#522618");
  const SPRUCE = ["#642b10", "#8c4116", "#b5601d", "#d98229", "#efa942", "#face78", "#ffebb5"].map(rgb);
  const MAH = ["#301210", "#542218", "#7d3620", "#a64d2b"].map(rgb);
  const ROSE = ["#261311", "#40201a", "#603326", "#824938"].map(rgb);
  const BIND = rgb("#e6c28a");
  const HOLE = rgb("#14090b");
  const GOLD = ["#7a4c14", "#bd8022", "#edbb42", "#fff2a0"].map(rgb);
  const STR_B = rgb("#d9a95f");
  const STR_T = rgb("#d0d9e8");
  const W = rgb("#ffffff");
  const RING = rgb("#ffea8c");

  // Opposite angle from ukulele: headstock upper-left, wide amber body lower-right
  const ANG = -2.356194;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);
  const CX = 82, CY = 86;

  function toXY(u, v) { return [CX + u * CA - v * SA, CY + u * SA + v * CA]; }
  function fromXY(sx, sy) {
    const dx = sx - CX, dy = sy - CY;
    return [dx * CA + dy * SA, -dx * SA + dy * CA];
  }
  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function flush(target, edgeL, edgeD) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    tmp.fill(0);
  }

  function inBody(u, v) {
    const lower = ((u + 31) / 31.5) ** 2 + (v / 35.5) ** 2;
    const upper = ((u - 6) / 23.5) ** 2 + (v / 26.8) ** 2;
    return lower <= 1 || upper <= 1 || (u > -31 && u < 6 && Math.abs(v) < 18.8);
  }

  function buildBase() {
    baseLayer.fill(0);
    // 3D deep mahogany side rim below soundboard
    tmp.fill(0);
    for (let y = 26; y <= 148; y++) {
      for (let x = 34; x <= 148; x++) {
        const [u, v] = fromXY(x + 5, y - 7);
        if (!inBody(u, v)) continue;
        setP(tmp, x, y, sample(MAH, 0.56 + v / 70 - (u + 20) / 140, bayer(x, y) * 0.2));
      }
    }
    flush(baseLayer, K_L, K);

    // Rich golden-spruce classical soundboard with fine longitudinal grain & cream purfling
    tmp.fill(0);
    for (let y = 24; y <= 146; y++) {
      for (let x = 38; x <= 148; x++) {
        const [u, v] = fromXY(x, y);
        if (!inBody(u, v)) continue;
        const onBind = !inBody(u + 1.8, v) || !inBody(u - 1.8, v) || !inBody(u, v + 1.8) || !inBody(u, v - 1.8);
        if (onBind) { setP(tmp, x, y, BIND); continue; }
        const grain = Math.sin(v * 0.92 + noise(u * 0.06, v * 0.14) * 1.4) * 0.07;
        const lit = 0.50 + v / 70 + (u + 16) / 150 + grain;
        setP(tmp, x, y, sample(SPRUCE, lit, bayer(x, y) * 0.24));
      }
    }

    // Ornate Spanish multi-ring mosaic rosette + dark acoustic cavity
    for (let y = 50; y <= 128; y++) {
      for (let x = 50; x <= 128; x++) {
        const [u, v] = fromXY(x, y);
        const d = Math.hypot(u + 11.5, v);
        if (d < 10.8) setP(tmp, x, y, HOLE);
        else if (d < 12.6) setP(tmp, x, y, ROSE[0]);
        else if (d < 15.8) {
          const ang = Math.atan2(v, u + 11.5);
          const pat = Math.floor((ang + Math.PI) * 10);
          const ring = Math.floor(d * 1.6);
          setP(tmp, x, y, ((pat + ring) & 1) ? rgb("#fff2cc") : rgb("#b84522"));
        } else if (d < 16.8) setP(tmp, x, y, ROSE[1]);
      }
    }

    // Rectangular rosewood tie-bridge + gleaming bone saddle strip
    for (let y = 78; y <= 138; y++) {
      for (let x = 78; x <= 140; x++) {
        const [u, v] = fromXY(x, y);
        if (Math.abs(v) <= 16.4 && u >= -49 && u <= -40.5) {
          setP(tmp, x, y, sample(ROSE, u > -42.5 ? 0.85 : u > -46.5 ? 0.48 : 0.16, 0));
          if (Math.abs(u + 44.5) < 1.1 && Math.abs(v) <= 12.2) setP(tmp, x, y, W);
        }
      }
    }

    // Glossy amber lacquer arc highlight on waist curve
    for (let k = -11; k <= 11; k += 0.5) {
      const [sx, sy] = toXY(-36 + k * 2.1, 29.0 - Math.abs(k) * 0.72);
      setP(tmp, Math.round(sx), Math.round(sy), Math.abs(k) < 3.5 ? W : SPRUCE[6]);
      setP(tmp, Math.round(sx), Math.round(sy) + 1, SPRUCE[5]);
    }
    flush(baseLayer, K_L, K);

    // Wide rosewood fretboard + nickel frets + bone nut + slotted classical headstock
    tmp.fill(0);
    for (let y = 12; y <= 92; y++) {
      for (let x = 12; x <= 90; x++) {
        const [u, v] = fromXY(x, y);
        if (u >= 23 && u <= 63) {
          if (Math.abs(v) <= 7.2) {
            let c = sample(ROSE, 0.55 + v / 18, 0);
            if (Math.abs((u - 25) % 9.0) < 0.7 && u < 61.5) c = rgb("#a8b4c9");
            if (u >= 61.6) c = W;
            setP(tmp, x, y, c);
          }
        } else if (u > 63 && u <= 86.5) {
          if (Math.abs(v) <= 9.6) {
            const slot = u > 68 && u < 82.5 && (Math.abs(v - 4.3) < 1.55 || Math.abs(v + 4.3) < 1.55);
            setP(tmp, x, y, slot ? HOLE : sample(MAH, 0.58 + v / 22, 0));
          }
        }
      }
    }
    flush(baseLayer, K_L, K);

    // 6 gold classical tuning knobs (3 per side)
    tmp.fill(0);
    for (const u of [68.5, 75.2, 81.8]) {
      for (const sgn of [-1, 1]) {
        const [mx, my] = toXY(u, sgn * 9.5);
        const [sx, sy] = toXY(u, sgn * 13.0);
        for (let k = 0; k <= 4; k++) {
          setP(tmp, Math.round(mx + (sx - mx) * k / 4), Math.round(my + (sy - my) * k / 4), GOLD[1]);
        }
        for (let dy = -3; dy <= 3; dy++) {
          for (let dx = -3; dx <= 3; dx++) {
            if (dx * dx + dy * dy <= 9) setP(tmp, Math.round(sx + dx), Math.round(sy + dy), sample(GOLD, 0.74 - dx * 0.14 - dy * 0.14, 0));
          }
        }
      }
    }
    flush(baseLayer, K_L, K);
  }
  buildBase();

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    const t = (f / 36) * Math.PI * 2;
    buf.set(baseLayer);

    // 6 crisp guitar strings (3 warm bronze bass + 3 silvery nylon treble)
    for (let i = 0; i < 6; i++) {
      const vB = -6.0 + i * 2.4;
      const pluck = (f + i * 6) % 36;
      const amp = pluck < 10 ? Math.sin(pluck * 2.1) * (1 - pluck / 10) * 2.2 : 0;
      const col = pluck < 4 ? W : i < 3 ? STR_B : STR_T;
      for (let u = -44.5; u <= 61.5; u += 0.6) {
        const env = Math.sin(((u + 44.5) / 106) * Math.PI);
        const [sx, sy] = toXY(u, vB + amp * env);
        setP(buf, Math.round(sx), Math.round(sy), col);
      }
    }

    // Gentle expanding sound-ripple shimmer ring emanating from soundhole
    const rp = f % 36;
    if (rp < 18) {
      const rad = 14 + rp * 1.45;
      const [hx, hy] = toXY(-11.5, 0);
      for (let a = 0; a < 12; a++) {
        if ((a + rp) % 2 === 0 && rp < 15) {
          const ang = a * (Math.PI / 6) + t * 0.5;
          const c = rp < 8 ? W : RING;
          setP(buf, Math.round(hx + Math.cos(ang) * rad), Math.round(hy + Math.sin(ang) * rad), c);
        }
      }
    }

    // Crisp waist sparkle glint
    const p1 = (f + 8) % 36;
    if (p1 < 10) {
      const r = [0, 1, 2, 4, 5, 4, 3, 2, 1, 0][p1];
      setP(buf, 128, 56, W);
      for (let k = 1; k <= r; k++) {
        const c = k > r * 0.5 ? RING : W;
        setP(buf, 128 - k, 56, c); setP(buf, 128 + k, 56, c);
        setP(buf, 128, 56 - k, c); setP(buf, 128, 56 + k, c);
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_classic_guitar_hi;
},
function(){
const inst_silver_flute_hi = (() => {
  // 銀のフルート 164pxハイビット・12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const coordU = new Float32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#1c2036");
  const K_L = rgb("#465378");
  const SIL = ["#323c54", "#515f7c", "#7484a3", "#98a9c4", "#bccbe3", "#dce6f5", "#f0f5fc", "#ffffff"].map(rgb);
  const GOLD = ["#704914", "#ad7824", "#e3b046", "#fff0a0"].map(rgb);
  const BORE = rgb("#121526");
  const W = rgb("#ffffff");
  const ICE = rgb("#ccf2ff");

  // Diagonal concert silver flute from lower-left foot joint to upper-right crown
  const ANG = -0.785398;
  const CA = Math.cos(ANG), SA = Math.sin(ANG);

  function toScreen(u, v) { return [82 + u * CA - v * SA, 82 + u * SA + v * CA]; }
  function fromScreen(sx, sy) {
    const dx = sx - 82, dy = sy - 82;
    return [dx * CA + dy * SA, -dx * SA + dy * CA];
  }
  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function flush(target, edgeL, edgeD) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    tmp.fill(0);
  }

  function buildFlute() {
    baseLayer.fill(0);
    tmp.fill(0);
    coordU.fill(-999);

    // Sleek main sterling-silver tube with barrel joint rings (-80..+80)
    for (let y = 10; y <= 154; y++) {
      for (let x = 10; x <= 154; x++) {
        const [u, v] = fromScreen(x, y);
        if (u < -81 || u > 83) continue;
        const isJoint = Math.abs(u + 44) < 2.8 || Math.abs(u - 29) < 2.8 || Math.abs(u - 78) < 2.6;
        const isCrown = u > 80.5;
        const hw = isCrown ? 5.6 : isJoint ? 11.4 : u > 75 ? 10.2 : 9.4;
        if (Math.abs(v) > hw) continue;
        const vn = v / hw;
        let l = 0.56 - vn * 0.44;
        if (vn > -0.45 && vn < -0.15) l += 0.24; // crisp mirror tube reflection
        if (vn > 0.72) l = 0.34; // cool sky-bounce along underside edge
        if (isJoint && Math.abs(u + 44) > 1.8 && Math.abs(u - 29) > 1.8) l -= 0.16;
        if (u < -79.5 && Math.abs(v) < 6.4) {
          setP(tmp, x, y, BORE);
          continue;
        }
        setP(tmp, x, y, sample(SIL, l, bayer(x, y) * 0.2));
        coordU[y * N + x] = u;
      }
    }

    // Raised oval embouchure lip plate & crisp blow hole on headjoint
    for (let y = 18; y <= 66; y++) {
      for (let x = 96; x <= 144; x++) {
        const [u, v] = fromScreen(x, y);
        const d = ((u - 53) / 11.5) ** 2 + ((v + 5.2) / 6.6) ** 2;
        if (d <= 1) {
          if (d < 0.22) setP(tmp, x, y, BORE);
          else {
            setP(tmp, x, y, sample(SIL, 0.72 - (v + 5.2) * 0.06, 0));
            coordU[y * N + x] = u;
          }
        }
      }
    }

    // Parallel keywork hinge rod + shadow track running cleanly alongside tube
    for (let u = -72; u <= 24; u += 0.5) {
      const [sx1, sy1] = toScreen(u, -12.6);
      const [sx2, sy2] = toScreen(u, -11.4);
      const [sx3, sy3] = toScreen(u, -10.2);
      setP(tmp, Math.round(sx1), Math.round(sy1), SIL[5]);
      setP(tmp, Math.round(sx2), Math.round(sy2), SIL[3]);
      setP(tmp, Math.round(sx3), Math.round(sy3), SIL[0]);
      const xi = Math.round(sx1), yi = Math.round(sy1);
      if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) coordU[yi * N + xi] = u;
    }

    // Raised silver circular cup keys + subtle 14k gold hinge pivot posts
    const keys = [-68, -57, -32, -21, -10, 1, 12, 22.5];
    for (let i = 0; i < keys.length; i++) {
      const ku = keys[i];
      const kr = i < 2 ? 6.0 : 5.5;
      for (let du = -kr; du <= kr; du += 0.5) {
        for (let dv = -kr; dv <= kr; dv += 0.5) {
          const d = Math.hypot(du, dv) / kr;
          if (d > 1) continue;
          const [sx, sy] = toScreen(ku + du, -3.5 + dv);
          let col;
          if (d > 0.78) col = dv < 0 ? SIL[5] : SIL[0];
          else col = sample(SIL, 0.76 - (du + dv) / (kr * 2.2), 0);
          setP(tmp, Math.round(sx), Math.round(sy), col);
          const xi = Math.round(sx), yi = Math.round(sy);
          if (xi >= 4 && yi >= 4 && xi < N - 4 && yi < N - 4) coordU[yi * N + xi] = ku;
        }
      }
      // Tiny golden pivot accent on alternating posts
      if (i % 2 === 0) {
        const [gx, gy] = toScreen(ku, -12.8);
        setP(tmp, Math.round(gx), Math.round(gy), GOLD[3]);
        setP(tmp, Math.round(gx) + 1, Math.round(gy), GOLD[2]);
        setP(tmp, Math.round(gx), Math.round(gy) + 1, GOLD[1]);
      }
    }

    // Foot-joint pinky spatula levers
    for (let u = -52; u <= -43; u += 0.5) {
      const [sx, sy] = toScreen(u, 11.4);
      setP(tmp, Math.round(sx), Math.round(sy), SIL[5]);
      setP(tmp, Math.round(sx), Math.round(sy) + 1, SIL[2]);
    }
    flush(baseLayer, K_L, K);
  }
  buildFlute();

  function drawStar(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.5 ? ICE : W;
      setP(buf, x - k, y, c); setP(buf, x + k, y, c);
      setP(buf, x, y - k, c); setP(buf, x, y + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sweep = -94 + (f / 48) * 196;
    buf.set(baseLayer);

    // Sleek bright silver reflection sweep gliding end-to-end
    for (let y = 10; y <= 154; y++) {
      const row = y * N;
      for (let x = 10; x <= 154; x++) {
        const u = coordU[row + x];
        if (u < -900) continue;
        const d = Math.abs(u - sweep);
        if (d < 13) {
          buf[row + x] = d < 5.5 ? W : SIL[6];
        }
      }
    }

    const s1 = (f + 4) % 48;
    if (s1 < 12) drawStar(122, 42, [0, 1, 2, 4, 5, 4, 3, 2, 1, 1, 0, 0][s1]);
    const s2 = (f + 24) % 48;
    if (s2 < 12) drawStar(52, 102, [0, 1, 2, 4, 4, 3, 2, 2, 1, 0, 0, 0][s2]);
    const s3 = (f + 36) % 48;
    if (s3 < 10) drawStar(88, 62, [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][s3]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_silver_flute_hi;
},
function(){
const inst_alto_sax_hi = (() => {
  // アルトサックス 164pxハイビット・12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseLayer = new Uint32Array(N * N);
  const sheenT = new Float32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#2b1614");
  const K_L = rgb("#663414");
  const GOLD = ["#592c0c", "#854513", "#b56819", "#dc8f1f", "#f2b830", "#fcdc5f", "#fff09c", "#fffde8"].map(rgb);
  const BELL_IN = ["#261009", "#4a200e", "#703413", "#994c19"].map(rgb);
  const MP = ["#1a192a", "#2f314a", "#4e5370", "#737b9c"].map(rgb);
  const PEARL = ["#98bdd4", "#cce7f5", "#e8f8ff", "#ffffff"].map(rgb);
  const W = rgb("#ffffff");
  const YL = rgb("#fff285");

  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function flush(target, edgeL, edgeD) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    tmp.fill(0);
  }

  function tube(pts, radii, isDark, tStart, tSpan) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const r0 = radii[i], r1 = radii[i + 1];
      const segs = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const cx = x0 + (x1 - x0) * u, cy = y0 + (y1 - y0) * u;
        const r = r0 + (r1 - r0) * u;
        const tg = tStart + ((i + u) / (pts.length - 1)) * tSpan;
        const R = Math.ceil(r + 1);
        for (let dy = -R; dy <= R; dy++) {
          for (let dx = -R; dx <= R; dx++) {
            const d = Math.hypot(dx, dy) / r;
            if (d > 1) continue;
            const px = Math.round(cx + dx), py = Math.round(cy + dy);
            if (isDark) {
              const l = 0.45 - (dx / r) * 0.25 - (dy / r) * 0.35;
              setP(tmp, px, py, sample(MP, l, 0));
            } else {
              const nx = dx / r, ny = dy / r;
              let l = 0.56 - nx * 0.34 - ny * 0.24;
              if (nx < -0.25 && nx > -0.68) l += 0.16; // brass mirror band
              if (nx > 0.65) l = 0.36; // warm bounce reflection
              setP(tmp, px, py, sample(GOLD, l, bayer(px, py) * 0.18));
              if (px >= 4 && py >= 4 && px < N - 4 && py < N - 4) sheenT[py * N + px] = tg;
            }
          }
        }
      }
    }
  }

  function buildSax() {
    baseLayer.fill(0);
    tmp.fill(0);
    sheenT.fill(-1);

    // Sculpted alto sax J-body spine
    const bodyPts = [
      [70, 41], [72, 68], [75, 99], [77, 121],
      [85, 134], [99, 137], [112, 129], [117, 109],
      [117, 84], [119, 62]
    ];
    const bodyRad = [7.2, 8.8, 10.6, 12.0, 12.8, 13.4, 13.2, 14.2, 17.6, 23.8];

    const neckPts = [[45, 31], [58, 25], [70, 29], [70, 41]];
    const neckRad = [4.4, 4.9, 5.8, 6.8];

    tube(bodyPts, bodyRad, false, 0.22, 0.78);
    tube(neckPts, neckRad, false, 0.0, 0.22);

    // Ebony mouthpiece + brass ligature band
    tube([[31, 34], [45, 31]], [4.2, 5.1], true, -1, 0);
    for (let y = 26; y <= 36; y++) {
      for (let x = 44; x <= 47; x++) {
        setP(tmp, x, y, sample(GOLD, 0.78 - (y - 26) * 0.06, 0));
      }
    }

    // Wide flared brass bell rim + warm shadowed deep interior cavity
    const bx = 119, by = 59;
    for (let dy = -14; dy <= 14; dy++) {
      for (let dx = -28; dx <= 28; dx++) {
        const u = dx / 27.2, v = dy / 10.2;
        const d = u * u + v * v;
        if (d > 1) continue;
        if (d > 0.68) {
          const rimL = (u < 0.12 || v > 0.25) ? 0.78 - u * 0.16 : 0.44;
          setP(tmp, bx + dx, by + dy, sample(GOLD, rimL, 0));
          const px = bx + dx, py = by + dy;
          if (px >= 4 && py >= 4 && px < N - 4 && py < N - 4) sheenT[py * N + px] = 0.96;
        } else {
          const holeL = d < 0.34 ? 0.08 : 0.32 + (1 - d) * 0.32 - v * 0.18;
          setP(tmp, bx + dx, by + dy, sample(BELL_IN, holeL, bayer(bx + dx, by + dy) * 0.22));
          const px = bx + dx, py = by + dy;
          if (px >= 4 && py >= 4 && px < N - 4 && py < N - 4) sheenT[py * N + px] = -1;
        }
      }
    }
    // Rolled specular highlight lip along front edge of bell
    for (let dx = -24; dx <= 23; dx++) {
      const yo = Math.round(Math.sqrt(Math.max(0, 1 - (dx / 27) ** 2)) * 9.5);
      setP(tmp, bx + dx, by + yo, dx < -5 ? W : GOLD[6]);
      setP(tmp, bx + dx, by + yo + 1, GOLD[4]);
    }

    // Body-to-bell brass brace strut & vertical octave rod
    for (let x = 84; x <= 104; x++) {
      setP(tmp, x, 89, GOLD[5]);
      setP(tmp, x, 90, GOLD[3]);
      setP(tmp, x, 91, GOLD[1]);
    }
    for (let y = 50; y <= 112; y++) {
      const rx = 61 + Math.floor((y - 50) * 0.09);
      setP(tmp, rx, y, GOLD[4]);
      setP(tmp, rx + 1, y, GOLD[1]);
    }

    // Iridescent mother-of-pearl key touches running down the main body
    for (const [kx, ky] of [[66, 56], [68, 68], [69, 80], [71, 94], [72, 107], [83, 123]]) {
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9) {
            setP(tmp, kx + dx, ky + dy, dx * dx + dy * dy >= 6 ? GOLD[1] : sample(PEARL, 0.72 - dx * 0.14 - dy * 0.14, 0));
          }
        }
      }
    }

    // Ornate brass bow key cups on curved lower guard
    for (const [gx, gy] of [[103, 132], [114, 119], [113, 102]]) {
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= 4) setP(tmp, gx + dx, gy + dy, sample(GOLD, d > 3 ? 0.25 : 0.76 - dx * 0.08 - dy * 0.08, 0));
        }
      }
    }
    flush(baseLayer, K_L, K);
  }
  buildSax();

  function drawStar(x, y, r) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    setP(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k > r * 0.5 ? YL : W;
      setP(buf, x - k, y, c); setP(buf, x + k, y, c);
      setP(buf, x, y - k, c); setP(buf, x, y + k, c);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const sheen = (f / 48 + 0.34) % 1;
    buf.set(baseLayer);

    // Narrow crisp golden highlight sweep travelling smoothly around the J-body
    for (let y = 20; y <= 148; y++) {
      const row = y * N;
      for (let x = 36; x <= 148; x++) {
        const tg = sheenT[row + x];
        if (tg < 0) continue;
        let d = Math.abs(tg - sheen);
        if (d > 0.5) d = 1 - d;
        if (d < 0.055) {
          buf[row + x] = d < 0.020 ? W : GOLD[6];
        }
      }
    }

    // Floating warm musical light motes rising from bell opening
    const motes = [
      { ox: 112, off: 0, s: 5 },
      { ox: 127, off: 16, s: -4 },
      { ox: 119, off: 32, s: 3.5 }
    ];
    for (const m of motes) {
      const p = (f + m.off) % 48;
      if (p < 30) {
        const u = p / 30;
        const my = Math.round(48 - u * 28);
        const mx = Math.round(m.ox + Math.sin(u * Math.PI * 2) * m.s);
        if (u > 0.2 && u < 0.72) drawStar(mx, my, u > 0.35 && u < 0.58 ? 3 : 2);
        else setP(buf, mx, my, YL);
      }
    }

    const s1 = (f + 10) % 48;
    if (s1 < 12) drawStar(95, 62, [0, 1, 2, 4, 5, 4, 3, 2, 1, 1, 0, 0][s1]);
    const s2 = (f + 32) % 48;
    if (s2 < 10) drawStar(95, 138, [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][s2]);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_alto_sax_hi;
},
function(){
const inst_drum_stick_snare_hi = (() => {
  // 小太鼓とバチ 164pxハイビット・12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#241422");
  const K_L = rgb("#522534");
  const RED = ["#4f0c1d", "#781426", "#a81f2e", "#d1323d", "#ec5556", "#ff897d", "#ffc2b8"].map(rgb);
  const CHROME = ["#323a52", "#515f7d", "#7b8ba8", "#aab8cf", "#d6e0f0", "#f2f6fc", "#ffffff"].map(rgb);
  const HEAD = ["#a8a3bf", "#c9c6db", "#e3e1f0", "#f3f2fa", "#ffffff"].map(rgb);
  const STICK = ["#663c1c", "#8c572b", "#b87a3d", "#dc9f58", "#f4c882", "#ffe6b3"].map(rgb);
  const W = rgb("#ffffff");
  const SPARK = rgb("#ffea75");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) {
      arr[y * N + x] = c;
      if (arr === tmp) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function flush(target, edgeL, edgeD) {
    if (bx1 < bx0) return;
    const xA = Math.max(3, bx0 - 1), xB = Math.min(N - 4, bx1 + 1);
    const yA = Math.max(3, by0 - 1), yB = Math.min(N - 4, by1 + 1);
    for (let y = yA; y <= yB; y++) {
      const row = y * N;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  // Pre-bake static marching snare drum at two dip positions (0 and 2px) for blazing frame speed!
  const drumSprites = [new Uint32Array(N * N), new Uint32Array(N * N)];
  function bakeDrum(dest, dip) {
    const rx = 59, ry = 24.5;
    const topY = 74 + dip, botY = 121;
    buf.fill(0);

    // Lower chrome counter-hoop rim
    for (let y = botY - 5; y <= botY + 26; y++) {
      for (let x = 82 - rx; x <= 82 + rx; x++) {
        const u = (x - 82) / rx;
        const arcY = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (ry * 0.90);
        if (Math.abs(y - arcY) <= 5.2) {
          const l = (y < arcY ? 0.68 : 0.36) - u * 0.32;
          setP(tmp, x, y, sample(CHROME, l, bayer(x, y) * 0.16));
        }
      }
    }

    // Glossy lacquered cherry-red wooden shell with subtle sheen & top rim shadow
    for (let y = topY + 4; y <= botY + 22; y++) {
      for (let x = 82 - rx; x <= 82 + rx; x++) {
        const u = (x - 82) / rx;
        if (Math.abs(u) > 0.98) continue;
        const fTop = topY + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        const fBot = botY + Math.sqrt(Math.max(0, 1 - u * u)) * (ry * 0.88) - 2;
        if (y < fTop || y > fBot) continue;
        const veneer = Math.sin(y * 0.95) * 0.03;
        let l = 0.56 - u * 0.38 - ((y - fTop) / 50) * 0.12 + veneer;
        if (u > -0.68 && u < -0.46) l += 0.28; // crisp glossy lacquer band
        else if (u > -0.42 && u < -0.35) l += 0.10;
        if (u > 0.62) l += 0.10; // subtle bounce light on right shell curve
        if (y < fTop + 5.5) l -= 0.24 * (1 - (y - fTop) / 5.5);
        setP(tmp, x, y, sample(RED, l, bayer(x, y) * 0.24));
      }
    }

    // 5 chrome tension rods & sculpted oval center lugs
    for (const u of [-0.82, -0.44, 0, 0.44, 0.82]) {
      const lx = Math.round(82 + u * rx);
      const y0 = Math.round(topY + Math.sqrt(Math.max(0, 1 - u * u)) * ry) + 2;
      const y1 = Math.round(botY + Math.sqrt(Math.max(0, 1 - u * u)) * (ry * 0.88)) - 2;
      for (let y = y0; y <= y1; y++) {
        setP(tmp, lx - 1, y, u < 0.1 ? CHROME[5] : CHROME[3]);
        setP(tmp, lx, y, u < 0.1 ? CHROME[6] : CHROME[4]);
        setP(tmp, lx + 1, y, CHROME[1]);
        setP(tmp, lx + 2, y, CHROME[0]);
      }
      const my = Math.round((y0 + y1) * 0.5);
      for (let dy = -6; dy <= 6; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if ((dx / 3.4) ** 2 + (dy / 6.2) ** 2 <= 1) {
            const l = 0.68 - dx * 0.14 - dy * 0.05;
            setP(tmp, lx + dx, my + dy, sample(CHROME, l, 0));
          }
        }
      }
    }

    // Taut coated-white snare drumhead ellipse with subtle wear sheen
    for (let y = Math.floor(topY - ry - 1); y <= Math.ceil(topY + ry + 1); y++) {
      for (let x = 82 - rx; x <= 82 + rx; x++) {
        const u = (x - 82) / (rx - 2.6);
        const v = (y - topY) / (ry - 2.6);
        const d = u * u + v * v;
        if (d <= 1) {
          const grain = (hash2(x, y) - 0.5) * 0.05;
          let l = 0.72 - u * 0.18 - v * 0.14 + grain;
          if (d > 0.78) l -= 0.24 * ((d - 0.78) / 0.22);
          if (dip > 0 && d < 0.22) l -= 0.22;
          setP(tmp, x, y, sample(HEAD, l, bayer(x, y) * 0.2));
        }
      }
    }

    // Upper gleaming chrome counter-hoop rim
    for (let y = Math.floor(topY - ry - 4); y <= Math.ceil(topY + ry + 6); y++) {
      for (let x = 82 - rx - 2; x <= 82 + rx + 2; x++) {
        const u = (x - 82) / rx;
        const v = (y - topY) / ry;
        const d = Math.hypot(u, v);
        if (d >= 0.87 && d <= 1.05) {
          const l = 0.62 - u * 0.28 - v * 0.18;
          setP(tmp, x, y, sample(CHROME, l, 0));
        } else if (v > 0 && Math.abs(u) <= 1.0) {
          const frontArc = topY + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
          if (y >= frontArc - 1 && y <= frontArc + 5.5) {
            const l = (y < frontArc + 1.5 ? 0.82 : 0.44) - u * 0.28;
            setP(tmp, x, y, sample(CHROME, l, 0));
          }
        }
      }
    }
    flush(dest, K_L, K);
  }
  bakeDrum(drumSprites[0], 0);
  bakeDrum(drumSprites[1], 3);

  function drawStick(tx, ty, bx, by) {
    const len = Math.max(1, Math.ceil(Math.hypot(bx - tx, by - ty) * 1.4));
    for (let i = 0; i <= len; i++) {
      const u = i / len;
      const cx = tx + (bx - tx) * u;
      const cy = ty + (by - ty) * u;
      const r = u < 0.08 ? 4.8 : u < 0.24 ? 2.8 + (u - 0.08) * 7.5 : 4.0 + u * 1.5;
      const R = Math.ceil(r + 1);
      for (let dy = -R; dy <= R; dy++) {
        for (let dx = -R; dx <= R; dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const l = 0.68 - (dx / r) * 0.25 - (dy / r) * 0.30;
            setP(tmp, Math.round(cx + dx), Math.round(cy + dy), sample(STICK, l, bayer(Math.round(cx + dx), Math.round(cy + dy)) * 0.14));
          }
        }
      }
    }
    flush(buf, K_L, K);
  }

  function liftOf(p) {
    if (p < 3) return 0;
    if (p < 14) return Math.sin(((p - 3) / 11) * Math.PI) * 26;
    return Math.sin(((p - 14) / 18) * Math.PI) * 14;
  }

  function ripple(p, rx0, ry0) {
    if (p < 8) {
      const rad = 6 + p * 3.8;
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        setP(buf, Math.round(rx0 + Math.cos(ang) * rad), Math.round(ry0 + Math.sin(ang) * rad * 0.44), p < 3 ? SPARK : CHROME[3]);
      }
    }
    if (p < 5) {
      const len = 7 + p * 2.5;
      for (let k = 0; k < 2; k++) {
        setP(buf, Math.round(rx0 - len - k), Math.round(ry0 - len * 0.65), SPARK);
        setP(buf, Math.round(rx0 + len + k), Math.round(ry0 - len * 0.65), SPARK);
        setP(buf, Math.round(rx0), Math.round(ry0 - len - k), W);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 32) + 32) % 32;
    const pL = f;
    const pR = (f + 16) % 32;
    const lLift = liftOf(pL);
    const rLift = liftOf(pR);
    const dip = (pL < 3 || pR < 3) ? 1 : 0;
    const topY = 74 + (dip ? 3 : 0);

    buf.set(drumSprites[dip]);

    ripple(pL, 74, topY);
    ripple(pR, 90, topY);

    // Crossed maple drumsticks alternating crisp taps ("ton-ton!")
    drawStick(74, topY - lLift * 0.85, 22, 30 - lLift * 0.25);
    drawStick(90, topY - rLift * 0.85, 142, 30 - rLift * 0.25);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_drum_stick_snare_hi;
},
function(){
const inst_electric_keyboard_hi = (() => {
  // 電子キーボード 164pxハイビット・12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const bodyLayer = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) arr[y * N + x] = c;
  }
  function rect(arr, x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) setP(arr, x + i, y + j, c);
  }

  const K = rgb("#141224");
  const K_L = rgb("#3a4468");
  const BODY = ["#191d30", "#262d47", "#364060", "#4d5a82", "#6e7fa8", "#96a6cc"].map(rgb);
  const GRILL = rgb("#121524");
  const LCD = ["#0c2336", "#164663", "#2b8ab0", "#4fd6ff", "#baf6ff"].map(rgb);
  const WHITE = ["#8a97b5", "#bcc7dc", "#e2e9f5", "#f5f8fc", "#ffffff"].map(rgb);
  const BLACK = ["#101220", "#1f2438", "#353c59", "#5c668c"].map(rgb);
  const LEDS_OFF = ["#4f1d28", "#5c4618", "#1d4a33", "#1a3f59", "#422259"].map(rgb);
  const LEDS_ON = ["#ff5969", "#ffe04d", "#4ef290", "#4ae0ff", "#d87aff"].map(rgb);
  const W = rgb("#ffffff");

  const x0 = 14, x1 = 150;
  const topY = 44, midY = 82, botY = 122;

  function buildBody() {
    bodyLayer.fill(0);
    tmp.fill(0);

    // Sleek angled synthesizer chassis with chamfered end-cheeks
    for (let y = topY; y <= botY; y++) {
      const flare = y < midY ? Math.floor((midY - y) * 0.14) : 0;
      const lx = x0 + flare, rx = x1 - flare;
      for (let x = lx; x <= rx; x++) {
        let col = BODY[1];
        if (y === topY || y === topY + 1) col = BODY[5];
        else if (y === topY + 2) col = BODY[4];
        else if (y < midY - 4) col = x < 82 ? BODY[2] : BODY[1];
        else if (y < midY) col = BODY[0];
        else if (y >= botY - 4) col = BODY[0];
        // Sculpted metallic end-cheek bezels
        if (x <= lx + 5) col = y <= topY + 3 ? BODY[5] : BODY[3];
        else if (x === lx + 6) col = BODY[0];
        if (x >= rx - 5) col = BODY[0];
        else if (x === rx - 6) col = BODY[2];
        setP(tmp, x, y, col);
      }
    }

    // Left & right perforated stereo speaker grilles
    for (const gx of [25, 117]) {
      for (let y = 50; y <= 74; y += 3) {
        for (let x = gx; x <= gx + 20; x += 3) {
          rect(tmp, x, y, 2, 2, GRILL);
          setP(tmp, x + 2, y, BODY[2]);
        }
      }
    }

    // Pitch bend & modulation wheels on left control deck
    rect(tmp, 50, 54, 7, 16, BODY[0]);
    rect(tmp, 51, 56, 5, 12, BODY[2]);
    rect(tmp, 51, 60, 5, 2, BODY[5]);

    // Recessed LCD display frame
    rect(tmp, 63, 51, 38, 17, BODY[0]);
    rect(tmp, 65, 53, 34, 13, LCD[0]);

    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) bodyLayer[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          bodyLayer[i] = dark ? K : K_L;
        }
      }
    }
    tmp.fill(0);
  }
  buildBody();

  const keyStart = 21;
  const numW = 13;
  const keyW = 9; // 13*9 = 117px (21..137), crisp spacious ivory keys
  const keyTop = 83;
  const keyH = 34;
  const ledX = [56, 68, 80, 92, 104];
  const blackSlots = [0, 1, 3, 4, 5, 7, 8, 10, 11];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.set(bodyLayer);

    // Live animated cyan LCD waveform visualizer inside display
    for (let i = 0; i < 15; i++) {
      const h = 2 + Math.round((Math.sin(f * 0.35 + i * 0.72) * 0.5 + 0.5) * 9);
      for (let j = 0; j < h; j++) {
        const c = j === h - 1 ? LCD[4] : j > h * 0.55 ? LCD[3] : LCD[2];
        setP(buf, 67 + i * 2, 64 - j, c);
        setP(buf, 68 + i * 2, 64 - j, j === h - 1 ? LCD[4] : LCD[2]);
      }
    }

    // 5 colorful backlit control LEDs chasing smoothly left to right
    const activeLed = Math.floor((f / 48) * 10) % 5;
    for (let i = 0; i < 5; i++) {
      const on = i === activeLed || (i === (activeLed + 4) % 5 && (f % 4) < 2);
      rect(buf, ledX[i], 72, 8, 5, on ? LEDS_ON[i] : LEDS_OFF[i]);
      if (on) {
        rect(buf, ledX[i] + 1, 73, 6, 2, W);
        rect(buf, ledX[i] + 1, 75, 6, 1, LEDS_ON[i]);
      }
    }

    // 13 glossy white piano keys undulating in smooth playing wave
    const wavePos = (f / 48) * (numW + 2) - 1;
    for (let i = 0; i < numW; i++) {
      const kx = keyStart + i * keyW;
      const dist = Math.abs(i - wavePos);
      const press = dist < 1.1 ? 3 : dist < 1.9 ? 1 : 0;
      for (let dy = 0; dy < keyH; dy++) {
        for (let dx = 0; dx < keyW - 1; dx++) {
          let kcol;
          if (dy >= keyH - 4 + Math.min(2, press)) kcol = WHITE[0];
          else if (press === 3) kcol = dy < 6 ? WHITE[0] : WHITE[1];
          else if (press === 1) kcol = WHITE[2];
          else kcol = dy < 3 ? WHITE[2] : (dx === 0 ? WHITE[4] : WHITE[3]);
          if (dy === keyH - 6 && press === 0 && dx >= 2 && dx <= 5) kcol = W;
          setP(buf, kx + dx, keyTop + dy + (press ? 1 : 0), kcol);
        }
        setP(buf, kx + keyW - 1, keyTop + dy, K);
      }
      if (press === 3) {
        rect(buf, kx + 2, keyTop + 23, 4, 4, LEDS_ON[activeLed]);
        setP(buf, kx + 3, keyTop + 24, W);
      }
    }

    // Raised ebony sharp/flat keys in authentic 2-3-2-3 octave layout
    for (const s of blackSlots) {
      const bx = keyStart + (s + 1) * keyW - 3;
      const pressB = Math.abs(s + 0.5 - wavePos) < 0.78 ? 2 : 0;
      for (let dy = 0; dy < 20; dy++) {
        for (let dx = 0; dx < 5; dx++) {
          let bc;
          if (dy === 18 || dy === 19) bc = BLACK[3];
          else if (dy === 1 || dy === 2) bc = !pressB && dx === 1 ? BLACK[3] : BLACK[1];
          else if (dx === 0 || dx === 4) bc = BLACK[0];
          else bc = pressB ? BLACK[2] : (dx === 2 ? BLACK[1] : BLACK[0]);
          setP(buf, bx + dx, keyTop + dy + pressB, bc);
        }
      }
    }

    // Tiny joyful color-matched musical note spark floating above active key
    const mx = keyStart + Math.max(6, Math.min(112, Math.round(wavePos * keyW + 4)));
    const bob = Math.round(Math.sin((f / 48) * Math.PI * 8) * 3);
    const mc = LEDS_ON[activeLed];
    rect(buf, mx, 32 - bob, 3, 3, mc);
    rect(buf, mx + 2, 24 - bob, 2, 9, mc);
    rect(buf, mx + 4, 24 - bob, 4, 2, mc);
    setP(buf, mx, 32 - bob, W);

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_electric_keyboard_hi;
},
function(){
const inst_hand_tambourine_hi = (() => {
  // 赤いタンバリン 164pxハイビット・12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#28131f");
  const K_L = rgb("#5e1c30");
  const RED = ["#520e21", "#7a162b", "#ab2138", "#d43648", "#f05c65", "#ff948f", "#ffc9c2"].map(rgb);
  const PARCH = ["#a6988b", "#c4b6a6", "#dfd4c4", "#f2eadb", "#fcf7ee", "#ffffff"].map(rgb);
  const SIL = ["#354059", "#5c6d8a", "#8ea0bd", "#c2d2e8", "#eef5ff", "#ffffff"].map(rgb);
  const W = rgb("#ffffff");
  const GOLD = rgb("#ffe66b");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) {
      arr[y * N + x] = c;
      if (arr === tmp) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function flush(target, edgeL, edgeD) {
    if (bx1 < bx0) return;
    const xA = Math.max(3, bx0 - 1), xB = Math.min(N - 4, bx1 + 1);
    const yA = Math.max(3, by0 - 1), yB = Math.min(N - 4, by1 + 1);
    for (let y = yA; y <= yB; y++) {
      const row = y * N;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function drawJingle(cx, cy, ang, flash) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (const shift of [-3.4, 3.4]) {
      for (let u = -9.5; u <= 9.5; u += 0.65) {
        for (let v = -3.6; v <= 3.6; v += 0.65) {
          if ((u / 9.5) ** 2 + (v / 3.6) ** 2 > 1) continue;
          const px0 = Math.round(cx + u * ca - (v + shift) * sa);
          const py0 = Math.round(cy + u * sa + (v + shift) * ca);
          const l = flash ? (Math.abs(u) < 4.5 ? 1.0 : 0.78) : clamp(0.62 - v * 0.14 - u * 0.04, 0.1, 0.9);
          setP(tmp, px0, py0, sample(SIL, l, 0));
        }
      }
    }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      setP(tmp, Math.round(cx + dx), Math.round(cy + dy), SIL[0]);
    }
  }

  // Bake crisp tambourine poses for snappy zero-lag animation (<0.4ms/frame!)
  const shakeTable = [
    -4.5, 4.8, -3.8, 2.8, -1.2, 0, 0, 0,
     0,   0,    0,   0,  -4.6, 4.2, -2.8, 1.6,
     0,   0,    0,   0,   0,   0,   0,   0
  ];
  const jAngles = [-2.6, -1.85, -1.05, -0.25, 0.75, 2.35];

  function renderPose(sx, sy, isShaking, f) {
    buf.fill(0);
    const cx = 82 + sx, cy = 78 + sy;
    const tilt = -0.28 + sx * 0.012;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const rx = 51.5, ry = 37.5, depth = 19.0;

    function rot(u, v) { return [cx + u * ct - v * st, cy + u * st + v * ct]; }

    // Thick extruded cherry-red wooden shell with curved thumb cutout grip
    for (let u = -rx; u <= rx; u += 0.65) {
      const arcV = Math.sqrt(Math.max(0, 1 - (u / rx) ** 2)) * ry;
      for (let dv = 0; dv <= depth; dv += 0.65) {
        if (Math.abs(u) < 13 && dv > 5 && dv < 16 && (u / 13) ** 2 + ((dv - 10.5) / 5.6) ** 2 < 1) continue;
        const [x, y] = rot(u, arcV + dv);
        let l = 0.56 - (u / rx) * 0.34 - (dv / depth) * 0.32;
        if (u > -34 && u < -20 && dv < depth - 4) l += 0.22;
        setP(tmp, Math.round(x), Math.round(y), sample(RED, l, bayer(Math.round(x), Math.round(y)) * 0.2));
      }
    }

    // Oval wooden rim ring + taut warm parchment calfskin drumhead
    for (let v = -ry - 1; v <= ry + 1; v += 0.65) {
      for (let u = -rx - 1; u <= rx + 1; u += 0.65) {
        const d = Math.hypot(u / rx, v / ry);
        if (d > 1) continue;
        const [x, y] = rot(u, v);
        const xi = Math.round(x), yi = Math.round(y);
        if (d > 0.78) {
          let l = 0.64 - (u / rx) * 0.28 - (v / ry) * 0.22;
          if (d < 0.84) l -= 0.24;
          setP(tmp, xi, yi, sample(RED, l, bayer(xi, yi) * 0.18));
        } else {
          const grain = (hash2(xi, yi) - 0.5) * 0.05;
          let l = 0.68 - (u / rx) * 0.18 - (v / ry) * 0.14 + grain;
          if (d > 0.66) l -= 0.18 * ((d - 0.66) / 0.12);
          if (isShaking && Math.abs(d - 0.35) < 0.06) l += 0.16;
          setP(tmp, xi, yi, sample(PARCH, l, bayer(xi, yi) * 0.18));
        }
      }
    }

    // Glossy white highlight arc along upper-left red rim
    for (let a = -2.42; a <= -1.18; a += 0.06) {
      const [hx, hy] = rot(Math.cos(a) * rx * 0.88, Math.sin(a) * ry * 0.88);
      setP(tmp, Math.round(hx), Math.round(hy), a > -1.92 && a < -1.48 ? W : RED[6]);
      setP(tmp, Math.round(hx), Math.round(hy) + 1, RED[5]);
    }

    // 6 recessed gleaming double-stacked silver jingle zil pairs
    for (let i = 0; i < jAngles.length; i++) {
      const ja = jAngles[i];
      const [jx, jy] = rot(Math.cos(ja) * (rx - 2.0), Math.sin(ja) * (ry - 1.5) + (ja > 0 ? 10.0 : 1.0));
      drawJingle(jx, jy, ja + Math.PI * 0.5 + tilt, isShaking && ((f + i) % 2 === 0));
    }
    flush(buf, K_L, K);

    // Lively acoustic shimmer arcs + sparkle glints when shaken ("shan-shan!")
    if (isShaking) {
      for (const sgn of [-1, 1]) {
        const ax = Math.round(cx + sgn * 58);
        const ay = Math.round(cy - 10 + (f % 3) * 2);
        for (let k = -9; k <= 9; k++) {
          const curve = Math.round(Math.cos((k / 9) * 1.3) * 4);
          setP(buf, ax + sgn * curve, ay + k, Math.abs(k) < 5 ? W : GOLD);
          setP(buf, ax + sgn * (curve + 5), ay + Math.round(k * 0.7), GOLD);
        }
      }
    }

    // Crisp idle glint on left rim
    const sp = f % 24;
    if (sp < 8) {
      const r = [0, 1, 2, 4, 3, 2, 1, 0][sp];
      const gx = 36, gy = 52;
      setP(buf, gx, gy, W);
      for (let k = 1; k <= r; k++) {
        const c = k > r * 0.5 ? GOLD : W;
        setP(buf, gx - k, gy, c); setP(buf, gx + k, gy, c);
        setP(buf, gx, gy - k, c); setP(buf, gx, gy + k, c);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 24) + 24) % 24;
    const sx = shakeTable[f];
    const sy = Math.abs(sx) > 2.2 ? -1.5 : 0;
    renderPose(sx, sy, Math.abs(sx) > 1.0, f);
    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_hand_tambourine_hi;
},
function(){
const inst_wood_xylophone_hi = (() => {
  // 卓上木琴 164pxハイビット・12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const frameLayer = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#24131f");
  const K_L = rgb("#522a1e");
  const WOOD = ["#381c13", "#5c301c", "#854b2c", "#b06c40", "#d4905c"].map(rgb);
  const PIN = ["#4d361c", "#b88930", "#f5ce69", "#fff5b8"].map(rgb);
  const SHAFT = ["#7a4d26", "#a8703c", "#d69c60", "#f2c68a"].map(rgb);
  const BALL = ["#6b1120", "#a31e2c", "#db3b3f", "#fa6b64", "#ffb0a6"].map(rgb);
  const W = rgb("#ffffff");

  // Vibrant 8-bar rainbow resonator scale [shadow, mid, lit, bright]
  const BARS = [
    ["#851726", "#c92c38", "#f05456", "#ff9994"],
    ["#943a12", "#de641c", "#fa943e", "#ffd085"],
    ["#966b12", "#e0ad1f", "#fad648", "#fff59c"],
    ["#1e6331", "#38a34f", "#64d66b", "#b2f59f"],
    ["#135861", "#24a3a3", "#4cd4cf", "#a6f5ed"],
    ["#173a7a", "#2b6cd9", "#5ca3fa", "#b0d9ff"],
    ["#312678", "#5848cc", "#8c7af5", "#c9bfff"],
    ["#6e1e6a", "#b53cb0", "#e36edc", "#ffb5f7"]
  ].map(r => r.map(rgb));

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) {
      arr[y * N + x] = c;
      if (arr === tmp) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function flush(target, edgeL, edgeD) {
    if (bx1 < bx0) return;
    const xA = Math.max(3, bx0 - 1), xB = Math.min(N - 4, bx1 + 1);
    const yA = Math.max(3, by0 - 1), yB = Math.min(N - 4, by1 + 1);
    for (let y = yA; y <= yB; y++) {
      const row = y * N;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  function buildFrame() {
    frameLayer.fill(0);
    // Sturdy trapezoid walnut frame with corner wooden feet
    for (let x = 20; x <= 141; x++) {
      const u = (x - 20) / 121;
      const topRail = 76 + u * 14;
      const botRail = 128 - u * 10;
      for (let y = Math.round(topRail); y <= Math.round(botRail); y++) {
        let l = 0.34;
        if (y < topRail + 5) l = 0.85;
        else if (y > botRail - 7) l = 0.14;
        else if (y > botRail - 14) l = 0.44 + Math.sin(x * 0.08) * 0.08;
        else l = 0.18; // dark acoustic cavity under bars
        setP(tmp, x, y, sample(WOOD, l, bayer(x, y) * 0.18));
      }
      if (x <= 32 || x >= 129) {
        for (let y = Math.round(botRail); y <= Math.round(botRail) + 8; y++) {
          setP(tmp, x, y, x < 82 ? WOOD[2] : WOOD[0]);
        }
      }
    }
    for (let x = 24; x <= 137; x++) {
      const u = (x - 20) / 121;
      setP(tmp, x, Math.round(76 + u * 14), WOOD[4]);
    }
    flush(frameLayer, K_L, K);
  }
  buildFrame();

  function drawMallet(hx, hy, bx, by) {
    const n = Math.max(1, Math.ceil(Math.hypot(bx - hx, by - hy) * 1.4));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const cx = hx + (bx - hx) * u, cy = hy + (by - hy) * u;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          if (dx * dx + dy * dy <= 9.5) {
            setP(tmp, Math.round(cx + dx), Math.round(cy + dy), dx + dy < 0 ? SHAFT[3] : SHAFT[0]);
          }
        }
      }
    }
    // Glossy red spherical mallet ball head
    for (let dy = -9; dy <= 9; dy++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 8.6) {
          const nz = Math.sqrt(Math.max(0, 1 - (d / 8.6) ** 2));
          const l = 0.25 + 0.72 * clamp(-0.42 * dx / 8.6 - 0.5 * dy / 8.6 + 0.76 * nz, 0, 1);
          setP(tmp, Math.round(hx + dx), Math.round(hy + dy), sample(BALL, l, bayer(Math.round(hx + dx), Math.round(hy + dy)) * 0.16));
        }
      }
    }
    setP(tmp, Math.round(hx - 3), Math.round(hy - 3), W);
    setP(tmp, Math.round(hx - 2), Math.round(hy - 3), W);
    flush(buf, K_L, K);
  }

  const beatOrder = [0, 2, 4, 6, 7, 5, 3, 1];

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    const beatIdx = Math.floor(f / 6);
    const sub = f % 6;
    const activeBar = beatOrder[beatIdx];
    const nextBar = beatOrder[(beatIdx + 1) % 8];

    buf.set(frameLayer);

    const barCenters = [];
    for (let i = 0; i < 8; i++) {
      const bx = 25 + i * 14.1;
      const bw = 11;
      const u = i / 7;
      const yTop = Math.round(67 + u * 15);
      const yBot = Math.round(123 - u * 12);
      const hit = (i === activeBar && sub < 2) ? 3 : 0;
      const flash = (i === activeBar && sub < 3);
      const palBar = BARS[i];
      barCenters.push([bx + 5.5, (yTop + yBot) * 0.5 - 4]);

      for (let y = yTop + hit; y <= yBot + hit; y++) {
        for (let x = Math.round(bx); x < Math.round(bx) + bw; x++) {
          const lx = x - Math.round(bx);
          let col;
          if (y >= yBot + hit - 5) col = palBar[0];
          else if (flash) col = (lx >= 2 && lx <= 8 && y < yBot + hit - 8) ? (lx === 4 ? W : palBar[3]) : palBar[2];
          else if (lx === 0 || lx === 1 || y === yTop + hit || y === yTop + hit + 1) col = palBar[2];
          else if (lx === bw - 1 || lx === bw - 2) col = palBar[0];
          else {
            const sheen = Math.abs(y - (yTop + 14 + u * 6)) < 4 ? 1 : 0;
            col = sheen ? palBar[2] : palBar[1];
          }
          setP(tmp, x, y, col);
        }
      }
      // Two gleaming brass mounting pins securing each wooden bar
      const p1y = yTop + 7 + hit, p2y = yBot - 10 + hit;
      for (const py of [p1y, p2y]) {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          setP(tmp, Math.round(bx) + 5 + dx, py + dy, flash ? W : (dx + dy < 0 ? PIN[3] : PIN[1]));
        }
      }
      flush(buf, K_L, K);
    }

    // Color-matched joyful sparks popping upward from struck bar
    if (sub < 5) {
      const [sx, sy] = barCenters[activeBar];
      const sc = BARS[activeBar][3];
      const d = 10 + sub * 5.2;
      for (let k = -1; k <= 1; k++) {
        setP(buf, Math.round(sx + k), Math.round(sy - d), sub < 2 ? W : sc);
        setP(buf, Math.round(sx), Math.round(sy - d + k), sub < 2 ? W : sc);
      }
      setP(buf, Math.round(sx - sub * 3.5 - 5), Math.round(sy - d + 6), sc);
      setP(buf, Math.round(sx + sub * 3.5 + 5), Math.round(sy - d + 6), sc);
    }

    // Alternating left & right red-ball wooden mallets arcing overhead
    const leftTurn = (beatIdx % 2) === 0;
    const arcT = Math.sin((sub / 6) * Math.PI);
    const [ax, ay] = barCenters[activeBar];
    const [nx, ny] = barCenters[nextBar];
    const lx = leftTurn ? ax : nx - 14;
    const ly = leftTurn ? ay - arcT * 24 - 4 : ny - 32 + arcT * 10;
    const rx = !leftTurn ? ax : nx + 11;
    const ry = !leftTurn ? ay - arcT * 24 - 4 : ny - 32 + arcT * 10;

    drawMallet(lx, ly, Math.max(22, lx - 22), Math.max(22, ly - 24));
    drawMallet(rx, ry, Math.min(142, rx + 22), Math.max(22, ry - 24));

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return inst_wood_xylophone_hi;
},
function(){
const sport_dodgeball_red_hi = (() => {
  // 赤いドッジボール 164pxハイビット・12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const hexCache = {};

  function rgb(h) {
    let c = hexCache[h];
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = hexCache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    }
    return c;
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function sample(ramp, t, d) {
    return ramp[clamp(Math.floor(clamp(t, 0, 1) * (ramp.length - 1) + 0.5 + d), 0, ramp.length - 1)];
  }
  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  const K = rgb("#2b111e");
  const K_L = rgb("#611a2c");
  const RED = ["#4f0d22", "#75142a", "#9e1c30", "#c92738", "#e63f47", "#f86864", "#ffa096", "#ffd2ca"].map(rgb);
  const SEAM = ["#9e99b5", "#c9c6de", "#eae8f5", "#ffffff"].map(rgb);
  const SHD = rgb("#483a59");
  const W = rgb("#ffffff");
  const TICK = rgb("#ffe894");

  let bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function setP(arr, x, y, c) {
    if (x >= 4 && y >= 4 && x < N - 4 && y < N - 4 && c) {
      arr[y * N + x] = c;
      if (arr === tmp) {
        if (x < bx0) bx0 = x;
        if (x > bx1) bx1 = x;
        if (y < by0) by0 = y;
        if (y > by1) by1 = y;
      }
    }
  }
  function flush(target, edgeL, edgeD) {
    if (bx1 < bx0) return;
    const xA = Math.max(3, bx0 - 1), xB = Math.min(N - 4, bx1 + 1);
    const yA = Math.max(3, by0 - 1), yB = Math.min(N - 4, by1 + 1);
    for (let y = yA; y <= yB; y++) {
      const row = y * N;
      for (let x = xA; x <= xB; x++) {
        const i = row + x;
        if (tmp[i]) target[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          const dark = (tmp[i - 1] && !tmp[i + 1]) || (tmp[i - N] && !tmp[i + N]);
          target[i] = dark ? edgeD : edgeL;
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
    bx0 = by0 = N; bx1 = by1 = 0;
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    buf.fill(0);

    // Energetic 36-frame parabolic bounce + juicy squash-and-stretch + 3D spin
    const u = ((f / 36) + 0.28) % 1;
    const bounce = 4 * u * (1 - u);
    const squash = u < 0.09 ? 1 - u / 0.09 : u > 0.91 ? (u - 0.91) / 0.09 : 0;
    const stretch = (u > 0.09 && u < 0.25) ? Math.sin(((u - 0.09) / 0.16) * Math.PI) :
                    (u > 0.75 && u < 0.91) ? Math.sin(((u - 0.75) / 0.16) * Math.PI) : 0;

    const baseR = 49.0;
    const rx = baseR * (1 + squash * 0.10 - stretch * 0.06);
    const ry = baseR * (1 - squash * 0.11 + stretch * 0.06);
    const floorY = 140;
    const cy = floorY - ry - bounce * 22;
    const cx = 82;

    // Grounded oval shadow contracting smoothly as ball rises
    const shRx = 40 - bounce * 13 + squash * 7;
    const shRy = 6.2 - bounce * 1.4;
    for (let y = Math.floor(floorY - 2); y <= Math.ceil(floorY + 7); y++) {
      for (let x = Math.floor(cx - shRx); x <= Math.ceil(cx + shRx); x++) {
        const d = ((x - cx) / shRx) ** 2 + ((y - (floorY + 2)) / shRy) ** 2;
        if (d <= 1 && (((x + y) & 1) === 0 || (d < 0.55 && bounce < 0.55))) {
          setP(buf, x, y, SHD);
        }
      }
    }

    // Continuous 3D rubber spin matrix for crisp curved white stitched seams
    const spin = u * Math.PI * 2;
    const cs = Math.cos(spin), ss = Math.sin(spin);
    const tilt = 0.36;
    const ct = Math.cos(tilt), st = Math.sin(tilt);

    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);

    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      const ny2 = ny * ny;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny2;
        if (d2 > 1) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2));

        // Rotate unit normal for spinning panel seams
        const r1x = nx * ct - ny * st;
        const r1y = nx * st + ny * ct;
        const ry2 = r1y * cs - nz * ss;
        const rz2 = r1y * ss + nz * cs;

        const aY = Math.abs(ry2), aX = Math.abs(r1x), aZ = Math.abs(rz2);
        const onSeam = aY < 0.056 || aZ < 0.056 || (aX < 0.056 && (aY > 0.035 || aZ > 0.05));
        const inGroove = aY < 0.088 || aX < 0.088 || aZ < 0.088;

        let light = 0.34 - 0.44 * nx - 0.48 * ny + 0.62 * nz;
        if (ny > 0.62 && d2 > 0.68) light += 0.14; // warm floor bounce rim

        if (onSeam) {
          const stitch = ((Math.floor((r1x + ry2 + rz2) * 20)) & 1) === 0;
          const si = light + (stitch ? 0.12 : -0.06);
          setP(tmp, x, y, sample(SEAM, si, bayer(x, y) * 0.16));
        } else if (inGroove) {
          setP(tmp, x, y, light > 0.45 ? RED[1] : RED[0]);
        } else {
          // Subtle tactile rubber pebble dimple stipple
          const pebble = ((x + y * 2) % 6 === 0 && ((x * 3 + y) % 5 === 0)) ? -0.08 :
                         ((x * 2 + y) % 7 === 0) ? 0.05 : 0;
          const spec = (nx + 0.38) ** 2 + (ny + 0.40) ** 2;
          if (spec < 0.028) setP(tmp, x, y, W);
          else if (spec < 0.085) setP(tmp, x, y, RED[7]);
          else setP(tmp, x, y, sample(RED, light + pebble, bayer(x, y) * 0.24));
        }
      }
    }
    flush(buf, K_L, K);

    // Energetic impact rebound puffs / launch ticks
    if (u < 0.14 || u > 0.88) {
      const sp = u < 0.14 ? Math.round(u * 95) : Math.round((1 - u) * 85);
      for (const sgn of [-1, 1]) {
        for (let k = 0; k < 4; k++) {
          setP(buf, Math.round(cx + sgn * (54 + sp + k)), Math.round(floorY - 8 - sp * 0.35), W);
          setP(buf, Math.round(cx + sgn * (58 + sp + k)), Math.round(floorY - 3), TICK);
        }
      }
    }
    // Crisp kinetic speed lines mid-air
    if (stretch > 0.32) {
      for (const dx of [-46, 46]) {
        for (let k = 0; k < 12; k++) {
          setP(buf, cx + dx, Math.round(cy + 18 + k), k < 4 ? W : TICK);
        }
      }
    }

    screen.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sport_dodgeball_red_hi;
}
]);
