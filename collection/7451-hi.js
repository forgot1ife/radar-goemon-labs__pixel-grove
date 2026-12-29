window.pixelBatch("7451-hi",[
function(){
const bird_feather_quill_hi = (() => {
  // 羽枝が整う鳥の風切り羽 12fps・48コマ
  const SZ = 164;
  const LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = SZ;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(SZ, SZ);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(SZ * SZ);
  const lyr = new Uint32Array(SZ * SZ);
  let lx0 = SZ, ly0 = SZ, lx1 = 0, ly1 = 0;

  function p(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  function rp(a) { return a.map(p); }

  const C = {
    ink: p("#14172b"),
    inkN: p("#1f2b52"),
    W: p("#fffefe"),
    sheen: p("#c4f2ff"),
    navy: rp(["#121d3d", "#1c2d5c", "#284480", "#3a62ab", "#5989cf", "#8cb8f0"]),
    wht: rp(["#96a4bd", "#b9c6db", "#d8e1f0", "#eef3fa", "#fffefe"])
  };

  function plot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > SZ - 5 || y > SZ - 5 || !col) return;
    lyr[y * SZ + x] = col;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }

  function flush(fn, eD = C.ink, eL = C.inkN) {
    lx0 = ly0 = SZ; lx1 = ly1 = 0;
    fn();
    if (lx1 < lx0) return;
    const minX = Math.max(3, lx0 - 1), minY = Math.max(3, ly0 - 1);
    const maxX = Math.min(SZ - 4, lx1 + 1), maxY = Math.min(SZ - 4, ly1 + 1);
    for (let y = minY; y <= maxY; y++) {
      const r = y * SZ;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (lyr[i]) { buf[i] = lyr[i]; continue; }
        if (lyr[i - 1] || lyr[i + 1] || lyr[i - SZ] || lyr[i + SZ]) {
          buf[i] = (lyr[i - SZ] || lyr[i - 1]) ? eD : eL;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) lyr.fill(0, y * SZ + lx0, y * SZ + lx1 + 1);
  }

  function drawSpark(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    flush(() => {
      plot(cx, cy, C.W);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? C.sheen : C.W;
        plot(cx - k, cy, c);
        plot(cx + k, cy, c);
        plot(cx, cy - k, c);
        plot(cx, cy + k, c);
      }
      const core = Math.floor(r * 0.28);
      for (let dy = -core; dy <= core; dy++) {
        for (let dx = -core; dx <= core; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= core + 1) plot(cx + dx, cy + dy, C.W);
        }
      }
    }, C.navy[0], C.inkN);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (t / LOOP) * Math.PI * 2;
    const flex = Math.sin(ph) * 5.2;
    const sheenPos = -0.15 + (t / LOOP) * 1.35;
    buf.fill(0);

    // Parametric graceful curved rachis spine from lower-left (26,138) up-right to (135,26)
    const spine = (u) => {
      const arch = Math.sin(u * Math.PI) * 12.6;
      const sway = u * u * flex;
      return [
        26 + u * 109 - arch * 0.52 + sway * 0.65,
        138 - u * 112 - arch * 0.72 - sway * 0.45
      ];
    };
    const tan = (u) => {
      const a = spine(Math.max(0, u - 0.01));
      const b = spine(Math.min(1, u + 0.01));
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const L = Math.hypot(dx, dy) || 1;
      return [dx / L, dy / L];
    };

    flush(() => {
      // Silky cohesive plumage built from dense overlapping feather barbs (zero pinholes, fast loop)
      const total = 440;
      const baseCos = Math.PI;
      const pi2 = Math.PI;
      for (let i = 0; i <= total; i++) {
        const vu = i / total;
        const u = 0.16 + vu * 0.84;
        const sinU = Math.sin(u * pi2);
        const cosU = Math.cos(u * pi2) * pi2;
        const sway = u * u * flex;
        const sx = 26 + u * 109 - sinU * 6.552 + sway * 0.65;
        const sy = 138 - u * 112 - sinU * 9.072 - sway * 0.45;
        const dxS = 109 - cosU * 6.552 + 2 * u * flex * 0.65;
        const dyS = -112 - cosU * 9.072 - 2 * u * flex * 0.45;
        const invL = 1 / (Math.hypot(dxS, dyS) || 1);
        const tx = dxS * invL, ty = dyS * invL;
        const nx = -ty, ny = tx;

        const env = Math.sin(vu * pi2);
        const leadW = Math.pow(env, 0.78) * 16.5 * (1 - vu * 0.24);
        const trailW = Math.pow(env, 0.68) * 35.2 * (0.95 - vu * 0.11);

        let notch = 1.0;
        if (Math.abs(vu - 0.24) < 0.018 || Math.abs(vu - 0.50) < 0.018 || Math.abs(vu - 0.73) < 0.015) {
          notch = 0.78;
        }
        const fluff = vu < 0.14 ? (0.82 + 0.22 * Math.sin(vu * 52)) : 1.0;
        const isGroove = (i % 8) === 0;
        const barbAlt = (i >> 3) & 1;

        for (let side = 0; side < 2; side++) {
          const isTrail = side === 1;
          const dir = isTrail ? -1 : 1;
          const w = (isTrail ? trailW * notch : leadW) * fluff;
          const steps = Math.ceil(w * 1.35);
          if (steps < 1) continue;
          const vx = (nx * dir + tx * 0.42) * (w / steps);
          const vy = (ny * dir + ty * 0.42) * (w / steps);
          let px = sx + vx, py = sy + vy;
          const whiteBaseMax = (0.26 - vu) / 0.08;
          const tipBandV = isTrail && vu > 0.62 && vu < 0.74;
          const tipWhite = vu > 0.88;
          const edgeZone = isTrail && vu > 0.18 && vu < 0.85;
          const invSteps = 1 / steps;
          for (let j = 1; j <= steps; j++) {
            const frac = j * invSteps;
            const ix = (px + 0.5) | 0;
            const iy = (py + 0.5) | 0;
            if (ix >= 4 && iy >= 4 && ix <= SZ - 5 && iy <= SZ - 5) {
              const isWhite = (frac < whiteBaseMax) || (tipBandV && frac > 0.46) || (tipWhite && frac > 0.54) || (edgeZone && frac > 0.82);
              const gd = vu - frac * 0.15 - sheenPos;
              const glossD = gd < 0 ? -gd : gd;
              let col;
              if (isWhite) {
                if (glossD < 0.052 && frac > 0.10 && frac < 0.94) col = C.W;
                else if (isGroove && frac > 0.22) col = C.wht[0];
                else if (frac < 0.42) col = C.W;
                else col = barbAlt ? C.wht[3] : C.wht[2];
              } else {
                if (glossD < 0.052 && frac > 0.10 && frac < 0.94) col = C.sheen;
                else if (glossD < 0.105) col = C.navy[5];
                else if (isGroove) col = C.navy[0];
                else if (isTrail) {
                  if (frac < 0.22) col = C.navy[3];
                  else if (frac < 0.58) col = barbAlt ? C.navy[3] : C.navy[2];
                  else if (frac < 0.80) col = barbAlt ? C.navy[2] : C.navy[1];
                  else col = C.navy[0];
                } else {
                  col = frac < 0.35 ? C.navy[4] : frac < 0.72 ? C.navy[3] : C.navy[2];
                }
              }
              lyr[iy * SZ + ix] = col;
              if (ix + 1 <= SZ - 5 && !isGroove) lyr[iy * SZ + ix + 1] = col;
              if (ix < lx0) lx0 = ix;
              if (ix + 1 > lx1) lx1 = ix + 1;
              if (iy < ly0) ly0 = iy;
              if (iy > ly1) ly1 = iy;
            }
            px += vx;
            py += vy;
          }
        }
      }
      void baseCos;

      // Smooth tapering pearl-ivory central rachis & hollow bare quill calamus
      for (let i = 0; i <= 260; i++) {
        const u = i / 260;
        const [sx, sy] = spine(u);
        const r = Math.max(1.0, 4.4 * (1 - u * 0.76));
        const lim = Math.ceil(r);
        for (let dy = -lim; dy <= lim; dy++) {
          for (let dx = -lim; dx <= lim; dx++) {
            if (dx * dx + dy * dy > r * r) continue;
            let col = C.W;
            if (u < 0.16) {
              col = (dx + dy > 1.2) ? C.wht[0] : (dx + dy < -0.5 ? C.W : C.wht[2]);
            } else if (dx + dy > 0.9) {
              col = C.wht[1];
            } else if (dx + dy > 0.2) {
              col = C.wht[3];
            }
            plot(sx + dx, sy + dy, col);
          }
        }
      }
      // Dark hollow bevel tip at calamus base
      const [bx, by] = spine(0);
      plot(bx, by, C.navy[0]);
      plot(bx + 1, by, C.navy[1]);
    }, C.ink, C.inkN);

    // Crisp shimmer glints kissing the tip & mid feather barb edge
    const g1 = 0.5 + 0.5 * Math.sin(ph);
    if (g1 > 0.55) {
      const [tx, ty] = spine(0.95);
      drawSpark(tx + 3, ty - 5, 3 + Math.round((g1 - 0.55) * 9));
    }
    const g2 = Math.max(0, Math.sin(ph + 2.5));
    if (g2 > 0.62) {
      const [mx, my] = spine(0.55);
      drawSpark(mx - 14, my - 12, 3 + Math.round((g2 - 0.62) * 9));
    }

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return bird_feather_quill_hi;
},
function(){
const dental_amalgam_lamp_hi = (() => {
  // 歯の詰め物を固める青色照射器 12fps・48コマ
  const DIM = 164;
  const LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = DIM;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const handpiece = new Uint32Array(DIM * DIM);
  const buf = new Uint32Array(DIM * DIM);
  const lay = new Uint32Array(DIM * DIM);
  let lx0 = DIM, ly0 = DIM, lx1 = 0, ly1 = 0;

  function p(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(a) { return a.map(p); }

  const C = {
    ink: p("#1b2136"),
    inkB: p("#143c96"),
    inkG: p("#3b4f73"),
    W: p("#fffefe"),
    white: rp(["#7c8ca6", "#a8b7cc", "#cbd6e6", "#e6edf7", "#f7f9fc", "#fffefe"]),
    rubber: rp(["#38445c", "#586682", "#8392ad", "#b4c2d9"]),
    glass: rp(["#325891", "#619bd9", "#a3d6fc", "#def5ff"]),
    beam: rp(["#123c9e", "#1c67de", "#36a6ff", "#7ddbff", "#c2f4ff", "#fffefe"]),
    btn: p("#2b7ad4"),
    btnHi: p("#80c7ff"),
    ledOn: p("#63f0a2")
  };

  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5 || !col) return;
    lay[y * DIM + x] = col;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }

  function flush(dst, fn, eD = C.ink, eL = C.inkG) {
    lx0 = ly0 = DIM; lx1 = ly1 = 0;
    fn();
    if (lx1 < lx0) return;
    const minX = Math.max(3, lx0 - 1), minY = Math.max(3, ly0 - 1);
    const maxX = Math.min(DIM - 4, lx1 + 1), maxY = Math.min(DIM - 4, ly1 + 1);
    for (let y = minY; y <= maxY; y++) {
      const r = y * DIM;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (lay[i]) { dst[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - DIM] || lay[i + DIM]) {
          dst[i] = (lay[i - DIM] || lay[i - 1]) ? eD : eL;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) lay.fill(0, y * DIM + lx0, y * DIM + lx1 + 1);
  }

  function capsule(ax, ay, bx, by, r0, r1, fn) {
    const pad = Math.max(r0, r1) + 1.5;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    const xLo = Math.floor(Math.min(ax, bx) - pad);
    const xHi = Math.ceil(Math.max(ax, bx) + pad);
    const yLo = Math.floor(Math.min(ay, by) - pad);
    const yHi = Math.ceil(Math.max(ay, by) + pad);
    for (let y = yLo; y <= yHi; y++) {
      for (let x = xLo; x <= xHi; x++) {
        const u = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
        const ex = x - (ax + dx * u), ey = y - (ay + dy * u);
        const r = r0 + (r1 - r0) * u;
        if (ex * ex + ey * ey <= r * r) {
          plot(x, y, fn(u, ex / (r || 1), ey / (r || 1), x, y));
        }
      }
    }
  }

  function buildBody() {
    // Brushed swivel ferrule collar connecting curved glass rod to handpiece
    flush(handpiece, () => {
      capsule(101, 58, 107, 67, 9.8, 10.8, (u, ex, ey) => {
        const l = 0.60 - ex * 0.45 - ey * 0.42;
        return C.rubber[clamp(Math.floor(l * C.rubber.length), 0, 3)];
      });
      capsule(105, 65, 109, 70, 11.2, 11.2, (u, ex, ey) => (ex < 0 && ey < 0 ? C.W : C.white[2]));
    }, C.ink, C.inkG);

    // Ergonomic white cordless medical curing light handpiece body
    flush(handpiece, () => {
      capsule(107, 70, 133, 123, 10.6, 12.2, (u, ex, ey, x, y) => {
        // Rubberized grip rib grooves near lower handle
        if (u > 0.54 && u < 0.85 && ex > 0.12 && Math.sin(u * 42) > 0.30) {
          return ex > 0.55 ? C.rubber[0] : C.rubber[1];
        }
        const l = 0.62 - ex * 0.58 - ey * 0.48 + dth(x, y) * 0.08;
        return C.white[clamp(Math.floor(l * C.white.length), 0, 5)];
      });
      // Rounded chrome rear charging base cap
      capsule(130, 121, 135, 128, 11.5, 10.2, (u, ex, ey) => {
        const l = 0.58 - ex * 0.45 - ey * 0.45;
        return C.rubber[clamp(Math.floor(l * C.rubber.length), 0, 3)];
      });
      // Recessed molded medical blue power & mode buttons
      capsule(112, 82, 116, 88, 3.4, 3.4, (u, ex, ey) => (ex + ey < -0.1 ? C.btnHi : C.btn));
      capsule(121, 96, 123, 99, 2.2, 2.2, (u, ex, ey) => (ex + ey < 0 ? C.btnHi : C.btn));
      // Sleek vertical glossy specular strip on white body
      for (let s = 0; s <= 18; s++) {
        const u = s / 18;
        plot(106 + u * 21, 72 + u * 45, C.W);
      }
    }, C.ink, C.inkG);
  }

  function drawSpark(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    flush(buf, () => {
      plot(cx, cy, C.W);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? C.beam[3] : C.W;
        plot(cx - k, cy, c);
        plot(cx + k, cy, c);
        plot(cx, cy - k, c);
        plot(cx, cy + k, c);
      }
      const core = Math.floor(r * 0.28);
      for (let dy = -core; dy <= core; dy++) {
        for (let dx = -core; dx <= core; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= core + 1) plot(cx + dx, cy + dy, C.W);
        }
      }
    }, C.inkB, C.beam[2]);
  }

  buildBody();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (t / LOOP) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    buf.fill(0);

    // Pulsing vibrant cobalt-to-cyan blue curing light cone projecting down-left!
    const tipX = 65, tipY = 65;
    const coneLen = 41 + pulse * 6.0;
    const dirX = -0.64, dirY = 0.77;
    const perpX = -dirY, perpY = dirX;
    flush(buf, () => {
      for (let s = 0; s <= coneLen; s += 0.5) {
        const u = s / coneLen;
        const halfW = 6.8 + u * (20.5 + pulse * 3.4);
        const cx = tipX + dirX * s;
        const cy = tipY + dirY * s;
        const lim = Math.ceil(halfW);
        for (let q = -lim; q <= lim; q += 0.5) {
          const v = Math.abs(q) / halfW;
          if (v > 1.0) continue;
          const x = cx + perpX * q;
          const y = cy + perpY * q;
          const wave = Math.sin(u * 11.5 - ph * 4.0) * 0.13;
          const energy = (1 - u * 0.62) * (1 - v * 0.68) + wave + dth(Math.round(x), Math.round(y)) * 0.10;
          const idx = clamp(Math.floor(energy * C.beam.length), 0, C.beam.length - 1);
          plot(x, y, C.beam[idx]);
        }
      }
      // Bright rounded lens discharge ring right at glass tip
      for (let a = 0; a < 36; a++) {
        const ang = (a / 36) * Math.PI * 2;
        plot(tipX + Math.cos(ang) * 5.8, tipY + Math.sin(ang) * 5.8, C.W);
      }
    }, C.inkB, C.beam[1]);

    // Floating crisp blue sparkle particles pulsing near the curing beam
    const s1 = 0.5 + 0.5 * Math.sin(ph * 2 + 0.3);
    const s2 = 0.5 + 0.5 * Math.sin(ph * 2 + 2.4);
    if (s1 > 0.2) drawSpark(36, 82 + Math.round(s1 * 3.5), 3 + Math.round(s1 * 4.2));
    if (s2 > 0.2) drawSpark(63, 108 - Math.round(s2 * 3.5), 3 + Math.round(s2 * 4.2));

    // Curved optical glass light-guide rod with glowing pulsing blue core!
    flush(buf, () => {
      const steps = 68;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = (1 - u) * (1 - u) * 101 + 2 * (1 - u) * u * 79.5 + u * u * 65;
        const y = (1 - u) * (1 - u) * 58 + 2 * (1 - u) * u * 26.5 + u * u * 65;
        const r = 7.3 - u * 0.6;
        const lim = Math.ceil(r);
        for (let dy = -lim; dy <= lim; dy++) {
          for (let dx = -lim; dx <= lim; dx++) {
            const d = Math.hypot(dx, dy) / r;
            if (d > 1.0) continue;
            let col;
            if (dx < -1.8 && dy < -1.8) col = C.W;
            else if (u > 0.55 || d < 0.42) col = pulse > 0.45 ? C.beam[4] : C.beam[3];
            else if (dy > r * 0.35) col = C.glass[0];
            else if (dx < 0) col = C.glass[2];
            else col = C.glass[1];
            plot(x + dx, y + dy, col);
          }
        }
      }
      // Bright emitter glass cap lens face
      capsule(63, 60, 70, 67, 3.2, 3.2, () => C.W);
    }, C.ink, C.inkG);

    // Composite precomputed cordless white handpiece body
    for (let i = 0; i < DIM * DIM; i++) {
      if (handpiece[i]) buf[i] = handpiece[i];
    }

    // Active green status LED indicator above power button
    flush(buf, () => {
      capsule(109, 75, 110, 76, 1.8, 1.8, () => (pulse > 0.3 ? C.ledOn : C.rubber[2]));
    }, C.ink, C.inkG);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return dental_amalgam_lamp_hi;
},
function(){
const go_stone_bowls_hi = (() => {
  // 碁石が収まる木製の丸い碁笥一対 12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const baseBowls = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const lyr = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function c(hex) {
    const v = parseInt(hex.slice(1), 16);
    return (0xff000000 | (v >> 16) | (v & 0xff00) | ((v & 255) << 16)) >>> 0;
  }
  function rp(a) { return a.map(c); }

  const P = {
    ink: c("#241418"),
    inkW: c("#47241a"),
    inkS: c("#8a95ad"),
    W: c("#fffefe"),
    glint: c("#fff5cc"),
    wood: rp(["#30130f", "#542414", "#7c3b1c", "#a8572a", "#cf7b3e", "#e8a560", "#f7cc92"]),
    blk: rp(["#12131f", "#24273b", "#3d4261", "#687296", "#a8b3d4"]),
    shell: rp(["#8e98b0", "#b8c3d9", "#d8e0ef", "#eef2f9", "#fffefe"]),
    rimIn: c("#260f0c")
  };

  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !col) return;
    lyr[y * N + x] = col;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }

  function flush(dst, fn, eD = P.ink, eL = P.inkW) {
    lx0 = ly0 = N; lx1 = ly1 = 0;
    fn();
    if (lx1 < lx0) return;
    const minX = Math.max(3, lx0 - 1), minY = Math.max(3, ly0 - 1);
    const maxX = Math.min(N - 4, lx1 + 1), maxY = Math.min(N - 4, ly1 + 1);
    for (let y = minY; y <= maxY; y++) {
      const r = y * N;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (lyr[i]) { dst[i] = lyr[i]; continue; }
        if (lyr[i - 1] || lyr[i + 1] || lyr[i - N] || lyr[i + N]) {
          dst[i] = (lyr[i - N] || lyr[i - 1]) ? eD : eL;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) lyr.fill(0, y * N + lx0, y * N + lx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) plot(x, y, fn(u, v, x, y));
      }
    }
  }

  const STONES = [
    [-16.8, -2.4], [-4.8, -4.8], [7.2, -4.8], [16.8, -2.4],
    [-12.0, 2.4], [0, 1.2], [12.0, 2.4],
    [-19.2, -7.2], [-7.2, -9.6], [4.8, -9.6], [14.4, -7.2],
    [0, -6.0], [-9.6, -3.6], [9.6, -3.6],
    [-4.8, 4.8], [4.8, 4.8]
  ];

  function drawBowlBody(dst, cx, cy, rx, ry) {
    flush(dst, () => {
      for (let y = Math.floor(cy - 19); y <= Math.ceil(cy + ry); y++) {
        const v = (y - cy) / ry;
        if (v < -0.55 || v > 1.0) continue;
        const belly = Math.sqrt(Math.max(0.05, 1 - Math.pow((v - 0.1) / 0.92, 2)));
        const hw = rx * belly;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          // Flowing concentric lathe-turned chestnut lacquer wood grain!
          const grain = Math.sin(v * 16 + u * u * 3.8 + Math.sin(u * 3.2) * 0.85) * 0.11;
          const sheen = (u > -0.64 && u < -0.46 && v > -0.22 && v < 0.42) ? 0.28 : 0;
          const l = -0.42 * u - 0.34 * v + 0.65 * z + grain + sheen + dth(x, y) * 0.08;
          plot(x, y, P.wood[clamp(Math.floor((l * 0.78 + 0.18) * P.wood.length), 0, 6)]);
        }
      }
      // Thick turned chestnut rim ellipse
      ell(cx, cy - 14.5, rx * 0.86, 15.0, (u, v, x, y) => {
        const l = 0.64 - u * 0.34 - v * 0.36 + dth(x, y) * 0.07;
        return P.wood[clamp(Math.floor(l * P.wood.length), 1, 5)];
      });
      // Dark interior hollow bowl well
      ell(cx, cy - 14.5, rx * 0.72, 11.8, () => P.rimIn);
    }, P.ink, P.inkW);
  }

  function drawStones(dst, cx, cy, rx, isBlack, shimmerX) {
    flush(dst, () => {
      for (const [ox, oy] of STONES) {
        const sx = cx + ox * (rx / 35.0);
        const sy = cy - 15.0 + oy * 0.92;
        if (Math.hypot((sx - cx) / (rx * 0.68), (sy - (cy - 14.0)) / 11.5) > 1.05) continue;
        ell(sx, sy, 7.2, 4.8, (u, v, x, y) => {
          const hit = !isBlack && Math.abs(x - shimmerX) < 4.5;
          if (isBlack) {
            const l = 0.56 - u * 0.48 - v * 0.52;
            return P.blk[clamp(Math.floor(l * P.blk.length), 0, 4)];
          } else {
            if (hit) return P.W;
            // Delicate pearl clam-shell grain bands (Hamaguri-goishi)
            const stripe = ((Math.round(y) % 3) === 0) ? -0.09 : 0.04;
            const l = 0.72 - u * 0.34 - v * 0.44 + stripe;
            return P.shell[clamp(Math.floor(l * P.shell.length), 0, 4)];
          }
        });
        // Crisp glossy lens specular glint on each stone crown
        plot(sx - 2, sy - 2, isBlack ? P.blk[4] : P.W);
        plot(sx - 1, sy - 2, isBlack ? P.blk[3] : P.W);
      }
    }, isBlack ? P.ink : P.inkS, isBlack ? P.blk[1] : P.inkS);
  }

  function drawLid(dst, cx, cy, rx, ry, tiltDeg) {
    const rad = (tiltDeg * Math.PI) / 180;
    const ca = Math.cos(rad), sa = Math.sin(rad);
    const pad = Math.ceil(Math.hypot(rx, ry + 9)) + 2;
    flush(dst, () => {
      // Inverse-mapped rotation eliminates all pixel pinholes on tilted domed lid!
      const xMin = Math.floor(cx - pad), xMax = Math.ceil(cx + pad);
      const yMin = Math.floor(cy - pad), yMax = Math.ceil(cy + pad);
      for (let y = yMin; y <= yMax; y++) {
        const dy = y - cy;
        for (let x = xMin; x <= xMax; x++) {
          const dx = x - cx;
          const lx = dx * ca + dy * sa;
          const ly = -dx * sa + dy * ca;
          const u = lx / rx;
          const v = ly / ry;
          const inDome = (u * u + v * v <= 1.0);
          const inSkirt = (Math.abs(u) <= 0.92 && ly >= 0 && ly <= 7.8 - Math.abs(u) * 1.4);
          if (!inDome && !inSkirt) continue;
          if (!inDome) {
            plot(x, y, u < -0.1 ? P.wood[2] : P.wood[0]);
            continue;
          }
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const grain = Math.sin(u * 10 + v * 3.5) * 0.10;
          const l = -0.44 * u - 0.54 * v + 0.68 * z + grain + dth(x, y) * 0.08;
          plot(x, y, P.wood[clamp(Math.floor((l * 0.78 + 0.22) * P.wood.length), 0, 6)]);
        }
      }
      // Glossy crescent lacquer highlight curving across domed lid shoulder
      for (let i = -18; i <= 2; i++) {
        const lx = -rx * 0.45 + i * 0.7;
        const ly = -ry * 0.34 + Math.abs(i + 4) * 0.35;
        const hx = cx + lx * ca - ly * sa;
        const hy = cy + lx * sa + ly * ca;
        plot(hx, hy, P.wood[6]);
        plot(hx + 1, hy, P.W);
      }
    }, P.ink, P.inkW);
  }

  function drawSpark(cx, cy, r, tipCol) {
    r = Math.round(r);
    if (r < 2) return;
    flush(buf, () => {
      plot(cx, cy, P.W);
      for (let k = 1; k <= r; k++) {
        const col = k >= r - 1 ? tipCol : P.W;
        plot(cx - k, cy, col);
        plot(cx + k, cy, col);
        plot(cx, cy - k, col);
        plot(cx, cy + k, col);
      }
      const core = Math.floor(r * 0.28);
      for (let dy = -core; dy <= core; dy++) {
        for (let dx = -core; dx <= core; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= core + 1) plot(cx + dx, cy + dy, P.W);
        }
      }
    }, P.wood[2], P.inkW);
  }

  // Precompute static left lid, left bowl+black stones & right chestnut bowl body
  drawLid(baseBowls, 31, 75, 22.2, 12.6, -55);
  drawBowlBody(baseBowls, 55, 89, 35.0, 32.5);
  drawStones(baseBowls, 55, 89, 35.0, true, -99);
  drawBowlBody(baseBowls, 104, 106, 36.6, 33.2);

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (t / LOOP) * Math.PI * 2;
    const lidLift = 12.0 + Math.sin(ph) * 6.8;
    const lidTilt = -8.0 - Math.sin(ph) * 4.5;
    const shimmerX = 77 + (t / LOOP) * 68;

    buf.set(baseBowls);

    // Animated gleaming pearl-white shell Go stones inside foreground bowl
    drawStones(buf, 104, 106, 36.6, false, shimmerX);

    // Gently levitating domed chestnut lid floating above white stone bowl
    drawLid(buf, 108, 75 - lidLift, 33.8, 15.0, lidTilt);

    // Delicate sparkle glints dancing over gleaming white shell stones
    const sp1 = 0.5 + 0.5 * Math.sin(ph * 2 + 0.5);
    const sp2 = 0.5 + 0.5 * Math.sin(ph * 2 + 3.0);
    if (sp1 > 0.35) drawSpark(99, 87, 3 + Math.round(sp1 * 5.0), P.glint);
    if (sp2 > 0.45) drawSpark(118, 94, 3 + Math.round((sp2 - 0.3) * 5.0), P.shell[3]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return go_stone_bowls_hi;
},
function(){
const capsule_coffee_pod_machine_hi = (() => {
  // 小カプセルを落とす濃縮珈琲抽出機 12fps・48コマ
  const DIM = 164;
  const PERIOD = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = DIM;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(DIM, DIM);
  const out = new Uint32Array(img.data.buffer);
  const machine = new Uint32Array(DIM * DIM);
  const cupAndPod = new Uint32Array(DIM * DIM);
  const buf = new Uint32Array(DIM * DIM);
  const lyr = new Uint32Array(DIM * DIM);
  let lx0 = DIM, ly0 = DIM, lx1 = 0, ly1 = 0;

  function c(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(a) { return a.map(c); }

  const P = {
    ink: c("#21141c"),
    inkR: c("#4a111f"),
    inkC: c("#2b140c"),
    inkS: c("#9e98ad"),
    W: c("#fffefe"),
    red: rp(["#470b18", "#751424", "#a31e2f", "#cf2d38", "#ed514c", "#ff8778", "#ffc7bd"]),
    dark: rp(["#191a26", "#292b3d", "#3d4259", "#585f7a", "#78809e"]),
    chrome: rp(["#555f78", "#8390ab", "#b4c0d6", "#dce5f2", "#f5f9ff"]),
    cup: rp(["#96a1b8", "#c2ccde", "#e3eaf5", "#f5f8fc", "#fffefe"]),
    coffee: rp(["#241009", "#421e10", "#693419", "#9c5527", "#cf813f"]),
    pod: rp(["#593010", "#91561c", "#c98532", "#f0b956", "#ffe39c"]),
    steam: rp(["#b3adc2", "#dad6e6", "#f2eff7", "#fffefe"]),
    ledOn: c("#6ef0a4")
  };

  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > DIM - 5 || y > DIM - 5 || !col) return;
    lyr[y * DIM + x] = col;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }

  function flush(dst, fn, eD = P.ink, eL = P.inkR) {
    lx0 = ly0 = DIM; lx1 = ly1 = 0;
    fn();
    if (lx1 < lx0) return;
    const minX = Math.max(3, lx0 - 1), minY = Math.max(3, ly0 - 1);
    const maxX = Math.min(DIM - 4, lx1 + 1), maxY = Math.min(DIM - 4, ly1 + 1);
    for (let y = minY; y <= maxY; y++) {
      const r = y * DIM;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (lyr[i]) { dst[i] = lyr[i]; continue; }
        if (lyr[i - 1] || lyr[i + 1] || lyr[i - DIM] || lyr[i + DIM]) {
          dst[i] = (lyr[i - DIM] || lyr[i - 1]) ? eD : eL;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) lyr.fill(0, y * DIM + lx0, y * DIM + lx1 + 1);
  }

  function poly(pts, fn) {
    let minY = DIM, maxY = 0;
    for (const q of pts) {
      if (q[1] < minY) minY = q[1];
      if (q[1] > maxY) maxY = q[1];
    }
    for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) plot(x, y, fn(x, y));
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) plot(x, y, fn(u, v, x, y));
      }
    }
  }

  function buildStatic() {
    // Smoked dark translucent rear water tank
    flush(machine, () => {
      poly([[89, 41], [123, 41], [128, 126], [91, 126]], (x, y) => {
        if (x < 96) return P.dark[4];
        if (y < 55) return P.dark[3];
        const l = 0.44 - (x - 89) / 39 * 0.34 - (y - 41) / 85 * 0.16;
        return P.dark[clamp(Math.floor(l * P.dark.length), 0, 3)];
      });
      // Internal silver water level meniscus gleam
      poly([[95, 63], [123, 63], [123, 68], [95, 68]], (x, y) => (y <= 64 ? P.chrome[4] : P.chrome[2]));
    }, P.ink, P.ink);

    // Matte black drip tray base platform & slotted silver grille
    flush(machine, () => {
      poly([[26, 123], [125, 123], [130, 138], [31, 138]], (x, y) => {
        if (y <= 125) return P.chrome[3];
        if (y <= 127) return P.chrome[0];
        return P.dark[y <= 131 ? 2 : 0];
      });
      poly([[31, 123], [84, 123], [84, 128], [31, 128]], (x) => ((x % 7) < 2 ? P.dark[0] : P.chrome[3]));
    }, P.ink, P.ink);

    // Glossy enamel crimson-red curved C-shaped coffee machine body
    flush(machine, () => {
      // Rear curved spine column
      poly([[75, 38], [101, 38], [109, 125], [72, 125]], (x, y) => {
        const u = (x - 75) / 34;
        const ribbon = (u > 0.12 && u < 0.25) ? 0.22 : 0;
        const l = 0.72 - u * 0.62 - (y - 38) / 87 * 0.15 + ribbon + dth(x, y) * 0.08;
        return P.red[clamp(Math.floor(l * P.red.length), 0, 6)];
      });
      // Overhanging rounded brew head projecting left above cup
      poly([[36, 38], [96, 38], [96, 70], [38, 70]], (x, y) => {
        const u = (x - 36) / 60;
        const v = (y - 38) / 32;
        if (v < 0.14) return u < 0.5 ? P.red[6] : P.red[4];
        if (v > 0.88) return P.red[0];
        const ribbon = (u > 0.08 && u < 0.18) ? 0.24 : 0;
        const l = 0.74 - u * 0.44 - v * 0.20 + ribbon + dth(x, y) * 0.08;
        return P.red[clamp(Math.floor(l * P.red.length), 0, 6)];
      });
      // Rounded crimson nose curve on left face
      ell(41, 54.0, 11.0, 15.5, (u, v) => {
        const l = 0.72 - u * 0.48 - v * 0.34 + (u < -0.3 && v < 0.15 ? 0.20 : 0);
        return P.red[clamp(Math.floor(l * P.red.length), 0, 6)];
      });
      // Crisp bright enamel specular highlight strip along nose curve
      for (let y = 45; y <= 63; y++) {
        plot(37, y, P.red[6]);
        plot(38, y, y < 56 ? P.W : P.red[5]);
      }
      // Flared red base heel accent
      poly([[72, 106], [111, 106], [113, 125], [72, 125]], (x) => {
        const u = (x - 72) / 41;
        return P.red[clamp(Math.floor((0.62 - u * 0.56) * P.red.length), 0, 4)];
      });
    }, P.inkR, P.ink);

    // Black front coffee spout nozzle
    flush(machine, () => {
      poly([[46, 70], [60, 70], [58, 82], [48, 82]], (x) => (x < 52 ? P.chrome[3] : P.dark[1]));
    }, P.ink, P.ink);

    // White porcelain demitasse cup resting on drip tray
    flush(cupAndPod, () => {
      // Rounded porcelain handle on right side (solid continuous loop)
      for (let a = -1.36; a <= 1.36; a += 0.03) {
        const ox = 67 + Math.cos(a) * 9.5;
        const oy = 110 + Math.sin(a) * 8.0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx * dx + dy * dy <= 2.1) {
              plot(ox + dx, oy + dy, a < 0.2 && dy <= 0 ? P.W : (dx < 0 ? P.cup[1] : P.cup[3]));
            }
          }
        }
      }
      // Tapered white ceramic cup body
      poly([[36, 99], [70, 99], [65, 123], [41, 123]], (x, y) => {
        const u = (x - 36) / 34;
        const v = (y - 99) / 24;
        if (u < 0.16) return P.W;
        const l = 0.80 - u * 0.55 - v * 0.24 + dth(x, y) * 0.08;
        return P.cup[clamp(Math.floor(l * P.cup.length), 0, 4)];
      });
      // Glossy rim oval & dark rich espresso with golden crema ring inside!
      ell(53, 99, 16.8, 5.6, (u, v) => (v > 0.25 ? P.W : P.cup[1]));
      ell(53, 99, 13.5, 4.1, (u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.42) return P.coffee[4];
        if (d < 0.68) return P.coffee[3];
        return v < 0 ? P.coffee[0] : P.coffee[2];
      });
    }, P.ink, P.inkS);

    // Spare metallic copper-gold espresso pod resting on right edge
    flush(cupAndPod, () => {
      poly([[114, 123], [130, 123], [133, 137], [111, 137]], (x, y) => {
        if (y <= 125) return P.pod[4];
        const l = 0.72 - (x - 111) / 22 * 0.62;
        return P.pod[clamp(Math.floor(l * P.pod.length), 0, 4)];
      });
      poly([[110, 135], [134, 135], [134, 139], [110, 139]], (x) => (x < 122 ? P.chrome[3] : P.chrome[0]));
    }, P.ink, P.ink);
  }

  function drawSteam(baseX, baseY, h, ph, seed) {
    flush(buf, () => {
      for (let k = 0; k < h; k++) {
        const u = k / h;
        const cyc = (u - ph + 10) % 1;
        if (cyc > 0.78) continue;
        const sx = baseX + Math.sin(u * 6.0 - ph * Math.PI * 2 + seed) * 4.5;
        const sy = baseY - k;
        const hw = u < 0.72 ? 2.2 : 1.3;
        for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
          plot(sx + dx, sy, (dx <= 0 || u < 0.45) ? P.W : P.steam[1]);
        }
      }
    }, P.steam[0], P.steam[0]);
  }

  buildStatic();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    const ph = t / PERIOD;
    const wave = Math.sin(ph * Math.PI * 2);
    const leverDip = wave * 2.9;

    buf.set(machine);

    // Chrome top hinged lever & tiny copper-gold capsule dropping gently in slot
    flush(buf, () => {
      poly([[53, 31], [79, 31], [82, 38], [50, 38]], () => P.dark[0]);
      const podY = 28 + Math.max(0, wave) * 4.8;
      poly([[57, podY], [75, podY], [77, podY + 10], [55, podY + 10]], (x) => {
        const l = 0.80 - (x - 55) / 22 * 0.65;
        return P.pod[clamp(Math.floor(l * P.pod.length), 1, 4)];
      });
      poly([[55, 24 + leverDip], [89, 26 + leverDip * 0.5], [91, 32], [53, 30 + leverDip]], (x, y) => {
        const rel = y - (24 + leverDip);
        if (rel < 2.2) return P.W;
        return x < 76 ? P.chrome[3] : P.chrome[1];
      });
    }, P.ink, P.ink);

    // Green brew status LED button on front red column
    flush(buf, () => {
      ell(85.5, 53.0, 2.8, 2.8, (u, v) => (u + v < -0.2 ? P.W : P.ledOn));
    }, P.inkR, P.inkR);

    // Animated rich espresso stream pouring smoothly into white cup
    flush(buf, () => {
      for (let y = 82; y <= 99; y++) {
        const band = ((y + Math.floor(t * 1.9)) % 9) < 3;
        plot(50, y, P.coffee[1]);
        plot(51, y, P.coffee[2]);
        plot(52, y, band ? P.coffee[4] : P.coffee[3]);
        plot(53, y, band ? P.coffee[4] : P.coffee[2]);
        plot(54, y, P.coffee[0]);
      }
      // Subtle animated crema splash bead at cup impact
      plot(53 + Math.round(wave * 2.6), 96, P.coffee[4]);
      plot(54 + Math.round(wave * 2.6), 96, P.coffee[3]);
    }, P.inkC, P.inkC);

    // Composite white cup & spare coffee pod
    for (let i = 0; i < DIM * DIM; i++) {
      if (cupAndPod[i]) buf[i] = cupAndPod[i];
    }

    // Soft white curling espresso steam wisps rising from cup
    drawSteam(43, 94, 31, ph, 0.2);
    drawSteam(63, 94, 33, (ph + 0.5) % 1, 1.8);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return capsule_coffee_pod_machine_hi;
},
function(){
const calligraphy_ruling_pen_hi = (() => {
  // 線の太さをネジで調える烏口製図ペン 12fps・48コマ
  const N = 164;
  const LOOP = 48;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const handleLayer = new Uint32Array(N * N);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  let lx0 = N, ly0 = N, lx1 = 0, ly1 = 0;

  function h(hex) {
    const n = parseInt(hex.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function rp(a) { return a.map(h); }

  const P = {
    ink: h("#1d1421"),
    inkW: h("#3b1c15"),
    inkB: h("#102961"),
    inkM: h("#3a4459"),
    W: h("#fffefe"),
    wood: rp(["#381711", "#5e2b1b", "#874326", "#b36539", "#d98f55", "#f2bc85"]),
    steel: rp(["#3f495e", "#677691", "#93a3bd", "#c2d0e6", "#e6eef8", "#fffefe"]),
    brass: rp(["#5c380e", "#8f6019", "#c2902d", "#ebbf4d", "#ffe38a", "#fff7c7"]),
    cobalt: rp(["#0e2459", "#193e96", "#2b68d4", "#5aa4fa", "#a8dcff", "#fffefe"])
  };

  const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function dth(x, y) { return (B[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function plot(x, y, col) {
    x = Math.round(x);
    y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !col) return;
    lay[y * N + x] = col;
    if (x < lx0) lx0 = x;
    if (x > lx1) lx1 = x;
    if (y < ly0) ly0 = y;
    if (y > ly1) ly1 = y;
  }

  function flush(dst, fn, eD = P.ink, eL = P.inkM) {
    lx0 = ly0 = N; lx1 = ly1 = 0;
    fn();
    if (lx1 < lx0) return;
    const minX = Math.max(3, lx0 - 1), minY = Math.max(3, ly0 - 1);
    const maxX = Math.min(N - 4, lx1 + 1), maxY = Math.min(N - 4, ly1 + 1);
    for (let y = minY; y <= maxY; y++) {
      const r = y * N;
      for (let x = minX; x <= maxX; x++) {
        const i = r + x;
        if (lay[i]) { dst[i] = lay[i]; continue; }
        if (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N]) {
          dst[i] = (lay[i - N] || lay[i - 1]) ? eD : eL;
        }
      }
    }
    for (let y = ly0; y <= ly1; y++) lay.fill(0, y * N + lx0, y * N + lx1 + 1);
  }

  function cap(ax, ay, bx, by, r0, r1, fn) {
    const pad = Math.max(r0, r1) + 1.5;
    const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - pad); y <= Math.ceil(Math.max(ay, by) + pad); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - pad); x <= Math.ceil(Math.max(ax, bx) + pad); x++) {
        const u = clamp(((x - ax) * dx + (y - ay) * dy) / L2, 0, 1);
        const ex = x - (ax + dx * u), ey = y - (ay + dy * u);
        const r = r0 + (r1 - r0) * u;
        if (ex * ex + ey * ey <= r * r) {
          plot(x, y, fn(u, ex / (r || 1), ey / (r || 1), x, y));
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) plot(x, y, fn(u, v, x, y));
      }
    }
  }

  // Diagonal axis running from upper-right tail (135, 26) down-left to ink nib (31, 130)
  const dirX = -0.7071, dirY = 0.7071;
  const nx = -dirY, ny = dirX;
  const pos = (s, off = 0) => [135 + dirX * s + nx * off, 26 + dirY * s + ny * off];

  function buildHandle() {
    // 1. Turned rosewood/walnut handle (s = 0..77)
    flush(handleLayer, () => {
      const [h0x, h0y] = pos(0);
      const [h1x, h1y] = pos(77);
      cap(h0x, h0y, h1x, h1y, 5.4, 8.8, (u, ex, ey, x, y) => {
        if (Math.abs(u - 0.80) < 0.032 || Math.abs(u - 0.89) < 0.028) return P.wood[0];
        const grain = Math.sin((ex * 4.5 + u * 14) + Math.sin(u * 6) * 0.5) * 0.07;
        const l = 0.58 - ex * 0.56 - ey * 0.56 + grain + dth(x, y) * 0.08;
        return P.wood[clamp(Math.floor(l * P.wood.length), 0, 5)];
      });
      const [tx, ty] = pos(0);
      ell(tx, ty, 5.8, 5.8, (u, v) => (u + v < -0.1 ? P.wood[5] : P.wood[1]));
    }, P.ink, P.inkW);

    // 2. Knurled brushed silver ferrule socket collar (s = 74..94)
    flush(handleLayer, () => {
      const [f0x, f0y] = pos(74);
      const [f1x, f1y] = pos(94);
      cap(f0x, f0y, f1x, f1y, 9.2, 8.5, (u, ex, ey, x, y) => {
        const knurl = (u > 0.22 && u < 0.50 && ((x + y) % 3 === 0)) ? -0.26 : 0;
        const l = 0.60 - ex * 0.58 - ey * 0.56 + knurl;
        return P.steel[clamp(Math.floor(l * P.steel.length), 0, 5)];
      });
    }, P.ink, P.inkM);
  }

  function drawSpark(cx, cy, r, tipCol) {
    r = Math.round(r);
    if (r < 2) return;
    flush(buf, () => {
      plot(cx, cy, P.W);
      for (let k = 1; k <= r; k++) {
        const c = k >= r - 1 ? tipCol : P.W;
        plot(cx - k, cy, c);
        plot(cx + k, cy, c);
        plot(cx, cy - k, c);
        plot(cx, cy + k, c);
      }
      const core = Math.floor(r * 0.28);
      for (let dy = -core; dy <= core; dy++) {
        for (let dx = -core; dx <= core; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= core + 1) plot(cx + dx, cy + dy, P.W);
        }
      }
    }, P.inkB, P.cobalt[2]);
  }

  buildHandle();

  return function(frame = 0) {
    const t = ((Math.floor(frame) % LOOP) + LOOP) % LOOP;
    const ph = (t / LOOP) * Math.PI * 2;
    const spread = 3.5 + Math.sin(ph) * 2.15;

    buf.set(handleLayer);

    // 3. Turning threaded brass shaft crossing horizontally through blades
    flush(buf, () => {
      const [t0x, t0y] = pos(111, -14.0 - spread * 0.4);
      const [t1x, t1y] = pos(111, 12.6 + spread * 0.4);
      cap(t0x, t0y, t1x, t1y, 3.1, 3.1, (u, ex, ey) => {
        const thread = Math.sin(u * 28 + ph * 4) > 0;
        if (thread) return ex + ey < 0 ? P.brass[4] : P.brass[3];
        return P.brass[1];
      });
    }, P.ink, P.inkW);

    // 4. Split curved spring-steel ruling blades flexing smoothly open & closed!
    const drawBlade = (side) => {
      flush(buf, () => {
        for (let s = 92; s <= 145; s += 0.7) {
          const u = (s - 92) / 53;
          const bulge = Math.sin(u * Math.PI) * 5.1;
          const gap = (2.1 + u * (spread * 0.85)) * side;
          const off = side * bulge + gap;
          const [bx, by] = pos(s, off);
          const thick = Math.max(1.3, 3.7 * (1 - u * 0.56));
          const lim = Math.ceil(thick);
          for (let dy = -lim; dy <= lim; dy++) {
            for (let dx = -lim; dx <= lim; dx++) {
              if (dx * dx + dy * dy > thick * thick) continue;
              let col;
              if (side < 0) {
                col = (dx + dy < -0.5) ? P.W : (u > 0.72 ? P.steel[2] : P.steel[4]);
              } else {
                col = (dx + dy > 0.9) ? P.steel[0] : (u < 0.4 ? P.steel[3] : P.steel[2]);
              }
              plot(bx + dx, by + dy, col);
            }
          }
        }
      }, P.ink, P.inkM);
    };
    drawBlade(-1);
    drawBlade(1);

    // 5. Jewellike cobalt-blue ink droplet gleaming between the split nib blades!
    const [inkX, inkY] = pos(141, 0);
    const inkR = 7.2 + (spread - 2.4) * 0.65;
    flush(buf, () => {
      // Thin cobalt ink meniscus drawn up slightly inside blade gap
      for (let s = 118; s <= 139; s += 1.0) {
        const [rx, ry] = pos(s, 0);
        plot(rx, ry, s > 128 ? P.cobalt[3] : P.cobalt[1]);
        plot(rx + 1, ry, P.cobalt[2]);
      }
      ell(inkX, inkY, inkR, inkR * 1.06, (u, v) => {
        const d = Math.hypot(u, v);
        if (u < -0.18 && v < -0.18 && d < 0.62) return P.W;
        if (u + v < 0.05) return P.cobalt[4];
        if (d > 0.76 && u + v > 0.35) return P.cobalt[0];
        return u + v > 0.16 ? P.cobalt[1] : P.cobalt[2];
      });
      plot(inkX - 2, inkY - 2, P.W);
      plot(inkX - 1, inkY - 2, P.W);
      plot(inkX - 2, inkY - 1, P.W);
    }, P.inkB, P.cobalt[1]);

    // 6. Prominent rotating knurled brass adjustment thumbscrew wheel head
    const [knobX, knobY] = pos(111, -15.6 - spread * 0.4);
    flush(buf, () => {
      ell(knobX, knobY, 10.1, 8.7, (u, v) => {
        const d = Math.hypot(u, v);
        const ang = Math.atan2(v, u);
        if (d > 0.66) {
          const tooth = Math.sin(ang * 12 + ph * 4) > 0.15;
          return tooth ? P.brass[5] : P.brass[1];
        }
        const l = 0.72 - u * 0.35 - v * 0.38;
        return P.brass[clamp(Math.floor(l * P.brass.length), 2, 5)];
      });
      ell(knobX, knobY, 2.2, 2.0, () => P.brass[0]);
    }, P.ink, P.inkW);

    // Opposite retaining brass nut dot on lower-right blade flank
    const [nutX, nutY] = pos(111, 13.0 + spread * 0.4);
    flush(buf, () => {
      ell(nutX, nutY, 3.8, 3.8, (u, v) => (u + v < 0 ? P.brass[4] : P.brass[1]));
    }, P.ink, P.inkW);

    // Crisp glints near wet cobalt ink droplet & spinning brass thumbscrew
    const sp1 = 0.5 + 0.5 * Math.sin(ph * 2);
    if (sp1 > 0.32) drawSpark(inkX - 14, inkY + 14, 3 + Math.round((sp1 - 0.2) * 3.8), P.cobalt[4]);
    const sp2 = 0.5 + 0.5 * Math.sin(ph * 2 + 2.8);
    if (sp2 > 0.48) drawSpark(knobX - 12, knobY - 10, 3 + Math.round((sp2 - 0.4) * 4.2), P.brass[5]);

    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return cv;
  };
})();
return calligraphy_ruling_pen_hi;
},
function(){
const valet_suit_stand_hi = (() => {
  // 紳士用バレット台　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const glossMask = new Uint8Array(N * N); // 1=mahogany, 2=brass, 3=watch crystal, 4=tray rim
  let cur = main, curTag = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.6) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_WOOD = rgb("#240e12");
  const OUT_BRASS = rgb("#3c2208");
  const OUT_CLOTH = rgb("#141724");
  const OUT_SILK = rgb("#320816");
  const W = rgb("#fffdf5");

  const MAH = R(
    "#2d0f0f", "#451714", "#612119", "#7e2d1f", "#9e3d28",
    "#bc5134", "#d66d48", "#e88f64", "#f5b48a", "#ffd6b4"
  );
  const BRASS = R(
    "#472c0a", "#6e4610", "#966316", "#be8420", "#deaa32",
    "#f2ca50", "#ffe37e", "#fff4b8"
  );
  const VELVET = R("#0e2420", "#16362f", "#204c41", "#2c6455", "#3d7f6c");
  const WOOL = R("#141826", "#1e2538", "#2b344d", "#3a4664", "#4d5c7f", "#64759b", "#8092b8");
  const SILK = R("#420b1b", "#641228", "#881b36", "#ac2844", "#cc415a", "#e66a7d");
  const DIAL = R("#a6a8bc", "#cfd1e0", "#eaeaf2", "#fafaff", "#ffffff");
  const INK = rgb("#1b1a28");
  const SHADOW = rgb("#22141c");

  const tagTemp = new Uint8Array(N * N);

  function px(x, y, c, tag = curTag) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    cur[i] = c;
    if (cur === temp) tagTemp[i] = tag;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn, tag = curTag) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j) : fn;
      if (c) px(x + i, y + j, c, tag);
    }
  }
  function oval(cx, cy, rx, ry, fn, tag = curTag) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c, tag);
      }
    }
  }
  function poly(pts, fn, tag = curTag) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c, tag);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1, tag = curTag) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, typeof c === "function" ? c(x, y, i / n) : c, tag);
      else oval(x, y, w * 0.5, w * 0.5, typeof c === "function" ? c(x, y, i / n) : c, tag);
    }
  }
  function part(draw, edge = OUT_WOOD, thick = 1, tag = 0) {
    cur = temp; curTag = tag; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thick), y0 = Math.max(2, by0 - thick);
    const x1 = Math.min(N - 3, bx1 + thick), y1 = Math.min(N - 3, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) {
          main[i] = temp[i];
          if (tagTemp[i]) glossMask[i] = tagTemp[i];
          continue;
        }
        if (edge) {
          for (let k = 1; k <= thick; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
              main[i] = edge;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      tagTemp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
  }

  function woodVal(x, y, base) {
    const warp = snoise(x * 0.08, y * 0.08) * 1.4;
    const g = Math.sin(x * 0.28 + y * 0.07 + warp) * 0.5 + 0.5;
    const pore = (hash(x, y) - 0.5) * 0.05;
    return clamp(base + (g - 0.5) * 0.16 + pore, 0, 1);
  }

  function buildBase() {
    main.fill(0);
    glossMask.fill(0);

    // Subtle dark pedestal grounding shadow
    oval(82, 150, 48, 3, (x, y) => {
      const d = Math.hypot((x - 82) / 48, (y - 150) / 3);
      return d < 0.85 ? SHADOW : 0;
    });

    // 1. Rear splayed pedestal foot
    part(() => {
      poly([[55, 138], [109, 138], [123, 147], [41, 147]], (x, y) => {
        const u = (x - 82) / 41;
        const v = (y - 138) / 9;
        const l = woodVal(x, y, 0.34 - v * 0.22 - u * 0.12);
        return pick(MAH, l, x, y, 0.55);
      }, 1);
    }, OUT_WOOD, 2, 0);

    // 2. Front arched mahogany pedestal legs & sculpted plinth
    part(() => {
      poly([
        [75, 114], [89, 114], [93, 132], [124, 143], [127, 149], [106, 149],
        [86, 138], [78, 138], [58, 149], [37, 149], [40, 143], [71, 132]
      ], (x, y) => {
        const cx = 82;
        let l = 0.42;
        if (y < 134) {
          const d = (x - cx) / 10;
          l = 0.58 - d * 0.25 - Math.abs(d) * 0.18;
        } else if (y >= 146) {
          l = 0.16;
        } else {
          const side = x < cx ? 1 : -1;
          const arch = 1 - Math.min(1, Math.abs(y - 140) / 7);
          l = 0.34 + side * 0.11 + arch * 0.20;
        }
        return pick(MAH, woodVal(x, y, l), x, y, 0.55);
      }, 1);
      // Center sculpted plinth molding
      rect(69, 135, 26, 4, (x, y) => pick(MAH, 0.56 - (y - 135) * 0.14 - (x - 82) * 0.01, x, y, 0.4), 0);
      // Brass leveling feet caps
      for (const fx of [37, 117]) {
        rect(fx, 146, 10, 4, (x, y) => {
          const u = (x - (fx + 5)) / 5;
          const v = (y - 146) / 4;
          return pick(BRASS, 0.65 - u * 0.32 - v * 0.35, x, y, 0.45);
        }, 2);
      }
    }, OUT_WOOD, 2, 0);

    // 3. Central lathe-turned mahogany column
    part(() => {
      rect(75, 36, 14, 86, (x, y) => {
        const u = (x - 82) / 7;
        const cyl = Math.cos((u + 0.28) * 1.35);
        const l = woodVal(x, y, 0.18 + cyl * 0.56);
        return pick(MAH, l, x, y, 0.55);
      }, 1);
      // Sculpted turned wood collars
      for (const cy of [49, 77, 114]) {
        oval(82, cy + 2, 11.5, 4.2, (x, y) => {
          const u = (x - 82) / 11.5, v = (y - (cy + 2)) / 4.2;
          return pick(MAH, woodVal(x, y, 0.28 + 0.48 * Math.max(0, -0.35 * u - 0.65 * v + 0.35)), x, y, 0.5);
        }, 1);
      }
      // Decorative brass inlay rings on shaft
      for (const by of [56, 119]) {
        rect(74, by, 16, 3, (x, y) => {
          const u = (x - 82) / 8;
          const v = (y - by) / 3;
          return pick(BRASS, 0.72 - u * 0.34 - v * 0.30, x, y, 0.4);
        }, 2);
      }
    }, OUT_WOOD, 2, 0);

    // 4. Lower trouser hanging bar with brass finials
    part(() => {
      rect(42, 87, 80, 7, (x, y) => {
        const v = (y - 87) / 6;
        const u = (x - 82) / 40;
        const l = woodVal(x, y, 0.74 - v * 0.54 - u * 0.12);
        return pick(MAH, l, x, y, 0.5);
      }, 1);
      for (const [fx, bright] of [[39, 0.1], [125, -0.05]]) {
        oval(fx, 90.5, 5.4, 5.4, (x, y) => {
          const u = (x - fx) / 5.4, v = (y - 90.5) / 5.4;
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          return pick(BRASS, 0.14 + bright + 0.85 * Math.max(0, -0.45 * u - 0.55 * v + 0.55 * z), x, y, 0.45);
        }, 2);
      }
    }, OUT_WOOD, 2, 0);

    // 5. Tailored charcoal-navy pressed trousers draped over bar
    part(() => {
      poly([
        [52, 84], [104, 84], [104, 121], [98, 127], [84, 127],
        [78, 114], [72, 127], [58, 127], [52, 121]
      ], (x, y) => {
        const weave = ((x + y) & 1) * 0.035 + (hash(x, y) - 0.5) * 0.04;
        const inLeft = x < 78;
        const center = inLeft ? 65 : 91;
        const distCrease = Math.abs(x - center);
        let l = 0.36;
        if (y < 89) l = 0.72 - (y - 84) * 0.07;
        else if (y > 120) l = 0.24 - (y - 120) * 0.02;
        else {
          const drape = Math.exp(-Math.pow(distCrease / 4.2, 2)) * 0.38;
          const split = Math.abs(x - 78) < 3.5 && y > 106 ? -0.26 : 0;
          const ripple = Math.sin((y - 88) * 0.45 + (inLeft ? 0 : 1.1)) * 0.055;
          l = 0.30 + drape + split + ripple + (inLeft ? 0.06 : -0.05);
        }
        if (x < 55 || x > 101) l -= 0.14;
        return pick(WOOL, l + weave, x, y, 0.6);
      }, 0);
      // Pressed front crease highlight lines
      seg(65, 89, 65, 122, WOOL[5], 1, 0);
      seg(91, 89, 91, 122, WOOL[4], 1, 0);
      // Neatly turned cuffed trouser hems
      for (const lx of [54, 82]) {
        rect(lx, 120, 20, 6, (x, y) => {
          const v = (y - 120) / 5;
          const u = (x - (lx + 10)) / 10;
          return pick(WOOL, 0.56 - v * 0.34 - Math.abs(u) * 0.16, x, y, 0.5);
        }, 0);
        seg(lx + 1, 121, lx + 18, 121, WOOL[6], 1, 0);
      }
      seg(53, 84, 103, 84, WOOL[6], 1, 0);
    }, OUT_CLOTH, 2, 0);

    // 6. Burgundy silk necktie tucked on right side of trouser bar
    part(() => {
      poly([[111, 84], [116, 84], [119, 111], [113.5, 119], [108, 111]], (x, y) => {
        const u = (x - 113.5) / 5.5;
        let l = 0.54 - u * 0.28 - Math.max(0, y - 109) * 0.03;
        // Subtle woven gold Jacquard diagonal micro-dots
        if (((x + y) % 5 === 0) && ((x - y + 200) % 5 === 0) && y > 88 && y < 114) {
          return BRASS[4];
        }
        return pick(SILK, l, x, y, 0.5);
      }, 0);
      // Small diagonal knot loop over bar
      poly([[110, 84], [117, 84], [116, 88], [111, 88]], (x, y) => pick(SILK, 0.68 - (x - 110) * 0.06, x, y, 0.4), 0);
    }, OUT_SILK, 1, 0);

    // 7. Mid-level mahogany accessory tray with carved rim & emerald velvet liner
    part(() => {
      // Side corbel scroll brackets
      poly([[53, 74], [75, 74], [75, 83], [67, 79]], (x, y) => pick(MAH, 0.34 - (y - 74) * 0.03, x, y, 0.4), 0);
      poly([[111, 74], [89, 74], [89, 83], [97, 79]], (x, y) => pick(MAH, 0.22 - (y - 74) * 0.02, x, y, 0.4), 0);
      // Tray body outer beveled lip
      poly([[46, 61], [118, 61], [114, 75], [50, 75]], (x, y) => {
        const v = (y - 61) / 14;
        const u = (x - 82) / 36;
        let l = 0.62 - v * 0.44 - u * 0.14;
        if (y <= 62) l = 0.78 - u * 0.12;
        if (y >= 73) l = 0.18;
        return pick(MAH, woodVal(x, y, l), x, y, 0.5);
      }, 4);
      // Recessed emerald velvet liner with subtle pile texture
      poly([[52, 63], [112, 63], [109, 69], [55, 69]], (x, y) => {
        const pile = (hash(x * 3, y * 5) - 0.5) * 0.22;
        const v = (y - 63) / 6;
        const l = 0.26 + v * 0.42 + pile;
        return pick(VELVET, l, x, y, 0.55);
      }, 0);
      // Inner back rim highlight lip
      seg(51, 61, 113, 61, MAH[8], 1, 4);
    }, OUT_WOOD, 2, 0);

    // 8. Golden pocket watch resting in velvet tray + fob chain + cufflinks
    part(() => {
      // Draped gold fob chain over front tray rim
      const chainPts = [
        [61, 67], [58, 72], [58, 79], [64, 84], [71, 80], [72, 72], [70, 68]
      ];
      for (let i = 1; i < chainPts.length; i++) {
        const [x0, y0] = chainPts[i - 1], [x1, y1] = chainPts[i];
        const steps = 10;
        for (let s = 0; s <= steps; s++) {
          const t = s / steps;
          const cx = x0 + (x1 - x0) * t;
          const cy = y0 + (y1 - y0) * t;
          px(cx, cy, s % 2 === 0 ? BRASS[5] : BRASS[3], 2);
          px(cx + 1, cy + 1, BRASS[1], 0);
        }
      }
      // Pocket watch bow ring & fluted crown knob
      oval(67, 48, 3.2, 2.2, (x, y) => Math.hypot(x - 67, y - 48) > 1.4 ? pick(BRASS, 0.65 - (x - 67) * 0.08, x, y, 0.3) : 0, 2);
      rect(64.5, 49, 5, 4, (x, y) => pick(BRASS, 0.68 - (x - 67) * 0.14, x, y, 0.35), 2);
      // Watch main body (3D domed gold bezel tilted gently)
      oval(67, 60.5, 10.6, 9.6, (x, y) => {
        const u = (x - 67) / 10.6, v = (y - 60.5) / 9.6;
        const r = Math.hypot(u, v);
        const z = Math.sqrt(Math.max(0, 1 - r * r));
        if (r > 0.72) {
          return pick(BRASS, 0.20 + 0.80 * Math.max(0, -0.45 * u - 0.58 * v + 0.45 * z), x, y, 0.4);
        }
        // Porcelain crisp white watch dial
        const dl = 0.72 - u * 0.18 - v * 0.22;
        return pick(DIAL, dl, x, y, 0.35);
      }, 3);
      // Tiny dark hour ticks (12, 3, 6, 9 & diagonals)
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2;
        const tx = 67 + Math.cos(a) * 6.0;
        const ty = 60.5 + Math.sin(a) * 5.2;
        px(tx, ty, k % 3 === 0 ? INK : WOOL[3], 0);
      }
      // Classic watch hands pointing 10:10
      seg(67, 60.5, 63.5, 57.5, INK, 1, 0);
      seg(67, 60.5, 71.5, 56.5, INK, 1, 0);
      px(67, 60.5, BRASS[4], 0);
      // Pair of polished gold cufflinks with deep emerald inlay on right side of tray
      for (const [cx, cy, rx] of [[95, 65, 3.8], [103, 67, 3.4]]) {
        oval(cx, cy, rx, 2.7, (x, y) => {
          const d = Math.hypot((x - cx) / rx, (y - cy) / 2.7);
          if (d < 0.55) return VELVET[3];
          return pick(BRASS, 0.72 - (x - cx) * 0.12 - (y - cy) * 0.15, x, y, 0.4);
        }, 2);
        px(cx - 1, cy - 1, W, 2);
      }
    }, OUT_BRASS, 1, 0);

    // 9. Sculpted glossy mahogany shoulder hanger wing bar at top
    part(() => {
      const wing = [
        [82, 19], [97, 21], [116, 29], [134, 42], [136, 48],
        [127, 51], [107, 42], [93, 37], [71, 37], [57, 42],
        [37, 51], [28, 48], [30, 42], [48, 29], [67, 21]
      ];
      poly(wing, (x, y) => {
        const dx = Math.abs(x - 82) / 53;
        const topEdge = 19.5 + Math.pow(dx, 1.38) * 24.5;
        const thickness = 16 - dx * 6;
        const rel = clamp((y - topEdge) / thickness, 0, 1);
        const side = (x - 82) / 53;
        let l = 0.84 - rel * 0.62 - side * 0.08;
        if (rel < 0.18) l += 0.12;
        if (rel > 0.82) l -= 0.15;
        return pick(MAH, woodVal(x, y, l), x, y, 0.5);
      }, 1);
      // Rounded polished wood end shoulders
      oval(33, 46, 6.2, 5.2, (x, y) => {
        const u = (x - 33) / 6.2, v = (y - 46) / 5.2;
        return pick(MAH, woodVal(x, y, 0.46 - u * 0.25 - v * 0.35), x, y, 0.5);
      }, 1);
      oval(131, 46, 6.2, 5.2, (x, y) => {
        const u = (x - 131) / 6.2, v = (y - 46) / 5.2;
        return pick(MAH, woodVal(x, y, 0.36 - u * 0.25 - v * 0.35), x, y, 0.5);
      }, 1);
      // Top center brass finial collar & turned sphere knob
      rect(76, 22, 12, 4, (x, y) => pick(BRASS, 0.66 - (x - 82) * 0.06 - (y - 22) * 0.12, x, y, 0.35), 2);
      oval(82, 17.5, 5.8, 5.2, (x, y) => {
        const u = (x - 82) / 5.8, v = (y - 17.5) / 5.2;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(BRASS, 0.16 + 0.84 * Math.max(0, -0.45 * u - 0.55 * v + 0.56 * z), x, y, 0.4);
      }, 2);
    }, OUT_WOOD, 2, 0);
  }

  buildBase();
  const baseBuf = main.slice();

  function putSparkle(x, y, r, core = W, rim = BRASS[5]) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) === r ? rim : core;
      if (x + k > 4 && x + k < N - 5) main[y * N + x + k] = c;
      if (y + k > 4 && y + k < N - 5) main[(y + k) * N + x] = c;
    }
    if (r >= 3) {
      main[(y - 1) * N + (x - 1)] = core;
      main[(y - 1) * N + (x + 1)] = core;
      main[(y + 1) * N + (x - 1)] = core;
      main[(y + 1) * N + (x + 1)] = core;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (f / FRAMES) * Math.PI * 2;
    main.set(baseBuf);

    // Sweeping soft mahogany lacquer gloss ribbon & watch crystal glint
    const sh1 = 44 + 78 * (0.5 - 0.5 * Math.cos(ph));
    const sh2 = 58 + 56 * (0.5 + 0.5 * Math.sin(ph));

    // Hanger & tray mahogany sheen band (tight bounding boxes for speed!)
    for (let y = 20; y <= 148; y++) {
      const row = y * N;
      const inHanger = y <= 50;
      const inTray = y >= 61 && y <= 75;
      const inCol = y >= 37 && y <= 122;
      const inFoot = y >= 134;
      if (!inHanger && !inTray && !inCol && !inFoot) continue;
      for (let x = 30; x <= 134; x++) {
        const i = row + x;
        const tag = glossMask[i];
        if (!tag) continue;
        if (tag === 1) {
          const d = Math.abs(x + (y - 36) * 0.45 - (inCol && !inHanger ? sh2 : sh1));
          if (d < 4.5 && ((x + y) & 1 || d < 2.2)) {
            main[i] = d < 2.0 ? MAH[9] : MAH[8];
          }
        } else if (tag === 4) {
          const d = Math.abs(x - sh1);
          if (d < 6) main[i] = d < 2.5 ? W : MAH[9];
        } else if (tag === 2) {
          const d = Math.abs(x - sh2);
          if (d < 3.5 && y < 65) main[i] = W;
        }
      }
    }

    // Soft rolling specular highlight along top edge of shoulder hanger
    const sx = Math.round(36 + 90 * (0.5 - 0.5 * Math.cos(ph)));
    for (let k = -6; k <= 6; k++) {
      const hx = sx + k;
      if (hx < 34 || hx > 130) continue;
      const dx = Math.abs(hx - 82) / 53;
      const hy = Math.round(21.5 + Math.pow(dx, 1.38) * 24.5);
      if (glossMask[hy * N + hx] === 1) {
        main[hy * N + hx] = Math.abs(k) < 3 ? W : MAH[9];
        if (Math.abs(k) < 4) main[(hy + 1) * N + hx] = MAH[8];
      }
    }

    // Pocket watch crystal rotating diagonal glint
    const wg = Math.floor(f / 6) % 8;
    if (wg < 4) {
      const gx = 61 + wg * 2;
      const gy = 55 - Math.abs(wg - 1.5) * 0.8;
      for (let d = 0; d < 4; d++) {
        const px0 = Math.round(gx + d), py0 = Math.round(gy + d);
        if (glossMask[py0 * N + px0] === 3) main[py0 * N + px0] = W;
      }
    }

    // Crisp gleaming sparkles on pocket watch & top brass finial
    const p1 = [0, 2, 4, 5, 4, 2, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (p1) putSparkle(60, 52, p1, W, BRASS[5]);
    const p2 = [0, 1, 3, 4, 2, 0, 0, 0][Math.floor(((f + 26) % 48) / 6)];
    if (p2) putSparkle(87, 14, p2, W, BRASS[5]);
    const p3 = [0, 0, 2, 3, 1, 0, 0, 0][Math.floor(((f + 38) % 48) / 6)];
    if (p3) putSparkle(103, 64, p3, W, BRASS[6]);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return valet_suit_stand_hi;
},
function(){
const photo_enlarger_darkroom_hi = (() => {
  // 暗室用引き伸ばし機　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_DARK = rgb("#161220");
  const OUT_WOOD = rgb("#281410");
  const OUT_RED = rgb("#460b14");
  const W = rgb("#fffef8");

  const WALNUT = R(
    "#2e1810", "#492618", "#653820", "#824b29", "#a06035",
    "#be7946", "#d89660", "#ebb480"
  );
  const STEEL = R(
    "#141824", "#1f2536", "#2e374d", "#414c66", "#586685",
    "#7383a4", "#92a2c2", "#b8c7e0"
  );
  const CHROME = R("#3e475c", "#64728c", "#8e9eb8", "#bac8de", "#e0e9f6", "#f8fbff");
  const BELLOW = R("#10111a", "#1c1e2b", "#2c2f42", "#41455c", "#5b607a");
  const RED_GLOW = R("#520c18", "#7d1322", "#ad1f2b", "#d93234", "#f85848", "#ff8c72", "#ffc4ae");
  const EXP_GLOW = R("#a48240", "#cca65a", "#e8c87c", "#fae2a2", "#fff2c6", "#fffbe4", "#ffffff");
  const PAPER_W = R("#a89a78", "#cec098", "#e8dec0", "#f8f2dc", "#fffef4");
  const PAPER_R = R("#6e262c", "#9c3e44", "#c95e5e", "#ee8e86", "#ffc2b8");
  const PHOTO_W = R("#5d5548", "#7c7260", "#a0957e");
  const PHOTO_R = R("#4d1c22", "#752e34", "#9c484c");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, fn) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const c = typeof fn === "function" ? fn(x + i, y + j) : fn;
      if (c) px(x + i, y + j, c);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else oval(x, y, w * 0.5, w * 0.5, c);
    }
  }
  function part(draw, edge = OUT_DARK, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thick), y0 = Math.max(2, by0 - thick);
    const x1 = Math.min(N - 3, bx1 + thick), y1 = Math.min(N - 3, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          for (let k = 1; k <= thick; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
              main[i] = edge; break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildStaticBase() {
    main.fill(0);

    // 1. Thick walnut wooden baseboard (3/4 perspective)
    part(() => {
      poly([[35, 114], [134, 114], [144, 138], [21, 138]], (x, y) => {
        const grain = Math.sin((y - 114) * 0.55 + snoise(x * 0.06, y * 0.14) * 2.4) * 0.5 + 0.5;
        const v = (y - 114) / 24;
        const l = 0.72 - v * 0.28 + (grain - 0.5) * 0.18 + (hash(x, y) - 0.5) * 0.04;
        return pick(WALNUT, y <= 115 ? 0.90 : l, x, y, 0.55);
      });
      poly([[21, 138], [144, 138], [144, 147], [21, 147]], (x, y) => {
        const v = (y - 138) / 9;
        const grain = Math.sin(x * 0.12 + y * 0.6) * 0.08;
        return pick(WALNUT, 0.44 - v * 0.34 + grain, x, y, 0.5);
      });
      // Rubber anti-slip feet pads
      rect(25, 147, 14, 3, STEEL[1]);
      rect(126, 147, 14, 3, STEEL[1]);
    }, OUT_WOOD, 2);

    // 2. Easel outer black base frame & silver masking blades
    part(() => {
      poly([[40, 120], [100, 120], [105, 135], [33, 135]], (x, y) => {
        return pick(STEEL, y === 120 ? 0.45 : (y === 134 ? 0.08 : 0.20), x, y, 0.4);
      });
      // Crisp brushed silver masking rulers along edges
      seg(41, 121, 99, 121, CHROME[3], 2);
      seg(34, 134, 104, 134, CHROME[2], 2);
      // Tiny engraved millimeter ruler ticks on upper masking blade
      for (let rx = 44; rx <= 96; rx += 5) px(rx, 121, STEEL[1]);
    }, OUT_DARK, 1);

    // 3. Heavy bolted column flange & tilted matte steel girder pillar
    part(() => {
      poly([[102, 112], [131, 112], [134, 126], [104, 126]], (x, y) => {
        const v = (y - 112) / 14;
        return pick(STEEL, 0.52 - v * 0.38, x, y, 0.45);
      });
      // Corner hex anchor bolts
      for (const [bx, by] of [[107, 117], [127, 117], [108, 123], [129, 123]]) {
        oval(bx, by, 2.2, 1.8, (x, y) => pick(CHROME, y < by ? 0.85 : 0.35, x, y, 0.3));
      }
      // Tilted main upright girder column
      poly([[112, 16], [126, 16], [121, 117], [107, 117]], (x, y) => {
        const edgeL = 112 - (y - 16) * (5 / 101);
        const u = (x - edgeL) / 14;
        let l = 0.72 - u * 0.58;
        if (u > 0.35 && u < 0.52) l -= 0.14; // recessed girder web channel
        return pick(STEEL, l + (hash(x, y) - 0.5) * 0.04, x, y, 0.5);
      });
      // Chrome rack-and-pinion gear teeth down left front side
      for (let y = 21; y <= 111; y += 5) {
        const gx = Math.round(110 - (y - 16) * (5 / 101));
        rect(gx, y, 3, 2, CHROME[4]);
        rect(gx, y + 2, 3, 1, STEEL[1]);
      }
      // Machined column cap
      rect(110, 13, 18, 4, (x, y) => pick(STEEL, 0.78 - (y - 13) * 0.16 - (x - 110) * 0.02, x, y, 0.4));
    }, OUT_DARK, 2);

    // 4. Sliding carriage clamp bracket, twin cantilever arms & chrome focus knobs
    part(() => {
      rect(102, 38, 25, 19, (x, y) => {
        const u = (x - 102) / 25, v = (y - 38) / 19;
        return pick(STEEL, 0.74 - u * 0.48 - v * 0.25, x, y, 0.45);
      });
      poly([[83, 39], [106, 41], [106, 49], [83, 47]], (x, y) => {
        const v = (y - 39) / 10;
        return pick(STEEL, 0.68 - v * 0.52, x, y, 0.45);
      });
      poly([[84, 52], [105, 50], [105, 56], [84, 58]], (x, y) => {
        const v = (y - 50) / 8;
        return pick(STEEL, 0.54 - v * 0.42, x, y, 0.45);
      });
      // Knurled chrome height-lock knob (right)
      oval(134, 47.5, 6.2, 6.2, (x, y) => {
        const u = (x - 134) / 6.2, v = (y - 47.5) / 6.2;
        const r = Math.hypot(u, v);
        const ang = Math.atan2(v, u);
        const knurl = r > 0.72 ? (Math.sin(ang * 14) > 0 ? 0.15 : -0.18) : 0;
        return pick(CHROME, 0.55 - u * 0.35 - v * 0.35 + knurl, x, y, 0.4);
      });
      oval(134, 47.5, 2.0, 2.0, STEEL[1]);
      // Focus shaft & lower chrome focus wheel
      rect(85, 62, 10, 4, CHROME[3]);
      oval(97, 64, 5.2, 5.2, (x, y) => {
        const u = (x - 97) / 5.2, v = (y - 64) / 5.2;
        const ang = Math.atan2(v, u);
        const knurl = Math.hypot(u, v) > 0.7 ? (Math.sin(ang * 12) > 0 ? 0.14 : -0.15) : 0;
        return pick(CHROME, 0.58 - u * 0.35 - v * 0.35 + knurl, x, y, 0.4);
      });
      oval(97, 64, 1.5, 1.5, STEEL[1]);
    }, OUT_DARK, 2);
  }

  function buildHeadStatic() {
    main.fill(0);
    // 5. Enlarger head shell: domed lamp house, negative stage, ribbed bellows, lens barrel
    part(() => {
      // Domed upper lamp house shell
      poly([[52, 26], [86, 26], [92, 41], [46, 41]], (x, y) => {
        const u = (x - 69) / 23;
        const cyl = Math.cos((u + 0.25) * 1.45);
        return pick(STEEL, 0.22 + cyl * 0.62, x, y, 0.5);
      });
      oval(69, 26, 17, 9.2, (x, y) => {
        const u = (x - 69) / 17, v = (y - 26) / 9.2;
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        return pick(STEEL, 0.16 + 0.84 * Math.max(0, -0.45 * u - 0.55 * v + 0.58 * z), x, y, 0.45);
      });
      // Vertical chrome lamp house trim bar on left
      seg(50, 29, 49, 40, CHROME[4], 2);

      // Horizontal negative carrier stage
      rect(44, 42, 50, 7, (x, y) => {
        const v = (y - 42) / 6;
        return pick(STEEL, v === 0 ? 0.88 : (0.62 - v * 0.52), x, y, 0.4);
      });
      // Sprocketed 35mm film strip peeking out left side
      rect(32, 44, 12, 5, STEEL[0]);
      for (const sx of [34, 38, 42]) {
        px(sx, 44, WALNUT[6]);
        px(sx, 48, WALNUT[5]);
      }

      // 5-fold pleated accordion rubber bellows (蛇腹)
      for (let i = 0; i < 5; i++) {
        const yTop = 49 + i * 4;
        const inset = (i === 0 || i === 4) ? 0 : 2;
        const w = 32 - inset * 2;
        const xL = 53 + inset;
        // Raised outer pleat ridge
        rect(xL, yTop, w, 2, (x, y) => {
          const u = (x - 69) / (w * 0.5);
          return pick(BELLOW, 0.72 - u * 0.48 - (y - yTop) * 0.12, x, y, 0.45);
        });
        // Deep inward valley fold
        rect(xL + 2, yTop + 2, w - 4, 2, (x, y) => {
          const u = (x - 69) / ((w - 4) * 0.5);
          return pick(BELLOW, 0.18 - u * 0.12, x, y, 0.4);
        });
      }

      // Machined chrome lens mount & aperture ring barrel
      rect(59, 69, 20, 8, (x, y) => {
        const u = (x - 69) / 10;
        const cyl = Math.cos((u + 0.3) * 1.5);
        return pick(CHROME, 0.18 + cyl * 0.78, x, y, 0.45);
      });
      // Dark knurled aperture band & f-stop dots
      rect(59, 72, 20, 2, STEEL[1]);
      for (let ax = 62; ax <= 76; ax += 4) px(ax, 72, W);
    }, OUT_DARK, 2);
  }

  buildStaticBase();
  const baseBuf = main.slice();
  buildHeadStatic();
  const headBuf = main.slice();

  function drawFilter(whitePhase) {
    // Articulated swing-out red safelight filter disc
    const sw = whitePhase ? 0 : 1;
    const fx = sw ? 69 : 46;
    const fy = sw ? 79.5 : 70;
    part(() => {
      seg(59, 70, fx - (sw ? 6 : 0), fy, CHROME[2], 2);
      if (sw) {
        oval(fx, fy, 10.5, 4.0, (x, y) => {
          const u = (x - fx) / 10.5, v = (y - fy) / 4.0;
          const r = Math.hypot(u, v);
          if (r > 0.78) return pick(CHROME, 0.65 - u * 0.25 - v * 0.2, x, y, 0.3);
          return pick(RED_GLOW, 0.68 - u * 0.22 - v * 0.28, x, y, 0.45);
        });
      } else {
        oval(fx, fy, 6.2, 6.2, (x, y) => {
          const u = (x - fx) / 6.2, v = (y - fy) / 6.2;
          const r = Math.hypot(u, v);
          if (r > 0.78) return pick(CHROME, 0.65 - u * 0.25 - v * 0.2, x, y, 0.3);
          return pick(RED_GLOW, 0.75 - u * 0.25 - v * 0.28, x, y, 0.45);
        });
      }
    }, OUT_RED, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const wave = Math.sin((f / FRAMES) * Math.PI * 2);
    const whitePhase = f < 24;
    const intensity = Math.abs(wave);
    const beamStr = 0.28 + 0.72 * intensity;

    main.set(baseBuf);

    // 1. Dynamic photo paper inside easel showing latent mountain photograph!
    const pRamp = whitePhase ? PAPER_W : PAPER_R;
    const mRamp = whitePhase ? PHOTO_W : PHOTO_R;
    poly([[44, 122], [95, 122], [100, 132], [38, 132]], (x, y) => {
      const dist = Math.hypot((x - 69) * 0.6, (y - 127.5) * 1.9);
      const peak1 = y >= 127.5 - Math.max(0, 4.5 - Math.abs(x - 62) * 0.42);
      const peak2 = y >= 128.5 - Math.max(0, 3.6 - Math.abs(x - 76) * 0.36);
      if (peak1 || peak2) {
        const shade = (peak1 && x < 62) || (peak2 && x < 76) ? 0.78 : 0.30;
        return pick(mRamp, shade * (0.65 + beamStr * 0.35), x, y, 0.45);
      }
      const lit = clamp(1.0 - dist / (14 + beamStr * 12), 0.1, 1.0);
      return pick(pRamp, lit, x, y, 0.55);
    });

    // 2. Opaque Bayer-dithered conical projection beam (zero alpha!)
    const gRamp = whitePhase ? EXP_GLOW : RED_GLOW;
    const topY = 76, botY = 128;
    for (let y = topY; y <= botY; y++) {
      const t = (y - topY) / (botY - topY);
      const halfW = 6.5 + t * 26.5;
      const cx = 69;
      const xL = Math.floor(cx - halfW), xR = Math.ceil(cx + halfW);
      for (let x = xL; x <= xR; x++) {
        const edge = Math.abs(x - cx) / halfW;
        const b = bayer(x + (f & 1), y);
        const rayStreak = 0.08 * Math.sin((x - cx) * 0.42 + f * 0.25);
        const density = clamp((1.0 - edge) * 1.45 * (0.48 + beamStr * 0.52) + rayStreak, 0, 1);
        if (edge > 0.58 && b > density) continue;
        if (y >= 120 && b > 0.32 + beamStr * 0.48) continue;
        const core = clamp(1.0 - edge * 0.92 - t * 0.26 + rayStreak * 1.4, 0, 0.99);
        const c = pick(gRamp, core, x, y, 0.65);
        if (c) main[y * N + x] = c;
      }
    }

    // Floating dust specks illuminated gently inside the light beam
    for (let i = 0; i < 10; i++) {
      const dt = ((f * 0.65 + i * 5.2) % 42);
      const my = Math.round(79 + dt * 1.05);
      if (my > 120) continue;
      const t = (my - 76) / 52;
      const spread = (4 + t * 20);
      const mx = Math.round(69 + Math.sin(i * 2.1 + dt * 0.14) * spread * 0.72);
      main[my * N + mx] = whitePhase ? W : RED_GLOW[6];
    }

    // 3. Composite cached enlarger head over top of beam
    for (let y = 14; y <= 80; y++) {
      const row = y * N;
      for (let x = 28; x <= 98; x++) {
        const c = headBuf[row + x];
        if (c) main[row + x] = c;
      }
    }

    // Glowing cooling louver slits on domed lamp house + negative carrier slit
    const slitC = whitePhase
      ? pick(EXP_GLOW, 0.45 + beamStr * 0.5, 69, 30, 0.3)
      : pick(RED_GLOW, 0.45 + beamStr * 0.5, 69, 30, 0.3);
    for (const vy of [29, 33, 37]) {
      for (let x = 53; x <= 85; x++) main[vy * N + x] = slitC;
    }
    const negC = whitePhase ? EXP_GLOW[6] : RED_GLOW[5];
    for (let x = 52; x <= 86; x++) main[45 * N + x] = negC;

    // Glowing bottom lens glass element
    for (let x = 62; x <= 75; x++) {
      main[76 * N + x] = (x > 64 && x < 73) ? (whitePhase ? W : RED_GLOW[6]) : (whitePhase ? EXP_GLOW[4] : RED_GLOW[4]);
    }

    // 4. Red swing filter disc
    drawFilter(whitePhase);

    // 5. Pulsing status pilot LED on column mounting flange
    const ledC = whitePhase ? EXP_GLOW[5] : RED_GLOW[5];
    for (let dy = 0; dy < 3; dy++) for (let dx = 0; dx < 3; dx++) {
      main[(116 + dy) * N + (116 + dx)] = (dx === 1 && dy === 1) ? W : ledC;
    }
    // Crisp specular peak highlight during white exposure
    if (whitePhase && intensity > 0.65) {
      main[22 * N + 56] = W;
      main[22 * N + 57] = W;
      main[23 * N + 56] = W;
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return photo_enlarger_darkroom_hi;
},
function(){
const doppler_wave_rings_hi = (() => {
  // ドップラー波紋模型　12fps・36コマ
  const N = 164;
  const FRAMES = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  const OUT_WAVE = rgb("#132048");
  const OUT_RED = rgb("#2e0a16");
  const W = rgb("#ffffff");

  const WAVE = R(
    "#182d6a", "#1f4194", "#285cc4", "#2d7ee6", "#38a6f8",
    "#60cfff", "#9ee8ff", "#d4f8ff", "#ffffff"
  );
  const RED = R(
    "#4e0d1d", "#7a1628", "#a82032", "#d4333a", "#f25548",
    "#ff7e62", "#ffaa88", "#ffd4be", "#fff4ea"
  );
  const ARROW = R("#5e1222", "#9e2030", "#dc383c", "#ff6858", "#ffab8c", "#fff0e0");
  const TRAIL = R("#283c6e", "#4668a8", "#749ee0");

  function pxSafe(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    main[y * N + x] = c;
  }

  function drawRing(cx, cy, r, age) {
    // age 0=newborn tight around emitter, 1=widest oldest stretched ring
    if (r < 4) return;
    const steps = Math.max(64, Math.ceil(r * 7.2));
    const halfThick = age < 0.25 ? 2.4 : age < 0.6 ? 2.0 : 1.5;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      const front = ca * 0.5 + 0.5; // 1 = right compressed side, 0 = left stretched rear
      // Base luminous intensity by front compression and age
      const baseLit = 0.24 + front * 0.52 + (1 - age) * 0.28;
      // Subtle stipple fade only on very oldest outer ring tail
      const outerSkip = age > 0.86 ? (age - 0.86) / 0.14 : 0;

      for (let t = -halfThick; t <= halfThick; t += 0.9) {
        const rr = r + t;
        const sx = Math.round(cx + ca * rr);
        const sy = Math.round(cy + sa * rr);
        if (sx < 6 || sy < 6 || sx > N - 7 || sy > N - 7) continue;
        const b = bayer(sx, sy);
        if (outerSkip > 0 && b < outerSkip * 0.72) continue;
        const core = 1 - Math.abs(t) / (halfThick + 0.6);
        const lum = Math.min(0.99, Math.max(0.05, baseLit * 0.72 + core * 0.38));
        const idx = Math.floor(lum * (WAVE.length - 1) + (b - 0.5) * 0.45);
        main[sy * N + sx] = WAVE[Math.max(0, Math.min(WAVE.length - 1, idx))];
      }
    }
  }

  function outlineScene() {
    // Only stamp subtle deep outline immediately next to ring/sphere/arrow pixels
    const src = main.slice();
    for (let y = 5; y < N - 5; y++) {
      const row = y * N;
      for (let x = 5; x < N - 5; x++) {
        const i = row + x;
        if (src[i]) continue;
        const n = src[i - 1] || src[i + 1] || src[i - N] || src[i + N];
        if (!n) continue;
        // Differentiate warm outline on emitter/arrow vs sapphire outline on blue waves
        let isWarm = false;
        for (let k = 0; k < RED.length; k++) if (n === RED[k]) { isWarm = true; break; }
        if (!isWarm) for (let k = 0; k < ARROW.length; k++) if (n === ARROW[k]) { isWarm = true; break; }
        main[i] = isWarm ? OUT_RED : OUT_WAVE;
      }
    }
  }

  // Precompute emitter sphere mask helper (radius ~11px + subtle breathing pulse)
  function drawEmitter(cx, cy, sr) {
    const rCeil = Math.ceil(sr + 1);
    for (let dy = -rCeil; dy <= rCeil; dy++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        const u = dx / sr, v = dy / sr;
        const d2 = u * u + v * v;
        if (d2 > 1.0) continue;
        const sx = Math.round(cx + dx), sy = Math.round(cy + dy);
        const z = Math.sqrt(1 - d2);
        const lit = -0.45 * u - 0.55 * v + 0.68 * z;
        const rim = Math.max(0, 1 - z) * 0.25 * (v > 0.2 ? 1 : 0);
        const val = Math.min(0.99, Math.max(0, 0.14 + lit * 0.86 + rim));
        const idx = Math.floor(val * (RED.length - 1) + (bayer(sx, sy) - 0.5) * 0.45);
        main[sy * N + sx] = RED[Math.max(0, Math.min(RED.length - 1, idx))];
      }
    }
    // Crisp specular pinpoint highlight
    pxSafe(cx - sr * 0.34, cy - sr * 0.36, W);
    pxSafe(cx - sr * 0.34 + 1, cy - sr * 0.36, W);
    pxSafe(cx - sr * 0.34, cy - sr * 0.36 + 1, RED[8]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const cycle = f / FRAMES;
    const numRings = 6;
    const srcX = 112, srcY = 82;
    const driftSpeed = 40;
    const maxR = 54;
    main.fill(0);

    // 1. Subtle horizontal emission history track dots behind moving red ball
    for (let yOff = -1; yOff <= 1; yOff++) {
      for (let x = 22; x < srcX - 12; x += 4) {
        main[(srcY + yOff) * N + x] = yOff === 0 ? TRAIL[1] : (x % 8 === 0 ? TRAIL[0] : 0);
      }
    }
    for (let d = 1; d <= numRings; d++) {
      const age = ((d - 1) + (cycle * numRings) % 1) / numRings;
      const ox = Math.round(srcX - age * driftSpeed);
      if (ox >= 18 && ox < srcX - 11) {
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          if (dx * dx + dy * dy <= 4) main[(srcY + dy) * N + (ox + dx)] = (dx === 0 && dy === 0) ? WAVE[7] : TRAIL[2];
        }
      }
    }

    // 2. Concentric expanding Doppler wave rings (oldest to newest)
    for (let k = numRings - 1; k >= 0; k--) {
      const age = (k + (cycle * numRings) % 1) / numRings;
      const r = 8 + age * maxR;
      const cx = srcX - age * driftSpeed;
      drawRing(cx, srcY, r, age);
    }

    // 3. Compressed leading shock-crest glow arcs directly in front of sphere
    const pulse = Math.sin(cycle * Math.PI * 4) * 1.5;
    for (let dy = -11; dy <= 11; dy++) {
      const bend = Math.sqrt(Math.max(0, 121 - dy * dy)) * 0.25;
      const ax = Math.round(srcX + 11 + bend + pulse * 0.6);
      pxSafe(ax, srcY + dy, Math.abs(dy) < 5 ? W : WAVE[7]);
      if (Math.abs(dy) < 8) pxSafe(ax + 1, srcY + dy, WAVE[6]);
    }

    // 4. Rightward velocity vector arrow
    const arrowShift = Math.round(Math.sin(cycle * Math.PI * 2) * 2.2);
    const sx0 = 123, sx1 = 135 + arrowShift;
    for (let x = sx0; x <= sx1; x++) {
      for (let dy = -3; dy <= 3; dy++) {
        const c = dy < -1 ? ARROW[4] : dy === -1 ? ARROW[5] : dy < 2 ? ARROW[2] : ARROW[0];
        pxSafe(x, srcY + dy, c);
      }
    }
    const tipX = sx1 + 12;
    for (let dy = -9; dy <= 9; dy++) {
      const endX = tipX - Math.abs(dy) * 1.18;
      for (let x = sx1 - 1; x <= endX; x++) {
        const c = dy < -3 ? ARROW[4] : dy === 0 ? W : dy < 2 ? ARROW[3] : dy < 5 ? ARROW[2] : ARROW[1];
        pxSafe(x, srcY + dy, c);
      }
    }

    // 5. Moving 3D red emitting sphere with subtle harmonic breathing
    const sr = 10.6 + 0.8 * Math.sin(cycle * Math.PI * 4);
    drawEmitter(srcX, srcY, sr);

    // 6. Selective deep outline pass
    outlineScene();

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return doppler_wave_rings_hi;
},
function(){
const subway_ventilation_grate_hi = (() => {
  // 歩道の地下鉄換気格子　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const cavityMask = new Uint8Array(N * N); // 1 = open dark shaft slot behind wind
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function pick(ramp, v, x, y, d = 0.55) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_STONE = rgb("#1a1926");
  const OUT_IRON = rgb("#121520");
  const OUT_LEAF = rgb("#2b3248");
  const W = rgb("#ffffff");

  const STONE = R(
    "#2e3142", "#42465a", "#585e74", "#707790", "#8991ab",
    "#a4acc4", "#c2c9de", "#dce2f0"
  );
  const IRON = R(
    "#151824", "#212636", "#30374c", "#424c66", "#5a6684",
    "#7684a4", "#98a6c4", "#c2cee4"
  );
  const RUST = R("#3d221c", "#633528", "#8b4b34");
  const MOSS = R("#224228", "#346636", "#4e8e44", "#74b858");
  const SHAFT = R("#080b14", "#101624", "#1a283e", "#28415e", "#3d6284", "#5c8cb0");
  const WIND = R("#5a82a8", "#88b8de", "#bfe6fa", "#e6f8ff", "#ffffff");
  const LEAF = R("#7a849e", "#a4aec6", "#cdd4e6", "#eaedf7", "#ffffff");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else for (let dy = -Math.floor(w / 2); dy <= Math.floor(w / 2); dy++) {
        for (let dx = -Math.floor(w / 2); dx <= Math.floor(w / 2); dx++) px(x + dx, y + dy, c);
      }
    }
  }
  function part(draw, edge = OUT_STONE, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thick), y0 = Math.max(2, by0 - thick);
    const x1 = Math.min(N - 3, bx1 + thick), y1 = Math.min(N - 3, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          for (let k = 1; k <= thick; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
              main[i] = edge; break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function buildBase() {
    main.fill(0);
    cavityMask.fill(0);

    // 1. Thick perspective cobblestone sidewalk slab
    part(() => {
      poly([[36, 74], [128, 74], [148, 126], [16, 126]], (x, y) => {
        const v = (y - 74) / 52;
        const rowH = 8 + v * 4;
        const row = Math.floor((y - 74) / 10);
        const shift = (row % 2) * 12;
        const u = ((x - 82) / (0.68 + v * 0.34)) + 82 + shift;
        const localY = (y - 74) % 10;
        const localX = ((Math.floor(u) % 24) + 24) % 24;
        const mortar = localY <= 1 || localX <= 1;
        if (y <= 75) return STONE[7];
        if (mortar) return STONE[0];
        const cellTone = (hash(Math.floor(u / 24), row) - 0.5) * 0.22;
        const grit = (hash(x, y) - 0.5) * 0.12;
        const bevel = (localY === 2 || localX === 2) ? 0.18 : (localY === 9 || localX === 23) ? -0.18 : 0;
        const l = 0.56 - v * 0.14 + cellTone + grit + bevel;
        // Subtle moss flecks in cracks near front/outer edges
        if ((localY === 2 && hash(x >> 1, y >> 1) > 0.90) && (x < 40 || x > 124 || y > 116)) {
          return pick(MOSS, 0.4 + hash(x, y) * 0.5, x, y, 0.4);
        }
        return pick(STONE, l, x, y, 0.5);
      });
      // Vertical front stone curb face
      poly([[16, 126], [148, 126], [148, 144], [16, 144]], (x, y) => {
        const v = (y - 126) / 18;
        const joint = (x - 16) % 33 === 0 || (x - 16) % 33 === 1;
        if (y === 126) return STONE[6];
        if (joint) return STONE[0];
        const grit = (hash(x, y) - 0.5) * 0.12;
        return pick(STONE, 0.42 - v * 0.24 + grit, x, y, 0.5);
      });
      // Small lower curb base contact bevel
      poly([[19, 144], [145, 144], [142, 148], [22, 148]], SHAFT[1]);
      // Lush moss clusters along outer stone seam
      for (const [mx, my] of [[31, 125], [126, 124], [24, 112], [136, 108]]) {
        for (let dy = -2; dy <= 2; dy++) for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx * 0.25 + dy * dy <= 3 && hash(mx + dx, my + dy) > 0.28) {
            px(mx + dx, my + dy, pick(MOSS, 0.65 - dy * 0.15, mx + dx, my + dy, 0.4));
          }
        }
      }
    }, OUT_STONE, 2);

    // 2. Heavy recessed cast-iron subway grate frame, shaft & grating bars
    part(() => {
      // Heavy outer cast-iron flange collar with subtle rust specks
      poly([[42, 81], [122, 81], [136, 118], [28, 118]], (x, y) => {
        if (y <= 82) return IRON[7];
        if (y >= 116) return IRON[0];
        const rustPatch = hash(x >> 1, y >> 1) > 0.84;
        if (rustPatch) return pick(RUST, 0.35 + hash(x, y) * 0.5, x, y, 0.4);
        return pick(IRON, 0.38 - (y - 81) * 0.005 + (hash(x, y) - 0.5) * 0.10, x, y, 0.45);
      });

      // Mark open dark shaft cavity
      poly([[50, 86], [114, 86], [127, 113], [37, 113]], (x, y) => {
        cavityMask[y * N + x] = 1;
        return SHAFT[0];
      });

      // Heavy horizontal crossbars inside shaft
      for (const cy of [93, 100, 107]) {
        const t = (cy - 86) / 27;
        const xl = Math.round(50 - t * 13);
        const xr = Math.round(114 + t * 13);
        for (let x = xl; x <= xr; x++) {
          main[cy * N + x] = IRON[5];
          main[(cy + 1) * N + x] = IRON[2];
          main[(cy + 2) * N + x] = IRON[0];
          cavityMask[cy * N + x] = 0;
          cavityMask[(cy + 1) * N + x] = 0;
          cavityMask[(cy + 2) * N + x] = 0;
        }
      }

      // Perspective fanning vertical heavy grating bars
      for (let s = 0; s <= 9; s++) {
        const tx = 53 + s * 6.5;
        const bx = 41 + s * 9.2;
        const steps = 28;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const x = Math.round(tx + (bx - tx) * t);
          const y = Math.round(86 + t * 27);
          main[y * N + x] = IRON[1];
          main[y * N + (x + 1)] = (hash(x, y) > 0.88) ? RUST[1] : IRON[5];
          main[y * N + (x + 2)] = IRON[3];
          cavityMask[y * N + x] = 0;
          cavityMask[y * N + (x + 1)] = 0;
          cavityMask[y * N + (x + 2)] = 0;
        }
      }

      // Raised bolt rivets around iron collar frame
      const rivets = [
        [46, 83], [69, 83], [95, 83], [118, 83],
        [33, 115], [64, 115], [100, 115], [131, 115]
      ];
      for (const [rx, ry] of rivets) {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          main[(ry + dy) * N + (rx + dx)] = (dx < 0 && dy < 0) ? IRON[7] : (dx > 0 || dy > 0 ? IRON[0] : IRON[5]);
        }
      }
    }, OUT_IRON, 2);
  }

  buildBase();
  const baseBuf = main.slice();

  function drawWindStream(baseX, startY, height, phase, amp, width) {
    for (let k = 0; k < height; k++) {
      const t = k / height;
      const y = startY - k;
      if (y < 14) break;
      const prog = (t + phase) % 1;
      if (prog < 0.08 || prog > 0.82) continue;
      const fade = Math.min((prog - 0.08) / 0.16, (0.82 - prog) / 0.2);
      const sway = Math.sin(k * 0.14 - phase * Math.PI * 2) * amp * (0.45 + 0.55 * t);
      const cx = baseX + sway;
      const hw = width * (0.55 + 0.45 * fade);
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const sx = Math.round(cx + dx);
        if (sx < 10 || sx > N - 11) continue;
        const dist = Math.abs(dx) / Math.max(0.5, hw);
        const b = bayer(sx, y);
        if (dist > 0.65 && b > fade * 0.85) continue;
        if (fade < 0.35 && b > fade * 2.2) continue;
        const lum = clamp(1.0 - dist * 0.55 - (1 - fade) * 0.3, 0.1, 0.99);
        main[y * N + sx] = pick(WIND, lum, sx, y, 0.35);
      }
    }
  }

  function drawFloatingLeaf(cx, cy, tilt) {
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    for (let ly = -18; ly <= 17; ly++) {
      const v = (ly + 1) / 16.5;
      if (Math.abs(v) > 1.0) continue;
      const serrate = 1 + 0.07 * Math.sin(v * Math.PI * 8);
      const hw = Math.sin(Math.pow((v + 1) * 0.5, 0.78) * Math.PI) * 12.8 * serrate;
      for (let lx = -Math.ceil(hw); lx <= Math.ceil(hw); lx++) {
        const u = lx / Math.max(0.5, hw);
        const sx = cx + lx * ca - ly * sa;
        const sy = cy + lx * sa + ly * ca;
        // Center midrib & delicate herringbone lateral veins
        const midrib = Math.abs(lx - Math.sin(v * 2.2) * 0.8) < 0.8;
        const vein = Math.abs(Math.abs(lx) - (ly + 18) * 0.58) < 0.55 || Math.abs((ly + Math.abs(lx) * 0.65 + 24) % 5) < 0.6;
        if (midrib && ly > -13) {
          px(sx, sy, LEAF[0]);
        } else if (vein && Math.abs(u) < 0.78 && Math.abs(u) > 0.12 && Math.abs(v) < 0.82) {
          px(sx, sy, LEAF[1]);
        } else {
          const curlLit = 0.74 - u * 0.32 - v * 0.16;
          px(sx, sy, pick(LEAF, curlLit, Math.round(sx), Math.round(sy), 0.45));
        }
      }
    }
    // Delicate curved petiole stem
    for (let s = 1; s <= 7; s++) {
      const lx = -s * 0.55, ly = 15.5 + s * 1.1;
      px(cx + lx * ca - ly * sa, cy + lx * sa + ly * ca, LEAF[0]);
    }
    // Stamp leaf with soft slate-blue outline
    cur = main;
    if (bx1 >= bx0) {
      for (let y = Math.max(4, by0 - 2); y <= Math.min(N - 5, by1 + 2); y++) {
        for (let x = Math.max(4, bx0 - 2); x <= Math.min(N - 5, bx1 + 2); x++) {
          const i = y * N + x;
          if (temp[i]) { main[i] = temp[i]; continue; }
          if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = OUT_LEAF;
        }
      }
      for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const ph = (f / FRAMES) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    main.set(baseBuf);

    // 1. Pulsing cool updraft draft glow emerging from open dark subway slots
    for (let y = 87; y <= 112; y++) {
      const row = y * N;
      const v = (y - 86) / 27;
      for (let x = 38; x <= 126; x++) {
        const i = row + x;
        if (!cavityMask[i]) continue;
        const glow = Math.exp(-Math.pow((x - 82) / (26 + pulse * 10), 2) - Math.pow((v - 0.65) / 0.45, 2));
        const streak = Math.sin(x * 0.25 + f * 0.25) * 0.08;
        const lum = clamp(0.10 + glow * (0.58 + pulse * 0.24) + streak, 0, 0.99);
        main[i] = pick(SHAFT, lum, x, y, 0.5);
      }
    }

    // 2. Flowing updraft wind ribbons rising from the grate
    const p = f / FRAMES;
    drawWindStream(52, 102, 74, p, 5.2, 2.2);
    drawWindStream(68, 98, 52, (p + 0.48) % 1, 4.0, 1.8);
    drawWindStream(82, 106, 42, (p + 0.28) % 1, 4.6, 2.0);
    drawWindStream(96, 98, 56, (p + 0.14) % 1, 3.8, 1.8);
    drawWindStream(112, 101, 70, (p + 0.66) % 1, 5.2, 2.2);

    // 3. Swirling tiny dust/air flecks drifting upward on the wind
    for (let i = 0; i < 12; i++) {
      const k = (f * 1.4 + i * 6.5) % 64;
      const fx = Math.round(46 + ((i * 11) % 72) + Math.sin(k * 0.18 + i) * 4.5);
      const fy = Math.round(98 - k);
      if (fy >= 20 && fy <= 98) {
        main[fy * N + fx] = k < 32 ? W : WIND[2];
        if (k < 24) main[fy * N + (fx + 1)] = WIND[1];
      }
    }

    // 4. Single fluttering white fallen leaf buoyed gracefully above the grate
    const lcx = 82 + Math.sin(ph) * 14;
    const lcy = 44 + Math.cos(ph * 2) * 8.5;
    const tilt = -0.42 + Math.sin(ph) * 0.46;
    drawFloatingLeaf(lcx, lcy, tilt);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return subway_ventilation_grate_hi;
},
function(){
const glacier_blue_serac_hi = (() => {
  // 蒼白い氷河のセラック氷塔　12fps・48コマ
  const N = 164;
  const FRAMES = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  const sheenTag = new Uint8Array(N * N); // 1=lit facet (band1), 2=lit facet (band2), 3=shadow glint
  const lumMap = new Float32Array(N * N);
  let cur = main, curTag = 0, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n >> 16) & 255) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function R(...hs) { return hs.map(rgb); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }
  function hash(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function snoise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function pick(ramp, v, x, y, d = 0.5) {
    const i = Math.floor(clamp(v, 0, 0.9999) * ramp.length + (bayer(x, y) - 0.5) * d);
    return ramp[clamp(i, 0, ramp.length - 1)];
  }

  const OUT_ICE = rgb("#121d3a");
  const CREV = rgb("#091430");
  const W = rgb("#ffffff");

  const ICE = R(
    "#0e2048", "#17346e", "#204c96", "#2a69be", "#3988db",
    "#54acee", "#7ecdf9", "#aee4ff", "#d8f5ff", "#f4fcff", "#ffffff"
  );
  const SNOW = R("#8cb8e4", "#b4d6f4", "#d8eeff", "#f0f9ff", "#ffffff");

  const tagTemp = new Uint8Array(N * N);
  const lumTemp = new Float32Array(N * N);

  function px(x, y, c, lum = 0.5, tag = curTag) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5 || !c) return;
    const i = y * N + x;
    cur[i] = c;
    if (cur === temp) { tagTemp[i] = tag; lumTemp[i] = lum; }
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function poly(pts, fn, tag = curTag) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const res = typeof fn === "function" ? fn(x, y) : [fn, 0.5];
          if (res && res[0]) px(x, y, res[0], res[1], tag);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, tag = 0) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, 0.9, tag);
  }
  function part(draw, edge = OUT_ICE, thick = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(2, bx0 - thick), y0 = Math.max(2, by0 - thick);
    const x1 = Math.min(N - 3, bx1 + thick), y1 = Math.min(N - 3, by1 + thick);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) {
          main[i] = temp[i];
          sheenTag[i] = tagTemp[i];
          lumMap[i] = lumTemp[i];
          continue;
        }
        if (edge) {
          for (let k = 1; k <= thick; k++) {
            if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) {
              main[i] = edge;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) {
      temp.fill(0, y * N + bx0, y * N + bx1 + 1);
      tagTemp.fill(0, y * N + bx0, y * N + bx1 + 1);
    }
  }

  function spire(peak, leftPts, rightPts, midPts, bright, tagId) {
    // Left sunlit crystalline face
    poly([peak, ...leftPts, ...midPts.slice().reverse()], (x, y) => {
      const t = (y - peak[1]) / 100;
      const frac = snoise(x * 0.14, y * 0.14) * 0.16;
      const strata = Math.sin(y * 0.25 + x * 0.08) * 0.05;
      const lum = clamp((bright ? 0.90 : 0.72) - t * 0.48 + frac + strata, 0.25, 0.99);
      return [pick(ICE, lum, x, y, 0.5), lum];
    }, tagId);

    // Right shadowed translucent cobalt face
    poly([peak, ...midPts, ...rightPts.slice().reverse()], (x, y) => {
      const t = (y - peak[1]) / 100;
      const frac = snoise(x * 0.13 + 7, y * 0.13) * 0.14;
      const lum = clamp((bright ? 0.56 : 0.42) - t * 0.42 + frac, 0.04, 0.78);
      return [pick(ICE, lum, x, y, 0.5), lum];
    }, 3);

    // Razor-sharp sunlit ridge line
    let prev = peak;
    for (const m of midPts) {
      seg(prev[0], prev[1], m[0], m[1], ICE[9], 0);
      prev = m;
    }
  }

  function buildBase() {
    main.fill(0);
    sheenTag.fill(0);
    lumMap.fill(0);

    // 1. Distant jagged translucent glacier spires
    part(() => {
      spire([52, 36], [[28, 112]], [[72, 108]], [[48, 110]], false, 2);
      spire([116, 42], [[92, 112]], [[139, 108]], [[108, 109]], false, 2);
    }, OUT_ICE, 2);

    // 2. Central towering hero serac tower
    part(() => {
      spire([75, 14], [[40, 118]], [[112, 116]], [[70, 58], [76, 118]], true, 1);
      // Secondary carved internal crystal cleavage plane & crack lines
      seg(70, 58, 52, 92, ICE[8], 0);
      seg(71, 60, 54, 94, ICE[3], 0);
      seg(77, 52, 94, 80, ICE[4], 0);
      seg(79, 52, 96, 80, CREV, 0);
      // Subtle translucent air-bubble fracture specks deep inside ice
      for (let i = 0; i < 18; i++) {
        const bx = 56 + ((i * 19) % 38);
        const by = 48 + ((i * 23) % 52);
        px(bx, by, i % 2 ? ICE[8] : ICE[7], 0.85, 0);
      }
    }, OUT_ICE, 2);

    // 3. Sharp flanking shards framing central crevasse
    part(() => {
      spire([36, 62], [[20, 119]], [[58, 122]], [[38, 120]], true, 1);
      spire([109, 68], [[88, 121]], [[136, 118]], [[107, 120]], true, 2);
    }, OUT_ICE, 2);

    // 4. Foreground jagged ice tooth beside crevasse mouth
    part(() => {
      spire([60, 86], [[47, 126]], [[72, 126]], [[58, 126]], true, 1);
    }, OUT_ICE, 2);

    // 5. Isometric glacier terrain base slab with deep blue fissure crevasse
    part(() => {
      // Wind-sculpted snow crust top shelf
      poly([[19, 114], [66, 106], [142, 111], [144, 123], [86, 136], [21, 125]], (x, y) => {
        if (Math.abs(x - 79) < 5 && y >= 114) return [CREV, 0];
        const n = snoise(x * 0.12, y * 0.16);
        const lum = clamp(0.84 - (y - 108) * 0.015 + (n - 0.5) * 0.22, 0.2, 0.99);
        return [pick(SNOW, lum, x, y, 0.5), lum];
      }, 0);
      // Left sunlit stratified ice cliff face
      poly([[21, 125], [86, 136], [86, 150], [26, 138]], (x, y) => {
        const v = (y - 125) / 14;
        const strata = Math.sin(y * 0.9 + x * 0.12) * 0.14;
        const lum = clamp(0.66 - v * 0.28 + strata + (snoise(x * 0.15, y * 0.15) - 0.5) * 0.14, 0.15, 0.95);
        return [pick(ICE, lum, x, y, 0.5), lum];
      }, 1);
      // Right deep cobalt glacier shadow face
      poly([[86, 136], [144, 123], [139, 137], [86, 150]], (x, y) => {
        const v = (y - 123) / 16;
        const strata = Math.sin(y * 0.8 - x * 0.1) * 0.1;
        const lum = clamp(0.32 - v * 0.20 + strata, 0.02, 0.55);
        return [pick(ICE, lum, x, y, 0.5), lum];
      }, 3);
      // Deep vertical fissure crevasse cutting dramatically through center
      poly([[76, 118], [86, 120], [88, 148], [81, 148], [78, 133]], [CREV, 0], 0);
      seg(76, 118, 81, 134, ICE[7], 0);
    }, OUT_ICE, 2);
  }

  buildBase();
  const baseBuf = main.slice();

  function putSparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 1) return;
    for (let k = -r; k <= r; k++) {
      const c = Math.abs(k) === r ? ICE[7] : W;
      if (x + k > 4 && x + k < N - 5) main[y * N + x + k] = c;
      if (y + k > 4 && y + k < N - 5) main[(y + k) * N + x] = c;
    }
    if (r >= 3) {
      main[(y - 1) * N + (x - 1)] = W;
      main[(y - 1) * N + (x + 1)] = W;
      main[(y + 1) * N + (x - 1)] = W;
      main[(y + 1) * N + (x + 1)] = W;
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % FRAMES) + FRAMES) % FRAMES;
    const p = f / FRAMES;
    const sweep1 = 46 + p * 212;
    const sweep2 = ((p + 0.5) % 1) * 212 + 40;
    main.set(baseBuf);

    // Sweeping razor-cold diagonal light beams across crystal facets
    for (let y = 14; y <= 148; y++) {
      const row = y * N;
      for (let x = 20; x <= 144; x++) {
        const i = row + x;
        const tag = sheenTag[i];
        if (!tag) continue;
        const diag = x + y * 0.85;
        if (tag === 1) {
          const d = Math.abs(diag - sweep1);
          if (d < 4.5) main[i] = W;
          else if (d < 8.5) main[i] = ICE[9];
          else if (d < 12) main[i] = ICE[8];
        } else if (tag === 2) {
          const d = Math.abs(diag - sweep2);
          if (d < 3.8) main[i] = W;
          else if (d < 7.5) main[i] = ICE[8];
        } else if (tag === 3 && y < 98) {
          const d = Math.abs(diag - sweep1);
          if (d < 3.2 && ((x + y) & 1) === 0) main[i] = ICE[7];
        }
      }
    }

    // Crisp cold diamond sparkles winking at sharp spire peaks
    const s1 = [0, 2, 4, 5, 4, 2, 0, 0][Math.floor(((f + 2) % 48) / 6)];
    if (s1) putSparkle(75, 20, s1);
    const s2 = [0, 0, 2, 4, 2, 0, 0, 0][Math.floor(((f + 22) % 48) / 6)];
    if (s2) putSparkle(109, 73, s2);
    const s3 = [0, 2, 3, 2, 0, 0, 0, 0][Math.floor(((f + 36) % 48) / 6)];
    if (s3) putSparkle(36, 68, s3);

    // Subtle drifting icy diamond-dust motes
    for (let i = 0; i < 8; i++) {
      const k = (f + i * 6) % 48;
      const mx = Math.round(28 + ((i * 19 + Math.sin(k * 0.25 + i) * 5) % 108));
      const my = Math.round(22 + k * 1.9);
      if (my < 110 && !main[my * N + mx]) {
        main[my * N + mx] = k % 2 ? W : ICE[7];
        if (i % 3 === 0) main[my * N + (mx + 1)] = ICE[8];
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glacier_blue_serac_hi;
}
]);
