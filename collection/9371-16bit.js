window.pixelBatch("9371-16bit",[
function(){
const toy_yoyo_red_16bit = (() => {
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
  const RED = [col("#5a0e1d"), col("#8f1629"), col("#cc2332"), col("#f03e3e"), col("#ff786b"), col("#ffc0b5")];
  const CREAM = [col("#9c8f92"), col("#cfc4be"), col("#f2ece4"), W];
  const STRING = [col("#a69a94"), col("#e8e0d8"), W];
  const SPEED = col("#ffebd2");
  const GOLD = col("#ffe875");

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

  function drawString(endY, phase, sway) {
    for (let a = 0; a < Math.PI * 2; a += 0.14) {
      const lx = 34 + Math.cos(a) * 3.8;
      const ly = 9.0 + Math.sin(a) * 2.6;
      put(layer, lx, ly, Math.sin(a) < 0 ? STRING[2] : STRING[1]);
    }
    for (let y = 12; y <= endY; y++) {
      const t = (y - 13) / Math.max(1, endY - 13);
      const sx = 34 + Math.sin(t * Math.PI * 2 + phase) * 1.4 * Math.sin(t * Math.PI) + sway * t;
      put(layer, sx - 0.5, y, STRING[2]);
      put(layer, sx + 0.5, y, (y & 3) === 0 ? STRING[0] : STRING[1]);
    }
    composite(K);
  }

  function inStar(px, py, rOuter, rInner, rot) {
    const ang = Math.atan2(py, px) - rot + Math.PI * 0.5;
    const sec = ((ang % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const half = Math.PI / 5;
    const u = Math.abs(sec - half) / half;
    const edge = rInner + (rOuter - rInner) * Math.pow(u, 1.35);
    return Math.hypot(px, py) <= edge;
  }

  function drawYoyo(cx, cy, R, rot) {
    const rx = R * 0.94;
    const ry = R;

    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x - (cx + 4.8)) / (rx * 0.92);
        const dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const l = 0.16 + 0.65 * Math.max(0, -0.35 * dx - 0.55 * dy + 0.65 * z);
        const idx = Math.max(0, Math.min(RED.length - 1, Math.floor(l * RED.length)));
        put(layer, x, y, RED[idx]);
      }
    }
    composite(K);

    for (let y = Math.floor(cy - ry + 1); y <= Math.ceil(cy + ry - 1); y++) {
      for (let x = Math.floor(cx - rx * 0.6); x <= Math.ceil(cx + rx * 0.72); x++) {
        const dx = (x - (cx + 2.3)) / (rx * 0.86);
        const dy = (y - cy) / (ry * 0.94);
        if (dx * dx + dy * dy > 1) continue;
        const l = 0.65 - dy * 0.3;
        put(layer, x, y, CREAM[Math.max(0, Math.min(CREAM.length - 1, Math.floor(l * CREAM.length)))]);
      }
    }
    composite(K);

    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x - (cx - 1.5)) / rx;
        const dy = (y - cy) / ry;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const d = Math.sqrt(d2);
        const z = Math.sqrt(1 - d2);
        let l = 0.22 + 0.78 * Math.max(0, -0.48 * dx - 0.55 * dy + 0.68 * z);
        if (d > 0.72 && d < 0.88) l -= 0.14;
        if (dx * -0.5 + dy * -0.62 > 0.55 && d < 0.76) l += 0.28;
        const idx = Math.max(0, Math.min(RED.length - 1, Math.floor((l + dither(x, y) * 0.45) * RED.length)));
        let c = RED[idx];

        const lx = x - (cx - 1.5);
        const ly = y - cy;
        if (d < 0.74 && inStar(lx, ly, R * 0.62, R * 0.26, rot)) {
          c = (lx + ly < -2) ? W : (dy > 0.35 ? CREAM[1] : CREAM[2]);
        } else if (Math.abs(d - 0.76) < 0.055 && dx < 0.2 && dy < 0.2) {
          c = RED[5];
        }
        if (Math.hypot(lx, ly) < 1.9) c = CREAM[3];
        if (Math.hypot(dx + 0.48, dy + 0.48) < 0.18) c = W;
        put(layer, x, y, c);
      }
    }
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const drop = 0.5 + 0.5 * Math.cos(p);
    const cy = 32 + drop * 16.5;
    const sway = Math.sin(p * 2) * 1.6;
    const cx = 33.5 + sway;
    const rot = p * 5;

    drawString(cy - 12, p * 3, sway);

    if (drop > 0.62 || (f >= 6 && f <= 16) || (f >= 32 && f <= 42)) {
      for (let i = -1; i <= 1; i += 2) {
        const yOff = i * 9 + Math.sin(f * 0.8 + i) * 1.8;
        const len = 5 + (drop > 0.75 ? 3 : 0);
        for (let k = 0; k < len; k++) {
          put(layer, cx + (i < 0 ? -19 : 21) + i * Math.round(k * 0.2), cy + yOff - k * (drop > 0.8 ? 0 : 1), k === 0 ? W : SPEED);
        }
      }
      for (let a = 0; a < 5; a++) {
        const ang = rot + a * 1.26;
        if (drop > 0.75 && Math.sin(ang) > 0.2) {
          put(layer, cx - 1.5 + Math.cos(ang) * 17.5, cy + Math.sin(ang) * 17.5, GOLD);
        }
      }
      composite(K);
    }

    drawYoyo(cx, cy, 14.8, rot);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return toy_yoyo_red_16bit;
},
function(){
const toy_kendama_wood_16bit = (() => {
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
  const WOOD = [col("#6e3e1e"), col("#9e602e"), col("#c98947"), col("#e6b36e"), col("#f7d89c")];
  const WOOD_DK = col("#542d16");
  const RED = [col("#5a0e1d"), col("#911829"), col("#cf2330"), col("#f24440"), col("#ff7f70"), W];
  const STRING = [col("#9c8f86"), col("#e3d8cc"), W];
  const HOLE = col("#2d0b14");
  const GOLD = col("#ffe875");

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

  function drawWoodBody(ox, oy) {
    const cx = 36 + ox;
    for (let y = 8; y <= 61; y++) {
      let half = 0;
      if (y < 20) {
        half = 0.9 + ((y - 8) / 12) * 3.1;
      } else if (y < 29) {
        half = 4.0 + Math.sin(((y - 20) / 9) * Math.PI) * 1.1;
      } else if (y < 36) {
        half = 4.2 + ((y - 29) / 7) * 3.0;
      } else if (y < 41) {
        half = 7.2 - ((y - 36) / 5) * 2.5;
      } else if (y < 57) {
        half = 4.7 + ((y - 41) / 16) * 2.4;
      } else {
        half = 7.1 * Math.sqrt(Math.max(0.08, 1 - Math.pow((y - 57) / 4.4, 2)));
      }
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const u = (x - cx) / Math.max(0.8, half);
        let lum = 0.56 - u * 0.44;
        const grain = Math.sin(u * 9 + y * 0.22) * 0.08;
        if (y >= 36 && y <= 39) lum -= 0.14;
        if (y >= 56 && y <= 58) lum -= 0.12;
        if (y < 20 && u < -0.2) lum += 0.2;
        const idx = Math.max(0, Math.min(WOOD.length - 1, Math.floor((lum + grain + dither(x, y) * 0.4) * WOOD.length)));
        let c = WOOD[idx];
        if (y === 37 || y === 57) c = WOOD_DK;
        if (y === 60 && Math.abs(u) < 0.7) c = WOOD_DK;
        put(layer, x, y + oy, c);
      }
    }

    for (let x = -17; x <= 17; x += 0.5) {
      const t = Math.abs(x) / 17;
      let halfH = 3.2;
      if (t > 0.45) {
        const u = (t - 0.45) / 0.55;
        halfH = 3.2 + (x < 0 ? 4.8 : 3.6) * u;
      } else {
        halfH = 4.2 - t * 1.4;
      }
      for (let y = -halfH; y <= halfH; y += 0.5) {
        const v = y / Math.max(1, halfH);
        let lum = 0.62 - v * 0.48;
        if (x < -12 && Math.abs(y) < halfH * 0.7) lum -= 0.2;
        if (x > 13 && Math.abs(y) < halfH * 0.7) lum -= 0.2;
        const grain = Math.sin(x * 0.6 + y * 0.35) * 0.07;
        const idx = Math.max(0, Math.min(WOOD.length - 1, Math.floor((lum + grain) * WOOD.length)));
        let c = WOOD[idx];
        if (x < -14.8 && Math.abs(y) < halfH * 0.72) c = WOOD_DK;
        if (x > 15.0 && Math.abs(y) < halfH * 0.72) c = WOOD_DK;
        put(layer, cx + x, 26 + y + oy, c);
      }
    }

    for (let y = 18; y <= 34; y++) {
      for (let x = -20; x <= -15; x++) {
        const dy = (y - 26) / 8.0;
        const dx = (x + 17.5) / 2.8;
        if (dx * dx + dy * dy <= 1) {
          put(layer, cx + x, y + oy, x < -17 ? WOOD_DK : (dy < -0.2 ? WOOD[3] : WOOD[1]));
        }
      }
    }
    for (let y = 19; y <= 33; y++) {
      for (let x = 15; x <= 20; x++) {
        const dy = (y - 26) / 6.8;
        const dx = (x - 17.5) / 2.6;
        if (dx * dx + dy * dy <= 1) {
          put(layer, cx + x, y + oy, x > 17 ? WOOD_DK : (dy < -0.2 ? WOOD[3] : WOOD[1]));
        }
      }
    }
    composite(K);
  }

  function drawString(x0, y0, x1, y1, slack) {
    const mx = (x0 + x1) * 0.5 - slack * 0.6;
    const my = Math.max(y0, y1) + slack;
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      const sx = u * u * x0 + 2 * u * t * mx + t * t * x1;
      const sy = u * u * y0 + 2 * u * t * my + t * t * y1;
      put(layer, sx, sy, i % 3 === 0 ? STRING[0] : STRING[2]);
      put(layer, sx + 0.6, sy + 0.4, STRING[1]);
    }
    composite(K);
  }

  function drawTama(cx, cy, R, holeAng) {
    for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
      for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
        const dx = (x - cx) / R;
        const dy = (y - cy) / R;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        let lum = 0.2 + 0.8 * Math.max(0, -0.45 * dx - 0.55 * dy + 0.7 * z);
        if (dx * -0.5 + dy * -0.6 > 0.56 && d2 < 0.75) lum += 0.24;
        const idx = Math.max(0, Math.min(RED.length - 1, Math.floor((lum + dither(x, y) * 0.42) * RED.length)));
        let c = RED[idx];
        const hx = Math.sin(holeAng) * 0.35;
        const hy = Math.cos(holeAng) * 0.55;
        if (Math.hypot(dx - hx, dy - hy) < 0.26) c = HOLE;
        if (Math.hypot(dx + 0.42, dy + 0.45) < 0.22) c = W;
        else if (Math.hypot(dx + 0.16, dy + 0.62) < 0.12) c = RED[4];
        put(layer, x, y, c);
      }
    }
    composite(K);
  }

  function easeOut(t) {
    return 1 - (1 - t) * (1 - t);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    let bx = 17, by = 48, holeAng = 0.2, kenOy = 0, slack = 8;

    if (f < 14) {
      const t = f / 14;
      const e = Math.sin(t * Math.PI * 0.5);
      bx = 16 - Math.sin(t * Math.PI) * 5;
      by = 48 - e * 33;
      holeAng = 0.2 + t * 2.2;
      slack = 10 - t * 6;
    } else if (f < 22) {
      const t = (f - 14) / 8;
      bx = 16 + t * 2.5;
      by = 15 + easeOut(t) * 6.5;
      holeAng = 2.4 + t * 0.4;
      slack = 5;
      if (f >= 19) kenOy = Math.sin(((f - 19) / 3) * Math.PI) * 1.8;
    } else if (f < 33) {
      bx = 18.5;
      by = 21.5 + kenOy;
      holeAng = 2.8;
      slack = 7;
      if (f < 25) kenOy = 1.6 * (1 - (f - 22) / 3);
    } else {
      const t = (f - 33) / 15;
      bx = 18.5 - Math.sin(t * Math.PI) * 6;
      by = 21.5 + Math.pow(t, 1.4) * 26.5;
      holeAng = 2.8 - t * 2.6;
      slack = 7 + Math.sin(t * Math.PI) * 4;
    }

    drawString(36, 29 + kenOy, bx + 4, by + 3, slack);
    drawWoodBody(0, kenOy);
    drawTama(bx, by, 10.6, holeAng);

    if (f >= 19 && f <= 26) {
      const r = [1, 2, 3, 3, 2, 1, 0, 0][f - 19];
      if (r > 0) {
        const sx = 12, sy = 11;
        for (let i = -r; i <= r; i++) {
          put(layer, sx + i, sy, Math.abs(i) === r ? GOLD : W);
          put(layer, sx, sy + i, Math.abs(i) === r ? GOLD : W);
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
return toy_kendama_wood_16bit;
},
function(){
const toy_toy_drum_16bit = (() => {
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
  const RED = [col("#610e1f"), col("#a31a2c"), col("#e6333a"), col("#ff7066")];
  const YEL = [col("#9c5808"), col("#e09814"), col("#ffd236"), col("#fff291")];
  const HEAD = [col("#a69b90"), col("#d9d0c1"), col("#f5f0e6"), W];
  const RIM = [col("#5c6882"), col("#9fb0cc"), col("#e1ebfa"), W];
  const STICK = [col("#6e1022"), col("#b82032"), col("#ef3f42"), col("#ff8f82")];
  const NOTE = col("#ffe66d");
  const RING = col("#ffd9a8");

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

  function drawStick(x0, y0, x1, y1) {
    const steps = Math.max(6, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len, ny = dx / len;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = x0 + dx * t;
      const py = y0 + dy * t;
      const rad = 2.0 - t * 0.4;
      for (let w = -rad; w <= rad; w += 0.45) {
        const u = w / rad;
        const idx = u < -0.35 ? 3 : u > 0.45 ? 0 : 2;
        put(layer, px + nx * w, py + ny * w, STICK[idx]);
      }
    }
    for (let dy2 = -4; dy2 <= 4; dy2++) {
      for (let dx2 = -4; dx2 <= 4; dx2++) {
        const d2 = (dx2 * dx2 + dy2 * dy2) / 14.0;
        if (d2 > 1) continue;
        const l = 0.28 + 0.76 * Math.max(0, -0.45 * dx2 / 3.7 - 0.55 * dy2 / 3.7 + 0.68 * Math.sqrt(1 - d2));
        put(layer, x1 + dx2, y1 + dy2, HEAD[Math.max(0, Math.min(HEAD.length - 1, Math.floor(l * HEAD.length)))]);
      }
    }
    put(layer, x1 - 1, y1 - 1, W);
    composite(K);
  }

  function drawDrum(cx, cy, rx, ry, h, squash, hitL, hitR) {
    const erx = rx + squash * 0.85;
    const ery = ry - squash * 0.2;
    const topY = cy + squash * 0.8;
    const botY = topY + h - squash * 0.9;

    for (let x = Math.floor(cx - erx); x <= Math.ceil(cx + erx); x++) {
      const u = (x - cx) / erx;
      if (Math.abs(u) > 1) continue;
      const z = Math.sqrt(1 - u * u);
      const yCurveTop = topY + z * ery;
      const yCurveBot = botY + z * ery;
      const ang = Math.asin(Math.max(-1, Math.min(1, u)));
      const lum = 0.28 + 0.74 * Math.max(0, -0.5 * u + 0.68 * z);

      for (let y = Math.floor(yCurveTop); y <= Math.ceil(yCurveBot); y++) {
        const v = (y - yCurveTop) / Math.max(1, yCurveBot - yCurveTop);
        let c;
        if (v < 0.16 || v > 0.84) {
          const ri = Math.max(0, Math.min(RIM.length - 1, Math.floor((lum + (v < 0.1 ? 0.1 : -0.06)) * RIM.length)));
          c = RIM[ri];
          if (Math.abs(ang * 4.5 - Math.round(ang * 4.5)) < 0.08 && Math.abs(v - (v < 0.5 ? 0.08 : 0.92)) < 0.04) c = K;
        } else {
          const bv = (v - 0.16) / 0.68;
          const phase = ((ang + Math.PI) / (Math.PI * 0.25)) % 2;
          const tooth = 0.08 + 0.84 * Math.abs(phase - 1);
          const isYel = bv < tooth;
          const pal = isYel ? YEL : RED;
          const idx = Math.max(0, Math.min(pal.length - 1, Math.floor((lum + dither(x, y) * 0.38) * pal.length)));
          c = pal[idx];
          if (Math.abs(bv - tooth) < 0.045) c = K;
        }
        put(layer, x, y, c);
      }
    }

    for (let y = Math.floor(topY - ery - 1); y <= Math.ceil(topY + ery + 1); y++) {
      for (let x = Math.floor(cx - erx - 1); x <= Math.ceil(cx + erx + 1); x++) {
        const dx = (x - cx) / erx;
        const dy = (y - topY) / ery;
        const d = Math.hypot(dx, dy);
        if (d > 1) continue;
        if (d > 0.86) {
          const lum = 0.62 - dx * 0.35 - dy * 0.25;
          put(layer, x, y, RIM[Math.max(0, Math.min(RIM.length - 1, Math.floor(lum * RIM.length)))]);
        } else {
          let lum = 0.84 - dx * 0.14 - dy * 0.14;
          if (d > 0.74) lum -= 0.16;
          let c = HEAD[Math.max(0, Math.min(HEAD.length - 1, Math.floor((lum + dither(x, y) * 0.3) * HEAD.length)))];
          if (hitL > 0) {
            const hd = Math.hypot(x - (cx - 10), (y - (topY + 1)) * 2.0);
            if (Math.abs(hd - (1 - hitL) * 10) < 1.2) c = W;
          }
          if (hitR > 0) {
            const hd = Math.hypot(x - (cx + 10), (y - (topY + 1)) * 2.0);
            if (Math.abs(hd - (1 - hitR) * 10) < 1.2) c = W;
          }
          put(layer, x, y, c);
        }
      }
    }
    composite(K);
  }

  function note(cx, cy) {
    put(layer, cx, cy, NOTE);
    put(layer, cx - 1, cy, NOTE);
    put(layer, cx, cy - 1, NOTE);
    for (let k = 1; k <= 5; k++) put(layer, cx, cy - k, NOTE);
    put(layer, cx + 1, cy - 5, NOTE);
    put(layer, cx + 2, cy - 4, NOTE);
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const beatL = f % 24;
    const beatR = (f + 12) % 24;

    const liftL = beatL < 5 ? (beatL / 5) : beatL < 14 ? (1 - Math.sin(((beatL - 5) / 9) * Math.PI * 0.5)) : 0;
    const liftR = beatR < 5 ? (beatR / 5) : beatR < 14 ? (1 - Math.sin(((beatR - 5) / 9) * Math.PI * 0.5)) : 0;

    const hitL = beatL < 7 ? (1 - beatL / 7) : 0;
    const hitR = beatR < 7 ? (1 - beatR / 7) : 0;
    const squash = Math.max(hitL, hitR) * 1.8;

    drawDrum(35, 33, 23.5, 11.2, 19.5, squash, hitL, hitR);

    drawStick(11, 13 - liftL * 2.5, 25, 33 - (1 - hitL) * 10);
    drawStick(59, 13 - liftR * 2.5, 45, 33 - (1 - hitR) * 10);

    if (hitL > 0.25) {
      note(16, 20 - Math.round((1 - hitL) * 6));
      put(layer, 22, 26, RING);
      put(layer, 28, 25, RING);
      composite(K);
    }
    if (hitR > 0.25) {
      note(54, 19 - Math.round((1 - hitR) * 6));
      put(layer, 42, 25, RING);
      put(layer, 48, 26, RING);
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
return toy_toy_drum_16bit;
},
function(){
const toy_duck_pull_toy_16bit = (() => {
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
  const YEL = [col("#9c5808"), col("#de9612"), col("#ffce2e"), col("#ffea75"), col("#fff7c2")];
  const WING = [col("#a66e14"), col("#e3a829"), col("#ffe278"), W];
  const BEAK = [col("#8f2410"), col("#d94c18"), col("#ff822e"), col("#ffbc6b")];
  const WOOD = [col("#5e3418"), col("#965b2d"), col("#c9884c"), col("#ebba7e")];
  const RED = [col("#5e0e1f"), col("#a31b2c"), col("#e6333c"), col("#ff756b")];
  const BRASS = col("#ffe070");
  const BLUSH = col("#ff9494");
  const PUFF = col("#e8f4ff");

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

  function ell(cx, cy, rx, ry, rot, palette) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const pad = Math.ceil(Math.max(rx, ry) + 2);
    for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
      for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * c + dy * s) / rx;
        const v = (-dx * s + dy * c) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const z = Math.sqrt(1 - d2);
        const lum = 0.25 + 0.78 * Math.max(0, -0.42 * (u * c - v * s) - 0.56 * (u * s + v * c) + 0.68 * z);
        const idx = Math.max(0, Math.min(palette.length - 1, Math.floor((lum + dither(x, y) * 0.4) * palette.length)));
        put(layer, x, y, palette[idx]);
      }
    }
  }

  function drawWheel(cx, cy, r, spin, isBack) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d2 = (dx * dx + dy * dy) / (r * r);
        if (d2 > 1) continue;
        const d = Math.sqrt(d2);
        let c;
        if (d < 0.26) {
          c = BRASS;
        } else {
          const ang = Math.atan2(dy, dx) + spin;
          const lum = (isBack ? 0.14 : 0.34) + 0.62 * Math.max(0, -0.45 * dx / r - 0.55 * dy / r + 0.65 * Math.sqrt(1 - d2));
          c = RED[Math.max(0, Math.min(RED.length - 1, Math.floor(lum * RED.length)))];
          if (!isBack && d > 0.42 && d < 0.8 && Math.sin(ang * 4) > 0.72) c = RED[0];
          if (!isBack && d > 0.7 && dx < 0 && dy < 0) c = RED[3];
        }
        put(layer, cx + dx, cy + dy, c);
      }
    }
    composite(K);
  }

  function drawString(x0, y0, phase) {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const sx = x0 + t * 14;
      const sy = y0 - t * 6 + Math.sin(t * Math.PI * 2 - phase) * 2.1 * Math.sin(t * Math.PI);
      put(layer, sx, sy, RED[2]);
      put(layer, sx, sy - 0.6, RED[3]);
    }
    ell(x0 + 14.5, y0 - 6, 2.2, 2.2, 0, WOOD);
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const spin = p * 3;
    const bodyBob = Math.abs(Math.sin(p * 2)) * 1.4;
    const nod = Math.sin(p * 2 - 0.6) * 2.4;

    drawWheel(21, 51, 5.2, spin, true);
    drawWheel(40, 51, 5.2, spin, true);

    drawString(48, 49 - bodyBob, p * 2);

    for (let y = 45; y <= 50; y++) {
      for (let x = 11; x <= 48; x++) {
        const dx = Math.max(0, Math.abs(x - 29.5) - 16);
        const dy = Math.max(0, Math.abs(y - 47.5) - 1.2);
        if (dx * dx + dy * dy > 2.2 * 2.2) continue;
        const lum = 0.72 - (y - 45) * 0.14;
        const grain = Math.sin(x * 0.4 + y) * 0.06;
        put(layer, x, y - bodyBob * 0.5, WOOD[Math.max(0, Math.min(WOOD.length - 1, Math.floor((lum + grain) * WOOD.length)))]);
      }
    }
    composite(K);

    const by = 37 - bodyBob;
    ell(13.5, by - 4, 6.2, 4.2, -0.58, YEL);
    ell(27.5, by, 14.8, 10.6, -0.06, YEL);
    ell(36.5, by - 5 + nod * 0.5, 6.5, 9.2, 0.25, YEL);
    composite(K);

    ell(26, by + 1, 8.6, 5.2, 0.18, WING);
    put(layer, 22, by, WING[3]);
    put(layer, 25, by - 1, WING[3]);
    put(layer, 28, by + 1, WING[0]);
    composite(K);

    const hx = 39 + nod * 0.45;
    const hy = 22.5 + nod - bodyBob;
    ell(hx + 7.2, hy + 2.5, 6.2, 3.2, 0.12, BEAK);
    put(layer, hx + 5.5, hy + 1.2, BEAK[3]);
    put(layer, hx + 9.0, hy + 2.8, BEAK[0]);
    composite(K);

    ell(hx, hy, 9.6, 8.8, 0.08, YEL);
    ell(hx - 1.5, hy - 8.2, 2.2, 2.8, -0.4, YEL);
    ell(hx + 1.2, hy - 8.6, 2.0, 2.4, 0.3, YEL);
    ell(hx + 0.5, hy + 3.0, 2.6, 1.8, 0, [BLUSH]);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (dx * dx + dy * dy <= 4.1) put(layer, hx + 3.2 + dx, hy - 0.8 + dy, K);
      }
    }
    put(layer, hx + 2.6, hy - 1.8, W);
    composite(K);

    drawWheel(17, 52.5, 6.2, spin, false);
    drawWheel(37, 52.5, 6.2, spin, false);

    for (let i = 0; i < 2; i++) {
      const k = ((f + i * 24) % 48) / 48;
      if (k < 0.6) {
        const px = 9 - k * 5;
        const py = 53 - k * 7;
        const r = Math.sin((k / 0.6) * Math.PI) * 2.5;
        if (r > 0.8) {
          ell(px, py, r, r, 0, [PUFF, W]);
          composite(K);
        }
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
return toy_duck_pull_toy_16bit;
},
function(){
const toy_bubble_wand_16bit = (() => {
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
  const BK = col("#4f5b99");
  const W = col("#fffefd");
  const PINK = [col("#8c1e55"), col("#d4387d"), col("#ff6ba9"), col("#ffa8d0"), col("#ffe2f0")];
  const FILM = [col("#a6f2ff"), col("#f7c8ff"), col("#c2ffe2")];
  const IRID = [col("#75eeff"), col("#aefce0"), col("#fff29e"), col("#ffb5e4"), col("#c9bdff")];
  const SHEEN = col("#f2faff");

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

  function starDist(px, py, rOut, rIn, rot) {
    const ang = Math.atan2(py, px) - rot + Math.PI * 0.5;
    const sec = ((ang % (Math.PI * 2 / 5)) + Math.PI * 2 / 5) % (Math.PI * 2 / 5);
    const half = Math.PI / 5;
    const u = Math.abs(sec - half) / half;
    const edge = rIn + (rOut - rIn) * Math.pow(u, 1.25);
    return Math.hypot(px, py) / edge;
  }

  function drawWand(sway, filmPhase) {
    const hx0 = 11, hy0 = 59;
    const hx1 = 27 + sway * 0.45, hy1 = 41;
    const dx = hx1 - hx0, dy = hy1 - hy0;
    const len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len;
    const nx = -uy, ny = ux;

    for (let s = 0; s <= len; s += 0.4) {
      const px = hx0 + ux * s;
      const py = hy0 + uy * s;
      const rad = 2.4 + (s < 4.5 ? 1.4 : 0);
      const stripe = (Math.floor(s * 0.42) & 1) === 0;
      for (let w = -rad; w <= rad; w += 0.4) {
        const u = w / rad;
        let idx = stripe ? 2 : 3;
        if (u < -0.35) idx = Math.min(4, idx + 1);
        else if (u > 0.45) idx = Math.max(0, idx - 2);
        put(layer, px + nx * w, py + ny * w, PINK[idx]);
      }
    }

    const sx = 30 + sway;
    const sy = 33.5;
    const rot = -0.25 + sway * 0.03;
    for (let y = Math.floor(sy - 13); y <= Math.ceil(sy + 13); y++) {
      for (let x = Math.floor(sx - 13); x <= Math.ceil(sx + 13); x++) {
        const sd = starDist(x - sx, y - sy, 12.6, 6.4, rot);
        if (sd > 1.03) continue;
        if (sd >= 0.64) {
          const lum = 0.72 - ((x - sx) * 0.04 + (y - sy) * 0.045);
          put(layer, x, y, PINK[Math.max(0, Math.min(PINK.length - 1, Math.floor(lum * PINK.length)))]);
        } else {
          const wave = Math.sin((x + y) * 0.42 + filmPhase);
          if (wave > 0.55) put(layer, x, y, FILM[0]);
          else if (wave < -0.5) put(layer, x, y, FILM[1]);
          else if (Math.abs((x - sx) + (y - sy)) < 1.5) put(layer, x, y, W);
        }
      }
    }
    composite(K);
  }

  function drawBubble(cx, cy, r, wobble, phase, tint) {
    if (r < 1.5) return;
    const rx = r * (1 + wobble);
    const ry = r * (1 - wobble * 0.8);
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1.0) continue;
        if (d > 0.68) {
          const ang = Math.atan2(dy, dx) + phase + tint;
          const idx = ((Math.floor(((ang + Math.PI) / (Math.PI * 2)) * IRID.length) % IRID.length) + IRID.length) % IRID.length;
          let c = IRID[idx];
          if (d > 0.82 && dx < 0 && dy < 0) c = W;
          put(layer, x, y, c);
        } else {
          if (r >= 4 && Math.hypot(dx + 0.36, dy + 0.36) < 0.28) put(layer, x, y, W);
          else if (r >= 5.5 && Math.hypot(dx - 0.38, dy - 0.36) < 0.14) put(layer, x, y, W);
          else if (r >= 4.5 && ((x + y) & 1) === 0 && d > 0.5 && dx > 0 && dy > 0) put(layer, x, y, SHEEN);
        }
      }
    }
    composite(BK);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const sway = Math.sin(p) * 1.8;

    drawWand(sway, p * 2);

    const b1x = 51 + Math.sin(p) * 2.0;
    const b1y = 17 + Math.cos(p) * 2.2;
    drawBubble(b1x, b1y, 8.8, Math.sin(p * 2) * 0.06, p, 0);

    const b2x = 39 + Math.cos(p) * 1.8;
    const b2y = 12 + Math.sin(p) * 1.8;
    drawBubble(b2x, b2y, 4.8, Math.cos(p * 2) * 0.07, -p, 2);

    const b3x = 57 + Math.sin(p + 1.5) * 1.8;
    const b3y = 35 + Math.cos(p + 1.5) * 2.2;
    drawBubble(b3x, b3y, 5.8, Math.sin(p * 2 + 1.2) * 0.07, p + 1.4, 3);

    const u4 = ((f + 10) % 48) / 48;
    const b4x = 39 + u4 * 9;
    const b4y = 33 - u4 * 9 + Math.sin(u4 * Math.PI * 2) * 1.5;
    const b4r = 2.0 + Math.sin(u4 * Math.PI) * 2.2;
    if (b4r > 1.8) drawBubble(b4x, b4y, b4r, 0.04, p * 2, 1);

    const g = (f - 4 + 48) % 48;
    if (g < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][g];
      if (r > 0) {
        for (let i = -r; i <= r; i++) {
          put(layer, 21 + i, 18, Math.abs(i) === r ? IRID[0] : W);
          put(layer, 21, 18 + i, Math.abs(i) === r ? IRID[0] : W);
        }
        composite(BK);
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
return toy_bubble_wand_16bit;
},
function(){
const toy_paper_airplane_16bit = (() => {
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
  const WB = col("#2a5e9e");
  const W = col("#fffefd");
  const PAPER_TOP = [col("#dbe7fa"), col("#eef5ff"), W];
  const PAPER_MID = [col("#94b0db"), col("#b8cef0"), col("#dbe8fc")];
  const PAPER_SH = [col("#5a75a6"), col("#7391bf"), col("#94afdc")];
  const PAPER_DK = [col("#3b4f78"), col("#516a99")];
  const WIND = [col("#3aa0f2"), col("#7ed6ff"), col("#cff4ff"), W];

  function put(target, x, y, c) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix >= 4 && iy >= 4 && ix <= N - 5 && iy <= N - 5) target[iy * N + ix] = c;
  }

  function composite(edgeCol) {
    for (let y = 3; y <= N - 4; y++) {
      for (let x = 3; x <= N - 4; x++) {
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

  function tri(a, b, c, colorFn) {
    const minX = Math.max(4, Math.floor(Math.min(a[0], b[0], c[0])));
    const maxX = Math.min(N - 5, Math.ceil(Math.max(a[0], b[0], c[0])));
    const minY = Math.max(4, Math.floor(Math.min(a[1], b[1], c[1])));
    const maxY = Math.min(N - 5, Math.ceil(Math.max(a[1], b[1], c[1])));
    function cross(px, py, x0, y0, x1, y1) {
      return (px - x0) * (y1 - y0) - (py - y0) * (x1 - x0);
    }
    const area = cross(c[0], c[1], a[0], a[1], b[0], b[1]);
    if (Math.abs(area) < 0.01) return;
    const s = area > 0 ? 1 : -1;
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const e0 = cross(x, y, a[0], a[1], b[0], b[1]) * s;
        const e1 = cross(x, y, b[0], b[1], c[0], c[1]) * s;
        const e2 = cross(x, y, c[0], c[1], a[0], a[1]) * s;
        if (e0 >= -0.2 && e1 >= -0.2 && e2 >= -0.2) {
          const u = e2 / Math.abs(area);
          const v = e0 / Math.abs(area);
          put(layer, x, y, colorFn(u, v));
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      put(layer, x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, c);
    }
  }

  function drawRibbonTrail(x0, y0, len, amp, phase, thick) {
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x0 - t * len;
      const y = y0 + t * (len * 0.56) + Math.sin(t * 4.5 - phase) * amp * Math.sin(t * Math.PI);
      const r = thick * Math.sin(t * Math.PI * 0.92 + 0.15);
      if (r < 0.35) continue;
      for (let w = -r; w <= r; w += 0.5) {
        const c = w < -r * 0.2 ? WIND[3] : t > 0.65 ? WIND[0] : (w > r * 0.35 ? WIND[0] : WIND[1]);
        put(layer, x, y + w, c);
      }
    }
    composite(WB);
  }

  function drawPlane(cx, cy, pitch, roll) {
    const cp = Math.cos(pitch), sp = Math.sin(pitch);
    function xf(lx, ly) {
      return [cx + lx * cp - ly * sp, cy + lx * sp + ly * cp];
    }

    const nose = xf(22, -1);
    const tailL = xf(-15, -13 + roll * 1.4);
    const foldL = xf(-13, -1);
    const keelB = xf(-11, 10.5);
    const foldR = xf(-12, 3.2);
    const tailR = xf(-9, 11.5 - roll * 1.0);

    tri(nose, keelB, foldR, (u, v) => (u + v > 0.85 ? PAPER_DK[0] : v < 0.25 ? PAPER_DK[1] : PAPER_DK[0]));
    tri(nose, foldL, keelB, (u, v) => (v < 0.18 ? PAPER_SH[2] : u < 0.3 ? PAPER_SH[0] : PAPER_SH[1]));
    composite(K);

    tri(nose, foldR, tailR, (u, v) => (u < 0.12 ? PAPER_MID[2] : v < 0.45 ? PAPER_MID[1] : PAPER_MID[0]));
    seg(nose[0], nose[1], foldR[0], foldR[1], PAPER_SH[0]);
    composite(K);

    tri(nose, tailL, foldL, (u, v) => (u < 0.1 || v < 0.08 ? W : u + v > 0.88 ? PAPER_TOP[0] : v < 0.42 ? PAPER_TOP[2] : PAPER_TOP[1]));
    seg(nose[0], nose[1], tailL[0], tailL[1], W);
    seg(nose[0], nose[1], foldL[0], foldL[1], PAPER_MID[1]);
    composite(K);

    const p1 = xf(13, -4.5);
    const p2 = xf(3, -7.2);
    seg(p1[0], p1[1], p2[0], p2[1], W);
    composite(null);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const glideY = Math.sin(p) * 3.0;
    const glideX = Math.cos(p) * 1.0;
    const pitch = -0.34 + Math.cos(p) * 0.1;
    const roll = Math.sin(p * 2) * 1.0;

    const px = 40 + glideX;
    const py = 27 + glideY;

    drawRibbonTrail(px - 16, py + 7, 19, 2.2, p * 2, 1.45);
    drawRibbonTrail(px - 12, py + 13, 14, 1.8, p * 2 + 1.4, 1.15);
    drawRibbonTrail(px - 18, py - 2, 12, 1.4, p * 2 + 2.6, 0.95);

    drawPlane(px, py, pitch, roll);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return toy_paper_airplane_16bit;
},
function(){
const play_chess_knight_w_16bit = (() => {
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
  const IV = [col("#6e5b48"), col("#9e876a"), col("#cbb799"), col("#e8dcc5"), col("#f7f1e3"), W];
  const GOLD_RIM = col("#ffe79c");
  const EYE = col("#251728");
  const FELT = col("#6b4438");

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

  function polyFill(pts, shadeFn) {
    let minY = N, maxY = 0;
    for (const q of pts) {
      minY = Math.min(minY, Math.floor(q[1]));
      maxY = Math.max(maxY, Math.ceil(q[1]));
    }
    for (let y = Math.max(2, minY); y <= Math.min(N - 3, maxY); y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= y + 0.01) !== (b[1] <= y + 0.01)) {
          xs.push(a[0] + (y + 0.01 - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.max(2, Math.floor(xs[i]));
        const x1 = Math.min(N - 3, Math.ceil(xs[i + 1]));
        for (let x = x0; x <= x1; x++) {
          const u = (x - x0) / Math.max(1, x1 - x0);
          put(layer, x, y, shadeFn(x, y, u));
        }
      }
    }
  }

  function drawPedestal(cx) {
    const profile = [
      [44, 13.0],
      [46, 15.6],
      [48, 13.2],
      [50, 14.2],
      [53, 18.8],
      [56, 20.4],
      [59, 19.6],
      [62, 18.2]
    ];
    for (let y = 44; y <= 62; y++) {
      let half = 14;
      for (let i = 0; i < profile.length - 1; i++) {
        const [y0, w0] = profile[i];
        const [y1, w1] = profile[i + 1];
        if (y >= y0 && y <= y1) {
          half = w0 + ((y - y0) / (y1 - y0)) * (w1 - w0);
          break;
        }
      }
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const u = (x - cx) / Math.max(1, half);
        const z = Math.sqrt(Math.max(0, 1 - u * u));
        let lum = 0.24 + 0.78 * Math.max(0, -0.5 * u + 0.62 * z);
        if (y === 44 || y === 48 || y === 51 || y === 58) lum -= 0.24;
        if (y === 46 || y === 55) lum += 0.14;
        if (y === 61 && Math.abs(u) < 0.85) {
          put(layer, x, y, FELT);
          continue;
        }
        const idx = Math.max(0, Math.min(IV.length - 1, Math.floor((lum + dither(x, y) * 0.35) * IV.length)));
        let c = IV[idx];
        if (y === 45 && u < -0.1 && u > -0.65) c = W;
        if (y === 54 && u < -0.05 && u > -0.55) c = W;
        put(layer, x, y, c);
      }
    }
    composite(K);
  }

  function drawHorseHead(px, py, tilt, gleamY) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    function xf(lx, ly) {
      return [px + lx * ct - ly * st, py + lx * st + ly * ct];
    }

    const manePts = [
      xf(4, -31), xf(10, -29), xf(13, -25), xf(11, -22),
      xf(16, -18), xf(14, -15), xf(18, -11), xf(15, -7),
      xf(17, -3), xf(13, 1), xf(6, -1), xf(2, -14), xf(1, -26)
    ];
    polyFill(manePts, (x, y, u) => {
      let lum = 0.64 - u * 0.48;
      if (Math.sin((y - py) * 0.65) > 0.35) lum -= 0.14;
      if (Math.abs(y - gleamY) < 2.2 && u < 0.5) lum += 0.3;
      return IV[Math.max(0, Math.min(IV.length - 1, Math.floor(lum * IV.length)))];
    });
    composite(K);

    const earBack = [xf(0, -27), xf(3, -37), xf(7, -27)];
    polyFill(earBack, (x, y, u) => IV[u < 0.4 ? 2 : 0]);
    composite(K);

    const neckHead = [
      xf(-13, 1),
      xf(-11, -7),
      xf(-5, -13),
      xf(-7, -15),
      xf(-12, -13),
      xf(-17, -11),
      xf(-21, -13),
      xf(-22, -17),
      xf(-19, -20),
      xf(-12, -25),
      xf(-6, -29),
      xf(-2, -37),
      xf(3, -28),
      xf(9, -22),
      xf(12, -13),
      xf(11, -3),
      xf(12, 1)
    ];
    polyFill(neckHead, (x, y, u) => {
      let lum = 0.86 - u * 0.58;
      if (y - py > -6 && u > 0.4) lum -= 0.1;
      if (Math.abs(y - gleamY) < 2.0 && u < 0.42) return W;
      const idx = Math.max(0, Math.min(IV.length - 1, Math.floor((lum + dither(x, y) * 0.35) * IV.length)));
      return IV[idx];
    });

    const cheek = xf(-7, -17);
    const chin = xf(-12, -14);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      put(layer, cheek[0] + (chin[0] - cheek[0]) * t, cheek[1] + (chin[1] - cheek[1]) * t, IV[1]);
    }
    const brow0 = xf(-11, -24), brow1 = xf(-5, -26);
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      put(layer, brow0[0] + (brow1[0] - brow0[0]) * t, brow0[1] + (brow1[1] - brow0[1]) * t, W);
    }
    const chest0 = xf(-9, -2), chest1 = xf(-5, -10);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      put(layer, chest0[0] + (chest1[0] - chest0[0]) * t, chest0[1] + (chest1[1] - chest0[1]) * t, W);
    }

    const eye = xf(-10.5, -21);
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= 1.2) put(layer, eye[0] + dx, eye[1] + dy, EYE);
      }
    }
    put(layer, eye[0] - 0.5, eye[1] - 0.8, W);

    const nos = xf(-18.5, -15.5);
    put(layer, nos[0], nos[1], IV[0]);
    put(layer, nos[0] + 1, nos[1], IV[1]);

    const mouth0 = xf(-21, -13.5), mouth1 = xf(-16, -12.5);
    for (let i = 0; i <= 6; i++) {
      const t = i / 6;
      put(layer, mouth0[0] + (mouth1[0] - mouth0[0]) * t, mouth0[1] + (mouth1[1] - mouth0[1]) * t, IV[1]);
    }

    const collar0 = xf(-11, -1), collar1 = xf(11, -1);
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      put(layer, collar0[0] + (collar1[0] - collar0[0]) * t, collar0[1] + (collar1[1] - collar0[1]) * t, t < 0.45 ? W : IV[1]);
    }
    composite(K);
  }

  function star(cx, cy, r) {
    if (r <= 0) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      put(layer, cx + i, cy, Math.abs(i) === ir ? GOLD_RIM : W);
      put(layer, cx, cy + i, Math.abs(i) === ir ? GOLD_RIM : W);
    }
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const nod = (Math.sin(p) * 0.5 + 0.5) * -0.13;
    const gleamY = ((f % 48) / 48) * 52 + 8;

    drawPedestal(35);
    drawHorseHead(35, 44, nod, gleamY);

    const a = (f - 10 + 48) % 48;
    if (a < 9) star(17, 16, [0, 1, 2, 3, 3, 2, 1, 0, 0][a]);
    const b = (f - 32 + 48) % 48;
    if (b < 8) star(54, 23, [0, 1, 2, 2, 2, 1, 0, 0][b]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return play_chess_knight_w_16bit;
},
function(){
const play_poker_chips_16bit = (() => {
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
  const RED = [col("#5e0d1e"), col("#9e182a"), col("#e3323e"), col("#ff7366")];
  const BLU = [col("#0d2c66"), col("#1652ab"), col("#2e8bf0"), col("#7bc9ff")];
  const GRN = [col("#0d472c"), col("#167d47"), col("#2bb865"), col("#7bed9f")];
  const CRM = [col("#9ca4bd"), col("#d6deed"), W];
  const GOLD = col("#ffe76e");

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

  function drawChip(cx, cy, rx, ry, h, pal, showTop, phaseRot) {
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 1) continue;
      const z = Math.sqrt(1 - u * u);
      const yTop = cy + z * ry;
      const ang = Math.asin(Math.max(-1, Math.min(1, u))) + phaseRot;
      const isStripe = Math.cos(ang * 4) > 0.62;
      const lum = 0.25 + 0.72 * Math.max(0, -0.5 * u + 0.65 * z);
      for (let y = Math.floor(yTop); y <= Math.ceil(yTop + h); y++) {
        let c;
        if (y === Math.ceil(yTop + h)) {
          c = K;
        } else if (isStripe) {
          c = CRM[Math.max(0, Math.min(CRM.length - 1, Math.floor(lum * CRM.length)))];
        } else {
          c = pal[Math.max(0, Math.min(pal.length - 1, Math.floor(lum * pal.length)))];
        }
        put(layer, x, y, c);
      }
    }

    if (showTop) {
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          const dx = (x - cx) / rx;
          const dy = (y - cy) / ry;
          const d = Math.hypot(dx, dy);
          if (d > 1) continue;
          const ang = Math.atan2(dy, dx) + phaseRot;
          const edgeSpot = d > 0.74 && Math.cos(ang * 8) > 0.55;
          const ringLine = d > 0.54 && d < 0.64;
          const diam = (Math.abs(dx) * 1.4 + Math.abs(dy) * 1.4) < 0.34;
          let c;
          if (edgeSpot || ringLine) {
            c = dx < 0.2 && dy < 0.2 ? W : CRM[1];
          } else if (diam) {
            c = W;
          } else {
            const lum = 0.7 - dx * 0.26 - dy * 0.22;
            c = pal[Math.max(0, Math.min(pal.length - 1, Math.floor(lum * pal.length)))];
          }
          if (d > 0.9 && dy < 0) c = dx < 0 ? pal[3] : pal[2];
          put(layer, x, y, c);
        }
      }
    }
    composite(K);
  }

  function drawFlippingChip(cx, cy, rx, ry, flipAng, pal) {
    const cF = Math.cos(flipAng);
    const absC = Math.abs(cF);
    const ery = Math.max(2.0, ry * absC + 2.4 * Math.abs(Math.sin(flipAng)));
    const thick = 3.6 + (1 - absC) * 1.4;
    if (absC < 0.28) {
      drawChip(cx, cy - 1, rx * 0.95, 2.2, thick, pal, true, flipAng);
    } else {
      drawChip(cx, cy, rx * (0.94 + 0.06 * absC), ery, 4.0, pal, true, flipAng * 2);
    }
  }

  function star(cx, cy, r) {
    if (r <= 0) return;
    const ir = Math.round(r);
    for (let i = -ir; i <= ir; i++) {
      put(layer, cx + i, cy, Math.abs(i) === ir ? GOLD : W);
      put(layer, cx, cy + i, Math.abs(i) === ir ? GOLD : W);
    }
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);

    const backStack = [BLU, GRN, BLU, GRN, BLU, GRN, BLU];
    for (let i = 0; i < backStack.length; i++) {
      const y = 52 - i * 4.8;
      drawChip(24, y, 14.5, 6.2, 4.8, backStack[i], i === backStack.length - 1, i * 0.25);
    }

    const landingBounce = (f >= 32 && f <= 37) ? Math.sin(((f - 32) / 5) * Math.PI) * 1.4 : 0;
    const frontStack = [GRN, RED, BLU, RED, GRN];
    for (let i = 0; i < frontStack.length; i++) {
      const y = 56 - i * 4.8 + landingBounce;
      drawChip(45, y, 14.8, 6.4, 4.8, frontStack[i], i === frontStack.length - 1, i * 0.3 + 0.4);
    }

    const topRestY = 56 - frontStack.length * 4.8 + landingBounce;
    if (f < 28) {
      const t = f / 28;
      const lift = Math.sin(t * Math.PI) * 14.0;
      const flipAng = t * Math.PI * 2;
      drawFlippingChip(45, topRestY - lift, 14.8, 6.4, flipAng, RED);
      if (t > 0.32 && t < 0.72) {
        const r = [1, 2, 3, 2, 1][Math.floor(((t - 0.32) / 0.4) * 5)] || 1;
        star(56, Math.round(topRestY - lift - 4), r);
      }
    } else {
      drawChip(45, topRestY, 14.8, 6.4, 4.8, RED, true, 0.2);
      if (f >= 33 && f <= 41) {
        const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][f - 33];
        star(33, 29, r);
      }
    }

    const a = (f - 18 + 48) % 48;
    if (a < 8) star(14, 18, [0, 1, 2, 2, 2, 1, 0, 0][a]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return play_poker_chips_16bit;
},
function(){
const play_roulette_mini_16bit = (() => {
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
  const WOOD = [col("#3b1710"), col("#632b19"), col("#914626"), col("#bd6839")];
  const GOLD = [col("#75390b"), col("#ba6e14"), col("#f0b528"), col("#ffe77a"), W];
  const RED_P = [col("#6e1020"), col("#b81e2c"), col("#ea3b40")];
  const BLK_P = [col("#171824"), col("#2d3042"), col("#4a4e69")];
  const GRN_P = [col("#0d4f2d"), col("#1b8c4e"), col("#36c970")];
  const TRACK = [col("#1f1014"), col("#3d1c18"), col("#633123")];
  const BALL = [col("#99a6c4"), col("#d6e0f2"), W];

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

  function drawBowl(cx, cy, rx, ry, wheelAng) {
    const baseH = 9.5;
    for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
      const u = (x - cx) / rx;
      if (Math.abs(u) > 1) continue;
      const z = Math.sqrt(1 - u * u);
      const yTop = cy + z * ry;
      const lum = 0.28 + 0.72 * Math.max(0, -0.52 * u + 0.65 * z);
      for (let y = Math.floor(yTop); y <= Math.ceil(yTop + baseH); y++) {
        const v = (y - yTop) / baseH;
        if (v > 0.78) {
          put(layer, x, y, GOLD[Math.max(0, Math.min(GOLD.length - 1, Math.floor(lum * (GOLD.length - 1))))]);
        } else {
          put(layer, x, y, WOOD[Math.max(0, Math.min(WOOD.length - 1, Math.floor(lum * WOOD.length)))]);
        }
      }
    }

    const pockets = 16;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        const d = Math.hypot(dx, dy);
        if (d > 1) continue;
        const ang = Math.atan2(dy, dx);
        const lum = 0.62 - dx * 0.34 - dy * 0.3;

        if (d > 0.87) {
          put(layer, x, y, WOOD[Math.max(0, Math.min(WOOD.length - 1, Math.floor(lum * WOOD.length)))]);
        } else if (d > 0.82) {
          put(layer, x, y, GOLD[Math.max(0, Math.min(GOLD.length - 1, Math.floor((lum + 0.15) * GOLD.length)))]);
        } else if (d > 0.70) {
          const td = (d - 0.70) / 0.12;
          const idx = td > 0.55 ? 0 : td < 0.2 ? 2 : 1;
          put(layer, x, y, TRACK[idx]);
        } else if (d > 0.64) {
          put(layer, x, y, GOLD[Math.max(0, Math.min(GOLD.length - 1, Math.floor((lum + 0.08) * GOLD.length)))]);
        } else if (d > 0.34) {
          const rel = ((ang - wheelAng) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
          const pos = (rel / (Math.PI * 2)) * pockets;
          const idx = Math.floor(pos);
          const frac = pos - idx;
          if (frac < 0.12 || frac > 0.88) {
            put(layer, x, y, GOLD[d > 0.5 ? 2 : 3]);
          } else {
            const pal = idx === 0 ? GRN_P : (idx % 2 === 0 ? BLK_P : RED_P);
            put(layer, x, y, pal[Math.max(0, Math.min(pal.length - 1, Math.floor((lum + 0.1) * pal.length)))]);
          }
        } else {
          const cone = 0.55 - dx * 0.4 - dy * 0.35 + (d > 0.28 ? -0.15 : 0.1);
          put(layer, x, y, GOLD[Math.max(0, Math.min(GOLD.length - 1, Math.floor(cone * GOLD.length)))]);
        }
      }
    }
    composite(K);
  }

  function drawTurret(cx, cy, wheelAng) {
    for (let y = Math.floor(cy - 9); y <= Math.ceil(cy + 1); y++) {
      const half = y < cy - 5 ? 2.2 : 3.2;
      for (let x = Math.floor(cx - half); x <= Math.ceil(cx + half); x++) {
        const u = (x - cx) / half;
        put(layer, x, y, GOLD[Math.max(0, Math.min(GOLD.length - 1, Math.floor((0.68 - u * 0.42) * GOLD.length)))]);
      }
    }

    for (let i = 0; i < 4; i++) {
      const a = wheelAng + i * Math.PI * 0.5;
      const ex = cx + Math.cos(a) * 10.5;
      const ey = (cy - 4) + Math.sin(a) * 7.2;
      const steps = 16;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const px = cx + (ex - cx) * t;
        const py = (cy - 4) + (ey - (cy - 4)) * t;
        put(layer, px, py, s > steps - 3 ? GOLD[4] : GOLD[3]);
        put(layer, px, py + 1, GOLD[1]);
      }
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx * dx + dy * dy <= 1.2) put(layer, ex + dx, ey + dy, dy < 0 ? GOLD[4] : GOLD[2]);
        }
      }
    }

    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = (dx * dx + dy * dy) / 9;
        if (d2 > 1) continue;
        const lum = 0.3 + 0.72 * Math.max(0, -0.45 * dx / 3 - 0.55 * dy / 3 + 0.68 * Math.sqrt(1 - d2));
        put(layer, cx + dx, cy - 10 + dy, GOLD[Math.max(0, Math.min(GOLD.length - 1, Math.floor(lum * GOLD.length)))]);
      }
    }
    composite(K);
  }

  function drawBall(bx, by) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const d2 = (dx * dx + dy * dy) / 8.5;
        if (d2 > 1) continue;
        const lum = 0.25 + 0.8 * Math.max(0, -0.45 * dx / 2.9 - 0.55 * dy / 2.9 + 0.68 * Math.sqrt(1 - d2));
        put(layer, bx + dx, by + dy, BALL[Math.max(0, Math.min(BALL.length - 1, Math.floor(lum * BALL.length)))]);
      }
    }
    put(layer, bx - 1, by - 1, W);
    composite(K);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const wheelAng = p * 1.0;
    const ballAng = -p * 2.0 + 0.5;
    const cx = 35, cy = 32;
    const rx = 27.5, ry = 21.0;

    drawBowl(cx, cy, rx, ry, wheelAng);

    const bx = cx + Math.cos(ballAng) * rx * 0.76;
    const by = cy + Math.sin(ballAng) * ry * 0.76;
    const ballInFront = Math.sin(ballAng) > 0;

    if (!ballInFront) drawBall(bx, by);
    drawTurret(cx, cy, wheelAng);
    if (ballInFront) drawBall(bx, by);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    render(f);
    return canvas;
  };
})();
return play_roulette_mini_16bit;
},
function(){
const play_bingo_cage_16bit = (() => {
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
  const GOLD = [col("#6e360b"), col("#b06814"), col("#ebb228"), col("#ffe673"), W];
  const WOOD = [col("#4a2016"), col("#7d3822"), col("#b05633")];
  const BALLS = [
    [col("#6e1020"), col("#d42436"), col("#ff756b"), W],
    [col("#123980"), col("#2474e6"), col("#80c6ff"), W],
    [col("#8c5608"), col("#eba814"), col("#fff27a"), W],
    [col("#0f5c35"), col("#1ea65a"), col("#7ef0a6"), W]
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

  function line(x0, y0, x1, y1, r, pal) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const px = x0 + (x1 - x0) * t;
      const py = y0 + (y1 - y0) * t;
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
          if (dx * dx + dy * dy <= r * r) {
            const idx = Math.max(0, Math.min(pal.length - 1, Math.floor((0.68 - dy * 0.28) * pal.length)));
            put(layer, px + dx, py + dy, pal[idx]);
          }
        }
      }
    }
  }

  function drawBall(cx, cy, r, pal) {
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        const d2 = (dx * dx + dy * dy) / (r * r);
        if (d2 > 1) continue;
        const lum = 0.25 + 0.78 * Math.max(0, -0.45 * dx / r - 0.55 * dy / r + 0.68 * Math.sqrt(1 - d2));
        put(layer, cx + dx, cy + dy, pal[Math.max(0, Math.min(pal.length - 1, Math.floor(lum * pal.length)))]);
      }
    }
    put(layer, cx - r * 0.35, cy - r * 0.35, W);
    composite(K);
  }

  function drawStandAndChute() {
    for (let y = 55; y <= 60; y++) {
      for (let x = 10; x <= 53; x++) {
        const u = (y - 55) / 5;
        put(layer, x, y, WOOD[u < 0.3 ? 2 : u < 0.72 ? 1 : 0]);
      }
    }
    line(13, 56, 16, 29, 2.0, GOLD);
    line(48, 56, 46, 29, 2.0, GOLD);
    composite(K);

    for (let s = 0; s <= 20; s++) {
      const t = s / 20;
      const sx = 34 + t * 22;
      const sy = 46 + t * 10 - Math.sin(t * Math.PI) * 2.5;
      for (let w = -2.2; w <= 2.2; w += 0.6) {
        put(layer, sx, sy + w, w < -0.5 ? GOLD[3] : w > 0.8 ? GOLD[0] : GOLD[2]);
      }
    }
    composite(K);
  }

  function drawCageRim(cx, cy, R) {
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const cos = Math.cos(a), sin = Math.sin(a);
      put(layer, cx + cos * R, cy + sin * R, sin < 0 ? GOLD[3] : GOLD[1]);
      put(layer, cx + cos * (R - 1.1), cy + sin * (R - 1.1), sin < -0.3 ? GOLD[4] : GOLD[2]);
      put(layer, cx + cos * (R - 2.0), cy + sin * (R - 2.0), GOLD[0]);
    }
    composite(K);
  }

  function drawCageRibs(cx, cy, R, rot, isFront) {
    const numMeridians = 6;
    for (let m = 0; m < numMeridians; m++) {
      const a = rot + (m / numMeridians) * Math.PI * 2;
      for (let i = 0; i <= 26; i++) {
        const lat = -Math.PI * 0.46 + (i / 26) * Math.PI * 0.92;
        const cr = Math.cos(lat) * (R - 1.4);
        const x = cx + Math.sin(a) * cr;
        const y = cy + Math.sin(lat) * (R - 1.4);
        const z = Math.cos(a) * Math.cos(lat);
        if ((z >= 0) !== isFront) continue;
        put(layer, x, y, isFront ? (y < cy - 3 ? GOLD[4] : GOLD[3]) : GOLD[1]);
      }
    }
    for (const lat of [-0.46, 0.0, 0.46]) {
      const cr = Math.cos(lat) * (R - 1.4);
      const py = cy + Math.sin(lat) * (R - 1.4);
      for (let i = 0; i <= 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        if ((Math.cos(a) >= 0) !== isFront) continue;
        put(layer, cx + Math.sin(a) * cr, py, isFront ? (lat < 0 ? GOLD[3] : GOLD[2]) : GOLD[0]);
      }
    }
    composite(null);
  }

  function render(f) {
    buf.fill(0);
    layer.fill(0);
    const p = (f / 48) * Math.PI * 2;
    const cx = 31, cy = 29, R = 17.8;

    drawStandAndChute();

    const crankY = 29 + Math.sin(p * 2) * 7.5;
    const crankX = 56 + Math.cos(p * 2) * 2.5;
    line(46, 29, 54, 29, 1.5, GOLD);
    line(54, 29, crankX, crankY, 1.6, GOLD);
    line(crankX, crankY, crankX + 5.5, crankY, 2.2, WOOD);
    composite(K);

    drawCageRim(cx, cy, R);
    drawCageRibs(cx, cy, R, p * 2, false);

    const ballSeeds = [
      { ph: 0.0, r: 9.2, col: 0, sp: 2 },
      { ph: 1.2, r: 10.6, col: 1, sp: 2 },
      { ph: 2.3, r: 8.6, col: 2, sp: 2 },
      { ph: 3.4, r: 10.2, col: 3, sp: 2 },
      { ph: 4.5, r: 6.2, col: 1, sp: 2 },
      { ph: 5.3, r: 11.4, col: 2, sp: 2 },
      { ph: 0.6, r: 4.8, col: 0, sp: 2 }
    ];
    for (let i = 0; i < ballSeeds.length; i++) {
      const b = ballSeeds[i];
      const ang = p * b.sp + b.ph;
      const bounce = Math.abs(Math.sin(p * 2 + b.ph * 1.4)) * 3.5;
      const bx = cx + Math.sin(ang) * b.r * 0.85;
      const by = cy + 6.5 + Math.cos(ang * 1.5) * 4.5 - bounce;
      drawBall(bx, by, 4.3, BALLS[b.col]);
    }

    drawCageRibs(cx, cy, R, p * 2, true);
    drawCageRim(cx, cy, R);

    const popT = f / 48;
    if (popT < 0.72) {
      const u = popT / 0.72;
      let ox, oy;
      if (u < 0.45) {
        const s = u / 0.45;
        ox = 36 + s * 18;
        oy = 46 + s * 7.5 - Math.sin(s * Math.PI) * 2.5;
      } else {
        const s = (u - 0.45) / 0.55;
        ox = 54 + s * 5;
        oy = 53.5 - Math.abs(Math.sin(s * Math.PI * 1.6)) * 6.5 * (1 - s * 0.35);
      }
      drawBall(ox, oy, 4.7, BALLS[0]);
      if (u > 0.42 && u < 0.72) {
        const r = [1, 2, 3, 2, 1][Math.floor(((u - 0.42) / 0.3) * 5)] || 1;
        const sx = Math.round(ox + 3), sy = Math.round(oy - 7);
        for (let i = -r; i <= r; i++) {
          put(layer, sx + i, sy, Math.abs(i) === r ? SPARK : W);
          put(layer, sx, sy + i, Math.abs(i) === r ? SPARK : W);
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
return play_bingo_cage_16bit;
}
]);
