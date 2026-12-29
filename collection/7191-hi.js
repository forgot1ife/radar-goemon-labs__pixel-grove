window.pixelBatch("7191-hi",[
function(){
const red_laterite_cracked_bed_hi = (() => {
  // 赤土のひび割れ乾季タイル 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  let cur = baseBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.3) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const TR = ramp("#4f170f", "#732316", "#99341d", "#bd4a26", "#d96432", "#eb8246", "#f7a365", "#ffc48a", "#ffe0b8");
  const DR = ramp("#240b0a", "#38120e", "#521c14", "#70281b", "#8f3822");
  const SR = ramp("#103b17", "#1d6321", "#2e8f2c", "#4db538", "#7bd94e", "#b3f274", "#e6ffbe");
  const YL = ramp("#e8b642", "#ffe680", "#ffffff");
  const OUT_T = rgb("#2b0e0c"), OUT_G = rgb("#133317"), OUT_Y = rgb("#9c6d16");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ellipse(x, y, w * 0.5, w * 0.5, () => c);
    }
  }
  function commitTo(target, draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) target[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Organic Voronoi polygon mud plates across the top face
  const SEEDS = [
    [54, 56], [84, 48], [116, 58],
    [38, 72], [69, 72], [100, 74], [130, 74],
    [56, 92], [86, 94], [112, 88], [80, 62]
  ];
  function cellAt(x, y) {
    let d1 = 999, d2 = 999, idx = 0;
    // Slight organic edge warp
    const wx = x + Math.sin(y * 0.14) * 2.2;
    const wy = y + Math.cos(x * 0.13) * 1.6;
    for (let i = 0; i < SEEDS.length; i++) {
      const dx = wx - SEEDS[i][0];
      const dy = (wy - SEEDS[i][1]) * 1.5;
      const d = Math.hypot(dx, dy);
      if (d < d1) { d2 = d1; d1 = d; idx = i; }
      else if (d < d2) d2 = d;
    }
    return { gap: d2 - d1, idx, d1 };
  }

  // Precompute static cracked laterite slab into baseBuf
  const topPoly = [[82, 34], [146, 71], [82, 108], [18, 71]];
  const leftPoly = [[18, 71], [82, 108], [82, 141], [18, 104]];
  const rightPoly = [[82, 108], [146, 71], [146, 104], [82, 141]];
  const topMask = new Uint8Array(N * N);

  commitTo(baseBuf, () => {
    // Sunlit left geological cross-section strata
    poly(leftPoly, (x, y) => {
      const yRel = y - (71 + (x - 18) * 37 / 64);
      const strata = Math.sin(yRel * 0.42 + Math.sin(x * 0.16) * 0.85);
      const grit = (noise(x * 2, y * 2) - 0.5) * 0.16;
      const rock = noise(Math.floor(x / 3), Math.floor(y / 3)) > 0.88 ? 0.22 : 0;
      if (yRel < 4.5) return pick(TR, 0.56 + grit, x, y, 0.26);
      if (yRel > 26.5) return pick(DR, 0.22 + grit, x, y, 0.24);
      if (strata > 0.28) return pick(TR, 0.36 + grit + rock, x, y, 0.28);
      return pick(DR, 0.65 + grit + rock * 0.5, x, y, 0.26);
    });
    // Shaded right cross-section strata
    poly(rightPoly, (x, y) => {
      const yRel = y - (108 - (x - 82) * 37 / 64);
      const strata = Math.sin(yRel * 0.42 + Math.cos(x * 0.14) * 0.85);
      const grit = (noise(x * 2, y * 2) - 0.5) * 0.14;
      if (yRel < 4.0) return pick(TR, 0.28 + grit, x, y, 0.24);
      if (yRel > 26.0) return DR[0];
      return pick(DR, (strata > 0.25 ? 0.46 : 0.20) + grit, x, y, 0.24);
    });
    // Deep vertical erosion fissures along side walls
    line(42, 85, 39, 114, DR[0], 2.2);
    line(63, 98, 66, 128, DR[0], 2.0);
    line(106, 94, 104, 125, DR[0], 2.2);
    line(126, 82, 127, 110, DR[0], 2.0);
    // Embedded ochre quartz pebbles in strata
    for (const [px0, py0, r0, col] of [[31, 93, 2.5, TR[6]], [52, 112, 3.0, TR[5]], [73, 122, 2.2, TR[4]], [96, 116, 2.6, TR[3]], [118, 101, 2.4, TR[2]]]) {
      ellipse(px0, py0, r0, r0 * 0.72, (x, y, u, v) => v > 0.35 ? DR[0] : col);
    }

    // Sun-baked cracked laterite surface plates
    poly(topPoly, (x, y) => {
      topMask[y * N + x] = 1;
      const c = cellAt(x, y);
      const grit = (noise(x, y) - 0.5) * 0.16 + (noise(x >> 1, y >> 1) - 0.5) * 0.08;
      // Deep stepped desiccation cracks
      if (c.gap < 3.0) {
        if (c.gap < 1.3) return DR[0];
        if (c.gap < 2.2) return DR[1];
        return DR[2];
      }
      // Upturned curled plate lip bevel catching sun from top-left
      if (c.gap < 6.4) {
        const sx = SEEDS[c.idx][0], sy = SEEDS[c.idx][1];
        const bevel = (x < sx || y < sy) ? 0.24 : -0.22;
        return pick(TR, 0.56 + bevel + grit, x, y, 0.26);
      }
      const plateVar = ((c.idx % 5) - 2) * 0.055;
      const slope = 0.60 - (x - 82) * 0.003 - (y - 71) * 0.0045;
      // Shallow dish depression inside dried mud curls
      const dish = -Math.max(0, 1 - c.d1 / 12) * 0.09;
      return pick(TR, slope + plateVar + dish + grit, x, y, 0.32);
    });
    // Crisp sunlit lip along foreground diamond ridges
    line(19, 71, 82, 107, TR[7], 1.6);
    line(82, 107, 145, 71, TR[4], 1.4);
    // Tiny scattered dry sand clods and sunlit stones
    for (const [qx, qy] of [[49, 60], [67, 88], [94, 96], [122, 74], [76, 52], [112, 66]]) {
      ellipse(qx, qy, 2.0, 1.4, (x, y, u, v) => v < 0 ? TR[8] : TR[1]);
    }
  }, OUT_T);

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    commitTo(buf, () => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) < r * 0.45 ? YL[2] : YL[1]);
        px(x, y + i, Math.abs(i) < r * 0.45 ? YL[2] : YL[1]);
      }
    }, OUT_Y);
  }

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const sway = Math.sin(ph) * 5.2;
    const shimmerX = (t / P) * 190 - 20;

    buf.set(baseBuf);

    // Subtle moving warm sunlight glaze sweeping diagonally across upper crust
    for (let y = 35; y < 109; y++) {
      const row = y * N;
      for (let x = 19; x < 146; x++) {
        if (!topMask[row + x]) continue;
        const d = Math.abs((x + y * 0.65) - shimmerX);
        if (d < 8.5) {
          const col = buf[row + x];
          if (col === TR[3] || col === TR[4]) buf[row + x] = TR[5];
          else if (col === TR[5]) buf[row + x] = TR[6];
          else if (col === TR[6] && d < 4.5) buf[row + x] = TR[7];
        }
      }
    }

    // Fresh bright lime-green seedling sprouting from a deep crack corner
    const bx = 99, by = 58;
    commitTo(buf, () => {
      ellipse(bx, by + 3, 7.6, 3.0, () => DR[0]);
      // Arching resilient stem
      for (let i = 0; i <= 26; i++) {
        const u = i / 26;
        const sx = bx + sway * u * u;
        const sy = by + 2 - i;
        ellipse(sx, sy, u < 0.35 ? 2.2 : 1.7, 1.5, (x, y, ux) => ux < 0 ? SR[4] : SR[2]);
      }
      const tx = bx + sway;
      const ty = by - 24;
      // Left plump leaf with central mid-rib vein & glossy highlight
      ellipse(tx - 11.5, ty - 2.5 + sway * 0.2, 11.5, 6.2, (x, y, u, v, d2) => {
        const vein = Math.abs(v - u * 0.14) < 0.13 ? -0.2 : 0;
        const lit = clamp(0.58 - 0.34 * v - 0.22 * u + vein + (d2 > 0.78 ? -0.14 : 0), 0, 1);
        return pick(SR, lit, x, y, 0.22);
      });
      // Right smaller lively leaf
      ellipse(tx + 10.5, ty - 5.5 - sway * 0.2, 10.2, 5.6, (x, y, u, v, d2) => {
        const vein = Math.abs(v + u * 0.16) < 0.13 ? -0.2 : 0;
        const lit = clamp(0.62 - 0.34 * v - 0.16 * u + vein + (d2 > 0.78 ? -0.14 : 0), 0, 1);
        return pick(SR, lit, x, y, 0.22);
      });
      // Dewy morning leaf glints
      ellipse(tx - 14, ty - 4.5 + sway * 0.2, 2.5, 1.2, () => SR[6]);
      ellipse(tx + 8, ty - 7.5 - sway * 0.2, 2.2, 1.1, () => SR[6]);
    }, OUT_G);

    // Floating sun-warmed dust motes drifting up
    for (let i = 0; i < 4; i++) {
      const k = ((t + i * 12) % P) / P;
      const dx = 42 + i * 26 + Math.sin(k * Math.PI * 2 + i) * 6;
      const dy = 66 - k * 36;
      if (k > 0.12 && k < 0.86) {
        const rx = Math.round(dx), ry = Math.round(dy);
        const c = k < 0.45 ? YL[2] : YL[0];
        for (let yy = 0; yy < 2; yy++) for (let xx = 0; xx < 2; xx++) {
          if (rx + xx >= 4 && rx + xx <= N - 5 && ry + yy >= 4 && ry + yy <= N - 5) buf[(ry + yy) * N + (rx + xx)] = c;
        }
      }
    }

    const sp = Math.max(0, Math.sin(((t - 10) / 14) * Math.PI));
    if (t >= 10 && t <= 24) sparkle(bx + sway - 16, by - 36, sp * 6.5);
  }

  return function(frame = 0) {
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return red_laterite_cracked_bed_hi;
},
function(){
const wooden_balancing_acrobats_hi = (() => {
  // 積み上げる曲芸師の木製人形 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.28) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }

  const WD = ramp("#381d0e", "#593018", "#804924", "#a86734", "#cc8a4e", "#e6b073", "#f7d4a1", "#ffedd1");
  const RD = ramp("#4a0918", "#731326", "#a31e30", "#cf2f3b", "#eb4a4c", "#fa7a6e", "#ffb8ad");
  const BL = ramp("#0c1c4d", "#14317d", "#1f4fb0", "#2f74de", "#4fa0f7", "#87c9ff", "#c7e7ff");
  const YL = ramp("#663408", "#96540e", "#c97d18", "#f0a924", "#ffd147", "#ffeb8a", "#fffad1");
  const GL = ramp("#ffe45c", "#ffffff");
  const CHEEK = rgb("#f28b93");
  const EYE = rgb("#211216");
  const OUT_W = rgb("#2b150c"), OUT_R = rgb("#380c17"), OUT_B = rgb("#101a3d"), OUT_Y = rgb("#5e340a");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const pad = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const r = r0 + (r1 - r0) * s;
        const d2 = ex * ex + ey * ey;
        if (d2 <= r * r) {
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const l = clamp(0.42 - 0.42 * (ex / r) - 0.34 * (ey / r) + 0.25 * nz, 0, 1);
          px(x, y, fn(x, y, s, ex / r, ey / r, l));
        }
      }
    }
  }
  function commit(draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) buf[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function rotPt(ox, oy, ang, lx, ly) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return [ox + lx * c - ly * s, oy + lx * s + ly * c];
  }

  function drawAcrobat(ox, oy, ang, suit, outCol, sc, hasPole, armSwing) {
    const T = (x, y) => rotPt(ox, oy, ang, x * sc, y * sc);
    commit(() => {
      // Optional long balancing pole with turned brass end spheres
      if (hasPole) {
        const p0 = T(-48, -25 + armSwing * 5.0);
        const p1 = T(48, -25 - armSwing * 5.0);
        capsule(p0[0], p0[1], p1[0], p1[1], 2.5, 2.5, (x, y, s, ux, uy, l) => pick(WD, l + 0.14, x, y, 0.2));
        for (const pt of [p0, p1]) {
          ellipse(pt[0], pt[1], 5.6, 5.6, (x, y, u, v, d2) => {
            const z = Math.sqrt(Math.max(0, 1 - d2));
            return pick(YL, 0.36 + 0.6 * (-0.36 * u - 0.42 * v + 0.65 * z), x, y, 0.18);
          });
          px(pt[0] - 2, pt[1] - 2, GL[1]);
        }
      }

      // Firmly planted lathe-turned beech legs & little boots
      for (const side of [-1, 1]) {
        const foot = T(side * 9.5, -1.5);
        const hip = T(side * 6.0, -11.0);
        capsule(foot[0], foot[1], hip[0], hip[1], 4.8 * sc, 5.0 * sc, (x, y, s, ux, uy, l) => {
          const grain = Math.sin(ux * 3.5) * 0.05;
          if (s < 0.22) return pick(suit, l * 0.85, x, y, 0.2);
          return pick(WD, l + 0.08 + grain, x, y, 0.22);
        });
      }

      // Outstretched balancing wooden arms painted in suit sleeves
      const lSh = T(-11.5, -23.5), rSh = T(11.5, -23.5);
      const lHand = hasPole ? T(-28, -25 + armSwing * 3.0) : T(-26.5, -31.5 + armSwing * 4.5);
      const rHand = hasPole ? T(28, -25 - armSwing * 3.0) : T(26.5, -31.5 - armSwing * 4.5);
      capsule(lSh[0], lSh[1], lHand[0], lHand[1], 4.8 * sc, 4.0 * sc, (x, y, s, ux, uy, l) => pick(suit, l + 0.12, x, y, 0.22));
      capsule(rSh[0], rSh[1], rHand[0], rHand[1], 4.8 * sc, 4.0 * sc, (x, y, s, ux, uy, l) => pick(suit, l + 0.12, x, y, 0.22));
      for (const h of [lHand, rHand]) {
        ellipse(h[0], h[1], 4.2 * sc, 4.2 * sc, (x, y, u, v, d2) => pick(WD, 0.56 - 0.25 * u - 0.3 * v + 0.2 * Math.sqrt(Math.max(0, 1 - d2)), x, y, 0.18));
      }

      // Turned wooden painted torso tunic with lacquer stripe & gold button
      const bot = T(0, -10.5), top = T(0, -24.5);
      capsule(bot[0], bot[1], top[0], top[1], 10.6 * sc, 12.2 * sc, (x, y, s, ux, uy, l) => {
        const gloss = (ux > -0.58 && ux < -0.26 && s > 0.2 && s < 0.78) ? 0.2 : 0;
        if (s > 0.80) return pick(WD, l + 0.22, x, y, 0.18);
        if (s < 0.16) return pick(YL, l + 0.12, x, y, 0.18);
        const grain = Math.sin(ux * 6.0) * 0.04;
        return pick(suit, l + 0.1 + gloss + grain, x, y, 0.24);
      });
      const b1 = T(0, -16.8), b2 = T(0, -21.2);
      for (const bp of [b1, b2]) {
        ellipse(bp[0], bp[1], 1.8 * sc, 1.8 * sc, () => GL[0]);
      }

      // Cute smooth turned-wood kokeshi head with clear eyes & rosy cheeks
      const hd = T(0, -35.8);
      ellipse(hd[0], hd[1], 10.8 * sc, 9.6 * sc, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        const lit = 0.44 + 0.54 * (-0.34 * u - 0.42 * v + 0.65 * z);
        return pick(WD, lit, x, y, 0.2);
      });
      // Soft glossy wood dome glint
      const shine = T(-4.0, -39.0);
      ellipse(shine[0], shine[1], 2.2 * sc, 1.4 * sc, () => WD[7]);
      const eL = T(-4.2, -35.0), eR = T(4.2, -35.0);
      ellipse(eL[0], eL[1], 1.7 * sc, 1.9 * sc, () => EYE);
      ellipse(eR[0], eR[1], 1.7 * sc, 1.9 * sc, () => EYE);
      const cL = T(-6.8, -32.2), cR = T(6.8, -32.2);
      ellipse(cL[0], cL[1], 2.2 * sc, 1.5 * sc, () => CHEEK);
      ellipse(cR[0], cR[1], 2.2 * sc, 1.5 * sc, () => CHEEK);

      // Painted conical acrobat hat with tiny pom-pom tip
      const hB = T(0, -42.5), hT = T(0, -50.8);
      capsule(hB[0], hB[1], hT[0], hT[1], 9.2 * sc, 2.8 * sc, (x, y, s, ux, uy, l) => {
        const rim = s < 0.16 ? 0.16 : 0;
        return pick(suit, l + 0.14 + rim, x, y, 0.22);
      });
      ellipse(hT[0], hT[1], 2.4 * sc, 2.4 * sc, () => GL[0]);
    }, outCol);

    return T(0, -30.5);
  }

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    commit(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) < r * 0.45 ? GL[1] : GL[0]);
        px(x, y + i, Math.abs(i) < r * 0.45 ? GL[1] : GL[0]);
      }
    }, OUT_Y);
  }

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const tiltBase = Math.sin(ph) * 0.075;
    const tiltMid = Math.sin(ph - 0.35) * 0.115;
    const tiltTop = Math.sin(ph - 0.7) * 0.155;

    // Turned lacquered wooden pedestal base
    commit(() => {
      ellipse(82, 141, 38.0, 8.2, (x, y, u, v) => {
        const grain = Math.sin(x * 0.25 + v * 2.0) * 0.05;
        return pick(WD, 0.32 + 0.28 * (1 - v) - 0.22 * u + grain, x, y, 0.24);
      });
      capsule(54, 134, 110, 134, 6.4, 6.4, (x, y, s, ux, uy, l) => {
        const ring = Math.abs(uy) < 0.22 ? 0.16 : 0;
        return pick(WD, l + 0.12 + ring, x, y, 0.22);
      });
      for (let x = 50; x <= 114; x++) {
        px(x, 134, (x > 64 && x < 92) ? GL[0] : YL[3]);
      }
    }, OUT_W);

    const p1 = drawAcrobat(82, 134, tiltBase, RD, OUT_R, 1.0, false, Math.sin(ph) * 0.72);
    const p2 = drawAcrobat(p1[0], p1[1] - 1.5, tiltMid, BL, OUT_B, 0.9, false, -Math.sin(ph - 0.3) * 0.95);
    const topPos = drawAcrobat(p2[0], p2[1] - 1.5, tiltTop, YL, OUT_Y, 0.8, true, Math.sin(ph - 0.65) * 1.05);

    if (Math.abs(Math.sin(ph)) > 0.72) {
      const side = Math.sin(ph) > 0 ? 1 : -1;
      const sx = topPos[0] + side * 36;
      const sy = topPos[1] - 12;
      sparkle(sx, sy, (Math.abs(Math.sin(ph)) - 0.72) * 20 + 2);
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_balancing_acrobats_hi;
},
function(){
const merchant_haggle_scale_hi = (() => {
  // 売買交渉の金貨天秤アイコンUI 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.28) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }

  const BL = ramp("#0a163b", "#112661", "#1a3c8c", "#2657bd", "#3876e3", "#5a9cff", "#8fc4ff", "#cce6ff");
  const GD = ramp("#4a2607", "#75410c", "#a36314", "#cc891e", "#eba82b", "#ffca47", "#ffe47a", "#fff6bd", "#ffffff");
  const RB = ramp("#4f0722", "#800f37", "#b51b4b", "#e33468", "#fa648f", "#ffa3bf", "#ffe3ed");
  const OUT_B = rgb("#0d1a40"), OUT_G = rgb("#3b2009"), OUT_R = rgb("#400a20");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const pad = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const r = r0 + (r1 - r0) * s;
        const d2 = ex * ex + ey * ey;
        if (d2 <= r * r) {
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          const l = clamp(0.42 - 0.4 * (ex / r) - 0.4 * (ey / r) + 0.3 * nz, 0, 1);
          px(x, y, fn(x, y, s, ex / r, ey / r, l));
        }
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ellipse(x, y, w * 0.5, w * 0.5, () => c);
    }
  }
  function commit(draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) buf[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function sparkle(x, y, r, col, outCol) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    commit(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) < r * 0.45 ? GD[8] : col);
        px(x, y + i, Math.abs(i) < r * 0.45 ? GD[8] : col);
      }
    }, outCol);
  }

  // Precompute static enameled cobalt badge, sculpted gold bezel, rivets & central stand
  const baseBuf = new Uint32Array(N * N);
  const enamelMask = new Uint8Array(N * N);
  const badgeShade = new Float32Array(N * N);
  const badgeIsGold = new Uint8Array(N * N);
  function buildBadge() {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    ellipse(82, 82, 65.0, 65.0, (x, y, u, v, d2) => {
      const r = Math.sqrt(d2);
      const idx = y * N + x;
      if (r > 0.875) {
        const ridge = 1 - Math.abs((r - 0.94) / 0.065);
        const base = clamp(0.46 - 0.42 * u - 0.48 * v + ridge * 0.22, 0, 1);
        enamelMask[idx] = 1;
        badgeIsGold[idx] = 1;
        badgeShade[idx] = base;
        return pick(GD, base, x, y, 0.22);
      }
      if (r > 0.84) return BL[0];
      if (r > 0.82) return GD[3];
      const ang = Math.atan2(v, u);
      const sun = Math.sin(ang * 12) * 0.045;
      const base = clamp(0.58 - 0.34 * r - 0.20 * v + sun, 0, 1);
      enamelMask[idx] = 1;
      badgeShade[idx] = base;
      return pick(BL, base, x, y, 0.26);
    });
    for (const [rx, ry] of [[82, 22], [82, 142], [22, 82], [142, 82]]) {
      ellipse(rx, ry, 3.6, 3.6, (x, y, u, v) => {
        enamelMask[y * N + x] = 0;
        return pick(GD, 0.62 - 0.35 * u - 0.35 * v, x, y, 0.14);
      });
      px(rx - 1, ry - 1, GD[8]);
    }
    cur = baseBuf;
    for (let y = 14; y <= 150; y++) {
      for (let x = 14; x <= 150; x++) {
        const i = y * N + x;
        if (tmp[i]) baseBuf[i] = tmp[i];
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) baseBuf[i] = OUT_B;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);

    // Central ornate gold pillar baked into baseBuf (static)
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    capsule(60, 121, 104, 121, 5.2, 5.2, (x, y, s, ux, uy, l) => pick(GD, l + 0.08, x, y, 0.2));
    capsule(69, 113, 95, 113, 3.8, 3.8, (x, y, s, ux, uy, l) => pick(GD, l + 0.16, x, y, 0.2));
    capsule(82, 112, 82, 50, 4.4, 3.2, (x, y, s, ux, uy, l) => {
      const ring = (Math.abs(s - 0.25) < 0.03 || Math.abs(s - 0.72) < 0.03) ? 0.18 : 0;
      return pick(GD, l + 0.14 + ring, x, y, 0.2);
    });
    ellipse(82, 46, 5.8, 5.8, (x, y, u, v, d2) => pick(GD, 0.42 + 0.56 * (-0.35 * u - 0.4 * v + 0.65 * Math.sqrt(Math.max(0, 1 - d2))), x, y, 0.16));
    px(80, 44, GD[8]);
    cur = baseBuf;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { baseBuf[i] = tmp[i]; enamelMask[i] = 0; }
        else if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) { baseBuf[i] = OUT_G; enamelMask[i] = 0; }
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  buildBadge();

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const tilt = Math.sin(ph) * 0.24;
    const sheenDiag = 52 + (t / P) * 210 - 38;

    buf.set(baseBuf);
    cur = buf;

    // Fast diagonal gloss sweep across precomputed enamel & bezel strip only
    const sLo = Math.max(17, Math.floor(sheenDiag - 12));
    const sHi = Math.min(148, Math.ceil(sheenDiag + 12));
    for (let y = 17; y <= 147; y++) {
      const xStart = Math.max(17, sLo - y);
      const xEnd = Math.min(147, sHi - y);
      const row = y * N;
      for (let x = xStart; x <= xEnd; x++) {
        const i = row + x;
        if (!enamelMask[i]) continue;
        if (badgeIsGold[i]) buf[i] = pick(GD, badgeShade[i] + 0.18, x, y, 0.22);
        else buf[i] = pick(BL, badgeShade[i] + 0.20, x, y, 0.26);
      }
    }

    // 3. Tilting beam & plumb hanging chains
    const arm = 33.5;
    const lx = 82 - Math.cos(tilt) * arm, ly = 58 - Math.sin(tilt) * arm;
    const rx = 82 + Math.cos(tilt) * arm, ry = 58 + Math.sin(tilt) * arm;
    const drop = 35.0;

    // Fine gold sling chains (always plumb vertical)
    for (const [ax, ay] of [[lx, ly], [rx, ry]]) {
      line(ax, ay, ax - 12.5, ay + drop, GD[5], 1.5);
      line(ax, ay, ax + 12.5, ay + drop, GD[4], 1.5);
      line(ax, ay, ax - 12.5, ay + drop + 1, GD[1], 0.8);
      line(ax, ay, ax + 12.5, ay + drop + 1, GD[1], 0.8);
    }

    commit(() => {
      capsule(lx, ly, rx, ry, 4.0, 4.0, (x, y, s, ux, uy, l) => pick(GD, l + 0.2, x, y, 0.2));
      for (const [ex, ey] of [[lx, ly], [rx, ry]]) {
        ellipse(ex, ey, 4.8, 4.8, (x, y, u, v) => pick(GD, 0.65 - 0.35 * u - 0.35 * v, x, y, 0.15));
        px(ex - 1, ey - 1, GD[8]);
      }
      ellipse(82, 58, 6.8, 6.8, (x, y, u, v, d2) => pick(GD, 0.48 + 0.52 * (-0.36 * u - 0.4 * v + 0.62 * Math.sqrt(Math.max(0, 1 - d2))), x, y, 0.18));
      px(80, 56, GD[8]);
    }, OUT_G);

    // 4. Left pan: heaped gleaming beveled gold coins
    const lpy = ly + drop;
    commit(() => {
      const coins = [
        [-6.5, -2.5], [6.0, -2.5], [0, -2.0],
        [-5.2, -6.8], [4.8, -6.5], [-1.2, -11.2]
      ];
      for (const [ox, oy] of coins) {
        ellipse(lx + ox, lpy + oy, 6.4, 3.8, (x, y, u, v, d2) => {
          if (v > 0.36) return GD[1];
          if (d2 > 0.68) return pick(GD, 0.52 - 0.3 * u, x, y, 0.12);
          return pick(GD, 0.78 - 0.24 * u - 0.26 * v, x, y, 0.16);
        });
        px(lx + ox - 2, lpy + oy - 1, GD[8]);
      }
      // Golden saucer pan
      ellipse(lx, lpy + 2.8, 15.2, 5.2, (x, y, u, v) => pick(GD, 0.56 - 0.32 * v - 0.26 * u + (v < -0.5 ? 0.2 : 0), x, y, 0.2));
    }, OUT_G);

    // 5. Right pan: radiant multi-faceted crimson ruby gemstone
    const rpy = ry + drop;
    commit(() => {
      const gem = [
        [rx, rpy - 19.0],
        [rx + 10.8, rpy - 8.5],
        [rx + 6.8, rpy + 1.0],
        [rx - 6.8, rpy + 1.0],
        [rx - 10.8, rpy - 8.5]
      ];
      poly(gem, (x, y) => {
        const dx = (x - rx) / 10.8;
        const dy = (y - (rpy - 8.8)) / 10.2;
        // Sharp table & crown facet shading
        if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.38) return RB[4];
        if (dx < 0 && dy < 0) return RB[5];
        if (dx >= 0 && dy < 0) return RB[3];
        if (dx < 0 && dy >= 0) return RB[2];
        return RB[0];
      });
      // Crisp bright facet edge highlight
      line(rx - 4, rpy - 13, rx + 2, rpy - 13, RB[6], 1.4);
      ellipse(rx - 3.5, rpy - 11.5, 2.0, 2.0, () => GD[8]);
    }, OUT_R);
    commit(() => {
      ellipse(rx, rpy + 2.8, 15.2, 5.2, (x, y, u, v) => pick(GD, 0.56 - 0.32 * v - 0.26 * u + (v < -0.5 ? 0.2 : 0), x, y, 0.2));
    }, OUT_G);

    // 6. Alternating coin & jewel sparkles
    const s1 = Math.max(0, Math.sin(((t - 6) / 12) * Math.PI));
    const s2 = Math.max(0, Math.sin(((t - 28) / 12) * Math.PI));
    if (t >= 6 && t <= 18) sparkle(lx - 7, lpy - 16, s1 * 7.2, GD[6], OUT_G);
    if (t >= 28 && t <= 40) sparkle(rx + 6, rpy - 21, s2 * 7.2, RB[5], OUT_R);
  }

  return function(frame = 0) {
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return merchant_haggle_scale_hi;
},
function(){
const smart_aroma_nebulizer_hi = (() => {
  // 水なし噴霧のガラス芳香器 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.28) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const WD = ramp("#2e180c", "#472714", "#663a1e", "#87502b", "#ab6b3c", "#cf8d57", "#ebb581", "#fad6ab");
  const BR = ramp("#4f300c", "#7a4e16", "#ad7522", "#d9a032", "#f5c84d", "#ffe787", "#fff7c7");
  const GL = ramp("#405a78", "#6282a3", "#88acc9", "#b5d4ea", "#dcf0fc", "#f5fbff", "#ffffff");
  const OIL = ramp("#4f287d", "#6e3ca6", "#8f59cc", "#b380eb", "#d4affc", "#eee0ff");
  const MST = ramp("#7d5fa8", "#9e80c7", "#bfa4e0", "#decbf5", "#f2e8ff", "#ffffff");
  const OUT_W = rgb("#26140c"), OUT_G = rgb("#1f2e42"), OUT_M = rgb("#63468f");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function commit(draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) buf[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph);

    // 1. Tall curling plume of fine lavender aroma mist rising gracefully
    commit(() => {
      for (let i = 0; i < 20; i++) {
        const u = (t / P + i / 20) % 1;
        const y = 60 - u * 41;
        const drift = Math.sin(u * 6.0 - ph + i * 0.45) * (3.0 + u * 13.5);
        const x = 82 + drift;
        const r = u < 0.25 ? 3.5 + u * 6.5 : (u < 0.72 ? 5.2 - (u - 0.25) * 3.8 : 2.8 * (1 - (u - 0.72) / 0.28));
        if (r > 0.9) {
          ellipse(x, y, r, r * 0.85, (px0, py0, ux, vy, d2) => {
            const d = Math.sqrt(d2);
            if (u < 0.35 && d < 0.6) return MST[5];
            if (d < 0.55) return bd(px0, py0) > u * 0.55 ? MST[4] : MST[3];
            return MST[2];
          });
        }
      }
      for (let i = 0; i < 8; i++) {
        const u = ((t / P) * 2 + i / 8) % 1;
        const mx = 82 + Math.sin(u * 6.28 + i * 1.4) * (8 + u * 14);
        const my = 56 - u * 35;
        ellipse(mx, my, 1.5, 1.5, () => u < 0.5 ? MST[5] : MST[3]);
      }
    }, OUT_M);

    // 2. Upright hand-blown glass flask & chimney nozzle
    commit(() => {
      // Tapered chimney diffuser neck & angled spout collar
      for (let y = 57; y <= 69; y++) {
        const v = (y - 57) / 12;
        const hw = y < 61 ? 10.5 : (7.8 + v * 1.4);
        for (let x = Math.floor(82 - hw); x <= Math.ceil(82 + hw); x++) {
          const u = (x - 82) / hw;
          if (Math.abs(u + 0.42) < 0.2) px(x, y, GL[6]);
          else px(x, y, pick(GL, clamp(0.60 - Math.abs(u + 0.32) * 0.8 + (y < 61 ? 0.14 : 0), 0.1, 0.96), x, y, 0.2));
        }
      }

      // Plump round borosilicate glass chamber
      ellipse(82, 91, 29.5, 25.5, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        // Swirling translucent mist ribbons inside the glass dome
        const swirl = Math.sin(v * 6.2 + u * 4.5 - ph * 2) > 0.38 && d2 < 0.62;
        // Gently rippling lavender essential oil pool
        const oilLvl = 0.28 + Math.sin(u * 4.8 + ph * 2) * 0.055;
        if (d2 > 0.82) {
          const rimLit = clamp(0.38 - 0.36 * u - 0.32 * v + 0.3 * z, 0, 1);
          if (u < -0.5 && v < -0.1) return GL[6];
          if (v > 0.55) return OIL[4];
          return pick(GL, rimLit + 0.16, x, y, 0.2);
        }
        if (v > oilLvl) {
          if (v < oilLvl + 0.11) return OIL[5];
          const caustic = Math.max(0, 1 - Math.hypot(u - 0.12, v - 0.52) * 2.1) * 0.3;
          return pick(OIL, clamp(0.45 - 0.34 * u + 0.34 * z - (v - oilLvl) * 0.42 + caustic, 0, 1), x, y, 0.24);
        }
        if (swirl) return bd(x, y) > 0.35 ? MST[4] : MST[3];
        return pick(GL, clamp(0.34 - 0.40 * u - 0.36 * v + 0.36 * z, 0, 1), x, y, 0.22);
      });

      // Delicate internal borosilicate siphon micro-tube
      for (let y = 69; y <= 111; y++) {
        const sx = 82 + Math.sin((y - 69) * 0.12) * 3.5;
        px(Math.round(sx) - 1, y, GL[6]);
        px(Math.round(sx), y, y < 91 ? GL[4] : OIL[5]);
        px(Math.round(sx) + 1, y, y < 91 ? GL[2] : OIL[3]);
      }

      // Crisp curved specular reflections on both shoulders of glass
      ellipse(62, 81, 3.8, 7.6, () => GL[6]);
      ellipse(65, 73, 2.2, 1.8, () => GL[6]);
      ellipse(67, 100, 3.0, 2.2, () => GL[5]);
      ellipse(101, 83, 2.4, 5.2, () => GL[4]);
    }, OUT_G);

    // 3. Handcrafted walnut pedestal base & brushed brass neck ring
    commit(() => {
      // Brass collar ring cradling glass chamber
      ellipse(82, 114, 31.2, 6.2, (x, y, u, v) => {
        const sheen = Math.sin(u * 3.0 + ph) * 0.12;
        return pick(BR, clamp(0.56 - 0.36 * u - 0.24 * v + sheen, 0, 1), x, y, 0.2);
      });
      // Cylindrical walnut wood body with natural vertical grain
      for (let y = 117; y <= 139; y++) {
        for (let x = 46; x <= 118; x++) {
          const u = (x - 82) / 36;
          const grain = Math.sin(x * 0.38 + Math.sin(y * 0.18) * 1.1) * 0.08 + (noise(x, y) - 0.5) * 0.06;
          const lit = clamp(0.54 - 0.36 * u - ((y - 128) / 22) * 0.22 + grain, 0, 1);
          px(x, y, pick(WD, lit, x, y, 0.25));
        }
      }
      // Rounded wooden bottom rim
      ellipse(82, 139, 36.0, 7.4, (x, y, u, v) => {
        const grain = Math.sin(x * 0.35) * 0.06;
        return pick(WD, clamp(0.36 - 0.28 * u - 0.25 * v + grain, 0, 1), x, y, 0.22);
      });
      // Recessed brass touch button with breathing lavender LED ring
      ellipse(82, 129, 6.2, 5.4, (x, y, u, v, d2) => {
        const r = Math.sqrt(d2);
        if (r > 0.72) return BR[4];
        if (r > 0.42) return glow > 0.45 ? MST[5] : OIL[4];
        return OIL[3];
      });
      // Vertical satin gloss highlight strip on left curve of wood
      ellipse(58, 123, 2.2, 5.0, () => WD[7]);
    }, OUT_W);

    // 4. Delicate upper mist sparkle
    const sp = Math.max(0, Math.sin(((t - 12) / 14) * Math.PI));
    if (t >= 12 && t <= 26) {
      const r = Math.round(sp * 6.0);
      if (r >= 2) {
        commit(() => {
          for (let i = -r; i <= r; i++) {
            px(102 + i, 29, MST[5]);
            px(102, 29 + i, MST[5]);
          }
        }, OUT_M);
      }
    }
  }

  return function(frame = 0) {
    buf.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return smart_aroma_nebulizer_hi;
},
function(){
const agility_ladder_floor_hi = (() => {
  // ステップを刻む黄色いラダー 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  let cur = baseBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.25) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }

  const YL = ramp("#5c3605", "#8a560b", "#b87a12", "#e0a11d", "#f7c42d", "#ffdc52", "#fff08c", "#fffad1");
  const STRAP = ramp("#211b1e", "#362f33", "#4f464a", "#6e6469");
  const FT = ramp("#2d94d4", "#5ebdf2", "#9ce0ff", "#d9f5ff", "#ffffff");
  const GL = ramp("#ffe054", "#fff6bd", "#ffffff");
  const OUT_L = rgb("#3d2207");
  const OUT_F = rgb("#1f64a8");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const pad = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const r = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= r * r) px(x, y, fn(x, y, s, ex / r, ey / r));
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1.6) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      ellipse(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w * 0.5, w * 0.5, () => c);
    }
  }
  function commitTo(target, draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) target[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Diagonal perspective 4-square yellow agility ladder
  const L0 = [22, 102], L1 = [112, 32];
  const R0 = [52, 132], R1 = [142, 62];
  function pt(u, v) {
    const lx = L0[0] + (L1[0] - L0[0]) * u;
    const ly = L0[1] + (L1[1] - L0[1]) * u;
    const rx = R0[0] + (R1[0] - R0[0]) * u;
    const ry = R0[1] + (R1[1] - R0[1]) * u;
    return [lx + (rx - lx) * v, ly + (ry - ly) * v];
  }

  // Precompute static yellow ladder with cast floor thickness & woven nylon straps
  commitTo(baseBuf, () => {
    // Ground contact thickness edge underneath all rungs & side rails
    for (let i = 0; i <= 4; i++) {
      const p0 = pt(i / 4, 0), p1 = pt(i / 4, 1);
      capsule(p0[0], p0[1] + 4.2, p1[0], p1[1] + 4.2, 4.4, 4.0, () => YL[0]);
    }
    capsule(L0[0], L0[1] + 4.2, L1[0], L1[1] + 4.2, 3.8, 3.2, () => YL[0]);
    capsule(R0[0], R0[1] + 4.2, R1[0], R1[1] + 4.2, 3.8, 3.2, () => YL[0]);

    // Woven nylon side straps
    capsule(L0[0], L0[1], L1[0], L1[1], 4.2, 3.4, (x, y, s, ux, uy) => {
      const weave = ((x + y) % 3 === 0) ? 0.08 : -0.06;
      return pick(STRAP, 0.56 - uy * 0.25 + weave, x, y, 0.18);
    });
    capsule(R0[0], R0[1], R1[0], R1[1], 4.2, 3.4, (x, y, s, ux, uy) => {
      const weave = ((x + y) % 3 === 0) ? 0.08 : -0.06;
      return pick(STRAP, 0.56 - uy * 0.25 + weave, x, y, 0.18);
    });

    // Five rigid sunlit yellow flat rungs (creating 4 crisp squares)
    for (let i = 0; i <= 4; i++) {
      const u = i / 4;
      const p0 = pt(u, 0), p1 = pt(u, 1);
      const r = 4.6 - u * 0.8;
      capsule(p0[0], p0[1], p1[0], p1[1], r, r, (x, y, s, ux, uy) => {
        const bevel = uy < -0.35 ? 0.18 : (uy > 0.45 ? -0.22 : 0);
        const rib = ((x - y) % 5 === 0) ? -0.05 : 0.03;
        return pick(YL, 0.64 + bevel + rib, x, y, 0.22);
      });
      // Corner clip fasteners clamping rung to nylon straps
      for (const p of [p0, p1]) {
        ellipse(p[0], p[1], 4.2, 3.6, (x, y, u0, v0) => pick(STRAP, 0.58 - 0.3 * v0, x, y, 0.14));
        px(p[0] - 1, p[1] - 1, YL[7]);
      }
    }
  }, OUT_L);

  function footprint(cx, cy, side, level, scale) {
    const off = side * 2.2;
    const fill = level === 2 ? FT[4] : (level === 1 ? FT[3] : FT[2]);
    const mid = level === 2 ? FT[3] : FT[1];
    commitTo(buf, () => {
      // Sneaker heel pad with subtle tread groove
      ellipse(cx - 4.0 * scale, cy + 3.4 * scale + off * 0.45, 4.8 * scale, 3.4 * scale, (x, y, u, v) => {
        if (Math.abs(u) < 0.2 && v > 0.3) return mid;
        return fill;
      });
      // Sneaker forefoot pad with diagonal flex grooves
      ellipse(cx + 4.4 * scale, cy - 3.6 * scale - off * 0.45, 6.4 * scale, 4.2 * scale, (x, y, u, v) => {
        if (Math.abs(((x - y) % 4)) === 0 && level === 2) return FT[3];
        if (u < 0 && v < 0) return FT[4];
        return fill;
      });
    }, level === 2 ? OUT_F : FT[0]);
  }

  function art(t) {
    buf.set(baseBuf);

    // 8 lively alternating hops down & back over 48 frames (6 frames per step)
    const stepLen = 6;
    const idx = Math.floor(t / stepLen);
    const loc = (t % stepLen) / stepLen;
    const SEQ = [0, 1, 2, 3, 3, 2, 1, 0];
    const SIDE = [-1, 1, -1, 1, -1, 1, -1, 1];

    const cellNow = SEQ[idx % 8];
    const sideNow = SIDE[idx % 8];
    const prevIdx = (idx + 7) % 8;
    const cellPrev = SEQ[prevIdx];
    const sidePrev = SIDE[prevIdx];

    if (loc < 0.72) {
      const pp = pt((cellPrev + 0.5) / 4, 0.5 + sidePrev * 0.18);
      footprint(pp[0], pp[1], sidePrev, 0, 0.85 * (1 - loc * 0.3));
    }

    const cp = pt((cellNow + 0.5) / 4, 0.5 + sideNow * 0.18);
    const hop = Math.sin(loc * Math.PI) * 8.5;

    // Crisp expanding landing ring ripple
    const rr = 8.5 + loc * 13.0;
    arc(cp[0], cp[1] + 1.2, rr, rr * 0.55, 0, Math.PI * 2, loc < 0.45 ? GL[2] : FT[1], 2.0);

    // Active jumping glowing sneaker footprint
    footprint(cp[0], cp[1] - hop, sideNow, 2, 1.08 + (loc < 0.25 ? 0.16 : 0));

    // Kinetic rebound sparks
    if (loc < 0.55) {
      ellipse(cp[0] - 12, cp[1] - 9, 1.8, 1.8, () => GL[1]);
      ellipse(cp[0] + 12, cp[1] - 7, 1.8, 1.8, () => GL[2]);
    }
    // Cue glint in the upcoming cell
    const nextCell = SEQ[(idx + 1) % 8];
    const np = pt((nextCell + 0.5) / 4, 0.5 - sideNow * 0.18);
    if (loc > 0.62) {
      ellipse(np[0], np[1], 2.4, 1.8, () => FT[3]);
    }
  }

  return function(frame = 0) {
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return agility_ladder_floor_hi;
},
function(){
const vinyl_listening_console_hi = (() => {
  // 脚付きレトロな音楽キャビネット 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  let cur = baseBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.28) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const WD = ramp("#2e160a", "#4a2411", "#693519", "#8c4a24", "#b06331", "#cf8043", "#e8a564", "#f7cc94");
  const FAB = ramp("#574633", "#756047", "#967d5e", "#b89f7b", "#d4bf9b", "#e8dac0", "#f7efe0", "#fffaf0");
  const BR = ramp("#4f310b", "#7a4f16", "#ad7522", "#d9a032", "#f5c84d", "#ffe787", "#fff8c7");
  const VNL = ramp("#0f0e1a", "#1c1a2e", "#2d2a45", "#433e63", "#645d87");
  const WAV = ramp("#1d83b8", "#3cb8e8", "#8ce0ff", "#d4f5ff", "#ffffff");
  const RED = rgb("#cf3242"), TEL = rgb("#289e9e"), YEL = rgb("#eba82b"), COB = rgb("#2f68c9");
  const AMB = ramp("#e88a24", "#ffc44d", "#fff5a8");
  const OUT_W = rgb("#26120a"), OUT_N = rgb("#123959");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const pad = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const r = r0 + (r1 - r0) * s;
        if (ex * ex + ey * ey <= r * r) px(x, y, fn(x, y, s, ex / r, ey / r));
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1.6) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      ellipse(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, w * 0.5, w * 0.5, () => c);
    }
  }
  function commitTo(target, draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) target[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute static mid-century walnut console cabinet + splayed brass-tipped legs
  commitTo(baseBuf, () => {
    // Rear splayed wooden legs (darker recessed depth)
    capsule(42, 110, 32, 138, 4.2, 2.7, (x, y, s, ux) => pick(WD, 0.28 - ux * 0.14, x, y, 0.2));
    capsule(122, 110, 132, 138, 4.2, 2.7, (x, y, s, ux) => pick(WD, 0.28 - ux * 0.14, x, y, 0.2));
    // Front tapered wooden legs with shiny brass ferrule foot caps
    capsule(32, 110, 22, 143, 5.2, 3.2, (x, y, s, ux) => {
      if (s > 0.78) return pick(BR, 0.62 - ux * 0.34, x, y, 0.18);
      return pick(WD, 0.52 - ux * 0.28 + (s < 0.15 ? -0.18 : 0), x, y, 0.2);
    });
    capsule(132, 110, 142, 143, 5.2, 3.2, (x, y, s, ux) => {
      if (s > 0.78) return pick(BR, 0.62 - ux * 0.34, x, y, 0.18);
      return pick(WD, 0.46 - ux * 0.28 + (s < 0.15 ? -0.18 : 0), x, y, 0.2);
    });
  }, OUT_W);

  // Decorative record sleeves leaning on top deck right side
  commitTo(baseBuf, () => {
    poly([[112, 32], [131, 32], [134, 52], [109, 52]], (x, y) => {
      if (x < 117) return RED;
      if (y < 41) return YEL;
      return TEL;
    });
    ellipse(119, 39, 3.2, 3.2, () => FAB[7]);
    // Slightly tilted 3/4 top walnut lid plane
    poly([[26, 48], [138, 48], [144, 62], [20, 62]], (x, y) => {
      const grain = Math.sin(y * 0.65 + Math.sin(x * 0.08) * 1.4) * 0.09 + (noise(x, y) - 0.5) * 0.05;
      return pick(WD, 0.74 - (x - 24) * 0.0018 + grain, x, y, 0.24);
    });
  }, OUT_W);

  // Main walnut cabinet front chassis
  commitTo(baseBuf, () => {
    rect(19, 60, 126, 54, (x, y) => {
      const grain = Math.sin(y * 0.52 + Math.sin(x * 0.09) * 1.2) * 0.08 + (noise(x, y) - 0.5) * 0.05;
      const border = (x < 22 || x > 141 || y < 63 || y > 110) ? 0.14 : 0;
      const shadow = y > 109 ? -0.25 : 0;
      return pick(WD, 0.54 - ((y - 60) / 54) * 0.2 + grain + border + shadow, x, y, 0.24);
    });
    // Crisp top beveled walnut rim
    rect(21, 60, 122, 2, WD[7]);
    // Recessed plinth shadow beneath cabinet
    rect(21, 111, 122, 3, WD[0]);

    // Control fascia bay (upper right)
    rect(87, 67, 51, 14, WD[0]);
    rect(89, 69, 47, 10, VNL[1]);
    // Machined brushed-brass rotary dials
    for (const kx of [96, 111]) {
      ellipse(kx, 74, 4.4, 4.4, (x, y, u, v, d2) => pick(BR, 0.6 - u * 0.3 - v * 0.35 + (d2 > 0.72 ? -0.2 : 0), x, y, 0.16));
      px(kx - 1, 72, BR[6]);
      px(kx, 74, WD[0]);
    }
    // Analog tuning scale bar (zero text!)
    rect(119, 73, 13, 2, FAB[6]);
    for (let tx = 120; tx < 132; tx += 3) px(tx, 72, FAB[4]);
    rect(124, 71, 1, 5, RED);

    // Record storage cubby (lower right) with upright colorful LP jackets
    rect(87, 84, 51, 24, VNL[0]);
    const spines = [
      [89, 4, RED], [94, 4, FAB[6]], [99, 3, TEL], [103, 5, YEL],
      [109, 4, FAB[5]], [114, 4, RED], [119, 4, COB], [124, 5, TEL], [130, 6, FAB[6]]
    ];
    for (const [sx, sw, sc] of spines) {
      rect(sx, 86, sw, 21, (x, y) => x === sx + sw - 1 ? WD[1] : sc);
      rect(sx, 86, sw - 1, 2, FAB[7]);
    }
    // Speaker bay outer recessed bezel molding
    rect(25, 66, 58, 43, WD[0]);
    // Tiny brass cabinet badge plate inside lower speaker area handled after cloth
  }, OUT_W);

  function drawNote(x, y, col) {
    commitTo(buf, () => {
      ellipse(x, y, 5.2, 4.2, (px0, py0, u, v) => (u < -0.1 && v < -0.1) ? WAV[4] : col);
      rect(Math.round(x) + 3, Math.round(y) - 15, 2, 15, col);
      rect(Math.round(x) + 3, Math.round(y) - 15, 10, 4, col);
      rect(Math.round(x) + 11, Math.round(y) - 11, 2, 4, col);
      ellipse(x - 1.5, y - 1.2, 1.5, 1.2, () => WAV[4]);
    }, OUT_N);
  }

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const beat = Math.pow(Math.max(0, Math.sin(ph * 2)), 2.2);
    const lamp = 0.5 + 0.5 * Math.sin(ph * 2);

    buf.set(baseBuf);

    // Animated spinning grooved vinyl LP turntable on top deck
    commitTo(buf, () => {
      ellipse(68, 52, 26.0, 6.8, (x, y, u, v, d2) => {
        const r = Math.sqrt(d2);
        if (r < 0.25) return RED;
        if (r < 0.08) return FAB[7];
        const ang = Math.atan2(v, u);
        const glint = Math.pow(Math.abs(Math.sin(ang * 2 + ph * 2)), 6);
        const groove = (Math.floor(r * 18) % 2 === 0) ? 0.06 : -0.05;
        return pick(VNL, clamp(0.28 + glint * 0.62 + groove, 0, 1), x, y, 0.2);
      });
      // Brushed steel S-tonearm resting gently on vinyl
      capsule(98, 46, 74, 51, 2.0, 1.4, () => FAB[7]);
      rect(95, 44, 6, 4, BR[4]);
      px(96, 45, BR[6]);
    }, OUT_W);

    // Pulsing woven oatmeal linen speaker grille cloth
    const coneBoost = beat * 0.14;
    for (let y = 68; y <= 106; y++) {
      for (let x = 27; x <= 80; x++) {
        const cx = (x - 53.5) / 26.5;
        const cy = (y - 87) / 19;
        const r = Math.hypot(cx, cy);
        const weave = (((x + y) & 1) ? 0.09 : -0.09) + ((y % 4 === 0) ? -0.07 : 0.02) + ((x % 4 === 0) ? -0.04 : 0);
        const woofer = r < 0.72 ? (0.1 + coneBoost) * (1 - r * 0.5) : -0.08;
        const dustCap = r < 0.24 ? -0.14 : 0;
        const lit = clamp(0.58 + weave - r * 0.14 + woofer + dustCap, 0, 1);
        buf[y * N + x] = pick(FAB, lit, x, y, 0.24);
      }
    }
    // Satin brass nameplate bar on speaker cloth (no letters)
    rect(47, 100, 13, 3, BR[4]);
    rect(48, 100, 9, 1, BR[6]);

    // Pulsing warm amber pilot lamp inside control panel
    ellipse(133, 71, 2.0, 2.0, () => lamp > 0.45 ? AMB[2] : AMB[0]);

    // Soft cyan-white acoustic vibration waves radiating gently out left-upward
    for (let i = 0; i < 2; i++) {
      const k = ((t / P) * 2 + i * 0.5) % 1;
      if (k < 0.88) {
        const rx = 8 + k * 23;
        const ry = 6 + k * 19;
        arc(48 - k * 8, 86 - k * 5, rx, ry, 2.35, 3.9, k < 0.45 ? WAV[4] : WAV[2], 2.0);
      }
    }

    // Two floating eighth notes drifting gently above speaker bay
    for (let i = 0; i < 2; i++) {
      const k = (t / P + i * 0.5) % 1;
      if (k < 0.86) {
        const nx = 36 + i * 20 + Math.sin(k * Math.PI * 3) * 5.5 - k * 6;
        const ny = 62 - k * 34;
        drawNote(nx, ny, i === 0 ? WAV[2] : WAV[1]);
      }
    }
  }

  return function(frame = 0) {
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return vinyl_listening_console_hi;
},
function(){
const glazed_azulejo_tile_hi = (() => {
  // 青白幾何学の彩釉陶器タイル 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  const glazeMask = new Uint8Array(N * N);
  let cur = baseBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.25) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const TC = ramp("#421d12", "#69311e", "#94492b", "#bf673e", "#de8a5d", "#f0ae81");
  const WT = ramp("#9cb5d1", "#bacfe6", "#d6e4f5", "#ebf2fa", "#f7faff", "#ffffff");
  const BL = ramp("#0a194d", "#112b78", "#1a42a6", "#265ec9", "#3b7ee3", "#64a6f7", "#99ccff", "#d4edff");
  const OUT_T = rgb("#2e1610");
  const OUT_B = rgb("#0d225c");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function commitTo(target, draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) target[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Subtle ceramic craze micro-cracks via Voronoi cell seam distance
  const CRACK_PTS = [
    [40, 42], [78, 36], [122, 46], [52, 82], [90, 78], [126, 86], [42, 118], [86, 122], [120, 114]
  ];
  function isCraze(x, y) {
    let d1 = 999, d2 = 999;
    const wx = x + Math.sin(y * 0.21) * 1.4;
    const wy = y + Math.cos(x * 0.19) * 1.4;
    for (const q of CRACK_PTS) {
      const d = Math.hypot(wx - q[0], wy - q[1]);
      if (d < d1) { d2 = d1; d1 = d; }
      else if (d < d2) d2 = d;
    }
    return (d2 - d1) < 0.72;
  }

  // Precompute complete hand-painted glazed Azulejo tile with terracotta biscuit sides
  const x0 = 22, y0 = 20, tileW = 114;
  const cx = x0 + tileW / 2, cy = y0 + tileW / 2;

  commitTo(baseBuf, () => {
    // 1. Thick unglazed kiln-fired terracotta biscuit right & bottom sides
    for (let y = y0 + 5; y <= y0 + tileW + 8; y++) {
      for (let x = x0 + 5; x <= x0 + tileW + 8; x++) {
        const inR = x >= x0 + tileW - 1 && y >= y0 + 6;
        const inB = y >= y0 + tileW - 1 && x >= x0 + 6;
        if (!inR && !inB) continue;
        // Rounded diagonal corner bevel
        if (x > x0 + tileW + 5 && y > y0 + tileW + 5) continue;
        const grit = (noise(x * 2, y * 2) - 0.5) * 0.22;
        const pore = noise(x * 3, y * 3) > 0.85 ? -0.22 : 0;
        const lit = (inB && !inR) ? 0.34 : 0.54;
        px(x, y, pick(TC, clamp(lit + grit + pore, 0, 1), x, y, 0.24));
      }
    }

    // 2. Luminous porcelain glaze face with hand-painted cobalt starflower geometry
    for (let y = y0; y < y0 + tileW; y++) {
      for (let x = x0; x < x0 + tileW; x++) {
        const lx = x - x0, ly = y - y0;
        // Gently pillowed rounded tile corners
        const cornerDist = Math.hypot(
          Math.max(0, 4 - Math.min(lx, tileW - 1 - lx)),
          Math.max(0, 4 - Math.min(ly, tileW - 1 - ly))
        );
        if (cornerDist > 4.2) continue;

        glazeMask[y * N + x] = 1;
        const u = (x - cx) / (tileW * 0.5);
        const v = (y - cy) / (tileW * 0.5);
        const au = Math.abs(u), av = Math.abs(v);
        const r = Math.hypot(u, v);
        const ang = Math.atan2(v, u);

        // Glaze pillow curvature + brush tint variation
        const dome = 0.68 - 0.22 * u - 0.22 * v - 0.14 * r * r;
        const brush = (noise(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.08;
        const craze = isCraze(x, y) && au < 0.86 && av < 0.86;

        // Traditional Azulejo border frame & corner arabesque medallions
        const outerBand = au > 0.90 || av > 0.90;
        const innerHair = Math.abs(au - 0.85) < 0.022 || Math.abs(av - 0.85) < 0.022;
        const beadRing = (Math.abs(au - 0.79) < 0.032 || Math.abs(av - 0.79) < 0.032) && (((Math.round(lx / 4) + Math.round(ly / 4)) & 1) === 0);
        const cArc = Math.hypot(au - 1.0, av - 1.0);
        const cornerRing = (cArc > 0.23 && cArc < 0.30) || (cArc > 0.34 && cArc < 0.38);
        const cornerPet = cArc < 0.20;

        // Central 8-point cobalt starflower rosette
        const petal8 = 0.54 + 0.21 * Math.cos(ang * 8);
        const inStar = r < petal8 && r > 0.32;
        const starEdge = Math.abs(r - petal8) < 0.038 && r > 0.32;
        const innerRing = Math.abs(r - 0.30) < 0.032;
        const starCore = r < 0.20 + 0.08 * Math.cos(ang * 4 + Math.PI * 0.25);

        // Cardinal spearhead lotus petals & diagonal leafy fronds
        const crossPetal = Math.min(au, av) < 0.14 * (1 - Math.max(au, av) * 0.42) && r > 0.32 && r < 0.78;
        const diagLeaf = Math.abs(au - av) < 0.095 * (1 - r * 0.38) && r > 0.32 && r < 0.82;
        const crossVein = Math.min(au, av) < 0.022 && r > 0.36 && r < 0.72;
        const diagVein = Math.abs(au - av) < 0.020 && r > 0.36 && r < 0.74;

        let col;
        if (outerBand) {
          col = pick(BL, dome * 0.72 + brush + (au > 0.96 || av > 0.96 ? -0.2 : 0), x, y, 0.22);
        } else if (innerHair || cornerRing || innerRing || starEdge) {
          col = pick(BL, 0.16 + dome * 0.25 + brush, x, y, 0.18);
        } else if (cornerPet || starCore) {
          if (r < 0.065) col = WT[5];
          else if (r < 0.13) col = pick(BL, 0.78 + brush, x, y, 0.18);
          else col = pick(BL, 0.34 + brush, x, y, 0.22);
        } else if (crossPetal || diagLeaf) {
          if (crossVein || diagVein) col = BL[6];
          else col = pick(BL, 0.50 - r * 0.18 + brush, x, y, 0.24);
        } else if (beadRing) {
          col = pick(BL, 0.42 + brush, x, y, 0.18);
        } else if (inStar) {
          const depth = clamp((petal8 - r) * 2.1, 0, 1);
          col = pick(BL, 0.32 + depth * 0.52 + brush, x, y, 0.24);
        } else {
          // Luminous glazed porcelain white ground with delicate hairline craquelure
          const wVal = clamp(dome + 0.18 + brush - (craze ? 0.18 : 0), 0, 1);
          col = pick(WT, wVal, x, y, 0.22);
        }
        px(x, y, col);
      }
    }

    // Crisp glazed bevel catch-light along top & left porcelain edges
    for (let i = x0 + 5; i < x0 + tileW - 5; i++) { px(i, y0, WT[5]); px(i, y0 + 1, WT[4]); }
    for (let j = y0 + 5; j < y0 + tileW - 5; j++) { px(x0, j, WT[5]); px(x0 + 1, j, WT[4]); }
  }, OUT_T);

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    commitTo(buf, () => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) < r * 0.45 ? WT[5] : BL[6]);
        px(x, y + i, Math.abs(i) < r * 0.45 ? WT[5] : BL[6]);
      }
    }, OUT_B);
  }

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const sweep1 = (t / P) * 270 - 52;
    const sweep2 = sweep1 - 26;

    buf.set(baseBuf);
    cur = buf;

    // Smooth diagonal specular glaze reflection sliding across the glossy ceramic face
    for (let y = y0; y < y0 + tileW; y++) {
      const row = y * N;
      for (let x = x0; x < x0 + tileW; x++) {
        if (!glazeMask[row + x]) continue;
        const diag = (x - x0) + (y - y0);
        if (Math.abs(diag - sweep1) < 10.5) {
          buf[row + x] = WT[5];
        } else if (Math.abs(diag - sweep2) < 3.8) {
          buf[row + x] = BL[7];
        }
      }
    }

    // Subtle porcelain specular corner glints alternating across cycle
    const s1 = Math.max(0, Math.sin(((t - 8) / 12) * Math.PI));
    const s2 = Math.max(0, Math.sin(((t - 30) / 12) * Math.PI));
    if (t >= 8 && t <= 20) sparkle(50, 44, s1 * 7.0);
    if (t >= 30 && t <= 42) sparkle(108, 102, s2 * 6.8);
    if (Math.sin(ph) > 0.65) {
      buf[24 * N + 26] = WT[5];
      buf[24 * N + 27] = WT[5];
      buf[25 * N + 26] = WT[5];
    }
  }

  return function(frame = 0) {
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glazed_azulejo_tile_hi;
},
function(){
const riverside_boatbuilder_shed_hi = (() => {
  // 木舟が覗く川辺の造船小屋 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const baseBuf = new Uint32Array(N * N);
  let cur = baseBuf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.28) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }
  function noise(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  const RF = ramp("#182336", "#263852", "#395273", "#506e94", "#6c8db5", "#8fb0d4", "#bfd7ed");
  const WD = ramp("#2e1a10", "#4a2c1b", "#694128", "#8a5a38", "#ab764b", "#c99565", "#e3b98a", "#f5d7ad");
  const BT = ramp("#3b1807", "#612c0e", "#8c4516", "#b8641f", "#db862c", "#f5ab45", "#ffd170", "#fff0ab");
  const ST = ramp("#292e3b", "#444c5e", "#646d80", "#8790a3", "#acb4c4", "#d2d7e0");
  const WT = ramp("#144963", "#1e6b8c", "#3294ba", "#61bce0", "#a6e2f5");
  const LT = ramp("#eb7c1a", "#ffb838", "#ffe06b", "#fff6bd", "#ffffff");
  const MS = ramp("#244f1c", "#3b7828", "#5ea338", "#8fd156");
  const OUT_W = rgb("#26150e"), OUT_R = rgb("#162133"), OUT_S = rgb("#1d2330");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x0, y0, w, h, fn) {
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function poly(pts, fn) {
    let lo = N, hi = 0;
    for (const q of pts) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else ellipse(x, y, w * 0.5, w * 0.5, () => c);
    }
  }
  function commitTo(target, draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = target;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { target[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) target[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Precompute static foundation, board-and-batten shed, open barn doors, boat hull, and slate roof
  commitTo(baseBuf, () => {
    // Riverbank ashlar stone foundation with mossy damp corners
    rect(29, 122, 106, 17, (x, y) => {
      const row = Math.floor((y - 122) / 6);
      const off = (row & 1) * 9;
      const mortar = ((y - 122) % 6 === 0 || (x + off) % 18 === 0) ? -0.34 : 0;
      const grit = (noise(x * 2, y * 2) - 0.5) * 0.14;
      if (y < 126 && (x < 44 || x > 120) && noise(x, y) > 0.35) {
        return pick(MS, 0.55 - (y - 122) * 0.1 + grit, x, y, 0.2);
      }
      return pick(ST, 0.56 - (y - 122) * 0.025 + mortar + grit, x, y, 0.24);
    });
    // Weathered timber boat slipway ramp descending into river
    poly([[53, 130], [111, 130], [119, 145], [45, 145]], (x, y) => {
      const plank = ((y - 130) % 4 === 0) ? -0.22 : 0.06;
      const grain = (noise(x, y) - 0.5) * 0.08;
      return pick(WD, 0.58 - (y - 130) * 0.018 + plank + grain, x, y, 0.22);
    });
  }, OUT_S);

  // Shed timber walls & swung-open hinged double barn doors
  commitTo(baseBuf, () => {
    // Vertical board-and-batten siding main walls
    poly([[35, 70], [129, 70], [129, 124], [35, 124]], (x, y) => {
      const seam = ((x - 35) % 9 === 0) ? -0.24 : (((x - 35) % 9 === 1) ? 0.12 : 0);
      const grain = Math.sin(x * 0.65 + noise(Math.floor(x / 9), 2) * 5) * 0.05;
      const eave = y < 78 ? -0.22 * (1 - (y - 70) / 8) : 0;
      return pick(WD, 0.58 + seam + grain + eave - (x - 35) * 0.0014, x, y, 0.25);
    });
    // Gable triangular upper wall
    poly([[82, 36], [129, 72], [35, 72]], (x, y) => {
      const seam = ((x - 35) % 9 === 0) ? -0.24 : 0.05;
      const grain = (noise(x, y) - 0.5) * 0.06;
      return pick(WD, 0.56 + seam + grain, x, y, 0.24);
    });
    // Warmly lit recessed interior doorway cavity
    rect(53, 80, 58, 45, (x, y) => {
      const d = Math.hypot((x - 82) / 34, (y - 88) / 38);
      return pick(BT, clamp((1 - d) * 0.52, 0.0, 0.42), x, y, 0.25);
    });

    // Left swung-open plank barn door with X-brace & strap iron hinges
    poly([[28, 82], [53, 80], [53, 125], [28, 122]], (x, y) => {
      const frame = x < 32 || x > 49 || y < 84 || y > 120;
      const plank = (x % 5 === 0) ? -0.15 : 0.04;
      return pick(WD, frame ? 0.36 : 0.64 + plank, x, y, 0.22);
    });
    line(31, 86, 49, 118, WD[1], 3.0);
    line(31, 118, 49, 86, WD[1], 3.0);
    rect(46, 90, 7, 3, ST[3]); rect(46, 112, 7, 3, ST[3]);

    // Right swung-open plank barn door
    poly([[111, 80], [136, 82], [136, 122], [111, 125]], (x, y) => {
      const frame = x < 115 || x > 132 || y < 84 || y > 120;
      const plank = (x % 5 === 0) ? -0.15 : 0.04;
      return pick(WD, frame ? 0.32 : 0.54 + plank, x, y, 0.22);
    });
    line(133, 86, 115, 118, WD[1], 3.0);
    line(133, 118, 115, 86, WD[1], 3.0);
    rect(111, 90, 7, 3, ST[2]); rect(111, 112, 7, 3, ST[2]);
  }, OUT_W);

  // Centerpiece unfinished clinker-built amber wooden boat peeking out!
  commitTo(baseBuf, () => {
    // Timber support trestles
    rect(58, 123, 7, 9, WD[1]);
    rect(99, 123, 7, 9, WD[1]);
    // Outer sweeping curved amber cedar hull planks
    poly([[55, 104], [109, 104], [104, 125], [82, 134], [60, 125]], (x, y) => {
      const u = (x - 82) / 27;
      // Dark interior cavity with bent oak boat ribs
      if (y < 110 + (1 - Math.abs(u)) * 4) {
        const rib = (Math.abs(x - 82) === 10 || Math.abs(x - 82) === 19);
        return rib ? BT[3] : BT[0];
      }
      const strake = ((y - 108) % 4 === 0) ? -0.18 : 0.06;
      const lit = 0.72 - Math.abs(u) * 0.28 - (y - 110) * 0.015 + strake;
      return pick(BT, lit, x, y, 0.24);
    });
    // Sculpted projecting wooden stempost / bow
    poly([[82, 93], [89, 109], [82, 134], [75, 109]], (x, y) => {
      const lit = x <= 82 ? 0.80 : 0.44;
      return pick(BT, lit - (y - 93) * 0.008, x, y, 0.18);
    });
    // Bright sunlit gunwale rails & keel ridge highlight
    line(55, 104, 82, 93, BT[7], 2.2);
    line(109, 104, 82, 93, BT[5], 2.0);
    line(82, 94, 82, 132, BT[7], 1.6);
    // Scattered wood-shaving pile & coiled mooring rope by doorway
    ellipse(49, 127, 5.2, 3.0, () => WD[7]);
    ellipse(115, 127, 5.8, 3.4, (x, y, u, v) => Math.hypot(u, v) < 0.45 ? WD[1] : WD[5]);
  }, OUT_W);

  // Steep pitched slate-blue shingle roof
  commitTo(baseBuf, () => {
    poly([[82, 31], [142, 73], [135, 80], [82, 43], [29, 80], [22, 73]], (x, y) => {
      const dist = Math.abs(x - 82) / 60;
      const row = Math.floor((y - 31) / 6);
      const tileEdge = ((y - 31) % 6 === 5 || (x + row * 7) % 13 === 0) ? -0.24 : 0.08;
      const tileVar = (noise(Math.floor((x + row * 7) / 13), row) - 0.5) * 0.12;
      const sideLit = x < 82 ? 0.16 : -0.10;
      return pick(RF, 0.54 + sideLit + tileEdge + tileVar - dist * 0.08, x, y, 0.24);
    });
    // Crisp ridge cap & sunlit left bargeboard trim
    line(24, 73, 82, 31, RF[6], 2.4);
    ellipse(82, 33, 5.2, 3.6, () => RF[5]);
  }, OUT_R);

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    const vaneCos = Math.cos(ph);

    buf.set(baseBuf);

    // Gently rippling teal river water peeking along slipway edges
    for (let x = 32; x <= 132; x++) {
      if (x > 46 && x < 118) continue;
      for (let y = 138; y <= 143; y++) {
        const w = Math.sin(x * 0.25 + ph * 2 + y * 0.5);
        buf[y * N + x] = y > 141 ? WT[0] : (w > 0.45 ? WT[4] : (w > -0.1 ? WT[2] : WT[1]));
      }
    }

    // Small glowing attic gable round porthole
    commitTo(buf, () => {
      ellipse(82, 57, 7.2, 7.2, (x, y, u, v, d2) => {
        if (Math.hypot(u, v) > 0.72) return WD[1];
        return glow > 0.42 ? pick(LT, 0.65 + (1 - d2) * 0.35, x, y, 0.15) : LT[1];
      });
      line(77, 57, 87, 57, WD[1], 1.2);
      line(82, 52, 82, 62, WD[1], 1.2);
    }, OUT_W);

    // Swaying hanging workshop lantern under eaves
    const swing = Math.sin(ph) * 2.5;
    const lx = 82 + swing, ly = 79;
    commitTo(buf, () => {
      line(82, 69, lx, ly - 5, ST[1], 1.2);
      ellipse(lx, ly + 2, 7.5 + glow * 1.8, 7.5 + glow * 1.8, (x, y, u, v, d2) => {
        const d = Math.sqrt(d2);
        if (d < 0.42) return LT[4];
        if (d < 0.72) return LT[2];
        return LT[1];
      });
      rect(Math.round(lx) - 3, Math.round(ly) - 5, 6, 2, ST[2]);
    }, OUT_S);

    // Spinning roof weathervane arrow
    commitTo(buf, () => {
      line(82, 30, 82, 18, ST[3], 1.8);
      const half = Math.max(2, Math.round(Math.abs(vaneCos) * 16));
      line(82 - half, 22, 82 + half, 22, BT[5], 2.0);
      if (vaneCos >= 0) {
        line(82 + half - 3, 19, 82 + half, 22, LT[2], 1.5);
        line(82 + half - 3, 25, 82 + half, 22, LT[2], 1.5);
        rect(82 - half - 1, 20, 3, 4, ST[4]);
      } else {
        line(82 - half + 3, 19, 82 - half, 22, LT[2], 1.5);
        line(82 - half + 3, 25, 82 - half, 22, LT[2], 1.5);
        rect(82 + half - 2, 20, 3, 4, ST[4]);
      }
      ellipse(82, 18, 2.4, 2.4, () => LT[2]);
    }, OUT_S);

    // Warm lantern sparkle kissing boat bow
    if (glow > 0.65) {
      ellipse(72, 114, 2.0, 2.0, () => LT[3]);
      ellipse(91, 113, 1.5, 1.5, () => LT[2]);
    }
  }

  return function(frame = 0) {
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return riverside_boatbuilder_shed_hi;
},
function(){
const mercury_liquid_splash_fx_hi = (() => {
  // 銀の水滴が王冠状に弾ける金属波 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.22) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }

  const HG = ramp("#192133", "#2b3852", "#415273", "#5f7599", "#829bbf", "#a8c0db", "#ccdcf0", "#e8f2fc", "#ffffff");
  const SKY_C = rgb("#7fc9ff");
  const SKY_V = rgb("#c9bdff");
  const OUT_S = rgb("#1b253b");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function commit(draw, edgeCol = OUT_S) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) buf[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function drawDrop(cx, cy, r) {
    if (r < 1.8) return;
    commit(() => {
      ellipse(cx, cy, r, r * 1.06, (x, y, u, v, d2) => {
        const z = Math.sqrt(Math.max(0, 1 - d2));
        // Mirror chrome horizon stripe + sky white upper reflection
        const horizon = Math.abs(v - 0.14) < 0.18 ? -0.45 : 0;
        if (u < -0.08 && v < -0.16 && d2 < 0.45) return HG[8];
        if (v > 0.34 && u > 0.08) return SKY_C;
        if (v > 0.45 && u < -0.2) return SKY_V;
        const lit = clamp(0.46 + 0.56 * (-0.42 * u - 0.5 * v + 0.64 * z) + horizon, 0, 1);
        return pick(HG, lit, x, y, 0.18);
      });
      px(cx - r * 0.35, cy - r * 0.35, HG[8]);
    }, OUT_S);
  }

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    commit(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) < r * 0.45 ? HG[8] : SKY_C);
        px(x, y + i, Math.abs(i) < r * 0.45 ? HG[8] : SKY_C);
      }
    }, OUT_S);
  }

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const flare = 1.0 + Math.sin(ph) * 0.085;
    const cx = 82, baseY = 119;

    // 1. Rippling liquid mercury base puddle
    commit(() => {
      const rx = 48.0 * flare, ry = 16.0;
      const irx = 1 / rx, iry = 1 / ry;
      for (let y = Math.floor(baseY + 2 - ry); y <= Math.ceil(baseY + 2 + ry); y++) {
        const v = (y - (baseY + 2)) * iry;
        const v2 = v * v;
        if (v2 > 1) continue;
        const span = Math.floor(rx * Math.sqrt(1 - v2));
        const horizon = v < -0.12 ? 0.18 : -0.14;
        for (let x = cx - span; x <= cx + span; x++) {
          const u = (x - cx) * irx;
          const r = Math.sqrt(u * u + v2);
          const ring = Math.sin(r * 15 - ph * 2);
          if (r > 0.88 && v > 0.12) px(x, y, HG[0]);
          else if (ring > 0.72 && r < 0.84) px(x, y, v < 0 ? HG[8] : SKY_C);
          else px(x, y, pick(HG, 0.50 + ring * 0.28 - u * 0.15 + horizon, x, y, 0.22));
        }
      }
    }, OUT_S);

    // 2. Concave rear inner wall of liquid metal crown (precomputed row widths)
    commit(() => {
      for (let y = 66; y <= baseY - 4; y++) {
        const h = (baseY - 4 - y) / 49;
        const halfW = (24 + h * Math.sqrt(h) * 26) * flare;
        const invHW = 1 / halfW;
        const rowShade = 0.18 + 0.34 * (1 - h * 0.28);
        const xStart = Math.floor(cx - halfW), xEnd = Math.ceil(cx + halfW);
        for (let x = xStart; x <= xEnd; x++) {
          const u = (x - cx) * invHW;
          const backArc = Math.sin(u * 1.5708);
          const wave = Math.abs(Math.sin(u * 4.5 + ph * 0.25));
          const rimY = 76 - wave * Math.sqrt(wave) * 18 + backArc * backArc * 1.4 + (1 - Math.cos(u * 1.4)) * 5.5;
          if (y < rimY) continue;
          const rimDist = y - rimY;
          if (rimDist < 3.2) px(x, y, u < 0 ? HG[8] : HG[6]);
          else px(x, y, pick(HG, rowShade - u * 0.18, x, y, 0.22));
        }
      }
    }, OUT_S);

    // 3. Sculpted front chrome splash crown sweeping up into graceful prongs
    commit(() => {
      for (let y = 60; y <= baseY + 8; y++) {
        const h = Math.max(0, (baseY + 8 - y) / 60);
        const halfW = (30 + h * Math.sqrt(h) * 25) * flare;
        const invHW = 1 / halfW;
        const dy88 = (y - 88) * 0.17;
        const xStart = Math.floor(cx - halfW), xEnd = Math.ceil(cx + halfW);
        for (let x = xStart; x <= xEnd; x++) {
          const u = (x - cx) * invHW;
          const c2 = Math.abs(Math.cos(u * 6.2832));
          const spike = c2 * c2 * Math.sqrt(c2);
          const cu = Math.cos(u * 1.35);
          const rimY = 85 + cu * 8.5 - spike * 26 * flare + Math.sin(ph + u * 3) * 1.8;
          if (y < rimY) continue;
          const edge = y - rimY;
          if (edge < 3.2) { px(x, y, HG[8]); continue; }
          if (u > -0.40 && u < -0.18 && edge < 20) { px(x, y, HG[8]); continue; }
          const horizon = Math.abs(y - (99 + u * 5.5 + Math.sin(u * 3.0) * 1.5));
          if (horizon < 3.4) px(x, y, pick(HG, 0.12 + horizon * 0.08, x, y, 0.2));
          else if (u > 0.32 && y > 96 && bd(x, y) > 0.55) px(x, y, SKY_C);
          else if (u < -0.52 && y > 96 && bd(x, y) > 0.6) px(x, y, SKY_V);
          else {
            const curvBand = Math.sin(dy88 - u * 1.6) * 0.28 + Math.cos(u * 4.2 + ph * 0.4) * 0.16;
            px(x, y, pick(HG, 0.54 + 0.32 * cu + curvBand - u * 0.14, x, y, 0.22));
          }
        }
      }
      // Glossy spherical chrome beads perched on each crown tip
      const tips = [[-46, 63], [-26, 60], [0, 67], [26, 60], [46, 63]];
      for (let i = 0; i < tips.length; i++) {
        const [tx, ty] = tips[i];
        const wob = Math.sin(ph + i * 1.1) * 1.8;
        ellipse(cx + tx * flare, ty + wob, 4.8, 4.8, (x, y, u, v, d2) => {
          if (u < -0.1 && v < -0.15 && d2 < 0.5) return HG[8];
          return pick(HG, clamp(0.5 - 0.3 * u - 0.35 * v, 0, 1), x, y, 0.16);
        });
      }
    }, OUT_S);

    // 4. Seven bouncing spherical mercury droplets erupting skyward
    const drops = [
      { bx: -43, by: 56, vx: -11, vy: -20, r: 6.6, off: 0 },
      { bx: -26, by: 51, vx: -8,  vy: -25, r: 7.2, off: 12 },
      { bx: 0,   by: 47, vx: 0,   vy: -22, r: 8.0, off: 24 },
      { bx: 26,  by: 51, vx: 8,   vy: -25, r: 7.2, off: 36 },
      { bx: 43,  by: 56, vx: 11,  vy: -20, r: 6.6, off: 18 },
      { bx: -14, by: 44, vx: -6,  vy: -18, r: 5.2, off: 30 },
      { bx: 14,  by: 44, vx: 6,   vy: -18, r: 5.2, off: 6 }
    ];
    for (const d of drops) {
      const k = ((t + d.off) % P) / P;
      const dx = cx + d.bx * flare + d.vx * k;
      const dy = d.by + d.vy * k + 32 * k * k;
      const rad = d.r * (1 - k * 0.50);
      if (dy > 24 && dy < 95) drawDrop(dx, dy, rad);
    }

    // 5. Crisp specular metal glints
    const s1 = Math.max(0, Math.sin(((t - 4) / 10) * Math.PI));
    const s2 = Math.max(0, Math.sin(((t - 22) / 10) * Math.PI));
    const s3 = Math.max(0, Math.sin(((t - 38) / 10) * Math.PI));
    if (t >= 4 && t <= 14) sparkle(44, 52, s1 * 7.2);
    if (t >= 22 && t <= 32) sparkle(116, 48, s2 * 7.2);
    if (t >= 38 && t <= 48) sparkle(82, 104, s3 * 6.5);
  }

  return function(frame = 0) {
    buf.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mercury_liquid_splash_fx_hi;
},
function(){
const crystal_lattice_cube_hi = (() => {
  // 球と棒で組んだ食塩の結晶格子 164px・12fps・48コマ
  const N = 164, P = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  let cur = buf, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  function ramp(...list) { return list.map(rgb); }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bd(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pick(r, v, x, y, amt = 0.25) {
    const i = Math.floor(clamp(v, 0, 1) * (r.length - 1) + (bd(x, y) - 0.5) * amt + 0.5);
    return r[clamp(i, 0, r.length - 1)];
  }

  const VIO = ramp("#240942", "#3e136e", "#5d1f9e", "#8034c7", "#a655e8", "#c785ff", "#e2baff", "#f7e8ff", "#ffffff");
  const GRN = ramp("#07331a", "#0f572b", "#1a803e", "#2aad52", "#4bd66c", "#82f291", "#befcc2", "#e8ffea", "#ffffff");
  const ROD = ramp("#263245", "#43536b", "#667994", "#8ea3bf", "#bad0e6", "#e0eeff", "#ffffff");
  const GL = ramp("#ffe466", "#ffffff");
  const OUT_V = rgb("#210c38"), OUT_G = rgb("#0a2e19"), OUT_R = rgb("#1f2a3b");

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x > N - 5 || y > N - 5) return;
    if (!c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ellipse(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d2 = u * u + v * v;
        if (d2 <= 1.0) px(x, y, fn(x, y, u, v, d2));
      }
    }
  }
  function capsule(x0, y0, x1, y1, r0, r1, fn) {
    const pad = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - pad); y <= Math.ceil(Math.max(y0, y1) + pad); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - pad); x <= Math.ceil(Math.max(x0, x1) + pad); x++) {
        const s = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
        const ex = x - (x0 + dx * s), ey = y - (y0 + dy * s);
        const r = r0 + (r1 - r0) * s;
        const d2 = ex * ex + ey * ey;
        if (d2 <= r * r) {
          const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
          px(x, y, fn(x, y, s, ex / r, ey / r, nz));
        }
      }
    }
  }
  function commit(draw, edgeCol) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = buf;
    if (bx1 < bx0) return;
    const x0 = Math.max(3, bx0 - 2), y0 = Math.max(3, by0 - 2);
    const x1 = Math.min(N - 4, bx1 + 2), y1 = Math.min(N - 4, by1 + 2);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { buf[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) buf[i] = edgeCol;
      }
    }
    for (let y = by0; y <= by1; y++) tmp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Alternating ionic cube lattice vertices (Na+ purple, Cl- green)
  const VERTS = [];
  for (let x = -1; x <= 1; x += 2) {
    for (let y = -1; y <= 1; y += 2) {
      for (let z = -1; z <= 1; z += 2) {
        VERTS.push({ x, y, z, kind: ((x + 1) / 2 + (y + 1) / 2 + (z + 1) / 2) & 1 });
      }
    }
  }
  const BONDS = [];
  for (let i = 0; i < VERTS.length; i++) {
    for (let j = i + 1; j < VERTS.length; j++) {
      const md = Math.abs(VERTS[i].x - VERTS[j].x) + Math.abs(VERTS[i].y - VERTS[j].y) + Math.abs(VERTS[i].z - VERTS[j].z);
      if (md === 2) BONDS.push([i, j]);
    }
  }

  function sparkle(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    commit(() => {
      for (let i = -r; i <= r; i++) {
        px(x + i, y, Math.abs(i) < r * 0.45 ? GL[1] : GL[0]);
        px(x, y + i, Math.abs(i) < r * 0.45 ? GL[1] : GL[0]);
      }
    }, OUT_R);
  }

  function art(t) {
    const ph = (t / P) * Math.PI * 2;
    const yaw = 0.62 + Math.sin(ph) * 0.42;
    const pitch = 0.48 + Math.cos(ph) * 0.24;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    const cp = Math.cos(pitch), sp = Math.sin(pitch);

    // Orbiting key light vector so specular sheen rolls smoothly across spheres
    const lx = -0.46 + Math.cos(ph) * 0.26;
    const ly = -0.56 + Math.sin(ph) * 0.14;
    const lz = 0.68;

    const half = 29.0;
    const pts = VERTS.map(v => {
      const x0 = v.x * half, y0 = v.y * half, z0 = v.z * half;
      const x1 = x0 * cy - z0 * sy;
      const z1 = x0 * sy + z0 * cy;
      const y2 = y0 * cp - z1 * sp;
      const z2 = y0 * sp + z1 * cp;
      const persp = 270 / (270 - z2 * 0.85);
      return {
        sx: 82 + x1 * persp,
        sy: 82 + y2 * persp,
        z: z2,
        persp,
        kind: v.kind
      };
    });

    // Depth-sort all bonds and spheres back-to-front
    const list = [];
    for (const [i, j] of BONDS) list.push({ t: 0, i, j, z: (pts[i].z + pts[j].z) * 0.5 });
    for (let i = 0; i < pts.length; i++) list.push({ t: 1, i, z: pts[i].z });
    list.sort((a, b) => a.z - b.z);

    for (const it of list) {
      if (it.t === 0) {
        const a = pts[it.i], b = pts[it.j];
        const depth = clamp(it.z / 62, -1, 1) * 0.2;
        const rad = 4.6 * ((a.persp + b.persp) * 0.5);
        commit(() => {
          capsule(a.sx, a.sy, b.sx, b.sy, rad, rad, (x, y, s, ux, uy, nz) => {
            // Subtle darker socket collars near both ends + brushed chrome highlight stripe
            const collar = (s < 0.26 || s > 0.74) ? -0.18 : 0;
            const lit = clamp(0.42 + 0.46 * nz - 0.34 * ux - 0.34 * uy + depth + collar, 0, 1);
            return pick(ROD, lit, x, y, 0.2);
          });
        }, OUT_R);
      } else {
        const p = pts[it.i];
        const rmp = p.kind === 0 ? VIO : GRN;
        const outC = p.kind === 0 ? OUT_V : OUT_G;
        const rad = (p.kind === 0 ? 13.8 : 15.6) * p.persp;
        const depth = clamp(p.z / 58, -1, 1) * 0.16;
        commit(() => {
          ellipse(p.sx, p.sy, rad, rad, (x, y, u, v, d2) => {
            const z = Math.sqrt(Math.max(0, 1 - d2));
            const ndotl = Math.max(0, u * lx + v * ly + z * lz);
            // Glossy sphere bounce light along lower-right rim
            const bounce = d2 > 0.58 && u > 0.1 && v > 0.1 ? 0.16 : 0;
            const hx = u - lx * 0.62, hy = v - ly * 0.62;
            const specDist = hx * hx + hy * hy;
            if (specDist < 0.048 && z > 0.55) return rmp[8];
            if (specDist < 0.13 && z > 0.48) return rmp[7];
            const lit = clamp(0.20 + 0.78 * ndotl + bounce + depth, 0, 1);
            return pick(rmp, lit, x, y, 0.24);
          });
          // Soft bottom-right Fresnel specular dot
          ellipse(p.sx + rad * 0.42, p.sy + rad * 0.42, rad * 0.16, rad * 0.12, () => rmp[6]);
        }, outC);
      }
    }

    // Orbiting metallic luster sparkles on leading vertices
    const sparkFn = (at, ni) => {
      const k = (t - at + P) % P;
      if (k < 10) {
        const r = [0, 2, 5, 7, 5, 3, 2, 0, 0, 0][k];
        if (r >= 2) sparkle(pts[ni].sx - 8, pts[ni].sy - 8, r);
      }
    };
    sparkFn(6, 0);
    sparkFn(28, 7);
  }

  return function(frame = 0) {
    buf.fill(0);
    art(((Math.floor(frame) % P) + P) % P);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_lattice_cube_hi;
}
]);
