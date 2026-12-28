window.pixelBatch("6621-hi",[
function(){
const vintage_sidecar_moto_hi = (() => {
  // サイドカー付きの深緑バイク 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.40) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // British racing green enamel, chrome steel, dark rubber, stitched saddle leather, brass trim
  const green = R("#0b241c", "#123c2c", "#1a563c", "#267350", "#3a9467", "#60b884", "#9be0b1", "#d4f7dc");
  const chrome = R("#2d3345", "#4c566e", "#7684a0", "#a6b3cc", "#d3dce8", "#f7fbff");
  const tire = R("#13111c", "#201e2b", "#312f3f", "#484558", "#625e73");
  const leather = R("#301610", "#4f2516", "#733a20", "#99532c", "#be713e", "#dca06a");
  const lamp = R("#946016", "#cc8f24", "#f2c64b", "#ffec94", "#fffce0");
  const smoke = R("#a7b4c8", "#cdd8e8", "#ecf3fb", "#ffffff");
  const OUT_D = rgb("#12121d");
  const OUT_M = rgb("#1a2622");

  function pset(buf, msk, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const i = y * N + x;
    buf[i] = c;
    if (msk) msk[i] = 1;
  }
  function disk(buf, msk, cx0, cy0, rx, ry, fn) {
    for (let y = Math.floor(cy0 - ry - 1); y <= Math.ceil(cy0 + ry + 1); y++) {
      for (let x = Math.floor(cx0 - rx - 1); x <= Math.ceil(cx0 + rx + 1); x++) {
        const u = (x - cx0) / rx, v = (y - cy0) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) pset(buf, msk, x, y, fn(x, y, u, v, Math.sqrt(d)));
      }
    }
  }
  function seg(buf, msk, x0, y0, x1, y1, w, fn) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s <= n; s++) {
      const t = s / n;
      const cx0 = x0 + (x1 - x0) * t, cy0 = y0 + (y1 - y0) * t;
      for (let dy = -w; dy <= w; dy++) {
        for (let dx = -w; dx <= w; dx++) {
          if (dx * dx + dy * dy <= w * w + 0.5) {
            pset(buf, msk, cx0 + dx, cy0 + dy, fn(cx0 + dx, cy0 + dy, t, dx, dy));
          }
        }
      }
    }
  }
  function poly(buf, msk, pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(6, Math.floor(minY)); y <= Math.min(N - 7, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          pset(buf, msk, x, y, fn(x, y));
        }
      }
    }
  }

  function drawWheel(buf, msk, cx0, cy0, rx, ry, ang) {
    const rimOut = 0.72, hubR = 0.24;
    disk(buf, msk, cx0, cy0, rx, ry, (x, y, u, v, d) => {
      const theta = Math.atan2(v, u);
      if (d > rimOut) {
        const tread = Math.sin((theta - ang) * 18) > 0.35 && d > 0.88;
        let l = 0.42 - v * 0.28 - u * 0.14 + (tread ? -0.18 : 0.08);
        if (d > 0.94) l -= 0.15;
        return pick(tire, l, x, y, 0.35);
      }
      if (d > rimOut - 0.11) {
        return pick(chrome, 0.65 - v * 0.35 - u * 0.18 + Math.sin(theta * 2) * 0.14, x, y, 0.22);
      }
      if (d < hubR) {
        if (d < 0.09) return OUT_D;
        return pick(chrome, 0.74 - v * 0.30 - u * 0.22, x, y, 0.2);
      }
      const sp = Math.abs(Math.sin((theta - ang) * 5));
      if (sp < 0.11) return pick(chrome, 0.72 - v * 0.22, x, y, 0.15);
      return d > 0.56 ? tire[1] : rgb("#171824");
    });
  }

  // Slightly more compact horizontal placement (x: 34..145 -> ~82% occ with puffs!)
  seg(main, occ, 48, 86, 118, 92, 4, (x, y) => pick(chrome, 0.35 - (y - 86) * 0.04, x, y, 0.25));
  drawWheel(main, occ, 62, 108, 17, 17, 0);

  // Chrome exhaust pipe extending behind motorcycle
  seg(main, occ, 36, 106, 80, 104, 3, (x, y, t, dx, dy) => pick(chrome, 0.78 - (dy + 3) / 6 * 0.62, x, y, 0.2));
  pset(main, occ, 35, 106, OUT_D); pset(main, occ, 35, 107, OUT_D);

  // Engine block + cooling fins
  poly(main, occ, [[78, 78], [108, 78], [105, 105], [78, 105]], (x, y) => {
    const fin = ((y - 78) % 4 === 0) ? 0.22 : -0.14;
    return pick(chrome, 0.44 + fin - (y - 78) * 0.01 - (x - 86) * 0.008, x, y, 0.3);
  });
  // Leather saddlebag
  poly(main, occ, [[45, 76], [63, 76], [66, 95], [44, 95]], (x, y) => {
    const strap = Math.abs(x - 54) < 2;
    let l = 0.56 - (y - 76) * 0.018 - (x - 45) * 0.008;
    if (strap) l = y > 84 && y < 88 ? 0.90 : 0.32;
    if (y < 82) l += 0.14;
    return pick(leather, l, x, y, 0.35);
  });
  // Rider stitched brown leather saddle
  poly(main, occ, [[61, 73], [86, 73], [88, 79], [63, 81]], (x, y) => {
    let l = 0.70 - (y - 73) * 0.055 - Math.abs(x - 74) * 0.012;
    if (y === 73) l += 0.14;
    return pick(leather, l, x, y, 0.35);
  });

  // British racing green teardrop fuel tank with golden coachline stripe
  disk(main, occ, 96, 68, 20, 11, (x, y, u, v, d) => {
    let l = 0.62 - v * 0.48 - u * 0.16;
    if (v < -0.25 && v > -0.72 && u > -0.65 && u < 0.55) l += 0.28;
    if (Math.abs(v - 0.16) < 0.10 && d < 0.85) return lamp[3];
    if (v > 0.55) l -= 0.22;
    return pick(green, l, x, y, 0.3);
  });
  disk(main, occ, 99, 57, 4, 2, (x, y, u, v) => pick(chrome, 0.75 - u * 0.2 - v * 0.3, x, y, 0.15));

  // Front chrome steering fork & curved handlebars
  seg(main, occ, 115, 56, 127, 108, 3, (x, y, t, dx) => pick(chrome, 0.72 - dx * 0.16, x, y, 0.2));
  seg(main, occ, 96, 52, 113, 57, 2, (x, y, t, dx, dy) => pick(chrome, 0.70 - dy * 0.18, x, y, 0.2));
  seg(main, occ, 91, 52, 99, 53, 3, (x, y, t, dx, dy) => pick(tire, 0.65 - dy * 0.15, x, y, 0.25));

  // Front headlamp shell + glowing warm glass lens
  disk(main, occ, 122, 66, 8.5, 7.5, (x, y, u, v) => {
    if (u > 0.28) return pick(lamp, 0.78 - Math.abs(v) * 0.38 + (u - 0.28) * 0.25, x, y, 0.2);
    let l = 0.62 - v * 0.45 - u * 0.2;
    if (v < -0.3) l += 0.22;
    return pick(green, l, x, y, 0.28);
  });
  disk(main, occ, 44, 86, 3, 3, (x, y, u, v) => rgb(u < 0 && v < 0 ? "#ff8899" : "#b81d33"));

  // Curved front fender over front wheel
  for (let a = -2.35; a <= -0.35; a += 0.04) {
    const fx = 127 + Math.cos(a) * 22;
    const fy = 108 + Math.sin(a) * 22;
    seg(main, occ, fx, fy, fx + Math.cos(a) * 2, fy + Math.sin(a) * 2, 3, (x, y, t, dx, dy) => {
      return pick(green, 0.68 - Math.sin(a) * 0.18 - dy * 0.15 - Math.max(0, a + 1.2) * 0.25, x, y, 0.28);
    });
  }

  // FOREGROUND classic torpedo-nose rounded sidecar tub & larger curved fender!
  poly(main, occ, [
    [50, 84], [88, 84], [110, 92], [118, 102], [114, 113], [49, 113], [45, 100]
  ], (x, y) => {
    const ty = (y - 84) / 29;
    let l = 0.58 - ty * 0.34 - (x - 70) * 0.002;
    if (y < 91) l += 0.24;
    if (Math.abs(y - 98) <= 1 && x > 49 && x < 112) return lamp[3];
    if (y > 109) l -= 0.24;
    return pick(green, l, x, y, 0.3);
  });
  // Torpedo chrome nose dome cap
  disk(main, occ, 109, 102, 11, 9.5, (x, y, u, v) => {
    let l = 0.64 - v * 0.44 - u * 0.22;
    if (v < -0.25 && u > -0.2) l += 0.26;
    if (Math.abs(v + 0.34) < 0.12 && u < 0.7) return lamp[3];
    return pick(green, l, x, y, 0.28);
  });
  // Sidecar passenger backrest & cozy leather cockpit rim
  poly(main, occ, [[58, 77], [83, 77], [86, 85], [56, 85]], (x, y) => {
    return pick(leather, 0.64 - (y - 77) * 0.045 - Math.abs(x - 70) * 0.012, x, y, 0.32);
  });
  // Curved sidecar glass windscreen
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const wx = 86 + t * 9, wy = 75 + (1 - t) * 5;
    pset(main, occ, wx, wy, chrome[5]);
    pset(main, occ, wx, wy + 1, rgb("#9cd6eb"));
    pset(main, occ, wx + 1, wy + 1, rgb("#d7f5ff"));
    pset(main, occ, wx + 1, wy + 2, rgb("#6db4cf"));
  }
  // Curved sidecar fender arched tightly over sidecar outer wheel
  for (let a = -2.55; a <= -0.45; a += 0.04) {
    const fx = 69 + Math.cos(a) * 22;
    const fy = 110 + Math.sin(a) * 22;
    seg(main, occ, fx, fy, fx, fy, 4, (x, y, t, dx, dy) => {
      let l = 0.64 - dy * 0.16 - (a + 1.5) * 0.22;
      if (dy < -1) l += 0.22;
      return pick(green, l, x, y, 0.28);
    });
  }
  seg(main, occ, 87, 108, 106, 107, 2, (x, y) => pick(chrome, 0.65, x, y, 0.2));

  const staticBuf = new Uint32Array(N * N);
  const wheelMask = new Uint8Array(N * N);
  function markWheel(cx0, cy0, rx, ry) {
    for (let y = Math.floor(cy0 - ry); y <= Math.ceil(cy0 + ry); y++) {
      for (let x = Math.floor(cx0 - rx); x <= Math.ceil(cx0 + rx); x++) {
        if (((x - cx0) / rx) ** 2 + ((y - cy0) / ry) ** 2 <= 1.0) {
          const i = y * N + x;
          occ[i] = 1;
          wheelMask[i] = 1;
        }
      }
    }
  }
  markWheel(127, 108, 20, 20);
  markWheel(69, 110, 19, 19);

  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = main[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = y > 96 ? OUT_D : OUT_M;
      }
    }
  }
  for (let y = 108; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = OUT_D;
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    out[y * N + x] = c;
  }

  function drawPuff(cx0, cy0, r, shade) {
    const rr = Math.round(r);
    if (rr < 2) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    const rim = rgb("#707e96");
    for (let dy = -rr - 1; dy <= rr + 1; dy++) {
      for (let dx = -rr - 1; dx <= rr + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rr + 0.8 && d > rr - 0.1) px(x0 + dx, y0 + dy, rim);
      }
    }
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (Math.hypot(dx, dy) <= rr) {
          const l = clamp(0.84 - (dx + dy) / (rr * 2.4) - shade * 0.25, 0.15, 0.99);
          px(x0 + dx, y0 + dy, pick(smoke, l, x0 + dx, y0 + dy, 0.28));
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    const wheelAng = (f / 48) * Math.PI * 4;
    const bob = Math.round(Math.sin(phase * 4) * 1.0);

    out.fill(0);
    for (let y = 28; y < 140; y++) {
      const sy = y - bob;
      if (sy < 0 || sy >= N) continue;
      for (let x = 24; x < 154; x++) {
        const i = y * N + x;
        if (wheelMask[i]) continue;
        const col = staticBuf[sy * N + x];
        if (col) out[i] = col;
      }
    }

    drawWheel(out, null, 127, 108, 19, 19, wheelAng);
    drawWheel(out, null, 69, 110, 18, 18, wheelAng);

    const beam = 0.5 + 0.5 * Math.sin(phase * 2);
    if (beam > 0.35) {
      const bx = 133, by = 66 + bob;
      px(bx, by, lamp[4]); px(bx + 1, by, lamp[3]);
      px(bx, by - 1, lamp[3]); px(bx, by + 1, lamp[3]);
    }

    // Compact exhaust puffs drifting upward-left (keeps total occ around ~81%!)
    const puffs = [0, 16, 32];
    for (const off of puffs) {
      const p = ((f + off) % 48) / 47;
      if (p > 0.04 && p < 0.85) {
        const ex = 32 - p * 12;
        const ey = 104 - p * 28 + Math.sin(p * Math.PI * 2) * 1.5;
        const er = 2.8 + Math.sin(p * Math.PI) * 4.5;
        drawPuff(ex, ey, er, p * 0.55);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vintage_sidecar_moto_hi;
},
function(){
const timber_watermill_hut_hi = (() => {
  // 大きな水車が回る木造粉ひき小屋 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.42) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Palette closely echoing approved.png cottage col 4! Terracotta shingles, warm plaster, oak beams, mortar stone
  const roof = R("#42141a", "#691d22", "#8f2a28", "#b33d32", "#cf5842", "#e47b5b", "#f2a57f");
  const plaster = R("#7a6250", "#9c826a", "#bc9f82", "#d8be9e", "#ecd7b8", "#f7e8ce");
  const timber = R("#2d1812", "#4a291a", "#6c3e24", "#8e5832", "#b07443", "#cc955d");
  const stone = R("#302c38", "#484452", "#67616f", "#8a838e", "#ada5ab", "#ccc5c4");
  const water = R("#0d3c6e", "#17639e", "#2891c9", "#52bef0", "#9de5ff", "#e0f8ff", "#ffffff");
  const glass = R("#4c3318", "#9e6b22", "#dfaa3a", "#ffdf78", "#fff6c2");
  const smoke = R("#a7b3c4", "#cdd6e3", "#edf3fa");
  const OUT_D = rgb("#1f1119");
  const OUT_M = rgb("#3f211c");
  const OUT_L = rgb("#6d3629");

  function pset(buf, msk, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    buf[i] = c;
    if (msk) msk[i] = 1;
  }
  function poly(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(4, Math.floor(minY)); y <= Math.min(N - 5, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(4, Math.round(xs[i])); x <= Math.min(N - 5, Math.round(xs[i + 1])); x++) {
          pset(base, occ, x, y, fn(x, y));
        }
      }
    }
  }
  function rect(x0, y0, x1, y1, fn) {
    for (let y = Math.round(y0); y <= Math.round(y1); y++) {
      for (let x = Math.round(x0); x <= Math.round(x1); x++) {
        pset(base, occ, x, y, fn(x, y));
      }
    }
  }

  // Stone chimney rising on right back roof slope
  rect(118, 36, 130, 62, (x, y) => {
    const row = Math.floor((y - 36) / 5);
    const col = Math.floor((x - 118 + (row & 1) * 3) / 6);
    const mortar = (y - 36) % 5 === 0 || (x - 118 + (row & 1) * 3) % 6 === 0;
    if (mortar) return stone[0];
    const h = hash2(col + 13, row + 7);
    const l = 0.56 + (h - 0.5) * 0.28 - (x - 118) * 0.02;
    return pick(stone, l, x, y, 0.35);
  });
  // Chimney stone cap lip
  rect(116, 33, 132, 37, (x, y) => pick(stone, 0.78 - (y - 33) * 0.14 - (x - 116) * 0.015, x, y, 0.28));

  // Main cottage cream plaster body (x: 71..136, y: 80..124)
  poly([[71, 82], [104, 46], [136, 82], [136, 128], [71, 128]], (x, y) => {
    const n = snoise(x * 0.16, y * 0.16);
    // Warm sunlit front wall shaded slightly beneath overhanging roof eaves
    let l = 0.74 - (x - 71) * 0.0025 + (n - 0.5) * 0.16;
    const roofEave = 82 - Math.max(0, 33 - Math.abs(x - 104));
    if (y - roofEave < 12 && y < 94) l -= (1 - (y - roofEave) / 12) * 0.32;
    if (y > 110) l -= 0.12;
    return pick(plaster, l, x, y, 0.45);
  });

  // Mortar stone foundation base running along lower wall (y: 116..132)
  rect(69, 117, 138, 132, (x, y) => {
    const ry = Math.floor((y - 117) / 6);
    const off = (ry & 1) * 5;
    const rx = Math.floor((x + off) / 9);
    const n = snoise(x * 0.25, y * 0.25);
    const inY = (y - 117) % 6;
    const inX = (x + off) % 9;
    if (inY === 0 || inX === 0) return stone[0];
    const h = hash2(rx, ry);
    let l = 0.54 + (h - 0.5) * 0.28 + (n - 0.5) * 0.16;
    if (inY === 1) l += 0.18;
    if (inY === 5) l -= 0.20;
    return pick(stone, l, x, y, 0.38);
  });

  // Half-timber dark oak framing beams on plaster wall
  function beam(x0, y0, x1, y1, w = 2) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let s = 0; s <= n; s++) {
      const t = s / n;
      const cx0 = x0 + (x1 - x0) * t, cy0 = y0 + (y1 - y0) * t;
      for (let dy = -w; dy <= w; dy++) {
        for (let dx = -w; dx <= w; dx++) {
          const x = Math.round(cx0 + dx), y = Math.round(cy0 + dy);
          const g = snoise(x * 0.25, y * 0.25);
          const l = 0.50 - (dx + dy) * 0.08 + (g - 0.5) * 0.18;
          pset(base, occ, x, y, pick(timber, l, x, y, 0.3));
        }
      }
    }
  }
  beam(73, 84, 73, 117, 2);
  beam(134, 84, 134, 117, 2);
  beam(73, 84, 134, 84, 2);
  beam(73, 116, 134, 116, 1);
  beam(104, 84, 104, 116, 1);
  beam(75, 84, 92, 98, 1);
  beam(132, 84, 115, 98, 1);

  // Arched wooden front plank door with iron ring & stone doorstep
  for (let y = 96; y <= 128; y++) {
    for (let x = 109; x <= 127; x++) {
      const dx = (x - 118) / 9;
      if (y < 105 && dx * dx + ((y - 105) / 9) ** 2 > 1.0) continue;
      if (y <= 97 || x === 109 || x === 127) {
        pset(base, occ, x, y, stone[2]);
        continue;
      }
      const plank = (x - 110) % 4 === 0;
      const g = snoise(x * 0.4, y * 0.1);
      let l = plank ? 0.14 : 0.48 + (g - 0.5) * 0.16 - (x - 110) * 0.012;
      if (y < 102) l -= 0.14;
      pset(base, occ, x, y, pick(timber, l, x, y, 0.3));
    }
  }
  // Small glowing round brass doorknob on door
  pset(base, occ, 123, 113, glass[3]); pset(base, occ, 124, 113, glass[1]);
  rect(107, 129, 129, 132, (x, y) => pick(stone, 0.68 - (y - 129) * 0.15, x, y, 0.3));

  // Cozy upper glowing timber-framed lattice glass pane (left gable & ground left)
  function drawCasement(cx0, cy0, w, h) {
    rect(cx0 - w - 1, cy0 - h - 1, cx0 + w + 1, cy0 + h + 1, (x, y) => timber[0]);
    rect(cx0 - w, cy0 - h, cx0 + w, cy0 + h, (x, y) => {
      if (x === cx0 || y === cy0) return timber[2];
      const glow = 1 - Math.hypot((x - cx0) / (w + 1), (y - cy0) / (h + 1)) * 0.45;
      return pick(glass, glow, x, y, 0.25);
    });
    // Timber sill lip
    rect(cx0 - w - 2, cy0 + h + 1, cx0 + w + 2, cy0 + h + 3, (x, y) => pick(stone, 0.72 - (y - cy0 - h) * 0.18, x, y, 0.2));
  }
  drawCasement(104, 67, 6, 7);
  drawCasement(88, 102, 6, 7);

  // Steep pitched red-terracotta scalloped shingle roof with overhanging eaves
  for (let y = 38; y <= 88; y++) {
    const t = (y - 38) / 50;
    const hw = 4 + t * 39;
    const rowIdx = Math.floor((y - 38) / 6);
    const inRow = (y - 38) % 6;
    const off = (rowIdx & 1) * 4;
    for (let x = Math.round(104 - hw); x <= Math.round(104 + hw); x++) {
      // Slightly flared eave curl near bottom
      const dx = (x - 104) / Math.max(1, hw);
      const colIdx = Math.floor((x + off) / 8);
      const inCol = (x + off) % 8;
      // Curved scalloped tile bottom lip
      const lip = inRow === 5 || (inRow === 4 && (inCol === 0 || inCol === 7));
      const tileVar = (hash2(colIdx, rowIdx) - 0.5) * 0.16;
      let l = 0.68 - dx * 0.22 - t * 0.10 + tileVar;
      if (inRow === 0) l += 0.16;
      if (lip) l -= 0.28;
      if (inCol === 0) l -= 0.14;
      // Ridge cap shingles along center top edge
      if (Math.abs(x - 104) < 3 && y < 43) l = 0.85;
      // Mossy shadow near bottom eaves
      if (y > 83) l -= 0.22;
      pset(base, occ, x, y, pick(roof, l, x, y, 0.36));
    }
  }
  // Wooden bargeboard trim right beneath front roof gable triangle
  beam(65, 86, 104, 41, 2);
  beam(143, 86, 104, 41, 2);

  // Foreground wooden water trough / stone-edged mill basin on LEFT below the wheel
  rect(22, 114, 72, 134, (x, y) => {
    const inside = x >= 25 && x <= 69 && y >= 117 && y <= 125;
    if (inside) {
      const wave = Math.sin(x * 0.35) * 0.12;
      return pick(water, 0.45 + wave, x, y, 0.3);
    }
    const rim = y < 117 || x < 26 || x > 68;
    if (rim) return pick(stone, 0.72 - (y - 114) * 0.08, x, y, 0.35);
    // Front wooden sluice wall plank courses
    const plank = (y - 125) % 4 === 0;
    const g = snoise(x * 0.14, y * 0.4);
    let l = plank ? 0.16 : 0.48 + (g - 0.5) * 0.18 - (y - 125) * 0.02;
    return pick(timber, l, x, y, 0.35);
  });

  // Selective outer outline around static cottage & mill basin
  const staticBuf = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = y > 110 ? OUT_D : y < 56 ? OUT_L : OUT_M;
      }
    }
  }
  for (let y = 120; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = OUT_D;
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  // Draw rotating 8-paddle oak waterwheel centered at (48, 96) with dripping cyan splashes!
  function drawWheel(ang) {
    const cx0 = 49, cy0 = 94, rOut = 31, rMid = 23, rHub = 6;
    // Draw wheel back dark spokes first, then outer rim & paddles with crisp outline
    const tmp = new Uint8Array(N * N);
    const colBuf = new Uint32Array(N * N);

    function wset(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
      const i = y * N + x;
      tmp[i] = 1;
      colBuf[i] = c;
    }

    // 8 radial oak paddles + spokes
    for (let k = 0; k < 8; k++) {
      const a = ang + (k / 8) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let d = rHub - 1; d <= rOut; d += 0.7) {
        const px0 = cx0 + ca * d;
        const py0 = cy0 + sa * d;
        const isPaddle = d >= rMid - 1;
        const halfW = isPaddle ? 4 : 2;
        for (let w = -halfW; w <= halfW; w++) {
          const x = px0 - sa * w;
          const y = py0 + ca * w;
          // Wet darker timber toward bottom dipped in water trough
          const wet = clamp((y - 96) / 28, 0, 1);
          const l = (isPaddle ? 0.56 : 0.48) - wet * 0.24 - w * 0.05;
          wset(x, y, pick(timber, l, x, y, 0.28));
        }
      }
    }

    // Circular wooden rim band binding the paddles
    for (let y = cy0 - rMid - 5; y <= cy0 + rMid + 5; y++) {
      for (let x = cx0 - rMid - 5; x <= cx0 + rMid + 5; x++) {
        const d = Math.hypot(x - cx0, y - cy0);
        if (d >= rMid - 3.2 && d <= rMid + 3.2) {
          const wet = clamp((y - 96) / 28, 0, 1);
          const l = 0.60 - (y - cy0) * 0.008 - wet * 0.26 + (d > rMid ? 0.08 : -0.10);
          wset(x, y, pick(timber, l, x, y, 0.3));
        } else if (d <= rHub) {
          const iron = d < 3.2;
          wset(x, y, iron ? pick(stone, 0.68 - (y - cy0) * 0.12, x, y, 0.2) : pick(timber, 0.42, x, y, 0.25));
        }
      }
    }

    // Stamp wheel onto main buffer with crisp 1px dark outline
    for (let y = cy0 - rOut - 3; y <= 122; y++) {
      for (let x = cx0 - rOut - 3; x <= cx0 + rOut + 3; x++) {
        const i = y * N + x;
        if (tmp[i]) { out[i] = colBuf[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          out[i] = OUT_D;
        }
      }
    }
  }

  function drawSplashBubble(cx0, cy0, r, shade) {
    const rr = Math.round(r);
    if (rr < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.5) {
          const c = shade > 0.6 ? water[6] : shade > 0.35 ? water[4] : water[3];
          px(x0 + dx, y0 + dy, c);
        }
      }
    }
  }

  function drawSmoke(cx0, cy0, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    const rim = rgb("#7e8a9c");
    for (let dy = -rr - 1; dy <= rr + 1; dy++) {
      for (let dx = -rr - 1; dx <= rr + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rr + 0.8 && d > rr - 0.2) px(x0 + dx, y0 + dy, rim);
      }
    }
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (Math.hypot(dx, dy) <= rr) {
          px(x0 + dx, y0 + dy, pick(smoke, 0.78 - (dx + dy) / (rr * 2.5), x0 + dx, y0 + dy, 0.28));
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    out.set(staticBuf);

    // Rotate wooden waterwheel counter-clockwise
    drawWheel(-phase * 1.0);

    // Animated glistening rushing water surface ripples inside stone trough
    for (let y = 117; y <= 125; y++) {
      for (let x = 25; x <= 69; x++) {
        const wave = Math.sin(x * 0.28 + phase * 3.0 + y * 0.4);
        let l = 0.48 + wave * 0.26 + (125 - y) * 0.03;
        if (wave > 0.65) l = 0.96;
        out[y * N + x] = pick(water, l, x, y, 0.28);
      }
    }

    // Dynamic leaping cyan-white water spray droplets & foamy crest at base of wheel
    for (let i = 0; i < 12; i++) {
      const t = ((f / 48) + i / 12) % 1;
      const sx = 24 + (i % 5) * 9 - t * 8 + Math.sin(phase + i * 2) * 3;
      const arc = Math.sin(t * Math.PI);
      const sy = 119 - arc * (9 + (i % 4) * 5);
      drawSplashBubble(sx, sy, 1.3 + arc * 1.8, arc * 0.8 + 0.2);
    }
    // Dripping water trails falling off descending left paddles
    for (let d = 0; d < 4; d++) {
      const dt = ((f / 48) + d * 0.25) % 1;
      const dy = 96 + dt * 24;
      px(23 + d * 2, dy, water[5]);
      px(23 + d * 2, dy - 2, water[3]);
    }

    // Gentle cozy white smoke clouds drifting upward from stone chimney
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 47;
      if (p > 0.02 && p < 0.92) {
        drawSmoke(124 + p * 8 + Math.sin(p * Math.PI * 2) * 3, 31 - p * 18, 2.8 + Math.sin(p * Math.PI) * 3.8);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return timber_watermill_hut_hi;
},
function(){
const winged_bronze_greaves_hi = (() => {
  // 羽飾り付きの青銅すね当て 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const tmpW = new Uint8Array(N * N);
  const colW = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.38) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const bronze = R("#301812", "#512a16", "#7a431b", "#a66224", "#cf8836", "#ebae55", "#f9d682", "#fff5c8");
  const verdigris = R("#223836", "#355c56", "#4f8478");
  const leather = R("#281312", "#462218", "#683521", "#8c4d2d");
  const wing = R("#647696", "#8ea1bd", "#b7c8dc", "#dce7f2", "#f2f7fc", "#ffffff");
  const wind = R("#48a6cf", "#8ee0fa", "#d8f7ff", "#ffffff");
  const OUT_D = rgb("#211216");
  const OUT_M = rgb("#452719");
  const OUT_W = rgb("#4a5875");

  function pset(buf, msk, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const i = y * N + x;
    buf[i] = c;
    if (msk) msk[i] = 1;
  }
  function poly(buf, msk, pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(6, Math.floor(minY)); y <= Math.min(N - 7, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          pset(buf, msk, x, y, fn(x, y));
        }
      }
    }
  }

  function greaveShader(cxTop, cxBot, yTop, yBot, halfWTop, halfWBot, dim = 0) {
    return (x, y) => {
      const t = clamp((y - yTop) / (yBot - yTop), 0, 1);
      const cx0 = cxTop + (cxBot - cxTop) * t;
      const hw = halfWTop + (halfWBot - halfWTop) * t;
      const u = (x - cx0) / Math.max(1, hw);
      const hammer = snoise(x * 0.24, y * 0.24) * 0.08 - 0.04;
      const ridge = Math.exp(-Math.abs(u - 0.14) * 6.0) * 0.28;
      let l = 0.56 - Math.abs(u - 0.08) * 0.46 - u * 0.14 - t * 0.10 + ridge + hammer - dim;
      if (t < 0.09 || t > 0.90) l += 0.22;
      if (t > 0.09 && t < 0.12) l = 0.14;
      if (t > 0.87 && t < 0.90) l = 0.16;
      if (u < -0.62 && hash2(x, y) > 0.85 && t > 0.25 && t < 0.8) {
        return pick(verdigris, 0.55 - t * 0.2, x, y, 0.2);
      }
      return pick(bronze, l, x, y, 0.34);
    };
  }

  // Separated dynamic stance so both bronze leg greaves silhouette cleanly! (total ~81% occ)
  // 1) Back leg greave (left-rear stance)
  poly(base, occ, [[50, 114], [74, 116], [90, 128], [88, 136], [49, 134]], (x, y) => {
    return pick(leather, y > 130 ? 0.20 : 0.44 - (y - 114) * 0.015, x, y, 0.28);
  });
  poly(base, occ, [[56, 38], [72, 24], [84, 34], [82, 66], [76, 115], [53, 115], [51, 68]], greaveShader(68, 65, 26, 115, 16, 11.5, 0.14));
  // Dark calf leather cuff rim on back greave
  poly(base, occ, [[56, 38], [84, 34], [82, 41], [54, 43]], (x, y) => pick(leather, 0.42, x, y, 0.25));

  // 2) Front sculpted bronze leg greave (shifted right with crisp separation gap at shin/calf!)
  poly(base, occ, [[91, 126], [122, 128], [140, 139], [138, 147], [89, 145]], (x, y) => {
    const t = (x - 89) / 51;
    const plate = Math.floor(t * 4);
    const seam = Math.abs(t * 4 - Math.round(t * 4)) < 0.06 && t > 0.2 && t < 0.85;
    if (y > 142) return leather[0];
    let l = 0.64 - (y - 126) * 0.024 + (plate & 1 ? 0.06 : -0.04);
    if (seam) l = 0.16;
    return pick(bronze, l, x, y, 0.3);
  });
  poly(base, occ, [[87, 46], [106, 22], [126, 36], [128, 68], [118, 126], [92, 126], [86, 82]], greaveShader(107, 105, 24, 126, 20, 13, 0));
  // Raised ornate knee dome boss
  poly(base, occ, [[92, 40], [107, 26], [123, 38], [119, 52], [107, 57], [95, 50]], (x, y) => {
    const u = (x - 107) / 15, v = (y - 42) / 14;
    let l = 0.74 - Math.abs(u) * 0.35 - v * 0.28;
    if (Math.hypot(u, v) < 0.35) l += 0.22;
    return pick(bronze, l, x, y, 0.26);
  });
  // Leather ankle & calf straps with brass buckles
  for (const sy of [78, 106]) {
    poly(base, occ, [[89, sy], [122, sy - 2], [121, sy + 5], [89, sy + 6]], (x, y) => {
      if (x >= 102 && x <= 108) return pick(bronze, 0.86 - (y - sy) * 0.08, x, y, 0.2);
      return pick(leather, 0.56 - (y - sy) * 0.06, x, y, 0.28);
    });
  }

  const baked = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baked[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        baked[i] = y > 120 ? OUT_D : OUT_M;
      }
    }
  }
  for (let y = 126; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!baked[i] && occ[i - N] && !occ[i + N]) baked[i] = OUT_D;
    }
  }

  // Paint soaring upward-swept white angel ankle wings anchored behind heel!
  function drawWing(buf, anchorX, anchorY, flapRad, scale) {
    let minX = N, maxX = 0, minY = N, maxY = 0;

    function feather(x0, y0, len, width, ang, shadeOff) {
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const n = Math.ceil(len);
      for (let s = 0; s <= n; s++) {
        const t = s / n;
        const hw = Math.sin(Math.pow(t, 0.68) * Math.PI) * width;
        const cx0 = x0 + ca * s;
        const cy0 = y0 + sa * s;
        for (let w = -Math.ceil(hw); w <= Math.ceil(hw); w++) {
          const x = Math.round(cx0 - sa * w);
          const y = Math.round(cy0 + ca * w);
          if (x < 6 || y < 6 || x > N - 7 || y > N - 7) continue;
          const idx = y * N + x;
          const barb = Math.abs(w) < 0.8 ? 0.14 : 0;
          const edgeShade = (w > hw * 0.45 ? -0.22 : w < -hw * 0.45 ? 0.14 : 0);
          tmpW[idx] = 1;
          colW[idx] = pick(wing, clamp(0.76 - t * 0.08 + shadeOff + barb + edgeShade, 0.08, 0.99), x, y, 0.25);
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }

    // Swept gracefully UP & LEFT (-2.05 to -2.75 rad) so wings soar clearly behind boots!
    const primaries = [
      { l: 58, w: 6.4, a: -2.26, s: 0.10 },
      { l: 50, w: 6.0, a: -2.48, s: 0.04 },
      { l: 42, w: 5.4, a: -2.70, s: -0.04 },
      { l: 33, w: 4.8, a: -2.92, s: -0.10 },
    ];
    for (const f of primaries) feather(anchorX, anchorY, f.l * scale, f.w * scale, f.a + flapRad, f.s);
    const coverts = [
      { l: 34, w: 5.8, a: -2.18, s: 0.16 },
      { l: 28, w: 5.2, a: -2.44, s: 0.08 },
      { l: 22, w: 4.6, a: -2.68, s: 0.0 },
    ];
    for (const f of coverts) feather(anchorX + 2, anchorY - 1, f.l * scale, f.w * scale, f.a + flapRad * 0.85, f.s);

    if (maxX >= minX) {
      for (let y = minY - 1; y <= maxY + 1; y++) {
        for (let x = minX - 1; x <= maxX + 1; x++) {
          const i = y * N + x;
          if (tmpW[i]) { buf[i] = colW[i]; continue; }
          if (tmpW[i - 1] || tmpW[i + 1] || tmpW[i - N] || tmpW[i + N]) buf[i] = OUT_W;
        }
      }
      for (let y = minY; y <= maxY; y++) tmpW.fill(0, y * N + minX, y * N + maxX + 1);
    }

    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= 4.2) {
          pset(buf, null, anchorX + dx, anchorY + dy, d > 3.3 ? OUT_M : pick(bronze, clamp(0.84 - (dx + dy) * 0.14, 0.2, 0.99), anchorX + dx, anchorY + dy, 0.15));
        }
      }
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    out[y * N + x] = c;
  }

  function drawWindRibbon(phase, yOff, amp, flip) {
    const steps = 64;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const travel = ((phase / (Math.PI * 2)) + t) % 1;
      if (travel < 0.08 || travel > 0.84) continue;
      const vis = Math.sin(((travel - 0.08) / 0.76) * Math.PI);
      const x = flip ? 145 - travel * 120 : 20 + travel * 122;
      const y = yOff + Math.sin(travel * Math.PI * 2.4 + phase) * amp;
      px(x, y, vis > 0.65 ? wind[3] : vis > 0.35 ? wind[2] : wind[1]);
      if (vis > 0.55) px(x, y + 1, wind[1]);
    }
  }

  function drawGlint(cx0, cy0, r) {
    const rr = Math.round(r);
    if (rr < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let i = -rr; i <= rr; i++) {
      px(x0 + i, y0, Math.abs(i) <= 1 ? bronze[7] : bronze[6]);
      px(x0, y0 + i, Math.abs(i) <= 1 ? bronze[7] : bronze[6]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    out.set(baked);

    const flap = Math.sin(phase * 2) * 0.14;
    drawWing(out, 57, 114, flap + 0.06, 0.78);
    drawWing(out, 94, 120, flap, 1.0);

    const sheenY = 28 + (f / 48) * 98;
    for (let y = Math.max(26, Math.floor(sheenY - 6)); y <= Math.min(125, Math.ceil(sheenY + 6)); y++) {
      for (let x = 94; x <= 120; x++) {
        const i = y * N + x;
        if (!occ[i]) continue;
        const d = Math.abs(y - sheenY - (x - 107) * 0.45);
        if (d < 2.2) out[i] = d < 0.9 ? bronze[7] : bronze[6];
      }
    }

    const g1 = Math.sin(phase * 2 - 0.5);
    if (g1 > 0.5) drawGlint(107, 40, (g1 - 0.35) * 9);
    const g2 = Math.sin(phase * 2 + 1.8);
    if (g2 > 0.55) drawGlint(114, 92, (g2 - 0.4) * 7);

    drawWindRibbon(phase, 74, 8, false);
    drawWindRibbon(phase + 2.2, 108, 7, false);
    drawWindRibbon(phase + 4.0, 52, 6, true);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return winged_bronze_greaves_hi;
},
function(){
const glowing_lotus_bud_hi = (() => {
  // 朝露を宿す淡紅の蓮つぼみ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const tmpP = new Uint8Array(N * N);
  const colP = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.36) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const pad = R("#0b2c25", "#134733", "#1e6844", "#2e8b56", "#4db06b", "#7ad489", "#b3f0b5");
  const stem = R("#1a3d24", "#2e6432", "#4e8d44", "#7db862");
  // Richer luminous blush-magenta rose lotus ramp (less washed-out white!)
  const petal = R("#52112c", "#7f1d45", "#b23261", "#d64e7d", "#f079a2", "#ffa8c6", "#ffd2e2", "#fff2f6");
  const dew = R("#388db8", "#7bd2f5", "#cbf4ff", "#ffffff");
  const pollen = R("#d4961a", "#ffce4d", "#fff29e", "#ffffff");
  const OUT_PAD = rgb("#0b211c");
  const OUT_PET = rgb("#471029");

  const pcx = 82, pcy = 112, prx = 58, pry = 27;
  for (let y = 78; y <= 148; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = (x - pcx) / prx;
      const dy = (y - pcy) / pry;
      const r = Math.hypot(dx, dy);
      const ang = Math.atan2(dy, dx);
      const notch = ang > 0.14 && ang < 0.62;
      const edgeWobble = Math.sin(ang * 9) * 0.025 + (snoise(x * 0.12, y * 0.12) - 0.5) * 0.04;
      const rad = 0.98 + edgeWobble;
      const rWall = Math.hypot(dx, (y - (pcy + 6)) / pry);
      if (!notch && r > rad && rWall <= rad && y > pcy) {
        occ[y * N + x] = 1;
        base[y * N + x] = pick(pad, 0.16 + (1 - rWall) * 0.35 - Math.abs(dx) * 0.12, x, y, 0.35);
        continue;
      }
      if (notch || r > rad) continue;
      occ[y * N + x] = 1;
      const veinPat = Math.pow(Math.abs(Math.cos(ang * 8)), 18);
      const subtleWave = Math.sin(ang * 14 + r * 3) * 0.06;
      const budSh = Math.hypot((x - 82) / 26, (y - 108) / 14);
      let l = 0.64 - dy * 0.24 - dx * 0.14 + veinPat * 0.24 + subtleWave;
      if (budSh < 1.0) l -= (1 - budSh) * 0.32;
      if (r > rad - 0.08 && y < 120) l += 0.16;
      base[y * N + x] = pick(pad, l, x, y, 0.36);
    }
  }
  for (let y = 84; y <= 112; y++) {
    const hw = 4.5 - (112 - y) * 0.02;
    for (let x = Math.round(82 - hw); x <= Math.round(82 + hw); x++) {
      const u = (x - 82) / hw;
      const i = y * N + x;
      occ[i] = 1;
      base[i] = pick(stem, 0.68 - u * 0.44, x, y, 0.28);
    }
  }

  const staticBuf = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) staticBuf[i] = OUT_PAD;
    }
  }
  for (let y = 118; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = OUT_PAD;
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    out[y * N + x] = c;
  }

  // Zero-allocation fast petal renderer using tight rotated bbox + reusable tmpP/colP!
  function drawPetal(anchorX, anchorY, len, width, tiltRad, litBias, warmGlow, ramp, edgeCol) {
    const ca = Math.cos(tiltRad), sa = Math.sin(tiltRad);
    // Compute exact tight world bbox from rotated petal rectangle corners
    const corners = [
      [-width - 1, -len - 1], [width + 1, -len - 1],
      [-width - 1, 2], [width + 1, 2]
    ];
    let xLo = N, xHi = 0, yLo = N, yHi = 0;
    for (const [cx0, cy0] of corners) {
      const wx = anchorX + cx0 * ca + cy0 * sa;
      const wy = anchorY - cx0 * sa + cy0 * ca;
      if (wx < xLo) xLo = wx; if (wx > xHi) xHi = wx;
      if (wy < yLo) yLo = wy; if (wy > yHi) yHi = wy;
    }
    xLo = Math.max(5, Math.floor(xLo)); xHi = Math.min(N - 6, Math.ceil(xHi));
    yLo = Math.max(5, Math.floor(yLo)); yHi = Math.min(N - 6, Math.ceil(yHi));
    let minX = N, maxX = 0, minY = N, maxY = 0;
    for (let y = yLo; y <= yHi; y++) {
      const ly = y - anchorY;
      for (let x = xLo; x <= xHi; x++) {
        const lx = x - anchorX;
        const px0 = lx * ca - ly * sa;
        const py0 = -(lx * sa + ly * ca);
        const t = py0 / len;
        if (t < 0 || t > 1.0) continue;
        const profile = Math.sin(Math.pow(t, 0.68) * Math.PI) * (1.0 - 0.16 * t * t);
        const hw = width * profile;
        if (Math.abs(px0) > hw) continue;
        const u = hw > 0.1 ? px0 / hw : 0;
        const vein = Math.sin(u * 11.0 + t * 2.0) * 0.05;
        let l = 0.34 + t * 0.34 + (1 - Math.abs(u)) * 0.18 + litBias + vein;
        if (t < 0.28) l -= (1 - t / 0.28) * 0.24;
        if (t > 0.78) l += 0.16;
        if (warmGlow > 0 && t < 0.55 && Math.abs(u) < 0.65) {
          l += warmGlow * (1 - t / 0.55) * 0.18;
        }
        const idx = y * N + x;
        tmpP[idx] = 1;
        colP[idx] = pick(ramp, l, x, y, 0.32);
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
    if (maxX < minX) return;
    for (let y = minY - 1; y <= maxY + 1; y++) {
      for (let x = minX - 1; x <= maxX + 1; x++) {
        const i = y * N + x;
        if (tmpP[i]) { out[i] = colP[i]; continue; }
        if (tmpP[i - 1] || tmpP[i + 1] || tmpP[i - N] || tmpP[i + N]) out[i] = edgeCol;
      }
    }
    for (let y = minY; y <= maxY; y++) tmpP.fill(0, y * N + minX, y * N + maxX + 1);
  }

  // Round sparkling morning water dewdrop with inner bounce light & dark rim
  function drawDew(cx0, cy0, r, glint) {
    const rr = r;
    const ri = Math.ceil(rr + 1);
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let dy = -ri; dy <= ri; dy++) {
      for (let dx = -ri; dx <= ri; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rr + 0.7) {
          if (d > rr - 0.15) px(x0 + dx, y0 + dy, dew[0]);
          else if (dx <= -0.5 && dy <= -0.5 && glint > 0.25) px(x0 + dx, y0 + dy, dew[3]);
          else if (dx >= 0.5 && dy >= 0.5) px(x0 + dx, y0 + dy, dew[2]);
          else px(x0 + dx, y0 + dy, dew[1]);
        }
      }
    }
  }

  function drawSpark(cx0, cy0, r) {
    const rr = Math.round(r);
    if (rr < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let i = -rr; i <= rr; i++) {
      px(x0 + i, y0, Math.abs(i) <= 1 ? pollen[3] : pollen[1]);
      px(x0, y0 + i, Math.abs(i) <= 1 ? pollen[3] : pollen[1]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    const breathe = 0.5 - 0.5 * Math.cos(phase);
    const spread = 0.08 + breathe * 0.22;
    out.set(staticBuf);

    if (breathe > 0.18) {
      const gx = 82, gy = 68 - Math.round(breathe * 2);
      const gr = Math.round(8 + breathe * 8);
      for (let dy = -gr; dy <= gr; dy++) {
        for (let dx = -gr; dx <= gr; dx++) {
          const d = Math.hypot(dx, dy) / gr;
          if (d <= 1.0) px(gx + dx, gy + dy, pick(pollen, 1.0 - d * 0.72, gx + dx, gy + dy, 0.3));
        }
      }
    }

    // Back cupped petals
    drawPetal(82, 92, 62, 18, -0.18 - spread * 0.9, -0.14, breathe * 0.5, petal, OUT_PET);
    drawPetal(82, 92, 62, 18, 0.18 + spread * 0.9, -0.20, breathe * 0.5, petal, OUT_PET);

    // Flanking outer parting petals
    drawPetal(77, 94, 59, 17, -0.44 - spread * 1.4, -0.02, breathe * 0.6, petal, OUT_PET);
    drawPetal(87, 94, 59, 17, 0.44 + spread * 1.4, -0.08, breathe * 0.6, petal, OUT_PET);

    // Inner upright luminous rose petals
    drawPetal(82, 94, 65, 19, -0.08 - spread * 0.35, 0.10, breathe * 0.8, petal, OUT_PET);
    drawPetal(82, 94, 65, 19, 0.08 + spread * 0.35, 0.04, breathe * 0.8, petal, OUT_PET);
    drawPetal(82, 96, 56, 20, 0.0, 0.14, breathe * 0.4, petal, OUT_PET);

    // Properly GREEN pointed sepal leaves cradling the base of the rosebud!
    drawPetal(75, 99, 27, 9.0, -0.78, -0.02, 0, stem, OUT_PAD);
    drawPetal(89, 99, 27, 9.0, 0.78, -0.10, 0, stem, OUT_PAD);
    drawPetal(82, 100, 18, 9.5, 0.0, 0.04, 0, stem, OUT_PAD);

    // Sparkling round morning dewdrops resting on emerald lily pad & rose petal
    const drops = [
      [48, 108, 2.7, 0],
      [63, 122, 2.2, 16],
      [112, 106, 2.5, 32],
      [94, 72, 1.9, 8],
    ];
    for (const [dx, dy, r, ph] of drops) {
      drawDew(dx, dy, r, 0.5 + 0.5 * Math.sin(((f + ph) / 48) * Math.PI * 2));
    }

    const spks = [
      { x: 68, y: 34, ph: 4, r: 3.0 },
      { x: 96, y: 30, ph: 22, r: 3.8 },
      { x: 82, y: 21, ph: 36, r: 2.5 },
    ];
    for (const s of spks) {
      const p = 0.5 + 0.5 * Math.sin(((f + s.ph) / 48) * Math.PI * 2);
      if (p > 0.35) drawSpark(s.x, s.y - p * 4, s.r * (p - 0.15));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glowing_lotus_bud_hi;
},
function(){
const carpenters_chalk_line_hi = (() => {
  // 大工の墨つぼと巻き糸道具 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.40) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const walnut = R("#26120e", "#3f1e14", "#5e2f1d", "#7f4326", "#a15c33", "#c37a47", "#dea068", "#f0c892");
  const gold = R("#693b14", "#9e6320", "#d49635", "#f5cb5f", "#fff2a8");
  const steel = R("#2a3040", "#4d566d", "#7a86a1", "#b0bdd3", "#e6eef8");
  const ink = R("#0b0a14", "#181529", "#2c2845", "#5a5380", "#a69ed1");
  const OUT_D = rgb("#1c0d12");
  const OUT_M = rgb("#3a1b14");

  function pset(buf, msk, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const i = y * N + x;
    buf[i] = c;
    if (msk) msk[i] = 1;
  }
  function poly(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(6, Math.floor(minY)); y <= Math.min(N - 7, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          pset(base, occ, x, y, fn(x, y));
        }
      }
    }
  }

  // Larger carved wooden spoked spool wheel with coiled obsidian ink thread (x: 42, y: 66)
  const wx = 44, wy = 65;
  for (let y = wy - 24; y <= wy + 24; y++) {
    for (let x = wx - 24; x <= wx + 24; x++) {
      const dx = x - wx, dy = y - wy;
      const d = Math.hypot(dx, dy);
      if (d > 22.5) continue;
      const ang = Math.atan2(dy, dx);
      if (d >= 16.0) {
        const l = 0.66 - dy * 0.02 - dx * 0.01 + (d > 20.0 ? -0.14 : 0.12);
        pset(base, occ, x, y, pick(walnut, l, x, y, 0.34));
      } else if (d >= 12.2) {
        const coil = Math.sin(ang * 22) * 0.12;
        pset(base, occ, x, y, pick(ink, 0.40 + coil - dy * 0.02, x, y, 0.25));
      } else if (d <= 5.5) {
        pset(base, occ, x, y, pick(gold, 0.74 - dy * 0.1 - dx * 0.06, x, y, 0.2));
      } else {
        const sp = Math.abs(Math.sin(ang * 2));
        if (sp < 0.28) pset(base, occ, x, y, pick(walnut, 0.56 - dy * 0.018, x, y, 0.3));
      }
    }
  }

  // Deeper, plumper sculpted traditional curved walnut sumitsubo body
  function bodyYTop(x) {
    if (x < 30) return 68 + (30 - x) * 0.85;
    if (x < 58) return 66 + Math.sin((x - 30) / 28 * Math.PI) * 5;
    if (x < 88) return 71 + (x - 58) * 0.10;
    return 74 + (x - 88) * 0.38;
  }
  function bodyYBot(x) {
    if (x < 28) return 96 + (x - 16) * 0.65;
    if (x < 72) return 114 - Math.pow((x - 50) / 40, 2) * 4;
    return 112 - Math.pow((x - 72) / 36, 1.7) * 18;
  }
  for (let x = 16; x <= 106; x++) {
    const yt = bodyYTop(x), yb = bodyYBot(x);
    if (yb <= yt) continue;
    for (let y = Math.floor(yt); y <= Math.ceil(yb); y++) {
      const t = (y - yt) / Math.max(1, yb - yt);
      const g1 = snoise(x * 0.09, y * 0.24);
      const g2 = snoise(x * 0.24, y * 0.45);
      const ring = Math.sin(y * 0.30 + g1 * 2.8 - x * 0.04) * 0.5 + 0.5;
      let l = 0.66 - t * 0.48 + (ring - 0.5) * 0.18 + (g2 - 0.5) * 0.10;
      if (t < 0.14) l += 0.18;
      if (t > 0.84) l -= 0.18;
      const scrollY = yt + (yb - yt) * 0.60 + Math.sin((x - 24) * 0.20) * 4.5;
      if (x > 26 && x < 92 && Math.abs(y - scrollY) < 1.3) {
        pset(base, occ, x, y, pick(gold, 0.84 - t * 0.35, x, y, 0.18));
        continue;
      }
      if (x > 28 && x < 88 && (x - 28) % 15 === 7 && Math.abs(y - (scrollY - 4)) < 1.4) {
        pset(base, occ, x, y, gold[3]);
        continue;
      }
      pset(base, occ, x, y, pick(walnut, l, x, y, 0.40));
    }
  }

  // Glossy obsidian recessed sumi ink basin
  for (let y = 73; y <= 92; y++) {
    for (let x = 60; x <= 93; x++) {
      const dx = (x - 76.5) / 15.5;
      const dy = (y - 82) / 7.0;
      const d = Math.hypot(dx, dy);
      if (d <= 1.0) {
        if (d > 0.78 && dy > -0.2) {
          pset(base, occ, x, y, pick(walnut, 0.44 + dx * 0.18, x, y, 0.25));
        } else {
          const spec = dx > -0.45 && dx < 0.15 && dy > -0.55 && dy < -0.1;
          pset(base, occ, x, y, spec ? ink[4] : pick(ink, 0.35 + (1 - d) * 0.25, x, y, 0.22));
        }
      }
    }
  }

  // Turned wooden & brass karuko anchor peg + brushed steel needle point on RIGHT
  poly([[134, 58], [145, 58], [145, 92], [134, 92]], (x, y) => {
    const u = (x - 139.5) / 5.5;
    let l = 0.68 - u * 0.42;
    if (y === 62 || y === 63 || y === 87 || y === 88) return pick(gold, 0.80 - u * 0.3, x, y, 0.15);
    if (y === 58) return gold[3];
    return pick(walnut, l, x, y, 0.3);
  });
  for (let y = 50; y <= 59; y++) {
    for (let x = 134; x <= 145; x++) {
      const u = (x - 139.5) / 5.2, v = (y - 54.5) / 4.2;
      if (u * u + v * v <= 1.0) pset(base, occ, x, y, pick(gold, 0.80 - u * 0.25 - v * 0.3, x, y, 0.2));
    }
  }
  poly([[136, 92], [143, 92], [139.5, 118]], (x, y) => {
    const t = (y - 92) / 26;
    const hw = Math.max(0.5, 3.5 * (1 - t));
    const u = (x - 139.5) / hw;
    return pick(steel, 0.72 - u * 0.35 + (u < -0.2 ? 0.18 : 0), x, y, 0.2);
  });

  const staticBuf = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) {
        staticBuf[i] = y > 96 ? OUT_D : OUT_M;
      }
    }
  }
  for (let y = 96; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = OUT_D;
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    out[y * N + x] = c;
  }

  function drawDrop(cx0, cy0, r) {
    const rr = Math.round(r);
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (dx * dx + dy * dy <= rr * rr + 0.5) px(x0 + dx, y0 + dy, (dx < 0 && dy < 0) ? ink[4] : ink[0]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    out.set(staticBuf);

    const cycle = f % 24;
    let pluckAmp = 0;
    if (cycle < 10) pluckAmp = -(cycle / 10) * 5.5;
    else if (cycle < 22) {
      const age = cycle - 10;
      pluckAmp = Math.cos(age * 1.9) * Math.pow(1 - age / 12, 1.4) * 8.0;
    }

    const x0 = 76, x1 = 138, yBase = 82;
    for (let x = x0; x <= x1; x++) {
      const t = (x - x0) / (x1 - x0);
      const env = Math.sin(t * Math.PI);
      const y = Math.round(yBase + pluckAmp * env);
      if (cycle >= 10 && cycle <= 14) px(x, Math.round(yBase - pluckAmp * env * 0.45), ink[3]);
      px(x, y - 1, ink[3]);
      px(x, y, ink[0]);
      px(x, y + 1, ink[1]);
    }
    px(135, 81, ink[0]); px(142, 81, ink[0]);
    px(136, 83, ink[0]); px(141, 83, ink[0]);

    if (cycle >= 10 && cycle <= 22) {
      const p = (cycle - 10) / 12;
      const drops = [
        { bx: 94, vx: -8, vy: -28 },
        { bx: 108, vx: 4, vy: -34 },
        { bx: 120, vx: 12, vy: -24 },
        { bx: 101, vx: -6, vy: 22 },
        { bx: 115, vx: 9, vy: 18 },
      ];
      for (const d of drops) {
        drawDrop(d.bx + d.vx * p, yBase + d.vy * p + 22 * p * p, Math.max(0.8, 2.0 * (1 - p * 0.75)));
      }
    }

    const shimmer = 0.5 + 0.5 * Math.sin((f / 48) * Math.PI * 2);
    if (shimmer > 0.42) {
      px(72, 80, rgb("#e8e4ff"));
      px(73, 80, ink[4]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return carpenters_chalk_line_hi;
},
function(){
const lantern_jelly_sprite_hi = (() => {
  // 提灯を灯す浮遊クラゲ魔物 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmpT = new Uint8Array(N * N);
  const colT = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function packRGB(r, g, b) {
    return (0xff000000 | clamp(r | 0, 0, 255) | (clamp(g | 0, 0, 255) << 8) | (clamp(b | 0, 0, 255) << 16)) >>> 0;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.40) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Smooth multi-stop translucent indigo -> rose-violet -> amber -> white lantern color blend!
  const glowStops = [
    [52, 44, 126],
    [96, 70, 178],
    [164, 84, 156],
    [224, 116, 76],
    [252, 178, 72],
    [255, 232, 138],
    [255, 252, 224],
  ];
  function sampleGlow(t, dither) {
    const u = clamp(t + dither, 0, 0.999) * (glowStops.length - 1);
    const i = Math.floor(u), frac = u - i;
    const a = glowStops[i], b = glowStops[i + 1];
    const r = Math.round(lerp(a[0], b[0], frac) / 14) * 14;
    const g = Math.round(lerp(a[1], b[1], frac) / 14) * 14;
    const bl = Math.round(lerp(a[2], b[2], frac) / 14) * 14;
    return packRGB(r, g, bl);
  }

  const frill = R("#303880", "#4b79bd", "#6ec2eb", "#aeeeff", "#ebfcff");
  const tentacle = R("#231845", "#3f2673", "#643a9e", "#8f5cc4", "#bc8be8", "#e6ccff");
  const spark = R("#c97e1c", "#f5be3d", "#ffec94", "#ffffff");
  const OUT_D = rgb("#1a1236");
  const OUT_L = rgb("#4c3c94");

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    out[y * N + x] = c;
  }

  function drawTentacle(baseX, baseY, len, thick, phase, seed, isBright) {
    let minX = N, maxX = 0, minY = N, maxY = 0;
    const steps = Math.ceil(len * 1.4);
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const sway = Math.sin(t * 4.4 - phase * 2 + seed) * (4.0 + t * 9.0) + Math.sin(phase + seed) * t * 3.0;
      const xC = baseX + sway;
      const yC = baseY + t * len;
      const hw = Math.max(0.6, thick * (1 - t * 0.60));
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const x = Math.round(xC + dx), y = Math.round(yC);
        if (x < 6 || y < 6 || x > N - 7 || y > N - 7) continue;
        const i = y * N + x;
        tmpT[i] = 1;
        let l = (isBright ? 0.54 : 0.36) + (dx < 0 ? 0.14 : -0.08) + t * 0.28;
        colT[i] = (t > 0.84) ? pick(spark, 0.55 + (t - 0.84) * 2.5, x, y, 0.2) : pick(tentacle, l, x, y, 0.32);
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
    if (maxX < minX) return;
    for (let y = minY - 1; y <= maxY + 1; y++) {
      for (let x = minX - 1; x <= maxX + 1; x++) {
        const i = y * N + x;
        if (tmpT[i]) { out[i] = colT[i]; continue; }
        if (tmpT[i - 1] || tmpT[i + 1] || tmpT[i - N] || tmpT[i + N]) out[i] = OUT_D;
      }
    }
    for (let y = minY; y <= maxY; y++) tmpT.fill(0, y * N + minX, y * N + maxX + 1);
  }

  function drawSpark(cx0, cy0, r) {
    const rr = Math.round(r);
    if (rr < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let i = -rr; i <= rr; i++) {
      px(x0 + i, y0, Math.abs(i) <= 1 ? spark[3] : spark[2]);
      px(x0, y0 + i, Math.abs(i) <= 1 ? spark[3] : spark[2]);
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    const bob = Math.sin(phase) * 5.0;
    const pulse = Math.sin(phase * 2);
    const bellCx = 82;
    const bellCy = 64 + bob;
    const bellRx = 39 + pulse * 3.0;
    const bellRy = 34 - pulse * 2.2;
    const flicker = 0.90 + 0.10 * Math.sin(phase * 4 + 0.5);

    out.fill(0);

    drawTentacle(59, bellCy + 20, 56, 2.3, phase, 0.2, false);
    drawTentacle(105, bellCy + 20, 54, 2.3, phase, 2.5, false);
    drawTentacle(82, bellCy + 21, 64, 3.0, phase, 1.3, true);

    let minX = N, maxX = 0, minY = N, maxY = 0;
    for (let y = Math.floor(bellCy - bellRy - 4); y <= Math.ceil(bellCy + 30); y++) {
      for (let x = Math.floor(bellCx - bellRx - 5); x <= Math.ceil(bellCx + bellRx + 5); x++) {
        if (x < 6 || y < 6 || x > N - 7 || y > N - 7) continue;
        const dx = (x - bellCx) / bellRx;
        const dy = (y - bellCy) / bellRy;
        const rimWave = Math.sin(dx * Math.PI * 4.5 + phase) * 0.065;
        const botCut = 0.64 + rimWave + Math.pow(Math.abs(dx), 2) * 0.14;
        if (dy > botCut) continue;

        const rCap = Math.hypot(dx, dy < 0 ? dy : dy * 0.86);
        if (rCap > 1.0 && dy < 0.35) continue;
        if (Math.abs(dx) > 1.04 - Math.max(0, dy - 0.15) * 0.12) continue;

        const idx = y * N + x;
        tmpT[idx] = 1;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;

        // Soft seamless translucent inner lantern radiance fading smoothly violet -> rose -> amber -> white!
        const tipSway = Math.sin(phase * 3) * 0.10 * clamp(-dy, 0, 1);
        const fx = (x - bellCx) / (bellRx * 0.72) - tipSway;
        const fy = (y - (bellCy + 5)) / (bellRy * 0.68);
        const flameR = Math.hypot(fx, fy * 0.92);
        const heat = clamp((1.0 - flameR * 0.92) * flicker, 0, 1);
        const rib = Math.cos(dx * Math.PI * 3.0) * 0.055;
        const spec = Math.hypot((dx + 0.36) / 0.34, (dy + 0.40) / 0.22);

        if (dy > botCut - 0.14) {
          colT[idx] = pick(frill, 0.48 + (dy - (botCut - 0.14)) / 0.14 * 0.42 + heat * 0.22, x, y, 0.3);
        } else {
          // Teardrop luminous candle core + silky translucent glass refraction rim
          let t = heat * 0.92 + rib + (spec < 1.0 && dy < 0 ? (1 - spec) * 0.28 : 0);
          if (rCap > 0.88) t = Math.max(t, 0.28 + (rCap - 0.88) * 1.4);
          colT[idx] = sampleGlow(t, (bayer(x, y) - 0.5) * 0.09);
        }
      }
    }

    if (maxX >= minX) {
      for (let y = minY - 1; y <= maxY + 1; y++) {
        for (let x = minX - 1; x <= maxX + 1; x++) {
          const i = y * N + x;
          if (tmpT[i]) { out[i] = colT[i]; continue; }
          if (tmpT[i - 1] || tmpT[i + 1] || tmpT[i - N] || tmpT[i + N]) {
            out[i] = y < bellCy ? OUT_L : OUT_D;
          }
        }
      }
      for (let y = minY; y <= maxY; y++) tmpT.fill(0, y * N + minX, y * N + maxX + 1);
    }

    for (const ex of [bellCx - 12, bellCx + 12]) {
      const ey = Math.round(bellCy + 15);
      px(ex - 1, ey, OUT_D); px(ex, ey, OUT_D); px(ex + 1, ey, OUT_D);
      px(ex - 1, ey + 1, OUT_D); px(ex, ey + 1, OUT_D); px(ex + 1, ey + 1, OUT_D);
      px(ex - 1, ey - 1, spark[3]);
      px(ex + (ex < bellCx ? -4 : 4), ey + 2, rgb("#ffb078"));
    }

    drawTentacle(69, bellCy + 21, 64, 2.6, phase, 0.9, true);
    drawTentacle(95, bellCy + 21, 60, 2.6, phase, 3.6, true);

    const orbs = [
      { x: 31, y: 58, ph: 0, r: 3.2 },
      { x: 132, y: 52, ph: 16, r: 3.8 },
      { x: 125, y: 92, ph: 32, r: 2.6 },
      { x: 37, y: 102, ph: 24, r: 2.4 },
    ];
    for (const o of orbs) {
      const p = 0.5 + 0.5 * Math.sin(((f + o.ph) / 48) * Math.PI * 2);
      if (p > 0.30) drawSpark(o.x + Math.sin(phase + o.ph) * 3, o.y - p * 4, o.r * (0.4 + p * 0.7));
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return lantern_jelly_sprite_hi;
},
function(){
const beehive_beekeeper_hi = (() => {
  // 防護網帽子の陽気な養蜂家 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.38) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // Warm ivory-honey canvas suit (never flat sterile gray!), woven golden straw hat, crisp diamond mesh veil, tin smoker
  const straw = R("#5c3a14", "#8a5a1e", "#ba8330", "#dfb04e", "#f6d479", "#ffecaa");
  const suit = R("#7a6f68", "#9e9489", "#c4bbaf", "#dfd8ce", "#f2ede6", "#fffdf9");
  const skin = R("#b86b56", "#d98d70", "#f2b494", "#ffd5b8");
  const glove = R("#7a4d0e", "#b57a16", "#e0ab24", "#f8d443", "#fff18a");
  const leather = R("#2d1612", "#4d2819", "#733e24", "#9c5933");
  const tin = R("#303847", "#525e73", "#7d8ba3", "#b2bfd4", "#e3ecf7");
  const smoke = R("#a7b5c9", "#ced8e6", "#eef4fa", "#ffffff");
  const OUT_D = rgb("#211a26");
  const OUT_M = rgb("#4c372e");

  function pset(buf, msk, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const i = y * N + x;
    buf[i] = c;
    if (msk) msk[i] = 1;
  }
  function disk(cx0, cy0, rx, ry, fn) {
    for (let y = Math.floor(cy0 - ry - 1); y <= Math.ceil(cy0 + ry + 1); y++) {
      for (let x = Math.floor(cx0 - rx - 1); x <= Math.ceil(cx0 + rx + 1); x++) {
        const u = (x - cx0) / rx, v = (y - cy0) / ry;
        if (u * u + v * v <= 1.0) pset(base, occ, x, y, fn(x, y, u, v));
      }
    }
  }
  function poly(pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(6, Math.floor(minY)); y <= Math.min(N - 7, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          pset(base, occ, x, y, fn(x, y));
        }
      }
    }
  }

  // Cheerful sturdy leather laced work boots (planted stance!)
  disk(60, 138, 12, 6.5, (x, y, u, v) => pick(leather, v > 0.45 ? 0.16 : 0.60 - v * 0.35 - u * 0.12, x, y, 0.28));
  disk(91, 138, 12, 6.5, (x, y, u, v) => pick(leather, v > 0.45 ? 0.16 : 0.60 - v * 0.35 - u * 0.12, x, y, 0.28));

  // Tapered cozy warm-ivory canvas overalls legs with knee creases
  poly([[51, 102], [99, 102], [100, 133], [82, 133], [75, 117], [68, 133], [50, 133]], (x, y) => {
    const legU = x < 75 ? (x - 60) / 11 : (x - 91) / 11;
    const crease = Math.sin((y - 102) * 0.28 + legU) * 0.06;
    let l = 0.70 - Math.abs(legU) * 0.26 - legU * 0.16 - (y - 102) * 0.008 + crease;
    if (y > 127) l -= 0.18;
    return pick(suit, l, x, y, 0.36);
  });

  // Rounded relaxed left shoulder & bent elbow sleeve + yellow protective rubber gauntlet glove!
  disk(45, 79, 11, 10, (x, y, u, v) => pick(suit, 0.76 - u * 0.24 - v * 0.22, x, y, 0.32));
  poly([[35, 81], [50, 81], [49, 106], [36, 106]], (x, y) => {
    const u = (x - 42.5) / 7;
    return pick(suit, 0.72 - Math.abs(u) * 0.28 - u * 0.16 + Math.sin(y * 0.35) * 0.06, x, y, 0.32);
  });
  disk(42, 112, 8.5, 8.5, (x, y, u, v) => pick(glove, 0.76 - u * 0.24 - v * 0.26 + (v < -0.5 ? 0.12 : 0), x, y, 0.28));

  // Rounded cozy beekeeper protective torso jacket with soft waist taper, collar folds & chest pockets
  poly([[46, 74], [58, 67], [92, 67], [104, 74], [102, 104], [48, 104]], (x, y) => {
    const u = (x - 75) / 28;
    const fold = Math.sin((y - 67) * 0.24 + u * 1.6) * 0.055;
    let l = 0.76 - Math.abs(u) * 0.24 - u * 0.18 + fold;
    if (Math.abs(x - 75) < 1.2) l = 0.26;
    if (y >= 79 && y <= 89 && x >= 53 && x <= 67) {
      if (y === 79 || y === 89 || x === 53 || x === 67) l = 0.32;
      else if (y === 82) l = 0.42;
    }
    if (y >= 79 && y <= 89 && x >= 83 && x <= 97) {
      if (y === 79 || y === 89 || x === 83 || x === 97) l = 0.32;
      else if (y === 82) l = 0.42;
    }
    return pick(suit, l, x, y, 0.34);
  });

  // Warm brown leather utility belt with sculpted brass buckle
  poly([[48, 97], [102, 97], [102, 105], [48, 105]], (x, y) => {
    if (x >= 70 && x <= 80 && y >= 96 && y <= 106) {
      const inner = x >= 72 && x <= 78 && y >= 98 && y <= 104;
      return inner ? leather[1] : pick(straw, 0.86 - (y - 96) * 0.06, x, y, 0.2);
    }
    return pick(leather, 0.62 - (y - 97) * 0.07 - Math.abs(x - 75) * 0.005, x, y, 0.28);
  });

  // Right shoulder & curved sleeve reaching forward to hold tin smoker
  disk(102, 79, 10, 9.5, (x, y, u, v) => pick(suit, 0.70 - u * 0.22 - v * 0.22, x, y, 0.32));
  poly([[97, 81], [116, 89], [112, 100], [94, 92]], (x, y) => pick(suit, 0.68 - (y - 81) * 0.015, x, y, 0.32));
  disk(116, 97, 8, 7, (x, y, u, v) => pick(glove, 0.74 - u * 0.22 - v * 0.24, x, y, 0.26));

  // Cheerful smiling round face clearly visible through diamond protective mesh veil!
  disk(75, 57, 19, 16, (x, y, u, v) => pick(skin, 0.76 - v * 0.22 - u * 0.16, x, y, 0.26));
  disk(64, 60, 4.4, 2.6, () => rgb("#f58d99"));
  disk(86, 60, 4.4, 2.6, () => rgb("#f58d99"));
  for (const ex of [67, 83]) {
    pset(base, occ, ex - 2, 55, OUT_D); pset(base, occ, ex - 1, 54, OUT_D);
    pset(base, occ, ex, 54, OUT_D); pset(base, occ, ex + 1, 55, OUT_D);
  }
  for (let mx = -5; mx <= 5; mx++) {
    const my = 63 - Math.round((mx * mx) / 14);
    pset(base, occ, 75 + mx, my + 1, rgb("#a8404f"));
    if (Math.abs(mx) < 3) pset(base, occ, 75 + mx, my, rgb("#fffaf2"));
  }

  // Draped delicate diamond protective veil hanging cleanly from round hat brim to gathered collar!
  for (let y = 45; y <= 73; y++) {
    const t = (y - 45) / 28;
    const hw = 24 - Math.pow(t, 1.4) * 3.5;
    for (let x = Math.round(75 - hw); x <= Math.round(75 + hw); x++) {
      const diag = (((x + y) % 6 === 0) || ((x - y + 200) % 6 === 0));
      const edge = Math.abs(x - 75) > hw - 2.2;
      if (edge) pset(base, occ, x, y, pick(suit, 0.74 - (x - 75) * 0.01, x, y, 0.2));
      else if (diag) pset(base, occ, x, y, (y < 66 && Math.abs(x - 75) < 15) ? suit[3] : suit[4]);
    }
  }
  poly([[54, 68], [96, 68], [93, 74], [57, 74]], (x, y) => pick(suit, 0.60 - (y - 68) * 0.08, x, y, 0.25));

  // Wide woven golden straw beekeeper hat with warm olive-brown band
  disk(75, 43, 34, 8.5, (x, y, u, v) => {
    const weave = Math.sin(Math.hypot(u * 20, v * 10)) * 0.08 + ((x + y) & 1 ? 0.04 : -0.04);
    let l = 0.72 - v * 0.30 - u * 0.16 + weave;
    if (v > 0.45) l -= 0.18;
    return pick(straw, l, x, y, 0.32);
  });
  disk(75, 34, 21, 13, (x, y, u, v) => {
    if (v > 0.38 && v < 0.78) return pick(leather, 0.56 - u * 0.22 - (v - 0.5) * 0.4, x, y, 0.26);
    const weave = Math.sin(y * 1.1) * 0.08 + Math.sin(x * 0.8 + y * 0.3) * 0.06;
    return pick(straw, 0.78 - v * 0.35 - u * 0.18 + weave, x, y, 0.32);
  });

  // Curved tin bee smoker with leather squeeze bellows
  poly([[116, 80], [125, 80], [124, 102], [116, 102]], (x, y) => pick(leather, 0.52 - (y - 80) * 0.015, x, y, 0.26));
  poly([[122, 83], [137, 83], [137, 106], [122, 106]], (x, y) => {
    const u = (x - 129.5) / 7.5;
    let l = 0.68 - Math.abs(u + 0.2) * 0.48 - (y - 83) * 0.008;
    if (y === 86 || y === 102) l = 0.24;
    return pick(tin, l, x, y, 0.26);
  });
  poly([[121, 83], [138, 83], [133, 71], [126, 71]], (x, y) => {
    const t = (y - 71) / 12;
    const u = (x - 129.5) / Math.max(1, 3.5 + t * 5);
    return pick(tin, 0.74 - Math.abs(u + 0.22) * 0.50, x, y, 0.22);
  });

  const baked = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baked[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) baked[i] = y > 102 ? OUT_D : OUT_M;
    }
  }
  for (let y = 122; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!baked[i] && occ[i - N] && !occ[i + N]) baked[i] = OUT_D;
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    out[y * N + x] = c;
  }

  function drawSmoke(cx0, cy0, r) {
    const rr = Math.round(r);
    if (rr < 2) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    const rim = rgb("#7e8da3");
    for (let dy = -rr - 1; dy <= rr + 1; dy++) {
      for (let dx = -rr - 1; dx <= rr + 1; dx++) {
        const d = Math.hypot(dx, dy);
        if (d <= rr + 0.8 && d > rr - 0.1) px(x0 + dx, y0 + dy, rim);
      }
    }
    for (let dy = -rr; dy <= rr; dy++) {
      for (let dx = -rr; dx <= rr; dx++) {
        if (Math.hypot(dx, dy) <= rr) px(x0 + dx, y0 + dy, pick(smoke, 0.80 - (dx + dy) / (rr * 2.5), x0 + dx, y0 + dy, 0.25));
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    const nod = Math.round(Math.sin(phase) * 1.3);

    out.fill(0);
    for (let y = 18; y < 148; y++) {
      const sy = y < 104 ? y - nod : y;
      if (sy < 0 || sy >= N) continue;
      for (let x = 26; x < 148; x++) {
        const col = baked[sy * N + x];
        if (col) out[y * N + x] = col;
      }
    }

    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 47;
      if (p > 0.02 && p < 0.94) {
        drawSmoke(129 + Math.sin(p * Math.PI * 2.2 + k) * 6 + p * 6, 68 + nod - p * 44, 3.2 + Math.sin(p * Math.PI) * 5.8);
      }
    }

    const bx = Math.round(33 + Math.cos(phase) * 6);
    const by = Math.round(42 + Math.sin(phase * 2) * 5);
    const wingUp = (f & 1) === 0;
    px(bx - 1, by - (wingUp ? 2 : 1), rgb("#e6f6ff"));
    px(bx + 1, by - (wingUp ? 2 : 1), rgb("#e6f6ff"));
    px(bx - 2, by, OUT_D); px(bx - 1, by, glove[3]);
    px(bx, by, OUT_D); px(bx + 1, by, glove[3]); px(bx + 2, by, OUT_D);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beehive_beekeeper_hi;
},
function(){
const toggle_switch_pill_hi = (() => {
  // 滑らかに切り替わるトグルスイッチ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const bezelMask = new Uint8Array(N * N);
  const bezelCol = new Uint32Array(N * N);
  const trackMask = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.36) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }
  function packRGB(r, g, b) {
    return (0xff000000 | clamp(r | 0, 0, 255) | (clamp(g | 0, 0, 255) << 8) | (clamp(b | 0, 0, 255) << 16)) >>> 0;
  }

  // Brushed metallic housing rim, glossy satin porcelain knob, smoothly shifting slate-gray -> emerald track
  const bezel = R("#222536", "#383d54", "#555c78", "#7d85a1", "#abb4cc", "#dae2f0", "#f4f8ff");
  const knob = R("#64708a", "#8996b0", "#b2bed4", "#d6dfed", "#edf2f8", "#ffffff");
  const OUT_D = rgb("#1b1d2b");
  const OUT_L = rgb("#464d66");

  // Rounded horizontal capsule SDF centered at (82, 82), span x: 16..148 (width 132px -> ~80% occupancy!)
  const cx = 82, cy = 82, halfStraight = 34;
  function pillSDF(x, y, rad) {
    const dx = Math.max(Math.abs(x - cx) - halfStraight, 0);
    const dy = y - cy;
    return Math.hypot(dx, dy) - rad;
  }

  // Pre-bake brushed metallic outer bezel housing + inner track recess mask
  for (let y = 40; y <= 126; y++) {
    for (let x = 10; y <= 126 && x <= 154; x++) {
      const dOut = pillSDF(x, y, 36);
      const dIn = pillSDF(x, y, 30);
      if (dOut > 0) continue;
      const idx = y * N + x;
      bezelMask[idx] = 1;
      if (dIn <= 0) {
        trackMask[idx] = 1;
      } else {
        // Chamfered metallic housing bezel rim
        const tY = (y - (cy - 36)) / 72;
        const brush = Math.sin(x * 0.45) * 0.04;
        let l = 0.72 - tY * 0.56 + brush;
        if (dOut > -2.0 && y < cy) l += 0.20;
        if (dIn < 2.0 && y > cy) l += 0.22; // inner lower rim catchlight lip
        if (dIn < 2.0 && y <= cy) l -= 0.22; // inner upper lip shadow
        bezelCol[idx] = pick(bezel, l, x, y, 0.25);
      }
    }
  }

  // Subtle drop thickness beneath lower edge of pill frame for tactile 3D hardware depth
  const staticBuf = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (bezelMask[i]) { staticBuf[i] = bezelCol[i]; continue; }
      if (bezelMask[i - 1] || bezelMask[i + 1] || bezelMask[i - N] || bezelMask[i + N]) {
        staticBuf[i] = y > 90 ? OUT_D : OUT_L;
      }
    }
  }
  for (let y = 100; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && bezelMask[i - N] && !bezelMask[i + N]) staticBuf[i] = OUT_D;
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    out[y * N + x] = c;
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    // Smooth snappy ease-in-out slide: OFF (left) -> ON (right) -> hold -> OFF
    let slide = 0;
    if (f >= 6 && f < 18) {
      const u = (f - 6) / 12;
      slide = u * u * (3 - 2 * u);
    } else if (f >= 18 && f < 30) {
      slide = 1;
    } else if (f >= 30 && f < 42) {
      const u = (f - 30) / 12;
      slide = 1 - u * u * (3 - 2 * u);
    }
    const knobX = Math.round(lerp(49, 115, slide));
    const knobY = 82;
    const knobR = 25;

    out.set(staticBuf);

    // 1) Shade recessed track cavity smoothly blending from cool slate gray (OFF) to vibrant emerald green (ON)
    const r0 = lerp(88, 22, slide), g0 = lerp(96, 178, slide), b0 = lerp(116, 94, slide);
    for (let y = 48; y <= 116; y++) {
      const ty = (y - 52) / 60;
      for (let x = 16; x <= 148; x++) {
        const i = y * N + x;
        if (!trackMask[i]) continue;
        const dIn = -pillSDF(x, y, 30);
        // Inner top overhang cavity shadow + glossy lower trough bounce light
        let lum = 0.78 + ty * 0.28;
        if (y < 60) lum *= 0.62 + (y - 52) / 16 * 0.38;
        else if (dIn < 4) lum *= 0.72;
        if (y > 96) lum += 0.14;
        // Soft curved cast shadow directly behind/right-bottom of white sliding knob
        const dSh = Math.hypot(x - (knobX + 3), y - (knobY + 4));
        if (dSh < knobR + 5) lum *= 0.68 + clamp((dSh - knobR + 2) / 7, 0, 1) * 0.32;
        // Posterized subtle Bayer quantization for clean crisp pixel-art shading
        const d = (bayer(x, y) - 0.5) * 14;
        const rr = Math.round((r0 * lum + d) / 12) * 12;
        const gg = Math.round((g0 * lum + d) / 12) * 12;
        const bb = Math.round((b0 * lum + d) / 12) * 12;
        out[i] = packRGB(rr, gg, bb);
      }
    }

    // 2) Crisp embedded O (OFF, right side) and I (ON, left side) state glyphs inside track
    if (slide < 0.75) {
      const ix = 115, iy = 82;
      const col = rgb(slide < 0.35 ? "#dde4f0" : "#b8e6ca");
      for (let y = iy - 9; y <= iy + 9; y++) {
        for (let x = ix - 9; x <= ix + 9; x++) {
          const d = Math.hypot(x - ix, y - iy);
          if (d >= 5.2 && d <= 8.5) px(x, y, col);
        }
      }
    }
    if (slide > 0.25) {
      const ix = 49, iy = 82;
      const col = rgb("#ecfff2");
      for (let y = iy - 9; y <= iy + 9; y++) {
        for (let x = ix - 2; x <= ix + 2; x++) px(x, y, col);
      }
    }

    // 3) Draw circular tactile satin-white sliding toggle knob with crisp dark outline & top specular arc
    for (let y = knobY - knobR - 1; y <= knobY + knobR + 1; y++) {
      for (let x = knobX - knobR - 1; x <= knobX + knobR + 1; x++) {
        const dx = x - knobX, dy = y - knobY;
        const d = Math.hypot(dx, dy);
        if (d > knobR + 1.1) continue;
        if (d > knobR) {
          px(x, y, dy > 6 ? OUT_D : OUT_L);
          continue;
        }
        const u = dx / knobR, v = dy / knobR;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // Soft spherical lighting + recessed tactile thumb dimple ring inside knob
        let l = 0.36 + 0.56 * Math.max(0, -0.35 * u - 0.55 * v + 0.75 * z);
        if (d > knobR - 3.5 && v < -0.25) l += 0.16;
        if (d > knobR - 2.2 && v > 0.35) l -= 0.18;
        const dimp = Math.hypot(u, v);
        if (dimp > 0.44 && dimp < 0.56) {
          l += (v < 0 ? -0.10 : 0.10);
        }
        px(x, y, pick(knob, l, x, y, 0.30));
      }
    }

    // Subtle specular glint star popping when knob snaps into green ON position
    if (f >= 16 && f <= 26) {
      const p = Math.sin(((f - 16) / 10) * Math.PI);
      const r = Math.round(2 + p * 5);
      const gx = 104, gy = 67;
      for (let i = -r; i <= r; i++) {
        px(gx + i, gy, rgb("#ffffff"));
        px(gx, gy + i, rgb("#ffffff"));
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return toggle_switch_pill_hi;
},
function(){
const red_panda_apple_munch_hi = (() => {
  // リンゴをかじるレッサーパンダ 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const tmpBuf = new Uint8Array(N * N);
  const colBuf = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.38) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const rust = R("#4d1c16", "#782b18", "#a83e1f", "#cf5925", "#e87a38", "#f7a25e", "#ffc98f");
  const cream = R("#8f786a", "#b89f8b", "#dec9b4", "#f5e9d9", "#fffaf2");
  const choco = R("#1a0f18", "#2d1a20", "#452726", "#643a31", "#855241");
  const apple = R("#5c0b1e", "#941428", "#cc2735", "#ed4747", "#ff7a6b", "#ffc0b0", "#ffebe6");
  const leaf = R("#1d5428", "#358038", "#62c24c", "#a6eb75");
  const crumb = R("#e8dfb8", "#fffbe0");
  const OUT_D = rgb("#211118");
  const OUT_M = rgb("#4a2018");

  function pset(buf, msk, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    const i = y * N + x;
    buf[i] = c;
    if (msk) msk[i] = 1;
  }
  function disk(buf, msk, cx0, cy0, rx, ry, fn) {
    for (let y = Math.floor(cy0 - ry - 1); y <= Math.ceil(cy0 + ry + 1); y++) {
      for (let x = Math.floor(cx0 - rx - 1); x <= Math.ceil(cx0 + rx + 1); x++) {
        const u = (x - cx0) / rx, v = (y - cy0) / ry;
        const d = u * u + v * v;
        if (d <= 1.0) pset(buf, msk, x, y, fn(x, y, u, v, Math.sqrt(d)));
      }
    }
  }
  function poly(buf, msk, pts, fn) {
    let minY = N, maxY = 0;
    for (const p of pts) { if (p[1] < minY) minY = p[1]; if (p[1] > maxY) maxY = p[1]; }
    for (let y = Math.max(6, Math.floor(minY)); y <= Math.min(N - 7, Math.ceil(maxY)); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((u, v) => u - v);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.max(6, Math.round(xs[i])); x <= Math.min(N - 7, Math.round(xs[i + 1])); x++) {
          pset(buf, msk, x, y, fn(x, y));
        }
      }
    }
  }

  // Fluffy striped ringed tail with zero-alloc bbox stamp
  function drawTail(wagRad) {
    let minX = N, maxX = 0, minY = N, maxY = 0;
    const steps = 62;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const sway = Math.sin(wagRad) * t * t * 14;
      const cx0 = 68 - t * 34 - Math.sin(t * Math.PI) * 16 + sway * 0.5;
      const cy0 = 123 - t * 65 + Math.sin(t * Math.PI * 0.6) * 4;
      const rad = 12.5 + Math.sin(t * Math.PI) * 5.5 - (t > 0.85 ? (t - 0.85) * 32 : 0);
      const ringIdx = Math.floor(t * 7.5);
      const isDark = ringIdx === 7;
      const isCream = (ringIdx % 2 === 1) && !isDark;
      const rr = Math.ceil(rad);
      for (let dy = -rr; dy <= rr; dy++) {
        for (let dx = -rr; dx <= rr; dx++) {
          if (dx * dx + dy * dy <= rad * rad) {
            const x = Math.round(cx0 + dx), y = Math.round(cy0 + dy);
            if (x < 6 || y < 6 || x > N - 7 || y > N - 7) continue;
            const i = y * N + x;
            const fluff = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.22;
            const l = 0.68 - (dx + dy) / (rad * 2.5) + fluff;
            tmpBuf[i] = 1;
            colBuf[i] = isDark ? pick(choco, l, x, y, 0.3) : isCream ? pick(cream, l, x, y, 0.3) : pick(rust, l, x, y, 0.34);
            if (x < minX) minX = x; if (x > maxX) maxX = x;
            if (y < minY) minY = y; if (y > maxY) maxY = y;
          }
        }
      }
    }
    if (maxX >= minX) {
      for (let y = minY - 1; y <= maxY + 1; y++) {
        for (let x = minX - 1; x <= maxX + 1; x++) {
          const i = y * N + x;
          if (tmpBuf[i]) { out[i] = colBuf[i]; continue; }
          if (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N]) out[i] = OUT_D;
        }
      }
      for (let y = minY; y <= maxY; y++) tmpBuf.fill(0, y * N + minX, y * N + maxX + 1);
    }
  }

  // Plump sitting body & hind paws
  disk(90, 114, 29, 25, (x, y, u, v) => {
    const tuft = (snoise(x * 0.34, y * 0.34) - 0.5) * 0.16;
    const isRustBack = u < -0.58 || u > 0.68 || v < -0.55;
    let l = 0.56 - v * 0.26 - u * 0.18 + tuft;
    return isRustBack ? pick(rust, l + 0.1, x, y, 0.36) : pick(choco, l, x, y, 0.32);
  });
  disk(74, 136, 12.5, 8, (x, y, u, v) => pick(choco, 0.58 - v * 0.35 - u * 0.15, x, y, 0.28));
  disk(108, 136, 12.5, 8, (x, y, u, v) => pick(choco, 0.58 - v * 0.35 - u * 0.15, x, y, 0.28));

  // Pointed triangular ears with cream outer rims
  poly(main, occ, [[54, 48], [62, 23], [84, 36]], (x, y) => {
    const dInner = Math.hypot((x - 68) / 8, (y - 38) / 10);
    if (y < 30 || x < 59) return pick(cream, 0.80 - (y - 23) * 0.02, x, y, 0.28);
    if (dInner < 0.72) return pick(choco, 0.38 + (y - 30) * 0.02, x, y, 0.25);
    return pick(rust, 0.64 - (y - 26) * 0.015, x, y, 0.32);
  });
  poly(main, occ, [[98, 36], [120, 24], [127, 48]], (x, y) => {
    const dInner = Math.hypot((x - 113) / 8, (y - 39) / 10);
    if (y < 31 || x > 121) return pick(cream, 0.80 - (y - 24) * 0.02, x, y, 0.28);
    if (dInner < 0.72) return pick(choco, 0.38 + (y - 31) * 0.02, x, y, 0.25);
    return pick(rust, 0.62 - (y - 26) * 0.015, x, y, 0.32);
  });

  // Plump rounded red panda head with scalloped fluffy cheek fur tufts!
  disk(main, occ, 91, 59, 34, 27, (x, y, u, v) => {
    const fur = (snoise(x * 0.36, y * 0.28) - 0.5) * 0.16;
    const cheekL = Math.hypot((u + 0.68) / 0.44, (v - 0.32) / 0.40);
    const cheekR = Math.hypot((u - 0.72) / 0.42, (v - 0.32) / 0.40);
    const browL = Math.hypot((u + 0.28) / 0.20, (v + 0.28) / 0.14);
    const browR = Math.hypot((u - 0.32) / 0.20, (v + 0.28) / 0.14);
    const muz = Math.hypot((u - 0.04) / 0.38, (v - 0.42) / 0.34);
    if (cheekL < 1.0 || cheekR < 1.0 || browL < 1.0 || browR < 1.0 || muz < 1.0) {
      return pick(cream, 0.76 - v * 0.18 - u * 0.1 + fur * 0.4, x, y, 0.28);
    }
    if ((Math.abs(u + 0.24) < 0.12 || Math.abs(u - 0.30) < 0.12) && v > 0.1 && v < 0.65) {
      return pick(rust, 0.32 + fur, x, y, 0.26);
    }
    return pick(rust, 0.64 - v * 0.28 - u * 0.14 + fur, x, y, 0.35);
  });

  for (const ex of [81, 102]) {
    disk(main, occ, ex, 58, 4.4, 4.4, (x, y, u, v) => (u < -0.15 && v < -0.15 ? rgb("#ffffff") : choco[0]));
  }
  disk(main, occ, 92, 66, 4.8, 3.2, (x, y, u, v) => (u < -0.1 && v < -0.1 ? rgb("#ffd8d8") : choco[0]));

  const baked = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { baked[i] = main[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) baked[i] = y > 96 ? OUT_D : OUT_M;
    }
  }
  for (let y = 114; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!baked[i] && occ[i - N] && !occ[i + N]) baked[i] = OUT_D;
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    out[y * N + x] = c;
  }

  // Larger crisp glossy crimson apple held right up to smiling muzzle!
  function drawAppleAndPaws(ax, ay, chewOffset) {
    let minX = N, maxX = 0, minY = N, maxY = 0;
    for (let dy = -19; dy <= 18; dy++) {
      for (let dx = -19; dx <= 19; dx++) {
        const u = dx / 16.5, v = dy / 15.0;
        const dimpleTop = Math.max(0, 0.24 - Math.abs(u) * 1.1) * (v < 0 ? 1 : 0);
        const dimpleBot = Math.max(0, 0.16 - Math.abs(u) * 1.1) * (v > 0 ? 1 : 0);
        if (Math.hypot(u, v + (v < 0 ? dimpleTop : -dimpleBot)) > 1.0) continue;
        const bite = Math.hypot((dx + 8) / 6.2, (dy + 5) / 5.0);
        const x = Math.round(ax + dx), y = Math.round(ay + dy);
        if (x < 6 || y < 6 || x > N - 7 || y > N - 7) continue;
        if (bite < 0.72) continue;
        const i = y * N + x;
        tmpBuf[i] = 1;
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
        if (bite < 0.96) { colBuf[i] = crumb[0]; continue; }
        const spec = Math.hypot((u - 0.42) / 0.19, (v + 0.36) / 0.15);
        if (spec < 1.0) { colBuf[i] = spec < 0.52 ? apple[6] : apple[5]; continue; }
        colBuf[i] = pick(apple, 0.58 - v * 0.24 - u * 0.16, x, y, 0.30);
      }
    }
    // Bright crisp green apple leaf
    for (let i = 0; i <= 12; i++) {
      const lx = Math.round(ax + 4 + i);
      const ly = Math.round(ay - 14 - Math.sin(i / 12 * Math.PI) * 5.5);
      for (let w = -2; w <= 2; w++) {
        const y = ly + w;
        if (Math.abs(w) <= 2.4 - Math.abs(i - 6) / 3.5) {
          const idx = y * N + lx;
          tmpBuf[idx] = 1;
          colBuf[idx] = pick(leaf, 0.70 - w * 0.16 - i * 0.02, lx, y, 0.24);
          if (lx < minX) minX = lx; if (lx > maxX) maxX = lx;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX >= minX) {
      for (let y = minY - 1; y <= maxY + 1; y++) {
        for (let x = minX - 1; x <= maxX + 1; x++) {
          const i = y * N + x;
          if (tmpBuf[i]) { out[i] = colBuf[i]; continue; }
          if (tmpBuf[i - 1] || tmpBuf[i + 1] || tmpBuf[i - N] || tmpBuf[i + N]) out[i] = OUT_D;
        }
      }
      for (let y = minY; y <= maxY; y++) tmpBuf.fill(0, y * N + minX, y * N + maxX + 1);
    }
    px(ax, ay - 15, choco[0]); px(ax + 1, ay - 16, choco[1]); px(ax + 2, ay - 17, choco[0]);

    // Cozy rounded chocolate paws hugging apple sides tightly
    for (const side of [-1, 1]) {
      const px0 = ax + side * 17, py0 = ay + 3 + chewOffset * 0.4;
      for (let dy = -9; dy <= 9; dy++) {
        for (let dx = -8; dx <= 8; dx++) {
          const d = Math.hypot(dx / 7.5, dy / 8.0);
          if (d <= 1.0) {
            px(px0 + dx, py0 + dy, d > 0.80 ? OUT_D : pick(choco, 0.58 - dy * 0.045 - dx * 0.03, px0 + dx, py0 + dy, 0.25));
          }
        }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    const wag = Math.sin(phase) * 0.9;
    const munch = Math.abs(Math.sin(phase * 3));
    const appleBob = Math.round(-munch * 3.5);

    out.fill(0);
    drawTail(wag);

    const headShift = Math.round(munch * 1.4);
    for (let y = 18; y < 148; y++) {
      const sy = y < 86 ? y - headShift : y;
      if (sy < 0 || sy >= N) continue;
      for (let x = 44; x < 142; x++) {
        const col = baked[sy * N + x];
        if (col) out[y * N + x] = col;
      }
    }

    if (munch > 0.45) {
      for (const cx0 of [77, 107]) {
        const cy0 = 70 + headShift;
        px(cx0 - 1, cy0, rgb("#ff9ea8")); px(cx0, cy0, rgb("#ff9ea8")); px(cx0 + 1, cy0, rgb("#ff9ea8"));
      }
    }
    drawAppleAndPaws(92, 92 + appleBob, appleBob);

    const biteAge = f % 16;
    if (biteAge >= 2 && biteAge <= 10) {
      const p = (biteAge - 2) / 8;
      px(82 - p * 12, 79 - Math.sin(p * Math.PI) * 9, crumb[1]);
      px(81 - p * 11, 80 - Math.sin(p * Math.PI) * 8, crumb[0]);
      px(102 + p * 10, 78 - Math.sin(p * Math.PI) * 7, crumb[1]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_panda_apple_munch_hi;
},
function(){
const glazed_apple_tarte_hi = (() => {
  // 照り艶あふれる林檎タルト 12fps・48コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const occ = new Uint8Array(N * N);
  const isGlaze = new Uint8Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...h) { return h.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash2(xi, yi), b = hash2(xi + 1, yi);
    const c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.38) {
    const i = Math.floor(clamp(l, 0, 0.999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const crust = R("#3d1812", "#632a17", "#8c421c", "#b86425", "#d98934", "#f0b252", "#fad27c", "#ffecb0");
  const appleRose = R("#450816", "#7a1224", "#b22230", "#dc3f3c", "#f26b4e", "#fca26c", "#ffd69c", "#fff2d0");
  const mint = R("#143d22", "#226630", "#3a9442", "#68c75e", "#a9eb88");
  const aroma = R("#dfd8c8", "#f4eedc", "#fffcf0");
  const OUT_D = rgb("#2b1114");
  const OUT_M = rgb("#522316");

  const cx = 82, cy = 86, rx = 59, ry = 42;
  function scallopRad(ang) {
    return 1.0 + Math.sin(ang * 16) * 0.048;
  }

  // Pre-bake fluted golden baked pastry shell AND lush continuous spiral rose of glazed apple slices!
  for (let y = 38; y <= 146; y++) {
    for (let x = 18; x <= 146; x++) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      const ang = Math.atan2(dy, dx);
      const rTop = Math.hypot(dx, dy);
      const sr = scallopRad(ang);

      const dyWall = (y - (cy + 14)) / ry;
      const rWall = Math.hypot(dx, dyWall);
      const srWall = scallopRad(Math.atan2(dyWall, dx));
      if (rTop > sr && rWall <= srWall && y > cy + 4) {
        occ[y * N + x] = 1;
        const flute = Math.sin(Math.acos(clamp(dx, -1, 1)) * 16) * 0.5 + 0.5;
        const crumb = (snoise(x * 0.35, y * 0.35) - 0.5) * 0.16;
        const drop = clamp((y - (cy + 10)) / 36, 0, 1);
        let l = 0.54 - drop * 0.32 + (flute - 0.5) * 0.24 - Math.abs(dx) * 0.12 + crumb;
        if (y > 130) l -= 0.14;
        base[y * N + x] = pick(crust, l, x, y, 0.40);
        continue;
      }

      if (rTop > sr) continue;
      occ[y * N + x] = 1;

      const crumb = (snoise(x * 0.32, y * 0.32) - 0.5) * 0.16;
      const innerRim = 0.80;
      if (rTop > innerRim) {
        const rimT = (rTop - innerRim) / (sr - innerRim);
        const wave = Math.sin(ang * 16) * 0.5 + 0.5;
        let l = 0.72 - dy * 0.18 - dx * 0.12 + (wave - 0.5) * 0.22 + crumb;
        if (rimT < 0.20) l -= 0.22;
        else if (rimT > 0.78) l += 0.10;
        base[y * N + x] = pick(crust, l, x, y, 0.36);
      } else {
        // Authentic continuous spiral apple-rose rosette field in polar tart space!
        const rn = rTop / innerRim; // 0 center -> 1 outer edge inside pastry wall
        // Concentric wavy spiral layers of curled caramelized thin apple petals!
        const petalFreq = 4.6;
        const twist = Math.sin(ang * 5.0 + rn * 7.5) * 0.12;
        const spiralPhase = rn * petalFreq - (ang + Math.PI) / (Math.PI * 2) * 1.0 + twist;
        const frac = spiralPhase - Math.floor(spiralPhase);
        // Overlapping rose petal cross-sections: dark crevice -> glossy blush body -> bright crimson skin lip!
        let l;
        if (frac < 0.13) {
          l = 0.08 + frac * 1.6; // deep caramelized crevice tuck between petals
        } else if (frac > 0.82) {
          // Bright glistening caramelized ruby-red apple skin curl lip!
          l = 0.50 + ((frac - 0.82) / 0.18) * 0.42;
          isGlaze[y * N + x] = 1;
        } else {
          // Creamy golden-to-rose curved apple flesh sweeping cleanly from deep base up toward skin edge
          const fT = (frac - 0.13) / 0.69;
          l = 0.32 + Math.pow(fT, 0.85) * 0.46;
          // Distinct petal edge overlap creases radially around each ring
          const petalCount = Math.max(5, Math.round(5 + rn * 10));
          const radSeg = ((ang + Math.PI) / (Math.PI * 2) * petalCount + Math.floor(spiralPhase) * 0.5);
          const pFrac = radSeg - Math.floor(radSeg);
          if (pFrac < 0.08 || pFrac > 0.94) l -= 0.24;
          else l += Math.sin(pFrac * Math.PI) * 0.08;
          if (fT > 0.55) isGlaze[y * N + x] = 1;
        }
        // Subtle 3D top-left sunlit dome lighting across entire apple rose mound
        l += (-dy * 0.12 - dx * 0.08) + (1 - rn) * 0.08;
        if (rn < 0.12) l -= (0.12 - rn) * 2.2; // rich ruby bud center depression
        base[y * N + x] = pick(appleRose, l, x, y, 0.32);
      }
    }
  }

  // Fresh emerald mint leaf sprig accent tucked on lower-right tart edge
  function paintLeaf(ax, ay, len, wid, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let ly = -16; ly <= 16; ly++) {
      for (let lx = -22; lx <= 22; lx++) {
        const u = (lx * ca + ly * sa) / len;
        const v = (-lx * sa + ly * ca) / wid;
        if (u < 0 || u > 1.0) continue;
        const prof = Math.sin(u * Math.PI) * (1 + Math.sin(u * 26) * 0.08);
        if (Math.abs(v) > prof) continue;
        const x = Math.round(ax + lx), y = Math.round(ay + ly);
        const vein = Math.abs(v) < 0.10 ? 0.24 : 0;
        const l = 0.56 - v * 0.24 + (u > 0.5 ? 0.08 : -0.06) + vein;
        const i = y * N + x;
        occ[i] = 1;
        isGlaze[i] = 0;
        base[i] = (Math.abs(v) > prof - 0.16) ? mint[0] : pick(mint, l, x, y, 0.28);
      }
    }
  }
  paintLeaf(106, 98, 22, 8.5, 0.38);
  paintLeaf(104, 102, 16, 6.5, 1.05);

  const staticBuf = new Uint32Array(N * N);
  for (let y = 2; y < N - 2; y++) {
    for (let x = 2; x < N - 2; x++) {
      const i = y * N + x;
      if (occ[i]) { staticBuf[i] = base[i]; continue; }
      if (occ[i - 1] || occ[i + 1] || occ[i - N] || occ[i + N]) staticBuf[i] = y > 98 ? OUT_D : OUT_M;
    }
  }
  for (let y = 114; y < N - 2; y++) {
    for (let x = 3; x < N - 3; x++) {
      const i = y * N + x;
      if (!staticBuf[i] && occ[i - N] && !occ[i + N]) staticBuf[i] = OUT_D;
    }
  }

  function px(x, y, c) {
    x = x | 0; y = y | 0;
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    out[y * N + x] = c;
  }

  function drawSpark(cx0, cy0, r) {
    const rr = Math.round(r);
    if (rr < 1) return;
    const x0 = Math.round(cx0), y0 = Math.round(cy0);
    for (let i = -rr; i <= rr; i++) {
      px(x0 + i, y0, Math.abs(i) <= 1 ? rgb("#ffffff") : appleRose[6]);
      px(x0, y0 + i, Math.abs(i) <= 1 ? rgb("#ffffff") : appleRose[6]);
    }
  }

  function drawAromaWisp(bx, by, h, phase) {
    const steps = Math.round(h);
    for (let s = 0; s <= steps; s++) {
      const t = s / Math.max(1, steps);
      const y = Math.round(by - s);
      if (y < 10) continue;
      const x = Math.round(bx + Math.sin(t * Math.PI * 2.2 + phase) * (3 + t * 3.5));
      const w = Math.round(Math.sin(t * Math.PI) * 2.0);
      if (w <= 0) continue;
      px(x - w - 1, y, rgb("#baa98a"));
      px(x + w + 1, y, rgb("#baa98a"));
      for (let dx = -w; dx <= w; dx++) px(x + dx, y, pick(aroma, 0.85 - Math.abs(dx) * 0.25, x + dx, y, 0.25));
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    const phase = (f / 48) * Math.PI * 2;
    out.set(staticBuf);

    const sweep = 26 + (f / 48) * 114;
    for (let y = 50; y <= 118; y++) {
      for (let x = 34; x <= 130; x++) {
        const i = y * N + x;
        if (!isGlaze[i]) continue;
        const d = Math.abs((x - sweep) + (y - 86) * 0.55);
        if (d < 4.5) out[i] = d < 1.8 ? rgb("#ffffff") : appleRose[7];
      }
    }

    const glints = [
      { x: 64, y: 74, ph: 0, r: 4.5 },
      { x: 96, y: 69, ph: 16, r: 4.0 },
      { x: 82, y: 86, ph: 32, r: 5.0 },
    ];
    for (const g of glints) {
      const s = 0.5 + 0.5 * Math.sin(((f + g.ph) / 48) * Math.PI * 2);
      if (s > 0.52) drawSpark(g.x, g.y, g.r * (s - 0.25));
    }

    drawAromaWisp(58, 48, 28 + Math.sin(phase) * 4, phase);
    drawAromaWisp(84, 42, 31 + Math.cos(phase) * 4, phase + 2.1);
    drawAromaWisp(109, 50, 26 + Math.sin(phase + 1.4) * 4, phase + 4.2);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glazed_apple_tarte_hi;
}
]);
