window.pixelBatch("7131-mono",[
function(){
const ceramic_sleeping_cat_pot_mono = (() => {
  // 眠る白猫型の小さな多肉鉢飾り　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn, rot = 0) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const R = Math.ceil(Math.max(rx, ry)) + 2;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const u = (dx * ca + dy * sa) / rx;
        const v = (-dx * sa + dy * ca) / ry;
        const d = u * u + v * v;
        if (d > 1.03) continue;
        const c = typeof fn === "function" ? fn(x, y, u, v, d) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  // Fast cross+diag outline for high fps
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      const row = y * N;
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = row + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
            (e >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N] ||
              tmp[i - N - 1] || tmp[i - N + 1] || tmp[i + N - 1] || tmp[i + N + 1])) ||
            (e >= 3 && (tmp[i - 3] || tmp[i + 3] || tmp[i - 3 * N] || tmp[i + 3 * N] ||
              tmp[i - 2 * N - 1] || tmp[i - 2 * N + 1] || tmp[i + 2 * N - 1] || tmp[i + 2 * N + 1] ||
              tmp[i - N - 2] || tmp[i - N + 2] || tmp[i + N - 2] || tmp[i + N + 2]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }

  function drawLeaf(ox, oy, ang, len, wid, darkLeaf) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      const steps = Math.ceil(len * 2.2);
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const along = t * len;
        const w = Math.sin(Math.pow(t, 0.72) * Math.PI) * wid;
        for (let s = -Math.ceil(w); s <= Math.ceil(w); s += 0.7) {
          const x = ox + along * ca - s * sa;
          const y = oy + along * sa + s * ca;
          const rx = Math.round(x), ry = Math.round(y);
          let c = W;
          if (t > 0.85) {
            // Subtle shaded succulent tip edge
            c = bayer(rx, ry) < 0.32 ? K : W;
          } else {
            const side = s / (w + 0.5);
            const dens = (darkLeaf ? 0.44 : 0.28) + (1 - t) * 0.22 + (side > 0.15 ? 0.22 : 0);
            c = (bayer(rx, ry) < dens || (darkLeaf && side > 0.2 && hatch(rx, ry, 4, 1, 1, 1))) ? K : W;
          }
          px(x, y, c);
        }
      }
      // Crisp lit central leaf ridge
      for (let i = 6; i < len - 5; i += 1.2) {
        px(ox + i * ca - 1.1 * sa, oy + i * sa + 1.1 * ca, W);
        px(ox + i * ca - 2.0 * sa, oy + i * sa + 2.0 * ca, W);
      }
    }, K, 2);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const breath = Math.sin(ph);
    const sw = breath * 0.08;
    const lift = breath * 1.6;

    // Ground cast hatched shadow
    for (let y = 123; y <= 139; y++) {
      for (let x = 22; x <= 136; x++) {
        const d = ((x - 79) / 55) ** 2 + ((y - 131) / 7.5) ** 2;
        if (d <= 1 && (d < 0.42 || hatch(x, y, 4, 0, 1, 2) || bayer(x, y) < 0.5)) px(x, y, K);
      }
    }

    // 1. Back rim of planter hole & dark stippled potting soil
    part(() => {
      ell(93, 73, 31, 12.2, (x, y, u, v) => bayer(x, y) < (0.14 + Math.max(0, v) * 0.25) ? K : W);
      ell(93, 73, 25.5, 9.2, (x, y) => (hatch(x, y, 3, 1, 1, 1) || bayer(x, y) < 0.78) ? K : W);
    }, K, 2);

    // 2. Lush breathing rosette of plump succulent leaves
    drawLeaf(83, 68, -2.08 + sw, 33, 9.8, true);
    drawLeaf(103, 68, -0.96 - sw, 33, 9.8, true);
    drawLeaf(93, 66, -1.55 + sw * 0.6, 35, 10.6, false);

    drawLeaf(88, 71 - lift * 0.4, -2.44 + sw * 1.1, 31, 9.2, false);
    drawLeaf(98, 71 - lift * 0.4, -0.62 - sw * 1.1, 31, 9.2, false);
    drawLeaf(90, 70 - lift * 0.6, -1.92 + sw * 0.8, 28, 8.8, true);
    drawLeaf(96, 70 - lift * 0.6, -1.20 - sw * 0.8, 28, 8.8, true);

    // Central bud pearl
    part(() => {
      ell(93, 63 - lift * 0.8, 7.6, 6.2, (x, y, u, v) => (v > 0.25 && bayer(x, y) < 0.42) ? K : W);
      ell(91, 61 - lift * 0.8, 2.5, 1.8, W);
    }, K, 2);

    // 3. Glossy white porcelain curled cat body
    part(() => {
      ell(91, 101, 43.5, 27.5, (x, y, u, v, d) => {
        // Porcelain stays crisp clean white on top-left, soft cool halftone shading underneath & right
        const dens = Math.max(0, u * 0.34 + v * 0.56 - 0.14) + (d > 0.82 && v > 0 ? 0.28 : 0);
        if (dens > 0.62) return (hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < 0.68) ? K : W;
        return bayer(x, y) < dens ? K : W;
      });
      // Flat ceramic base bevel
      for (let y = 117; y <= 126; y++) {
        for (let x = 40; x <= 126; x++) {
          const d = ((x - 83) / 45) ** 2;
          if (d > 1) continue;
          const dens = y > 123 ? 0.72 : (x > 80 ? 0.34 : 0.18);
          px(x, y, bayer(x, y) < dens ? K : W);
        }
      }
      // Front lip of back planter opening carved crisply
      for (let dx = -28; dx <= 28; dx++) {
        const rimY = 76 + Math.sqrt(Math.max(0, 1 - (dx / 29.5) ** 2)) * 6.5;
        px(93 + dx, rimY - 1, K);
        px(93 + dx, rimY, W);
        px(93 + dx, rimY + 1, W);
        px(93 + dx, rimY + 2, K);
      }
      // Porcelain glossy highlight slash on curved back
      seg(111, 86, 122, 95, K, 1);
      seg(109, 87, 120, 96, W, 5);
      ell(124, 100, 2.5, 2.0, W);
    }, K, 3);

    // 4. Tail curled gracefully around right hip
    part(() => {
      seg(127, 109, 132, 118, W, 10);
      seg(132, 118, 114, 126, W, 10);
      seg(114, 126, 101, 124, W, 8);
      // Shaded underside of tail
      seg(131, 121, 114, 129, (x, y) => bayer(x, y) < 0.45 ? K : W, 3);
      seg(124, 114, 118, 122, W, 2);
    }, K, 3);

    // 5. Sleeping white cat head & ears (left)
    part(() => {
      // Far right ear
      poly([[49, 73], [59, 49], [69, 70]], (x, y) => bayer(x, y) < (x > 60 ? 0.25 : 0.08) ? K : W);
      poly([[55, 68], [59, 56], [64, 68]], (x, y) => hatch(x, y, 3, 1, 1, 1) ? K : W);
      // Near left ear
      poly([[23, 80], [29, 54], [46, 73]], (x, y) => bayer(x, y) < 0.06 ? K : W);
      poly([[29, 75], [31, 61], [40, 72]], (x, y) => (bayer(x, y) < 0.24) ? K : W);
      // Plump rounded head
      ell(46, 91, 26.2, 22.8, (x, y, u, v, d) => {
        const dens = Math.max(0, u * 0.26 + v * 0.44 - 0.16) + (d > 0.85 && (u > 0.2 || v > 0.2) ? 0.2 : 0);
        return bayer(x, y) < dens ? K : W;
      });
      // Soft porcelain highlight oval on forehead
      ell(37, 79, 6.8, 3.8, W, -0.4);
    }, K, 3);

    // Peaceful sleeping face details (closed U-curve eyelashes, delicate nose & smile, stippled rosy cheeks)
    // Left closed eye
    seg(28, 91, 31, 94, K, 2);
    seg(31, 94, 38, 94, K, 2);
    seg(38, 94, 40, 91, K, 2);
    px(27, 92, K); px(41, 92, K);
    // Right closed eye
    seg(47, 91, 50, 94, K, 2);
    seg(50, 94, 57, 94, K, 2);
    seg(57, 94, 59, 91, K, 2);
    px(46, 92, K); px(60, 92, K);
    // Stippled blush ovals
    ell(29, 99, 4.6, 2.7, (x, y) => ((x + y) % 3 === 0 && bayer(x, y) < 0.45) ? K : W);
    ell(57, 99, 4.6, 2.7, (x, y) => ((x + y) % 3 === 0 && bayer(x, y) < 0.45) ? K : W);
    // Tiny nose & smiling mouth
    ell(43.5, 96.5, 2.0, 1.4, K);
    seg(43.5, 98, 40, 101, K, 1);
    seg(43.5, 98, 47, 101, K, 1);
    seg(39, 100.5, 38, 99, K, 1);
    seg(48, 100.5, 49, 99, K, 1);

    // 6. Tucked front paw beneath cheek
    part(() => {
      ell(48, 120, 12.2, 7.2, (x, y, u, v) => bayer(x, y) < Math.max(0, v * 0.48 + u * 0.12) ? K : W);
      seg(43, 121, 43, 125, K, 2);
      seg(50, 121, 50, 125, K, 2);
    }, K, 2);

    // 7. Sparkling dewdrop on succulent leaf & peaceful rising sleep pearl
    const dew = f % 48;
    if (dew >= 7 && dew < 17) {
      const r = [0, 2, 4, 5, 5, 4, 3, 2, 1, 0][dew - 7];
      const dx = 80, dy = 48 - Math.round(lift);
      if (r >= 1) {
        part(() => {
          for (let i = -r; i <= r; i++) { px(dx + i, dy, W); px(dx, dy + i, W); }
        }, K, 1);
      }
    }
    const g2 = (f + 24) % 48;
    if (g2 >= 4 && g2 < 12) {
      const r = [0, 2, 3, 4, 3, 2, 1, 0][g2 - 4];
      if (r >= 1) {
        part(() => {
          for (let i = -r; i <= r; i++) { px(39 + i, 78, W); px(39, 78 + i, W); }
        }, K, 1);
      }
    }
    const p1 = f / 48;
    const zy = Math.round(52 - p1 * 28);
    const zx = Math.round(60 + Math.sin(ph * 2) * 4.5);
    if (zy > 18 && p1 < 0.88) {
      part(() => ell(zx, zy, p1 < 0.45 ? 2.4 : 1.5, p1 < 0.45 ? 2.4 : 1.5, W), K, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ceramic_sleeping_cat_pot_mono;
},
function(){
const beekeeping_hive_tool_mono = (() => {
  // 巣枠を起こす赤い養蜂用金属へら　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(5, by0 - e); y <= Math.min(N - 6, by1 + e); y++) {
      const row = y * N;
      for (let x = Math.max(5, bx0 - e); x <= Math.min(N - 6, bx1 + e); x++) {
        const i = row + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
            (e >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N] ||
              tmp[i - N - 1] || tmp[i - N + 1] || tmp[i + N - 1] || tmp[i + N + 1])) ||
            (e >= 3 && (tmp[i - 3] || tmp[i + 3] || tmp[i - 3 * N] || tmp[i + 3 * N] ||
              tmp[i - 2 * N - 1] || tmp[i - 2 * N + 1] || tmp[i + 2 * N - 1] || tmp[i + 2 * N + 1] ||
              tmp[i - N - 2] || tmp[i - N + 2] || tmp[i + N - 2] || tmp[i + N + 2]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
      }
    }, K, 1);
  }

  // Bake ground shadow ellipse once
  const shadowBuf = new Uint32Array(N * N);
  for (let y = 123; y <= 135; y++) {
    for (let x = 36; x <= 116; x++) {
      const d = ((x - 76) / 38) ** 2 + ((y - 129) / 5.2) ** 2;
      if (d <= 1 && (d < 0.42 || hatch(x, y, 4, 0, 1, 2) || bayer(x, y) < 0.45)) shadowBuf[y * N + x] = K;
    }
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const ang = -0.58 + Math.sin(ph) * 0.13;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 76, pivY = 78;
    const shinePos = ((f % 24) / 24) * 44 - 4;
    main.set(shadowBuf);

    function tr(u, v) {
      return [pivX + u * ca - v * sa, pivY + u * sa + v * ca];
    }

    part(() => {
      // Classic flat steel beekeeping hive scraper: flared blade on left, narrow red grip, hanging hole, bold sweeping J-hook on right
      for (let layer = 2; layer >= 0; layer--) {
        const off = layer * 2.6;
        for (let u = -54; u <= 44; u += 1.0) {
          let hw = 9.4;
          if (u < -24) hw = 10.6 + ((-24 - u) / 30) * 6.8;
          else if (u < 24) hw = 9.2 + Math.sin(((u + 24) / 48) * Math.PI) * 1.4;
          else hw = 9.2;

          for (let v = -hw; v <= hw; v += 1.0) {
            const p = tr(u, v);
            const sx = p[0], sy = p[1] + off;
            const hole = (u - 13) ** 2 + v ** 2 < 4.5 ** 2;
            if (hole && layer === 0) continue;
            if (hole && layer > 0) { px(sx, sy, K); continue; }
            if (layer > 0) { px(sx, sy, layer === 1 ? K : K); continue; }

            const isSteel = u < -25 || u > 35;
            const rx = Math.round(sx), ry = Math.round(sy);
            if (isSteel) {
              let dens = 0.18 + (v / hw) * 0.28;
              if (u < -25) {
                const dSh = Math.abs((u + 54) - shinePos);
                if (dSh < 4.2) dens = 0;
                else if (dSh < 8.0) dens *= 0.35;
                if (u < -46) dens = 0; // crisp beveled cutting edge
              }
              const c = (bayer(rx, ry) < dens || (v > hw * 0.35 && hatch(rx, ry, 4, 1, 1, 1))) ? K : W;
              px(sx, sy, c);
            } else {
              // Red enameled mid-shaft with clean upper rim & hatched underside
              if (v < -hw + 2.2) px(sx, sy, W);
              else if (v > hw - 2.4) px(sx, sy, K);
              else {
                const dens = 0.42 + (v / hw) * 0.28;
                const c = (hatch(rx, ry, 4, 0, 1, 1) || (v > 1.5 && hatch(rx, ry, 4, 1, 0, 1)) || bayer(rx, ry) < dens) ? K : W;
                px(sx, sy, c);
              }
            }
          }
        }
      }

      // Crisp hanging hole outline ring
      for (let a = 0; a < Math.PI * 2; a += 0.18) {
        const p = tr(13 + Math.cos(a) * 5.0, Math.sin(a) * 5.0);
        px(p[0], p[1], K);
        if (Math.sin(a) > 0) {
          const p2 = tr(13 + Math.cos(a) * 6.0, Math.sin(a) * 6.0);
          px(p2[0], p2[1], W);
        }
      }

      // Bold sweeping curved J-hook pry end on right (classic hive tool curve)
      for (let t = 0; t <= 36; t += 1.0) {
        const s = t / 36;
        // Curves out then bends smoothly down ~95 degrees with flat pry lip
        const hu = 42 + Math.sin(s * Math.PI * 0.65) * 14.5 - s * 4;
        const hv = 2.0 + s * s * 28.0 + s * 6.0;
        const thick = 8.4 - s * 1.4;
        for (let w = -thick; w <= thick; w += 1.0) {
          const p = tr(hu - w * 0.16, hv);
          const ox = p[0] + w * (-sa);
          const oy = p[1] + w * ca * 0.56;
          const rx = Math.round(ox), ry = Math.round(oy);
          const dens = 0.16 + s * 0.34 + (w > 2 ? 0.24 : 0);
          px(ox, oy, (s > 0.85 || (w < -thick + 2.0)) ? W : (bayer(rx, ry) < dens || (w > 3 && hatch(rx, ry, 3, 1, 1, 1))) ? K : W);
        }
      }

      // Paint transition line between red handle & silver blade
      const s1 = tr(-25, -11), s2 = tr(-25, 11);
      seg(s1[0], s1[1], s2[0], s2[1], K, 2);
      const s3 = tr(-23.2, -11), s4 = tr(-23.2, 11);
      seg(s3[0], s3[1], s4[0], s4[1], W, 2);

      // Glossy beeswax droplets on flared scraper edge
      for (const [wu, wv, wr] of [[-46, -6.5, 4.6], [-44, 1.5, 5.0], [-41, 8.2, 4.0], [-48, -1.5, 3.6]]) {
        const wp = tr(wu, wv);
        ell(wp[0], wp[1], wr, wr * 0.72, (x, y, u, v) => (v > 0.35 || u > 0.35) ? K : W);
        px(wp[0] - 1, wp[1] - 1, W);
      }
      // Small wax drop hanging off tip
      const dr = tr(-56, 3.5);
      ell(dr[0], dr[1], 2.2, 2.2, W);

      // Rivet accents on handle
      for (const ru of [-12, 0]) {
        const p1 = tr(ru, -5.6), p2 = tr(ru, 5.6);
        ell(p1[0], p1[1], 2.0, 2.0, W);
        ell(p2[0], p2[1], 2.0, 2.0, K);
      }
    }, K, 3);

    // Sparkles synchronized with prying oscillation
    const sp1 = tr(-55, -11);
    const k1 = f % 48;
    if (k1 >= 3 && k1 < 15) star(sp1[0], sp1[1], [0, 2, 4, 6, 5, 4, 3, 2, 2, 1, 1, 0][k1 - 3]);
    const sp2 = tr(-47, 4.5);
    const k2 = (f + 22) % 48;
    if (k2 >= 2 && k2 < 12) star(sp2[0], sp2[1], [0, 2, 4, 5, 4, 3, 2, 1, 1, 0][k2 - 2]);
    const sp3 = tr(54, 32);
    const k3 = (f + 36) % 48;
    if (k3 < 10) star(sp3[0], sp3[1], [0, 2, 4, 5, 4, 3, 2, 1, 1, 0][k3]);

    // Lever motion indicator ticks
    const pTip = tr(-62, 0);
    if (Math.cos(ph) > 0.35) {
      seg(pTip[0] - 4, pTip[1] - 6, pTip[0] + 1, pTip[1] - 10, K, 2);
      seg(pTip[0] - 4, pTip[1] - 2, pTip[0] - 1, pTip[1] - 5, K, 1);
    } else if (Math.cos(ph) < -0.35) {
      seg(pTip[0] - 4, pTip[1] + 6, pTip[0] + 1, pTip[1] + 10, K, 2);
      seg(pTip[0] - 4, pTip[1] + 2, pTip[0] - 1, pTip[1] + 5, K, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beekeeping_hive_tool_mono;
},
function(){
const embroidered_obi_sash_mono = (() => {
  // 金糸の丸帯と赤い帯締め　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 5 || y < 5 || x > N - 6 || y > N - 6 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(4, by0 - e); y <= Math.min(N - 5, by1 + e); y++) {
      const row = y * N;
      for (let x = Math.max(4, bx0 - e); x <= Math.min(N - 5, bx1 + e); x++) {
        const i = row + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
            (e >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N] ||
              tmp[i - N - 1] || tmp[i - N + 1] || tmp[i + N - 1] || tmp[i + N + 1])) ||
            (e >= 3 && (tmp[i - 3] || tmp[i + 3] || tmp[i - 3 * N] || tmp[i + 3 * N] ||
              tmp[i - 2 * N - 1] || tmp[i - 2 * N + 1] || tmp[i + 2 * N - 1] || tmp[i + 2 * N + 1] ||
              tmp[i - N - 2] || tmp[i - N + 2] || tmp[i + N - 2] || tmp[i + N + 2]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
      }
    }, K, 1);
  }

  // Pre-compute Seigaiha wave mask & static base obi + cord + knot once at init for ultra-fast frames!
  function seigaiha(x, y) {
    const rw = 32, rh = 16;
    for (let row = 8; row >= 0; row--) {
      const cy = 32 + row * rh;
      const off = (row % 2) * (rw / 2);
      for (let colI = -1; colI <= 6; colI++) {
        const cx = 8 + off + colI * rw;
        const dx = x - cx, dy = y - cy;
        if (dy > 0) continue;
        const d = Math.hypot(dx, dy);
        if (d <= 16.5) {
          return Math.abs(d - 15.0) < 1.55 || Math.abs(d - 10.0) < 1.35 || Math.abs(d - 5.0) < 1.25;
        }
      }
    }
    return false;
  }

  const baseBuf = new Uint32Array(N * N);
  const goldIdx = [];
  const goldX = [];
  const goldV = [];
  const goldSide = [];
  const goldTrim = [];

  ell(78, 121, 56, 5.2, (x, y) => hatch(x, y, 4, 0, 1, 2) ? K : W);
  part(() => {
    for (let x = 42; x <= 114; x++) {
      const u = (x - 78) / 36;
      const h = Math.round((1 - u * u) * 7.5);
      for (let j = 0; j <= h; j++) px(x, 38 - j, (j >= h - 1 || bayer(x, 38 - j) > 0.22) ? W : K);
    }
    for (let x = 15; x <= 140; x++) {
      const u = (x - 77.5) / 62.5;
      const bend = Math.round((1 - u * u) * 5.2);
      const y0 = 43 - bend;
      const y1 = 112 - bend * 0.4;
      for (let y = Math.round(y0); y <= Math.round(y1); y++) {
        const v = (y - y0) / (y1 - y0);
        const sideDark = Math.abs(u) * 0.34;
        if (y <= Math.round(y0) + 3 || y >= Math.round(y1) - 3) {
          px(x, y, W);
          goldIdx.push(y * N + x); goldX.push(x); goldV.push(v); goldSide.push(sideDark); goldTrim.push(1);
          continue;
        }
        if (y === Math.round(y0) + 4 || y === Math.round(y1) - 4) { px(x, y, K); continue; }
        if (seigaiha(x, y + Math.round(u * u * 3.5))) {
          px(x, y, W);
          goldIdx.push(y * N + x); goldX.push(x); goldV.push(v); goldSide.push(sideDark); goldTrim.push(0);
        } else {
          const silk = (y % 4 === 0) ? 0.14 : 0;
          const dens = 0.64 + sideDark * 0.65 - (1 - Math.abs(u)) * 0.14 - silk;
          px(x, y, (dens > 0.86 || (y % 2 === 1 && hatch(x, y, 3, 1, 0, 1)) || bayer(x, y) < dens) ? K : W);
        }
      }
    }
    for (let y = 45; y <= 110; y++) {
      px(16, y, W); px(17, y, W);
      px(139, y, K); px(138, y, W);
    }
  }, K, 3);

  // Also precompute static obijime cord + knot overlay layer (only pixels above/on belt)
  const cordBuf = new Uint32Array(N * N);
  const savedMain = main.slice();
  main.fill(0);
  part(() => {
    for (let x = 15; x <= 140; x++) {
      const u = (x - 77.5) / 62.5;
      const cy = 77 - Math.round((1 - u * u) * 2.8);
      for (let dy = -5; dy <= 5; dy++) {
        const braid = Math.floor((x + dy * 2.2) / 5) % 2 === 0;
        let c = K;
        if (dy === -4 || dy === -3) c = braid ? W : K;
        else if (dy === 0 && braid) c = W;
        else if (Math.abs(dy) === 5) c = K;
        else c = bayer(x, cy + dy) < (0.35 + Math.abs(dy) * 0.12 + Math.abs(u) * 0.25) ? K : W;
        px(x, cy + dy, c);
      }
    }
    ell(78, 75, 14.5, 10.2, (x, y, u, v) => {
      const braid = Math.floor((x - y) / 4) % 2 === 0;
      if (v < -0.35) return W;
      return (braid && bayer(x, y) < 0.72) ? W : K;
    });
    seg(71, 67, 71, 83, W, 3);
    seg(85, 67, 85, 83, W, 3);
    seg(72.5, 67, 72.5, 83, K, 1);
    seg(83.5, 67, 83.5, 83, K, 1);
    ell(78, 75, 6.2, 7.2, (x, y, u, v) => (v < 0.15 && Math.abs(u) < 0.72) ? W : (hatch(x, y, 3, 1, 1, 1) ? K : W));
  }, K, 2);
  const cordIdx = [];
  for (let i = 0; i < N * N; i++) {
    if (main[i]) { cordBuf[i] = main[i]; cordIdx.push(i); }
  }
  baseBuf.set(savedMain);
  const goldB = new Float32Array(goldIdx.length);
  for (let i = 0; i < goldIdx.length; i++) {
    const idx = goldIdx[i];
    goldB[i] = bayer(idx % N, (idx / N) | 0);
  }
  const gLen = goldIdx.length;

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const waveX = (f / 48) * 156;
    main.set(baseBuf);

    // Update shimmering gold-thread wave pixels in ~0.15ms
    for (let i = 0; i < gLen; i++) {
      const x = goldX[i], sd = goldSide[i];
      if (goldTrim[i]) {
        const g = Math.sin((x - waveX) * 0.08);
        main[goldIdx[i]] = (g > -0.25 && sd < 0.3) || goldB[i] > sd ? W : K;
      } else {
        const dWave = Math.sin(((x - waveX) / 156) * Math.PI * 4 - goldV[i] * 1.2);
        const bright = dWave > -0.15 ? 0.92 : 0.66;
        main[goldIdx[i]] = goldB[i] < (bright - sd * 0.5) ? W : K;
      }
    }
    for (let i = 0; i < cordIdx.length; i++) {
      const p = cordIdx[i];
      main[p] = cordBuf[p];
    }

    // Swaying braided tassel cords
    const sway = Math.sin(ph) * 2.2;
    part(() => {
      const lx = 55 + sway * 0.6;
      for (let j = 0; j < 39; j++) {
        const wx = lx - j * 0.36, wy = 82 + j;
        if (j < 6) seg(wx - 2, wy, wx + 2, wy, W, 2);
        else if (j < 33) { seg(wx - 3, wy, wx + 3, wy, (j % 3 === 0) ? W : K, 1); px(wx - 1, wy, W); }
        else for (let s = -4; s <= 4; s += 2) px(wx + s * (j - 30) * 0.18, wy, (s % 4 === 0) ? W : K);
      }
      const rx = 100 + sway * 0.6;
      for (let j = 0; j < 39; j++) {
        const wx = rx + j * 0.36, wy = 82 + j;
        if (j < 6) seg(wx - 2, wy, wx + 2, wy, W, 2);
        else if (j < 33) { seg(wx - 3, wy, wx + 3, wy, (j % 3 === 0) ? W : K, 1); px(wx + 1, wy, W); }
        else for (let s = -4; s <= 4; s += 2) px(wx + s * (j - 30) * 0.18, wy, (s % 4 === 0) ? W : K);
      }
    }, K, 2);

    // Sparkling diamond glints sweeping left -> right
    const spots = [[34, 58], [62, 96], [98, 53], [122, 91], [50, 92], [112, 65]];
    for (let i = 0; i < spots.length; i++) {
      const [sx, sy] = spots[i];
      const t = (f - i * 8 + 48) % 48;
      if (t < 9) star(sx, sy, [0, 2, 4, 6, 5, 4, 2, 1, 0][t]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return embroidered_obi_sash_mono;
},
function(){
const fortune_stick_shaker_play_mono = (() => {
  // シャカシャカ振る六角おみくじ遊び　12fps・48コマ（文字なし）
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const r2 = e * e + 0.5;
    for (let y = Math.max(5, by0 - e); y <= Math.min(N - 6, by1 + e); y++) {
      for (let x = Math.max(5, bx0 - e); x <= Math.min(N - 6, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && tmp[ny * N + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
      }
    }, K, 1);
  }

  function scene(f) {
    let tilt = 0.28, shakeX = 0, shakeY = 0, stickOut = 13, showLines = false;
    if (f < 24) {
      const s = Math.sin((f / 4) * Math.PI);
      tilt = 0.28 + s * 0.14;
      shakeX = s * 3.0;
      shakeY = Math.sin((f / 4) * Math.PI * 2) * 5.2;
      stickOut = 13 + Math.max(0, Math.sin((f / 4) * Math.PI * 2)) * 2.5;
      showLines = Math.abs(Math.cos((f / 4) * Math.PI)) > 0.35;
    } else if (f < 31) {
      const p = (f - 24) / 7;
      const ease = 1 - (1 - p) * (1 - p);
      tilt = 0.28 + ease * 0.20;
      shakeY = -ease * 2.5;
      stickOut = 13 + ease * 21;
    } else if (f < 41) {
      tilt = 0.48;
      shakeY = -2.5;
      stickOut = 34;
    } else {
      const p = (f - 41) / 7;
      tilt = 0.48 - p * 0.20;
      shakeY = -2.5 * (1 - p);
      stickOut = 34 - p * 21;
    }

    const cx = 71 + shakeX, cy = 91 + shakeY;
    const ca = Math.cos(tilt), sa = Math.sin(tilt);
    function tr(u, v) {
      return [cx + u * ca - v * sa, cy + u * sa + v * ca];
    }

    // 1. Emerging bamboo fortune stick (painted dark band near tip, no text)
    if (stickOut > 1) {
      part(() => {
        const vTop = -38 - stickOut;
        const vBot = -36;
        for (let v = vTop; v <= vBot; v += 0.8) {
          for (let u = -4.2; u <= 4.2; u += 0.8) {
            const p = tr(u, v);
            let c = W;
            if (v < vTop + 7.2) {
              c = u > 1.2 ? K : (bayer(Math.round(p[0]), Math.round(p[1])) < 0.38 ? K : W);
            } else if (v < vTop + 10.5) {
              c = K; // crisp collar stripe
            } else {
              c = (u > 1.5 || (Math.abs(u) < 0.6 && ((Math.round(v) % 6) === 0))) ? K : (bayer(Math.round(p[0]), Math.round(p[1])) < (0.08 + Math.max(0, u * 0.08)) ? K : W);
            }
            px(p[0], p[1], c);
          }
        }
      }, K, 2);
    }

    // 2. Hexagonal lacquered wooden cylinder (3 visible facets)
    part(() => {
      const topV = -38, botV = 40;
      for (let v = topV; v <= botV; v += 0.85) {
        for (let u = -28; u <= 28; u += 0.85) {
          let curveV = 0;
          if (u < -11.5) curveV = ((-11.5 - u) / 16.5) * 5.2;
          else if (u > 11.5) curveV = ((u - 11.5) / 16.5) * 5.2;
          const p = tr(u, v - curveV);
          const rx = Math.round(p[0]), ry = Math.round(p[1]);

          const isCap = v < topV + 8.5 || v > botV - 8.5;
          const isBand = Math.abs(v - (topV + 10)) < 1.8 || Math.abs(v - (botV - 10)) < 1.8;
          const isEdge = Math.abs(u + 11.5) < 1.4 || Math.abs(u - 11.5) < 1.4;

          if (isCap) {
            // Black lacquer top & bottom metal collars with white edge rim
            if (u < -16 && u > -22) px(p[0], p[1], W);
            else px(p[0], p[1], K);
          } else if (isBand) {
            px(p[0], p[1], u > 10 ? K : W);
          } else if (isEdge) {
            px(p[0], p[1], W);
          } else if (u < -11.5) {
            // Left sunlit vermilion facet: bright crisp white with subtle woodcut hatching near bottom
            const dens = 0.08 + ((v - topV) / 78) * 0.22;
            px(p[0], p[1], bayer(rx, ry) < dens ? K : W);
          } else if (u <= 11.5) {
            // Center deep black lacquer facet with crisp white geometric crest (NO text)
            const dDiam = Math.abs(u) + Math.abs(v) * 0.72;
            const inDiam = Math.abs(dDiam - 11.5) < 1.7 || (Math.abs(u) < 2.2 && Math.abs(v) < 2.2);
            const inLine = Math.abs(u) > 6.8 && Math.abs(u) < 8.6 && Math.abs(v) < 21.5;
            px(p[0], p[1], (inDiam || inLine) ? W : K);
          } else {
            // Right shaded vermilion facet: crisp diagonal engraving hatch
            px(p[0], p[1], (hatch(rx, ry, 4, 1, 1, 2) || bayer(rx, ry) < 0.62) ? K : W);
          }
        }
      }

      // Hexagonal black lacquer top cap with hole rim
      for (let u = -28; u <= 28; u += 0.85) {
        const hwV = Math.max(0, 11.5 - Math.abs(u) * 0.22);
        for (let vv = -hwV; vv <= hwV; vv += 0.85) {
          const p = tr(u, topV - 2.6 + vv);
          const distHole = Math.hypot(u, vv * 1.6);
          if (distHole < 5.2) px(p[0], p[1], K);
          else if (distHole < 7.2) px(p[0], p[1], W);
          else if (Math.abs(vv) > hwV - 1.5) px(p[0], p[1], W);
          else px(p[0], p[1], (u < -8 && bayer(Math.round(p[0]), Math.round(p[1])) < 0.35) ? W : K);
        }
      }

      // Vertical glossy lacquer specular streak on left facet
      const h0 = tr(-19, topV + 14), h1 = tr(-19, botV - 14);
      seg(h0[0], h0[1], h1[0], h1[1], K, 1);
      seg(h0[0] + 1, h0[1], h1[0] + 1, h1[1], W, 2);
    }, K, 3);

    // 3. Manga ink shake motion arcs while rattling
    if (showLines) {
      const m1 = tr(-37, -10), m2 = tr(-35, 11);
      seg(m1[0], m1[1], m2[0], m2[1], K, 3);
      const m3 = tr(37, -6), m4 = tr(35, 15);
      seg(m3[0], m3[1], m4[0], m4[1], K, 3);
      const m5 = tr(-44, -4), m6 = tr(-42, 7);
      seg(m5[0], m5[1], m6[0], m6[1], K, 2);
    }

    // 4. Crisp celebratory sparkle stars as stick pops out
    if (f >= 29 && f < 41) {
      const tip = tr(0, -40 - stickOut);
      const t = f - 29;
      star(tip[0] + 11, tip[1] + 2, [0, 2, 4, 6, 5, 3, 3, 4, 4, 2, 1, 0][t]);
      if (t >= 3 && t < 10) star(tip[0] - 11, tip[1] + 11, [0, 2, 4, 4, 3, 2, 1][t - 3]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return fortune_stick_shaker_play_mono;
},
function(){
const beetle_rhinoceros_horn_mono = (() => {
  // 光沢のあるカブトの頭角　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  // Pre-bake horn canonical pixel geometry (nx, ridgeFlag, rimFlag, uy) once at init!
  const maskW = 112, maskH = 118, ox0 = -56, oy0 = -74;
  const hornSolid = new Uint8Array(maskW * maskH);
  const hornLit = new Uint8Array(maskW * maskH); // bit 1 = base white, bit 2 = ridge sweep candidate
  const hornUy = new Float32Array(maskW * maskH);

  function bakeSeg(pts, allowSweep) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const steps = Math.max(12, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.4));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const ux = a[0] + (b[0] - a[0]) * t;
        const uy = a[1] + (b[1] - a[1]) * t;
        const r = a[2] + (b[2] - a[2]) * t;
        const R = Math.ceil(r + 0.5);
        for (let dy = -R; dy <= R; dy++) {
          for (let dx = -R; dx <= R; dx++) {
            const d2 = dx * dx + dy * dy;
            if (d2 > r * r) continue;
            const mx = Math.round(ux + dx) - ox0;
            const my = Math.round(uy + dy) - oy0;
            if (mx < 0 || my < 0 || mx >= maskW || my >= maskH) continue;
            const idx = my * maskW + mx;
            const nx = dx / (r || 1), ny = dy / (r || 1);
            const nz = Math.sqrt(Math.max(0, 1 - d2 / (r * r)));
            const ridgeDist = Math.abs(nx + 0.36);
            let flags = 0;
            if (allowSweep && ridgeDist < 0.24) flags |= 2;
            if (allowSweep && ridgeDist < 0.14 && uy < 32 && uy > -59) flags |= 1;
            else if (nx > 0.68 && ny > 0.15 && nx < 0.88 && bayer(mx, my) < 0.65) flags |= 1;
            else if (-0.55 * nx - 0.5 * ny + 0.64 * nz > 0.68 && bayer(mx, my) < 0.45) flags |= 1;
            hornSolid[idx] = 1;
            hornLit[idx] = flags;
            hornUy[idx] = uy;
          }
        }
      }
    }
  }
  bakeSeg([[-14, 34, 14.0], [0, 31, 17.5], [14, 34, 14.0]], false);
  bakeSeg([[-2, 31, 15.2], [0, 13, 11.4], [2, -5, 9.6], [2, -23, 8.9]], true);
  bakeSeg([[0, -21, 8.4], [-18, -36, 6.8], [-34, -54, 4.7], [-41, -63, 2.7]], true);
  bakeSeg([[-25, -45, 4.2], [-16, -61, 2.4]], true);
  bakeSeg([[4, -21, 8.4], [22, -36, 6.8], [36, -54, 4.7], [43, -63, 2.7]], true);
  bakeSeg([[27, -45, 4.2], [18, -61, 2.4]], true);
  bakeSeg([[7, 2, 5.2], [16, -5, 2.8]], true);
  for (let u = -14; u <= 6; u += 0.8) {
    const mx = Math.round(u) - ox0;
    const my1 = 25 - oy0, my2 = 26 - oy0;
    if (mx >= 0 && mx < maskW) {
      if (my1 >= 0 && my1 < maskH) hornLit[my1 * maskW + mx] |= 1;
      if (my2 >= 0 && my2 < maskH) hornLit[my2 * maskW + mx] |= 1;
    }
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function part(draw, edge = K, t = 1) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = Math.max(5, by0 - t); y <= Math.min(N - 6, by1 + t); y++) {
      const row = y * N;
      for (let x = Math.max(5, bx0 - t); x <= Math.min(N - 6, bx1 + t); x++) {
        const i = row + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N]) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
      }
    }, K, 1);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const ang = Math.sin(ph) * 0.095;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pivX = 78, pivY = 89;
    const sweepPos = (Math.sin(ph - 0.4) * 0.5 + 0.5) * 98 - 4;

    // Ground hatched shadow ellipse
    const shX = 78 + Math.sin(ph) * 2.8;
    for (let y = 127; y <= 139; y++) {
      const row = y * N;
      for (let x = Math.round(shX - 31); x <= Math.round(shX + 31); x++) {
        const d = ((x - shX) / 29) ** 2 + ((y - 133) / 5.2) ** 2;
        if (d <= 1 && (d < 0.42 || hatch(x, y, 4, 0, 1, 2) || bayer(x, y) < 0.5)) main[row + x] = K;
      }
    }

    // Ultra-fast inverse-mapped rotation with crisp 3px outer outline (~0.35ms/frame!)
    part(() => {
      for (let y = 14; y <= 132; y++) {
        const dy = y - pivY;
        const row = y * N;
        for (let x = 22; x <= 134; x++) {
          const dx = x - pivX;
          const mx = Math.round(dx * ca + dy * sa) - ox0;
          const my = Math.round(-dx * sa + dy * ca) - oy0;
          if (mx < 0 || my < 0 || mx >= maskW || my >= maskH) continue;
          const idx = my * maskW + mx;
          if (!hornSolid[idx]) continue;
          const fl = hornLit[idx];
          const isSweep = (fl & 2) && Math.abs((hornUy[idx] + 50) - sweepPos) < 12;
          tmp[row + x] = ((fl & 1) || isSweep) ? W : K;
          if (x < bx0) bx0 = x;
          if (x > bx1) bx1 = x;
          if (y < by0) by0 = y;
          if (y > by1) by1 = y;
        }
      }
    }, K, 2);

    // Crisp sparkles at Y tips and mid ridge
    const pL = [pivX - 36 * ca + 63 * sa, pivY - 36 * sa - 63 * ca];
    const pR = [pivX + 38 * ca + 63 * sa, pivY + 38 * sa - 63 * ca];
    const pM = [pivX - 4 * ca + 9 * sa, pivY - 4 * sa - 9 * ca];
    const t1 = f % 48;
    if (t1 >= 5 && t1 < 17) star(pL[0], pL[1], [0, 2, 4, 6, 5, 4, 3, 2, 2, 1, 1, 0][t1 - 5]);
    const t2 = (f + 22) % 48;
    if (t2 >= 4 && t2 < 16) star(pR[0], pR[1], [0, 2, 4, 6, 5, 4, 3, 2, 2, 1, 1, 0][t2 - 4]);
    const t3 = (f + 36) % 48;
    if (t3 < 12) star(pM[0], pM[1], [0, 2, 4, 6, 5, 4, 3, 2, 2, 1, 1, 0][t3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return beetle_rhinoceros_horn_mono;
},
function(){
const sleigh_bells_leather_strap_mono = (() => {
  // 革帯に並ぶ冬のそり鈴打楽器　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const r2 = e * e + 0.5;
    for (let y = Math.max(5, by0 - e); y <= Math.min(N - 6, by1 + e); y++) {
      for (let x = Math.max(5, bx0 - e); x <= Math.min(N - 6, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && tmp[ny * N + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
      }
    }, K, 1);
  }

  function drawBell(cx, cy, r, glintLevel) {
    part(() => {
      // Metallic top eyelet loop
      ell(cx, cy - r + 0.5, 3.2, 2.8, W);
      ell(cx, cy - r + 0.5, 1.4, 1.2, K);

      // Gleaming spherical brass sleigh bell
      ell(cx, cy, r, r, (x, y, u, v) => {
        const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
        const l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.72 * z) + glintLevel * 0.25;
        if (l > 0.72) return W;
        if (l < 0.28) return K;
        return bayer(x, y) < (0.88 - l) ? K : W;
      });
      // Equatorial crimp seam ring
      for (let dx = -Math.round(r); dx <= Math.round(r); dx++) {
        if (Math.abs(dx) < r - 0.6) {
          const ry = cy + Math.sqrt(Math.max(0, 1 - (dx / r) ** 2)) * 1.1;
          px(cx + dx, ry, K);
          px(cx + dx, ry - 1, W);
        }
      }
      // Iconic lower sleigh-bell cross-slit mouth opening
      seg(cx - r * 0.44, cy + r * 0.42, cx + r * 0.44, cy + r * 0.42, K, 2);
      ell(cx, cy + r * 0.42, 2.0, 2.0, K);
      // Specular highlight patch upper-left
      ell(cx - r * 0.36, cy - r * 0.36, 2.4, 1.8, W);
    }, K, 2);
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const swing = Math.sin(ph * 2) * 0.12;
    const ca = Math.cos(swing), sa = Math.sin(swing);
    const pivX = 78, pivY = 34;
    function tr(u, v) {
      return [pivX + u * ca - v * sa, pivY + u * sa + v * ca];
    }

    // 1. Wide oval red leather handle loop with crisp white saddle-stitching
    part(() => {
      for (let a = 0; a <= Math.PI * 2; a += 0.05) {
        const u = Math.cos(a) * 29.0;
        const v = 16.0 + Math.sin(a) * 13.0;
        const p = tr(u, v);
        ell(p[0], p[1], 4.8, 4.8, (x, y) => {
          return (hatch(x, y, 4, 1, 1, 2) || bayer(x, y) < 0.56) ? K : W;
        });
      }
      for (let a = 0.15; a < Math.PI * 2; a += 0.30) {
        const p = tr(Math.cos(a) * 29.0, 16.0 + Math.sin(a) * 13.0);
        ell(p[0], p[1], 1.2, 1.2, W);
      }
    }, K, 3);

    // 2. Arched leather mounting strap + vertical center keeper & brass rivets
    part(() => {
      for (let u = -45; u <= 45; u += 0.9) {
        const norm = u / 45;
        const vc = 43 + (1 - norm * norm) * 8.5;
        for (let dv = -7.8; dv <= 7.8; dv += 0.9) {
          const p = tr(u, vc + dv);
          const rx = Math.round(p[0]), ry = Math.round(p[1]);
          if (Math.abs(dv) > 4.6 && Math.abs(dv) < 6.4 && (Math.round(u) % 8 === 0 || Math.round(u) % 8 === 1)) {
            px(p[0], p[1], W);
          } else if (dv < -5.8) {
            px(p[0], p[1], W);
          } else {
            const dens = 0.44 + (dv / 7.8) * 0.28 + Math.abs(norm) * 0.16;
            px(p[0], p[1], (hatch(rx, ry, 4, 1, 1, 1) || bayer(rx, ry) < dens) ? K : W);
          }
        }
      }
      for (let v = 28; v <= 55; v += 0.9) {
        for (let u = -6.8; u <= 6.8; u += 0.9) {
          const p = tr(u, v);
          if (Math.abs(u) > 5.0) px(p[0], p[1], K);
          else px(p[0], p[1], (u < -1.8 ? W : (hatch(Math.round(p[0]), Math.round(p[1]), 3, 0, 1, 1) || bayer(Math.round(p[0]), Math.round(p[1])) < 0.55) ? K : W));
        }
      }
      for (const rv of [34, 47]) {
        const rp = tr(0, rv);
        ell(rp[0], rp[1], 2.8, 2.8, W);
        ell(rp[0] + 0.5, rp[1] + 0.5, 1.3, 1.3, K);
      }
    }, K, 3);

    // 3. Five gleaming spherical brass sleigh bells arrayed neatly along strap curve
    const bellUs = [-37, -18.5, 0, 18.5, 37];
    const bellPhase = (f / 48) * 10;
    for (let i = 0; i < 5; i++) {
      const bu = bellUs[i];
      const norm = bu / 45;
      const bv = 64 + (1 - norm * norm) * 10.5;
      const lag = Math.sin(ph * 2 - i * 0.3) * 1.8;
      const bp = tr(bu + lag, bv);
      const waveDist = Math.abs((bellPhase % 5) - i);
      const glint = Math.max(0, 1 - waveDist * 0.9);
      const r = i === 2 ? 10.8 : (i === 1 || i === 3 ? 10.1 : 9.6);
      drawBell(bp[0], bp[1], r, glint);
    }

    // 4. Cascading diamond sparkles along bell row
    for (let i = 0; i < 5; i++) {
      const t = (f - i * 9 + 48) % 48;
      if (t < 9) {
        const bu = bellUs[i];
        const norm = bu / 45;
        const bv = 64 + (1 - norm * norm) * 10.5;
        const sp = tr(bu - 2.2, bv - 3.2);
        star(sp[0], sp[1], [0, 2, 4, 6, 5, 3, 2, 1, 0][t]);
      }
    }

    // 5. Crisp ink chime motion lines when swinging swiftly
    const spd = Math.abs(Math.cos(ph * 2));
    if (spd > 0.55) {
      const sDir = Math.cos(ph * 2) > 0 ? 1 : -1;
      const w1 = tr(sDir * 51, 58), w2 = tr(sDir * 53, 73);
      seg(w1[0], w1[1], w2[0], w2[1], K, 3);
      const w3 = tr(sDir * 56, 62), w4 = tr(sDir * 57, 70);
      seg(w3[0], w3[1], w4[0], w4[1], K, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return sleigh_bells_leather_strap_mono;
},
function(){
const peat_bog_hummock_isle_mono = (() => {
  // 水苔が盛り上がる湿原の小島　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(5, by0 - e); y <= Math.min(N - 6, by1 + e); y++) {
      const row = y * N;
      for (let x = Math.max(5, bx0 - e); x <= Math.min(N - 6, bx1 + e); x++) {
        const i = row + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
            (e >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N] ||
              tmp[i - N - 1] || tmp[i - N + 1] || tmp[i + N - 1] || tmp[i + N + 1])) ||
            (e >= 3 && (tmp[i - 3] || tmp[i + 3] || tmp[i - 3 * N] || tmp[i + 3 * N] ||
              tmp[i - 2 * N - 1] || tmp[i - 2 * N + 1] || tmp[i + 2 * N - 1] || tmp[i + 2 * N + 1] ||
              tmp[i - N - 2] || tmp[i - N + 2] || tmp[i + N - 2] || tmp[i + N + 2]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }

  function drawMossLump(cx, cy, rx, ry, darkRedMoss) {
    ell(cx, cy, rx, ry, (x, y, u, v) => {
      const tuft = Math.sin(x * 0.42 + y * 0.28) * 0.14 + Math.cos(x * 0.24 - y * 0.48) * 0.12;
      const dens = (darkRedMoss ? 0.52 : 0.18) + u * 0.26 + v * 0.42 - tuft;
      if (darkRedMoss) return (dens > 0.72 || hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < dens) ? K : W;
      if (dens > 0.65) return (hatch(x, y, 3, 1, 1, 1) || bayer(x, y) < 0.72) ? K : W;
      return bayer(x, y) < dens ? K : W;
    });
    ell(cx, cy, rx + 0.6, ry + 0.6, (x, y, u, v) => {
      const d = u * u + v * v;
      if (d > 0.88 && (v > 0.1 || u > 0.2 || ((x + y) % 5 < 3))) return K;
      return null;
    });
  }

  // Bake static pool silhouette & moss mound sprite once at init for ultra-fast animation!
  const poolBuf = new Uint32Array(N * N);
  const poolMask = [];
  part(() => {
    ell(78, 108, 62.5, 27, (x, y, u, v) => (v > 0.1 || bayer(x, y) < 0.78) ? K : W);
    ell(78, 102, 62.5, 24.5, (x, y, u, v) => {
      const dens = 0.48 + v * 0.26 + Math.abs(u) * 0.14;
      return (hatch(x, y, 4, 0, 1, 2) || bayer(x, y) < dens) ? K : W;
    });
  }, K, 3);
  poolBuf.set(main);
  for (let y = 78; y <= 126; y++) {
    for (let x = 16; x <= 140; x++) {
      const u = (x - 78) / 62.5, v = (y - 102) / 24.5;
      const r2 = u * u + v * v;
      if (r2 <= 0.96) poolMask.push([y * N + x, Math.sqrt(r2), poolBuf[y * N + x]]);
    }
  }

  main.fill(0);
  part(() => {
    ell(78, 92, 44.5, 16.5, (x, y, u, v) => (hatch(x, y, 3, 1, 0, 2) || v > 0.25 || bayer(x, y) < 0.75) ? K : W);
  }, K, 3);
  part(() => {
    drawMossLump(55, 78, 21.5, 16.2, true);
    drawMossLump(101, 78, 21.0, 15.8, true);
    drawMossLump(51, 86, 18.8, 14.0, false);
    drawMossLump(105, 86, 17.8, 13.2, false);
    drawMossLump(78, 69, 29.0, 21.5, false);
    drawMossLump(68, 88, 17.0, 11.8, true);
    drawMossLump(91, 88, 16.0, 11.4, false);
    for (const [bx, by] of [[60, 81], [85, 83], [99, 78]]) {
      ell(bx, by, 3.6, 3.6, K);
      ell(bx - 0.5, by - 0.5, 2.0, 2.0, W);
      px(bx + 1, by + 1, K);
    }
    for (const [mx, my] of [[64, 58], [76, 54], [87, 58], [52, 74], [103, 76]]) ell(mx, my, 2.4, 1.4, W);
  }, K, 3);
  const isleIdx = [];
  const isleCol = [];
  for (let i = 0; i < N * N; i++) {
    if (main[i]) { isleIdx.push(i); isleCol.push(main[i]); }
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 2.0);
    main.set(poolBuf);

    // Expanding concentric ripple rings on bog water
    for (let i = 0; i < poolMask.length; i++) {
      const m = poolMask[i];
      if (Math.sin(m[1] * 16 - ph * 2) > 0.74) main[m[0]] = W;
    }
    const wx = 29 + Math.sin(ph) * 4.5;
    seg(wx, 108, wx + 18, 108, W, 2);
    seg(105 - Math.sin(ph) * 4.5, 114, 119 - Math.sin(ph) * 4.5, 114, W, 2);
    seg(51 + Math.cos(ph) * 3.5, 119, 69 + Math.cos(ph) * 3.5, 119, W, 2);

    // Blit pre-baked moss island shifted vertically by bob
    const off = bob * N;
    for (let i = 0; i < isleIdx.length; i++) {
      main[isleIdx[i] + off] = isleCol[i];
    }

    // Swaying bog sedges & fluffy white cotton-grass tufts
    const sw = Math.sin(ph) * 4.5;
    part(() => {
      seg(71, 53 + bob, 64 + sw, 36 + bob, K, 2);
      ell(64 + sw, 34 + bob, 6.8, 4.4, (x, y, u, v) => (v > 0.45 && bayer(x, y) < 0.35) ? K : W);
      seg(85, 56 + bob, 96 + sw * 0.85, 41 + bob, K, 2);
      ell(96 + sw * 0.85, 39 + bob, 5.8, 3.8, (x, y, u, v) => (v > 0.45 && bayer(x, y) < 0.35) ? K : W);
      seg(62, 60 + bob, 50 + sw * 0.7, 46 + bob, K, 2);
      seg(94, 62 + bob, 108 + sw * 0.7, 50 + bob, K, 2);
    }, K, 1);

    // Sparkling morning dewdrops across the moss cushions
    const dews = [[66, 60], [82, 65], [48, 79], [101, 83], [73, 83]];
    for (let i = 0; i < dews.length; i++) {
      const [dx, dy] = dews[i];
      const t = (f + i * 9) % 48;
      if (t < 9) {
        const r = [1, 3, 4, 5, 4, 3, 2, 1, 1][t];
        part(() => {
          for (let k = -r; k <= r; k++) { px(dx + k, dy + bob, W); px(dx, dy + k + bob, W); }
        }, K, 1);
      } else {
        part(() => ell(dx, dy + bob, 1.5, 1.5, W), K, 1);
      }
    }

    const rp = (f % 24) / 24;
    if (rp < 0.85) {
      const rw = 44 + rp * 14;
      seg(78 - rw, 97, 78 - rw + 4, 97, W, 2);
      seg(78 + rw - 4, 97, 78 + rw, 97, W, 2);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return peat_bog_hummock_isle_mono;
},
function(){
const foam_glider_shark_mono = (() => {
  // 手投げで飛ぶサメ型の軽飛行機　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function poly(pts, fn) {
    let lo = Infinity, hi = -Infinity;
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
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) {
          const c = typeof fn === "function" ? fn(x, y) : fn;
          if (c) px(x, y, c);
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const r2 = e * e + 0.5;
    for (let y = Math.max(5, by0 - e); y <= Math.min(N - 6, by1 + e); y++) {
      for (let x = Math.max(5, bx0 - e); x <= Math.min(N - 6, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && tmp[ny * N + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const dy = Math.sin(ph) * 9.5;
    const pitch = -Math.cos(ph) * 0.14;
    const roll = Math.sin(ph) * 1.8;
    const ca = Math.cos(pitch), sa = Math.sin(pitch);
    const pivX = 76, pivY = 78 + dy;

    function tr(u, v) {
      return [pivX + u * ca - v * sa, pivY + u * sa + v * ca];
    }

    // 1. Trailing comic airflow streaks
    for (let i = 0; i < 4; i++) {
      const k = (f * 0.9 + i * 11) % 24;
      const sx = 92 + k * 1.9;
      const sy = 76 + (i - 1.5) * 13 + Math.sin(ph - k * 0.08) * 6;
      if (sx + 10 < 145) {
        seg(sx, sy, sx + 10, sy + (i & 1 ? 1 : -1), K, 2);
        seg(sx + 1, sy - 1, sx + 9, sy - 1, W, 1);
      }
    }

    // 2. Far wing (peeking behind fuselage, clearly separated from dorsal fin)
    part(() => {
      poly([tr(-2, -9), tr(21, -30 - roll * 1.6), tr(37, -27 - roll * 1.6), tr(23, -5)], (x, y) => {
        return (hatch(x, y, 4, 1, 1, 2) || bayer(x, y) < 0.62) ? K : W;
      });
      poly([tr(13, -18), tr(23, -25 - roll * 1.2), tr(28, -23 - roll * 1.2), tr(18, -16)], W);
    }, K, 3);

    // 3. Crescent shark tail fin
    part(() => {
      poly([tr(37, -4), tr(57, -27), tr(52, -7), tr(59, 16), tr(39, 2)], (x, y) => {
        const dens = 0.42 + (y - pivY) * 0.015;
        return (hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < dens) ? K : W;
      });
      seg(43, -9 + pivY - 78, 54, -22 + pivY - 78, W, 2);
    }, K, 3);

    // 4. Tall forward shark dorsal fin
    part(() => {
      poly([tr(-21, -13), tr(-5, -42), tr(9, -37), tr(4, -12)], (x, y) => {
        const dens = 0.34 + (y - (pivY - 42)) * 0.01;
        return (hatch(x, y, 4, 1, -1, 1) || bayer(x, y) < dens) ? K : W;
      });
      const d0 = tr(-13, -15), d1 = tr(-3, -38);
      seg(d0[0], d0[1], d1[0], d1[1], W, 2);
    }, K, 3);

    // 5. Two-tone shark fuselage (blue-hatched upper body, crisp white foam belly & nose cap)
    part(() => {
      for (let u = -57; u <= 45; u += 0.85) {
        let topV, botV;
        if (u < -32) {
          const t = (u + 57) / 25;
          topV = -Math.sin(t * Math.PI * 0.5) * 19.0;
          botV = Math.sin(t * Math.PI * 0.5) * 15.8;
        } else {
          const t = (u + 32) / 77;
          topV = -19.0 + t * 13.5;
          botV = 15.8 - t * 13.0;
        }
        for (let v = topV; v <= botV; v += 0.85) {
          const p = tr(u, v);
          const rx = Math.round(p[0]), ry = Math.round(p[1]);
          const splitV = u < -18 ? 6.0 : 2.3 - (u + 18) * 0.18;
          if (v < splitV) {
            if (v < topV + 3.0) px(p[0], p[1], W); // bright sunlit spine rim
            else {
              const dens = 0.38 + ((v - topV) / Math.max(1, botV - topV)) * 0.32;
              px(p[0], p[1], (hatch(rx, ry, 4, 1, 1, 1) || bayer(rx, ry) < dens) ? K : W);
            }
          } else {
            // Crisp clean white belly with subtle cellular foam stipple near bottom
            const dens = Math.max(0, (v - splitV) * 0.03 - 0.12);
            px(p[0], p[1], bayer(rx, ry) < dens ? K : W);
          }
        }
      }
      // Crisp separating stripe line between blue upper foam & white belly
      for (let u = -42; u <= 42; u += 1.0) {
        const sv = u < -18 ? 6.0 : 2.3 - (u + 18) * 0.18;
        const p = tr(u, sv);
        px(p[0], p[1], K);
      }
      // Cheerful round glossy black shark eye
      const eye = tr(-37, -5.5);
      ell(eye[0], eye[1], 4.6, 4.6, K);
      ell(eye[0] - 1.4, eye[1] - 1.4, 1.5, 1.5, W);
      // Smiling toothy shark grin
      for (let u = -48; u <= -27; u += 0.9) {
        const mv = 7.4 - (u + 37.5) ** 2 * 0.015;
        const p = tr(u, mv);
        px(p[0], p[1], K);
        px(p[0], p[1] + 1.2, K);
        px(p[0], p[1] + 2.4, K);
      }
      for (const tu of [-43, -37.5, -32]) {
        const tp = tr(tu, 7.2);
        ell(tp[0], tp[1] - 1.0, 1.6, 1.8, W);
      }
      // Three engraved curved shark gill slits
      for (let g = 0; g < 3; g++) {
        const gu = -18 + g * 6.5;
        const g0 = tr(gu, -5), g1 = tr(gu + 1, 4.5);
        seg(g0[0], g0[1], g1[0], g1[1], K, 2);
      }
      // Soft rounded white foam bumper nose cap
      const nose = tr(-55.5, 0);
      ell(nose[0], nose[1], 4.8, 6.4, W);
      seg(tr(-50, -7)[0], tr(-50, -7)[1], tr(-50, 7)[0], tr(-50, 7)[1], K, 2);
    }, K, 3);

    // 6. Swept near wing with crisp white racing stripe
    part(() => {
      poly([tr(-16, 0), tr(18, 31 + roll * 2.5), tr(37, 27 + roll * 2.5), tr(18, -2)], (x, y) => {
        const dens = 0.36 + (y - pivY) * 0.008;
        return (hatch(x, y, 4, 1, 1, 1) || bayer(x, y) < dens) ? K : W;
      });
      poly([tr(0, 7), tr(16, 23 + roll * 1.8), tr(28, 20 + roll * 1.8), tr(12, 4)], W);
    }, K, 3);

    // 7. Tiny nose glint star
    const k = f % 24;
    if (k < 8) {
      const sp = tr(-50, -10);
      const r = [0, 2, 3, 4, 3, 2, 1, 0][k];
      if (r >= 1) part(() => {
        for (let i = -r; i <= r; i++) { px(sp[0] + i, sp[1], W); px(sp[0], sp[1] + i, W); }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    main.fill(0);
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return foam_glider_shark_mono;
},
function(){
const calligraphy_dip_nib_set_mono = (() => {
  // 交換用の真鍮ペン先丸缶　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    const r2 = e * e + 0.5;
    for (let y = Math.max(5, by0 - e); y <= Math.min(N - 6, by1 + e); y++) {
      for (let x = Math.max(5, bx0 - e); x <= Math.min(N - 6, bx1 + e); x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= N) continue;
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy > r2) continue;
            const nx = x + dx;
            if (nx >= 0 && nx < N && tmp[ny * N + nx]) { hit = true; break; }
          }
        }
        if (hit) main[i] = edge;
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }
  function star(cx, cy, r) {
    if (r < 1) return;
    cx = Math.round(cx); cy = Math.round(cy);
    part(() => {
      for (let i = -r; i <= r; i++) { px(cx + i, cy, W); px(cx, cy + i, W); }
      const k = Math.max(1, Math.floor(r * 0.35));
      for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++) {
        if (Math.abs(dx) + Math.abs(dy) <= k + 1) px(cx + dx, cy + dy, W);
      }
    }, K, 1);
  }

  // Bake static shadow & round black velvet-lined tin base
  const CX = 78, CY = 97;
  const baseBuf = new Uint32Array(N * N);
  for (let y = 126; y <= 145; y++) {
    for (let x = 20; x <= 136; x++) {
      const d = ((x - 78) / 57) ** 2 + ((y - 135) / 8.8) ** 2;
      if (d <= 1 && (d < 0.44 || hatch(x, y, 4, 0, 1, 2) || bayer(x, y) < 0.5)) px(x, y, K);
    }
  }
  part(() => {
    // Black metallic tin sidewall (solid black with gleaming vertical left highlight lines)
    for (let j = 16; j >= 0; j--) {
      ell(CX, CY + j, 59.5, 31.8, (x, y, u) => {
        if (u > -0.68 && u < -0.50) return W;
        if (u > -0.44 && u < -0.38 && bayer(x, y) < 0.55) return W;
        if (u > 0.38 && u < 0.44 && bayer(x, y) < 0.42) return W;
        return K;
      });
    }
    // Crisp rolled metallic top rim bevel
    ell(CX, CY, 59.5, 31.8, (x, y, u, v) => (v > 0.1 || u < -0.25) ? W : K);
    // Dark velvet cushion lining inside round tin
    ell(CX, CY + 1, 52.5, 26.2, (x, y, u, v) => {
      return (v < -0.45 && bayer(x, y) < 0.25) ? W : K;
    });
  }, K, 3);
  baseBuf.set(main);

  // Delicate brass calligraphy G-pen nib
  function drawNib(ox, oy, ang, sweepDist) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      const len = 64;
      for (let u = 0; u <= len; u += 0.7) {
        const s = u / len;
        let hw;
        if (s < 0.35) hw = 6.2 - s * 3.3;
        else if (s < 0.56) hw = 5.0 + Math.sin(((s - 0.35) / 0.21) * Math.PI * 0.5) * 5.2;
        else hw = 10.2 * Math.pow(1 - (s - 0.56) / 0.44, 0.85);

        for (let v = -Math.ceil(hw + 0.5); v <= Math.ceil(hw + 0.5); v += 0.7) {
          if (Math.abs(v) > hw + 0.15) continue;
          const x = ox + v * ca + u * sa;
          const y = oy + v * sa - u * ca;
          const rx = Math.round(x), ry = Math.round(y);

          // Breather hole cutout
          if ((u - 39.5) ** 2 + v ** 2 < 3.0 ** 2) {
            px(x, y, K);
            continue;
          }
          // Fine central ink slit running to razor tip
          if (u >= 41.5 && u <= len - 2 && Math.abs(v) < 0.85) {
            px(x, y, sweepDist < 7 ? W : K);
            continue;
          }
          // Gleaming sculpted brass shading: bright left slope, stippled shadow right slope, crisp white shine sweep!
          const lit = v / (hw + 0.5);
          if (sweepDist < 12 && lit < 0.35) {
            px(x, y, W);
          } else if (lit > 0.38) {
            px(x, y, (hatch(rx, ry, 3, 1, 1, 1) || bayer(rx, ry) < 0.58) ? K : W);
          } else if (lit > 0.05) {
            px(x, y, bayer(rx, ry) < 0.26 ? K : W);
          } else {
            px(x, y, W);
          }
        }
      }
      // Sharp nib point glint
      px(ox + len * sa, oy - len * ca, W);
    }, K, 2);
  }

  function scene(f) {
    main.set(baseBuf);
    const shineX = ((f % 36) / 36) * 134 + 12;

    // 5 fanned brass dip nibs arrayed inside tin
    const angles = [-0.62, -0.31, 0.0, 0.31, 0.62];
    const basePts = [
      [57, 106],
      [67, 108],
      [78, 108],
      [89, 108],
      [99, 106]
    ];
    for (let i = 0; i < 5; i++) {
      const bp = basePts[i];
      const ang = angles[i];
      const nibCenterX = bp[0] + Math.sin(ang) * 44;
      const sweepDist = Math.abs(nibCenterX - shineX);
      drawNib(bp[0], bp[1], ang, sweepDist);
    }

    // Front rolled metallic tin rim overlapping lower nib stems ("tucked inside")
    for (let a = 0.16; a <= Math.PI - 0.16; a += 0.015) {
      const rx = CX + Math.cos(a) * 56.5;
      const ry = CY + Math.sin(a) * 29.2;
      ell(rx, ry, 2.2, 2.2, W);
      ell(rx, ry + 2.4, 1.4, 1.4, K);
    }

    // Specular highlight sliding along black tin front edge
    const gx = 38 + ((f * 1.4) % 80);
    if (Math.abs(gx - CX) < 42) {
      const u = (gx - CX) / 59.5;
      const gy = CY + Math.sqrt(Math.max(0, 1 - u * u)) * 31.8 + 7;
      ell(gx, gy, 3.0, 1.6, W);
    }

    // Sequential sharp sparkles sweeping across the five nib slits
    for (let i = 0; i < 5; i++) {
      const t = (f - i * 7 + 48) % 48;
      if (t < 9) {
        const bp = basePts[i];
        const ang = angles[i];
        const sx = bp[0] + Math.sin(ang) * 52;
        const sy = bp[1] - Math.cos(ang) * 52;
        star(sx, sy, [0, 2, 4, 6, 5, 4, 2, 1, 0][t]);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return calligraphy_dip_nib_set_mono;
},
function(){
const swim_pull_buoy_foam_mono = (() => {
  // 泳ぎを鍛える青白プルブイ　12fps・48コマ
  const N = 156;
  const K = 0xff1a1010;
  const W = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hatch(x, y, gap, dx, dy, w = 1) {
    return ((((x * dx + y * dy) % gap) + gap) % gap) < w;
  }

  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 6 || y < 6 || x > N - 7 || y > N - 7 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      const v = (y - cy) / b;
      if (v * v > 1) continue;
      const s = a * Math.sqrt(1 - v * v);
      for (let x = Math.floor(cx - s); x <= Math.ceil(cx + s); x++) {
        const c = typeof fn === "function" ? fn(x, y, (x - cx) / rx, v) : fn;
        if (c) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 1.1));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      if (w <= 1) px(x, y, c);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, c);
    }
  }
  function part(draw, edge = K, t = 2) {
    cur = tmp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(5, by0 - e); y <= Math.min(N - 6, by1 + e); y++) {
      const row = y * N;
      for (let x = Math.max(5, bx0 - e); x <= Math.min(N - 6, bx1 + e); x++) {
        const i = row + x;
        if (tmp[i]) { main[i] = tmp[i]; continue; }
        if (!e) continue;
        if (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N] ||
            (e >= 2 && (tmp[i - 2] || tmp[i + 2] || tmp[i - 2 * N] || tmp[i + 2 * N] ||
              tmp[i - N - 1] || tmp[i - N + 1] || tmp[i + N - 1] || tmp[i + N + 1])) ||
            (e >= 3 && (tmp[i - 3] || tmp[i + 3] || tmp[i - 3 * N] || tmp[i + 3 * N] ||
              tmp[i - 2 * N - 1] || tmp[i - 2 * N + 1] || tmp[i + 2 * N - 1] || tmp[i + 2 * N + 1] ||
              tmp[i - N - 2] || tmp[i - N + 2] || tmp[i + N - 2] || tmp[i + N + 2]))) {
          main[i] = edge;
        }
      }
    }
    for (let y = Math.max(0, by0); y <= Math.min(N - 1, by1); y++) {
      tmp.fill(0, y * N + Math.max(0, bx0), y * N + Math.min(N, bx1 + 1));
    }
  }

  // Smooth unified peanut / figure-8 pull buoy cross-section (joined solidly at waist!)
  function peanutDist(dx, dy) {
    const topD = (dx / 24.5) ** 2 + ((dy + 20.0) / 20.0) ** 2;
    const botD = (dx / 23.0) ** 2 + ((dy - 20.5) / 19.0) ** 2;
    const neck = (dx / 15.8) ** 2 + (dy / 16.5) ** 2;
    return Math.min(topD, botD, neck);
  }

  // Pre-bake extruded two-tone pull buoy sprite once at init for ultra-fast, razor-crisp rendering!
  const frontX = 57, frontY = 76;
  part(() => {
    const slices = 30;
    for (let s = slices; s >= 0; s--) {
      const t = s / slices;
      const scX = frontX + t * 46;
      const scY = frontY - t * 19;
      const isFront = s === 0;
      const isBack = s === slices;
      const step = 0.85;

      for (let dy = -41; dy <= 41; dy += step) {
        for (let dx = -26; dx <= 26; dx += step) {
          const pd = peanutDist(dx, dy);
          if (pd > 1.0) continue;
          const pxX = scX + dx;
          const pxY = scY + dy;
          const rx = Math.round(pxX), ry = Math.round(pxY);
          const isTopBlue = dy < 0;

          if (isFront) {
            if (pd > 0.84) { px(pxX, pxY, K); continue; }
            if (Math.abs(dy) < 1.3) { px(pxX, pxY, K); continue; }
            if (isTopBlue) {
              // Blue upper foam lobe: strong diagonal engraved shading with bright top-left highlight zone
              const dens = 0.36 + (dy + 38) * 0.008 + dx * 0.009;
              px(pxX, pxY, (dx < -4 && dy < -18) ? W : (hatch(rx, ry, 4, 1, 1, 1) || bayer(rx, ry) < dens) ? K : W);
            } else {
              // White lower foam lobe: crisp airy white with delicate cellular foam stipple
              const dens = Math.max(0, (dy * 0.008) + (dx * 0.009) - 0.06);
              px(pxX, pxY, bayer(rx, ry) < dens ? K : W);
            }
          } else if (isBack) {
            px(pxX, pxY, K);
          } else {
            if (Math.abs(dy) < 1.3) { px(pxX, pxY, K); continue; }
            if (isTopBlue) {
              px(pxX, pxY, (hatch(rx, ry, 4, 1, -1, 2) || bayer(rx, ry) < (0.58 + t * 0.14)) ? K : W);
            } else {
              px(pxX, pxY, bayer(rx, ry) < (0.16 + t * 0.22 + (dy > 20 ? 0.22 : 0)) ? K : W);
            }
          }
        }
      }
    }
    seg(frontX + 4, frontY - 38, frontX + 42, frontY - 54, W, 3);
    for (let a = Math.PI * 1.05; a < Math.PI * 1.8; a += 0.08) {
      px(frontX + Math.cos(a) * 18.5, frontY - 20.0 + Math.sin(a) * 14.5, W);
    }
  }, K, 3);

  const buoyIdx = [];
  const buoyCol = [];
  for (let i = 0; i < N * N; i++) {
    if (main[i]) { buoyIdx.push(i); buoyCol.push(main[i]); }
  }

  // Pre-bake base pool water surface once
  main.fill(0);
  part(() => {
    ell(78, 113, 52, 13.5, (x, y, u, v) => {
      return (hatch(x, y, 4, 0, 1, 1) || bayer(x, y) < (0.38 + Math.max(0, v) * 0.34)) ? K : W;
    });
  }, K, 2);
  const waterBuf = new Uint32Array(main);
  const waterIdx = [];
  const waterU = [];
  for (let y = 99; y <= 127; y++) {
    for (let x = 25; x <= 131; x++) {
      const u = (x - 78) / 52, v = (y - 113) / 13.5;
      if (u * u + v * v <= 0.96 && hatch(x, y, 4, 0, 1, 2)) {
        waterIdx.push(y * N + x);
        waterU.push(u);
      }
    }
  }

  function scene(f) {
    const ph = f / 48 * Math.PI * 2;
    const bob = Math.round(Math.sin(ph) * 4.5);
    const sway = Math.round(Math.sin(ph - 0.5) * 1.5);
    main.set(waterBuf);

    // Subtle animated pool water shimmer crests & expanding back ring
    const rip = (f % 24) / 24;
    const rLen = 44 + rip * 14;
    for (let a = Math.PI + 0.1; a < Math.PI * 2 - 0.1; a += 0.045) {
      px(78 + Math.cos(a) * rLen, 114 + Math.sin(a) * (10 + rip * 3), K);
    }
    for (let i = 0; i < waterIdx.length; i++) {
      if (Math.sin(ph * 2 + waterU[i] * 5.2) > 0.65) main[waterIdx[i]] = W;
    }

    // Blit pre-baked molded figure-8 two-tone pull buoy with gentle vertical bobbing
    const off = bob * N + sway;
    for (let i = 0; i < buoyIdx.length; i++) {
      main[buoyIdx[i] + off] = buoyCol[i];
    }

    // Foreground white-capped pool splashes & wave crests
    const waveOff = Math.sin(ph * 2) * 3.0;
    part(() => {
      ell(39 + waveOff * 0.4, 111, 14.5, 5.6, (x, y, u, v) => (v > 0.35 && hatch(x, y, 3, 0, 1, 1)) ? K : W);
      ell(109 - waveOff * 0.4, 107, 15.5, 5.4, (x, y, u, v) => (v > 0.35 && hatch(x, y, 3, 0, 1, 1)) ? K : W);
      seg(29, 109, 48, 111, W, 2);
      seg(99, 105, 118, 107, W, 2);
    }, K, 2);

    // Bouncing water droplets arching on left & right
    const drops = [
      { bx: 29, by: 96, vx: -10, vy: -22, off: 0 },
      { bx: 34, by: 91, vx: -4.5, vy: -25, off: 12 },
      { bx: 120, by: 93, vx: 10, vy: -21, off: 20 },
      { bx: 125, by: 98, vx: 7, vy: -16, off: 34 }
    ];
    for (const d of drops) {
      const t = ((f + d.off) % 24) / 24;
      if (t < 0.72) {
        const p = t / 0.72;
        const dx = d.bx + d.vx * p;
        const dy = d.by + d.vy * p + 27 * p * p;
        part(() => ell(dx, dy, p < 0.45 ? 2.6 : 1.7, p < 0.45 ? 2.8 : 1.7, W), K, 1);
      }
    }

    // Crisp sparkle star on upper blue foam curve
    const sp = f % 36;
    if (sp < 9) {
      const r = [0, 2, 4, 5, 4, 3, 2, 1, 0][sp];
      if (r >= 1) part(() => {
        for (let i = -r; i <= r; i++) {
          px(frontX + 13 + sway + i, frontY - 27 + bob, W);
          px(frontX + 13 + sway, frontY - 27 + bob + i, W);
        }
      }, K, 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return swim_pull_buoy_foam_mono;
}
]);
