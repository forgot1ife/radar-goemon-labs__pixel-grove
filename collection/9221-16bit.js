window.pixelBatch("9221-16bit",[
function(){
const fx_sweat_drop_16bit = (() => {
  const N = 68;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#1b1836",
    D: "#234f96",
    B: "#2e7ad6",
    M: "#4aa8f2",
    C: "#7bd6ff",
    I: "#baf0ff",
    W: "#ffffff",
    S: "#58b6f8",
    E: "#e4faff"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    buf[y * N + x] = c;
  }

  function flushLayer(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) {
          main[i] = layer[i];
          continue;
        }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawDrop(cx, cy, r, stretch, angle, shimmer) {
    const ca = Math.cos(angle);
    const sa = Math.sin(angle);
    const tailLen = r * (1.75 + stretch * 0.45);
    const maxR = Math.ceil(tailLen + r + 2);
    for (let dy = -maxR; dy <= maxR; dy++) {
      for (let dx = -maxR; dx <= maxR; dx++) {
        // Local coords: +ly points toward round belly, -ly points toward pointed tip
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        const t = (ly + tailLen) / (tailLen + r);
        if (t < 0 || t > 1.05) continue;
        // Teardrop width profile
        let w;
        if (ly >= 0) {
          const u = ly / r;
          if (u > 1) continue;
          w = r * Math.sqrt(Math.max(0, 1 - u * u));
        } else {
          const u = (ly + tailLen) / tailLen;
          if (u < 0) continue;
          w = r * Math.pow(u, 0.72) * (1 - 0.14 * (1 - u));
        }
        if (Math.abs(lx) > w) continue;
        const nx = lx / Math.max(0.5, w);
        const ny = ly / Math.max(0.5, r);
        const radial = Math.sqrt(nx * nx + Math.min(1, Math.max(-1, ny)) * Math.min(1, Math.max(-1, ny)) * 0.5);
        // Light from top-left in screen space
        const light = -0.58 * (dx / (r + 1)) - 0.62 * (dy / (r + 1)) + 0.52 * Math.max(0, 1 - radial);
        let c = COL.M;
        if (ly > r * 0.35 && lx > -w * 0.25) {
          // Cool internal caustic glow near bottom-right belly
          c = radial > 0.72 ? COL.D : (Math.abs(lx - w * 0.22) < w * 0.35 && ly > r * 0.48 ? COL.I : COL.B);
        } else if (light < 0.08) {
          c = COL.D;
        } else if (light < 0.32) {
          c = COL.B;
        } else if (light < 0.56) {
          c = COL.M;
        } else if (light < 0.76) {
          c = COL.C;
        } else {
          c = COL.I;
        }
        // Dark crisp bottom-right rim inside drop
        if (Math.abs(lx) > w - 1.1 && (dx + dy > 0)) {
          c = COL.D;
        }
        // Top-left inner glossy rim
        if (ly < -tailLen * 0.2 && lx < -w * 0.15 && Math.abs(lx) > w - 1.8) {
          c = COL.I;
        }
        put(layer, cx + dx, cy + dy, c);
      }
    }
    // Crisp white specular crescent on upper-left cheek of the drop
    const spX = cx + (-r * 0.34) * ca - (r * 0.12) * sa;
    const spY = cy + (-r * 0.34) * sa + (r * 0.12) * ca;
    const spSize = r >= 7 ? 2 : 1;
    for (let j = -spSize; j <= spSize; j++) {
      for (let i = -spSize; i <= spSize; i++) {
        if (i * i + j * j <= (r >= 9 ? 3.2 : 1.5)) {
          put(layer, spX + i, spY + j, COL.W);
        }
      }
    }
    if (r >= 7) {
      put(layer, spX + ca * 0.3 - sa * (r * 0.52), spY + sa * 0.3 + ca * (r * 0.52), COL.W);
      put(layer, spX + ca * (r * 0.22) - sa * (-r * 0.65), spY + sa * (r * 0.22) + ca * (-r * 0.65), COL.I);
    }
    // Bottom reflected bounce glint
    if (r >= 8) {
      const bx = cx + (r * 0.36) * ca - (r * 0.52) * sa;
      const by = cy + (r * 0.36) * sa + (r * 0.52) * ca;
      put(layer, bx, by, shimmer > 0.6 ? COL.W : COL.I);
      put(layer, bx - 1, by, COL.C);
      put(layer, bx, by - 1, COL.I);
    }
    flushLayer(COL.K);
  }

  function drawLine(x0, y0, x1, y1, c, out) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      put(layer, x, y, c);
    }
    flushLayer(out);
  }

  function drawStar(cx, cy, r, c) {
    r = Math.round(r);
    if (r < 1) return;
    cx = Math.round(cx);
    cy = Math.round(cy);
    for (let i = -r; i <= r; i++) {
      put(layer, cx + i, cy, i === 0 ? COL.W : c);
      put(layer, cx, cy + i, i === 0 ? COL.W : c);
    }
    if (r >= 3) {
      put(layer, cx - 1, cy - 1, c);
      put(layer, cx + 1, cy - 1, c);
      put(layer, cx - 1, cy + 1, c);
      put(layer, cx + 1, cy + 1, c);
    }
    flushLayer(COL.K);
  }

  function drawRippleRing(cx, cy, rx, ry, col) {
    const steps = Math.max(16, Math.round(rx * 6));
    for (let i = 0; i < steps; i++) {
      if (i % 5 === 4) continue;
      const a = (i / steps) * Math.PI * 2;
      put(layer, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, col);
    }
    flushLayer(COL.K);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const wave = Math.sin(p * Math.PI * 2);
    const fallA = Math.sin(p * Math.PI * 2);
    const fallB = Math.sin((p + 0.35) * Math.PI * 2);
    const fallC = Math.sin((p + 0.68) * Math.PI * 2);

    // Subtle motion streaks sweeping diagonally from upper-left to lower-right
    const s1 = (p * 2) % 1;
    drawLine(14 + s1 * 4, 15 + s1 * 5, 21 + s1 * 4, 24 + s1 * 5, COL.E, COL.D);
    drawLine(25 + ((s1 + 0.5) % 1) * 3, 12 + ((s1 + 0.5) % 1) * 4, 30 + ((s1 + 0.5) % 1) * 3, 19 + ((s1 + 0.5) % 1) * 4, COL.I, COL.D);
    drawLine(11, 31 + s1 * 3, 16, 38 + s1 * 3, COL.C, COL.D);

    // Subtle impact splash arc underneath the big drop
    const splashT = (f % 18) / 18;
    const ringAlpha = splashT < 0.85 ? 1 : 0;
    if (ringAlpha) {
      const rx = 6 + splashT * 9;
      const ry = 2.2 + splashT * 2.4;
      drawRippleRing(42, 57, rx, ry, splashT < 0.45 ? COL.I : COL.C);
    }

    // Little droplets trailing upper-left
    const cY = 14 + fallC * 3.0;
    const cX = 16 + fallC * 2.2;
    drawDrop(cX, cY, 4.1, 0.25 + 0.18 * Math.cos((p + 0.68) * Math.PI * 2), -0.58, (fallC + 1) * 0.5);

    // Medium second drop mid-left-lower
    const bY = 39 + fallB * 3.5;
    const bX = 21 + fallB * 2.4;
    drawDrop(bX, bY, 6.2, 0.3 + 0.22 * Math.cos((p + 0.35) * Math.PI * 2), -0.56, (fallB + 1) * 0.5);

    // Main hero sweat drop angled diagonally downward-right
    const aY = 37 + fallA * 4.2;
    const aX = 41 + fallA * 2.8;
    const stretch = 0.25 + 0.35 * Math.max(0, Math.cos(p * Math.PI * 2));
    drawDrop(aX, aY, 11.4, stretch, -0.58, 0.5 + 0.5 * wave);

    // Tiny flying micro-bead near main drop belly
    const beadT = (f % 18) / 18;
    const beadX = 52 + beadT * 4;
    const beadY = 47 - Math.sin(beadT * Math.PI) * 5;
    put(layer, beadX, beadY, COL.W);
    put(layer, beadX + 1, beadY, COL.I);
    put(layer, beadX, beadY + 1, COL.C);
    put(layer, beadX + 1, beadY + 1, COL.M);
    flushLayer(COL.K);

    // Sparkling glints highlighting the glossy water droplets
    const g1 = Math.max(0, Math.sin(p * Math.PI * 2 - 0.5));
    const g2 = Math.max(0, Math.sin((p + 0.5) * Math.PI * 2));
    drawStar(54, 18, Math.round(1.5 + g1 * 3.2), g1 > 0.65 ? COL.W : COL.I);
    drawStar(14, 52, Math.round(1 + g2 * 2.6), g2 > 0.6 ? COL.W : COL.C);
    drawStar(36, 13, Math.round(0.8 + Math.max(0, Math.sin((p + 0.25) * Math.PI * 2)) * 2.4), COL.I);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_sweat_drop_16bit;
},
function(){
const fx_question_pop_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#251728",
    W: "#ffffff",
    WH: "#f4f6ff",
    WS: "#d5ddf5",
    WD: "#a8b4d8",
    B0: "#172d6e",
    B1: "#1f49a8",
    B2: "#2e78e6",
    B3: "#58b0ff",
    B4: "#9ce0ff",
    Y0: "#d67a12",
    Y1: "#ffd23f",
    Y2: "#fff29c"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol, thick = 1) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) {
          main[i] = layer[i];
          continue;
        }
        if (!outlineCol) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
            hit = true;
            break;
          }
        }
        if (!hit && thick >= 2) {
          if (layer[i - 1 - N] || layer[i + 1 - N] || layer[i - 1 + N] || layer[i + 1 + N]) hit = true;
        }
        if (hit) main[i] = outlineCol;
      }
    }
    layer.fill(0);
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        const v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v, d) : fn);
      }
    }
  }

  function tri(ax, ay, bx, by, cx, cy, fn) {
    const minX = Math.floor(Math.min(ax, bx, cx));
    const maxX = Math.ceil(Math.max(ax, bx, cx));
    const minY = Math.floor(Math.min(ay, by, cy));
    const maxY = Math.ceil(Math.max(ay, by, cy));
    const sgn = (x1, y1, x2, y2, x3, y3) => (x1 - x3) * (y2 - y3) - (x2 - x3) * (y1 - y3);
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const d1 = sgn(x, y, ax, ay, bx, by);
        const d2 = sgn(x, y, bx, by, cx, cy);
        const d3 = sgn(x, y, cx, cy, ax, ay);
        const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
        const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
        if (!(hasNeg && hasPos)) put(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }

  function drawLine(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  // Hand-crafted chunky 3D question mark glyph mask (16x22)
  const Q_GLYPH = [
    "....XXXXXXXX....",
    "..XXXXXXXXXXXX..",
    ".XXXXXXXXXXXXXX.",
    ".XXXXX....XXXXX.",
    ".XXXX......XXXX.",
    ".XXXX......XXXX.",
    "..........XXXXX.",
    ".........XXXXXX.",
    "........XXXXXX..",
    ".......XXXXXX...",
    "......XXXXXX....",
    "......XXXXX.....",
    "......XXXX......",
    "......XXXX......",
    "................",
    "................",
    "......XXXX......",
    ".....XXXXXX.....",
    ".....XXXXXX.....",
    "......XXXX......"
  ];

  function drawQMark(cx, cy, tilt, dotBounce) {
    const ca = Math.cos(tilt);
    const sa = Math.sin(tilt);
    const gw = Q_GLYPH[0].length;
    const gh = Q_GLYPH.length;
    const scale = 1.48;
    const pts = [];
    for (let y = -18; y <= 20; y++) {
      for (let x = -14; x <= 14; x++) {
        // Inverse rotate into glyph space
        const lx = (x * ca + y * sa) / scale + gw * 0.5;
        const ly = (-x * sa + y * ca) / scale + gh * 0.5;
        const gx = Math.floor(lx);
        const gy = Math.floor(ly);
        if (gx < 0 || gy < 0 || gx >= gw || gy >= gh) continue;
        if (Q_GLYPH[gy][gx] !== "X") continue;
        const isDot = gy >= 15;
        const oy = isDot ? dotBounce : 0;
        pts.push([cx + x, cy + y + oy, gx, gy, isDot]);
      }
    }
    // 3D deep extrusion behind bottom-right
    for (const [px, py] of pts) {
      put(px + 2, py + 3, COL.B0);
      put(px + 1, py + 2, COL.B0);
      put(px + 2, py + 2, COL.B1);
      put(px + 1, py + 1, COL.B1);
    }
    // Front shaded face
    for (const [px, py, gx, gy, isDot] of pts) {
      let c = COL.B2;
      if (!isDot) {
        if (gy <= 2) c = COL.B4;
        else if (gy <= 4 && gx <= 6) c = COL.B3;
        else if (gy <= 6 && gx >= 11) c = COL.B3;
        else if (gy >= 11) c = COL.B1;
        else if (gx >= 8 && gy <= 9) c = COL.B3;
      } else {
        if (gy === 16) c = COL.B4;
        else if (gy === 17 && gx <= 7) c = COL.B3;
        else if (gy === 19) c = COL.B1;
      }
      put(px, py, c);
    }
    // Crisp specular gleam pixels on upper curve and dot
    for (const [px, py, gx, gy, isDot] of pts) {
      if (!isDot && ((gy === 1 && gx >= 5 && gx <= 9) || (gy === 2 && gx >= 3 && gx <= 4) || (gy === 5 && gx === 12))) {
        put(px, py, COL.W);
      }
      if (isDot && gy === 16 && gx === 6) {
        put(px, py, COL.W);
      }
    }
    flush(COL.K, 1);
  }

  function drawStar(cx, cy, r, c) {
    if (r < 1) return;
    r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, i === 0 ? COL.W : c);
      put(cx, cy + i, i === 0 ? COL.W : c);
    }
    if (r >= 3) {
      put(cx - 1, cy - 1, COL.Y2);
      put(cx + 1, cy - 1, COL.Y2);
      put(cx - 1, cy + 1, COL.Y2);
      put(cx + 1, cy + 1, COL.Y2);
    }
    flush(COL.K, 1);
  }

  function render(f) {
    main.fill(0);
    const t = f / PERIOD;
    const bounce = Math.sin(t * Math.PI * 2);
    const squashWave = Math.sin(t * Math.PI * 4);
    // Poyon pop timing
    const hop = Math.round(-bounce * 2.2);
    const rx = 22.5 + squashWave * 1.4;
    const ry = 19.5 - squashWave * 1.3;
    const cx = 34;
    const cy = 31 + hop;

    // Soft floating shadow ellipse below bubble tail area
    ell(34, 59, 13 - hop * 0.5, 2.2, (x, y, u, v, d) => d < 0.45 ? COL.WD : COL.WS);
    flush(null);

    // Speech bubble main body + charming tail pointing lower-left
    ell(cx, cy, rx, ry, (x, y, u, v, d) => {
      const shade = 0.4 * u + 0.65 * v;
      if (shade > 0.62 || v > 0.72) return COL.WD;
      if (shade > 0.34 || v > 0.48) return COL.WS;
      if (d > 0.85 && v < -0.1) return COL.WH;
      return COL.W;
    });
    tri(cx - 14, cy + 12, cx - 2, cy + 15, cx - 19, cy + 25 + hop * 0.3, (x, y) => {
      const d = (y - (cy + 12)) / 14;
      if (d > 0.68) return COL.WD;
      if (d > 0.35) return COL.WS;
      return COL.WH;
    });
    // Crisp dark interior curve sheen highlight on top-left edge
    for (let a = 3.35; a <= 4.35; a += 0.04) {
      const hx = cx + Math.cos(a) * (rx - 4);
      const hy = cy + Math.sin(a) * (ry - 3.5);
      put(hx, hy, COL.W);
      put(hx + 1, hy, COL.W);
    }
    // Lower-right inner bevel dot strip
    for (let a = 0.45; a <= 1.25; a += 0.05) {
      const sx = cx + Math.cos(a) * (rx - 3.5);
      const sy = cy + Math.sin(a) * (ry - 3.0);
      put(sx, sy, COL.WS);
    }
    flush(COL.K, 2);

    // Floating 3D blue question mark inside the bubble
    const tilt = Math.sin(t * Math.PI * 2 + 0.6) * 0.14;
    const qHop = Math.round(Math.sin(t * Math.PI * 4 - 0.8) * 1.8);
    const dotBounce = Math.round(Math.sin(t * Math.PI * 4 - 2.1) * 1.3);
    drawQMark(cx, cy - 1 + qHop, tilt, dotBounce);

    // Popping golden comic accent ticks outside top-right & upper-left
    const tick = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
    const ext = tick * 2.5;
    drawLine(55 + ext * 0.6, 10 - ext * 0.5, 59 + ext, 7 - ext * 0.6, COL.Y1, 1.8);
    drawLine(58 + ext * 0.8, 17, 62 + ext * 0.9, 16, COL.Y1, 1.6);
    flush(COL.K, 1);

    // Twinkling mini star sparkles
    const s1 = Math.max(0, Math.sin(t * Math.PI * 2));
    const s2 = Math.max(0, Math.sin((t + 0.5) * Math.PI * 2));
    drawStar(10, 12, Math.round(1.2 + s1 * 2.8), s1 > 0.6 ? COL.Y2 : COL.Y1);
    drawStar(58, 44, Math.round(1 + s2 * 2.5), s2 > 0.6 ? COL.B4 : COL.Y1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_question_pop_16bit;
},
function(){
const fx_exclam_pop_16bit = (() => {
  const N = 68;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#251728",
    Y0: "#b84e0e",
    Y1: "#ea8814",
    Y2: "#ffca28",
    Y3: "#fff06e",
    YW: "#fffbe0",
    R0: "#6a0e22",
    R1: "#a8142c",
    R2: "#e02438",
    R3: "#ff545e",
    R4: "#ffb4b8",
    W: "#ffffff"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol, thick = 1) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) {
          main[i] = layer[i];
          continue;
        }
        if (!outlineCol) continue;
        let hit = false;
        for (let k = 1; k <= thick; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) {
            hit = true;
            break;
          }
        }
        if (hit) main[i] = outlineCol;
      }
    }
    layer.fill(0);
  }

  function poly(pts, fn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          put(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function drawLine(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(x, y, c);
      else ell(x, y, w * 0.5, w * 0.5, c);
    }
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const pulse = Math.sin(p * Math.PI * 2);
    const fast = Math.sin(p * Math.PI * 4);
    const cx = 34;
    const cy = 34;
    const spikes = 10;
    const rot = pulse * 0.08;
    const outerPts = [];
    const innerPts = [];
    for (let i = 0; i < spikes * 2; i++) {
      const isTip = i % 2 === 0;
      const ang = (i / (spikes * 2)) * Math.PI * 2 - Math.PI * 0.5 + rot;
      // Vary spike lengths slightly for dynamic comic punch
      const jitter = isTip ? ((i % 4 === 0 ? 1.0 : 0.87) + 0.07 * Math.sin(p * Math.PI * 4 + i * 1.7)) : 1;
      const rOut = isTip ? 26.5 * jitter : 14.5 + 1.0 * fast;
      const rIn = isTip ? 18.5 * jitter : 10.5 + 0.6 * fast;
      outerPts.push([cx + Math.cos(ang) * rOut, cy + Math.sin(ang) * rOut]);
      innerPts.push([cx + Math.cos(ang) * rIn, cy + Math.sin(ang) * rIn]);
    }

    // Outer jagged amber-gold flash burst
    poly(outerPts, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (dx * 0.5 + dy * 0.7 > 12 && d > 16) return COL.Y0;
      if (d > 21) return (dx + dy > 0) ? COL.Y1 : COL.Y2;
      if (d > 15) return COL.Y2;
      return COL.Y3;
    });
    // Bright radial sheen rays shooting toward alternate tips
    for (let i = 0; i < spikes; i++) {
      const ang = (i / spikes) * Math.PI * 2 - Math.PI * 0.5 + rot;
      const len = (i % 2 === 0 ? 22 : 19) + fast * 1.5;
      drawLine(cx + Math.cos(ang) * 9, cy + Math.sin(ang) * 9, cx + Math.cos(ang) * len, cy + Math.sin(ang) * len, COL.Y3, 1.3);
      if ((i + Math.floor(f / 6)) % 3 === 0) {
        drawLine(cx + Math.cos(ang) * 10, cy + Math.sin(ang) * 10, cx + Math.cos(ang) * (len - 2), cy + Math.sin(ang) * (len - 2), COL.YW, 1);
      }
    }
    flush(COL.K, 1);

    // Inner bright lemon core starburst
    poly(innerPts, (x, y) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d < 8) return COL.W;
      if (d < 12) return COL.YW;
      return COL.Y3;
    });
    flush(COL.Y1, 1);

    // Outer detached shock ticks flying outward
    const shock = 0.5 + 0.5 * Math.sin(p * Math.PI * 4);
    for (const [angDeg, baseR] of [[-42, 24], [38, 25], [142, 25], [-138, 24]]) {
      const a = angDeg * Math.PI / 180 + rot * 0.5;
      const r0 = baseR + shock * 1.6;
      const r1 = r0 + 3.2;
      drawLine(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, shock > 0.5 ? COL.YW : COL.Y2, 1.6);
    }
    flush(COL.K, 1);

    // Dramatic red exclamation mark jumping sharply inside
    const jumpY = Math.round(-Math.abs(Math.sin(p * Math.PI * 2)) * 3.8 + 1.0);
    const exSway = Math.sin(p * Math.PI * 2) * 0.08;
    const widen = Math.sin(p * Math.PI * 4) * 0.5;

    // 3D tapered bar polygon
    const bar = [
      [cx - 6.2 - widen, cy - 17 + jumpY],
      [cx + 6.2 + widen, cy - 17 + jumpY],
      [cx + 3.4, cy + 5 + jumpY],
      [cx - 3.4, cy + 5 + jumpY]
    ].map(([x, y]) => {
      const dx = x - cx, dy = y - (cy + jumpY);
      return [cx + dx * Math.cos(exSway) - dy * Math.sin(exSway), cy + jumpY + dx * Math.sin(exSway) + dy * Math.cos(exSway)];
    });
    // Dark burgundy 3D drop bevel
    const barBack = bar.map(([x, y]) => [x + 2, y + 2]);
    poly(barBack, COL.R0);
    poly(bar, (x, y) => {
      const v = (y - (cy - 17 + jumpY)) / 22;
      const u = (x - cx) / 6;
      if (v > 0.78 || u > 0.45) return COL.R1;
      if (v < 0.22 && u < 0.15) return COL.R3;
      if (u < -0.25 && v < 0.65) return COL.R3;
      return COL.R2;
    });
    // Glossy specular slash down left side of bar
    drawLine(cx - 3.2, cy - 14 + jumpY, cx - 1.6, cy - 3 + jumpY, COL.R4, 1.3);
    drawLine(cx - 2.6, cy - 13 + jumpY, cx - 1.8, cy - 8 + jumpY, COL.W, 1);

    // Floating chunky bottom dot with 3D bevel
    const dotY = cy + 12.5 + Math.round(jumpY * 0.45);
    ell(cx + 2, dotY + 2, 4.7, 4.7, COL.R0);
    ell(cx, dotY, 4.7, 4.7, (x, y, u, v) => {
      if (u * 0.5 + v * 0.65 > 0.42) return COL.R1;
      if (u * 0.5 + v * 0.65 < -0.35) return COL.R3;
      return COL.R2;
    });
    put(cx - 2, dotY - 2, COL.W);
    put(cx - 1, dotY - 2, COL.R4);
    put(cx - 2, dotY - 1, COL.R4);
    flush(COL.K, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_exclam_pop_16bit;
},
function(){
const fx_music_notes_flow_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#251728",
    W: "#ffffff",
    S0: "#b8c8f2",
    S1: "#dde8ff",
    S2: "#f5f8ff",
    // Pink note
    P0: "#7a1444",
    P1: "#c4286e",
    P2: "#f25596",
    P3: "#ff9cc4",
    // Sky-blue note
    B0: "#14387a",
    B1: "#1f68c4",
    B2: "#3ba4f5",
    B3: "#90ddff",
    // Yellow-gold note
    Y0: "#8c4a0c",
    Y1: "#d68410",
    Y2: "#ffbf26",
    Y3: "#ffeb82"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) {
          main[i] = layer[i];
          continue;
        }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function ell(cx, cy, rx, ry, ang, fn) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const R = Math.ceil(Math.max(rx, ry) + 1);
    for (let dy = -R; dy <= R; dy++) {
      for (let dx = -R; dx <= R; dx++) {
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        if (u * u + v * v <= 1) {
          put(cx + dx, cy + dy, typeof fn === "function" ? fn(dx, dy, u, v) : fn);
        }
      }
    }
  }

  function thickLine(x0, y0, x1, y1, w, cFn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t;
      const y = y0 + (y1 - y0) * t;
      const r = w * 0.5;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r + 0.15) {
            put(x + dx, y + dy, typeof cFn === "function" ? cFn(t, dx, dy) : cFn);
          }
        }
      }
    }
  }

  function drawNoteHead(cx, cy, r, ramp) {
    ell(cx, cy, r * 1.15, r * 0.85, -0.35, (dx, dy, u, v) => {
      const l = -0.45 * u - 0.65 * v;
      if (l > 0.5) return ramp[3];
      if (l > 0.0) return ramp[2];
      if (l > -0.45) return ramp[1];
      return ramp[0];
    });
    put(cx - 2, cy - 1, COL.W);
    put(cx - 1, cy - 2, ramp[3]);
  }

  function drawFlagNote(cx, cy, ramp) {
    // Stem
    thickLine(cx + 3.2, cy - 1, cx + 3.2, cy - 18, 2.8, (t, dx) => dx < 0 ? ramp[3] : (dx > 0.6 ? ramp[0] : ramp[2]));
    // Curving flag
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const fx = cx + 3.5 + Math.sin(t * Math.PI * 0.85) * 6.8;
      const fy = cy - 17.5 + t * 11.5;
      thickLine(fx, fy, fx - 1.4, fy + 2.2, 2.1, () => t < 0.35 ? ramp[3] : (t < 0.72 ? ramp[2] : ramp[1]));
    }
    drawNoteHead(cx, cy, 4.4, ramp);
    flush(COL.K);
  }

  function drawBeamedNote(cx, cy, ramp) {
    // Twin stems
    thickLine(cx - 4.2, cy + 2, cx - 4.2, cy - 15, 2.6, (t, dx) => dx < 0 ? ramp[3] : (dx > 0.5 ? ramp[0] : ramp[2]));
    thickLine(cx + 7.2, cy - 1, cx + 7.2, cy - 18, 2.6, (t, dx) => dx < 0 ? ramp[3] : (dx > 0.5 ? ramp[0] : ramp[2]));
    // Connecting angled top beam
    for (let j = -2; j <= 2; j++) {
      thickLine(cx - 4.5, cy - 14.5 + j, cx + 7.5, cy - 17.5 + j, 1.5, () => j < 0 ? ramp[3] : (j === 0 ? ramp[2] : ramp[1]));
    }
    // Thin white gleam along beam top
    thickLine(cx - 3.5, cy - 16, cx + 6, cy - 18.5, 0.8, COL.W);
    drawNoteHead(cx - 7.2, cy + 2.2, 4.2, ramp);
    drawNoteHead(cx + 4.2, cy - 0.8, 4.2, ramp);
    flush(COL.K);
  }

  function drawStar(cx, cy, r, c) {
    if (r < 1) return;
    r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, i === 0 ? COL.W : c);
      put(cx, cy + i, i === 0 ? COL.W : c);
    }
    flush(COL.K);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;

    // Flowing wavy staff ribbons (3 crisp curved lines across the canvas)
    for (let s = 0; s < 3; s++) {
      const yOff = 24 + s * 7.5;
      const col = s === 1 ? COL.S2 : (s === 0 ? COL.S1 : COL.S0);
      for (let x = 7; x <= 60; x++) {
        const u = (x - 7) / 53;
        const y = yOff + Math.sin(u * Math.PI * 2 - p * Math.PI * 2 + s * 0.25) * 6.5 - u * 4 + 2;
        if ((x + Math.floor(f * 0.8) + s * 3) % 10 === 0 && (s === 0 || s === 2)) continue;
        put(x, y, col);
        if (s === 1) put(x, y + 1, COL.S1);
      }
    }
    flush(COL.B0);

    // Three vivid colorful notes bobbing smoothly along the flowing wave
    // Pink beamed pair (left)
    const ph1 = Math.sin(p * Math.PI * 2);
    const dx1 = Math.sin(p * Math.PI * 2 - 0.6) * 1.8;
    drawBeamedNote(19 + dx1, 31 + ph1 * 4.5, [COL.P0, COL.P1, COL.P2, COL.P3]);

    // Sky-blue flagged eighth note (center-high)
    const ph2 = Math.sin(p * Math.PI * 2 - 2.1);
    const dx2 = Math.sin(p * Math.PI * 2 - 1.5) * 1.8;
    drawFlagNote(36 + dx2, 27 + ph2 * 5.0, [COL.B0, COL.B1, COL.B2, COL.B3]);

    // Golden-yellow flagged eighth note (right)
    const ph3 = Math.sin(p * Math.PI * 2 - 4.1);
    const dx3 = Math.sin(p * Math.PI * 2 - 3.2) * 1.8;
    drawFlagNote(51 + dx3, 41 + ph3 * 4.6, [COL.Y0, COL.Y1, COL.Y2, COL.Y3]);

    // Tiny musical sparkles drifting along the wave trail
    const sp1 = Math.max(0, Math.sin(p * Math.PI * 2 + 0.4));
    const sp2 = Math.max(0, Math.sin(p * Math.PI * 2 + 2.5));
    const sp3 = Math.max(0, Math.sin(p * Math.PI * 2 + 4.4));
    drawStar(12, 46, Math.round(1 + sp1 * 2.2), COL.P3);
    drawStar(55, 16, Math.round(1 + sp2 * 2.4), COL.Y3);
    drawStar(33, 52, Math.round(1 + sp3 * 2.0), COL.B3);

    // Cute tiny diamond confetti dots floating near the notes
    for (let i = 0; i < 4; i++) {
      const a = p * Math.PI * 2 + i * 1.57;
      const mx = 16 + i * 13 + Math.sin(a) * 2.5;
      const my = 48 - i * 8 + Math.cos(a) * 3.5;
      const c = [COL.P3, COL.B3, COL.Y3, COL.W][i];
      put(mx, my, c);
      put(mx + 1, my, c);
      put(mx, my + 1, c);
    }
    flush(COL.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_music_notes_flow_16bit;
},
function(){
const fx_shield_block_16bit = (() => {
  const N = 68;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#161936",
    D0: "#173068",
    D1: "#1c4a94",
    B0: "#246bc2",
    B1: "#3694e8",
    C0: "#58c0ff",
    C1: "#92e4ff",
    C2: "#c8f4ff",
    W: "#ffffff"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) {
          main[i] = layer[i];
          continue;
        }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function hexDist(dx, dy) {
    // Pointy-top hexagon distance normalized so edge midpoint is 1
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    return Math.max(ax * 0.866025 + ay * 0.5, ay);
  }

  function flatHexDist(dx, dy) {
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    return Math.max(ax, ax * 0.5 + ay * 0.866025);
  }

  function drawLine(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n;
      const y = y0 + (y1 - y0) * i / n;
      if (w <= 1) put(x, y, c);
      else {
        put(x, y, c);
        put(x + 1, y, c);
        put(x, y + 1, c);
      }
    }
  }

  // Honeycomb mini-cell distance for authentic energy shield texture
  function honeycombEdge(px, py, size) {
    const h = size * 1.732;
    const w = size * 1.5;
    const q1x = ((px % w) + w) % w - w * 0.5;
    const q1y = ((py % h) + h) % h - h * 0.5;
    const d1 = flatHexDist(q1x, q1y);
    const q2x = (((px + w * 0.5) % w) + w) % w - w * 0.5;
    const q2y = (((py + h * 0.5) % h) + h) % h - h * 0.5;
    const d2 = flatHexDist(q2x, q2y);
    const m = Math.min(d1, d2);
    return m / (size * 0.866);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const recoil = Math.round(Math.sin(p * Math.PI * 2) * 1.4);
    const cx = 34;
    const cy = 34 + recoil;

    // Two staggered expanding hexagonal ripple rings radiating outward
    const r1 = 5 + ((f) % 18) / 18 * 19;
    const r2 = 5 + ((f + 9) % 18) / 18 * 19;

    // Shield outer crystal silhouette (pointy-top hexagon, balanced radius ~20.5px)
    const R = 20.5;
    const sweepPos = ((f / PERIOD) * 70) - 35;
    for (let y = 9; y <= 59; y++) {
      for (let x = 9; x <= 59; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d = hexDist(dx * 1.03, dy * 0.96);
        if (d > R) continue;
        // Metallic crystal outer bevel frame
        if (d >= R - 3.3) {
          const upper = -dx * 0.55 - dy * 0.8 > 0;
          const midBand = d >= R - 2.1 && d <= R - 1.1;
          if (midBand) {
            put(x, y, upper ? COL.W : COL.C0);
          } else if (d > R - 1.1) {
            put(x, y, upper ? COL.C1 : COL.D1);
          } else {
            put(x, y, upper ? COL.C0 : COL.D0);
          }
          continue;
        }
        // Faceted glowing energy interior
        const hc = honeycombEdge(dx, dy, 5.5);
        const normD = d / (R - 3.3);
        let c;
        // Upper-left bright crystal gradient
        const light = -0.35 * (dx / R) - 0.5 * (dy / R) + (1 - normD) * 0.45;
        if (light > 0.55) c = COL.B1;
        else if (light > 0.25) c = COL.B0;
        else if (light > -0.05) c = COL.D1;
        else c = COL.D0;

        // Crisp translucent-illusion honeycomb lattice lines
        if (hc > 0.78 && hc < 0.92) {
          c = normD < 0.55 ? COL.C0 : COL.B1;
        }

        // Expanding hexagonal ripples bouncing impact outward
        const dr1 = Math.abs(d - r1);
        const dr2 = Math.abs(d - r2);
        if (dr1 < 1.5 && r1 < R - 3.6) {
          c = dr1 < 0.65 && r1 < 14 ? COL.W : (r1 < 16 ? COL.C2 : COL.C0);
        } else if (dr2 < 1.4 && r2 < R - 3.6) {
          c = dr2 < 0.6 && r2 < 12 ? COL.C2 : (r2 < 16 ? COL.C1 : COL.B1);
        }

        // Sweeping diagonal crystal sheen across face
        const diag = (dx * 0.75 + dy * 0.66) - sweepPos;
        if (diag > -2.5 && diag < 2.5 && ((x + y) % 2 === 0 || Math.abs(diag) < 1.1)) {
          c = Math.abs(diag) < 1.0 ? COL.C2 : COL.C1;
        }

        // Bright central impact core flash
        const coreD = hexDist(dx, dy);
        const pulseCore = 3.2 + Math.sin(p * Math.PI * 4) * 1.4;
        if (coreD < pulseCore) {
          c = coreD < pulseCore * 0.55 ? COL.W : COL.C2;
        }

        put(x, y, c);
      }
    }
    flush(COL.K);

    // Outer detached floating hexagonal guard flare arcs / chevron sparks on 6 corners
    const sparkWave = 0.5 + 0.5 * Math.sin(p * Math.PI * 4);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI * 0.5;
      const rIn = 22.0 + sparkWave * 1.1;
      const rOut = rIn + (i % 2 === 0 ? 2.6 : 2.0);
      const sx0 = cx + Math.cos(a) * rIn;
      const sy0 = cy + Math.sin(a) * rIn;
      const sx1 = cx + Math.cos(a) * rOut;
      const sy1 = cy + Math.sin(a) * rOut;
      drawLine(sx0, sy0, sx1, sy1, sparkWave > 0.55 ? COL.W : COL.C1, 1.5);
    }
    // Crisp central cross-star glint right where the attack is deflected
    const starR = Math.round(5 + Math.sin(p * Math.PI * 4) * 2.2);
    for (let i = -starR; i <= starR; i++) {
      put(cx + i, cy, Math.abs(i) <= 2 ? COL.W : COL.C2);
      put(cx, cy + i, Math.abs(i) <= 2 ? COL.W : COL.C2);
    }
    for (let i = -2; i <= 2; i++) {
      put(cx + i, cy + i, Math.abs(i) <= 1 ? COL.W : COL.C1);
      put(cx + i, cy - i, Math.abs(i) <= 1 ? COL.W : COL.C1);
    }
    flush(COL.D1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_shield_block_16bit;
},
function(){
const fx_portal_swirl_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#160a26",
    V0: "#241046",
    V1: "#3e1b78",
    V2: "#642cb8",
    M0: "#9844e6",
    M1: "#c678ff",
    B0: "#3c68e8",
    C0: "#5cb8ff",
    C1: "#9ae8ff",
    W: "#f4fcff"
  };

  const BAYER = [
    0, 8, 2, 10,
    12, 4, 14, 6,
    3, 11, 1, 9,
    15, 7, 13, 5
  ];

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) {
          main[i] = layer[i];
          continue;
        }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawSpark(cx, cy, r, coreCol, haloCol) {
    cx = Math.round(cx);
    cy = Math.round(cy);
    put(cx, cy, coreCol);
    if (r >= 2) {
      put(cx - 1, cy, haloCol);
      put(cx + 1, cy, haloCol);
      put(cx, cy - 1, haloCol);
      put(cx, cy + 1, haloCol);
    }
    if (r >= 3) {
      put(cx - 2, cy, haloCol);
      put(cx + 2, cy, haloCol);
      put(cx, cy - 2, haloCol);
      put(cx, cy + 2, haloCol);
    }
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const rot = p * Math.PI * 2;
    const cx = 34;
    const cy = 34;
    const RAMP = [COL.V0, COL.V1, COL.V2, COL.M0, COL.B0, COL.C0, COL.C1, COL.W];

    // Main swirling warp vortex body with 4 logarithmic spiral tendrils
    for (let y = 6; y <= 62; y++) {
      for (let x = 6; x <= 62; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy);
        if (r > 27.5) continue;
        const ang = Math.atan2(dy, dx);
        // Slightly undulating outer spiral rim so silhouette reads as dynamic energy
        const rimWave = Math.sin(ang * 4 - rot * 2) * 2.4 + Math.cos(ang * 8 + rot) * 0.9;
        const maxR = 24.4 + rimWave;
        if (r > maxR) continue;

        // 4-arm swirling vortex pulling inward
        const spiralArg = ang * 4 + r * 0.28 - rot * 2;
        const arm = 0.5 + 0.5 * Math.sin(spiralArg);
        const secondary = 0.5 + 0.5 * Math.cos(ang * 4 + r * 0.16 - rot * 2 + 1.0);
        const centerPull = Math.max(0, 1 - r / maxR);
        // Deep vortex eye right in the middle
        if (r < 4.2 + Math.sin(rot * 2) * 0.4) {
          put(x, y, r < 1.8 ? COL.W : (r < 2.9 ? COL.C1 : COL.K));
          continue;
        }
        // Energy value from spiral arm + inner brightness
        let val = arm * 0.62 + secondary * 0.16 + centerPull * 0.42 - (r / maxR) * 0.28;
        // Highlight leading edges of spiral arms in bright magenta/cyan
        const dither = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.14;
        const idx = Math.floor((val + dither) * RAMP.length);
        let c = RAMP[Math.max(0, Math.min(RAMP.length - 1, idx))];
        // Add magenta sheen ribbon on trailing side of purple arms
        if (arm > 0.68 && secondary < 0.42 && r > 10 && r < 21) {
          c = COL.M1;
        }
        // Outer dark royal rim transition
        if (r > maxR - 1.5 && arm < 0.55) c = COL.V0;
        put(x, y, c);
      }
    }
    flush(COL.K);

    // Orbiting mana motes spiraling smoothly inward into the portal core
    for (let i = 0; i < 8; i++) {
      const life = ((p + i / 8) % 1);
      const radius = 26.8 * (1 - life * 0.78);
      const angle = i * 2.399 + life * 4.5 + rot * 0.5;
      const sx = cx + Math.cos(angle) * radius;
      const sy = cy + Math.sin(angle) * radius;
      const size = life > 0.15 && life < 0.7 ? (i % 2 === 0 ? 3 : 2) : 1;
      const core = i % 2 === 0 ? COL.W : COL.C1;
      const halo = i % 2 === 0 ? COL.C0 : COL.M1;
      drawSpark(sx, sy, size, core, halo);
    }
    flush(COL.K);

    // Bright pulsing center star cross glint
    const cr = Math.round(3 + Math.sin(rot * 2) * 1);
    for (let i = -cr; i <= cr; i++) {
      put(cx + i, cy, Math.abs(i) <= 1 ? COL.W : COL.C1);
      put(cx, cy + i, Math.abs(i) <= 1 ? COL.W : COL.C1);
    }
    flush(COL.B0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fx_portal_swirl_16bit;
},
function(){
const bld_cafe_corner_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#251728",
    // Brick wall
    BR0: "#58241c", BR1: "#823828", BR2: "#aa5236", BR3: "#cc704c",
    // Stone base & chimney trim
    ST0: "#484458", ST1: "#6a687c", ST2: "#908ea4", ST3: "#bbb9cc",
    // Roof slate-brown
    RF0: "#342228", RF1: "#52363c", RF2: "#724c50", RF3: "#946868",
    // Forest green awning
    GN0: "#143828", GN1: "#225c42", GN2: "#348860", GN3: "#54b482",
    AW: "#f4ead2", AWS: "#d4c4a4",
    // Wood door & frames
    WD0: "#3c2016", WD1: "#623622", WD2: "#8a5032", WD3: "#b27048",
    // Warm cafe windows
    GL0: "#c86820", GL1: "#f2a034", GL2: "#ffd668", GL3: "#fff6be",
    // Mug sign & brass
    GD0: "#9a6416", GD1: "#d8a02e", GD2: "#ffda64",
    CP0: "#c8c0b4", CP1: "#f2ece2", CP2: "#ffffff", CF: "#5c2e1c",
    // Foliage
    LF0: "#1c4a26", LF1: "#30783a", LF2: "#56aa4e", LF3: "#8ed66e",
    // Steam
    SM0: "#9892b4", SM1: "#e6ebff", SM2: "#ffffff"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function drawSign(cx, cy, sway) {
    // Hanging brass chain/bracket arm
    rect(48, 34, 12, 2, COL.WD0);
    rect(48, 34, 11, 1, COL.GD1);
    put(58, 33, COL.GD2);
    // Swinging coffee mug plaque
    const ox = Math.round(Math.sin(sway) * 1.5);
    const px = 50 + ox, py = 38;
    // Two hanging rings
    put(px + 2, 36, COL.GD1); put(px + 6, 36, COL.GD1);
    put(px + 2, 37, COL.GD0); put(px + 6, 37, COL.GD0);
    // Plaque board
    rect(px, py, 9, 10, (x, y, i, j) => {
      if (i === 0 || j === 0 || i === 8 || j === 9) return (i + j < 9) ? COL.GD2 : COL.GD0;
      return COL.GN1;
    });
    // Tiny cute mug icon inside plaque
    rect(px + 2, py + 4, 4, 4, COL.CP1);
    rect(px + 2, py + 4, 2, 3, COL.CP2);
    rect(px + 2, py + 7, 4, 1, COL.CP0);
    rect(px + 3, py + 4, 2, 1, COL.CF);
    put(px + 6, py + 5, COL.CP1);
    put(px + 6, py + 6, COL.CP0);
    put(px + 3, py + 2, COL.SM2);
    put(px + 4, py + 1 + (Math.round(sway * 2) & 1), COL.SM1);
    flush(COL.K);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;

    // Ground stone step shadow pad
    ell(31, 59, 22, 2.5, (x, y, u, v) => v > 0.2 ? COL.ST0 : COL.ST1);
    flush(COL.K);

    // Brick chimney rising upper-left behind roof
    rect(15, 13, 7, 11, (x, y, i, j) => {
      if (j % 3 === 0) return COL.BR0;
      const shift = (Math.floor(j / 3) % 2) * 2;
      if ((i + shift) % 4 === 0) return COL.BR0;
      return i < 2 ? COL.BR3 : (i < 5 ? COL.BR2 : COL.BR1);
    });
    rect(14, 12, 9, 2, (x, y, i, j) => j === 0 ? COL.ST3 : COL.ST1);
    flush(COL.K);

    // Main brick cafe building body
    rect(10, 25, 39, 34, (x, y, i, j) => {
      // Lower cobblestone plinth
      if (j >= 29) {
        if (j === 29) return COL.ST3;
        if (j === 31 || (i + (j >= 32 ? 2 : 0)) % 5 === 0) return COL.ST0;
        return i < 20 ? COL.ST2 : COL.ST1;
      }
      // Corner stone quoins
      if ((i <= 2 || i >= 36) && Math.floor(j / 3) % 2 === 0) {
        if (j % 3 === 0) return COL.ST0;
        return i <= 2 ? COL.ST2 : COL.ST1;
      }
      // Textured brick courses
      if (j % 3 === 0) return COL.BR0;
      const shift = (Math.floor(j / 3) % 2) * 3;
      if ((i + shift) % 6 === 0) return COL.BR0;
      const shade = i * 0.025 + j * 0.015;
      if (shade < 0.45) return COL.BR3;
      if (shade < 0.95) return COL.BR2;
      return COL.BR1;
    });
    // Left warm side edge shadow trim & right dark edge
    rect(46, 25, 3, 29, (x, y, i, j) => j % 3 === 0 ? COL.BR0 : COL.BR0);
    rect(46, 25, 2, 29, (x, y, i, j) => j % 3 === 0 ? COL.BR0 : COL.BR1);
    flush(COL.K);

    // Sloped slate-brown upper roof with overlapping shingles
    for (let j = 0; j < 13; j++) {
      const x0 = 14 - Math.floor(j * 0.45);
      const x1 = 44 + Math.floor(j * 0.45);
      for (let x = x0; x <= x1; x++) {
        const ridge = j <= 1;
        const rowH = j % 3;
        const shift = (Math.floor(j / 3) % 2) * 3;
        let c;
        if (ridge) c = j === 0 ? COL.RF3 : COL.RF2;
        else if (rowH === 2) c = COL.RF0;
        else if ((x + shift) % 6 === 0) c = COL.RF0;
        else c = x < 28 ? COL.RF3 : (x < 40 ? COL.RF2 : COL.RF1);
        put(x, 15 + j, c);
      }
    }
    // Roof eave trim rail
    rect(8, 27, 43, 2, (x, y, i, j) => j === 0 ? COL.WD2 : COL.WD0);
    flush(COL.K);

    // Small cute upper gable dormer pane with soft amber glow
    rect(25, 19, 9, 7, COL.WD1);
    rect(26, 20, 7, 5, (x, y, i, j) => {
      if (i === 3) return COL.WD0;
      const flicker = Math.sin(p * Math.PI * 2) > 0.3 ? 1 : 0;
      return j < 2 ? (flicker ? COL.GL3 : COL.GL2) : COL.GL1;
    });
    rect(24, 18, 11, 1, COL.RF3);
    rect(24, 26, 11, 1, COL.WD2);
    flush(COL.K);

    // Cafe wooden front door (left side)
    rect(14, 41, 10, 17, COL.WD0);
    rect(15, 42, 8, 16, (x, y, i, j) => {
      if (j < 7) {
        if (i === 3 || i === 4) return COL.WD1;
        return j < 3 ? COL.GL2 : COL.GL1;
      }
      if (j === 7) return COL.WD2;
      return i < 2 ? COL.WD3 : (i > 5 ? COL.WD1 : COL.WD2);
    });
    put(21, 50, COL.GD2); put(21, 51, COL.GD1);
    // Stone entry step
    rect(13, 57, 12, 2, (x, y, i, j) => j === 0 ? COL.ST3 : COL.ST1);
    flush(COL.K);

    // Wide cozy corner cafe display glass (right side)
    const warmPulse = Math.sin(p * Math.PI * 4) * 0.5 + 0.5;
    rect(27, 41, 17, 12, COL.WD0);
    rect(28, 42, 15, 10, (x, y, i, j) => {
      if (i === 7) return COL.WD1;
      if (j === 5) return COL.WD0;
      // Glowing warm interior with subtle glint
      if (i + j < 5) return COL.GL3;
      if (j < 4) return warmPulse > 0.45 && (i === 2 || i === 11) ? COL.GL3 : COL.GL2;
      if (j < 7) return COL.GL1;
      return COL.GL0;
    });
    // Tiny silhouette cup & lamp inside glass
    rect(31, 49, 2, 2, COL.CP1);
    rect(38, 44, 2, 2, COL.GL3);
    rect(39, 42, 1, 2, COL.WD0);
    // Cafe pane sill
    rect(26, 52, 19, 2, (x, y, i, j) => j === 0 ? COL.ST3 : COL.ST1);
    flush(COL.K);

    // Striped forest-green & cream scalloped awning across storefront
    for (let j = 0; j < 7; j++) {
      const y = 34 + j;
      const x0 = 10 - Math.floor(j * 0.35);
      const x1 = 49 + Math.floor(j * 0.25);
      for (let x = x0; x <= x1; x++) {
        const stripe = Math.floor((x - 8) / 4) % 2 === 0;
        if (j === 6 && (x - 8) % 4 === 0) continue; // Scalloped hem gap
        let c;
        if (stripe) c = j < 2 ? COL.GN3 : (j < 5 ? COL.GN2 : COL.GN1);
        else c = j < 4 ? COL.AW : COL.AWS;
        if (j === 6) c = stripe ? COL.GN0 : COL.AWS;
        put(x, y, c);
      }
    }
    flush(COL.K);

    // Cute potted greenery left of door & side planter flowers
    rect(9, 55, 4, 4, (x, y, i, j) => j === 0 ? COL.BR3 : COL.BR1);
    ell(11, 52, 3, 2.5, (x, y, u, v) => v < -0.2 ? COL.LF3 : (u < 0 ? COL.LF2 : COL.LF1));
    flush(COL.K);

    // Tiny potted plant on right corner sill
    ell(45, 53, 2.5, 2.2, (x, y, u, v) => v < -0.2 ? COL.LF2 : COL.LF0);
    rect(43, 55, 4, 4, (x, y, i, j) => j === 0 ? COL.BR3 : COL.BR1);
    flush(COL.K);

    // Swinging coffee mug shop sign on right wall
    drawSign(54, 42, Math.sin(p * Math.PI * 2) * 0.7);

    // Rising gentle coffee-scented steam puffs curling over roof
    for (let k = 0; k < 3; k++) {
      const life = (p + k / 3) % 1;
      const sy = 11 - life * 2.2;
      const sx = 19 + life * 8.5 + Math.sin(life * Math.PI * 2 + k * 2.1) * 1.4;
      const rad = life < 0.72 ? 1.5 + Math.sin(life * Math.PI) * 1.0 : 1.0;
      ell(sx, sy, rad, rad * 0.8, (x, y, u, v) => v < 0 ? COL.SM2 : COL.SM1);
    }
    flush(COL.SM0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_cafe_corner_16bit;
},
function(){
const bld_book_store_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#251728",
    // Warm plaster walls
    PL0: "#bfa280", PL1: "#dec6a4", PL2: "#f4e6cc", PL3: "#fff7e8",
    // Dark oak timber
    WD0: "#341e14", WD1: "#583420", WD2: "#7d4e30", WD3: "#a67048",
    // Slate blue roof
    RF0: "#1e2642", RF1: "#303e68", RF2: "#485c94", RF3: "#6b82bc",
    // Deep navy awning + gold trim
    NV0: "#101a3a", NV1: "#1c2e60", NV2: "#2c4688", NV3: "#4868b0",
    GD0: "#986416", GD1: "#d8a02e", GD2: "#ffdc6c",
    // Cobblestone base
    ST0: "#484458", ST1: "#6a687c", ST2: "#9290a6", ST3: "#bcbad0",
    // Warm glowing interior
    GL0: "#c0621e", GL1: "#ea9a32", GL2: "#ffd262", GL3: "#fff6c2",
    // Colorful book spines
    BK_R: "#d63846", BK_B: "#3a7ce0", BK_G: "#38a05c", BK_Y: "#f0b42c", BK_P: "#9a48c8",
    // Sign pages & foliage
    PG: "#fffaf0", PGS: "#d8cfbc",
    LF0: "#1c4a2a", LF1: "#2e7840", LF2: "#56aa58",
    SP: "#fff29c"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function drawOpenBookSign(sway, glow) {
    // Brass bracket arm mounted on upper-left wall
    rect(7, 29, 13, 2, COL.WD0);
    rect(7, 29, 12, 1, COL.GD1);
    put(8, 28, COL.GD2);
    const ox = Math.round(Math.sin(sway) * 1.2);
    const bx = 6 + ox, by = 33;
    put(bx + 2, 31, COL.GD1); put(bx + 8, 31, COL.GD1);
    put(bx + 2, 32, COL.GD0); put(bx + 8, 32, COL.GD0);
    // Open book cover backing (rich blue/gold)
    rect(bx, by, 11, 8, (x, y, i, j) => {
      if (j === 7) return COL.NV0;
      if (i === 5) return COL.GD0;
      return glow > 0.65 && (i === 0 || i === 10 || j === 0) ? COL.GD2 : COL.NV2;
    });
    // Left and right cream pages
    rect(bx + 1, by + 1, 4, 5, (x, y, i, j) => j === 2 || j === 4 ? COL.PGS : (glow > 0.65 ? COL.SP : COL.PG));
    rect(bx + 6, by + 1, 4, 5, (x, y, i, j) => j === 2 || j === 4 ? COL.PGS : (glow > 0.65 ? COL.SP : COL.PG));
    // Gold ribbon bookmark peeking down
    put(bx + 5, by + 7, COL.BK_R);
    put(bx + 5, by + 8, COL.BK_R);
    flush(COL.K);

    // Subtle sparkle beside glowing book sign
    if (glow > 0.72) {
      put(bx - 1, by - 1, COL.SP);
      put(bx + 11, by + 2, COL.SP);
      flush(COL.GD1);
    }
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const warm = 0.5 + 0.5 * Math.sin(p * Math.PI * 2);
    const signGlow = 0.5 + 0.5 * Math.sin(p * Math.PI * 4 - 0.6);

    // Subtle stone curb pad
    rect(13, 59, 46, 3, (x, y, i, j) => j === 0 ? COL.ST2 : COL.ST0);
    flush(COL.K);

    // Main timber-framed warm plaster facade
    rect(17, 23, 39, 36, (x, y, i, j) => {
      if (j >= 32) {
        if (j === 32) return COL.ST3;
        return (i + (j >= 34 ? 2 : 0)) % 6 === 0 ? COL.ST0 : (i < 22 ? COL.ST2 : COL.ST1);
      }
      if (j < 12) {
        // Upper plaster with diagonal shadow
        if (i === 0 || i === 38 || i === 19 || j === 11) return COL.WD1;
        return i < 20 ? (j < 4 ? COL.PL3 : COL.PL2) : COL.PL1;
      }
      // Ground floor timber siding
      if (i % 8 === 0) return COL.WD0;
      return i < 20 ? COL.PL2 : PL1Or0(i);
    });
    function PL1Or0(i) { return i > 34 ? COL.PL0 : COL.PL1; }
    // Vertical timber corner posts
    rect(17, 23, 3, 31, (x, y, i) => i === 0 ? COL.WD3 : COL.WD1);
    rect(53, 23, 3, 31, (x, y, i) => i === 2 ? COL.WD0 : COL.WD1);
    // Horizontal beam separating upper floor
    rect(17, 33, 39, 2, (x, y, i, j) => j === 0 ? COL.WD2 : COL.WD0);
    flush(COL.K);

    // Gabled slate-blue shingle roof with dormer center peak
    for (let j = 0; j < 15; j++) {
      const span = Math.floor(j * 1.45);
      const x0 = Math.max(12, 36 - 8 - span);
      const x1 = Math.min(60, 36 + 8 + span);
      for (let x = x0; x <= x1; x++) {
        if (j === 0) { put(x, 10 + j, COL.GD2); continue; }
        const rowH = j % 3;
        const shift = (Math.floor(j / 3) % 2) * 3;
        let c;
        if (rowH === 2) c = COL.RF0;
        else if ((x + shift) % 5 === 0) c = COL.RF0;
        else c = x < 35 ? COL.RF3 : (x < 48 ? COL.RF2 : COL.RF1);
        put(x, 10 + j, c);
      }
    }
    // Gable timber trim edges
    rect(12, 24, 49, 2, (x, y, i, j) => j === 0 ? COL.WD3 : COL.WD0);
    flush(COL.K);

    // Upper floor warm dormer pane with arched top
    rect(30, 15, 13, 12, COL.WD1);
    rect(31, 16, 11, 10, (x, y, i, j) => {
      if (i === 5 || j === 5) return COL.WD0;
      if (j < 4 && warm > 0.35) return COL.GL3;
      return j < 6 ? COL.GL2 : COL.GL1;
    });
    // Tiny cute curtain corners inside upper pane
    rect(31, 16, 2, 4, COL.BK_R);
    rect(40, 16, 2, 4, COL.BK_R);
    rect(29, 14, 15, 1, COL.RF3);
    rect(29, 26, 15, 2, COL.WD2);
    flush(COL.K);

    // Small round attic pane accent
    ell(23, 29, 2.3, 2.3, (x, y, u, v) => v < 0 ? COL.GL3 : COL.GL1);
    ell(49, 29, 2.3, 2.3, (x, y, u, v) => v < 0 ? COL.GL3 : COL.GL1);
    flush(COL.WD0);

    // Wide display glass overflowing with colorful books!
    rect(20, 41, 21, 15, COL.WD0);
    rect(21, 42, 19, 13, (x, y, i, j) => {
      // Glowing warm interior wall & shelves behind books
      if (j === 5 || j === 10) return COL.WD2;
      if (j < 2) return warm > 0.35 ? COL.GL3 : COL.GL2;
      return j < 7 ? COL.GL2 : COL.GL1;
    });
    // Row 1 & Row 2 colorful tiny book spines
    const colors = [COL.BK_R, COL.BK_B, COL.BK_G, COL.BK_Y, COL.BK_P];
    for (let k = 0; k < 8; k++) {
      const bx = 22 + k * 2;
      const h1 = 3 + ((k * 3) % 2);
      const col1 = colors[k % colors.length];
      rect(bx, 47 - h1, 2, h1, (x, y, i, j) => j === 1 ? COL.GD2 : (i === 1 ? COL.WD0 : col1));
      const h2 = 3 + ((k + 1) % 2);
      const col2 = colors[(k + 2) % colors.length];
      rect(bx, 52 - h2, 2, h2, (x, y, i, j) => j === 1 ? COL.PG : (i === 1 ? COL.WD0 : col2));
    }
    // Lower front stack of open/flat books
    rect(23, 53, 5, 2, COL.BK_R);
    rect(24, 53, 3, 1, COL.PG);
    rect(31, 53, 6, 2, COL.BK_B);
    rect(32, 53, 4, 1, COL.GD2);
    // Crisp pane mullion + diagonal glass shine
    rect(30, 42, 1, 13, COL.WD0);
    for (let k = 0; k < 4; k++) {
      put(22 + k, 44 - Math.floor(k * 0.5), COL.GL3);
    }
    rect(19, 55, 23, 2, (x, y, i, j) => j === 0 ? COL.WD3 : COL.WD1);
    flush(COL.K);

    // Cozy oak entry door on right side with glass upper pane
    rect(43, 42, 9, 17, COL.WD0);
    rect(44, 43, 7, 15, (x, y, i, j) => {
      if (j < 6) {
        if (i === 3) return COL.WD0;
        return warm > 0.4 ? COL.GL3 : COL.GL2;
      }
      if (j === 6) return COL.WD3;
      return i < 2 ? COL.WD3 : (i > 4 ? COL.WD1 : COL.WD2);
    });
    put(49, 51, COL.GD2);
    rect(42, 58, 11, 2, (x, y, i, j) => j === 0 ? COL.ST3 : COL.ST1);
    flush(COL.K);

    // Deep navy scalloped awning with crisp gold fringe trim
    for (let j = 0; j < 7; j++) {
      const y = 35 + j;
      const x0 = 16 - Math.floor(j * 0.3);
      const x1 = 56 + Math.floor(j * 0.3);
      for (let x = x0; x <= x1; x++) {
        if (j === 6 && x % 3 === 0) continue;
        let c;
        if (j === 5) c = COL.GD1;
        else if (j === 6) c = COL.GD2;
        else {
          const stripe = Math.floor((x - 16) / 5) % 2 === 0;
          c = stripe ? (j < 2 ? COL.NV3 : COL.NV2) : COL.NV1;
        }
        put(x, y, c);
      }
    }
    flush(COL.K);

    // Charming potted shrub next to doorway
    rect(54, 55, 4, 4, (x, y, i, j) => j === 0 ? COL.WD3 : COL.WD1);
    ell(56, 53, 2.8, 2.4, (x, y, u, v) => v < -0.2 ? COL.LF2 : COL.LF1);
    flush(COL.K);

    // Swinging & softly glowing open-book shop sign on left wall
    drawOpenBookSign(Math.sin(p * Math.PI * 2) * 0.75, signGlow);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_book_store_16bit;
},
function(){
const bld_candy_shop_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#2d162c",
    // Pastel walls
    WL0: "#d6b098", WL1: "#f0d2bc", WL2: "#ffebd8", WL3: "#fff8f0",
    // Pink & white striped roof
    PK0: "#a8245e", PK1: "#dc4684", PK2: "#ff7cb0", PK3: "#ffb4d2",
    WH0: "#dcd0d6", WH1: "#f4ecf0", WH2: "#ffffff",
    // Mint trim & arched door
    MN0: "#1e6e64", MN1: "#36aa98", MN2: "#66dcc4", MN3: "#a8f6e4",
    // Sweet display & candy accents
    YL0: "#d08814", YL1: "#ffd03e", YL2: "#fff29a",
    SB: "#5ab8ff",
    GL0: "#a8446c", GL1: "#ff9cc4", GL2: "#ffe0ee",
    ST0: "#827894", ST1: "#aea4c0", ST2: "#d8d0e4",
    LF0: "#246e48", LF1: "#44aa6a", LF2: "#82de92"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function drawStar(cx, cy, r, c) {
    if (r < 1) return;
    r = Math.round(r);
    for (let i = -r; i <= r; i++) {
      put(cx + i, cy, i === 0 ? COL.WH2 : c);
      put(cx, cy + i, i === 0 ? COL.WH2 : c);
    }
    flush(COL.K);
  }

  function drawRoofCandySign(tilt) {
    const cx = 34, cy = 14;
    // Little mint candy post behind swirl lollipop
    rect(33, 18, 3, 5, COL.MN1);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    // Swirl lollipop disc on roof crest
    ell(cx, cy, 7.2, 6.2, (x, y) => {
      const dx = x - cx, dy = y - cy;
      const rx = dx * ca + dy * sa;
      const ry = -dx * sa + dy * ca;
      const ang = Math.atan2(ry, rx);
      const r = Math.hypot(rx, ry);
      const sw = Math.sin(ang * 2 + r * 0.85);
      if (sw > 0.05) return r < 2.2 ? COL.WH2 : (ry < 0 ? COL.PK3 : COL.PK2);
      return ry < 0 ? COL.WH2 : COL.WH1;
    });
    // Cute side candy bow knots
    for (const dir of [-1, 1]) {
      const bx = cx + dir * 8.2 * ca;
      const by = cy + dir * 8.2 * sa;
      ell(bx, by, 3.2, 3.4, (x, y, u, v) => v < 0 ? COL.YL2 : COL.YL1);
    }
    put(cx - 2, cy - 2, COL.WH2);
    flush(COL.K);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;
    const tilt = Math.sin(p * Math.PI * 2) * 0.24;

    // Pastel lavender stone sidewalk base
    ell(34, 60, 26, 2.8, (x, y, u, v) => v > 0.2 ? COL.ST0 : COL.ST2);
    flush(COL.K);

    // Cream pastel shop walls
    rect(12, 32, 44, 27, (x, y, i, j) => {
      if (j >= 23) {
        return j === 23 ? COL.ST2 : ((i % 7 === 0) ? COL.ST0 : COL.ST1);
      }
      // Subtle candy wall vertical paneling
      if (i % 6 === 0) return COL.WL1;
      if (i < 16) return COL.WL3;
      if (i > 34) return COL.WL1;
      return COL.WL2;
    });
    // Mint corner pilaster trims
    rect(11, 32, 3, 25, (x, y, i) => i === 0 ? COL.MN3 : COL.MN1);
    rect(54, 32, 3, 25, (x, y, i) => i === 2 ? COL.MN0 : COL.MN2);
    flush(COL.K);

    // Pink & white fairytale curved striped dome roof
    for (let y = 19; y <= 34; y++) {
      const t = (y - 19) / 15;
      const halfW = 14 + Math.pow(t, 0.72) * 14.5;
      for (let x = Math.round(34 - halfW); x <= Math.round(34 + halfW); x++) {
        // Scalloped frosting wave along bottom edge
        if (y >= 32 && Math.abs(((x - 10) % 6) - 2.5) > 2.0 && y === 34) continue;
        // Converging curved stripes from top apex
        const u = (x - 34) / Math.max(1, halfW);
        const stripe = Math.floor((u + 1.0) * 4.5) % 2 === 0;
        let c;
        if (stripe) {
          c = t < 0.28 ? COL.PK3 : (u < 0.3 ? COL.PK2 : COL.PK1);
          if (y === 33) c = COL.PK0;
        } else {
          c = u < 0.25 ? COL.WH2 : COL.WH1;
          if (y === 33) c = COL.WH0;
        }
        put(x, y, c);
      }
    }
    // Icing pearl rim dots along roof crest line
    for (let x = 14; x <= 54; x += 6) {
      put(x, 31, COL.YL2);
      put(x + 1, 31, COL.YL1);
    }
    flush(COL.K);

    // Arched mint doorway (center-left)
    rect(18, 44, 11, 15, COL.MN0);
    ell(23.5, 44, 5.5, 4.5, COL.MN0);
    rect(19, 44, 9, 14, (x, y, i, j) => {
      if (j < 5) return j < 2 ? COL.GL2 : COL.GL1;
      return i < 2 ? COL.MN3 : (i > 6 ? COL.MN1 : COL.MN2);
    });
    ell(23.5, 44, 4.5, 3.6, (x, y, u, v) => v < -0.2 ? COL.GL2 : COL.GL1);
    // Cute heart motif inside door glass
    put(22, 43, COL.PK2); put(24, 43, COL.PK2);
    rect(22, 44, 3, 1, COL.PK2); put(23, 45, COL.PK1);
    put(26, 52, COL.YL2); put(26, 53, COL.YL1);
    // Pink step
    rect(17, 58, 13, 2, (x, y, i, j) => j === 0 ? COL.PK3 : COL.PK1);
    flush(COL.K);

    // Wide display showcase glass filled with lollipops & macarons
    rect(33, 42, 18, 12, COL.MN0);
    rect(34, 43, 16, 10, (x, y, i, j) => j < 3 ? COL.GL2 : COL.GL1);
    // Pastel candies in the shop glass
    ell(37, 47, 2.2, 2.2, (x, y, u, v) => v < 0 ? COL.PK3 : COL.PK1);
    rect(37, 49, 1, 3, COL.WH2);
    ell(42, 48, 2.0, 2.0, (x, y, u, v) => v < 0 ? COL.YL2 : COL.YL1);
    rect(42, 50, 1, 2, COL.WH2);
    ell(47, 47, 2.2, 2.2, (x, y, u, v) => v < 0 ? COL.WH2 : COL.SB);
    rect(47, 49, 1, 3, COL.WH2);
    // Macaron row at glass bottom
    rect(35, 51, 3, 2, COL.PK2);
    rect(39, 51, 3, 2, COL.MN2);
    rect(44, 51, 3, 2, COL.YL1);
    // Crisp white diagonal shine on glass
    put(35, 44, COL.WH2); put(36, 44, COL.WH2); put(35, 45, COL.WH2);
    rect(32, 54, 20, 2, (x, y, i, j) => j === 0 ? COL.WH2 : COL.PK2);
    flush(COL.K);

    // Little striped mini-awning above display glass
    for (let j = 0; j < 4; j++) {
      for (let x = 31; x <= 53; x++) {
        if (j === 3 && x % 3 === 0) continue;
        const pink = Math.floor((x - 31) / 3) % 2 === 0;
        put(x, 38 + j, pink ? (j < 2 ? COL.PK2 : COL.PK1) : COL.WH2);
      }
    }
    flush(COL.K);

    // Cute side candy planter bushes with berry drops
    ell(10, 56, 3.2, 2.8, (x, y, u, v) => v < -0.2 ? COL.LF2 : COL.LF1);
    put(9, 55, COL.PK2); put(11, 56, COL.YL2);
    ell(57, 56, 3.2, 2.8, (x, y, u, v) => v < -0.2 ? COL.LF2 : COL.LF1);
    put(56, 55, COL.YL2); put(58, 56, COL.PK3);
    flush(COL.K);

    // Swaying lollipop sign mounted atop the roof
    drawRoofCandySign(tilt);

    // Twinkling fairytale stars floating around candy roof
    const s1 = Math.max(0, Math.sin(p * Math.PI * 2));
    const s2 = Math.max(0, Math.sin((p + 0.38) * Math.PI * 2));
    const s3 = Math.max(0, Math.sin((p + 0.72) * Math.PI * 2));
    drawStar(14, 15, Math.round(1 + s1 * 2.5), COL.YL2);
    drawStar(54, 17, Math.round(1 + s2 * 2.6), COL.PK3);
    drawStar(49, 10, Math.round(0.8 + s3 * 2.2), COL.YL1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_candy_shop_16bit;
},
function(){
const bld_train_station_mini_16bit = (() => {
  const N = 68;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  const PAL = {
    K: "#251728",
    // Nostalgic red pitched roof
    RD0: "#68141c", RD1: "#9c2226", RD2: "#cc3834", RD3: "#ee5c4c", RD4: "#ff8c78",
    // Wooden plank walls
    WD0: "#3e2416", WD1: "#6c4228", WD2: "#9a6842", WD3: "#c69262",
    // Cream upper plaster gable
    PL0: "#c8b294", PL1: "#e6d4b8", PL2: "#f8eedc",
    // Station clock
    CK0: "#6e4e1c", CK1: "#d8a83c", CKW: "#fffdf4", CKS: "#d8d6e4",
    // Platform stone
    ST0: "#48485a", ST1: "#6e6e84", ST2: "#9696ac", ST3: "#c2c2d6",
    // Ticket gate & lamp
    BK: "#1e1624",
    GL1: "#f4a438", GL2: "#ffda68", GL3: "#fff8c8",
    // Bench & greenery
    BN1: "#704224", BN2: "#a86c3c",
    LF0: "#1e4e2a", LF1: "#367c3e", LF2: "#60b454",
    FL: "#3a7ae0"
  };

  function to32(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const COL = {};
  for (const k in PAL) COL[k] = to32(PAL[k]);

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !c) return;
    layer[y * N + x] = c;
  }

  function flush(outlineCol) {
    for (let y = 2; y < N - 2; y++) {
      const row = y * N;
      for (let x = 2; x < N - 2; x++) {
        const i = row + x;
        if (layer[i]) { main[i] = layer[i]; continue; }
        if (outlineCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          main[i] = outlineCol;
        }
      }
    }
    layer.fill(0);
  }

  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) put(x + i, y + j, typeof fn === "function" ? fn(x + i, y + j, i, j) : fn);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) put(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }

  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function render(f) {
    main.fill(0);
    const p = f / PERIOD;

    // Stone station platform base
    rect(8, 56, 52, 5, (x, y, i, j) => {
      if (j === 0) return COL.ST3;
      if (j === 1) return COL.ST2;
      if (i % 8 === 0 || j === 3) return COL.ST0;
      return COL.ST1;
    });
    flush(COL.K);

    // Main wooden station building walls
    rect(12, 34, 44, 22, (x, y, i, j) => {
      // Horizontal cedar plank lines
      if (j % 3 === 0) return COL.WD0;
      if (i < 16) return COL.WD3;
      if (i > 34) return COL.WD1;
      return COL.WD2;
    });
    // Timber corner posts & eave brackets
    rect(11, 34, 3, 22, (x, y, i) => i === 0 ? COL.WD3 : COL.WD1);
    rect(54, 34, 3, 22, (x, y, i) => i === 2 ? COL.WD0 : COL.WD1);
    flush(COL.K);

    // Open central ticket gate entrance (archway with glowing lamp & booth)
    rect(18, 41, 16, 15, COL.BK);
    // Warm hanging station lamp inside gate
    rect(25, 41, 2, 2, COL.WD1);
    const glow = 0.5 + 0.5 * Math.sin(p * Math.PI * 2);
    ell(26, 44, 2.2, 2.0, (x, y, u, v) => v < 0 ? COL.GL3 : (glow > 0.4 ? COL.GL2 : COL.GL1));
    // Wooden ticket wicket counter rail inside left half
    rect(19, 49, 6, 7, COL.WD2);
    rect(19, 48, 7, 1, COL.WD3);
    // Cute silver wicket bars
    rect(21, 44, 1, 4, COL.ST2);
    rect(23, 44, 1, 4, COL.ST2);
    // Outer gate wooden pillars
    rect(17, 40, 2, 16, COL.WD3);
    rect(33, 40, 2, 16, COL.WD1);
    rect(17, 40, 18, 2, (x, y, i, j) => j === 0 ? COL.WD3 : COL.WD0);
    flush(COL.K);

    // Right side vintage waiting pane & wooden bench
    rect(39, 39, 12, 8, COL.WD0);
    rect(40, 40, 10, 6, (x, y, i, j) => {
      if (i === 5) return COL.WD0;
      return j < 3 ? COL.GL2 : COL.GL1;
    });
    rect(38, 47, 14, 1, COL.WD3);
    // Wooden station waiting bench along right wall
    rect(38, 52, 14, 2, COL.BN2);
    rect(38, 50, 14, 1, COL.BN1);
    rect(39, 54, 2, 2, COL.WD0);
    rect(49, 54, 2, 2, COL.WD0);
    flush(COL.K);

    // Wide red pitched shingle roof
    for (let j = 0; j < 18; j++) {
      const x0 = 15 - Math.floor(j * 0.42);
      const x1 = 53 + Math.floor(j * 0.42);
      for (let x = x0; x <= x1; x++) {
        const y = 18 + j;
        const row = j % 3;
        const shift = (Math.floor(j / 3) % 2) * 3;
        let c;
        if (j <= 1) c = COL.RD4;
        else if (row === 2) c = COL.RD0;
        else if ((x + shift) % 6 === 0) c = COL.RD0;
        else c = x < 30 ? COL.RD3 : (x < 46 ? COL.RD2 : COL.RD1);
        put(x, y, c);
      }
    }
    // Lower overhanging roof ridge shadow line
    rect(7, 35, 54, 2, (x, y, i, j) => j === 0 ? COL.RD0 : COL.WD0);
    flush(COL.K);

    // Central cream front gable triangle housing the station clock!
    for (let j = 0; j < 13; j++) {
      const hw = Math.floor(j * 1.15);
      for (let x = 26 - hw; x <= 26 + hw; x++) {
        if (j < 2 || Math.abs(x - 26) >= hw - 1) {
          put(x, 22 + j, COL.RD3);
        } else {
          put(x, 22 + j, x < 26 ? COL.PL2 : COL.PL1);
        }
      }
    }
    flush(COL.K);

    // Iconic round station clock mounted under the gable apex
    const cx = 26, cy = 30;
    ell(cx, cy, 4.9, 4.9, (x, y, u, v) => v < 0 ? COL.CK1 : COL.CK0);
    ell(cx, cy, 3.8, 3.8, (x, y, u, v) => v > 0.3 ? COL.CKS : COL.CKW);
    // Ticking minute & hour hands!
    const minAng = p * Math.PI * 2 - Math.PI * 0.5;
    const hrAng = p * Math.PI * 0.5 - Math.PI * 0.8;
    line(cx, cy, cx + Math.cos(minAng) * 3.0, cy + Math.sin(minAng) * 3.0, COL.K);
    line(cx, cy, cx + Math.cos(hrAng) * 2.0, cy + Math.sin(hrAng) * 2.0, COL.RD1);
    put(cx, cy, COL.K);
    flush(COL.K);

    // Cute rooftop finial pole & fluttering blue wind pennant!
    rect(25, 10, 2, 12, (x, y, i) => i === 0 ? COL.CK1 : COL.CK0);
    put(25, 9, COL.GL2); put(26, 9, COL.CK1);
    // Flowing wind flag waving seamlessly in the breeze
    for (let dx = 0; dx < 12; dx++) {
      const wave = Math.round(Math.sin(p * Math.PI * 2 - dx * 0.55) * (dx * 0.16));
      const h = Math.max(1, 5 - Math.floor(dx * 0.34));
      for (let dy = 0; dy < h; dy++) {
        put(27 + dx, 11 + dy + wave, dy === 0 ? COL.GL2 : COL.FL);
      }
    }
    flush(COL.K);

    // Little green countryside bush beside left corner
    ell(10, 54, 3.2, 2.8, (x, y, u, v) => v < -0.2 ? COL.LF2 : COL.LF1);
    flush(COL.K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bld_train_station_mini_16bit;
}
]);
