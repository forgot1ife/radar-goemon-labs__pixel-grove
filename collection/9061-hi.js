window.pixelBatch("9061-hi",[
function(){
const sport_basketball_hi = (() => {
  const N = 164;
  const PERIOD = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const layer = new Uint32Array(N * N);

  function pack(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  // Deep burnt-umber selective outlines + 12-stop pebbled orange leather ramp
  const OUT_D = pack("#2b0f18");
  const OUT_M = pack("#541c18");
  const OUT_L = pack("#873419");
  const SEAM_D = pack("#1a0c14");
  const SEAM_M = pack("#33171f");
  const SEAM_L = pack("#59282d");
  const SH_D = pack("#463f5c");
  const SH_M = pack("#676080");
  const SH_L = pack("#8f8aa8");
  const SPARK = pack("#fff7d4");
  const RIM_GLOW = pack("#ffbe66");

  const LEATHER = [
    pack("#4e1414"),
    pack("#6e1c14"),
    pack("#912614"),
    pack("#b53515"),
    pack("#d44917"),
    pack("#eb601a"),
    pack("#f77920"),
    pack("#ff922b"),
    pack("#ffad42"),
    pack("#ffc766"),
    pack("#ffdf94"),
    pack("#fff2c7")
  ];

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }

  // Precomputed bounce trajectory table: lively dribble with crisp impact squash
  const STATES = [];
  for (let i = 0; i < PERIOD; i++) {
    const u = i / PERIOD;
    let cy, rx, ry, shw, sq;
    if (u < 0.78) {
      const p = u / 0.78;
      const arch = 4 * p * (1 - p);
      cy = 93.0 - arch * 36.0;
      const vel = Math.abs(1 - 2 * p);
      rx = 46.5 - vel * 2.1;
      ry = 46.5 + vel * 2.4;
      shw = 40.0 - arch * 16.5;
      sq = 0;
    } else {
      const p = (u - 0.78) / 0.22;
      sq = Math.sin(p * Math.PI);
      cy = 96.0 + sq * 8.2;
      rx = 46.5 + sq * 6.8;
      ry = 46.5 - sq * 7.2;
      shw = 40.0 + sq * 11.5;
    }
    STATES.push({ cy, rx, ry, shw, sq, spin: u * Math.PI * 2 });
  }

  // Classic 8-panel basketball seam channels in rotated 3D sphere coordinates
  function channelInfo(sx, sy, sz) {
    const dEq = Math.abs(sy);
    const dMer = Math.abs(sx);
    // Two sweeping symmetrical arched side ribs
    const leftArc = Math.abs(Math.hypot(sx + 0.90, sy * 0.96) - 0.60);
    const rightArc = Math.abs(Math.hypot(sx - 0.90, sy * 0.96) - 0.60);
    const d = Math.min(dEq, dMer, leftArc, rightArc);
    // Subtle secondary seam depth fade on extreme back-curved edge
    return d + (1 - Math.max(0, sz)) * 0.002;
  }

  // Keep helper unused-free
  void pebble;
  function pebble(sx, sy, sz) {
    const u = Math.atan2(sx, sz) * 32.0;
    const v = Math.asin(Math.max(-1, Math.min(1, sy))) * 32.0;
    const row = Math.floor(v);
    const fu = (u + (row & 1) * 0.5) - Math.floor(u + (row & 1) * 0.5) - 0.5;
    const fv = v - row - 0.5;
    const cell = hash2(Math.floor(u + (row & 1) * 0.5), row);
    const r2 = fu * fu + fv * fv;
    const bump = r2 < 0.16 ? (0.16 - r2) * 3.4 : -0.14;
    return bump + (cell - 0.5) * 0.12;
  }

  function drawFrame(f) {
    out.fill(0);
    layer.fill(0);
    const st = STATES[f];
    const cx = 82;
    const cy = st.cy;
    const rx = st.rx;
    const ry = st.ry;
    const cs = Math.cos(st.spin * 0.25 + 0.28);
    const sn = Math.sin(st.spin * 0.25 + 0.28);
    const cr = Math.cos(st.spin * 0.16 - 0.15);
    const sr = Math.sin(st.spin * 0.16 - 0.15);

    // Opaque 4x4 Bayer-dithered floor contact shadow
    const shCx = 82, shCy = 145;
    const shRx = Math.round(st.shw);
    const shRy = Math.max(4, Math.round(st.shw * 0.19));
    for (let y = shCy - shRy; y <= shCy + shRy; y++) {
      if (y < 4 || y > N - 5) continue;
      const uy = (y - shCy) / shRy;
      for (let x = shCx - shRx; x <= shCx + shRx; x++) {
        if (x < 4 || x > N - 5) continue;
        const ux = (x - shCx) / shRx;
        const d2 = ux * ux + uy * uy;
        if (d2 > 1) continue;
        const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 < 0.36 + st.sq * 0.14) out[y * N + x] = SH_D;
        else if (d2 < 0.72) out[y * N + x] = thr < 0.65 ? SH_M : SH_D;
        else if (thr < (1 - d2) * 2.8) out[y * N + x] = SH_L;
      }
    }

    // Main leather sphere body rendered onto staging layer
    const x0 = Math.max(4, Math.floor(cx - rx - 1));
    const x1 = Math.min(N - 5, Math.ceil(cx + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1));
    const y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));

    const lx = -0.44, ly = -0.52, lz = 0.73;
    const hx = -0.26, hy = -0.34, hz = 0.90;

    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      const ny2 = ny * ny;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx) / rx;
        const r2 = nx * nx + ny2;
        if (r2 > 1.0) continue;
        const nz = Math.sqrt(1 - r2);

        // Rotate sphere slightly for lively dribble spin and readable panel arches
        const ry1 = ny * cs - nz * sn;
        const rz1 = ny * sn + nz * cs;
        const sx = nx * cr + rz1 * sr;
        const sz = -nx * sr + rz1 * cr;
        const sy = ry1;

        // Channel distance (compute finite-diff slope only near seam ribs)
        const sd = channelInfo(sx, sy, sz);
        const ndl = nx * lx + ny * ly + nz * lz;

        // Black rubber molded rib channels with lit inner lip
        if (sd < 0.036) {
          const sdx = channelInfo(sx + 0.015, sy, sz) - sd;
          const sdy = channelInfo(sx, sy + 0.015, sz) - sd;
          if (sd > 0.025 && (sdx * lx + sdy * ly) < 0 && ndl > 0.28) {
            layer[y * N + x] = SEAM_L;
          } else if (sd > 0.018 && ndl > 0.42) {
            layer[y * N + x] = SEAM_M;
          } else {
            layer[y * N + x] = SEAM_D;
          }
          continue;
        }

        // Tactile pebbled leather dimple texture (fast sphere-grid without trig overhead)
        const pu = sx * 24.0 + sz * 6.0;
        const pv = sy * 24.0;
        const prow = Math.floor(pv);
        const pfux = pu + (prow & 1) * 0.5;
        const pcell = Math.floor(pfux);
        const fu = pfux - pcell - 0.5;
        const fv = pv - prow - 0.5;
        const pr2 = fu * fu + fv * fv;
        const peb = (pr2 < 0.16 ? (0.16 - pr2) * 3.4 : -0.14) + (hash2(pcell, prow) - 0.5) * 0.12;
        const bayer = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;

        // Beveled seam shoulder catching extra warm light / shadow right next to rubber rib
        let lipBias = 0;
        if (sd < 0.072) {
          const sdx = channelInfo(sx + 0.015, sy, sz) - sd;
          const sdy = channelInfo(sx, sy + 0.015, sz) - sd;
          lipBias = (sdx * lx + sdy * ly) < -0.002 ? 0.14 : -0.14;
        }

        // Specular sheen lobe + subtle warm bounce from floor below
        const omz = 1 - nz;
        const rim = omz * omz;
        const specDot = Math.max(0, nx * hx + ny * hy + nz * hz);
        const s2 = specDot * specDot, s4 = s2 * s2, s8 = s4 * s4;
        const spec = s8 * s4 * s2 * 0.28;
        const bounce = ny > 0.55 ? (ny - 0.55) * 0.24 * (0.4 + 0.6 * nz) : 0;
        const coolRim = rim * (ny < 0.25 && nx < 0.25 ? 0.22 : (ny > 0.35 ? 0.10 : 0.04));

        let lum = 0.13 + 0.72 * Math.max(0, ndl) + peb * 0.13 + lipBias + spec + bounce + coolRim;
        // Soft leather wear variation across panels
        const wear = hash2((sx * 6) | 0, (sy * 6) | 0);
        if (wear > 0.88 && ndl > 0.35) lum += 0.05;
        if (wear < 0.10 && ndl < 0.55) lum -= 0.05;

        let idx = Math.floor(lum * (LEATHER.length - 1) + bayer * 0.62);
        if (idx < 0) idx = 0;
        if (idx > LEATHER.length - 1) idx = LEATHER.length - 1;

        let col = LEATHER[idx];
        // Crisp tiny glossy pebble catchlights near top-left highlight core
        if (Math.hypot(nx + 0.39, ny + 0.44) < 0.12 && peb > 0.16) col = LEATHER[11];
        else if (Math.hypot(nx + 0.39, ny + 0.44) < 0.05) col = SPARK;

        layer[y * N + x] = col;
      }
    }

    // Selective tinted 1px outline with reinforced 2px dark base on shadowed bottom
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
        const i = y * N + x;
        if (layer[i]) {
          out[i] = layer[i];
          continue;
        }
        if (layer[i - 1] || layer[i + 1] || layer[i - N] || layer[i + N]) {
          const litSide = (x - cx) * -0.5 + (y - cy) * -0.6 > 18;
          const darkSide = (y - cy) > 12 || (x - cx) > 22;
          out[i] = litSide ? OUT_L : (darkSide ? OUT_D : OUT_M);
        }
      }
    }
    for (let y = y0 - 2; y <= y1 + 2; y++) {
      for (let x = x0 - 2; x <= x1 + 2; x++) {
        if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
        const i = y * N + x;
        if (out[i] !== 0 || y <= cy + 20) continue;
        if (layer[i - 2 * N] && !layer[i - N]) out[i] = OUT_D;
      }
    }

    // Energetic airborne speed streaks on fast drop/rebound & crisp floor impact sparks
    if (f === 1 || f === 2 || (f >= 16 && f <= 18)) {
      const topY = Math.round(cy - ry - 4);
      const streakLen = f <= 2 ? 9 : 11;
      for (const side of [-1, 1]) {
        const sx = Math.round(cx + side * (rx + 4));
        for (let k = 0; k < streakLen; k++) {
          const py = f <= 2 ? topY + 24 - k : topY + 18 + k;
          if (sx > 3 && sx < N - 4 && py > 3 && py < N - 4) {
            out[py * N + sx] = k < 4 ? SPARK : RIM_GLOW;
          }
        }
      }
    }
    if (f >= 20 && f <= 22) {
      const sp = f === 21 ? 6 : 0;
      const sy = 135;
      for (const side of [-1, 1]) {
        const bx = cx + side * (56 + sp);
        for (let k = 0; k < 7; k++) {
          const px = bx + side * k;
          const py = sy - Math.round(k * 0.6);
          if (px > 3 && px < N - 4 && py > 3 && py < N - 4) {
            out[py * N + px] = k < 3 ? SPARK : RIM_GLOW;
          }
        }
        const bx2 = cx + side * (60 + sp);
        const py2 = sy + 4;
        if (bx2 > 3 && bx2 < N - 4 && py2 > 3 && py2 < N - 4) {
          out[py2 * N + bx2] = SPARK;
          out[py2 * N + bx2 + side] = RIM_GLOW;
        }
      }
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    drawFrame(f);
    return canvas;
  };
})();
return sport_basketball_hi;
},
function(){
const sport_baseball_glove_hi = (() => {
  const N = 164;
  const PERIOD = 36;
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

  const OUT_D = hex("#261215");
  const OUT_M = hex("#47211a");
  const OUT_BALL = hex("#453d54");

  const LEATHER = [
    hex("#2b110d"), hex("#401a12"), hex("#592616"), hex("#75341b"),
    hex("#944522"), hex("#b35a2b"), hex("#cf7437"), hex("#e6914c"),
    hex("#f2b06d"), hex("#fad096")
  ];
  const LACE = [hex("#592d14"), hex("#85481f"), hex("#b86e30"), hex("#e39d52"), hex("#fad287")];
  const BALL = [hex("#7a829e"), hex("#a2abc4"), hex("#c7cfe3"), hex("#e3e8f5"), hex("#f3f6fc"), hex("#ffffff")];
  const RED = [hex("#6b0f1e"), hex("#a61a2c"), hex("#d92b3b"), hex("#ff636b"), hex("#ffb5b5")];
  const METAL = [hex("#383e52"), hex("#656e8a"), hex("#a4aec9"), hex("#dde3f2"), hex("#ffffff")];
  const SPARK = hex("#fff1a8");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  let dx0 = N, dy0 = N, dx1 = 0, dy1 = 0;
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    buf[y * N + x] = c;
    if (x < dx0) dx0 = x;
    if (x > dx1) dx1 = x;
    if (y < dy0) dy0 = y;
    if (y > dy1) dy1 = y;
  }
  // Precomputed 64x64 smooth leather grain lookup table for crisp fast rendering
  const GRAIN = new Float32Array(64 * 64);
  for (let y = 0; y < 64; y++) {
    for (let x = 0; x < 64; x++) {
      GRAIN[y * 64 + x] = (snoise(x * 0.35, y * 0.35) - 0.5) + (hash(x, y) - 0.5) * 0.45;
    }
  }
  function rampPick(ramp, lum, x, y, grainAmt) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const g = grainAmt ? GRAIN[((y & 63) << 6) | (x & 63)] * grainAmt : 0;
    const idx = Math.floor((lum + g) * (ramp.length - 1) + b);
    return ramp[idx < 0 ? 0 : idx >= ramp.length ? ramp.length - 1 : idx];
  }
  function flush(edgeCol, castShadow) {
    if (dx1 < dx0) return;
    const x0 = Math.max(3, dx0 - 1), x1 = Math.min(N - 4, dx1 + 1);
    const y0 = Math.max(3, dy0 - 1), y1 = Math.min(N - 4, dy1 + 1);
    const sy1 = castShadow ? Math.min(N - 4, dy1 + 3) : y1;
    const sx1 = castShadow ? Math.min(N - 4, dx1 + 2) : x1;
    for (let y = y0; y <= sy1; y++) {
      for (let x = x0; x <= sx1; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (y <= y1 && x <= x1 && (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N])) {
          out[i] = edgeCol;
        } else if (castShadow && out[i] && (buf[i - N * 2 - 1] || buf[i - N * 3 - 2])) {
          const c = out[i];
          const r = ((c & 255) * 0.62) | 0;
          const g = (((c >> 8) & 255) * 0.58) | 0;
          const b = (((c >> 16) & 255) * 0.62) | 0;
          out[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
        }
      }
    }
    for (let y = dy0; y <= dy1; y++) {
      const row = y * N;
      for (let x = dx0; x <= dx1; x++) {
        if (buf[row + x]) { out[row + x] = buf[row + x]; buf[row + x] = 0; }
      }
    }
    dx0 = dy0 = N; dx1 = dy1 = 0;
  }
  function capsule(x0, y0, x1, y1, r0, r1, ramp, texAmt, creaseBias) {
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1;
    const pad = Math.max(r0, r1) + 2;
    const minx = Math.floor(Math.min(x0, x1) - pad), maxx = Math.ceil(Math.max(x0, x1) + pad);
    const miny = Math.floor(Math.min(y0, y1) - pad), maxy = Math.ceil(Math.max(y0, y1) + pad);
    for (let y = miny; y <= maxy; y++) {
      for (let x = minx; x <= maxx; x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / len2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + dx * t, py = y0 + dy * t;
        const r = r0 + (r1 - r0) * t;
        const ex = (x - px) / r, ey = (y - py) / r;
        const d2 = ex * ex + ey * ey;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        let lum = 0.14 + 0.80 * Math.max(0, -0.45 * ex - 0.55 * ey + 0.70 * nz);
        if (creaseBias) lum += creaseBias(t, ex, ey);
        // Subtle oiled leather wear polish near ridge
        if (nz > 0.86 && ex < 0.05) lum += 0.09;
        put(x, y, rampPick(ramp, lum, x, y, texAmt));
      }
    }
  }
  function laceSeg(x0, y0, x1, y1, w, shadeShift) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / len, ny = dx / len;
    const steps = Math.ceil(len * 1.4);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + dx * t, cy = y0 + dy * t;
      for (let k = -w; k <= w; k += 0.5) {
        const u = k / w;
        const lit = 0.25 + 0.68 * (1 - u * u) * (u < 0 ? 1.05 : 0.78) + (shadeShift || 0);
        put(cx + nx * k, cy + ny * k, rampPick(LACE, lit, Math.round(cx), Math.round(cy), 0.14));
      }
    }
  }
  function stitchDash(x0, y0, x1, y1, dashLen, gapLen) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.max(1, Math.hypot(dx, dy));
    const period = dashLen + gapLen;
    for (let s = 0; s <= len; s += 0.7) {
      const m = s % period;
      if (m > dashLen) continue;
      const x = x0 + dx * (s / len), y = y0 + dy * (s / len);
      put(x, y, m < dashLen * 0.6 ? LACE[4] : LACE[2]);
      put(x + 0.6, y + 0.7, LACE[0]);
    }
  }
  function drawBaseball(cx, cy, r, spin) {
    const minx = Math.floor(cx - r - 1), maxx = Math.ceil(cx + r + 1);
    const miny = Math.floor(cy - r - 1), maxy = Math.ceil(cy + r + 1);
    const cs = Math.cos(spin), sn = Math.sin(spin);
    for (let y = miny; y <= maxy; y++) {
      const ny = (y - cy) / r;
      for (let x = minx; x <= maxx; x++) {
        const nx = (x - cx) / r;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const ndl = Math.max(0, -0.45 * nx - 0.54 * ny + 0.71 * nz);
        let lum = 0.16 + 0.80 * ndl;
        // Soft cowhide leather pebble texture
        const cow = (snoise(x * 0.55, y * 0.55) - 0.5) * 0.10 + (hash(x, y) - 0.5) * 0.05;
        if (Math.hypot(nx + 0.35, ny + 0.37) < 0.20) lum += 0.20;
        let col = rampPick(BALL, lum + cow, x, y, 0);

        // Two rotating double-curved classic red stitched seams
        const rx = nx * cs - nz * sn;
        const rz = nx * sn + nz * cs;
        const ry = ny;
        const sA = Math.abs(Math.hypot(rx + 0.90, ry + 0.08) - 0.81);
        const sB = Math.abs(Math.hypot(rx - 0.88, ry - 0.10) - 0.83);
        const dist = Math.min(sA, sB);
        if (dist < 0.095 && rz > -0.15) {
          const isA = sA < sB;
          const cxS = isA ? -0.90 : 0.88;
          const cyS = isA ? -0.08 : 0.10;
          const ang = Math.atan2(ry - cyS, rx - cxS);
          const wave = Math.sin(ang * 24.0);
          if (dist < 0.028) {
            col = rampPick(RED, 0.18 + ndl * 0.45, x, y, 0);
          } else if (Math.abs(wave) > 0.70) {
            // Slanted chevron stitch threads with dark puncture eyelet
            const threadLit = ndl * 0.72 + 0.18;
            col = dist > 0.074 ? RED[0] : rampPick(RED, threadLit + 0.12, x, y, 0);
          } else if (dist < 0.048) {
            // Recessed stitched groove shadow
            col = rampPick(BALL, lum - 0.22, x, y, 0);
          }
        }
        put(x, y, col);
      }
    }
    put(cx - r * 0.35, cy - r * 0.39, BALL[5]);
    put(cx - r * 0.31, cy - r * 0.39, BALL[5]);
    put(cx - r * 0.35, cy - r * 0.35, BALL[5]);
    flush(OUT_BALL, true);
  }

  // Cache sculpted glove layers (deep-pocket vs lifted-ball pocket) + front thumb lip
  function buildGloveLayer(pocketDepth, withLip) {
    const savedOut = new Uint32Array(N * N);
    const prevOut = out.slice();
    out.fill(0);
    // 1. Woven rawhide basket-web
    laceSeg(42, 65, 72, 36, 3.0, -0.05);
    laceSeg(39, 77, 75, 49, 3.0, -0.08);
    laceSeg(41, 88, 76, 63, 2.6, -0.10);
    laceSeg(47, 57, 62, 82, 2.4, 0.08);
    laceSeg(56, 48, 70, 72, 2.4, 0.12);
    laceSeg(65, 39, 78, 60, 2.3, 0.05);
    for (const [wx, wy] of [[49, 59], [58, 50], [67, 42], [53, 68], [62, 59], [71, 51]]) {
      put(wx, wy, LACE[0]); put(wx - 1, wy - 1, LACE[4]);
    }
    flush(OUT_D, false);
    if (withLip) {
      capsule(57, 119, 38, 97, 11.2, 8.6, LEATHER, 0.16, null);
      stitchDash(55, 120, 77, 126, 3.2, 2.4);
      flush(OUT_D, true);
      savedOut.set(out);
      out.set(prevOut);
      return savedOut;
    }
    out.fill(0);
    // Re-draw web into clean base
    laceSeg(42, 65, 72, 36, 3.0, -0.05);
    laceSeg(39, 77, 75, 49, 3.0, -0.08);
    laceSeg(41, 88, 76, 63, 2.6, -0.10);
    laceSeg(47, 57, 62, 82, 2.4, 0.08);
    laceSeg(56, 48, 70, 72, 2.4, 0.12);
    laceSeg(65, 39, 78, 60, 2.3, 0.05);
    for (const [wx, wy] of [[49, 59], [58, 50], [67, 42], [53, 68], [62, 59], [71, 51]]) {
      put(wx, wy, LACE[0]); put(wx - 1, wy - 1, LACE[4]);
    }
    flush(OUT_D, false);
    const fingers = [
      [78, 74, 82, 30, 13.0, 10.6],
      [95, 78, 107, 32, 13.2, 10.8],
      [110, 88, 129, 44, 12.6, 10.0],
      [118, 102, 139, 68, 11.4, 9.2]
    ];
    for (let k = fingers.length - 1; k >= 0; k--) {
      const [x0, y0, x1, y1, r0, r1] = fingers[k];
      capsule(x0, y0, x1, y1, r0, r1, LEATHER, 0.16, (t, ex) => (
        (Math.abs(ex - 0.12) < 0.08 ? -0.14 : 0) + (t > 0.7 ? -0.06 : 0.05 * Math.sin(t * Math.PI))
      ));
      stitchDash(x0 - 4, y0 - 8, x1 - 4, y1 + 8, 3.0, 2.6);
      laceSeg(x1 - 2, y1 + 3, x1 + 3, y1 + 7, 1.3, 0.12);
      flush(OUT_D, true);
    }
    laceSeg(85, 29, 105, 31, 1.9, 0.16);
    laceSeg(86, 33, 104, 35, 1.5, -0.04);
    laceSeg(109, 34, 127, 45, 1.9, 0.12);
    laceSeg(130, 48, 138, 66, 1.8, 0.06);
    flush(OUT_D, false);
    capsule(50, 114, 30, 71, 15.0, 11.4, LEATHER, 0.18, (t, ex) => (
      Math.abs(ex + 0.15) < 0.07 ? -0.12 : 0
    ));
    stitchDash(43, 108, 24, 72, 3.0, 2.5);
    laceSeg(31, 71, 38, 66, 1.5, 0.12);
    flush(OUT_D, true);
    const pcx = 81, pcy = 99, prx = 41.5, pry = 32.5;
    for (let y = Math.floor(pcy - pry - 1); y <= Math.ceil(pcy + pry + 1); y++) {
      const ny = (y - pcy) / pry;
      for (let x = Math.floor(pcx - prx - 1); x <= Math.ceil(pcx + prx + 1); x++) {
        const nx = (x - pcx) / prx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const pocketDist = Math.hypot((nx + 0.06) * 1.06, (ny + 0.16) * 1.12);
        let lum;
        if (pocketDist < 0.72) {
          const u = pocketDist / 0.72;
          lum = 0.06 + u * u * pocketDepth + (1 - nz) * 0.06;
        } else {
          lum = 0.18 + 0.72 * Math.max(0, -0.44 * nx - 0.56 * ny + 0.70 * nz);
        }
        const creaseA = Math.abs(ny - 0.44 - Math.sin(nx * 2.2) * 0.10);
        const creaseB = Math.abs(nx + 0.36 + ny * 0.45);
        if (creaseA < 0.06 && Math.abs(nx) < 0.65) lum -= 0.18;
        if (creaseB < 0.05 && ny > 0.1 && ny < 0.7) lum -= 0.13;
        put(x, y, rampPick(LEATHER, lum, x, y, 0.18));
      }
    }
    stitchDash(51, 114, 72, 125, 3.2, 2.4);
    stitchDash(95, 124, 117, 112, 3.2, 2.4);
    for (let k = 0; k < 4; k++) laceSeg(112 - k * 4, 115 + k * 2.2, 116 - k * 4, 121 + k * 2.0, 1.3, 0.06);
    flush(OUT_D, true);
    const wcx = 84, wcy = 131, wrx = 34.5, wry = 16.5;
    for (let y = Math.floor(wcy - wry - 1); y <= Math.ceil(wcy + wry + 1); y++) {
      const ny = (y - wcy) / wry;
      for (let x = Math.floor(wcx - wrx - 1); x <= Math.ceil(wcx + wrx + 1); x++) {
        const nx = (x - wcx) / wrx;
        if (nx * nx + ny * ny > 1) continue;
        const nz = Math.sqrt(1 - nx * nx - ny * ny);
        let lum = 0.20 + 0.74 * Math.max(0, -0.38 * nx - 0.56 * ny + 0.73 * nz);
        if (Math.abs(ny + 0.34) < 0.14) lum += 0.14;
        if (ny > 0.58) lum -= 0.16;
        put(x, y, rampPick(LEATHER, lum, x, y, 0.16));
      }
    }
    stitchDash(55, 125, 113, 125, 3.5, 2.5);
    stitchDash(57, 138, 111, 138, 3.5, 2.5);
    const bxS = 62, byS = 132;
    for (let dy = -6; dy <= 6; dy++) {
      for (let dx = -6; dx <= 6; dx++) {
        const d = Math.hypot(dx, dy);
        if (d > 5.8) continue;
        let lum = 0.25 + 0.72 * Math.max(0, (-dx * 0.5 - dy * 0.6) / 5.8 + 0.55);
        if (d > 4.2 && d < 5.2) lum -= 0.22;
        if (d < 1.8) lum += 0.16;
        put(bxS + dx, byS + dy, rampPick(METAL, lum, bxS + dx, byS + dy, 0.04));
      }
    }
    flush(OUT_M, true);
    savedOut.set(out);
    out.set(prevOut);
    return savedOut;
  }

  function compactLayer(src) {
    const idx = [], col = [];
    for (let i = 0; i < N * N; i++) {
      if (src[i]) { idx.push(i); col.push(src[i]); }
    }
    return { idx: Int32Array.from(idx), col: Uint32Array.from(col) };
  }
  const GLOVE_DEEP = compactLayer(buildGloveLayer(0.22, false));
  const GLOVE_OPEN = compactLayer(buildGloveLayer(0.36, false));
  const THUMB_LIP = compactLayer(buildGloveLayer(0.22, true));
  function blit(layerObj, dy) {
    const shift = dy * N;
    const idx = layerObj.idx, col = layerObj.col;
    for (let i = 0; i < idx.length; i++) {
      const dst = idx[i] + shift;
      if (dst >= 0 && dst < N * N) out[dst] = col[i];
    }
  }

  function render(f) {
    out.fill(0);
    if (dx1 >= dx0) { buf.fill(0); dx0 = dy0 = N; dx1 = dy1 = 0; }

    let ballLift = 0, gloveDy = 0, spin = 0.10, spark = 0;
    if (f >= 6 && f < 10) {
      const p = (f - 6) / 4;
      ballLift = -4.2 * Math.sin(p * Math.PI * 0.5);
      gloveDy = 3.2 * Math.sin(p * Math.PI * 0.5);
    } else if (f >= 10 && f < 28) {
      const p = (f - 10) / 18;
      ballLift = -4.2 * (1 - p) + Math.sin(p * Math.PI) * 34.0;
      gloveDy = (1 - p) * 3.2 - Math.sin(p * Math.PI) * 2.8;
      spin = 0.10 + p * 1.30;
      if (p > 0.24 && p < 0.76) spark = Math.sin(((p - 0.24) / 0.52) * Math.PI);
    } else if (f >= 28 && f < 32) {
      const p = (f - 28) / 4;
      ballLift = -Math.sin(p * Math.PI) * 3.4;
      gloveDy = Math.sin(p * Math.PI) * 4.0;
      spin = 0.10;
    }
    const gy = Math.round(gloveDy);

    blit(ballLift > 6 ? GLOVE_OPEN : GLOVE_DEEP, gy);

    const ballX = 79;
    const ballY = Math.round(85 + gy * 0.35 - ballLift);
    drawBaseball(ballX, ballY, 25.5, spin);

    if (ballLift < 10) blit(THUMB_LIP, gy);

    // Playful golden pop sparkle ticks near rising baseball peak
    if (spark > 0.2) {
      const sy = ballY - 28;
      if (sy > 7) {
        const len = Math.round(2 + spark * 5);
        for (const side of [-1, 1]) {
          for (let k = 0; k < len; k++) {
            const px = ballX + side * (22 + k);
            const py = sy + Math.round(k * 0.7);
            if (px > 3 && px < N - 4 && py > 3 && py < N - 4) out[py * N + px] = SPARK;
          }
        }
        if (spark > 0.65 && sy > 12) {
          for (let k = -4; k <= 4; k++) {
            out[sy * N + ballX + k] = k === 0 ? BALL[5] : SPARK;
            out[(sy + k) * N + ballX] = k === 0 ? BALL[5] : SPARK;
          }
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
return sport_baseball_glove_hi;
},
function(){
const sport_pingpong_set_hi = (() => {
  const N = 164;
  const PERIOD = 36;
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

  const OUT_T = rgb("#14192e");
  const OUT_B = rgb("#401815");
  const TABLE = [rgb("#0c244d"), rgb("#123978"), rgb("#1b52a3"), rgb("#276ec7"), rgb("#3e8de3"), rgb("#6cb1f5")];
  const SIDE_L = [rgb("#18243d"), rgb("#243657"), rgb("#334a73")];
  const SIDE_R = [rgb("#0f172b"), rgb("#16233d"), rgb("#1f3052")];
  const TRIM_R = [rgb("#7d1828"), rgb("#b82a38"), rgb("#e65359")];
  const LINE_W = rgb("#f6f9ff");
  const LINE_D = rgb("#cbd9ed");
  const NET_H = rgb("#f5f9ff");
  const NET_M = rgb("#bccbe0");
  const NET_D = rgb("#7c91b0");
  const POST = [rgb("#2b334a"), rgb("#4c597a"), rgb("#7d8cad"), rgb("#c1cde6"), rgb("#ffffff")];
  const BRASS = [rgb("#6e4b16"), rgb("#bd8b2d"), rgb("#f2c85b")];
  const BALL = [
    rgb("#691b0a"), rgb("#9c2e0f"), rgb("#cc4714"), rgb("#ef681a"),
    rgb("#ff8a2b"), rgb("#ffad4c"), rgb("#ffd480"), rgb("#fff4c7")
  ];
  const SHAD_T = rgb("#081736");
  const SHAD_M = rgb("#0f2857");
  const RING = rgb("#fff0ad");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    buf[y * N + x] = c;
  }
  function rampPick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.45;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function poly(buf, pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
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
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(buf, x, y, c);
        }
      }
    }
  }
  function seg(buf, x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4));
    const hw = (w || 1) * 0.5;
    for (let i = 0; i <= n; i++) {
      const cx = x0 + (x1 - x0) * i / n, cy = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(buf, cx, cy, c);
      else {
        for (let dy = -Math.floor(hw); dy <= Math.floor(hw); dy++) {
          for (let dx = -Math.floor(hw); dx <= Math.floor(hw); dx++) px(buf, cx + dx, cy + dy, c);
        }
      }
    }
  }
  function flush(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) out[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmp[i]) out[i] = tmp[i];
    }
    tmp.fill(0);
  }

  // Isometric tournament table corner geometry
  const TL = [67, 68];
  const TR = [148, 95];
  const BR = [96, 132];
  const BL = [15, 105];

  function drawTable(shX, shY, shR, ripple) {
    tmp.fill(0);
    // Tubular steel legs under front corner and side wings
    for (const [lx, ly, lw, lh, col] of [
      [89, 138, 13, 12, SIDE_R[0]],
      [92, 139, 5, 11, SIDE_L[1]],
      [21, 116, 11, 15, SIDE_R[0]],
      [23, 117, 4, 14, SIDE_L[1]],
      [131, 106, 11, 15, SIDE_R[0]],
      [133, 107, 4, 14, SIDE_L[1]]
    ]) {
      poly(tmp, [[lx, ly], [lx + lw, ly], [lx + lw, ly + lh], [lx, ly + lh]], col);
    }

    // Left front beveled apron with crimson edge stripe & matte texture
    poly(tmp, [BL, BR, [BR[0], BR[1] + 12], [BL[0], BL[1] + 12]], (x, y) => {
      const topY = BL[1] + (x - BL[0]) * (BR[1] - BL[1]) / (BR[0] - BL[0]);
      const d = y - topY;
      if (d < 3.6) return d < 1.5 ? TRIM_R[2] : TRIM_R[1];
      if (d < 5.0) return SIDE_L[2];
      return SIDE_L[d > 9 ? 0 : 1];
    });
    // Right beveled apron (darker shadow side)
    poly(tmp, [BR, TR, [TR[0], TR[1] + 12], [BR[0], BR[1] + 12]], (x, y) => {
      const topY = BR[1] + (x - BR[0]) * (TR[1] - BR[1]) / (TR[0] - BR[0]);
      const d = y - topY;
      if (d < 3.6) return d < 1.5 ? TRIM_R[1] : TRIM_R[0];
      if (d < 5.0) return SIDE_R[2];
      return SIDE_R[d > 9 ? 0 : 1];
    });
    // Steel corner cap bracket on front corner BR
    poly(tmp, [[BR[0] - 5, BR[1] - 1], [BR[0] + 5, BR[1] - 1], [BR[0] + 5, BR[1] + 12], [BR[0] - 5, BR[1] + 12]], (x, y) => (
      x < BR[0] ? POST[2] : POST[0]
    ));
    px(tmp, BR[0] - 2, BR[1] + 6, POST[4]);
    px(tmp, BR[0] + 2, BR[1] + 6, POST[2]);

    // Top tournament blue matte surface with diagonal soft sheen & micro grain
    poly(tmp, [TL, TR, BR, BL], (x, y) => {
      const sheen = (x - 16) * 0.0046 + (132 - y) * 0.0074;
      const band = Math.exp(-Math.pow((x * 0.6 + y * 0.8 - 118) / 22, 2)) * 0.14;
      const grit = (hash(x, y) - 0.5) * 0.035;
      return rampPick(TABLE, Math.min(1, Math.max(0, sheen + band + grit)), x, y);
    });

    // Crisp painted white border lines & perpendicular center line
    seg(tmp, TL[0] + 2, TL[1] + 2, TR[0] - 4, TR[1], LINE_D, 2.2);
    seg(tmp, TR[0] - 4, TR[1], BR[0], BR[1] - 2, LINE_W, 2.4);
    seg(tmp, BR[0], BR[1] - 2, BL[0] + 4, BL[1] - 2, LINE_W, 2.8);
    seg(tmp, BL[0] + 4, BL[1] - 2, TL[0] + 2, TL[1] + 2, LINE_D, 2.2);
    seg(tmp, 41, 87, 122, 114, LINE_D, 2.0);
    // Crisp highlight on white center line crossing net plane
    seg(tmp, 41, 86, 122, 113, LINE_W, 1.0);

    // Dithered opaque contact shadow on table directly beneath airborne ball
    const rx = Math.max(4, Math.round(shR));
    const ry = Math.max(2, Math.round(shR * 0.44));
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d2 > 1) continue;
        const sx = Math.round(shX + dx), sy = Math.round(shY + dy);
        const thr = (BAYER[(sy & 3) * 4 + (sx & 3)] + 0.5) / 16;
        if (sx >= 24 && sx <= 138 && sy >= 74 && sy <= 125) {
          if (d2 < 0.42) px(tmp, sx, sy, SHAD_T);
          else if (thr < (1 - d2) * 1.45) px(tmp, sx, sy, SHAD_M);
        }
      }
    }

    // Crisp expanding elliptical impact ripple ring when ball strikes court
    if (ripple > 0) {
      const rX = ripple === 1 ? 7 : 13;
      const rY = ripple === 1 ? 3 : 5;
      for (let a = 0; a < 32; a++) {
        const ang = (a / 32) * Math.PI * 2;
        if (ripple === 2 && (a & 1)) continue;
        px(tmp, shX + Math.cos(ang) * rX, shY + Math.sin(ang) * rY, LINE_W);
        if (ripple === 1) px(tmp, shX + Math.cos(ang) * (rX - 2), shY + Math.sin(ang) * (rY - 1), RING);
      }
    }
    flush(OUT_T);
  }

  // Diagonal tensioned table-tennis net with steel clamps & open woven mesh
  const N0 = [54, 118];
  const N1 = [108, 82];
  const NET_HT = 34;

  function drawNet(flutter) {
    tmp.fill(0);
    // Steel posts + screw-on clamp brackets with tiny brass tension wheel
    for (const [bx, by] of [N0, N1]) {
      for (let h = -NET_HT - 2; h <= 7; h++) {
        px(tmp, bx - 2, by + h, POST[0]);
        px(tmp, bx - 1, by + h, POST[3]);
        px(tmp, bx, by + h, POST[4]);
        px(tmp, bx + 1, by + h, POST[2]);
        px(tmp, bx + 2, by + h, POST[0]);
      }
      // Clamp jaw + brass thumbscrew
      for (let dy = 2; dy <= 8; dy++) {
        for (let dx = -4; dx <= 4; dx++) px(tmp, bx + dx, by + dy, dx < 0 ? POST[2] : POST[0]);
      }
      px(tmp, bx - 3, by + 5, BRASS[2]);
      px(tmp, bx - 2, by + 5, BRASS[1]);
      px(tmp, bx + 2, by + 5, BRASS[0]);
    }

    // Crisp woven open square grid mesh (shows royal blue table cleanly behind!)
    const cols = 54;
    for (let i = 2; i < cols - 1; i++) {
      const t = i / cols;
      const bx = N0[0] + (N1[0] - N0[0]) * t;
      const by = N0[1] + (N1[1] - N0[1]) * t;
      const sag = Math.sin(t * Math.PI) * 2.8;
      for (let h = 2; h < NET_HT - 4; h++) {
        const x = Math.round(bx);
        const y = Math.round(by - h + sag);
        const isV = (i % 5 === 0);
        const isH = (h % 5 === 0);
        if (isV || isH) {
          const lit = isV && isH ? NET_H : (((i + h + flutter) & 1) ? NET_M : NET_D);
          px(tmp, x, y, lit);
        }
      }
      // Woven bottom anchor rope
      px(tmp, Math.round(bx), Math.round(by + sag * 0.3), NET_D);
      px(tmp, Math.round(bx), Math.round(by + sag * 0.3) - 1, NET_M);
    }

    // Taut sewn white cotton top tape ribbon with tiny seam stitching
    for (let i = 0; i <= cols; i++) {
      const t = i / cols;
      const bx = Math.round(N0[0] + (N1[0] - N0[0]) * t);
      const sag = Math.sin(t * Math.PI) * 2.8;
      const ty = Math.round(N0[1] + (N1[1] - N0[1]) * t - NET_HT + sag);
      px(tmp, bx, ty, LINE_W);
      px(tmp, bx, ty + 1, LINE_W);
      px(tmp, bx, ty + 2, LINE_W);
      px(tmp, bx, ty + 3, (i % 3 === 0) ? NET_D : NET_M);
      px(tmp, bx, ty + 4, NET_D);
    }
    flush(OUT_T);
  }

  function drawBall(cx, cy, r, sx, sy) {
    tmp.fill(0);
    const rx = r * sx, ry = r * sy;
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      const ny = (y - cy) / ry;
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const nx = (x - cx) / rx;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const ndl = Math.max(0, -0.44 * nx - 0.54 * ny + 0.72 * nz);
        const bounce = ny > 0.55 ? (ny - 0.55) * 0.25 : 0;
        let lum = 0.14 + 0.76 * ndl + bounce;
        if (Math.hypot(nx + 0.36, ny + 0.38) < 0.24) lum = 0.98;
        let col = rampPick(BALL, lum, x, y);
        if (Math.hypot(nx + 0.37, ny + 0.40) < 0.14) col = LINE_W;
        px(tmp, x, y, col);
      }
    }
    flush(OUT_B);
  }

  function render(f) {
    out.fill(0);
    // Offset phase so frame 0 shows the orange ball boldly arcing clear of the net
    const sf = (f + 4) % PERIOD;
    const half = PERIOD / 2;
    const goRight = sf < half;
    const p = goRight ? sf / half : (sf - half) / half;
    const xL = 46, yL = 98;
    const xR = 118, yR = 104;
    const bx = goRight ? xL + (xR - xL) * p : xR + (xL - xR) * p;
    const groundY = goRight ? yL + (yR - yL) * p : yR + (yL - yR) * p;
    const arc = Math.sin(p * Math.PI);
    const by = groundY - arc * 64;
    const squash = p < 0.09 || p > 0.91;
    const sx = squash ? 1.18 : 0.96 + arc * 0.05;
    const sy = squash ? 0.84 : 1.04 - arc * 0.05;
    const shR = 11.5 - arc * 5.2;
    const ripple = (sf === 0 || sf === half) ? 1 : ((sf === 1 || sf === half + 1) ? 2 : 0);

    drawTable(bx, groundY + 2, shR, ripple);

    // Subtle crisp dotted speed trail following the flying celluloid ball
    const dir = goRight ? -1 : 1;
    if (arc > 0.26) {
      for (let k = 1; k <= 3; k++) {
        const pt = p - k * 0.075;
        if (pt < 0) continue;
        const tx = goRight ? xL + (xR - xL) * pt : xR + (xL - xR) * pt;
        const tyG = goRight ? yL + (yR - yL) * pt : yR + (yL - yR) * pt;
        const ty = tyG - Math.sin(pt * Math.PI) * 64;
        const rad = 4 - k;
        for (let dy = -rad + 1; dy < rad; dy++) {
          for (let dx = -rad + 1; dx < rad; dx++) {
            if (Math.abs(dx) + Math.abs(dy) <= rad) {
              px(out, tx + dx, ty + dy, k === 1 ? RING : (k === 2 ? LINE_D : NET_D));
            }
          }
        }
      }
      void dir;
    }

    const flutter = p > 0.44 && p < 0.56 ? 1 : 0;
    if (goRight) {
      drawNet(flutter);
      drawBall(bx, by, 11.8, sx, sy);
    } else {
      drawBall(bx, by, 11.8, sx, sy);
      drawNet(flutter);
    }

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return sport_pingpong_set_hi;
},
function(){
const sport_badminton_racket_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_B = c32("#121a30");
  const OUT_F = c32("#363b52");
  const BLUE = [c32("#0e1f45"), c32("#183b7a"), c32("#2660bd"), c32("#458de6"), c32("#80c1fa"), c32("#d1ecff")];
  const RED = [c32("#6b1121"), c32("#a81e30"), c32("#de3542"), c32("#ff7878")];
  const GRIP = [c32("#1d2636"), c32("#36465e"), c32("#5e7494"), c32("#bac7db"), c32("#e6edf7"), c32("#ffffff")];
  const STR_H = c32("#edf2fa");
  const STR_M = c32("#bcc9de");
  const STR_D = c32("#8596b3");
  const CORK = [c32("#8c735c"), c32("#ba9f86"), c32("#dfd0b8"), c32("#f2e8d8"), c32("#ffffff")];
  const FEA = [c32("#7c87a6"), c32("#aab6d1"), c32("#d2dbeb"), c32("#edf1f9"), c32("#ffffff")];
  const TEAL = [c32("#157564"), c32("#28b599"), c32("#7ce6ce")];
  const WISP = c32("#d6f0ff");

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    buf[y * N + x] = c;
  }
  function seg(buf, x0, y0, x1, y1, c, r) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.6));
    const ri = Math.ceil(r || 0);
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const cx = x0 + (x1 - x0) * t, cy = y0 + (y1 - y0) * t;
      if (!r || r <= 0.65) {
        px(buf, cx, cy, c);
      } else {
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy <= r * r) px(buf, cx + dx, cy + dy, c);
          }
        }
      }
    }
  }
  function flush(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) out[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmp[i]) out[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawRacket(tilt) {
    const ang = -Math.PI * 0.25 + tilt;
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = -uy, vy = ux;
    const hx = 104, hy = 60;
    const rx = 33.0, ry = 25.6;

    // 1. Open crisp woven nylon string bed (background stays transparent inside holes)
    const step = 6.2;
    for (let v = -ry + 3.5; v <= ry - 3.5; v += 0.5) {
      for (let u = -rx + 3.5; u <= rx - 3.5; u += 0.5) {
        if ((u * u) / ((rx - 2.6) * (rx - 2.6)) + (v * v) / ((ry - 2.6) * (ry - 2.6)) > 1) continue;
        const iu = Math.round(u / step);
        const iv = Math.round(v / step);
        const du = Math.abs(u - iu * step);
        const dv = Math.abs(v - iv * step);
        if (du < 0.52 || dv < 0.52) {
          const sx = hx + u * ux + v * vx;
          const sy = hy + u * uy + v * vy;
          let c = ((iu + iv) & 1) ? STR_M : STR_D;
          if (du < 0.52 && dv < 0.52) c = STR_H;
          else if ((du < 0.52 && (u - iu * step) < -0.1) || (dv < 0.52 && (v - iv * step) < -0.1)) c = STR_H;
          px(out, sx, sy, c);
        }
      }
    }

    tmp.fill(0);

    // 2. Anodized slim metallic cobalt frame with outer string grommet bumps
    const samples = 240;
    for (let i = 0; i < samples; i++) {
      const a = (i / samples) * Math.PI * 2;
      const u = Math.cos(a) * rx, v = Math.sin(a) * ry;
      const x = hx + u * ux + v * vx, y = hy + u * uy + v * vy;
      const nx = Math.cos(a) * ux + Math.sin(a) * vx;
      const ny = Math.cos(a) * uy + Math.sin(a) * vy;
      const lit = -0.45 * nx - 0.55 * ny;
      let c = BLUE[1];
      if (lit > 0.58) c = BLUE[5];
      else if (lit > 0.30) c = BLUE[4];
      else if (lit > 0.0) c = BLUE[3];
      else if (lit > -0.35) c = BLUE[2];
      else if (lit > -0.65) c = BLUE[1];
      else c = BLUE[0];
      seg(tmp, x, y, x, y, c, 2.8);
      // Specular metallic highlight ridge along top-left arc
      if (a > 2.25 && a < 3.65 && (i % 2 === 0)) {
        px(tmp, x - vx * 0.9 - ux * 0.5, y - vy * 0.9 - uy * 0.5, BLUE[5]);
      }
    }
    // Red side frame bumper stripes & tiny black grommet eyelets
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const u = Math.cos(a) * (rx + 1.4), v = Math.sin(a) * (ry + 1.4);
      const isBumper = (a > 0.15 && a < 0.72) || (a > 2.82 && a < 3.45);
      seg(tmp, hx + u * ux + v * vx, hy + u * uy + v * vy,
        hx + u * ux + v * vx, hy + u * uy + v * vy, isBumper ? RED[2] : BLUE[0], 1.1);
    }

    // 3. T-joint throat, red decorative collar & ultra-slim metallic shaft
    const tx = hx - ux * rx, ty = hy - uy * rx;
    const sx = hx - ux * 71.0, sy = hy - uy * 71.0;
    for (let s = 0; s <= 40; s += 0.5) {
      const t = s / 40;
      const px0 = tx + (sx - tx) * t, py0 = ty + (sy - ty) * t;
      for (let w = -2.4; w <= 2.4; w += 0.5) {
        const nw = w / 2.4;
        let c = nw < -0.45 ? BLUE[5] : (nw < -0.1 ? BLUE[4] : (nw < 0.3 ? BLUE[2] : BLUE[0]));
        if (s > 5 && s < 10) c = nw < -0.3 ? RED[3] : (nw > 0.4 ? RED[0] : RED[2]);
        px(tmp, px0 + vx * w, py0 + vy * w, c);
      }
    }
    // Tapered metallic throat cone into wrapped handle
    for (let s = -4; s <= 7; s += 0.5) {
      const u = (s + 4) / 11;
      const wMax = 2.6 + u * 4.0;
      for (let w = -wMax; w <= wMax; w += 0.5) {
        const nw = w / wMax;
        const c = nw < -0.35 ? BLUE[5] : (nw < 0.1 ? BLUE[3] : (nw < 0.55 ? BLUE[1] : BLUE[0]));
        px(tmp, sx - ux * s + vx * w, sy - uy * s + vy * w, c);
      }
    }

    // 4. Cushioned spiral-wrapped handle grip with subtle fabric embossing
    const gx0 = hx - ux * 77.0, gy0 = hy - uy * 77.0;
    const gx1 = hx - ux * 107.0, gy1 = hy - uy * 107.0;
    const gLen = 30;
    for (let i = 0; i <= gLen * 2; i++) {
      const t = i / (gLen * 2);
      const cx = gx0 + (gx1 - gx0) * t, cy = gy0 + (gy1 - gy0) * t;
      const halfW = 6.2 + t * 0.5;
      for (let w = -halfW; w <= halfW; w += 0.5) {
        const nw = w / halfW;
        const wrapPhase = ((i * 0.45 + w * 1.15) % 6.4 + 6.4) % 6.4;
        const isSeam = wrapPhase < 1.1;
        const grain = (hash(Math.round(i), Math.round(w * 2)) - 0.5) * 0.12;
        let c;
        if (isSeam) {
          c = nw < -0.25 ? GRIP[2] : (nw > 0.3 ? GRIP[0] : GRIP[1]);
        } else {
          const lit = -nw * 0.6 + 0.38 + grain;
          c = lit > 0.62 ? GRIP[5] : (lit > 0.35 ? GRIP[4] : (lit > 0.1 ? GRIP[3] : GRIP[2]));
        }
        px(tmp, cx + vx * w, cy + vy * w, c);
      }
    }
    // Blue flared butt-cap knob with crisp highlight rim
    for (let s = 0; s <= 6.5; s += 0.5) {
      const wMax = 7.4 + (s < 3 ? s * 0.35 : (6.5 - s) * 0.2);
      for (let w = -wMax; w <= wMax; w += 0.5) {
        const nw = w / wMax;
        let c = nw < -0.35 ? BLUE[5] : (nw < 0.1 ? BLUE[3] : (nw < 0.5 ? BLUE[1] : BLUE[0]));
        if (s > 1.2 && s < 2.2) c = BLUE[5];
        px(tmp, gx1 - ux * s + vx * w, gy1 - uy * s + vy * w, c);
      }
    }

    flush(OUT_B);
  }

  function drawShuttle(cx, cy, tilt, flutter) {
    tmp.fill(0);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const rot = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];

    // 1. Overlapping white goose-feather skirt with visible rachis quills & fine barbs
    const count = 7;
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 0.24;
      const sway = Math.sin(flutter + i * 0.9) * (Math.abs(i - 3) > 1 ? 2.4 : 0.8);
      const bx = -1 + Math.sin(spread) * 6.5;
      const by = Math.cos(spread) * 5.0 - 2.0;
      const tx = Math.sin(spread) * 26.5 + sway;
      const ty = -37.0 + Math.abs(spread) * 5.8;
      const p0 = rot(bx, by), p1 = rot(tx, ty);
      const vxF = p1[0] - p0[0], vyF = p1[1] - p0[1];
      const fLen = Math.max(1, Math.hypot(vxF, vyF));
      const nx = -vyF / fLen, ny = vxF / fLen;
      for (let s = 0; s <= 44; s++) {
        const t = s / 44;
        const px0 = p0[0] + vxF * t, py0 = p0[1] + vyF * t;
        const half = 1.6 + Math.pow(t, 0.72) * 4.4;
        for (let k = -half; k <= half; k += 0.5) {
          const nk = k / half;
          let c = FEA[3];
          // Fine central quill shaft + delicate diagonal barbule lines
          if (Math.abs(k) < 0.65) c = FEA[4];
          else if (t < 0.28) c = Math.abs(k) < 1.2 ? FEA[2] : FEA[0];
          else {
            const barb = ((Math.round(s * 0.8 + Math.abs(k) * 1.4)) % 3) === 0;
            if (nk > 0.35 || i === count - 1) c = barb ? FEA[0] : FEA[1];
            else if (nk < -0.35 && i % 2 === 0) c = FEA[4];
            else c = barb ? FEA[2] : FEA[3];
          }
          if (i % 2 === 1 && nk > 0.58) c = FEA[0];
          px(tmp, px0 + nx * k, py0 + ny * k, c);
        }
      }
      // Crisp rounded feather vane tip glint
      px(tmp, p1[0], p1[1], FEA[4]);
    }

    // Double teal & ivory woven thread binding bands locking feather stems
    for (const [ry, w, isTeal] of [[-6.5, 9.2, false], [-17.5, 13.8, true]]) {
      for (let u = -w; u <= w; u += 0.45) {
        const nu = u / w;
        const sag = (1 - nu * nu) * 1.6;
        for (let h = -1.2; h <= 1.2; h += 0.6) {
          const p = rot(u, ry + sag + h);
          let c;
          if (isTeal) {
            c = ((Math.round(u) + Math.round(h)) & 1) ? TEAL[1] : (nu < 0 ? TEAL[2] : TEAL[0]);
          } else {
            c = nu < -0.2 ? FEA[4] : (nu > 0.4 ? FEA[0] : FEA[2]);
          }
          px(tmp, p[0], p[1], c);
        }
      }
    }

    // 2. Plump rounded leather-wrapped cork nose with crisp crimson neck band
    for (let v = 0; v <= 18.5; v += 0.45) {
      const w = Math.sqrt(Math.max(0, 1 - Math.pow(v / 18.5, 2))) * 10.6;
      for (let u = -w; u <= w; u += 0.45) {
        const p = rot(u, v + 0.5);
        const nu = u / 10.6;
        if (v < 4.6) {
          const c = nu < -0.3 ? RED[3] : (nu < 0.25 ? RED[2] : (nu < 0.65 ? RED[1] : RED[0]));
          px(tmp, p[0], p[1], c);
        } else {
          const nz = Math.sqrt(Math.max(0, 1 - nu * nu - Math.pow((v - 2) / 17.5, 2)));
          const lit = 0.16 + 0.85 * Math.max(0, -0.45 * nu - 0.35 * (v / 18.5) + 0.72 * nz);
          const idx = Math.max(0, Math.min(CORK.length - 1, Math.floor(lit * CORK.length)));
          px(tmp, p[0], p[1], CORK[idx]);
        }
      }
    }
    flush(OUT_F);
  }

  function render(f) {
    out.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const floatY = Math.sin(t) * 10.0;
    const swayX = Math.cos(t) * 3.0;
    const rTilt = Math.sin(t - 0.7) * 0.035;

    drawRacket(rTilt);

    // Light crisp floating air ripples drifting under shuttlecock cork
    const sx = 53 + swayX;
    const sy = 67 + floatY;
    if (Math.sin(t) > -0.35) {
      const wy = Math.round(sy + 26);
      seg(out, sx - 6, wy, sx + 1, wy + 1, WISP, 1);
      seg(out, sx - 2, wy + 6, sx + 5, wy + 7, STR_M, 1);
      px(out, sx - 8, wy + 10, WISP);
      px(out, sx - 7, wy + 10, WISP);
    }

    drawShuttle(sx, sy, 0.22 + Math.sin(t - 0.4) * 0.14, t * 2);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return sport_badminton_racket_hi;
},
function(){
const sport_bowling_pin_ball_hi = (() => {
  const N = 164;
  const PERIOD = 36;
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

  const OUT_P = rgb("#2b263d");
  const OUT_B = rgb("#10142b");
  const PIN = [
    rgb("#848aa8"), rgb("#a5adc7"), rgb("#c5cce0"), rgb("#dfe4f2"),
    rgb("#f2f4fa"), rgb("#fafbfe"), rgb("#ffffff")
  ];
  const STRIPE = [rgb("#6e0f20"), rgb("#9e182a"), rgb("#cf2536"), rgb("#f54e56"), rgb("#ff9994")];
  const BALL = [
    rgb("#091029"), rgb("#102152"), rgb("#18367a"), rgb("#2151ab"),
    rgb("#2e70d6"), rgb("#4a94f0"), rgb("#7ec0ff"), rgb("#c7e8ff"), rgb("#ffffff")
  ];
  const HOLE_IN = rgb("#080b1c");
  const HOLE_RIM = rgb("#78beff");
  const SH_D = rgb("#463f5c");
  const SH_M = rgb("#696282");
  const GLINT = rgb("#fff8d4");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  let tx0 = N, ty0 = N, tx1 = 0, ty1 = 0;
  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    buf[y * N + x] = c;
    if (buf === tmp) {
      if (x < tx0) tx0 = x;
      if (x > tx1) tx1 = x;
      if (y < ty0) ty0 = y;
      if (y > ty1) ty1 = y;
    }
  }
  function pick(ramp, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.44;
    const i = Math.floor(v * (ramp.length - 1) + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function flush(edge) {
    if (tx1 < tx0) return;
    const x0 = Math.max(3, tx0 - 1), x1 = Math.min(N - 4, tx1 + 1);
    const y0 = Math.max(3, ty0 - 1), y1 = Math.min(N - 4, ty1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) out[i] = edge;
      }
    }
    for (let y = ty0; y <= ty1; y++) {
      const row = y * N;
      for (let x = tx0; x <= tx1; x++) {
        if (tmp[row + x]) { out[row + x] = tmp[row + x]; tmp[row + x] = 0; }
      }
    }
    tx0 = ty0 = N; tx1 = ty1 = 0;
  }

  // Precomputed pin radius lookup table (256 entries)
  const PIN_LUT = new Float32Array(257);
  for (let i = 0; i <= 256; i++) {
    const t = i / 256;
    if (t < 0.14) PIN_LUT[i] = Math.sqrt(Math.max(0, 1 - Math.pow((0.14 - t) / 0.14, 2))) * 0.122;
    else if (t < 0.25) PIN_LUT[i] = 0.122 - ((t - 0.14) / 0.11) * 0.034;
    else if (t < 0.36) PIN_LUT[i] = 0.088 + ((t - 0.25) / 0.11) * 0.015;
    else if (t < 0.68) PIN_LUT[i] = 0.103 + Math.sin(((t - 0.36) / 0.32) * Math.PI * 0.5) * 0.126;
    else PIN_LUT[i] = 0.229 - Math.pow((t - 0.68) / 0.32, 1.8) * 0.072;
  }
  function pinRadius(t) {
    if (t < 0 || t > 1) return 0;
    return PIN_LUT[(t * 256) | 0];
  }

  function drawPin(bx, by, height, tilt) {
    tmp.fill(0);
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const minx = Math.floor(bx - height * 0.44), maxx = Math.ceil(bx + height * 0.44);
    const miny = Math.floor(by - height - 2), maxy = Math.ceil(by + 3);
    for (let y = miny; y <= maxy; y++) {
      for (let x = minx; x <= maxx; x++) {
        const dx = x - bx, dy = y - by;
        const lu = dx * ca + dy * sa;
        const lv = -dx * sa + dy * ca;
        const t = (lv + height) / height;
        const r = pinRadius(t) * height;
        if (r <= 0.4 || Math.abs(lu) > r) continue;
        const nx = lu / r;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        let lum = 0.16 + 0.78 * Math.max(0, -0.52 * nx + 0.74 * nz - 0.15 * (t - 0.35));
        // Glossy vertical clear-coat reflection strip on rounded lacquer shoulder
        if (nx > -0.52 && nx < -0.26 && t > 0.06 && t < 0.88) lum += 0.22;
        // Subtle blue ambient bounce from bowling ball near bottom
        if (t > 0.86) lum -= (t - 0.86) * 0.9;
        const isStripe = (t > 0.264 && t < 0.326) || (t > 0.362 && t < 0.422);
        const isEdge = Math.abs(t - 0.264) < 0.009 || Math.abs(t - 0.326) < 0.009 ||
          Math.abs(t - 0.362) < 0.009 || Math.abs(t - 0.422) < 0.009;
        if (isEdge) {
          px(tmp, x, y, STRIPE[0]);
        } else if (isStripe) {
          px(tmp, x, y, pick(STRIPE, lum, x, y));
        } else {
          px(tmp, x, y, pick(PIN, lum, x, y));
        }
      }
    }
    flush(OUT_P);
  }

  function drawBall(cx, cy, r, roll) {
    tmp.fill(0);
    const holes = [
      [cx - 8.6 + roll * 3.4, cy - 12.2, 4.9],
      [cx + 5.2 + roll * 3.4, cy - 13.8, 4.9],
      [cx - 1.4 + roll * 4.0, cy + 0.6, 5.6]
    ];
    for (let y = Math.floor(cy - r - 1); y <= Math.ceil(cy + r + 1); y++) {
      const ny = (y - cy) / r;
      for (let x = Math.floor(cx - r - 1); x <= Math.ceil(cx + r + 1); x++) {
        const nx = (x - cx) / r;
        const d2 = nx * nx + ny * ny;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const swirl = snoise((nx + roll * 0.12) * 3.8 + 4.1, ny * 3.8 - 2.3);
        const band = Math.sin((nx * 3.5 + ny * 2.2) + swirl * 3.6) * 0.11;
        let lum = 0.10 + 0.72 * Math.max(0, -0.45 * nx - 0.55 * ny + 0.71 * nz) + band;
        // Curved studio glossy clear-coat reflection ribbon
        const arcD = Math.abs(Math.hypot(nx + 0.14, ny + 0.14) - 0.63);
        if (arcD < 0.085 && nx < -0.10 && ny < -0.05) lum += 0.34;
        if (Math.hypot(nx + 0.45, ny + 0.44) < 0.14) lum = 0.99;
        // Warm bounce rim along bottom
        if (ny > 0.68 && nz < 0.65) lum += 0.08;
        let c = pick(BALL, Math.max(0, Math.min(1, lum)), x, y);

        // Beveled recessed drilled finger holes
        for (const [hx, hy, hr] of holes) {
          const hd = Math.hypot(x - hx, y - hy);
          if (hd < hr) {
            c = HOLE_IN;
            if (hd > hr - 1.2 && y < hy) c = BALL[0];
            break;
          } else if (hd < hr + 1.8) {
            if (y > hy + 0.4 || x > hx + 0.6) c = HOLE_RIM;
            else c = BALL[0];
            break;
          }
        }
        px(tmp, x, y, c);
      }
    }
    const gx = Math.round(cx - r * 0.48), gy = Math.round(cy - r * 0.46);
    for (let k = -2; k <= 2; k++) {
      px(tmp, gx + k, gy, k === 0 ? PIN[6] : GLINT);
      px(tmp, gx, gy + k, k === 0 ? PIN[6] : GLINT);
    }
    flush(OUT_B);
  }

  function render(f) {
    out.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;

    // Grounded Bayer-dithered contact shadow beneath pin trio & ball
    for (let y = 132; y <= 148; y++) {
      for (let x = 22; x <= 142; x++) {
        const u = (x - 82) / 59, v = (y - 140) / 7.5;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 < 0.42) px(out, x, y, SH_D);
        else if (thr < (1 - d2) * 1.4) px(out, x, y, SH_M);
      }
    }

    // Staggered cheerful pin tilting choreography
    const tiltC = Math.sin(t) * 0.08;
    const tiltL = -0.06 + Math.sin(t - 1.2) * 0.14;
    const tiltR = 0.06 + Math.sin(t + 1.2) * 0.14;

    drawPin(82, 118, 99, tiltC);
    drawPin(46, 126, 92, tiltL);
    drawPin(118, 126, 92, tiltR);

    // Sparkling lacquer glint hopping between pin shoulders
    if (f % 18 < 7) {
      const sp = f < 18 ? [58, 36] : [108, 39];
      const rad = [0, 2, 4, 5, 4, 2, 0][f % 18];
      px(out, sp[0], sp[1], PIN[6]);
      for (let k = 1; k <= rad; k++) {
        const col = k >= rad - 1 ? GLINT : PIN[6];
        px(out, sp[0] - k, sp[1], col);
        px(out, sp[0] + k, sp[1], col);
        px(out, sp[0], sp[1] - k, col);
        px(out, sp[0], sp[1] + k, col);
      }
    }

    // Foreground pearlized cobalt bowling ball gently rocking
    const roll = Math.sin(t * 2);
    drawBall(82 + roll * 4.2, 108 + Math.abs(roll) * 1.5, 35.0, roll);

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return sport_bowling_pin_ball_hi;
},
function(){
const sport_dumbbell_pair_hi = (() => {
  const N = 164;
  const PERIOD = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const tmp = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_H = c32("#121a30");
  const HEX = [
    c32("#0c1a38"), c32("#132b59"), c32("#1c4180"), c32("#265aa8"),
    c32("#3678cc"), c32("#549be8"), c32("#87c4fc"), c32("#c9e7ff")
  ];
  const BAR = [
    c32("#2f354a"), c32("#4e5873"), c32("#7682a1"), c32("#a8b4cf"),
    c32("#d7e0f2"), c32("#f2f6ff"), c32("#ffffff")
  ];
  const KNURL_D = c32("#3d455e");
  const KNURL_L = c32("#99a6c4");
  const TICK = c32("#ffe885");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    buf[y * N + x] = c;
  }
  function pick(ramp, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (ramp.length - 1) + b);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function flush(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) out[i] = edge;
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
  function poly(buf, pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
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
  function seg(buf, x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.2));
    for (let i = 0; i <= n; i++) {
      px(buf, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    }
  }

  function drawHexWeight(cx, cy, rx, ry, dx, dy, isFront) {
    const f = hexPts(cx, cy, rx, ry, Math.PI / 6);
    const b = hexPts(cx + dx, cy + dy, rx, ry, Math.PI / 6);

    // Side rubber-coated beveled prism faces
    const faceBase = [0.28, 0.14, 0.10, 0.42, 0.68, 0.84];
    for (let i = 0; i < 6; i++) {
      const j = (i + 1) % 6;
      const lum0 = faceBase[i];
      poly(tmp, [f[i], f[j], b[j], b[i]], (x, y) => {
        const rubber = (hash(x, y) - 0.5) * 0.08;
        const grad = ((y - cy) / ry) * -0.08;
        return pick(HEX, Math.max(0, Math.min(1, lum0 + rubber + grad)), x, y);
      });
      seg(tmp, f[i][0], f[i][1], b[i][0], b[i][1], i >= 4 ? HEX[7] : (i <= 2 ? HEX[0] : HEX[4]));
    }

    if (isFront) {
      // Main chamfered rubber hex face with subtle micro-stipple texture
      poly(tmp, f, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const rim = Math.max(Math.abs(u), Math.abs(v * 0.92));
        const stip = (hash(x, y) - 0.5) * 0.07;
        let lum = 0.46 - u * 0.18 - v * 0.22 + stip;
        if (rim > 0.72) lum += (u + v < -0.15) ? 0.22 : (u + v > 0.4 ? -0.18 : 0.0);
        return pick(HEX, Math.max(0, Math.min(1, lum)), x, y);
      });
      // Beveled recessed inner hex panel
      const inner = hexPts(cx, cy, rx * 0.60, ry * 0.60, Math.PI / 6);
      poly(tmp, inner, (x, y) => {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const stip = (hash(x, y) - 0.5) * 0.06;
        return pick(HEX, Math.max(0, Math.min(1, 0.24 - u * 0.16 - v * 0.18 + stip)), x, y);
      });
      // Crisp inner bevel rim highlight lines
      seg(tmp, inner[0][0], inner[0][1], inner[1][0], inner[1][1], HEX[5]);
      seg(tmp, inner[1][0], inner[1][1], inner[2][0], inner[2][1], HEX[5]);
      seg(tmp, inner[3][0], inner[3][1], inner[4][0], inner[4][1], HEX[0]);
      seg(tmp, inner[4][0], inner[4][1], inner[5][0], inner[5][1], HEX[0]);

      // Central machined stainless hex bolt cap
      for (let dy2 = -5; dy2 <= 5; dy2++) {
        for (let dx2 = -5; dx2 <= 5; dx2++) {
          const d = Math.hypot(dx2, dy2);
          if (d > 5.0) continue;
          let lum = 0.35 + 0.65 * Math.max(0, (-dx2 * 0.5 - dy2 * 0.6) / 5 + 0.5);
          if (d > 4.0) lum -= 0.28;
          else if (d < 1.8) lum += 0.18;
          px(tmp, cx + dx2, cy + dy2, pick(BAR, Math.max(0, Math.min(1, lum)), cx + dx2, cy + dy2));
        }
      }
      // Sharp upper edge catchlights
      seg(tmp, f[3][0], f[3][1], f[4][0], f[4][1], HEX[7]);
      seg(tmp, f[4][0], f[4][1], f[5][0], f[5][1], HEX[6]);
      seg(tmp, f[2][0], f[2][1], f[3][0], f[3][1], HEX[6]);
    }
  }

  function drawDumbbell(cx, cy, ang, pulse) {
    tmp.fill(0);
    const ux = Math.cos(ang), uy = Math.sin(ang);
    const vx = -uy, vy = ux;
    const span = 30.5;
    const rx = 13.8, ry = 20.5;

    // Back-left hex plate thickness
    const lx = cx - ux * span, ly = cy - uy * span;
    drawHexWeight(lx - 9.5, ly - 2.4, rx * 0.96, ry * 0.96, 14, 3.6, false);

    // Chrome steel handle bar with raised collar sleeves & diamond crosshatch knurling
    for (let s = -span; s <= span; s += 0.45) {
      const bx = cx + ux * s, by = cy + uy * s;
      const isCollar = Math.abs(s) > span - 12.2;
      const isBevel = Math.abs(Math.abs(s) - (span - 12.2)) < 1.4;
      const halfW = isCollar ? 7.6 : (isBevel ? 6.6 : 5.4);
      for (let w = -halfW; w <= halfW; w += 0.45) {
        const nw = w / halfW;
        // Polished cylindrical chrome reflection curve
        let lum = 0.25 + 0.72 * Math.exp(-Math.pow((nw + 0.36) * 2.2, 2));
        if (nw > 0.25) lum -= (nw - 0.25) * 0.35;
        if (nw > 0.72) lum += 0.22; // crisp steel bounce rim
        let col;
        if (!isCollar && Math.abs(s) < 15.0) {
          // True diamond knurling pattern
          const dA = ((s * 0.85 + w * 0.95) % 2.6 + 2.6) % 2.6;
          const dB = ((s * 0.85 - w * 0.95) % 2.6 + 2.6) % 2.6;
          if (dA < 0.75 && dB < 0.75) col = nw < -0.1 ? KNURL_L : KNURL_D;
          else if (dA < 0.55 || dB < 0.55) col = BAR[Math.max(0, Math.min(6, Math.floor(lum * 6.5) - 1))];
          else col = pick(BAR, Math.max(0, Math.min(1, lum)), Math.round(bx), Math.round(by));
        } else {
          col = pick(BAR, Math.max(0, Math.min(1, lum)), Math.round(bx), Math.round(by));
        }
        px(tmp, bx + vx * w, by + vy * w, col);
      }
    }
    // Crisp dark/bright machined collar lip lines
    seg(tmp, cx - ux * 18.5 - vx * 6.8, cy - uy * 18.5 - vy * 6.8, cx - ux * 18.5 + vx * 6.8, cy - uy * 18.5 + vy * 6.8, BAR[0]);
    seg(tmp, cx + ux * 18.5 - vx * 6.8, cy + uy * 18.5 - vy * 6.8, cx + ux * 18.5 + vx * 6.8, cy + uy * 18.5 + vy * 6.8, BAR[6]);

    // Front-left and front-right hex weight plates
    drawHexWeight(lx, ly, rx, ry, 13.0, 2.8, true);
    const rxp = cx + ux * span, ryp = cy + uy * span;
    drawHexWeight(rxp - 4.5, ryp + 1.2, rx, ry, 13.0, 2.8, true);

    flush(OUT_H);

    // Crisp energetic lift-peak glint sparks above raised dumbbell
    if (pulse > 0.70) {
      const py = Math.round(cy - 33);
      if (py > 6) {
        for (let k = 0; k < 5; k++) {
          px(out, cx - 12 - k, py + Math.round(k * 0.7), k < 2 ? BAR[6] : TICK);
          px(out, cx + 12 + k, py + Math.round(k * 0.7), k < 2 ? BAR[6] : TICK);
        }
        for (let k = -4; k <= 4; k++) {
          px(out, cx, py - 4 + k, k === 0 ? BAR[6] : TICK);
          if (Math.abs(k) <= 2) px(out, cx + k, py - 4, k === 0 ? BAR[6] : TICK);
        }
      }
    }
  }

  function render(f) {
    out.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const waveA = Math.sin(t);
    const waveB = Math.sin(t + Math.PI);
    // Energetic alternating fitness lift rhythm
    drawDumbbell(69 + waveA * 2.0, 52 - waveA * 9.5, -0.14 - waveA * 0.07, waveA);
    drawDumbbell(93 - waveB * 2.0, 112 - waveB * 9.5, 0.14 + waveB * 0.07, waveB);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return sport_dumbbell_pair_hi;
},
function(){
const sport_jump_rope_hi = (() => {
  const N = 164;
  const PERIOD = 36;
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

  const OUT_R = rgb("#3d121a");
  const OUT_C = rgb("#0d3345");
  const RED = [
    rgb("#4d0d19"), rgb("#781423"), rgb("#a81e2d"), rgb("#d9323a"),
    rgb("#f55656"), rgb("#ff857d"), rgb("#ffc4ba"), rgb("#fff0eb")
  ];
  const GRIP = [rgb("#1c1f2e"), rgb("#2d334a"), rgb("#454e6b"), rgb("#6c789c")];
  const CAP = [rgb("#475066"), rgb("#7c89a6"), rgb("#b8c4db"), rgb("#e8eef7"), rgb("#ffffff")];
  const ROPE_F = [
    rgb("#0a4a66"), rgb("#107094"), rgb("#189bc2"), rgb("#2ec4e6"),
    rgb("#69e4f7"), rgb("#b5f6ff"), rgb("#e8feff")
  ];
  const ROPE_B = [rgb("#0a364d"), rgb("#105778"), rgb("#1a7c9e"), rgb("#36a6c7")];
  const WIND = rgb("#d9fbff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function px(buf, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    buf[y * N + x] = c;
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function flush(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (tmp[i]) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) out[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (tmp[i]) out[i] = tmp[i];
    }
    tmp.fill(0);
  }

  function drawHandle(ax, ay, dir, bobY) {
    tmp.fill(0);
    const len = 38;
    const ux = dir * 0.34, uy = 0.94;
    const vx = -uy, vy = ux;
    const sx = ax, sy = ay + bobY;

    // Chrome ball-bearing swivel eyelet ring
    for (let a = 0; a < 28; a++) {
      const ang = (a / 28) * Math.PI * 2;
      const ex = sx + Math.cos(ang) * 3.8;
      const ey = sy - 3.2 + Math.sin(ang) * 3.8;
      const lit = (-Math.cos(ang) * 0.5 - Math.sin(ang) * 0.6) * 0.5 + 0.5;
      const col = pick(CAP, lit, Math.round(ex), Math.round(ey));
      px(tmp, ex, ey, col);
      px(tmp, ex + Math.cos(ang) * 0.9, ey + Math.sin(ang) * 0.9, col);
    }

    // Ergonomic red handle with brushed chrome ferrule & stippled rubber grip bands
    for (let t = 0; t <= len; t += 0.42) {
      const u = t / len;
      const cx = sx + ux * t, cy = sy + uy * t;
      let r = 7.2;
      if (u < 0.16) r = 5.0 + u * 13.0;
      else if (u < 0.84) r = 7.1 + Math.sin(((u - 0.16) / 0.68) * Math.PI) * 2.8;
      else r = 8.1 + Math.sin(((u - 0.84) / 0.16) * Math.PI) * 1.9;

      const isFerrule = u < 0.14;
      const isRib = u > 0.25 && u < 0.78 && ((t % 6.8) < 2.3);
      for (let w = -r; w <= r; w += 0.42) {
        const nw = w / r;
        const nz = Math.sqrt(Math.max(0, 1 - nw * nw));
        const tx = Math.round(cx + vx * w), ty = Math.round(cy + vy * w);
        const litBase = (dir < 0 ? -nw : nw) * -0.58 + nz * 0.52 + (1 - u) * 0.18;
        if (isFerrule) {
          const lum = 0.20 + 0.78 * Math.exp(-Math.pow(((dir < 0 ? nw : -nw) - 0.35) * 2.3, 2));
          px(tmp, tx, ty, pick(CAP, lum, tx, ty));
        } else if (isRib) {
          const stip = (hash(tx, ty) - 0.5) * 0.12;
          px(tmp, tx, ty, pick(GRIP, Math.max(0, Math.min(1, litBase * 0.8 + 0.12 + stip)), tx, ty));
        } else {
          let lum = litBase * 0.78 + 0.14;
          if (Math.abs((dir < 0 ? nw : -nw) - 0.45) < 0.14 && u > 0.18 && u < 0.88) lum += 0.24;
          px(tmp, tx, ty, pick(RED, Math.max(0, Math.min(1, lum)), tx, ty));
        }
      }
    }
    // Rounded glossy red pommel specular highlight cap
    for (let k = 8; k <= 34; k += 1) {
      const cx = sx + ux * k - vx * (dir < 0 ? 4.4 : -4.4);
      const cy = sy + uy * k - vy * (dir < 0 ? 4.4 : -4.4);
      if (k % 7 > 2) px(tmp, cx, cy, RED[7]);
    }
    flush(OUT_R);
  }

  function drawRope(lx, ly, rx, ry, archY, inFront, wavePhase) {
    tmp.fill(0);
    const ramp = inFront ? ROPE_F : ROPE_B;
    const baseR = inFront ? 5.2 : 4.1;
    const samples = 210;
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const bx = lx + (rx - lx) * t;
      const baseLine = ly + (ry - ly) * t;
      const env = Math.sin(t * Math.PI);
      const ripple = Math.sin(t * Math.PI * 3 - wavePhase) * 5.2 * env;
      const x = bx;
      const y = baseLine + archY * Math.pow(env, 0.85) + ripple;
      const rad = baseR * (0.85 + 0.28 * env * (inFront ? 1 : -0.38));
      const ri = Math.ceil(rad);
      for (let dy = -ri; dy <= ri; dy++) {
        for (let dx = -ri; dx <= ri; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 > rad * rad) continue;
          const nx = dx / rad, ny = dy / rad;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          let lum = 0.16 + 0.72 * Math.max(0, -0.38 * nx - 0.56 * ny + 0.74 * nz);
          // Spiraling braided vinyl cord weave texture
          const braid = Math.sin(t * 92.0 + (nx + ny) * 2.8);
          lum += braid * (inFront ? 0.14 : 0.08);
          if (inFront && ny < -0.25 && braid > 0.55) lum += 0.18;
          px(tmp, x + dx, y + dy, pick(ramp, Math.max(0, Math.min(1, lum)), Math.round(x + dx), Math.round(y + dy)));
        }
      }
    }
    flush(OUT_C);

    // Crisp wind slice streaks when rope whips through peak velocity
    if (Math.abs(archY) > 46) {
      const sy = Math.round(ly + archY * 0.90 + (inFront ? 10 : -10));
      if (sy > 5 && sy < N - 6) {
        for (let k = 0; k < 10; k++) {
          px(out, 58 + k, sy, k < 4 ? WIND : ROPE_F[5]);
          px(out, 96 + k, sy + (inFront ? 3 : -3), k < 4 ? WIND : ROPE_F[5]);
        }
        for (let k = 0; k < 6; k++) px(out, 79 + k, sy + (inFront ? 6 : -6), WIND);
      }
    }
  }

  function render(f) {
    out.fill(0);
    const t = (f / PERIOD) * Math.PI * 2;
    const bob = Math.sin(t * 2) * 3.4;
    const lx = 36, ly = 78;
    const rx = 128, ry = 78;
    const archY = Math.sin(t + 1.15) * 56;
    const inFront = Math.cos(t + 1.15) >= 0;

    if (inFront) {
      drawHandle(lx, ly, -1, bob);
      drawHandle(rx, ry, 1, bob);
      drawRope(lx, ly + bob - 2, rx, ry + bob - 2, archY, true, t * 2);
    } else {
      drawRope(lx, ly + bob - 2, rx, ry + bob - 2, archY, false, t * 2);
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
return sport_jump_rope_hi;
},
function(){
const toy_teddy_bear_hi = (() => {
  const N = 164;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const lay = new Uint32Array(N * N);

  function c32(h) {
    const v = parseInt(h.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }

  const OUT_F = c32("#301815");
  const OUT_B = c32("#3d0f1a");
  const FUR = [
    c32("#36190f"), c32("#4d2515"), c32("#6b361e"), c32("#8a4a28"),
    c32("#ab6235"), c32("#c97e48"), c32("#e09d63"), c32("#f0be86"), c32("#fae0b8")
  ];
  const CREAM = [
    c32("#8f6547"), c32("#b0825e"), c32("#cfa078"), c32("#e8be96"),
    c32("#f5d9b5"), c32("#fff2db")
  ];
  const BOW = [
    c32("#4d0a17"), c32("#781122"), c32("#a81c2e"), c32("#d6313e"),
    c32("#f2575e"), c32("#ff9490"), c32("#ffd0cc")
  ];
  const BLUSH = c32("#f28b9c");
  const BLUSH_L = c32("#ffadb8");
  const NOSE = c32("#291414");
  const EYE = c32("#1f111a");
  const SEAM = c32("#542a18");
  const WHITE = c32("#ffffff");
  const SPARK = c32("#ffe89c");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
    if (b === lay) {
      if (x < lx0) lx0 = x;
      if (x > lx1) lx1 = x;
      if (y < ly0) ly0 = y;
      if (y > ly1) ly1 = y;
    }
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function merge(edge) {
    if (lx1 < lx0) return;
    const x0 = Math.max(3, lx0 - 1), x1 = Math.min(N - 4, lx1 + 1);
    const y0 = Math.max(3, ly0 - 1), y1 = Math.min(N - 4, ly1 + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (lay[i]) continue;
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = edge;
      }
    }
    for (let y = ly0; y <= ly1; y++) {
      const row = y * N;
      for (let x = lx0; x <= lx1; x++) {
        if (lay[row + x]) { out[row + x] = lay[row + x]; lay[row + x] = 0; }
      }
    }
    lx0 = ly0 = N; lx1 = ly1 = 0;
  }
  function rotPt(x, y, px0, py0, ang) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    return [px0 + (x - px0) * ca - (y - py0) * sa, py0 + (x - px0) * sa + (y - py0) * ca];
  }

  // Fast 2D integer-lattice value noise for plush fur texture
  function fnoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // Soft plush form with scalloped silhouette tufts & directional short fur strokes
  function plushBall(cx, cy, rx, ry, ramp, tuftSeed, rot, pivX, pivY, furTex) {
    const ca = Math.cos(rot || 0), sa = Math.sin(rot || 0);
    const pad = Math.ceil(Math.max(rx, ry) + 4);
    const rLen = ramp.length - 1;
    const invRx = 1 / rx, invRy = 1 / ry;
    for (let dy = -pad; dy <= pad; dy++) {
      const baseV = dy * invRy;
      const baseV2 = baseV * baseV;
      if (baseV2 > 1.14) continue;
      for (let dx = -pad; dx <= pad; dx++) {
        const baseU = dx * invRx;
        const rawD2 = baseU * baseU + baseV2;
        if (rawD2 > 1.14) continue;
        let u = baseU, v = baseV, d2 = rawD2;
        if (tuftSeed && rawD2 > 0.72) {
          const ang = Math.atan2(baseV, baseU);
          const sc = 1 / (1 + Math.sin(ang * 12 + tuftSeed) * 0.036 + Math.sin(ang * 23 + tuftSeed * 1.7) * 0.018);
          u = baseU * sc; v = baseV * sc; d2 = u * u + v * v;
        }
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        let lum = 0.16 + 0.78 * Math.max(0, -0.44 * u - 0.54 * v + 0.71 * nz);
        if (furTex) {
          const fur = (fnoise(dx * 0.55 + dy * 0.12 + tuftSeed * 3, dy * 0.25) - 0.5) * 0.22;
          const micro = (hash(dx, dy) - 0.5) * 0.08;
          lum += fur + micro;
        }
        if (v > 0.55 && d2 > 0.70) lum += 0.07;
        let sx = cx + dx, sy = cy + dy;
        if (rot) {
          const qx = sx - pivX, qy = sy - pivY;
          sx = pivX + qx * ca - qy * sa;
          sy = pivY + qx * sa + qy * ca;
        }
        const ix = Math.round(sx), iy = Math.round(sy);
        if (ix < 4 || iy < 4 || ix > N - 5 || iy > N - 5) continue;
        const b = ((BAYER[(iy & 3) * 4 + (ix & 3)] + 0.5) / 16 - 0.5) * 0.42;
        const idx = Math.floor(lum * rLen + b);
        lay[iy * N + ix] = ramp[idx < 0 ? 0 : idx > rLen ? rLen : idx];
        if (ix < lx0) lx0 = ix;
        if (ix > lx1) lx1 = ix;
        if (iy < ly0) ly0 = iy;
        if (iy > ly1) ly1 = iy;
      }
    }
  }

  function plushArm(x0, y0, x1, y1, r0, r1, isRight) {
    const dx = x1 - x0, dy = y1 - y0, len2 = dx * dx + dy * dy || 1;
    const pad = Math.max(r0, r1) + 4;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len2));
        const qx = x0 + dx * t, qy = y0 + dy * t;
        const r = (r0 + (r1 - r0) * t) * (1 + Math.sin(t * 24) * 0.03);
        const ex = (x - qx) / r, ey = (y - qy) / r;
        const d2 = ex * ex + ey * ey;
        if (d2 > 1) continue;
        const nz = Math.sqrt(1 - d2);
        const fur = (snoise(x * 0.55, y * 0.35) - 0.5) * 0.20;
        const lum = 0.16 + 0.78 * Math.max(0, -0.45 * ex - 0.52 * ey + 0.72 * nz) + fur;
        px(lay, x, y, pick(FUR, Math.max(0, Math.min(1, lum)), x, y));
      }
    }
    plushBall(x1 + (isRight ? 1.2 : -1.2), y1 + 1.2, 5.8, 5.0, CREAM, 0, 0, 0, 0, false);
  }

  function render(f) {
    out.fill(0);
    if (lx1 >= lx0) { lay.fill(0); lx0 = ly0 = N; lx1 = ly1 = 0; }
    const t = (f / PERIOD) * Math.PI * 2;
    const headTilt = Math.sin(t) * 0.13;
    const bob = Math.round(Math.abs(Math.sin(t)) * -2.2);
    const waveL = Math.sin(t * 2) * 0.65;
    const waveR = Math.sin(t * 2 + 0.8) * 0.65;
    const blink = f >= 28 && f <= 30;
    const px0 = 82, py0 = 84 + bob;

    // 1. Waving fluffy arms
    plushArm(56, 94 + bob, 36 - Math.cos(waveL) * 4.5, 86 + bob - waveL * 18.0, 11.4, 11.0, false);
    merge(OUT_F);
    plushArm(108, 94 + bob, 128 + Math.cos(waveR) * 4.5, 86 + bob - waveR * 18.0, 11.4, 11.0, true);
    merge(OUT_F);

    // 2. Plump sitting body with cream tummy patch & fine seam stitch
    plushBall(82, 111 + bob, 32.5, 27.5, FUR, 1.3, 0, 0, 0, true);
    plushBall(82, 113 + bob, 18.2, 16.4, CREAM, 0.4, 0, 0, 0, true);
    for (let y = 98 + bob; y < 127 + bob; y += 3) px(lay, 82, y, y % 6 === 0 ? SEAM : CREAM[0]);
    merge(OUT_F);

    // 3. Cute sitting feet facing forward with stitched cream pads & three toe beans
    for (const side of [-1, 1]) {
      const fx = 82 + side * 25.0;
      const fy = 132 + bob;
      plushBall(fx, fy, 15.0, 12.6, FUR, 0.5 + side, 0, 0, 0, true);
      plushBall(fx + side * 1.2, fy + 2.4, 7.6, 5.8, CREAM, 0, 0, 0, 0, false);
      for (const [bx, by] of [[-4.5, -4.4], [0, -5.6], [4.5, -4.4]]) {
        plushBall(fx + bx, fy + by, 2.3, 2.1, CREAM, 0, 0, 0, 0, false);
      }
      merge(OUT_F);
    }

    // 4. Glossy crimson satin collar ribbon bow with silk folds & notched tails
    const bowSwing = Math.sin(t) * 1.4;
    for (const side of [-1, 1]) {
      for (let h = 0; h < 15; h++) {
        const rx = 82 + side * (5 + h * 1.65) + bowSwing;
        const ry = 92 + bob + h;
        const notch = h > 11 && Math.abs(h - 13.5) < 1.5;
        for (let w = -2; w <= 2; w++) {
          if (notch && w === 0) continue;
          const lum = w < 0 ? 0.65 : (w > 1 ? 0.25 : 0.45);
          px(lay, rx + w, ry, pick(BOW, lum + (side < 0 ? 0.1 : -0.05), Math.round(rx + w), ry));
        }
      }
    }
    plushBall(69, 87 + bob, 11.4, 7.8, BOW, 0, -0.25, 69, 87 + bob, false);
    plushBall(95, 87 + bob, 11.4, 7.8, BOW, 0, 0.25, 95, 87 + bob, false);
    for (let k = -4; k <= 4; k++) {
      px(lay, 72 + k, 87 + bob + Math.round(k * 0.2), BOW[0]);
      px(lay, 92 - k, 87 + bob + Math.round(k * 0.2), BOW[0]);
    }
    plushBall(82, 87 + bob, 6.2, 6.4, BOW, 0, 0, 0, 0, false);
    px(lay, 80, 85 + bob, BOW[6]);
    px(lay, 81, 85 + bob, BOW[6]);
    merge(OUT_B);

    // 5. Fuzzy round ears tilting smoothly with head
    for (const [k, ex, ey] of [[0, 52, 33 + bob], [1, 112, 33 + bob]]) {
      plushBall(ex, ey, 15.6, 15.6, FUR, 0.8 + k, headTilt, px0, py0, true);
      plushBall(ex + (k === 0 ? 1.8 : -1.8), ey + 1.8, 8.6, 8.6, CREAM, 0.3, headTilt, px0, py0, true);
    }
    merge(OUT_F);

    // 6. Plush rounded head with soft cheek tufts & cream snout muzzle
    plushBall(82, 58 + bob, 35.0, 30.2, FUR, 2.2, headTilt, px0, py0, true);
    plushBall(82, 69 + bob, 15.6, 11.8, CREAM, 0.2, headTilt, px0, py0, true);

    // Soft dithered rosy cheeks
    for (const side of [-1, 1]) {
      const [cx, cy] = rotPt(82 + side * 20.0, 65 + bob, px0, py0, headTilt);
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -6; dx <= 6; dx++) {
          const d2 = (dx * dx) / 36 + (dy * dy) / 16;
          if (d2 > 1) continue;
          const thr = (BAYER[(Math.round(cy + dy) & 3) * 4 + (Math.round(cx + dx) & 3)] + 0.5) / 16;
          if (d2 < 0.45) px(lay, cx + dx, cy + dy, BLUSH);
          else if (thr < (1 - d2) * 1.4) px(lay, cx + dx, cy + dy, BLUSH_L);
        }
      }
    }

    // Expressive glossy espresso button eyes with twin white catchlights
    for (const side of [-1, 1]) {
      const [ex, ey] = rotPt(82 + side * 14.5, 55 + bob, px0, py0, headTilt);
      if (blink) {
        for (let k = -4; k <= 4; k++) {
          const yOff = Math.round(Math.cos((k / 4) * Math.PI * 0.5) * 2.2);
          px(lay, ex + k, ey + yOff, EYE);
          px(lay, ex + k, ey + yOff + 1, EYE);
        }
      } else {
        for (let dy = -4; dy <= 5; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const d = Math.hypot(dx / 3.8, dy / 4.8);
            if (d > 1) continue;
            px(lay, ex + dx, ey + dy, d > 0.78 && dy > 0 ? FUR[0] : EYE);
          }
        }
        px(lay, ex - 1.5, ey - 1.8, WHITE);
        px(lay, ex - 0.5, ey - 1.8, WHITE);
        px(lay, ex - 1.5, ey - 0.8, WHITE);
        px(lay, ex + 1.5, ey + 2.2, CREAM[3]);
      }
    }

    // Rounded glossy chocolate button nose & sweet embroidered smile
    const [nx, ny] = rotPt(82, 65 + bob, px0, py0, headTilt);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        if ((dx * dx) / 16 + (dy * dy) / 9 <= 1 && dy < 2.2) {
          px(lay, nx + dx, ny + dy, (dx < -1 && dy < 0) ? FUR[8] : NOSE);
        }
      }
    }
    const smilePts = [
      [82, 68], [82, 70], [82, 72],
      [81, 73], [79, 73], [77, 72], [75, 70],
      [83, 73], [85, 73], [87, 72], [89, 70]
    ];
    for (const [sx, sy] of smilePts) {
      const [rx, ry] = rotPt(sx, sy + bob, px0, py0, headTilt);
      px(lay, rx, ry, NOSE);
      px(lay, rx, ry + 1, NOSE);
    }
    merge(OUT_F);

    // Subtle cheerful twinkles popping near waving paws
    const drawStar = (cx, cy, r) => {
      if (r <= 0) return;
      px(out, cx, cy, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? SPARK : WHITE;
        px(out, cx - k, cy, c);
        px(out, cx + k, cy, c);
        px(out, cx, cy - k, c);
        px(out, cx, cy + k, c);
      }
    };
    if (f >= 6 && f <= 16) drawStar(26, 56 + bob, [0, 1, 2, 3, 4, 4, 3, 2, 1, 0, 0][f - 6]);
    if (f >= 30 && f <= 40) drawStar(138, 56 + bob, [0, 1, 2, 3, 4, 4, 3, 2, 1, 0, 0][f - 30]);

    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    render(f);
    return canvas;
  };
})();
return toy_teddy_bear_hi;
},
function(){
const toy_building_blocks_hi = (() => {
  const N = 164;
  const PERIOD = 36;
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

  const OUT_W = hex("#2d181e");
  const BLUE = [hex("#0e2047"), hex("#183878"), hex("#2455ad"), hex("#3878d9"), hex("#6caaf5"), hex("#add6ff")];
  const GREEN = [hex("#0d3320"), hex("#155432"), hex("#227a46"), hex("#39a85c"), hex("#6ed481"), hex("#b0f0b4")];
  const YEL = [hex("#6e4107"), hex("#a3690e"), hex("#d4931a"), hex("#f2be35"), hex("#ffdc6b"), hex("#fff2ad")];
  const RED = [hex("#570e1b"), hex("#871726"), hex("#bf2633"), hex("#e64545"), hex("#ff7d70"), hex("#ffc0b5")];
  const WOOD = [hex("#7a5130"), hex("#a37246"), hex("#c99866"), hex("#e6be8c"), hex("#f5dbb2")];
  const SH_D = hex("#463f5c");
  const SH_M = hex("#6b6485");
  const SPARK = hex("#fff5b8");
  const WHITE = hex("#ffffff");
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function px(b, x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    b[y * N + x] = c;
  }
  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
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
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.2));
    for (let i = 0; i <= n; i++) px(buf, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function commit(edge) {
    for (let y = 3; y < N - 3; y++) {
      for (let x = 3; x < N - 3; x++) {
        const i = y * N + x;
        if (buf[i]) continue;
        if (buf[i - 1] || buf[i + 1] || buf[i - N] || buf[i + N]) out[i] = edge;
      }
    }
    for (let i = 0; i < N * N; i++) {
      if (buf[i]) out[i] = buf[i];
    }
    buf.fill(0);
  }
  function woodGrain(x, y, sx, sy) {
    const w = y * sy + snoise(x * sx, y * 0.08) * 3.8;
    const band = Math.sin(w) * 0.065;
    return band + (hash(x, y) - 0.5) * 0.03;
  }

  function drawCube(x, y, w, h, d, ramp, seed) {
    const dyTop = Math.round(d * 0.62);
    // Top face with soft matte beechwood grain showing beneath primary paint
    poly([[x, y], [x + d, y - dyTop], [x + w + d, y - dyTop], [x + w, y]], (px0, py0) => {
      const lum = 0.74 - ((px0 - x) / w) * 0.14 + woodGrain(px0 + seed * 30, py0, 0.08, 0.55);
      return pick(ramp, Math.max(0, Math.min(1, lum)), px0, py0);
    });
    // Shaded right side face
    poly([[x + w, y], [x + w + d, y - dyTop], [x + w + d, y + h - dyTop], [x + w, y + h]], (px0, py0) => {
      const lum = 0.30 - ((py0 - y) / h) * 0.14 + woodGrain(px0, py0 + seed * 20, 0.18, 0.45);
      return pick(ramp, Math.max(0, Math.min(1, lum)), px0, py0);
    });
    // Front face with sanded chamfer rim bevel & subtle painted woodgrain
    poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], (px0, py0) => {
      const u = (px0 - x) / w, v = (py0 - y) / h;
      let lum = 0.58 - u * 0.10 - v * 0.16 + woodGrain(px0 + seed * 15, py0, 0.09, 0.42);
      // Slight cast shadow near top where yellow drum rests
      if (v < 0.18 && u > 0.35 && u < 1.0 && seed === 0) lum -= 0.14;
      if (v < 0.18 && u >= 0.0 && u < 0.65 && seed === 1) lum -= 0.14;
      if (px0 <= x + 1 || py0 <= y + 1) lum += 0.24;
      else if (px0 >= x + w - 2 || py0 >= y + h - 2) lum -= 0.22;
      // Subtle sanded natural wood scuff showing on corner bevel
      if ((px0 === x && py0 === y) || (px0 === x + 1 && py0 === y + 1)) return WOOD[4];
      return pick(ramp, Math.max(0, Math.min(1, lum)), px0, py0);
    });
    seg(x + 2, y + 2, x + w - 3, y + 2, ramp[5]);
    seg(x + 2, y + 2, x + 2, y + h - 3, ramp[4]);
    seg(x + w, y, x + w, y + h, ramp[0]);
    seg(x, y, x + w, y, ramp[0]);
    seg(x + w, y, x + w + d, y - dyTop, ramp[0]);
    commit(OUT_W);
  }

  function drawCylinder(cx, yTop, h, rx, ry, ramp, squash) {
    const hh = h - squash;
    const yt = yTop + squash;
    for (let y = Math.round(yt); y <= Math.round(yt + hh + ry); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx;
        if (Math.abs(u) > 1) continue;
        const yb = yt + hh + Math.sqrt(Math.max(0, 1 - u * u)) * ry;
        if (y > yb) continue;
        const nz = Math.sqrt(Math.max(0, 1 - u * u));
        let lum = 0.20 + 0.72 * Math.max(0, -0.48 * u + 0.70 * nz) + woodGrain(x, y * 1.1, 0.22, 0.14);
        if (u > -0.60 && u < -0.32 && y > yt + 3 && y < yt + hh - 3) lum += 0.16;
        if (y > yb - 2.0) lum -= 0.26;
        px(buf, x, y, pick(ramp, Math.max(0, Math.min(1, lum)), x, y));
      }
    }
    // Natural sanded beechwood top cap with concentric growth rings
    for (let y = Math.floor(yt - ry - 1); y <= Math.ceil(yt + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - yt) / ry;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const d = Math.sqrt(d2);
        if (d > 0.84) {
          px(buf, x, y, pick(ramp, d > 0.92 ? 0.82 : 0.65, x, y));
        } else {
          const ring = Math.sin((d * 18.0) + snoise(x * 0.25, y * 0.25) * 1.8);
          const lum = 0.62 - u * 0.12 - v * 0.16 + ring * 0.14;
          px(buf, x, y, pick(WOOD, Math.max(0, Math.min(1, lum)), x, y));
        }
      }
    }
    commit(OUT_W);
  }

  function drawTriangle(cx, baseY, halfW, h, d, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    const pivX = cx, pivY = baseY - h * 0.42;
    const tr = (x, y) => [
      pivX + (x - pivX) * ca - (y - pivY) * sa,
      pivY + (x - pivX) * sa + (y - pivY) * ca
    ];
    const pL = tr(cx - halfW, baseY);
    const pR = tr(cx + halfW, baseY);
    const pT = tr(cx, baseY - h);
    const pRb = tr(cx + halfW + d, baseY - d * 0.64);
    const pTb = tr(cx + d, baseY - h - d * 0.64);

    // 3D beveled right face
    poly([pT, pTb, pRb, pR], (x, y) => {
      const lum = 0.30 - ((y - pT[1]) / h) * 0.14 + woodGrain(x, y, 0.16, 0.45);
      return pick(RED, Math.max(0, Math.min(1, lum)), x, y);
    });
    // Front crimson triangle face with wood grain & sanded edge bevel
    poly([pL, pR, pT], (x, y) => {
      const lum = 0.62 - ((x - pL[0]) / (halfW * 2)) * 0.12 - ((y - pT[1]) / h) * 0.18 +
        woodGrain(x + 9, y, 0.10, 0.45);
      return pick(RED, Math.max(0, Math.min(1, lum)), x, y);
    });
    seg(pL[0] + 2, pL[1] - 2, pT[0], pT[1] + 2, RED[5]);
    seg(pL[0] + 4, pL[1] - 2, pT[0] + 2, pT[1] + 4, WOOD[4]);
    seg(pT[0], pT[1], pR[0], pR[1], RED[0]);
    seg(pL[0], pL[1], pR[0], pR[1], RED[0]);
    commit(OUT_W);
  }

  function render(f) {
    out.fill(0);
    // Bayer-dithered contact shadow under foundation blocks
    for (let y = 138; y <= 149; y++) {
      for (let x = 24; x <= 140; x++) {
        const u = (x - 82) / 57, v = (y - 143.5) / 5.5;
        const d2 = u * u + v * v;
        if (d2 > 1) continue;
        const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 < 0.44) px(out, x, y, SH_D);
        else if (thr < (1 - d2) * 1.4) px(out, x, y, SH_M);
      }
    }

    drawCube(27, 106, 51, 36, 15, BLUE, 0);
    drawCube(78, 106, 51, 36, 15, GREEN, 1);

    let hopY = 0, tilt = 0, cylSquash = 0, spark = 0;
    if (f >= 6 && f < 22) {
      const p = (f - 6) / 16;
      hopY = Math.sin(p * Math.PI) * 14.5;
      tilt = Math.sin(p * Math.PI * 2) * 0.11;
      if (p < 0.25) cylSquash = Math.sin((p / 0.25) * Math.PI) * 2.8;
      if (p > 0.26 && p < 0.74) spark = 1;
    } else if (f >= 22 && f < 27) {
      const p = (f - 22) / 5;
      cylSquash = Math.sin(p * Math.PI) * 2.6;
      hopY = Math.sin(p * Math.PI) * 2.8;
    }

    drawCylinder(82, 72, 29, 28.5, 9.2, YEL, Math.round(cylSquash));
    drawTriangle(82, 67 - Math.round(hopY), 31.5, 36, 12.5, tilt);

    if (spark) {
      const sy = Math.round(31 - hopY * 0.5);
      for (const [sx, oy, rad] of [[45, 0, 4], [120, 5, 3]]) {
        px(out, sx, sy + oy, WHITE);
        for (let k = 1; k <= rad; k++) {
          px(out, sx - k, sy + oy, SPARK);
          px(out, sx + k, sy + oy, SPARK);
          px(out, sx, sy + oy - k, SPARK);
          px(out, sx, sy + oy + k, SPARK);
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
return toy_building_blocks_hi;
},
function(){
const toy_rubber_ball_hi = (() => {
  const N = 164;
  const PERIOD = 32;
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

  const OUT_D = p32("#241529");
  const SEAM_D = p32("#24172b");
  const SEAM_L = p32("#5c4a6b");
  const SH_D = p32("#463f5c");
  const SH_M = p32("#6c6687");
  const WHITE = p32("#ffffff");
  const GLINT = p32("#fffbe0");
  const CAP = [p32("#787f9e"), p32("#a8b0cc"), p32("#d6dceb"), p32("#f2f5fc"), p32("#ffffff")];

  // Rich 7-stop glossy painted vinyl ramps: Red, Yellow, Blue, Green
  const PANELS = [
    [p32("#5e0f1e"), p32("#8f182a"), p32("#bf2434"), p32("#e33c3e"), p32("#fa6964"), p32("#ffa196"), p32("#ffd9d1")],
    [p32("#6e4406"), p32("#9e650b"), p32("#cc8c14"), p32("#edb626"), p32("#fad44b"), p32("#ffea8a"), p32("#fff8cc")],
    [p32("#0c224d"), p32("#13377a"), p32("#1c52ad"), p32("#2b73d6"), p32("#4c9cf0"), p32("#8accff"), p32("#cceaff")],
    [p32("#0c331e"), p32("#135431"), p32("#1e7a46"), p32("#2fa35b"), p32("#54cc78"), p32("#92eba5"), p32("#cdf7d4")]
  ];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function pick(r, v, x, y) {
    const b = ((BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5) * 0.42;
    const i = Math.floor(v * (r.length - 1) + b);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }

  function render(f) {
    out.fill(0);
    lay.fill(0);
    const u = f / PERIOD;
    const t = u * Math.PI * 2;

    // Energetic poyo-poyo bounce with rubber squash & stretch
    let cy, rx, ry, shw, sq;
    if (u < 0.78) {
      const p = u / 0.78;
      const arch = 4 * p * (1 - p);
      cy = 93.0 - arch * 31.0;
      const vel = Math.abs(1 - 2 * p);
      rx = 43.0 - vel * 2.0;
      ry = 43.0 + vel * 2.3;
      shw = 36.0 - arch * 15.0;
      sq = 0;
    } else {
      const p = (u - 0.78) / 0.22;
      sq = Math.sin(p * Math.PI);
      cy = 96.0 + sq * 8.0;
      rx = 43.0 + sq * 7.2;
      ry = 43.0 - sq * 6.8;
      shw = 36.0 + sq * 9.5;
    }

    // Dithered opaque floor contact shadow
    const shCx = 82, shCy = 146;
    const shRx = Math.round(shw), shRy = Math.max(4, Math.round(shw * 0.19));
    for (let y = shCy - shRy; y <= shCy + shRy; y++) {
      for (let x = shCx - shRx; x <= shCx + shRx; x++) {
        if (x < 4 || y < 4 || x > N - 5 || y > N - 5) continue;
        const dx = (x - shCx) / shRx, dy = (y - shCy) / shRy;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1) continue;
        const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
        if (d2 < 0.42 + sq * 0.12) out[y * N + x] = SH_D;
        else if (thr < (1 - d2) * 1.45) out[y * N + x] = SH_M;
      }
    }

    // Tilted 3D sphere spin basis showcasing polar cap + all 4 vivid rubber panels
    const spin = t + 0.65;
    const tiltX = 1.08;
    const cx0 = 82;
    const csS = Math.cos(spin), snS = Math.sin(spin);
    const csT = Math.cos(tiltX), snT = Math.sin(tiltX);

    const x0 = Math.max(4, Math.floor(cx0 - rx - 1)), x1 = Math.min(N - 5, Math.ceil(cx0 + rx + 1));
    const y0 = Math.max(4, Math.floor(cy - ry - 1)), y1 = Math.min(N - 5, Math.ceil(cy + ry + 1));

    for (let y = y0; y <= y1; y++) {
      const ny = (y - cy) / ry;
      for (let x = x0; x <= x1; x++) {
        const nx = (x - cx0) / rx;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1) continue;
        const nz = Math.sqrt(1 - r2);

        const ty = ny * csT - nz * snT;
        const tz = ny * snT + nz * csT;
        const sx = nx * csS - tz * snS;
        const sz = nx * snS + tz * csS;
        void ty;

        const ndl = Math.max(0, -0.45 * nx - 0.55 * ny + 0.70 * nz);
        const bounce = ny > 0.55 ? (ny - 0.55) * 0.28 : 0;
        let lum = 0.12 + 0.78 * ndl + bounce;

        const polarDist = Math.hypot(sx, sz);
        const ang = Math.atan2(sz, sx) + Math.PI;
        const frac = ang / (Math.PI / 2);
        const panelIdx = Math.floor(frac) & 3;
        const seamDist = Math.min(frac - Math.floor(frac), 1 - (frac - Math.floor(frac)));
        const seamW = 0.032 / Math.max(0.26, polarDist);

        let col;
        if (polarDist < 0.25) {
          if (polarDist > 0.22) col = SEAM_D;
          else if (polarDist < 0.05) col = CAP[1]; // tiny molded air-plug dimple
          else col = pick(CAP, lum + (polarDist > 0.17 ? -0.10 : 0.08), x, y);
        } else if (seamDist < seamW) {
          col = seamDist > seamW * 0.65 && ndl > 0.45 ? SEAM_L : SEAM_D;
        } else {
          // Raised glossy vinyl shoulder ridge along molded seam edge
          if (seamDist < seamW + 0.035) lum += ndl > 0.4 ? 0.12 : -0.10;
          col = pick(PANELS[panelIdx], Math.max(0, Math.min(1, lum)), x, y);
        }

        // Crisp glossy curved specular highlight across upper-left curve
        const specD = Math.hypot((nx + 0.40) * 1.15, (ny + 0.44) * 1.55);
        if (specD < 0.15) col = WHITE;
        else if (specD < 0.24 && ny < -0.22) {
          const thr = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
          if (thr < 0.58) col = GLINT;
        }
        // Soft sky bounce rim along bottom-right curve
        if (r2 > 0.86 && nx > 0.18 && ny > 0.22 && col !== SEAM_D) {
          col = PANELS[panelIdx][4];
        }
        lay[y * N + x] = col;
      }
    }

    // Refined 1px selective dark outline with 2px shadow lip along floor edge
    for (let y = y0 - 1; y <= y1 + 1; y++) {
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (x < 3 || y < 3 || x > N - 4 || y > N - 4) continue;
        const i = y * N + x;
        if (lay[i]) { out[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) out[i] = OUT_D;
      }
    }

    // Playful bounce impact sparkles on floor hit
    if (f >= 27 && f <= 29) {
      const sp = f === 28 ? 5 : 0;
      for (const side of [-1, 1]) {
        const bx = cx0 + side * (53 + sp);
        for (let k = 0; k < 5; k++) {
          out[(134 - Math.round(k * 0.7)) * N + (bx + side * k)] = k < 2 ? WHITE : PANELS[1][5];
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
return toy_rubber_ball_hi;
}
]);
