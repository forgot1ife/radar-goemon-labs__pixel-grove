window.pixelBatch("9491-iso",[
function(){
const ui_share_nodes_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const oid = new Uint8Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const BAR = ["#102c63", "#1a52ab", "#2c82e0", "#5cb8ff", "#9ce0ff"].map(hx);
  const ORB = ["#0c2459", "#164aa3", "#237ae3", "#4aaaff", "#8cd4ff", "#d9f4ff", "#ffffff"].map(hx);
  const PULSE = ["#78e8ff", "#ffe97a", "#ffffff"].map(hx);

  const nL = [-16.0, 2.0, -2.0];
  const nT = [14.0, -3.0, 17.0];
  const nB = [16.0, -1.0, -16.0];
  const l1 = (nT[0] - nL[0]) ** 2 + (nT[1] - nL[1]) ** 2 + (nT[2] - nL[2]) ** 2;
  const l2 = (nB[0] - nL[0]) ** 2 + (nB[1] - nL[1]) ** 2 + (nB[2] - nL[2]) ** 2;

  let partId = 1, hitU = 0, rL = 8.6, rT = 8.4, rB = 8.4;

  function shareSDF(x, y, z) {
    let dx = x - nL[0], dy = y - nL[1], dz = z - nL[2];
    let d = Math.sqrt(dx * dx + dy * dy + dz * dz) - rL;
    partId = 3;

    dx = x - nT[0]; dy = y - nT[1]; dz = z - nT[2];
    const oT = Math.sqrt(dx * dx + dy * dy + dz * dz) - rT;
    if (oT < d) { d = oT; partId = 4; }

    dx = x - nB[0]; dy = y - nB[1]; dz = z - nB[2];
    const oB = Math.sqrt(dx * dx + dy * dy + dz * dz) - rB;
    if (oB < d) { d = oB; partId = 5; }

    const vx = x - nL[0], vy = y - nL[1], vz = z - nL[2];
    const u1 = Math.max(0, Math.min(1, (vx * 30.0 + vy * -5.0 + vz * 19.0) / l1));
    dx = vx - 30.0 * u1; dy = vy + 5.0 * u1; dz = vz - 19.0 * u1;
    const d1 = Math.sqrt(dx * dx + dy * dy + dz * dz) - 3.6;
    if (d1 < d) { d = d1; partId = 1; hitU = u1; }

    const u2 = Math.max(0, Math.min(1, (vx * 32.0 + vy * -3.0 + vz * -14.0) / l2));
    dx = vx - 32.0 * u2; dy = vy + 3.0 * u2; dz = vz + 14.0 * u2;
    const d2 = Math.sqrt(dx * dx + dy * dy + dz * dz) - 3.6;
    if (d2 < d) { d = d2; partId = 2; hitU = u2; }

    return d;
  }

  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = PULSE[2];
    for (let k = 1; k <= r; k++) {
      const c = k === r ? PULSE[0] : PULSE[2];
      out[y * S + (x - k)] = c;
      out[y * S + (x + k)] = c;
      out[(y - k) * S + x] = c;
      out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    let pTop = -1, pBot = -1, bL = 0, bT = 0, bB = 0;
    if (t < 5) bL = Math.sin((t / 5) * Math.PI);
    if (t >= 4 && t <= 22) pTop = (t - 4) / 18;
    if (t >= 6 && t <= 24) pBot = (t - 6) / 18;
    if (t >= 20 && t < 28) bT = Math.sin(((t - 20) / 8) * Math.PI);
    if (t >= 22 && t < 30) bB = Math.sin(((t - 22) / 8) * Math.PI);

    rL = 8.6 + bL * 0.9;
    rT = 8.4 + bT * 1.0;
    rB = 8.4 + bB * 1.0;

    const OX = 39, OY = 40;
    buf.fill(0);
    oid.fill(0);
    out.fill(0);

    for (let sy = 8; sy < 72; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 9; sx < 70; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        let tt = 12.2 - Y0;
        const ylo = -12.5 - Y0;
        let hit = false;
        for (let i = 0; i < 9; i++) {
          const f = shareSDF(X0 + tt, Y0 + tt, tt);
          if (f <= 0.18) { hit = true; break; }
          tt -= Math.max(0.95, f * 0.94);
          if (tt < ylo) break;
        }
        if (!hit) continue;

        const px = X0 + tt, py = Y0 + tt, pz = tt;
        const f0 = shareSDF(px, py, pz);
        const pId = partId, u = hitU;
        const e = 0.35;
        const gx = shareSDF(px + e, py, pz) - f0;
        const gy = shareSDF(px, py + e, pz) - f0;
        const gz = shareSDF(px, py, pz + e) - f0;
        const nl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / nl, ny = gy / nl, nz = gz / nl;
        const l = Math.max(0, Math.min(1, (nx * -0.26 + ny * 0.54 + nz * 0.8 + 0.36) / 1.32));

        let col;
        if (pId <= 2) {
          const pU = pId === 1 ? pTop : pBot;
          const pd = Math.abs(u - pU);
          if (pU >= -0.05 && pU <= 1.05 && pd < 0.08) col = PULSE[2];
          else if (pU >= -0.05 && pU <= 1.05 && pd < 0.14) col = PULSE[1];
          else if (pU >= -0.05 && pU <= 1.05 && pd < 0.21) col = BAR[4];
          else col = BAR[Math.min(4, Math.floor(l * 4.5))];
        } else {
          const node = pId === 3 ? nL : pId === 4 ? nT : nB;
          const boost = pId === 3 ? bL : pId === 4 ? bT : bB;
          const rad = pId === 3 ? rL : pId === 4 ? rT : rB;
          const dx = (px - node[0]) / rad, dz = (pz - node[2]) / rad;
          if (boost > 0.55 && Math.hypot(dx, dz) < 0.42) col = ORB[6];
          else if (ny > 0.15 && Math.hypot(dx + 0.3, dz - 0.35) < 0.22) col = ORB[6];
          else if (ny > 0.1 && Math.hypot(dx + 0.25, dz - 0.28) < 0.38) col = ORB[5];
          else col = ORB[Math.min(5, Math.floor((l + boost * 0.28) * 5.2))];
        }
        const idx = sy * S + sx;
        buf[idx] = col;
        oid[idx] = pId;
      }
    }

    for (let y = 8; y < 72; y++) {
      for (let x = 9; x < 70; x++) {
        const i = y * S + x;
        if (!buf[i]) continue;
        let c = buf[i];
        if (oid[i] <= 2 && (oid[i - 1] >= 3 || oid[i + 1] >= 3 || oid[i - S] >= 3 || oid[i + S] >= 3)) c = ORB[0];
        out[i] = c;
      }
    }
    for (let y = 7; y < 73; y++) {
      for (let x = 8; x < 71; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t >= 21 && t <= 27) spark(66, 17, [0, 1, 2, 3, 2, 1, 0][t - 21]);
    if (t >= 23 && t <= 29) spark(66, 56, [0, 1, 2, 3, 2, 1, 0][t - 23]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_share_nodes_iso;
},
function(){
const ui_bookmark_star_iso = (() => {
  const S = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const GOLD = ["#8a3f09", "#c26b0b", "#e89a13", "#ffc821", "#ffe259", "#fff6b0", "#ffffff"].map(hx);
  const SECT = (Math.PI * 2) / 5;
  const P1X = Math.sin(SECT * 0.5) * 11.4;
  const P1Z = Math.cos(SECT * 0.5) * 11.4;
  const EX = P1X, EZ = P1Z - 24.5;
  const INV_EE = 1 / (EX * EX + EZ * EZ);

  function starPlanSDF(px, pz) {
    const r2 = px * px + pz * pz;
    if (r2 > 961.0) return Math.sqrt(r2) - 27.5;
    let a = ((Math.atan2(pz, px) - Math.PI * 0.5) % SECT + SECT) % SECT;
    if (a > SECT * 0.5) a = SECT - a;
    const r = Math.sqrt(r2);
    const qx = Math.sin(a) * r, qz = Math.cos(a) * r;
    const wz = qz - 24.5;
    const t = Math.max(0, Math.min(1, (qx * EX + wz * EZ) * INV_EE));
    const dx = qx - EX * t, dz = qz - (24.5 + EZ * t);
    const dist = Math.sqrt(dx * dx + dz * dz);
    return (EX * wz - EZ * qx > 0 ? dist : -dist) - 3.0;
  }

  function star3DSDF(x, y, z) {
    const d2 = starPlanSDF(x, z);
    const ridgeH = Math.max(2.6, 2.6 + Math.min(6.8, -d2 * 0.62));
    return Math.max(d2, Math.abs(y) - ridgeH);
  }

  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? GOLD[5] : WHITE;
      if (x - k > 1) out[y * S + (x - k)] = c;
      if (x + k < S - 2) out[y * S + (x + k)] = c;
      if (y - k > 1) out[(y - k) * S + x] = c;
      if (y + k < S - 2) out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    let sxS = 1.0, szS = 1.0, yaw = -0.18, dzOff = 0;
    if (t >= 3 && t < 7) { sxS = 1.06; szS = 0.93; dzOff = -1.2; }
    else if (t >= 7 && t < 12) { sxS = 0.95; szS = 1.06; dzOff = 2.4; yaw = -0.25; }
    else if (t >= 12 && t < 17) { sxS = 1.04; szS = 0.97; dzOff = 0.3; yaw = -0.11; }
    else if (t >= 17 && t < 22) { sxS = 0.98; szS = 1.02; dzOff = 1.0; yaw = -0.21; }

    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    const invX = 1 / sxS, invZ = 1 / szS;
    const dx = cY + sY, dy = -sY + cY;
    const OX = 40, OY = 41 - dzOff;
    const shine = -30 + (t / N) * 62;

    buf.fill(0);
    out.fill(0);

    for (let sy = 6; sy < 74; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 74; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        const ox = cY * X0 + sY * Y0;
        const oy = -sY * X0 + cY * Y0;
        let ylo = (-10.0 - oy) / dy, yhi = (10.0 - oy) / dy;
        if (ylo > yhi) { const w = ylo; ylo = yhi; yhi = w; }

        let tt = yhi, hit = false;
        for (let i = 0; i < 9; i++) {
          const f = star3DSDF((ox + tt * dx) * invX, oy + tt * dy, tt * invZ);
          if (f <= 0.18) { hit = true; break; }
          tt -= Math.max(0.9, f * 0.9);
          if (tt < ylo) break;
        }
        if (!hit) continue;

        const lx = (ox + tt * dx) * invX, ly = oy + tt * dy, lz = tt * invZ;
        const f0 = star3DSDF(lx, ly, lz);
        const e = 0.35;
        const gx = star3DSDF(lx + e, ly, lz) - f0;
        const gy = star3DSDF(lx, ly + e, lz) - f0;
        const gz = star3DSDF(lx, ly, lz + e) - f0;
        const nl = Math.hypot(gx, gy, gz) || 1;
        const inx = gx / nl, iny = gy / nl, inz = gz / nl;
        const wnx = cY * inx - sY * iny;
        const wny = sY * inx + cY * iny;

        const aMod = ((Math.atan2(lz, lx) - Math.PI * 0.5) % SECT + SECT) % SECT;
        const facetBias = aMod < SECT * 0.5 ? 0.14 : -0.14;
        let l = (wnx * -0.28 + wny * 0.52 + inz * 0.8 + 0.42) / 1.32 + facetBias * (iny > 0.3 ? 1 : 0.3);
        const sd = Math.abs((lx - lz * 0.65) - shine);
        if (sd < 3.4 && iny > 0.25) l = Math.max(l, 0.98);
        else if (sd < 6.4 && iny > 0.25) l = Math.max(l, 0.82);

        buf[sy * S + sx] = GOLD[Math.max(0, Math.min(6, Math.floor(l * 6.0)))];
      }
    }

    out.set(buf);
    for (let y = 5; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t >= 4 && t <= 12) spark(65, 14, [0, 1, 2, 3, 4, 3, 2, 1, 0][t - 4]);
    if (t >= 14 && t <= 22) spark(13, 19, [0, 1, 2, 3, 3, 2, 1, 0, 0][t - 14]);
    if (t >= 21 && t <= 29) spark(66, 59, [0, 1, 2, 3, 2, 1, 0, 0, 0][t - 21]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_bookmark_star_iso;
},
function(){
const ui_heart_like_iso = (() => {
  const S = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const GOLD = hx("#ffe366");
  const H = ["#6b1033", "#a81847", "#de2a5e", "#ff4f82", "#ff87ac", "#ffccd9", "#ffffff"].map(hx);

  // Exact Lipschitz-1 2D plump heart SDF (Inigo Quilez heart in normalized coords, tip at bottom -z, twin rounded lobes at +z!)
  function dot2(x, y) { return x * x + y * y; }
  function heartPlanSDF(x, z) {
    const s = 34.0;
    let px = Math.abs(x / s);
    let pz = (z + 18.0) / s;
    let d;
    if (pz + px > 1.0) {
      d = Math.sqrt(dot2(px - 0.25, pz - 0.75)) - 0.35355339;
    } else {
      const m = 0.5 * Math.max(px + pz, 0.0);
      d = Math.sqrt(Math.min(dot2(px, pz - 1.0), dot2(px - m, pz - m))) * (px - pz >= 0 ? 1 : -1);
    }
    return d * s - 2.6;
  }

  // True 3D pillowy cushion heart volume (exact distance, thick juicy bulge!)
  function heart3DSDF(x, y, z) {
    const d2 = heartPlanSDF(x, z);
    const bulge = d2 < 0 ? 2.5 + Math.sqrt(Math.max(0, -d2 * 9.5)) : 2.5;
    const h = Math.min(9.5, bulge);
    return Math.max(d2, Math.abs(y) - h);
  }

  function droplet(x, y, r, col) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 4 || y < 4 || x > S - 5 || y > S - 5) return;
    out[y * S + x] = WHITE;
    if (r >= 2) {
      out[y * S + (x - 1)] = col; out[y * S + (x + 1)] = col;
      out[(y - 1) * S + x] = col; out[(y + 1) * S + x] = col;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    let sxS = 1.0, szS = 1.0, dzOff = 0, yaw = -0.14;
    if (t >= 2 && t < 5) { sxS = 1.05; szS = 0.92; dzOff = -1.6; }
    else if (t >= 5 && t < 9) { sxS = 0.95; szS = 1.08; dzOff = 1.8; yaw = -0.19; }
    else if (t >= 9 && t < 13) { sxS = 1.07; szS = 1.03; dzOff = 1.0; yaw = -0.09; }
    else if (t >= 13 && t < 17) { sxS = 0.98; szS = 0.97; dzOff = -0.8; }
    else if (t >= 17 && t < 20) { sxS = 1.04; szS = 1.01; dzOff = 0.3; }

    const cY = Math.cos(yaw), sY = Math.sin(yaw);
    const invX = 1 / sxS, invZ = 1 / szS;
    const dx = cY + sY, dy = -sY + cY;
    const OX = 40, OY = 41 - dzOff;

    buf.fill(0);
    out.fill(0);

    for (let sy = 6; sy < 74; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 74; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        const ox = cY * X0 + sY * Y0;
        const oy = -sY * X0 + cY * Y0;
        let ylo = (-10.0 - oy) / dy, yhi = (10.0 - oy) / dy;
        if (ylo > yhi) { const w = ylo; ylo = yhi; yhi = w; }

        let tt = yhi, hit = false;
        for (let i = 0; i < 12; i++) {
          const f = heart3DSDF((ox + tt * dx) * invX, oy + tt * dy, tt * invZ);
          if (f <= 0.16) { hit = true; break; }
          tt -= Math.max(0.7, f * 0.85);
          if (tt < ylo) break;
        }
        if (!hit) continue;

        const lx = (ox + tt * dx) * invX, ly = oy + tt * dy, lz = tt * invZ;
        const f0 = heart3DSDF(lx, ly, lz);
        const e = 0.35;
        const gx = heart3DSDF(lx + e, ly, lz) - f0;
        const gy = heart3DSDF(lx, ly + e, lz) - f0;
        const gz = heart3DSDF(lx, ly, lz + e) - f0;
        const nl = Math.hypot(gx, gy, gz) || 1;
        const inx = gx / nl, iny = gy / nl, inz = gz / nl;
        const wnx = cY * inx - sY * iny;
        const wny = sY * inx + cY * iny;

        const l = Math.max(0, Math.min(1, (wnx * -0.28 + wny * 0.55 + inz * 0.78 + 0.38) / 1.32));
        let hi = Math.min(4, Math.floor(l * 4.9));

        if (iny > 0.25) {
          const hx_ = lx + 10.5, hz_ = lz - 9.0;
          const ld = Math.hypot(hx_ * 1.1 - hz_ * 0.4, hz_ * 0.9 + hx_ * 0.4);
          if (ld < 3.0 || Math.hypot(lx + 4.8, lz - 4.0) < 1.55) { buf[sy * S + sx] = WHITE; continue; }
          if (ld < 4.6 && lx < -3.0) { buf[sy * S + sx] = H[5]; continue; }
          if (lx > 5.0 && lx < 16.0 && lz > 4.0 && lz < 13.0 && hi < 4) hi = 4;
        }
        buf[sy * S + sx] = H[hi];
      }
    }

    out.set(buf);
    for (let y = 5; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t >= 7 && t <= 18) {
      const p = (t - 7) / 11;
      const r1 = p < 0.65 ? 2 : 1;
      droplet(15 - p * 6, 17 - p * 7, r1, H[4]);
      droplet(64 + p * 6, 16 - p * 7, r1, GOLD);
      if (t >= 9 && t <= 17) {
        const q = (t - 9) / 8;
        droplet(12 - q * 3, 52 - q * 7, 1, H[5]);
        droplet(67 + q * 3, 50 - q * 6, 1, H[4]);
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_heart_like_iso;
},
function(){
const ui_comment_bubble_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const B = ["#0f2b63", "#184ca6", "#247be0", "#4aaaff", "#8ad4ff", "#d4f2ff"].map(hx);
  const LINE_MID = hx("#dcecff");
  const LINE_SH = hx("#124599");

  function bubblePlanSDF(x, z) {
    const qx = Math.max(Math.abs(x) - 13.8, 0);
    const qz = Math.max(Math.abs(z - 3.5) - 8.3, 0);
    let d2 = Math.hypot(qx, qz) + Math.min(Math.max(Math.abs(x) - 13.8, Math.abs(z - 3.5) - 8.3), 0) - 8.2;
    if (z < -8.0 && z > -25.0) {
      const ty = -8.0 - z;
      const lx = -16.5 - ty * 0.55;
      const rx = -4.5 - ty * 1.25;
      const mid = (lx + rx) * 0.5;
      const hw = Math.max(0.4, (rx - lx) * 0.5);
      d2 = Math.min(d2, Math.max(Math.abs(x - mid) - hw, z + 24.0, -8.0 - z));
    }
    return d2;
  }

  let partId = 1, f1 = 1, f2 = 1, f3 = 1;

  function barDist(x, z) {
    let best = 1e9, bid = 0;
    if (f1 > 0.03) {
      const ex = -13.0 + 26.0 * f1;
      const d = Math.hypot(Math.max(Math.abs(x - (-13.0 + ex) * 0.5) - (ex + 13.0) * 0.5, 0), z - 11.2) - 2.05;
      if (d < best) { best = d; bid = 2; }
    }
    if (f2 > 0.03) {
      const ex = -13.0 + 26.0 * f2;
      const d = Math.hypot(Math.max(Math.abs(x - (-13.0 + ex) * 0.5) - (ex + 13.0) * 0.5, 0), z - 3.5) - 2.05;
      if (d < best) { best = d; bid = 3; }
    }
    if (f3 > 0.03) {
      const ex = -13.0 + 17.5 * f3;
      const d = Math.hypot(Math.max(Math.abs(x - (-13.0 + ex) * 0.5) - (ex + 13.0) * 0.5, 0), z + 4.2) - 2.05;
      if (d < best) { best = d; bid = 4; }
    }
    return [best, bid];
  }

  function bubbleSDF(x, y, z) {
    const d2 = bubblePlanSDF(x, z);
    const bx = Math.max(d2 + 1.4, 0), by = Math.max(Math.abs(y) - 4.0, 0);
    let d = Math.hypot(bx, by) + Math.min(Math.max(d2 + 1.4, Math.abs(y) - 4.0), 0) - 1.4;
    partId = 1;
    const [bd, bid] = barDist(x, z);
    if (bid) {
      const b3 = Math.max(bd, Math.abs(y - 5.2) - 1.6);
      if (b3 < d) { d = b3; partId = bid; }
    }
    return d;
  }

  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? B[5] : WHITE;
      out[y * S + (x - k)] = c; out[y * S + (x + k)] = c;
      out[(y - k) * S + x] = c; out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const bob = Math.sin((t / N) * Math.PI * 2) * 1.4;

    f1 = 1; f2 = 1; f3 = 1;
    let g1 = 0, g2 = 0, g3 = 0;
    if (t >= 8 && t < 16) { f1 = Math.min(1, (t - 8) / 5); f2 = 0; f3 = 0; g1 = t >= 12 ? 1 : 0; }
    else if (t >= 16 && t < 23) { f2 = Math.min(1, (t - 16) / 5); f3 = 0; g2 = t >= 20 ? 1 : 0; }
    else if (t >= 23 && t < 30) { f3 = Math.min(1, (t - 23) / 4); g3 = t >= 26 ? 1 : 0; }
    else if (t >= 30) { g1 = g2 = g3 = 1; }

    const OX = 40, OY = 40 - bob;
    buf.fill(0);
    out.fill(0);

    for (let sy = 6; sy < 74; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 74; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;

        // Fast path: flat front face plane y = +5.4
        const tf = 5.4 - Y0;
        const fx = X0 + tf, fz = tf;
        const fp = bubblePlanSDF(fx, fz);
        let px = fx, py = 5.4, pz = fz, nx = 0, ny = 1, nz = 0, pId = 1, hit = false;

        if (fp <= -1.45 && barDist(fx, fz)[0] > 0.25) {
          hit = true;
        } else {
          let tt = 7.1 - Y0;
          const ylo = -5.6 - Y0;
          for (let i = 0; i < 12; i++) {
            const f = bubbleSDF(X0 + tt, Y0 + tt, tt);
            if (f <= 0.14) {
              hit = true;
              px = X0 + tt; py = Y0 + tt; pz = tt;
              pId = partId;
              const e = 0.35;
              const gx = bubbleSDF(px + e, py, pz) - f;
              const gy = bubbleSDF(px, py + e, pz) - f;
              const gz = bubbleSDF(px, py, pz + e) - f;
              const nl = Math.hypot(gx, gy, gz) || 1;
              nx = gx / nl; ny = gy / nl; nz = gz / nl;
              break;
            }
            tt -= Math.max(0.55, f * 0.78);
            if (tt < ylo) break;
          }
        }
        if (!hit) continue;

        let col;
        if (pId === 1) {
          const l = Math.max(0, Math.min(1, (nx * -0.26 + ny * 0.54 + nz * 0.8 + 0.4) / 1.32));
          if (ny > 0.72 && px > -15.0 && px < -4.0 && pz > 15.0 && pz < 17.5) col = WHITE;
          else if (ny > 0.72 && px > -18.0 && px < -2.0 && pz > 13.8 && pz < 18.2) col = B[5];
          else col = B[Math.min(5, Math.floor(l * 5.2))];
          if (ny > 0.75) {
            const [sbd] = barDist(px - 0.5, pz + 1.5);
            if (sbd <= 0.4) col = LINE_SH;
          }
        } else {
          const glow = pId === 2 ? g1 : pId === 3 ? g2 : g3;
          col = glow ? WHITE : (nz < -0.2 ? LINE_MID : WHITE);
        }
        buf[sy * S + sx] = col;
      }
    }

    out.set(buf);
    for (let y = 5; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t >= 30 && t <= 34) spark(63, 14 - bob, [1, 2, 3, 2, 1][t - 30]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_comment_bubble_iso;
},
function(){
const ui_check_circle_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const EM = ["#0a473a", "#0e6e4f", "#189e66", "#35cc82", "#78efa8", "#c7ffdc"].map(hx);
  const CHK_SH = hx("#0a523c");
  const CHK_B = hx("#d4ffea");

  function distSeg(px, pz, x0, z0, x1, z1) {
    const dx = x1 - x0, dz = z1 - z0;
    const u = Math.max(0, Math.min(1, ((px - x0) * dx + (pz - z0) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(px - (x0 + dx * u), pz - (z0 + dz * u));
  }

  let partId = 1, badgeR = 24.5, prog = 1.0, checkLift = 0;
  const p0x = -12.0, p0z = -0.5, p1x = -3.0, p1z = -9.2, p2x = 13.0, p2z = 9.0;
  const len1 = Math.hypot(p1x - p0x, p1z - p0z);
  const len2 = Math.hypot(p2x - p1x, p2z - p1z);

  function checkDist(px, pz) {
    const drawLen = (len1 + len2) * Math.min(1, prog);
    if (drawLen <= 0.2) return 999;
    const cz = pz - checkLift;
    if (drawLen <= len1) {
      const u = drawLen / len1;
      return distSeg(px, cz, p0x, p0z, p0x + (p1x - p0x) * u, p0z + (p1z - p0z) * u);
    }
    const d1 = distSeg(px, cz, p0x, p0z, p1x, p1z);
    const u2 = (drawLen - len1) / len2;
    return Math.min(d1, distSeg(px, cz, p1x, p1z, p1x + (p2x - p1x) * u2, p1z + (p2z - p1z) * u2));
  }

  function badgeSDF(x, y, z) {
    const edgeR = Math.hypot(x, z) - badgeR;
    const bx = Math.max(edgeR + 1.5, 0), by = Math.max(Math.abs(y) - 4.1, 0);
    let d = Math.hypot(bx, by) + Math.min(Math.max(edgeR + 1.5, Math.abs(y) - 4.1), 0) - 1.5;
    partId = 1;
    const chk3D = Math.max(checkDist(x, z) - 3.6, Math.abs(y - 5.6) - 1.9);
    if (chk3D < d) { d = chk3D; partId = 2; }
    return d;
  }

  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? EM[5] : WHITE;
      out[y * S + (x - k)] = c; out[y * S + (x + k)] = c;
      out[(y - k) * S + x] = c; out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    badgeR = (t >= 20 && t < 24) ? [25.2, 25.8, 25.4, 24.8][t - 20] : 24.5;
    prog = (t >= 8 && t < 20) ? (t - 8) / 11 : 1.0;
    checkLift = (t >= 20 && t < 25) ? [1.0, 2.0, 1.0, 0, 0][t - 20] : 0;
    const shine = -30 + (t / N) * 62;

    const OX = 40, OY = 40;
    buf.fill(0);
    out.fill(0);

    for (let sy = 6; sy < 74; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 74; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;

        // Fast path: flat emerald medallion face y = +5.6
        const tf = 5.6 - Y0;
        const fx = X0 + tf, fz = tf;
        const fr = Math.hypot(fx, fz);
        let px = fx, py = 5.6, pz = fz, nx = 0, ny = 1, nz = 0, pId = 1, hit = false;

        if (fr <= badgeR - 1.6 && checkDist(fx, fz) > 3.9) {
          hit = true;
        } else {
          let tt = 7.8 - Y0;
          const ylo = -5.8 - Y0;
          for (let i = 0; i < 12; i++) {
            const f = badgeSDF(X0 + tt, Y0 + tt, tt);
            if (f <= 0.14) {
              hit = true;
              px = X0 + tt; py = Y0 + tt; pz = tt;
              pId = partId;
              const e = 0.35;
              const gx = badgeSDF(px + e, py, pz) - f;
              const gy = badgeSDF(px, py + e, pz) - f;
              const gz = badgeSDF(px, py, pz + e) - f;
              const nl = Math.hypot(gx, gy, gz) || 1;
              nx = gx / nl; ny = gy / nl; nz = gz / nl;
              break;
            }
            tt -= Math.max(0.55, f * 0.78);
            if (tt < ylo) break;
          }
        }
        if (!hit) continue;

        let col;
        if (pId === 1) {
          const l = Math.max(0, Math.min(1, (nx * -0.26 + ny * 0.54 + nz * 0.8 + 0.38) / 1.32));
          const rad = Math.hypot(px, pz);
          let ei = Math.min(4, Math.floor(l * 4.8));
          if (ny > 0.72) {
            if (rad > badgeR - 4.2 && rad <= badgeR - 3.0) ei = px - pz < 0 ? 0 : 4;
            else if (rad <= badgeR - 4.2) {
              const sd = Math.abs((px - pz * 0.65) - shine);
              if (sd < 3.0) ei = Math.min(5, ei + 2);
              else if (sd < 5.6 && ei < 4) ei++;
              if (rad < badgeR - 5.5 && rad > badgeR - 10.5 && px < -4.0 && pz > 6.0) ei = 5;
              if (checkDist(px - 1.2, pz + 2.2) <= 4.0) { buf[sy * S + sx] = CHK_SH; continue; }
            } else if (ei < 5) ei++;
          }
          col = EM[ei];
        } else {
          col = nz < -0.35 ? CHK_B : WHITE;
        }
        buf[sy * S + sx] = col;
      }
    }

    out.set(buf);
    for (let y = 5; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t >= 20 && t <= 28) {
      spark(64, 15, [0, 1, 2, 3, 3, 2, 1, 0, 0][t - 20]);
      spark(15, 22, [0, 0, 1, 2, 2, 1, 0, 0, 0][t - 20]);
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_check_circle_iso;
},
function(){
const ui_alert_triangle_iso = (() => {
  const S = 80, N = 32;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const YEL = ["#8a4508", "#c47108", "#f0a611", "#ffd12b", "#ffe86b", "#fff7b8"].map(hx);
  const MARK = hx("#2a1a29");
  const MARK_HI = hx("#523a50");

  function segD(px, pz, x0, z0, x1, z1) {
    const dx = x1 - x0, dz = z1 - z0;
    const u = Math.max(0, Math.min(1, ((px - x0) * dx + (pz - z0) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(px - (x0 + dx * u), pz - (z0 + dz * u));
  }

  function triSDF2D(px, pz) {
    const d = Math.min(segD(px, pz, 0, 18.0, -21.5, -16.5), segD(px, pz, -21.5, -16.5, 21.5, -16.5), segD(px, pz, 21.5, -16.5, 0, 18.0));
    const s1 = (px + 21.5) * 34.5 - 21.5 * (pz + 16.5);
    const s2 = (px - 21.5) * 0 - (-43.0) * (pz + 16.5);
    const s3 = px * -34.5 - 21.5 * (pz - 18.0);
    const inside = (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
    return (inside ? -d : d) - 5.2;
  }

  let partId = 1;
  function markDist2D(x, z) {
    let d = Math.hypot(x, z + 11.2) - 3.25;
    if (z >= -5.0 && z <= 11.0) {
      const hw = 1.9 + Math.max(0, Math.min(1, (z + 4.0) / 14.0)) * 2.0;
      d = Math.min(d, Math.max(Math.abs(x) - hw, Math.abs(z - 3.0) - 7.0));
    }
    return d;
  }

  function alertSDF(x, y, z) {
    const d2 = triSDF2D(x, z);
    const bx = Math.max(d2 + 1.5, 0), by = Math.max(Math.abs(y) - 3.9, 0);
    let d = Math.hypot(bx, by) + Math.min(Math.max(d2 + 1.5, Math.abs(y) - 3.9), 0) - 1.5;
    partId = 1;
    const md = Math.max(markDist2D(x, z), Math.abs(y - 5.4) - 1.6);
    if (md < d) { d = md; partId = 2; }
    return d;
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const sxOff = [0, 0, -1, 2, -2, 2, -1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const pulse = 0.5 + 0.5 * Math.sin((t / N) * Math.PI * 4);

    const OX = 40 + sxOff, OY = 42;
    buf.fill(0);
    out.fill(0);

    for (let sy = 8; sy < 74; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 74; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;

        const tf = 5.4 - Y0;
        const fx = X0 + tf, fz = tf;
        const fp = triSDF2D(fx, fz);
        let px = fx, py = 5.4, pz = fz, nx = 0, ny = 1, nz = 0, pId = 1, hit = false;

        if (fp <= -1.6 && markDist2D(fx, fz) > 0.3) {
          hit = true;
        } else {
          let tt = 7.2 - Y0;
          const ylo = -5.6 - Y0;
          for (let i = 0; i < 12; i++) {
            const f = alertSDF(X0 + tt, Y0 + tt, tt);
            if (f <= 0.14) {
              hit = true;
              px = X0 + tt; py = Y0 + tt; pz = tt;
              pId = partId;
              const e = 0.35;
              const gx = alertSDF(px + e, py, pz) - f;
              const gy = alertSDF(px, py + e, pz) - f;
              const gz = alertSDF(px, py, pz + e) - f;
              const nl = Math.hypot(gx, gy, gz) || 1;
              nx = gx / nl; ny = gy / nl; nz = gz / nl;
              break;
            }
            tt -= Math.max(0.55, f * 0.78);
            if (tt < ylo) break;
          }
        }
        if (!hit) continue;

        let col;
        if (pId === 1) {
          const l = Math.max(0, Math.min(1, (nx * -0.26 + ny * 0.54 + nz * 0.8 + 0.4) / 1.32));
          const d2 = triSDF2D(px, pz);
          let yi = Math.min(5, Math.floor((l + pulse * 0.14) * 4.9));
          if (ny > 0.72) {
            if (d2 > -3.2) yi = px < 0 && pz > -10 ? 5 : (pz < -14 ? 1 : 4);
            else if (d2 > -4.5) yi = pz < -12 || px > 4 ? 4 : 1;
            else if (pulse > 0.78 && Math.hypot(px, pz + 1.0) < 11.5) yi = 5;
            col = (px < -3.0 && px > -12.0 && pz > 2.0 && d2 > -5.5 && d2 < -2.0) ? WHITE : YEL[yi];
          } else {
            col = YEL[Math.max(0, Math.min(4, yi))];
          }
        } else {
          col = (px < -1.0 && nz > -0.2 && ny > 0.5) ? MARK_HI : MARK;
        }
        buf[sy * S + sx] = col;
      }
    }

    out.set(buf);
    for (let y = 7; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (pulse > 0.65 || (t >= 2 && t <= 7)) {
      const pips = [[OX - 1, 9], [OX - 12, 12], [OX + 10, 12]];
      for (const [rx, ry] of pips) {
        const xi = Math.round(rx), yi = Math.round(ry);
        if (xi >= 4 && xi < S - 4 && yi >= 4 && yi < S - 4) {
          out[yi * S + xi] = WHITE;
          if (xi === Math.round(OX - 1)) { out[(yi - 1) * S + xi] = YEL[4]; out[(yi + 1) * S + xi] = YEL[4]; }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_alert_triangle_iso;
},
function(){
const ui_info_circle_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const BL = ["#0f2b63", "#184da6", "#247be0", "#45a4ff", "#80ccff", "#c9ecff"].map(hx);
  const SH = hx("#0f3f8c");
  const ICE = hx("#d6f0ff");

  let partId = 1, badgeR = 24.5;

  function glyphDist(px, pz) {
    let d = Math.hypot(px, pz - 11.8) - 3.6;
    d = Math.min(d, Math.max(Math.abs(px) - 3.3, Math.abs(pz + 3.8) - 7.8));
    d = Math.min(d, Math.max(Math.abs(px + 1.8) - 3.6, Math.abs(pz - 2.6) - 2.0));
    d = Math.min(d, Math.max(Math.abs(px) - 5.8, Math.abs(pz + 11.5) - 2.0));
    return d;
  }

  function infoSDF(x, y, z) {
    const edgeR = Math.hypot(x, z) - badgeR;
    const bx = Math.max(edgeR + 1.5, 0), by = Math.max(Math.abs(y) - 4.1, 0);
    let d = Math.hypot(bx, by) + Math.min(Math.max(edgeR + 1.5, Math.abs(y) - 4.1), 0) - 1.5;
    partId = 1;
    const g3 = Math.max(glyphDist(x, z), Math.abs(y - 5.6) - 1.85);
    if (g3 < d) { d = g3; partId = z > 7.5 ? 2 : 3; }
    return d;
  }

  function spark(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k === r ? BL[5] : WHITE;
      out[y * S + (x - k)] = c; out[y * S + (x + k)] = c;
      out[(y - k) * S + x] = c; out[(y + k) * S + x] = c;
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const breath = Math.sin((t / N) * Math.PI * 2);
    badgeR = 24.5 + breath * 1.1;
    const shine = -32 + (t / N) * 66;
    const dotGlow = t >= 8 && t <= 16;
    const barGlow = t >= 15 && t <= 26;

    const OX = 40, OY = 40;
    buf.fill(0);
    out.fill(0);

    for (let sy = 6; sy < 74; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 74; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;

        const tf = 5.6 - Y0;
        const fx = X0 + tf, fz = tf;
        const fr = Math.hypot(fx, fz);
        let px = fx, py = 5.6, pz = fz, nx = 0, ny = 1, nz = 0, pId = 1, hit = false;

        if (fr <= badgeR - 1.6 && glyphDist(fx, fz) > 0.35) {
          hit = true;
        } else {
          let tt = 7.8 - Y0;
          const ylo = -5.8 - Y0;
          for (let i = 0; i < 12; i++) {
            const f = infoSDF(X0 + tt, Y0 + tt, tt);
            if (f <= 0.14) {
              hit = true;
              px = X0 + tt; py = Y0 + tt; pz = tt;
              pId = partId;
              const e = 0.35;
              const gx = infoSDF(px + e, py, pz) - f;
              const gy = infoSDF(px, py + e, pz) - f;
              const gz = infoSDF(px, py, pz + e) - f;
              const nl = Math.hypot(gx, gy, gz) || 1;
              nx = gx / nl; ny = gy / nl; nz = gz / nl;
              break;
            }
            tt -= Math.max(0.55, f * 0.78);
            if (tt < ylo) break;
          }
        }
        if (!hit) continue;

        let col;
        if (pId === 1) {
          const l = Math.max(0, Math.min(1, (nx * -0.26 + ny * 0.54 + nz * 0.8 + 0.38 + breath * 0.06) / 1.32));
          const rad = Math.hypot(px, pz);
          let bi = Math.min(4, Math.floor(l * 4.8));
          if (ny > 0.72) {
            if (rad > badgeR - 4.2 && rad <= badgeR - 3.0) bi = px - pz < 0 ? 0 : 4;
            else if (rad <= badgeR - 4.2) {
              const sd = Math.abs((px - pz * 0.65) - shine);
              if (sd < 3.0) bi = Math.min(5, bi + 2);
              else if (sd < 5.6 && bi < 4) bi++;
              if (rad < badgeR - 5.5 && rad > badgeR - 10.5 && px < -4.0 && pz > 6.0) bi = 5;
              if (glyphDist(px - 1.2, pz + 2.0) <= 0.4) { buf[sy * S + sx] = SH; continue; }
            } else if (ei(bi) < 5) bi++;
          }
          col = BL[bi];
        } else {
          col = (pId === 2 ? dotGlow : barGlow) ? WHITE : (nz < -0.3 ? ICE : WHITE);
        }
        buf[sy * S + sx] = col;
      }
    }

    function ei(v) { return v; }

    out.set(buf);
    for (let y = 5; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (t >= 10 && t <= 18) spark(20, 18, [0, 1, 2, 3, 2, 1, 0, 0, 0][t - 10]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_info_circle_iso;
},
function(){
const ui_refresh_arrows_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const BL = ["#0f2b63", "#184ba6", "#247be0", "#45a4ff", "#80ccff", "#cef0ff", "#ffffff"].map(hx);
  const TWO_PI = Math.PI * 2;
  const RMID = 18.0, HW = 4.2, ARCLEN = 2.08;
  const TIPA = ARCLEN + 0.45, BASEA = ARCLEN - 0.08;
  const AX = Math.cos(TIPA) * (RMID + 0.2), AY = Math.sin(TIPA) * (RMID + 0.2);
  const BX = Math.cos(BASEA) * (RMID - 8.8), BY = Math.sin(BASEA) * (RMID - 8.8);
  const CX = Math.cos(BASEA) * (RMID + 8.8), CY = Math.sin(BASEA) * (RMID + 8.8);
  const JRX = Math.cos(ARCLEN) * RMID, JRY = Math.sin(ARCLEN) * RMID;
  const ABX = BX - AX, ABY = BY - AY, AB_INV = 1 / (ABX * ABX + ABY * ABY);
  const BCX = CX - BX, BCY = CY - BY, BC_INV = 1 / (BCX * BCX + BCY * BCY);
  const CAX = AX - CX, CAY = AY - CY, CA_INV = 1 / (CAX * CAX + CAY * CAY);

  let curBase1 = 0, hitAng = 0, hitRad = 0;

  function planSDF(px, pz) {
    const r2 = px * px + pz * pz;
    if (r2 < 42.25 || r2 > 930.25) return 8.0;
    const r = Math.sqrt(r2);
    const raw = Math.atan2(-pz, px) - curBase1;
    let a = ((raw % Math.PI) + Math.PI) % Math.PI;
    hitAng = a;
    hitRad = r;

    const rx = Math.cos(a) * r, ry = Math.sin(a) * r;
    const jx = rx - JRX, jy = ry - JRY;
    let d = a <= ARCLEN + 0.08 ? Math.abs(r - RMID) - HW : Math.sqrt(jx * jx + jy * jy) - HW;
    const t1x = rx - RMID, t2x = rx + RMID;
    const dt = Math.sqrt(Math.min(t1x * t1x, t2x * t2x) + ry * ry) - HW;
    if (dt < d) d = dt;

    const s1 = (rx - BX) * (AY - BY) - (AX - BX) * (ry - BY);
    const s2 = (rx - CX) * (BY - CY) - (BX - CX) * (ry - CY);
    const s3 = (rx - AX) * (CY - AY) - (CX - AX) * (ry - AY);
    const inTri = (s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0);
    const u1 = Math.max(0, Math.min(1, ((rx - AX) * ABX + (ry - AY) * ABY) * AB_INV));
    const u2 = Math.max(0, Math.min(1, ((rx - BX) * BCX + (ry - BY) * BCY) * BC_INV));
    const u3 = Math.max(0, Math.min(1, ((rx - CX) * CAX + (ry - CY) * CAY) * CA_INV));
    const e1x = rx - (AX + ABX * u1), e1y = ry - (AY + ABY * u1);
    const e2x = rx - (BX + BCX * u2), e2y = ry - (BY + BCY * u2);
    const e3x = rx - (CX + CAX * u3), e3y = ry - (CY + CAY * u3);
    const eMin = Math.sqrt(Math.min(e1x * e1x + e1y * e1y, e2x * e2x + e2y * e2y, e3x * e3x + e3y * e3y));
    return Math.min(d, inTri ? -eMin : eMin);
  }

  function refreshSDF(x, y, z) {
    const p = planSDF(x, z);
    const bx = Math.max(p + 1.2, 0), by = Math.max(Math.abs(y) - 3.6, 0);
    return Math.hypot(bx, by) + Math.min(Math.max(p + 1.2, Math.abs(y) - 3.6), 0) - 1.2;
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    curBase1 = -2.25 + (t / N) * Math.PI;
    const OX = 40, OY = 40;
    buf.fill(0);
    out.fill(0);

    for (let sy = 6; sy < 74; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 74; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;

        // Fast path: flat front face y = +4.8
        const tf = 4.8 - Y0;
        const fx = X0 + tf, fz = tf;
        const fp = planSDF(fx, fz);
        let px = fx, py = 4.8, pz = fz, nx = 0, ny = 1, nz = 0, aHit = hitAng, rHit = hitRad, hit = false;

        if (fp <= -1.25) {
          hit = true;
        } else if (fp < 7.0) {
          let tt = 5.2 - Y0;
          const ylo = -5.0 - Y0;
          for (let i = 0; i < 11; i++) {
            const f = refreshSDF(X0 + tt, Y0 + tt, tt);
            if (f <= 0.14) {
              hit = true;
              px = X0 + tt; py = Y0 + tt; pz = tt;
              aHit = hitAng; rHit = hitRad;
              const e = 0.35;
              const gx = refreshSDF(px + e, py, pz) - f;
              const gy = refreshSDF(px, py + e, pz) - f;
              const gz = refreshSDF(px, py, pz + e) - f;
              const nl = Math.hypot(gx, gy, gz) || 1;
              nx = gx / nl; ny = gy / nl; nz = gz / nl;
              break;
            }
            tt -= Math.max(0.55, f * 0.78);
            if (tt < ylo) break;
          }
        }
        if (!hit) continue;

        let l = (nx * -0.26 + ny * 0.54 + nz * 0.8 + 0.44) / 1.32;
        l += (aHit / 2.6 - 0.42) * 0.16;
        if (aHit > 1.55 && aHit < 2.08 && Math.abs(rHit - RMID) < 2.0 && pz > -4.5 && ny > 0.6) l += 0.25;
        const bi = Math.max(0, Math.min(5, Math.floor(l * 5.2)));
        buf[sy * S + sx] = (px < -6.0 && pz > 7.5 && ny > 0.6 && bi === 5 && rHit > 16.5 && rHit < 20.0) ? BL[6] : BL[bi];
      }
    }

    out.set(buf);
    for (let y = 5; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_refresh_arrows_iso;
},
function(){
const ui_print_preview_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const oid = new Uint8Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const BODY = ["#5a6785", "#8b9ab8", "#bcc8de", "#e4eaf5", "#f7f9ff", "#ffffff"].map(hx);
  const DARK = ["#181c2e", "#272f47", "#3d4869", "#5a678c"].map(hx);
  const PAPER = ["#aebad1", "#d8e1f0", "#f2f6ff", "#ffffff"].map(hx);
  const INK = ["#1d64cf", "#459dff", "#8090ad"].map(hx);
  const LED_ON = hx("#47f58d");
  const LED_HI = hx("#d8ffea");
  const LED_OFF = hx("#1c7849");
  const BTN_B = hx("#3fa2ff");
  const BTN_Y = hx("#ffd138");

  let partId = 1, outLen = 14, inDip = 0, shakeZ = 0;

  function printerSDF(x, y, z) {
    const pz = z - shakeZ;
    let d = Math.max(Math.abs(x) - 13.0, Math.abs(y + 10.2) - 2.0, 3.5 - pz, pz - 16.5);
    partId = 1;

    const inTop = 19.5 - inDip;
    const inPaper = Math.max(Math.abs(x) - 10.0, Math.abs(y + 8.4) - 0.85, 4.5 - pz, pz - inTop);
    if (inPaper < d) { d = inPaper; partId = 2; }

    const bx = Math.max(Math.abs(x) - 15.8, 0), by = Math.max(Math.abs(y + 0.5) - 10.6, 0);
    let body = Math.max(Math.hypot(bx, by) - 2.2, Math.abs(pz + 1.8) - 9.4);
    const slot = Math.max(Math.abs(x) - 12.2, -(y - 5.2), Math.abs(pz + 6.5) - 3.4);
    if (slot < 0) body = Math.max(body, -slot);
    if (body < d) { d = body; partId = 3; }

    const lip = Math.max(Math.abs(x) - 12.6, Math.abs(y - 10.5) - 1.4, Math.abs(pz + 10.2) - 1.0);
    if (lip < d) { d = lip; partId = 4; }

    const sOut = 8.2 + outLen;
    const outZ = -7.4 - Math.max(0, (y - 8.2) * 0.24);
    const outSheet = Math.max(Math.abs(x) - 9.8, 4.5 - y, y - sOut, Math.abs(pz - outZ) - 0.72);
    if (outSheet < d) { d = outSheet; partId = 5; }
    return d;
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    outLen = 13.5; inDip = 0; shakeZ = 0;
    if (t < 12) { outLen = 12.8 + (t / 12) * 2.5; inDip = (t / 12) * 1.8; }
    else if (t < 16) { outLen = 15.3; inDip = 1.8; }
    else {
      const p = (t - 16) / 20;
      outLen = 5.0 + p * 7.8;
      inDip = (1 - p) * 2.8;
      shakeZ = (t % 4 === 0 && t < 32) ? -0.7 : 0;
    }
    const ledLit = (t % 12) < 9;

    const OX = 42, OY = 40;
    buf.fill(0);
    oid.fill(0);
    out.fill(0);

    for (let sy = 6; sy < 74; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 6; sx < 74; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        let tt = 21.0, hit = false;
        for (let i = 0; i < 16; i++) {
          const f = printerSDF(X0 + tt, Y0 + tt, tt);
          if (f <= 0.14) { hit = true; break; }
          tt -= Math.max(0.65, f * 0.76);
          if (tt < -19.0) break;
        }
        if (!hit) continue;

        const px = X0 + tt, py = Y0 + tt, pz = tt;
        const f0 = printerSDF(px, py, pz);
        const pId = partId;
        const e = 0.35;
        const gx = printerSDF(px + e, py, pz) - f0;
        const gy = printerSDF(px, py + e, pz) - f0;
        const gz = printerSDF(px, py, pz + e) - f0;
        const nl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / nl, ny = gy / nl, nz = gz / nl;
        const l = Math.max(0, Math.min(1, (nx * -0.26 + ny * 0.54 + nz * 0.8 + 0.4) / 1.32));
        let col = BODY[3];

        if (pId === 1) {
          col = DARK[Math.min(3, Math.floor(l * 3.2))];
        } else if (pId === 2) {
          col = PAPER[pz > 18.5 - inDip ? 3 : Math.min(3, Math.floor(l * 3.6) + 1)];
        } else if (pId === 3) {
          const rz = pz - shakeZ;
          if (nz > 0.7 && py < -5.2 && py > -8.2 && Math.abs(px) < 11.8) col = DARK[0];
          else if (ny > 0.72 && Math.abs(px) < 12.2 && rz > -9.9 && rz < -3.1) col = DARK[0];
          else if (ny > 0.72 && px > 3.6 && px < 14.2 && rz > 0.2 && rz < 4.2) {
            col = DARK[1];
            if (px > 11.2 && px < 13.4 && rz > 1.1 && rz < 3.2) col = ledLit ? (pz > 2.1 ? LED_HI : LED_ON) : LED_OFF;
            else if (px > 7.8 && px < 10.0 && rz > 1.1 && rz < 3.2) col = BTN_B;
            else if (px > 4.4 && px < 6.6 && rz > 1.1 && rz < 3.2) col = BTN_Y;
          } else if (ny > 0.7 && Math.abs(rz - 4.2) < 0.7) col = BODY[1];
          else if (nx > 0.72 && rz > -7.2 && rz < -0.8 && Math.abs(py + 1.8) < 5.4 && Math.abs(((py + 7.2) % 2.8) - 1.4) < 0.5) col = BODY[0];
          else col = BODY[Math.min(5, Math.floor(l * 5.2))];
        } else if (pId === 4) {
          col = BODY[1];
        } else {
          col = PAPER[py < 10.2 ? 0 : Math.min(3, Math.floor(l * 3.4) + 1)];
          if (nz > 0.5) {
            const dy = py - 8.2;
            if (dy > 2.2 && dy < 4.5 && px > -7.0 && px < 7.0) col = px < -1.8 ? INK[1] : INK[0];
            else if (dy > 6.0 && dy < 7.2 && px > -7.0 && px < 5.8) col = INK[1];
            else if (dy > 8.4 && dy < 9.6 && px > -7.0 && px < 6.8) col = INK[2];
            else if (dy > 10.8 && dy < 12.0 && px > -7.0 && px < 4.0) col = INK[2];
            else if (dy > 13.0 && dy < 14.2 && px > -7.0 && px < 5.5) col = INK[1];
          }
        }
        const idx = sy * S + sx;
        buf[idx] = col;
        oid[idx] = pId;
      }
    }

    for (let y = 6; y < 74; y++) {
      for (let x = 6; x < 74; x++) {
        const i = y * S + x;
        if (!buf[i]) continue;
        let c = buf[i];
        const o = oid[i];
        if ((o === 3 && (oid[i - 1] === 5 || oid[i + 1] === 5 || oid[i - S] === 5 || oid[i + S] === 5 || oid[i - 1] === 2 || oid[i + 1] === 2 || oid[i - S] === 2 || oid[i + S] === 2)) || (o === 1 && (oid[i - 1] === 2 || oid[i + 1] === 2 || oid[i - S] === 2 || oid[i + S] === 2))) c = OUT;
        out[i] = c;
      }
    }
    for (let y = 5; y < 75; y++) {
      for (let x = 5; x < 75; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_print_preview_iso;
},
function(){
const ui_camera_photo_iso = (() => {
  const S = 80, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(S * S);
  const oid = new Uint8Array(S * S);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }

  const OUT = hx("#251728");
  const WHITE = hx("#ffffff");
  const GOLD = hx("#ffe875");
  const RED = hx("#ff5269");
  const NAVY = ["#191f3b", "#283159", "#3e4a7d", "#5c6ba3", "#8394cc"].map(hx);
  const GRIP = ["#14172b", "#222847", "#333c63"].map(hx);
  const SLV = ["#44506e", "#7180a3", "#a8b8d6", "#dce6f7", "#ffffff"].map(hx);
  const LENS = ["#091638", "#102c6e", "#1950b5", "#2882f0", "#5cc2ff", "#a8ebff", "#ffffff"].map(hx);
  const FLASH = ["#9eb0cf", "#d8e6ff", "#ffffff"].map(hx);

  let partId = 1, btnDz = 0, recoil = 0;

  function cameraSDF(x, y, z) {
    const pz = z - recoil;
    const bx = Math.max(Math.abs(x) - 18.0, 0);
    const by = Math.max(Math.abs(y + 1.5) - 6.8, 0);
    const bz = Math.max(Math.abs(pz + 3.0) - 11.8, 0);
    let d = Math.hypot(bx, by, bz) - 3.6;
    partId = 1;

    const hump = Math.max(Math.abs(x + 1.0) - 8.2, Math.abs(y + 1.5) - 6.5, pz - 15.6, 8.0 - pz);
    if (hump < d) { d = hump; partId = 2; }

    const shutter = Math.max(Math.hypot(x + 14.0, y + 1.0) - 4.2, pz - (14.5 - btnDz), 8.5 - pz);
    if (shutter < d) { d = shutter; partId = 3; }

    const lr = Math.hypot(x + 1.0, pz + 3.0);
    const barrel = Math.max(lr - 11.4, 4.0 - y, y - 13.8);
    if (barrel < d) { d = barrel; partId = 4; }
    if (lr < 8.4 && y > 12.2) {
      const recess = Math.max(lr - 8.2, 12.3 - y);
      if (recess > -0.1) d = Math.max(d, -recess);
    }

    const flash = Math.max(Math.abs(x - 13.2) - 4.1, Math.abs(pz - 3.8) - 2.6, Math.abs(y - 8.5) - 1.4);
    if (flash < d) { d = flash; partId = 5; }
    return d;
  }

  function flare(x, y, r) {
    x = Math.round(x); y = Math.round(y);
    if (r <= 0 || x < 3 || y < 3 || x > S - 4 || y > S - 4) return;
    out[y * S + x] = WHITE;
    for (let k = 1; k <= r; k++) {
      const c = k > r - 2 ? GOLD : WHITE;
      if (x - k > 1) out[y * S + (x - k)] = c;
      if (x + k < S - 2) out[y * S + (x + k)] = c;
      if (y - k > 1) out[(y - k) * S + x] = c;
      if (y + k < S - 2) out[(y + k) * S + x] = c;
    }
    if (r >= 4) {
      const d = Math.floor(r * 0.55);
      for (let k = 1; k <= d; k++) {
        if (x - k > 1 && y - k > 1) out[(y - k) * S + (x - k)] = WHITE;
        if (x + k < S - 2 && y - k > 1) out[(y - k) * S + (x + k)] = WHITE;
        if (x - k > 1 && y + k < S - 2) out[(y + k) * S + (x - k)] = WHITE;
        if (x + k < S - 2 && y + k < S - 2) out[(y + k) * S + (x + k)] = WHITE;
      }
    }
  }

  return function (frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    const snap = t >= 11 && t <= 14;
    btnDz = snap ? 2.2 : 0;
    recoil = (t === 13 || t === 14) ? -1.0 : 0;
    const flashPow = t >= 12 && t <= 19 ? [1.0, 1.0, 0.9, 0.7, 0.5, 0.3, 0.15, 0.05][t - 12] : 0;
    const blink = t === 13 || t === 14 ? (t === 13 ? 0.55 : 0.25) : 1.0;

    const OX = 42, OY = 41;
    buf.fill(0);
    oid.fill(0);
    out.fill(0);

    for (let sy = 9; sy < 71; sy++) {
      const ry = sy + 0.5 - OY;
      for (let sx = 9; sx < 71; sx++) {
        const rx = sx + 0.5 - OX;
        const X0 = ry + rx * 0.5;
        const Y0 = ry - rx * 0.5;
        let tt = 14.5 - Y0;
        const ylo = -12.5 - Y0;
        let hit = false;
        for (let i = 0; i < 15; i++) {
          const f = cameraSDF(X0 + tt, Y0 + tt, tt);
          if (f <= 0.14) { hit = true; break; }
          tt -= Math.max(0.65, f * 0.78);
          if (tt < ylo) break;
        }
        if (!hit) continue;

        const px = X0 + tt, py = Y0 + tt, pz = tt;
        const f0 = cameraSDF(px, py, pz);
        const pId = partId, rz = pz - recoil;
        const e = 0.35;
        const gx = cameraSDF(px + e, py, pz) - f0;
        const gy = cameraSDF(px, py + e, pz) - f0;
        const gz = cameraSDF(px, py, pz + e) - f0;
        const nl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / nl, ny = gy / nl, nz = gz / nl;
        const l = Math.max(0, Math.min(1, (nx * -0.26 + ny * 0.54 + nz * 0.8 + 0.36) / 1.32));
        let col = NAVY[1];

        if (pId === 1) {
          let ni = Math.min(4, Math.floor(l * 4.5));
          if (rz > 6.2 && ni < 4) ni++;
          else if (Math.abs(rz - 5.6) < 0.7 && ny > 0.5) ni = 0;
          if (ny > 0.7 && px < -13.2 && px > -19.5 && rz < 4.5 && rz > -12.0) col = ((Math.round(px) & 1) === 0) ? GRIP[2] : GRIP[0];
          else if (ny > 0.7 && Math.hypot(px - 11.8, rz - 8.6) < 1.3) col = snap ? WHITE : RED;
          else col = NAVY[ni];
        } else if (pId === 2) {
          col = NAVY[Math.min(4, Math.floor(l * 4.6) + (nz > 0.6 ? 1 : 0))];
        } else if (pId === 3) {
          col = SLV[Math.min(4, Math.floor(l * 4.8))];
        } else if (pId === 4) {
          const lx = px + 1.0, lz = rz + 3.0, lr = Math.hypot(lx, lz);
          if (ny < 0.6) col = (py > 9.5 && py < 11.6) ? (((Math.round((lx + lz) * 0.8) & 1) === 0) ? GRIP[2] : GRIP[0]) : SLV[Math.min(4, Math.floor(l * 4.6))];
          else if (lr > 9.6) col = SLV[Math.min(4, Math.floor(l * 4.8))];
          else if (lr > 8.4) col = lx - lz < 0 ? GRIP[2] : GRIP[0];
          else if (lr > 7.4) col = lx - lz < -1.5 ? SLV[4] : SLV[1];
          else if (blink < 1.0 && lr > 7.4 * blink) col = LENS[0];
          else if (lr < 2.8) col = flashPow > 0.65 ? LENS[2] : LENS[0];
          else {
            let li = Math.max(1, Math.min(4, Math.floor(((-lx * 0.45 - lz * 0.45) / 14.0 + 0.5) * 4.2)));
            if (lx < -0.5 && lz > 0.5 && lr > 3.2 && lr < 6.8) li = 5;
            if (lx > 1.2 && lz < -1.2 && lr > 3.6 && lr < 6.5) li = 4;
            if (Math.hypot(lx + 2.8, lz - 2.9) < 1.65) li = 6;
            else if (Math.hypot(lx - 2.8, lz + 3.0) < 1.0) li = 5;
            col = LENS[li];
          }
        } else {
          if (Math.abs(px - 13.2) > 3.1 || Math.abs(rz - 3.8) > 1.7) col = SLV[flashPow > 0.3 ? 4 : 1];
          else if (flashPow > 0.25) col = WHITE;
          else col = ((Math.round(px) + Math.round(rz)) & 3) === 0 ? FLASH[2] : FLASH[1];
        }
        const idx = sy * S + sx;
        buf[idx] = col;
        oid[idx] = pId;
      }
    }

    for (let y = 9; y < 71; y++) {
      for (let x = 9; x < 71; x++) {
        const i = y * S + x;
        if (!buf[i]) continue;
        let c = buf[i];
        if (oid[i] === 1 && (oid[i - 1] >= 2 || oid[i + 1] >= 2 || oid[i - S] >= 2 || oid[i + S] >= 2)) c = OUT;
        out[i] = c;
      }
    }
    for (let y = 8; y < 72; y++) {
      for (let x = 8; x < 72; x++) {
        const i = y * S + x;
        if (!buf[i] && (buf[i - 1] || buf[i + 1] || buf[i - S] || buf[i + S])) out[i] = OUT;
      }
    }

    if (flashPow > 0) flare(47, 43 + recoil, Math.min(10, Math.round(flashPow * 10)));
    if (t >= 22 && t <= 29) flare(28, 46 + recoil, [0, 1, 2, 3, 2, 1, 0, 0][t - 22]);

    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ui_camera_photo_iso;
}
]);
