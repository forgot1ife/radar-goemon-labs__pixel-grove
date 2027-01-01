window.pixelBatch("9091-iso",[
function(){
const body_open_hand_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), buf = new Uint32Array(len);

  const OX = 41, OY = 64;
  const LX = -0.28, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OUT = hx("#2b1822"), W = hx("#ffffff"), WV = hx("#ffe394");
  const SKN = [hx("#a85c4f"), hx("#cf7d65"), hx("#eba081"), hx("#fabfa0"), hx("#ffdec4")];
  const PNK = hx("#f7a8a8"), TIPW = hx("#fff2e6"), CR = hx("#b56254");

  function shade(l) { return l > 0.84 ? 4 : l > 0.44 ? 3 : l > 0.08 ? 2 : l > -0.34 ? 1 : 0; }
  function smin(a, b, k) {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  }
  function capDist(x, y, z, x0, y0, z0, r0, x1, y1, z1, r1) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const l2 = dx * dx + dy * dy + dz * dz || 1;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy + (z - z0) * dz) / l2));
    return Math.hypot(x - (x0 + dx * t), y - (y0 + dy * t), z - (z0 + dz * t)) - (r0 + (r1 - r0) * t);
  }
  function ellDist(x, y, z, cx, cy, cz, rx, ry, rz) {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = (z - cz) / rz;
    return (Math.hypot(nx, ny, nz) - 1.0) * Math.min(rx, ry, rz);
  }

  // Smooth unified 3D hand sculpture SDF (zero sausage seams!)
  function handSdf(x, y, z) {
    // Plump soft wrist + fleshy rounded palm body
    const wrist = ellDist(x, y, z, 0, 0, 5.0, 8.6, 5.2, 6.8);
    const palm = ellDist(x, y, z, 0.2, 0.2, 17.5, 13.4, 6.2, 12.6);
    const thenar = ellDist(x, y, z, -5.8, 1.8, 14.0, 6.2, 5.4, 6.8); // soft thumb base cushion
    let d = smin(smin(wrist, palm, 4.0), thenar, 3.2);
    // Clean flat bottom wrist cuff
    d = Math.max(d, -z - 0.8);

    // Five plump spread rounded fingers blending gracefully into palm!
    const fThumb  = capDist(x, y, z, -7.8, 0.8, 15.0, 3.8, -18.5, 1.8, 25.0, 3.1);
    const fIndex  = capDist(x, y, z, -7.0, 0.1, 25.8, 3.2, -10.8, 0.3, 44.5, 2.75);
    const fMiddle = capDist(x, y, z, -0.4, 0.0, 27.5, 3.3,  -0.6, 0.1, 49.0, 2.85);
    const fRing   = capDist(x, y, z,  5.8, 0.0, 26.2, 3.1,   8.6, 0.3, 45.2, 2.65);
    const fPinky  = capDist(x, y, z, 10.6, 0.2, 22.8, 2.8,  16.2, 0.5, 37.0, 2.35);

    d = smin(d, fThumb, 2.4);
    d = smin(d, fIndex, 1.8);
    d = smin(d, fMiddle, 1.8);
    d = smin(d, fRing, 1.8);
    d = smin(d, fPinky, 1.8);
    return d;
  }

  const TIPS = [
    [-18.5, 1.8, 25.0],
    [-10.8, 0.3, 44.5],
    [ -0.6, 0.1, 49.0],
    [  8.6, 0.3, 45.2],
    [ 16.2, 0.5, 37.0]
  ];

  // Precompute unified static 3D hand pixel buffers once at init (fast <0.2ms/frame + silky normals!)
  const HW = 62, HH = 66, BX = 10, BY = 6;
  const gCol = new Uint32Array(HW * HH);
  const gBuf = new Uint32Array(HW * HH);
  (function bakeHand() {
    for (let j = 0; j < HH; j++) {
      const sy0 = (BY + j) + 0.5 - OY;
      for (let i = 0; i < HW; i++) {
        const sx0 = (BX + i) + 0.5 - OX;
        const X0 = sy0 + sx0 * 0.5, Y0 = sy0 - sx0 * 0.5;
        let hitS = -999;
        for (let s = 48; s >= -8; s -= 1.6) {
          if (handSdf(X0 + s, Y0 + s, s) <= 0) {
            let lo = s, hi = s + 1.6;
            for (let k = 0; k < 4; k++) {
              const m = (lo + hi) * 0.5;
              if (handSdf(X0 + m, Y0 + m, m) <= 0) lo = m;
              else hi = m;
            }
            hitS = lo;
            break;
          }
        }
        if (hitS < -900) continue;
        const wx = X0 + hitS, wy = Y0 + hitS, wz = hitS;
        const e = 0.55;
        const gx = handSdf(wx + e, wy, wz) - handSdf(wx - e, wy, wz);
        const gy = handSdf(wx, wy + e, wz) - handSdf(wx, wy - e, wz);
        const gz = handSdf(wx, wy, wz + e) - handSdf(wx, wy, wz - e);
        const gl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / gl, ny = gy / gl, nz = gz / gl;

        let c = SKN[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        // Cute rosy fingertip pads on front face
        if (wy > -0.2) {
          for (let ti = 0; ti < TIPS.length; ti++) {
            const tp = TIPS[ti];
            if (Math.hypot(wx - tp[0], wz - tp[2]) < 2.2) {
              c = (wx < tp[0] && wz > tp[2]) ? TIPW : PNK;
              break;
            }
          }
        }
        // Subtle crisp iconic palm crease lines (heart line + life line + wrist line)
        if (wy > 2.2) {
          if (wx >= -6.2 && wx <= 9.2) {
            const hz = 23.0 - ((wx - 2.0) * 0.14) ** 2 * 2.8;
            if (Math.abs(wz - hz) < 0.62) c = CR;
          }
          if (wx >= -8.0 && wx <= -1.2 && wz >= 10.5 && wz <= 21.5) {
            const tx = -1.2 - Math.sqrt(Math.max(0, 36 - (wz - 16.0) ** 2)) * 0.85;
            if (Math.abs(wx - tx) < 0.58) c = CR;
          }
          if (Math.abs(wz - 6.0) < 0.58 && Math.abs(wx) < 5.6) c = CR;
        }
        // Soft knuckle crease shading pips along inner fingers
        for (const [kx, kz] of [[-9.0, 34], [-0.5, 37.5], [7.2, 35.5], [13.2, 29.8]]) {
          if (wy > 1.2 && Math.abs(wz - kz) < 0.5 && Math.abs(wx - kx) < 1.3) c = SKN[1];
        }
        if (wz < 1.6) c = SKN[0];
        gCol[j * HW + i] = c;
      }
    }
    for (let j = 0; j < HH; j++) {
      for (let i = 0; i < HW; i++) {
        const idx = j * HW + i;
        if (gCol[idx]) { gBuf[idx] = gCol[idx]; continue; }
        if ((i > 0 && gCol[idx - 1]) || (i < HW - 1 && gCol[idx + 1]) || (j > 0 && gCol[idx - HW]) || (j < HH - 1 && gCol[idx + HW])) {
          gBuf[idx] = OUT;
        }
      }
    }
  })();

  function waveArc(side, ang, rad, c) {
    const cx = 41, cy = 46;
    const base = side < 0 ? Math.PI + 0.52 : -0.52;
    for (let k = -0.22; k <= 0.22; k += 0.05) {
      const a = base + k + ang * 0.45;
      const sx = Math.round(cx + Math.cos(a) * rad);
      const sy = Math.round(cy + Math.sin(a) * rad);
      if (sx > 2 && sy > 2 && sx < S - 3 && sy < S - 3) buf[sy * S + sx] = c;
    }
  }

  function render(t) {
    buf.fill(0);
    // Friendly waving bye-bye swing around wrist pivot (41, 64) twice per 48f!
    const wave = Math.sin(t * Math.PI * 2 / 24);
    const ang = wave * 0.19;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const px0 = 41, py0 = 64;

    // Nearest-neighbor integer-exact rotation of the true 3D hand sculpture around wrist!
    for (let y = 4; y < S - 3; y++) {
      const dy = y - py0;
      for (let x = 4; x < S - 3; x++) {
        const dx = x - px0;
        const sx = Math.round(px0 + dx * ca + dy * sa) - BX;
        const sy = Math.round(py0 - dx * sa + dy * ca) - BY;
        if (sx >= 0 && sy >= 0 && sx < HW && sy < HH) {
          const c = gBuf[sy * HW + sx];
          if (c) buf[y * S + x] = c;
        }
      }
    }

    // Playful golden bye-bye motion arcs near outer swing peaks
    if (wave > 0.48) {
      waveArc(1, ang, 31, WV);
      if (wave > 0.72) waveArc(1, ang, 34, W);
    }
    if (wave < -0.48) {
      waveArc(-1, ang, 31, WV);
      if (wave < -0.72) waveArc(-1, ang, 34, W);
    }
    void col;

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return body_open_hand_iso;
},
function(){
const body_white_tooth_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const buf = new Uint32Array(len);

  const OX = 40, OY = 41;
  const LX = -0.30, LY = 0.48, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OUT = hx("#23223b"), W = hx("#ffffff"), GD = hx("#ffe87d");
  const ENM = [hx("#8b9ec4"), hx("#b5c5e3"), hx("#d8e3f5"), hx("#eef3fc"), hx("#ffffff")];
  const BL0 = hx("#459ee8"), BL1 = hx("#85d4ff"), BL2 = hx("#ccf0ff");

  function smin(a, b, k) {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  }
  function ellDist(x, y, z, cx, cy, cz, rx, ry, rz) {
    const nx = (x - cx) / rx, ny = (y - cy) / ry, nz = (z - cz) / rz;
    return (Math.hypot(nx, ny, nz) - 1.0) * Math.min(rx, ry, rz);
  }
  function capDist(x, y, z, x0, y0, z0, r0, x1, y1, z1, r1) {
    const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy + (z - z0) * dz) / (dx * dx + dy * dy + dz * dz)));
    return Math.hypot(x - (x0 + dx * t), y - (y0 + dy * t), z - (z0 + dz * t)) - (r0 + (r1 - r0) * t);
  }

  // True 3D glossy molar SDF with FOUR rounded chewing cusps visible from iso view + twin roots!
  function toothSdf(x, y, z) {
    const c1 = ellDist(x, y, z, -8.2,  6.5, 13.5, 9.5, 9.2, 9.8);
    const c2 = ellDist(x, y, z,  8.2,  6.5, 13.5, 9.5, 9.2, 9.8);
    const c3 = ellDist(x, y, z, -8.2, -6.5, 13.8, 9.5, 9.2, 9.8);
    const c4 = ellDist(x, y, z,  8.2, -6.5, 13.8, 9.5, 9.2, 9.8);
    let d = smin(smin(c1, c2, 4.2), smin(c3, c4, 4.2), 4.2);
    const belly = ellDist(x, y, z, 0, 0, 4.8, 17.5, 15.2, 11.2);
    d = smin(d, belly, 4.5);
    const dimple = ellDist(x, y, z, 0, 0, 21.8, 6.2, 5.5, 3.8);
    d = Math.max(d, -dimple);
    const rL = capDist(x, y, z, -9.0, 0, -2.0, 7.6, -9.8, 0, -19.5, 4.4);
    const rR = capDist(x, y, z,  9.0, 0, -2.0, 7.6,  9.8, 0, -19.5, 4.4);
    d = smin(d, Math.min(rL, rR), 2.8);
    const cleft = capDist(x, y, z, 0, 0, -12.5, 3.2, 0, 0, -28.0, 5.8);
    d = Math.max(d, -cleft);
    return d;
  }

  function shade(l) { return l > 0.85 ? 4 : l > 0.45 ? 3 : l > 0.08 ? 2 : l > -0.35 ? 1 : 0; }

  // Pre-bake static 3D molar geometry (base color, diag pos, root/gloss mask, silhouette) once at init!
  const mask = new Uint8Array(len);
  const baseCol = new Uint32Array(len);
  const baseSh = new Uint8Array(len);
  const diagArr = new Float32Array(len);
  const isSpec = new Uint8Array(len);
  const activeIdx = [];

  (function bakeTooth() {
    for (let y = 8; y <= 72; y++) {
      const sy = y + 0.5 - OY;
      for (let x = 14; x <= 66; x++) {
        const sx = x + 0.5 - OX;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let hitS = -999;
        for (let s = 26; s >= -26; s -= 2.2) {
          if (toothSdf(X0 + s, Y0 + s, s) <= 0) {
            let lo = s, hi = s + 2.2;
            for (let k = 0; k < 5; k++) {
              const m = (lo + hi) * 0.5;
              if (toothSdf(X0 + m, Y0 + m, m) <= 0) lo = m;
              else hi = m;
            }
            hitS = lo;
            break;
          }
        }
        if (hitS < -900) continue;
        const wx = X0 + hitS, wy = Y0 + hitS, wz = hitS;
        const e = 0.55;
        const gx = toothSdf(wx + e, wy, wz) - toothSdf(wx - e, wy, wz);
        const gy = toothSdf(wx, wy + e, wz) - toothSdf(wx, wy - e, wz);
        const gz = toothSdf(wx, wy, wz + e) - toothSdf(wx, wy, wz - e);
        const gl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / gl, ny = gy / gl, nz = gz / gl;
        let sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
        if (wz < -4 && Math.abs(wx) < 6.5) sh = Math.min(sh, 1);
        const i = y * S + x;
        mask[i] = 1;
        baseSh[i] = sh;
        baseCol[i] = (nx < -0.55 && wz < 4 && wz > -15) ? BL2 : ENM[sh];
        diagArr[i] = wx * 0.8 + wz * 0.65;
        if (wy > 6 && Math.hypot((wx + 9.0) / 4.2, (wz - 9.5) / 5.5) <= 1.0) isSpec[i] = 1;
        activeIdx.push(i);
      }
    }
    // Precompute 1px outline pixel indices
    for (let y = 7; y <= 73; y++) {
      for (let x = 13; x <= 67; x++) {
        const i = y * S + x;
        if (!mask[i] && (mask[i - 1] === 1 || mask[i + 1] === 1 || mask[i - S] === 1 || mask[i + S] === 1)) {
          mask[i] = 2;
          activeIdx.push(i);
        }
      }
    }
  })();

  function drawSparkle(cx, cy, size, onWhite) {
    if (size <= 0) return;
    cx = Math.round(cx); cy = Math.round(cy);
    const rim = onWhite ? BL0 : BL1;
    const tip = onWhite ? BL1 : GD;
    for (let k = 1; k <= size; k++) {
      const c = k === size ? tip : W;
      if (onWhite) {
        if (cy > 2 && cx - k > 2) buf[(cy - 1) * S + (cx - k)] = rim;
        if (cy < S - 3 && cx - k > 2) buf[(cy + 1) * S + (cx - k)] = rim;
        if (cy > 2 && cx + k < S - 3) buf[(cy - 1) * S + (cx + k)] = rim;
        if (cy < S - 3 && cx + k < S - 3) buf[(cy + 1) * S + (cx + k)] = rim;
        if (cx > 2 && cy - k > 2) buf[(cy - k) * S + (cx - 1)] = rim;
        if (cx < S - 3 && cy - k > 2) buf[(cy - k) * S + (cx + 1)] = rim;
        if (cx > 2 && cy + k < S - 3) buf[(cy + k) * S + (cx - 1)] = rim;
        if (cx < S - 3 && cy + k < S - 3) buf[(cy + k) * S + (cx + 1)] = rim;
      }
      if (cx - k > 1) buf[cy * S + (cx - k)] = c;
      if (cx + k < S - 2) buf[cy * S + (cx + k)] = c;
      if (cy - k > 1) buf[(cy - k) * S + cx] = c;
      if (cy + k < S - 2) buf[(cy + k) * S + cx] = c;
    }
    buf[cy * S + cx] = W;
    if (size >= 3) {
      buf[(cy - 1) * S + (cx - 1)] = W;
      buf[(cy - 1) * S + (cx + 1)] = W;
      buf[(cy + 1) * S + (cx - 1)] = W;
      buf[(cy + 1) * S + (cx + 1)] = W;
    }
  }

  function render(t) {
    buf.fill(0);
    const b = Math.round(Math.sin(t * Math.PI * 2 / N) * 1.1);
    const gleam = (t / N) * 64 - 28;
    const shift = -b * S;

    for (let k = 0; k < activeIdx.length; k++) {
      const i = activeIdx[k];
      const ti = i + shift;
      if (ti < 0 || ti >= len) continue;
      if (mask[i] === 2) { buf[ti] = OUT; continue; }
      let c = isSpec[i] ? W : baseCol[i];
      const dd = Math.abs(diagArr[i] - gleam);
      if (dd < 3.0) c = W;
      else if (dd < 5.0 && baseSh[i] === 2) c = ENM[3];
      buf[ti] = c;
    }

    const s1 = t < 16 ? [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0][t] : 0;
    const s2 = (t >= 14 && t < 31) ? [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0][t - 14] : 0;
    const s3 = (t >= 30 && t < 47) ? [0, 1, 2, 3, 4, 5, 4, 3, 2, 1, 1, 0, 0, 0, 0, 0, 0][t - 30] : 0;
    drawSparkle(24, 18 - b, s1, true);
    drawSparkle(56, 35 - b, s2, true);
    drawSparkle(22, 51 - b, s3, false);
    if (t >= 24 && t <= 30) {
      drawSparkle(61, 17 - b, [0, 1, 2, 2, 1, 0, 0][t - 24], false);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return body_white_tooth_iso;
},
function(){
const body_brain_idea_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 40, OY = 49;
  const LX = -0.28, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OUT = hx("#2d1629"), W = hx("#ffffff");
  const PNK = [hx("#99395d"), hx("#c75679"), hx("#e87b9a"), hx("#ffa8bf"), hx("#ffd1dc")];
  const STM = [hx("#823251"), hx("#ad496b"), hx("#c96b85"), hx("#e08ba2"), hx("#f5b8c7")];
  const Y0 = hx("#d98b14"), Y1 = hx("#ffbe2e"), Y2 = hx("#ffe666"), Y3 = hx("#fff7bd");

  function shade(l) { return l > 0.86 ? 4 : l > 0.46 ? 3 : l > 0.08 ? 2 : l > -0.35 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  function plotEll(cx, cy, cz, rx, ry, rz, id, mat, glowTop) {
    const p = iso(cx, cy, cz);
    const br = Math.max(rx, ry, rz);
    const xa = Math.max(2, Math.floor(p[0] - br * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(p[0] + br * 1.48 + 1));
    const ya = Math.max(2, Math.floor(p[1] - br * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(p[1] + br * 1.32 + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ux = (X0 - cx) / rx, uy = (Y0 - cy) / ry, uz = (-cz) / rz;
        const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
        const A = ex * ex + ey * ey + ez * ez, B = ux * ex + uy * ey + uz * ez;
        const C = ux * ux + uy * uy + uz * uz - 1, D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx0 = (ux + s * ex) / rx, ny0 = (uy + s * ey) / ry, nz0 = (uz + s * ez) / rz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        let sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
        let c = mat[sh];
        if (glowTop && nz > 0.72 && Math.abs(X0 + s) < 10) c = Y3;
        dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = mat[0];
      }
    }
  }

  function plotGyrus(pts, r, id, glowTop) {
    const segs = pts.length - 1;
    for (let s = 0; s < segs; s++) {
      const a = pts[s], b = pts[s + 1];
      const n = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 1.5));
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        plotEll(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r, id, PNK, glowTop);
      }
    }
  }

  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : W;
      if (x - k > 2) buf[y * S + x - k] = cc;
      if (x + k < S - 3) buf[y * S + x + k] = cc;
      if (y - k > 2) buf[(y - k) * S + x] = cc;
      if (y + k < S - 3) buf[(y + k) * S + x] = cc;
    }
  }

  function drawSparkBurst(cx, cy, t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2 / 24);
    const coreR = 3.0 + pulse * 1.1;
    const spk = new Uint8Array(len);
    const spc = new Uint32Array(len);
    for (let dy = -7; dy <= 7; dy++) {
      for (let dx = -7; dx <= 7; dx++) {
        const sx = cx + dx, sy = cy + dy;
        if (sx < 3 || sy < 3 || sx >= S - 3 || sy >= S - 3) continue;
        const man = Math.abs(dx) + Math.abs(dy);
        const euc = Math.hypot(dx, dy);
        if (euc <= coreR) {
          spk[sy * S + sx] = 1;
          spc[sy * S + sx] = euc < coreR * 0.55 ? W : Y3;
        } else if (man <= 6 + Math.round(pulse * 1.8) && (Math.abs(dx) <= 1 || Math.abs(dy) <= 1)) {
          spk[sy * S + sx] = 1;
          spc[sy * S + sx] = man < 5 ? Y2 : Y1;
        }
      }
    }
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        const i = y * S + x;
        if (spk[i]) buf[i] = spc[i];
        else if (spk[i - 1] || spk[i + 1] || spk[i - S] || spk[i + S]) buf[i] = Y0;
      }
    }
    // Radiating golden idea ticks above crown
    const rayLen = 3 + Math.round(pulse * 1.8);
    const rayStart = 8 + Math.round(pulse * 1.4);
    const angles = [-Math.PI * 0.5, -Math.PI * 0.78, -Math.PI * 0.22, -Math.PI * 0.96, -Math.PI * 0.04];
    for (let i = 0; i < angles.length; i++) {
      const a = angles[i];
      for (let k = rayStart; k <= rayStart + rayLen - (i & 1 ? 0 : 1); k++) {
        const rx = Math.round(cx + Math.cos(a) * k);
        const ry = Math.round(cy + 3 + Math.sin(a) * k);
        if (rx > 3 && ry > 3 && rx < S - 3 && ry < S - 3) {
          buf[ry * S + rx] = k === rayStart ? W : (k < rayStart + 2 ? Y2 : Y1);
        }
      }
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    const pulse = Math.sin(t * Math.PI * 2 / 24);
    const sc = 1.0 + pulse * 0.045;
    const glowTop = pulse > 0.2;

    // 1. Small rounded brain stem sitting underneath (-z)
    plotEll(0, -1, -13 * sc, 4.6 * sc, 4.6 * sc, 5.2 * sc, 1, STM, false);
    plotEll(0, -1, -18.5 * sc, 3.6 * sc, 3.6 * sc, 3.8 * sc, 1, STM, false);

    // 2. Plump twin pink cerebral hemispheres (separated cleanly along x=0!)
    for (const side of [-1, 1]) {
      const hid = side < 0 ? 10 : 20;
      const gx = (v) => side * v * sc;
      // Core hemisphere body volume
      plotEll(gx(10.5), 0, 2 * sc, 9.5 * sc, 13.8 * sc, 11.2 * sc, hid, PNK, glowTop);
      // Sculpted rounded 3D gyri ridges wrapping front, top, and outer side!
      plotGyrus([
        [gx(4.2), -7.5 * sc, 10.5 * sc],
        [gx(11.0), -3.5 * sc, 11.8 * sc],
        [gx(13.8),  3.2 * sc,  9.2 * sc]
      ], 3.8 * sc, hid + 1, glowTop);
      plotGyrus([
        [gx(4.5),  8.2 * sc,  9.8 * sc],
        [gx(12.2), 7.8 * sc,  6.5 * sc],
        [gx(15.2), 4.0 * sc,  1.2 * sc]
      ], 3.6 * sc, hid + 2, glowTop);
      plotGyrus([
        [gx(16.2), -4.5 * sc,  2.0 * sc],
        [gx(12.5),  2.5 * sc, -1.5 * sc],
        [gx(4.5),   9.8 * sc, -0.8 * sc]
      ], 3.6 * sc, hid + 3, false);
      plotGyrus([
        [gx(14.5), -1.5 * sc, -6.5 * sc],
        [gx(10.0),  5.8 * sc, -7.2 * sc],
        [gx(4.2),   8.5 * sc, -7.8 * sc]
      ], 3.4 * sc, hid + 4, false);
      // Rear hemisphere curve bulge
      plotGyrus([
        [gx(5.0), -11.5 * sc,  4.8 * sc],
        [gx(12.0), -10.5 * sc, 2.2 * sc],
        [gx(13.0), -8.5 * sc, -4.5 * sc]
      ], 3.5 * sc, hid + 5, false);
    }

    // Inner gyrus creases & crisp 1px outer silhouette
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.4) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // 3. Glowing golden eureka spark burst popping above the brain!
    drawSparkBurst(40, 15, t);

    // Floating twinkling golden idea motes on both sides
    const m1 = (t + 4) % 24;
    if (m1 < 12) star(14, 24 - Math.floor(m1 * 0.7), [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][m1], Y2);
    const m2 = (t + 16) % 24;
    if (m2 < 12) star(64, 26 - Math.floor(m2 * 0.7), [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][m2], Y2);
    const m3 = (t + 10) % 24;
    if (m3 < 9) star(56, 14 - Math.floor(m3 * 0.3), [0, 1, 2, 2, 1, 1, 0, 0, 0][m3], Y3);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return body_brain_idea_iso;
},
function(){
const body_lungs_breath_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 41, OY = 46;
  const LX = -0.28, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OUT = hx("#2b1521"), W = hx("#ffffff"), AIR = hx("#c2eeff");
  const COR = [hx("#8f2c3e"), hx("#bd4251"), hx("#e36469"), hx("#fa8c88"), hx("#ffbab2")];
  const TRC = [hx("#7890b0"), hx("#a8bdd6"), hx("#d6e4f2"), hx("#f2f7fc"), hx("#ffffff")];
  const BRN = hx("#ffd1d4");

  function shade(l) { return l > 0.86 ? 4 : l > 0.46 ? 3 : l > 0.08 ? 2 : l > -0.35 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  function plotCylZ(cx, cy, z0, z1, r, id, mat, ringMode) {
    const pT = iso(cx, cy, z1), pB = iso(cx, cy, z0);
    const xa = Math.max(2, Math.floor(pT[0] - r * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(pT[0] + r * 1.48 + 1));
    const ya = Math.max(2, Math.floor(pT[1] - r - 1));
    const yb = Math.min(S - 3, Math.ceil(pB[1] + r + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ux = X0 - cx, uy = Y0 - cy;
        const A = 2, B = ux + uy, C = ux * ux + uy * uy - r * r;
        const D = B * B - A * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = Math.max(sa, z0), hi = Math.min(sb, z1);
        if (hi < lo) continue;
        const isCap = sb >= z1 && z1 >= lo;
        const s = isCap ? z1 : sb;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        let c;
        if (isCap) {
          const d = Math.hypot(X0 + s - cx, Y0 + s - cy);
          c = d < r * 0.58 ? TRC[0] : TRC[3];
        } else {
          const nx = (ux + s) / r, ny = (uy + s) / r;
          let sh = shade((nx * LX + ny * LY) / LL);
          if (ringMode && ((Math.floor(s) % 3) === 0)) sh = Math.min(4, sh + 1);
          c = mat[sh];
        }
        dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = mat[0];
      }
    }
  }

  function plotBall(cx, cy, cz, r, id, mat) {
    const p = iso(cx, cy, cz);
    const xa = Math.max(2, Math.floor(p[0] - r * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(p[0] + r * 1.48 + 1));
    const ya = Math.max(2, Math.floor(p[1] - r * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(p[1] + r * 1.32 + 1));
    const r2 = r * r;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ox = X0 - cx, oy = Y0 - cy, oz = -cz;
        const A = 3, B = ox + oy + oz, C = ox * ox + oy * oy + oz * oz - r2;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx = (ox + s) / r, ny = (oy + s) / r, nz = (oz + s) / r;
        dep[i] = dv; oid[i] = id;
        col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = mat[0];
      }
    }
  }

  // Fast coarse-step SDF lung lobe hugging windpipe closely (zero gap!)
  function lungDist(wx, wy, wz, side, sx, sy, sz, liftZ) {
    const lx = wx * side;
    const lz = wz - liftZ;
    const shiftX = (11.8 - lz * 0.16) * sx;
    const rx = (10.8 * sx) * (0.86 + Math.max(0, -lz / (18.8 * sz)) * 0.28);
    const ry = 8.4 * sy;
    const rz = 18.8 * sz;
    const nx = (lx - shiftX) / rx;
    const ny = wy / ry;
    const nz = lz / rz;
    let d = nx * nx + ny * ny + nz * nz - 1.0;
    if (nz < -0.58 && Math.abs(nx) < 0.72) d += (0.72 - Math.abs(nx)) * (-0.58 - nz) * 1.4;
    if (lx < 4.5) d += (4.5 - lx) * 0.12;
    return d;
  }

  function plotLung(side, id, sx, sy, sz, liftZ, breath) {
    const p = iso(side * (11.8 * sx), 0, liftZ);
    const xa = Math.max(2, Math.floor(p[0] - 20));
    const xb = Math.min(S - 3, Math.ceil(p[0] + 20));
    const ya = Math.max(2, Math.floor(p[1] - 28));
    const yb = Math.min(S - 3, Math.ceil(p[1] + 26));

    for (let y = ya; y <= yb; y++) {
      const sy0 = y + 0.5 - OY;
      for (let x = xa; x <= xb; x++) {
        const sx0 = x + 0.5 - OX;
        const X0 = sy0 + sx0 * 0.5, Y0 = sy0 - sx0 * 0.5;
        let hitS = -999;
        for (let s = 17; s >= -24; s -= 2.4) {
          if (lungDist(X0 + s, Y0 + s, s, side, sx, sy, sz, liftZ) <= 0) {
            let lo = s, hi = s + 2.4;
            for (let k = 0; k < 4; k++) {
              const m = (lo + hi) * 0.5;
              if (lungDist(X0 + m, Y0 + m, m, side, sx, sy, sz, liftZ) <= 0) lo = m;
              else hi = m;
            }
            hitS = lo;
            break;
          }
        }
        if (hitS < -900) continue;
        const dv = X0 + Y0 + 3 * hitS;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const wx = X0 + hitS, wy = Y0 + hitS, wz = hitS;
        const e = 0.6;
        const gx = lungDist(wx + e, wy, wz, side, sx, sy, sz, liftZ) - lungDist(wx - e, wy, wz, side, sx, sy, sz, liftZ);
        const gy = lungDist(wx, wy + e, wz, side, sx, sy, sz, liftZ) - lungDist(wx, wy - e, wz, side, sx, sy, sz, liftZ);
        const gz = lungDist(wx, wy, wz + e, side, sx, sy, sz, liftZ) - lungDist(wx, wy, wz - e, side, sx, sy, sz, liftZ);
        const gl = Math.hypot(gx, gy, gz) || 1;
        let sh = shade(((gx * LX + gy * LY + gz * LZ) / (gl * LL)) + breath * 0.12);
        const lx = wx * side, lz = wz - liftZ;
        if (wy > 1.5) {
          if (side < 0 && Math.abs(lz - (lx * 0.36 - 4.5)) < 0.72) sh = 0;
          if (side > 0) {
            if (Math.abs(lz - (lx * 0.32 - 2.2)) < 0.72) sh = 0;
            if (Math.abs(lz - (-lx * 0.25 - 6.5)) < 0.68 && lx > 9.5) sh = 0;
          }
        }
        let c = COR[sh];
        if (wy > 3.2 && Math.hypot((lx - 11 * sx) / 3.2, (lz - 9.5 * sz) / 4.8) <= 1.0) c = COR[4];
        if (wy > 2.8 && breath > 0.28) {
          if ((Math.abs(lx - 11.5 * sx) < 0.7 && lz > -8 && lz < 4) ||
              (Math.abs(lz - (lx - 11.5 * sx) * 0.9) < 0.65 && lx > 6.5 && lx < 15.5 && lz > -2 && lz < 7)) {
            c = breath > 0.6 ? W : BRN;
          }
        }
        dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = COR[0];
      }
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);
    const breath = 0.5 - 0.5 * Math.cos(t * Math.PI * 2 / N);
    const sx = 0.94 + breath * 0.15;
    const sy = 0.95 + breath * 0.12;
    const sz = 0.96 + breath * 0.08;
    const liftZ = breath * 1.2;

    // 1. Central ringed cartilage trachea windpipe & thicker bronchial branches
    plotCylZ(0, 0, 7.5, 29.5, 3.6, 1, TRC, true);
    for (const side of [-1, 1]) {
      for (let k = 0; k <= 5; k++) {
        const u = k / 5;
        plotBall(side * (1.2 + u * 8.0), 0.2, 9.8 - u * 4.8, 2.75, 1, TRC);
      }
    }

    // 2. Twin coral-pink lungs hugging the branching bronchi!
    plotLung(-1, 2, sx, sy, sz, liftZ, breath);
    plotLung( 1, 3, sx, sy, sz, liftZ, breath);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.4) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    const topP = iso(0, 0, 31.5);
    const tx = Math.round(topP[0]), ty = Math.round(topP[1]);
    if (t < 22) {
      const yy = ty - 7 + Math.floor((t / 22) * 5);
      if (yy > 3 && yy < S - 3) { buf[yy * S + (tx - 2)] = AIR; buf[yy * S + (tx + 2)] = W; }
    } else if (t >= 26 && t < 44) {
      const yy = ty - 2 - Math.floor(((t - 26) / 18) * 5);
      if (yy > 3 && yy < S - 3) { buf[yy * S + (tx - 2)] = AIR; buf[yy * S + (tx + 2)] = AIR; }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return body_lungs_breath_iso;
},
function(){
const body_footprint_pair_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 40, OY = 43;
  const LX = -0.26, LY = 0.48, LZ = 0.84, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OUT = hx("#2b1721"), W = hx("#ffffff"), GL = hx("#fff09e");
  const REST = [hx("#8c443c"), hx("#ba6454"), hx("#de886f"), hx("#f7b294"), hx("#ffdcc4")];
  const LIT  = [hx("#a84d3b"), hx("#db7456"), hx("#f79f74"), hx("#ffd099"), hx("#fff2c9")];

  function shade(l) { return l > 0.86 ? 4 : l > 0.46 ? 3 : l > 0.10 ? 2 : l > -0.35 ? 1 : 0; }
  function smin(a, b, k) {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  }
  function ellDist(x, y, cx, cy, rx, ry) {
    return (Math.hypot((x - cx) / rx, (y - cy) / ry) - 1.0) * Math.min(rx, ry);
  }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  // Bake crisp 2D SDF LUT for footprint (0.5-unit grid) for 20x faster 3D rendering!
  const LW = 64, LH = 88, L_OX = 32, L_OY = 44, SC = 2;
  const distLut = new Float32Array(LW * LH);
  (function bakeLut() {
    for (let j = 0; j < LH; j++) {
      const ly = (j - L_OY) / SC;
      for (let i = 0; i < LW; i++) {
        const tx = (i - L_OX) / SC; // negative = big toe (inner), positive = pinky (outer)
        const ball = ellDist(tx, ly, 0.2, -3.5, 8.2, 6.8);
        const bridge = ellDist(tx, ly, 3.0, 5.2, 5.2, 7.2);
        const heel = ellDist(tx, ly, 0.5, 13.0, 6.2, 6.8);
        let d = smin(ball, bridge, 2.8);
        d = smin(d, heel, 3.0);
        const arch = ellDist(tx, ly, -6.8, 5.8, 4.6, 5.8);
        d = Math.max(d, -arch);
        // Five crisp well-spaced round toes!
        const toes = [
          [-5.0, -14.8, 3.5, 4.0],
          [ 0.2, -16.2, 2.4, 2.9],
          [ 4.2, -14.6, 2.2, 2.6],
          [ 7.5, -11.9, 2.0, 2.3],
          [10.0,  -8.4, 1.8, 2.1]
        ];
        for (const [cx, cy, rx, ry] of toes) {
          const td = ellDist(tx, ly, cx, cy, rx, ry);
          if (td < d) d = td;
        }
        distLut[j * LW + i] = d;
      }
    }
  })();

  function lutDist(lx, ly, side) {
    const i = Math.round(lx * side * SC + L_OX);
    const j = Math.round(ly * SC + L_OY);
    if (i < 0 || j < 0 || i >= LW || j >= LH) return 5.0;
    return distLut[j * LW + i];
  }

  function drawFoot(id, ox, oy, oz, side, glowAmt, scale) {
    const R = glowAmt > 0.35 ? LIT : REST;
    // Slight natural outward toe-splay pointing toward upper-right in 2:1 iso
    const ang = side * 0.14;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const TH = 4.6;
    const pC = iso(ox, oy, oz + TH * 0.5);
    const xa = Math.max(2, Math.floor(pC[0] - 26));
    const xb = Math.min(S - 3, Math.ceil(pC[0] + 26));
    const ya = Math.max(2, Math.floor(pC[1] - 22));
    const yb = Math.min(S - 3, Math.ceil(pC[1] + 22));

    for (let y = ya; y <= yb; y++) {
      const sy = y + 0.5 - OY;
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const idx = y * S + x;

        const zTop = oz + TH;
        const wxT = X0 + zTop - ox, wyT = Y0 + zTop - oy;
        const lxT = (wxT * ca + wyT * sa) / scale;
        const lyT = (-wxT * sa + wyT * ca) / scale;
        const dT = lutDist(lxT, lyT, side);
        const dvT = X0 + Y0 + 3 * zTop;
        if (dT <= 0 && dvT > dep[idx]) {
          const e = 0.65;
          const gx = lutDist(lxT + e, lyT, side) - lutDist(lxT - e, lyT, side);
          const gy = lutDist(lxT, lyT + e, side) - lutDist(lxT, lyT - e, side);
          const edge = Math.min(1, -dT / 2.6);
          const nx = gx * (1 - edge * 0.6), ny = gy * (1 - edge * 0.6), nz = 0.8 + edge * 0.9;
          const nl = Math.hypot(nx, ny, nz) || 1;
          let sh = shade((nx / nl * LX + ny / nl * LY + nz / nl * LZ) / LL + glowAmt * 0.25);
          let c = R[sh];
          const tx = lxT * side;
          if (Math.hypot(tx + 5.2, lyT + 15.8) <= 1.2) c = glowAmt > 0.35 ? W : R[4];
          if (Math.hypot(tx + 1.5, lyT + 4.8) <= 1.5 && edge > 0.45) c = R[4];
          dep[idx] = dvT; oid[idx] = id; col[idx] = c; lin[idx] = R[0];
          continue;
        }
        for (let z = zTop - 0.55; z >= oz; z -= 0.7) {
          const dv = X0 + Y0 + 3 * z;
          if (dv <= dep[idx]) break;
          const wx = X0 + z - ox, wy = Y0 + z - oy;
          const lx = (wx * ca + wy * sa) / scale;
          const ly = (-wx * sa + wy * ca) / scale;
          if (lutDist(lx, ly, side) <= 0) {
            dep[idx] = dv; oid[idx] = id; col[idx] = R[(z - oz) / TH < 0.35 ? 0 : 1]; lin[idx] = R[0];
            break;
          }
        }
      }
    }
  }

  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : W;
      if (x - k > 2) buf[y * S + x - k] = cc;
      if (x + k < S - 3) buf[y * S + x + k] = cc;
      if (y - k > 2) buf[(y - k) * S + x] = cc;
      if (y + k < S - 3) buf[(y + k) * S + x] = cc;
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    let lB = 0, rB = 0;
    if (t >= 2 && t <= 18) lB = Math.sin((t - 2) / 16 * Math.PI);
    if (t >= 26 && t <= 42) rB = Math.sin((t - 26) / 16 * Math.PI);

    drawFoot(1, -10.5,  5.5, lB * 4.2, -1, lB, 0.80 + lB * 0.06);
    drawFoot(2,  10.0, -2.5, rB * 4.2,  1, rB, 0.80 + rB * 0.06);

    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    if (lB > 0.25) {
      const p = iso(-17, -4, 8 + lB * 4.5);
      star(p[0], p[1], lB > 0.72 ? 3 : lB > 0.45 ? 2 : 1, GL);
    }
    if (rB > 0.25) {
      const p = iso(17, -11, 8 + rB * 4.5);
      star(p[0], p[1], rB > 0.72 ? 3 : rB > 0.45 ? 2 : 1, GL);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return body_footprint_pair_iso;
},
function(){
const sci_test_tube_rack_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 40, OY = 56;
  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#261724"), W = hx("#ffffff");
  const WOOD = ramp("#4d2817", "#784223", "#a66335", "#d18e54", "#f0ba7d");
  const GOLD = ramp("#825210", "#b87a1a", "#e6ab2e", "#ffd44d", "#fff5b3");
  const GLS  = ramp("#7ca3bd", "#a8cde6", "#cce6f7", "#e8f6ff", "#ffffff");
  const LIQS = [
    ramp("#7a1428", "#c4253a", "#f04d52", "#ff8c80", "#ffd1c7"), // Red
    ramp("#123670", "#2168bf", "#47a4f0", "#8cd4ff", "#d4f2ff"), // Blue
    ramp("#0f5236", "#1d8f56", "#38c96e", "#82eb98", "#d1ffdb")  // Green
  ];

  function shade(l) { return l > 0.86 ? 4 : l > 0.48 ? 3 : l > 0.12 ? 2 : l > -0.35 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  function addBox(cx, cy, cz, a, b, c, id, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    const pC = iso(cx, cy, cz), br = Math.hypot(a, b, c);
    const xa = Math.max(2, Math.floor(pC[0] - br * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(pC[0] + br * 1.48 + 1));
    const ya = Math.max(2, Math.floor(pC[1] - br * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(pC[1] + br * 1.32 + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let lo = -1e9, hi = 1e9, bi = -1;
        for (let k = 0; k < 24; k += 4) {
          const den = pl[k] + pl[k + 1] + pl[k + 2];
          const num = pl[k + 3] - (pl[k] * X0 + pl[k + 1] * Y0);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) { hi = -1; lo = 1; break; }
          if (hi < lo) break;
        }
        if (hi < lo || bi < 0) continue;
        const dv = X0 + Y0 + 3 * hi;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx = pl[bi], ny = pl[bi + 1], nz = pl[bi + 2];
        const lx = X0 + hi, ly = Y0 + hi, lz = hi;
        const rmp = pat ? pat(lx, ly, lz, nx, ny, nz) : mat;
        let sh = shade((nx * LX + ny * LY + nz * LZ) / LL);
        // Subtle woodgrain stripe
        if (rmp === WOOD && nz < 0.5 && ((Math.floor(lx * 0.5 + lz * 0.4) % 5) === 0)) sh = Math.max(0, sh - 1);
        dep[i] = dv; oid[i] = id; col[i] = rmp[sh]; lin[i] = rmp[0];
      }
    }
  }

  function addTube(cx, cy, z0, z1, liqTop, rad, id, liq, t, phase) {
    const pT = iso(cx, cy, z1 + 1), pB = iso(cx, cy, z0);
    const xa = Math.max(2, Math.floor(pT[0] - rad * 1.6 - 2));
    const xb = Math.min(S - 3, Math.ceil(pT[0] + rad * 1.6 + 2));
    const ya = Math.max(2, Math.floor(pT[1] - rad - 2));
    const yb = Math.min(S - 3, Math.ceil(pB[1] + rad + 2));

    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ux = X0 - cx, uy = Y0 - cy;
        const A = 2, B = ux + uy, C = ux * ux + uy * uy - rad * rad;
        const D = B * B - A * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = Math.max(sa, z0), hi = Math.min(sb, z1);
        if (hi < lo) continue;
        const isCap = sb >= z1 && z1 >= lo;
        const s = isCap ? z1 : sb;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;

        let c;
        if (isCap) {
          // Hollow open glass rim looking down inside tube!
          const dist = Math.hypot(X0 + s - cx, Y0 + s - cy);
          c = dist > rad * 0.72 ? (X0 + s - cx < 0 ? W : GLS[3]) : GLS[0];
        } else {
          const lx = ux + s, ly = uy + s;
          const nx = lx / rad, ny = ly / rad;
          const wave = Math.sin(nx * 2.5 + t * Math.PI * 2 / 24 + phase) * 0.65;
          const surfZ = liqTop + wave;
          if (s <= surfZ) {
            if (s > surfZ - 1.5) c = liq[3];
            else {
              let sh = shade((nx * LX + ny * LY) / LL);
              c = liq[sh];
            }
            // Specular white vertical glass streak over liquid
            if (Math.abs(nx + 0.65) < 0.2 && ny > 0.2 && s < z1 - 2) c = liq[4];
          } else {
            let sh = shade((nx * LX + ny * LY) / LL);
            c = GLS[sh];
            if (Math.abs(nx + 0.65) < 0.2 && ny > 0.2) c = W;
          }
        }
        dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = GLS[0];
      }
    }
    // Rounded U-bottom glass cap
    const pBot = iso(cx, cy, z0);
    void pBot;
    // Flared top glass lip rim
    const rimR = rad + 1.05;
    for (let y = Math.max(2, Math.floor(pT[1] - 4)); y <= Math.min(S - 3, Math.ceil(pT[1] + 5)); y++) {
      for (let x = Math.max(2, Math.floor(pT[0] - rimR * 1.5)); x <= Math.min(S - 3, Math.ceil(pT[0] + rimR * 1.5)); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ux = X0 - cx, uy = Y0 - cy;
        const A = 2, B = ux + uy, C = ux * ux + uy * uy - rimR * rimR;
        const D = B * B - A * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = Math.max(sa, z1 - 0.8), hi = Math.min(sb, z1 + 0.8);
        if (hi < lo) continue;
        const isCap = sb >= z1 + 0.8 && z1 + 0.8 >= lo;
        const s = isCap ? z1 + 0.8 : sb;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const dist = Math.hypot(ux + s, uy + s);
        let c;
        if (isCap) c = dist > rimR * 0.72 ? (ux + s < 0 ? W : GLS[3]) : GLS[0];
        else c = (ux + s) < 0 ? GLS[3] : GLS[1];
        dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = GLS[0];
      }
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // 1. Classic 3D wooden test tube rack aligned along X axis!
    const RX = 21.5, RY = 7.6;
    // Solid lower base deck
    addBox(0, 0, 2.2, RX, RY, 2.2, 1, WOOD);
    // Corner rounded feet bevels
    addBox(-RX + 3.0, 0, 0.7, 3.0, RY, 0.7, 1, WOOD);
    addBox( RX - 3.0, 0, 0.7, 3.0, RY, 0.7, 1, WOOD);
    // Left & Right upright wooden end pillars
    addBox(-RX + 2.0, 0, 17.5, 2.0, RY - 0.2, 15.5, 2, WOOD);
    addBox( RX - 2.0, 0, 17.5, 2.0, RY - 0.2, 15.5, 3, WOOD);
    // Brass dowel pins on front pillar face
    addBox(-RX + 2.0, RY + 0.1, 22.0, 1.0, 0.4, 1.0, 4, GOLD);
    addBox( RX - 2.0, RY + 0.1, 22.0, 1.0, 0.4, 1.0, 4, GOLD);
    addBox(-RX + 2.0, RY + 0.1, 3.0, 1.0, 0.4, 1.0, 4, GOLD);
    addBox( RX - 2.0, RY + 0.1, 3.0, 1.0, 0.4, 1.0, 4, GOLD);
    // Back upper rail clamping tubes
    addBox(0, -RY + 1.4, 22.0, RX - 1.5, 1.3, 1.6, 5, WOOD);
    // Front horizontal wooden clamping rail
    addBox(0, RY - 1.3, 22.0, RX - 1.5, 1.3, 1.6, 6, WOOD);
    // Subtle inner divider struts between tubes
    addBox(-6.5, 0, 22.0, 0.85, RY - 1.3, 1.4, 5, WOOD);
    addBox( 6.5, 0, 22.0, 0.85, RY - 1.3, 1.4, 5, WOOD);

    // 2. Three transparent cylindrical glass test tubes with red, blue, green liquids!
    const tubes = [
      [-13.0, 22.5, LIQS[0], 0.0],
      [  0.0, 28.0, LIQS[1], 2.1],
      [ 13.0, 20.5, LIQS[2], 4.2]
    ];
    for (let k = 0; k < 3; k++) {
      const [tx, lt, rmp, ph] = tubes[k];
      addTube(tx, 0, 4.4, 41.0, lt, 4.1, 10 + k, rmp, t, ph);
    }

    // Inner creases & crisp 1px outer silhouette
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.1) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Rising animated bubbles inside all three liquids & popping above meniscus!
    for (let k = 0; k < 3; k++) {
      const [tx, lt, rmp, ph] = tubes[k];
      for (let b = 0; b < 3; b++) {
        const cyc = ((t + ph * 5 + b * 16) % N) / N;
        const bz = 5.0 + cyc * (lt + 6.0 - 5.0);
        const bx = tx + Math.sin(cyc * 6.28 + b * 2) * 1.4;
        const p = iso(bx, 3.8, bz);
        const sx = Math.round(p[0]), sy = Math.round(p[1]);
        if (sx > 3 && sy > 3 && sx < S - 4 && sy < S - 4) {
          buf[sy * S + sx] = bz > lt ? (b % 2 === 0 ? W : rmp[4]) : rmp[4];
          if (b === 0 && bz < lt) buf[sy * S + sx - 1] = W;
        }
      }
    }

    // Crisp sparkle star popping above center blue tube
    if (t >= 14 && t <= 22) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][t - 14];
      const sp = iso(-2, 2, 43);
      const sx = Math.round(sp[0]), sy = Math.round(sp[1]);
      if (r > 0) {
        buf[sy * S + sx] = W;
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? LIQS[1][4] : W;
          buf[sy * S + sx - k] = cc; buf[sy * S + sx + k] = cc;
          buf[(sy - k) * S + sx] = cc; buf[(sy + k) * S + sx] = cc;
        }
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sci_test_tube_rack_iso;
},
function(){
const sci_glass_beaker_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 42, OY = 56;
  const LX = -0.28, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#1a2033"), W = hx("#ffffff");
  const GLS = ramp("#6a91b5", "#9ec4e0", "#cbe6f7", "#eaf7ff", "#ffffff");
  const BLU = ramp("#10306b", "#1a52ad", "#297ee0", "#54b3ff", "#9ce0ff");
  const TOP = hx("#dcf7ff");

  function shade(l) { return l > 0.86 ? 4 : l > 0.48 ? 3 : l > 0.12 ? 2 : l > -0.35 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  const BUBBLES = [
    { a: -1.1, r: 9.0, ph: 0,  sp: 1, rad: 2.0 },
    { a:  0.1, r: 7.5, ph: 16, sp: 1, rad: 2.4 },
    { a:  1.2, r: 8.5, ph: 31, sp: 1, rad: 1.6 },
    { a: -0.4, r: 10.5, ph: 22, sp: 2, rad: 1.4 },
    { a:  0.7, r: 6.0, ph: 8,  sp: 2, rad: 1.5 }
  ];

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    const R = 19.2, H = 40.0, LIQ_BASE = 24.5;
    const waveTilt = Math.sin(t * Math.PI * 2 / 24) * 1.6;
    const waveCos  = Math.cos(t * Math.PI * 2 / 48) * 0.8;

    // 1. Hollow cylindrical clear glass beaker ray-casting with blue fluid interior & meniscus!
    const xa = 10, xb = 70, ya = 8, yb = 74;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const A = 2, B = X0 + Y0, C = X0 * X0 + Y0 * Y0 - R * R;
        const D = B * B - A * C;
        if (D < 0) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = Math.max(sa, 0), hi = Math.min(sb, H);
        if (hi < lo) continue;

        const i = y * S + x;
        if (sb >= H && H >= lo) {
          // Looking into open glass top rim -> thick flared rim + inner back wall + sloshing blue surface!
          const tx = X0 + H, ty = Y0 + H;
          const dist = Math.hypot(tx, ty);
          if (dist >= R - 2.3) {
            // Flared circular top glass rim lip
            dep[i] = X0 + Y0 + 3 * H; oid[i] = 1;
            col[i] = (tx < 2 && ty > -8) ? W : GLS[3];
            lin[i] = GLS[0];
          } else {
            // Ray enters hollow interior (inner radius R - 2.2)
            const ri = R - 2.2;
            const Ci = X0 * X0 + Y0 * Y0 - ri * ri;
            const Di = B * B - A * Ci;
            const wallS = Di > 0 ? (-B - Math.sqrt(Di)) / A : -1e9;
            // Approximate sloshing liquid plane
            const liqS = LIQ_BASE + ((X0 + LIQ_BASE) / ri) * waveTilt + waveCos;
            if (liqS >= wallS) {
              const lx = X0 + liqS, ly = Y0 + liqS;
              const ld = Math.hypot(lx, ly) / ri;
              dep[i] = X0 + Y0 + 3 * liqS; oid[i] = 2;
              if (ld > 0.88) col[i] = ly > 0 ? TOP : BLU[2];
              else col[i] = (lx < -3 && ly > 0) ? TOP : (lx < 5 ? BLU[4] : BLU[3]);
              lin[i] = BLU[0];
            } else {
              const wx = X0 + wallS, wy = Y0 + wallS;
              const l = Math.hypot(wx, wy) || 1;
              const nx = -wx / l, ny = -wy / l;
              dep[i] = X0 + Y0 + 3 * wallS; oid[i] = 1;
              col[i] = GLS[shade((nx * LX + ny * LY) / LL + 0.15)];
              lin[i] = GLS[0];
            }
          }
        } else {
          // Outer cylindrical glass wall showing vivid blue liquid behind glass!
          const s = sb;
          const wx = X0 + s, wy = Y0 + s;
          const nx = wx / R, ny = wy / R;
          const liqEdge = LIQ_BASE + nx * waveTilt + waveCos;
          const isRimBand = s > H - 2.6;
          dep[i] = X0 + Y0 + 3 * s; oid[i] = 1; lin[i] = GLS[0];

          if (isRimBand) {
            col[i] = (nx < 0.2 && ny > 0) ? W : (nx > 0.65 ? GLS[1] : GLS[3]);
          } else if (s < 2.6) {
            // Thick refractive glass bottom base disk
            col[i] = s < 1.0 ? GLS[0] : (nx < -0.2 ? GLS[3] : GLS[1]);
          } else if (s <= liqEdge) {
            // Vivid luminous blue fluid seen through clear cylinder wall
            const depthF = 1 - s / liqEdge;
            if (Math.abs(nx) > 0.88 && ny < 0.35) col[i] = nx < 0 ? GLS[3] : BLU[0];
            else if (depthF > 0.82) col[i] = BLU[0];
            else if (s > liqEdge - 1.5) col[i] = TOP;
            else col[i] = BLU[shade((nx * LX + ny * LY) / LL + 0.1)];
            if (depthF > 0.72 && depthF < 0.84 && nx > -0.6 && nx < 0.25) col[i] = BLU[3];
            // Bold vertical glass highlight reflection strip!
            if (nx > -0.62 && nx < -0.42 && ny > 0.45) col[i] = nx < -0.52 ? W : BLU[4];
            if (nx > 0.72 && nx < 0.84 && ny > 0.2) col[i] = BLU[3];
          } else {
            // Upper hollow clear glass wall
            col[i] = GLS[shade((nx * LX + ny * LY) / LL + 0.22)];
            if (nx > -0.62 && nx < -0.42 && ny > 0.45) col[i] = W;
            if (nx > 0.72 && nx < 0.84 && ny > 0.2) col[i] = GLS[3];
          }

          // White graduation tick marks on front center-right (ZERO numbers or text!)
          const ang = Math.atan2(ny, nx); // center front is around ~2.35 or ~0.78 rad
          // Let's place graduation marks cleanly on the right-front (+x, +y) side around ang ~ 0.8 rad!
          if (ang > 0.42 && ang < 1.15) {
            for (let g = 0; g < 5; g++) {
              const gz = 8.0 + g * 6.0;
              const isMajor = (g & 1) === 0;
              const aMax = isMajor ? 1.05 : 0.82;
              if (Math.abs(s - gz) < 0.55 && ang >= 0.48 && ang <= aMax) {
                col[i] = W;
              }
            }
          }
        }
      }
    }

    // 2. Protruding glass pouring spout lip on left-front edge (-x, +y)!
    for (let u = 0; u <= 6.2; u += 0.45) {
      const w = 4.2 - u * 0.45;
      for (let v = -w; v <= w; v += 0.5) {
        const px0 = -R * 0.74 - u * 0.72 + v * 0.65;
        const py0 =  R * 0.67 + u * 0.65 + v * 0.72;
        const pz0 = H - 0.5 + u * 0.14;
        const p = iso(px0, py0, pz0);
        const sx = Math.round(p[0]), sy = Math.round(p[1]);
        if (sx < 2 || sy < 2 || sx >= S - 2 || sy >= S - 2) continue;
        const i = sy * S + sx;
        const c = Math.abs(v) > w - 1.2 ? (v < 0 ? W : GLS[2]) : GLS[0];
        col[i] = c; lin[i] = GLS[0]; dep[i] = p[2] + 4; oid[i] = 3;
        col[(sy + 1) * S + sx] = GLS[1];
        col[(sy + 2) * S + sx] = GLS[0];
      }
    }

    // 1px dark outer outline
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (col[i]) { buf[i] = col[i]; continue; }
        if ((x > 0 && col[i - 1]) || (x < S - 1 && col[i + 1]) || (y > 0 && col[i - S]) || (y < S - 1 && col[i + S])) {
          buf[i] = OUT;
        }
      }
    }

    // 3. Rising effervescent bubbles inside blue fluid & popping at meniscus!
    for (const b of BUBBLES) {
      const cyc = ((t * b.sp + b.ph) % N) / N;
      const bz = 3.5 + cyc * (LIQ_BASE + 7.5 - 3.5);
      const bx = Math.sin(b.a + cyc * 1.4) * b.r;
      const by = Math.cos(b.a + cyc * 1.4) * b.r + 3.0;
      const p = iso(bx, by, bz);
      const sx = Math.round(p[0]), sy = Math.round(p[1]);
      if (sx < 4 || sy < 4 || sx >= S - 4 || sy >= S - 4) continue;
      if (bz <= LIQ_BASE + 0.8) {
        const r = b.rad;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d = Math.hypot(dx, dy);
            if (d <= r) buf[(sy + dy) * S + (sx + dx)] = (dx < 0 && dy < 0) ? W : (d > r - 0.8 ? BLU[4] : BLU[3]);
          }
        }
      } else if (bz <= LIQ_BASE + 5.5) {
        buf[sy * S + sx] = W;
        if (b.rad >= 2.0) { buf[sy * S + sx - 1] = TOP; buf[sy * S + sx + 1] = TOP; }
      }
    }

    // Cute sparkle glint near pouring spout
    if (t >= 18 && t <= 26) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][t - 18];
      const sp = iso(-22, 14, H + 4);
      const sx = Math.round(sp[0]), sy = Math.round(sp[1]);
      if (r > 0) {
        buf[sy * S + sx] = W;
        for (let k = 1; k <= r; k++) {
          const cc = k === r ? BLU[4] : W;
          buf[sy * S + sx - k] = cc; buf[sy * S + sx + k] = cc;
          buf[(sy - k) * S + sx] = cc; buf[(sy + k) * S + sx] = cc;
        }
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sci_glass_beaker_iso;
},
function(){
const sci_pipette_petri_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 40, OY = 56;
  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(a, b, c, d, e) { return [hx(a), hx(b), hx(c), hx(d), hx(e)]; }

  const OUT = hx("#1c1d30"), W = hx("#ffffff");
  const GLS = ramp("#688eb3", "#9ec4e0", "#cde6f7", "#ebf7ff", "#ffffff");
  const BLU = ramp("#143c78", "#236dc4", "#45a4f0", "#87d4ff", "#ccf0ff");
  const RED = ramp("#7a1b2d", "#ba2f42", "#e8545c", "#ff8f8c", "#ffcbc7");

  function shade(l) { return l > 0.86 ? 4 : l > 0.48 ? 3 : l > 0.12 ? 2 : l > -0.35 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  function plotFrustum(z0, z1, r0, r1, id, mat, pat) {
    const rMax = Math.max(r0, r1);
    const pT = iso(0, 0, z1), pB = iso(0, 0, z0);
    const xa = Math.max(2, Math.floor(pT[0] - rMax * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(pT[0] + rMax * 1.48 + 1));
    const ya = Math.max(2, Math.floor(pT[1] - rMax - 1));
    const yb = Math.min(S - 3, Math.ceil(pB[1] + rMax + 1));
    const kk = (r1 - r0) / Math.max(0.01, z1 - z0);

    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const w0 = r0 - kk * z0;
        const A = 2 - kk * kk;
        const B = X0 + Y0 - kk * w0;
        const C = X0 * X0 + Y0 * Y0 - w0 * w0;
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) continue;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const lo = Math.max(sa, z0), hi = Math.min(sb, z1);
        if (hi < lo) continue;
        const isCap = sb >= z1 && z1 >= lo;
        const s = isCap ? z1 : sb;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const wx = X0 + s, wy = Y0 + s;
        let nx = 0, ny = 0, nz = 1;
        if (!isCap) {
          const rr = r0 + kk * (s - z0);
          const l = Math.hypot(wx, wy, -kk * rr) || 1;
          nx = wx / l; ny = wy / l; nz = -kk * rr / l;
        }
        const c = pat ? pat(wx, wy, s, nx, ny, nz, isCap) : mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = mat[0];
      }
    }
  }

  function plotEll(cx, cy, cz, rx, ry, rz, id, mat, pat) {
    const p = iso(cx, cy, cz), br = Math.max(rx, ry, rz);
    const xa = Math.max(2, Math.floor(p[0] - br * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(p[0] + br * 1.48 + 1));
    const ya = Math.max(2, Math.floor(p[1] - br * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(p[1] + br * 1.32 + 1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ux = (X0 - cx) / rx, uy = (Y0 - cy) / ry, uz = (-cz) / rz;
        const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
        const A = ex * ex + ey * ey + ez * ez, B = ux * ex + uy * ey + uz * ez;
        const C = ux * ux + uy * uy + uz * uz - 1, D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx0 = (ux + s * ex) / rx, ny0 = (uy + s * ey) / ry, nz0 = (uz + s * ez) / rz;
        const nl = Math.hypot(nx0, ny0, nz0) || 1;
        const nx = nx0 / nl, ny = ny0 / nl, nz = nz0 / nl;
        const c = pat ? pat(X0 + s, Y0 + s, s, nx, ny, nz) : mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        dep[i] = dv; oid[i] = id; col[i] = c; lin[i] = mat[0];
      }
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    // Cycle: 0..11 squeeze bulb & swell droplet, 12..22 drop falls, 23..43 ripples + splash!
    let squeeze = 0;
    if (t <= 11) squeeze = Math.sin(t / 11 * Math.PI * 0.5);
    else if (t <= 18) squeeze = Math.cos((t - 11) / 7 * Math.PI * 0.5);
    const pipZ = -squeeze * 1.1;

    // 1. Wide shallow transparent glass Petri dish sitting at z: 0..7.5
    const PR = 23.0, PH = 7.4;
    plotFrustum(0, PH, PR, PR, 1, GLS, (wx, wy, wz, nx, ny, nz, isCap) => {
      if (isCap) {
        const d = Math.hypot(wx, wy) / PR;
        if (d > 0.88) return (wx < 2 && wy > -8) ? W : GLS[3];
        if (d > 0.78) return wy > 0 ? BLU[3] : BLU[1];
        // Expanding concentric ripples triggered when droplet hits at t=23!
        if (t >= 23 && t <= 45) {
          const u1 = (t - 23) / 18;
          if (Math.abs(d - u1 * 0.80) < 0.085 && u1 < 1.0) return (wy > 0 || u1 < 0.4) ? W : BLU[4];
          if (t >= 29) {
            const u2 = (t - 29) / 16;
            if (Math.abs(d - u2 * 0.72) < 0.075 && u2 < 1.0) return BLU[4];
          }
        }
        return (wx < -3 && wy > 0) ? BLU[3] : (wx > 6 ? BLU[1] : BLU[2]);
      }
      // Outer glass rim showing aqua liquid inside
      if (wz < 1.4) return GLS[0];
      if (nx < -0.3 && ny > 0.4) return W;
      return BLU[shade((nx * LX + ny * LY) / LL + 0.1)];
    });

    // 2. Upright glass dropper pipette hovering centered above Petri dish!
    // Narrow tapering glass nozzle & clear barrel filled with blue liquid
    const liqZ = 33.8 + pipZ - (t >= 12 && t <= 30 ? 1.8 : 0);
    plotFrustum(21.5 + pipZ, 29.0 + pipZ, 1.15, 3.25, 2, GLS, (wx, wy, wz, nx, ny) => {
      if (nx < -0.45 && ny > 0.35) return W;
      return wz <= liqZ ? BLU[shade((nx * LX + ny * LY) / LL + 0.12)] : GLS[shade((nx * LX + ny * LY) / LL + 0.2)];
    });
    plotFrustum(29.0 + pipZ, 35.8 + pipZ, 3.25, 3.25, 2, GLS, (wx, wy, wz, nx, ny) => {
      if (nx < -0.45 && ny > 0.35) return W;
      return wz <= liqZ ? BLU[shade((nx * LX + ny * LY) / LL + 0.12)] : GLS[shade((nx * LX + ny * LY) / LL + 0.2)];
    });
    // Red rubber collared flange & plump squeeze bulb
    plotFrustum(35.8 + pipZ, 38.0 + pipZ, 4.7, 4.3, 3, RED);
    const bulbR = 6.1 - squeeze * 1.15;
    plotEll(0, 0, 42.8 + pipZ, bulbR, bulbR, 7.2 + squeeze * 0.4, 3, RED, (wx, wy, wz, nx, ny, nz) => {
      if (nx < -0.45 && ny > 0.35 && nz > 0.3) return W;
      return RED[shade((nx * LX + ny * LY + nz * LZ) / LL)];
    });

    // 3. Growing & falling blue droplet!
    if (t <= 22) {
      let dz = 20.5 + pipZ, drx = 1.6, drz = 2.0;
      if (t <= 11) {
        const g = t / 11;
        drx = 1.1 + g * 1.4;
        drz = 1.3 + g * 1.8;
        dz = 20.6 + pipZ - g * 1.8;
      } else {
        const u = (t - 11) / 11;
        dz = 19.0 - u * u * 12.2;
        drx = 2.1;
        drz = 2.9 + u * 0.6;
      }
      plotEll(0, 0, dz, drx, drx, drz, 4, BLU, (wx, wy, wz, nx, ny, nz) => {
        if (nx < -0.35 && ny > 0.35 && nz > 0.2) return W;
        return BLU[shade((nx * LX + ny * LY + nz * LZ) / LL + 0.1)];
      });
    }

    // Inner creases & 1px dark outer silhouette
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 1.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Tiny crisp splash crown droplets at impact moment (t=23..27)!
    if (t >= 23 && t <= 27) {
      const sp = t - 23;
      const cc = sp < 3 ? W : BLU[3];
      const d = 2.2 + sp * 1.7;
      const h = 8.5 + (3.8 - sp * 0.8);
      for (const [ox, oy] of [[-d, 0], [d, 0], [0, d * 0.7], [0, -d * 0.7]]) {
        const p = iso(ox, oy, h);
        const sx = Math.round(p[0]), sy = Math.round(p[1]);
        if (sx > 2 && sy > 2 && sx < S - 3 && sy < S - 3) buf[sy * S + sx] = cc;
      }
      if (sp <= 2) {
        const pc = iso(0, 0, h + 2.8);
        buf[Math.round(pc[1]) * S + Math.round(pc[0])] = W;
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sci_pipette_petri_iso;
},
function(){
const sci_prism_rainbow_iso = (() => {
  const S = 80, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 36, OY = 54;
  const LX = -0.26, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OUT = hx("#1e1a36"), W = hx("#ffffff"), GL = hx("#fff39e");
  const GLS = [hx("#5b81b0"), hx("#8ab9e0"), hx("#bde2f7"), hx("#e6f6ff"), hx("#ffffff")];
  const BEAM0 = hx("#99b9e6"), BEAM1 = hx("#dcecff");
  const RAIN = [hx("#f2384b"), hx("#ff8026"), hx("#ffe033"), hx("#38d166"), hx("#2bbcff"), hx("#3d68f5"), hx("#9d4be8")];
  const RAIN_HI = [hx("#ff949e"), hx("#ffc28f"), hx("#fff5a3"), hx("#a8ffba"), hx("#9ee6ff"), hx("#9cb8ff"), hx("#d8b0ff")];

  function shade(l) { return l > 0.86 ? 4 : l > 0.48 ? 3 : l > 0.12 ? 2 : l > -0.35 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  // Equilateral triangular glass prism extruded along Y axis:
  // cross-section in XZ plane: bottom [-16, 0]..[16, 0], top apex [0, 30]!
  function prismPlanes(y0, y1) {
    // Outward normals for triangle (-16,0), (16,0), (0,30)
    const l = Math.hypot(30, 16);
    return [
      [0, -1, 0, -y0],
      [0,  1, 0,  y1],
      [0,  0, -1,  0],
      [-30 / l, 0, 16 / l, (30 * 16) / l],
      [ 30 / l, 0, 16 / l, (30 * 16) / l]
    ];
  }

  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : W;
      if (x - k > 2) buf[y * S + x - k] = cc;
      if (x + k < S - 3) buf[y * S + x + k] = cc;
      if (y - k > 2) buf[(y - k) * S + x] = cc;
      if (y + k < S - 3) buf[(y + k) * S + x] = cc;
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    const pulsePos = (t / N) * 28;
    const wavePhase = t * Math.PI * 2 / 24;

    // 1. Incoming bright white light beam slanting from left into the prism's left face!
    const beamBuf = new Uint32Array(len);
    for (let x = -28; x <= -6.5; x += 0.35) {
      const u = (x + 28) / 21.5;
      const cz = 11.5 + u * 6.5;
      for (let dz = -2.2; dz <= 2.2; dz += 0.4) {
        const p = iso(x, 0, cz + dz);
        const sx = Math.round(p[0]), sy = Math.round(p[1]);
        if (sx < 3 || sy < 3 || sx >= S - 3 || sy >= S - 3) continue;
        const core = Math.abs(dz) < 1.1;
        let c = core ? W : BEAM1;
        if (Math.abs((x + 28) - (pulsePos % 22)) < 2.2) c = W;
        beamBuf[sy * S + sx] = c;
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (beamBuf[i]) buf[i] = beamBuf[i];
        else if (beamBuf[i - 1] || beamBuf[i + 1] || beamBuf[i - S] || beamBuf[i + S]) buf[i] = BEAM0;
      }
    }

    // 2. Outgoing vivid 7-color rainbow fan emerging from the prism's right face!
    const rainBuf = new Uint32Array(len);
    for (let x = 4.5; x <= 33.5; x += 0.35) {
      const u = (x - 4.5) / 29.0;
      const wave = Math.sin(u * 5.0 - wavePhase) * 1.15 * u;
      const zTop = 20.5 + u * 6.0 + wave;
      const zBot = 10.5 - u * 13.0 + wave;
      for (let z = zBot; z <= zTop; z += 0.4) {
        const frac = 1 - (z - zBot) / (zTop - zBot || 1);
        const band = Math.min(6, Math.max(0, Math.floor(frac * 7)));
        const shim = Math.sin(u * 8.0 - wavePhase + band * 0.7);
        const c = shim > 0.72 ? RAIN_HI[band] : RAIN[band];
        // Slight 3D depth ribbon along Y so it looks like a glowing light curtain!
        for (let dy = -1.5; dy <= 1.5; dy += 0.9) {
          const p = iso(x, dy, z);
          const sx = Math.round(p[0]), sy = Math.round(p[1]);
          if (sx >= 3 && sy >= 3 && sx < S - 3 && sy < S - 3) rainBuf[sy * S + sx] = c;
        }
      }
    }
    for (let y = 3; y < S - 3; y++) {
      for (let x = 3; x < S - 3; x++) {
        const i = y * S + x;
        if (rainBuf[i]) buf[i] = rainBuf[i];
        else if (rainBuf[i - S] || rainBuf[i + S]) buf[i] = OUT;
      }
    }

    // 3. True 3D equilateral triangular glass prism ray-cast over the beam junctions!
    const pl = prismPlanes(-11.0, 11.0);
    for (let y = 10; y <= 68; y++) {
      for (let x = 14; x <= 62; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let lo = -1e9, hi = 1e9, bi = -1;
        for (let k = 0; k < pl.length; k++) {
          const P = pl[k];
          const den = P[0] + P[1] + P[2];
          const num = P[3] - (P[0] * X0 + P[1] * Y0);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = k; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) { hi = -1; lo = 1; break; }
          if (hi < lo) break;
        }
        if (hi < lo || bi < 0) continue;
        const i = y * S + x;
        const P = pl[bi];
        const nx = P[0], ny = P[1], nz = P[2];
        const wx = X0 + hi, wy = Y0 + hi, wz = hi;
        let c = GLS[shade((nx * LX + ny * LY + nz * LZ) / LL + 0.15)];

        // Internal refracted white->rainbow beam visible through clear crystal glass!
        if (wz >= 12.0 && wz <= 21.5 && wx >= -9.0 && wx <= 9.0) {
          const u = (wx + 9.0) / 18.0;
          const zLo = 16.0 - u * 4.5, zHi = 17.5 + u * 3.0;
          if (wz >= zLo && wz <= zHi) {
            if (wx < -2.0) c = W;
            else {
              const frac = 1 - (wz - zLo) / (zHi - zLo || 1);
              c = RAIN_HI[Math.min(6, Math.max(0, Math.floor(frac * 7)))];
            }
          }
        }
        // Sharp crisp specular crystal edge lines!
        if (bi === 1 && Math.abs(wx) < 0.85 && wz > 28) c = W;
        if (bi === 4 && Math.abs(wy - 11.0) < 0.9) c = W;
        if (bi === 1 && wz > 1.2 && wz < 2.6 && Math.abs(wx) < 12) c = GLS[3];
        if (bi === 1 && Math.abs(wz - (30 - (wx + 1) * 1.9)) < 1.2 && wx < -1) c = W;
        col[i] = c; lin[i] = GLS[0]; dep[i] = X0 + Y0 + 3 * hi; oid[i] = bi + 1;
      }
    }

    // Crisp prism edge outlines & outer silhouette
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && oid[j] === 2) { c = W; break; }
        }
        buf[i] = c;
      }
    }

    // Twinkling stars dancing on prism apex & rainbow rays!
    if (t >= 4 && t <= 12) {
      const r = [0, 1, 2, 3, 2, 1, 1, 0, 0][t - 4];
      const p = iso(0, 11, 31);
      star(p[0], p[1], r, W);
    }
    if (t >= 18 && t <= 26) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][t - 18];
      const p = iso(22, 0, 19);
      star(p[0], p[1], r, GL);
    }
    if (t >= 32 && t <= 40) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 0][t - 32];
      const p = iso(25, 0, 3);
      star(p[0], p[1], r, W);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sci_prism_rainbow_iso;
},
function(){
const sci_dna_helix_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const px = new Uint32Array(img.data.buffer);
  const len = S * S;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  const OX = 40, OY = 40;
  const LX = -0.28, LY = 0.50, LZ = 0.82, LL = Math.hypot(LX, LY, LZ);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const OUT = hx("#1e162b"), W = hx("#ffffff"), GL = hx("#fff3a3");
  const BLUE = [hx("#112c66"), hx("#1d4fa8"), hx("#2f82e6"), hx("#6bc0ff"), hx("#ccf0ff")];
  const RED  = [hx("#691224"), hx("#ad1f36"), hx("#e63e49"), hx("#ff7d75"), hx("#ffc9c2")];
  const YEL  = [hx("#996210"), hx("#d99c21"), hx("#ffd447"), hx("#fff2a3"), hx("#ffffff")];
  const GRN  = [hx("#0f4d32"), hx("#1d8751"), hx("#38c76f"), hx("#94f2b0"), hx("#d9ffe3")];
  const BOND = [hx("#8f9cb8"), hx("#b0bdd6"), hx("#d6dff0"), hx("#edf2fc"), hx("#ffffff")];

  function shade(l) { return l > 0.85 ? 4 : l > 0.45 ? 3 : l > 0.08 ? 2 : l > -0.35 ? 1 : 0; }
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }

  // Graceful dynamic diagonal tilt in 3D space (tilted along X axis toward right!)
  const TILT = 0.42;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);
  function toHelixWorld(lx, ly, lz) {
    return [lx * CT + lz * ST, ly, -lx * ST + lz * CT];
  }

  function plotBall(cx, cy, cz, r, id, mat) {
    const p = iso(cx, cy, cz);
    const xa = Math.max(2, Math.floor(p[0] - r * 1.48 - 1));
    const xb = Math.min(S - 3, Math.ceil(p[0] + r * 1.48 + 1));
    const ya = Math.max(2, Math.floor(p[1] - r * 1.32 - 1));
    const yb = Math.min(S - 3, Math.ceil(p[1] + r * 1.32 + 1));
    const r2 = r * r;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ox = X0 - cx, oy = Y0 - cy, oz = -cz;
        const A = 3, B = ox + oy + oz, C = ox * ox + oy * oy + oz * oz - r2;
        const D = B * B - A * C;
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        const i = y * S + x;
        if (dv <= dep[i]) continue;
        const nx = (ox + s) / r, ny = (oy + s) / r, nz = (oz + s) / r;
        dep[i] = dv; oid[i] = id;
        col[i] = mat[shade((nx * LX + ny * LY + nz * LZ) / LL)];
        lin[i] = mat[0];
      }
    }
  }

  function star(x, y, r, c) {
    if (r <= 0) return;
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x >= S - 3 || y >= S - 3) return;
    buf[y * S + x] = W;
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : W;
      if (x - k > 2) buf[y * S + x - k] = cc;
      if (x + k < S - 3) buf[y * S + x + k] = cc;
      if (y - k > 2) buf[(y - k) * S + x] = cc;
      if (y + k < S - 3) buf[(y + k) * S + x] = cc;
    }
  }

  function render(t) {
    col.fill(0); dep.fill(-1e9); oid.fill(0); buf.fill(0);

    const rot = t * Math.PI * 2 / N;
    const HALF_LEN = 22.4;
    const AMP = 12.2;

    // 1. Nine base-pair ladder rungs split cleanly into yellow & green halves + bright bond center!
    const RUNGS = 9;
    for (let i = 0; i < RUNGS; i++) {
      const frac = i / (RUNGS - 1);
      const lz = -HALF_LEN + 3.0 + frac * (HALF_LEN * 2 - 6.0);
      const ang = frac * Math.PI * 2.2 + rot;
      const ax = Math.cos(ang) * AMP, ay = Math.sin(ang) * AMP;
      const bx = -ax, by = -ay;
      const swap = (i & 1) === 1;
      for (let s = 1; s <= 9; s++) {
        const u = s / 10;
        const w = toHelixWorld(ax + (bx - ax) * u, ay + (by - ay) * u, lz);
        const rmp = u < 0.45 ? (swap ? GRN : YEL) : u > 0.55 ? (swap ? YEL : GRN) : BOND;
        plotBall(w[0], w[1], w[2], 2.15, 10 + i * 2 + (u > 0.5 ? 1 : 0), rmp);
      }
    }

    // 2. Twin true 3D helical backbone ribbons (Strand A sapphire blue, Strand B ruby red!)
    const STEPS = 50;
    for (let i = 0; i <= STEPS; i++) {
      const frac = i / STEPS;
      const lz = -HALF_LEN + frac * (HALF_LEN * 2);
      const ang = frac * Math.PI * 2.2 + rot;
      const ax = Math.cos(ang) * AMP, ay = Math.sin(ang) * AMP;
      const wA = toHelixWorld(ax, ay, lz);
      const wB = toHelixWorld(-ax, -ay, lz);
      plotBall(wA[0], wA[1], wA[2], 3.0, 1, BLUE);
      plotBall(wB[0], wB[1], wB[2], 3.0, 2, RED);
    }

    // Inner crease outlines separating crossing strands & rungs + 1px dark outer silhouette
    const near = [-1, 1, -S, S];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!col[i]) {
          if (col[i - 1] || col[i + 1] || col[i - S] || col[i + S]) buf[i] = OUT;
          continue;
        }
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 2.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }

    // Orbiting sparkling scientific motes
    if (t >= 4 && t <= 13) {
      star(18, 19, [0, 1, 2, 3, 2, 1, 1, 0, 0, 0][t - 4], GL);
    }
    if (t >= 20 && t <= 29) {
      star(62, 57, [0, 1, 2, 3, 2, 1, 0, 0, 0, 0][t - 20], W);
    }
    if (t >= 12 && t <= 19) {
      star(59, 19, [0, 1, 2, 1, 1, 0, 0, 0][t - 12], BLUE[4]);
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sci_dna_helix_iso;
}
]);
