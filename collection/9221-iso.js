window.pixelBatch("9221-iso",[
function(){
const fx_sweat_drop_iso = (() => {
  const N = 80, P = 36;
  const OX = 41, OY = 45;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: hx("#1b1836"), D0: hx("#1e3f82"), D1: hx("#2660bd"),
    M0: hx("#358ae8"), M1: hx("#56b8ff"), C0: hx("#8cdbff"),
    C1: hx("#c6f2ff"), W: hx("#ffffff"), R0: hx("#2a6cc4"), R1: hx("#6ec8ff")
  };
  const LL = Math.hypot(-0.35, 0.45, 0.82);
  const LX = -0.35 / LL, LY = 0.45 / LL, LZ = 0.82 / LL;
  const INV3 = 1 / Math.sqrt(3);
  const AL = Math.hypot(-0.46, -0.32, 0.83);
  const UX = -0.46 / AL, UY = -0.32 / AL, UZ = 0.83 / AL;

  function iso(x, y, z) {
    return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z];
  }
  function putRaw(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3 && c) buf[y * N + x] = c;
  }

  // Fast 3D teardrop volume: analytic belly sphere + tapered cone march only inside tight bbox
  function drawDrop3D(cx, cy, cz, r, tailLen, stretch, id, glintPhase) {
    const tl = tailLen * (1 + stretch * 0.16);
    const tx = cx + UX * tl, ty = cy + UY * tl, tz = cz + UZ * tl;
    const [sx1, sy1] = iso(cx, cy, cz);
    const [sx2, sy2] = iso(tx, ty, tz);
    const x0 = Math.max(4, Math.floor(Math.min(sx1, sx2) - r * 1.35 - 1));
    const x1 = Math.min(N - 5, Math.ceil(Math.max(sx1, sx2) + r * 1.35 + 1));
    const y0 = Math.max(4, Math.floor(Math.min(sy1, sy2) - r * 1.3 - 1));
    const y1 = Math.min(N - 5, Math.ceil(Math.max(sy1, sy2) + r * 1.3 + 1));

    const sdf = (px3, py3, pz3) => {
      const dx = px3 - cx, dy = py3 - cy, dz = pz3 - cz;
      const h = dx * UX + dy * UY + dz * UZ;
      const qx = dx - h * UX, qy = dy - h * UY, qz = dz - h * UZ;
      const rho2 = qx * qx + qy * qy + qz * qz;
      if (h <= 0) return Math.sqrt(rho2 + h * h) - r;
      if (h >= tl) return Math.sqrt(rho2 + (h - tl) * (h - tl)) - 0.15;
      const u = h / tl;
      const prof = r * Math.pow(1 - u, 0.72) * (1 + 0.13 * Math.sin(u * Math.PI) * (1 - u));
      return Math.sqrt(rho2) - prof;
    };

    const startOff = Math.max(r, tl * 0.55) + 2;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const proj = ((cx - X0) + (cy - Y0) + cz) * INV3;
        let t = proj + startOff;
        const tMin = proj - r - 2;
        let hitT = -1e9;
        for (let step = 0; step < 18 && t >= tMin; step++) {
          const d = sdf(X0 + t * INV3, Y0 + t * INV3, t * INV3);
          if (d < 0.12) {
            let lo = t, hi = t + 1.1;
            for (let b = 0; b < 3; b++) {
              const m = (lo + hi) * 0.5;
              if (sdf(X0 + m * INV3, Y0 + m * INV3, m * INV3) < 0) lo = m;
              else hi = m;
            }
            hitT = (lo + hi) * 0.5;
            break;
          }
          t -= Math.max(0.85, d * 1.05);
        }
        if (hitT < -1e8) continue;
        const px3 = X0 + hitT * INV3, py3 = Y0 + hitT * INV3, pz3 = hitT * INV3;
        const dv = px3 + py3 + pz3;
        const idx = y * N + x;
        if (dv <= dep[idx]) continue;

        const e = 0.3;
        const gx = sdf(px3 + e, py3, pz3) - sdf(px3 - e, py3, pz3);
        const gy = sdf(px3, py3 + e, pz3) - sdf(px3, py3 - e, pz3);
        const gz = sdf(px3, py3, pz3 + e) - sdf(px3, py3, pz3 - e);
        const gl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / gl, ny = gy / gl, nz = gz / gl;
        const ndl = nx * LX + ny * LY + nz * LZ;
        const viewDot = (nx + ny + nz) * INV3;
        const localZ = (pz3 - cz) / r;

        let c;
        if (ndl > 0.88 && r >= 5) c = C.W;
        else if (ndl > 0.68) c = C.C1;
        else if (ndl > 0.42) c = C.C0;
        else if (ndl > 0.14) c = C.M1;
        else if (ndl > -0.18) c = C.M0;
        else c = C.D1;

        if (localZ < -0.25 && viewDot > 0.35 && ndl < 0.25 && ndl > -0.45) {
          c = (glintPhase > 0.5 && localZ < -0.5) ? C.C1 : C.M1;
        }
        if (viewDot < 0.34 && ndl < 0.5) c = ndl < 0.05 ? C.D0 : C.D1;
        const hx3 = (nx * -0.45 + ny * 0.45 + nz * 0.77);
        if (hx3 > 0.915 && r >= 4.5) c = C.W;
        else if (hx3 > 0.95 && r >= 3.2) c = C.W;

        dep[idx] = dv; oid[idx] = id; col[idx] = c; lin[idx] = C.D0;
      }
    }
  }

  function drawIsoRipple(cx, cy, cz, rx, ry, colA, colB, phase) {
    const steps = Math.max(22, Math.round(rx * 4.5));
    for (let i = 0; i < steps; i++) {
      if ((i + Math.floor(phase * 6)) % 7 === 0) continue;
      const a = (i / steps) * Math.PI * 2;
      const [sx, sy, dv] = iso(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cz);
      const xi = Math.round(sx), yi = Math.round(sy);
      if (xi < 3 || yi < 3 || xi > N - 4 || yi > N - 4) continue;
      const idx = yi * N + xi;
      if (dv > dep[idx]) { dep[idx] = dv; oid[idx] = 20; col[idx] = Math.sin(a) > 0.2 ? colB : colA; lin[idx] = C.D0; }
    }
  }

  function drawTrail(p0, p1, c1, c2, id) {
    for (let i = 0; i <= 12; i++) {
      const k = i / 12;
      const [sx, sy, dv] = iso(p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k, p0[2] + (p1[2] - p0[2]) * k);
      const xi = Math.round(sx), yi = Math.round(sy);
      if (xi < 4 || yi < 4 || xi > N - 5 || yi > N - 5) continue;
      const idx = yi * N + xi;
      if (dv > dep[idx]) { dep[idx] = dv; oid[idx] = id; col[idx] = k > 0.45 ? c2 : c1; lin[idx] = C.D1; }
    }
  }

  function drawSphereBead(cx, cy, cz, r, id) {
    const [scx, scy] = iso(cx, cy, cz);
    const rp = Math.ceil(r * 1.45 + 1);
    for (let y = Math.max(4, Math.floor(scy - rp)); y <= Math.min(N - 5, Math.ceil(scy + rp)); y++) {
      for (let x = Math.max(4, Math.floor(scx - rp)); x <= Math.min(N - 5, Math.ceil(scx + rp)); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ox = X0 - cx, oy = Y0 - cy, oz = -cz;
        const B = (ox + oy + oz) * INV3, D = B * B - (ox * ox + oy * oy + oz * oz - r * r);
        if (D < 0) continue;
        const t = -B + Math.sqrt(D);
        const px3 = X0 + t * INV3, py3 = Y0 + t * INV3, pz3 = t * INV3;
        const dv = px3 + py3 + pz3;
        const idx = y * N + x;
        if (dv <= dep[idx]) continue;
        const ndl = ((px3 - cx) * LX + (py3 - cy) * LY + (pz3 - cz) * LZ) / r;
        dep[idx] = dv; oid[idx] = id;
        col[idx] = ndl > 0.72 ? C.W : ndl > 0.35 ? C.C1 : ndl > 0 ? C.M1 : C.D1; lin[idx] = C.D0;
      }
    }
  }

  function drawSpark(x, y, z, r, coreCol, haloCol) {
    if (r < 1) return;
    const [sx0, sy0] = iso(x, y, z);
    const sx = Math.round(sx0), sy = Math.round(sy0);
    for (let k = -r; k <= r; k++) {
      putRaw(sx + k, sy, k === 0 ? coreCol : haloCol);
      putRaw(sx, sy + k, k === 0 ? coreCol : haloCol);
    }
  }

  function render(f) {
    col.fill(0); buf.fill(0); dep.fill(-1e9); oid.fill(0);
    const p = f / P;
    const waveA = Math.sin(p * Math.PI * 2);
    const waveB = Math.sin((p + 0.34) * Math.PI * 2);
    const waveC = Math.sin((p + 0.67) * Math.PI * 2);

    const rPhase1 = (f % 18) / 18;
    const rPhase2 = ((f + 9) % 18) / 18;
    drawIsoRipple(7, 8, -11, 7 + rPhase1 * 9.5, 7 + rPhase1 * 9.5, C.R0, rPhase1 < 0.45 ? C.C1 : C.R1, rPhase1);
    if (rPhase2 < 0.85) drawIsoRipple(7, 8, -11, 4 + rPhase2 * 7.5, 4 + rPhase2 * 7.5, C.R0, C.M1, rPhase2);

    const s1 = (p * 2) % 1, s2 = (p * 2 + 0.5) % 1;
    drawTrail([-13 + s1 * 3, -6 + s1 * 2, 22 - s1 * 5], [-8 + s1 * 3, -2 + s1 * 2, 15 - s1 * 5], C.M1, C.C1, 31);
    drawTrail([-2 + s2 * 2, -12 + s2 * 2, 22 - s2 * 4], [2 + s2 * 2, -8 + s2 * 2, 16 - s2 * 4], C.M0, C.C0, 32);

    drawDrop3D(-11 + waveC * 1.8, -5 + waveC * 1.2, 17 - waveC * 2.5, 3.6, 7.6, 0.25 + 0.2 * Math.cos((p + 0.67) * Math.PI * 2), 3, (waveC + 1) * 0.5);
    drawDrop3D(-12 + waveB * 1.9, 5 + waveB * 1.3, 2 - waveB * 2.8, 5.6, 11.0, 0.3 + 0.25 * Math.cos((p + 0.34) * Math.PI * 2), 2, (waveB + 1) * 0.5);
    drawDrop3D(5 + waveA * 2.1, 3 + waveA * 1.4, 3 - waveA * 3.4, 9.5, 18.2, 0.25 + 0.38 * Math.max(0, Math.cos(p * Math.PI * 2)), 1, (waveA + 1) * 0.5);

    const b1 = (f % 18) / 18, b2 = ((f + 9) % 18) / 18;
    drawSphereBead(14 + b1 * 5, 10 + b1 * 2.5, -10 + Math.sin(b1 * Math.PI) * 7.5, 1.9, 11);
    drawSphereBead(1 - b2 * 4, 15 + b2 * 3, -10 + Math.sin(b2 * Math.PI) * 6, 1.5, 12);

    const near = [-1, 1, -N, N];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.5) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = C.K;
      }
    }

    drawSpark(14, -7, 18, Math.round(1 + Math.max(0, Math.sin(p * Math.PI * 2 - 0.5)) * 2.4), C.W, C.C1);
    drawSpark(-14, 13, -5, Math.round(1 + Math.max(0, Math.sin((p + 0.45) * Math.PI * 2)) * 2.0), C.W, C.C0);

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return fx_sweat_drop_iso;
},
function(){
const fx_question_pop_iso = (() => {
  const N = 80, P = 48;
  const OX = 41, OY = 41;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: hx("#251728"), W: hx("#ffffff"), WH: hx("#eef2ff"),
    WS: hx("#cad5f2"), WD: hx("#99a8d2"), WN: hx("#7381ad"),
    B0: hx("#172d6e"), B1: hx("#1f49a8"), B2: hx("#2e78e6"),
    B3: hx("#58b0ff"), B4: hx("#a8e4ff"),
    Y0: hx("#c96c10"), Y1: hx("#ffd23f"), Y2: hx("#fff5ad")
  };
  const LL = Math.hypot(-0.32, 0.55, 0.77);
  const LX = -0.32 / LL, LY = 0.55 / LL, LZ = 0.77 / LL;
  const INV3 = 1 / Math.sqrt(3);

  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }
  function putRaw(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3 && c) buf[y * N + x] = c;
  }

  // Exact analytic ellipsoid bubble pillow + rounded 3D cone tail (blazing fast < 0.3ms!)
  function drawEllipsoid(cx, cy, cz, rx, ry, rz, id, isTail) {
    const [scx, scy] = iso(cx, cy, cz);
    const padX = Math.ceil(Math.max(rx, ry) * 1.45 + 2);
    const padY = Math.ceil(Math.max(rx, ry) * 0.75 + rz + 2);
    const x0 = Math.max(3, Math.floor(scx - padX)), x1 = Math.min(N - 4, Math.ceil(scx + padX));
    const y0 = Math.max(3, Math.floor(scy - padY)), y1 = Math.min(N - 4, Math.ceil(scy + padY));
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const lx = (X0 - cx) * ex, ly = (Y0 - cy) * ey, lz = -cz * ez;
        const B = lx * ex + ly * ey + lz * ez;
        const D = B * B - A * (lx * lx + ly * ly + lz * lz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const x3 = X0 + s, y3 = Y0 + s, z3 = s;
        const dv = x3 + y3 + z3;
        const idx = y * N + x;
        if (dv <= dep[idx]) continue;
        const gx = (lx + s * ex) * ex, gy = (ly + s * ey) * ey, gz = (lz + s * ez) * ez;
        const gl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / gl, ny = gy / gl, nz = gz / gl;
        const ndl = nx * LX + ny * LY + nz * LZ;
        let c;
        if (ndl > 0.72) c = C.W;
        else if (ndl > 0.44) c = C.WH;
        else if (ndl > 0.14) c = C.WS;
        else if (ndl > -0.18) c = C.WD;
        else c = C.WN;
        if (!isTail && ny > 0.65 && Math.hypot((x3 - cx) / rx, (z3 - cz) / rz) < 0.85) {
          c = (z3 - cz > -5) ? C.W : C.WH;
        }
        dep[idx] = dv; oid[idx] = id; col[idx] = c; lin[idx] = C.WN;
      }
    }
  }

  function drawTail3D(hop) {
    // Bold cute speech-bubble tail pointing down-left under main pillow
    const pts = [
      [-9.5, -1, -7.5 + hop, 5.2],
      [-12.5, -0.5, -12.0 + hop, 3.8],
      [-15.5, 0.2, -16.5 + hop, 2.5],
      [-18.2, 0.8, -20.5 + hop, 1.4]
    ];
    for (const [cx, cy, cz, r] of pts) {
      drawEllipsoid(cx, cy, cz, r, r * 0.72, r * 1.1, 1, true);
    }
  }

  // Exact analytic capsule/sphere chain for chunky floating 3D blue question mark!
  const Q_PTS = [
    [-5.8, 6.2], [-4.2, 9.8], [0.2, 11.4], [5.0, 10.2], [7.2, 6.8],
    [6.6, 2.8], [3.2, -0.2], [0.2, -2.5], [0.0, -5.6]
  ];

  function drawBlueBall(cx, cy, cz, r, id) {
    const [scx, scy] = iso(cx, cy, cz);
    const rp = Math.ceil(r * 1.45 + 1);
    for (let y = Math.max(4, Math.floor(scy - rp)); y <= Math.min(N - 5, Math.ceil(scy + rp)); y++) {
      for (let x = Math.max(4, Math.floor(scx - rp)); x <= Math.min(N - 5, Math.ceil(scx + rp)); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const ox = X0 - cx, oy = Y0 - cy, oz = -cz;
        const B = (ox + oy + oz) * INV3, D = B * B - (ox * ox + oy * oy + oz * oz - r * r);
        if (D < 0) continue;
        const t = -B + Math.sqrt(D);
        const px3 = X0 + t * INV3, py3 = Y0 + t * INV3, pz3 = t * INV3;
        const dv = px3 + py3 + pz3 + 4.0;
        const idx = y * N + x;
        if (dv <= dep[idx]) continue;
        const nx = (px3 - cx) / r, ny = (py3 - cy) / r, nz = (pz3 - cz) / r;
        const ndl = nx * LX + ny * LY + nz * LZ;
        let c;
        if (ndl > 0.88) c = C.W;
        else if (ndl > 0.68) c = C.B4;
        else if (ndl > 0.40) c = C.B3;
        else if (ndl > 0.10) c = C.B2;
        else if (ndl > -0.22) c = C.B1;
        else c = C.B0;
        dep[idx] = dv; oid[idx] = id; col[idx] = c; lin[idx] = C.B0;
      }
    }
  }

  function drawQuestion3D(hop, tilt, qBounce, dotBounce) {
    const ct = Math.cos(tilt), st = Math.sin(tilt);
    const ox = 1.6, cy = 8.4, cz = 4.6 + hop + qBounce;
    const pts = Q_PTS.map(([qx, qz]) => [ox + qx * ct - qz * st, cy, cz + qx * st + qz * ct]);
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const d = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const stps = Math.max(1, Math.ceil(d / 1.4));
      for (let k = 0; k <= stps; k++) {
        const u = k / stps;
        drawBlueBall(a[0] + (b[0] - a[0]) * u, cy, a[2] + (b[2] - a[2]) * u, 3.05, 2);
      }
    }
    const dotX = ox - (-11.6) * st;
    const dotZ = cz + (-11.6) * ct + dotBounce;
    drawBlueBall(dotX, cy, dotZ, 3.2, 2);
  }

  function drawShadow(hop) {
    const r = 13.5 - hop * 0.5;
    for (let y = 55; y <= 74; y++) {
      for (let x = 18; x <= 60; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const s = -25, x3 = X0 + s, y3 = Y0 + s;
        const d = Math.hypot((x3 + 3) / r, (y3 - 2) / (r * 0.9));
        if (d > 1) continue;
        const idx = y * N + x;
        if (dep[idx] > -1e8) continue;
        dep[idx] = x3 + y3 - 25; oid[idx] = 99;
        col[idx] = d < 0.52 ? C.WD : C.WS; lin[idx] = C.WS;
      }
    }
  }

  function drawTick(p0, p1, cOut, cIn, id) {
    for (let i = 0; i <= 10; i++) {
      const k = i / 10;
      const [sx0, sy0, dv] = iso(p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k, p0[2] + (p1[2] - p0[2]) * k);
      const sx = Math.round(sx0), sy = Math.round(sy0);
      for (const [ox, oy] of [[0, 0], [1, 0], [0, 1]]) {
        const px1 = sx + ox, py1 = sy + oy;
        if (px1 < 3 || py1 < 3 || px1 > N - 4 || py1 > N - 4) continue;
        const idx = py1 * N + px1;
        if (dv > dep[idx]) { dep[idx] = dv; oid[idx] = id; col[idx] = (ox === 0 && oy === 0) ? cIn : cOut; lin[idx] = C.Y0; }
      }
    }
  }

  function drawStar(x, y, z, r, c) {
    if (r < 1) return;
    const [sx0, sy0] = iso(x, y, z);
    const sx = Math.round(sx0), sy = Math.round(sy0);
    for (let k = -r; k <= r; k++) {
      putRaw(sx + k, sy, k === 0 ? C.W : c);
      putRaw(sx, sy + k, k === 0 ? C.W : c);
    }
  }

  function render(f) {
    col.fill(0); buf.fill(0); dep.fill(-1e9); oid.fill(0);
    const t = f / P;
    const hop = Math.sin(t * Math.PI * 2) * 2.1;
    const squash = Math.sin(t * Math.PI * 4);
    const tilt = Math.sin(t * Math.PI * 2 + 0.5) * 0.14;
    const qBounce = Math.sin(t * Math.PI * 4 - 0.8) * 1.4;
    const dotBounce = Math.sin(t * Math.PI * 4 - 2.0) * 1.3;

    drawShadow(hop);
    drawTail3D(hop);
    drawEllipsoid(0, -1, 4.5 + hop, 21.5 + squash * 1.0, 8.6, 17.6 - squash * 0.9, 1, false);
    drawQuestion3D(hop, tilt, qBounce, dotBounce);

    const ext = (0.5 + 0.5 * Math.sin(t * Math.PI * 4)) * 2.6;
    drawTick([21 + ext * 0.7, 0, 17 + ext * 0.6], [25 + ext, 0, 21 + ext * 0.8], C.Y0, C.Y1, 11);
    drawTick([24 + ext * 0.7, 2, 9 + ext * 0.2], [29 + ext, 2, 10 + ext * 0.2], C.Y0, C.Y2, 12);

    const near = [-1, 1, -N, N];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        if (oid[i] !== 99) {
          for (let k = 0; k < 4; k++) {
            const j = i + near[k];
            if (col[j] && oid[j] !== oid[i] && oid[j] !== 99 && dep[j] > dep[i] + 2.5) { c = lin[j]; break; }
          }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        const nL = oid[i - 1], nR = oid[i + 1], nU = oid[i - N], nD = oid[i + N];
        if ((nL && nL !== 99) || (nR && nR !== 99) || (nU && nU !== 99) || (nD && nD !== 99)) buf[i] = C.K;
      }
    }
    drawStar(-20, 5, 20, Math.round(1 + Math.max(0, Math.sin(t * Math.PI * 2)) * 2.4), C.Y1);
    drawStar(20, 8, -10, Math.round(1 + Math.max(0, Math.sin((t + 0.5) * Math.PI * 2)) * 2.2), C.B4);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return fx_question_pop_iso;
},
function(){
const fx_exclam_pop_iso = (() => {
  const N = 80, P = 36;
  const OX = 41, OY = 41;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: hx("#251728"),
    Y0: hx("#a8420c"),
    Y1: hx("#e68214"),
    Y2: hx("#ffca28"),
    Y3: hx("#fff06e"),
    YW: hx("#fffce0"),
    R0: hx("#5c0b1e"),
    R1: hx("#a3142c"),
    R2: hx("#e32438"),
    R3: hx("#ff5c66"),
    R4: hx("#ffb8bc"),
    W: hx("#ffffff")
  };
  const LL = Math.hypot(-0.30, 0.52, 0.80);
  const LX = -0.30 / LL, LY = 0.52 / LL, LZ = 0.80 / LL;
  const INV3 = 1 / Math.sqrt(3);

  function iso(x, y, z) {
    return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z];
  }

  // Exact triangle rasterizer in 3D isometric space with depth & flat-normal shading
  function tri3D(a, b, c, ramp, id, forceCol) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    let nx = e1y * e2z - e1z * e2y;
    let ny = e1z * e2x - e1x * e2z;
    let nz = e1x * e2y - e1y * e2x;
    const nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;
    // Ensure normal faces camera (1,1,1)
    if (nx + ny + nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const ndl = nx * LX + ny * LY + nz * LZ;
    let cc = forceCol;
    if (!cc) {
      if (ndl > 0.78) cc = ramp[4] || ramp[3];
      else if (ndl > 0.45) cc = ramp[3];
      else if (ndl > 0.14) cc = ramp[2];
      else if (ndl > -0.22) cc = ramp[1];
      else cc = ramp[0];
    }

    const sa = iso(a[0], a[1], a[2]);
    const sb = iso(b[0], b[1], b[2]);
    const sc = iso(c[0], c[1], c[2]);
    const minX = Math.max(2, Math.floor(Math.min(sa[0], sb[0], sc[0])));
    const maxX = Math.min(N - 3, Math.ceil(Math.max(sa[0], sb[0], sc[0])));
    const minY = Math.max(2, Math.floor(Math.min(sa[1], sb[1], sc[1])));
    const maxY = Math.min(N - 3, Math.ceil(Math.max(sa[1], sb[1], sc[1])));
    const denom = (sb[1] - sc[1]) * (sa[0] - sc[0]) + (sc[0] - sb[0]) * (sa[1] - sc[1]);
    if (Math.abs(denom) < 0.001) return;

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const l1 = ((sb[1] - sc[1]) * (x - sc[0]) + (sc[0] - sb[0]) * (y - sc[1])) / denom;
        const l2 = ((sc[1] - sa[1]) * (x - sc[0]) + (sa[0] - sc[0]) * (y - sc[1])) / denom;
        const l3 = 1 - l1 - l2;
        if (l1 < -0.001 || l2 < -0.001 || l3 < -0.001) continue;
        const dv = l1 * sa[2] + l2 * sb[2] + l3 * sc[2];
        const idx = y * N + x;
        if (dv <= dep[idx]) continue;
        dep[idx] = dv;
        oid[idx] = id;
        col[idx] = cc;
        lin[idx] = ramp[0];
      }
    }
  }

  // Faceted 3D extruded starburst spike pyramid radiating around left-front (+y) plane
  function drawStarBurst3D(rot, pulse) {
    const spikes = 10;
    const centerFront = [0, 3.0, 0];
    const centerBack = [0, -7.5, 0];
    const Y_RAMP = [C.Y0, C.Y1, C.Y2, C.Y3, C.YW];

    const ringOuter = [];
    const ringBack = [];
    const ringInner = [];
    for (let i = 0; i < spikes * 2; i++) {
      const tip = i % 2 === 0;
      const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI * 0.5 + rot;
      const j = tip ? ((i % 4 === 0 ? 1.0 : 0.85) + 0.06 * Math.sin(pulse * Math.PI * 2 + i * 1.5)) : 1.0;
      const r = tip ? 29.0 * j : 15.2 + 1.0 * Math.sin(pulse * Math.PI * 2);
      const ri = tip ? 19.5 * j : 11.2 + 0.6 * Math.sin(pulse * Math.PI * 2);
      const px = Math.cos(a) * r;
      const pz = Math.sin(a) * r;
      ringOuter.push([px, tip ? -0.5 : 1.5, pz]);
      ringBack.push([px * 0.94, -5.8, pz * 0.94]);
      ringInner.push([Math.cos(a) * ri, 4.0, Math.sin(a) * ri]);
    }

    const n = spikes * 2;
    for (let i = 0; i < n; i++) {
      const nxt = (i + 1) % n;
      // Front outer beveled gold facets
      tri3D(centerFront, ringOuter[i], ringOuter[nxt], Y_RAMP, 1);
      // Thick extruded 3D side edges
      tri3D(ringOuter[i], ringBack[i], ringBack[nxt], Y_RAMP, 1);
      tri3D(ringOuter[i], ringBack[nxt], ringOuter[nxt], Y_RAMP, 1);
      // Back pyramid rim
      tri3D(centerBack, ringBack[nxt], ringBack[i], Y_RAMP, 1, C.Y0);
    }
    // Bright raised lemon-white inner burst core
    const innerApex = [0, 6.2, 0];
    const I_RAMP = [C.Y1, C.Y2, C.Y3, C.YW, C.W];
    for (let i = 0; i < n; i++) {
      const nxt = (i + 1) % n;
      tri3D(innerApex, ringInner[i], ringInner[nxt], I_RAMP, 2, i % 4 < 2 ? C.YW : C.Y3);
    }
  }

  function sdCap(px3, py3, pz3, ax, ay, az, bx, by, bz, r) {
    const pax = px3 - ax, pay = py3 - ay, paz = pz3 - az;
    const bax = bx - ax, bay = by - ay, baz = bz - az;
    const h = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz || 1)));
    return Math.hypot(pax - bax * h, pay - bay * h, paz - baz * h) - r;
  }

  // Huge chunky glossy 3D crimson exclamation mark bursting out toward viewer (+y)
  function drawExclam3D(jump, sway) {
    const cs = Math.cos(sway), sn = Math.sin(sway);
    const cy = 12.0; // floats dynamically in front of starburst core
    const toLocal = (x, z) => [x * cs + (z - jump) * sn, -(x * sn) + (z - jump) * cs];

    const sdf = (x, y, z) => {
      const [lx, lz] = toLocal(x, z);
      const sy = (y - cy) * 0.78;
      let bar = 1e9;
      if (lz >= -4.5 && lz <= 18.0) {
        const u = Math.max(0, Math.min(1, (lz + 2.5) / 17.5));
        const r = 2.8 + u * 2.5;
        const cz = Math.max(-2.5, Math.min(15.0, lz));
        bar = Math.hypot(lx, sy, lz - cz) - r;
      } else {
        bar = Math.min(
          Math.hypot(lx, sy, lz - 15.0) - 5.3,
          Math.hypot(lx, sy, lz + 2.5) - 2.8
        );
      }
      const dot = Math.hypot(lx, sy, lz + (12.8 + jump * 0.35)) - 4.5;
      return Math.min(bar, dot);
    };

    for (let y = 14; y < N - 14; y++) {
      for (let x = 22; x < N - 22; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let t = 44;
        let hitT = -1e9;
        for (let s = 0; s < 22 && t >= -10; s++) {
          const d = sdf(X0 + t * INV3, Y0 + t * INV3, t * INV3);
          if (d < 0.12) {
            let lo = t, hi = t + 1.1;
            for (let b = 0; b < 3; b++) {
              const m = (lo + hi) * 0.5;
              if (sdf(X0 + m * INV3, Y0 + m * INV3, m * INV3) < 0) lo = m;
              else hi = m;
            }
            hitT = (lo + hi) * 0.5;
            break;
          }
          t -= Math.max(0.95, d * 1.1);
        }
        if (hitT < -1e8) continue;
        const x3 = X0 + hitT * INV3, y3 = Y0 + hitT * INV3, z3 = hitT * INV3;
        const dv = x3 + y3 + z3 + 4;
        const idx = y * N + x;
        if (dv <= dep[idx]) continue;

        const e = 0.25;
        const gx = sdf(x3 + e, y3, z3) - sdf(x3 - e, y3, z3);
        const gy = sdf(x3, y3 + e, z3) - sdf(x3, y3 - e, z3);
        const gz = sdf(x3, y3, z3 + e) - sdf(x3, y3, z3 - e);
        const gl = Math.hypot(gx, gy, gz) || 1;
        const nx = gx / gl, ny = gy / gl, nz = gz / gl;
        const ndl = nx * LX + ny * LY + nz * LZ;

        let c;
        if (ndl > 0.91) c = C.W;
        else if (ndl > 0.72) c = C.R4;
        else if (ndl > 0.44) c = C.R3;
        else if (ndl > 0.14) c = C.R2;
        else if (ndl > -0.22) c = C.R1;
        else c = C.R0;

        dep[idx] = dv;
        oid[idx] = 3;
        col[idx] = c;
        lin[idx] = C.R0;
      }
    }
  }

  // Detached 3D energy shock sparks popping radially outward
  function drawShockShard(angDeg, r0, r1, yOff, id, bright) {
    const a = angDeg * Math.PI / 180;
    const ca = Math.cos(a), sa = Math.sin(a);
    const tip = [ca * r1, yOff, sa * r1];
    const baseA = [ca * r0 - sa * 1.4, yOff + 1.2, sa * r0 + ca * 1.4];
    const baseB = [ca * r0 + sa * 1.4, yOff - 1.2, sa * r0 - ca * 1.4];
    const S_RAMP = [C.Y0, C.Y1, C.Y2, C.Y3, C.YW];
    tri3D(tip, baseA, baseB, S_RAMP, id, bright ? C.YW : C.Y2);
  }

  function render(f) {
    col.fill(0); buf.fill(0); dep.fill(-1e9); oid.fill(0);
    const p = f / P;
    const rot = Math.sin(p * Math.PI * 2) * 0.08;
    const shock = 0.5 + 0.5 * Math.sin(p * Math.PI * 4);
    const jump = Math.abs(Math.sin(p * Math.PI * 2)) * 3.8 - 1.2;
    const sway = Math.sin(p * Math.PI * 2) * 0.08;

    drawStarBurst3D(rot, p);
    drawExclam3D(jump, sway);

    const rBase = 24.5 + shock * 2.2;
    drawShockShard(-42, rBase, rBase + 5.2, 4, 11, shock > 0.55);
    drawShockShard(38, rBase, rBase + 5.0, 2, 12, shock > 0.45);
    drawShockShard(142, rBase, rBase + 4.8, 3, 13, shock > 0.5);
    drawShockShard(-138, rBase, rBase + 5.1, 4, 14, shock > 0.6);

    const near = [-1, 1, -N, N];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.0) {
            c = lin[j];
            break;
          }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = C.K;
      }
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return fx_exclam_pop_iso;
},
function(){
const fx_music_notes_flow_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 45;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = { K: hx("#251728"), W: hx("#ffffff"), S0: hx("#7b92c8"), S1: hx("#b8ccf4"), S2: hx("#e6f0ff"), SD: hx("#2d3e72") };
  const PINK = [hx("#7a1444"), hx("#c4286e"), hx("#f25596"), hx("#ff9cc4"), hx("#ffe0ee")];
  const BLUE = [hx("#14387a"), hx("#1f68c4"), hx("#3ba4f5"), hx("#90ddff"), hx("#e0f7ff")];
  const GOLD = [hx("#8c4a0c"), hx("#d68410"), hx("#ffbf26"), hx("#ffeb82"), hx("#fff9cf")];
  const LL = Math.hypot(-0.32, 0.50, 0.80);
  const LX = -0.32 / LL, LY = 0.50 / LL, LZ = 0.80 / LL;
  const INV3 = 1 / Math.sqrt(3);

  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }
  function putRaw(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3 && c) buf[y * N + x] = c;
  }

  // Exact analytic ellipsoid intersection (< 0.4ms total per frame!)
  function ell3D(cx, cy, cz, rx, ry, rz, ramp, id) {
    const [scx, scy] = iso(cx, cy, cz);
    const padX = Math.ceil(Math.max(rx, ry) * 1.45 + 1);
    const padY = Math.ceil(Math.max(rx, ry) * 0.72 + rz + 1);
    const ex = 1 / rx, ey = 1 / ry, ez = 1 / rz;
    const A = ex * ex + ey * ey + ez * ez;
    for (let y = Math.max(4, Math.floor(scy - padY)); y <= Math.min(N - 5, Math.ceil(scy + padY)); y++) {
      for (let x = Math.max(4, Math.floor(scx - padX)); x <= Math.min(N - 5, Math.ceil(scx + padX)); x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const lx = (X0 - cx) * ex, ly = (Y0 - cy) * ey, lz = -cz * ez;
        const B = lx * ex + ly * ey + lz * ez;
        const D = B * B - A * (lx * lx + ly * ly + lz * lz - 1);
        if (D < 0) continue;
        const s = (-B + Math.sqrt(D)) / A;
        const dv = X0 + Y0 + 3 * s;
        const idx = y * N + x;
        if (dv <= dep[idx]) continue;
        const gx = (lx + s * ex) * ex, gy = (ly + s * ey) * ey, gz = (lz + s * ez) * ez;
        const gl = Math.hypot(gx, gy, gz) || 1;
        const ndl = (gx * LX + gy * LY + gz * LZ) / gl;
        dep[idx] = dv; oid[idx] = id; lin[idx] = ramp[0];
        col[idx] = ndl > 0.88 ? C.W : ndl > 0.65 ? ramp[4] : ndl > 0.36 ? ramp[3] : ndl > 0.05 ? ramp[2] : ndl > -0.25 ? ramp[1] : ramp[0];
      }
    }
  }

  function chain3D(pts, r, ramp, id) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const len3 = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const steps = Math.max(1, Math.ceil(len3 / Math.max(0.9, r * 0.65)));
      for (let s = 0; s <= steps; s++) {
        const k = s / steps;
        ell3D(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, ramp, id);
      }
    }
  }

  function drawStaff(p) {
    for (let s = 0; s < 3; s++) {
      const zOff = -2 + s * 5.6;
      const yOff = -6 + s * 1.1;
      const c = s === 1 ? C.S2 : (s === 0 ? C.S1 : C.S0);
      for (let i = 0; i <= 56; i++) {
        const u = i / 56;
        if ((i + Math.floor(p * 24) + s * 3) % 14 === 0 && s !== 1) continue;
        const x = -19 + u * 38;
        const y = yOff + Math.sin(u * Math.PI * 2 - p * Math.PI * 2 + s * 0.2) * 4.2;
        const z = zOff + Math.sin(u * Math.PI * 2 - p * Math.PI * 2 + s * 0.35) * 5.0 + u * 4.0;
        const [sx0, sy0, dv] = iso(x, y, z);
        const sx = Math.round(sx0), sy = Math.round(sy0);
        if (sx < 4 || sy < 4 || sx > N - 5 || sy > N - 5) continue;
        const idx = sy * N + sx;
        if (dv > dep[idx]) { dep[idx] = dv; oid[idx] = 20 + s; col[idx] = c; lin[idx] = C.SD; }
        if (s === 1) {
          const i2 = (sy + 1) * N + sx;
          if (dv - 0.1 > dep[i2]) { dep[i2] = dv - 0.1; oid[i2] = 20 + s; col[i2] = C.S1; lin[i2] = C.SD; }
        }
      }
    }
  }

  function drawBeamed3D(cx, cy, cz, ramp, id) {
    const h1 = [cx - 4.8, cy + 2.2, cz - 1.2];
    const h2 = [cx + 4.4, cy - 2.0, cz + 1.6];
    chain3D([[h1[0] + 2.0, h1[1] - 0.4, h1[2] + 0.8], [h1[0] + 2.0, h1[1] - 0.4, h1[2] + 15.0]], 1.6, ramp, id);
    chain3D([[h2[0] + 2.0, h2[1] - 0.4, h2[2] + 0.8], [h2[0] + 2.0, h2[1] - 0.4, h2[2] + 15.0]], 1.6, ramp, id);
    chain3D([[h1[0] + 1.8, h1[1] - 0.4, h1[2] + 14.8], [h2[0] + 2.2, h2[1] - 0.4, h2[2] + 14.8]], 2.2, ramp, id);
    ell3D(h1[0], h1[1], h1[2], 4.2, 3.0, 3.3, ramp, id);
    ell3D(h2[0], h2[1], h2[2], 4.2, 3.0, 3.3, ramp, id);
  }

  function drawFlagNote3D(cx, cy, cz, ramp, id) {
    chain3D([[cx + 2.4, cy - 0.4, cz + 0.8], [cx + 2.4, cy - 0.4, cz + 16.0]], 1.7, ramp, id);
    const flag = [];
    for (let i = 0; i <= 5; i++) {
      const k = i / 5;
      flag.push([cx + 2.4 + Math.sin(k * Math.PI * 0.85) * 6.0, cy - 0.4 + k * 2.0, cz + 15.8 - k * 9.4]);
    }
    chain3D(flag, 1.7, ramp, id);
    ell3D(cx, cy, cz, 4.3, 3.1, 3.4, ramp, id);
  }

  function drawSpark(x, y, z, r, c) {
    if (r < 1) return;
    const [sx0, sy0] = iso(x, y, z);
    const sx = Math.round(sx0), sy = Math.round(sy0);
    for (let k = -r; k <= r; k++) { putRaw(sx + k, sy, k === 0 ? C.W : c); putRaw(sx, sy + k, k === 0 ? C.W : c); }
  }

  function render(f) {
    col.fill(0); buf.fill(0); dep.fill(-1e9); oid.fill(0);
    const p = f / P;
    drawStaff(p);
    drawBeamed3D(-10.2 + Math.sin(p * Math.PI * 2 - 0.5) * 1.3, 7, 1 + Math.sin(p * Math.PI * 2) * 4.2, PINK, 1);
    drawFlagNote3D(2.2 + Math.sin(p * Math.PI * 2 - 1.6) * 1.3, 0, 8 + Math.sin(p * Math.PI * 2 - 2.1) * 4.6, BLUE, 2);
    drawFlagNote3D(12.2 + Math.sin(p * Math.PI * 2 - 3.2) * 1.3, -8, -3 + Math.sin(p * Math.PI * 2 - 4.2) * 4.0, GOLD, 3);

    for (let i = 0; i < 4; i++) {
      const a = p * Math.PI * 2 + i * 1.57;
      ell3D(-12 + i * 8.5 + Math.sin(a) * 2.0, 6 - i * 4, -7 + i * 5.5 + Math.cos(a) * 2.8, 1.5, 1.5, 1.5, [PINK, BLUE, GOLD, BLUE][i], 10 + i);
    }

    const near = [-1, 1, -N, N];
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + 3.0) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) {
          const isRibbon = (oid[i - 1] >= 20 && oid[i - 1] < 25) || (oid[i + 1] >= 20 && oid[i + 1] < 25) ||
                           (oid[i - N] >= 20 && oid[i - N] < 25) || (oid[i + N] >= 20 && oid[i + N] < 25);
          buf[i] = isRibbon ? C.SD : C.K;
        }
      }
    }
    drawSpark(-17, 7, -6, Math.round(1 + Math.max(0, Math.sin(p * Math.PI * 2)) * 2.2), PINK[3]);
    drawSpark(17, -8, 20, Math.round(1 + Math.max(0, Math.sin(p * Math.PI * 2 + 2.2)) * 2.2), GOLD[3]);
    drawSpark(1, 8, -11, Math.round(1 + Math.max(0, Math.sin(p * Math.PI * 2 + 4.3)) * 1.8), BLUE[3]);
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return fx_music_notes_flow_iso;
},
function(){
const fx_shield_block_iso = (() => {
  const N = 80, P = 36;
  const OX = 40, OY = 40;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: hx("#161936"), D0: hx("#152c64"), D1: hx("#1d4a96"),
    B0: hx("#246cc7"), B1: hx("#3896ed"), C0: hx("#5cc4ff"),
    C1: hx("#9ae8ff"), C2: hx("#d4f7ff"), W: hx("#ffffff")
  };
  const LL = Math.hypot(-0.30, 0.55, 0.78);
  const LX = -0.30 / LL, LY = 0.55 / LL, LZ = 0.78 / LL;
  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }
  function shade(l) { return l > 0.72 ? C.W : l > 0.45 ? C.C1 : l > 0.16 ? C.C0 : l > -0.14 ? C.B0 : C.D0; }

  function flatHexDist(u, v) {
    const au = Math.abs(u), av = Math.abs(v);
    return Math.max(au, au * 0.5 + av * 0.866025);
  }
  function hexDist(u, v) {
    const au = Math.abs(u), av = Math.abs(v);
    return Math.max(au * 0.866025 + av * 0.5, av);
  }
  function honeycombEdge(px2, py2, s) {
    const h = s * 1.732, w = s * 1.5;
    const q1x = ((px2 % w) + w) % w - w * 0.5;
    const q1y = ((py2 % h) + h) % h - h * 0.5;
    const q2x = (((px2 + w * 0.5) % w) + w) % w - w * 0.5;
    const q2y = (((py2 + h * 0.5) % h) + h) % h - h * 0.5;
    return Math.min(flatHexDist(q1x, q1y), flatHexDist(q2x, q2y)) / (s * 0.866);
  }
  function putRaw(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3 && c) buf[y * N + x] = c;
  }

  // Exact analytic 3D hexagonal prism slab intersection (ultra-fast < 0.25ms!)
  function render(f) {
    col.fill(0); buf.fill(0); dep.fill(-1e9); oid.fill(0);
    const p = f / P;
    const recoil = Math.sin(p * Math.PI * 2) * 1.8;
    const R = 21.8;
    const halfD = 3.6;
    const r1 = 3.5 + (f % 18) / 18 * 19.5;
    const r2 = 3.5 + ((f + 9) % 18) / 18 * 19.5;
    const sweep = p * 68 - 34;
    const pulseCore = 2.8 + Math.sin(p * Math.PI * 4) * 1.3;

    // 6-sided pointy-top hexagon prism facing left-front (+y) rotated by yaw=-0.16 around Z
    const yaw = -0.16;
    const cyw = Math.cos(yaw), syw = Math.sin(yaw);
    const planes = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2; // edge normals
      const nx0 = Math.cos(a), nz0 = Math.sin(a);
      const nx = nx0 * cyw, ny = -nx0 * syw, nz = nz0;
      planes.push([nx, ny, nz, R + ny * recoil]);
    }
    // Front (+y rotated) & Back (-y rotated) slab caps
    const fnx = syw, fny = cyw;
    planes.push([fnx, fny, 0, halfD + fny * recoil]);
    planes.push([-fnx, -fny, 0, halfD - fny * recoil]);

    for (let y = 6; y < N - 6; y++) {
      for (let x = 8; x < N - 8; x++) {
        const sx = x + 0.5 - OX, sqy = y + 0.5 - OY;
        const X0 = sqy + sx * 0.5, Y0 = sqy - sx * 0.5;
        let lo = -1e9, hi = 1e9, bi = -1;
        for (let i = 0; i < planes.length; i++) {
          const P0 = planes[i];
          const den = P0[0] + P0[1] + P0[2];
          const num = P0[3] - (P0[0] * X0 + P0[1] * Y0);
          if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
          else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
          else if (num < 0) { hi = -1; lo = 1; break; }
          if (hi < lo) break;
        }
        if (hi < lo || bi < 0) continue;
        const s = hi;
        const x3 = X0 + s, y3 = Y0 + s, z3 = s;
        const dv = x3 + y3 + z3;
        const idx = y * N + x;
        const P0 = planes[bi];
        const lx = x3 * cyw - (y3 - recoil) * syw;
        const hd = hexDist(lx, z3);

        let c;
        if (bi !== 6) {
          // Extruded 3D side crystal rim
          c = shade(P0[0] * LX + P0[1] * LY + P0[2] * LZ);
        } else if (hd >= R - 3.2) {
          // Glowing chamfered front hex bezel frame
          const upper = -lx * 0.45 + z3 * 0.8 > 0;
          if (hd >= R - 2.1 && hd <= R - 1.1) c = upper ? C.W : C.C1;
          else if (hd > R - 1.1) c = upper ? C.C1 : C.D1;
          else c = upper ? C.C0 : C.D0;
        } else {
          // Faceted honeycomb barrier energy face with expanding hexagonal shock ripples
          const hc = honeycombEdge(lx, z3, 5.2);
          const normD = hd / (R - 3.2);
          const light = -0.35 * (lx / R) + 0.45 * (z3 / R) + (1 - normD) * 0.45;
          c = light > 0.52 ? C.B1 : light > 0.22 ? C.B0 : light > -0.05 ? C.D1 : C.D0;
          if (hc > 0.78 && hc < 0.93) c = normD < 0.58 ? C.C0 : C.B1;
          const dr1 = Math.abs(hd - r1), dr2 = Math.abs(hd - r2);
          if (dr1 < 1.5 && r1 < R - 3.6) c = (dr1 < 0.65 && r1 < 14) ? C.W : (r1 < 16 ? C.C2 : C.C0);
          else if (dr2 < 1.4 && r2 < R - 3.6) c = (dr2 < 0.6 && r2 < 12) ? C.C2 : (r2 < 16 ? C.C1 : C.B1);
          const diag = (lx * 0.72 - z3 * 0.68) - sweep;
          if (diag > -2.4 && diag < 2.4 && (((x + y) & 1) === 0 || Math.abs(diag) < 1.1)) c = Math.abs(diag) < 1.0 ? C.C2 : C.C1;
          if (hd < pulseCore) c = hd < pulseCore * 0.52 ? C.W : C.C2;
        }
        dep[idx] = dv; oid[idx] = 1; col[idx] = c; lin[idx] = C.D0;
      }
    }

    // Detached glowing corner spark chevrons on all 6 vertices
    const flare = 0.5 + 0.5 * Math.sin(p * Math.PI * 4);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI * 0.5;
      const rIn = R + 2.2 + flare * 1.3;
      for (let k = 0; k <= 6; k++) {
        const rr = rIn + k * 0.5;
        const lx = Math.cos(a) * rr, lz = Math.sin(a) * rr;
        const [sx0, sy0, dv] = iso(lx * cyw, -lx * syw + recoil + 2.0, lz);
        const sx = Math.round(sx0), sy = Math.round(sy0);
        if (sx < 3 || sy < 3 || sx > N - 4 || sy > N - 4) continue;
        const idx = sy * N + sx;
        if (dv > dep[idx]) { dep[idx] = dv; oid[idx] = 10 + i; col[idx] = flare > 0.55 ? C.W : C.C1; lin[idx] = C.D1; }
      }
    }

    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (col[i]) buf[i] = col[i];
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) {
          buf[i] = (oid[i - 1] >= 10 || oid[i + 1] >= 10 || oid[i - N] >= 10 || oid[i + N] >= 10) ? C.D1 : C.K;
        }
      }
    }

    const [cx0, cy0] = iso(0, recoil + 4.0, 0);
    const cx = Math.round(cx0), cy = Math.round(cy0);
    const sr = Math.round(4.5 + Math.sin(p * Math.PI * 4) * 2.0);
    for (let k = -sr; k <= sr; k++) {
      putRaw(cx + k, cy, Math.abs(k) <= 2 ? C.W : C.C2);
      putRaw(cx, cy + k, Math.abs(k) <= 2 ? C.W : C.C2);
    }
    for (let k = -2; k <= 2; k++) {
      putRaw(cx + k, cy + k, Math.abs(k) <= 1 ? C.W : C.C1);
      putRaw(cx + k, cy - k, Math.abs(k) <= 1 ? C.W : C.C1);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return fx_shield_block_iso;
},
function(){
const fx_portal_swirl_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 46;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const col = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function hx(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const C = {
    K: hx("#160a26"), V0: hx("#241046"), V1: hx("#3e1b78"), V2: hx("#642cb8"),
    M0: hx("#9844e6"), M1: hx("#c678ff"), B0: hx("#3c68e8"),
    C0: hx("#5cb8ff"), C1: hx("#9ae8ff"), W: hx("#f4fcff"),
    ST0: hx("#2a1e44"), ST1: hx("#4b396f"), ST2: hx("#7860a4")
  };
  const RAMP = [C.V0, C.V1, C.V2, C.M0, C.B0, C.C0, C.C1, C.W];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function iso(x, y, z) { return [OX + x - y, OY + (x + y) * 0.5 - z, x + y + z]; }
  function putRaw(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= N - 3 && y <= N - 3 && c) buf[y * N + x] = c;
  }

  // Clean horizontal 3D isometric vortex dish swirling downward with ZERO hanging skirt!
  function drawVortexDish(rot) {
    const maxR = 20.5;
    for (let y = 30; y <= 66; y++) {
      for (let x = 10; x <= 70; x++) {
        const sx = x + 0.5 - OX, sy = y + 0.5 - OY;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        // Intersect plane z = 0 first; skip outside swirling rim immediately (ultra fast!)
        const r0 = Math.hypot(X0, Y0);
        if (r0 > maxR + 2.2) continue;
        // Slight concave funnel dip directly mapped in isometric 2:1 coords
        const q0 = Math.max(0, Math.min(1, r0 / maxR));
        const ang0 = Math.atan2(Y0, X0);
        const rimW = Math.sin(ang0 * 4 - rot * 2) * 1.45 + Math.cos(ang0 * 8 + rot) * 0.55;
        const localMax = maxR + rimW;
        if (r0 > localMax) continue;

        const z = -9.5 * Math.pow(1 - q0, 1.45);
        const dv = X0 + Y0 + z;
        const idx = y * N + x;
        let c;
        if (r0 < 3.6 + Math.sin(rot * 2) * 0.4) {
          c = r0 < 1.5 ? C.W : (r0 < 2.5 ? C.C1 : C.K);
        } else {
          const spiralArg = ang0 * 4 + r0 * 0.36 - rot * 2;
          const arm = 0.5 + 0.5 * Math.sin(spiralArg);
          const sec = 0.5 + 0.5 * Math.cos(ang0 * 4 + r0 * 0.22 - rot * 2 + 1.0);
          const pull = Math.max(0, 1 - r0 / localMax);
          const val = arm * 0.62 + sec * 0.16 + pull * 0.42 - (r0 / localMax) * 0.24;
          const dither = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.14;
          const ci = Math.floor((val + dither) * RAMP.length);
          c = RAMP[Math.max(0, Math.min(RAMP.length - 1, ci))];
          if (arm > 0.66 && sec < 0.44 && r0 > 7 && r0 < 17) c = C.M1;
          if (r0 > localMax - 1.5 && arm < 0.55) c = C.V0;
        }
        dep[idx] = dv; oid[idx] = 1; col[idx] = c;
      }
    }
  }

  // Raised glowing arcane lip circling the horizontal vortex dish
  function drawOuterRing(rot) {
    for (let i = 0; i < 84; i++) {
      const a = (i / 84) * Math.PI * 2;
      const r = 21.0 + Math.sin(a * 4 - rot * 2) * 0.9;
      const z = 0.8 + Math.sin(a * 6 + rot * 2) * 0.6;
      const [sx0, sy0, dv] = iso(Math.cos(a) * r, Math.sin(a) * r, z);
      const sx = Math.round(sx0), sy = Math.round(sy0);
      const glow = 0.5 + 0.5 * Math.sin(a * 4 - rot * 2);
      const cTop = glow > 0.62 ? C.C1 : (glow > 0.3 ? C.M1 : C.V2);
      for (const [ox, oy, c] of [[0, 0, cTop], [1, 0, cTop], [0, 1, C.V1]]) {
        const px1 = sx + ox, py1 = sy + oy;
        if (px1 < 4 || py1 < 4 || px1 > N - 5 || py1 > N - 5) continue;
        const idx = py1 * N + px1;
        if (dv + 1.5 > dep[idx]) { dep[idx] = dv + 1.5; oid[idx] = 2; col[idx] = c; }
      }
    }
  }

  // Rising helical energy tendrils spiraling upward out of the warp gate
  function drawHelixRibbons(rot) {
    for (let arm = 0; arm < 4; arm++) {
      const baseA = arm * Math.PI * 0.5 + rot;
      const bright = (arm % 2 === 0);
      for (let i = 0; i <= 28; i++) {
        const u = i / 28;
        const r = 18.8 * (1 - u * 0.50);
        const a = baseA + u * 2.1;
        const z = 1.5 + u * 24.5;
        const [sx0, sy0, dv] = iso(Math.cos(a) * r, Math.sin(a) * r, z);
        const sx = Math.round(sx0), sy = Math.round(sy0);
        if (sx < 4 || sy < 4 || sx > N - 5 || sy > N - 5) continue;
        const c = u < 0.25 ? (bright ? C.W : C.C1) : (u < 0.65 ? (bright ? C.C0 : C.M1) : (bright ? C.B0 : C.M0));
        const idx = sy * N + sx;
        if (dv + 4 > dep[idx]) { dep[idx] = dv + 4; oid[idx] = 3 + arm; col[idx] = c; }
        if (u < 0.55) {
          const i2 = sy * N + sx + 1;
          if (dv + 3.5 > dep[i2]) { dep[i2] = dv + 3.5; oid[i2] = 3 + arm; col[i2] = bright ? C.C1 : C.M1; }
        }
      }
    }
  }

  // 4 floating dark arcane crystal shards orbiting around the rim
  function drawRuneShard(a, r, z, id, bright) {
    const [sx0, sy0, dv] = iso(Math.cos(a) * r, Math.sin(a) * r, z);
    const sx = Math.round(sx0), sy = Math.round(sy0);
    for (let dy = -3; dy <= 3; dy++) {
      const span = 2 - Math.floor(Math.abs(dy) * 0.6);
      for (let dx = -span; dx <= span; dx++) {
        const px1 = sx + dx, py1 = sy + dy;
        if (px1 < 4 || py1 < 4 || px1 > N - 5 || py1 > N - 5) continue;
        const idx = py1 * N + px1;
        if (dv + 6 > dep[idx]) {
          dep[idx] = dv + 6; oid[idx] = id;
          col[idx] = (dx === 0 && Math.abs(dy) <= 1) ? (bright ? C.C1 : C.M1) : (dx < 0 ? C.ST2 : dx > 0 ? C.ST0 : C.ST1);
        }
      }
    }
  }

  function drawSpark(x, y, z, r, core, halo) {
    const [sx0, sy0] = iso(x, y, z);
    const sx = Math.round(sx0), sy = Math.round(sy0);
    putRaw(sx, sy, core);
    if (r >= 2) { putRaw(sx - 1, sy, halo); putRaw(sx + 1, sy, halo); putRaw(sx, sy - 1, halo); putRaw(sx, sy + 1, halo); }
  }

  function render(f) {
    col.fill(0); buf.fill(0); dep.fill(-1e9); oid.fill(0);
    const p = f / P;
    const rot = p * Math.PI * 2;
    drawVortexDish(rot);
    drawOuterRing(rot);
    drawHelixRibbons(rot);
    for (let i = 0; i < 4; i++) {
      drawRuneShard(rot * 0.5 + i * Math.PI * 0.5 + 0.4, 21.8, 7 + Math.sin(rot * 2 + i * 1.5) * 2.5, 20 + i, i % 2 === 0);
    }

    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (col[i]) buf[i] = col[i];
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = C.K;
      }
    }
    for (let i = 0; i < 6; i++) {
      const life = (p + i / 6) % 1;
      const r = 18.0 * (1 - life * 0.65);
      const a = i * 2.1 + life * 4.2 + rot;
      drawSpark(Math.cos(a) * r, Math.sin(a) * r, 5 + life * 22, life > 0.15 && life < 0.72 ? 2 : 1, i % 2 === 0 ? C.W : C.C1, i % 2 === 0 ? C.C0 : C.M1);
    }
    const [ex, ey] = iso(0, 0, -2);
    const cr = Math.round(3 + Math.sin(rot * 2) * 1);
    for (let k = -cr; k <= cr; k++) {
      putRaw(ex + k, ey, Math.abs(k) <= 1 ? C.W : C.C1);
      putRaw(ex, ey + k, Math.abs(k) <= 1 ? C.W : C.C1);
    }
    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return fx_portal_swirl_iso;
},
function(){
const bld_cafe_corner_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 52, K = 0.75;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len), sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [46, 20, 48], L = [255, 246, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.50)].map(pack);
  }
  const OUT = hx("#251728"), WHITE = hx("#ffffff"), MIST = hx("#f0f4ff"), MISTL = hx("#8f8ab0");
  const M_BRICK = ramp("#a44b32", 0.52), M_MORT = ramp("#56221c", 0.45);
  const M_STONE = ramp("#8b89a0", 0.50), M_ROOF = ramp("#6c454a", 0.55), M_ROOF_D = ramp("#42282d", 0.48);
  const M_GREEN = ramp("#2e825a", 0.52), M_CREAM = ramp("#f0e5cc", 0.34);
  const M_WOOD = ramp("#7d472b", 0.54), M_GOLD = ramp("#d8a02e", 0.42);
  const M_LEAF = ramp("#4a9e48", 0.52), M_POT = ramp("#b45b38", 0.48);
  const M_CUP = ramp("#f2ece2", 0.28), CF = hx("#5c2e1c");
  const GL = [hx("#be601d"), hx("#ea9a30"), hx("#ffd466"), hx("#fff4b8")];

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + K * (x - y), OY + K * ((x + y) * 0.5 - z), x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function polyPlanes(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function xpr(x0, x1, pts, mat, pat) {
    let ya = 1e9, yb = -1e9, za = 1e9, zb = -1e9;
    for (const p of pts) { if (p[0] < ya) ya = p[0]; if (p[0] > yb) yb = p[0]; if (p[1] < za) za = p[1]; if (p[1] > zb) zb = p[1]; }
    add(0, { pl: polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]).flat(), c: [(x0 + x1) * 0.5, (ya + yb) * 0.5, (za + zb) * 0.5], r: Math.hypot(x1 - x0, yb - ya, zb - za) * 0.5, mat, pat });
  }
  function ypr(y0, y1, pts, mat, pat) {
    let xa = 1e9, xb = -1e9, za = 1e9, zb = -1e9;
    for (const p of pts) { if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; if (p[1] < za) za = p[1]; if (p[1] > zb) zb = p[1]; }
    add(0, { pl: polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), c: [(xa + xb) * 0.5, (y0 + y1) * 0.5, (za + zb) * 0.5], r: Math.hypot(xb - xa, y1 - y0, zb - za) * 0.5, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]), hi = Math.min(sb, q[3]);
      if (hi < lo) return false;
      if (sb >= q[3]) { s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(cArr, lArr, dArr, oArr, hArr) {
    for (const p of prims) {
      const [bx, by] = iso(p.c[0], p.c[1], p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          if (typeof r === "number") { cArr[i] = r; lArr[i] = M_WOOD[0]; }
          else { cArr[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lArr[i] = r[0]; }
        }
      }
    }
  }

  // Static corner cafe architecture
  function buildStatic() {
    prims = []; nid = 0; gid = 0; curStrong = false;
    // Stone sidewalk corner base
    box(0, 0, -1.5, 22, 22, 1.5, M_STONE, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return (((Math.floor(x / 6) + Math.floor(y / 6)) & 1) && Math.max(Math.abs(x), Math.abs(y)) > 15) ? ramp("#7c7a90", 0.48) : M_STONE;
      return (z > -0.7 || (Math.floor((x + y + 50) / 5) % 2 === 0)) ? M_STONE : ramp("#6c6a80", 0.48);
    });
    // Main brick cafe body
    const wallPat = (x, y, z, nx, ny, nz) => {
      if (z < 5.0) {
        if (z > 4.2) return M_STONE;
        const row = Math.floor(z / 2.2);
        return (Math.abs((row * 2 + (Math.abs(nx) > 0.5 ? y : x) + 40) % 4.5) < 0.7 || Math.abs(z - 2.2) < 0.4) ? ramp("#565468", 0.45) : M_STONE;
      }
      // Stone corner quoins
      if ((Math.abs(x) > 12.2 && Math.abs(y) > 12.2) && Math.floor(z / 3.0) % 2 === 0) return M_STONE;
      // Brick courses
      const u = Math.abs(nx) > 0.5 ? y : x;
      const row = Math.floor(z / 2.6);
      if (Math.abs((z % 2.6)) < 0.55) return M_MORT;
      if (Math.abs(((u + (row & 1) * 2.5 + 40) % 5.0)) < 0.55) return M_MORT;
      return M_BRICK;
    };
    box(0, 0, 15.0, 15, 15, 15.0, M_BRICK, wallPat);

    // Roof pitched gable running along X axis with ridge at y=0, z=41
    grp(() => {
      const roofPat = (x, y, z, nx, ny, nz) => {
        if (Math.abs(nx) > 0.8) {
          // Timber-trimmed brick gable triangles
          if (Math.abs(z - (41 - Math.abs(y) * 0.62)) < 2.2) return M_WOOD;
          return wallPat(x, y, z, nx, ny, nz);
        }
        if (z > 39.2) return ramp("#865b60", 0.48);
        const row = Math.floor((z - 29) / 2.5);
        if (((z - 29) % 2.5) < 0.55) return M_ROOF_D;
        if (((x + (row & 1) * 2.4 + 40) % 4.8) < 0.55) return M_ROOF_D;
        return M_ROOF;
      };
      xpr(-17.4, 17.4, [[-17.8, 28.8], [17.8, 28.8], [0, 41.2]], M_ROOF, roofPat);
    }, true);

    // Brick chimney rising from back-left roof slope
    grp(() => {
      box(-9.5, -8.5, 39.5, 3.2, 3.2, 7.5, M_BRICK, (x, y, z) => (Math.abs(z % 2.5) < 0.5) ? M_MORT : M_BRICK);
      box(-9.5, -8.5, 47.4, 3.8, 3.8, 1.0, M_STONE);
    }, true);

    // Dormer glass pane protruding on front-left roof slope (+y)
    grp(() => {
      box(-1.5, 9.5, 34.0, 4.4, 4.4, 4.0, M_WOOD, (x, y, z, nx, ny) => {
        if (ny > 0.5 && Math.abs(x + 1.5) < 2.8 && z > 32.0 && z < 36.2) {
          return Math.abs(x + 1.5) < 0.4 ? M_WOOD[0] : (z > 34.2 ? GL[3] : GL[2]);
        }
        return M_WOOD;
      });
      ypr(4.5, 14.5, [[-6.8, 37.5], [3.8, 37.5], [-1.5, 41.6]], M_ROOF);
    }, true);

    // Left-front (+y face): Wooden cafe door & warm glowing glass pane
    box(-6.8, 15.2, 7.4, 4.2, 0.8, 7.2, M_WOOD, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        if (Math.abs(x + 6.8) > 3.1 || z > 13.7) return M_WOOD;
        if (z > 8.6) {
          if (Math.abs(x + 6.8) < 0.45) return M_WOOD[0];
          return z > 11.4 ? GL[2] : GL[1];
        }
        if (Math.abs(z - 8.2) < 0.5) return M_WOOD;
        if (Math.abs(x + 4.4) < 0.7 && Math.abs(z - 6.0) < 0.7) return M_GOLD[4];
      }
      return M_WOOD;
    });
    box(-6.8, 16.5, 0.8, 4.8, 1.4, 0.8, M_STONE); // doorstep

    // Small glass pane beside door (+y face)
    box(6.2, 15.2, 8.8, 5.2, 0.7, 4.6, M_WOOD);
    box(6.2, 16.0, 4.1, 5.7, 1.1, 0.6, M_STONE);

    // Right-front (+x face): Wide cozy corner cafe display glass pane
    box(15.2, 0.5, 9.0, 0.7, 9.2, 4.8, M_WOOD);
    box(16.0, 0.5, 4.1, 1.1, 9.8, 0.6, M_STONE);

    // Striped forest-green & cream scalloped 3D awnings on BOTH front faces!
    const awningPat = (x, y, z, nx, ny, nz) => {
      const u = Math.abs(nx) > 0.5 || x > 14 ? y : x;
      const stripe = Math.floor((u + 40) / 3.4) % 2 === 0;
      if (z < 15.6 && ((u + 40) % 3.4) < 0.8) return null; // scalloped hem
      return stripe ? M_GREEN : M_CREAM;
    };
    grp(() => {
      xpr(-15.8, 15.8, [[14.5, 18.0], [20.4, 14.3], [20.4, 15.2], [14.5, 19.6]], M_GREEN, awningPat);
    }, true);
    grp(() => {
      ypr(-15.8, 15.8, [[14.5, 18.0], [20.4, 14.3], [20.4, 15.2], [14.5, 19.6]], M_GREEN, awningPat);
    }, true);

    // Cute potted greenery at front corners
    grp(() => {
      cyl(-16.2, 16.2, 0, 3.8, 2.0, 2.6, M_POT);
      ell(-16.2, 16.2, 5.4, 3.1, 3.1, 2.7, M_LEAF);
    }, true);
    grp(() => {
      cyl(16.2, 16.2, 0, 3.5, 1.9, 2.4, M_POT);
      ell(16.2, 16.2, 5.0, 2.8, 2.8, 2.5, M_LEAF);
    }, true);

    // Corner brass bracket arm for hanging mug sign
    box(18.5, -11.5, 22.8, 4.0, 0.7, 0.7, M_GOLD);

    rasterPrims(sCol, sLin, sDep, sOid, sHard);
  }

  function putWinGlow(cx0, cx1, cy0, cy1, cz0, cz1, face, pulse, mullionX) {
    // Draw glowing animated glass panes right into main buffer over wooden frames
    const pts = face === "y" ? [
      [cx0, cy0, cz0], [cx1, cy0, cz0], [cx1, cy0, cz1], [cx0, cy0, cz1]
    ] : [
      [cx0, cy0, cz0], [cx0, cy1, cz0], [cx0, cy1, cz1], [cx0, cy0, cz1]
    ];
    let minX = N, maxX = 0, minY = N, maxY = 0;
    for (const q of pts) {
      const [sx, sy] = iso(q[0], q[1], q[2]);
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      for (let x = Math.max(2, Math.floor(minX)); x <= Math.min(N - 3, Math.ceil(maxX)); x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        let s, u, v;
        if (face === "y") {
          s = cy0 - Y0; u = X0 + s; v = s;
          if (u < cx0 || u > cx1 || v < cz0 || v > cz1) continue;
        } else {
          s = cx0 - X0; u = Y0 + s; v = s;
          if (u < cy0 || u > cy1 || v < cz0 || v > cz1) continue;
        }
        const i = y * N + x;
        const dv = X0 + Y0 + 3 * s;
        if (dv < dep[i] - 0.8) continue;
        const relV = (v - cz0) / (cz1 - cz0);
        const relU = (u - (face === "y" ? cx0 : cy0)) / ((face === "y" ? cx1 - cx0 : cy1 - cy0));
        let c;
        if (mullionX && Math.abs(relU - 0.5) < 0.06) c = M_WOOD[0];
        else if (Math.abs(relV - 0.56) < 0.08) c = M_WOOD[1];
        else if (relV > 0.72 || (relU < 0.25 && pulse > 0.5)) c = GL[3];
        else if (relV > 0.42) c = GL[2];
        else if (relV > 0.18) c = GL[1];
        else c = GL[0];
        // Tiny coffee cup silhouette inside wide glass pane
        if (face === "x" && relU > 0.22 && relU < 0.36 && relV > 0.1 && relV < 0.32) c = M_CUP[3];
        if (face === "x" && relU > 0.68 && relU < 0.78 && relV > 0.62 && relV < 0.78) c = GL[3];
        col[i] = c; dep[i] = dv + 0.1; oid[i] = 50; lin[i] = M_WOOD[0];
      }
    }
  }

  function render(t) {
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    const p = t / P;
    const warm = 0.5 + 0.5 * Math.sin(p * Math.PI * 4);

    // Animated warm glowing display glass panes
    putWinGlow(1.9, 10.5, 15.95, 15.95, 5.1, 12.5, "y", warm, true);
    putWinGlow(15.95, 15.95, -7.8, 8.8, 5.1, 12.9, "x", warm, true);

    // Swaying hanging coffee mug sign on the right brass bracket
    const sway = Math.sin(p * Math.PI * 2) * 1.4;
    const sx0 = 20.5 + sway, sy0 = -11.5;
    prims = []; nid = 80; gid = 0; curStrong = true;
    box(sx0, sy0, 17.5, 0.7, 3.8, 4.2, M_GOLD, (x, y, z, nx) => {
      if (Math.abs(nx) < 0.5) return M_GOLD;
      if (Math.abs(y - sy0) > 2.8 || Math.abs(z - 17.5) > 3.1) return M_GOLD;
      if (Math.abs(y - sy0) < 1.5 && z > 15.6 && z < 19.0) return z > 18.0 ? CF : M_CUP[3];
      return M_GREEN;
    });
    rasterPrims(col, lin, dep, oid, hard);

    // Internal crease lines
    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    // 1px dark outer silhouette
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }

    // Rising curling coffee-scented steam puffs from chimney
    const [cx0, cy0] = iso(-9.5, -8.5, 49.0);
    const mist = [];
    for (let k = 0; k < 3; k++) {
      const life = (p + k / 3) % 1;
      const mx = Math.round(cx0 + life * 9 + Math.sin(life * Math.PI * 2 + k * 2.1) * 1.6);
      const my = Math.round(cy0 - life * 10);
      const r = life < 0.72 ? 2 : 1;
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= r) mist.push([mx + dx, my + dy]);
      }
    }
    for (const [mx, my] of mist) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const px1 = mx + dx, py1 = my + dy;
        if (px1 >= 1 && py1 >= 1 && px1 < N - 1 && py1 < N - 1 && !buf[py1 * N + px1]) buf[py1 * N + px1] = MISTL;
      }
    }
    for (const [mx, my] of mist) {
      if (mx >= 1 && my >= 1 && mx < N - 1 && my < N - 1) buf[my * N + mx] = MIST;
    }

    // Tiny white glint on mug handle sign
    const [gx, gy] = iso(sx0 + 0.8, sy0 + 1.0, 20.5);
    if (Math.sin(p * Math.PI * 2) > 0.3 && gx >= 2 && gy >= 2 && gx < N - 2 && gy < N - 2) {
      buf[Math.round(gy) * N + Math.round(gx)] = WHITE;
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  buildStatic();
  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return bld_cafe_corner_iso;
},
function(){
const bld_book_store_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 52, K = 0.76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len), sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.5) {
    const b = rgb(h), D = [40, 20, 48], L = [255, 248, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.50)].map(pack);
  }
  const OUT = hx("#251728"), SP = hx("#fff4a0"), WHITE = hx("#ffffff");
  const M_PLAST = ramp("#e8d4b4", 0.42), M_WOOD = ramp("#6d442a", 0.55);
  const M_ROOF = ramp("#42548c", 0.56), M_ROOF_D = ramp("#242f52", 0.48);
  const M_NAVY = ramp("#243b7a", 0.55), M_GOLD = ramp("#e0a832", 0.40);
  const M_STONE = ramp("#8b89a2", 0.50), M_LEAF = ramp("#489c54", 0.50), M_POT = ramp("#824a2c", 0.50);
  const M_PAGE = ramp("#fffaf0", 0.22);
  const GL = [hx("#be601e"), hx("#ea9a30"), hx("#ffd464"), hx("#fff6c4")];
  const BKS = [hx("#d63846"), hx("#3a7ce0"), hx("#38a05c"), hx("#f0b42c"), hx("#9a48c8")];

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + K * (x - y), OY + K * ((x + y) * 0.5 - z), x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function polyPlanes(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function ypr(y0, y1, pts, mat, pat) {
    let xa = 1e9, xb = -1e9, za = 1e9, zb = -1e9;
    for (const p of pts) { if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; if (p[1] < za) za = p[1]; if (p[1] > zb) zb = p[1]; }
    add(0, { pl: polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), c: [(xa + xb) * 0.5, (y0 + y1) * 0.5, (za + zb) * 0.5], r: Math.hypot(xb - xa, y1 - y0, zb - za) * 0.5, mat, pat });
  }
  function xpr(x0, x1, pts, mat, pat) {
    let ya = 1e9, yb = -1e9, za = 1e9, zb = -1e9;
    for (const p of pts) { if (p[0] < ya) ya = p[0]; if (p[0] > yb) yb = p[0]; if (p[1] < za) za = p[1]; if (p[1] > zb) zb = p[1]; }
    add(0, { pl: polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]).flat(), c: [(x0 + x1) * 0.5, (ya + yb) * 0.5, (za + zb) * 0.5], r: Math.hypot(x1 - x0, yb - ya, zb - za) * 0.5, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]), hi = Math.min(sb, q[3]);
      if (hi < lo) return false;
      if (sb >= q[3]) { s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(cArr, lArr, dArr, oArr, hArr) {
    for (const p of prims) {
      const [bx, by] = iso(p.c[0], p.c[1], p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          if (typeof r === "number") { cArr[i] = r; lArr[i] = M_WOOD[0]; }
          else { cArr[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lArr[i] = r[0]; }
        }
      }
    }
  }

  function buildStatic() {
    prims = []; nid = 0; gid = 0; curStrong = false;
    // Stone curb terrace
    box(0, 0, -1.5, 22, 22, 1.5, M_STONE, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5 && Math.max(Math.abs(x), Math.abs(y)) > 15 && ((Math.floor(x / 5) + Math.floor(y / 5)) & 1)) return ramp("#7a7892", 0.48);
      return M_STONE;
    });
    // Timber-framed cream plaster walls
    const wallPat = (x, y, z, nx, ny) => {
      if (z < 4.5) return z > 3.8 ? M_STONE : ((Math.floor((x + y + 40) / 5) % 2 === 0) ? ramp("#76748d", 0.48) : M_STONE);
      const u = Math.abs(nx) > 0.5 ? y : x;
      if (Math.abs(x) > 13.0 && Math.abs(y) > 13.0) return M_WOOD;
      if (Math.abs(z - 21.5) < 1.1) return M_WOOD;
      if (z > 21.5 && Math.abs(u) < 0.9) return M_WOOD;
      if (z <= 21.5 && Math.abs((u + 40) % 7.5) < 0.85) return M_WOOD;
      return M_PLAST;
    };
    box(0, 0, 15.2, 15.0, 15.0, 15.2, M_PLAST, wallPat);

    // Gabled slate-blue shingle roof with peak facing left-front (+y)
    grp(() => {
      const roofPat = (x, y, z, nx, ny) => {
        if (Math.abs(ny) > 0.8) {
          if (z > 40 - Math.abs(x) * 0.72) return M_WOOD;
          return wallPat(x, y, z, nx, ny);
        }
        if (z > 41.2) return M_GOLD;
        const row = Math.floor((z - 29) / 2.6);
        if (((z - 29) % 2.6) < 0.55) return M_ROOF_D;
        if (((y + (row & 1) * 2.4 + 40) % 4.8) < 0.55) return M_ROOF_D;
        return M_ROOF;
      };
      ypr(-17.4, 17.4, [[-17.8, 29.0], [17.8, 29.0], [0, 42.6]], M_ROOF, roofPat);
    }, true);

    // Upper floor warm dormer glass frame on +y gable
    box(0, 17.2, 33.4, 5.2, 0.9, 4.4, M_WOOD);
    ypr(15.0, 18.6, [[-6.5, 37.8], [6.5, 37.8], [0, 41.8]], M_ROOF);

    // Left-front (+y): Wide book display glass frame
    box(0, 15.2, 9.0, 10.6, 0.8, 5.2, M_WOOD);
    box(0, 16.0, 3.6, 11.2, 1.2, 0.6, M_WOOD);

    // Right-front (+x): Oak entry door with upper glowing pane
    box(15.2, 3.8, 7.6, 0.8, 4.2, 7.4, M_WOOD, (x, y, z, nx) => {
      if (nx > 0.5) {
        if (Math.abs(y - 3.8) > 3.1 || z > 13.8) return M_WOOD;
        if (z > 9.0) return Math.abs(y - 3.8) < 0.45 ? M_WOOD[0] : (z > 11.5 ? GL[3] : GL[2]);
        if (Math.abs(y - 6.0) < 0.65 && Math.abs(z - 6.2) < 0.65) return M_GOLD[4];
      }
      return M_WOOD;
    });
    box(16.5, 3.8, 0.8, 1.4, 4.8, 0.8, M_STONE);
    // Cute round side glass pane next to door
    ell(15.3, -6.2, 10.4, 0.8, 2.8, 2.8, M_WOOD);

    // Deep navy awnings with gold fringe trim over both front walls
    const awningPat = (x, y, z, nx, ny) => {
      const u = Math.abs(nx) > 0.5 || x > 14 ? y : x;
      if (z < 16.2 && Math.abs((u + 40) % 3.2) < 0.7) return null;
      if (z < 16.9) return M_GOLD;
      return Math.floor((u + 40) / 4.2) % 2 === 0 ? M_NAVY : ramp("#172855", 0.50);
    };
    grp(() => {
      xpr(-15.8, 15.8, [[14.5, 19.0], [20.2, 14.8], [20.2, 15.6], [14.5, 20.6]], M_NAVY, awningPat);
    }, true);
    grp(() => {
      ypr(-15.8, 15.8, [[14.5, 19.0], [20.2, 14.8], [20.2, 15.6], [14.5, 20.6]], M_NAVY, awningPat);
    }, true);

    // Potted shrub right of entrance
    grp(() => {
      cyl(16.4, 15.8, 0, 3.8, 2.0, 2.5, M_POT);
      ell(16.4, 15.8, 5.4, 3.0, 3.0, 2.6, M_LEAF);
    }, true);
    // Bracket arm on left wall for hanging open-book sign
    box(-11.8, 18.6, 23.6, 0.7, 3.8, 0.7, M_GOLD);

    rasterPrims(sCol, sLin, sDep, sOid, sHard);
  }

  // Animated colorful book-filled shop pane & warm glowing upper gable pane
  function paintBooksPane(warm) {
    const cx0 = -9.4, cx1 = 9.4, cy = 16.05, cz0 = 4.6, cz1 = 13.4;
    let minX = N, maxX = 0, minY = N, maxY = 0;
    for (const q of [[cx0, cy, cz0], [cx1, cy, cz0], [cx1, cy, cz1], [cx0, cy, cz1]]) {
      const [sx, sy] = iso(q[0], q[1], q[2]);
      if (sx < minX) minX = sx; if (sx > maxX) maxX = sx;
      if (sy < minY) minY = sy; if (sy > maxY) maxY = sy;
    }
    for (let y = Math.max(2, Math.floor(minY)); y <= Math.min(N - 3, Math.ceil(maxY)); y++) {
      for (let x = Math.max(2, Math.floor(minX)); x <= Math.min(N - 3, Math.ceil(maxX)); x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const s = cy - Y0, u = X0 + s, v = s;
        if (u < cx0 || u > cx1 || v < cz0 || v > cz1) continue;
        const i = y * N + x, dv = X0 + Y0 + 3 * s;
        if (dv < dep[i] - 0.8) continue;
        let c = v > 11.4 ? (warm > 0.35 ? GL[3] : GL[2]) : (v > 7.5 ? GL[2] : GL[1]);
        // Two wooden bookshelves packed with colorful tiny book spines
        if (Math.abs(v - 9.0) < 0.48 || Math.abs(v - 5.1) < 0.48) c = M_WOOD[1];
        else if (v > 9.4 && v < 12.1) {
          const bk = Math.floor((u + 10) / 1.9);
          const bh = 1.9 + ((bk * 3) % 2) * 0.65;
          if (v < 9.4 + bh && ((u + 10) % 1.9) > 0.35) c = BKS[Math.abs(bk) % 5];
        } else if (v > 5.5 && v < 8.4) {
          const bk = Math.floor((u + 10) / 1.9);
          const bh = 1.8 + ((bk + 1) % 2) * 0.7;
          if (v < 5.5 + bh && ((u + 10) % 1.9) > 0.35) c = BKS[Math.abs(bk + 2) % 5];
        }
        if (Math.abs(u) < 0.48) c = M_WOOD[0];
        col[i] = c; dep[i] = dv + 0.1; oid[i] = 50; lin[i] = M_WOOD[0];
      }
    }
  }

  function paintGablePane(warm) {
    const cx0 = -4.2, cx1 = 4.2, cy = 18.15, cz0 = 29.8, cz1 = 36.8;
    for (let y = 10; y < 38; y++) {
      for (let x = 22; x < 54; x++) {
        const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
        const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
        const s = cy - Y0, u = X0 + s, v = s;
        if (u < cx0 || u > cx1 || v < cz0 || v > cz1) continue;
        const i = y * N + x, dv = X0 + Y0 + 3 * s;
        if (dv < dep[i] - 0.8) continue;
        let c = v > 34.0 && warm > 0.3 ? GL[3] : GL[2];
        if (Math.abs(u) < 0.45 || Math.abs(v - 33.4) < 0.45) c = M_WOOD[0];
        else if (Math.abs(u) > 2.8 && v > 32.8) c = BKS[0]; // cozy red curtains
        col[i] = c; dep[i] = dv + 0.1; oid[i] = 51; lin[i] = M_WOOD[0];
      }
    }
    // Warm glow inside round right pane
    const [rx, ry] = iso(16.05, -6.2, 10.4);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 3.2) {
        const xi = Math.round(rx + dx), yi = Math.round(ry + dy);
        if (xi >= 2 && yi >= 2 && xi < N - 2 && yi < N - 2) col[yi * N + xi] = dy < 0 ? GL[3] : GL[2];
      }
    }
  }

  function render(t) {
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    const p = t / P;
    const warm = 0.5 + 0.5 * Math.sin(p * Math.PI * 2);
    const signGlow = 0.5 + 0.5 * Math.sin(p * Math.PI * 4 - 0.5);

    paintBooksPane(warm);
    paintGablePane(warm);

    // Swaying open-book sign mounted on the left brass bracket
    const sway = Math.sin(p * Math.PI * 2) * 1.2;
    const bx = -11.8, by = 20.6 + sway;
    prims = []; nid = 80; gid = 0; curStrong = true;
    box(bx, by, 18.6, 4.4, 0.8, 3.6, M_NAVY, (x, y, z, nx, ny) => {
      if (Math.abs(ny) < 0.5) return signGlow > 0.65 ? M_GOLD : M_NAVY;
      if (Math.abs(x - bx) < 0.55) return z < 16.5 ? ramp("#d63846", 0.4) : M_GOLD;
      if (Math.abs(x - bx) > 3.5 || Math.abs(z - 18.6) > 2.7) return signGlow > 0.62 ? [M_GOLD[3], M_GOLD[3], M_GOLD[4], SP, SP] : M_NAVY;
      return (Math.abs(z - 19.2) < 0.45 || Math.abs(z - 17.5) < 0.45) ? ramp("#d4cbb8", 0.25) : (signGlow > 0.6 ? [SP, SP, SP, WHITE, WHITE] : M_PAGE);
    });
    rasterPrims(col, lin, dep, oid, hard);

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }

    // Gentle golden sparkle beside the glowing open-book sign
    if (signGlow > 0.68) {
      const [sx1, sy1] = iso(bx - 5.2, by + 1.5, 21.5);
      const x1 = Math.round(sx1), y1 = Math.round(sy1);
      for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) {
        if (x1 + dx >= 1 && y1 + dy >= 1 && x1 + dx < N - 1 && y1 + dy < N - 1) buf[(y1 + dy) * N + (x1 + dx)] = (dx === 0 && dy === 0) ? WHITE : SP;
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  buildStatic();
  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return bld_book_store_iso;
},
function(){
const bld_candy_shop_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 56, K = 0.85;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len), sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.45) {
    const b = rgb(h), D = [62, 24, 62], L = [255, 250, 244];
    return [mix(b, D, dk), mix(b, D, dk * 0.45), b, mix(b, L, 0.25), mix(b, L, 0.55)].map(pack);
  }
  const OUT = hx("#2d162c"), WHITE = hx("#ffffff");
  const M_WALL = ramp("#ffe6d0", 0.36), M_WALL_P = ramp("#f0cbb4", 0.38);
  const M_PINK = ramp("#ff6ca8", 0.48), M_WHITE = ramp("#f8f0f4", 0.28);
  const M_MINT = ramp("#40b8a4", 0.50), M_STONE = ramp("#c0b6cf", 0.44);
  const M_GOLD = ramp("#ffd03e", 0.38), M_LEAF = ramp("#46b26e", 0.48);
  const SB = hx("#5ab8ff"), GL1 = hx("#ff9cc4"), GL2 = hx("#ffe2ee");

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + K * (x - y), OY + K * ((x + y) * 0.5 - z), x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function polyPlanes(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function ypr(y0, y1, pts, mat, pat) {
    let xa = 1e9, xb = -1e9, za = 1e9, zb = -1e9;
    for (const p of pts) { if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; if (p[1] < za) za = p[1]; if (p[1] > zb) zb = p[1]; }
    add(0, { pl: polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), c: [(xa + xb) * 0.5, (y0 + y1) * 0.5, (za + zb) * 0.5], r: Math.hypot(xb - xa, y1 - y0, zb - za) * 0.5, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat, pat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat, pat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]), hi = Math.min(sb, q[3]);
      if (hi < lo) return false;
      if (sb >= q[3]) { s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(cArr, lArr, dArr, oArr, hArr) {
    for (const p of prims) {
      const [bx, by] = iso(p.c[0], p.c[1], p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          if (typeof r === "number") { cArr[i] = r; lArr[i] = M_PINK[0]; }
          else { cArr[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lArr[i] = r[0]; }
        }
      }
    }
  }

  function buildStatic() {
    prims = []; nid = 0; gid = 0; curStrong = false;
    // Pastel lavender round-ish stone sidewalk terrace
    cyl(0, 0, -2.5, 0, 25.0, 24.4, M_STONE);
    // Cream pastel corner candy shop walls with mint pilasters
    box(0, 0, 12.2, 15.2, 15.2, 12.2, M_WALL, (x, y, z, nx, ny) => {
      if (z < 3.4) return M_STONE;
      if (Math.abs(x) > 13.0 && Math.abs(y) > 13.0) return M_MINT;
      const u = Math.abs(nx) > 0.5 ? y : x;
      return (Math.floor((u + 40) / 3.6) % 2 === 0) ? M_WALL : M_WALL_P;
    });

    // Iconic pink & white fairytale striped dome roof!
    grp(() => {
      ell(0, 0, 24.5, 19.6, 19.6, 15.2, M_PINK, (x, y, z) => {
        if (z < 23.0) return null;
        const ang = Math.atan2(y, x) + Math.PI;
        const stripe = Math.floor(ang / (Math.PI / 6)) % 2 === 0;
        if (z < 25.2 && ((Math.floor(ang * 12 / Math.PI) & 1) === 0)) return M_WHITE;
        return stripe ? M_PINK : M_WHITE;
      });
      // Frosting pearl rim around dome eave
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        ell(Math.cos(a) * 19.0, Math.sin(a) * 19.0, 24.2, 1.8, 1.8, 1.6, i % 2 === 0 ? M_WHITE : M_GOLD);
      }
    }, true);

    // Mint stem holding rooftop lollipop sign
    cyl(0, 0, 38.5, 43.0, 1.6, 1.5, M_MINT);

    // Left-front (+y): Arched mint doorway with pink heart glass & pink step
    box(-2.0, 15.3, 6.4, 4.6, 0.8, 6.4, M_MINT, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        if (Math.abs(x + 2.0) > 3.4 || z > 11.4) return M_MINT;
        if (z > 7.4) {
          if (Math.hypot(x + 2.0, z - 9.4) < 1.35) return M_PINK[2];
          return z > 9.5 ? GL2 : GL1;
        }
        if (Math.abs(x - 0.6) < 0.7 && Math.abs(z - 5.2) < 0.7) return M_GOLD[4];
      }
      return M_MINT;
    });
    ell(-2.0, 15.3, 12.6, 4.6, 1.1, 3.2, M_MINT, (x, y, z) => (z < 12.6) ? null : M_MINT);
    box(-2.0, 16.5, 0.8, 5.2, 1.5, 0.8, M_PINK);

    // Right-front (+x): Wide pastel showcase glass packed with lollipops & macarons
    box(15.2, 0.5, 8.2, 0.8, 8.8, 4.5, M_MINT, (x, y, z, nx) => {
      if (nx > 0.5) {
        if (Math.abs(y - 0.5) > 7.8 || Math.abs(z - 8.2) > 3.6) return M_MINT;
        // Lollipops inside showcase
        if (Math.hypot(y + 4.0, z - 9.2) < 1.8) return M_PINK[3];
        if (Math.hypot(y - 0.5, z - 9.0) < 1.7) return M_GOLD[3];
        if (Math.hypot(y - 4.8, z - 9.2) < 1.8) return SB;
        if (z < 9.2 && (Math.abs(y + 4.0) < 0.35 || Math.abs(y - 0.5) < 0.35 || Math.abs(y - 4.8) < 0.35) && z > 6.2) return M_WHITE[4];
        // Macaron row along sill
        if (z > 4.6 && z < 6.4) {
          if (Math.abs(y + 3.8) < 1.6) return M_PINK[2];
          if (Math.abs(y - 0.5) < 1.6) return M_MINT[3];
          if (Math.abs(y - 4.8) < 1.6) return M_GOLD[2];
        }
        return z > 9.4 ? GL2 : GL1;
      }
      return M_MINT;
    });
    box(16.0, 0.5, 3.6, 1.2, 9.4, 0.7, M_PINK);

    // Striped pink-and-white mini awning over display glass
    const awPat = (x, y, z) => {
      const s = Math.floor((y + 40) / 2.9) % 2 === 0;
      if (z < 14.3 && ((y + 40) % 2.9) < 0.65) return null;
      return s ? M_PINK : M_WHITE;
    };
    grp(() => {
      ypr(-9.8, 10.8, [[14.8, 16.5], [19.8, 13.3], [19.8, 14.0], [14.8, 17.8]], M_PINK, awPat);
    }, true);

    // Cute berry-dotted bushes flanking sidewalk corners
    grp(() => {
      ell(-16.0, 14.5, 2.8, 3.4, 3.4, 3.0, M_LEAF);
      ell(-17.2, 16.8, 3.4, 0.9, 0.9, 0.9, M_PINK);
      ell(-13.8, 16.6, 3.0, 0.9, 0.9, 0.9, M_GOLD);
    }, true);
    grp(() => {
      ell(15.5, 14.5, 2.8, 3.2, 3.2, 2.9, M_LEAF);
      ell(16.5, 16.6, 3.2, 0.9, 0.9, 0.9, M_GOLD);
      ell(13.6, 16.4, 3.5, 0.9, 0.9, 0.9, M_PINK);
    }, true);

    rasterPrims(sCol, sLin, sDep, sOid, sHard);
  }

  function render(t) {
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    const p = t / P;
    const tilt = Math.sin(p * Math.PI * 2) * 0.25;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    // Swaying swirl lollipop roof sign with yellow candy bow knots
    prims = []; nid = 80; gid = 0; curStrong = true;
    const cz = 47.0;
    ell(0, 0, cz, 7.6, 2.6, 7.4, M_PINK, (x, y, z) => {
      const rx = x * ca + (z - cz) * sa;
      const rz = -x * sa + (z - cz) * ca;
      const ang = Math.atan2(rz, rx);
      const r = Math.hypot(rx, rz);
      return Math.sin(ang * 2 + r * 0.85) > 0.05 ? M_PINK : M_WHITE;
    });
    for (const sgn of [-1, 1]) {
      ell(sgn * 8.6 * ca, 0, cz + sgn * 8.6 * sa, 2.8, 2.2, 3.4, M_GOLD);
    }
    rasterPrims(col, lin, dep, oid, hard);

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }

    // Twinkling fairytale stars floating around the candy roof
    const stars = [
      [-17, 10, 44, Math.max(0, Math.sin(p * Math.PI * 2)), M_GOLD[3]],
      [17, -6, 46, Math.max(0, Math.sin((p + 0.36) * Math.PI * 2)), M_PINK[3]],
      [14, 14, 34, Math.max(0, Math.sin((p + 0.72) * Math.PI * 2)), M_GOLD[4]]
    ];
    for (const [sx3, sy3, sz3, str, cc] of stars) {
      const r = Math.round(1 + str * 2.4);
      if (r < 1) continue;
      const [sx0, sy0] = iso(sx3, sy3, sz3);
      const sx = Math.round(sx0), sy = Math.round(sy0);
      for (let k = -r; k <= r; k++) {
        if (sx + k >= 1 && sx + k < N - 1 && sy >= 1 && sy < N - 1) buf[sy * N + sx + k] = k === 0 ? WHITE : cc;
        if (sx >= 1 && sx < N - 1 && sy + k >= 1 && sy + k < N - 1) buf[(sy + k) * N + sx] = k === 0 ? WHITE : cc;
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  buildStatic();
  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return bld_candy_shop_iso;
},
function(){
const bld_train_station_mini_iso = (() => {
  const N = 80, P = 48;
  const OX = 40, OY = 54, K = 0.85;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const px = new Uint32Array(img.data.buffer);
  const len = N * N;
  const sCol = new Uint32Array(len), sLin = new Uint32Array(len), sDep = new Float32Array(len), sOid = new Int16Array(len), sHard = new Uint8Array(len);
  const col = new Uint32Array(len), lin = new Uint32Array(len), buf = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), hard = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hx(h) { return pack(rgb(h)); }
  function ramp(h, dk = 0.52) {
    const b = rgb(h), D = [42, 18, 44], L = [255, 246, 224];
    return [mix(b, D, dk), mix(b, D, dk * 0.48), b, mix(b, L, 0.24), mix(b, L, 0.52)].map(pack);
  }
  const OUT = hx("#251728"), BK = hx("#1e1624");
  const M_RED = ramp("#cc3632", 0.54), M_RED_D = ramp("#6e181d", 0.45);
  const M_WOOD = ramp("#9a6842", 0.54), M_WOOD_D = ramp("#4a2c1c", 0.45);
  const M_PLAST = ramp("#e8d6bc", 0.36), M_STONE = ramp("#8888a0", 0.50);
  const M_GOLD = ramp("#d8a83c", 0.42), M_CLOCK = ramp("#fffdf4", 0.18);
  const M_LEAF = ramp("#489c46", 0.50), M_FLAG = ramp("#3a7ae0", 0.46);
  const GL = [hx("#f4a438"), hx("#ffda68"), hx("#fff8c8")];

  const LL = Math.hypot(-0.26, 0.52, 0.81);
  const LX = -0.26 / LL, LY = 0.52 / LL, LZ = 0.81 / LL;
  function shade(l) { return l > 0.92 ? 4 : l > 0.64 ? 3 : l > 0.16 ? 2 : l > -0.38 ? 1 : 0; }
  function iso(x, y, z) { return [OX + K * (x - y), OY + K * ((x + y) * 0.5 - z), x + y + z]; }

  let prims = [], nid = 0, gid = 0, curStrong = false;
  function add(k, o) { o.k = k; o.id = gid || ++nid; o.s = curStrong; prims.push(o); }
  function box(cx, cy, cz, a, b, c, mat, pat) {
    const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
    add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), mat, pat });
  }
  function polyPlanes(pts, ax) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function xpr(x0, x1, pts, mat, pat) {
    let ya = 1e9, yb = -1e9, za = 1e9, zb = -1e9;
    for (const p of pts) { if (p[0] < ya) ya = p[0]; if (p[0] > yb) yb = p[0]; if (p[1] < za) za = p[1]; if (p[1] > zb) zb = p[1]; }
    add(0, { pl: polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]).flat(), c: [(x0 + x1) * 0.5, (ya + yb) * 0.5, (za + zb) * 0.5], r: Math.hypot(x1 - x0, yb - ya, zb - za) * 0.5, mat, pat });
  }
  function ypr(y0, y1, pts, mat, pat) {
    let xa = 1e9, xb = -1e9, za = 1e9, zb = -1e9;
    for (const p of pts) { if (p[0] < xa) xa = p[0]; if (p[0] > xb) xb = p[0]; if (p[1] < za) za = p[1]; if (p[1] > zb) zb = p[1]; }
    add(0, { pl: polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]).flat(), c: [(xa + xb) * 0.5, (y0 + y1) * 0.5, (za + zb) * 0.5], r: Math.hypot(xb - xa, y1 - y0, zb - za) * 0.5, mat, pat });
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat) {
    add(1, { c: [cx, cy, (z0 + z1) * 0.5], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) * 0.5), mat });
  }
  function ell(cx, cy, cz, rx, ry, rz, mat) {
    add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat });
  }
  function grp(fn, s) { const og = gid, os = curStrong; gid = og || ++nid; curStrong = s || os; fn(); gid = og; curStrong = os; }

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0;
  function hit(p, X0, Y0) {
    let s;
    if (p.k === 0) {
      let lo = -1e9, hi = 1e9, bi = -1;
      const P0 = p.pl;
      for (let i = 0; i < P0.length; i += 4) {
        const den = P0[i] + P0[i + 1] + P0[i + 2];
        const num = P0[i + 3] - (P0[i] * X0 + P0[i + 1] * Y0);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi;
      const l = Math.hypot(P0[bi], P0[bi + 1], P0[bi + 2]);
      hnx = P0[bi] / l; hny = P0[bi + 1] / l; hnz = P0[bi + 2] / l;
    } else if (p.k === 1) {
      const q = p.q, ux = X0 - q[0], uy = Y0 - q[1], kk = q[5], w0 = q[4] - kk * q[2];
      const A = 2 - kk * kk, B = ux + uy - kk * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      const lo = Math.max(sa, q[2]), hi = Math.min(sb, q[3]);
      if (hi < lo) return false;
      if (sb >= q[3]) { s = q[3]; hnx = 0; hny = 0; hnz = 1; }
      else { s = sb; const x = ux + s, y = uy + s, r = q[4] + kk * (s - q[2]), l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e;
      const x = (X0 - c[0]) / e[0], y = (Y0 - c[1]) / e[1], z = -c[2] / e[2];
      const ex = 1 / e[0], ey = 1 / e[1], ez = 1 / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = X0 + s; hly = Y0 + s; hlz = s;
    return true;
  }

  function rasterPrims(cArr, lArr, dArr, oArr, hArr) {
    for (const p of prims) {
      const [bx, by] = iso(p.c[0], p.c[1], p.c[2]);
      const rx = K * p.r * 1.42 + 1, ry = K * p.r * 1.24 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(N - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(N - 3, Math.ceil(by + ry));
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * N + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dArr[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dArr[i] = dv; oArr[i] = p.id; hArr[i] = p.s ? 1 : 0;
          if (typeof r === "number") { cArr[i] = r; lArr[i] = M_WOOD_D[0]; }
          else { cArr[i] = r[shade(hnx * LX + hny * LY + hnz * LZ)]; lArr[i] = r[0]; }
        }
      }
    }
  }

  function buildStatic() {
    prims = []; nid = 0; gid = 0; curStrong = false;
    // Raised stone platform base
    box(0, 0, -2.0, 23.5, 19.5, 2.0, M_STONE, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return (Math.abs(y) > 15.5) ? ramp("#b4b4c6", 0.42) : M_STONE;
      return (Math.abs((x + y + 40) % 7) < 0.7 || Math.abs(z + 2) < 0.45) ? ramp("#56566a", 0.45) : M_STONE;
    });
    // Cedar plank wooden station walls (wide along X axis)
    const woodWall = (x, y, z) => {
      if (Math.abs(x) > 16.5 && Math.abs(y) > 11.2) return M_WOOD_D;
      return (z % 2.8) < 0.55 ? M_WOOD_D : M_WOOD;
    };
    box(0, 0, 10.5, 18.2, 12.8, 10.5, M_WOOD, woodWall);

    // Open ticket gate recessed entry on left-front (+y)
    box(-4.0, 12.9, 7.6, 7.2, 0.5, 7.6, M_WOOD_D, (x, y, z, nx, ny) => {
      if (ny > 0.5 && Math.abs(x + 4.0) < 5.8 && z < 13.8) {
        // Wooden ticket counter on left inside gate + silver wicket bars
        if (x < -5.2 && z < 6.4) return M_WOOD;
        if (x < -5.2 && z >= 6.4 && z < 9.5 && Math.abs((x + 10) % 1.8) < 0.5) return M_STONE;
        return BK;
      }
      return M_WOOD_D;
    });
    // Wooden waiting bench & glowing warm glass pane on right-front (+x) side
    box(18.4, 0, 10.2, 0.6, 6.2, 3.8, M_WOOD_D, (x, y, z, nx) => {
      if (nx > 0.5 && Math.abs(y) < 5.0 && Math.abs(z - 10.2) < 2.8) {
        if (Math.abs(y) < 0.45) return M_WOOD_D[0];
        return z > 10.5 ? GL[1] : GL[0];
      }
      return M_WOOD_D;
    });
    // Waiting bench outside right wall
    box(20.6, 0, 3.6, 1.4, 6.4, 0.6, M_WOOD);
    box(19.6, 0, 5.2, 0.4, 6.4, 1.4, M_WOOD_D);
    box(20.6, -4.8, 1.5, 0.6, 0.6, 1.5, M_WOOD_D);
    box(20.6, 4.8, 1.5, 0.6, 0.6, 1.5, M_WOOD_D);

    // Wide red pitched shingle roof along X axis
    grp(() => {
      const roofPat = (x, y, z, nx, ny) => {
        if (Math.abs(nx) > 0.8) {
          if (z > 32.5 - Math.abs(y) * 0.82) return M_RED;
          return woodWall(x, y, z);
        }
        if (z > 33.4) return M_RED_D;
        const row = Math.floor((z - 20) / 2.6);
        if (((z - 20) % 2.6) < 0.55) return M_RED_D;
        if (((x + (row & 1) * 2.5 + 40) % 5.0) < 0.55) return M_RED_D;
        return M_RED;
      };
      xpr(-20.4, 20.4, [[-15.6, 20.2], [15.6, 20.2], [0, 34.4]], M_RED, roofPat);
    }, true);

    // Central cream gable pediment projecting over left-front (+y) ticket gate
    grp(() => {
      ypr(4.0, 16.2, [[-12.2, 20.2], [4.2, 20.2], [-4.0, 32.8]], M_PLAST, (x, y, z, nx, ny) => {
        if (ny > 0.5 && (z > 30.8 - Math.abs(x + 4.0) * 1.45 || z < 21.6)) return M_RED;
        return M_PLAST;
      });
    }, true);

    // Round station clock bezel mounted under the gable apex
    ell(-4.0, 16.8, 25.0, 4.0, 1.2, 4.0, M_GOLD);
    ell(-4.0, 17.6, 25.0, 3.0, 0.7, 3.0, M_CLOCK);

    // Rooftop brass finial pole
    cyl(-4.0, 13.0, 32.0, 42.0, 0.7, 0.6, M_GOLD);
    ell(-4.0, 13.0, 42.6, 1.2, 1.2, 1.2, M_GOLD);

    // Cute green countryside bush at left platform edge
    grp(() => {
      ell(-19.2, 13.5, 3.2, 3.2, 3.2, 3.0, M_LEAF);
    }, true);

    rasterPrims(sCol, sLin, sDep, sOid, sHard);
  }

  function render(t) {
    col.set(sCol); lin.set(sLin); dep.set(sDep); oid.set(sOid); hard.set(sHard); buf.fill(0);
    const p = t / P;
    const glow = 0.5 + 0.5 * Math.sin(p * Math.PI * 2);

    // Glowing hanging station lamp inside ticket gate
    const [lx0, ly0] = iso(-3.5, 13.5, 11.4);
    const lx = Math.round(lx0), ly = Math.round(ly0);
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 3.5) {
        const px1 = lx + dx, py1 = ly + dy;
        if (px1 >= 2 && py1 >= 2 && px1 < N - 2 && py1 < N - 2) col[py1 * N + px1] = dy < 0 ? GL[2] : (glow > 0.4 ? GL[1] : GL[0]);
      }
    }

    // Ticking clock hands on round station clock face!
    const [cx0, cy0] = iso(-4.0, 18.2, 25.0);
    const minA = p * Math.PI * 2 - Math.PI * 0.5;
    const hrA = p * Math.PI * 0.5 - Math.PI * 0.8;
    for (let k = 0; k <= 3; k++) {
      const mx = Math.round(cx0 + Math.cos(minA) * k * 0.85), my = Math.round(cy0 + Math.sin(minA) * k * 0.85);
      if (mx >= 2 && my >= 2 && mx < N - 2 && my < N - 2) col[my * N + mx] = OUT;
    }
    for (let k = 0; k <= 2; k++) {
      const hx1 = Math.round(cx0 + Math.cos(hrA) * k * 0.85), hy1 = Math.round(cy0 + Math.sin(hrA) * k * 0.85);
      if (hx1 >= 2 && hy1 >= 2 && hx1 < N - 2 && hy1 < N - 2) col[hy1 * N + hx1] = M_RED[1];
    }

    // Fluttering blue wind pennant mounted on finial pole
    for (let dx = 0; dx < 12; dx++) {
      const wave = Math.sin(p * Math.PI * 2 - dx * 0.55) * (dx * 0.18);
      const h = Math.max(1.0, 4.4 - dx * 0.30);
      for (let dz = 0; dz < h; dz++) {
        const [fx0, fy0] = iso(-4.0 + dx * 0.9, 13.0 + wave, 40.5 - dz + wave * 0.5);
        const fx = Math.round(fx0), fy = Math.round(fy0);
        if (fx >= 2 && fy >= 2 && fx < N - 2 && fy < N - 2) {
          col[fy * N + fx] = dz < 1.1 ? GL[1] : M_FLAG[3];
          oid[fy * N + fx] = 90;
          dep[fy * N + fx] = 999;
        }
      }
    }

    const near = [-1, 1, -N, N];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (!col[i]) continue;
        let c = col[i];
        for (let k = 0; k < 4; k++) {
          const j = i + near[k];
          if (col[j] && oid[j] !== oid[i] && oid[j] < 90 && oid[i] < 90 && dep[j] > dep[i] + (hard[j] ? 0.6 : 6.0)) { c = lin[j]; break; }
        }
        buf[i] = c;
      }
    }
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        if (col[i]) continue;
        if (col[i - 1] || col[i + 1] || col[i - N] || col[i + N]) buf[i] = OUT;
      }
    }

    px.set(buf);
    ctx.putImageData(img, 0, 0);
  }

  buildStatic();
  return function(frame = 0) {
    render(((Math.floor(frame) % P) + P) % P);
    return canvas;
  };
})();
return bld_train_station_mini_iso;
}
]);
