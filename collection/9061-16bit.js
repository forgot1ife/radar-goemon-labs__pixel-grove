window.pixelBatch("9061-16bit",[
function(){
const sport_basketball_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

  function pack(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = pack("#251728");
  const SK = pack("#3a1b24");
  const SH1 = pack("#4f4866");
  const SH2 = pack("#746e8f");
  const RAMP = [
    pack("#6c1f14"),
    pack("#9e2e16"),
    pack("#cf4b19"),
    pack("#ee6b1f"),
    pack("#fa902c"),
    pack("#ffb94a"),
    pack("#ffe39a")
  ];
  const RIM = pack("#ffaa48");
  const SPARK = pack("#fff5cf");

  const PERIOD = 24;
  // Bounce height, squash factor, and seam roll angle per frame
  const PH = [];
  for (let i = 0; i < PERIOD; i++) {
    const u = i / PERIOD;
    let cy, sx, sy, shw;
    if (u < 0.78) {
      // Parabolic flight arc from bounce up and back down
      const p = u / 0.78;
      const arch = 4 * p * (1 - p);
      cy = 39.0 - arch * 13.5;
      const vel = Math.abs(1 - 2 * p);
      sx = 18.2 - vel * 0.8;
      sy = 18.2 + vel * 1.0;
      shw = 15.5 - arch * 6.5;
    } else {
      // Crisp floor impact squash and recoil
      const p = (u - 0.78) / 0.22;
      const sq = Math.sin(p * Math.PI);
      cy = 40.0 + sq * 3.2;
      sx = 18.2 + sq * 2.8;
      sy = 18.2 - sq * 2.8;
      shw = 15.5 + sq * 4.0;
    }
    PH.push({ cy, sx, sy, shw, spin: u * Math.PI * 2 });
  }

  function hash2(x, y) {
    let h = (x * 374761393 + y * 668265263) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) & 15;
  }

  function seamDist(nx, ny, nz, spin) {
    // Rotate sphere coordinates slightly around X and Z for lively dribble spin
    const cs = Math.cos(spin * 0.35), sn = Math.sin(spin * 0.35);
    const ry = ny * cs - nz * sn;
    const rz = ny * sn + nz * cs;
    const rx = nx;
    const eq = Math.abs(ry);
    const mer = Math.abs(rx);
    const curveL = Math.abs((rx + 0.56) * (rx + 0.56) * 0.85 + ry * ry * 0.28 - 0.14) * 1.45;
    const curveR = Math.abs((rx - 0.56) * (rx - 0.56) * 0.85 + ry * ry * 0.28 - 0.14) * 1.45;
    const wingL = Math.abs(Math.hypot(rx + 0.92, ry) - 0.62);
    const wingR = Math.abs(Math.hypot(rx - 0.92, ry) - 0.62);
    // Keep front-facing bands readable
    const arcSide = Math.min(wingL, wingR);
    void rz;
    void curveL;
    void curveR;
    return Math.min(eq, mer, arcSide);
  }

  function render(f) {
    out.fill(0);
    layer.fill(0);
    const st = PH[f];
    const cx = 34;
    const cy = st.cy;
    const rx = st.sx;
    const ry = st.sy;

    // Opaque checkered contact shadow on ground level
    const shCx = 34, shCy = 61;
    const shRx = Math.round(st.shw);
    const shRy = Math.max(2, Math.round(st.shw * 0.21));
    for (let y = shCy - shRy; y <= shCy + shRy; y++) {
      for (let x = shCx - shRx; x <= shCx + shRx; x++) {
        if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
        const ux = (x - shCx) / shRx;
        const uy = (y - shCy) / shRy;
        const d2 = ux * ux + uy * uy;
        if (d2 > 1) continue;
        if (d2 < 0.48) {
          out[y * N + x] = SH1;
        } else if (((x + y) & 1) === 0 || (st.cy > 41 && d2 < 0.78)) {
          out[y * N + x] = SH2;
        }
      }
    }

    // Small kinetic air ticks during fast drop and rebound
    if (f === 0 || f === 1 || f === 17 || f === 18) {
      const ly = Math.round(cy - ry - 4);
      const pts = f < 10
        ? [[22, ly + 8], [22, ly + 11], [46, ly + 8], [46, ly + 11]]
        : [[19, ly - 1], [19, ly + 2], [49, ly - 1], [49, ly + 2]];
      for (const [px, py] of pts) {
        if (px > 3 && py > 3 && px < N - 4 && py < N - 4) out[py * N + px] = RIM;
      }
    }

    // Main basketball body onto layer for crisp 2px outline
    const x0 = Math.max(3, Math.floor(cx - rx - 1));
    const x1 = Math.min(N - 4, Math.ceil(cx + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1));
    const y1 = Math.min(N - 4, Math.ceil(cy + ry + 1));
    const lx = -0.42, ly = -0.52, lz = 0.74;

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const nz = Math.sqrt(1 - r2);
        const ndl = nx * lx + ny * ly + nz * lz;
        // Subtle pebbled leather texture jitter
        const grain = (hash2(x + (f >> 2), y) < 3 ? -0.07 : 0);
        const warmBounce = ny > 0.55 ? 0.08 * (ny - 0.55) : 0;
        let lit = 0.24 + 0.82 * Math.max(0, ndl) + grain + warmBounce;
        if (r2 > 0.86 && ndl > 0.15) lit += 0.06;

        const sd = seamDist(nx, ny, nz, st.spin);
        // Tight groove width scaled cleanly for 68px pixels
        const groove = sd < 0.052;
        const edgeHi = sd >= 0.052 && sd < 0.105 && (ny < 0 || nx < 0);

        if (groove) {
          layer[y * N + x] = (ndl > 0.35 && sd > 0.025) ? SK : K;
        } else {
          let idx = Math.floor(lit * (RAMP.length - 1));
          if (idx < 0) idx = 0;
          if (idx > RAMP.length - 1) idx = RAMP.length - 1;
          // Ordered crispness around the highlight cap
          if (ndl > 0.96 && r2 < 0.45) idx = 6;
          else if (idx === 6) idx = 5;
          let col = RAMP[idx];
          if (edgeHi && idx >= 2 && idx <= 4) col = RAMP[idx + 1];
          // Pinpoint specular sparkle near upper-left
          if (Math.hypot(nx + 0.40, ny + 0.45) < 0.09) col = SPARK;
          layer[y * N + x] = col;
        }
      }
    }

    // Crisp impact shock ticks right at bounce bottom
    if (f === 20 || f === 21 || f === 22) {
      const sp = f === 21 ? 2 : 0;
      const sy = 57;
      for (const side of [-1, 1]) {
        const bx = 34 + side * (22 + sp);
        out[sy * N + bx] = SPARK;
        out[(sy - 1) * N + bx + side] = RIM;
        out[(sy + 1) * N + bx + side] = RIM;
      }
    }

    // Stamp outline and basketball pixels
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (layer[i]) {
          out[i] = layer[i];
          continue;
        }
        let near = false;
        for (let dy = -1; dy <= 1 && !near; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (Math.abs(dx) + Math.abs(dy) === 2) continue;
            const nx = x + dx, ny = y + dy;
            if (nx >= 0 && ny >= 0 && nx < N && ny < N && layer[ny * N + nx]) {
              near = true;
              break;
            }
          }
        }
        if (near) out[i] = K;
      }
    }
    // Second cardinal bevel pixel strictly adjacent to basketball layer pixels (no cascading!)
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
        const i = y * N + x;
        if (out[i] !== 0 || y <= cy + 4) continue;
        const fromL = (x > 3 && layer[i - 1] === 0 && out[i - 1] === K && x > 34);
        const fromR = (x < N - 4 && layer[i + 1] === 0 && out[i + 1] === K && x < 34);
        const fromT = (y > 3 && layer[i - N] === 0 && out[i - N] === K && y > cy + 10);
        if ((fromL && layer[i - 2]) || (fromR && layer[i + 2]) || (fromT && layer[i - 2 * N])) {
          out[i] = K;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return sport_basketball_16bit;
},
function(){
const sport_baseball_glove_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const L = [c32("#3d1a12"), c32("#5e2918"), c32("#8a4122"), c32("#b55c2e"), c32("#d88246"), c32("#f2b77e")];
  const LACE = [c32("#6b3818"), c32("#a8652c"), c32("#dea058"), c32("#f7d090")];
  const BALL = [c32("#878ea8"), c32("#b9c0d6"), c32("#dde2f0"), c32("#f4f6fc"), c32("#ffffff")];
  const RED = [c32("#96182a"), c32("#d42636"), c32("#ff5f68")];
  const STUD = [c32("#696b7c"), c32("#c4c7d9"), c32("#ffffff")];
  const SPARK = c32("#ffe885");

  const PERIOD = 36;

  function clearBuf() { buf.fill(0); }

  function put(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = col;
  }

  function commit(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (buf[i]) out[i] = buf[i];
    }
    clearBuf();
  }

  function capsule(x0, y0, x1, y1, r0, r1, ramp) {
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const pad = Math.max(r0, r1) + 1;
    const minx = Math.floor(Math.min(x0, x1) - pad);
    const maxx = Math.ceil(Math.max(x0, x1) + pad);
    const miny = Math.floor(Math.min(y0, y1) - pad);
    const maxy = Math.ceil(Math.max(y0, y1) + pad);
    for (let y = miny; y <= maxy; y++) {
      for (let x = minx; x <= maxx; x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len2));
        const px = x0 + dx * t, py = y0 + dy * t;
        const r = r0 + (r1 - r0) * t;
        const ex = (x - px) / r, ey = (y - py) / r;
        const d2 = ex * ex + ey * ey;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const lit = 0.16 + 0.84 * Math.max(0, -0.45 * ex - 0.55 * ey + 0.70 * nz);
        const idx = Math.max(0, Math.min(ramp.length - 1, Math.floor(lit * ramp.length)));
        put(x, y, ramp[idx]);
      }
    }
  }

  function seg(x0, y0, x1, y1, col, dash) {
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= steps; i++) {
      if (dash && (i % dash) >= dash - 1) continue;
      put(x0 + (x1 - x0) * i / steps, y0 + (y1 - y0) * i / steps, col);
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const col = fn(nx, ny, Math.sqrt(1 - d2), x, y);
        if (col) put(x, y, col);
      }
    }
  }

  function drawBaseball(cx, cy, r, spin) {
    clearBuf();
    ell(cx, cy, r, r, (nx, ny, nz) => {
      const lit = 0.18 + 0.88 * Math.max(0, -0.46 * nx - 0.52 * ny + 0.72 * nz);
      let idx = Math.max(0, Math.min(BALL.length - 1, Math.floor(lit * (BALL.length - 0.1))));
      if (Math.hypot(nx + 0.36, ny + 0.38) < 0.22) idx = 4;

      // Two sweeping classic red baseball stitch seams with gentle spin shift
      const sx = nx * Math.cos(spin) - nz * Math.sin(spin);
      const sy = ny;
      const seamA = Math.abs(Math.hypot(sx + 0.92, sy + 0.08) - 0.84);
      const seamB = Math.abs(Math.hypot(sx - 0.88, sy - 0.12) - 0.86);
      const near = Math.min(seamA, seamB);
      if (near < 0.065) {
        const t = Math.atan2(sy, sx + (seamA < seamB ? 0.92 : -0.88));
        const tick = Math.abs(Math.sin(t * 14)) > 0.68;
        if (near < 0.032 || tick) {
          return lit > 0.58 ? RED[1] : RED[0];
        }
      }
      // Subtle red stitch halo highlight on bright top side
      if (near < 0.095 && Math.abs(Math.sin((sy + sx) * 20)) > 0.82) return RED[2];
      return BALL[idx];
    });
    // Pinpoint crisp specular
    put(cx - r * 0.36, cy - r * 0.38, BALL[4]);
    commit(K);
  }

  function render(f) {
    out.fill(0);
    clearBuf();

    // Animation curve: snug -> anticipate dip -> pop up -> float -> drop back
    let ballLift = 0;
    let gloveDy = 0;
    let spin = 0.08;
    let showPop = 0;
    if (f >= 6 && f < 10) {
      const p = (f - 6) / 4;
      ballLift = -2.0 * Math.sin(p * Math.PI * 0.5);
      gloveDy = 1.5 * Math.sin(p * Math.PI * 0.5);
    } else if (f >= 10 && f < 28) {
      const p = (f - 10) / 18;
      ballLift = -2.0 * (1 - p) + Math.sin(p * Math.PI) * 14.5;
      gloveDy = (1 - p) * 1.5 - Math.sin(p * Math.PI) * 1.2;
      spin = 0.08 + p * 1.15;
      if (p > 0.25 && p < 0.72) showPop = 1;
    } else if (f >= 28 && f < 32) {
      const p = (f - 28) / 4;
      ballLift = -Math.sin(p * Math.PI) * 1.6;
      gloveDy = Math.sin(p * Math.PI) * 1.8;
      spin = 0.08;
    }
    const gy = Math.round(gloveDy);

    // 1. Back webbing straps between thumb and index finger
    capsule(18, 28 + gy, 29, 17 + gy, 2.2, 2.2, L);
    capsule(16, 33 + gy, 31, 22 + gy, 2.0, 2.0, L);
    // Crisscross tan rawhide basket web lacing
    seg(19, 25 + gy, 26, 28 + gy, LACE[2]);
    seg(22, 21 + gy, 29, 24 + gy, LACE[3]);
    seg(25, 19 + gy, 21, 29 + gy, LACE[1]);
    seg(28, 21 + gy, 24, 31 + gy, LACE[2]);
    commit(K);

    // 2. Four sturdy padded fingers fanning at upper-right
    const fingers = [
      [33, 30 + gy, 34, 13 + gy, 5.4, 4.4],
      [40, 32 + gy, 44, 14 + gy, 5.5, 4.5],
      [45, 36 + gy, 53, 19 + gy, 5.2, 4.2],
      [48, 41 + gy, 57, 29 + gy, 4.7, 3.8]
    ];
    for (let k = fingers.length - 1; k >= 0; k--) {
      const [x0, y0, x1, y1, r0, r1] = fingers[k];
      capsule(x0, y0, x1, y1, r0, r1, L);
      // Light finger ridge & dark crease
      seg(x0 - 1, y0 - 2, x1 - 1, y1 + 1, L[5], 3);
      if (k > 0) {
        seg(x0 - 3, y0 - 2, x1 - 3, y1 + 5, L[0]);
      }
      // Rawhide tip lace stitch
      put(x1 - 1, y1 + 1, LACE[3]);
      put(x1, y1 + 2, LACE[2]);
      commit(K);
    }

    // Top fingertip lacing connecting the fingers
    seg(35, 13 + gy, 43, 14 + gy, LACE[2]);
    seg(36, 12 + gy, 42, 13 + gy, LACE[3]);
    seg(45, 15 + gy, 52, 20 + gy, LACE[2]);
    seg(46, 14 + gy, 51, 19 + gy, LACE[3]);
    seg(54, 21 + gy, 57, 28 + gy, LACE[2]);
    commit(K);

    // 3. Curved thumb stall on left side
    capsule(21, 47 + gy, 13, 30 + gy, 6.2, 4.7, L);
    seg(19, 44 + gy, 12, 31 + gy, L[5]);
    seg(21, 46 + gy, 16, 30 + gy, L[0]);
    commit(K);

    // 4. Main palm & deep cupped pocket
    ell(34, 41 + gy, 17, 13, (nx, ny, nz) => {
      // Darken inside center pocket dynamically when ball rests or lifts
      const pDist = Math.hypot((nx + 0.08) * 1.1, (ny + 0.14) * 1.15);
      const depth = ballLift > 2 ? 0.42 : 0.28;
      if (pDist < 0.72) {
        const s = pDist / 0.72;
        const lit = 0.08 + s * depth;
        return L[Math.min(2, Math.floor(lit * L.length))];
      }
      const lit = 0.18 + 0.80 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.70 * nz);
      return L[Math.max(0, Math.min(L.length - 1, Math.floor(lit * L.length)))];
    });
    // Leather heel crease & outer stitching along cuff
    seg(22, 46 + gy, 30, 50 + gy, L[0]);
    seg(39, 50 + gy, 48, 45 + gy, L[0]);
    seg(23, 48 + gy, 29, 51 + gy, LACE[2], 2);
    seg(40, 51 + gy, 47, 46 + gy, LACE[2], 2);
    commit(K);

    // 5. Sturdy wrist strap & stitched cuff at bottom
    ell(35, 54 + gy, 14, 6.8, (nx, ny, nz) => {
      const lit = 0.22 + 0.78 * Math.max(0, -0.40 * nx - 0.58 * ny + 0.70 * nz);
      if (Math.abs(ny + 0.35) < 0.18) return L[4];
      return L[Math.max(0, Math.min(L.length - 1, Math.floor(lit * L.length)))];
    });
    seg(24, 52 + gy, 46, 52 + gy, LACE[2], 2);
    seg(24, 57 + gy, 46, 57 + gy, LACE[1], 2);
    // Metal snap button on strap
    ell(26, 54 + gy, 2.3, 2.2, (nx, ny) => {
      if (nx < -0.1 && ny < -0.1) return STUD[2];
      return nx + ny > 0.3 ? STUD[0] : STUD[1];
    });
    commit(K);

    // 6. Hardball floating or nestled in glove pocket
    const bx = 33;
    const by = Math.round(35 + gy * 0.4 - ballLift);
    drawBaseball(bx, by, 10.6, spin);

    // 7. Tiny front thumb-rim overlapping bottom edge of ball when tucked in
    if (ballLift < 4) {
      capsule(24, 49 + gy, 16, 40 + gy, 4.6, 3.6, L);
      seg(24, 48 + gy, 17, 40 + gy, L[4]);
      seg(23, 50 + gy, 32, 52 + gy, LACE[2], 2);
      commit(K);
    }

    // Playful tiny pop lines and glint when ball peaks
    if (showPop) {
      const sy = by - 12;
      if (sy >= 4) {
        out[sy * N + bx - 10] = SPARK;
        out[(sy + 1) * N + bx - 11] = SPARK;
        out[sy * N + bx + 10] = SPARK;
        out[(sy + 1) * N + bx + 11] = SPARK;
        if (f >= 16 && f <= 21) {
          out[(sy - 1) * N + bx] = BALL[4];
          out[(sy + 1) * N + bx] = BALL[4];
          out[sy * N + bx - 1] = SPARK;
          out[sy * N + bx + 1] = SPARK;
          out[sy * N + bx] = BALL[4];
        }
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return sport_baseball_glove_16bit;
},
function(){
const sport_pingpong_set_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function hex(s) {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = hex("#251728");
  const T_DARK = hex("#133266");
  const T_MID = hex("#1d57a3");
  const T_BRI = hex("#2e7bd1");
  const T_HI = hex("#58a4eb");
  const SIDE_L = hex("#1f2e4a");
  const SIDE_R = hex("#141e33");
  const TRIM_R = hex("#b82c38");
  const TRIM_HI = hex("#e3535a");
  const WHITE = hex("#ffffff");
  const W_DIM = hex("#d8e4f2");
  const NET_A = hex("#eef4fc");
  const NET_B = hex("#a8bad4");
  const POST_D = hex("#38425c");
  const POST_M = hex("#6c7999");
  const POST_H = hex("#bac7e0");
  const BALL = [hex("#8f2c0e"), hex("#cf4d16"), hex("#f57922"), hex("#ffa838"), hex("#ffd87a"), hex("#fff6cc")];
  const SHAD = hex("#0f244a");
  const RING = hex("#fff1b8");

  const PERIOD = 36;

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function poly(buf, pts, fn) {
    let miny = 999, maxy = -999;
    for (const p of pts) {
      if (p[1] < miny) miny = p[1];
      if (p[1] > maxy) maxy = p[1];
    }
    for (let y = Math.floor(miny); y <= Math.ceil(maxy); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(buf, x, y, c);
        }
      }
    }
  }

  function line(buf, x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n);
      const y = Math.round(y0 + (y1 - y0) * i / n);
      px(buf, x, y, c);
      if (w > 1) {
        px(buf, x, y + 1, c);
        if (w > 2) px(buf, x + 1, y, c);
      }
    }
  }

  function flushLayer(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmp[i]) out[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawBall(cx, cy, r, stretchX, stretchY) {
    tmp.fill(0);
    const rx = r * stretchX, ry = r * stretchY;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const lit = 0.22 + 0.85 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.70 * nz);
        let idx = Math.max(0, Math.min(BALL.length - 1, Math.floor(lit * (BALL.length - 0.2))));
        if (Math.hypot(nx + 0.36, ny + 0.38) < 0.24) idx = 5;
        else if (idx === 5) idx = 4;
        px(tmp, x, y, BALL[idx]);
      }
    }
    flushLayer(K);
  }

  // Table geometry: crisp isometric slice
  const TL = [28, 30];
  const TR = [61, 41];
  const BR = [40, 56];
  const BL = [7, 45];

  function drawTable(shadowX, shadowY, shadowR, bounceFlash) {
    tmp.fill(0);
    // Front-left bevel apron
    poly(tmp, [BL, BR, [BR[0], BR[1] + 5], [BL[0], BL[1] + 5]], (x, y) => {
      if (y <= BL[1] + (x - BL[0]) * (BR[1] - BL[1]) / (BR[0] - BL[0]) + 1.5) return TRIM_HI;
      return SIDE_L;
    });
    // Front-right bevel apron
    poly(tmp, [BR, TR, [TR[0], TR[1] + 5], [BR[0], BR[1] + 5]], (x, y) => {
      if (y <= BR[1] + (x - BR[0]) * (TR[1] - BR[1]) / (TR[0] - BR[0]) + 1.5) return TRIM_R;
      return SIDE_R;
    });
    // Table leg hints underneath front corner for 16bit depth
    poly(tmp, [[37, 60], [43, 60], [43, 63], [37, 63]], SIDE_R);
    poly(tmp, [[9, 49], [14, 51], [14, 55], [9, 53]], SIDE_R);
    poly(tmp, [[54, 46], [59, 44], [59, 48], [54, 50]], SIDE_R);

    // Top blue playing surface with crisp gradient lighting
    poly(tmp, [TL, TR, BR, BL], (x, y) => {
      const k = (x - 7) * 0.012 + (56 - y) * 0.018;
      if (k > 0.72) return T_HI;
      if (k > 0.42) return T_BRI;
      if (k > 0.2) return T_MID;
      return T_DARK;
    });

    // Crisp white painted boundary & center lines
    line(tmp, TL[0] + 1, TL[1] + 1, TR[0] - 2, TR[1], W_DIM, 1);
    line(tmp, TR[0] - 2, TR[1], BR[0], BR[1] - 1, WHITE, 1);
    line(tmp, BR[0], BR[1] - 1, BL[0] + 2, BL[1] - 1, WHITE, 2);
    line(tmp, BL[0] + 2, BL[1] - 1, TL[0] + 1, TL[1] + 1, W_DIM, 1);
    // Center line running perpendicular to net
    line(tmp, 18, 37, 50, 48, W_DIM, 1);

    // Contact shadow dot on table directly under bouncing ball
    const sr = Math.max(2, Math.round(shadowR));
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -sr; dx <= sr; dx++) {
        if ((dx * dx) / (sr * sr) + (dy * dy) / 4 > 1) continue;
        const sx = Math.round(shadowX + dx), sy = Math.round(shadowY + dy);
        if (sx >= 11 && sx <= 57 && sy >= 33 && sy <= 53) {
          if (((sx + sy) & 1) === 0 || (dx * dx) < (sr * sr * 0.35)) px(tmp, sx, sy, SHAD);
        }
      }
    }

    // Crisp bounce ring ripple right at table impact frames
    if (bounceFlash > 0) {
      const rx = bounceFlash === 1 ? 3 : 5;
      const ry = bounceFlash === 1 ? 1 : 2;
      for (let a = 0; a < 16; a++) {
        const ang = (a / 16) * Math.PI * 2;
        px(tmp, shadowX + Math.cos(ang) * rx, shadowY + Math.sin(ang) * ry, RING);
      }
    }

    flushLayer(K);
  }

  // Net runs diagonally across table middle
  const N0 = [23, 50];
  const N1 = [45, 35];
  const NET_H = 14;

  function drawNet(waveShift) {
    tmp.fill(0);
    // Metal posts on left and right edges
    for (const [bx, by] of [N0, N1]) {
      for (let dy = -NET_H - 1; dy <= 3; dy++) {
        px(tmp, bx - 1, by + dy, POST_D);
        px(tmp, bx, by + dy, POST_H);
        px(tmp, bx + 1, by + dy, POST_M);
      }
      // Small horizontal clamp plate
      px(tmp, bx - 2, by + 2, POST_D);
      px(tmp, bx + 2, by + 2, POST_D);
      px(tmp, bx - 1, by + 1, POST_H);
    }

    // Translucent-looking crisscross pixel mesh (pure opaque white/slate strings)
    const steps = 24;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const bx = N0[0] + (N1[0] - N0[0]) * t;
      const by = N0[1] + (N1[1] - N0[1]) * t;
      const sag = Math.sin(t * Math.PI) * 1.1;
      for (let h = 1; h < NET_H - 1; h++) {
        const x = Math.round(bx);
        const y = Math.round(by - h + sag);
        // True open mesh pattern: show blue table right through holes!
        const grid = ((i + h + waveShift) % 3 === 0) || (h % 3 === 0 && i % 2 === 0);
        if (grid) {
          px(tmp, x, y, (i + h) % 2 ? NET_A : NET_B);
        }
      }
      // Bottom cord
      px(tmp, Math.round(bx), Math.round(by + sag * 0.4), NET_B);
    }

    // Crisp solid white top tape ribbon
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bx = Math.round(N0[0] + (N1[0] - N0[0]) * t);
      const sag = Math.sin(t * Math.PI) * 1.1;
      const ty = Math.round(N0[1] + (N1[1] - N0[1]) * t - NET_H + sag);
      px(tmp, bx, ty, WHITE);
      px(tmp, bx, ty + 1, WHITE);
      px(tmp, bx, ty + 2, NET_B);
    }
    flushLayer(K);
  }

  function render(f) {
    out.fill(0);
    // Ping-pong ball loops cleanly left -> over net -> right -> over net -> left
    const half = PERIOD / 2;
    const goRight = f < half;
    const p = goRight ? f / half : (f - half) / half;
    const xL = 19, yL = 41;
    const xR = 49, yR = 44;
    const bx = goRight ? xL + (xR - xL) * p : xR + (xL - xR) * p;
    const groundY = goRight ? yL + (yR - yL) * p : yR + (yL - yR) * p;
    const arc = Math.sin(p * Math.PI);
    const by = groundY - arc * 26;
    const squash = p < 0.09 || p > 0.91;
    const sx = squash ? 1.18 : 0.97 + arc * 0.05;
    const sy = squash ? 0.84 : 1.03 - arc * 0.05;
    const shadowR = 4.6 - arc * 2.2;
    const flash = (f === 0 || f === half) ? 1 : ((f === 1 || f === half + 1) ? 2 : 0);

    drawTable(bx, groundY + 1, shadowR, flash);

    // Subtle tiny curved motion trail dots behind the flying ball
    const dir = goRight ? -1 : 1;
    if (arc > 0.32) {
      const tx1 = bx + dir * 6, ty1 = by + (p < 0.5 ? 5 : -3);
      const tx2 = bx + dir * 11, ty2 = by + (p < 0.5 ? 9 : -4);
      px(out, tx1, ty1, RING);
      px(out, tx2, ty2, NET_B);
    }

    // Painter depth sorting: behind net vs in front of net
    if (goRight) {
      drawNet(p > 0.45 && p < 0.55 ? 1 : 0);
      drawBall(bx, by, 4.9, sx, sy);
    } else {
      drawBall(bx, by, 4.9, sx, sy);
      drawNet(p > 0.45 && p < 0.55 ? 1 : 0);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return sport_pingpong_set_16bit;
},
function(){
const sport_badminton_racket_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function col(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = col("#251728");
  const BLUE = [col("#152c5c"), col("#204f9e"), col("#3a80d9"), col("#7bb9f7"), col("#cde8ff")];
  const RED = [col("#8f1c2e"), col("#d62d3e"), col("#ff7078")];
  const GRIP = [col("#2b3648"), col("#4d627d"), col("#d6dfed"), col("#ffffff")];
  const STR_A = col("#dce4f2");
  const STR_B = col("#9aa8c4");
  const CORK = [col("#a68c74"), col("#dfd0b8"), col("#f7f0e2"), col("#ffffff")];
  const FEA = [col("#8f9ab8"), col("#c2cbe0"), col("#e6ecf7"), col("#ffffff")];
  const TEAL = col("#2db89a");
  const WISP = col("#d9f2ff");

  const PERIOD = 36;

  function dot(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function seg(buf, x0, y0, x1, y1, c, r) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t;
      const cy = y0 + (y1 - y0) * t;
      if (!r || r <= 0.6) {
        dot(buf, cx, cy, c);
      } else {
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            if (dx * dx + dy * dy <= r * r) dot(buf, cx + dx, cy + dy, c);
          }
        }
      }
    }
  }

  function commit(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmp[i]) out[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawRacket(tiltShift) {
    // Diagonal sleek racket from bottom-left grip to upper-right head
    const ang = -Math.PI * 0.25 + tiltShift;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = -uy, vy = ux;
    const hx = 43, hy = 25; // head center
    const rx = 13.5, ry = 10.6;

    tmp.fill(0);

    // 1. Open crisp diamond-grid string bed inside the oval frame
    for (let v = -ry + 2; v <= ry - 2; v += 0.5) {
      for (let u = -rx + 2; u <= rx - 2; u += 0.5) {
        if ((u * u) / ((rx - 1.2) * (rx - 1.2)) + (v * v) / ((ry - 1.2) * (ry - 1.2)) > 1) continue;
        const iu = Math.round((u + rx) / 3.4);
        const iv = Math.round((v + ry) / 3.4);
        const onU = Math.abs((u + rx) - iu * 3.4) < 0.38;
        const onV = Math.abs((v + ry) - iv * 3.4) < 0.38;
        if (onU || onV) {
          const px = hx + u * ux + v * vx;
          const py = hy + u * uy + v * vy;
          dot(out, px, py, (onU && onV) ? STR_A : ((iu + iv) & 1 ? STR_A : STR_B));
        }
      }
    }

    // 2. Slim oval metallic blue frame
    const steps = 96;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const u = Math.cos(a) * rx;
      const v = Math.sin(a) * ry;
      const x = hx + u * ux + v * vx;
      const y = hy + u * uy + v * vy;
      const lit = -0.45 * Math.cos(a + ang) - 0.55 * Math.sin(a + ang);
      let c = BLUE[1];
      if (lit > 0.45) c = BLUE[4];
      else if (lit > 0.15) c = BLUE[3];
      else if (lit > -0.25) c = BLUE[2];
      else c = BLUE[0];
      seg(tmp, x, y, x, y, c, 1.35);
      // Small bright rim highlight at top-left shoulder
      if (a > 2.2 && a < 3.4) dot(tmp, x - 0.5, y - 0.5, BLUE[4]);
    }
    // Red side bumper accent strips on racket head
    for (const a of [0.3, 0.45, 0.6, 3.0, 3.15, 3.3]) {
      const u = Math.cos(a) * (rx + 0.3);
      const v = Math.sin(a) * (ry + 0.3);
      dot(tmp, hx + u * ux + v * vx, hy + u * uy + v * vy, RED[1]);
    }

    // 3. T-joint throat & ultra-sleek shaft
    const tx = hx - ux * rx;
    const ty = hy - uy * rx;
    const sx = hx - ux * 29.5;
    const sy = hy - uy * 29.5;
    seg(tmp, tx, ty, sx, sy, BLUE[1], 1.1);
    seg(tmp, tx - vx * 0.5, ty - vy * 0.5, sx - vx * 0.5, sy - vy * 0.5, BLUE[3], 0.5);
    // Red decorative throat collar
    seg(tmp, tx - ux * 2.5, ty - uy * 2.5, tx - ux * 4.2, ty - uy * 4.2, RED[1], 1.5);
    dot(tmp, tx - ux * 3 - vx * 0.8, ty - uy * 3 - vy * 0.8, RED[2]);
    // Metallic throat cone
    seg(tmp, sx + ux * 1.6, sy + uy * 1.6, sx - ux * 2.2, sy - uy * 2.2, BLUE[0], 1.9);
    seg(tmp, sx + ux * 1.4 - vx * 0.8, sy + uy * 1.4 - vy * 0.8, sx - ux * 2.0 - vx * 0.8, sy - uy * 2.0 - vy * 0.8, BLUE[3], 0.7);

    // 4. Cushioned wrapped handle grip with spiral stripe
    const gx0 = hx - ux * 31.5;
    const gy0 = hy - uy * 31.5;
    const gx1 = hx - ux * 44.0;
    const gy1 = hy - uy * 44.0;
    const gSteps = 32;
    for (let i = 0; i <= gSteps; i++) {
      const t = i / gSteps;
      const cx = gx0 + (gx1 - gx0) * t;
      const cy = gy0 + (gy1 - gy0) * t;
      for (let w = -2.6; w <= 2.6; w += 0.5) {
        const stripe = ((i + Math.round(w * 2)) % 6) < 2;
        let c = stripe ? GRIP[0] : (w < -0.6 ? GRIP[3] : (w < 1.1 ? GRIP[2] : GRIP[1]));
        dot(tmp, cx + vx * w, cy + vy * w, c);
      }
    }
    // Blue end-cap knob at bottom of grip
    seg(tmp, gx1, gy1, gx1 - ux * 2.0, gy1 - uy * 2.0, BLUE[1], 2.9);
    seg(tmp, gx1 - vx * 1.2, gy1 - vy * 1.2, gx1 - ux * 1.5 - vx * 1.2, gy1 - uy * 1.5 - vy * 1.2, BLUE[3], 0.9);

    commit(K);
  }

  function drawShuttle(cx, cy, tilt, flutter) {
    tmp.fill(0);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rot = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];

    // 1. Overlapping white flared feather skirt (drawn fanning upward-left)
    const numF = 5;
    for (let i = 0; i < numF; i++) {
      const spread = (i - (numF - 1) / 2) * 0.34;
      const sway = Math.sin(flutter + i * 1.1) * (i === 0 || i === numF - 1 ? 1.1 : 0.4);
      const bx = -1 + Math.sin(spread) * 3.0;
      const by = Math.cos(spread) * 2.8 - 1;
      const tx = Math.sin(spread) * 11.2 + sway;
      const ty = -14.8 + Math.abs(spread) * 2.2;
      const p0 = rot(bx, by);
      const p1 = rot(tx, ty);
      const wBase = 1.6;
      const wTip = 2.6;
      // Feather vane body
      for (let s = 0; s <= 18; s++) {
        const t = s / 18;
        const px = p0[0] + (p1[0] - p0[0]) * t;
        const py = p0[1] + (p1[1] - p0[1]) * t;
        const half = wBase + (wTip - wBase) * t;
        for (let k = -half; k <= half; k += 0.6) {
          const nx = -sa * k, ny = ca * k;
          let c = FEA[2];
          if (Math.abs(k) < 0.45) c = FEA[3];
          else if (k > 0.7 || i === numF - 1) c = FEA[1];
          if (t < 0.28) c = FEA[0];
          if (i % 2 === 1 && k > 0.9) c = FEA[0];
          dot(tmp, px + nx, py + ny, c);
        }
      }
      // Subtle notched feather shaft dot near rim
      dot(tmp, p1[0], p1[1], FEA[3]);
    }

    // Horizontal green & white nylon binding rings across feather stems
    for (let u = -4.2; u <= 4.2; u += 0.5) {
      const p = rot(u, -2.5);
      dot(tmp, p[0], p[1], Math.abs(u) < 2.2 ? FEA[3] : FEA[1]);
      const p2 = rot(u * 1.4, -7.2);
      dot(tmp, p2[0], p2[1], (Math.round(u * 2) & 1) ? TEAL : FEA[2]);
    }

    // 2. Rounded cream-white cork nose cap with classic red tape band
    for (let v = 0; v <= 7.5; v += 0.5) {
      const w = Math.sqrt(Math.max(0, 1 - Math.pow(v / 7.5, 2))) * 4.5;
      for (let u = -w; u <= w; u += 0.5) {
        const p = rot(u, v + 0.2);
        if (v < 2.1) {
          dot(tmp, p[0], p[1], u < -1 ? RED[2] : (u > 1.8 ? RED[0] : RED[1]));
        } else {
          const l = -0.35 * (u / 4.5) - 0.5 * ((v - 3) / 4.5);
          let c = CORK[1];
          if (l > 0.3) c = CORK[3];
          else if (l > 0.0) c = CORK[2];
          else if (l < -0.3) c = CORK[0];
          dot(tmp, p[0], p[1], c);
        }
      }
    }
    commit(K);
  }

  function render(f) {
    out.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const floatY = Math.sin(t) * 4.2;
    const swayX = Math.cos(t) * 1.4;
    const rTilt = Math.sin(t - 0.7) * 0.03;

    drawRacket(rTilt);

    // Light floating air wisps underneath shuttlecock cork
    const sx = 22 + swayX;
    const sy = 28 + floatY;
    if (Math.sin(t) > -0.3) {
      const wy = Math.round(sy + 11);
      dot(out, sx - 2, wy, WISP);
      dot(out, sx + 1, wy + 2, STR_B);
      dot(out, sx - 3, wy + 4, WISP);
    }

    drawShuttle(sx, sy, 0.22 + Math.sin(t - 0.4) * 0.16, t * 2);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return sport_badminton_racket_16bit;
},
function(){
const sport_bowling_pin_ball_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function rgb(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const PIN = [rgb("#9aa0bd"), rgb("#c5cbe0"), rgb("#e8ebf5"), rgb("#f8f9fc"), rgb("#ffffff")];
  const STRIPE = [rgb("#8c1428"), rgb("#cc2335"), rgb("#ff5964")];
  const BALL = [rgb("#101b3f"), rgb("#193473"), rgb("#2557ad"), rgb("#3c84e0"), rgb("#75b8ff"), rgb("#c9ecff")];
  const HOLE_IN = rgb("#0d1124");
  const HOLE_RIM = rgb("#6ab4ff");
  const SHAD = rgb("#4e4a66");
  const GLINT = rgb("#fff8db");

  const PERIOD = 36;

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmp[i]) out[i] = tmp[i];
    }
    tmp.fill(0);
  }

  // Sculpted bowling pin profile (radius as fraction of pin height from top=0 to bottom=1)
  function pinRadius(t) {
    if (t < 0 || t > 1) return 0;
    if (t < 0.14) return Math.sqrt(Math.max(0, 1 - Math.pow((0.14 - t) / 0.14, 2))) * 0.12;
    if (t < 0.25) return 0.12 - (t - 0.14) / 0.11 * 0.032;
    if (t < 0.36) return 0.088 + (t - 0.25) / 0.11 * 0.015;
    if (t < 0.68) return 0.103 + Math.sin(((t - 0.36) / 0.32) * Math.PI * 0.5) * 0.125;
    return 0.228 - Math.pow((t - 0.68) / 0.32, 1.8) * 0.072;
  }

  function drawPin(bx, by, height, tilt) {
    tmp.fill(0);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const minx = Math.floor(bx - height * 0.42);
    const maxx = Math.ceil(bx + height * 0.42);
    const miny = Math.floor(by - height - 2);
    const maxy = Math.ceil(by + 3);
    for (let y = miny; y <= maxy; y++) {
      for (let x = minx; x <= maxx; x++) {
        // Transform pixel back into pin local coordinates anchored at base (bx, by)
        const dx = x - bx, dy = y - by;
        const lu = dx * ca + dy * sa;
        const lv = -dx * sa + dy * ca; // negative going up
        const t = (lv + height) / height;
        const r = pinRadius(t) * height;
        if (r <= 0.2 || Math.abs(lu) > r) continue;
        const nx = lu / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        const lit = 0.20 + 0.85 * Math.max(0, -0.52 * nx + 0.72 * nz - 0.18 * (t - 0.35));
        const isStripe = (t > 0.265 && t < 0.325) || (t > 0.36 && t < 0.42);
        if (isStripe) {
          const si = lit > 0.72 ? 2 : (lit > 0.34 ? 1 : 0);
          px(tmp, x, y, STRIPE[si]);
        } else {
          let idx = Math.max(0, Math.min(PIN.length - 1, Math.floor(lit * PIN.length)));
          if (nx > -0.52 && nx < -0.25 && t > 0.08 && t < 0.82) idx = Math.min(4, idx + 1);
          px(tmp, x, y, PIN[idx]);
        }
      }
    }
    flush(K);
  }

  function drawBall(cx, cy, r, roll) {
    tmp.fill(0);
    // Finger hole centers shifted slightly as the ball gently rocks
    const holes = [
      [cx - 3.6 + roll * 1.4, cy - 5.2, 2.0],
      [cx + 2.2 + roll * 1.4, cy - 5.8, 2.0],
      [cx - 0.6 + roll * 1.6, cy + 0.2, 2.3]
    ];
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const nx = (x - cx) / r, ny = (y - cy) / r;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const lit = 0.15 + 0.88 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.70 * nz);
        let idx = Math.max(0, Math.min(BALL.length - 1, Math.floor(lit * (BALL.length - 0.15))));
        // Crisp glossy reflection ribbon along top-left arc
        const distArc = Math.abs(Math.hypot(nx + 0.15, ny + 0.15) - 0.62);
        if (distArc < 0.10 && nx < -0.1 && ny < -0.05) idx = 5;
        let c = BALL[idx];
        // Recessed dark finger holes with bright beveled bottom catchlight
        for (const [hx, hy, hr] of holes) {
          const hd = Math.hypot(x - hx, y - hy);
          if (hd < hr) {
            c = HOLE_IN;
            break;
          } else if (hd < hr + 1.0 && (y > hy || x > hx)) {
            c = HOLE_RIM;
            break;
          }
        }
        px(tmp, x, y, c);
      }
    }
    // Crisp top-left glossy twinkle dot
    px(tmp, cx - r * 0.48, cy - r * 0.46, GLINT);
    px(tmp, cx - r * 0.42, cy - r * 0.52, PIN[4]);
    flush(K);
  }

  function render(f) {
    out.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;

    // Tight opaque contact shadow under the cluster
    for (let y = 55; y <= 61; y++) {
      for (let x = 10; x <= 58; x++) {
        const u = (x - 34) / 24, v = (y - 58) / 3.2;
        if (u * u + v * v <= 1 && ((x + y) & 1) === 0) px(out, x, y, SHAD);
      }
    }

    // Playful staggered pin tilt choreography
    const tiltC = Math.sin(t) * 0.08;
    const tiltL = -0.06 + Math.sin(t - 1.2) * 0.14;
    const tiltR = 0.06 + Math.sin(t + 1.2) * 0.14;

    drawPin(34, 49, 41, tiltC);
    drawPin(19, 52, 38, tiltL);
    drawPin(49, 52, 38, tiltR);

    // Subtle gleaming sparkle hopping near glossy pin shoulder
    if (f % 18 < 6) {
      const sp = f < 18 ? [24, 15] : [45, 16];
      const rad = [0, 1, 2, 2, 1, 0][f % 18];
      px(out, sp[0], sp[1], PIN[4]);
      for (let k = 1; k <= rad; k++) {
        px(out, sp[0] - k, sp[1], GLINT);
        px(out, sp[0] + k, sp[1], GLINT);
        px(out, sp[0], sp[1] - k, GLINT);
        px(out, sp[0], sp[1] + k, GLINT);
      }
    }

    // Foreground glossy blue bowling ball gently rocking
    const roll = Math.sin(t * 2);
    const bx = 34 + roll * 1.8;
    const by = 45 + Math.abs(roll) * 0.6;
    drawBall(bx, by, 14.5, roll);

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return sport_bowling_pin_ball_16bit;
},
function(){
const sport_dumbbell_pair_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function to32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = to32("#251728");
  const HEX = [to32("#12264d"), to32("#1c4480"), to32("#2b6bc2"), to32("#529ef0"), to32("#9ad0ff"), to32("#d6eeff")];
  const BAR = [to32("#424a63"), to32("#7883a3"), to32("#b6c0d9"), to32("#e6ecf7"), to32("#ffffff")];
  const KNURL = to32("#565e78");
  const TICK = to32("#ffe682");

  const PERIOD = 36;

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmp[i]) out[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function hexPts(cx, cy, rx, ry, ang) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = ang + (i * Math.PI) / 3;
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return pts;
  }

  function fillPoly(buf, pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(buf, x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function segLine(buf, x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      px(buf, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function drawHexWeight(cx, cy, rx, ry, dx, dy, isFront) {
    // 3D extruded hexagonal rubber-coated dumbbell plate
    const f = hexPts(cx, cy, rx, ry, Math.PI / 6);
    const b = hexPts(cx + dx, cy + dy, rx, ry, Math.PI / 6);

    // Side prism faces connecting back hex to front hex
    const faceColors = [HEX[1], HEX[0], HEX[0], HEX[2], HEX[3], HEX[4]];
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      const quad = [f[i], f[j], b[j], b[i]];
      fillPoly(tmp, quad, faceColors[i]);
      segLine(tmp, f[i][0], f[i][1], b[i][0], b[i][1], i >= 4 ? HEX[5] : HEX[0]);
    }

    // Main front hexagon face (or beveled recessed hex face)
    if (isFront) {
      fillPoly(tmp, f, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const rim = Math.max(Math.abs(u), Math.abs(v * 0.9));
        if (rim > 0.72) return (u + v < -0.1) ? HEX[4] : (u + v > 0.4 ? HEX[1] : HEX[2]);
        return (u + v < -0.2) ? HEX[3] : HEX[2];
      });
      // Chamfered inner hexagonal panel for crisp weight plate look
      const inner = hexPts(cx, cy, rx * 0.56, ry * 0.56, Math.PI / 6);
      fillPoly(tmp, inner, (x, y) => ((x - cx) + (y - cy) < 0 ? HEX[1] : HEX[0]));
      // Metallic steel end-bolt cap right in center of hex plate
      for (let dy2 = -2; dy2 <= 2; dy2++) {
        for (let dx2 = -2; dx2 <= 2; dx2++) {
          if (dx2 * dx2 + dy2 * dy2 <= 4) {
            px(tmp, cx + dx2, cy + dy2, dx2 + dy2 < 0 ? BAR[4] : (dx2 + dy2 > 1 ? BAR[0] : BAR[2]));
          }
        }
      }
      // Sharp upper edge highlight
      segLine(tmp, f[3][0], f[3][1], f[4][0], f[4][1], HEX[5]);
      segLine(tmp, f[4][0], f[4][1], f[5][0], f[5][1], HEX[4]);
    }
  }

  function drawDumbbell(cx, cy, ang, liftPulse) {
    tmp.fill(0);
    // Horizontal-angled compact hex dumbbell viewed from lively 3/4 side
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = -uy, vy = ux;
    const span = 12.5;
    const rx = 5.6, ry = 8.4;

    // Back-left hex plate (shifted along axis away from camera)
    const lx = cx - ux * span, ly = cy - uy * span;
    drawHexWeight(lx - 4, ly - 1, rx * 0.96, ry * 0.96, 6, 1.5, false);

    // Knurled chrome grip bar linking the two hex plates
    for (let s = -span; s <= span; s += 0.5) {
      const bx = cx + ux * s;
      const by = cy + uy * s;
      const isCollar = Math.abs(s) > span - 5.2;
      const halfW = isCollar ? 3.1 : 2.3;
      for (let w = -halfW; w <= halfW; w += 0.5) {
        const nw = w / halfW;
        let c = BAR[2];
        if (nw < -0.45) c = BAR[4];
        else if (nw < -0.1) c = BAR[3];
        else if (nw > 0.45) c = BAR[0];
        else if (nw > 0.1) c = BAR[1];
        // Subtle diamond knurling hatch in center grip zone
        if (!isCollar && Math.abs(s) < 6.0 && ((Math.round(s * 1.4 + w) & 1) === 0) && nw > -0.35 && nw < 0.55) {
          c = KNURL;
        }
        px(tmp, bx + vx * w, by + vy * w, c);
      }
    }
    // Bright collar rim gleam
    segLine(tmp, cx - ux * 8 - vx * 2.5, cy - uy * 8 - vy * 2.5, cx - ux * 8 + vx * 2.5, cy - uy * 8 + vy * 2.5, BAR[0]);
    segLine(tmp, cx + ux * 8 - vx * 2.5, cy + uy * 8 - vy * 2.5, cx + ux * 8 + vx * 2.5, cy + uy * 8 + vy * 2.5, BAR[4]);

    // Front-left & front-right hex plates
    drawHexWeight(lx, ly, rx, ry, 5.5, 1.2, true);
    const rxp = cx + ux * span, ryp = cy + uy * span;
    drawHexWeight(rxp - 2, ryp + 0.5, rx, ry, 5.5, 1.2, true);

    flush(K);

    // Energetic lift impact/peak sparkle ticks above raised dumbbell
    if (liftPulse > 0.72) {
      const py = Math.round(cy - 14);
      px(out, cx - 5, py, TICK);
      px(out, cx - 6, py + 1, TICK);
      px(out, cx, py - 2, BAR[4]);
      px(out, cx, py - 1, TICK);
      px(out, cx + 5, py, TICK);
      px(out, cx + 6, py + 1, TICK);
    }
  }

  function render(f) {
    out.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    // Two clearly separated dumbbells stacked gracefully, pulsing in alternating lift rhythm
    const waveA = Math.sin(t);
    const waveB = Math.sin(t + Math.PI);
    const yA = 21.5 - waveA * 3.8;
    const yB = 46.5 - waveB * 3.8;
    const xA = 28.5 + waveA * 0.8;
    const xB = 38.5 - waveB * 0.8;
    const aA = -0.14 - waveA * 0.07;
    const aB = 0.14 + waveB * 0.07;

    drawDumbbell(xA, yA, aA, waveA);
    drawDumbbell(xB, yB, aB, waveB);

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return sport_dumbbell_pair_16bit;
},
function(){
const sport_jump_rope_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function rgb(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = rgb("#251728");
  const RED = [rgb("#6e1424"), rgb("#a61e30"), rgb("#de353f"), rgb("#ff6b66"), rgb("#ffc0b5")];
  const GRIP = [rgb("#292b3d"), rgb("#454c66"), rgb("#6e7899")];
  const CAP = [rgb("#8e9ab5"), rgb("#cfd7e8"), rgb("#ffffff")];
  const ROPE_F = [rgb("#106687"), rgb("#1da3c9"), rgb("#42d6f0"), rgb("#9cf2ff"), rgb("#e0fdff")];
  const ROPE_B = [rgb("#0e4a69"), rgb("#17799e"), rgb("#2ca9cc")];
  const GLOW = rgb("#dffbff");

  const PERIOD = 36;

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function flush(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmp[i]) out[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawHandle(ax, ay, dir, bobY) {
    // Sculpted ergonomic red handle leaning outward from rope attachment eye
    tmp.fill(0);
    const len = 15;
    const ux = dir * 0.34;
    const uy = 0.94;
    const vx = -uy, vy = ux;
    const sx = ax, sy = ay + bobY;

    // Chrome swivel eyelet connecting cord cleanly to ferrule
    for (let a = 0; a < 12; a++) {
      const ang = (a / 12) * Math.PI * 2;
      px(tmp, sx + Math.cos(ang) * 1.4, sy - 1.2 + Math.sin(ang) * 1.4, a < 6 ? CAP[2] : CAP[0]);
    }

    for (let t = 0; t <= len; t += 0.45) {
      const u = t / len;
      const cx = sx + ux * t;
      const cy = sy + uy * t;
      // Tapered ergonomic silhouette: sleek neck, swollen mid-grip, rounded pommel
      let r = 3.0;
      if (u < 0.16) r = 2.1 + u * 5.0;
      else if (u < 0.85) r = 2.9 + Math.sin(((u - 0.16) / 0.69) * Math.PI) * 1.15;
      else r = 3.3 + Math.sin(((u - 0.85) / 0.15) * Math.PI) * 0.7;

      const isFerrule = u < 0.14;
      const isRib = u > 0.25 && u < 0.78 && (Math.floor(t) % 3 === 0);

      for (let w = -r; w <= r; w += 0.45) {
        const nw = w / r;
        let c;
        if (isFerrule) {
          c = nw < -0.25 ? CAP[2] : (nw > 0.4 ? CAP[0] : CAP[1]);
        } else if (isRib) {
          c = nw < -0.25 ? GRIP[2] : (nw > 0.35 ? GRIP[0] : GRIP[1]);
        } else {
          // Top-left lighting shifted per handle orientation
          const lit = (dir < 0 ? -nw : nw) * -0.75 + (1 - u) * 0.28 + 0.1;
          if (lit > 0.58) c = RED[4];
          else if (lit > 0.28) c = RED[3];
          else if (lit > -0.15) c = RED[2];
          else if (lit > -0.5) c = RED[1];
          else c = RED[0];
        }
        px(tmp, cx + vx * w, cy + vy * w, c);
      }
    }
    // Glossy white highlight streak along upper side of handle
    for (let t = 4; t <= 14; t += 1) {
      const cx = sx + ux * t - vx * (dir < 0 ? 1.8 : -1.8);
      const cy = sy + uy * t - vy * (dir < 0 ? 1.8 : -1.8);
      px(tmp, cx, cy, RED[4]);
    }
    flush(K);
  }

  function drawRope(lx, ly, rx, ry, archY, inFront, wavePhase) {
    tmp.fill(0);
    const ramp = inFront ? ROPE_F : ROPE_B;
    const rad = inFront ? 2.15 : 1.7;
    const samples = 96;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      // Smooth sweeping catenary arch with lively traveling wave ripple
      const bx = lx + (rx - lx) * t;
      const baseLine = ly + (ry - ly) * t;
      const env = Math.sin(t * Math.PI);
      const ripple = Math.sin(t * Math.PI * 3 - wavePhase) * 2.2 * env;
      const x = bx;
      const y = baseLine + archY * Math.pow(env, 0.85) + ripple;

      // Cord thickness pulses slightly thicker when swinging closest to viewer
      const localR = rad * (0.85 + 0.28 * env * (inFront ? 1 : -0.4));
      for (let dy = -Math.ceil(localR); dy <= Math.ceil(localR); dy++) {
        for (let dx = -Math.ceil(localR); dx <= Math.ceil(localR); dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > localR * localR) continue;
          const lit = -dx * 0.35 - dy * 0.55;
          let c;
          if (inFront) {
            if (lit > 0.7 && ((i >> 1) % 3 !== 0)) c = ramp[4];
            else if (lit > 0.25) c = ramp[3];
            else if (lit > -0.25) c = ramp[2];
            else if (lit > -0.75) c = ramp[1];
            else c = ramp[0];
            // Braided glossy sheen stripe spiraling along rope
            if (((i + Math.round(dx + dy)) % 8 === 0) && lit > 0) c = ramp[4];
          } else {
            c = lit > 0.2 ? ramp[2] : (lit > -0.4 ? ramp[1] : ramp[0]);
          }
          px(tmp, x + dx, y + dy, c);
        }
      }
    }
    flush(K);

    // Subtle crisp sparkle wind droplets near peak sweep speed
    if (Math.abs(archY) > 19) {
      const sy = Math.round(ly + archY * 0.92 + (inFront ? 4 : -4));
      px(out, 27, sy, GLOW);
      px(out, 41, sy + (inFront ? 1 : -1), GLOW);
      px(out, 34, sy + (inFront ? 2 : -2), ROPE_F[3]);
    }
  }

  function render(f) {
    out.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    // Handles stay cleanly inside 78-84% occupancy; frame 0 starts in a gorgeous sweeping U-arch!
    const bob = Math.sin(t * 2) * 1.4;
    const lx = 15, ly = 32;
    const rx = 53, ry = 32;
    const archY = Math.sin(t + 1.15) * 23; // sweeping arch across foreground/background
    const inFront = Math.cos(t + 1.15) >= 0;

    if (inFront) {
      drawHandle(lx, ly, -1, bob);
      drawHandle(rx, ry, 1, bob);
      drawRope(lx, ly + bob - 1, rx, ry + bob - 1, archY, true, t * 2);
    } else {
      drawRope(lx, ly + bob - 1, rx, ry + bob - 1, archY, false, t * 2);
      drawHandle(lx, ly, -1, bob);
      drawHandle(rx, ry, 1, bob);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return sport_jump_rope_16bit;
},
function(){
const toy_teddy_bear_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = c32("#251728");
  const FUR = [c32("#452214"), c32("#6e3920"), c32("#9d5932"), c32("#c9814b"), c32("#e8ad76"), c32("#fae0b8")];
  const CREAM = [c32("#b0825d"), c32("#dbad84"), c32("#f2d0a8"), c32("#fff1d6")];
  const BOW = [c32("#6e1022"), c32("#b51f33"), c32("#ea414e"), c32("#ff8c88")];
  const BLUSH = c32("#f28b9c");
  const NOSE = c32("#361b18");
  const WHITE = c32("#ffffff");

  const PERIOD = 48;

  function px(buf, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    buf[y * N + x] = c;
  }

  function merge(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (layer[i]) continue;
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (layer[i]) out[i] = layer[i];
    }
    layer.fill(0);
  }

  function plushBall(cx, cy, rx, ry, ramp, tuftSeed, rot, pivX, pivY) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0);
    const pad = Math.max(rx, ry) + 2;
    for (let dy = -Math.ceil(pad); dy <= Math.ceil(pad); dy++) {
      for (let dx = -Math.ceil(pad); dx <= Math.ceil(pad); dx++) {
        const ang = Math.atan2(dy / ry, dx / rx);
        // Subtle scalloped plush fur notches around silhouette
        const tuft = tuftSeed ? (Math.sin(ang * 9 + tuftSeed) * 0.045) : 0;
        const u = dx / (rx * (1 + tuft));
        const v = dy / (ry * (1 + tuft));
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const lit = 0.20 + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * nz);
        const i = Math.max(0, Math.min(ramp.length - 1, Math.floor(lit * ramp.length)));
        let sx = cx + dx, sy = cy + dy;
        if (rot) {
          const px0 = sx - pivX, py0 = sy - pivY;
          sx = pivX + px0 * ca - py0 * sa;
          sy = pivY + px0 * sa + py0 * ca;
        }
        px(layer, sx, sy, ramp[i]);
      }
    }
  }

  function plushArm(x0, y0, x1, y1, r0, r1, isRight) {
    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy || 1;
    const pad = Math.max(r0, r1) + 2;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len2));
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const r = r0 + (r1 - r0) * t;
        const ex = (x - qx) / r, ey = (y - qy) / r;
        const d2 = ex * ex + ey * ey;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const lit = 0.20 + 0.82 * Math.max(0, -0.45 * ex - 0.50 * ey + 0.72 * nz);
        px(layer, x, y, FUR[Math.max(0, Math.min(FUR.length - 1, Math.floor(lit * FUR.length)))]);
      }
    }
    // Cute soft cream paw pad at tip of waving hand
    plushBall(x1 + (isRight ? 0.5 : -0.5), y1 + 0.5, 2.3, 2.0, CREAM, 0, 0, 0, 0);
  }

  function rotPt(x, y, px0, py0, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = x - px0, dy = y - py0;
    return [px0 + dx * ca - dy * sa, py0 + dx * sa + dy * ca];
  }

  function render(f) {
    out.fill(0);
    layer.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const headTilt = Math.sin(t) * 0.13;
    const bob = Math.round(Math.abs(Math.sin(t)) * -1.0);
    const waveL = Math.sin(t * 2) * 0.65;
    const waveR = Math.sin(t * 2 + 0.8) * 0.65;
    const blink = f === 28 || f === 29 || f === 30;
    const px0 = 34, py0 = 35 + bob; // head neck pivot

    // 1. Fluffy waving arms behind torso slightly
    const lx1 = 15 - Math.cos(waveL) * 2, ly1 = 36 + bob - waveL * 7.5;
    const rx1 = 53 + Math.cos(waveR) * 2, ry1 = 36 + bob - waveR * 7.5;
    plushArm(23, 39 + bob, lx1, ly1, 4.8, 4.6, false);
    merge(K);
    plushArm(45, 39 + bob, rx1, ry1, 4.8, 4.6, true);
    merge(K);

    // 2. Plump sitting body & cream belly patch
    plushBall(34, 46 + bob, 13.5, 11.5, FUR, 1.3, 0, 0, 0);
    plushBall(34, 47 + bob, 7.6, 6.8, CREAM, 0, 0, 0, 0);
    merge(K);

    // 3. Cute sitting feet facing forward with tan heart/oval paw pads + toe beans
    for (const side of [-1, 1]) {
      const fx = 34 + side * 10.5;
      const fy = 55 + bob;
      plushBall(fx, fy, 6.2, 5.2, FUR, 0.5, 0, 0, 0);
      plushBall(fx + side * 0.5, fy + 1.0, 3.2, 2.4, CREAM, 0, 0, 0, 0);
      px(layer, fx - 1.8, fy - 1.8, CREAM[2]);
      px(layer, fx, fy - 2.3, CREAM[2]);
      px(layer, fx + 1.8, fy - 1.8, CREAM[2]);
      merge(K);
    }

    // 4. Red satin ribbon bow tied neatly around collar neck
    const bowSwing = Math.sin(t) * 0.6;
    // Dangling ribbon tails
    for (const side of [-1, 1]) {
      for (let h = 0; h < 6; h++) {
        const rx = 34 + side * (2 + h * 0.7) + bowSwing;
        const ry = 38 + bob + h;
        px(layer, rx, ry, h < 2 ? BOW[0] : (side < 0 ? BOW[2] : BOW[1]));
        px(layer, rx + side, ry, side < 0 ? BOW[3] : BOW[2]);
      }
    }
    // Left & right bow loops
    plushBall(28.5, 36 + bob, 4.6, 3.2, BOW, 0, -0.25, 28.5, 36 + bob);
    plushBall(39.5, 36 + bob, 4.6, 3.2, BOW, 0, 0.25, 39.5, 36 + bob);
    // Crisp dark creases inside bow loops
    px(layer, 29, 36 + bob, BOW[0]);
    px(layer, 39, 36 + bob, BOW[0]);
    // Center bow knot
    plushBall(34, 36 + bob, 2.5, 2.6, BOW, 0, 0, 0, 0);
    merge(K);

    // 5. Round fuzzy ears tilting with head
    const ears = [[21.5, 13.5 + bob], [46.5, 13.5 + bob]];
    for (let k = 0; k < 2; k++) {
      const [ex, ey] = ears[k];
      plushBall(ex, ey, 6.4, 6.4, FUR, 0.8 + k, headTilt, px0, py0);
      plushBall(ex + (k === 0 ? 0.8 : -0.8), ey + 0.8, 3.5, 3.5, CREAM, 0, headTilt, px0, py0);
    }
    merge(K);

    // 6. Plush round teddy head with fluffy cheek tufts
    plushBall(34, 24 + bob, 14.5, 12.6, FUR, 2.2, headTilt, px0, py0);
    // Cream oval snout muzzle
    plushBall(34, 28.5 + bob, 6.4, 4.8, CREAM, 0, headTilt, px0, py0);

    // Soft rosy cheeks rotating with head
    for (const side of [-1, 1]) {
      const [cx, cy] = rotPt(34 + side * 8.2, 27 + bob, px0, py0, headTilt);
      px(layer, cx, cy, BLUSH);
      px(layer, cx + 1, cy, BLUSH);
      px(layer, cx, cy + 1, BLUSH);
    }

    // Glossy espresso button eyes with white twin glints (or sweet blink)
    for (const side of [-1, 1]) {
      const [ex, ey] = rotPt(34 + side * 6.0, 22.8 + bob, px0, py0, headTilt);
      if (blink) {
        px(layer, ex - 1, ey, K);
        px(layer, ex, ey + 1, K);
        px(layer, ex + 1, ey, K);
      } else {
        for (let dy = -1; dy <= 2; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if ((dx === -1 || dx === 1) && (dy === -1 || dy === 2)) continue;
            px(layer, ex + dx, ey + dy, K);
          }
        }
        px(layer, ex - 1, ey, WHITE);
        px(layer, ex + 1, ey + 1, CREAM[1]);
      }
    }

    // Cute rounded dark nose & sweet stitched smile
    const [nx, ny] = rotPt(34, 26.8 + bob, px0, py0, headTilt);
    px(layer, nx - 1, ny, NOSE);
    px(layer, nx, ny, NOSE);
    px(layer, nx + 1, ny, NOSE);
    px(layer, nx, ny + 1, NOSE);
    px(layer, nx - 1, ny, FUR[5]); // tiny specular highlight on nose corner
    const [mL, mLy] = rotPt(32, 29.8 + bob, px0, py0, headTilt);
    const [mC, mCy] = rotPt(34, 30.2 + bob, px0, py0, headTilt);
    const [mR, mRy] = rotPt(36, 29.8 + bob, px0, py0, headTilt);
    px(layer, nx, ny + 2, NOSE);
    px(layer, mL, mLy, NOSE);
    px(layer, mC - 1, mCy, NOSE);
    px(layer, mC + 1, mCy, NOSE);
    px(layer, mR, mRy, NOSE);

    merge(K);

    // Subtle soft happy twinkle near raised paw
    if (f > 6 && f < 16) {
      px(out, 11, 23 + bob, WHITE);
      px(out, 10, 23 + bob, BOW[3]);
      px(out, 12, 23 + bob, BOW[3]);
      px(out, 11, 22 + bob, BOW[3]);
      px(out, 11, 24 + bob, BOW[3]);
    }
    if (f > 30 && f < 40) {
      px(out, 57, 23 + bob, WHITE);
      px(out, 56, 23 + bob, BOW[3]);
      px(out, 58, 23 + bob, BOW[3]);
      px(out, 57, 22 + bob, BOW[3]);
      px(out, 57, 24 + bob, BOW[3]);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_teddy_bear_16bit;
},
function(){
const toy_building_blocks_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);

  function hex(s) {
    const v = parseInt(s.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = hex("#251728");
  const BLUE = [hex("#163166"), hex("#2252a3"), hex("#3a80d9"), hex("#78bbf5")];
  const GREEN = [hex("#15472c"), hex("#1f7343"), hex("#3ca85c"), hex("#87e08d")];
  const YEL = [hex("#945e0c"), hex("#cc8d1a"), hex("#f2be35"), hex("#ffe57d")];
  const RED = [hex("#781626"), hex("#b52332"), hex("#e34242"), hex("#ff8878")];
  const WOOD = [hex("#ab7d4e"), hex("#d6ab76"), hex("#f0cfa0")];
  const SPARK = hex("#fff5b8");
  const WHITE = hex("#ffffff");
  const SHAD = hex("#524d69");

  const PERIOD = 36;

  function px(b, x, y, c) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    b[y * N + x] = c;
  }

  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) {
      if (p[1] < lo) lo = p[1];
      if (p[1] > hi) hi = p[1];
    }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          px(buf, x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      px(buf, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function commit(edge) {
    for (let y = 2; y < N - 2; y++) {
      for (let x = 2; x < N - 2; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) {
          out[i] = edge;
        }
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (buf[i]) out[i] = buf[i];
    }
    buf.fill(0);
  }

  // Painted 3D cube block with chamfered bevels and faint natural wood grain flecks
  function drawCube(x, y, w, h, d, ramp) {
    // Top face
    poly([[x, y], [x + d, y - d * 0.6], [x + w + d, y - d * 0.6], [x + w, y]], (px0, py0) => {
      return ((px0 + py0 * 2) % 11 === 0) ? ramp[2] : ramp[3];
    });
    // Right side face
    poly([[x + w, y], [x + w + d, y - d * 0.6], [x + w + d, y + h - d * 0.6], [x + w, y + h]], (px0, py0) => {
      return ((py0 % 5 === 0) && (px0 % 3 === 0)) ? ramp[0] : ramp[1];
    });
    // Front face with subtle grain & beveled wood rim
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], (px0, py0) => {
      if (px0 === x || py0 === y) return ramp[3];
      if (px0 === x + w || py0 === y + h) return ramp[0];
      if (py0 % 6 === 2 && ((px0 * 3 + py0) % 7 === 0)) return ramp[1];
      return ramp[2];
    });
    // Inner wood chamfer frame corner highlight
    seg(x + 1, y + 1, x + w - 2, y + 1, ramp[3]);
    seg(x + 1, y + 1, x + 1, y + h - 2, ramp[3]);
    // Painted edge separator
    seg(x + w, y, x + w, y + h, ramp[0]);
    seg(x, y, x + w, y, ramp[0]);
    seg(x + w, y, x + w + d, y - d * 0.6, ramp[0]);
    commit(K);
  }

  // Painted upright wooden cylinder block with concentric wood-ring top cap
  function drawCylinder(cx, yTop, h, rx, ry, ramp, squash) {
    const hh = h - squash;
    const yt = yTop + squash;
    // Cylinder body side wall
    for (let y = Math.round(yt); y <= Math.round(yt + hh); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) continue;
        // Bottom elliptical lip
        const yb = yt + hh + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > yb) continue;
        const lit = 0.25 + 0.78 * Math.max(0, -0.5 * u + 0.65 * Math.sqrt(Math.max(0, 1 - u * u)));
        let c = ramp[Math.max(0, Math.min(3, Math.floor(lit * 4)))];
        if (y === Math.round(yb) || (Math.abs(u) < 0.05 && y % 4 === 0)) c = ramp[0];
        if (u > -0.62 && u < -0.32 && y > yt + 2 && y < yt + hh - 2) c = ramp[3];
        px(buf, x, y, c);
      }
    }
    // Natural sanded wooden circular end cap with grain ring
    for (let y = Math.floor(yt - ry - 1); y <= Math.ceil(yt + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - yt) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const d = Math.sqrt(d2);
        let c;
        if (d > 0.80) c = ramp[3];
        else if (d > 0.56 && d < 0.66) c = WOOD[0];
        else if (d < 0.24) c = WOOD[0];
        else c = (u + v < 0) ? WOOD[2] : WOOD[1];
        px(buf, x, y, c);
      }
    }
    commit(K);
  }

  // Painted triangular prism roof block
  function drawTriangle(cx, baseY, halfW, h, d, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = cx, pivY = baseY - h * 0.4;
    const tr = (x, y) => [
      pivX + (x - pivX) * ca - (y - pivY) * sa,
      pivY + (x - pivX) * sa + (y - pivY) * ca
    ];
    const pL = tr(cx - halfW, baseY);
    const pR = tr(cx + halfW, baseY);
    const pT = tr(cx, baseY - h);
    const pRb = tr(cx + halfW + d, baseY - d * 0.65);
    const pTb = tr(cx + d, baseY - h - d * 0.65);

    // 3D beveled right side face
    poly([pT, pTb, pRb, pR], (x, y) => {
      return ((x + y) % 9 === 0) ? RED[0] : RED[1];
    });
    // Front triangle face with subtle painted edge sheen
    poly([pL, pR, pT], (x, y) => {
      if (y > baseY - 2.2) return RED[1];
      if (x < cx - 1 && y < baseY - 3) return RED[2];
      return RED[2];
    });
    // Sanded pale-wood bevel edge glint on left roof slope
    seg(pL[0] + 1, pL[1] - 1, pT[0], pT[1] + 1, RED[3]);
    seg(pL[0] + 2, pL[1] - 1, pT[0] + 1, pT[1] + 2, WOOD[2]);
    // Dark seam between front face and side face
    seg(pT[0], pT[1], pR[0], pR[1], RED[0]);
    seg(pL[0], pL[1], pR[0], pR[1], RED[0]);
    commit(K);
  }

  function render(f) {
    out.fill(0);
    // Tight subtle contact shadow under bottom blocks
    for (let y = 58; y <= 62; y++) {
      for (let x = 11; x <= 57; x++) {
        const u = (x - 34) / 23, v = (y - 60) / 2.2;
        if (u * u + v * v <= 1 && ((x + y) & 1) === 0) px(out, x, y, SHAD);
      }
    }

    // Bottom foundation: chunky Blue block (left) and Green block (right)
    drawCube(11, 44, 21, 15, 6, BLUE);
    drawCube(32, 44, 21, 15, 6, GREEN);

    // Top triangular prism bounce choreography
    let hopY = 0;
    let tilt = 0;
    let cylSquash = 0;
    let sparkle = 0;
    if (f >= 6 && f < 22) {
      const p = (f - 6) / 16;
      hopY = Math.sin(p * Math.PI) * 5.8;
      tilt = Math.sin(p * Math.PI * 2) * 0.12;
      if (p < 0.25) cylSquash = Math.sin(p / 0.25 * Math.PI) * 1.2;
      if (p > 0.3 && p < 0.72) sparkle = 1;
    } else if (f >= 22 && f < 27) {
      const p = (f - 22) / 5;
      cylSquash = Math.sin(p * Math.PI) * 1.2;
      hopY = Math.sin(p * Math.PI) * 1.1;
    }

    // Middle tier: sturdy Yellow wooden cylinder drum
    drawCylinder(34, 30, 12, 11.8, 3.8, YEL, Math.round(cylSquash));

    // Top peak: bright Red triangular prism popping playfully
    drawTriangle(34, 28 - Math.round(hopY), 13.0, 15, 5.2, tilt);

    // Subtle sparkle beside bouncing red roof triangle
    if (sparkle) {
      const sy = Math.round(13 - hopY * 0.5);
      px(out, 19, sy, WHITE);
      px(out, 18, sy, SPARK);
      px(out, 20, sy, SPARK);
      px(out, 19, sy - 1, SPARK);
      px(out, 19, sy + 1, SPARK);
      px(out, 50, sy + 2, WHITE);
      px(out, 49, sy + 2, SPARK);
      px(out, 51, sy + 2, SPARK);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_building_blocks_16bit;
},
function(){
const toy_rubber_ball_16bit = (() => {
  const N = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function p32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const K = p32("#251728");
  const SH1 = p32("#524c6b");
  const SH2 = p32("#787294");
  const WHITE = p32("#ffffff");
  const GLINT = p32("#fffbe0");
  const CAP = [p32("#9da4bf"), p32("#d6dceb"), p32("#ffffff")];

  // Four vivid glossy panel color ramps: Red, Yellow, Blue, Green
  const PANELS = [
    [p32("#7d1629"), p32("#bf2434"), p32("#eb484b"), p32("#ff887a")],
    [p32("#99640b"), p32("#d99c18"), p32("#fad238"), p32("#fff08c")],
    [p32("#143570"), p32("#215db5"), p32("#3b8ee8"), p32("#8accff")],
    [p32("#144f30"), p32("#21824a"), p32("#3ebf67"), p32("#8fe89e")]
  ];

  const PERIOD = 32;

  function render(f) {
    out.fill(0);
    lay.fill(0);
    const u = f / PERIOD;
    const t = u * Math.PI * 2;

    // Energetic poyo-poyo bounce with crisp squash on floor impact
    let cy, rx, ry, shw;
    if (u < 0.78) {
      const p = u / 0.78;
      const arch = 4 * p * (1 - p);
      cy = 39.0 - arch * 12.5;
      const vel = Math.abs(1 - 2 * p);
      rx = 17.5 - vel * 0.8;
      ry = 17.5 + vel * 1.0;
      shw = 14.5 - arch * 6.2;
    } else {
      const p = (u - 0.78) / 0.22;
      const sq = Math.sin(p * Math.PI);
      cy = 40.0 + sq * 3.2;
      rx = 17.5 + sq * 3.0;
      ry = 17.5 - sq * 2.8;
      shw = 14.5 + sq * 3.8;
    }

    // Dithered opaque contact shadow beneath ball
    const shCx = 34, shCy = 61;
    const shRx = Math.round(shw);
    const shRy = Math.max(2, Math.round(shw * 0.2));
    for (let y = shCy - shRy; y <= shCy + shRy; y++) {
      for (let x = shCx - shRx; x <= shCx + shRx; x++) {
        if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
        const dx = (x - shCx) / shRx, dy = (y - shCy) / shRy;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        if (d2 < 0.45) out[y * N + x] = SH1;
        else if (((x + y) & 1) === 0) out[y * N + x] = SH2;
      }
    }

    // 3D rotated sphere coordinate basis so all 4 beach-ball colors shine brightly!
    const spin = t + 0.65;
    const tiltX = 1.08; // tilted toward viewer so polar cap & all 4 panels show clearly!
    const cx0 = 34;
    const csS = Math.cos(spin), snS = Math.sin(spin);
    const csT = Math.cos(tiltX), snT = Math.sin(tiltX);

    const x0 = Math.max(3, Math.floor(cx0 - rx - 1));
    const x1 = Math.min(N - 4, Math.ceil(cx0 + rx + 1));
    const y0 = Math.max(3, Math.floor(cy - ry - 1));
    const y1 = Math.min(N - 4, Math.ceil(cy + ry + 1));

    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx0) / rx;
        const ny = (y - cy) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;
        const nz = Math.sqrt(1 - r2);

        // Tilt pole toward camera, then spin around polar axis
        const ty = ny * csT - nz * snT;
        const tz = ny * snT + nz * csT;
        const sx = nx * csS - tz * snS;
        const sz = nx * snS + tz * csS;
        const sy = ty;

        // Directional top-left glossy rubber lighting
        const lit = 0.16 + 0.88 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.70 * nz);
        const polarDist = Math.hypot(sx, sz);
        const ang = Math.atan2(sz, sx) + Math.PI; // 0..2PI
        const frac = (ang / (Math.PI / 2)); // 0..4 panels
        const panelIdx = Math.floor(frac) & 3;
        const seamDist = Math.min(frac - Math.floor(frac), 1 - (frac - Math.floor(frac)));

        let col;
        if (polarDist < 0.25) {
          // Crisp round white polar button cap
          if (polarDist > 0.215) col = K;
          else col = CAP[lit > 0.72 ? 2 : (lit > 0.40 ? 1 : 0)];
        } else if (seamDist < 0.042 / Math.max(0.28, polarDist)) {
          // Dark molded rubber seam between panels
          col = K;
        } else {
          const ramp = PANELS[panelIdx];
          let idx = Math.floor(lit * ramp.length);
          if (idx < 0) idx = 0;
          if (idx > 3) idx = 3;
          col = ramp[idx];
        }

        // Fixed glossy specular highlight reflection across upper-left curve
        const specD = Math.hypot((nx + 0.40) * 1.15, (ny + 0.44) * 1.55);
        if (specD < 0.17) col = WHITE;
        else if (specD < 0.25 && ((x + y) & 1) === 0 && ny < -0.25) col = GLINT;
        // Subtle tiny rim catchlight along bottom-right curve
        if (r2 > 0.84 && nx > 0.2 && ny > 0.25 && col !== K) col = PANELS[panelIdx][2];

        lay[y * N + x] = col;
      }
    }

    // Crisp outer outline
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3) continue;
        const i = y * N + x;
        if (lay[i]) {
          out[i] = lay[i];
          continue;
        }
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          out[i] = K;
        }
      }
    }

    // Cheerful tiny bounce sparks right at floor hit
    if (f === 27 || f === 28 || f === 29) {
      const sp = f === 28 ? 2 : 0;
      out[56 * N + (12 - sp)] = GLINT;
      out[55 * N + (11 - sp)] = PANELS[1][3];
      out[56 * N + (56 + sp)] = GLINT;
      out[55 * N + (57 + sp)] = PANELS[1][3];
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_rubber_ball_16bit;
}
]);
