window.pixelBatch("7451-mono",[
function(){
const bird_feather_quill_mono = (() => {
  // 羽枝が整う鳥の風切り羽　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawSparkle(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(cx + k, cy, W);
        px(cx, cy + k, W);
      }
      const c = Math.max(1, Math.floor(r * 0.28));
      for (let dy = -c; dy <= c; dy++) {
        for (let dx = -c; dx <= c; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= c) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    const flex = Math.sin(ph) * 5.0;
    const sheenPos = -0.15 + (t / PERIOD) * 1.35;

    // Curved diagonal quill spine rising from bottom-left (22, 134) up-right to (132, 22)
    function spineX(u) {
      const baseBend = Math.sin(u * Math.PI) * 12.0;
      return 22 + u * 110 - baseBend * 0.52 + u * u * flex * 0.65;
    }
    function spineY(u) {
      const baseBend = Math.sin(u * Math.PI) * 12.0;
      return 134 - u * 112 - baseBend * 0.72 - u * u * flex * 0.45;
    }

    part(() => {
      const steps = 215;
      for (let i = 0; i <= steps; i++) {
        const u = 0.16 + (i / steps) * 0.84;
        const sx = spineX(u), sy = spineY(u);
        const u0 = u > 0.01 ? u - 0.01 : 0;
        const u1 = u < 0.99 ? u + 0.01 : 1;
        const dxT = spineX(u1) - spineX(u0);
        const dyT = spineY(u1) - spineY(u0);
        const invL = 1 / (Math.sqrt(dxT * dxT + dyT * dyT) || 1);
        const tx = dxT * invL, ty = dyT * invL;
        const nx = -ty, ny = tx;
        const vu = (u - 0.16) / 0.84;
        const sinV = Math.sin(vu * Math.PI);
        const leadW = Math.pow(sinV, 0.78) * 16.0 * (1 - vu * 0.25);
        const trailW = Math.pow(sinV, 0.68) * 33.5 * (0.95 - vu * 0.12);

        let notch = 1.0;
        if (Math.abs(vu - 0.24) < 0.018 || Math.abs(vu - 0.50) < 0.018 || Math.abs(vu - 0.73) < 0.015) {
          notch = 0.78;
        }
        const fluff = vu < 0.14 ? (0.80 + 0.25 * Math.sin(vu * 48)) : 1.0;
        const isGroove = (i % 5) === 0;
        const fineLine = (i % 2) === 0;

        for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
          const isTrailing = sideIdx === 1;
          const dir = isTrailing ? -1 : 1;
          const w = (isTrailing ? trailW * notch : leadW) * fluff;
          const bSteps = Math.ceil(w * 1.15);
          for (let j = 1; j <= bSteps; j++) {
            const frac = j / bSteps;
            const d = frac * w;
            const pxX = Math.round(sx + nx * dir * d + tx * (d * 0.42));
            const pxY = Math.round(sy + ny * dir * d + ty * (d * 0.42));

            const whiteBase = vu < 0.26 - frac * 0.08;
            const whiteTipBand = (isTrailing && vu > 0.62 && vu < 0.74 && frac > 0.48) || (vu > 0.88 && frac > 0.55);
            const whiteEdge = isTrailing && frac > 0.82 && vu > 0.18 && vu < 0.85;
            const isWhite = whiteBase || whiteTipBand || whiteEdge;

            const glossDist = Math.abs((vu - frac * 0.15) - sheenPos);
            const inSheen = glossDist < 0.055 && frac > 0.10 && frac < 0.94;
            const inSoftSheen = glossDist < 0.105;

            let col = W;
            if (isWhite) {
              if (inSheen) col = W;
              else if (isGroove && frac > 0.24) col = K;
              else if (frac > 0.52 && bayer(pxX, pxY) < 0.14) col = K;
            } else {
              if (inSheen) col = W;
              else if (inSoftSheen) col = bayer(pxX, pxY) < 0.22 ? K : W;
              else if (isGroove) col = W;
              else if (isTrailing) {
                const dens = frac < 0.25 ? 0.62 : frac < 0.65 ? (fineLine ? 0.88 : 0.68) : 0.86;
                col = bayer(pxX, pxY) < dens ? K : W;
              } else {
                const dens = frac < 0.45 ? 0.40 : 0.68;
                col = (fineLine && frac > 0.58) || bayer(pxX, pxY) < dens ? K : W;
              }
            }
            px(pxX, pxY, col);
          }
        }
      }

      // Smooth pearl-white curved central rachis shaft & hollow ivory quill base
      for (let i = 0; i <= 190; i++) {
        const u = i / 190;
        const sx = spineX(u), sy = spineY(u);
        const r = Math.max(1.0, 4.3 * (1 - u * 0.78));
        const r2 = r * r;
        const ri = Math.ceil(r);
        for (let dy = -ri; dy <= ri; dy++) {
          for (let dx = -ri; dx <= ri; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const gx = Math.round(sx + dx), gy = Math.round(sy + dy);
            let col = W;
            if (u < 0.16 && dx + dy > 1.2) col = bayer(gx, gy) < 0.56 ? K : W;
            else if (dx > 1.0 && dy > 1.0) col = bayer(gx, gy) < 0.34 ? K : W;
            px(gx, gy, col);
          }
        }
      }
      // Subtle angled notch at hollow calamus barrel tip
      const bx0Tip = spineX(0), by0Tip = spineY(0);
      px(bx0Tip, by0Tip, K); px(bx0Tip + 1, by0Tip, K); px(bx0Tip, by0Tip - 1, K);
    }, K, 2);

    // Traveling shimmer glints near feather tip and trailing vane
    const tipSpark = Math.sin(ph) * 0.5 + 0.5;
    if (tipSpark > 0.55) {
      drawSparkle(spineX(0.95) + 2, spineY(0.95) - 4, 3 + Math.round((tipSpark - 0.55) * 8));
    }
    const midGlint = Math.max(0, Math.sin(ph + 2.5));
    if (midGlint > 0.65) {
      drawSparkle(spineX(0.55) - 14, spineY(0.55) - 11, 3 + Math.round((midGlint - 0.65) * 8));
    }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return bird_feather_quill_mono;
},
function(){
const dental_amalgam_lamp_mono = (() => {
  // 歯の詰め物を固める青色照射器　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const r = r0 + (r1 - r0) * t;
        const d2 = ex * ex + ey * ey;
        if (d2 <= r * r) {
          const d = Math.sqrt(d2) / (r || 1);
          px(x, y, fn(t, ex / (r || 1), ey / (r || 1), d, x, y));
        }
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(cx + k, cy, W);
        px(cx, cy + k, W);
      }
      const c = Math.max(1, Math.floor(r * 0.28));
      for (let dy = -c; dy <= c; dy++) {
        for (let dx = -c; dx <= c; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= c) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // Radiant pulsing curing light cone projecting down-left from bent glass rod tip!
    const tipX = 62, tipY = 62;
    const coneLen = 40 + pulse * 6.0;
    const dirX = -0.64, dirY = 0.77;
    const perpX = -dirY, perpY = dirX;
    part(() => {
      for (let s = 0; s <= coneLen; s += 0.5) {
        const u = s / coneLen;
        const halfW = 6.5 + u * (19.5 + pulse * 3.2);
        const cx = tipX + dirX * s;
        const cy = tipY + dirY * s;
        for (let p = -Math.ceil(halfW); p <= Math.ceil(halfW); p += 0.5) {
          const v = Math.abs(p) / halfW;
          if (v > 1.0) continue;
          const x = cx + perpX * p;
          const y = cy + perpY * p;
          // Outward pulsing wave rings along the beam cone
          const wave = Math.sin(u * 12.0 - ph * 4.0) * 0.16;
          const energy = (1 - u * 0.65) * (1 - v * 0.76) + wave;
          const ray = Math.abs(Math.sin(v * Math.PI * 3)) < 0.08 && u > 0.25 && v > 0.25;
          let col = W;
          if (energy > 0.56) col = W;
          else if (ray) col = W;
          else {
            const dens = Math.max(0.0, Math.min(0.84, 0.72 - energy * 0.96));
            col = bayer(x, y) < dens ? K : W;
          }
          px(x, y, col);
        }
      }
      // Crisp gleaming white core ring at tip
      for (let a = 0; a < 36; a++) {
        const ang = (a / 35) * Math.PI * 2;
        px(tipX + Math.cos(ang) * 5.2, tipY + Math.sin(ang) * 5.2, W);
      }
    }, K, 1);

    // Floating sparkling light particles around beam
    const sp1 = Math.sin(ph * 2 + 0.3) * 0.5 + 0.5;
    const sp2 = Math.sin(ph * 2 + 2.4) * 0.5 + 0.5;
    if (sp1 > 0.2) drawSparkle(33, 79 + Math.round(sp1 * 3.5), 3 + Math.round(sp1 * 3.5));
    if (sp2 > 0.2) drawSparkle(61, 105 - Math.round(sp2 * 3.5), 3 + Math.round(sp2 * 3.5));

    // Curved transparent optical glass light-guide rod exiting top of handpiece
    part(() => {
      const steps = 68;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = (1 - u) * (1 - u) * 96 + 2 * (1 - u) * u * 75 + u * u * 62;
        const y = (1 - u) * (1 - u) * 55 + 2 * (1 - u) * u * 25 + u * u * 62;
        const r = 7.0 - u * 0.6;
        for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
          for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
            const d = Math.hypot(dx, dy) / r;
            if (d > 1.0) continue;
            // Bright white light-piping core inside etched curved glass tube!
            let col = W;
            if (dx < -1.5 && dy < -1.5) col = W;
            else if (u > 0.55 && Math.hypot(dx, dy) < r * 0.55) col = W;
            else if (dy > 2.2) col = bayer(x + dx, y + dy) < 0.68 ? K : W;
            else if (d > 0.72) col = bayer(x + dx, y + dy) < 0.34 ? K : W;
            else col = bayer(x + dx, y + dy) < (pulse > 0.45 ? 0.06 : 0.16) ? K : W;
            px(x + dx, y + dy, col);
          }
        }
      }
      // Bright lens tip disc
      cap(59, 57, 66, 64, 3.0, 3.0, () => W);
    }, K, 2);

    // Brushed metal swivel ferrule collar linking glass rod to white handle
    part(() => {
      cap(96, 55, 102, 65, 9.5, 10.4, (u, ex, ey, d, x, y) => {
        if (ex < -0.25 && ey < -0.25) return W;
        const dens = (ex + ey < 0.1) ? 0.28 : 0.72;
        return (Math.abs(Math.sin(u * 20)) > 0.90 || bayer(x, y) < dens) ? K : W;
      });
      // Glossy chrome accent trim ring
      cap(100, 62, 103, 66, 10.6, 10.6, (u, ex, ey, d, x, y) => {
        return (ex < 0 && ey < 0) ? W : (bayer(x, y) < 0.36 ? K : W);
      });
    }, K, 2);

    // Slender ergonomic white cordless dental curing handpiece body
    part(() => {
      cap(102, 66, 126, 117, 10.2, 11.8, (u, ex, ey, d, x, y) => {
        const light = -0.65 * ex - 0.55 * ey;
        // Ribbed rubberized grip band along lower flank
        if (u > 0.55 && u < 0.85 && ex > 0.15 && Math.sin(u * 40) > 0.25) {
          return bayer(x, y) < 0.78 ? K : W;
        }
        const dens = Math.max(0.0, Math.min(0.68, 0.28 - light * 0.52));
        return bayer(x, y) < dens ? K : W;
      });
      // Rear rounded charging base cap
      cap(124, 115, 128, 121, 11.0, 9.6, (u, ex, ey, d, x, y) => {
        return bayer(x, y) < (ex + ey < 0 ? 0.34 : 0.82) ? K : W;
      });
      // Molded power & mode buttons on upper grip face
      cap(107, 78, 110, 84, 3.2, 3.2, (u, ex, ey, d, x, y) => {
        return bayer(x, y) < (ex + ey < 0 ? 0.30 : 0.78) ? K : W;
      });
      cap(115, 91, 116.5, 93.5, 1.8, 1.8, () => K);
      // Status indicator dot
      cap(103, 71, 104, 72, 1.6, 1.6, () => (pulse > 0.3 ? W : K));
    }, K, 2);

    // Crisp pure-white edge specular line along upper white grip contour
    cap(101, 68, 107, 76, 0.9, 0.9, () => W);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return dental_amalgam_lamp_mono;
},
function(){
const go_stone_bowls_mono = (() => {
  // 碁石が収まる木製の丸い碁笥一対　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function drawChestnutBowl(cx, cy, rx, ry, stoneType, shimmerX) {
    part(() => {
      // Plump lathe-turned chestnut wooden Go bowl body with concentric woodgrain rings
      for (let y = Math.floor(cy - 18); y <= Math.ceil(cy + ry); y++) {
        const v = (y - cy) / ry;
        if (v < -0.55 || v > 1.0) continue;
        const belly = Math.sqrt(Math.max(0.05, 1 - Math.pow((v - 0.1) / 0.92, 2)));
        const hw = rx * belly;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const z = Math.sqrt(Math.max(0, 1 - u * u));
          const grainWave = Math.sin(v * 15 + u * u * 3.8 + Math.sin(u * 3) * 0.8);
          const light = -0.45 * u - 0.35 * v + 0.65 * z + grainWave * 0.11;
          const dens = Math.max(0.08, Math.min(0.90, 0.78 - light * 0.70));
          const grainLine = Math.abs(grainWave) > 0.90 && light < 0.68;
          px(x, y, (grainLine || bayer(x, y) < dens) ? K : W);
        }
      }
      // Glossy vertical lacquer highlight ribbon along left shoulder
      for (let y = cy - 4; y <= cy + 14; y++) {
        px(cx - rx * 0.55, y, W);
        px(cx - rx * 0.55 + 1, y, W);
        px(cx - rx * 0.55 + 2, y, W);
      }
      // Thick rounded wooden lip rim
      ell(cx, cy - 14, rx * 0.86, 14.2, (u, v, x, y) => {
        if (u + v < -0.15) return bayer(x, y) < 0.16 ? K : W;
        return bayer(x, y) < (u + v > 0.5 ? 0.72 : 0.42) ? K : W;
      });
      // Deep recessed hollow rim mouth
      ell(cx, cy - 14, rx * 0.72, 11.2, K);
    }, K, 2);

    // Packed mound of glossy Go stones overflowing snugly inside bowl opening
    part(() => {
      const stones = [
        [-16, -2], [-5, -5], [7, -5], [16, -2],
        [-11, 2], [0, 1], [11, 2],
        [-18, -7], [-7, -9], [5, -9], [14, -7],
        [0, -6], [-9, -3], [9, -3],
        [-5, 5], [5, 5]
      ];
      for (const [ox, oy] of stones) {
        const sx = cx + ox * (rx / 33.0);
        const sy = cy - 14.2 + oy * 0.92;
        if (Math.hypot((sx - cx) / (rx * 0.68), (sy - (cy - 13.5)) / 11.0) > 1.05) continue;
        ell(sx, sy, 6.9, 4.6, (u, v, x, y) => {
          const d = Math.hypot(u, v);
          if (stoneType === "black") {
            // Obsidian slate black stone with crisp bright upper-left crescent reflection
            if (d > 0.86) return W; // crisp separation rim against adjacent black stones
            if (u < -0.15 && v < -0.15 && d < 0.68 && d > 0.25) return W;
            return bayer(x, y) < (u + v > 0.3 ? 0.96 : 0.82) ? K : W;
          } else {
            // Luminous pearl-white shell Go stone with subtle fine horizontal grain sheen
            const isGlint = Math.abs(x - shimmerX) < 4.2;
            if (isGlint) return W;
            if (d > 0.86) return K;
            if (v > 0.48) return bayer(x, y) < 0.42 ? K : W;
            if ((y % 3 === 0) && u + v > 0.15) return bayer(x, y) < 0.18 ? K : W;
            return W;
          }
        });
        if (stoneType === "black") {
          px(sx - 2, sy - 2, W); px(sx - 3, sy - 1, W);
        }
      }
    }, K, 1);
  }

  function drawChestnutLid(cx, cy, rx, ry, tiltDeg) {
    const rad = (tiltDeg * Math.PI) / 180;
    const ca = Math.cos(rad), sa = Math.sin(rad);
    part(() => {
      for (let ly = -Math.ceil(ry + 7); ly <= Math.ceil(ry + 6); ly++) {
        for (let lx = -Math.ceil(rx); lx <= Math.ceil(rx); lx++) {
          const u = lx / rx;
          const v = ly / ry;
          const inDome = (u * u + v * v <= 1.0);
          const inSkirt = (Math.abs(u) <= 0.92 && ly >= 0 && ly <= 7.4 - Math.abs(u) * 1.4);
          if (!inDome && !inSkirt) continue;
          const x = cx + lx * ca - ly * sa;
          const y = cy + lx * sa + ly * ca;
          if (!inDome) {
            px(x, y, bayer(x, y) < (u < 0 ? 0.62 : 0.88) ? K : W);
            continue;
          }
          const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
          const grainWave = Math.sin(u * 9 + v * 3);
          const light = -0.45 * u - 0.55 * v + 0.65 * z + grainWave * 0.10;
          const dens = Math.max(0.06, Math.min(0.88, 0.72 - light * 0.68));
          const grainLine = Math.abs(grainWave) > 0.90 && light < 0.65;
          px(x, y, (grainLine || bayer(x, y) < dens) ? K : W);
        }
      }
      // Glossy white crescent highlight on lid crown
      for (let i = -9; i <= 0; i++) {
        const lx = -rx * 0.45 + i * 1.4;
        const ly = -ry * 0.35 + Math.abs(i) * 1.0;
        const hx = cx + lx * ca - ly * sa;
        const hy = cy + lx * sa + ly * ca;
        px(hx, hy, W); px(hx + 1, hy, W); px(hx, hy + 1, W);
      }
    }, K, 2);
  }

  function drawSparkle(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(cx + k, cy, W);
        px(cx, cy + k, W);
      }
      const c = Math.max(1, Math.floor(r * 0.28));
      for (let dy = -c; dy <= c; dy++) {
        for (let dx = -c; dx <= c; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= c) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    const lidLift = 11.5 + Math.sin(ph) * 6.4;
    const lidTilt = -8 - Math.sin(ph) * 4.5;
    const shimmerX = 73 + (t / PERIOD) * 64;

    // Tucked turned wooden lid resting behind-left of black stone bowl
    drawChestnutLid(30, 71, 21.0, 12.0, -55);

    // Left glossy chestnut Go bowl filled with obsidian black slate stones
    drawChestnutBowl(53, 85, 33.2, 31.0, "black", -99);

    // Right foreground chestnut Go bowl filled with pearl-white shell stones
    drawChestnutBowl(99, 101, 34.8, 31.6, "white", shimmerX);

    // Floating slightly lifted domed lid hovering above right bowl
    drawChestnutLid(103, 71 - lidLift, 32.0, 14.2, lidTilt);

    // Glossy shell glint sparkles dancing over gleaming white stones
    const sp1 = Math.sin(ph * 2 + 0.5) * 0.5 + 0.5;
    const sp2 = Math.sin(ph * 2 + 3.0) * 0.5 + 0.5;
    if (sp1 > 0.35) drawSparkle(94, 83, 3 + Math.round(sp1 * 5.0));
    if (sp2 > 0.45) drawSparkle(112, 90, 3 + Math.round((sp2 - 0.3) * 5.0));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return go_stone_bowls_mono;
},
function(){
const capsule_coffee_pod_machine_mono = (() => {
  // 小カプセルを落とす濃縮珈琲抽出機　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function poly(pts, fn) {
    let y0 = N, y1 = 0;
    for (const q of pts) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= sy) !== (b[1] <= sy)) {
          xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
        }
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.ceil(xs[i]); x <= Math.floor(xs[i + 1]); x++) {
          px(x, y, typeof fn === "function" ? fn(x, y) : fn);
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function drawSteam(baseX, baseY, h, ph, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const u = k / h;
        const cyc = (u - ph + 10) % 1;
        if (cyc > 0.78) continue;
        const sx = baseX + Math.sin(u * 6.0 - ph * Math.PI * 2 + seed) * 4.4;
        const sy = baseY - k;
        px(sx - 1, sy, W);
        px(sx, sy, W);
        if (k < h - 8) px(sx + 1, sy, bayer(sx + 1, sy) < 0.25 ? K : W);
      }
    }, K, 1);
  }

  function render(t) {
    const ph = t / PERIOD;
    const wave = Math.sin(ph * Math.PI * 2);
    const leverDip = wave * 2.8;

    // Translucent dark rear water reservoir tank
    part(() => {
      poly([[85, 39], [117, 39], [122, 119], [87, 119]], (x, y) => {
        if (x < 92) return bayer(x, y) < 0.34 ? K : W;
        if (y < 53) return bayer(x, y) < 0.48 ? K : W;
        return bayer(x, y) < (x > 113 ? 0.86 : 0.70) ? K : W;
      });
      // Crisp horizontal water-level reflection bar inside tank
      poly([[92, 60], [117, 60], [117, 64], [92, 64]], (x, y) => (y === 61 ? W : (bayer(x, y) < 0.25 ? K : W)));
    }, K, 2);

    // Lower matte black drip tray base platform extending left under cup
    part(() => {
      poly([[25, 117], [119, 117], [124, 131], [30, 131]], (x, y) => {
        if (y <= 119) return W;
        return bayer(x, y) < (y <= 124 ? 0.64 : 0.88) ? K : W;
      });
      // Slotted metallic drip grille beneath cup
      poly([[30, 117], [80, 117], [80, 122], [30, 122]], (x, y) => {
        return ((x % 7) < 2) ? K : (y === 117 ? W : (bayer(x, y) < 0.24 ? K : W));
      });
    }, K, 2);

    // Glossy curved C-shaped crimson-red capsule machine chassis
    part(() => {
      // Upright curved rear spine column
      poly([[71, 37], [96, 37], [103, 119], [69, 119]], (x, y) => {
        if (x < 78) return bayer(x, y) < 0.14 ? K : W;
        if (x > 96 || y > 110) return bayer(x, y) < 0.82 ? K : W;
        return (((x + y) % 3 === 0) || bayer(x, y) < 0.46) ? K : W;
      });
      // Overhanging rounded brew head projecting left above cup
      poly([[34, 37], [92, 37], [92, 67], [37, 67]], (x, y) => {
        if (y <= 41) return x < 69 ? W : (bayer(x, y) < 0.26 ? K : W);
        if (y >= 62) return bayer(x, y) < 0.84 ? K : W;
        if (x < 43) return bayer(x, y) < 0.14 ? K : W;
        const hatch = ((x + y) % 3 === 0);
        return (hatch || bayer(x, y) < (x < 64 ? 0.34 : 0.56)) ? K : W;
      });
      // Smooth rounded crimson nose curve on front left
      ell(39, 52, 10.4, 14.8, (u, v, x, y) => {
        if (u < -0.25 && v < 0.05) return W;
        if (u < 0.12 && v < 0.35) return bayer(x, y) < 0.16 ? K : W;
        return bayer(x, y) < (v > 0.5 ? 0.82 : 0.44) ? K : W;
      });
      // Crisp enamel glossy specular ribbon down front nose
      for (let y = 44; y <= 60; y++) { px(36, y, W); px(37, y, W); }
      // Power LED dot
      ell(82, 51, 2.2, 2.2, W);
      // Lower curved red base flare accent
      poly([[69, 101], [105, 101], [108, 119], [69, 119]], (x, y) => {
        const dens = x < 80 ? 0.26 : x > 98 ? 0.84 : 0.58;
        return bayer(x, y) < dens ? K : W;
      });
    }, K, 2);

    // Chrome hinged pod loading lever & tiny golden pod capsule dropping in top slot
    part(() => {
      poly([[50, 30], [76, 30], [78, 37], [48, 37]], K);
      const podY = 27 + Math.max(0, wave) * 4.5;
      poly([[55, podY], [71, podY], [73, podY + 9], [53, podY + 9]], (x, y) => {
        return bayer(x, y) < (x < 62 ? 0.16 : x < 68 ? 0.40 : 0.72) ? K : W;
      });
      // Sleek hinged chrome lever arm
      poly([[53, 23 + leverDip], [85, 25 + leverDip * 0.5], [87, 31], [50, 29 + leverDip]], (x, y) => {
        if (y < 26 + leverDip * 0.6) return W;
        return bayer(x, y) < (x < 73 ? 0.24 : 0.62) ? K : W;
      });
    }, K, 2);

    // Coffee spout nozzle under overhanging head
    part(() => {
      poly([[44, 67], [57, 67], [55, 78], [46, 78]], (x, y) => {
        return x < 50 ? W : (bayer(x, y) < 0.76 ? K : W);
      });
    }, K, 2);

    // Flowing narrow dark espresso stream pouring cleanly into white cup
    part(() => {
      for (let y = 78; y <= 94; y++) {
        const ripple = ((y + Math.floor(t * 1.8)) % 9 === 0);
        px(48, y, K);
        px(49, y, K);
        px(50, y, ripple ? W : K);
        px(51, y, ripple ? W : K);
        px(52, y, K);
      }
      ell(50 + wave * 2.5, 92, 1.8, 1.8, W);
    }, K, 1);

    // Small white ceramic espresso demitasse cup resting on drip tray
    part(() => {
      // Curved handle on right side of cup
      for (let a = -1.3; a <= 1.3; a += 0.15) {
        ell(64 + Math.cos(a) * 8.6, 105 + Math.sin(a) * 7.4, 1.8, 1.8, W);
      }
      // Rounded snowy-white porcelain cup belly
      poly([[34, 94], [67, 94], [62, 117], [39, 117]], (x, y) => {
        if (x < 42) return W;
        if (x < 53) return bayer(x, y) < 0.06 ? K : W;
        return bayer(x, y) < (y > 112 ? 0.44 : 0.20) ? K : W;
      });
      // Glossy rim oval & dark espresso crema surface inside
      ell(50.5, 94, 16.0, 5.2, (u, v, x, y) => {
        return v > 0.3 ? W : (bayer(x, y) < 0.26 ? K : W);
      });
      ell(50.5, 94, 12.8, 3.8, (u, v, x, y) => {
        if (Math.hypot(u, v) < 0.42) return bayer(x, y) < 0.24 ? K : W;
        return K;
      });
    }, K, 2);

    // Cute spare ribbed metallic coffee pod resting beside right base
    part(() => {
      poly([[108, 117], [124, 117], [126, 130], [106, 130]], (x, y) => {
        if (y <= 118) return W;
        const rib = (x % 4 === 0);
        return (rib || bayer(x, y) < (x < 115 ? 0.22 : x > 121 ? 0.78 : 0.48)) ? K : W;
      });
      poly([[105, 128], [129, 128], [129, 132], [105, 132]], (x, y) => {
        return x < 117 ? W : (bayer(x, y) < 0.56 ? K : W);
      });
    }, K, 2);

    // Warm curling steam wisps rising cleanly from cup
    drawSteam(41, 89, 30, ph, 0.2);
    drawSteam(60, 89, 32, (ph + 0.5) % 1, 1.8);
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return capsule_coffee_pod_machine_mono;
},
function(){
const calligraphy_ruling_pen_mono = (() => {
  // 線の太さをネジで調える烏口製図ペン　12fps・48コマ
  const N = 156;
  const PERIOD = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }

  function part(fn, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - t), y0 = Math.max(3, by0 - t);
    const x1 = Math.min(N - 4, bx1 + t), y1 = Math.min(N - 4, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge) {
          let hit = false;
          for (let d = 1; d <= t; d++) {
            if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) {
              hit = true;
              break;
            }
          }
          if (hit) main[i] = edge;
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function cap(x0, y0, x1, y1, r0, r1, fn) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
        const ex = x - (x0 + dx * t), ey = y - (y0 + dy * t);
        const r = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= r * r) {
          px(x, y, fn(t, ex / (r || 1), ey / (r || 1), x, y));
        }
      }
    }
  }

  function ell(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1.0) px(x, y, typeof fn === "function" ? fn(u, v, x, y) : fn);
      }
    }
  }

  function drawSparkle(cx, cy, r) {
    r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let k = -r; k <= r; k++) {
        px(cx + k, cy, W);
        px(cx, cy + k, W);
      }
      const c = Math.max(1, Math.floor(r * 0.28));
      for (let dy = -c; dy <= c; dy++) {
        for (let dx = -c; dx <= c; dx++) {
          if (Math.abs(dx) + Math.abs(dy) <= c) px(cx + dx, cy + dy, W);
        }
      }
    }, K, 1);
  }

  function render(t) {
    const ph = (t / PERIOD) * Math.PI * 2;
    const spread = 3.3 + Math.sin(ph) * 2.1;

    // Diagonal pen axis from upper-right wood tail (132, 23) down-left to ink nib (26, 129)
    const dirX = -0.7071, dirY = 0.7071;
    const nx = -dirY, ny = dirX;
    const posAt = (s, off = 0) => [132 + dirX * s + nx * off, 23 + dirY * s + ny * off];

    // 1. Slender tapered turned rosewood handle (s = 0..76)
    part(() => {
      const [h0x, h0y] = posAt(0);
      const [h1x, h1y] = posAt(76);
      cap(h0x, h0y, h1x, h1y, 5.2, 8.4, (u, ex, ey, x, y) => {
        // Turned decorative double collar grooves near ferrule
        if (Math.abs(u - 0.80) < 0.036 || Math.abs(u - 0.89) < 0.032) return K;
        const l = -0.6 * ex - 0.65 * ey + Math.sin(u * 14) * 0.06;
        const grain = Math.abs(Math.sin((ex * 2.2 - ey * 2.2) * 3.0 + u * 8.0)) > 0.90;
        const dens = Math.max(0.06, Math.min(0.88, 0.66 - l * 0.64));
        return (grain && l < 0.50) || bayer(x, y) < dens ? K : W;
      });
      const [tx, ty] = posAt(0);
      ell(tx, ty, 5.6, 5.6, (u, v, x, y) => bayer(x, y) < (u + v < 0 ? 0.16 : 0.72) ? K : W);
    }, K, 2);

    // 2. Knurled diamond-etched silver ferrule collar (s = 74..93)
    part(() => {
      const [f0x, f0y] = posAt(74);
      const [f1x, f1y] = posAt(93);
      cap(f0x, f0y, f1x, f1y, 8.8, 8.1, (u, ex, ey, x, y) => {
        const l = -0.6 * ex - 0.65 * ey;
        if (u > 0.18 && u < 0.52) {
          // Crisp diamond knurl pattern
          return (((x + y) & 3) === 0 || ((x - y) & 3) === 0) ? K : W;
        }
        const dens = Math.max(0.0, Math.min(0.68, 0.28 - l * 0.48));
        return bayer(x, y) < dens ? K : W;
      });
    }, K, 2);

    // 3. Horizontal threaded brass adjustment shaft crossing blades (s = 109)
    part(() => {
      const [t0x, t0y] = posAt(109, -13.5 - spread * 0.4);
      const [t1x, t1y] = posAt(109, 12.2 + spread * 0.4);
      cap(t0x, t0y, t1x, t1y, 3.0, 3.0, (u, ex, ey, x, y) => {
        const thread = Math.sin(u * 26 + ph * 4) > 0.0;
        return thread ? W : (bayer(x, y) < 0.72 ? K : W);
      });
    }, K, 2);

    // 4. Two graceful curved spring-steel blades with open hollow ink gap
    const drawBlade = (side) => {
      part(() => {
        for (let s = 90; s <= 141; s += 0.5) {
          const u = (s - 90) / 51;
          const bulge = Math.sin(u * Math.PI) * 4.9;
          const gap = (2.1 + u * (spread * 0.85)) * side;
          const off = side * bulge + gap;
          const [bx, by] = posAt(s, off);
          const thick = Math.max(1.3, 3.6 * (1 - u * 0.55));
          for (let dy = -Math.ceil(thick); dy <= Math.ceil(thick); dy++) {
            for (let dx = -Math.ceil(thick); dx <= Math.ceil(thick); dx++) {
              if (Math.hypot(dx, dy) > thick) continue;
              let col = W;
              if (side < 0) {
                col = (dx + dy < -0.5) ? W : (u > 0.72 ? (bayer(bx + dx, by + dy) < 0.36 ? K : W) : W);
              } else {
                const dens = dx + dy > 0.8 ? 0.78 : (u < 0.4 ? 0.28 : 0.52);
                col = bayer(bx + dx, by + dy) < dens ? K : W;
              }
              px(bx + dx, by + dy, col);
            }
          }
        }
      }, K, 2);
    };
    drawBlade(-1);
    drawBlade(1);

    // 5. Jewel-like dark glossy cobalt ink drop nestled cleanly between split nib tips!
    const [inkX, inkY] = posAt(137.5, 0);
    const inkR = 7.0 + (spread - 2.3) * 0.65;
    part(() => {
      ell(inkX, inkY, inkR, inkR * 1.05, (u, v, x, y) => {
        const d = Math.hypot(u, v);
        // Glossy snowy-white upper-left curved highlight crescent
        if (u < -0.15 && v < -0.15 && d < 0.72 && d > 0.22) return W;
        if (Math.hypot(u - 0.35, v - 0.35) < 0.16) return W;
        return bayer(x, y) < (u + v < 0.05 ? 0.78 : 0.96) ? K : W;
      });
      // Thin dark ink reservoir sliver peeking inside open blade slit
      for (let s = 116; s <= 135; s += 1.0) {
        const [rx, ry] = posAt(s, 0);
        px(rx, ry, K); px(rx + 1, ry, K); px(rx, ry + 1, K);
      }
    }, K, 1);

    // 6. Prominent knurled circular brass thumbscrew wheel head on upper-left flank
    const [knobX, knobY] = posAt(109, -15.2 - spread * 0.4);
    part(() => {
      ell(knobX, knobY, 9.8, 8.4, (u, v, x, y) => {
        const ang = Math.atan2(v, u);
        const d = Math.hypot(u, v);
        const tooth = Math.sin(ang * 12 + ph * 4) > 0.18;
        if (d > 0.66) return tooth ? W : K;
        if (d < 0.20) return K;
        return bayer(x, y) < (u + v < -0.15 ? 0.12 : 0.42) ? K : W;
      });
    }, K, 2);

    // Small retaining nut cap opposite lower-right blade flank
    const [nutX, nutY] = posAt(109, 12.6 + spread * 0.4);
    part(() => {
      ell(nutX, nutY, 3.8, 3.8, (u, v, x, y) => bayer(x, y) < (u + v < 0 ? 0.20 : 0.72) ? K : W);
    }, K, 2);

    // Crisp glints near wet ink drop & turning brass wheel
    const sp1 = Math.sin(ph * 2) * 0.5 + 0.5;
    if (sp1 > 0.35) drawSparkle(inkX - 13, inkY + 13, 3 + Math.round((sp1 - 0.2) * 3.8));
    const sp2 = Math.sin(ph * 2 + 2.8) * 0.5 + 0.5;
    if (sp2 > 0.5) drawSparkle(knobX - 12, knobY - 9, 3 + Math.round((sp2 - 0.4) * 4.2));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % PERIOD) + PERIOD) % PERIOD;
    main.fill(0);
    render(t);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calligraphy_ruling_pen_mono;
},
function(){
const valet_suit_stand_mono = (() => {
  // 紳士用バレット台　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010; // #10101a
  const W = 0xfffbffff; // #fffffb
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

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
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) {
        const v = typeof fn === "function" ? fn(i, j) : fn;
        if (v) px(i, j, v);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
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
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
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
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy); r = Math.round(r);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) {
        if (Math.abs(i) + Math.abs(j) <= c + 1) px(cx + i, cy + j, W);
      }
    }, K, 1);
  }
  function woodDensity(x, y, sh) {
    const grain = (Math.sin(x * 0.14 + Math.sin(y * 0.08) * 1.4) * 0.5 + 0.5);
    const lineHit = (Math.abs(((x * 0.7 + Math.sin(y * 0.1) * 2.5) % 6 + 6) % 6 - 3) < 0.55) ? 0.22 : 0;
    const gloss = Math.exp(-Math.pow((x + y * 0.45 - sh) / 13, 2)) * 0.58;
    return { grain, lineHit, gloss };
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const sh = 42 + 105 * (0.5 - 0.5 * Math.cos(ph));
    const sh2 = 54 + 92 * (0.5 + 0.5 * Math.sin(ph));

    // Rear pedestal plinth foot
    part(() => {
      poly([[50, 128], [106, 128], [118, 136], [38, 136]], (x, y) => {
        if (y >= 134) return K;
        const d = 0.34 + (x > 92 ? 0.25 : 0) + (y > 132 ? 0.16 : 0);
        return bayer(x, y) < d ? K : W;
      });
    }, K, 2);

    // Arched mahogany front legs & center plinth
    part(() => {
      poly([
        [71, 108], [85, 108], [90, 123], [120, 131], [122, 138],
        [102, 138], [80, 128], [76, 128], [54, 138], [34, 138],
        [36, 131], [66, 123]
      ], (x, y) => {
        const w = woodDensity(x, y, sh);
        if (y >= 136) return bayer(x, y) < 0.85 ? K : W;
        let d = (x < 78 ? 0.24 : 0.48) + w.lineHit - w.gloss * 0.65;
        if (y === 131 || (x < 68 && y === 129)) d = 0.08;
        if (Math.abs(x - 78) < 5 && y < 123) d = x < 78 ? 0.14 : 0.55;
        return bayer(x, y) < d ? K : W;
      });
      // Brass leveling feet caps
      rect(34, 136, 10, 4, (x, y) => (y === 136 || (x < 39 && y < 138)) ? W : (bayer(x, y) < 0.38 ? K : W));
      rect(112, 136, 10, 4, (x, y) => (y === 136 || (x < 117 && y < 138)) ? W : (bayer(x, y) < 0.5 ? K : W));
      rect(64, 125, 28, 4, (x, y) => y === 125 ? W : K);
    }, K, 2);

    // Central lathe-turned mahogany column
    part(() => {
      rect(71, 31, 14, 82, (x, y) => {
        const u = (x - 78) / 7;
        const w = woodDensity(x, y, sh2);
        let d = 0.34 + u * 0.32 + w.lineHit * 0.6 - w.gloss * 0.65;
        if (u < -0.58) d = 0.04;
        if (u > 0.65) d = 0.72;
        return bayer(x, y) < d ? K : W;
      });
      // Turned wood collars & brass accent rings
      for (const cy of [46, 74, 108]) {
        rect(66, cy, 24, 5, (x, y) => y <= cy + 1 ? W : (y >= cy + 4 ? K : (bayer(x, y) < 0.45 ? K : W)));
      }
      for (const ry of [53, 113]) {
        rect(69, ry, 18, 3, (x, y) => y === ry ? W : (x > 80 ? K : W));
      }
    }, K, 2);

    // Lower horizontal trouser rail with rounded brass finials
    part(() => {
      rect(39, 82, 78, 7, (x, y) => {
        if (y <= 83) return W;
        if (y >= 87) return bayer(x, y) < 0.7 ? K : W;
        return bayer(x, y) < (x < 78 ? 0.25 : 0.45) ? K : W;
      });
      for (const fx of [36, 120]) {
        oval(fx, 85.5, 5.2, 5.2, (x, y) => {
          const dx = (x - fx) / 5.2, dy = (y - 85.5) / 5.2;
          const l = -0.5 * dx - 0.6 * dy + 0.5 * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
          return l > 0.5 ? W : (bayer(x, y) < 0.62 - l * 0.55 ? K : W);
        });
      }
    }, K, 2);

    // Tailored wool trousers draped over rail (crisp cross-hatch + pressed creases!)
    part(() => {
      poly([
        [51, 80], [99, 80], [99, 115], [92, 120], [80, 120],
        [75, 110], [70, 120], [58, 120], [51, 115]
      ], (x, y) => {
        if (y <= 82) return bayer(x, y) < 0.22 ? K : W;
        if (Math.abs(x - 63) < 1.3 || Math.abs(x - 90) < 1.3) return W;
        if (x >= 73 && x <= 77) return K;
        // Classic tailored herringbone/diagonal engraving weave
        const d1 = ((x + y) % 4 === 0);
        const d2 = ((x - y + 300) % 4 === 0);
        if (y >= 113) return (d1 || d2) ? K : (bayer(x, y) < 0.55 ? K : W);
        if (x < 56 || x > 94) return (d1 || bayer(x, y) < 0.62) ? K : W;
        return x < 75 ? (d1 || bayer(x, y) < 0.24 ? K : W) : ((d1 || (d2 && y % 2 === 0)) ? K : W);
      });
      // Pressed cuff hems
      rect(53, 112, 18, 5, (x, y) => y === 112 ? W : (y === 116 ? K : (((x + y) % 3 === 0) ? K : W)));
      rect(79, 112, 18, 5, (x, y) => y === 112 ? W : (y === 116 ? K : (((x + y) % 3 === 0) ? K : W)));
      seg(51, 80, 99, 80, W, 2);
    }, K, 2);

    // Striped silk necktie tucked beside trousers on right of rail
    part(() => {
      poly([[105, 80], [111, 80], [113, 106], [108, 114], [103, 106]], (x, y) => {
        if (x <= 106 && y < 104) return W;
        return (((x + y) % 6) < 2) ? W : K;
      });
    }, K, 2);

    // Mid-level mahogany accessory tray with recessed velvet liner
    part(() => {
      poly([[50, 71], [71, 71], [71, 78]], (x, y) => bayer(x, y) < 0.62 ? K : W);
      poly([[106, 71], [85, 71], [85, 78]], (x, y) => bayer(x, y) < 0.72 ? K : W);
      poly([[43, 57], [113, 57], [108, 71], [48, 71]], (x, y) => {
        const w = woodDensity(x, y, sh);
        if (y <= 59) return W;
        if (y >= 69) return K;
        const d = (x < 78 ? 0.25 : 0.45) + w.lineHit - w.gloss * 0.55;
        return bayer(x, y) < d ? K : W;
      });
      // Recessed dark stippled velvet cushion liner
      poly([[50, 59], [106, 59], [103, 65], [53, 65]], (x, y) => {
        if (y === 59) return K;
        return ((x + y) & 1) === 0 ? K : (bayer(x, y) < 0.48 ? K : W);
      });
      // Gliding specular highlight bar along front rim
      const gx = Math.round(52 + 46 * (0.5 - 0.5 * Math.cos(ph)));
      rect(gx, 66, 9, 2, W);
    }, K, 2);

    // Pocket watch resting on tray + draped fob chain + cufflinks
    part(() => {
      const chain = [[58, 64], [54, 70], [54, 76], [61, 80], [68, 76], [68, 66]];
      for (let i = 1; i < chain.length; i++) {
        seg(chain[i - 1][0], chain[i - 1][1], chain[i][0], chain[i][1], i % 2 ? W : K, 2);
      }
      oval(64, 57, 10.5, 9.2, (x, y) => {
        const dx = (x - 64) / 10.5, dy = (y - 57) / 9.2;
        const r = dx * dx + dy * dy;
        if (r > 0.65) return (dx < -0.2 && dy < -0.1) ? W : (bayer(x, y) < 0.48 ? K : W);
        return W;
      });
      // Watch crown knob & bow ring
      rect(61, 45, 6, 4, (x, y) => x < 65 ? W : K);
      oval(64, 43, 3.8, 2.2, W);
      oval(64, 43, 2.0, 1.0, K);
      // Crisp white dial face with tick marks & hands
      oval(64, 57, 6.8, 5.8, W);
      for (let k = 0; k < 4; k++) {
        const a = k * Math.PI * 0.5;
        px(64 + Math.cos(a) * 5.2, 57 + Math.sin(a) * 4.4, K);
      }
      seg(64, 57, 64, 53, K, 1.5);
      seg(64, 57, 68, 57, K, 1.5);
      // Tiny watch glass gleam shifting with phase
      const wg = Math.floor(f / 12) % 4;
      if (wg < 2) seg(59, 53, 61, 52, K);
      // Pair of polished cufflinks on right of tray
      oval(92, 60, 3.6, 2.8, (x, y) => (x < 92 && y < 60) ? W : (bayer(x, y) < 0.45 ? K : W));
      oval(99, 62, 3.2, 2.5, (x, y) => (x < 99 && y < 62) ? W : (bayer(x, y) < 0.58 ? K : W));
    }, K, 2);

    // Sculpted glossy mahogany shoulder hanger bar at top
    part(() => {
      const wing = [
        [78, 16], [92, 18], [110, 27], [126, 39], [129, 46],
        [120, 49], [101, 39], [87, 34], [69, 34], [55, 39],
        [36, 49], [27, 46], [30, 39], [46, 27], [64, 18]
      ];
      poly(wing, (x, y) => {
        const w = woodDensity(x, y, sh);
        const topY = 17 + Math.pow(Math.abs(x - 78) / 48, 1.35) * 24;
        const rel = y - topY;
        if (rel < 3.4) return W;
        if (rel < 7.2) return w.gloss > 0.25 ? W : (bayer(x, y) < 0.16 ? K : W);
        if (rel < 11.2) return bayer(x, y) < (0.34 + w.lineHit - w.gloss * 0.42) ? K : W;
        return bayer(x, y) < 0.68 ? K : W;
      });
      // Rounded polished wood shoulder caps
      oval(32, 43.5, 6.2, 5.2, (x, y) => (y < 43 && x < 34) ? W : (bayer(x, y) < 0.55 ? K : W));
      oval(124, 43.5, 6.2, 5.2, (x, y) => (y < 43 && x < 124) ? W : (bayer(x, y) < 0.65 ? K : W));
      // Top brass finial ball & collar
      oval(78, 18.5, 5.4, 4.8, (x, y) => {
        const dx = (x - 78) / 5.4, dy = (y - 18.5) / 4.8;
        const l = -0.5 * dx - 0.6 * dy + 0.5 * Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy));
        return l > 0.42 ? W : (bayer(x, y) < 0.58 - l * 0.5 ? K : W);
      });
      rect(73, 22, 10, 4, (x, y) => y === 22 ? W : (x > 79 ? K : W));
      // Sweeping highlight band tracing the hanger arch
      const sx = Math.round(38 + 80 * (0.5 - 0.5 * Math.cos(ph)));
      const sy = Math.round(20 + Math.pow(Math.abs(sx - 78) / 48, 1.35) * 24);
      seg(Math.max(35, sx - 5), sy, Math.min(121, sx + 5), Math.round(20 + Math.pow(Math.abs(Math.min(121, sx + 5) - 78) / 48, 1.35) * 24), W, 2.5);
    }, K, 2);

    // Winking diamond glints
    const sp1 = [0, 3, 5, 7, 5, 3, 0, 0][Math.floor(((f + 4) % 48) / 6)];
    if (sp1 > 0) star(54, 47, sp1);
    const sp2 = [0, 2, 4, 5, 3, 2, 0, 0][Math.floor(((f + 26) % 48) / 6)];
    if (sp2 > 0) star(88, 17, sp2);
    // Floor grounding line
    seg(42, 139, 114, 139, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return valet_suit_stand_mono;
},
function(){
const photo_enlarger_darkroom_mono = (() => {
  // 暗室の引き伸ばし機　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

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
    const x0 = Math.round(x), y0 = Math.round(y);
    const x1 = Math.round(x + w), y1 = Math.round(y + h);
    for (let j = y0; j < y1; j++) {
      for (let i = x0; i < x1; i++) {
        const v = typeof fn === "function" ? fn(i, j) : fn;
        if (v) px(i, j, v);
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    const a = rx + 0.4, b = ry + 0.4;
    for (let y = Math.ceil(cy - b); y <= Math.floor(cy + b); y++) {
      const v = (y - cy) / b;
      const s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= Math.floor(cx + s); x++) {
        const val = typeof fn === "function" ? fn(x, y) : fn;
        if (val) px(x, y, val);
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
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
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
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
    }, K, 1);
  }

  function scene(f) {
    const wave = Math.sin((f / 48) * Math.PI * 2);
    const whitePhase = f < 24;
    const intensity = Math.abs(wave);
    const beam = 0.25 + 0.75 * intensity;

    // 1. Thick walnut baseboard with fine woodgrain engraving
    part(() => {
      poly([[34, 110], [126, 110], [136, 131], [20, 131]], (x, y) => {
        if (y <= 112) return W;
        const grain = Math.abs(((y * 1.4 + Math.sin(x * 0.08) * 1.8) % 6 + 6) % 6 - 3) < 0.7;
        if (grain) return K;
        return bayer(x, y) < (y > 124 ? 0.3 : 0.14) ? K : W;
      });
      // Front beveled skirt
      poly([[20, 131], [136, 131], [136, 140], [20, 140]], (x, y) => {
        if (y === 131) return W;
        if (y >= 138) return K;
        return ((x + y * 2) % 6 === 0) ? W : (bayer(x, y) < 0.76 ? K : W);
      });
      rect(25, 140, 12, 3, K);
      rect(119, 140, 12, 3, K);
    }, K, 2);

    // 2. Photographic easel & emerging mountain landscape print
    part(() => {
      poly([[39, 115], [94, 115], [99, 129], [32, 129]], (x, y) => bayer(x, y) < 0.8 ? K : W);
      poly([[43, 117], [90, 117], [94, 127], [37, 127]], (x, y) => {
        const peak1 = y >= 123 - Math.max(0, 5 - Math.abs(x - 59) * 0.42);
        const peak2 = y >= 125 - Math.max(0, 4 - Math.abs(x - 73) * 0.36);
        if (whitePhase) {
          if (peak1 || peak2) return bayer(x, y) < (beam > 0.45 ? 0.36 : 0.62) ? K : W;
          return W;
        }
        if (peak1 || peak2) return bayer(x, y) < 0.78 ? K : W;
        return bayer(x, y) < 0.34 ? K : W;
      });
      seg(41, 115, 92, 115, W, 1.5);
      seg(37, 127, 94, 127, W, 1.5);
    }, K, 2);

    // 3. Mounting flange & tilted steel girder column with rack-and-pinion teeth
    part(() => {
      poly([[96, 108], [124, 108], [127, 122], [99, 122]], (x, y) => {
        if (y === 108) return W;
        return bayer(x, y) < (y > 118 ? 0.82 : 0.56) ? K : W;
      });
      oval(104, 115, 2.2, 2.2, W);
      oval(120, 115, 2.2, 2.2, W);
      // Slanted steel upright column
      poly([[105, 17], [119, 17], [115, 112], [101, 112]], (x, y) => {
        const rx = x - (105 + (y - 17) * (-4 / 95));
        if (rx < 3.0) return W;
        if (rx < 5.8) return bayer(x, y) < 0.25 ? K : W;
        if (rx < 9.5) return ((x + y) % 4 === 0) ? K : (bayer(x, y) < 0.5 ? K : W);
        return bayer(x, y) < 0.84 ? K : W;
      });
      // Rack-and-pinion gear teeth along left rail edge
      for (let y = 21; y <= 106; y += 6) {
        const gx = Math.round(103 + (y - 17) * (-4 / 95));
        rect(gx, y, 4, 2, W);
        rect(gx + 1, y + 2, 3, 2, K);
      }
      // Column top cap
      rect(103, 14, 18, 5, (x, y) => y <= 15 ? W : (bayer(x, y) < 0.58 ? K : W));
    }, K, 2);

    // 4. Carriage clamp, twin cantilevered arms & focus/height crank knobs
    part(() => {
      rect(96, 37, 25, 18, (x, y) => {
        if (y <= 39) return W;
        if (x > 114) return bayer(x, y) < 0.85 ? K : W;
        return bayer(x, y) < 0.45 ? K : W;
      });
      poly([[78, 37], [101, 39], [101, 49], [78, 46]], (x, y) => y <= 39 ? W : (y >= 46 ? K : (bayer(x, y) < 0.48 ? K : W)));
      poly([[80, 50], [99, 48], [99, 55], [80, 57]], (x, y) => y <= 51 ? W : (bayer(x, y) < 0.72 ? K : W));
      // Large chrome height crank knob
      oval(126, 46, 5.8, 5.8, (x, y) => {
        const dx = (x - 126) / 5.8, dy = (y - 46) / 5.8;
        if (dx * dx + dy * dy < 0.14) return K;
        return (-dx - dy > 0.25) ? W : (bayer(x, y) < 0.5 ? K : W);
      });
      // Focus knob below head arm
      oval(92, 62, 4.8, 4.8, (x, y) => {
        const dx = (x - 92) / 4.8, dy = (y - 62) / 4.8;
        return (-dx - dy > 0.2) ? W : (bayer(x, y) < 0.55 ? K : W);
      });
      seg(82, 60, 88, 60, W, 2);
    }, K, 2);

    // 5. Light cone: pure airy rays (white exposure) vs textured engraved halftone cone (red safelight!)
    const coneTop = 71, coneBot = 120;
    for (let y = coneTop; y <= coneBot; y++) {
      const t = (y - coneTop) / (coneBot - coneTop);
      const halfW = 6.2 + t * 24.5;
      const cx = 65.5;
      const xl = Math.floor(cx - halfW), xr = Math.ceil(cx + halfW);
      for (let x = xl; x <= xr; x++) {
        const edge = Math.abs(x - cx) / halfW;
        if (edge > 0.99) continue;
        // Edge contour lines frame the light cone unmistakably on white backgrounds too
        if (edge > 0.94 && (y % 2 === 0 || whitePhase)) {
          px(x, y, K);
          continue;
        }
        if (y >= 114 && bayer(x, y) > 0.4 + beam * 0.45) continue;
        if (whitePhase) {
          // Crisp luminous exposure beam: airy white interior with fine radial shadow ticks
          const ray = Math.abs(Math.sin((x - cx) / Math.max(1, halfW) * 9));
          if (edge < 0.65 - (1 - beam) * 0.18) {
            px(x, y, ray < 0.12 && edge > 0.25 && ((y + f) % 3 === 0) ? K : W);
          } else {
            px(x, y, bayer(x, y) < (edge - 0.52) * 0.85 ? K : W);
          }
        } else {
          // Distinct moody safelight cone: crisp alternating halftone rays (darker engraved tone)
          const stripe = Math.floor(((x - cx) / Math.max(1, halfW)) * 7 + 8) & 1;
          const d = 0.26 + edge * 0.46 + (stripe ? 0.18 : -0.06);
          px(x, y, bayer(x, y) < d ? K : W);
        }
      }
    }

    // 6. Enlarger head: domed lamp house, film carrier, ribbed bellows & lens
    part(() => {
      poly([[50, 25], [81, 25], [87, 39], [44, 39]], (x, y) => {
        if (x < 54) return W;
        if (x < 68) return bayer(x, y) < 0.34 ? K : W;
        return bayer(x, y) < 0.72 ? K : W;
      });
      oval(65.5, 25, 15.2, 9.0, (x, y) => {
        if (y < 20 && x < 67) return W;
        const u = (x - 65.5) / 15.2;
        return bayer(x, y) < (0.28 + u * 0.46) ? K : W;
      });
      // Glowing louver vent slits
      for (const vy of [27, 32, 36]) {
        rect(50, vy, 31, 2, (x, y) => {
          if (whitePhase) return y === vy ? W : (beam > 0.5 ? W : (bayer(x, y) < 0.3 ? K : W));
          return ((x + vy) & 2) ? K : W;
        });
      }
      seg(48, 30, 48, 37, W, 2);

      // Negative carrier stage + peeking film strip with sprocket holes
      rect(41, 41, 49, 7, (x, y) => y === 41 ? W : (y >= 46 ? K : (bayer(x, y) < 0.52 ? K : W)));
      rect(31, 43, 10, 5, (x, y) => {
        if (y === 43 && (x === 33 || x === 37)) return W;
        return K;
      });
      rect(50, 44, 31, 2, whitePhase ? W : ((x, y) => (x & 1) ? K : W));

      // Accordion ribbed rubber bellows
      for (let i = 0; i < 4; i++) {
        const y = 48 + i * 5;
        const inset = i === 0 || i === 3 ? 0 : 2.5;
        rect(50 + inset, y, 31 - inset * 2, 2.5, (x) => x < 58 ? W : (bayer(x, y) < 0.4 ? K : W));
        rect(52 + inset, y + 2.5, 27 - inset * 2, 2.5, (x, yy) => bayer(x, yy) < 0.85 ? K : W);
      }

      // Chrome enlarger lens barrel & glowing bottom element
      rect(57, 67, 17, 7, (x, y) => {
        const u = (x - 57) / 17;
        if (u < 0.25) return W;
        if (u < 0.55) return bayer(x, y) < 0.2 ? K : W;
        return bayer(x, y) < 0.72 ? K : W;
      });
      rect(59, 72, 13, 2, whitePhase ? W : ((x) => (x & 1) ? W : K));
    }, K, 2);

    // 7. Swing-out safelight filter disc (swings right under lens on f >= 24!)
    part(() => {
      const sw = whitePhase ? 0 : 1;
      const fx = sw ? 65.5 : 44;
      const fy = sw ? 75.5 : 67;
      seg(57, 67, fx - (sw ? 4 : 0), fy, W, 2);
      oval(fx, fy, sw ? 9.5 : 6.0, sw ? 3.8 : 6.0, (x, y) => {
        if (sw) return ((x + y) % 3 === 0) ? W : K;
        return (x < fx && y <= fy) ? W : (bayer(x, y) < 0.55 ? K : W);
      });
    }, K, 2);

    if (whitePhase && intensity > 0.6) {
      star(49, 25, 4);
      star(65, 76, 3);
    }
    // Pilot indicator dot on column base
    oval(111, 113, 2.2, 2.2, whitePhase ? W : K);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return photo_enlarger_darkroom_mono;
},
function(){
const doppler_wave_rings_mono = (() => {
  // ドップラー波紋模型　12fps・36コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    main[y * N + x] = c;
  }
  function dot(x, y, r, c) {
    const a = r + 0.35;
    for (let j = Math.floor(y - a); j <= Math.ceil(y + a); j++) {
      for (let i = Math.floor(x - a); i <= Math.ceil(x + a); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= a * a) px(i, j, c);
      }
    }
  }

  function drawRing(cx, cy, r, age) {
    if (r < 5) return;
    const steps = Math.max(80, Math.ceil(r * 9.5));
    const fade = age > 0.85;
    // Draw bold crisp 1-bit wave crest: dark ink edge + bright white ridge highlight on front!
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (fade && (i % 3 === 1)) continue;
      const front = ca * 0.5 + 0.5;
      const x = cx + ca * r;
      const y = cy + sa * r;
      // Compressed right-side wave crests draw thicker high-contrast white+black bands!
      const radW = front > 0.55 ? 2.1 : (age < 0.4 ? 1.6 : 1.25);
      dot(x, y, radW, W);
    }
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      if (fade && (i % 3 === 1)) continue;
      const front = ca * 0.5 + 0.5;
      const x = cx + ca * r;
      const y = cy + sa * r;
      // Inner and outer delicate engraving rim lines
      if (front > 0.42 || (i & 1) === 0 || age < 0.68) {
        dot(x, y, front > 0.68 ? 0.95 : 0.72, K);
      }
      // Subtle rear-half stipple accent giving copperplate wave depth
      if (front < 0.3 && age > 0.25 && (i % 4 === 0)) {
        px(x + ca * 2.5, y + sa * 2.5, K);
      }
    }
  }

  function outlineAll() {
    const src = main.slice();
    for (let y = 5; y < N - 5; y++) {
      for (let x = 5; x < N - 5; x++) {
        const i = y * N + x;
        if (src[i]) continue;
        if (src[i - 1] || src[i + 1] || src[i - N] || src[i + N]) {
          main[i] = K;
        }
      }
    }
  }

  function scene(f) {
    // 36-frame smooth continuous Doppler wave emission loop
    const numRings = 5;
    const cycle = (f % 36) / 36;
    const srcX = 104, srcY = 78;
    const drift = 42;
    const maxR = 50;

    // Expanding eccentric wave rings from oldest to newest (left spans ~12..60, right bunches ~112..120!)
    for (let k = numRings - 1; k >= 0; k--) {
      const age = ((k + (cycle * numRings) % 1) / numRings);
      const r = 7.5 + age * maxR;
      const cx = srcX - age * drift;
      drawRing(cx, srcY, r, age);
    }

    // Center axis dashed emission trace behind moving source
    for (let d = 1; d <= 6; d++) {
      const age = ((d - 1) + (cycle * numRings) % 1) / numRings;
      const tx = Math.round(srcX - age * drift);
      if (tx >= 20 && tx < srcX - 13) {
        dot(tx, srcY, 1.5, d % 2 ? W : K);
      }
    }

    // Horizontal motion velocity arrow pointing right
    const bob = Math.sin((f / 36) * Math.PI * 2) > 0 ? 2 : 0;
    const ax = 123 + bob;
    for (let x = 113; x <= ax + 5; x++) {
      px(x, srcY - 2, K);
      px(x, srcY - 1, W);
      px(x, srcY, W);
      px(x, srcY + 1, K);
      px(x, srcY + 2, K);
    }
    for (let dy = -8; dy <= 8; dy++) {
      const tipX = ax + 14 - Math.abs(dy) * 1.15;
      for (let x = ax + 5; x <= tipX; x++) {
        px(x, srcY + dy, dy < 0 ? W : (dy === 0 ? W : (bayer(x, srcY + dy) < 0.35 ? K : W)));
      }
    }

    // Tight pulsing compression arcs ahead of moving source
    const pulse = (f % 18) < 9 ? 2 : 0;
    const fx = 116 + pulse;
    for (let dy = -11; dy <= 11; dy++) {
      if (Math.abs(dy) === 11 && !pulse) continue;
      const ox = Math.abs(dy) > 6 ? 0 : 2;
      px(fx + ox, srcY + dy, W);
      px(fx + ox + 1, srcY + dy, W);
    }

    // Moving emitter sphere (classic 3D Bayer halftone shading + crisp white highlight crescent)
    const sr = 10.6 + 0.8 * Math.sin((f / 18) * Math.PI * 2);
    for (let y = Math.floor(srcY - sr - 1); y <= Math.ceil(srcY + sr + 1); y++) {
      for (let x = Math.floor(srcX - sr - 1); x <= Math.ceil(srcX + sr + 1); x++) {
        const dx = (x - srcX) / sr, dy = (y - srcY) / sr;
        const d2 = dx * dx + dy * dy;
        if (d2 > 1.0) continue;
        const nz = Math.sqrt(1 - d2);
        const lit = -0.45 * dx - 0.55 * dy + 0.7 * nz;
        if (lit > 0.76) px(x, y, W);
        else if (lit > 0.42) px(x, y, bayer(x, y) < 0.14 ? K : W);
        else if (lit > 0.05) px(x, y, bayer(x, y) < 0.52 ? K : W);
        else px(x, y, bayer(x, y) < 0.84 ? K : W);
      }
    }

    outlineAll();
    // Sharp inner specular ring dot on emitter sphere
    dot(srcX - 4, srcY - 4, 2.0, W);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 36) + 36) % 36;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return doppler_wave_rings_mono;
},
function(){
const subway_ventilation_grate_mono = (() => {
  // 歩道の地下鉄換気格子と舞う葉　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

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
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const r = Math.floor(w * 0.5);
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
          if (dx * dx + dy * dy <= (w * 0.55) * (w * 0.55)) px(x + dx, y + dy, c);
        }
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function windRibbon(baseX, startY, height, phase, amp) {
    const pts = [];
    for (let k = 0; k < height; k += 1) {
      const t = k / height;
      const y = startY - k;
      if (y < 14) break;
      const progress = (t + phase) % 1;
      if (progress < 0.14 || progress > 0.78) continue;
      const sway = Math.sin(k * 0.12 - phase * Math.PI * 2) * amp * (0.35 + 0.65 * t);
      pts.push([Math.round(baseX + sway), y, progress > 0.25 && progress < 0.64]);
    }
    // Crisp black halo so white wind ribbons stay vibrant on white backgrounds too
    for (const [x, y, wide] of pts) {
      for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= (wide ? 3 : 2); dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx >= 6 && ny >= 8 && nx <= N - 7 && ny <= N - 7 && !main[ny * N + nx]) main[ny * N + nx] = K;
      }
    }
    for (const [x, y, wide] of pts) {
      px(x, y, W);
      if (wide) { px(x + 1, y, W); px(x - 1, y, W); }
    }
  }

  function scene(f) {
    const ph = (f / 48) * Math.PI * 2;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);

    // 1. Thick perspective cobblestone sidewalk slab
    part(() => {
      poly([[34, 71], [122, 71], [140, 120], [16, 120]], (x, y) => {
        const v = (y - 71) / 49;
        const row = Math.floor(v * 5);
        const shift = (row % 2) * 11;
        const u = ((x - 78) / (0.66 + v * 0.34)) + 78 + shift;
        const mortarH = ((y - 71) % 10 === 0);
        const mortarV = (Math.floor(u) % 23 === 0);
        if (y <= 73) return W;
        if (mortarH || mortarV) return K;
        const tileTint = ((Math.floor(u / 23) + row * 3) % 3 === 0) ? 0.22 : 0.1;
        return bayer(x, y) < tileTint ? K : W;
      });
      // Vertical stone curb bevel
      poly([[16, 120], [140, 120], [140, 136], [16, 136]], (x, y) => {
        if (y <= 122) return W;
        if (y >= 134) return K;
        if (x % 32 === 0) return K;
        return ((x + y) % 4 === 0) ? K : (bayer(x, y) < 0.42 ? K : W);
      });
      // Base shadow slab
      poly([[19, 136], [137, 136], [134, 141], [22, 141]], (x, y) => bayer(x, y) < 0.85 ? K : W);
      // Tiny moss tuft hints along curb seam
      for (const mx of [32, 118]) {
        px(mx, 119, K); px(mx + 1, 118, K); px(mx + 2, 119, K);
      }
    }, K, 2);

    // 2. Heavy cast-iron subway ventilation grate
    part(() => {
      poly([[41, 78], [115, 78], [129, 113], [27, 113]], (x, y) => {
        if (y <= 80) return W;
        if (y >= 111) return K;
        return bayer(x, y) < 0.68 ? K : W;
      });
      // Deep dark underground shaft cavity with subtle pulsing updraft shimmer
      poly([[48, 83], [108, 83], [119, 108], [37, 108]], (x, y) => {
        if (y <= 86) return K;
        const glowBand = y >= 94 && y <= 104 && Math.abs(x - 78) < (pulse > 0.45 ? 26 : 16);
        if (glowBand) return ((x + Math.floor(f * 0.5)) % 4 === 0) ? W : K;
        return bayer(x, y) < 0.9 ? K : W;
      });
      // Horizontal heavy cast-iron crossbars
      for (let i = 0; i < 3; i++) {
        const y = 89 + i * 7;
        const t = (y - 83) / 25;
        const xl = Math.round(48 - t * 11);
        const xr = Math.round(108 + t * 11);
        seg(xl, y, xr, y, W, 1.8);
        seg(xl, y + 2, xr, y + 2, K, 1.8);
      }
      // Perspective-fanning steel grate ribs
      for (let s = 0; s <= 7; s++) {
        const tx = Math.round(50 + s * 8.0);
        const bx = Math.round(39 + s * 11.1);
        seg(tx, 83, bx, 108, K, 2.2);
        seg(tx + 2, 83, bx + 2, 108, W, 1.2);
      }
      // Heavy corner & center bolt rivets
      const rivets = [[44, 81], [78, 81], [112, 81], [32, 110], [78, 110], [124, 110]];
      for (const [rx, ry] of rivets) {
        px(rx, ry, W); px(rx + 1, ry, W);
        px(rx, ry + 1, K); px(rx + 1, ry + 1, K);
      }
    }, K, 2);

    // 3. Ascending updraft wind ribbons around the fluttering leaf
    const p1 = f / 48;
    windRibbon(50, 96, 70, p1, 4.6);
    windRibbon(78, 98, 42, (p1 + 0.33) % 1, 4.5);
    windRibbon(104, 94, 66, (p1 + 0.66) % 1, 4.6);
    windRibbon(64, 90, 40, (p1 + 0.5) % 1, 3.6);
    windRibbon(92, 90, 42, (p1 + 0.17) % 1, 3.6);

    // Tiny rising air-puff particles
    for (let i = 0; i < 6; i++) {
      const k = ((f * 1.9 + i * 18) % 64);
      const px0 = 46 + ((i * 21) % 64) + Math.round(Math.sin(k * 0.18 + i) * 3.5);
      const py0 = Math.round(92 - k);
      if (py0 >= 18 && py0 <= 90) {
        px(px0, py0, W);
        px(px0 + 1, py0, K);
      }
    }

    // 4. Single crisp white fallen leaf fluttering gracefully upward!
    const lcx = 78 + Math.sin(ph) * 14;
    const lcy = 40 + Math.cos(ph * 2) * 9;
    const tilt = -0.45 + Math.sin(ph) * 0.45;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);

    part(() => {
      for (let ly = -16; ly <= 16; ly++) {
        for (let lx = -14; lx <= 14; lx++) {
          const v = ly / 15;
          if (Math.abs(v) > 1.0) continue;
          const halfW = Math.sin(Math.pow((v + 1) * 0.5, 0.78) * Math.PI) * 12;
          if (Math.abs(lx) <= halfW) {
            const rx = lcx + lx * ca - ly * sa;
            const ry = lcy + lx * sa + ly * ca;
            let col = W;
            // Crisp central midrib & delicate leaf veins
            if (Math.abs(lx) < 0.9 && ly > -12) col = K;
            else if ((ly === -5 || ly === 1 || ly === 7) && Math.abs(lx) < halfW * 0.7 && Math.abs(lx) > 1.5) col = K;
            else if (lx > 0.62 * halfW || ly > 9) col = bayer(Math.round(rx), Math.round(ry)) < 0.2 ? K : W;
            px(rx, ry, col);
          }
        }
      }
      // Graceful curved stem
      for (let s = 1; s <= 7; s++) {
        const lx = -s * 0.45, ly = 15 + s * 1.4;
        px(lcx + lx * ca - ly * sa, lcy + lx * sa + ly * ca, K);
      }
    }, K, 2);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return subway_ventilation_grate_mono;
},
function(){
const glacier_blue_serac_mono = (() => {
  // 氷河のセラック氷塔　12fps・48コマ
  const N = 156;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16; }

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
          const val = typeof fn === "function" ? fn(x, y) : fn;
          if (val) px(x, y, val);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else {
        const r = Math.floor(w * 0.5);
        for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) px(x + dx, y + dy, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const x0 = Math.max(4, bx0 - t), y0 = Math.max(4, by0 - t);
    const x1 = Math.min(N - 5, bx1 + t), y1 = Math.min(N - 5, by1 + t);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!edge) continue;
        let hit = false;
        for (let d = 1; d <= t && !hit; d++) {
          if (temp[i - d] || temp[i + d] || temp[i - d * N] || temp[i + d * N]) hit = true;
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const c = Math.max(1, Math.floor(r / 3));
      for (let j = -c; j <= c; j++) for (let i = -c; i <= c; i++) {
        if (Math.abs(i) + Math.abs(j) <= c + 1) px(cx + i, cy + j, W);
      }
    }, K, 1);
  }

  function spire(peakX, peakY, leftPts, rightPts, midPts, sheenBand, bright) {
    // Left sunlit crystal facet: icy white with delicate copperplate lines & diagonal sheen band
    poly([[peakX, peakY], ...leftPts, ...midPts.slice().reverse()], (x, y) => {
      const band = Math.abs((x + y * 0.9) - sheenBand);
      if (band < 4.5) return W;
      if (band < 6.8) return ((x + y) & 1) ? K : W;
      const t = (y - peakY) / 96;
      const d = (bright ? 0.04 : 0.14) + t * 0.18;
      if (Math.abs((x - peakX * 0.3) % 10) < 0.8 && t > 0.3 && bayer(x, y) < 0.5) return K;
      return bayer(x, y) < d ? K : W;
    });
    // Right shadowed glacier facet: crisp Bayer halftone + fine diagonal ice hatching
    poly([[peakX, peakY], ...midPts, ...rightPts.slice().reverse()], (x, y) => {
      const band = Math.abs((x + y * 0.9) - sheenBand);
      if (band < 3.4 && y < 90) return W;
      const t = (y - peakY) / 96;
      const d = (bright ? 0.36 : 0.44) + t * 0.3;
      const hatchLine = ((x + y * 2) % 6 === 0);
      return (hatchLine && t > 0.35) || bayer(x, y) < d ? K : W;
    });
    // Razor-sharp sunlit ridge separating facets
    let prev = [peakX, peakY];
    for (const m of midPts) {
      seg(prev[0], prev[1], m[0], m[1], W, 2.2);
      seg(prev[0] + 2, prev[1], m[0] + 2, m[1], K, 1);
      prev = m;
    }
  }

  function scene(f) {
    const ph = f / 48;
    const sheen1 = 50 + ph * 195;
    const sheen2 = ((ph + 0.5) % 1) * 195 + 42;

    // 1. Rear jagged glacier spires
    part(() => {
      spire(50, 36, [[27, 105]], [[69, 101]], [[46, 103]], sheen2, false);
      spire(110, 41, [[87, 105]], [[131, 103]], [[103, 103]], sheen2 + 28, false);
    }, K, 2);

    // 2. Central towering hero serac ice tower
    part(() => {
      spire(71, 14, [[39, 112]], [[105, 110]], [[66, 57], [71, 112]], sheen1, true);
      // Internal fracture facets & crystalline crack
      seg(66, 57, 48, 89, W, 2);
      seg(68, 60, 50, 92, K, 1);
      seg(73, 50, 89, 78, K, 2);
      seg(71, 50, 87, 78, W, 1);
    }, K, 2);

    // 3. Sharp flanking ice shards
    part(() => {
      spire(34, 60, [[20, 112]], [[55, 117]], [[37, 115]], sheen1 - 18, true);
      spire(103, 66, [[85, 115]], [[129, 112]], [[101, 115]], sheen2, true);
    }, K, 2);

    // 4. Foreground jagged ice tooth beside crevasse
    part(() => {
      spire(57, 82, [[46, 119]], [[69, 119]], [[55, 119]], sheen1 + 10, true);
    }, K, 2);

    // 5. Isometric glacier terrain base slab with deep vertical crevasse
    part(() => {
      // Snow-crusted top glacier shelf
      poly([[18, 108], [64, 101], [133, 106], [136, 117], [83, 129], [21, 120]], (x, y) => {
        if (Math.abs(x - 76) < 5 && y >= 108) return K;
        if (y <= 111) return W;
        return bayer(x, y) < 0.08 ? K : W;
      });
      // Left sunlit stratified ice cliff face
      poly([[21, 120], [83, 129], [83, 142], [25, 131]], (x, y) => {
        const band = Math.abs((x + y * 0.8) - sheen1);
        if (band < 4) return W;
        if (y <= 122) return W;
        return ((x - y) % 9 === 0) ? K : (bayer(x, y) < 0.24 ? K : W);
      });
      // Right deep stratified glacier shadow cliff
      poly([[83, 129], [136, 117], [131, 131], [83, 142]], (x, y) => {
        if (y <= 130) return W;
        return ((x + y * 2) % 7 === 0) || bayer(x, y) < 0.62 ? K : W;
      });
      // Deep central vertical fissure cut down slab
      poly([[73, 112], [83, 115], [85, 140], [78, 140], [75, 126]], K);
      seg(73, 112, 77, 126, W, 1.5);
    }, K, 2);

    // Cold diamond sparkles winking near spire tips
    const sp1 = [0, 3, 6, 9, 6, 3, 0, 0][Math.floor(((f + 2) % 48) / 6)];
    if (sp1 > 0) star(71, 20, sp1);
    const sp2 = [0, 0, 3, 6, 3, 0, 0, 0][Math.floor(((f + 22) % 48) / 6)];
    if (sp2 > 0) star(103, 71, sp2);
    const sp3 = [0, 3, 6, 3, 0, 0, 0, 0][Math.floor(((f + 36) % 48) / 6)];
    if (sp3 > 0) star(34, 66, sp3);

    // Drifting icy diamond-dust motes
    for (let i = 0; i < 5; i++) {
      const k = (f + i * 10) % 48;
      const mx = Math.round(28 + ((i * 27 + Math.sin(k * 0.2) * 7) % 102));
      const my = Math.round(26 + k * 1.65);
      if (my < 103 && !main[my * N + mx]) {
        px(mx, my, W);
        px(mx + 1, my, K);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glacier_blue_serac_mono;
}
]);
