window.pixelBatch("7291-mono",[
function(){
const kiwi_mint_agua_glass_mono = (() => {
  // 緑の種が可愛いキウイミント水　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        const i = row + x;
        if (!temp[i]) continue;
        main[i] = temp[i];
      }
    }
    if (e > 0) {
      const yMin = Math.max(1, by0 - e), yMax = Math.min(N - 2, by1 + e);
      const xMin = Math.max(1, bx0 - e), xMax = Math.min(N - 2, bx1 + e);
      for (let y = yMin; y <= yMax; y++) {
        const row = y * N;
        for (let x = xMin; x <= xMax; x++) {
          const i = row + x;
          if (temp[i]) continue;
          if (e === 1) {
            if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N]) main[i] = edge;
          } else if (e === 2) {
            if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
                temp[i - 2] || temp[i + 2] || temp[i - 2 * N] || temp[i + 2 * N] ||
                temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) main[i] = edge;
          } else {
            if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
                temp[i - 2] || temp[i + 2] || temp[i - 2 * N] || temp[i + 2 * N] ||
                temp[i - 3] || temp[i + 3] || temp[i - 3 * N] || temp[i + 3 * N] ||
                temp[i - N - 2] || temp[i - N + 2] || temp[i + N - 2] || temp[i + N + 2] ||
                temp[i - 2 * N - 1] || temp[i - 2 * N + 1] || temp[i + 2 * N - 1] || temp[i + 2 * N + 1] ||
                temp[i - 2 * N - 2] || temp[i - 2 * N + 2] || temp[i + 2 * N - 2] || temp[i + 2 * N + 2]) main[i] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, overLight = false) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      if (r >= 4) { rect(x - 1, y - 1, 3, 3, PAPER); }
    }, INK, overLight ? 2 : 1);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }

  function drawMintLeaf(cx, cy, ang, len, wid, shade) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const pts = [];
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const u = i / steps;
      const notch = (i > 1 && i < steps - 1 && (i & 1)) ? 1.15 : 0.94;
      const w = Math.sin(u * Math.PI) * wid * notch;
      const lx = u * len, ly = -w;
      pts.push([cx + lx * ca - ly * sa, cy + lx * sa + ly * ca]);
    }
    for (let i = steps; i >= 0; i--) {
      const u = i / steps;
      const notch = (i > 1 && i < steps - 1 && (i & 1)) ? 1.15 : 0.94;
      const w = Math.sin(u * Math.PI) * wid * notch;
      const lx = u * len, ly = w;
      pts.push([cx + lx * ca - ly * sa, cy + lx * sa + ly * ca]);
    }
    part(() => {
      poly(pts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * ca + dy * sa) / len;
        const ly = (-dx * sa + dy * ca) / wid;
        if (Math.abs(ly) < 0.09) return PAPER;
        const rib = ((lx * 6 - Math.abs(ly) * 1.4) % 1 + 1) % 1;
        if (rib < 0.14 && Math.abs(ly) > 0.18 && lx > 0.15 && lx < 0.88) return INK;
        const tone = shade + (ly > 0 ? 0.18 : -0.08) + lx * 0.1;
        return bayer(x, y) < tone ? INK : PAPER;
      });
      line(cx, cy, cx + len * 0.92 * ca, cy + len * 0.92 * sa, INK, 1);
    }, INK, 2);
  }

  function drawKiwiSlice(cx, cy, r, ang, partial) {
    part(() => {
      oval(cx, cy, r + 2, r + 2, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const d = Math.hypot(dx, dy) / r;
        if (d > 0.94) return ((x + y) & 1) === 0 ? INK : PAPER;
        if (d > 0.86) return PAPER;
        if (d < 0.28 + 0.05 * Math.sin(Math.atan2(dy, dx) * 9 + ang)) return PAPER;
        if (d < 0.42) return bayer(x, y) < 0.14 ? INK : PAPER;
        const a = Math.atan2(dy, dx) + ang;
        const ray = Math.abs(Math.sin(a * 7));
        const density = 0.22 + (d - 0.3) * 0.38 + (ray > 0.93 ? 0.22 : 0) + (partial ? 0.12 : 0);
        return bayer(x, y) < density ? INK : PAPER;
      });
      // Seed ring
      const count = 11;
      for (let i = 0; i < count; i++) {
        const a = ang + (i / count) * Math.PI * 2;
        const sr = r * (0.48 + (i % 2) * 0.08);
        const sx = cx + Math.cos(a) * sr;
        const sy = cy + Math.sin(a) * sr;
        oval(sx, sy, 1.8, 1.3, INK);
        if (i % 3 === 0) px(sx - 1, sy - 1, PAPER);
      }
      // Subtle outer rim crispness
      arc(cx, cy, r - 0.5, r - 0.5, -2.5, -0.5, PAPER, 1);
    }, INK, 2);
  }

  function drawIceCube(cx, cy, sz, rot, phase) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pts = [[-sz, -sz], [sz, -sz], [sz, sz], [-sz, sz]].map(([lx, ly]) => [
      cx + lx * ca - ly * sa,
      cy + lx * sa + ly * ca
    ]);
    part(() => {
      poly(pts, (x, y) => {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * ca + dy * sa) / sz;
        const ly = (-dx * sa + dy * ca) / sz;
        if (lx < -0.55 || ly < -0.55) return PAPER;
        if (lx + ly < -0.25) return PAPER;
        if (lx > 0.45 && ly > 0.2) return bayer(x, y) < 0.42 ? INK : PAPER;
        if (Math.abs((lx - ly) + 0.15) < 0.12 && phase) return PAPER;
        return bayer(x, y) < 0.18 + (ly + 1) * 0.08 ? INK : PAPER;
      });
      line(pts[0][0] * 0.72 + cx * 0.28, pts[0][1] * 0.72 + cy * 0.28,
           pts[1][0] * 0.72 + cx * 0.28, pts[1][1] * 0.72 + cy * 0.28, PAPER, 2);
      line(pts[0][0] * 0.72 + cx * 0.28, pts[0][1] * 0.72 + cy * 0.28,
           pts[3][0] * 0.72 + cx * 0.28, pts[3][1] * 0.72 + cy * 0.28, PAPER, 2);
    }, INK, 2);
  }

  function glassHalfW(y) {
    const t = clamp((y - 34) / 100, 0, 1);
    return 35 - t * 8;
  }

  function art(t) {
    const ph = (t / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 0.09;
    const bob1 = Math.sin(ph) * 2.4;
    const bob2 = Math.sin(ph + 2.1) * 2.1;

    // Grounded mint leaf sprig peeking behind & over upper-right rim
    drawMintLeaf(86, 36, -0.78 + sway, 32, 11.5, 0.28);
    drawMintLeaf(92, 42, -0.22 - sway * 0.8, 28, 9.5, 0.36);

    // Tapered glass body back & liquid volume
    part(() => {
      const topY = 34, botY = 136;
      const glassPts = [];
      for (let y = topY; y <= botY; y += 4) glassPts.push([74 - glassHalfW(y), y]);
      glassPts.push([74 - 23, botY + 3]);
      glassPts.push([74 + 23, botY + 3]);
      for (let y = botY; y >= topY; y -= 4) glassPts.push([74 + glassHalfW(y), y]);
      poly(glassPts, (x, y) => {
        const hw = glassHalfW(y);
        const u = (x - 74) / hw;
        const surfY = 47 + Math.sin(ph + u * 2.8) * 1.4;
        if (y < surfY) {
          // Clear empty glass throat
          if (u < -0.58 && u > -0.78) return PAPER;
          return bayer(x, y) < 0.08 + Math.max(0, u) * 0.14 ? INK : PAPER;
        }
        // Heavy thick glass base
        if (y > 123) {
          if (y > 126 && y < 133 && u > -0.74 && u < 0.58) return PAPER;
          return bayer(x, y) < 0.36 + (y - 123) * 0.025 ? INK : PAPER;
        }
        // Side thick glass walls
        if (Math.abs(u) > 0.85) {
          return u < 0 ? (u < -0.92 ? INK : PAPER) : (bayer(x, y) < 0.34 ? INK : PAPER);
        }
        // Fresh lime agua shading with engraved vertical refraction & depth
        const depth = (y - surfY) / (123 - surfY);
        let d = 0.14 + depth * 0.18 + Math.max(0, u + 0.15) * 0.18;
        if (y < surfY + 3) d = 0.06;
        if (u > 0.52) d += (((x + y) % 5 === 0) ? 0.16 : 0.04);
        return bayer(x, y) < d ? INK : PAPER;
      });
      // Meniscus ellipse line
      arc(74, 47, 33, 4.5, 0.1, Math.PI - 0.1, INK, 1);
      arc(74, 46, 31, 4.0, 0.25, Math.PI - 0.25, PAPER, 1);
    }, INK, 3);

    // Back partial kiwi slice right side
    drawKiwiSlice(87, 74 + bob2 * 0.6, 15.5, 0.35 + Math.sin(ph) * 0.05, true);

    // Ice cubes gently bobbing
    drawIceCube(62, 69 + bob1, 10.5, -0.22 + sway * 0.5, true);
    drawIceCube(85, 83 + bob2, 11.5, 0.31 - sway * 0.5, false);

    // Prominent lower-left front kiwi slice
    drawKiwiSlice(67, 103 - bob1 * 0.4, 20.5, -0.2 + Math.sin(ph + 1.1) * 0.04, false);

    // Floating tiny kiwi seeds swaying in liquid
    const seeds = [
      [51, 61, 0.0], [74, 57, 0.8], [95, 63, 1.7],
      [53, 84, 2.3], [94, 103, 3.1], [77, 118, 4.2],
      [56, 118, 5.0], [92, 116, 1.2]
    ];
    for (let i = 0; i < seeds.length; i++) {
      const [sx0, sy0, sp] = seeds[i];
      const sx = sx0 + Math.sin(ph + sp) * 2.0;
      const sy = sy0 + Math.cos(ph * 1 + sp) * 1.8;
      oval(sx, sy, 2.1, 1.4, INK);
    }

    // Rising sparkling fizz bubbles with white halos
    for (let i = 0; i < 6; i++) {
      const prog = ((t + i * 8) % 48) / 48;
      const by = 120 - prog * 70;
      const bx = 50 + ((i * 19) % 46) + Math.sin(ph * 2 + i) * 3;
      const br = i % 2 === 0 ? 2.6 : 1.9;
      if (by > 49) {
        oval(bx, by, br + 0.9, br + 0.9, INK);
        oval(bx, by, br - 0.2, br - 0.2, PAPER);
        px(bx - 1, by - 1, PAPER);
      }
    }

    // Foreground glass vertical specular highlight ribbon
    for (let y = 42; y <= 122; y++) {
      const hw = glassHalfW(y);
      const lx = 74 - hw + 8;
      if (y < 92 || (y > 99 && y < 118)) {
        line(lx, y, lx + 4, y, PAPER, 1);
      }
    }
    // Crisp right edge rim highlight separating dark liquid
    for (let y = 48; y <= 120; y++) {
      const hw = glassHalfW(y);
      px(74 + hw - 4, y, PAPER);
    }

    // Curved open glass mouth lip on top
    part(() => {
      oval(74, 34, 35, 7.5, PAPER);
      oval(74, 34, 31, 5.2, (x, y) => bayer(x, y) < 0.22 + (y - 29) * 0.03 ? INK : PAPER);
      arc(74, 34, 33, 6.4, 0, Math.PI, INK, 2);
      arc(74, 35, 31, 5.2, 0.2, Math.PI - 0.2, PAPER, 1);
    }, INK, 2);

    // Small front leaf tucking slightly across upper-right rim
    drawMintLeaf(95, 33, 0.35 + sway * 0.9, 17, 6.5, 0.22);

    // Thick bottom glass base curve highlight
    arc(74, 134, 24, 5.5, 0.15, Math.PI - 0.15, INK, 3);
    arc(74, 131, 21, 4.2, 0.35, Math.PI - 0.45, PAPER, 2);

    // Sparkling glints on glass
    const s1 = pulse(t, 4, 9, 13, 21);
    const s2 = pulse(t, 26, 31, 35, 43);
    if (s1 > 0.1) star(41, 49, 10 * s1, false);
    if (s2 > 0.1) star(111, 86, 9 * s2, false);
    const s3 = pulse(t, 16, 20, 23, 29);
    if (s3 > 0.1) star(107, 50, 7 * s3, true);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return kiwi_mint_agua_glass_mono;
},
function(){
const electric_bean_roaster_mono = (() => {
  // 卓上の小型電動コーヒー焙煎機　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Drum axis: from lower-left (48, 86) up-right to (101, 51)
  const D_ANG = -0.59;
  const CA = Math.cos(D_ANG), SA = Math.sin(D_ANG);
  const DCX = 76, DCY = 67;

  function toWorld(u, v) {
    return [DCX + u * CA - v * SA, DCY + u * SA + v * CA];
  }

  function drawBean(bx, by, rot) {
    const ca = Math.cos(rot), sa = Math.sin(rot);
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const lx = Math.cos(a) * 5.2, ly = Math.sin(a) * 3.4;
      pts.push([bx + lx * ca - ly * sa, by + lx * sa + ly * ca]);
    }
    poly(pts, INK);
    // Crisp curved coffee bean seam highlight
    line(bx - 3.2 * ca, by - 3.2 * sa, bx + 3.2 * ca, by + 3.2 * sa, PAPER, 1);
    px(bx - 1 * sa, by + 1 * ca, PAPER);
  }

  function drawSmoke(cx, cy, r) {
    if (r < 2) return;
    part(() => {
      oval(cx, cy, r, r * 0.88, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / (r * 0.88);
        return bayer(x, y) < Math.max(0, v * 0.45 + u * 0.25 - 0.1) ? INK : PAPER;
      });
    }, INK, 2);
  }

  function art(t) {
    const ph = (t / 48) * Math.PI * 2;
    const vib = Math.sin(ph * 6) * 0.6;

    // Rising aromatic smoke puffs drifting from the upper-right chimney
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48;
      const sx = 104 + Math.sin(p * 4.5 + i * 1.4) * 5 + p * 6;
      const sy = 36 - p * 23;
      const sr = (1 - Math.abs(p * 1.7 - 0.7)) * 6.8 + 2.6;
      if (sy > 11 && sr > 2.2) drawSmoke(sx, sy, sr);
    }

    // Small rear chimney exhaust neck behind upper-right drum endcap
    part(() => {
      poly([[98, 43], [111, 34], [116, 41], [103, 50]], (x, y) => {
        return bayer(x, y) < 0.25 + ((y - 34) * 0.03) ? INK : PAPER;
      });
      line(100, 44, 111, 36, PAPER, 1);
    }, INK, 2);

    // Base chassis machine body
    part(() => {
      // Feet
      rect(24, 130, 18, 9, INK);
      rect(112, 130, 18, 9, INK);
      // Lower heavy plinth
      poly([[18, 128], [22, 107], [134, 107], [138, 128], [133, 134], [23, 134]], (x, y) => {
        if (y < 110) return PAPER;
        if (y < 113) return bayer(x, y) < 0.22 ? INK : PAPER;
        if (y > 129) return INK;
        return bayer(x, y) < 0.62 + (x > 95 ? 0.14 : 0) + (y > 122 ? 0.16 : 0) ? INK : PAPER;
      });
      // Top steel deck shelf bevel
      poly([[22, 107], [30, 96], [126, 96], [134, 107]], (x, y) => {
        if (y < 99) return PAPER;
        return bayer(x, y) < 0.26 + ((y - 96) * 0.03) ? INK : PAPER;
      });
      // Inner recessed roasting bed line
      line(34, 102, 120, 102, INK, 2);
      // Vent slats on lower left front panel
      for (let i = 0; i < 4; i++) {
        line(29, 117 + i * 3.5, 58, 117 + i * 3.5, PAPER, 1);
      }
      // Subtle chassis light rim
      line(23, 109, 133, 109, PAPER, 1);
      line(20, 127, 24, 109, PAPER, 1);
    }, INK, 3);

    // Heating glowing bar under drum
    const heat = 0.5 + 0.5 * Math.sin(ph * 2);
    part(() => {
      poly([[46, 97], [96, 86], [98, 92], [48, 103]], PAPER);
      for (let i = 0; i < 6; i++) {
        const hx = 52 + i * 7;
        const hy = 95 - i * 1.4;
        if (((i + (t >> 2)) % 2) === 0 && heat > 0.2) line(hx, hy - 3, hx + 2, hy - 8, PAPER, 1);
      }
    }, INK, 2);

    // Front right temperature control dial knob
    part(() => {
      oval(111, 119, 10, 10, (x, y) => {
        const dx = x - 111, dy = y - 119;
        return bayer(x, y) < 0.22 + (dx + dy) * 0.03 ? INK : PAPER;
      });
      const ka = -1.2 + Math.sin(ph) * 0.25;
      line(111, 119, 111 + Math.cos(ka) * 7, 119 + Math.sin(ka) * 7, INK, 2);
      arc(111, 119, 7.5, 7.5, -2.6, -1.0, PAPER, 1);
    }, INK, 2);
    // Power LED indicator next to dial
    part(() => oval(91, 120, 3.2, 3.2, (t % 24 < 18) ? PAPER : INK), INK, 2);

    // Rear left support bracket holding lower drum mouth
    part(() => {
      poly([[29, 98], [33, 66], [49, 73], [45, 102]], (x, y) => {
        return bayer(x, y) < 0.58 + (x > 40 ? 0.14 : 0) ? INK : PAPER;
      });
      line(34, 69, 31, 97, PAPER, 1);
    }, INK, 2);

    // Tilted support bracket right side
    part(() => {
      poly([[94, 72], [116, 61], [123, 98], [107, 98]], (x, y) => {
        return bayer(x, y) < 0.55 + (x > 112 ? 0.18 : 0) ? INK : PAPER;
      });
      line(115, 64, 121, 95, PAPER, 1);
    }, INK, 2);

    // Main glass drum silhouette + lower-left collar & upper-right cap
    const drumPts = [];
    for (let s = -34; s <= 34; s += 34) {
      drumPts.push(toWorld(s, -22));
    }
    const pTL = toWorld(-32, -23), pTR = toWorld(32, -23);
    const pBR = toWorld(32, 23), pBL = toWorld(-32, 23);

    part(() => {
      poly([pTL, pTR, pBR, pBL], (x, y) => {
        const dx = x - DCX, dy = y - DCY;
        const u = dx * CA + dy * SA;
        const v = -dx * SA + dy * CA;
        // Back glass wall shading
        if (v < -16) return bayer(x, y) < 0.28 ? INK : PAPER;
        if (v > 14) return bayer(x, y) < 0.45 + (v - 14) * 0.04 ? INK : PAPER;
        // Airy glass body
        return bayer(x, y) < 0.12 + (v + 23) * 0.008 ? INK : PAPER;
      });
      // Tumbling agitator blade lines rotating inside drum
      const bladeV = Math.sin(ph * 2) * 14;
      const b0 = toWorld(-27, bladeV), b1 = toWorld(27, bladeV);
      line(b0[0], b0[1], b1[0], b1[1], INK, 1);

      // Well-spaced tumbling coffee beans cycling cleanly along drum interior
      for (let i = 0; i < 6; i++) {
        const bp = ph * 2 + i * 1.15;
        const u = -21 + ((i * 15 + t * 0.75) % 42);
        const hop = Math.abs(Math.sin(bp * 1.1)) * 10;
        const v = 12 - hop + vib;
        const [bx, by] = toWorld(u, v);
        drawBean(bx, by, bp * 0.7 + i);
      }

      // Clean diagonal curved specular streaks across clear glass front
      const g1a = toWorld(-25, -15), g1b = toWorld(24, -15);
      line(g1a[0], g1a[1], g1b[0], g1b[1], PAPER, 3);
      const g2a = toWorld(-23, -8), g2b = toWorld(8, -8);
      line(g2a[0], g2a[1], g2b[0], g2b[1], PAPER, 2);
      // Lower glass rim edge highlight
      const g3a = toWorld(-26, 19), g3b = toWorld(26, 19);
      line(g3a[0], g3a[1], g3b[0], g3b[1], PAPER, 1);
    }, INK, 3);

    // Lower-left collar flange
    const lc = toWorld(-32, 0);
    part(() => {
      const cPts = [toWorld(-41, -24), toWorld(-28, -24), toWorld(-28, 24), toWorld(-41, 24)];
      poly(cPts, (x, y) => {
        const dy = (x - lc[0]) * -SA + (y - lc[1]) * CA;
        return bayer(x, y) < 0.25 + ((dy + 24) / 48) * 0.5 ? INK : PAPER;
      });
      const r0 = toWorld(-38, -18), r1 = toWorld(-38, 12);
      line(r0[0], r0[1], r1[0], r1[1], PAPER, 2);
    }, INK, 2);

    // Upper-right brass/copper motor cap flange with crisp woodcut shading
    const rc = toWorld(33, 0);
    part(() => {
      const rPts = [toWorld(27, -25), toWorld(42, -23), toWorld(44, 21), toWorld(27, 25)];
      poly(rPts, (x, y) => {
        const dy = (x - rc[0]) * -SA + (y - rc[1]) * CA;
        if (dy < -13) return PAPER;
        if (dy < -7) return bayer(x, y) < 0.2 ? INK : PAPER;
        if (dy > 14) return INK;
        return bayer(x, y) < 0.34 + (dy / 48) * 0.45 ? INK : PAPER;
      });
      // Center hub dot
      const hub = toWorld(42, 0);
      oval(hub[0], hub[1], 5, 6, PAPER);
      oval(hub[0], hub[1], 2.5, 3, INK);
      // Curved highlight separating endcap rim from drum
      const e0 = toWorld(28, -21), e1 = toWorld(28, 18);
      line(e0[0], e0[1], e1[0], e1[1], PAPER, 1);
    }, INK, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return electric_bean_roaster_mono;
},
function(){
const clover_meadow_windmill_mono = (() => {
  // 白い雲とシロツメクサの大草原　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash2(x, y) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function rrectDist(x, y, cx, cy, hw, hh, r) {
    const qx = Math.abs(x - cx) - hw + r;
    const qy = Math.abs(y - cy) - hh + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    if (rrectDist(x, y, 78, 78, 57, 57, 18) > 0) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        if (rrectDist(x, y, 78, 78, 57, 57, 18) > 0) continue;
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function backHillY(x) {
    return 82 - Math.sin((x - 18) * 0.036) * 8 - (x > 85 ? (x - 85) * 0.14 : 0);
  }
  function frontHillY(x) {
    return 97 - Math.cos((x - 32) * 0.042) * 7 + (x - 78) * -0.06;
  }

  function drawCloud(cx, cy, s) {
    part(() => {
      oval(cx - 19 * s, cy + 5 * s, 14 * s, 10 * s, PAPER);
      oval(cx + 18 * s, cy + 5 * s, 15 * s, 10 * s, PAPER);
      oval(cx - 8 * s, cy - 5 * s, 15 * s, 13 * s, PAPER);
      oval(cx + 8 * s, cy - 8 * s, 16 * s, 15 * s, PAPER);
      oval(cx, cy + 6 * s, 26 * s, 9 * s, PAPER);
      // Soft engraving stipple belly shadow along base of billowing cloud
      for (let y = Math.round(cy + 3 * s); y <= Math.round(cy + 16 * s); y++) {
        for (let x = Math.round(cx - 32 * s); x <= Math.round(cx + 32 * s); x++) {
          if (temp[y * N + x]) {
            const v = (y - (cy + 3 * s)) / (13 * s);
            if (bayer(x, y) < v * 0.34) temp[y * N + x] = INK;
          }
        }
      }
    }, INK, 2);
  }

  // Clover blossoms positioned organically across the sweeping meadow
  const clovers = [];
  for (let i = 0; i < 30; i++) {
    const cx = 24 + ((i * 37) % 108);
    const hy = frontHillY(cx);
    const cy = hy + 5 + ((i * 23) % Math.max(8, Math.floor(131 - hy - 8)));
    clovers.push([cx, cy, 1.8 + (cy - 92) * 0.032]);
  }

  // Precompute static engraved woodcut sky + hills background buffer once for fast rendering
  const bgBuf = new Uint32Array(N * N);
  function buildBg() {
    for (let y = 18; y <= 138; y++) {
      for (let x = 18; x <= 138; x++) {
        if (rrectDist(x, y, 78, 78, 57, 57, 18) > 0) continue;
        const bh = backHillY(x);
        const fh = frontHillY(x);
        if (y < bh) {
          const skyFrac = (y - 20) / Math.max(1, bh - 20);
          const gap = skyFrac < 0.36 ? 3 : skyFrac < 0.7 ? 4 : 6;
          const stripe = (y % gap) === 0 && bayer(x, y) < (0.82 - skyFrac * 0.45);
          bgBuf[y * N + x] = stripe ? INK : PAPER;
        } else if (y < fh) {
          const d = 0.20 + ((y - bh) * 0.015) + (((x + y * 2) % 6 === 0) ? 0.12 : 0);
          if (y < bh + 2) bgBuf[y * N + x] = INK;
          else if (y < bh + 4) bgBuf[y * N + x] = PAPER;
          else bgBuf[y * N + x] = bayer(x, y) < d ? INK : PAPER;
        } else {
          const depth = (y - fh) / (136 - fh);
          let d = 0.30 + depth * 0.24;
          if (((x - Math.floor(y * 0.45)) % 5 + 5) % 5 === 0) d += 0.16;
          if (hash2(x >> 1, y) > 0.88) d += 0.12;
          if (y < fh + 2.2) bgBuf[y * N + x] = INK;
          else if (y < fh + 4.0) bgBuf[y * N + x] = PAPER;
          else bgBuf[y * N + x] = bayer(x, y) < d ? INK : PAPER;
        }
      }
    }
    // Pre-stamp bold rounded vignette badge border
    for (let y = 10; y <= 146; y++) {
      for (let x = 10; x <= 146; x++) {
        const d = rrectDist(x, y, 78, 78, 62, 62, 21);
        if (d > 0) continue;
        if (d >= -4.2) bgBuf[y * N + x] = INK;
        else if (d >= -5.6) bgBuf[y * N + x] = PAPER;
      }
    }
  }
  buildBg();

  function art(t) {
    const ph = (t / 48) * Math.PI * 2;
    const drift = (t / 48) * 18;
    main.set(bgBuf);

    // 2. Billowing white cumulus clouds drifting smoothly
    drawCloud(50 + Math.sin(ph) * 5, 44, 0.92);
    drawCloud(102 - Math.cos(ph) * 4 + (drift * 0.15), 50, 0.68);
    drawCloud(31 + drift * 0.12, 62, 0.48);

    // 3. Distant right-crest wooden windmill with spinning 4-blade lattice sails
    const wx = 104, wy = 71;
    part(() => {
      poly([[wx - 7, wy + 12], [wx - 4.5, wy - 10], [wx + 4.5, wy - 10], [wx + 7, wy + 12]], (x, y) => {
        if (x < wx - 1) return PAPER;
        if (y % 4 === 0) return INK;
        return bayer(x, y) < 0.32 ? INK : PAPER;
      });
      rect(wx - 2, wy + 5, 4, 7, INK);
      poly([[wx - 6.5, wy - 10], [wx, wy - 17], [wx + 6.5, wy - 10]], INK);
      px(wx - 1, wy - 13, PAPER);
    }, INK, 2);

    const hubX = wx, hubY = wy - 9;
    const baseAng = ph;
    for (let b = 0; b < 4; b++) {
      const a = baseAng + b * Math.PI * 0.5;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ex = hubX + ca * 20, ey = hubY + sa * 20;
      const px0 = -sa, py0 = ca;
      part(() => {
        const sailPoly = [
          [hubX + ca * 4, hubY + sa * 4],
          [ex, ey],
          [ex + px0 * 5.5, ey + py0 * 5.5],
          [hubX + ca * 5 + px0 * 5.5, hubY + sa * 5 + py0 * 5.5]
        ];
        poly(sailPoly, PAPER);
        for (let r = 8; r <= 18; r += 4.5) {
          line(hubX + ca * r, hubY + sa * r,
               hubX + ca * r + px0 * 5.2, hubY + sa * r + py0 * 5.2, INK, 1);
        }
      }, INK, 1);
      line(hubX, hubY, ex, ey, INK, 2);
    }
    part(() => oval(hubX, hubY, 2.5, 2.5, PAPER), INK, 1);

    // 4. Delicate swaying white trefoil clover flower tufts rippling left-to-right
    for (let i = 0; i < clovers.length; i++) {
      const [bx, by, r] = clovers[i];
      const sway = Math.sin(ph - bx * 0.08) * (1.2 + (by - 92) * 0.038);
      const fx = bx + sway;
      const fy = by - Math.abs(sway) * 0.3;
      line(bx, by + r + 2, fx, fy + 1, INK, 1);
      // Crisp 3-floret white clover blossom with tiny dark ink separation
      oval(fx - r * 0.65, fy + 0.5, r * 0.72, r * 0.62, INK);
      oval(fx + r * 0.65, fy + 0.5, r * 0.72, r * 0.62, INK);
      oval(fx, fy - r * 0.45, r * 0.78, r * 0.68, INK);
      oval(fx - r * 0.65, fy + 0.5, r * 0.42, r * 0.35, PAPER);
      oval(fx + r * 0.65, fy + 0.5, r * 0.42, r * 0.35, PAPER);
      oval(fx, fy - r * 0.45, r * 0.48, r * 0.40, PAPER);
    }

    // Crisp wind sweep streaks drifting left-to-right across sky & meadow
    for (let w = 0; w < 2; w++) {
      const wp = ((t + w * 24) % 48) / 48;
      const wx0 = 26 + wp * 78;
      const wy0 = w === 0 ? 105 : 64;
      const len = 14 - Math.abs(wp - 0.5) * 18;
      if (len > 3) {
        line(wx0, wy0, wx0 + len, wy0 - 1, INK, 1);
        line(wx0 + 1, wy0 - 1, wx0 + len - 1, wy0 - 2, PAPER, 1);
      }
    }

    // Re-stamp crisp outer frame rim cleanly over moving clouds/sails
    for (let y = 10; y <= 146; y++) {
      for (let x = 10; x <= 146; x++) {
        const d = rrectDist(x, y, 78, 78, 62, 62, 21);
        if (d > 0) continue;
        if (d >= -4.2) main[y * N + x] = INK;
        else if (d >= -5.6) main[y * N + x] = PAPER;
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clover_meadow_windmill_mono;
},
function(){
const whale_baleen_comb_mono = (() => {
  // 櫛のように並ぶクジラのひげ　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = by0; y <= by1; y++) {
      const row = y * N;
      for (let x = bx0; x <= bx1; x++) {
        if (temp[row + x]) main[row + x] = temp[row + x];
      }
    }
    if (e > 0) {
      const yMin = Math.max(1, by0 - e), yMax = Math.min(N - 2, by1 + e);
      const xMin = Math.max(1, bx0 - e), xMax = Math.min(N - 2, bx1 + e);
      for (let y = yMin; y <= yMax; y++) {
        const row = y * N;
        for (let x = xMin; x <= xMax; x++) {
          const i = row + x;
          if (temp[i]) continue;
          if (e === 2) {
            if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
                temp[i - 2] || temp[i + 2] || temp[i - 2 * N] || temp[i + 2 * N] ||
                temp[i - N - 1] || temp[i - N + 1] || temp[i + N - 1] || temp[i + N + 1]) main[i] = edge;
          } else {
            if (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N] ||
                temp[i - 2] || temp[i + 2] || temp[i - 2 * N] || temp[i + 2 * N] ||
                temp[i - 3] || temp[i + 3] || temp[i - 3 * N] || temp[i + 3 * N] ||
                temp[i - N - 2] || temp[i - N + 2] || temp[i + N - 2] || temp[i + N + 2] ||
                temp[i - 2 * N - 1] || temp[i - 2 * N + 1] || temp[i + 2 * N - 1] || temp[i + 2 * N + 1] ||
                temp[i - 2 * N - 2] || temp[i - 2 * N + 2] || temp[i + 2 * N - 2] || temp[i + 2 * N + 2]) main[i] = edge;
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function art(t) {
    const ph = (t / 48) * Math.PI * 2;
    const breath = Math.sin(ph) * 1.4;

    // 1. Back row dark gum underside recess behind baleen roots
    part(() => {
      const arch = [];
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const x = 22 + u * 112;
        const y = 78 - Math.sin(u * Math.PI) * 19 + breath * 0.4;
        arch.push([x, y]);
      }
      arch.push([134, 91]);
      arch.push([22, 91]);
      poly(arch, (x, y) => bayer(x, y) < 0.62 ? INK : PAPER);
    }, INK, 2);

    // 2. Hanging fan of slender curved cream baleen comb plates swaying in current
    const plates = 16;
    for (let i = 0; i < plates; i++) {
      const u = i / (plates - 1);
      const center = u - 0.5;
      const rootX = 27 + u * 102;
      const rootY = 74 - Math.sin(u * Math.PI) * 18 + breath * 0.5;
      const len = 30 + Math.sin(u * Math.PI) * 29 - Math.abs(center) * 3;
      const sway = Math.sin(ph - u * 4.5) * 3.8 + Math.sin(ph * 2 - u * 2.2) * 1.2;
      const splay = center * 10;
      const tipX = rootX + sway + splay;
      const tipY = rootY + len + Math.cos(ph - u * 3.8) * 1.4;
      const midX = (rootX + tipX) * 0.5 + sway * 0.25 + splay * 0.1;
      const midY = (rootY + tipY) * 0.5;
      const wTop = 3.5;
      const wMid = 3.0;
      const wTip = 1.9;

      part(() => {
        const blade = [
          [rootX - wTop, rootY - 2],
          [rootX + wTop, rootY - 2],
          [midX + wMid, midY],
          [tipX + wTip, tipY],
          [tipX, tipY + 2.4],
          [tipX - wTip, tipY],
          [midX - wMid, midY]
        ];
        poly(blade, (x, y) => {
          const v = Math.max(0, Math.min(1, (y - rootY) / Math.max(1, len)));
          if (x < rootX + sway * v * 0.6 && v < 0.72) return PAPER;
          const rib = ((y - rootY) % 6) < 1;
          const d = 0.08 + v * 0.24 + (rib ? 0.12 : 0) + (i === 0 || i === plates - 1 ? 0.12 : 0);
          return bayer(x, y) < d ? INK : PAPER;
        });
      }, INK, 2);
    }

    // 3. Heavy arched dark navy upper whale jaw/lip dome over the comb roots
    part(() => {
      const upper = [];
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const x = 19 + u * 118;
        const y = 66 - Math.sin(u * Math.PI) * 41 + breath * 0.4;
        upper.push([x, y]);
      }
      for (let i = 24; i >= 0; i--) {
        const u = i / 24;
        const x = 19 + u * 118;
        const y = 80 - Math.sin(u * Math.PI) * 21 + breath * 0.4;
        upper.push([x, y]);
      }
      poly(upper, (x, y) => {
        const u = (x - 19) / 118;
        const topY = 66 - Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * 41 + breath * 0.4;
        const botY = 80 - Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * 21 + breath * 0.4;
        const v = (y - topY) / Math.max(1, botY - topY);
        if (v < 0.22) return bayer(x, y) < 0.24 ? INK : PAPER;
        if (v > 0.87) return INK;
        const h1 = (Math.floor(x * 0.35 + y * 0.85) % 4) === 0;
        const d = 0.44 + v * 0.32 + (u > 0.65 ? 0.12 : 0) + (h1 ? 0.14 : 0);
        return bayer(x, y) < d ? INK : PAPER;
      });
      // Crisp bright white inner rim curve separating curved top from heavy ink edge
      for (let i = 2; i <= 22; i++) {
        const u = i / 24;
        const x = 19 + u * 118;
        const y = 71 - Math.sin(u * Math.PI) * 39 + breath * 0.4;
        px(x, y, PAPER);
        if (i > 4 && i < 19) px(x, y + 1, PAPER);
      }
    }, INK, 3);

    // 4. Water current flow beads drifting horizontally across the comb tips
    for (let i = 0; i < 6; i++) {
      const p = ((t + i * 8) % 48) / 48;
      const bx = 20 + p * 116;
      const by = 92 + (i % 3) * 14 + Math.sin(p * Math.PI * 2 + i) * 4;
      const br = (i % 2 === 0) ? 2.4 : 1.7;
      oval(bx, by, br + 0.9, br + 0.9, INK);
      oval(bx, by, br - 0.1, br - 0.1, PAPER);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return whale_baleen_comb_mono;
},
function(){
const brass_hourglass_locket_mono = (() => {
  // 砂が落ちる極小砂時計チャーム　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c, w = 1) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry)));
    let q = [cx + Math.cos(a0) * rx, cy + Math.sin(a0) * ry];
    for (let i = 1; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      const r = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
      line(q[0], q[1], r[0], r[1], c, w);
      q = r;
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function pulse(t, a, b, c, d) {
    return Math.max(0, Math.min(1, (t - a) / (b - a), (d - t) / (d - c)));
  }
  function star(x, y, r, overLight = false) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      if (r >= 4) rect(x - 1, y - 1, 3, 3, PAPER);
    }, INK, overLight ? 2 : 1);
  }

  function bulbHalfW(y) {
    // Upper bulb y=46..78, narrow neck at y=79, lower bulb y=80..112
    const d = Math.abs(y - 79) / 33;
    if (d < 0.08) return 3.2;
    return 3.2 + Math.pow(Math.sin(Math.min(1, d) * Math.PI * 0.5), 0.72) * 21.5;
  }

  function drawBrassCol(cx) {
    part(() => {
      for (let y = 44; y <= 114; y++) {
        const dMid = Math.abs(y - 79);
        const bead = dMid < 7 ? Math.cos(dMid / 7 * Math.PI * 0.5) * 3.8 : 0;
        const r = 4.2 + bead + (dMid > 28 ? (dMid - 28) * 0.45 : 0);
        for (let x = Math.round(cx - r); x <= Math.round(cx + r); x++) {
          const u = (x - cx) / r;
          const col = (u < -0.25 && u > -0.78) ? PAPER : bayer(x, y) < 0.25 + (u + 0.3) * 0.55 ? INK : PAPER;
          px(x, y, col);
        }
      }
      oval(cx, 79, 8.2, 5.2, (x, y) => {
        const u = (x - cx) / 8.2, v = (y - 79) / 5.2;
        if (u < -0.1 && v < 0.2) return PAPER;
        return bayer(x, y) < 0.25 + Math.max(0, u * 0.4 + v * 0.4) ? INK : PAPER;
      });
    }, INK, 2);
  }

  function art(t) {
    const ph = (t / 48) * Math.PI * 2;
    const drain = 0.22 * (Math.sin(ph) * 0.5 + 0.5); // subtle breathing loop so loop seam is seamless

    // Top locket bail ring loop
    part(() => {
      oval(78, 22, 10, 9.5, (x, y) => {
        const u = (x - 78) / 10, v = (y - 22) / 9.5;
        if (Math.hypot(u, v) < 0.48) return 0;
        return (u < -0.1 && v < 0.1) ? PAPER : bayer(x, y) < 0.3 + (u + v) * 0.28 ? INK : PAPER;
      });
    }, INK, 2);

    // Bottom finial drop knob
    part(() => {
      oval(78, 134, 8, 6.5, (x, y) => {
        const u = (x - 78) / 8, v = (y - 134) / 6.5;
        return (u < 0 && v < 0.1) ? PAPER : bayer(x, y) < 0.34 + (u + v) * 0.35 ? INK : PAPER;
      });
    }, INK, 2);

    // Inner clear hourglass bulbs + golden stippled sand
    part(() => {
      for (let y = 46; y <= 112; y++) {
        const hw = bulbHalfW(y);
        for (let x = Math.round(78 - hw); x <= Math.round(78 + hw); x++) {
          const u = (x - 78) / hw;
          let col = PAPER;
          if (y < 79) {
            // Upper chamber sand level gently dimpled toward center drain funnel
            const rimY = 62 + Math.round(drain * 9) + Math.max(0, 1 - Math.abs(u) * 1.4) * 5;
            if (y >= rimY) {
              const d = 0.22 + (y - rimY) * 0.015 + Math.max(0, u) * 0.32;
              col = bayer(x, y) < d ? INK : PAPER;
            } else {
              // Empty clear glass upper dome
              col = (u > -0.78 && u < -0.46) ? PAPER : (bayer(x, y) < 0.12 + Math.max(0, u) * 0.2 ? INK : PAPER);
            }
          } else {
            // Lower chamber sand mound pyramid
            const moundTop = 94 - Math.round(drain * 6);
            const moundY = moundTop + Math.abs(u) * 20;
            if (y >= moundY && y <= 112) {
              const d = 0.18 + ((y - moundY) * 0.018) + Math.max(0, u) * 0.36;
              col = bayer(x, y) < d ? INK : PAPER;
            } else {
              col = (u > -0.78 && u < -0.5) ? PAPER : (bayer(x, y) < 0.10 + Math.max(0, u) * 0.18 ? INK : PAPER);
            }
          }
          px(x, y, col);
        }
      }
      // Curved bright glass specular streaks on left shoulders
      arc(78, 59, 17, 13, 2.35, 3.3, PAPER, 2);
      arc(78, 99, 17, 13, 2.95, 3.9, PAPER, 2);
    }, INK, 2);

    // Falling golden sand stream down the narrow waist (animated grain beats)
    for (let y = 78; y <= 94; y++) {
      const grainOn = ((y + t) % 3) !== 0;
      px(78, y, grainOn ? INK : PAPER);
      if ((y + t) % 4 === 0) px(79, y, PAPER);
    }
    // Crisp continuous glint sparkles along frame across the full 48-frame cycle
    const s1 = pulse(t, 2, 7, 11, 19);
    const s2 = pulse(t, 18, 24, 29, 36);
    const s3 = pulse(t, 34, 39, 43, 47);
    if (s1 > 0.1) star(41, 37, 9 * s1, true);
    if (s2 > 0.1) star(114, 117, 9 * s2, false);
    if (s3 > 0.1) star(112, 42, 7 * s3, true);
    // Tiny bouncing grains around peak
    if ((t % 6) < 4) px(75, 92 - (t % 3), INK);
    if (((t + 3) % 6) < 4) px(81, 91 - ((t + 1) % 3), INK);

    // Left & right turned brass pillars
    drawBrassCol(44);
    drawBrassCol(112);

    // Top ornate brass cap
    part(() => {
      oval(78, 30, 20, 6.5, (x, y) => bayer(x, y) < 0.20 + (x - 78) * 0.012 ? INK : PAPER);
      for (let y = 34; y <= 46; y++) {
        const hw = y < 38 ? 38 : (y < 43 ? 42 : 39);
        for (let x = 78 - hw; x <= 78 + hw; x++) {
          const u = (x - 78) / hw;
          if (y === 35 || (u > -0.62 && u < -0.25 && y < 44)) px(x, y, PAPER);
          else px(x, y, bayer(x, y) < 0.24 + (u + 0.35) * 0.36 + (y > 43 ? 0.16 : 0) ? INK : PAPER);
        }
      }
    }, INK, 3);

    // Bottom ornate brass base cap
    part(() => {
      for (let y = 112; y <= 125; y++) {
        const hw = y > 121 ? 38 : (y > 116 ? 42 : 39);
        for (let x = 78 - hw; x <= 78 + hw; x++) {
          const u = (x - 78) / hw;
          if (y === 113 || (u > -0.62 && u < -0.25 && y < 123)) px(x, y, PAPER);
          else px(x, y, bayer(x, y) < 0.24 + (u + 0.35) * 0.36 + (y > 122 ? 0.16 : 0) ? INK : PAPER);
        }
      }
      oval(78, 126, 22, 5.2, (x, y) => bayer(x, y) < 0.34 + (x - 78) * 0.012 ? INK : PAPER);
    }, INK, 3);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_hourglass_locket_mono;
},
function(){
const corduroy_pinafore_dress_mono = (() => {
  // 前ポケットの茶色ジャンスカ　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function corduroy(x, y, cx, flare, shade) {
    const u = (x - cx) / (1 + flare);
    const wale = ((u % 4) + 4) % 4;
    if (wale < 1.15) return bayer(x, y) < shade + 0.42 ? INK : PAPER;
    if (wale < 2.15) return bayer(x, y) < shade - 0.14 ? INK : PAPER;
    return bayer(x, y) < shade + 0.12 ? INK : PAPER;
  }

  function drawWoodButton(cx, cy, r) {
    part(() => {
      oval(cx, cy, r, r, (x, y) => {
        const dx = x - cx, dy = y - cy;
        if (dx + dy < -1.5) return PAPER;
        return bayer(x, y) < 0.42 + (dx + dy) * 0.08 ? INK : PAPER;
      });
      // Two tiny buttonholes
      px(cx - 1.3, cy, INK);
      px(cx + 1.3, cy, INK);
    }, INK, 2);
  }

  function drawPocket(x0, y0, w, h, tilt) {
    const pts = [
      [x0 + tilt, y0],
      [x0 + w + tilt, y0],
      [x0 + w - tilt * 0.5, y0 + h - 7],
      [x0 + w - tilt * 0.5 - 6, y0 + h],
      [x0 + 6 - tilt * 0.5, y0 + h],
      [x0 - tilt * 0.5, y0 + h - 7]
    ];
    part(() => {
      poly(pts, (x, y) => {
        const relY = y - y0;
        if (relY < 4) return PAPER;
        if (relY < 7) return INK;
        return corduroy(x, y, x0 + w * 0.5, 0, 0.24 + (relY / h) * 0.18 + ((x - x0) / w) * 0.16);
      });
      // Top pocket welt rim highlight & stitching
      line(x0 + tilt + 2, y0 + 2, x0 + w + tilt - 2, y0 + 2, PAPER, 2);
    }, INK, 2);
    drawWoodButton(x0 + w * 0.5 + tilt * 0.6, y0 + 11, 3.6);
  }

  function art(t) {
    const ph = (t / 48) * Math.PI * 2;
    const sway = Math.sin(ph) * 2.2;
    const hemWave = Math.sin(ph) * 2.4;

    // 1. Rear neckline curved inner back collar peeking between straps
    part(() => {
      poly([[56, 40], [64, 34], [92, 34], [100, 40], [92, 46], [64, 46]], (x, y) => {
        return bayer(x, y) < 0.72 ? INK : PAPER;
      });
    }, INK, 2);

    // 2. Shoulder straps curving upward and gently bobbing
    const strapL = [[52, 48], [53, 18 + sway * 0.3], [65, 17 + sway * 0.3], [66, 48]];
    const strapR = [[90, 48], [91, 17 - sway * 0.3], [103, 18 - sway * 0.3], [104, 48]];
    for (const st of [strapL, strapR]) {
      part(() => {
        poly(st, (x, y) => {
          if (y < 23) return bayer(x, y) < 0.25 ? INK : PAPER;
          return corduroy(x, y, 78, 0, 0.22 + (y - 18) * 0.008);
        });
        // Subtle strap left highlight edge
        line(st[0][0] + 2, st[0][1] - 4, st[1][0] + 2, st[1][1] + 2, PAPER, 1);
      }, INK, 2);
    }

    // 3. Flared A-line corduroy skirt with pleated folds & scalloped hem
    part(() => {
      const skirtPts = [];
      skirtPts.push([51, 68]);
      skirtPts.push([105, 68]);
      // Right flare curving outward with breeze sway
      skirtPts.push([115 + sway * 0.5, 98]);
      skirtPts.push([126 + hemWave, 131]);
      // Soft pleated scalloped bottom hem
      const pleats = 8;
      for (let i = pleats; i >= 0; i--) {
        const u = i / pleats;
        const hx = 30 + hemWave + u * 96;
        const waveY = 132 + Math.sin(u * Math.PI * 4) * 3.8 + Math.cos(ph + u * 5) * 1.4;
        skirtPts.push([hx, waveY]);
      }
      // Left flare back to waist
      skirtPts.push([41 + sway * 0.5, 98]);

      poly(skirtPts, (x, y) => {
        const fy = (y - 68) / 66;
        const pleat = Math.sin(((x - (78 + hemWave * fy)) / (27 + fy * 21)) * Math.PI * 3.5);
        let shade = 0.18 + fy * 0.14 + Math.max(0, -pleat) * 0.18;
        if (y < 75) shade += 0.16;
        if (x > 88 + fy * 10) shade += 0.10;
        if (y > 125) shade += 0.16;
        return corduroy(x - hemWave * fy * 0.4, y, 78 + hemWave * fy * 0.25, fy * 0.65, shade);
      });
      // Crisp bright white top-left pleat ridge lines
      line(61, 74, 48 + hemWave * 0.7, 126, PAPER, 1);
      line(77, 74, 77 + hemWave * 0.7, 127, PAPER, 1);
    }, INK, 3);

    // 4. Square front bib apron
    part(() => {
      poly([[52, 38], [104, 38], [106, 65], [50, 65]], (x, y) => {
        if (y < 41) return PAPER;
        const shade = 0.20 + (y - 38) * 0.006 + (x > 88 ? 0.16 : 0);
        return corduroy(x, y, 78, 0, shade);
      });
      // Top dashed decorative stitch line
      for (let x = 55; x <= 101; x += 5) line(x, 42, x + 2, 42, INK, 1);
      // Small chest flap accent seam
      line(64, 52, 92, 52, INK, 1);
      line(64, 51, 92, 51, PAPER, 1);
    }, INK, 2);

    // 5. Fitted corduroy waistband belt
    part(() => {
      poly([[49, 62], [107, 62], [108, 72], [48, 72]], (x, y) => {
        if (y === 63) return PAPER;
        if (y > 70) return INK;
        return bayer(x, y) < 0.28 + (x > 84 ? 0.18 : 0) + (((x % 5) === 0) ? 0.25 : 0) ? INK : PAPER;
      });
    }, INK, 2);

    // 6. Two front patch pockets with wooden buttons
    drawPocket(41 + sway * 0.2, 83, 25, 29, 2.5);
    drawPocket(90 + sway * 0.2, 83, 25, 29, -2.5);

    // 7. Signature wooden buttons securing straps to chest bib
    drawWoodButton(59, 44, 4.4);
    drawWoodButton(97, 44, 4.4);
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return corduroy_pinafore_dress_mono;
},
function(){
const celtic_harp_lap_mono = (() => {
  // 膝に乗る小ぶりなケルトの竪琴　12fps・36コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function thickCurve(pts, radFn, shadeFn) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const steps = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
      for (let s = 0; s <= steps; s++) {
        const k = s / steps;
        const u = (i + k) / (pts.length - 1);
        const cx = x0 + (x1 - x0) * k, cy = y0 + (y1 - y0) * k;
        const r = radFn(u);
        oval(cx, cy, r, r, (x, y) => shadeFn(x, y, cx, cy, r, u));
      }
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      if (r >= 4) rect(x - 1, y - 1, 3, 3, PAPER);
    }, INK, 1);
  }

  function woodShade(x, y, cx, cy, r, lightBias = 0) {
    const dx = (x - cx) / r, dy = (y - cy) / r;
    const l = Math.max(0, -0.55 * dx - 0.65 * dy + 0.48 + lightBias);
    if (l > 0.85) return PAPER;
    const grain = (Math.floor((x * 0.4 + y * 0.9)) % 6) === 0 ? 0.14 : 0;
    const d = Math.max(0.06, 0.72 - l * 0.75 + grain);
    return bayer(x, y) < d ? INK : PAPER;
  }

  // Exact matching geometry from visual reference:
  // Curved forepillar on LEFT, harmonic neck dipping top-center, thick diagonal soundbox descending RIGHT->BOTTOM-LEFT
  function neckPt(u) {
    // From left crown (35, 30) dipping smoothly to (78, 56) rising to right shoulder (121, 46)
    const x = 35 + u * 86;
    const y = 30 + Math.sin(u * Math.PI) * 23 + u * 16 - Math.sin(u * Math.PI * 2) * 3.5;
    return [x, y];
  }
  function bodyPt(u) {
    // Soundbox from bottom foot (56, 127) sweeping up-right to knee shoulder (121, 46)
    const x = 56 + u * 65;
    const y = 127 - u * 81;
    return [x, y];
  }

  // Precompute static carved wooden harp frame once on init for ultra-fast smooth rendering
  const harpBuf = new Uint32Array(N * N);
  function buildHarpFrame() {
    main.fill(0);
    // Curved wooden forepillar bow on left rising to carved scroll crown
    const pillarPts = [
      [56, 127], [38, 114], [29, 92], [29, 68], [33, 44], [35, 30]
    ];
    part(() => {
      thickCurve(pillarPts, (u) => 8.5 + Math.sin(u * Math.PI) * 1.8 - (u > 0.85 ? 1.5 : 0),
        (x, y, cx, cy, r) => woodShade(x, y, cx, cy, r, 0.08));
      oval(33, 30, 9.5, 9.5, (x, y) => woodShade(x, y, 33, 30, 9.5, 0.14));
      oval(33, 30, 3.6, 3.6, INK);
      px(32, 29, PAPER);
    }, INK, 3);

    // Harmonic curved top neck swooping from scroll crown to upper-right knee
    const neckPts = [];
    for (let i = 0; i <= 14; i++) neckPts.push(neckPt(i / 14));
    part(() => {
      thickCurve(neckPts, (u) => 8.0 + u * 2.2 - Math.sin(u * Math.PI) * 1.2,
        (x, y, cx, cy, r) => woodShade(x, y, cx, cy, r, 0.12));
      for (let i = 1; i < 10; i++) {
        const [px0, py0] = neckPt(0.08 + i * 0.082);
        oval(px0, py0 - 2, 1.8, 1.8, PAPER);
        px(px0, py0 - 2, INK);
      }
    }, INK, 3);

    // Broad carved diagonal soundbox descending down-left from right knee
    const bodyPts = [];
    for (let i = 0; i <= 12; i++) bodyPts.push(bodyPt(i / 12));
    part(() => {
      thickCurve(bodyPts, (u) => 12.5 + (1 - u) * 3.0,
        (x, y, cx, cy, r) => woodShade(x, y, cx, cy, r, -0.04));
      oval(122, 46, 11.5, 9.5, (x, y) => woodShade(x, y, 122, 46, 11.5, 0.18));
      oval(122, 46, 7.5, 6.0, PAPER);
      oval(122, 46, 4.5, 3.6, (x, y) => bayer(x, y) < 0.35 ? INK : PAPER);
      for (const su of [0.20, 0.41, 0.62, 0.81]) {
        const [hx, hy] = bodyPt(su);
        oval(hx + 3, hy + 2, 4.4, 3.8, INK);
        oval(hx + 3, hy + 2, 2.8, 2.2, PAPER);
        oval(hx + 3, hy + 2, 1.6, 1.3, INK);
      }
      for (let i = 2; i < 11; i++) {
        const [hx, hy] = bodyPt(i / 12);
        line(hx - 8, hy - 6, hx - 6, hy - 4, PAPER, 1);
      }
    }, INK, 3);

    // Rounded bottom foot pedestal base anchoring forepillar & soundbox
    part(() => {
      oval(56, 127, 13, 10.5, (x, y) => woodShade(x, y, 56, 127, 13, -0.06));
      oval(54, 125, 4.5, 3.2, PAPER);
    }, INK, 3);

    harpBuf.set(main);
  }
  buildHarpFrame();

  function art(t) {
    const ph = (t / 36) * Math.PI * 2;
    main.fill(0);

    // 1. Ten taut shimmering harp strings fanning cleanly across the full open interior
    for (let i = 0; i < 10; i++) {
      const f = i / 9;
      const u = 0.08 + f * 0.78;
      const [nx, ny] = neckPt(u);
      const bx = 42 + f * 62;
      const by = 114 - f * 61;
      const wave = Math.sin(ph - i * 0.63);
      const amp = wave * 2.1;
      const active = wave > 0.5;
      const mx = (nx + bx) * 0.5 + amp;
      const my = (ny + by) * 0.5;
      // Crisp 1-bit dual-tone string so every strand reads vividly against transparent or light grounds
      line(nx, ny + 4, mx, my, INK, active ? 2 : 1);
      line(mx, my, bx, by, INK, active ? 2 : 1);
      if (active) {
        line(nx - 1, ny + 4, mx - 1, my, PAPER, 1);
        line(mx - 1, my, bx - 1, by, PAPER, 1);
        const sp = 0.22 + 0.56 * (((t + i * 4) % 18) / 18);
        const sx = nx + (bx - nx) * sp;
        const sy = ny + (by - ny) * sp;
        star(sx, sy, 4 + Math.round((wave - 0.5) * 4));
      } else if ((i & 1) === 0) {
        line(nx - 1, ny + 4, bx - 1, by, PAPER, 1);
      }
    }

    // Composite prebuilt wooden harp frame cleanly over string anchor ends
    for (let i = 0; i < N * N; i++) {
      if (harpBuf[i]) main[i] = harpBuf[i];
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 36) + 36) % 36);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return celtic_harp_lap_mono;
},
function(){
const brass_fireplace_screen_mono = (() => {
  // 三つ折りの真鍮メッシュ暖炉衝立　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function poly(p, c) {
    let lo = Infinity, hi = -Infinity;
    for (const q of p) { lo = Math.min(lo, q[1]); hi = Math.max(hi, q[1]); }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const s = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (w <= 1) px(x, y, c);
      else if (w === 2) rect(Math.round(x), Math.round(y), 2, 2, c);
      else oval(x, y, (w - 1) / 2, (w - 1) / 2, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function meshWithFire(x, y, x0, x1, y0, y1, ph, sideFactor) {
    // Crisp dark wire lattice grid
    const isWire = (((x - x0) % 4) === 0) || (((y - y0) % 4) === 0);
    // Warm flickering hearth fire peeking behind screen
    const cx = 78;
    const distX = (x - cx) / 48;
    const flameRise = Math.sin(ph * 2 + x * 0.14) * 5 + Math.cos(ph * 3 - x * 0.09) * 3;
    const baseY = 122;
    const flameH = Math.max(0, 1 - distX * distX) * (58 + flameRise) * sideFactor;
    const dBottom = (baseY - y) / Math.max(8, flameH);
    const bright = Math.max(0, 1.0 - Math.max(0, dBottom));

    if (isWire) {
      // Wire slightly disappears in brightest blazing hearth core for realistic light bleed
      if (bright > 0.72 && ((x + y) & 1) === 0) return PAPER;
      return INK;
    }
    // Open mesh cell reveals warm flickering hearth light or dark recess behind lattice
    if (bright > 0.42) return PAPER;
    if (bright > 0.12) return bayer(x, y) < (0.85 - bright * 1.4) ? INK : PAPER;
    return INK;
  }

  function brassShade(x, y, u, v) {
    if (u < 0.25) return PAPER;
    return bayer(x, y) < 0.24 + u * 0.45 + v * 0.14 ? INK : PAPER;
  }

  function art(t) {
    const ph = (t / 48) * Math.PI * 2;

    // 1. Center tall arched panel mesh + top brass crown finial
    part(() => {
      // Center curved arch outer frame
      const cPts = [];
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        cPts.push([46 + u * 64, 42 - Math.sin(u * Math.PI) * 14]);
      }
      cPts.push([110, 128]);
      cPts.push([46, 128]);
      poly(cPts, (x, y) => {
        const u = (x - 46) / 64;
        const archY = 42 - Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * 14;
        const inFrame = x > 52 && x < 104 && y > archY + 6 && y < 121;
        if (inFrame) return meshWithFire(x, y, 52, 104, 28, 121, ph, 1.0);
        // Brass border trim
        const rim = (y < archY + 3) || (x < 49);
        return rim ? PAPER : brassShade(x, y, (x - 46) / 64, (y - 28) / 100);
      });
      // Center brass cross bar dividing panel subtly
      rect(52, 76, 52, 3, INK);
      line(53, 77, 103, 77, PAPER, 1);
      // Inner brass arch rim accent
      for (let x = 51; x <= 105; x++) {
        const u = (x - 46) / 64;
        const ay = 42 - Math.sin(Math.max(0, Math.min(1, u)) * Math.PI) * 14 + 5;
        px(x, ay, INK);
        px(x, ay + 1, PAPER);
      }
    }, INK, 3);

    // Cute round brass finial knob crowning center arch
    part(() => {
      oval(78, 22, 6.5, 6.0, (x, y) => {
        const u = (x - 78) / 6.5, v = (y - 22) / 6.0;
        if (u < -0.1 && v < 0.15) return PAPER;
        return bayer(x, y) < 0.3 + (u + v) * 0.3 ? INK : PAPER;
      });
    }, INK, 2);

    // 2. Left folding angled wing panel
    part(() => {
      const lPts = [[20, 41], [46, 37], [46, 130], [20, 134]];
      poly(lPts, (x, y) => {
        const u = (x - 20) / 26;
        const topY = 41 - u * 4;
        const botY = 134 - u * 4;
        const inMesh = x > 25 && x < 41 && y > topY + 6 && y < botY - 7;
        if (inMesh) return meshWithFire(x, y, 25, 41, 36, 128, ph, 0.72);
        return (x < 23 || y < topY + 3) ? PAPER : brassShade(x, y, u, (y - topY) / 92);
      });
      line(25, 81, 41, 79, INK, 2);
      line(25, 80, 41, 78, PAPER, 1);
      // Curved corner claw foot left
      poly([[16, 135], [24, 128], [29, 135]], INK);
      line(18, 134, 24, 130, PAPER, 1);
    }, INK, 3);

    // 3. Right folding angled wing panel
    part(() => {
      const rPts = [[110, 37], [136, 41], [136, 134], [110, 130]];
      poly(rPts, (x, y) => {
        const u = (x - 110) / 26;
        const topY = 37 + u * 4;
        const botY = 130 + u * 4;
        const inMesh = x > 115 && x < 131 && y > topY + 6 && y < botY - 7;
        if (inMesh) return meshWithFire(x, y, 115, 131, 36, 128, ph, 0.72);
        return (x > 133 || y < topY + 3) ? PAPER : brassShade(x, y, u, (y - topY) / 92);
      });
      line(115, 79, 131, 81, INK, 2);
      line(115, 78, 131, 80, PAPER, 1);
      // Curved corner claw foot right
      poly([[127, 135], [132, 128], [140, 135]], INK);
      line(129, 134, 132, 130, PAPER, 1);
    }, INK, 3);

    // 4. Cylindrical brass hinge barrels joining the 3 panels
    for (const hx of [46, 110]) {
      for (const hy of [52, 86, 118]) {
        part(() => {
          rect(hx - 2, hy - 5, 5, 10, (x) => x < hx ? PAPER : INK);
        }, INK, 1);
      }
    }

    // Center support foot pad
    part(() => {
      rect(68, 129, 20, 6, (x, y) => y === 130 ? PAPER : bayer(x, y) < 0.45 ? INK : PAPER);
    }, INK, 2);

    // Animated tiny ember sparks fluttering brightly upward inside center panel
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 48) / 48;
      const sx = 64 + ((i * 11) % 28) + Math.sin(ph * 2 + i) * 3;
      const sy = 108 - p * 54;
      if (sy > 42 && sy < 114) {
        oval(sx, sy, 2.0, 2.0, INK);
        px(sx, sy, PAPER);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return brass_fireplace_screen_mono;
},
function(){
const cobbled_courtyard_drain_mono = (() => {
  // 雨水が集まる石畳の中央排水枡　12fps・48コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }
  function hash1(n) {
    let h = Math.imul(n + 17, 374761393);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function arc(cx, cy, rx, ry, a0, a1, c) {
    const n = Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * 1.4));
    for (let i = 0; i <= n; i++) {
      const a = a0 + (a1 - a0) * i / n;
      px(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-build static radial cobblestone base buffer for fast smooth rendering
  const baseBuf = new Uint32Array(N * N);

  function buildBase() {
    main.fill(0);
    // Dark recessed wet mortar circle under the stones
    part(() => oval(78, 78, 60, 60, INK), INK, 2);

    // Three concentric radial cobblestone rings matching classic courtyard fan
    const rings = [
      { r: 27, count: 10, rx: 7.4, ry: 5.8, rotOff: 0.1 },
      { r: 41, count: 15, rx: 8.2, ry: 6.4, rotOff: 0.25 },
      { r: 54, count: 20, rx: 8.0, ry: 6.2, rotOff: 0.05 }
    ];
    let sid = 0;
    for (let ri = 0; ri < rings.length; ri++) {
      const ring = rings[ri];
      for (let i = 0; i < ring.count; i++) {
        sid++;
        const jA = (hash1(sid * 3) - 0.5) * 0.08;
        const jR = (hash1(sid * 5) - 0.5) * 2.5;
        const a = ring.rotOff + (i / ring.count) * Math.PI * 2 + jA;
        const rr = ring.r + jR;
        const cx = 78 + Math.cos(a) * rr;
        const cy = 78 + Math.sin(a) * rr;
        const ca = Math.cos(a), sa = Math.sin(a);
        const rx = ring.rx * (0.9 + hash1(sid * 7) * 0.22);
        const ry = ring.ry * (0.9 + hash1(sid * 11) * 0.22);
        const baseShade = 0.22 + hash1(sid * 13) * 0.28;
        part(() => {
          const pad = Math.ceil(Math.max(rx, ry)) + 2;
          for (let y = Math.floor(cy - pad); y <= Math.ceil(cy + pad); y++) {
            for (let x = Math.floor(cx - pad); x <= Math.ceil(cx + pad); x++) {
              const dx = x - cx, dy = y - cy;
              const u = (dx * ca + dy * sa) / rx;
              const v = (-dx * sa + dy * ca) / ry;
              if (u * u + v * v > 1.0) continue;
              // Wet stone specular highlight pointing from upper-left
              const wl = -dx / rx * 0.55 - dy / ry * 0.65;
              if (wl > 0.58) px(x, y, PAPER);
              else if (u * u + v * v > 0.78 && wl < -0.1) px(x, y, INK);
              else {
                const d = baseShade - wl * 0.32 + (ri === 0 ? 0.08 : 0);
                px(x, y, bayer(x, y) < d ? INK : PAPER);
              }
            }
          }
        }, INK, 2);
      }
    }

    // Central square cast-iron drainage grate set into stone collar
    part(() => {
      rect(60, 60, 36, 36, (x, y) => {
        if (x === 61 || y === 61) return PAPER;
        if (x < 64 || x > 91 || y < 64 || y > 91) return bayer(x, y) < 0.45 ? INK : PAPER;
        return INK;
      });
      // Five crisp horizontal cast-iron grate bars with clean bright highlights
      for (let i = 0; i < 5; i++) {
        const by = 66 + i * 5.2;
        rect(64, Math.round(by), 28, 3, (x, y) => y <= Math.round(by) + 1 && x > 65 && x < 90 ? PAPER : INK);
      }
      // Vertical center brace spine
      rect(77, 64, 3, 28, (x) => x === 77 ? PAPER : INK);
    }, INK, 2);

    baseBuf.set(main);
  }

  buildBase();

  const drops = [
    [42, 46, 0],
    [110, 52, 12],
    [54, 114, 24],
    [112, 104, 36],
    [78, 35, 18],
    [94, 122, 6]
  ];

  function art(t) {
    main.set(baseBuf);

    // Subtle shimmering wet trickle streaks sliding inward toward central drain
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      const prog = ((t + i * 8) % 48) / 48;
      const r0 = 56 - prog * 36;
      const r1 = r0 - 7;
      if (r1 > 19) {
        const x0 = 78 + Math.cos(a) * r0, y0 = 78 + Math.sin(a) * r0;
        const x1 = 78 + Math.cos(a) * r1, y1 = 78 + Math.sin(a) * r1;
        const n = 7;
        for (let k = 0; k <= n; k++) {
          const sx = x0 + (x1 - x0) * k / n, sy = y0 + (y1 - y0) * k / n;
          px(sx, sy, PAPER);
        }
      }
    }

    // Raindrop splashes & expanding concentric white/ink ripple rings
    for (let i = 0; i < drops.length; i++) {
      const [dx, dy, lag] = drops[i];
      const h = (t + lag) % 48;
      if (h < 18) {
        const r = 2.5 + h * 0.65;
        arc(dx, dy, r + 0.9, (r + 0.9) * 0.92, 0, Math.PI * 2, INK);
        arc(dx, dy, r, r * 0.92, 0, Math.PI * 2, PAPER);
        if (h < 5) {
          // Tiny bright raindrop crown bead
          oval(dx, dy - (5 - h) * 0.8, 2.1, 2.1, INK);
          px(dx, dy - (5 - h) * 0.8, PAPER);
        }
      }
    }
  }

  return function(frame = 0) {
    art(((frame % 48) + 48) % 48);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cobbled_courtyard_drain_mono;
},
function(){
const steam_gear_puff_fx_mono = (() => {
  // 蒸気が噴き出す歯車加速光　12fps・24コマ
  const N = 156;
  const INK = 0xff1a1010;
  const PAPER = 0xfffbffff;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function bayer(x, y) { return (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16; }

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4) return;
    const v = typeof c === "function" ? c(x, y) : c;
    if (!v) return;
    cur[y * N + x] = v;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function oval(cx, cy, rx, ry, c) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) px(x, y, c);
    }
  }
  function part(draw, edge = INK, t = 2) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    draw();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge ? t : 0;
    for (let y = Math.max(1, by0 - e); y <= Math.min(N - 2, by1 + e); y++) {
      for (let x = Math.max(1, bx0 - e); x <= Math.min(N - 2, bx1 + e); x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        let hit = false;
        for (let dy = -e; dy <= e && !hit; dy++) {
          for (let dx = -e; dx <= e; dx++) {
            if (dx * dx + dy * dy <= e * e + 0.5 && temp[(y + dy) * N + (x + dx)]) {
              main[i] = edge;
              hit = true;
              break;
            }
          }
        }
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r, overLight = false) {
    x = Math.round(x); y = Math.round(y); r = Math.round(r);
    if (r < 2) return;
    part(() => {
      for (let i = -r; i <= r; i++) { px(x + i, y, PAPER); px(x, y + i, PAPER); }
      if (r >= 4) rect(x - 1, y - 1, 3, 3, PAPER);
    }, INK, overLight ? 2 : 1);
  }

  function drawPuff(cx, cy, r, shadowBias) {
    if (r < 2.2) return;
    part(() => {
      oval(cx, cy, r, r * 0.92, (x, y) => {
        const u = (x - cx) / r, v = (y - cy) / (r * 0.92);
        const rim = u * 0.35 + v * 0.6 + shadowBias;
        if (rim < 0.16) return PAPER;
        return bayer(x, y) < (rim - 0.12) * 0.62 ? INK : PAPER;
      });
      oval(cx - r * 0.25, cy - r * 0.24, r * 0.42, r * 0.35, PAPER);
    }, INK, 2);
  }

  function art(t) {
    const ph = (t / 24) * Math.PI * 2;
    const gx = 78, gy = 76;

    // 1. Rear billowing steam clouds popping outward clearly around the gear perimeter
    const rearPuffs = [
      { ang: -2.4, lag: 0, maxR: 16, dist: 45 },
      { ang: -0.45, lag: 6, maxR: 15, dist: 46 },
      { ang: 1.55, lag: 12, maxR: 16, dist: 44 },
      { ang: 2.5, lag: 18, maxR: 14, dist: 46 }
    ];
    for (const p of rearPuffs) {
      const life = ((t + p.lag) % 24) / 24;
      const r = 6 + Math.sin(life * Math.PI) * (p.maxR - 4);
      const d = 28 + life * (p.dist - 22);
      drawPuff(gx + Math.cos(p.ang) * d, gy + Math.sin(p.ang) * d, r, 0.06);
    }

    // 2. Bold spinning golden 8-tooth brass gear clearly featured in the center
    part(() => {
      const teeth = 8;
      const rOuter = 29, rRoot = 21, rHole = 8.5;
      for (let y = gy - 32; y <= gy + 32; y++) {
        for (let x = gx - 32; x <= gx + 32; x++) {
          const dx = x - gx, dy = y - gy;
          const dist = Math.hypot(dx, dy);
          if (dist < rHole || dist > rOuter + 1) continue;
          const a = Math.atan2(dy, dx) - ph * 0.5;
          const sector = ((a * teeth / (Math.PI * 2)) % 1 + 1) % 1;
          const onTooth = sector < 0.46;
          const maxR = onTooth ? rOuter : rRoot;
          if (dist > maxR) continue;
          const l = -dx / 29 * 0.55 - dy / 29 * 0.65;
          if (dist < rHole + 3.4) {
            px(x, y, l > 0.05 ? PAPER : INK);
          } else if (dist > 15 && dist < 18) {
            px(x, y, l > -0.1 ? INK : bayer(x, y) < 0.5 ? INK : PAPER);
          } else {
            if (l > 0.5) px(x, y, PAPER);
            else px(x, y, bayer(x, y) < 0.34 - l * 0.35 ? INK : PAPER);
          }
        }
      }
    }, INK, 3);

    // 3. Foreground fluffy steam cloud puffs orbiting outward so central gear teeth stay bold
    const frontPuffs = [
      { ang: 0.36, lag: 3, maxR: 13.5, dist: 46 },
      { ang: 2.02, lag: 9, maxR: 13, dist: 44 },
      { ang: -1.35, lag: 15, maxR: 13, dist: 45 },
      { ang: 3.10, lag: 21, maxR: 12, dist: 46 }
    ];
    for (const p of frontPuffs) {
      const life = ((t + p.lag) % 24) / 24;
      const r = 5.5 + Math.sin(life * Math.PI) * (p.maxR - 3.5);
      const d = 31 + life * (p.dist - 24);
      drawPuff(gx + Math.cos(p.ang) * d, gy + Math.sin(p.ang) * d, r, 0.0);
    }

    // 4. Crisp acceleration sparkle stars & tiny detached steam beads
    for (let i = 0; i < 4; i++) {
      const life = ((t + i * 6) % 24) / 24;
      const a = -1.9 + i * 1.55;
      const dist = 36 + life * 22;
      const sx = gx + Math.cos(a) * dist;
      const sy = gy + Math.sin(a) * dist;
      if (life < 0.72) star(sx, sy, Math.round(7 * Math.sin(life / 0.72 * Math.PI)), true);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    art(((frame % 24) + 24) % 24);
    screen.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return steam_gear_puff_fx_mono;
}
]);
