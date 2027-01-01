window.pixelBatch("9361-16bit",[
function(){
const sport_golf_ball_tee_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = col("#251728");
  const W = col("#fffefd");
  const BALL = [col("#6e7aa3"), col("#96a4cc"), col("#c3cde6"), col("#e4eaf8"), col("#f7f9ff"), W];
  const DIMP_SH = col("#8493bd");
  const DIMP_MD = col("#aeb9d8");
  const DIMP_HI = col("#ffffff");
  const TEE_DK = col("#5b0e1e");
  const TEE = [col("#7b1426"), col("#b41e30"), col("#e6353a"), col("#ff6254"), col("#ff9f8e")];
  const TEE_CUP = col("#3f0c18");
  const SPARK_Y = col("#ffe875");
  const SPARK_C = col("#d4f3ff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] - 7.5) / 28;
  }

  const dimples = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const total = 86;
  for (let i = 0; i < total; i++) {
    const y = 1 - (i / (total - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const th = golden * i;
    dimples.push([Math.cos(th) * r, y, Math.sin(th) * r]);
  }

  function put(target, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix <= N - 3 && iy <= N - 3) target[iy * N + ix] = c;
  }

  function composite(edgeCol, thick) {
    for (let y = 2; y <= N - 3; y++) {
      for (let x = 2; x <= N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) {
          buf[i] = layer[i];
          continue;
        }
        if (!edgeCol) continue;
        let hit = false;
        for (let k = 1; k <= thick && !hit; k++) {
          if (layer[i - k] || layer[i + k] || layer[i - k * N] || layer[i + k * N]) hit = true;
        }
        if (!hit && thick >= 2) {
          if (layer[i - N - 1] || layer[i - N + 1] || layer[i + N - 1] || layer[i + N + 1]) hit = true;
        }
        if (hit) buf[i] = edgeCol;
      }
    }
    layer.fill(0);
  }

  function drawTee(swayX) {
    const cx = 34;
    for (let y = 41; y <= 60; y++) {
      let half = 0;
      if (y <= 44) {
        const t = (y - 41) / 3;
        half = 10.2 - t * 2.1;
      } else if (y <= 48) {
        const t = (y - 44) / 4;
        half = 8.1 - Math.pow(t, 0.85) * 4.5;
      } else if (y <= 55) {
        const t = (y - 48) / 7;
        half = 3.6 - t * 0.9;
      } else {
        const t = (y - 55) / 5;
        half = 2.7 * (1 - t * 0.88);
      }
      const x0 = Math.floor(cx - half);
      const x1 = Math.ceil(cx + half);
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / Math.max(1, half);
        let shade = 0.56 - u * 0.44;
        if (y <= 42) shade += 0.12;
        if (y >= 44 && y <= 46) shade -= 0.14;
        if (y >= 54) shade -= 0.08;
        if (u < -0.35 && u > -0.68 && y >= 43 && y <= 55) shade += 0.22;
        const idx = Math.max(0, Math.min(TEE.length - 1, Math.floor((shade + dither(x, y) * 0.7) * TEE.length)));
        let c = TEE[idx];
        if (y === 41 && Math.abs(u) < 0.85) c = Math.abs(u + 0.35) < 0.45 ? TEE[4] : TEE_CUP;
        if (y === 42 && Math.abs(u) < 0.65 && Math.abs(swayX) <= 1) c = TEE_DK;
        if (y === 42 && u < -0.58 && u > -0.92) c = W;
        if (y === 43 && u > -0.68 && u < -0.38) c = W;
        if (y === 49 && u > -0.5 && u < -0.15) c = TEE[4];
        if (y >= 58 && u > 0.1) c = TEE_DK;
        put(layer, x, y, c);
      }
    }
    composite(K, 1);
  }

  function drawBall(cx, cy, R, rotY, rotX, sheenPhase) {
    const cyR = Math.cos(rotY), syR = Math.sin(rotY);
    const cxR = Math.cos(rotX), sxR = Math.sin(rotX);

    const pts = [];
    for (let i = 0; i < dimples.length; i++) {
      const p = dimples[i];
      const x1 = p[0] * cyR + p[2] * syR;
      const z1 = -p[0] * syR + p[2] * cyR;
      const y2 = p[1] * cxR - z1 * sxR;
      const z2 = p[1] * sxR + z1 * cxR;
      if (z2 > 0.08) pts.push([cx + x1 * R * 0.94, cy + y2 * R * 0.94, z2, x1, y2]);
    }

    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const dx = (x - cx) / R;
        const dy = (y - cy) / R;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const z = Math.sqrt(1 - d2);
        let light = 0.24 + 0.78 * Math.max(0, -0.46 * dx - 0.54 * dy + 0.7 * z);
        if (dy > 0.55) light += (dy - 0.55) * 0.28;
        if (d2 > 0.88 && dy > 0.25 && dx > 0.05) light -= 0.08;
        const idx = Math.max(0, Math.min(BALL.length - 1, Math.floor((light + dither(x, y) * 0.65) * BALL.length)));
        let c = BALL[idx];
        const rimX = dx + 0.42;
        const rimY = dy + 0.45;
        if (rimX * rimX + rimY * rimY < 0.095) c = W;
        const bandPos = dx * 0.78 + dy * 0.62 - sheenPhase;
        if (bandPos > -0.14 && bandPos < 0.09 && light > 0.42) c = W;
        if (dx > -0.68 && dx < -0.5 && dy > -0.25 && dy < 0.1 && z > 0.55) c = W;
        put(layer, x, y, c);
      }
    }

    for (let i = 0; i < pts.length; i++) {
      const [px, py, pz, nx, ny] = pts[i];
      if (pz < 0.22) continue;
      const ix = Math.round(px), iy = Math.round(py);
      if (ix < 3 || iy < 3 || ix >= N - 3 || iy >= N - 3) continue;
      const l = -0.46 * nx - 0.54 * ny + 0.7 * pz;
      const coreCol = l > 0.58 ? DIMP_MD : DIMP_SH;
      const hiCol = l > 0.48 ? DIMP_HI : BALL[3];
      const d = (ix - cx) * (ix - cx) + (iy - cy) * (iy - cy);
      if (d > (R - 2.2) * (R - 2.2)) continue;
      put(layer, ix, iy, coreCol);
      if (pz > 0.58 && l < 0.66) {
        put(layer, ix + 1, iy, DIMP_MD);
        put(layer, ix, iy + 1, DIMP_MD);
      }
      if (pz > 0.45 && l > 0.34) {
        put(layer, ix + 1, iy + 1, hiCol);
      }
      if (l > 0.75 && pz > 0.7) {
        put(layer, ix, iy, DIMP_MD);
      }
    }

    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = (x - cx) / R;
        const dy = (y - cy) / R;
        if (dx * dx + dy * dy <= 1 && dy < -0.22 && dy > -0.66 && dx < -0.15 && dx > -0.62) {
          const rx = dx + 0.4;
          const ry = dy + 0.44;
          if (rx * rx + ry * ry < 0.042) put(layer, x, y, W);
        }
      }
    }
    const bandDiag = sheenPhase;
    if (bandDiag > -1.0 && bandDiag < 0.9) {
      for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
        for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
          const dx = (x - cx) / R;
          const dy = (y - cy) / R;
          if (dx * dx + dy * dy > 0.85) continue;
          const u = dx * 0.72 + dy * 0.69;
          if (Math.abs(u - bandDiag) < 0.085 && (dx + dy) < 0.15) put(layer, x, y, W);
        }
      }
    }
    composite(K, 1);
  }

  function star(cx, cy, r, core, tip) {
    if (r <= 0) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      const c = Math.abs(i) === ir ? tip : core;
      put(layer, cx + i, cy, c);
      put(layer, cx, cy + i, c);
    }
    if (ir >= 3) {
      put(layer, cx - 1, cy - 1, core);
      put(layer, cx + 1, cy - 1, core);
      put(layer, cx - 1, cy + 1, core);
      put(layer, cx + 1, cy + 1, core);
    }
    composite(K, 1);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const t = f / 48;
    const phase = t * Math.PI * 2;
    const sway = Math.sin(phase) * 1.65;
    const lift = Math.abs(Math.sin(phase)) * 0.8;
    const cx = 34 + sway * 0.85;
    const cy = 24.5 - lift * 0.5;
    const rotY = Math.sin(phase) * 0.24;
    const rotX = Math.cos(phase * 2) * 0.08 - 0.12;
    const sheen = ((f % 24) / 24) * 3.0 - 1.5;

    drawTee(sway);
    drawBall(cx, cy, 18.2, rotY, rotX, sheen);

    const a = (f - 4 + 48) % 48;
    if (a < 10) star(54, 12, [0, 1, 2, 3, 4, 3, 2, 1, 1, 0][a], W, SPARK_Y);
    const b = (f - 22 + 48) % 48;
    if (b < 9) star(14, 16, [0, 1, 2, 3, 3, 2, 1, 1, 0][b], W, SPARK_C);
    const c = (f - 36 + 48) % 48;
    if (c < 8) star(47, 46, [0, 1, 2, 2, 2, 1, 0, 0][c], W, SPARK_Y);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return sport_golf_ball_tee_16bit;
},
function(){
const sport_bowling_strike_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = col("#251728");
  const W = col("#fffefd");
  const PIN = [col("#7b89b0"), col("#a7b5d6"), col("#d1dbf0"), col("#edf2fc"), W];
  const RED = [col("#6e1022"), col("#ae1c30"), col("#e6333c"), col("#ff6f61")];
  const BASE_SH = col("#5f6d94");
  const SPARK_Y = col("#ffe873");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] - 7.5) / 28;
  }

  function put(target, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix <= N - 3 && iy <= N - 3) target[iy * N + ix] = c;
  }

  function composite(edgeCol) {
    for (let y = 2; y <= N - 3; y++) {
      for (let x = 2; x <= N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) {
          buf[i] = layer[i];
          continue;
        }
        if (edgeCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          buf[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function pinHalfWidth(v) {
    if (v < 0) return 0;
    if (v < 0.14) {
      const t = v / 0.14;
      return 0.48 * Math.sqrt(Math.max(0, 1 - (1 - t) * (1 - t)));
    }
    if (v < 0.25) {
      const t = (v - 0.14) / 0.11;
      return 0.48 - 0.11 * Math.sin(t * Math.PI * 0.5);
    }
    if (v < 0.36) {
      const t = (v - 0.25) / 0.11;
      return 0.37 + 0.04 * Math.sin(t * Math.PI * 0.5);
    }
    if (v < 0.68) {
      const t = (v - 0.36) / 0.32;
      return 0.41 + 0.59 * Math.sin(t * Math.PI * 0.5);
    }
    if (v <= 1.0) {
      const t = (v - 0.68) / 0.32;
      return 1.0 - 0.42 * Math.pow(t, 1.35);
    }
    return 0;
  }

  function drawPin(bx, by, h, maxR, tilt, gleam) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const pad = Math.ceil(maxR + 4);
    for (let py = Math.floor(by - h - 4); py <= Math.ceil(by + 4); py++) {
      for (let px = Math.floor(bx - pad); px <= Math.ceil(bx + pad); px++) {
        const dx = px - bx;
        const dy = py - by;
        const lx = dx * ct + dy * st;
        const ly = -dx * st + dy * ct;
        const v = (ly + h) / h;
        if (v < 0 || v > 1.0) continue;
        const r = pinHalfWidth(v) * maxR;
        if (Math.abs(lx) > r) continue;
        const u = lx / Math.max(1, r);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let light = 0.22 + 0.78 * Math.max(0, -0.52 * u + 0.66 * z + (v < 0.14 ? 0.24 : 0));
        if (v > 0.88) light -= (v - 0.88) * 1.6;
        if (v > 0.18 && v < 0.28) light -= 0.08;
        if (u > 0.65 && v > 0.45 && v < 0.82) light += 0.1;

        const stripeCurve = v - 0.045 * (1 - u * u);
        const isStripe = (stripeCurve > 0.295 && stripeCurve < 0.345) || (stripeCurve > 0.382 && stripeCurve < 0.432);
        const isGleam = Math.abs(u + 0.46 - gleam * 0.25) < 0.18 && v > 0.08 && v < 0.84;

        let c;
        if (isStripe) {
          const ri = Math.max(0, Math.min(RED.length - 1, Math.floor((light + dither(px, py) * 0.45) * RED.length)));
          c = RED[ri];
          if (isGleam && u < -0.15) c = RED[3];
        } else {
          const wi = Math.max(0, Math.min(PIN.length - 1, Math.floor((light + dither(px, py) * 0.55) * PIN.length)));
          c = PIN[wi];
          if (isGleam) c = W;
        }
        if (v > 0.96) c = BASE_SH;
        if (v < 0.09 && u > -0.55 && u < -0.15) c = W;
        if (Math.abs(stripeCurve - 0.295) < 0.015 || Math.abs(stripeCurve - 0.382) < 0.015) {
          if (u > 0.45 && isStripe) c = RED[0];
        }
        put(layer, px, py, c);
      }
    }
    composite(K);
  }

  function star(cx, cy, r) {
    if (r <= 0) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      const c = Math.abs(i) === ir ? SPARK_Y : W;
      put(layer, cx + i, cy, c);
      put(layer, cx, cy + i, c);
    }
    if (ir >= 3) {
      put(layer, cx - 1, cy - 1, W);
      put(layer, cx + 1, cy - 1, W);
      put(layer, cx - 1, cy + 1, W);
      put(layer, cx + 1, cy + 1, W);
    }
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const bobL = Math.max(0, Math.sin(p)) * 1.8;
    const bobR = Math.max(0, Math.sin(p - 2.1)) * 1.8;
    const bobC = Math.max(0, Math.sin(p - 4.2)) * 2.1;

    const tiltL = Math.sin(p + 0.4) * 0.11 - 0.06;
    const tiltR = Math.sin(p - 1.7) * 0.11 + 0.06;
    const tiltC = Math.sin(p - 3.6) * 0.085;

    const gleamL = Math.sin(p) * 0.9;
    const gleamR = Math.sin(p - 1.8) * 0.9;
    const gleamC = Math.sin(p - 3.4) * 0.9;

    drawPin(21, 55 - bobL, 45, 9.6, tiltL, gleamL);
    drawPin(49, 55 - bobR, 45, 9.6, tiltR, gleamR);
    drawPin(35, 62 - bobC, 49, 10.6, tiltC, gleamC);

    const a = (f - 6 + 48) % 48;
    if (a < 9) star(14, 15, [0, 1, 2, 3, 3, 2, 1, 1, 0][a]);
    const b = (f - 28 + 48) % 48;
    if (b < 9) star(55, 16, [0, 1, 2, 3, 3, 2, 1, 1, 0][b]);
    const c = (f - 18 + 48) % 48;
    if (c < 8) star(35, 9, [0, 1, 2, 2, 2, 1, 0, 0][c]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return sport_bowling_strike_16bit;
},
function(){
const sport_boxing_gloves_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = col("#251728");
  const W = col("#fffefd");
  const RED = [col("#5a0d1c"), col("#911728"), col("#cf2330"), col("#f2413e"), col("#ff7a68"), col("#ffc2b5")];
  const CREAM = [col("#9aa0b8"), col("#cfd5e6"), col("#eef1f8"), W];
  const ROPE = [col("#9e8670"), col("#d9c2a6"), col("#f7ead6"), W];
  const GOLD = col("#ffe05c");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] - 7.5) / 28;
  }

  function put(target, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix <= N - 3 && iy <= N - 3) target[iy * N + ix] = c;
  }

  function composite(edgeCol) {
    for (let y = 2; y <= N - 3; y++) {
      for (let x = 2; x <= N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) {
          buf[i] = layer[i];
          continue;
        }
        if (edgeCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          buf[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function seg(x0, y0, x1, y1, r, palette) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const lum = 0.56 - (dx * 0.42 + dy * 0.5) / (r + 1);
            const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(lum * palette.length)));
            put(layer, cx + dx, cy + dy, palette[idx]);
          }
        }
      }
    }
  }

  function curveRope(pts, r) {
    for (let i = 0; i < pts.length - 1; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, ROPE);
    }
  }

  function ell(cx, cy, rx, ry, rot, palette, rimHi) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const rad = Math.ceil(Math.max(rx, ry) + 2);
    for (let py = Math.floor(cy - rad); py <= Math.ceil(cy + rad); py++) {
      for (let px = Math.floor(cx - rad); px <= Math.ceil(cx + rad); px++) {
        const dx = px - cx, dy = py - cy;
        const u = (dx * c + dy * s) / rx;
        const v = (-dx * s + dy * c) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const nx = u * c - v * s;
        const ny = u * s + v * c;
        let l = 0.24 + 0.78 * Math.max(0, -0.45 * nx - 0.58 * ny + 0.68 * z);
        if (rimHi && nx * -0.52 + ny * -0.62 > 0.58 && d2 < 0.72) l += 0.24;
        const idx = Math.max(0, Math.min(palette.length - 1, Math.floor((l + dither(px, py) * 0.45) * palette.length)));
        put(layer, px, py, palette[idx]);
      }
    }
  }

  function glove(side, pivotX, pivotY, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function xf(lx, ly) {
      return [pivotX + (lx * side) * ca - ly * sa, pivotY + (lx * side) * sa + ly * ca];
    }

    const wrist = xf(2.5, 22.5);
    ell(wrist[0], wrist[1], 8.2, 6.2, ang, RED, false);
    const band0 = xf(-5.2, 21.5);
    const band1 = xf(9.2, 21.5);
    seg(band0[0], band0[1], band1[0], band1[1], 2.2, CREAM);
    const cuffRim0 = xf(-5.0, 25.0);
    const cuffRim1 = xf(9.5, 25.0);
    seg(cuffRim0[0], cuffRim0[1], cuffRim1[0], cuffRim1[1], 1.2, RED[0]);
    composite(K);

    const fist = xf(1.5, 36.5);
    const knuc = xf(2.0, 41.5);
    ell(fist[0], fist[1], 12.2, 13.0, ang + side * 0.14, RED, true);
    ell(knuc[0], knuc[1], 10.0, 8.2, ang + side * 0.14, RED, false);

    for (let k = -2; k <= 2; k++) {
      const p0 = xf(6.8 - k * 0.5, 30.5 + k * 2.2);
      const p1 = xf(4.6 - k * 0.5, 31.2 + k * 2.2);
      seg(p0[0], p0[1], p1[0], p1[1], 0.85, Math.abs(k) <= 1 ? W : RED[5]);
    }
    const crease0 = xf(-4.5, 33.5);
    const crease1 = xf(-3.2, 42.5);
    seg(crease0[0], crease0[1], crease1[0], crease1[1], 0.9, RED[0]);
    composite(K);

    const thumb = xf(-8.8, 34.5);
    ell(thumb[0], thumb[1], 5.4, 8.0, ang - side * 0.25, RED, true);
    const tHi0 = xf(-10.0, 31.0);
    const tHi1 = xf(-10.6, 35.0);
    seg(tHi0[0], tHi0[1], tHi1[0], tHi1[1], 0.8, W);
    composite(K);

    const l0 = xf(-0.6, 19.2), l1 = xf(4.8, 24.0);
    const l2 = xf(4.8, 19.2), l3 = xf(-0.6, 24.0);
    seg(l0[0], l0[1], l1[0], l1[1], 0.75, CREAM);
    seg(l2[0], l2[1], l3[0], l3[1], 0.75, CREAM);
    composite(K);
  }

  function impact(cx, cy, r) {
    if (r <= 0) return;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7]];
    for (let i = 0; i < dirs.length; i++) {
      const [dx, dy] = dirs[i];
      const d = (i < 4 ? r : r * 0.7);
      put(layer, cx + dx * d, cy + dy * d, i % 2 ? W : GOLD);
      if (d > 2) put(layer, cx + dx * (d - 1.3), cy + dy * (d - 1.3), GOLD);
    }
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const swing = Math.sin(p);
    const angL = -0.22 - swing * 0.17;
    const angR = 0.22 + swing * 0.17;

    const anchorX = 35, anchorY = 10;
    const cuffLx = anchorX + Math.sin(-angL) * 19 - 2;
    const cuffLy = anchorY + Math.cos(angL) * 19;
    const cuffRx = anchorX + Math.sin(-angR) * 19 + 2;
    const cuffRy = anchorY + Math.cos(angR) * 19;

    curveRope([
      [anchorX - 11, anchorY + 13],
      [anchorX - 11, anchorY + 5],
      [anchorX - 6, anchorY + 0],
      [anchorX, anchorY - 1],
      [anchorX + 6, anchorY + 0],
      [anchorX + 11, anchorY + 5],
      [anchorX + 11, anchorY + 13]
    ], 1.25);
    curveRope([[anchorX - 11, anchorY + 13], [cuffLx, cuffLy]], 1.2);
    curveRope([[anchorX + 11, anchorY + 13], [cuffRx, cuffRy]], 1.2);
    curveRope([
      [anchorX - 11, anchorY + 12],
      [anchorX - 15, anchorY + 15],
      [anchorX - 16, anchorY + 19]
    ], 0.85);
    curveRope([
      [anchorX + 11, anchorY + 12],
      [anchorX + 15, anchorY + 15],
      [anchorX + 16, anchorY + 19]
    ], 0.85);
    composite(K);

    glove(-1, anchorX - 2, anchorY + 2, angL);
    glove(1, anchorX + 2, anchorY + 2, angR);

    if (f >= 32 && f <= 41) {
      const k = Math.sin(((f - 32) / 9) * Math.PI);
      impact(35, 47, 2.2 + k * 4.2);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return sport_boxing_gloves_16bit;
},
function(){
const sport_kickboard_swim_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = col("#251728");
  const W = col("#fffefd");
  const BOARD = [col("#154f94"), col("#1f7fd4"), col("#42b8f5"), col("#85e0ff"), col("#cff6ff")];
  const SIDE = [col("#0d3366"), col("#165ca6"), col("#2d94d6")];
  const STRIPE = [col("#0d58a3"), col("#1d92e0"), col("#a8eeff"), W];
  const WATER = [col("#0a4887"), col("#1774c9"), col("#35b2f7"), col("#8ae9ff"), W];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] - 7.5) / 30;
  }

  function put(target, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix <= N - 3 && iy <= N - 3) target[iy * N + ix] = c;
  }

  function composite(edgeCol) {
    for (let y = 2; y <= N - 3; y++) {
      for (let x = 2; x <= N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) {
          buf[i] = layer[i];
          continue;
        }
        if (edgeCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          buf[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function inBoard(lx, ly) {
    if (ly < -22 || ly > 20) return false;
    const t = (ly + 22) / 42;
    const maxW = ly < -6
      ? 10.5 + 8.5 * Math.sqrt(Math.max(0, 1 - Math.pow((ly + 6) / 16, 2)))
      : 19.0 - (t - 0.38) * 3.5;
    if (ly > 14) {
      const cx = maxW - 5.5;
      const cy = 20 - 5.5;
      if (Math.abs(lx) > cx) {
        const dx = Math.abs(lx) - cx;
        const dy = ly - cy;
        return dx * dx + dy * dy <= 5.5 * 5.5;
      }
    }
    return Math.abs(lx) <= maxW;
  }

  function inHandleSlot(lx, ly) {
    const halfSpan = 5.4;
    const sy = ly + 13.8 + Math.abs(lx) * 0.08;
    const dx = Math.max(0, Math.abs(lx) - halfSpan);
    return dx * dx + sy * sy <= 2.75 * 2.75;
  }

  function drawBoard(cx, cy, ang, wavePhase) {
    const ca = Math.cos(ang), sa = Math.sin(ang);

    for (let depth = 3; depth >= 1; depth--) {
      const ox = depth * 1.15;
      const oy = depth * 1.25;
      for (let py = 6; py <= 64; py++) {
        for (let px = 6; px <= 64; px++) {
          const dx = px - cx, dy = py - cy;
          const lx = dx * ca + dy * sa - ox;
          const ly = -dx * sa + dy * ca - oy;
          if (!inBoard(lx, ly) || inHandleSlot(lx, ly)) continue;
          const c = depth === 2 ? W : (ly > 10 ? SIDE[0] : SIDE[1]);
          put(layer, px, py, c);
        }
      }
    }

    for (let py = 6; py <= 64; py++) {
      for (let px = 6; px <= 64; px++) {
        const dx = px - cx, dy = py - cy;
        const lx = dx * ca + dy * sa;
        const ly = -dx * sa + dy * ca;
        if (!inBoard(lx, ly) || inHandleSlot(lx, ly)) continue;

        let grad = 0.72 - (lx * 0.015 + ly * 0.018);
        const grain = ((px * 5 + py * 11) & 15) === 0 ? -0.05 : 0;
        const idx = Math.max(0, Math.min(BOARD.length - 1, Math.floor((grad + grain + dither(px, py) * 0.42) * BOARD.length)));
        let c = BOARD[idx];

        const diag = ly - lx * 0.34;
        const w1 = Math.sin((lx + wavePhase * 2) * 0.3) * 1.6;
        if (Math.abs(diag - (-2 + w1)) < 2.1) c = STRIPE[3];
        else if (Math.abs(diag - (1.0 + w1)) < 1.2) c = STRIPE[1];
        if (Math.abs(diag - (6.8 + w1)) < 1.9) c = STRIPE[2];
        else if (Math.abs(diag - (9.2 + w1)) < 1.1) c = STRIPE[0];
        if (diag > 12) c = BOARD[1];

        if (!inBoard(lx - 1.3, ly - 1.3) && ly < 10 && lx < 9) c = W;
        if (!inBoard(lx + 1.3, ly + 1.3)) c = BOARD[0];
        if (inHandleSlot(lx + 1.2, ly + 1.2)) c = W;
        if (inHandleSlot(lx - 1.2, ly - 1.2)) c = BOARD[0];

        put(layer, px, py, c);
      }
    }
    composite(K);
  }

  function drawWaves(phase) {
    for (let x = 8; x <= 62; x++) {
      const u = (x - 35) / 27;
      const env = Math.max(0, 1 - Math.pow(Math.abs(u), 2.6));
      const crest = 49.5 + Math.sin(x * 0.25 - phase) * 2.5 + Math.sin(x * 0.44 + phase * 2) * 0.9 - env * 2.2;
      const bot = 59.5 + env * 2.8 + Math.cos(x * 0.22 + phase) * 0.6;
      for (let y = Math.floor(crest); y <= Math.ceil(bot); y++) {
        const d = (y - crest) / Math.max(1, bot - crest);
        let c;
        if (y < crest + 1.6) c = W;
        else if (y < crest + 3.2) c = WATER[3];
        else if (d < 0.62) c = WATER[2];
        else if (d < 0.85) c = WATER[1];
        else c = WATER[0];
        if (Math.sin(x * 0.36 + phase * 2) > 0.62 && y >= crest + 3.8 && y <= crest + 5.2) c = WATER[3];
        put(layer, x, y, c);
      }
    }
    composite(K);
  }

  function droplet(cx, cy, r) {
    if (r < 0.9) return;
    const ry = r * 1.28;
    for (let dy = -Math.ceil(ry); dy <= Math.ceil(ry); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const w = dy < 0 ? r * Math.max(0.25, 1 + dy / ry) : r;
        if ((dx / w) * (dx / w) + (dy / ry) * (dy / ry) > 1) continue;
        put(layer, cx + dx, cy + dy, dx < 0 && dy < 0 ? W : WATER[3]);
      }
    }
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const bobY = Math.sin(p) * 2.0;
    const bobX = Math.cos(p) * 1.0;
    const ang = -0.32 + Math.sin(p - 0.5) * 0.08;

    drawBoard(33 + bobX, 32 + bobY, ang, p);
    drawWaves(p * 2);

    const a1 = (f / 48) * Math.PI * 2;
    droplet(10 + Math.sin(a1) * 2.0, 41 - Math.abs(Math.sin(a1)) * 8.5, 1.4 + Math.abs(Math.sin(a1)) * 0.85);
    const a2 = ((f + 16) % 48) / 48 * Math.PI * 2;
    droplet(59 + Math.cos(a2) * 2.0, 41 - Math.abs(Math.sin(a2)) * 9.5, 1.3 + Math.abs(Math.sin(a2)) * 0.9);
    const a3 = ((f + 32) % 48) / 48 * Math.PI * 2;
    droplet(53 + Math.sin(a3) * 1.4, 21 - Math.abs(Math.sin(a3)) * 5.0, 1.0 + Math.abs(Math.sin(a3)) * 0.8);

    const s = (f - 10 + 48) % 48;
    if (s < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][s];
      if (r > 0) {
        for (let k = -r; k <= r; k++) {
          put(layer, 16 + k, 15, W);
          put(layer, 16, 15 + k, W);
        }
        composite(K);
      }
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return sport_kickboard_swim_16bit;
},
function(){
const sport_skate_board_blue_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = col("#251728");
  const W = col("#fffefd");
  const BLUE = [col("#113b8c"), col("#1864d4"), col("#36a6ff"), col("#7edbff"), col("#ccf5ff")];
  const GRIP = [col("#242938"), col("#384259"), col("#525e7a")];
  const METAL = [col("#4d5975"), col("#8696b8"), col("#c9d6ed"), W];
  const YEL = [col("#994b08"), col("#e08d0e"), col("#ffce2e"), col("#fff08a"), W];
  const NUT = col("#5a657d");
  const DUST = col("#d4f3ff");

  function put(target, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix <= N - 3 && iy <= N - 3) target[iy * N + ix] = c;
  }

  function composite(edgeCol) {
    for (let y = 2; y <= N - 3; y++) {
      for (let x = 2; x <= N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) {
          buf[i] = layer[i];
          continue;
        }
        if (edgeCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          buf[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function seg(x0, y0, x1, y1, r, palette) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const idx = Math.max(0, Math.min(palette.length - 1, Math.floor((0.6 - dy * 0.25) * palette.length)));
            put(layer, cx + dx, cy + dy, palette[idx]);
          }
        }
      }
    }
  }

  function drawWheel(cx, cy, r, spinAngle, isBack) {
    const rx = r * (isBack ? 0.92 : 1.0);
    const ry = r * (isBack ? 0.92 : 1.0);
    for (let py = Math.floor(cy - ry - 1); py <= Math.ceil(cy + ry + 1); py++) {
      for (let px = Math.floor(cx - rx - 1); px <= Math.ceil(cx + rx + 1); px++) {
        const u = (px - cx) / rx;
        const v = (py - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const d = Math.sqrt(d2);
        const z = Math.sqrt(1 - d2);
        let light = (isBack ? 0.14 : 0.26) + 0.72 * Math.max(0, -0.45 * u - 0.52 * v + 0.7 * z);
        let c;
        if (d < 0.24) {
          c = NUT;
        } else if (d < 0.44) {
          c = METAL[isBack ? 1 : 2];
        } else {
          const ang = Math.atan2(v, u) + spinAngle;
          const spoke = Math.sin(ang * 4) > 0.6;
          const ri = Math.max(0, Math.min(YEL.length - 1, Math.floor(light * YEL.length)));
          c = YEL[ri];
          if (spoke && d > 0.52 && d < 0.86) c = isBack ? YEL[0] : (v < 0 ? YEL[4] : YEL[1]);
          if (d > 0.84 && u < 0 && v < 0 && !isBack) c = W;
        }
        put(layer, px, py, c);
      }
    }
    composite(K);
  }

  function deckLift(u) {
    if (u < -0.62) {
      const t = (-0.62 - u) / 0.38;
      return -t * t * 6.0;
    }
    if (u > 0.62) {
      const t = (u - 0.62) / 0.38;
      return -t * t * 6.8;
    }
    return 0;
  }

  function drawDeck(cx, cy, tilt) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    function xf(lx, ly) {
      return [cx + lx * ct - ly * st, cy + lx * st + ly * ct];
    }

    for (let u = -1; u <= 1; u += 0.022) {
      const lx = u * 27;
      const halfW = 9.0 * Math.sqrt(Math.max(0.08, 1 - Math.pow(Math.max(0, Math.abs(u) - 0.6) / 0.42, 2)));
      const ly = deckLift(u);
      for (let w = -halfW; w <= halfW; w += 0.45) {
        const yOff = w * 0.42 + ly;
        const [px, py] = xf(lx + w * 0.48, yOff);
        for (let thick = 0; thick <= 3; thick++) {
          let c;
          if (thick === 0) {
            c = GRIP[(Math.round(lx * 3 + w * 5) & 1) ? 1 : 0];
            if (Math.abs(u) < 0.04) c = GRIP[2];
            if (w < -halfW + 1.4 || w > halfW - 1.4) c = BLUE[3];
          } else if (thick === 1) {
            c = BLUE[3];
          } else if (thick === 2) {
            c = BLUE[2];
          } else {
            c = BLUE[0];
          }
          if (thick >= 1 && thick <= 2 && Math.abs(u) < 0.52 && w > -1.5) c = thick === 1 ? W : BLUE[4];
          put(layer, px, py + thick, c);
        }
      }
    }

    for (const bx of [-13, 13]) {
      for (const bw of [-2.2, 2.2]) {
        const [px, py] = xf(bx + bw * 0.48, bw * 0.42 + deckLift(bx / 27));
        put(layer, px, py, METAL[3]);
      }
    }
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const spin = p * 4;
    const hop = Math.abs(Math.sin(p * 2)) * 3.8;
    const cx = 35;
    const cy = 33 - hop;
    const tilt = -0.1 + Math.sin(p * 2 - 0.5) * 0.075;
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    function xf(lx, ly) {
      return [cx + lx * ct - ly * st, cy + lx * st + ly * ct];
    }

    const wBL = xf(-8, 12.2);
    const wBR = xf(19, 12.2);
    const tBL = xf(-12, 5.0);
    const tBR = xf(14, 5.0);
    seg(tBL[0], tBL[1], wBL[0], wBL[1], 1.8, METAL);
    seg(tBR[0], tBR[1], wBR[0], wBR[1], 1.8, METAL);
    composite(K);
    drawWheel(wBL[0], wBL[1], 5.6, spin, true);
    drawWheel(wBR[0], wBR[1], 5.6, spin, true);

    drawDeck(cx, cy, tilt);

    const wFL = xf(-16.5, 13.8);
    const wFR = xf(9.5, 13.8);
    const tFL = xf(-13.5, 5.5);
    const tFR = xf(12.5, 5.5);
    seg(tFL[0], tFL[1], wFL[0], wFL[1], 2.0, METAL);
    seg(tFR[0], tFR[1], wFR[0], wFR[1], 2.0, METAL);
    composite(K);
    drawWheel(wFL[0], wFL[1], 6.3, spin, false);
    drawWheel(wFR[0], wFR[1], 6.3, spin, false);

    for (let i = 0; i < 3; i++) {
      const k = ((f + i * 16) % 48) / 48;
      if (k < 0.5) {
        const len = Math.round(6 * (1 - k * 2));
        const sx = 12 - Math.round(k * 12);
        const sy = 44 + i * 4 - Math.round(hop * 0.3);
        for (let d = 0; d < len; d++) {
          put(layer, sx - d, sy, d === 0 ? W : DUST);
        }
      }
    }
    composite(K);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return sport_skate_board_blue_16bit;
},
function(){
const sport_whistle_silver_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = col("#251728");
  const W = col("#fffefd");
  const SILVER = [col("#3b4661"), col("#657799"), col("#a2b6d4"), col("#dae6f7"), W];
  const BRASS = [col("#7a4412"), col("#c9861f"), col("#ffd24c"), col("#fff4a3")];
  const STRAP = [col("#610e1f"), col("#a61a2d"), col("#e6353e"), col("#ff7069"), col("#ffb5ad")];
  const WAVE = [col("#88dcff"), col("#d9f5ff"), W];
  const SLOT = col("#1f2336");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] - 7.5) / 30;
  }

  function put(target, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix <= N - 3 && iy <= N - 3) target[iy * N + ix] = c;
  }

  function composite(edgeCol) {
    for (let y = 2; y <= N - 3; y++) {
      for (let x = 2; x <= N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) {
          buf[i] = layer[i];
          continue;
        }
        if (edgeCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          buf[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function smoothRibbon(cx, cy, rx, ry, halfW, sway) {
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const sx = cx + Math.cos(a) * rx + Math.sin(a) * sway * 0.5;
      const sy = cy + Math.sin(a) * ry;
      const tx = -Math.sin(a) * rx;
      const ty = Math.cos(a) * ry;
      const len = Math.max(1, Math.hypot(tx, ty));
      const nx = -ty / len, ny = tx / len;
      for (let w = -halfW; w <= halfW; w += 0.45) {
        const u = (w / halfW + 1) * 0.5;
        let shade = 0.72 - u * 0.52;
        if (Math.sin(a) < -0.2) shade -= 0.14;
        const idx = Math.max(0, Math.min(STRAP.length - 1, Math.floor(shade * STRAP.length)));
        let c = STRAP[idx];
        if (Math.abs(w) < 0.7 && ((i >> 1) & 1) === 0 && Math.sin(a) > 0) c = STRAP[4];
        put(layer, sx + nx * w, sy + ny * w, c);
      }
    }
    composite(K);
  }

  function drawWhistle(cx, cy, ang, gleam) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function xf(lx, ly) {
      return [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    }

    const eye = xf(-15.5, 2.0);
    for (let a = 0; a < Math.PI * 2; a += 0.08) {
      for (let t = -1.2; t <= 1.2; t += 0.5) {
        put(layer, eye[0] + Math.cos(a) * (4.2 + t), eye[1] + Math.sin(a) * (4.2 + t), Math.sin(a) < 0 ? BRASS[3] : BRASS[1]);
      }
    }
    composite(K);

    for (let lx = -2; lx <= 19; lx += 0.4) {
      const t = (lx + 2) / 21;
      const yTop = -10.5 + t * 4.5;
      const yBot = 1.0 - t * 2.2;
      for (let ly = yTop; ly <= yBot; ly += 0.4) {
        const v = (ly - yTop) / (yBot - yTop);
        let lum = 0.86 - v * 0.65;
        if (Math.abs(v - 0.24) < 0.15) lum += 0.22;
        if (Math.abs(lx - gleam * 9 - 8) < 2.2) lum += 0.25;
        const idx = Math.max(0, Math.min(SILVER.length - 1, Math.floor((lum + dither(Math.round(lx), Math.round(ly)) * 0.35) * SILVER.length)));
        const [px, py] = xf(lx, ly);
        put(layer, px, py, t > 0.9 && v > 0.28 && v < 0.72 ? SLOT : SILVER[idx]);
      }
    }

    for (let ly = -12.5; ly <= 12.5; ly += 0.4) {
      for (let lx = -14.5; lx <= 10.5; lx += 0.4) {
        const dx = (lx + 2) / 12.0;
        const dy = ly / 11.8;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        let lum = 0.24 + 0.78 * Math.max(0, -0.45 * dx - 0.6 * dy + 0.65 * z);
        if (dx * -0.5 + dy * -0.68 > 0.56 && d2 < 0.68) lum += 0.28;
        if (Math.abs(dx - gleam * 0.55) < 0.14 && dy < 0.2) lum += 0.22;
        const idx = Math.max(0, Math.min(SILVER.length - 1, Math.floor((lum + dither(Math.round(lx), Math.round(ly)) * 0.4) * SILVER.length)));
        let c = SILVER[idx];
        if (dx > -0.25 && dx < 0.38 && dy > -0.94 && dy < -0.68) c = SLOT;
        if (Math.hypot(dx + 0.35, dy + 0.38) < 0.24) c = W;
        const [px, py] = xf(lx, ly);
        put(layer, px, py, c);
      }
    }
    composite(K);
  }

  function soundWave(ox, oy, rad, span, thick, colIdx) {
    const steps = Math.max(10, Math.ceil(rad * span * 2.8));
    for (let i = 0; i <= steps; i++) {
      const a = -span * 0.5 + (i / steps) * span - 0.32;
      const cx = ox + Math.cos(a) * rad;
      const cy = oy + Math.sin(a) * rad;
      for (let t = -thick; t <= thick; t += 0.5) {
        put(layer, cx + Math.cos(a) * t, cy + Math.sin(a) * t, WAVE[colIdx]);
      }
    }
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const blow = 0.5 + 0.5 * Math.sin(p * 2);
    const jitterY = Math.round(Math.sin(f * 1.9) * blow * 0.8);
    const sway = Math.sin(p) * 1.6;
    const ang = -0.3 + Math.sin(p * 2) * 0.04;

    smoothRibbon(25 + sway * 0.5, 45, 11.5, 13.5, 2.5, sway);
    drawWhistle(29, 27 + jitterY, ang, Math.sin(p));

    for (let k = 0; k < 3; k++) {
      const prog = ((f * 1.5 + k * 24) % 48) / 48;
      if (prog < 0.88) {
        const rad = 5 + prog * 15.5;
        const thick = prog < 0.55 ? 1.5 : 0.95;
        const cIdx = prog < 0.45 ? 2 : prog < 0.72 ? 1 : 0;
        soundWave(43, 20 + jitterY, rad, 1.2, thick, cIdx);
      }
    }

    const s = (f - 6 + 48) % 48;
    if (s < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][s];
      for (let i = -r; i <= r; i++) {
        put(layer, 56 + i, 12, W);
        put(layer, 56, 12 + i, W);
      }
      composite(K);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return sport_whistle_silver_16bit;
},
function(){
const sport_stopwatch_gold_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = col("#251728");
  const W = col("#fffefd");
  const GOLD = [col("#6e320b"), col("#a85c0f"), col("#de9618"), col("#ffce38"), col("#fff08f"), W];
  const RED = [col("#660f20"), col("#a81c2e"), col("#e6353b"), col("#ff7566")];
  const FACE = [col("#b6c3db"), col("#dce5f5"), col("#f4f7ff"), W];
  const HAND = col("#231c2e");
  const TICK = col("#382f4a");
  const SUB_RING = col("#7a86a8");
  const GLASS = col("#eef7ff");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] - 7.5) / 28;
  }

  function put(target, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix <= N - 3 && iy <= N - 3) target[iy * N + ix] = c;
  }

  function composite(edgeCol) {
    for (let y = 2; y <= N - 3; y++) {
      for (let x = 2; x <= N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) {
          buf[i] = layer[i];
          continue;
        }
        if (edgeCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          buf[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function line(x0, y0, x1, y1, r, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      if (r <= 0.7) {
        put(layer, cx, cy, c);
      } else {
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r) put(layer, cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function drawRing(cx, cy, ro, ri) {
    for (let y = Math.floor(cy - ro - 1); y <= Math.ceil(cy + ro + 1); y++) {
      for (let x = Math.floor(cx - ro - 1); x <= Math.ceil(cx + ro + 1); x++) {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy);
        if (d > ro || d < ri) continue;
        const lum = 0.52 - (dx / ro) * 0.35 - (dy / ro) * 0.35;
        const idx = Math.max(0, Math.min(GOLD.length - 1, Math.floor(lum * GOLD.length)));
        put(layer, x, y, GOLD[idx]);
      }
    }
    composite(K);
  }

  function drawSideButton(cx, cy, press) {
    const ang = -0.78;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const baseDist = 23.5 - press * 2.2;
    for (let s = 0; s <= 7; s++) {
      const half = s < 3 ? 2.6 : 4.2;
      for (let w = -half; w <= half; w += 0.5) {
        const lx = baseDist + s * 0.85;
        const ly = w;
        const px = cx + lx * ca - ly * sa;
        const py = cy + lx * sa + ly * ca;
        const palette = s < 3 ? GOLD : RED;
        const idx = Math.max(0, Math.min(palette.length - 1, Math.floor((0.72 - (w / half) * 0.42) * palette.length)));
        put(layer, px, py, palette[idx]);
      }
    }
    composite(K);
  }

  function drawTopCrown(cx, cy, press) {
    const topY = cy - 30.5 + press * 2.4;
    for (let y = Math.floor(topY + 4); y <= Math.ceil(cy - 21); y++) {
      for (let x = Math.floor(cx - 4); x <= Math.ceil(cx + 4); x++) {
        const u = (x - cx) / 4;
        const idx = Math.max(0, Math.min(GOLD.length - 1, Math.floor((0.6 - u * 0.45) * GOLD.length)));
        put(layer, x, y, GOLD[idx]);
      }
    }
    for (let y = Math.floor(topY); y <= Math.ceil(topY + 5); y++) {
      for (let x = Math.floor(cx - 6.5); x <= Math.ceil(cx + 6.5); x++) {
        const u = (x - cx) / 6.5;
        let idx = Math.max(0, Math.min(GOLD.length - 1, Math.floor((0.66 - u * 0.42) * GOLD.length)));
        if (Math.round(x) % 2 === 0 && y > topY && y < topY + 5) idx = Math.max(0, idx - 1);
        put(layer, x, y, GOLD[idx]);
      }
    }
    composite(K);
  }

  function drawCaseAndDial(cx, cy, mainAng, subAng, glassShift) {
    const R = 23.0;
    const faceR = 17.6;

    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const dx = (x - cx) / R;
        const dy = (y - cy) / R;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const d = Math.sqrt(d2);
        const z = Math.sqrt(1 - d2);
        const rimCurve = (d - 0.72) / 0.28;
        let lum = 0.28 + 0.72 * Math.max(0, -0.5 * dx - 0.56 * dy + 0.65 * z);
        if (rimCurve > 0.0 && rimCurve < 0.35) lum += 0.16;
        if (rimCurve > 0.78) lum -= 0.18;
        if (dx * -0.55 + dy * -0.62 > 0.58) lum += 0.2;
        const idx = Math.max(0, Math.min(GOLD.length - 1, Math.floor((lum + dither(x, y) * 0.4) * GOLD.length)));
        put(layer, x, y, GOLD[idx]);
      }
    }

    for (let y = Math.floor(cy - faceR - 1); y <= Math.ceil(cy + faceR + 1); y++) {
      for (let x = Math.floor(cx - faceR - 1); x <= Math.ceil(cx + faceR + 1); x++) {
        const dx = (x - cx) / faceR;
        const dy = (y - cy) / faceR;
        const d = Math.hypot(dx, dy);
        if (d > 1) continue;
        let lum = 0.86 - (dx * 0.14 + dy * 0.18);
        if (d > 0.84) lum -= (d - 0.84) * 2.2;
        if (dy < -0.5 && d > 0.72) lum -= 0.22;
        const band = dx * 0.7 + dy * 0.7 - glassShift;
        if (band > -0.18 && band < 0.02 && d < 0.85) lum = 1.0;
        const idx = Math.max(0, Math.min(FACE.length - 1, Math.floor((lum + dither(x, y) * 0.35) * FACE.length)));
        put(layer, x, y, band > -0.16 && band < 0.0 && d < 0.82 ? GLASS : FACE[idx]);
      }
    }

    const sx = cx, sy = cy + 6.5;
    for (let a = 0; a < Math.PI * 2; a += 0.14) {
      put(layer, sx + Math.cos(a) * 4.5, sy + Math.sin(a) * 4.5, SUB_RING);
    }
    for (let k = 0; k < 4; k++) {
      const a = k * Math.PI * 0.5;
      put(layer, sx + Math.cos(a) * 3.8, sy + Math.sin(a) * 3.8, HAND);
    }
    line(sx, sy, sx + Math.sin(subAng) * 3.4, sy - Math.cos(subAng) * 3.4, 0.55, RED[2]);

    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const major = k % 3 === 0;
      const r0 = major ? 12.2 : 13.8;
      const r1 = 15.8;
      line(
        cx + Math.sin(a) * r0, cy - Math.cos(a) * r0,
        cx + Math.sin(a) * r1, cy - Math.cos(a) * r1,
        major ? 0.8 : 0.55,
        k === 0 ? RED[2] : TICK
      );
    }

    const hx = cx + Math.sin(mainAng) * 13.2;
    const hy = cy - Math.cos(mainAng) * 13.2;
    const tx = cx - Math.sin(mainAng) * 4.5;
    const ty = cy + Math.cos(mainAng) * 4.5;
    line(tx, ty, hx, hy, 0.9, HAND);
    line(cx + Math.sin(mainAng) * 9.5, cy - Math.cos(mainAng) * 9.5, hx, hy, 0.65, RED[2]);

    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 5) {
          put(layer, cx + dx, cy + dy, dx * dx + dy * dy <= 1 ? RED[3] : GOLD[3]);
        }
      }
    }

    composite(K);
  }

  function star(cx, cy, r) {
    if (r <= 0) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      put(layer, cx + i, cy, Math.abs(i) === ir ? GOLD[4] : W);
      put(layer, cx, cy + i, Math.abs(i) === ir ? GOLD[4] : W);
    }
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const press = (f < 8) ? Math.sin((f / 8) * Math.PI) : 0;
    const hop = (f < 6) ? Math.sin((f / 6) * Math.PI) * 1.4 : Math.sin(p * 2) * 0.6;
    const cx = 34;
    const cy = 38.5 - hop;
    const glassShift = Math.sin(p) * 0.65 - 0.1;

    drawRing(cx, cy - 29.0 + press * 1.8, 7.0, 4.5);
    drawSideButton(cx, cy, press);
    drawTopCrown(cx, cy, press);
    drawCaseAndDial(cx, cy, p, p * 2, glassShift);

    const a = (f - 2 + 48) % 48;
    if (a < 9) star(56, 15, [0, 1, 2, 3, 3, 2, 1, 0, 0][a]);
    const b = (f - 26 + 48) % 48;
    if (b < 8) star(12, 22, [0, 1, 2, 2, 2, 1, 0, 0][b]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return sport_stopwatch_gold_16bit;
},
function(){
const sport_ski_poles_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = col("#251728");
  const W = col("#fffefd");
  const RED = [col("#6e1022"), col("#a81b2d"), col("#e6353e"), col("#ff6f61"), col("#ffb5a8")];
  const WHT = [col("#9aa8c7"), col("#ccd6eb"), col("#edf2fc"), W];
  const POLE = [col("#4c5b7a"), col("#8a9bbd"), col("#cedbf0"), W];
  const GRIP = [col("#23273b"), col("#3e4663"), col("#6c7799")];
  const BIND = [col("#232538"), col("#404863"), col("#7b88a8")];
  const ICE = col("#c4f0ff");
  const GOLD = col("#ffe875");

  function put(target, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix <= N - 3 && iy <= N - 3) target[iy * N + ix] = c;
  }

  function composite(edgeCol) {
    for (let y = 2; y <= N - 3; y++) {
      for (let x = 2; x <= N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) {
          buf[i] = layer[i];
          continue;
        }
        if (edgeCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          buf[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function drawSki(cx, cy, ang, sheenPos) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    function xf(lx, ly) {
      return [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];
    }

    for (let ly = -27; ly <= 27; ly += 0.45) {
      let halfW = 4.6;
      if (ly < -17) {
        const t = (-17 - ly) / 10;
        halfW = 4.6 * Math.sqrt(Math.max(0.05, 1 - t * t));
      } else if (ly < 0) {
        halfW = 4.6 - (ly + 17) * 0.05;
      } else if (ly < 21) {
        halfW = 3.7 + ly * 0.04;
      } else {
        halfW = 4.5 - (ly - 21) * 0.25;
      }
      for (let lx = -halfW; lx <= halfW; lx += 0.45) {
        const u = lx / Math.max(0.5, halfW);
        const lum = 0.62 - u * 0.42;
        const chev = Math.abs(lx) * 0.8 + ly;
        const isWhite = (chev > -15 && chev < -10.5) || (chev > -7.5 && chev < -4) || (chev > 14 && chev < 18.5);
        const isSheen = Math.abs(ly - sheenPos) < 2.2;
        let c;
        if (isSheen && u < 0.45) {
          c = W;
        } else if (isWhite) {
          c = WHT[Math.max(0, Math.min(WHT.length - 1, Math.floor(lum * WHT.length)))];
        } else {
          c = RED[Math.max(0, Math.min(RED.length - 1, Math.floor(lum * RED.length)))];
        }
        if (u > 0.75) c = isWhite ? WHT[0] : RED[0];
        const [px, py] = xf(lx, ly);
        put(layer, px, py, c);
      }
    }

    for (let ly = -1.5; ly <= 9.0; ly += 0.5) {
      const hw = (ly > 1 && ly < 6.5) ? 3.0 : 4.0;
      for (let lx = -hw; lx <= hw; lx += 0.5) {
        const c = (ly < 0 || ly > 7.5) ? BIND[2] : (lx < 0 ? BIND[1] : BIND[0]);
        const [px, py] = xf(lx, ly);
        put(layer, px, py, c);
      }
    }
    composite(K);
  }

  function drawPole(x0, y0, x1, y1, strapSway, side) {
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    const strapBaseX = x0 + ux * 2;
    const strapBaseY = y0 + uy * 2;
    for (let a = -0.5; a <= Math.PI * 1.15; a += 0.14) {
      const sx = strapBaseX + side * (3.2 + Math.sin(a) * 2.8) + strapSway * 0.6;
      const sy = strapBaseY + 2.8 + Math.cos(a) * 3.8;
      put(layer, sx, sy, GRIP[2]);
    }
    composite(K);

    for (let s = 0; s <= len; s += 0.45) {
      const px = x0 + ux * s;
      const py = y0 + uy * s;
      const isGrip = s < 10.5;
      const rad = isGrip ? 2.4 : 1.1;
      for (let w = -rad; w <= rad; w += 0.45) {
        const idx = isGrip
          ? (w < -0.5 ? 2 : w > 0.6 ? 0 : 1)
          : (w < -0.2 ? 3 : w > 0.4 ? 0 : 2);
        put(layer, px + nx * w, py + ny * w, isGrip ? GRIP[idx] : POLE[idx]);
      }
    }

    const bx = x0 + ux * (len - 5.2);
    const by = y0 + uy * (len - 5.2);
    for (let a = 0; a < Math.PI * 2; a += 0.1) {
      put(layer, bx + Math.cos(a) * 5.2, by + Math.sin(a) * 2.5, GRIP[1]);
      if (Math.sin(a * 6) > 0.5) {
        put(layer, bx + Math.cos(a) * 6.2, by + Math.sin(a) * 3.1, GRIP[0]);
      }
    }
    for (let w = -4; w <= 4; w += 0.7) {
      put(layer, bx + nx * w, by + ny * w * 0.45, GRIP[2]);
    }
    composite(K);
  }

  function snowflake(cx, cy, r, alt) {
    if (r <= 0) return;
    const c = alt ? ICE : W;
    for (let i = -r; i <= r; i++) {
      put(layer, cx + i, cy, Math.abs(i) === r ? c : W);
      put(layer, cx, cy + i, Math.abs(i) === r ? c : W);
    }
    if (r >= 2) {
      put(layer, cx - 1, cy - 1, c);
      put(layer, cx + 1, cy - 1, c);
      put(layer, cx - 1, cy + 1, c);
      put(layer, cx + 1, cy + 1, c);
    }
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const sway = Math.sin(p) * 1.4;
    const sheenA = ((f % 48) / 48) * 74 - 37;
    const sheenB = (((f + 24) % 48) / 48) * 74 - 37;

    drawPole(12, 13, 55, 55, sway, -1);
    drawPole(58, 13, 15, 55, -sway, 1);
    drawSki(35, 35, 0.38, sheenA);
    drawSki(35, 35, -0.38, sheenB);

    const flakes = [
      { x: 24, y: 12, off: 0, maxR: 3, alt: false },
      { x: 48, y: 15, off: 12, maxR: 2, alt: true },
      { x: 11, y: 34, off: 24, maxR: 2, alt: true },
      { x: 59, y: 35, off: 36, maxR: 3, alt: false },
      { x: 35, y: 55, off: 8, maxR: 2, alt: true }
    ];
    for (let i = 0; i < flakes.length; i++) {
      const fl = flakes[i];
      const t = (f - fl.off + 48) % 48;
      if (t < 18) {
        const dy = (t / 18) * 7;
        const r = Math.round(fl.maxR * Math.sin((t / 18) * Math.PI));
        snowflake(fl.x + Math.sin(t * 0.4) * 1.2, fl.y + dy, r, fl.alt);
      }
    }

    const g = (f - 14 + 48) % 48;
    if (g < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][g];
      for (let i = -r; i <= r; i++) {
        put(layer, 46 + i, 17, Math.abs(i) === r ? GOLD : W);
        put(layer, 46, 17 + i, Math.abs(i) === r ? GOLD : W);
      }
      composite(K);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return sport_ski_poles_16bit;
},
function(){
const toy_plush_bear_white_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = col("#251728");
  const W = col("#fffefd");
  const FUR = [col("#8f8aa8"), col("#b9b5cf"), col("#dedce8"), col("#f2f1f7"), W];
  const EAR_IN = col("#f5c2d0");
  const BLUSH = col("#ff9eb8");
  const NOSE = col("#4a2d36");
  const BOW = [col("#1c6ca6"), col("#36a8eb"), col("#7cd8ff"), col("#c9f4ff")];
  const PAD = col("#e8b8c8");
  const STITCH = col("#9b96b5");
  const SPARK = col("#ffe873");

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dither(x, y) {
    return (BAYER[((y & 3) << 2) | (x & 3)] - 7.5) / 30;
  }

  function put(target, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix <= N - 3 && iy <= N - 3) target[iy * N + ix] = c;
  }

  function composite(edgeCol) {
    for (let y = 2; y <= N - 3; y++) {
      for (let x = 2; x <= N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) {
          buf[i] = layer[i];
          continue;
        }
        if (edgeCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          buf[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function fluffBall(cx, cy, rx, ry, bumps, amp, palette) {
    const pad = Math.ceil(Math.max(rx, ry) + amp + 2);
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const ang = Math.atan2(dy, dx);
        const fluff = bumps > 0 ? 1 + (amp / rx) * Math.sin(ang * bumps) * 0.65 : 1;
        const d2 = (dx * dx + dy * dy) / (fluff * fluff);
        if (d2 > 1) continue;
        const z = Math.sqrt(Math.max(0, 1 - d2));
        let lum = 0.34 + 0.68 * Math.max(0, -0.45 * dx - 0.56 * dy + 0.68 * z);
        if (d2 < 0.45 && dy > -0.1) lum += 0.12;
        const idx = Math.max(0, Math.min(palette.length - 1, Math.floor((lum + dither(x, y) * 0.45) * palette.length)));
        put(layer, x, y, palette[idx]);
      }
    }
  }

  function limb(x0, y0, x1, y1, r0, r1, palette) {
    const steps = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      const r = r0 + (r1 - r0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          const d2 = (dx * dx + dy * dy) / (r * r);
          if (d2 > 1) continue;
          const lum = 0.35 + 0.65 * Math.max(0, -0.45 * dx / r - 0.55 * dy / r + 0.65 * Math.sqrt(1 - d2));
          const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(lum * palette.length)));
          put(layer, cx + dx, cy + dy, palette[idx]);
        }
      }
    }
  }

  function drawRibbon(cx, cy, bob) {
    const ry = cy + bob * 0.5;
    for (let s = -1; s <= 1; s += 2) {
      for (let t = 0; t <= 9; t += 0.45) {
        const bx = cx + s * (2.5 + t);
        const by = ry + t * 0.08;
        const hw = 1.6 + Math.sin((t / 9) * Math.PI * 0.85) * 3.1;
        for (let w = -hw; w <= hw; w += 0.45) {
          const lum = 0.72 - (w / hw) * 0.42 - (t < 2 ? 0.25 : 0);
          put(layer, bx, by + w, BOW[Math.max(0, Math.min(BOW.length - 1, Math.floor(lum * BOW.length)))]);
        }
      }
      for (let t = 0; t <= 8; t += 0.5) {
        const tx = cx + s * (2 + t * 0.65);
        const ty = ry + 3 + t * 0.9;
        for (let w = -1.7; w <= 1.7; w += 0.5) {
          put(layer, tx + w, ty, w < -0.5 ? BOW[3] : w > 0.6 ? BOW[0] : BOW[1]);
        }
      }
    }
    fluffBall(cx, ry + 0.5, 3.2, 2.8, 0, 0, BOW);
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const breath = Math.sin(p) * 1.1;
    const wave = Math.sin(p * 2) * 0.42;
    const earTwitch = (f >= 16 && f <= 21) ? Math.sin(((f - 16) / 5) * Math.PI) * 2.5 : 0;
    const blink = f === 38 || f === 39;

    const cx = 35;
    const hy = 24.5 + breath * 0.6;
    const by = 45.5 + breath * 0.35;

    fluffBall(cx - 12, hy - 11 + earTwitch, 5.8, 5.8, 6, 0.7, FUR);
    fluffBall(cx - 12, hy - 11 + earTwitch, 3.2, 3.2, 0, 0, [EAR_IN]);
    fluffBall(cx + 12, hy - 11, 5.8, 5.8, 6, 0.7, FUR);
    fluffBall(cx + 12, hy - 11, 3.2, 3.2, 0, 0, [EAR_IN]);
    composite(K);

    limb(cx - 12, by - 5, cx - 18, by + 3, 5.2, 4.8, FUR);
    composite(K);

    const wx = cx + 19 + Math.sin(wave) * 3.5;
    const wy = by - 12 - Math.cos(wave) * 3.0;
    limb(cx + 12, by - 5, wx, wy, 5.2, 4.6, FUR);
    fluffBall(wx, wy, 2.6, 2.2, 0, 0, [PAD]);
    composite(K);

    fluffBall(cx, by, 14.5 + breath * 0.35, 13.0 - breath * 0.2, 10, 0.85, FUR);
    for (let y = Math.floor(by - 5); y <= Math.ceil(by + 7); y += 3) put(layer, cx, y, STITCH);
    composite(K);

    fluffBall(cx - 10, by + 11.5, 6.2, 5.5, 0, 0, FUR);
    fluffBall(cx - 10, by + 12.2, 3.2, 2.6, 0, 0, [PAD]);
    put(layer, cx - 12.5, by + 9.2, PAD);
    put(layer, cx - 10, by + 8.3, PAD);
    put(layer, cx - 7.5, by + 9.2, PAD);
    fluffBall(cx + 10, by + 11.5, 6.2, 5.5, 0, 0, FUR);
    fluffBall(cx + 10, by + 12.2, 3.2, 2.6, 0, 0, [PAD]);
    put(layer, cx + 7.5, by + 9.2, PAD);
    put(layer, cx + 10, by + 8.3, PAD);
    put(layer, cx + 12.5, by + 9.2, PAD);
    composite(K);

    drawRibbon(cx, 36, breath);

    fluffBall(cx, hy, 16.5, 13.8, 12, 0.9, FUR);
    fluffBall(cx, hy + 4.5, 6.8, 5.2, 0, 0, [W]);
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        if (dx * dx / 4 + dy * dy / 1.8 <= 1) put(layer, cx + dx, hy + 2.5 + dy, NOSE);
      }
    }
    put(layer, cx - 1, hy + 2, W);
    put(layer, cx, hy + 4.5, NOSE);
    put(layer, cx - 1.5, hy + 5.5, NOSE);
    put(layer, cx + 1.5, hy + 5.5, NOSE);
    put(layer, cx - 2.5, hy + 4.8, NOSE);
    put(layer, cx + 2.5, hy + 4.8, NOSE);

    fluffBall(cx - 9.2, hy + 2.8, 3.2, 2.0, 0, 0, [BLUSH]);
    fluffBall(cx + 9.2, hy + 2.8, 3.2, 2.0, 0, 0, [BLUSH]);

    if (blink) {
      for (let dx = -2; dx <= 2; dx++) {
        put(layer, cx - 6.5 + dx, hy - 1.5, K);
        put(layer, cx + 6.5 + dx, hy - 1.5, K);
      }
    } else {
      for (const sx of [-6.5, 6.5]) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            if (dx * dx + dy * dy <= 4.6) put(layer, cx + sx + dx, hy - 1.8 + dy, K);
          }
        }
        put(layer, cx + sx - 1, hy - 3, W);
      }
    }
    composite(K);

    const a = (f - 10 + 48) % 48;
    if (a < 8) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0][a];
      for (let i = -r; i <= r; i++) {
        put(layer, 55 + i, 15, Math.abs(i) === r ? SPARK : W);
        put(layer, 55, 15 + i, Math.abs(i) === r ? SPARK : W);
      }
      composite(K);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return toy_plush_bear_white_16bit;
},
function(){
const toy_rubik_cube_mini_16bit = (() => {
  const N = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const layer = new Uint32Array(N * N);

  function col(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const K = col("#251728");
  const W = col("#fffefd");
  const CORE = [col("#1c1a28"), col("#2d2a3d"), col("#464259")];
  const STICK = [
    [col("#8c1622"), col("#de2c36"), col("#ff6961")],
    [col("#143f8f"), col("#2675f0"), col("#7ac2ff")],
    [col("#9e6b0b"), col("#f5c220"), col("#fff285")],
    [col("#12663a"), col("#24bd63"), col("#7bf0a4")],
    [col("#9ba8c4"), col("#d9e3f5"), W],
    [col("#9e390e"), col("#f57e20"), col("#ffc470")]
  ];
  const SPARK = col("#fff49c");

  function put(target, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 2 && iy >= 2 && ix <= N - 3 && iy <= N - 3) target[iy * N + ix] = c;
  }

  function composite(edgeCol) {
    for (let y = 2; y <= N - 3; y++) {
      for (let x = 2; x <= N - 3; x++) {
        const i = y * N + x;
        if (layer[i]) {
          buf[i] = layer[i];
          continue;
        }
        if (edgeCol && (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N])) {
          buf[i] = edgeCol;
        }
      }
    }
    layer.fill(0);
  }

  function stickerAt(face, row, cIdx) {
    const top = [
      [2, 4, 0],
      [4, 2, 1],
      [3, 5, 2]
    ];
    const front = [
      [0, 2, 5],
      [5, 0, 4],
      [1, 3, 0]
    ];
    const right = [
      [1, 4, 3],
      [3, 1, 2],
      [5, 4, 1]
    ];
    const back = [
      [5, 3, 4],
      [2, 5, 1],
      [0, 2, 3]
    ];
    const left = [
      [3, 0, 2],
      [4, 3, 5],
      [2, 1, 4]
    ];
    if (face === 0) return top[row][cIdx];
    if (face === 1) return front[row][cIdx];
    if (face === 2) return right[row][cIdx];
    if (face === 3) return back[row][cIdx];
    return left[row][cIdx];
  }

  function proj(x, y, z, bobY, twist, isTop) {
    let rx = x, rz = z;
    if (isTop && twist !== 0) {
      const ct = Math.cos(twist), st = Math.sin(twist);
      rx = x * ct + z * st;
      rz = -x * st + z * ct;
    }
    const ay = 0.72;
    const x1 = rx * Math.cos(ay) + rz * Math.sin(ay);
    const z1 = -rx * Math.sin(ay) + rz * Math.cos(ay);
    const ax = 0.56;
    const y2 = y * Math.cos(ax) - z1 * Math.sin(ax);
    const z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
    const scale = 15.6;
    return [35 + x1 * scale, 35.5 - y2 * scale + bobY, z2];
  }

  function fillQuad(pts, cBase, cHi, cSh, bright) {
    let minX = N, maxX = 0, minY = N, maxY = 0;
    for (const p of pts) {
      minX = Math.min(minX, Math.floor(p[0]));
      maxX = Math.max(maxX, Math.ceil(p[0]));
      minY = Math.min(minY, Math.floor(p[1]));
      maxY = Math.max(maxY, Math.ceil(p[1]));
    }
    const ax = pts[0][0], ay = pts[0][1];
    const bx = pts[1][0], by = pts[1][1];
    const cx = pts[2][0], cy = pts[2][1];
    const dx = pts[3][0], dy = pts[3][1];
    function edge(px, py, x0, y0, x1, y1) {
      return (px - x0) * (y1 - y0) - (py - y0) * (x1 - x0);
    }
    const area = edge(cx, cy, ax, ay, bx, by);
    const sign = area >= 0 ? 1 : -1;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const e0 = edge(x, y, ax, ay, bx, by) * sign;
        const e1 = edge(x, y, bx, by, cx, cy) * sign;
        const e2 = edge(x, y, cx, cy, dx, dy) * sign;
        const e3 = edge(x, y, dx, dy, ax, ay) * sign;
        if (e0 < 0 || e1 < 0 || e2 < 0 || e3 < 0) continue;
        let c = cBase;
        if (bright > 0) {
          c = bright > 1 ? cHi : cBase;
        }
        const m = Math.min(e0, e1, e2, e3);
        const topLeft = Math.min(e0, e3);
        if (cHi && m < Math.abs(area) * 0.14) {
          c = topLeft < Math.min(e1, e2) ? cHi : cSh;
        }
        put(layer, x, y, c);
      }
    }
  }

  function makeFace(cubies, bobY, twist, isTop, shadeBias, baseCol, stickCol, norm, gleamX) {
    const pPts = cubies.map(q => proj(q[0], q[1], q[2], bobY, twist, isTop));
    const zAvg = (pPts[0][2] + pPts[1][2] + pPts[2][2] + pPts[3][2]) * 0.25;
    let rn = norm;
    if (isTop && twist !== 0) {
      const ct = Math.cos(twist), st = Math.sin(twist);
      rn = [norm[0] * ct + norm[2] * st, norm[1], -norm[0] * st + norm[2] * ct];
    }
    const ay = 0.72;
    const nx1 = rn[0] * Math.cos(ay) + rn[2] * Math.sin(ay);
    const nz1 = -rn[0] * Math.sin(ay) + rn[2] * Math.cos(ay);
    const ax = 0.56;
    const nz2 = rn[1] * Math.sin(ax) + nz1 * Math.cos(ax);
    if (nz2 <= 0.02) return null;

    const uX = (cubies[1][0] - cubies[0][0]), uY = (cubies[1][1] - cubies[0][1]), uZ = (cubies[1][2] - cubies[0][2]);
    const vX = (cubies[3][0] - cubies[0][0]), vY = (cubies[3][1] - cubies[0][1]), vZ = (cubies[3][2] - cubies[0][2]);
    const pad = 0.15;
    const sPts = [
      proj(cubies[0][0] + uX * pad + vX * pad, cubies[0][1] + uY * pad + vY * pad, cubies[0][2] + uZ * pad + vZ * pad, bobY, twist, isTop),
      proj(cubies[0][0] + uX * (1 - pad) + vX * pad, cubies[0][1] + uY * (1 - pad) + vY * pad, cubies[0][2] + uZ * (1 - pad) + vZ * pad, bobY, twist, isTop),
      proj(cubies[0][0] + uX * (1 - pad) + vX * (1 - pad), cubies[0][1] + uY * (1 - pad) + vY * (1 - pad), cubies[0][2] + uZ * (1 - pad) + vZ * (1 - pad), bobY, twist, isTop),
      proj(cubies[0][0] + uX * pad + vX * (1 - pad), cubies[0][1] + uY * pad + vY * (1 - pad), cubies[0][2] + uZ * pad + vZ * (1 - pad), bobY, twist, isTop)
    ];

    const sx = (pPts[0][0] + pPts[2][0]) * 0.5;
    const lum = -0.35 * nx1 + 0.55 * rn[1] + 0.5 * nz2 + shadeBias;
    const isGleam = gleamX !== null && Math.abs(sx - gleamX) < 5;
    return {
      z: zAvg,
      draw: () => {
        fillQuad(pPts, baseCol, null, null, 0);
        const midCol = isGleam ? stickCol[2] : (lum > 0.58 ? stickCol[2] : lum > 0.25 ? stickCol[1] : stickCol[0]);
        fillQuad(sPts, midCol, isGleam ? W : stickCol[2], stickCol[0], isGleam ? 1 : 0);
      }
    };
  }

  function renderSlice(yLayer, bobY, twist, gleamX) {
    const faces = [];
    const s = 2 / 3;
    const y0 = -1 + yLayer * s;
    const y1 = y0 + s;
    const isTop = yLayer === 2;
    const rowFromTop = 2 - yLayer;

    for (let ix = 0; ix < 3; ix++) {
      for (let iz = 0; iz < 3; iz++) {
        const x0 = -1 + ix * s, x1 = x0 + s;
        const z0 = -1 + iz * s, z1 = z0 + s;

        if (yLayer === 2) {
          const st = STICK[stickerAt(0, iz, ix)];
          const f = makeFace([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], bobY, twist, true, 0.22, CORE[2], st, [0, 1, 0], gleamX);
          if (f) faces.push(f);
        }
        if (yLayer === 0) {
          const f = makeFace([[x0, y0, z1], [x1, y0, z1], [x1, y0, z0], [x0, y0, z0]], bobY, twist, isTop, -0.3, CORE[0], STICK[4], [0, -1, 0], null);
          if (f) faces.push(f);
        }
        if (iz === 2) {
          const st = STICK[stickerAt(1, rowFromTop, ix)];
          const f = makeFace([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], bobY, twist, isTop, 0.0, CORE[1], st, [0, 0, 1], gleamX);
          if (f) faces.push(f);
        }
        if (iz === 0) {
          const st = STICK[stickerAt(3, rowFromTop, 2 - ix)];
          const f = makeFace([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], bobY, twist, isTop, -0.1, CORE[0], st, [0, 0, -1], gleamX);
          if (f) faces.push(f);
        }
        if (ix === 2) {
          const st = STICK[stickerAt(2, rowFromTop, 2 - iz)];
          const f = makeFace([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], bobY, twist, isTop, 0.08, CORE[1], st, [1, 0, 0], gleamX);
          if (f) faces.push(f);
        }
        if (ix === 0) {
          const st = STICK[stickerAt(4, rowFromTop, iz)];
          const f = makeFace([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], bobY, twist, isTop, -0.16, CORE[0], st, [-1, 0, 0], gleamX);
          if (f) faces.push(f);
        }
      }
    }

    faces.sort((a, b) => a.z - b.z);
    for (let i = 0; i < faces.length; i++) faces[i].draw();
  }

  function ease(t) {
    return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const bobY = Math.sin((f / 48) * Math.PI * 2) * 1.9;
    const step = Math.floor(f / 12);
    const sub = f % 12;
    const turn = sub < 8 ? ease(sub / 8) : 1;
    const twist = (step + turn) * (Math.PI * 0.5);
    const gleamX = (sub >= 7 && sub <= 11) ? 20 + (sub - 7) * 8 : null;

    renderSlice(0, bobY, 0, null);
    renderSlice(1, bobY, 0, null);
    composite(K);
    renderSlice(2, bobY, twist, gleamX);
    composite(K);

    if (sub >= 8 && sub <= 11) {
      const r = [1, 3, 2, 1][sub - 8];
      const sx = 54, sy = 18 + Math.round(bobY);
      for (let i = -r; i <= r; i++) {
        put(layer, sx + i, sy, Math.abs(i) === r ? SPARK : W);
        put(layer, sx, sy + i, Math.abs(i) === r ? SPARK : W);
      }
      composite(K);
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return toy_rubik_cube_mini_16bit;
}
]);
