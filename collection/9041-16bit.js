window.pixelBatch("9041-16bit",[
function(){
const deco_potted_succulent_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const rgbCache = {};

  function col(hex) {
    if (rgbCache[hex] !== undefined) return rgbCache[hex];
    const v = parseInt(hex.slice(1), 16);
    return (rgbCache[hex] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const K = col("#251728");
  const G_OUT = col("#193833");
  const P_OUT = col("#4a1d19");

  const POT = ["#702e20", "#9c432b", "#c65d38", "#e37f4c", "#f4a56e"];
  const RIM_IN = ["#2e1c18", "#472b23", "#633e32"];
  const PEB = ["#5b4a42", "#826c60", "#b0998a"];
  const LEAF_DARK = ["#204a42", "#2d6a54", "#448f68", "#6cb87d"];
  const LEAF_MID = ["#2b624f", "#3f8d65", "#68ba78", "#9ce08f", "#d2f7ab"];
  const LEAF_TOP = ["#3c7f5b", "#64b36f", "#95dc86", "#caf4a3", "#f0ffd0"];
  const TIP = ["#d8627a", "#f294a4"];
  const DEW = col("#f4fff8");
  const SPARK = col("#fff6b8");
  const W = col("#ffffff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] - 7.5) / 16; }

  function put(target, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && c) target[y * S + x] = c;
  }

  function blitOutlined(edgeColor) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) {
          buf[i] = tmp[i];
        } else if (edgeColor && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) {
          if (!buf[i] || edgeColor === K) buf[i] = edgeColor;
          else buf[i] = edgeColor;
        }
      }
    }
    tmp.fill(0);
  }

  function drawPot() {
    tmp.fill(0);
    // Saucer base
    for (let y = 55; y <= 61; y++) {
      const ny = (y - 57.5) / 4.2;
      const rx = 20 - Math.max(0, y - 57) * 0.9;
      for (let x = Math.ceil(34 - rx); x <= Math.floor(34 + rx); x++) {
        const nx = (x - 34) / rx;
        const lit = 0.45 - 0.55 * nx - 0.25 * ny + dither(x, y) * 0.14;
        const idx = y === 55 ? 3 : Math.max(0, Math.min(3, Math.floor(lit * 4.2)));
        put(tmp, x, y, col(POT[idx]));
      }
    }
    blitOutlined(K);

    // Tapered body
    tmp.fill(0);
    for (let y = 40; y <= 57; y++) {
      const t = (y - 40) / 17;
      const rx = 18.5 - t * 4.2;
      for (let x = Math.ceil(34 - rx); x <= Math.floor(34 + rx); x++) {
        const nx = (x - 34) / rx;
        let shade = 0.56 - 0.52 * nx - t * 0.28 + dither(x, y) * 0.16;
        if (y === 41 || y === 42) shade -= 0.28; // rim cast shadow
        if (y === 56) shade -= 0.18;
        const idx = Math.max(0, Math.min(4, Math.floor(shade * 5)));
        put(tmp, x, y, col(POT[idx]));
      }
    }
    // subtle clay grain specks
    put(tmp, 24, 48, col(POT[4]));
    put(tmp, 26, 51, col(POT[1]));
    put(tmp, 43, 47, col(POT[0]));
    put(tmp, 39, 53, col(POT[0]));
    // soft painted geometric band
    for (let x = 19; x <= 49; x++) {
      const nx = (x - 34) / 17;
      const bandY = Math.round(49 + Math.cos(nx * 1.1) * 1.2);
      if (Math.abs(nx) < 0.88) {
        put(tmp, x, bandY, nx < 0.2 ? col("#f7dec0") : col("#cf9f7a"));
      }
    }
    blitOutlined(K);

    // Thick lip rim
    tmp.fill(0);
    for (let y = 32; y <= 41; y++) {
      const t = (y - 32) / 9;
      const rx = 21.8 - t * 1.4;
      for (let x = Math.ceil(34 - rx); x <= Math.floor(34 + rx); x++) {
        const nx = (x - 34) / rx;
        const dFront = Math.sin(Math.acos(Math.max(-1, Math.min(1, nx))));
        if (y < 36 && dFront * 4.5 + (y - 35) < 0) continue;
        let shade = 0.62 - 0.50 * nx - 0.22 * t + dither(x, y) * 0.14;
        if (y === 35 || y === 36) shade += 0.16;
        if (y === 41) shade -= 0.25;
        const idx = Math.max(0, Math.min(4, Math.floor(shade * 5)));
        put(tmp, x, y, col(POT[idx]));
      }
    }
    // Back rim curve + soil
    for (let y = 29; y <= 38; y++) {
      for (let x = 14; x <= 54; x++) {
        const u = (x - 34) / 20.5;
        const v = (y - 33.5) / 4.8;
        if (u * u + v * v <= 1) {
          if (u * u + ((y - 34.2) / 3.5) ** 2 <= 0.84) {
            const p = ((x * 7 + y * 13) % 11);
            const c = p === 0 ? col(PEB[1]) : p === 4 ? col(PEB[0]) : col(RIM_IN[(x + y) % 2]);
            put(tmp, x, y, c);
          } else {
            const rimL = 0.65 - 0.45 * u - 0.2 * v;
            put(tmp, x, y, col(POT[Math.max(0, Math.min(4, Math.floor(rimL * 5)))]));
          }
        }
      }
    }
    // Highlight dots on lip
    put(tmp, 19, 36, col("#ffd0a3"));
    put(tmp, 20, 36, col("#ffd0a3"));
    put(tmp, 21, 36, col("#ffe8cf"));
    put(tmp, 24, 37, col("#f4a56e"));
    // Front rim crisp inner accent
    for (let x = 16; x <= 52; x++) {
      const u = (x - 34) / 18;
      const y = Math.round(37.6 + (1 - u * u) * 2.1);
      put(tmp, x, y + 1, P_OUT);
    }
    blitOutlined(K);
  }

  function drawLeaf(cx, cy, angle, len, wid, ramp, edgeCol, blush) {
    tmp.fill(0);
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const maxR = Math.ceil(len + wid + 2);
    for (let dy = -maxR; dy <= maxR; dy++) {
      for (let dx = -maxR; dx <= maxR; dx++) {
        const px = dx * ca + dy * sa;
        const py = -dx * sa + dy * ca;
        if (px < -1 || px > len) continue;
        const u = Math.max(0, px / len);
        // plump teardrop rosette petal profile
        const halfW = wid * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.85) * (0.65 + 0.55 * (1 - Math.abs(u - 0.65)));
        if (Math.abs(py) > halfW) continue;
        const v = halfW > 0.1 ? py / halfW : 0;
        const bulge = Math.sqrt(Math.max(0, 1 - v * v));
        // top-left light vector
        const nx = (v * -sa) * 0.7 + (u - 0.4) * ca * 0.45;
        const ny = (v * ca) * 0.7 + (u - 0.4) * sa * 0.45;
        let light = 0.25 + 0.58 * bulge - 0.30 * nx - 0.36 * ny + 0.18 * u;
        light += dither(Math.round(cx + dx), Math.round(cy + dy)) * 0.08;
        if (blush && u > 0.82 && Math.abs(v) < 0.72) {
          put(tmp, cx + dx, cy + dy, u > 0.91 ? col(TIP[1]) : col(TIP[0]));
        } else {
          const ri = Math.max(0, Math.min(ramp.length - 1, Math.floor(light * ramp.length)));
          put(tmp, cx + dx, cy + dy, col(ramp[ri]));
        }
        // crisp upper dew/rim highlight
        if (u > 0.22 && u < 0.80 && Math.abs(v + 0.52) < 0.18 && bulge > 0.5) {
          if (ny < 0.3) put(tmp, cx + dx, cy + dy, col(ramp[ramp.length - 1]));
        }
      }
    }
    blitOutlined(edgeCol);
  }

  function sparkle(x, y, r) {
    if (r <= 0) return;
    put(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? SPARK : W;
      put(buf, x - k, y, c);
      put(buf, x + k, y, c);
      put(buf, x, y - k, c);
      put(buf, x, y + k, c);
    }
  }

  function drawScene(f) {
    buf.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const sway = Math.sin(t) * 0.055;
    const bob = Math.sin(t * 2) * 0.5;
    drawPot();

    // Outer back-row rosette leaves
    const back = [
      { a: -2.85, l: 19, w: 6.2, b: true },
      { a: -2.35, l: 18, w: 6.4, b: true },
      { a: -1.85, l: 17, w: 6.0, b: true },
      { a: -1.28, l: 17, w: 6.0, b: true },
      { a: -0.78, l: 18, w: 6.4, b: true },
      { a: -0.30, l: 19, w: 6.2, b: true }
    ];
    for (const lf of back) {
      drawLeaf(34, 30 + bob * 0.4, lf.a + sway * 0.7, lf.l, lf.w, LEAF_DARK, K, lf.b);
    }

    // Outer front hanging chunky leaves over rim
    drawLeaf(32, 31 + bob * 0.5, 2.75 + sway * 0.5, 16, 6.2, LEAF_DARK, K, true);
    drawLeaf(36, 31 + bob * 0.5, 0.40 + sway * 0.5, 16, 6.2, LEAF_DARK, K, true);

    // Mid ring plump leaves
    const mid = [
      { a: -2.62, l: 15, w: 5.8, b: true },
      { a: -2.02, l: 15, w: 5.6, b: true },
      { a: -1.56, l: 15, w: 5.7, b: true },
      { a: -1.08, l: 15, w: 5.6, b: true },
      { a: -0.50, l: 15, w: 5.8, b: true },
      { a: 2.38, l: 14, w: 5.9, b: true },
      { a: 1.92, l: 13, w: 5.6, b: true },
      { a: 1.24, l: 13, w: 5.6, b: true },
      { a: 0.75, l: 14, w: 5.9, b: true }
    ];
    for (const lf of mid) {
      drawLeaf(34, 28 + bob * 0.8, lf.a + sway, lf.l, lf.w, LEAF_MID, G_OUT, lf.b);
    }

    // Front center overlapping plump petal
    drawLeaf(34, 29 + bob * 0.8, 1.57 + sway * 0.8, 12.5, 5.5, LEAF_MID, G_OUT, true);

    // Inner crown tender bud leaves
    const inner = [
      { a: -2.25, l: 10.5, w: 4.5 },
      { a: -1.57, l: 10.0, w: 4.2 },
      { a: -0.88, l: 10.5, w: 4.5 },
      { a: 2.55, l: 9.5, w: 4.4 },
      { a: 1.95, l: 8.5, w: 4.0 },
      { a: 1.18, l: 8.5, w: 4.0 },
      { a: 0.58, l: 9.5, w: 4.4 }
    ];
    for (const lf of inner) {
      drawLeaf(34, 26 + bob, lf.a + sway * 1.2, lf.l, lf.w, LEAF_TOP, G_OUT, false);
    }

    // Plump heart core dot
    tmp.fill(0);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 7) {
          put(tmp, 34 + dx, 25 + bob + dy, dy < 0 ? col(LEAF_TOP[4]) : col(LEAF_TOP[2]));
        }
      }
    }
    blitOutlined(G_OUT);

    // Dew drops shimmering softly
    const dewPhase = f % 24;
    if (dewPhase < 18) {
      put(buf, 22, 23 + Math.round(bob), DEW);
      put(buf, 23, 23 + Math.round(bob), col(LEAF_TOP[4]));
    }
    if (dewPhase > 6) {
      put(buf, 45, 22 + Math.round(bob), DEW);
      put(buf, 44, 22 + Math.round(bob), col(LEAF_TOP[3]));
    }
    put(buf, 33, 23 + Math.round(bob), DEW);

    // Animated sparkles above succulent
    const s1 = (f + 4) % 48;
    if (s1 < 10) sparkle(20, 12, [0, 1, 2, 3, 3, 2, 2, 1, 1, 0][s1]);
    const s2 = (f + 28) % 48;
    if (s2 < 10) sparkle(50, 13, [0, 1, 2, 2, 3, 2, 1, 1, 0, 0][s2]);
    const s3 = (f + 16) % 48;
    if (s3 < 8) sparkle(36, 9, [0, 1, 2, 2, 1, 1, 0, 0][s3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return deco_potted_succulent_16bit;
},
function(){
const deco_glass_vase_rose_16bit = (() => {
  const N = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const id = ctx.createImageData(N, N);
  const px32 = new Uint32Array(id.data.buffer);
  const layer = new Uint32Array(N * N);
  const stage = new Uint32Array(N * N);
  const cache = {};

  function c32(h) {
    if (cache[h] !== undefined) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0);
  }

  const INK = c32("#201c33");
  const ROSE_INK = c32("#3d0c1e");
  const LEAF_INK = c32("#163329");
  const STEM = [c32("#1d4f38"), c32("#33804e"), c32("#5bb568"), c32("#9de089")];
  const RED = [c32("#590b24"), c32("#911231"), c32("#cb203c"), c32("#f04c56"), c32("#ff8d85"), c32("#ffd8d0")];
  const WATER = [c32("#35749e"), c32("#56a2c7"), c32("#8fd4eb"), c32("#d6f5ff")];
  const GLASS = [c32("#4d698c"), c32("#7ca2c4"), c32("#b4d8ed"), c32("#e1f5ff"), c32("#ffffff")];
  const W = c32("#ffffff");
  const YGL = c32("#fff3b8");

  function setp(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && v) arr[y * N + x] = v;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (stage[i]) layer[i] = stage[i];
        else if (edge && (stage[i - 1] || stage[i + 1] || stage[i - N] || stage[i + N])) layer[i] = edge;
      }
    }
    stage.fill(0);
  }

  function disc(arr, cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) setp(arr, x, y, fn(u, v, d, x, y));
      }
    }
  }

  function drawRoseLeaf(ax, ay, angle, len, wid) {
    stage.fill(0);
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -16; dx <= 16; dx++) {
        const p = dx * ca + dy * sa;
        const q = -dx * sa + dy * ca;
        if (p < 0 || p > len) continue;
        const u = p / len;
        const ser = 1 + 0.1 * Math.sin(u * Math.PI * 7);
        const hw = wid * Math.sin(Math.PI * Math.pow(u, 0.8)) * ser;
        if (Math.abs(q) > hw) continue;
        let idx = q < 0 ? 2 : 1;
        if (Math.abs(q) < 0.7 && u < 0.85) idx = 0; // central vein
        else if (q < -hw * 0.45 && u > 0.2 && u < 0.75) idx = 3;
        else if (u > 0.8) idx = Math.min(3, idx + 1);
        setp(stage, ax + dx, ay + dy, STEM[idx]);
      }
    }
    merge(LEAF_INK);
  }

  function drawRoseHead(cx, cy, sway) {
    stage.fill(0);
    // Sepals peeking underneath
    for (const ang of [2.5, 1.9, 1.2, 0.65]) {
      for (let k = 0; k <= 10; k++) {
        const r = k;
        const w = Math.max(0.5, (1 - k / 11) * 2.4);
        const sx = cx + Math.cos(ang) * r * 1.1;
        const sy = cy + 6 + Math.sin(ang) * r * 0.7;
        disc(stage, sx, sy, w, w * 0.8, () => (k < 4 ? STEM[1] : STEM[2]));
      }
    }
    merge(LEAF_INK);

    // Outer wide petals (layered back to front)
    const outer = [
      { ox: -7, oy: -2, rx: 6.5, ry: 7.5, sh: 0 },
      { ox: 7, oy: -2, rx: 6.5, ry: 7.5, sh: -1 },
      { ox: -5, oy: -6, rx: 6.5, ry: 6.0, sh: 1 },
      { ox: 5, oy: -6, rx: 6.5, ry: 6.0, sh: 0 },
      { ox: 0, oy: -7, rx: 6.0, ry: 5.5, sh: 1 }
    ];
    for (const p of outer) {
      stage.fill(0);
      disc(stage, cx + p.ox + sway * 0.15, cy + p.oy, p.rx, p.ry, (u, v, d) => {
        let lvl = 2.6 + p.sh * 0.6 - 0.8 * v - 0.55 * u - d * 0.7;
        if (d > 0.78 && v < 0.1) lvl += 1.4; // curled bright petal lip
        return RED[Math.max(0, Math.min(5, Math.floor(lvl)))];
      });
      merge(ROSE_INK);
    }

    // Mid cupped petals
    stage.fill(0);
    disc(stage, cx - 3.5 + sway * 0.25, cy + 2.5, 6.2, 5.5, (u, v, d) => {
      let lvl = 2.5 - 0.9 * v - 0.4 * u;
      if (v > 0.45 && d > 0.5) lvl -= 1.0;
      if (v < -0.5) lvl += 1.3;
      return RED[Math.max(0, Math.min(5, Math.floor(lvl)))];
    });
    merge(ROSE_INK);

    stage.fill(0);
    disc(stage, cx + 3.5 + sway * 0.25, cy + 2.5, 6.2, 5.5, (u, v, d) => {
      let lvl = 2.1 - 0.8 * v - 0.5 * u;
      if (v > 0.45 && d > 0.5) lvl -= 1.0;
      if (v < -0.5) lvl += 1.2;
      return RED[Math.max(0, Math.min(5, Math.floor(lvl)))];
    });
    merge(ROSE_INK);

    // Inner swirl core
    stage.fill(0);
    disc(stage, cx + sway * 0.3, cy - 1.5, 5.6, 4.6, (u, v) => {
      const ang = Math.atan2(v, u);
      const r = Math.hypot(u, v);
      const spiral = Math.sin(r * 9.5 + ang * 1.4);
      let lvl = 1.9 + spiral * 1.4 - v * 0.5 - u * 0.35;
      if (r < 0.28) lvl = 0.2;
      return RED[Math.max(0, Math.min(5, Math.floor(lvl)))];
    });
    // Crisp curl highlights
    setp(stage, cx - 4 + sway * 0.3, cy - 3, RED[5]);
    setp(stage, cx - 3 + sway * 0.3, cy - 4, RED[5]);
    setp(stage, cx + 1 + sway * 0.3, cy - 5, RED[4]);
    setp(stage, cx + 2 + sway * 0.3, cy - 4, RED[4]);
    setp(stage, cx - 1 + sway * 0.3, cy + 3, RED[4]);
    setp(stage, cx + sway * 0.3, cy + 3, RED[4]);
    merge(ROSE_INK);

    // Crisp outer crimson rim highlight
    setp(layer, cx - 9, cy - 5, RED[5]);
    setp(layer, cx - 9, cy - 4, RED[4]);
    setp(layer, cx - 4, cy - 11, RED[5]);
    setp(layer, cx - 3, cy - 11, RED[5]);
  }

  function vaseWidth(y) {
    // y from 29 (lip) to 61 (base)
    if (y <= 31) return 8.2 - (y - 29) * 1.2;
    if (y <= 39) return 5.8 - Math.sin(((y - 31) / 8) * Math.PI * 0.7) * 0.7;
    if (y <= 49) return 5.4 + Math.pow((y - 39) / 10, 1.45) * 9.1;
    if (y <= 57) return 14.5 - Math.pow((y - 49) / 8, 1.7) * 3.1;
    return Math.max(0, 11.4 - (y - 57) * 0.9);
  }

  function star(x, y, r) {
    if (r <= 0) return;
    setp(layer, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? YGL : W;
      setp(layer, x - k, y, c);
      setp(layer, x + k, y, c);
      setp(layer, x, y - k, c);
      setp(layer, x, y + k, c);
    }
  }

  function render(f) {
    layer.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const sway = Math.sin(t) * 2.0;

    // Back stem inside vase (refracted slight shift in water)
    stage.fill(0);
    for (let y = 17; y <= 57; y++) {
      const above = Math.max(0, (32 - y) / 15);
      const sx = y < 44 ? 34 + sway * above : 34 + (y - 44) * 0.24 + 1.0;
      const w = y < 44 ? 1.5 : 1.4;
      for (let ox = -1; ox <= 1; ox++) {
        if (Math.abs(ox) <= w) setp(stage, sx + ox, y, ox < 0 ? STEM[2] : STEM[1]);
      }
    }
    // Cute tiny thorn
    setp(stage, 32 + Math.round(sway * 0.4), 24, STEM[0]);
    setp(stage, 31 + Math.round(sway * 0.4), 23, STEM[1]);
    merge(LEAF_INK);

    // Side leaves waving smoothly
    drawRoseLeaf(33 + sway * 0.45, 25, -2.45 + Math.sin(t - 0.5) * 0.08, 13, 4.6);
    drawRoseLeaf(35 + sway * 0.45, 23, -0.58 + Math.sin(t - 0.4) * 0.08, 12, 4.4);

    // Vase back silhouette + water + refracted stem + glass shading
    stage.fill(0);
    for (let y = 29; y <= 60; y++) {
      const hw = vaseWidth(y);
      const rip = Math.round(Math.sin(t * 2 + (y === 44 ? 0 : 1)) * 0.4);
      for (let x = Math.ceil(34 - hw); x <= Math.floor(34 + hw); x++) {
        const u = (x - 34) / (hw || 1);
        const absU = Math.abs(u);
        const inWater = y >= 44 + Math.round(Math.sin(u * 4 + t * 2) * 0.6);
        let col;
        if (absU > 0.84) {
          col = u < 0 ? GLASS[2] : GLASS[0];
        } else if (y >= 58) {
          col = u < 0 ? GLASS[2] : GLASS[1];
        } else if (inWater) {
          // refracted stem visible inside aqua water
          const rx = 34 + (y - 44) * 0.25 + 1.2;
          if (Math.abs(x - rx) <= 1.2 && y <= 57) {
            col = x < rx ? c32("#2a6f6b") : c32("#1e5456");
          } else {
            const wlvl = (y > 54 ? 0 : 1) + (u < -0.2 ? 1 : 0) + (y === 44 + rip ? 1 : 0);
            col = WATER[Math.max(0, Math.min(3, wlvl))];
          }
        } else {
          // hollow glass neck/shoulder showing inner stem behind glass
          const sx = 34 + sway * Math.max(0, (32 - y) / 15) * 0.25;
          if (Math.abs(x - sx) <= 1.1 && y >= 31 && y < 44) {
            col = x < sx ? c32("#4d9174") : c32("#2f6859");
          } else {
            col = u < -0.25 ? GLASS[3] : u < 0.4 ? GLASS[2] : GLASS[1];
          }
        }
        setp(stage, x, y, col);
      }
    }
    // Water surface meniscus highlight ellipse
    for (let x = 23; x <= 45; x++) {
      const u = (x - 34) / 11;
      if (Math.abs(u) > 0.92) continue;
      const my = Math.round(44 + Math.sin(u * Math.PI * 1.5 + t * 2) * 0.65);
      setp(stage, x, my, (x + Math.floor(f / 4)) % 5 === 0 ? W : WATER[3]);
    }
    // Water shimmer dots
    const sh = (f >> 2) % 6;
    setp(stage, 26 + sh, 47, W);
    setp(stage, 37 - sh, 51, WATER[3]);
    setp(stage, 30 + ((sh + 2) % 5), 55, WATER[2]);

    // Crisp vertical specular reflection ribbons on glass belly & neck
    for (let y = 33; y <= 56; y++) {
      const hw = vaseWidth(y);
      const lx = Math.round(34 - hw * 0.62);
      if (y % 9 !== 5) {
        setp(stage, lx, y, W);
        if (y >= 46 && y <= 54) setp(stage, lx + 1, y, GLASS[4]);
      }
      const rx = Math.round(34 + hw * 0.68);
      if (y >= 47 && y <= 54) setp(stage, rx, y, GLASS[3]);
    }
    // Flared top glass lip rim
    for (let x = 26; x <= 42; x++) {
      const u = (x - 34) / 8;
      if (u * u <= 1) {
        setp(stage, x, 29, u < 0 ? W : GLASS[2]);
        setp(stage, x, 30, u < -0.2 ? GLASS[3] : GLASS[1]);
        setp(stage, x, 31, GLASS[0]);
      }
    }
    // Solid thick base glass band
    for (let x = 24; x <= 44; x++) {
      setp(stage, x, 58, GLASS[3]);
      setp(stage, x, 59, GLASS[1]);
      setp(stage, x, 60, GLASS[0]);
    }
    merge(INK);

    // Draw rose head on top with smooth sway
    drawRoseHead(34 + sway, 15, sway);

    // Subtle sparkles near rose and shimmering water
    const p1 = (f + 6) % 48;
    if (p1 < 10) star(48, 12, [0, 1, 2, 2, 3, 2, 1, 1, 0, 0][p1]);
    const p2 = (f + 30) % 48;
    if (p2 < 10) star(19, 46, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][p2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    px32.set(layer);
    ctx.putImageData(id, 0, 0);
    return cvs;
  };
})();
return deco_glass_vase_rose_16bit;
},
function(){
const deco_candle_jar_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const pal = {};

  function hex(h) {
    if (pal[h] !== undefined) return pal[h];
    const n = parseInt(h.slice(1), 16);
    return (pal[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0);
  }

  const K = hex("#261829");
  const WAX = [hex("#bfa080"), hex("#dec39e"), hex("#f2dfc0"), hex("#fcf0d9"), hex("#fffaf0")];
  const POOL = [hex("#f09b4a"), hex("#ffc466"), hex("#ffe699"), hex("#fff9d9")];
  const GLASS = [hex("#556684"), hex("#8aa0bd"), hex("#bfd1e6"), hex("#e6f0fa"), hex("#ffffff")];
  const G_WARM = [hex("#a37c68"), hex("#d9a980"), hex("#f7d49c")];
  const LBL = [hex("#c9b08e"), hex("#e8d6b8"), hex("#f7ebd4")];
  const SAGE = [hex("#4d7d5e"), hex("#7bb37d")];
  const FLAME = [hex("#cc3b14"), hex("#f2791b"), hex("#ffb829"), hex("#ffe85c"), hex("#fffde0")];
  const HALO = [hex("#ffce5c"), hex("#ffe999")];

  function put(arr, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && c) arr[y * S + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) main[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) main[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function jarHalfW(y) {
    if (y < 29) return 16.5;
    if (y < 33) return 16.5 + (y - 29) * 1.1;
    if (y < 52) return 20.9 + Math.sin(((y - 33) / 19) * Math.PI) * 1.2;
    return Math.max(0, 20.9 - Math.pow((y - 52) / 9, 1.8) * 5.0);
  }

  function scene(f) {
    main.fill(0);
    const t = (f / 36) * Math.PI * 2;
    const flick = Math.sin(t) * 0.6 + Math.sin(t * 3 + 0.8) * 0.4;
    const glow = 0.5 + 0.5 * Math.sin(t * 2 + 0.4);

    // Subtle crisp stippled warm aura halo behind glass (strictly opaque dots!)
    const haloR = 13 + glow * 3;
    const fcy = 18;
    for (let y = 5; y <= 32; y++) {
      for (let x = 18; x <= 50; x++) {
        const d = Math.hypot((x - 34) * 0.95, y - fcy);
        if (d > 6 && d < haloR) {
          const check = ((x + y) & 1) === 0;
          const ring = Math.abs(d - (haloR - 1.6)) < 1.1;
          const inner = d < 9.5 && check && ((x - y) % 3 === 0);
          if (inner) put(main, x, y, HALO[1]);
          else if (ring && ((x + y * 2) % 4 === 0)) put(main, x, y, HALO[0]);
        }
      }
    }

    // Floating warm twinkle motes beside halo
    const m1 = (f + 4) % 36;
    const m2 = (f + 22) % 36;
    if (m1 < 22) {
      const mx = 16 + Math.round(Math.sin(t) * 2);
      const my = 20 - Math.floor(m1 * 0.45);
      put(main, mx, my, m1 < 12 ? HALO[1] : HALO[0]);
      if (m1 > 5 && m1 < 14) { put(main, mx - 1, my, HALO[0]); put(main, mx + 1, my, HALO[0]); }
    }
    if (m2 < 20) {
      const mx = 52 + Math.round(Math.cos(t) * 2);
      const my = 21 - Math.floor(m2 * 0.45);
      put(main, mx, my, m2 < 10 ? HALO[1] : HALO[0]);
    }

    // Jar body + wax + glass base
    tmp.fill(0);
    for (let y = 26; y <= 60; y++) {
      const hw = jarHalfW(y);
      for (let x = Math.ceil(34 - hw); x <= Math.floor(34 + hw); x++) {
        const u = (x - 34) / hw;
        const absU = Math.abs(u);
        let c;
        if (y >= 55) {
          // thick clear glass bottom
          if (y === 55) c = absU < 0.7 ? GLASS[3] : GLASS[2];
          else if (y <= 57) c = u < 0 ? GLASS[2] : GLASS[1];
          else c = u < -0.3 ? GLASS[1] : GLASS[0];
        } else if (absU > 0.86) {
          // thick glass outer wall (tinted warm near wax top)
          const warm = y < 40 && glow > 0.35;
          if (u < 0) c = warm ? G_WARM[2] : GLASS[2];
          else c = warm ? G_WARM[0] : GLASS[0];
        } else if (y < 33) {
          // back glass rim above wax
          c = u < -0.2 ? G_WARM[2] : G_WARM[1];
        } else {
          // cream candle wax cylinder with top-down flame warmth
          const dy = (y - 33) / 22;
          let lv = 3.2 - dy * 1.4 - u * 1.2 + glow * (1 - dy) * 0.6;
          if (y < 38 && absU < 0.55) lv += 0.8;
          if ((x + y) % 7 === 0 && dy > 0.4) lv -= 0.4;
          c = WAX[Math.max(0, Math.min(4, Math.floor(lv)))];
        }
        put(tmp, x, y, c);
      }
    }

    // Recessed warm melted wax ellipse on top of candle
    for (let y = 26; y <= 35; y++) {
      for (let x = 18; x <= 50; x++) {
        const u = (x - 34) / 15.5;
        const v = (y - 30.5) / 4.2;
        const d = u * u + v * v;
        if (d <= 1) {
          if (d < 0.55) {
            const p = (1 - d / 0.55) * 3.1 + glow * 0.8;
            put(tmp, x, y, POOL[Math.max(0, Math.min(3, Math.floor(p)))]);
          } else {
            put(tmp, x, y, u < 0 ? WAX[4] : WAX[3]);
          }
        }
      }
    }

    // Cute front botanical paper label
    for (let y = 41; y <= 52; y++) {
      for (let x = 22; x <= 46; x++) {
        const u = (x - 34) / 12;
        const arch = Math.round(Math.cos(u * 1.3) * 1.0);
        const ly = y + arch;
        if (ly < 42 || ly > 52) continue;
        if (ly === 42 || ly === 52 || x === 22 || x === 46) {
          put(tmp, x, ly, LBL[0]);
        } else {
          put(tmp, x, ly, u < 0.2 ? LBL[2] : LBL[1]);
        }
      }
    }
    // Tiny sage leaf motif on label
    for (const [lx, ly, c] of [
      [34, 46, SAGE[0]], [34, 47, SAGE[0]], [34, 48, SAGE[0]], [34, 49, SAGE[0]],
      [33, 46, SAGE[1]], [32, 46, SAGE[1]], [33, 45, SAGE[1]],
      [35, 47, SAGE[1]], [36, 47, SAGE[1]], [35, 46, SAGE[0]],
      [33, 48, SAGE[1]], [32, 48, SAGE[0]],
      [26, 47, LBL[0]], [27, 47, LBL[0]], [41, 47, LBL[0]], [42, 47, LBL[0]]
    ]) put(tmp, lx, ly, c);

    // Rolled thick glass upper lip rim
    for (let x = 16; x <= 52; x++) {
      const u = (x - 34) / 18;
      if (Math.abs(u) <= 1) {
        const frontY = Math.round(28.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 4.8);
        const backY = Math.round(28.5 - Math.sqrt(Math.max(0, 1 - u * u)) * 4.0);
        put(tmp, x, backY, u < 0 ? GLASS[3] : GLASS[1]);
        put(tmp, x, frontY, u < 0.1 ? GLASS[4] : GLASS[2]);
        put(tmp, x, frontY + 1, u < 0 ? GLASS[3] : GLASS[1]);
      }
    }

    // Curved vertical glass shine ribbons
    for (let y = 34; y <= 54; y++) {
      const hw = jarHalfW(y);
      const sx = Math.round(34 - hw * 0.72);
      if (y !== 45 && y !== 46) {
        put(tmp, sx, y, GLASS[4]);
        if (y < 41 || y > 51) put(tmp, sx + 1, y, GLASS[3]);
      }
      const rx = Math.round(34 + hw * 0.76);
      if (y >= 38 && y <= 50) put(tmp, rx, y, GLASS[3]);
    }
    flush(K);

    // Braided dark wick
    put(main, 34, 29, K);
    put(main, 34, 28, K);
    put(main, 34, 27, hex("#4a2d1f"));

    // Animated golden teardrop flame
    const fH = 14 + Math.round(Math.sin(t * 2) * 1.3);
    const baseY = 27;
    for (let j = 0; j < fH; j++) {
      const v = j / fH; // 0 = base, 1 = tip
      const bend = flick * 2.2 * v * v;
      const halfW = 4.5 * Math.pow(Math.sin(Math.PI * Math.pow(v, 0.55)), 0.85) * (1 - 0.15 * v);
      const cx = 34 + bend;
      const y = baseY - j;
      for (let x = Math.floor(cx - halfW - 1); x <= Math.ceil(cx + halfW + 1); x++) {
        const d = Math.abs(x - cx) / (halfW || 1);
        if (d > 1) continue;
        let fi;
        if (v < 0.18 && d < 0.5) fi = 0;
        else if (d < 0.42 && v < 0.62 && v > 0.14) fi = 4;
        else if (d < 0.65 && v < 0.78) fi = 3;
        else if (d < 0.85) fi = 2;
        else fi = 1;
        put(main, x, y, FLAME[fi]);
      }
    }
    // Warm crisp highlight tick right at tip of flame
    put(main, Math.round(34 + flick * 2.2), baseY - fH, FLAME[1]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return deco_candle_jar_16bit;
},
function(){
const mat_wood_log_bundle_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cache = {};

  function c(h) {
    if (cache[h] !== undefined) return cache[h];
    const n = parseInt(h.slice(1), 16);
    return (cache[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0);
  }

  const K = c("#261614");
  const BARK = [c("#3d2218"), c("#5e3622"), c("#824d2c"), c("#a6683b"), c("#c98954")];
  const WOOD = [c("#8c552b"), c("#b8793e"), c("#d9a25e"), c("#f0ca86"), c("#fff0c4")];
  const RING = c("#804b24");
  const ROPE = [c("#664420"), c("#946830"), c("#c4944d"), c("#e8c378"), c("#fff0b5")];
  const W = c("#ffffff");
  const YL = c("#ffe885");

  function dot(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && v) arr[y * S + x] = v;
  }

  function merge(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function drawLog(fx, fy, dx, dy, r, glintPos, stub) {
    tmp.fill(0);
    // Cylindrical bark body sweeping from back (fx+dx, fy+dy) to front (fx, fy)
    const steps = 28;
    for (let s = steps; s >= 0; s--) {
      const t = s / steps;
      const cx = fx + dx * t;
      const cy = fy + dy * t;
      for (let oy = -r - 1; oy <= r + 1; oy++) {
        for (let ox = -r - 1; ox <= r + 1; ox++) {
          const d2 = (ox * ox) / (r * r) + (oy * oy) / (r * r * 1.06);
          if (d2 > 1) continue;
          const nx = ox / r;
          const ny = oy / r;
          const groove = Math.sin(Math.atan2(ny, nx) * 7 + t * 2.2) > 0.65 ? -0.8 : 0;
          const notch = ((Math.round(cx) + Math.round(cy * 2)) % 9 === 0 && ny > -0.3) ? -0.4 : 0;
          const lv = 2.6 - nx * 1.2 - ny * 1.6 + groove + notch - t * 0.55;
          dot(tmp, cx + ox, cy + oy, BARK[Math.max(0, Math.min(4, Math.floor(lv)))]);
        }
      }
    }

    // Little bark knot stub for charm
    if (stub) {
      const sx = fx + dx * 0.58;
      const sy = fy + dy * 0.58 - r;
      for (let k = 0; k < 5; k++) {
        dot(tmp, sx - 2, sy - k, BARK[3]);
        dot(tmp, sx - 1, sy - k, BARK[2]);
        dot(tmp, sx, sy - k, BARK[1]);
        dot(tmp, sx + 1, sy - k, BARK[0]);
      }
      dot(tmp, sx - 1, sy - 4, WOOD[2]);
      dot(tmp, sx, sy - 4, WOOD[3]);
    }

    // Dark outline around front cut face for clean 3D edge separation
    for (let oy = -r - 1; oy <= r + 1; oy++) {
      for (let ox = -r - 1; ox <= r + 1; ox++) {
        const d = Math.hypot(ox / r, oy / (r * 1.04));
        if (d <= 1.06 && d > 0.92) dot(tmp, fx + ox, fy + oy, BARK[0]);
      }
    }

    // Cut end heartwood face with concentric rings + sweeping highlight
    for (let oy = -r; oy <= r; oy++) {
      for (let ox = -r; ox <= r; ox++) {
        const d = Math.hypot(ox / (r - 0.6), oy / ((r - 0.6) * 1.04));
        if (d > 1) continue;
        let idx = d < 0.25 ? 2 : d < 0.62 ? 3 : 2;
        if (ox + oy < -2) idx = Math.min(4, idx + 1);
        if (oy > r * 0.45) idx = Math.max(0, idx - 1);
        let col = WOOD[idx];
        // Crisp tree growth rings
        if (Math.abs(d - 0.42) < 0.08 || Math.abs(d - 0.72) < 0.07) col = RING;
        if (d < 0.14) col = RING;
        // Radial tiny split crack
        if (ox > 1 && Math.abs(oy - ox * 0.45) < 0.5 && d > 0.15 && d < 0.76) col = BARK[0];
        // Travelling bright gleam
        const gp = ox + oy * 0.7;
        if (Math.abs(gp - glintPos) < 1.8) col = WOOD[4];
        if (Math.abs(gp - glintPos) < 0.7) col = W;
        dot(tmp, fx + ox, fy + oy, col);
      }
    }
    merge(K);
  }

  function drawRopeWrap(cx, cy, tilt, sway) {
    tmp.fill(0);
    // Double loop of thick twisted hemp twine hugging the 3-log bundle
    for (const shift of [-2.8, 1.8]) {
      for (let i = -32; i <= 32; i++) {
        const a = (i / 32) * Math.PI;
        const rx = 18.2;
        const ry = 18.0;
        const lx = Math.sin(a) * rx * 0.52;
        const ly = Math.cos(a) * ry;
        // front half only wraps over the logs
        if (Math.sin(a) < -0.5) continue;
        const bx = cx + shift + lx * Math.cos(tilt) - ly * Math.sin(tilt);
        const by = cy + lx * Math.sin(tilt) + ly * Math.cos(tilt);
        const twist = (Math.floor(i * 0.65) & 1);
        for (let w = -1; w <= 1; w++) {
          const ci = w === -1 ? (twist ? 3 : 2) : w === 0 ? (twist ? 2 : 1) : 0;
          dot(tmp, bx + w, by, ROPE[ci]);
          dot(tmp, bx + w, by + 1, ROPE[Math.max(0, ci - 1)]);
        }
      }
    }

    // Center knot on upper-front side
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (dx * dx + dy * dy <= 10) {
          const shade = dx + dy < -1 ? 3 : dx + dy < 2 ? 2 : 1;
          dot(tmp, cx - 2 + dx, cy - 17 + dy, ROPE[shade]);
        }
      }
    }
    dot(tmp, cx - 3, cy - 18, ROPE[4]);

    // Animated loose twine tails swaying in breeze
    for (let k = 0; k < 10; k++) {
      const f = k / 10;
      const sx1 = cx - 4 - k * 0.8 + sway * f * 1.6;
      const sy1 = cy - 16 - k * 0.35 + Math.sin(f * 3) * 1.5;
      dot(tmp, sx1, sy1, k < 7 ? ROPE[3] : ROPE[2]);
      dot(tmp, sx1, sy1 + 1, ROPE[1]);

      const sx2 = cx + 1 + k * 0.85 + sway * f * 1.2;
      const sy2 = cy - 15 - k * 0.15 + Math.cos(f * 2.5) * 1.4;
      dot(tmp, sx2, sy2, k < 6 ? ROPE[2] : ROPE[1]);
      dot(tmp, sx2, sy2 + 1, ROPE[0]);
    }
    merge(K);
  }

  function star(x, y, r) {
    if (r <= 0) return;
    dot(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? YL : W;
      dot(buf, x - k, y, col);
      dot(buf, x + k, y, col);
      dot(buf, x, y - k, col);
      dot(buf, x, y + k, col);
    }
  }

  function render(f) {
    buf.fill(0);
    const t = (f / 36) * Math.PI * 2;
    const sway = Math.sin(t) * 1.8;
    const gp = (f % 36) * 1.5 - 24;

    // Back-bottom log
    drawLog(22, 47, 25, -12, 9.5, gp + 10, false);
    // Front-bottom log
    drawLog(34, 51, 22, -11, 9.5, gp, false);
    // Top cradled log with cute bark stub
    drawLog(26, 33, 24, -12, 9.5, gp - 10, true);

    // Hemp twine wrap + swaying bow knot
    drawRopeWrap(39, 36, 0.25, sway);

    // Sparkle gleam on freshly cut wood
    const s1 = (f + 4) % 36;
    if (s1 < 9) star(21, 29, [0, 1, 2, 3, 2, 2, 1, 1, 0][s1]);
    const s2 = (f + 20) % 36;
    if (s2 < 8) star(41, 47, [0, 1, 2, 2, 1, 1, 0, 0][s2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_wood_log_bundle_16bit;
},
function(){
const mat_stone_brick_stack_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cmap = {};

  function col(h) {
    if (cmap[h] !== undefined) return cmap[h];
    const v = parseInt(h.slice(1), 16);
    return (cmap[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const K = col("#211f30");
  const TOP = [col("#9aa6bd"), col("#b8c4d9"), col("#d6e0f0"), col("#eef4ff")];
  const FRONT = [col("#5a637a"), col("#737f99"), col("#8f9cb5"), col("#aab8cf")];
  const SIDE = [col("#32374a"), col("#444b63"), col("#57607a")];
  const MOSS = [col("#386644"), col("#589658"), col("#8bc96b")];
  const W = col("#ffffff");
  const CY = col("#d9f2ff");

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && v) arr[y * S + x] = v;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function fillQuad(pts, fn) {
    let minY = 99, maxY = 0;
    for (const q of pts) { minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      const sy = y + 0.01;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > sy) !== (b[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(tmp, x, y, fn(x, y));
        }
      }
    }
  }

  function hash(x, y, seed) {
    return ((x * 37 + y * 91 + seed * 17) & 31);
  }

  function drawBrick(x, y, w, h, d, seed, sweepPos, mossCorner) {
    tmp.fill(0);
    // 3D oblique-isometric cut ashlar block
    const dx = Math.round(d * 0.72);
    const dy = Math.round(d * 0.52);

    const pTop = [[x, y], [x + dx, y - dy], [x + w + dx, y - dy], [x + w, y]];
    const pFront = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
    const pSide = [[x + w, y], [x + w + dx, y - dy], [x + w + dx, y + h - dy], [x + w, y + h]];

    fillQuad(pTop, (px0, py0) => {
      const u = (px0 - x) / (w + dx);
      const v = (y - py0) / (dy || 1);
      const sp = hash(px0, py0, seed);
      let idx = 2 - (u > 0.65 ? 1 : 0) + (sp === 3 ? 1 : 0) - (sp === 9 ? 1 : 0);
      if (v < 0.22 || px0 === x + 1) idx = Math.max(idx, 3);
      return TOP[Math.max(0, Math.min(3, idx))];
    });

    fillQuad(pFront, (px0, py0) => {
      const sp = hash(px0, py0, seed + 5);
      let idx = py0 < y + 2 ? 3 : py0 > y + h - 3 ? 0 : 2 - (px0 > x + w - 4 ? 1 : 0);
      if (sp === 4) idx = Math.max(0, idx - 1);
      if (sp === 15) idx = Math.min(3, idx + 1);
      // Chamfer inner left edge highlight
      if (px0 === x + 1 && py0 > y + 1 && py0 < y + h - 2) idx = 3;
      // Right edge bevel shade
      if (px0 === x + w - 1) idx = Math.max(0, idx - 1);
      return FRONT[Math.max(0, Math.min(3, idx))];
    });

    fillQuad(pSide, (px0, py0) => {
      const sp = hash(px0, py0, seed + 11);
      let idx = py0 < y + 2 ? 2 : py0 > y + h - 3 ? 0 : 1;
      if (sp === 7) idx = 0;
      if (sp === 21) idx = 2;
      return SIDE[idx];
    });

    // Chiseled front crack detail
    if (seed === 1) {
      px(tmp, x + 5, y + 4, SIDE[0]);
      px(tmp, x + 6, y + 5, SIDE[0]);
      px(tmp, x + 7, y + 5, SIDE[0]);
      px(tmp, x + 7, y + 6, SIDE[0]);
      px(tmp, x + 5, y + 5, FRONT[3]);
    } else if (seed === 2) {
      px(tmp, x + w - 6, y + 8, SIDE[0]);
      px(tmp, x + w - 5, y + 9, SIDE[0]);
      px(tmp, x + w - 4, y + 10, SIDE[0]);
    } else {
      px(tmp, x + 14, y + 1, SIDE[0]);
      px(tmp, x + 14, y + 2, SIDE[0]);
      px(tmp, x + 13, y + 3, SIDE[0]);
      px(tmp, x + 15, y + 2, TOP[3]);
    }

    // Crisp bright edge ridge along front-top corner
    for (let i = 1; i < w; i++) {
      const ridge = Math.abs((x + i) - sweepPos) < 4.5 ? W : TOP[3];
      px(tmp, x + i, y, ridge);
      if (Math.abs((x + i) - sweepPos) < 2.2) px(tmp, x + i, y + 1, CY);
    }
    // Diagonal bevel ridge gleam
    for (let k = 0; k < dy; k++) {
      const bx = x + Math.round((k / dy) * dx);
      const by = y - k;
      px(tmp, bx, by, Math.abs(bx - sweepPos) < 5 ? W : TOP[2]);
    }
    // Vertical edge highlight separating front and side
    for (let j = 1; j < h; j++) {
      px(tmp, x + w, y + j, j < 4 ? TOP[2] : FRONT[0]);
    }

    // Tiny moss tuft tucked at corner for tactile RPG warmth
    if (mossCorner) {
      for (const [mx, my, ci] of [
        [x + 1, y + h - 3, 2], [x + 2, y + h - 3, 2], [x + 3, y + h - 2, 1],
        [x + 1, y + h - 2, 1], [x + 2, y + h - 2, 1], [x + 4, y + h - 1, 0],
        [x + 1, y + h - 1, 0], [x + 2, y + h - 1, 0], [x + 3, y + h - 1, 0]
      ]) px(tmp, mx, my, MOSS[ci]);
    }
    flush(K);
  }

  function star(x, y, r) {
    if (r <= 0) return;
    px(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? CY : W;
      px(buf, x - k, y, c);
      px(buf, x + k, y, c);
      px(buf, x, y - k, c);
      px(buf, x, y + k, c);
    }
  }

  function render(f) {
    buf.fill(0);
    const sweep = (f % 48) * 1.9 - 14;

    // Two heavy base blocks
    drawBrick(7, 42, 22, 15, 13, 1, sweep + 4, true);
    drawBrick(31, 42, 22, 15, 13, 2, sweep - 12, false);

    // Subtle cast shadow under top brick on lower bricks
    for (let x = 18; x <= 46; x++) {
      if (buf[41 * S + x] && x !== 29 && x !== 30) buf[41 * S + x] = SIDE[0];
      if (buf[42 * S + x] && x !== 29 && x !== 30 && x !== 31) buf[42 * S + x] = SIDE[1];
    }

    // Top block centered neatly in pyramid
    drawBrick(19, 25, 22, 15, 13, 3, sweep - 4, false);

    // Crisp travelling highlight sparkles on stone corners
    const s1 = (f + 4) % 48;
    if (s1 < 10) star(19, 25, [0, 1, 2, 3, 3, 2, 2, 1, 1, 0][s1]);
    const s2 = (f + 26) % 48;
    if (s2 < 10) star(41, 25, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s2]);
    const s3 = (f + 36) % 48;
    if (s3 < 9) star(10, 42, [0, 1, 2, 2, 1, 1, 0, 0, 0][s3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_stone_brick_stack_16bit;
},
function(){
const mat_iron_ingot_bar_16bit = (() => {
  const N = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const work = new Uint32Array(N * N);
  const pal = {};

  function k(h) {
    if (pal[h] !== undefined) return pal[h];
    const v = parseInt(h.slice(1), 16);
    return (pal[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const INK = k("#1f1e30");
  const TOP = [k("#727e99"), k("#93a1bc"), k("#b6c5de"), k("#dbe6f7"), k("#ffffff")];
  const FRONT = [k("#3d455c"), k("#55607a"), k("#717e9b"), k("#94a3bf"), k("#c6d4e8")];
  const END = [k("#262b3d"), k("#384057"), k("#4e5975"), k("#6a7794")];
  const W = k("#ffffff");
  const ICE = k("#d9eeff");

  function set(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && v) arr[y * N + x] = v;
  }

  function applyOutline(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (work[i]) main[i] = work[i];
        else if (work[i - 1] || work[i + 1] || work[i - N] || work[i + N]) main[i] = edge;
      }
    }
    work.fill(0);
  }

  function polyFill(pts, shadeFn) {
    let lo = 99, hi = 0;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const xs = [];
      const sy = y + 0.02;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] > sy) !== (b[1] > sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          set(work, x, y, shadeFn(x, y));
        }
      }
    }
  }

  function line(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      set(work, x, y, fn(x, y, i / n));
    }
  }

  function star(x, y, r) {
    if (r <= 0) return;
    set(main, x, y, W);
    for (let d = 1; d <= r; d++) {
      const c = d === r ? ICE : W;
      set(main, x - d, y, c);
      set(main, x + d, y, c);
      set(main, x, y - d, c);
      set(main, x, y + d, c);
    }
  }

  function render(f) {
    main.fill(0);
    work.fill(0);
    // Smooth sheen sweeps diagonally left-to-right across the entire iron ingot
    const sweep = (f % 36) * 2.5 - 12;

    // 3/4 tilted chunky trapezoidal cast iron bar vertices
    // Bottom base corners (flared wider)
    const bBL = [8, 43];
    const bBM = [26, 56];
    const bBR = [61, 34];
    const bBT = [44, 23]; // hidden back corner
    // Top beveled plateau corners (inset inward for trapezoid slopes)
    const tTL = [16, 30];
    const tTM = [29, 39];
    const tTR = [54, 23];
    const tTB = [42, 16];

    // Left long sloped front face
    polyFill([tTL, tTM, bBM, bBL], (x, y) => {
      const band = (x + y * 0.5) - sweep;
      if (Math.abs(band) < 2.2) return W;
      if (Math.abs(band) < 5.0) return FRONT[4];
      const v = (y - 30) / 26;
      const idx = 3 - Math.floor(v * 2.2) - (((x * 5 + y * 7) % 19 === 0) ? 1 : 0);
      return FRONT[Math.max(0, Math.min(3, idx))];
    });

    // Right end sloped shadow face
    polyFill([tTM, tTR, bBR, bBM], (x, y) => {
      const band = (x + y * 0.5) - sweep;
      if (Math.abs(band) < 2.0) return FRONT[4];
      if (Math.abs(band) < 4.5) return END[3];
      const u = (x - 26) / 35;
      const v = (y - 23) / 33;
      const idx = Math.max(0, Math.min(2, Math.floor(2.4 - v * 1.4 - u * 0.7)));
      return END[idx];
    });

    // Top flat trapezoid face with cool mirror sheen
    polyFill([tTB, tTR, tTM, tTL], (x, y) => {
      const band = (x + y * 0.5) - sweep;
      if (Math.abs(band) < 2.8) return W;
      if (Math.abs(band) < 6.0) return TOP[3];
      const u = (x - 16) / 38;
      const v = (y - 16) / 23;
      const idx = 2.8 - u * 1.1 - v * 0.7 + (((x + y) % 13 === 0) ? 0.35 : 0);
      return TOP[Math.max(0, Math.min(3, Math.floor(idx)))];
    });

    // Recessed foundry stamp rectangle on top face
    const sA = [27, 29], sB = [41, 20], sC = [46, 24], sD = [32, 33];
    polyFill([sA, sB, sC, sD], (x, y) => {
      const band = (x + y * 0.5) - sweep;
      if (Math.abs(band) < 2.5) return TOP[4];
      return FRONT[1];
    });
    line(sA[0], sA[1], sB[0], sB[1], () => END[0]);
    line(sA[0], sA[1], sD[0], sD[1], () => END[0]);
    line(sB[0], sB[1], sC[0], sC[1], () => TOP[3]);
    line(sD[0], sD[1], sC[0], sC[1], () => TOP[2]);
    // Tiny stamped anvil/cross mark inside cavity
    set(work, 36, 26, TOP[2]); set(work, 37, 26, TOP[2]); set(work, 35, 27, TOP[2]);
    set(work, 38, 25, TOP[2]); set(work, 37, 27, TOP[1]); set(work, 35, 25, TOP[1]);

    // Tiny battle/cast dings along edge
    set(work, 18, 41, END[0]); set(work, 19, 41, FRONT[4]);
    set(work, 49, 39, END[0]);

    // Crisp bright top bevel ridges
    line(tTB[0], tTB[1], tTL[0], tTL[1], () => W);
    line(tTL[0], tTL[1], tTM[0], tTM[1], (x) => Math.abs(x - sweep + 14) < 5 ? W : TOP[3]);
    line(tTB[0], tTB[1], tTR[0], tTR[1], (x) => Math.abs(x - sweep + 14) < 5 ? W : TOP[2]);
    line(tTM[0], tTM[1], tTR[0], tTR[1], (x) => Math.abs(x - sweep + 14) < 5 ? W : TOP[1]);
    line(tTM[0], tTM[1], bBM[0], bBM[1], () => FRONT[3]);
    // Dark lower bevel separation lines
    line(bBL[0], bBL[1], bBM[0], bBM[1], () => END[0]);
    line(bBM[0], bBM[1], bBR[0], bBR[1], () => END[0]);
    // Corner seam
    set(work, tTM[0], tTM[1], W);
    set(work, bBT[0] - 100, bBT[1], 0); // unused guard

    applyOutline(INK);

    // Subtle ground highlight sparkle stars
    const p1 = (f + 2) % 36;
    if (p1 < 9) star(16, 30, [0, 1, 2, 3, 2, 2, 1, 1, 0][p1]);
    const p2 = (f + 18) % 36;
    if (p2 < 9) star(54, 23, [0, 1, 2, 3, 2, 2, 1, 1, 0][p2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    render(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_iron_ingot_bar_16bit;
},
function(){
const mat_copper_ingot_bar_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const lut = {};

  function col(h) {
    if (lut[h] !== undefined) return lut[h];
    const v = parseInt(h.slice(1), 16);
    return (lut[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const K = col("#2b1414");
  const TOP = [col("#bd592c"), col("#e07c43"), col("#f5a86a"), col("#ffd8a3"), col("#fff6d9")];
  const FRONT = [col("#7a2d1b"), col("#a84323"), col("#cf6234"), col("#ed8e53"), col("#ffc98c")];
  const END = [col("#4a1a18"), col("#6e291e"), col("#963d24"), col("#bd592c")];
  const PATINA = [col("#3b7366"), col("#62ad94")];
  const W = col("#fffcf2");
  const GL = col("#ffe89c");

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && v) arr[y * S + x] = v;
  }

  function flush(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function fillPoly(pts, fn) {
    let lo = 99, hi = 0;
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
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) px(tmp, x, y, fn(x, y));
      }
    }
  }

  function seg(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      px(tmp, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, fn(i / n));
    }
  }

  function glint(x, y, r) {
    if (r <= 0) return;
    px(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GL : W;
      px(buf, x - k, y, c);
      px(buf, x + k, y, c);
      px(buf, x, y - k, c);
      px(buf, x, y + k, c);
    }
  }

  function render(f) {
    buf.fill(0);
    tmp.fill(0);
    // Warm copper sheen glides opposite direction from iron bar
    const sweep = 78 - (f % 36) * 2.5;

    // Angled opposite perspective (sloping down-right) + twin stacked mini cast nub or wide ingot
    const bBL = [8, 34];
    const bBM = [43, 56];
    const bBR = [60, 44];
    const tTL = [16, 22];
    const tTM = [40, 39];
    const tTR = [52, 29];
    const tTB = [28, 16];

    // Broad warm left-front copper slope
    fillPoly([tTL, tTM, bBM, bBL], (x, y) => {
      const band = (x - y * 0.5) - sweep + 24;
      if (Math.abs(band) < 2.4) return W;
      if (Math.abs(band) < 5.5) return FRONT[4];
      const u = (x - 8) / 35;
      const v = (y - 22) / 34;
      let idx = 3.2 - v * 2.0 - u * 0.6;
      if (((x * 3 + y * 11) % 23) === 0) idx -= 0.4;
      return FRONT[Math.max(0, Math.min(3, Math.floor(idx)))];
    });

    // Darker shaded right end slope
    fillPoly([tTM, tTR, bBR, bBM], (x, y) => {
      const band = (x - y * 0.5) - sweep + 24;
      if (Math.abs(band) < 2.0) return FRONT[3];
      const v = (y - 29) / 27;
      return END[Math.max(0, Math.min(2, Math.floor(2.3 - v * 1.6)))];
    });

    // Luminous top copper plateau
    fillPoly([tTB, tTR, tTM, tTL], (x, y) => {
      const band = (x - y * 0.5) - sweep + 24;
      if (Math.abs(band) < 3.0) return W;
      if (Math.abs(band) < 6.8) return TOP[4];
      const u = (x - 16) / 36;
      const v = (y - 16) / 23;
      const idx = 3.1 - u * 1.2 - v * 0.8;
      return TOP[Math.max(0, Math.min(3, Math.floor(idx)))];
    });

    // Dual embossed foundry ridges (signature copper bar silhouette)
    for (const shift of [0, 7]) {
      const ax = 24 + shift, ay = 24 + Math.round(shift * 0.55);
      seg(ax, ay, ax + 10, ay - 6, () => END[0]);
      seg(ax, ay + 1, ax + 10, ay - 5, () => TOP[4]);
    }

    // Tiny subtle turquoise copper patina oxidation fleck near lower foot
    px(tmp, 12, 35, PATINA[0]); px(tmp, 13, 36, PATINA[1]); px(tmp, 12, 36, PATINA[0]);
    px(tmp, 55, 44, PATINA[0]); px(tmp, 54, 45, PATINA[0]);

    // Crisp warm specular bevel edges
    seg(tTB[0], tTB[1], tTL[0], tTL[1], () => W);
    seg(tTL[0], tTL[1], tTM[0], tTM[1], (u) => u < 0.7 ? TOP[4] : W);
    seg(tTB[0], tTB[1], tTR[0], tTR[1], () => TOP[3]);
    seg(tTM[0], tTM[1], tTR[0], tTR[1], () => TOP[2]);
    seg(tTM[0], tTM[1], bBM[0], bBM[1], () => FRONT[4]);
    seg(bBL[0], bBL[1], bBM[0], bBM[1], () => END[0]);
    seg(bBM[0], bBM[1], bBR[0], bBR[1], () => END[0]);

    // Extra rounded gleaming corner pixel on hero peak
    px(tmp, tTL[0], tTL[1], W);
    px(tmp, tTM[0], tTM[1], W);

    flush(K);

    // Warm copper spark glints popping cleanly on beveled edges
    const g1 = (f + 8) % 36;
    if (g1 < 10) glint(40, 39, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][g1]);
    const g2 = (f + 26) % 36;
    if (g2 < 9) glint(27, 16, [0, 1, 2, 3, 2, 1, 1, 0, 0][g2]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_copper_ingot_bar_16bit;
},
function(){
const mat_cotton_boll_16bit = (() => {
  const S = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = S;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const tmp = new Uint32Array(S * S);
  const cmap = {};

  function c(h) {
    if (cmap[h] !== undefined) return cmap[h];
    const n = parseInt(h.slice(1), 16);
    return (cmap[h] = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0);
  }

  const K = c("#2b2130");
  const STEM = [c("#3b2218"), c("#613924"), c("#8c5736"), c("#b87c50")];
  const POD = [c("#3d2219"), c("#6b3f29"), c("#99603c"), c("#c78b5c"), c("#e3b384")];
  const FLUFF = [c("#9aa6c2"), c("#c2cde0"), c("#e0e7f5"), c("#f3f6fc"), c("#ffffff")];
  const FLUFF_OUT = c("#575c78");
  const W = c("#ffffff");

  function dot(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < S - 2 && y < S - 2 && v) arr[y * S + x] = v;
  }

  function merge(edge) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function puff(cx, cy, r, sway) {
    // Soft sculpted cotton lobe with light top-left + subtle cool-lavender tuck underside
    for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
      for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
        const ang = Math.atan2(dy, dx);
        const crinkle = 1 + 0.08 * Math.sin(ang * 5 + cx * 0.4);
        const d = Math.hypot(dx, dy) / (r * crinkle);
        if (d > 1) continue;
        const nx = dx / r;
        const ny = dy / r;
        const nz = Math.sqrt(Math.max(0, 1 - Math.min(1, d * d)));
        let lit = 0.35 - 0.42 * nx - 0.48 * ny + 0.55 * nz;
        if (((Math.round(cx + dx + sway) + Math.round(cy + dy)) % 5) === 0 && lit < 0.68) lit -= 0.09;
        const idx = Math.max(0, Math.min(4, Math.floor(lit * 4.5)));
        dot(tmp, cx + dx + sway, cy + dy, FLUFF[idx]);
      }
    }
  }

  function drawBract(bx, by, angle, len, wid, back) {
    tmp.fill(0);
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    for (let dy = -20; dy <= 20; dy++) {
      for (let dx = -20; dx <= 20; dx++) {
        const p = dx * ca + dy * sa;
        const q = -dx * sa + dy * ca;
        if (p < 0 || p > len) continue;
        const u = p / len;
        // curved curled woody calyx point
        const curve = Math.sin(u * Math.PI) * 2.4 * (angle < -1.5 ? -1 : 1);
        const hw = wid * Math.pow(1 - u, 0.72) * Math.sin(Math.pow(u, 0.45) * Math.PI * 0.85);
        if (Math.abs(q - curve) > hw + 0.5) continue;
        const v = (q - curve) / (hw + 0.5);
        let idx = back ? 1 : 2.3 - v * 1.1 + u * 0.5;
        if (Math.abs(v) < 0.16 && u > 0.2) idx -= 1.0; // central woody ridge
        dot(tmp, bx + dx, by + dy, POD[Math.max(0, Math.min(4, Math.floor(idx)))]);
      }
    }
    merge(K);
  }

  function render(f) {
    buf.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const sway = Math.sin(t) * 1.6;
    const bob = Math.sin(t * 2) * 0.7;

    // Sturdy slightly curved dried cotton stem at bottom
    tmp.fill(0);
    for (let y = 45; y <= 60; y++) {
      const k = (y - 45) / 15;
      const sx = 34 + Math.sin(k * 1.3) * 4;
      const w = 2.6 - k * 0.4;
      for (let ox = -3; ox <= 3; ox++) {
        if (Math.abs(ox) <= w) {
          dot(tmp, sx + ox, y, ox < -1 ? STEM[3] : ox < 0.5 ? STEM[2] : ox < 1.8 ? STEM[1] : STEM[0]);
        }
      }
    }
    merge(K);

    // Back calyx brown shells peeking behind the fluffy crown
    drawBract(34, 46, -2.55 + sway * 0.02, 23, 6.2, true);
    drawBract(34, 46, -0.58 + sway * 0.02, 23, 6.2, true);

    // Outer billowy white cotton cloud (merged cleanly as one plump cluster!)
    tmp.fill(0);
    puff(21, 30 + bob * 0.6, 12.2, sway * 0.7);
    puff(47, 30 + bob * 0.6, 12.2, sway * 0.7);
    puff(34, 19 + bob, 12.8, sway * 0.9);
    puff(27, 23 + bob * 0.8, 10.5, sway * 0.8);
    puff(41, 23 + bob * 0.8, 10.5, sway * 0.8);
    puff(34, 34 + bob * 0.4, 13.0, sway * 0.5);
    merge(K);

    // Soft internal lobe crease arcs for plush tactile volume
    tmp.fill(0);
    puff(22, 31 + bob * 0.6, 9.2, sway * 0.7);
    merge(FLUFF_OUT);
    tmp.fill(0);
    puff(46, 31 + bob * 0.6, 9.2, sway * 0.7);
    merge(FLUFF_OUT);
    tmp.fill(0);
    puff(34, 24 + bob * 0.9, 10.8, sway * 0.85);
    merge(FLUFF_OUT);

    // Sunny crisp highlight fluff caps
    for (const [hx, hy] of [
      [30, 14], [31, 14], [32, 13], [33, 13], [34, 13], [35, 14],
      [18, 25], [19, 24], [20, 24],
      [42, 22], [43, 22], [44, 23]
    ]) {
      dot(buf, hx + sway * 0.8, hy + bob * 0.8, W);
    }

    // Front woody cracked calyx petals cradling the cotton!
    drawBract(34, 48, -2.18 + sway * 0.015, 20, 5.8, false);
    drawBract(34, 48, -0.95 + sway * 0.015, 20, 5.8, false);
    drawBract(34, 49, -1.57, 13, 5.0, false);

    // Floating tiny looping cotton fuzz wisps drifting away
    for (let i = 0; i < 2; i++) {
      const p = (f + i * 24) % 48;
      if (p < 26) {
        const wy = 16 - p * 0.42;
        const wx = (i === 0 ? 15 : 53) + Math.sin(p * 0.35 + i) * 3.5;
        dot(buf, wx, wy, p < 18 ? W : FLUFF[2]);
        if (p > 4 && p < 16) dot(buf, wx + 1, wy, FLUFF[3]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_cotton_boll_16bit;
},
function(){
const mat_leather_roll_16bit = (() => {
  const N = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const map = {};

  function hex(h) {
    if (map[h] !== undefined) return map[h];
    const v = parseInt(h.slice(1), 16);
    return (map[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const K = hex("#261518");
  const HIDE = [hex("#4d2519"), hex("#783a22"), hex("#a6572f"), hex("#cf7b44"), hex("#eba66b"), hex("#ffd49e")];
  const SUEDE = [hex("#59311e"), hex("#8c5230"), hex("#bf7b49"), hex("#e0a66e"), hex("#f5ce98")];
  const STITCH = hex("#f7dc9c");
  const CORD = [hex("#38231c"), hex("#5e3c2c"), hex("#8c5e42"), hex("#ba8862")];
  const BRASS = [hex("#7a4a16"), hex("#bd7c24"), hex("#ebba42"), hex("#fff29e")];
  const W = hex("#ffffff");

  function px(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && v) arr[y * N + x] = v;
  }

  function flush(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) base[i] = tmp[i];
        else if (edge && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) base[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function render(f) {
    base.fill(0);
    tmp.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const sway = Math.sin(t) * 1.9;
    const gleam = (f % 48) * 1.6 - 10;

    // Rolled tanned leather cylinder tilted diagonally from upper-left to lower-right
    const rx = 11.5, ry = 14.5;
    const x0 = 20, y0 = 24;
    const x1 = 48, y1 = 42;
    const steps = 48;

    // Cylinder glossy outer hide body
    for (let s = 0; s <= steps; s++) {
      const u = s / steps;
      const cx = x0 + (x1 - x0) * u;
      const cy = y0 + (y1 - y0) * u;
      for (let dy = -16; dy <= 16; dy++) {
        for (let dx = -13; dx <= 13; dx++) {
          const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
          if (d2 > 1) continue;
          const nx = dx / rx;
          const ny = dy / ry;
          const nz = Math.sqrt(Math.max(0, 1 - d2));
          let lit = 0.44 - 0.50 * ny - 0.25 * nx + 0.35 * nz;
          // Subtle pebbled hide grain
          if (((Math.round(cx + dx) * 7 + Math.round(cy + dy) * 13) & 15) === 0) lit -= 0.08;
          // Animated sweeping glossy leather sheen along the roll
          if (Math.abs((s - gleam) * 0.7) < 3.5 && ny < -0.1 && ny > -0.78) lit += 0.28;
          let idx = Math.max(0, Math.min(5, Math.floor(lit * 5.2)));
          if (ny < -0.58 && ny > -0.75 && u > 0.08 && u < 0.92 && Math.abs(s - gleam) < 5) idx = 5;
          px(tmp, cx + dx, cy + dy, HIDE[idx]);
        }
      }
    }

    // Subtle curled overlapping flap edge + dashed golden cream saddle stitching!
    for (let s = 2; s < steps - 14; s++) {
      const u = s / steps;
      const fx = x0 + (x1 - x0) * u - 3.5;
      const fy = y0 + (y1 - y0) * u + 8.5;
      px(tmp, fx, fy + 1, HIDE[0]);
      px(tmp, fx, fy, HIDE[2]);
      if (s % 4 < 2) px(tmp, fx, fy - 2, STITCH);
    }

    // Inner spiral coil face on lower-right end!
    for (let dy = -16; dy <= 16; dy++) {
      for (let dx = -13; dx <= 13; dx++) {
        const u = dx / rx;
        const v = dy / ry;
        const r = Math.hypot(u, v);
        if (r > 1.03) continue;
        if (r > 0.92) {
          px(tmp, x1 + dx, y1 + dy, HIDE[0]);
          continue;
        }
        const a = Math.atan2(v, u);
        // Archimedean spiral equation for crisp rolled leather layers
        const phase = (r * 3.8 + a / (Math.PI * 2)) % 1;
        const sp = phase < 0 ? phase + 1 : phase;
        if (r < 0.14) {
          px(tmp, x1 + dx, y1 + dy, K);
        } else if (sp < 0.25) {
          px(tmp, x1 + dx, y1 + dy, HIDE[0]);
        } else if (sp < 0.42) {
          px(tmp, x1 + dx, y1 + dy, SUEDE[1]);
        } else if (sp < 0.78) {
          const lit = v < -0.1 ? 3 : 2;
          px(tmp, x1 + dx, y1 + dy, SUEDE[lit]);
        } else {
          px(tmp, x1 + dx, y1 + dy, SUEDE[4]);
        }
      }
    }
    flush(K);

    // Wrapped leather tie strap + brass buckle clasp around left-middle of roll so spiral coil shines cleanly!
    tmp.fill(0);
    const mx = x0 + (x1 - x0) * 0.34;
    const my = y0 + (y1 - y0) * 0.34;
    for (let i = -24; i <= 24; i++) {
      const a = (i / 24) * Math.PI;
      const sx = mx + Math.sin(a) * 11.2;
      const sy = my + Math.cos(a) * 15.2 - Math.sin(a) * 4.5;
      if (Math.sin(a) < -0.35) continue;
      for (let w = -1; w <= 2; w++) {
        const ci = w === -1 ? 3 : w === 0 ? 2 : w === 1 ? 1 : 0;
        px(tmp, sx + w, sy, CORD[ci]);
      }
    }
    // Cute tiny brass buckle ring at front
    const bx = mx + 7;
    const by = my + 1;
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        if (Math.abs(dx) === 3 || Math.abs(dy) === 3) {
          px(tmp, bx + dx, by + dy, dx + dy < 0 ? BRASS[2] : BRASS[0]);
        } else if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && dy === 0) {
          px(tmp, bx + dx, by + dy, BRASS[3]);
        }
      }
    }
    // Trailing loose strap tail swaying softly downward (clear of spiral coil)
    for (let k = 0; k < 10; k++) {
      const p = k / 10;
      const tx = bx - 3 - k * 0.25 + sway * p * 1.4;
      const ty = by + 4 + k * 1.05;
      px(tmp, tx, ty, k < 6 ? CORD[2] : CORD[1]);
      px(tmp, tx + 1, ty, CORD[0]);
      px(tmp, tx - 1, ty, CORD[3]);
    }
    flush(K);

    // Subtle crisp sparkle on brass buckle
    const sp = (f + 10) % 48;
    if (sp < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sp];
      px(base, bx - 1, by - 1, W);
      for (let k = 1; k <= r; k++) {
        px(base, bx - 1 - k, by - 1, BRASS[3]);
        px(base, bx - 1 + k, by - 1, BRASS[3]);
        px(base, bx - 1, by - 1 - k, BRASS[3]);
        px(base, bx - 1, by - 1 + k, BRASS[3]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    out.set(base);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_leather_roll_16bit;
},
function(){
const mat_glass_bottle_empty_16bit = (() => {
  const N = 68;
  const cvs = document.createElement("canvas");
  cvs.width = cvs.height = N;
  const ctx = cvs.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const rgb = {};

  function c(h) {
    if (rgb[h] !== undefined) return rgb[h];
    const v = parseInt(h.slice(1), 16);
    return (rgb[h] = (0xff000000 | ((v & 255) << 16) | (v & 0xff00) | (v >> 16)) >>> 0);
  }

  const INK = c("#1f2238");
  const CORK = [c("#5c331b"), c("#8c5228"), c("#ba783d"), c("#de9e5c"), c("#f5c787")];
  const GLASS = [c("#486d94"), c("#6e9ec2"), c("#9ecae3"), c("#cbe9f7"), c("#e9f8ff"), c("#ffffff")];
  const W = c("#ffffff");
  const CY = c("#d4f5ff");

  function put(arr, x, y, v) {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 2 && y >= 2 && x < N - 2 && y < N - 2 && v) arr[y * N + x] = v;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) buf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) buf[i] = edge;
      }
    }
    tmp.fill(0);
  }

  function star(x, y, r) {
    if (r <= 0) return;
    put(buf, x, y, W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? CY : W;
      put(buf, x - k, y, col);
      put(buf, x + k, y, col);
      put(buf, x, y - k, col);
      put(buf, x, y + k, col);
    }
  }

  function render(f) {
    buf.fill(0);
    tmp.fill(0);
    // Gentle curved gleam travels across empty flask belly
    const shimmer = (f % 48) / 48;
    const sweepAng = Math.sin(shimmer * Math.PI * 2) * 0.14;

    // Tapered cork stopper perched snugly in neck
    for (let y = 7; y <= 20; y++) {
      const t = (y - 7) / 13;
      const hw = 7.4 - t * 1.6;
      for (let x = Math.ceil(34 - hw); x <= Math.floor(34 + hw); x++) {
        const u = (x - 34) / hw;
        const pore = ((x * 13 + y * 29) % 17 === 0) ? -1.1 : 0;
        let idx = 2.6 - u * 1.6 - t * 0.4 + pore;
        if (y === 7 || y === 8) idx += 0.9;
        put(tmp, x, y, CORK[Math.max(0, Math.min(4, Math.floor(idx)))]);
      }
    }
    // Rounded cork crown ellipse
    for (let x = 27; x <= 41; x++) {
      const u = (x - 34) / 7;
      if (Math.abs(u) <= 0.95) {
        put(tmp, x, 6, u < 0 ? CORK[4] : CORK[2]);
      }
    }
    merge(INK);

    // Glass neck + flared collar lip + round bulbous empty belly
    tmp.fill(0);
    // Neck cylinder
    for (let y = 16; y <= 29; y++) {
      const hw = y < 19 ? 8.8 : 6.6;
      for (let x = Math.ceil(34 - hw); x <= Math.floor(34 + hw); x++) {
        const u = (x - 34) / hw;
        let idx;
        if (Math.abs(u) > 0.78) idx = u < 0 ? 1 : 0;
        else if (y >= 16 && y <= 18) idx = u < -0.1 ? 4 : u < 0.4 ? 2 : 1;
        else if (y >= 19 && y <= 21 && Math.abs(u) < 0.78) {
          // lower cork faintly visible inside translucent glass neck
          idx = -1;
        } else {
          idx = u < -0.35 ? 4 : u < 0.25 ? 3 : 2;
        }
        if (idx === -1) {
          put(tmp, x, y, u < 0 ? c("#9c8575") : c("#6d626e"));
        } else {
          put(tmp, x, y, GLASS[idx]);
        }
      }
    }
    // Highlight on flared neck ring
    for (let x = 26; x <= 42; x++) {
      const u = (x - 34) / 8;
      put(tmp, x, 16, u < 0.15 ? W : GLASS[3]);
      put(tmp, x, 18, u < -0.2 ? GLASS[2] : GLASS[0]);
    }

    // Round bulbous empty glass body
    const cy = 43.5;
    const rx = 19.5;
    const ry = 17.5;
    for (let y = 25; y <= 61; y++) {
      for (let x = 14; x <= 54; x++) {
        const u = (x - 34) / rx;
        const v = (y - cy) / ry;
        const r2 = u * u + v * v;
        if (r2 > 1) continue;
        const r = Math.sqrt(r2);
        const ang = Math.atan2(v, u);
        let col = GLASS[3];

        if (r > 0.89) {
          // thick outer glass wall rim
          col = (u + v < -0.1) ? GLASS[1] : GLASS[0];
        } else if (r > 0.77) {
          // inner glass thickness band
          col = (u < 0.1 && v < 0.2) ? GLASS[3] : GLASS[1];
        } else {
          // airy hollow transparent interior
          col = v < -0.25 ? GLASS[4] : v < 0.35 ? GLASS[3] : GLASS[2];
          // visible curved back-base thickness ellipse suggesting emptiness
          const innerFloor = Math.abs(v - (0.56 - u * u * 0.22));
          if (innerFloor < 0.08 && Math.abs(u) < 0.65) col = GLASS[1];
        }

        // Bold curved main specular highlight (upper-left arc)
        const dAng = Math.abs(ang - (-2.38 + sweepAng));
        if (r > 0.56 && r < 0.78 && dAng < 0.52) col = W;
        else if (r > 0.50 && r < 0.83 && dAng < 0.58 && col !== GLASS[0]) col = GLASS[4];

        // Crisp secondary soft bounce gleam on lower-right curve
        const dAng2 = Math.abs(ang - (0.72 + sweepAng * 0.5));
        if (r > 0.63 && r < 0.76 && dAng2 < 0.38) col = GLASS[4];

        // Small crisp dot glint below main highlight arc
        if (Math.hypot(x - 21, y - 47) < 1.6) col = W;

        put(tmp, x, y, col);
      }
    }
    // Clean shoulder reflection transition
    put(tmp, 29, 24, W);
    put(tmp, 29, 25, GLASS[4]);
    put(tmp, 29, 26, W);
    put(tmp, 28, 27, GLASS[4]);

    merge(INK);

    // Sweeping crisp twinkle stars along the glass curve
    const s1 = (f + 4) % 48;
    if (s1 < 10) star(21, 32, [0, 1, 2, 3, 3, 2, 1, 1, 0, 0][s1]);
    const s2 = (f + 26) % 48;
    if (s2 < 10) star(46, 52, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0][s2]);
    const s3 = (f + 16) % 48;
    if (s3 < 8) star(42, 17, [0, 1, 2, 2, 1, 1, 0, 0][s3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cvs;
  };
})();
return mat_glass_bottle_empty_16bit;
}
]);
