window.pixelBatch("7051-hi",[
function(){
const rail_inspection_velocipede_hi = (() => {
  // 三輪のレトロな線路点検自転車　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.7) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const cOutD = rgb("#1f1620");
  const cOutR = rgb("#3b1019");
  const cOutW = rgb("#2b1912");
  const redR = R("#5a121f", "#8a1b28", "#b92832", "#dc4444", "#f26b5c", "#ff9e85", "#ffd1c2");
  const ironR = R("#1e2330", "#313a4d", "#48546d", "#64738e", "#8797b3", "#b2c1d6", "#dce7f2");
  const brassR = R("#4f3312", "#7d5519", "#b38126", "#deab3c", "#f5cf64", "#fff0a8");
  const leatherR = R("#381d12", "#592e1b", "#7e4425", "#a45f34", "#c7804c", "#e0a570");
  const woodR = R("#332017", "#4d3121", "#69452e", "#865b3d", "#a47451", "#bc8d68");
  const railR = R("#2d323e", "#464f61", "#657187", "#8e9bb3", "#c0cde0", "#eaf2fa");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    const x0 = Math.round(x), y0 = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x0 + i, y0 + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function pipe(x0, y0, x1, y1, r, ramp) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.max(1, Math.ceil(len * 1.3));
    const ir = Math.ceil(r);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy <= (r + 0.25) * (r + 0.25)) {
            const dot = (ox * nx + oy * ny) / (r + 0.1);
            const lit = clamp(0.54 - dot * 0.48 - 0.18 * (oy / (r + 0.5)) - 0.12 * (ox / (r + 0.5)), 0, 1);
            px(cx + ox, cy + oy, ramp[clamp(Math.floor(lit * ramp.length), 0, ramp.length - 1)]);
          }
        }
      }
    }
  }
  function lineSimple(x0, y0, x1, y1, c, edgeC) {
    const dx = x1 - x0, dy = y1 - y0;
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))));
    for (let i = 0; i <= steps; i++) {
      const pxX = Math.round(x0 + dx * (i / steps));
      const pxY = Math.round(y0 + dy * (i / steps));
      const idx = pxY * N + pxX;
      if (edgeC) {
        if (!buf[idx - 1]) buf[idx - 1] = edgeC;
        if (!buf[idx + 1]) buf[idx + 1] = edgeC;
        if (!buf[idx - N]) buf[idx - N] = edgeC;
        if (!buf[idx + N]) buf[idx + N] = edgeC;
      }
      buf[idx] = c;
    }
  }
  function part(draw, edge = cOutD, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function bakeWheelRim(cx, cy, rx, ry, bright) {
    const outArr = new Uint32Array(N * N);
    buf.fill(0);
    part(() => {
      oval(cx, cy + 1, rx + 2, ry + 2, (x, y) => {
        const u = (x - cx) / (rx + 2), v = (y - cy) / (ry + 2);
        return pick(ironR, clamp(0.22 - u * 0.15 - v * 0.2, 0, 1), x, y, 0.4);
      });
      for (let y = Math.ceil(cy - ry - 1); y <= Math.floor(cy + ry + 1); y++) {
        for (let x = Math.ceil(cx - rx - 1); x <= Math.floor(cx + rx + 1); x++) {
          const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
          if (d >= 0.72 && d <= 1.03) {
            const u = (x - cx) / rx, v = (y - cy) / ry;
            const rimL = clamp((bright ? 0.56 : 0.46) - v * 0.36 - u * 0.18 + (d < 0.84 ? 0.14 : -0.05), 0, 1);
            px(x, y, pick(ironR, rimL, x, y, 0.55));
          } else if (d < 0.72) {
            tmp[y * N + x] = 0;
          }
        }
      }
    }, cOutD, 1);
    outArr.set(buf);
    return outArr;
  }

  const trackStatic = new Uint32Array(N * N);
  const wheelBackRim = bakeWheelRim(106, 84, 10, 10, false);
  const wheelRearRim = bakeWheelRim(43, 104, 20, 20, true);
  const wheelFrontRim = bakeWheelRim(114, 106, 18, 18, true);
  const rearStrutStatic = new Uint32Array(N * N);
  const chassisStatic = new Uint32Array(N * N);

  function bakeAll() {
    // 1. レール＆枕木
    buf.fill(0);
    const ties = [
      [[24, 126], [50, 96], [62, 96], [36, 128]],
      [[56, 128], [80, 96], [92, 96], [68, 130]],
      [[88, 130], [110, 96], [122, 96], [100, 132]],
      [[120, 132], [139, 96], [149, 96], [132, 132]]
    ];
    part(() => {
      for (const p of ties) {
        const frontFace = [p[0], p[3], [p[3][0], p[3][1] + 5], [p[0][0], p[0][1] + 5]];
        poly(p, (x, y) => {
          const grain = Math.sin((y * 0.45 + x * 0.14) + hash2(x >> 1, y >> 1) * 1.4) * 0.14;
          return pick(woodR, clamp(0.62 - (y - 96) / 68 + grain + (hash2(x, y) - 0.5) * 0.1, 0, 1), x, y, 0.7);
        });
        poly(frontFace, (x, y) => pick(woodR, clamp(0.18 + (hash2(x, y) - 0.5) * 0.14, 0, 1), x, y, 0.6));
        const bx = p[0][0] + 10;
        rect(bx, p[0][1] - 4, 4, 2, ironR[2]);
        px(bx + 1, p[0][1] - 5, ironR[4]);
      }
    }, cOutW, 1);
    part(() => {
      pipe(24, 100, 150, 94, 3.0, railR);
      pipe(24, 97, 150, 91, 1.3, R("#7c8aa3", "#b8c7db", "#e8f2fc", "#ffffff"));
    }, cOutD, 1);
    part(() => {
      poly([[16, 128], [150, 128], [150, 134], [16, 134]], (x, y) => pick(railR, clamp(0.28 + (1 - (y - 128) / 6) * 0.35 + (hash2(x >> 1, y) - 0.5) * 0.08, 0, 1), x, y, 0.5));
      poly([[15, 124], [151, 124], [151, 128], [15, 128]], (x, y) => pick(railR, clamp(0.92 - ((y - 124) / 4) * 0.38 + Math.sin(x * 0.12) * 0.08, 0, 1), x, y, 0.4));
    }, cOutD, 1);
    trackStatic.set(buf);

    // 2. 奥輪への支持パイプ
    buf.fill(0);
    part(() => {
      pipe(54, 102, 106, 84, 2.5, redR);
      pipe(108, 104, 106, 84, 2.2, redR);
      pipe(76, 82, 106, 84, 2.0, redR);
    }, cOutR, 1);
    rearStrutStatic.set(buf);

    // 3. 赤い細フレーム本体・道具箱・ランプ・サドル・歯車
    buf.fill(0);
    part(() => {
      pipe(43, 104, 114, 106, 2.7, redR);
      pipe(43, 104, 66, 67, 2.8, redR);
      pipe(66, 67, 106, 76, 2.6, redR);
      pipe(66, 67, 82, 102, 2.6, redR);
      pipe(82, 102, 106, 76, 2.5, redR);
      pipe(106, 76, 114, 106, 2.7, redR);
      pipe(106, 76, 99, 49, 2.6, redR);
      pipe(66, 67, 64, 57, 2.2, ironR);
    }, cOutR, 1);
    part(() => {
      poly([[109, 63], [122, 60], [124, 71], [111, 73]], (x, y) => pick(brassR, clamp(0.8 - (y - 60) / 14 + (x - 110) * 0.015, 0, 1), x, y, 0.5));
      oval(122, 66, 3, 5, (x, y) => (y < 65 ? rgb("#fffbe0") : rgb("#ffe688")));
      poly([[26, 76], [48, 76], [50, 86], [26, 86]], (x, y) => pick(woodR, clamp(0.68 - (y - 76) / 16 + Math.sin(y * 1.1) * 0.1, 0, 1), x, y, 0.6));
      rect(26, 80, 24, 1, brassR[3]);
      rect(36, 78, 4, 4, brassR[4]);
    }, cOutD, 1);
    part(() => {
      oval(63, 54, 11, 5, (x, y) => pick(leatherR, clamp(0.68 - ((y - 54) / 5) * 0.45 - ((x - 63) / 11) * 0.22 + (hash2(x, y) - 0.5) * 0.1, 0, 1), x, y, 0.65));
      px(55, 55, brassR[4]); px(58, 56, brassR[4]); px(68, 56, brassR[4]);
    }, cOutW, 1);
    part(() => {
      oval(102, 47, 4, 3, (x, y) => pick(brassR, clamp(0.75 - (y - 45) / 6, 0, 1), x, y, 0.4));
    }, cOutD, 1);
    part(() => {
      oval(82, 102, 8, 8, (x, y) => {
        const d = Math.hypot(x - 82, y - 102);
        if (d > 4.2 && d < 6.4) return ironR[1];
        return pick(ironR, clamp(0.65 - (y - 102) / 14, 0, 1), x, y, 0.5);
      });
      oval(82, 102, 3, 3, brassR[4]);
    }, cOutD, 1);
    chassisStatic.set(buf);
  }
  bakeAll();

  function blit(src, dy) {
    if (dy === 0) {
      for (let i = 0; i < N * N; i++) if (src[i]) buf[i] = src[i];
      return;
    }
    for (let y = 10; y < N - 10; y++) {
      const sy = y - dy;
      if (sy < 10 || sy >= N - 10) continue;
      const dr = y * N, sr = sy * N;
      for (let x = 10; x < N - 10; x++) {
        const c = src[sr + x];
        if (c) buf[dr + x] = c;
      }
    }
  }

  function drawSpokesAndHub(cx, cy, r, ang, count, bright) {
    for (let i = 0; i < count; i++) {
      const a = ang + (i * Math.PI * 2) / count;
      lineSimple(cx, cy, cx + Math.cos(a) * r, cy + Math.sin(a) * r, bright ? ironR[4] : ironR[3], cOutD);
    }
    cur = buf;
    oval(cx, cy, bright ? 4.5 : 3.0, bright ? 4.5 : 3.0, redR[4]);
    oval(cx - 1, cy - 1, 2, 2, brassR[4]);
    buf[(cy - 1) * N + (cx - 1)] = brassR[5];
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);

    buf.set(trackStatic);

    // 1. 奥輪＋スポーク＋支持棒
    blit(wheelBackRim, 0);
    drawSpokesAndHub(106, 84, 7.5, ph * 1.35, 6, false);
    blit(rearStrutStatic, bob);

    // 2. 手前二輪＋回転スポーク
    blit(wheelRearRim, 0);
    drawSpokesAndHub(43, 104, 15.5, ph, 8, true);
    blit(wheelFrontRim, 0);
    drawSpokesAndHub(114, 106, 13.5, ph * 1.12, 8, true);

    // 3. 車体フレーム・サドル・箱・ランプ・歯車
    blit(chassisStatic, bob);

    // 4. 手押しレバーと連動ロッド
    const leverTilt = Math.sin(ph) * 5;
    const cx = 82, cy = 102 + bob;
    const p1x = cx + Math.cos(ph) * 11, p1y = cy + Math.sin(ph) * 11;
    const p2x = cx - Math.cos(ph) * 11, p2y = cy - Math.sin(ph) * 11;
    lineSimple(99, 49 + bob, 88 + leverTilt, 42 + bob, ironR[4], cOutD);
    cur = buf;
    rect(81 + leverTilt, 40 + bob, 8, 4, leatherR[3]);
    lineSimple(96 + leverTilt * 0.5, 56 + bob, cx + Math.cos(ph) * 8, cy + Math.sin(ph) * 8, ironR[3], cOutD);

    // 5. 回転ペダル（奥・手前）
    lineSimple(cx, cy, p2x, p2y, ironR[2], cOutD);
    rect(p2x - 4, p2y - 2, 8, 4, woodR[1]);
    lineSimple(cx, cy, p1x, p1y, ironR[5], cOutD);
    rect(p1x - 4, p1y - 2, 9, 4, woodR[4]);
    rect(p1x - 4, p1y + 1, 9, 1, woodR[1]);
    buf[Math.round(p1y - 1) * N + Math.round(p1x)] = brassR[5];

    // 6. チェーン粒＆スパーク＆ランプ光
    for (let i = 0; i < 9; i++) {
      const u = (i + (t % 3) / 3) / 9;
      const dx = Math.round(43 + u * 39);
      buf[(100 + bob) * N + dx] = ironR[i % 2 ? 4 : 1];
      buf[(108 + bob) * N + dx] = ironR[i % 2 ? 3 : 0];
    }
    if (t % 6 < 2) {
      buf[123 * N + (110 - (t % 2) * 3)] = rgb("#fffbe0");
      buf[121 * N + (108 - (t % 2) * 4)] = rgb("#ffd26a");
    }
    if ((t + 3) % 8 < 2) buf[123 * N + (39 - (t % 2) * 3)] = rgb("#fff4b8");
    if (t < 12) {
      buf[(64 + bob) * N + 129] = rgb("#fffbd4");
      if (t % 4 < 2) {
        buf[(63 + bob) * N + 131] = rgb("#ffe780");
        buf[(66 + bob) * N + 127] = rgb("#fffbd4");
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return rail_inspection_velocipede_hi;
},
function(){
const espadrille_rope_shoe_hi = (() => {
  // 麻紐ソールの夏色エスパドリーユ　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  // 色帯（青帆布・白帆布・麻縄・ゴム底・内側麻裏地・ステッチ）
  const outBlue = rgb("#172a45");
  const outRope = rgb("#3a2414");
  const blueR = R("#1a3c70", "#245799", "#3478c4", "#519ae0", "#7cc0f2", "#b3e0ff");
  const creamR = R("#a7b3c4", "#c5d1de", "#dce6f0", "#eef4fa", "#f7fbff", "#ffffff");
  const ropeR = R("#5e3e22", "#7e5630", "#a17240", "#c49154", "#dfb26f", "#f2d294", "#ffebc2");
  const soleR = R("#3d2a1c", "#543b27", "#6f5036");
  const innerR = R("#87633b", "#aa8150", "#caa36d", "#e3c58f");
  const stitchC = rgb("#f5eed6");
  const navyTag = rgb("#1b3f73");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function part(draw, edge = outBlue, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 回転変換（前足部支点）
  function makeXform(px0, py0, ang, liftY) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    return (x, y) => {
      const dx = x - px0, dy = y - py0;
      return [px0 + dx * cs - dy * sn, py0 + dx * sn + dy * cs + liftY];
    };
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    // かかとが弾んで浮く軽快なステップ
    const wave = Math.max(0, Math.sin(ph));
    const liftAngle = wave * 0.20 + Math.sin(ph * 2) * 0.025;
    const liftY = -Math.round(wave * 11);
    const xf = makeXform(124, 108, liftAngle, liftY);
    const cs = Math.cos(-liftAngle), sn = Math.sin(-liftAngle);

    function inv(x, y) {
      const dx = x - 124, dy = y - (108 + liftY);
      return [124 + dx * cs - dy * sn, 108 + dx * sn + dy * cs];
    }

    buf.fill(0);

    // 地面の小さな爽やか水玉影（ソールと離れた位置で浮遊感を演出）
    const shRx = 46 - wave * 6;
    oval(80, 121, shRx, 4, (x, y) => {
      const q = Math.hypot((x - 80) / shRx, (y - 121) / 4);
      if (q < 0.55) return bayer(x, y) < 0.75 ? rgb("#9cb8cc") : 0;
      if (q < 0.96) return bayer(x, y) < 0.35 ? rgb("#bed3e3") : 0;
      return 0;
    });

    // 1. 靴の履き口の内側（後ろ側奥パネルと生成りインソール）
    const collarBack = [
      [25, 63], [42, 56], [62, 61], [79, 73], [92, 82],
      [78, 92], [35, 92], [22, 80]
    ].map(p => xf(p[0], p[1]));

    part(() => {
      poly(collarBack, (x, y) => {
        const [u, v] = inv(x, y);
        const weave = ((Math.round(u) + Math.round(v)) & 1) ? 0.04 : -0.04;
        const depth = clamp(0.32 + (u - 25) * 0.008 - (v - 60) * 0.012 + weave, 0, 1);
        return pick(innerR, depth, x, y, 0.5);
      });
      // 奥側かかとテープ
      const tab = [[24, 62], [31, 60], [34, 70], [27, 72]].map(p => xf(p[0], p[1]));
      poly(tab, navyTag);
    }, outRope, 1);

    // 2. 編んだ麻紐ソール（二段ブレード＋ゴム靴底）
    const soleTop = [
      [21, 90], [45, 94], [78, 95], [116, 94], [142, 89], [145, 98],
      [142, 108], [114, 113], [72, 113], [32, 110], [18, 103]
    ].map(p => xf(p[0], p[1]));

    part(() => {
      poly(soleTop, (x, y) => {
        const [u, v] = inv(x, y);
        // ゴム底ライン
        if (v > 107 - Math.max(0, (u - 115) * 0.08)) {
          return pick(soleR, clamp(0.45 - (v - 107) * 0.08 + (hash2(x, y) - 0.5) * 0.12, 0, 1), x, y, 0.5);
        }
        // 麻紐の二段編み目（ヘリンボーン風斜線）
        const row = Math.floor((v - 90) / 5.5);
        const dir = row % 2 === 0 ? 1 : -1;
        const braidPos = (u * 0.24 + (v - 90) * 0.34 * dir);
        const braidF = braidPos - Math.floor(braidPos);
        const strandV = ((v - 90) % 5.5) / 5.5;
        const seam = Math.min(strandV, 1 - strandV) < 0.15 ? -0.32 : 0.16 * Math.sin(strandV * Math.PI);
        const twist = 0.20 * Math.sin(braidF * Math.PI * 2);
        const cylLit = clamp(0.66 - (v - 92) / 24 + (u > 110 ? 0.12 : u < 40 ? -0.14 : 0) + seam + twist + (hash2(Math.round(u), Math.round(v)) - 0.5) * 0.12, 0, 1);
        return pick(ropeR, cylLit, x, y, 0.55);
      });
      // 上端手縫いステッチ
      for (let u = 26; u <= 136; u += 6) {
        const p = xf(u, 93 + (u > 120 ? -2 : u < 40 ? -1 : 1));
        const p2 = xf(u + 3, 93 + (u > 120 ? -2 : u < 40 ? -1 : 1));
        px(p[0], p[1], stitchC);
        px(p2[0], p2[1], stitchC);
      }
    }, outRope, 2);

    // 3. 青白ストライプの帆布アッパー
    const upperPts = [
      [18, 86], [20, 68], [30, 60], [38, 66], [46, 75], [58, 78],
      [74, 71], [94, 65], [116, 68], [134, 77], [144, 86],
      [142, 92], [114, 96], [70, 96], [34, 94], [19, 91]
    ].map(p => xf(p[0], p[1]));

    part(() => {
      poly(upperPts, (x, y) => {
        const [u, v] = inv(x, y);
        // 帆布織りの細かな格子質感
        const weft = ((Math.round(u) % 2) === 0 ? 0.035 : -0.025) + ((Math.round(v) % 2) === 0 ? 0.025 : -0.025);
        // 青と白の爽やかなストライプ（つま先カーブに沿う傾斜）
        const stCoord = (u + v * 0.30) / 8.5;
        const stripe = Math.floor(stCoord) % 2 === 0;
        // 立体カーブの陰影（甲の丸みと折り返し）
        const arch = Math.sin(clamp((u - 18) / 126, 0, 1) * Math.PI);
        const topLit = clamp(0.84 - (v - 62) / 38, 0.15, 0.95);
        const fold = u > 66 && u < 94 ? Math.sin((u - 66) / 28 * Math.PI) * 0.1 : 0;
        // つま先キャップ強化布の縫い目表現
        const toeBand = u > 125 && v > 78 ? 0.05 : 0;
        const lit = clamp(topLit * 0.72 + arch * 0.25 + fold + weft + toeBand + (hash2(Math.round(u), Math.round(v)) - 0.5) * 0.06, 0, 1);
        const ramp = stripe ? blueR : creamR;
        return pick(ramp, lit, x, y, 0.55);
      });

      // 履き口の白いパイピング縁取り
      for (let i = 0; i <= 26; i++) {
        const s = i / 26;
        let u, v;
        if (s < 0.45) {
          const k = s / 0.45;
          u = 28 + k * 24;
          v = 62 + k * 14 + Math.sin(k * Math.PI) * 2;
        } else {
          const k = (s - 0.45) / 0.55;
          u = 52 + k * 34;
          v = 76 - Math.sin(k * Math.PI * 0.5) * 8;
        }
        const p = xf(u, v);
        px(p[0], p[1], creamR[4]);
        px(p[0], p[1] + 1, blueR[2]);
      }

      // かかとの紺色バックステッチ＋V字伸縮ゴムガセット
      const gusset = [[70, 72], [80, 70], [79, 82], [73, 81]].map(p => xf(p[0], p[1]));
      poly(gusset, (x, y) => {
        const [u, v] = inv(x, y);
        return pick(creamR, clamp(0.65 - (v - 70) / 18 + (Math.round(u) % 2) * 0.06, 0, 1), x, y, 0.4);
      });

      // つま先部分の丁寧なかがりステッチ線
      for (let u = 114; u <= 138; u += 4) {
        const p = xf(u, 85 + (u - 114) * 0.2);
        px(p[0], p[1], creamR[5]);
        px(p[0] + 1, p[1] + 1, ropeR[2]);
      }

      // 甲を横切るワンポイント生成りステッチ
      for (let k = 0; k < 10; k++) {
        const p = xf(100 + k * 3.5, 68 + k * 1.1);
        px(p[0], p[1], stitchC);
      }
    }, outBlue, 2);

    // 4. 夏らしい小さな爽やかキラリ演出（かかとが浮く瞬間）
    if (wave > 0.35) {
      const sz = wave > 0.72 ? 4 : 2;
      const sx = 128, sy = 56 + liftY;
      for (let i = -sz; i <= sz; i++) {
        px(sx + i, sy, rgb("#fffce6"));
        px(sx, sy + i, rgb("#fffce6"));
      }
      px(sx, sy, rgb("#ffe87d"));
      if (wave > 0.65) {
        px(32, 114, rgb("#a8ddff"));
        px(28, 112, rgb("#d9f2ff"));
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return espadrille_rope_shoe_hi;
},
function(){
const cold_spray_can_med_hi = (() => {
  // 患部を冷やす冷却スプレー缶　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outNav = rgb("#162c4a");
  const whiteCanR = R("#7c9cb8", "#a4c2d9", "#c8e0f0", "#e3f1fa", "#f4fbff", "#ffffff");
  const cyanBandR = R("#0e4e82", "#1670ad", "#2495d1", "#44b8ed", "#7cd5fa", "#b8ecff");
  const blueNozR = R("#14396b", "#1e5599", "#2e74c4", "#4d98e6", "#7cbff7", "#b8e0ff");
  const metalR = R("#465569", "#697b91", "#92a5ba", "#bccde0", "#e1edf7", "#ffffff");
  const mistR = R("#9fd9f7", "#c4ebff", "#e0f6ff", "#f2fbff", "#ffffff");
  const crossC = rgb("#1e82cc");
  const dropC = rgb("#9ce2ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function part(draw, edge = outNav, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // スプレー缶本体を斜めに構えた静的バッファ（傾き -22度、右上に噴射）
  const canStatic = new Uint32Array(N * N);
  const ang = 0.40;
  const cs = Math.cos(ang), sn = Math.sin(ang);
  const pivX = 56, pivY = 92;

  function toLocal(x, y) {
    const dx = x - pivX, dy = y - pivY;
    return [dx * cs + dy * sn, -dx * sn + dy * cs];
  }

  function bakeCan() {
    buf.fill(0);
    part(() => {
      for (let y = 16; y < 152; y++) {
        for (let x = 10; x < 118; x++) {
          const [u, v] = toLocal(x, y);
          // 円筒本体（u: 幅±24, v: -36..+52）
          if (v >= -36 && v <= 52 && Math.abs(u) <= 23.5) {
            const un = u / 23.5;
            // 左側に強い円筒ハイライト、右側に環境反射光
            const lit = clamp(0.45 + 0.56 * Math.exp(-Math.pow((un + 0.42) / 0.36, 2)) - 0.34 * Math.max(0, un - 0.1) + 0.18 * Math.exp(-Math.pow((un - 0.72) / 0.22, 2)), 0, 1);
            // 下端・上端のカールしたアルミリム
            if (v > 47 || v < -32) {
              px(x, y, pick(metalR, clamp(lit + (v < -32 ? 0.1 : -0.1), 0, 1), x, y, 0.45));
              continue;
            }
            // 水色の清潔なデザイン帯と十字＆雪結晶マーク
            const inTopBand = v >= -26 && v <= -14;
            const inBotBand = v >= 24 && v <= 42;
            const inWave = Math.abs(v - (14 + Math.sin(un * 3.1) * 4)) < 5;
            const isCross = Math.abs(u + 1) < 9 && Math.abs(v + 2) < 9 && (Math.abs(u + 1) < 3.2 || Math.abs(v + 2) < 3.2);
            // 雪の結晶（下部水色帯の中）
            const sx = u + 2, sy = v - 33;
            const isFlake = Math.hypot(sx, sy) < 6.2 && (Math.abs(sx) < 1.1 || Math.abs(sy) < 1.1 || Math.abs(Math.abs(sx) - Math.abs(sy)) < 1.1);
            // ラベルの細かなライン装飾
            const isTextLine = ((v >= 6 && v <= 8 && u > -15 && u < 12) || (v >= -31 && v <= -29 && u > -12 && u < 12));
            if (isCross) {
              px(x, y, pick(R("#0e548a", "#1977b8", "#35a2de", "#64c4f5"), clamp(lit + 0.1, 0, 1), x, y, 0.4));
            } else if (isFlake) {
              px(x, y, whiteCanR[5]);
            } else if (inTopBand || inBotBand || inWave) {
              px(x, y, pick(cyanBandR, clamp(lit + (inWave ? 0.12 : 0), 0, 1), x, y, 0.55));
            } else if (isTextLine) {
              px(x, y, crossC);
            } else {
              px(x, y, pick(whiteCanR, clamp(lit, 0, 1), x, y, 0.5));
            }
          }
          // ドーム型肩パーツ（アルミ）
          if (v >= -46 && v < -36) {
            const k = (-36 - v) / 10;
            const hw = 23.5 * Math.sqrt(Math.max(0, 1 - k * k * 0.65));
            if (Math.abs(u) <= hw) {
              const un = u / (hw || 1);
              const lit = clamp(0.42 + 0.56 * Math.exp(-Math.pow((un + 0.4) / 0.36, 2)) - 0.32 * un + k * 0.14, 0, 1);
              px(x, y, pick(metalR, lit, x, y, 0.45));
            }
          }
          // 首元リング
          if (v >= -50 && v < -46 && Math.abs(u) <= 13) {
            const un = u / 13;
            px(x, y, pick(metalR, clamp(0.55 - un * 0.35, 0, 1), x, y, 0.35));
          }
        }
      }
      // 缶表面の結露水滴
      const drops = [[-10, 10], [8, 22], [-5, 36], [12, -8]];
      for (const [du, dv] of drops) {
        const dx = pivX + du * cs - dv * sn;
        const dy = pivY + du * sn + dv * cs;
        px(dx, dy, dropC);
        px(dx - 1, dy - 1, rgb("#ffffff"));
      }
    }, outNav, 2);
    canStatic.set(buf);
  }
  bakeCan();

  // ノズルと冷気噴射（アニメ）
  function drawNozzle(press) {
    part(() => {
      for (let y = 12; y < 74; y++) {
        for (let x = 44; x < 104; x++) {
          const [u, vRaw] = toLocal(x, y);
          const v = vRaw - press;
          if (v >= -63 && v <= -48 && Math.abs(u) <= 11.5) {
            const un = u / 11.5;
            const topLip = v < -60;
            const lit = clamp((topLip ? 0.85 : 0.48) + 0.42 * Math.exp(-Math.pow((un + 0.35) / 0.4, 2)) - 0.3 * Math.max(0, un), 0, 1);
            // 溝模様（押す部分の滑り止め）
            const groove = topLip && (Math.round(u) % 3 === 0) ? -0.18 : 0;
            px(x, y, pick(blueNozR, clamp(lit + groove, 0, 1), x, y, 0.45));
          }
          // 右向きの小さな噴射口
          if (v >= -58 && v <= -53 && u > 10 && u <= 15) {
            px(x, y, u > 13 ? rgb("#0a2342") : blueNozR[4]);
          }
        }
      }
    }, outNav, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    buf.set(canStatic);

    // 2回に分けてしゅっと吹き出すリズム
    const localT = t % 12;
    const spraying = localT < 9;
    const press = localT >= 0 && localT <= 5 ? 2 : 0;

    drawNozzle(press);

    // 噴射口位置
    const du = 16, dv = -55 + press;
    const mx = pivX + du * cs - dv * sn;
    const my = pivY + du * sn + dv * cs;

    // 冷気ミスト（真っ白な高密度の雲粒＋氷の結晶が勢いよく拡大して消える）
    if (spraying) {
      const p = localT / 8;
      // 中心ジェット芯線
      const jetLen = 14 + p * 54;
      const dx = cs * 0.96, dy = -sn * 0.96;
      const nx = -dy, ny = dx;

      // 広がっていく複数の白いミスト塊
      const puffs = 7;
      for (let i = 0; i < puffs; i++) {
        const frac = i / (puffs - 1);
        const age = p - frac * 0.42;
        if (age < 0 || age > 0.92) continue;
        const dist = 5 + age * 66;
        const spread = (i % 2 === 0 ? -1 : 1) * (frac * 9 + age * 8);
        const cx = mx + dx * dist + nx * spread;
        const cy = my + dy * dist + ny * spread;
        const rad = 3 + age * 15 - (age > 0.65 ? (age - 0.65) * 28 : 0);
        if (rad < 1.2) continue;
        oval(cx, cy, rad, rad * 0.85, (x, y) => {
          const q = Math.hypot((x - cx) / rad, (y - cy) / (rad * 0.85));
          const n = hash2(x + t * 3, y - t * 2);
          if (q > 0.95) return 0;
          // 外側はBayerディザでふわふわ消えていく
          const fade = (1 - age * 0.95) * (1 - q * 0.72);
          if (fade < 0.25 && bayer(x, y) > fade * 3.0) return 0;
          if (q < 0.38 && age < 0.6) return mistR[4];
          if (q < 0.68) return n > 0.3 ? mistR[3] : mistR[2];
          return bayer(x, y) > 0.35 ? mistR[1] : mistR[0];
        });
      }

      // 勢いを示す鋭い白筋線
      if (localT < 5) {
        for (let k = 0; k < 18 + localT * 7; k++) {
          const x = mx + dx * (2 + k);
          const y = my + dy * (2 + k);
          px(x, y, mistR[4]);
          if (k > 6 && k % 3 === 0) {
            px(x + nx * 3, y + ny * 3, mistR[3]);
            px(x - nx * 3, y - ny * 3, mistR[2]);
          }
        }
      }

      // キラリと光る小さな氷結晶スパーク
      const crystals = [
        [mx + 30 + localT * 4, my - 18 - localT * 1.5],
        [mx + 42 + localT * 3, my - 2 + localT * 1.2],
        [mx + 22 + localT * 5, my + 8 + localT * 0.8]
      ];
      for (let i = 0; i < crystals.length; i++) {
        if ((localT + i) % 4 < 3) {
          const [cx, cy] = crystals[i];
          if (cx > 152 || cy < 10 || cy > 152) continue;
          const sz = localT < 5 ? 3 : 2;
          for (let d = -sz; d <= sz; d++) {
            px(cx + d, cy, rgb("#ffffff"));
            px(cx, cy + d, rgb("#ffffff"));
          }
          px(cx, cy, rgb("#9ce8ff"));
        }
      }
    } else {
      // 吹き終わった後の小さな余韻冷気粒
      for (let i = 0; i < 4; i++) {
        const cx = mx + 36 + i * 8 + (localT - 9) * 3;
        const cy = my - 16 + (i % 2 ? 12 : -4);
        if (cx < 152 && cy > 10) {
          px(cx, cy, mistR[2]);
          if (localT < 11) px(cx + 1, cy - 1, mistR[4]);
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cold_spray_can_med_hi;
},
function(){
const urban_vertical_planter_hi = (() => {
  // 街灯柱に巻かれた立体花壇タワー　12fps・36コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outG = rgb("#162a1d");
  const outP = rgb("#2b1c17");
  const poleR = R("#1a2b25", "#284038", "#3b594e", "#547869", "#779e8c", "#a5cbb7");
  const potR = R("#4d2a1c", "#733e27", "#995434", "#bf6f44", "#dc8f5d", "#f0b480");
  const soilR = R("#261912", "#3b271c", "#543828");
  const leafR = R("#194022", "#265e2d", "#3a8239", "#5ca642", "#88c953", "#b8e675");
  const flowerReds = R("#7a152a", "#ad243d", "#db3e52", "#f56771", "#ffa3a6");
  const flowerYels = R("#94550d", "#c77d14", "#edaa26", "#ffd247", "#ffed8a");
  const flowerPinks = R("#8f2b57", "#bd4274", "#e66798", "#f796bc", "#ffc9de");
  const goldCenter = rgb("#ffe35c");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function part(draw, edge = outG, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 支柱＋三段の鉢は静的に焼き込み
  const staticTower = new Uint32Array(N * N);
  function drawBowl(cy, rw, rh) {
    part(() => {
      // 鉢の丸胴体（テラコッタ陰影＋縦リブ質感）
      for (let dy = 0; dy <= rh; dy++) {
        const k = dy / rh;
        const hw = rw * (1 - k * 0.24);
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          const un = dx / (hw || 1);
          const rib = Math.sin(un * 14) * 0.04;
          const lit = clamp(0.46 + 0.42 * Math.exp(-Math.pow((un + 0.35) / 0.48, 2)) - 0.3 * Math.max(0, un) - k * 0.28 + rib, 0, 1);
          px(82 + dx, cy + dy, pick(potR, lit, 82 + dx, cy + dy, 0.55));
        }
      }
      // 鉢の縁リム
      oval(82, cy, rw + 2, 5.5, (x, y) => {
        const un = (x - 82) / (rw + 2);
        const vn = (y - cy) / 5.5;
        return pick(potR, clamp(0.68 - un * 0.28 - vn * 0.26, 0, 1), x, y, 0.45);
      });
      // 中の湿った黒土
      oval(82, cy - 1, rw - 2, 3.8, (x, y) => {
        const n = hash2(x, y);
        return pick(soilR, clamp(0.35 + n * 0.5, 0, 1), x, y, 0.5);
      });
    }, outP, 1);
  }

  function bakeTower() {
    buf.fill(0);
    // 支柱台座（鋳鉄ベース）
    part(() => {
      for (let y = 136; y <= 148; y++) {
        const k = (y - 136) / 12;
        const hw = 14 + k * 8;
        for (let x = 82 - hw; x <= 82 + hw; x++) {
          const un = (x - 82) / hw;
          px(x, y, pick(poleR, clamp(0.45 - un * 0.32 + (k < 0.2 ? 0.2 : 0), 0, 1), x, y, 0.45));
        }
      }
      rect(64, 148, 36, 4, poleR[0]);
      // 支柱本体（フルーティング溝付き）
      for (let y = 18; y <= 136; y++) {
        for (let x = 75; x <= 89; x++) {
          const un = (x - 82) / 7;
          const flute = Math.cos(un * Math.PI * 3) * 0.08;
          px(x, y, pick(poleR, clamp(0.48 - un * 0.34 + 0.14 * Math.exp(-Math.pow((un + 0.35) / 0.3, 2)) + flute, 0, 1), x, y, 0.45));
        }
      }
      // 頂部の丸い装飾キャップ
      oval(82, 17, 7, 5, (x, y) => {
        const u = (x - 82) / 7, v = (y - 17) / 5;
        return pick(poleR, clamp(0.68 - u * 0.3 - v * 0.38, 0, 1), x, y, 0.45);
      });
      oval(82, 23, 9, 2.5, poleR[3]);
      rect(78, 12, 8, 2, poleR[4]);
    }, outG, 1);

    // 三段の丸鉢（下大・中中・上小）
    drawBowl(109, 36, 15);
    drawBowl(76, 30, 14);
    drawBowl(46, 23, 12);

    staticTower.set(buf);
  }
  bakeTower();

  // 花の描画（5枚花弁＋黄金めしべ）
  function drawFlower(cx, cy, r, ramp) {
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5 - 0.3;
      const fx = cx + Math.cos(a) * r * 0.58;
      const fy = cy + Math.sin(a) * r * 0.52;
      oval(fx, fy, r * 0.45, r * 0.42, (x, y) => {
        const lit = clamp(0.62 - (y - cy) / (r * 2.2) - (x - cx) / (r * 3.0) + (i === 0 ? 0.12 : 0), 0, 1);
        return pick(ramp, lit, x, y, 0.45);
      });
    }
    oval(cx, cy, Math.max(1.2, r * 0.25), Math.max(1.2, r * 0.25), goldCenter);
    px(cx - 1, cy - 1, rgb("#fffce0"));
  }

  // 葉と花の配置データ（各段に豊かに垂れる）
  const leafGroups = [
    // 上段（鉢縁46）
    { x: 64, y: 46, rx: 10, ry: 6, droop: 8, phase: 0.0 },
    { x: 76, y: 43, rx: 11, ry: 7, droop: 4, phase: 0.5 },
    { x: 92, y: 44, rx: 11, ry: 7, droop: 6, phase: 1.0 },
    { x: 102, y: 47, rx: 9, ry: 6, droop: 9, phase: 1.4 },
    // 中段（鉢縁76）
    { x: 56, y: 76, rx: 11, ry: 7, droop: 11, phase: 0.8 },
    { x: 70, y: 72, rx: 13, ry: 8, droop: 6, phase: 1.3 },
    { x: 95, y: 73, rx: 13, ry: 8, droop: 8, phase: 1.8 },
    { x: 109, y: 77, rx: 10, ry: 7, droop: 12, phase: 2.2 },
    // 下段（鉢縁109）
    { x: 49, y: 109, rx: 12, ry: 8, droop: 14, phase: 1.6 },
    { x: 66, y: 105, rx: 14, ry: 9, droop: 8, phase: 2.0 },
    { x: 83, y: 106, rx: 12, ry: 8, droop: 10, phase: 2.4 },
    { x: 99, y: 106, rx: 14, ry: 9, droop: 9, phase: 2.8 },
    { x: 116, y: 110, rx: 11, ry: 8, droop: 13, phase: 3.1 }
  ];

  const flowers = [
    // 上段（赤・黄・桃を散りばめる）
    { x: 67, y: 39, r: 7, ramp: flowerPinks, ph: 0.1 },
    { x: 83, y: 36, r: 7, ramp: flowerYels, ph: 0.6 },
    { x: 98, y: 40, r: 7, ramp: flowerReds, ph: 1.1 },
    { x: 74, y: 47, r: 5.5, ramp: flowerReds, ph: 1.4 },
    { x: 90, y: 46, r: 5.5, ramp: flowerPinks, ph: 1.8 },
    // 中段
    { x: 58, y: 69, r: 7.5, ramp: flowerReds, ph: 0.9 },
    { x: 72, y: 64, r: 7, ramp: flowerPinks, ph: 1.3 },
    { x: 92, y: 66, r: 7.5, ramp: flowerYels, ph: 1.7 },
    { x: 106, y: 71, r: 7, ramp: flowerPinks, ph: 2.1 },
    { x: 64, y: 79, r: 6, ramp: flowerYels, ph: 2.4 },
    { x: 82, y: 76, r: 6.5, ramp: flowerReds, ph: 2.7 },
    { x: 99, y: 80, r: 5.8, ramp: flowerReds, ph: 3.0 },
    // 下段
    { x: 50, y: 102, r: 8, ramp: flowerYels, ph: 1.5 },
    { x: 66, y: 97, r: 8, ramp: flowerReds, ph: 1.9 },
    { x: 83, y: 99, r: 7.5, ramp: flowerPinks, ph: 2.3 },
    { x: 100, y: 98, r: 8, ramp: flowerYels, ph: 2.7 },
    { x: 116, y: 103, r: 7.5, ramp: flowerReds, ph: 3.1 },
    { x: 57, y: 113, r: 6.2, ramp: flowerPinks, ph: 3.4 },
    { x: 75, y: 112, r: 6.5, ramp: flowerYels, ph: 3.7 },
    { x: 93, y: 113, r: 6.2, ramp: flowerPinks, ph: 4.0 },
    { x: 109, y: 114, r: 6, ramp: flowerReds, ph: 4.3 }
  ];

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 36) + 36) % 36;
    const ph = (t / 36) * Math.PI * 2;
    buf.set(staticTower);

    // 1. 揺れる緑の葉群と垂れツル
    part(() => {
      for (const lg of leafGroups) {
        const sway = Math.sin(ph + lg.phase) * 2.5;
        const bob = Math.cos(ph + lg.phase) * 0.8;
        const cx = lg.x + sway;
        const cy = lg.y + bob;
        oval(cx, cy, lg.rx, lg.ry, (x, y) => {
          const u = (x - cx) / lg.rx, v = (y - cy) / lg.ry;
          const vein = Math.abs(u - v * 0.3) < 0.14 ? 0.14 : 0;
          const lit = clamp(0.62 - v * 0.36 - u * 0.24 + vein + (hash2(x, y) - 0.5) * 0.1, 0, 1);
          return pick(leafR, lit, x, y, 0.55);
        });
        // 鉢縁から垂れるツル葉
        for (let k = 1; k <= lg.droop; k++) {
          const vx = lg.x + sway * (1 + k * 0.12) + Math.sin(k * 0.7) * 1.8;
          const vy = lg.y + 4 + k;
          const w = k % 3 === 0 ? 2 : 1;
          for (let dx = -w; dx <= w; dx++) {
            px(vx + dx, vy, leafR[k < 4 ? 3 : k < 8 ? 2 : 1]);
          }
        }
      }
    }, outG, 1);

    // 2. ふわりと揺れる色とりどりの花々
    part(() => {
      for (const fl of flowers) {
        const sway = Math.sin(ph + fl.ph) * 2.8;
        const fy = Math.cos(ph * 2 + fl.ph) * 0.7;
        drawFlower(fl.x + sway, fl.y + fy, fl.r, fl.ramp);
      }
    }, outP, 1);

    // 3. 優しい風に舞う小さな花びら3枚
    const petals = [
      { ox: 112, oy: 42, col: flowerPinks[3], hi: flowerPinks[4], delay: 0 },
      { ox: 46, oy: 66, col: flowerYels[3], hi: flowerYels[4], delay: 12 },
      { ox: 126, oy: 86, col: flowerReds[3], hi: flowerReds[4], delay: 24 }
    ];
    for (const pt of petals) {
      const age = (t + pt.delay) % 36;
      if (age > 28) continue;
      const p = age / 28;
      const dx = p * 22 + Math.sin(p * Math.PI * 3) * 4;
      const dy = p * 34;
      const sx = pt.ox + (pt.ox < 82 ? -dx * 0.7 : dx);
      const sy = pt.oy + dy;
      if (sx < 10 || sx > 152 || sy > 148) continue;
      px(sx, sy, pt.col);
      if (age < 22) px(sx + 1, sy, pt.hi);
      if (age < 15) px(sx, sy + 1, pt.col);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return urban_vertical_planter_hi;
},
function(){
const irish_uilleann_pipes_hi = (() => {
  // ふいごで吹く緑のイリアンパイプ　12fps・32コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outG = rgb("#122618");
  const outW = rgb("#2b1610");
  const greenR = R("#0f331c", "#174d28", "#226e37", "#329148", "#4db55e", "#76d47d", "#b0edab");
  const woodR = R("#2d1912", "#47271b", "#663925", "#8a4e32", "#ad6a43", "#cc8c5e");
  const leatherR = R("#4d3019", "#6e4624", "#916031", "#b57e42", "#d49f5c", "#eac182");
  const brassR = R("#573712", "#87591a", "#ba8327", "#e3b23d", "#f7d465", "#fff2ad");
  const ebonyR = R("#1a1620", "#292330", "#3d3445", "#564a61", "#766782");
  const noteGold = rgb("#ffe366");
  const noteRim = rgb("#9c6314");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function pipe(x0, y0, x1, y1, r, ramp, rings = []) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const steps = Math.max(1, Math.ceil(len * 1.4));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      let useRamp = ramp, rr = r;
      for (const rg of rings) {
        if (Math.abs(t - rg) < 0.055) { useRamp = brassR; rr = r + 1.1; }
      }
      const ir = Math.ceil(rr);
      for (let oy = -ir; oy <= ir; oy++) {
        for (let ox = -ir; ox <= ir; ox++) {
          if (ox * ox + oy * oy <= (rr + 0.25) * (rr + 0.25)) {
            const dot = (ox * nx + oy * ny) / (rr + 0.1);
            const lit = clamp(0.56 - dot * 0.45 - 0.16 * (oy / (rr + 0.5)), 0, 1);
            px(cx + ox, cy + oy, pick(useRamp, lit, Math.round(cx + ox), Math.round(cy + oy), 0.45));
          }
        }
      }
    }
  }
  function part(draw, edge = outG, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // ドローン管＋チャンター管＋送気パイプを静的焼き込み
  const pipesStatic = new Uint32Array(N * N);
  const bagSprite = new Uint32Array(N * N);

  function bakeStatic() {
    buf.fill(0);
    part(() => {
      pipe(84, 72, 114, 24, 3.1, ebonyR, [0.22, 0.56, 0.90]);
      pipe(91, 78, 128, 34, 3.3, ebonyR, [0.2, 0.52, 0.88]);
      pipe(96, 86, 140, 48, 3.5, ebonyR, [0.22, 0.58, 0.92]);
      for (const [bx, by] of [[114, 24], [128, 34], [140, 48]]) {
        oval(bx, by, 4.8, 3.5, (x, y) => pick(brassR, clamp(0.76 - (y - by) / 8, 0, 1), x, y, 0.4));
        px(bx, by - 1, rgb("#2e1c0c"));
      }
    }, outW, 1);
    part(() => {
      pipe(44, 112, 66, 98, 2.8, woodR, [0.15, 0.85]);
    }, outW, 1);
    part(() => {
      pipe(98, 108, 128, 142, 3.2, ebonyR, [0.12, 0.86]);
      for (let i = 0; i < 6; i++) {
        const u = 0.25 + i * 0.1;
        const hx = Math.round(98 + 30 * u), hy = Math.round(108 + 34 * u);
        px(hx, hy, rgb("#120e17"));
        px(hx + 1, hy - 1, ebonyR[3]);
      }
      oval(117, 130, 3, 2, brassR[4]);
    }, outW, 1);
    pipesStatic.set(buf);

    // 緑の布袋を単体焼き込み（実行時は高速スケールブリットで膨張・収縮）
    buf.fill(0);
    part(() => {
      const rx = 31, ry = 25, bx = 80, by = 96;
      for (let y = by - 29; y <= by + 31; y++) {
        for (let x = bx - 37; x <= bx + 37; x++) {
          const u = (x - bx) / rx;
          const v = (y - by) / ry;
          const pear = u < 0 ? 1.0 - Math.abs(u) * 0.18 : 1.0 + u * 0.06;
          const skewV = v + u * 0.22;
          const d = Math.hypot(u, skewV / pear);
          if (d <= 1.0) {
            const z = Math.sqrt(Math.max(0, 1 - d * d));
            const weave = (((x + y) & 1) ? 0.035 : -0.025) + (hash2(x, y) - 0.5) * 0.06;
            const seam = Math.abs(u * 0.35 - skewV * 0.8 + 0.22) < 0.045 ? -0.14 : 0;
            const rimLight = d > 0.82 && u < 0 && v < 0 ? 0.16 : 0;
            const lit = clamp(0.18 + 0.72 * Math.max(0, -0.45 * u - 0.52 * skewV + 0.68 * z) + weave + seam + rimLight, 0, 1);
            px(x, y, pick(greenR, lit, x, y, 0.55));
          }
        }
      }
      oval(94, 78, 7, 5, (x, y) => pick(brassR, clamp(0.75 - (y - 75) / 10, 0, 1), x, y, 0.4));
      oval(96, 111, 6, 4, (x, y) => pick(brassR, clamp(0.72 - (y - 108) / 8, 0, 1), x, y, 0.4));
      pipe(84, 115, 76, 134, 1.5, R("#165229", "#28803f", "#48b058"));
      poly([[73, 132], [79, 132], [81, 144], [71, 144]], (x, y) => pick(brassR, clamp(0.65 - (y - 132) / 16 + (Math.round(x) % 2) * 0.1, 0, 1), x, y, 0.45));
    }, outG, 2);
    bagSprite.set(buf);
  }
  bakeStatic();

  function drawNote(x, y, dual) {
    x = Math.round(x); y = Math.round(y);
    if (x < 10 || y < 10 || x > N - 14 || y > N - 14) return;
    part(() => {
      oval(x, y + 8, 3.0, 2.3, noteGold);
      for (let j = 0; j <= 10; j++) px(x + 2, y - 2 + j, noteGold);
      if (dual) {
        oval(x + 7, y + 6, 3.0, 2.3, noteGold);
        for (let j = 0; j <= 10; j++) px(x + 9, y - 4 + j, noteGold);
        for (let i = 0; i <= 7; i++) {
          px(x + 2 + i, y - 2 - Math.round(i * 0.28), noteGold);
          px(x + 2 + i, y - 1 - Math.round(i * 0.28), noteGold);
        }
      } else {
        px(x + 3, y - 1, noteGold); px(x + 4, y, noteGold);
        px(x + 5, y + 2, noteGold); px(x + 6, y + 4, noteGold);
      }
    }, noteRim, 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 32) + 32) % 32;
    const ph = (t / 32) * Math.PI * 2;
    const puffScale = 1.0 + Math.sin(ph) * 0.085;
    const bellowsSqueeze = Math.sin(ph + 1.0) * 6.5;

    buf.set(pipesStatic);

    // 1. 手押しふいご（マホガニー板＋蛇腹革）
    part(() => {
      const lx = 18 + Math.round(bellowsSqueeze * 0.6);
      const ly = 64;
      poly([[lx + 4, ly + 8], [46, 102], [44, 116], [lx, ly + 22]], (x, y) => {
        const pleat = Math.sin((x - lx) * 0.95 + (y - ly) * 0.28) * 0.28;
        const lit = clamp(0.55 + pleat - (y - 75) / 68, 0, 1);
        return leatherR[clamp(Math.floor(lit * leatherR.length), 0, leatherR.length - 1)];
      });
      poly([[lx - 2, ly + 18], [45, 112], [42, 121], [lx - 4, ly + 27]], (x, y) => {
        const lit = clamp(0.66 - (y - 90) / 48 + Math.sin(x * 0.4 + y * 0.15) * 0.08, 0, 1);
        return woodR[clamp(Math.floor(lit * woodR.length), 0, woodR.length - 1)];
      });
      poly([[lx + 2, ly], [48, 97], [46, 104], [lx, ly + 9]], (x, y) => {
        const lit = clamp(0.75 - (y - 68) / 52, 0, 1);
        return woodR[clamp(Math.floor(lit * woodR.length), 0, woodR.length - 1)];
      });
      pipe(lx + 1, ly + 18, lx + 16, ly + 10, 1.5, leatherR);
      px(41, 103, brassR[5]); px(42, 116, brassR[5]);
    }, outW, 1);

    // 2. 緑の布袋（高速逆写像ブリットでふっくら伸縮）
    const invS = 1 / puffScale;
    const cx = 80, cy = 96;
    for (let y = 60; y <= 146; y++) {
      // タッセル（y>122）は横スケールほぼ等倍
      const rowScale = y > 122 ? 1.0 : invS;
      const sy = Math.round(cy + (y - cy) * (y > 122 ? 1.0 : invS));
      if (sy < 60 || sy > 146) continue;
      const dr = y * N, sr = sy * N;
      for (let x = 36; x <= 122; x++) {
        const sx = Math.round(cx + (x - cx) * rowScale);
        if (sx < 36 || sx > 122) continue;
        const c = bagSprite[sr + sx];
        if (c) buf[dr + x] = c;
      }
    }

    // 3. 管先から軽やかに舞う音符
    const n1Age = t % 32;
    const n2Age = (t + 16) % 32;
    if (n1Age < 26) {
      const p = n1Age / 26;
      drawNote(116 + Math.sin(p * Math.PI * 2) * 6 + p * 8, 22 - p * 12, false);
    }
    if (n2Age < 26) {
      const p = n2Age / 26;
      drawNote(136 + Math.cos(p * Math.PI * 2) * 5, 42 - p * 22, true);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return irish_uilleann_pipes_hi;
},
function(){
const mudskipper_fin_walk_hi = (() => {
  // 胸びれで歩く干潟のトビハゼ　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outM = rgb("#211e1d");
  const bodyR = R("#38332c", "#524a3f", "#6e6454", "#8c806d", "#aba08b", "#c9bfa8");
  const bellyR = R("#8f8675", "#b3a995", "#d4cbb8", "#ece6d8");
  const finR = R("#2d3a42", "#405863", "#5a7c87", "#7ea7b0", "#b2d9e0");
  const dorsalBand = R("#a34e1f", "#d6722b", "#f29d41", "#ffd06b");
  const spotC = rgb("#6ee7ff");
  const spotHi = rgb("#d4faff");
  const eyeGold = R("#8a6116", "#c99524", "#f5c947", "#ffeb8a");
  const mudDrop = rgb("#5d5347");
  const waterGlint = rgb("#c2f0ff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = outM, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    const hop = Math.max(0, Math.sin(ph));
    const liftY = -Math.round(hop * 12);
    const finSwing = Math.sin(ph + 0.5) * 8;
    const dorsalFlare = 0.72 + 0.28 * Math.max(0, Math.sin(ph - 0.3));
    const tailWave = Math.sin(ph) * 4;

    buf.fill(0);

    // 干潟の薄影（跳ね上がると少し小さくなる）
    oval(82, 124, 48 - hop * 8, 5, (x, y) => {
      const q = Math.hypot((x - 82) / (48 - hop * 8), (y - 124) / 5);
      return q < 0.78 && bayer(x, y) < 0.55 ? rgb("#8a8072") : 0;
    });

    // 1. 奥側の胸びれ（反対側）
    part(() => {
      const fx = 104 - finSwing * 0.6;
      const fy = 106 + liftY * 0.7;
      oval(fx, fy + 6, 11, 7, (x, y) => pick(finR, clamp(0.35 - (y - fy) / 14, 0, 1), x, y, 0.5));
    }, outM, 1);

    // 2. 立派に広がる二枚の背びれ（前：高い扇型、後：横長の帯型）
    part(() => {
      const d1H = 30 * dorsalFlare;
      const d1Pts = [
        [72, 82 + liftY],
        [76, 82 - d1H + liftY],
        [86, 80 - d1H - 3 + liftY],
        [94, 83 - d1H * 0.75 + liftY],
        [93, 88 + liftY]
      ];
      poly(d1Pts, (x, y) => {
        const dy = (84 + liftY - y) / d1H;
        const ray = Math.sin((x - 72) * 0.9) * 0.14;
        if (dy > 0.72) return pick(dorsalBand, clamp(0.75 + ray, 0, 1), x, y, 0.4);
        if (dy > 0.35 && ((Math.round(x) - 74) % 5 === 0) && Math.abs(dy - 0.5) < 0.09) return spotC;
        return pick(finR, clamp(0.48 + dy * 0.3 + ray, 0, 1), x, y, 0.5);
      });

      const d2H = 19 * dorsalFlare;
      const d2Pts = [
        [36, 94 + liftY],
        [44, 92 - d2H + liftY],
        [68, 86 - d2H + liftY],
        [71, 91 + liftY]
      ];
      poly(d2Pts, (x, y) => {
        const dy = (92 + liftY - y) / d2H;
        const ray = Math.sin((x - 36) * 0.85) * 0.12;
        if (dy > 0.68) return pick(dorsalBand, clamp(0.72 + ray, 0, 1), x, y, 0.4);
        return pick(finR, clamp(0.45 + dy * 0.25 + ray, 0, 1), x, y, 0.5);
      });
    }, outM, 1);

    // 3. 胴体・尾びれ・愛らしい頭（水色の斑点とぬれた艶）
    part(() => {
      // 尾びれ（少ししなる）
      poly([
        [38, 98 + liftY],
        [18, 92 + liftY + tailWave],
        [14, 106 + liftY + tailWave],
        [24, 118 + liftY + tailWave * 0.5],
        [40, 111 + liftY]
      ], (x, y) => {
        const ray = Math.sin((y - 95 - liftY) * 0.85) * 0.16;
        return pick(finR, clamp(0.42 + ray - (y - 95 - liftY) / 36, 0, 1), x, y, 0.5);
      });

      // 流れる魚体の胴と丸顔
      for (let x = 28; x <= 140; x++) {
        const u = (x - 28) / 112;
        // 胴体の中心高さと厚み
        const topY = 82 + liftY + (u < 0.72 ? (1 - u / 0.72) * 19 : Math.pow((u - 0.72) / 0.28, 2) * 17) - (u > 0.7 && u < 0.88 ? 4 : 0);
        const botY = 115 + liftY - (u < 0.45 ? Math.pow((0.45 - u) / 0.45, 1.4) * 11 : 0) + (u > 0.85 ? (u - 0.85) * 18 : 0);
        const midY = (topY + botY) * 0.5;
        const halfH = (botY - topY) * 0.5;
        for (let y = Math.floor(topY); y <= Math.ceil(botY); y++) {
          const vn = (y - midY) / (halfH || 1);
          if (Math.abs(vn) > 1.0) continue;
          const n = (hash2(x, y) - 0.5) * 0.12;
          // 腹部はクリーム色
          if (vn > 0.36 && u > 0.32) {
            px(x, y, pick(bellyR, clamp(0.76 - (vn - 0.36) * 0.8 + n, 0, 1), x, y, 0.55));
            continue;
          }
          // 背中のぬれた艶ハイライトライン
          const sheen = vn < -0.45 && vn > -0.78 && u > 0.2 && u < 0.88 ? 0.22 : 0;
          // 淡い縞模様
          const stripe = Math.sin(u * 18) * 0.08;
          const lit = clamp(0.54 - vn * 0.42 + sheen + stripe + n, 0, 1);
          px(x, y, pick(bodyR, lit, x, y, 0.6));
        }
      }

      // 体に散る水色の愛らしい斑点
      const spots = [
        [52, 102], [62, 96], [74, 100], [84, 94], [96, 98],
        [108, 95], [120, 100], [116, 106], [128, 105], [70, 106],
        [89, 104], [102, 105], [44, 104]
      ];
      for (const [sx, sy] of spots) {
        oval(sx, sy + liftY, 2.2, 1.8, spotC);
        px(sx - 1, sy + liftY - 1, spotHi);
      }

      // えらぶたとにっこりした口
      px(137, 108 + liftY, outM);
      for (let i = 0; i < 12; i++) {
        px(138 - i, 109 + liftY + Math.round(Math.sin(i * 0.25) * 1.2), outM);
      }
      // ぷっくり頬のえら線
      for (let j = 0; j < 11; j++) {
        px(108 - Math.round(Math.sin(j * 0.28) * 3), 93 + j + liftY, bodyR[0]);
      }
    }, outM, 2);

    // 4. 頭頂に飛び出た大きな丸目（2つ並んでキョロッと可愛い）
    for (const [ex, ey, rad] of [[124, 72 + liftY, 8.5], [111, 75 + liftY, 7.5]]) {
      part(() => {
        // 目の下のまぶた茎
        oval(ex, ey + 5, rad * 0.72, 6, (x, y) => pick(bodyR, clamp(0.62 - (x - ex) / 14, 0, 1), x, y, 0.5));
        // 黄金の虹彩
        oval(ex, ey, rad, rad * 0.92, (x, y) => {
          const u = (x - ex) / rad, v = (y - ey) / (rad * 0.92);
          return pick(eyeGold, clamp(0.75 - u * 0.25 - v * 0.35, 0, 1), x, y, 0.4);
        });
        // 黒目（瞳孔）と大きな白いキャッチライト
        oval(ex + 2, ey, rad * 0.48, rad * 0.50, rgb("#120e17"));
        oval(ex - 1, ey - 2.5, 2.5, 2.2, rgb("#ffffff"));
        px(ex + 3, ey + 2, rgb("#d4f4ff"));
      }, outM, 1);
    }

    // 5. 手前の胸びれ（腕のように前後に踏み出して跳ね歩く）
    part(() => {
      const shoulderX = 99, shoulderY = 104 + liftY;
      const elbowX = 98 + finSwing * 0.9, elbowY = 114 + liftY * 0.4;
      const tipX = 112 + finSwing * 1.1, tipY = 121 + liftY * 0.2;
      poly([
        [shoulderX - 5, shoulderY],
        [shoulderX + 5, shoulderY + 1],
        [elbowX + 8, elbowY],
        [tipX + 5, tipY],
        [tipX - 6, tipY + 2],
        [elbowX - 6, elbowY + 2]
      ], (x, y) => {
        const k = clamp((y - shoulderY) / 22, 0, 1);
        const ray = Math.sin((x - elbowX) * 0.9) * 0.14;
        if (k < 0.48) return pick(bodyR, clamp(0.62 - k * 0.2 + ray * 0.3, 0, 1), x, y, 0.5);
        return pick(finR, clamp(0.68 - (k - 0.48) * 0.4 + ray, 0, 1), x, y, 0.5);
      });
      // ヒレ付け根の水色ドット
      px(shoulderX, shoulderY + 3, spotC);
    }, outM, 1);

    // 6. 着地瞬間の小さな水しぶき粒
    if (hop < 0.22) {
      px(90, 121, waterGlint);
      px(87, 118, waterGlint);
      px(120, 122, mudDrop);
      px(123, 119, waterGlint);
    } else if (hop > 0.72) {
      px(138, 66 + liftY, waterGlint);
      px(141, 63 + liftY, rgb("#ffffff"));
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mudskipper_fin_walk_hi;
},
function(){
const obsidian_mirror_pool_hi = (() => {
  // 空を映す黒曜石の鏡面水盤　12fps・40コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outO = rgb("#0d0c17");
  const obsR = R("#11101d", "#1c1c30", "#292a45", "#3b3f61", "#57608a", "#7f8cb8", "#b3c0e3");
  const skyMirrorR = R("#1c243b", "#293b5c", "#3b5982", "#5580ad", "#7aa7d1", "#a9cde8", "#d8ecfa", "#f2faff");
  const rippleR = R("#8ba8c7", "#bcd6eb", "#e3f2fc", "#ffffff");

  // 静的ベース：多面カットの黒曜石水盤と空を映す澄んだ水面
  const cx = 82, cy = 80;
  const rx = 64, ry = 35; // 上面全体の外径（幅128px）
  const wx = 48, wy = 24; // 内側水面（幅96px）
  const slabH = 22;

  const baseBuf = new Uint32Array(N * N);
  const poolMask = new Uint8Array(N * N);
  const poolStatic = new Uint32Array(N * N);

  function smoothNoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    return (hash2(xi, yi) * (1 - u) + hash2(xi + 1, yi) * u) * (1 - v) +
           (hash2(xi, yi + 1) * (1 - u) + hash2(xi + 1, yi + 1) * u) * v;
  }

  function bakeSlab() {
    buf.fill(0);
    // 1. 側面ファセット（割れたガラス質の黒曜石）
    for (let y = Math.floor(cy); y <= Math.floor(cy + ry + slabH); y++) {
      for (let x = Math.floor(cx - rx - 4); x <= Math.floor(cx + rx + 4); x++) {
        // 8角形に近い天然石輪郭でエッジに凹凸
        const dx = (x - cx) / rx;
        const dyTop = (y - cy) / ry;
        const dyBot = (y - (cy + slabH)) / ry;
        const ang = Math.atan2(dyTop, dx);
        const rockShape = 1.0 - 0.045 * Math.cos(ang * 7 + 0.5) - 0.03 * Math.sin(ang * 5);
        const dBot = Math.hypot(dx, dyBot) / rockShape;
        const dTop = Math.hypot(dx, dyTop) / rockShape;
        if (dBot <= 1.0 && y > cy && dTop > 0.96) {
          // 貝殻状破断のシャープなガラス面ハイライト
          const facetId = Math.floor((ang + Math.PI) * 3.8);
          const facetShift = (hash2(facetId, 7) - 0.5) * 0.35;
          const depth = clamp((y - cy) / (ry + slabH), 0, 1);
          const diagGlint = Math.abs(Math.sin(ang * 9 + depth * 2.5)) > 0.92 ? 0.25 : 0;
          const lit = clamp(0.28 + facetShift + (1 - depth) * 0.22 + diagGlint - (x > cx ? 0.14 : 0), 0, 1);
          buf[y * N + x] = pick(obsR, lit, x, y, 0.45);
        }
      }
    }

    // 2. 平らに磨かれた黒曜石上面リム
    for (let y = Math.floor(cy - ry - 3); y <= Math.floor(cy + ry + 3); y++) {
      for (let x = Math.floor(cx - rx - 3); x <= Math.floor(cx + rx + 3); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const ang = Math.atan2(dy, dx);
        const rockShape = 1.0 - 0.045 * Math.cos(ang * 7 + 0.5) - 0.03 * Math.sin(ang * 5);
        const dOut = Math.hypot(dx, dy) / rockShape;
        if (dOut <= 1.0) {
          const i = y * N + x;
          const dPool = Math.hypot((x - cx) / wx, (y - cy + 1) / wy);
          if (dPool <= 1.0) {
            // 中央の水盤（空と薄い雲を映す澄んだ鏡面）
            poolMask[i] = 1;
            const cloud = smoothNoise(x * 0.055 + 1.2, y * 0.11 - 0.4) * 0.65 + smoothNoise(x * 0.13, y * 0.24) * 0.35;
            const skyGrad = clamp(0.22 + (1 - (y - (cy - wy)) / (wy * 2)) * 0.48 + Math.max(0, cloud - 0.48) * 1.1, 0, 1);
            // 縁の内壁によるわずかな反射陰影
            const rimDark = dPool > 0.88 ? -0.35 * ((dPool - 0.88) / 0.12) : 0;
            // 右下へわずかな光沢帯
            const diagBand = Math.abs((x - cx) * 0.4 + (y - cy) * 0.8 + 8) < 11 ? 0.12 : 0;
            const col = pick(skyMirrorR, clamp(skyGrad + rimDark + diagBand, 0, 1), x, y, 0.55);
            poolStatic[i] = col;
            buf[i] = col;
          } else {
            // 艶やかな漆黒黒曜石の天板（斜めの鋭いミラー反射帯）
            const sheen = Math.exp(-Math.pow(((x - cx) * 0.45 + (y - cy) * 0.9 - 10) / 14, 2)) * 0.36;
            const rimEdge = dPool < 1.055 ? 0.32 : (dOut > 0.955 ? 0.24 : 0);
            const micro = (hash2(x, y) - 0.5) * 0.05;
            const lit = clamp(0.18 + sheen + rimEdge - dx * 0.12 - dy * 0.14 + micro, 0, 1);
            buf[i] = pick(obsR, lit, x, y, 0.4);
          }
        }
      }
    }

    // 外輪郭を1〜2pxの深い漆黒で引き締め
    baseBuf.set(buf);
    for (let y = 8; y < N - 8; y++) {
      for (let x = 8; x < N - 8; x++) {
        const i = y * N + x;
        if (baseBuf[i]) continue;
        if (baseBuf[i - 1] || baseBuf[i + 1] || baseBuf[i - N] || baseBuf[i + N]) {
          buf[i] = outO;
        }
      }
    }
    baseBuf.set(buf);
  }
  bakeSlab();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 40) + 40) % 40;
    buf.set(baseBuf);

    // 中心から外へ静かに広がる2重の銀色の光の波紋
    const ripples = [t / 40, ((t + 20) % 40) / 40];
    for (const rPhase of ripples) {
      const rrX = 3 + rPhase * (wx - 3);
      const rrY = 2 + rPhase * (wy - 2);
      const fade = 1 - rPhase;
      for (let y = Math.floor(cy - rrY - 2); y <= Math.floor(cy + rrY + 2); y++) {
        for (let x = Math.floor(cx - rrX - 2); x <= Math.floor(cx + rrX + 2); x++) {
          const i = y * N + x;
          if (!poolMask[i]) continue;
          const d = Math.hypot((x - cx) / rrX, (y - cy + 1) / rrY);
          if (Math.abs(d - 1.0) < 0.065) {
            if (fade < 0.35 && bayer(x, y) > fade * 2.4) continue;
            // 左上側は明るく白銀、右下側は淡い銀青
            const angLit = (x - cx) * -0.4 + (y - cy) * -0.8;
            const c = angLit > 6 ? rippleR[3] : angLit > -4 ? rippleR[2] : fade > 0.5 ? rippleR[1] : rippleR[0];
            buf[i] = c;
          }
        }
      }
    }

    // 中心に微かな銀の雫光点（新波紋が生まれる瞬間）
    const p1 = t % 20;
    if (p1 < 4) {
      const c = p1 < 2 ? rgb("#ffffff") : rippleR[2];
      buf[(cy - 1) * N + cx] = c;
      if (p1 === 0) {
        buf[(cy - 1) * N + cx - 1] = rippleR[2];
        buf[(cy - 1) * N + cx + 1] = rippleR[2];
        buf[(cy - 2) * N + cx] = rippleR[2];
        buf[cy * N + cx] = rippleR[2];
      }
    }

    // 黒曜石の縁で静かに瞬くハイライト星光
    const glints = [[34, 62, 0], [122, 92, 18], [100, 118, 28]];
    for (const [gx, gy, off] of glints) {
      const age = (t + off) % 40;
      if (age < 7) {
        const s = age === 2 || age === 3 ? 3 : age === 1 || age === 4 ? 2 : 1;
        for (let k = -s; k <= s; k++) {
          buf[gy * N + gx + k] = k === 0 ? rgb("#ffffff") : rippleR[1];
          buf[(gy + k) * N + gx] = k === 0 ? rgb("#ffffff") : rippleR[1];
        }
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return obsidian_mirror_pool_hi;
},
function(){
const tin_sparking_raygun_hi = (() => {
  // 火花が散るレトロなブリキ光線銃　12fps・20コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.6) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outR = rgb("#38101b");
  const outM = rgb("#1e2536");
  const redTinR = R("#591020", "#8c1a2e", "#bd2b3a", "#e3464b", "#f77265", "#ffa68f", "#ffd9cc");
  const chromeR = R("#2d364a", "#495770", "#6c7f9c", "#96abc7", "#c4d4e8", "#eaf2fa", "#ffffff");
  const creamR = R("#a18f78", "#c7b59a", "#e6d8be", "#f7eedb", "#fffaf0");
  const brassR = R("#613d14", "#996520", "#d49830", "#f7c954", "#fff0a8");
  const glassDark = R("#1a131c", "#2d1f26", "#4d2f2b");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) px(x, y, c);
    }
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = outR, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 静的ボディを焼き込み
  const gunStatic = new Uint32Array(N * N);
  function bakeGun() {
    buf.fill(0);

    // 1. クリーム＆赤のレトロな握りグリップ
    part(() => {
      poly([[34, 82], [58, 86], [46, 130], [22, 126]], (x, y) => {
        const dy = (y - 82) / 48;
        const rib = Math.sin(dy * 22) * 0.1;
        const ux = (x - (34 - dy * 12)) / 24;
        return pick(creamR, clamp(0.76 - ux * 0.35 + rib - dy * 0.14, 0, 1), x, y, 0.55);
      });
      // グリップ底の赤いキャップ
      oval(34, 129, 13, 5, (x, y) => pick(redTinR, clamp(0.65 - (y - 125) / 10, 0, 1), x, y, 0.45));
      // 銀トリガーガード
      for (let i = 0; i <= 20; i++) {
        const a = i / 20 * Math.PI * 0.9 + 0.15;
        const gx = 61 + Math.cos(a) * 14;
        const gy = 88 + Math.sin(a) * 14;
        oval(gx, gy, 2.2, 2.2, chromeR[4]);
      }
    }, outM, 1);

    // 2. 背面の小さなレトロ背びれ（銀と赤のフィン）
    part(() => {
      poly([[38, 46], [56, 36], [70, 46], [52, 54]], (x, y) => {
        return pick(chromeR, clamp(0.86 - (y - 36) / 22, 0, 1), x, y, 0.4);
      });
      poly([[18, 56], [28, 48], [40, 62], [28, 68]], (x, y) => {
        return pick(redTinR, clamp(0.76 - (y - 48) / 24, 0, 1), x, y, 0.45);
      });
    }, outR, 1);

    // 3. 銀の冷却リング付き光線バレルと先端ディッシュ
    part(() => {
      // バレル芯
      for (let x = 88; x <= 140; x++) {
        const hw = 10 - (x - 88) * 0.11;
        for (let y = Math.floor(66 - hw); y <= Math.ceil(66 + hw); y++) {
          const vn = (y - 66) / hw;
          const lit = clamp(0.45 + 0.52 * Math.exp(-Math.pow((vn + 0.42) / 0.36, 2)) - 0.3 * Math.max(0, vn), 0, 1);
          px(x, y, pick(chromeR, lit, x, y, 0.45));
        }
      }
      // 3枚の赤い冷却ディスク（SF光線銃の象徴）
      for (const [rx, ry] of [[104, 15], [116, 13], [128, 11]]) {
        oval(rx, 66, 4.5, ry, (x, y) => {
          const v = (y - 66) / ry;
          const lit = clamp(0.55 + 0.42 * Math.exp(-Math.pow((v + 0.4) / 0.36, 2)) - 0.32 * Math.max(0, v), 0, 1);
          return pick(redTinR, lit, x, y, 0.45);
        });
      }
      // 銃口先端の丸ディッシュ＋真鍮ノズル
      oval(140, 66, 5, 9, (x, y) => pick(chromeR, clamp(0.72 - (y - 57) / 20, 0, 1), x, y, 0.4));
      oval(143, 66, 3.5, 4.5, (x, y) => pick(brassR, clamp(0.8 - (y - 62) / 10, 0, 1), x, y, 0.35));
    }, outM, 1);

    // 4. 丸みある赤ブリキ本体（強い艶のある塗装ハイライト＋リベット鋲）
    part(() => {
      oval(62, 66, 37, 23, (x, y) => {
        const u = (x - 62) / 37, v = (y - 66) / 23;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        // 艶のあるブリキ缶塗装（左上から強光＋右下に照り返し）
        const spec = Math.exp(-Math.pow((u + 0.35) / 0.42, 2) - Math.pow((v + 0.48) / 0.28, 2)) * 0.45;
        const bounce = v > 0.55 ? 0.14 : 0;
        const lit = clamp(0.18 + 0.64 * Math.max(0, -0.35 * u - 0.58 * v + 0.72 * z) + spec + bounce, 0, 1);
        return pick(redTinR, lit, x, y, 0.55);
      });
      // 中央を通る銀のプレス継ぎ目バンド
      for (let x = 27; x <= 97; x++) {
        const dy = Math.round(Math.sin((x - 27) / 70 * Math.PI) * 2);
        px(x, 66 + dy, chromeR[5]);
        px(x, 67 + dy, chromeR[2]);
      }
      // 後ろ側の丸い銀エンドキャップ
      oval(27, 66, 8, 13, (x, y) => pick(chromeR, clamp(0.75 - (y - 54) / 28 - (x - 20) * 0.02, 0, 1), x, y, 0.45));
      // 前方クロームカラー
      oval(94, 66, 6, 15, (x, y) => pick(chromeR, clamp(0.72 - (y - 52) / 32, 0, 1), x, y, 0.45));
      // ブリキのリベット鋲
      for (const [rx, ry] of [[42, 54], [42, 78], [84, 54], [84, 78]]) {
        px(rx, ry, chromeR[5]);
        px(rx + 1, ry + 1, redTinR[0]);
      }
    }, outR, 2);

    // 5. 側面火花ガラスの金属フレーム枠
    part(() => {
      oval(62, 66, 14, 10, (x, y) => {
        const u = (x - 62) / 14, v = (y - 66) / 10;
        return pick(chromeR, clamp(0.7 - u * 0.25 - v * 0.35, 0, 1), x, y, 0.4);
      });
    }, outM, 1);

    gunStatic.set(buf);
  }
  bakeGun();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 20) + 20) % 20;
    buf.set(gunStatic);

    // 1. トリガーが小さくカチカチ引かれる動き
    const pull = (t % 5 === 1 || t % 5 === 2) ? 2 : 0;
    part(() => {
      poly([[58 - pull, 88], [64 - pull, 88], [60 - pull, 98], [55 - pull, 97]], (x, y) => pick(brassR, clamp(0.75 - (y - 88) / 12, 0, 1), x, y, 0.35));
    }, outM, 1);

    // 2. 側面の透明ガラス内部（暗室と弾ける橙色の連続火花）
    const cx = 62, cy = 66, rx = 10.5, ry = 7.0;
    const flash = (t % 3 === 0) ? 1 : (t % 5 === 2 ? 0.7 : 0.3);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (d <= 1.0) {
          // 火花発生中の暖かな照り返し
          const lit = clamp(0.15 + flash * 0.5 * (1 - d) + (hash2(x, y + t) - 0.5) * 0.15, 0, 1);
          buf[y * N + x] = pick(glassDark, lit, x, y, 0.4);
        }
      }
    }

    // ぱちぱち弾ける橙〜黄〜白の小さな火花粒子
    const sparkCount = 9;
    for (let i = 0; i < sparkCount; i++) {
      const seed = t * 13 + i * 29;
      const a = hash2(seed, 3) * Math.PI * 2;
      const dist = hash2(seed, 7) * 8.5;
      const sx = Math.round(cx + Math.cos(a) * dist);
      const sy = Math.round(cy + Math.sin(a) * dist * 0.68);
      if (Math.hypot((sx - cx) / rx, (sy - cy) / ry) < 0.92) {
        const col = i < 2 ? rgb("#fffce0") : i < 5 ? rgb("#ffcf40") : rgb("#ff7b1c");
        buf[sy * N + sx] = col;
        if (i === 0 && sx + 1 < cx + rx) {
          buf[sy * N + sx + 1] = rgb("#ff9b24");
          buf[(sy - 1) * N + sx] = rgb("#ffe875");
        }
      }
    }
    // ガラス表面の斜め艶ハイライト
    px(56, 61, rgb("#ffffff"));
    px(57, 61, rgb("#d4ecff"));
    px(55, 62, rgb("#d4ecff"));

    // 3. 銃口先からたまに弾ける小さな光粒（レトロ玩具の演出）
    if (t % 5 < 3) {
      const p = t % 5;
      const mx = 148 + p * 3;
      px(mx, 66, rgb("#fffce0"));
      if (p === 1) {
        px(mx + 2, 63, rgb("#ffaa33"));
        px(mx + 2, 69, rgb("#ffaa33"));
        px(mx - 1, 66, rgb("#ffdc66"));
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return tin_sparking_raygun_hi;
},
function(){
const baseball_pitching_rubber_hi = (() => {
  // 白線の張られた投手板と白球　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.65) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outClay = rgb("#361b12");
  const outBall = rgb("#2b2633");
  const clayR = R("#542919", "#753821", "#96492a", "#b85f36", "#d4794a", "#e89868");
  const rubberR = R("#8f949e", "#b5bcc7", "#d8dee6", "#eef2f7", "#ffffff");
  const ballR = R("#8e94a3", "#b4bac7", "#d5dae3", "#ebeff5", "#f7f9fc", "#ffffff");
  const seamR = R("#7a1524", "#b82332", "#e33b42", "#ff6e6b");
  const chalkC = rgb("#f5f7fa");
  const dustC = rgb("#c9815a");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function part(draw, edge = outClay, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // 赤土マウンド＋投手板（静的に焼き込み）
  const moundStatic = new Uint32Array(N * N);
  function bakeMound() {
    buf.fill(0);
    const mCx = 82, mCy = 109, mRx = 64, mRy = 24;
    part(() => {
      // 小さな赤土マウンドの立体傾斜と砂粒表現
      for (let y = mCy - mRy - 6; y <= mCy + mRy + 12; y++) {
        for (let x = mCx - mRx - 2; x <= mCx + mRx + 2; x++) {
          const dx = (x - mCx) / mRx;
          const dy = (y - mCy) / mRy;
          const edgeNoise = Math.sin(dx * 5.2 + 0.3) * 0.04;
          const d = Math.hypot(dx, dy) + edgeNoise;
          if (d <= 1.0) {
            const z = Math.sqrt(Math.max(0, 1 - d * d));
            const grit = (hash2(x, y) - 0.5) * 0.24;
            const pebble = hash2(x >> 1, y >> 1) > 0.94 ? 0.22 : (hash2(x >> 1, y >> 1) < 0.05 ? -0.22 : 0);
            const scuff = Math.abs(dy - 0.12) < 0.32 && Math.abs(dx) < 0.45 ? -0.1 : 0;
            // 白線チョーク（投手板から左右へ伸びる白線）
            const inChalk = Math.abs(dy + 0.16) < 0.08 && Math.abs(dx) > 0.42 && Math.abs(dx) < 0.93;
            const chalkNoise = hash2(x, y) > 0.22;
            if (inChalk && chalkNoise) {
              px(x, y, bayer(x, y) > 0.12 ? chalkC : rgb("#cfd8e0"));
              continue;
            }
            const lit = clamp(0.24 + 0.65 * z - dy * 0.22 - dx * 0.14 + grit + pebble + scuff, 0, 1);
            px(x, y, pick(clayR, lit, x, y, 0.7));
          } else if (y > mCy && d <= 1.15 && Math.abs(dx) < 0.98) {
            // 土台の厚み影
            const edgeH = Math.abs(dx);
            if (y < mCy + mRy * Math.sqrt(Math.max(0, 1 - edgeH * edgeH)) + 9) {
              px(x, y, pick(clayR, clamp(0.14 + (hash2(x, y) - 0.5) * 0.14, 0, 1), x, y, 0.5));
            }
          }
        }
      }

      // マウンドに埋まった白い長方形の投手板（少しパース傾斜）
      const topFace = [[42, 96], [122, 96], [129, 108], [35, 108]];
      const frontFace = [[35, 108], [129, 108], [129, 113], [35, 113]];
      poly(topFace, (x, y) => {
        const dirtDust = hash2(x, y) > 0.86 ? -0.18 : 0;
        const cleatScuff = (Math.abs(x - 62) < 9 || Math.abs(x - 102) < 9) && y > 100 && hash2(x, y) > 0.68 ? -0.24 : 0;
        return pick(rubberR, clamp(0.84 - (y - 96) * 0.015 + dirtDust + cleatScuff, 0, 1), x, y, 0.5);
      });
      poly(frontFace, (x, y) => pick(rubberR, clamp(0.45 - (y - 108) * 0.06, 0, 1), x, y, 0.45));
      // 固定ピン影ドット
      for (const [px0, py0] of [[46, 102], [118, 102]]) {
        px(px0, py0, clayR[1]);
        px(px0 + 1, py0, clayR[2]);
      }
    }, outClay, 2);
    moundStatic.set(buf);
  }
  bakeMound();

  // 手前へ力強くスピンする白球＋赤い縫い目（3D球面マッピング）
  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    const bob = Math.sin(ph) * 3;
    const bx = 82, by = 60 + Math.round(bob);
    const br = 28;

    buf.set(moundStatic);

    // 投手板の上に落ちるボールの影
    for (let y = 98; y <= 106; y++) {
      for (let x = 58; x <= 106; x++) {
        const q = Math.hypot((x - 82) / 22, (y - 102) / 3.8);
        if (q < 1.0 && bayer(x, y) < (1 - q) * 0.72) {
          buf[y * N + x] = rgb("#8f949e");
        }
      }
    }

    // 勢いあるスピン風切りアーク線（球の左右・上側）
    for (let i = 0; i < 16; i++) {
      const a0 = -2.6 + (t * 0.14 + i * 0.38) % 5.2;
      if (Math.sin(a0 + ph) > 0.25) {
        const r = br + 6 + (i % 3) * 3;
        const sx = Math.round(bx + Math.cos(a0) * r);
        const sy = Math.round(by + Math.sin(a0) * r * 0.85);
        if (sx > 10 && sx < N - 10 && sy > 10 && sy < 94) {
          buf[sy * N + sx] = i % 2 ? rgb("#dceaf7") : rgb("#ffffff");
        }
      }
    }

    // ボール本体（3D球体＋回転するS字カーブ赤縫い目）
    const rotX = -ph * 2; // 手前への強い縦バックスピン・トップスピン感
    const csR = Math.cos(rotX), snR = Math.sin(rotX);
    const tilt = 0.28;
    const csT = Math.cos(tilt), snT = Math.sin(tilt);

    part(() => {
      for (let y = by - br; y <= by + br; y++) {
        for (let x = bx - br; x <= bx + br; x++) {
          const u = (x - bx) / br;
          const v = (y - by) / br;
          const r2 = u * u + v * v;
          if (r2 > 1.0) continue;
          const z = Math.sqrt(1 - r2);
          // 回転座標系に変換
          const x1 = u * csT - v * snT;
          const y1 = u * snT + v * csT;
          const z1 = z;
          const yr = y1 * csR - z1 * snR;
          const zr = y1 * snR + z1 * csR;
          const xr = x1;

          // 野球ボールの正確なテニス/ベースボールS字縫い目方程式
          // 2つのローブ境界: |x| + |y| あるいは cos-like curve
          const seamCurve = Math.abs(Math.abs(xr) - (0.36 + 0.42 * yr * yr - 0.14 * zr * zr));
          // もう1本直交する球面大円的な近似（より球らしく自然に見せる）
          const phi = Math.atan2(yr, zr);
          const target = 0.44 * Math.sin(phi * 2.0);
          const dSeam = Math.abs(Math.abs(xr) - (0.52 + 0.36 * Math.cos(phi * 2.0)));
          const onSeam = dSeam < 0.085;
          const stitchStep = Math.sin(phi * 18.0);
          const isStitch = dSeam >= 0.03 && dSeam < 0.115 && stitchStep > 0.32;

          // 光源（左上前面）＋レザーの細かいシボ粒質感
          const pebble = (hash2(x, y) - 0.5) * 0.07;
          const diff = clamp(0.18 + 0.84 * Math.max(0, -0.45 * u - 0.52 * v + 0.72 * z) + pebble, 0, 1);

          if (onSeam && dSeam < 0.042) {
            px(x, y, pick(seamR, clamp(diff * 0.85, 0, 1), x, y, 0.35));
          } else if (isStitch) {
            px(x, y, pick(seamR, clamp(diff * 0.95 + 0.15, 0, 1), x, y, 0.35));
          } else {
            const grooveDark = seamCurve < 0.06 ? -0.05 : 0;
            px(x, y, pick(ballR, clamp(diff + grooveDark, 0, 1), x, y, 0.55));
          }
        }
      }
    }, outBall, 2);

    // 投手板の周囲で舞い上がる細かな赤土の粉
    for (let i = 0; i < 4; i++) {
      const age = (t + i * 6) % 24;
      if (age > 14) continue;
      const p = age / 14;
      const dx = (i % 2 === 0 ? -1 : 1) * (24 + i * 8 + p * 14);
      const dy = 104 - p * 10;
      if (bx + dx > 12 && bx + dx < 150) {
        buf[Math.round(dy) * N + Math.round(bx + dx)] = dustC;
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return baseball_pitching_rubber_hi;
},
function(){
const pressed_cork_tile_set_hi = (() => {
  // 粒模様が温かなコルク板二枚　12fps・24コマ
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function pick(ramp, l, x, y, d = 0.55) {
    const i = Math.floor(l * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const outC = rgb("#301c11");
  const corkTopR = R("#5e361c", "#7a4824", "#995c2e", "#ba743b", "#d4914f", "#e8b16d", "#f7cc8f");
  const corkSideLR = R("#402312", "#59331b", "#754626", "#915b32", "#ad7141");
  const corkSideRR = R("#2e180c", "#452614", "#5c341d", "#754527", "#8c5733");
  const seamHighlight = rgb("#fce0ab");

  function corkGrain(u, v, seed) {
    const gu = u * 0.24, gv = v * 0.24;
    const xi = Math.floor(gu), yi = Math.floor(gv);
    let minD = 99, cellVal = 0.5;
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = xi + ox + hash2(xi + ox + seed, yi + oy) * 0.78 + 0.11;
        const cy = yi + oy + hash2(xi + ox, yi + oy + seed * 3) * 0.78 + 0.11;
        const d = Math.hypot(gu - cx, gv - cy);
        if (d < minD) {
          minD = d;
          cellVal = hash2(xi + ox + seed * 5, yi + oy + seed * 7);
        }
      }
    }
    const edgeGap = minD > 0.56 ? -0.18 : 0.0;
    const micro = (hash2(Math.round(u), Math.round(v) + seed) - 0.5) * 0.12;
    return (cellVal - 0.5) * 0.52 + edgeGap + micro;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, c) {
    let lo = Infinity, hi = -Infinity;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = clamp(y, lo + 0.01, hi - 0.01);
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(x, y, typeof c === "function" ? c(x, y) : c);
        }
      }
    }
  }
  function part(draw, edge = outC, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    for (let y = Math.max(6, by0 - t); y <= Math.min(N - 7, by1 + t); y++) {
      for (let x = Math.max(6, bx0 - t); x <= Math.min(N - 7, bx1 + t); x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        for (let k = 1; k <= t; k++) {
          if (tmp[i - k] || tmp[i + k] || tmp[i - k * N] || tmp[i + k * N]) { buf[i] = edge; break; }
        }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function bakeTile(cx, cy, thick, seed) {
    const outArr = new Uint32Array(N * N);
    const hw = 56, hh = 29;
    const pTop = [cx, cy - hh];
    const pRight = [cx + hw, cy];
    const pBot = [cx, cy + hh];
    const pLeft = [cx - hw, cy];

    buf.fill(0);
    part(() => {
      poly([pLeft, pBot, [pBot[0], pBot[1] + thick], [pLeft[0], pLeft[1] + thick]], (x, y) => {
        const g = corkGrain(x, y * 1.4, seed + 13);
        return pick(corkSideLR, clamp(0.58 - (y - cy) * 0.012 + g, 0, 1), x, y, 0.5);
      });
      poly([pBot, pRight, [pRight[0], pRight[1] + thick], [pBot[0], pBot[1] + thick]], (x, y) => {
        const g = corkGrain(x, y * 1.4, seed + 29);
        return pick(corkSideRR, clamp(0.42 - (y - cy) * 0.012 + g, 0, 1), x, y, 0.5);
      });
      poly([pTop, pRight, pBot, pLeft], (x, y) => {
        const dx = (x - cx) / hw, dy = (y - cy) / hh;
        const g = corkGrain((dx + dy) * 52, (dy - dx) * 52, seed);
        return pick(corkTopR, clamp(0.66 - dx * 0.14 - dy * 0.16 + g, 0, 1), x, y, 0.5);
      });
      for (let i = 0; i <= 54; i++) {
        const u = i / 54;
        px(pLeft[0] + (pTop[0] - pLeft[0]) * u, pLeft[1] + (pTop[1] - pLeft[1]) * u + 1, seamHighlight);
        px(pLeft[0] + (pBot[0] - pLeft[0]) * u, pLeft[1] + (pBot[1] - pLeft[1]) * u, corkTopR[5]);
      }
      for (let j = 0; j < thick; j++) px(cx, cy + hh + j, corkSideLR[4]);
    }, outC, 2);
    outArr.set(buf);
    return outArr;
  }

  // 上下二枚のコルク板を初期化時に焼き込み（毎フレームの計算コストほぼゼロ）
  const tileBot = bakeTile(86, 102, 13, 17);
  const tileTop = bakeTile(78, 86, 13, 41);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % 24) + 24) % 24;
    const ph = (t / 24) * Math.PI * 2;
    const liftWave = (1 - Math.cos(ph)) * 0.5;
    const gap = Math.round(6 + liftWave * 19);
    const shStr = clamp(0.42 - liftWave * 0.22, 0.12, 0.44);

    // 1. 下のコルク板＋落ちるやわらか影
    buf.set(tileBot);
    for (let y = 74; y <= 130; y++) {
      const dy = (y - 102) / 29;
      const row = y * N;
      for (let x = 32; x <= 140; x++) {
        const c = buf[row + x];
        if (!c || c === outC) continue;
        const dx = (x - 86) / 56;
        if (Math.abs(dx) + Math.abs(dy) < 0.88) {
          const factor = 1 - shStr * (1 - (Math.abs(dx) + Math.abs(dy)) * 0.65);
          const r = Math.round((c & 255) * factor);
          const g = Math.round(((c >> 8) & 255) * factor);
          const b = Math.round(((c >> 16) & 255) * factor);
          buf[row + x] = (0xff000000 | r | (g << 8) | (b << 16)) >>> 0;
        }
      }
    }

    // 2. 浮き上がる上のコルク板を高速ブリット
    for (let y = 30; y <= 132; y++) {
      const dy = y - gap;
      if (dy < 8 || dy >= N - 8) continue;
      const sr = y * N, dr = dy * N;
      for (let x = 16; x <= 142; x++) {
        const c = tileTop[sr + x];
        if (c) buf[dr + x] = c;
      }
    }

    // 3. 浮いた頂点の弾力ハイライト粒
    if (liftWave > 0.65) {
      for (const [sx, sy] of [[18, 64], [144, 52]]) {
        buf[sy * N + sx] = rgb("#fff0c2");
        buf[(sy - 1) * N + sx] = rgb("#fff9e6");
        buf[(sy + 1) * N + sx] = rgb("#fff9e6");
        buf[sy * N + sx - 1] = rgb("#fff9e6");
        buf[sy * N + sx + 1] = rgb("#fff9e6");
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pressed_cork_tile_set_hi;
}
]);
