window.pixelBatch("9251-hi",[
function(){
const nat_blue_hydrangea_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#1b162b");
  const W = hex("#ffffff");
  const LEAF = ramp(["#0d2b22", "#18472e", "#2b733e", "#52a852", "#87d66b", "#c5f59c"]);
  const BLUE = ramp(["#1c2a5e", "#2f4d99", "#4b7ed1", "#7ab8f5", "#b8e3ff", "#e8f8ff"]);
  const VIOLET = ramp(["#2a225c", "#473e9e", "#6e6fd9", "#a3a8ff", "#d4d8ff", "#f0f2ff"]);
  const DROP = ramp(["#348ab5", "#7fd4f5", "#d4f6ff", "#ffffff"]);
  const CENTER = hex("#f7eb94");

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrRmp, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrRmp === "number") px(x, y, colOrRmp);
        else if (typeof colOrRmp === "function") px(x, y, colOrRmp(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrRmp, l, x, y, d || 0.25));
        }
      }
    }
  }
  function poly(pts, colOrFn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const scan = y + 0.03;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= scan) !== (b[1] <= scan)) xs.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof colOrFn === "number" ? colOrFn : colOrFn(x, y));
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function star(x, y, r) {
    if (r < 1) return;
    part(() => {
      seg(x - r, y, x + r, y, DROP[1], 1);
      seg(x, y - r, x, y + r, DROP[1], 1);
      px(x, y, W); px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W);
    }, 0);
  }

  function bigLeaf(ox, oy, ang, len, wid) {
    part(() => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const ser = (i % 2 === 1 && i > 1 && i < 9) ? 1.12 : 0.94;
        const w = Math.sin(u * Math.PI) * wid * ser;
        pts.push([ox + dx * len * u + nx * w, oy + dy * len * u + ny * w]);
      }
      for (let i = 9; i >= 1; i--) {
        const u = i / 10;
        const ser = (i % 2 === 1 && i > 1 && i < 9) ? 1.12 : 0.94;
        const w = Math.sin(u * Math.PI) * wid * ser;
        pts.push([ox + dx * len * u - nx * w, oy + dy * len * u - ny * w]);
      }
      poly(pts, (x, y) => {
        const side = (x - ox) * nx + (y - oy) * ny;
        const u = ((x - ox) * dx + (y - oy) * dy) / len;
        let l = (side < 0 ? 0.68 : 0.48) - u * 0.16;
        return pick(LEAF, l, x, y, 0.25);
      });
      // Prominent midrib & feather lateral veins
      seg(ox + dx * 2, oy + dy * 2, ox + dx * (len - 5), oy + dy * (len - 5), LEAF[5], 2);
      for (const vf of [0.28, 0.48, 0.68, 0.84]) {
        const vx = ox + dx * len * vf, vy = oy + dy * len * vf;
        seg(vx, vy, vx + dx * 7 + nx * wid * 0.68, vy + dy * 7 + ny * wid * 0.68, LEAF[1], 1.5);
        seg(vx, vy, vx + dx * 7 - nx * wid * 0.68, vy + dy * 7 - ny * wid * 0.68, LEAF[1], 1.5);
      }
    }, K, 1);
  }

  function floret(cx, cy, pal, r, rot, lightBias) {
    part(() => {
      for (let i = 0; i < 4; i++) {
        const a = rot + (i * Math.PI) / 2;
        const px0 = cx + Math.cos(a) * (r * 0.82);
        const py0 = cy + Math.sin(a) * (r * 0.82);
        const petLit = 0.56 + lightBias + (-Math.cos(a) * 0.14 - Math.sin(a) * 0.16);
        ell(px0, py0, r * 0.9, r * 0.86, (x, y, u, v) => {
          return pick(pal, petLit - v * 0.18 - u * 0.1, x, y, 0.26);
        });
        px(px0 - r * 0.25, py0 - r * 0.25, pal[5]);
      }
      ell(cx, cy, 2.2, 2.2, CENTER);
      px(cx - 0.5, cy - 0.5, W);
    }, pal[0], 1);
  }

  const FLORETS = [
    [-31, -9, VIOLET, 10.2, 0.3, -0.05], [31, -9, BLUE, 10.2, 0.5, -0.08],
    [-26, 20, BLUE, 9.8, 0.6, -0.1], [26, 20, VIOLET, 9.8, 0.2, -0.14],
    [-19, -27, BLUE, 10.0, 0.15, 0.12], [19, -27, VIOLET, 10.0, 0.65, 0.06],
    [0, -32, BLUE, 10.8, 0.1, 0.16], [-34, 6, BLUE, 9.2, 0.7, -0.05],
    [34, 6, VIOLET, 9.2, 0.4, -0.12], [0, 29, BLUE, 9.6, 0.5, -0.12],
    [-13, 24, VIOLET, 9.8, 0.25, -0.08], [13, 24, BLUE, 9.8, 0.55, -0.1],
    [-18, -11, VIOLET, 10.8, 0.22, 0.1], [18, -11, BLUE, 10.8, 0.72, 0.04],
    [-16, 6, VIOLET, 11.2, 0.4, 0.04], [16, 6, BLUE, 11.2, 0.1, -0.02],
    [0, -16, BLUE, 11.0, 0.35, 0.14], [0, 10, BLUE, 10.6, 0.62, 0.02],
    [0, -3, VIOLET, 11.4, 0.78, 0.1]
  ];

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const sw = Math.sin(t) * 3.0;
    const cx = 82 + sw;
    const cy = 69;

    // Three broad serrated emerald leaves cradling the blossom dome
    bigLeaf(cx - 5, cy + 29, 2.34 + Math.sin(t + 0.3) * 0.06, 56, 24.5);
    bigLeaf(cx + 5, cy + 29, 0.76 + Math.sin(t + 0.6) * 0.06, 56, 24.5);
    bigLeaf(cx, cy + 34, 1.57 + Math.sin(t + 0.9) * 0.05, 40, 20.0);

    // Deep indigo shadow dome backing all florets for cohesive spherical volume
    part(() => {
      ell(cx, cy, 48.0, 42.0, BLUE[0]);
      ell(cx - 24, cy + 9, 26.0, 23.0, VIOLET[0]);
      ell(cx + 24, cy + 9, 26.0, 23.0, BLUE[0]);
      ell(cx, cy - 22, 31.0, 23.0, BLUE[0]);
    }, K, 1);

    // Layered overlapping 4-petal hydrangea florets
    for (let i = 0; i < FLORETS.length; i++) {
      const [ox, oy, pal, r, rot, lb] = FLORETS[i];
      const bob = Math.sin(t + i * 0.45) * 1.1;
      floret(cx + ox, cy + oy + bob, pal, r, rot, lb);
    }

    // Perched glossy raindrop on left emerald leaf
    const lx = Math.round(cx - 31);
    const ly = 109;
    part(() => {
      ell(lx, ly, 5.8, 5.2, DROP, 0.2);
      px(lx - 2, ly - 2, W); px(lx - 1, ly - 2, W);
    }, LEAF[0], 1);

    // Falling crystal raindrop dripping cleanly off right leaf tip
    const dr = f % 24;
    if (dr < 14) {
      const dy = 115 + Math.floor(dr * 2.1);
      const dx = Math.round(cx + 39);
      if (dy < N - 10) {
        part(() => {
          seg(dx, dy - 4, dx, dy, DROP[2], 2);
          ell(dx, dy + 2, 3.2, 3.8, DROP, 0.2);
          px(dx - 1, dy + 1, W);
        }, BLUE[0], 1);
      }
    }

    // Sparkling wet glints twinkling across hydrangea dome
    const g1 = f % 24;
    if (g1 < 8) star(Math.round(cx - 14), cy - 24, [0, 2, 4, 5, 4, 2, 1, 0][g1]);
    const g2 = (f + 12) % 24;
    if (g2 < 8) star(Math.round(cx + 19), cy - 4, [0, 2, 4, 3, 2, 1, 0, 0][g2]);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_blue_hydrangea_hi;
},
function(){
const nat_lavender_sprig_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#21142c");
  const W = hex("#ffffff");
  const SAGE = ramp(["#1c3d2a", "#306340", "#518f58", "#82bf78", "#b9e6a8"]);
  const VIOLET = ramp(["#2c144d", "#4d2582", "#743eb8", "#a168e6", "#cca3ff", "#eed9ff"]);
  const TWINE = ramp(["#693828", "#a15f42", "#d49468", "#f2c69b", "#ffead1"]);
  const GOLD = hex("#ffea8a");

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrRmp, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrRmp === "number") px(x, y, colOrRmp);
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrRmp, l, x, y, d || 0.25));
        }
      }
    }
  }
  function poly(pts, colOrFn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const scan = y + 0.03;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= scan) !== (b[1] <= scan)) xs.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof colOrFn === "number" ? colOrFn : colOrFn(x, y));
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function sprig(bx, by, tx, ty, sway, leafDir, scale) {
    const sx = tx + sway;
    // Slender silvery sage-green stem + lanceolate herb leaf
    part(() => {
      const steps = 38;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = bx + (sx - bx) * (u * u * 0.9 + u * 0.1);
        const y = by + (ty - by) * u;
        seg(x, y, x, y, SAGE[1], 4.5);
        px(x - 1.5, y, SAGE[3]);
      }
      if (leafDir !== 0) {
        const lx = bx + (sx - bx) * 0.3;
        const ly = by + (ty - by) * 0.34;
        poly([
          [lx, ly],
          [lx + leafDir * 17, ly - 12],
          [lx + leafDir * 27, ly - 24],
          [lx + leafDir * 10, ly - 8]
        ], (x, y) => pick(SAGE, 0.72 - (lx - x) * leafDir * 0.01, x, y, 0.25));
        seg(lx, ly, lx + leafDir * 22, ly - 19, SAGE[4], 1.5);
      }
    }, K, 1);

    // 8 stacked whorls of plump violet/lilac lavender buds
    const whorls = 8;
    part(() => {
      for (let k = whorls - 1; k >= 0; k--) {
        const u = 0.54 + (k / (whorls - 1)) * 0.46;
        const hx = bx + (sx - bx) * (u * u * 0.9 + u * 0.1);
        const hy = by + (ty - by) * u;
        const spread = (1 - (k / whorls) * 0.54) * 10.6 * scale;
        if (k === whorls - 1) {
          ell(hx, hy - 3, 5.4 * scale, 7.2 * scale, VIOLET, 0.22);
          px(hx - 2, hy - 6, W);
        } else {
          // Left bud
          ell(hx - spread * 0.72, hy + 1, 5.6 * scale, 6.2 * scale, VIOLET, 0.24);
          px(hx - spread * 0.72 - 2, hy - 2, VIOLET[5]);
          // Right bud
          ell(hx + spread * 0.72, hy + 2, 5.6 * scale, 6.2 * scale, VIOLET, 0.24);
          px(hx + spread * 0.72 - 1, hy - 1, VIOLET[4]);
          // Center overlapping plump bud
          ell(hx, hy - 2, 6.2 * scale, 6.8 * scale, VIOLET, 0.22);
          px(hx - 2, hy - 5, k >= 4 ? W : VIOLET[5]);
          px(hx + 2, hy + 2, VIOLET[0]);
        }
        // Tiny dusty-sage calyx bracts below whorl
        seg(hx - 4, hy + 5, hx + 4, hy + 5, SAGE[2], 2);
      }
    }, K, 1);
  }

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const swL = Math.sin(t) * 5.2;
    const swC = Math.sin(t + 0.7) * 4.2;
    const swR = Math.sin(t + 1.4) * 5.6;

    // Three bundled lavender flower spikes fanning gracefully upward
    sprig(89, 141, 41, 36, swL, -1, 1.0);
    sprig(75, 141, 123, 39, swR, 1, 1.0);
    sprig(82, 144, 82, 22, swC, -1, 1.12);

    // Extra slender sage foliage peeking behind ribbon tie
    part(() => {
      poly([[80, 118], [48, 111], [38, 100], [60, 103]], SAGE[2]);
      seg(78, 115, 46, 104, SAGE[4], 1.5);
      poly([[84, 118], [116, 111], [126, 100], [104, 103]], SAGE[1]);
      seg(86, 115, 118, 104, SAGE[3], 1.5);
    }, K, 1);

    // Textured rustic woven twine ribbon bow cinching bouquet
    part(() => {
      // Flowing ribbon tails with diagonal weave shading
      poly([[79, 118], [62, 134], [67, 140], [82, 122]], (x, y) =>
        pick(TWINE, 0.72 - (y - 118) / 22 * 0.4 + (((x + y) % 4 === 0) ? 0.08 : -0.06), x, y, 0.2));
      poly([[85, 118], [102, 134], [97, 140], [82, 122]], (x, y) =>
        pick(TWINE, 0.62 - (y - 118) / 22 * 0.4 + (((x - y) % 4 === 0) ? 0.08 : -0.06), x, y, 0.2));
      // Bow loops
      ell(70, 113, 10.6, 6.8, TWINE, 0.22);
      ell(68, 113, 4.4, 2.8, TWINE[0]);
      ell(94, 113, 10.6, 6.8, TWINE, 0.22);
      ell(96, 113, 4.4, 2.8, TWINE[0]);
      // Twisted center knot
      ell(82, 115, 9.2, 6.8, TWINE, 0.2);
      seg(76, 112, 87, 117, TWINE[0], 1.5);
      seg(77, 115, 86, 111, TWINE[4], 1.5);
      px(79, 112, W);
    }, K, 1);

    // Drifting glowing lilac-gold scent motes floating up from blossoms
    for (let i = 0; i < 4; i++) {
      const ph = ((f + i * 12) % 48) / 48;
      const gx = Math.round(36 + ((i * 29) % 90) + Math.sin(ph * Math.PI * 2 + i) * 7);
      const gy = Math.round(100 - ph * 80);
      if (ph > 0.1 && ph < 0.9 && gy > 8) {
        const col = i % 2 === 0 ? VIOLET[5] : GOLD;
        px(gx, gy, W);
        if (ph > 0.3 && ph < 0.7) {
          px(gx - 2, gy, col); px(gx + 2, gy, col); px(gx, gy - 2, col); px(gx, gy + 2, col);
          px(gx - 1, gy, col); px(gx + 1, gy, col); px(gx, gy - 1, col); px(gx, gy + 1, col);
        }
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_lavender_sprig_hi;
},
function(){
const nat_lotus_flower_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#1f1526");
  const W = hex("#ffffff");
  const PETAL = ramp(["#6b183c", "#a3295b", "#d64d7f", "#f57ea8", "#ffb3cd", "#ffdce8", "#fff5f8"]);
  const PAD = ramp(["#0f3025", "#195236", "#2f8046", "#59b55c", "#95de78", "#ccf7a6"]);
  const POD = ramp(["#965b10", "#d4941f", "#ffd147", "#fff29e"]);
  const RIP = ramp(["#1c5c75", "#3d9ab8", "#8adcf0", "#e6fcff"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrRmp, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrRmp === "number") px(x, y, colOrRmp);
        else if (typeof colOrRmp === "function") px(x, y, colOrRmp(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrRmp, l, x, y, d || 0.25));
        }
      }
    }
  }
  function poly(pts, colOrFn) {
    let lo = N, hi = 0;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const scan = y + 0.03;
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= scan) !== (b[1] <= scan)) xs.push(a[0] + (scan - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const xa = Math.round(xs[i]), xb = Math.round(xs[i + 1]);
        for (let x = xa; x <= xb; x++) px(x, y, typeof colOrFn === "number" ? colOrFn : colOrFn(x, y));
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function lotusPetal(ox, oy, ang, len, wid, bias, edge) {
    part(() => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const w = Math.sin(Math.pow(u, 0.85) * Math.PI) * wid;
        pts.push([ox + dx * len * u + nx * w, oy + dy * len * u + ny * w]);
      }
      for (let i = 9; i >= 1; i--) {
        const u = i / 10;
        const w = Math.sin(Math.pow(u, 0.85) * Math.PI) * wid;
        pts.push([ox + dx * len * u - nx * w, oy + dy * len * u - ny * w]);
      }
      poly(pts, (x, y) => {
        const u = ((x - ox) * dx + (y - oy) * dy) / len;
        const v = Math.abs(((x - ox) * nx + (y - oy) * ny) / (wid + 0.1));
        const vein = (Math.abs(v - 0.35) < 0.05 || Math.abs(v - 0.68) < 0.05) ? -0.07 : 0;
        const l = bias + u * 0.56 - v * 0.18 + vein;
        return pick(PETAL, l, x, y, 0.28);
      });
      seg(ox + dx * len * 0.58, oy + dy * len * 0.58, ox + dx * (len - 2), oy + dy * (len - 2), W, 1.5);
    }, edge || K, 1);
  }

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const bob = Math.sin(t) * 2.6;
    const sway = Math.sin(t) * 0.05;

    // Expanding concentric shimmering water ripple rings below lily pad
    const rph = (f % 24) / 24;
    const rph2 = ((f + 12) % 24) / 24;
    part(() => {
      for (const ph of [rph, rph2]) {
        const rx = 55.0 + ph * 12.0;
        const ry = 23.0 + ph * 5.2;
        const col = ph < 0.4 ? RIP[3] : ph < 0.72 ? RIP[2] : RIP[1];
        for (let a = 0; a < Math.PI * 2; a += 0.12) {
          if (Math.sin(a * 3 + f * 0.2) < 0.05) continue;
          const x = 82 + Math.cos(a) * rx;
          const y = 111 + Math.sin(a) * ry;
          if (x > 10 && x < N - 10 && y > 76 && y < N - 10) {
            px(x, y, col);
            px(x, y + 1, RIP[0]);
          }
        }
      }
    }, 0);

    // Broad emerald lily pad with V-notch cutout, radial veins & beading droplets
    part(() => {
      const py = 111 + Math.round(bob * 0.4);
      ell(82, py + 6, 54.0, 23.5, PAD[0]);
      ell(82, py, 54.0, 22.5, (x, y, u, v, dd) => {
        const l = 0.56 - u * 0.18 - v * 0.22 + (1 - dd) * 0.16;
        return pick(PAD, l, x, y, 0.28);
      });
      // Iconic triangular front-right notch cut
      for (let y = py; y <= py + 28; y++) {
        for (let x = 82; x <= 140; x++) {
          const dx = x - 82, dy = y - py;
          if (dx > 0 && dy / dx > 0.36 && dy / dx < 0.92) temp[y * N + x] = 0;
        }
      }
      // Pale-lime radial veins
      for (const a of [-2.7, -2.05, -0.92, -0.25, 2.7, 2.1, 1.4]) {
        const vx = 82 + Math.cos(a) * 44.0;
        const vy = py + Math.sin(a) * 18.0;
        if (temp[Math.round(vy) * N + Math.round(vx)]) seg(82, py, vx, vy, PAD[4], 1.5);
      }
      // Sunlit crescent rim highlight
      for (let x = 33; x <= 90; x++) {
        const u = (x - 82) / 53.0;
        const ry = Math.round(py - Math.sqrt(Math.max(0, 1 - u * u)) * 21.0);
        px(x, ry, PAD[5]);
        px(x, ry + 1, PAD[4]);
      }
      // Tiny beading water droplets on waxy pad
      ell(50, py + 6, 2.6, 2.0, RIP[3]); px(49, py + 5, W);
      ell(112, py - 5, 2.2, 1.7, RIP[3]); px(111, py - 6, W);
    }, K, 1);

    const fy = 86 + bob;
    // Outer broad back lotus petals
    lotusPetal(82, fy + 5, -2.65 + sway, 53, 18.2, 0.14, K);
    lotusPetal(82, fy + 5, -0.49 + sway, 53, 18.2, 0.14, K);
    lotusPetal(82, fy + 2, -2.18 + sway, 51, 17.6, 0.24, K);
    lotusPetal(82, fy + 2, -0.96 + sway, 51, 17.6, 0.24, K);
    lotusPetal(82, fy, -1.57 + sway * 0.7, 53, 18.0, 0.28, K);

    // Flared horizontal side lower petals
    lotusPetal(82, fy + 10, 2.98 + sway * 0.6, 48, 15.2, 0.18, K);
    lotusPetal(82, fy + 10, 0.16 + sway * 0.6, 48, 15.2, 0.18, K);

    // Glowing golden lotus seed pod heart dotted with tiny seed pores
    part(() => {
      ell(82, fy - 4, 15.0, 10.6, POD, 0.22);
      ell(82, fy - 7, 11.4, 7.2, POD[3]);
      for (const [sx, sy] of [[-5, -8], [0, -9], [5, -8], [-4, -4], [4, -4], [0, -4]]) {
        ell(82 + sx, fy + sy, 1.5, 1.2, POD[0]);
      }
      px(76, fy - 10, W);
    }, PETAL[0], 1);

    // Inner blush-ivory cupped foreground petals
    lotusPetal(82, fy + 12, -2.42 + sway * 0.8, 39, 14.5, 0.42, PETAL[0]);
    lotusPetal(82, fy + 12, -0.72 + sway * 0.8, 39, 14.5, 0.42, PETAL[0]);
    lotusPetal(82, fy + 14, -1.92 + sway * 0.5, 34, 13.0, 0.46, PETAL[0]);
    lotusPetal(82, fy + 14, -1.22 + sway * 0.5, 34, 13.0, 0.46, PETAL[0]);

    // Foreground central cupped lotus cradle petal
    part(() => {
      ell(82, fy + 7, 21.2, 12.6, PETAL[4], 0.24);
      ell(82, fy + 5, 16.4, 8.0, PETAL[5], 0.2);
      seg(69, fy + 2, 82, fy, W, 2);
      seg(82, fy, 95, fy + 2, PETAL[6], 2);
      for (let x = 67; x <= 97; x++) px(x, Math.round(fy + 16), PETAL[1]);
    }, K, 1);

    // Delicate twinkling sparkles above blossom & water surface
    const g1 = f % 24;
    if (g1 < 8) {
      const r = [0, 2, 4, 3, 1, 0, 0, 0][g1];
      if (r > 0) {
        part(() => {
          seg(82 - r, 35, 82 + r, 35, PETAL[5], 1);
          seg(82, 35 - r, 82, 35 + r, PETAL[5], 1);
          px(82, 35, W);
        }, 0);
      }
    }
    const g2 = (f + 12) % 24;
    if (g2 < 6) {
      px(41, 121, W); px(39, 121, RIP[2]); px(43, 121, RIP[2]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_lotus_flower_hi;
},
function(){
const nat_potted_cactus_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#21131b");
  const W = hex("#ffffff");
  const CACT = ramp(["#0d2e1d", "#184d2d", "#2c7a3e", "#52ad50", "#89d96e", "#c9f59d"]);
  const CLAY = ramp(["#4a1612", "#7d291c", "#b34429", "#db6a40", "#f59862", "#ffc999"]);
  const SOIL = ramp(["#1c110f", "#332019", "#523529", "#754f3d"]);
  const ROSE = ramp(["#5c1026", "#9c1e3b", "#d93855", "#fa6e80", "#ffb0b8", "#ffe0e3"]);
  const GOLD = ramp(["#b56e14", "#edae24", "#ffe35e"]);
  const WOOL = ramp(["#c7be9e", "#ede6cc", "#fffdf0"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrFn, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrFn === "number") px(x, y, colOrFn);
        else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrFn, l, x, y, d || 0.26));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-bake handmade speckled terracotta pot & ribbed barrel cactus
  const baseBuf = new Uint32Array(N * N);
  function bakeBase() {
    main.fill(0);

    // Tapered clay pot body with kiln speckle texture & rim cast shadow
    part(() => {
      for (let y = 104; y <= 142; y++) {
        const u = (y - 104) / 38;
        const xL = Math.round(46 + u * 12);
        const xR = Math.round(118 - u * 12);
        for (let x = xL; x <= xR; x++) {
          const v = (x - xL) / Math.max(1, xR - xL);
          const grain = (hash(x, y) - 0.5) * 0.1;
          let l = 0.88 - v * 0.72 + grain;
          if (y < 109) l -= 0.34; // deep shadow directly beneath rim
          if (y > 138) l -= 0.16;
          if (y === 125) l -= 0.25; // carved decorative band groove
          if (y === 127) l += 0.18;
          px(x, y, pick(CLAY, l, x, y, 0.22));
        }
      }
    }, K, 1);

    // Wide flared rolled terracotta rim & pebbly dark potting soil bed
    part(() => {
      ell(82, 101, 44.0, 10.6, (x, y, u, v, dd) => {
        const nz = Math.sqrt(1 - dd);
        const grain = (hash(x, y) - 0.5) * 0.09;
        const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.62 * v + 0.64 * nz) + grain;
        return pick(CLAY, l, x, y, 0.22);
      });
      // Pebbly soil oval inside rim
      ell(82, 95, 36.2, 7.8, (x, y, u, v) => {
        const sp = hash(x, y);
        const l = 0.38 - v * 0.2 + (sp > 0.86 ? 0.38 : sp < 0.12 ? -0.25 : 0);
        return pick(SOIL, l, x, y, 0.24);
      });
    }, K, 1);

    // Plump round ribbed barrel cactus with fuzzy cream areoles & star needles
    part(() => {
      ell(82, 72, 36.2, 31.4, (x, y, u, v, dd) => {
        const nz = Math.sqrt(1 - dd);
        // Sculpted 7 vertical rib cosine undulation following sphere latitude!
        const lon = Math.atan2(u, nz + 0.15);
        const rib = Math.cos(lon * 7.2);
        const shade = 0.18 + 0.8 * Math.max(0, -0.44 * u - 0.58 * v + 0.68 * nz);
        const l = shade + rib * 0.22;
        return pick(CACT, l, x, y, 0.24);
      });
      // Trim cactus bottom cleanly along curved soil bed
      for (let y = 92; y <= 108; y++) {
        for (let x = 42; x <= 122; x++) {
          const u = (x - 82) / 37.0;
          if (y > 95.5 + Math.sqrt(Math.max(0, 1 - u * u)) * 5.8) temp[y * N + x] = 0;
        }
      }
      // Subtle top crown dimple under flower
      ell(82, 44, 10.6, 4.8, CACT[0]);

      // Evenly spaced fuzzy ivory wool areole cushions + star needles along ribs
      const rows = [52, 65, 78, 90];
      for (const sy of rows) {
        const v = (sy - 72) / 31.4;
        const wAtY = Math.sqrt(Math.max(0.15, 1 - v * v));
        for (const ribX of [-24, -12, 0, 12, 24]) {
          const sx = Math.round(82 + ribX * wAtY);
          ell(sx, sy, 2.2, 2.0, WOOL[1]);
          px(sx - 1, sy - 1, WOOL[2]);
          // Delicate radial star needles
          px(sx - 3, sy - 2, WOOL[2]); px(sx + 3, sy - 2, WOOL[2]);
          px(sx - 3, sy + 2, WOOL[0]); px(sx + 3, sy + 2, WOOL[0]);
          px(sx, sy - 4, WOOL[2]);
        }
      }
      // Crisp silhouette side spikes
      for (const sy of [55, 70, 83]) {
        seg(46, sy, 41, sy - 3, WOOL[2], 1);
        seg(118, sy, 123, sy - 3, WOOL[2], 1);
      }
    }, K, 1);

    baseBuf.set(main);
  }
  bakeBase();

  function renderFrame(f) {
    main.fill(0);
    const t = (f / 48) * Math.PI * 2;
    const wiggle = Math.sin(t * 2) * 3.4;
    const bounce = Math.sin(t * 4) * 1.4;

    // Stamp baked pot & barrel cactus
    for (let i = 0; i < N * N; i++) if (baseBuf[i]) main[i] = baseBuf[i];

    // Vibrant springy crimson-coral blossom crowning the cactus
    const fx = 82 + wiggle;
    const fy = 36 + bounce;
    part(() => {
      // Back upper petals
      ell(fx - 12, fy - 5, 10.2, 8.6, ROSE, 0.22);
      ell(fx + 12, fy - 5, 10.2, 8.6, ROSE, 0.22);
      ell(fx, fy - 10, 9.6, 10.0, ROSE, 0.22);
      // Front plump scalloped petals
      ell(fx - 13, fy + 4, 10.0, 7.2, ROSE, 0.22);
      ell(fx + 13, fy + 4, 10.0, 7.2, ROSE, 0.22);
      ell(fx - 6, fy + 7, 9.0, 6.8, ROSE, 0.22);
      ell(fx + 6, fy + 7, 9.0, 6.8, ROSE, 0.22);
      // Crisp bright top highlights
      px(fx - 14, fy - 8, ROSE[5]);
      px(fx - 3, fy - 15, W);
      px(fx - 15, fy + 2, ROSE[5]);
      // Warm golden pollen center
      ell(fx, fy, 6.8, 5.2, GOLD, 0.2);
      ell(fx - 1, fy - 1, 4.2, 3.0, GOLD[2]);
      px(fx - 2, fy - 2, W);
    }, K, 1);

    // Cute twinkling sparkle beside bobbing red flower
    const gl = f % 24;
    if (gl < 8) {
      const r = [0, 2, 4, 4, 2, 1, 0, 0][gl];
      if (r > 0) {
        const sx = Math.round(fx + 27), sy = 25;
        part(() => {
          seg(sx - r, sy, sx + r, sy, GOLD[2], 1);
          seg(sx, sy - r, sx, sy + r, GOLD[2], 1);
          px(sx, sy, W);
        }, 0);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_potted_cactus_hi;
},
function(){
const nat_mossy_rock_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#1b1824");
  const W = hex("#fffbf0");
  const ROCK = ramp(["#242738", "#3a4057", "#57607a", "#7c87a3", "#aab5cc", "#d8e0ed", "#f5f8fc"]);
  const MOSS = ramp(["#112e1f", "#1c522c", "#32803a", "#62b54c", "#a3e069", "#deff99"]);
  const CAP = ramp(["#591022", "#9e1f33", "#de3e44", "#ff7f73", "#ffc2b8"]);
  const STEM = ramp(["#8c6c54", "#cca885", "#fae8cc"]);
  const MOTE = hex("#fff2a3");

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrFn, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrFn === "number") px(x, y, colOrFn);
        else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.46 * u - 0.58 * v + 0.67 * nz);
          px(x, y, pick(colOrFn, l, x, y, d || 0.28));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function toadstool(cx, cy, s) {
    part(() => {
      seg(cx, cy + 2 * s, cx, cy + 12 * s, STEM[1], 7 * s);
      seg(cx - 2 * s, cy + 3 * s, cx - 2 * s, cy + 11 * s, STEM[2], 2 * s);
      seg(cx + 2 * s, cy + 3 * s, cx + 2 * s, cy + 11 * s, STEM[0], 1.5 * s);
      ell(cx, cy - 2 * s, 12.6 * s, 9.0 * s, CAP, 0.25);
      // White polka spots
      ell(cx - 5 * s, cy - 4 * s, 3.0 * s, 2.3 * s, W);
      ell(cx + 5.2 * s, cy - 2 * s, 2.4 * s, 2.0 * s, STEM[2]);
      ell(cx, cy - 7 * s, 2.0 * s, 1.5 * s, W);
      px(cx - 3 * s, cy - 8 * s, CAP[4]);
    }, K, 1);
  }

  // Pre-bake base boulder & moss mask tags so dappled sunlight glides cleanly in real time
  const staticBuf = new Uint32Array(N * N);
  const rockMask = new Uint8Array(N * N);
  const mossMask = new Uint8Array(N * N);
  function bakeBase() {
    main.fill(0);

    // Soft mossy turf shadow rim under boulder
    part(() => {
      ell(82, 130, 59.0, 13.0, MOSS[1], 0.26);
      ell(74, 127, 43.0, 7.6, MOSS[2]);
    }, K, 1);

    // Sculpted granite boulder with chiseled fissures & mineral speckles
    part(() => {
      const blobs = [[82, 91, 54, 41], [60, 101, 32, 28], [106, 99, 31, 29]];
      for (const [cx, cy, rx, ry] of blobs) {
        ell(cx, cy, rx, ry, (x, y, u, v, dd) => {
          const nz = Math.sqrt(1 - dd);
          const grain = (hash(x, y) - 0.5) * 0.14;
          const sp = hash(x + 9, y + 7) > 0.94 ? 0.22 : hash(x + 3, y + 11) < 0.05 ? -0.22 : 0;
          const l = 0.2 + 0.78 * Math.max(0, -0.46 * u - 0.58 * v + 0.67 * nz) + grain + sp;
          return pick(ROCK, l, x, y, 0.26);
        });
      }
      // Trim boulder bottom softly flat
      for (let y = 132; y <= 148; y++) for (let x = 20; x <= 144; x++) temp[y * N + x] = 0;
      // Chiseled granite crack lines + catch-light bevels
      seg(46, 103, 67, 110, ROCK[0], 2.5);
      seg(48, 101, 66, 108, ROCK[4], 1.5);
      seg(94, 96, 110, 116, ROCK[0], 2.5);
      seg(96, 94, 112, 114, ROCK[3], 1.5);
      seg(76, 116, 86, 126, ROCK[0], 2);
      // Record rockMask for dappled sunbeam pass
      for (let i = 0; i < N * N; i++) if (temp[i]) rockMask[i] = 1;
    }, K, 1);

    // Thick velvety overhanging emerald moss carpet draping boulder top
    part(() => {
      const lobes = [
        [82, 65, 47, 22], [53, 74, 23, 15], [108, 74, 23, 15],
        [36, 82, 10.5, 11.2], [53, 87, 11.6, 12.6], [72, 84, 12.6, 11.6],
        [94, 87, 12.0, 13.0], [113, 82, 10.6, 11.6], [125, 79, 7.6, 9.2]
      ];
      for (const [lx, ly, rx, ry] of lobes) {
        ell(lx, ly, rx, ry, (x, y, u, v, dd) => {
          const nz = Math.sqrt(1 - dd);
          const tuft = (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.2;
          const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.62 * v + 0.64 * nz) + tuft;
          return pick(MOSS, l, x, y, 0.3);
        });
      }
      // Subtle protruding grass blades sprouting on top moss pillow
      seg(69, 46, 66, 37, MOSS[4], 2);
      seg(74, 46, 79, 36, MOSS[3], 2);
      seg(103, 50, 106, 42, MOSS[4], 1.5);
      for (let i = 0; i < N * N; i++) if (temp[i]) mossMask[i] = 1;
    }, K, 1);

    // Charming forest red-spotted toadstools & tiny clover sprout
    toadstool(106, 51, 0.96);
    toadstool(44, 118, 0.85);
    part(() => {
      ell(123, 122, 5.2, 4.2, MOSS[3]);
      ell(130, 125, 4.8, 3.8, MOSS[2]);
      px(122, 120, MOSS[4]);
    }, K, 1);

    staticBuf.set(main);
  }
  bakeBase();

  function renderFrame(f) {
    main.set(staticBuf);
    const t = (f / 48) * Math.PI * 2;
    const sunX = 82 + Math.sin(t) * 20;
    const sunY = 72 + Math.cos(t * 2) * 5;

    // Wandering dappled forest sunlight beam warming moss & granite facets
    const y0 = Math.max(40, Math.floor(sunY - 22));
    const y1 = Math.min(130, Math.ceil(sunY + 46));
    const x0 = Math.max(24, Math.floor(sunX - 28));
    const x1 = Math.min(140, Math.ceil(sunX + 28));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (mossMask[i]) {
          const d = Math.hypot((x - sunX) * 0.78, (y - sunY) * 1.45);
          if (d < 13.0) main[i] = MOSS[5];
          else if (d < 20.5 && main[i] === MOSS[2]) main[i] = MOSS[4];
          else if (d < 20.5 && main[i] === MOSS[3]) main[i] = MOSS[4];
        } else if (rockMask[i]) {
          const d = Math.hypot((x - sunX) * 0.85, (y - (sunY + 29)) * 1.4);
          if (d < 15.0 && (main[i] === ROCK[2] || main[i] === ROCK[3])) main[i] = ROCK[5];
          else if (d < 15.0 && main[i] === ROCK[4]) main[i] = ROCK[6];
        }
      }
    }

    // Gentle sunlit golden forest motes drifting above mossy boulder
    for (let i = 0; i < 4; i++) {
      const ph = ((f + i * 12) % 48) / 48;
      const mx = Math.round(44 + i * 26 + Math.sin(ph * Math.PI * 2 + i) * 7);
      const my = Math.round(52 - ph * 26);
      if (my > 12 && ph > 0.1 && ph < 0.9) {
        const c = i % 2 === 0 ? MOTE : W;
        main[my * N + mx] = c;
        main[my * N + mx + 1] = c;
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_mossy_rock_hi;
},
function(){
const nat_starfish_coral_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#261322");
  const W = hex("#ffffff");
  const SAND = ramp(["#754c28", "#ab7842", "#d9ac66", "#f2d68d", "#fff4c2"]);
  const STAR = ramp(["#5e1612", "#9e2d18", "#db541f", "#f7832a", "#ffb647", "#ffe48f"]);
  const BEAD = ramp(["#ebd59b", "#fff9e0"]);
  const CONCH = ramp(["#692442", "#a14369", "#d46e8f", "#f5a2ba", "#ffd1de", "#fff0f4"]);
  const APER = ramp(["#421426", "#782b45"]);
  const FOAM = ramp(["#3490b8", "#8ee0fa", "#e6fcff"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrFn, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrFn === "number") px(x, y, colOrFn);
        else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrFn, l, x, y, d || 0.25));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function starGlint(x, y, r, c) {
    if (r < 1) return;
    part(() => {
      seg(x - r, y, x + r, y, c, 1);
      seg(x, y - r, x, y + r, c, 1);
      px(x, y, W); px(x - 1, y, W); px(x + 1, y, W); px(x, y - 1, W); px(x, y + 1, W);
    }, 0);
  }

  // Pre-bake sandy oval, starfish & spiral pink conch shell with gloss masks
  const staticBuf = new Uint32Array(N * N);
  const glossMask = new Uint8Array(N * N);
  function bakeStatic() {
    main.fill(0);

    // Warm golden tide-pool beach oval with speckled sand & wet edge
    part(() => {
      ell(82, 102, 65.0, 31.8, (x, y, u, v, dd) => {
        const nz = Math.sqrt(1 - dd);
        const speck = (hash(x, y) - 0.5) * 0.16;
        const grain = hash(x + 7, y + 3) > 0.96 ? 0.25 : hash(x + 1, y + 9) < 0.04 ? -0.25 : 0;
        const l = 0.2 + 0.8 * Math.max(0, -0.4 * u - 0.62 * v + 0.66 * nz) + speck + grain;
        return pick(SAND, l, x, y, 0.28);
      });
      // Soft wet-tide contact shadows beneath starfish & conch
      ell(62, 95, 34.0, 26.0, SAND[0]);
      ell(114, 98, 25.0, 19.0, SAND[0]);
    }, K, 1);

    // Plump five-pointed tangerine starfish resting left
    const cx = 60, cy = 86;
    const armAngles = [-1.72, -0.46, 0.80, 2.06, 3.32];
    part(() => {
      // Thick 3D beveled underside
      for (const a of armAngles) {
        for (let i = 0; i <= 22; i++) {
          const u = i / 22;
          const r = 42.0 * u;
          const w = 14.8 * (1 - u * 0.72) + 2.4;
          ell(cx + Math.cos(a) * r, cy + 5 + Math.sin(a) * r * 0.88, w, w * 0.9, STAR[0]);
        }
      }
      // Sculpted rounded tapered arms
      for (const a of armAngles) {
        const dx = Math.cos(a), dy = Math.sin(a) * 0.88;
        for (let i = 0; i <= 24; i++) {
          const u = i / 24;
          const r = 41.2 * u;
          const w = 14.2 * (1 - u * 0.72) + 2.2;
          ell(cx + dx * r, cy + dy * r, w, w * 0.88, STAR, 0.26);
        }
        // Raised central arm ridge highlight
        seg(cx, cy, cx + dx * 34, cy + dy * 34, STAR[4], 4);
        seg(cx + dx * 4, cy + dy * 4 - 2, cx + dx * 26, cy + dy * 26 - 2, STAR[5], 2);
        // Cream tubercle bead rows down each arm
        for (const bu of [0.34, 0.57, 0.78]) {
          const bx = cx + dx * 36 * bu, by = cy + dy * 36 * bu;
          ell(bx, by, 2.0, 1.8, BEAD[1]);
          px(bx + 1.5, by + 1.5, STAR[0]);
        }
      }
      // Central disk crown + cream rosette dots
      ell(cx, cy, 14.8, 12.8, STAR, 0.24);
      for (const a of armAngles) ell(cx + Math.cos(a) * 6.0, cy + Math.sin(a) * 5.2, 1.8, 1.6, BEAD[0]);
      ell(cx, cy - 2, 2.0, 1.8, BEAD[1]);
      for (let i = 0; i < N * N; i++) if (temp[i]) glossMask[i] = 1;
    }, K, 1);

    // Glossy pastel-pink spiral conch / turban seashell nestled right
    part(() => {
      ell(128, 62, 7.6, 7.2, CONCH, 0.22);
      ell(123, 70, 11.4, 10.0, CONCH, 0.22);
      ell(118, 79, 15.8, 13.8, CONCH, 0.22);
      ell(111, 91, 22.0, 18.6, CONCH, 0.22);
      // Deep rose spiral aperture opening facing left-front
      ell(99, 98, 10.2, 11.4, APER[1]);
      ell(100, 99, 6.8, 7.6, APER[0]);
      // Flared glossy outer aperture lip flange
      seg(92, 89, 90, 105, CONCH[5], 4.5);
      seg(90, 105, 104, 110, CONCH[4], 4);
      // Distinct curved spiral suture grooves & pearly nacreous ribs
      seg(113, 69, 130, 66, CONCH[0], 2);
      seg(106, 79, 131, 74, CONCH[0], 2);
      seg(101, 89, 128, 84, CONCH[1], 2);
      seg(108, 74, 118, 72, W, 2);
      seg(106, 84, 121, 81, W, 2);
      px(125, 59, W);
      for (let i = 0; i < N * N; i++) if (temp[i]) glossMask[i] = 2;
    }, K, 1);

    staticBuf.set(main);
  }
  bakeStatic();

  function renderFrame(f) {
    main.set(staticBuf);
    const t = (f / 48) * Math.PI * 2;
    const shX = 24 + (f / 48) * 124;

    // Lapping shimmering turquoise tide foam along lower-right beach rim
    for (let a = 0.22; a <= 1.28; a += 0.08) {
      if (Math.sin(a * 6 - t * 2) > 0.08) {
        const fx = Math.round(82 + Math.cos(a) * 63.0);
        const fy = Math.round(104 + Math.sin(a) * 31.2);
        if (fx > 8 && fx < N - 8 && fy > 8 && fy < N - 8) {
          main[fy * N + fx] = FOAM[1];
          main[(fy + 1) * N + fx] = FOAM[2];
        }
      }
    }

    // Passing sunlight gloss band gliding diagonally across starfish & shell
    for (let y = 46; y <= 122; y++) {
      for (let x = 20; x <= 144; x++) {
        const i = y * N + x;
        const m = glossMask[i];
        if (!m) continue;
        const d = Math.abs((x - shX) + (y - 84) * 0.4);
        if (d < 4.8) {
          if (m === 1 && (main[i] === STAR[3] || main[i] === STAR[4])) main[i] = d < 2.2 ? W : STAR[5];
          else if (m === 2 && (main[i] === CONCH[3] || main[i] === CONCH[4])) main[i] = d < 2.2 ? W : CONCH[5];
        }
      }
    }

    // Sparkling wet tide-pool glints
    const g1 = f % 24;
    if (g1 < 8) starGlint(56, 62, [0, 2, 4, 4, 2, 1, 0, 0][g1], FOAM[2]);
    const g2 = (f + 12) % 24;
    if (g2 < 8) starGlint(118, 76, [0, 2, 4, 3, 2, 1, 0, 0][g2], FOAM[1]);
    const g3 = (f + 6) % 24;
    if (g3 < 6) starGlint(91, 118, [0, 2, 3, 2, 1, 0][g3], FOAM[2]);

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_starfish_coral_hi;
},
function(){
const terr_forest_glade_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#1b1420");
  const W = hex("#ffffff");
  const GRASS = ramp(["#112e20", "#1e542e", "#35853c", "#62ba4c", "#a3e66e", "#e3ff9c"]);
  const EARTH = ramp(["#291612", "#47271c", "#6e4028", "#99603d"]);
  const BARK = ramp(["#2e1914", "#4f2c1d", "#754429", "#a1653e"]);
  const RINGS = ramp(["#8c5a2a", "#bf8845", "#e6b868", "#fff0ad"]);
  const CAP = ramp(["#591022", "#9e1f33", "#de3e44", "#ff7f73"]);
  const STEM = ramp(["#94785e", "#d9c29c", "#fff5de"]);
  const GOLD = hex("#ffd438");
  const MOTE = hex("#fff499");

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrFn, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrFn === "number") px(x, y, colOrFn);
        else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrFn, l, x, y, d || 0.26));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function toadstool(cx, cy, s) {
    part(() => {
      seg(cx, cy + 2 * s, cx, cy + 12 * s, STEM[1], 7 * s);
      seg(cx - 2 * s, cy + 3 * s, cx - 2 * s, cy + 11 * s, STEM[2], 2 * s);
      ell(cx, cy, 11.4 * s, 8.6 * s, CAP, 0.25);
      ell(cx - 4.2 * s, cy - 2.4 * s, 2.6 * s, 2.1 * s, W);
      ell(cx + 4.8 * s, cy - 1.2 * s, 2.2 * s, 1.8 * s, STEM[2]);
      px(cx, cy - 6 * s, CAP[3]);
    }, K, 1);
  }

  function daisy(cx, cy, sw) {
    part(() => {
      seg(cx, cy + 10, cx + sw, cy, GRASS[1], 2);
      const fx = cx + sw, fy = cy;
      ell(fx - 4.2, fy, 2.6, 2.2, W);
      ell(fx + 4.2, fy, 2.6, 2.2, W);
      ell(fx, fy - 4.2, 2.2, 2.6, W);
      ell(fx, fy + 4.2, 2.2, 2.6, STEM[2]);
      ell(fx, fy, 2.6, 2.4, GOLD);
    }, GRASS[0], 1);
  }

  // Pre-bake lush forest-glade diorama island & oak stump
  const staticBuf = new Uint32Array(N * N);
  const turfMask = new Uint8Array(N * N);
  const stumpMask = new Uint8Array(N * N);
  function bakeStatic() {
    main.fill(0);

    // Earth underside cross-section + scalloped overhanging emerald meadow turf
    part(() => {
      ell(82, 106, 65.0, 33.2, (x, y, u, v) => {
        const sp = hash(x, y);
        const l = 0.56 - v * 0.45 - u * 0.14 + (sp > 0.9 ? 0.22 : sp < 0.08 ? -0.2 : 0);
        return pick(EARTH, l, x, y, 0.26);
      });
      // Scalloped hanging grass lip lobes
      ell(82, 89, 65.0, 31.8, (x, y, u, v, dd) => {
        const tuft = (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.16;
        const l = 0.65 - u * 0.16 - v * 0.24 + (1 - dd) * 0.15 + tuft;
        return pick(GRASS, l, x, y, 0.28);
      });
      for (const [lx, ly, r] of [[27, 99, 10.6], [46, 111, 12.6], [70, 116, 14.0], [96, 116, 13.6], [120, 109, 12.0], [137, 99, 9.6]]) {
        ell(lx, ly, r, r * 0.72, lx < 88 ? GRASS[2] : GRASS[1]);
      }
      // Sunlit center clearing highlight
      ell(74, 84, 48.0, 22.0, (x, y, u, v, dd) => {
        const l = 0.78 - dd * 0.22 + (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.14;
        return pick(GRASS, l, x, y, 0.28);
      });
      for (let i = 0; i < N * N; i++) if (temp[i]) turfMask[i] = 1;
    }, K, 1);

    // Cozy rounded bush peeking behind glade left
    part(() => {
      ell(39, 63, 17.5, 13.6, GRASS, 0.26);
      ell(31, 58, 10.2, 7.6, GRASS[4]);
      px(29, 55, GRASS[5]);
    }, K, 1);

    // Weathered felled oak tree stump with flaring mossy roots & concentric growth rings
    part(() => {
      // Flaring mossy roots
      seg(60, 86, 46, 94, BARK[1], 7);
      seg(104, 86, 118, 94, BARK[0], 7);
      seg(77, 91, 72, 101, BARK[2], 7);
      seg(94, 89, 101, 99, BARK[1], 6.5);
      // Cylindrical furrowed bark trunk wall
      for (let y = 58; y <= 94; y++) {
        for (let x = 56; x <= 108; x++) {
          const u = (x - 82) / 26.5;
          if (Math.abs(u) > 1) continue;
          const v = (u + 1) / 2;
          const fur = Math.sin(x * 0.78) * 0.12;
          let l = 0.85 - v * 0.68 + fur;
          if (x === 68 || x === 82 || x === 96) l = 0.1;
          px(x, y, pick(BARK, l, x, y, 0.22));
        }
      }
      // Small plush moss patch hugging left stump root
      ell(55, 86, 7.8, 5.4, GRASS[3]);
      px(52, 84, GRASS[4]);
      // Cross-section oval top displaying fine concentric growth rings
      ell(82, 58, 26.8, 14.0, BARK[2]);
      ell(82, 58, 23.4, 11.8, (x, y, u, v, dd) => {
        const rad = Math.sqrt(dd);
        const ring = Math.sin(rad * 21.0) * 0.18;
        const l = 0.62 - rad * 0.18 + ring + (-u * 0.12 - v * 0.12);
        return pick(RINGS, l, x, y, 0.2);
      });
      // Center pith dot & subtle radial heartwood crack
      ell(82, 58, 2.2, 1.4, RINGS[0]);
      seg(82, 58, 101, 60, RINGS[0], 1.5);
      for (let i = 0; i < N * N; i++) if (temp[i]) stumpMask[i] = 1;
    }, K, 1);

    // Pair of red-spotted toadstools flanking oak stump
    toadstool(111, 75, 0.98);
    toadstool(123, 89, 0.72);

    staticBuf.set(main);
  }
  bakeStatic();

  function renderFrame(f) {
    main.set(staticBuf);
    const t = (f / 48) * Math.PI * 2;
    const sunX = 82 + Math.sin(t) * 24;
    const sunY = 75 + Math.cos(t * 2) * 7;
    const sw = Math.round(Math.sin(t) * 2.0);

    // Gently gliding dappled golden sunlight across meadow grass & oak rings
    const x0 = Math.max(18, Math.floor(sunX - 30));
    const x1 = Math.min(146, Math.ceil(sunX + 30));
    const y0 = Math.max(46, Math.floor(sunY - 30));
    const y1 = Math.min(118, Math.ceil(sunY + 26));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (turfMask[i]) {
          const d = Math.hypot((x - sunX) * 0.72, (y - sunY) * 1.45);
          if (d < 15.0 && (main[i] === GRASS[3] || main[i] === GRASS[4])) main[i] = GRASS[5];
          else if (d < 25.0 && main[i] === GRASS[2]) main[i] = GRASS[3];
        } else if (stumpMask[i] && y < 68) {
          const d = Math.hypot((x - sunX) * 0.9, (y - 56) * 1.8);
          if (d < 12.0 && main[i] === RINGS[2]) main[i] = RINGS[3];
        }
      }
    }

    // Swaying meadow grass blades & white daisies
    for (const [gx, gy] of [[29, 82], [38, 94], [123, 84], [113, 101], [55, 65]]) {
      part(() => {
        seg(gx, gy, gx - 2 + sw, gy - 7, GRASS[3], 1.5);
        seg(gx + 2, gy, gx + 4 + sw, gy - 6, GRASS[4], 1.5);
      }, GRASS[0], 0);
    }
    daisy(46, 82, sw);
    daisy(60, 101, -sw);
    daisy(99, 99, sw);

    // Drifting golden woodland sunlight motes rising smoothly
    for (let i = 0; i < 4; i++) {
      const ph = ((f + i * 12) % 48) / 48;
      const mx = Math.round(44 + i * 26 + Math.sin(ph * Math.PI * 2 + i) * 7);
      const my = Math.round(68 - ph * 38);
      if (my > 12 && ph > 0.1 && ph < 0.9) {
        const c = i % 2 === 0 ? MOTE : W;
        main[my * N + mx] = c;
        main[my * N + mx + 1] = c;
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return terr_forest_glade_hi;
},
function(){
const terr_stone_path_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#1c1723");
  const W = hex("#ffffff");
  const GRASS = ramp(["#112e20", "#1e542e", "#35853c", "#62ba4c", "#a3e66e"]);
  const EARTH = ramp(["#291612", "#47271c", "#6e4028", "#945f3e"]);
  const DIRT = ramp(["#4d382a", "#785c43", "#a38361"]);
  const STONE = ramp(["#343a4f", "#525c78", "#7884a1", "#a3aec9", "#d4ddeb", "#f2f6fc"]);
  const PINK = hex("#ffa3c2");
  const GOLD = hex("#ffd438");

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrFn, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrFn === "number") px(x, y, colOrFn);
        else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.2 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrFn, l, x, y, d || 0.26));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function stone(cx, cy, rx, ry, lit) {
    part(() => {
      // Beveled side edge thickness
      ell(cx, cy + 3.4, rx, ry, STONE[0]);
      // Textured rounded cobblestone face
      ell(cx, cy, rx, ry * 0.9, (x, y, u, v, dd) => {
        const grain = (hash(x, y) - 0.5) * 0.14;
        const l = (lit ? 0.88 : 0.62) - u * 0.14 - v * 0.24 - dd * 0.12 + grain;
        return pick(STONE, l, x, y, 0.24);
      });
      // Sunlit catch-light rim pixel
      px(cx - rx * 0.35, cy - ry * 0.35, lit ? W : STONE[4]);
      px(cx - rx * 0.25, cy - ry * 0.38, lit ? W : STONE[4]);
    }, DIRT[0], 1);
  }

  function flower(cx, cy, col, sw) {
    part(() => {
      seg(cx, cy + 7, cx + sw, cy, GRASS[1], 1.5);
      const fx = cx + sw, fy = cy;
      ell(fx - 2.6, fy, 1.8, 1.6, col);
      ell(fx + 2.6, fy, 1.8, 1.6, col);
      ell(fx, fy - 2.6, 1.6, 1.8, col);
      ell(fx, fy + 2.6, 1.6, 1.8, col);
      px(fx, fy, col === GOLD ? W : GOLD);
    }, GRASS[0], 1);
  }

  const STONES = [
    [94, 41, 10.6, 6.0], [109, 48, 9.2, 5.5],
    [75, 51, 12.6, 7.0], [92, 60, 11.6, 6.8],
    [60, 63, 10.6, 6.0], [72, 75, 14.0, 7.8],
    [51, 80, 10.2, 6.0], [92, 82, 10.6, 6.2],
    [60, 92, 13.2, 7.5], [82, 97, 12.6, 7.2],
    [51, 109, 13.0, 7.5], [75, 113, 14.0, 7.8],
    [97, 111, 10.2, 6.0], [65, 126, 11.2, 5.8]
  ];

  // Pre-bake earth cliff & grassy S-path bed
  const terrainBuf = new Uint32Array(N * N);
  function bakeTerrain() {
    main.fill(0);
    part(() => {
      // Earth underside wall
      ell(82, 101, 66.0, 39.5, (x, y, u, v) => {
        const sp = hash(x, y);
        const l = 0.56 - v * 0.44 - u * 0.14 + (sp > 0.9 ? 0.22 : sp < 0.08 ? -0.22 : 0);
        return pick(EARTH, l, x, y, 0.26);
      });
      // Rounded lush meadow top surface
      ell(82, 82, 66.8, 45.2, (x, y, u, v, dd) => {
        const tuft = (hash(Math.floor(x / 2), Math.floor(y / 2)) - 0.5) * 0.16;
        const l = 0.65 - u * 0.18 - v * 0.24 + (1 - dd) * 0.12 + tuft;
        return pick(GRASS, l, x, y, 0.28);
      });
      for (const [lx, ly, r] of [[24, 99, 10.8], [43, 116, 13.0], [70, 125, 14.0], [99, 123, 13.2], [123, 113, 11.6], [137, 96, 9.6]]) {
        ell(lx, ly, r, r * 0.72, lx < 88 ? GRASS[2] : GRASS[1]);
      }
      // Winding packed-dirt bed beneath cobblestones
      const pts = [[106, 43], [84, 55], [68, 72], [70, 94], [68, 116], [68, 128]];
      for (let i = 0; i < pts.length - 1; i++) {
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], DIRT[1], 38);
      }
      for (let i = 0; i < pts.length - 1; i++) {
        seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], DIRT[2], 26);
      }
    }, K, 1);
    terrainBuf.set(main);
  }
  bakeTerrain();

  function renderFrame(f) {
    main.set(terrainBuf);
    const t = (f / 48) * Math.PI * 2;
    const sw = Math.round(Math.sin(t) * 2.0);
    const sheenPos = (f / 48) * 144 - 14;

    // Beveled cobblestones with sweeping bright sunlight wave
    for (let i = 0; i < STONES.length; i++) {
      const [sx, sy, rx, ry] = STONES[i];
      stone(sx, sy, rx, ry, Math.abs((sy - 29) - sheenPos) < 13.0);
    }

    // Lush swaying grass tufts framing the footpath
    for (const [gx, gy] of [[31, 75], [36, 101], [113, 67], [123, 94], [104, 94], [48, 51]]) {
      part(() => {
        seg(gx, gy, gx - 2 + sw, gy - 9, GRASS[3], 1.5);
        seg(gx + 2, gy, gx + 4 + sw, gy - 7, GRASS[4], 1.5);
      }, GRASS[0], 0);
    }

    // Dainty meadow wildflowers swaying along path edges
    flower(34, 67, PINK, sw);
    flower(41, 87, GOLD, -sw);
    flower(118, 65, W, sw);
    flower(111, 89, PINK, -sw);
    flower(43, 111, GOLD, sw);

    // Crisp sunlit sparkle glints hopping across clean stones
    const g1 = f % 24;
    if (g1 < 8) {
      const r = [0, 2, 4, 3, 1, 0, 0, 0][g1];
      if (r > 0) {
        part(() => {
          seg(72 - r, 72, 72 + r, 72, STONE[5], 1);
          seg(72, 72 - r, 72, 72 + r, STONE[5], 1);
          px(72, 72, W);
        }, 0);
      }
    }
    const g2 = (f + 12) % 24;
    if (g2 < 6) {
      px(60, 111, W); px(58, 111, STONE[4]); px(62, 111, STONE[4]);
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return terr_stone_path_hi;
},
function(){
const terr_desert_dune_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#261516");
  const W = hex("#fffce8");
  const SAND = ramp(["#6b3218", "#9e5120", "#cc7d2a", "#eba838", "#ffd45e", "#ffeb91", "#fff7c7"]);
  const CACT = ramp(["#0f2e1e", "#1a4f2d", "#328040", "#61ba54", "#ade87d"]);
  const BLOOM = ramp(["#ed4a62", "#ffd647"]);
  const WISP = ramp(["#ffe694", "#fff6cf"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  // Pre-bake sculpted wind-rippled golden dune ridge & ribbed saguaro cactus
  const staticBuf = new Uint32Array(N * N);
  function bakeStatic() {
    main.fill(0);

    // Distant warm dune shoulder peeking right behind crest
    part(() => {
      for (let x = 63; x <= 144; x++) {
        const u = (x - 104) / 43;
        const crest = 75 + u * u * 24;
        for (let y = Math.round(crest); y <= 120; y++) {
          px(x, y, x < 104 ? SAND[2] : SAND[1]);
        }
      }
    }, K, 1);

    // Iconic ribbed green saguaro cactus standing proudly on the dune ridge
    part(() => {
      // Main tall trunk
      seg(87, 36, 87, 79, CACT[2], 14);
      ell(87, 36, 7.6, 7.6, CACT[3]);
      // Left raised cactus arm
      seg(82, 63, 70, 63, CACT[2], 9.5);
      seg(70, 63, 70, 46, CACT[2], 9.5);
      ell(70, 46, 5.2, 5.2, CACT[3]);
      // Right raised cactus arm
      seg(92, 58, 104, 58, CACT[1], 9.5);
      seg(104, 58, 104, 43, CACT[1], 9.5);
      ell(104, 43, 5.2, 5.2, CACT[2]);
      // Sunlit vertical ribs & dark valleys
      seg(82, 36, 82, 77, CACT[4], 2);
      seg(87, 33, 87, 78, CACT[1], 1.5);
      seg(92, 38, 92, 77, CACT[0], 2);
      seg(67, 46, 67, 60, CACT[4], 1.5);
      seg(107, 45, 107, 57, CACT[0], 1.5);
      // Tiny vibrant coral-gold blossom crowning tip
      ell(87, 27, 4.2, 3.0, BLOOM[0]);
      ell(87, 26, 2.2, 1.8, BLOOM[1]);
      px(86, 25, W);
      // Crisp needle dots along silhouette
      for (const [nx, ny] of [[78, 45], [96, 50], [64, 53], [110, 48]]) px(nx, ny, WISP[1]);
    }, K, 1);

    // Sculptural wind-rippled golden desert dune mound with sharp shadow terminator
    part(() => {
      for (let x = 15; x <= 148; x++) {
        const u = (x - 82) / 67.5;
        if (Math.abs(u) > 1) continue;
        const crest = 70 + Math.sin((x - 24) * 0.045) * -7.2 + u * u * 38;
        const bot = 138 - u * u * 19;
        if (bot < crest) continue;
        for (let y = Math.round(crest); y <= Math.round(bot); y++) {
          const depth = y - crest;
          const ridgeSplit = 70 + depth * 0.45 - Math.sin(depth * 0.075) * 6.0;
          const grain = (hash(x, y) - 0.5) * 0.06;
          let l;
          if (x < ridgeSplit) {
            // Radiant sunlit honey-gold wind-rippled slope
            const rip = y - Math.sin(x * 0.062) * 3.4;
            const band = Math.abs(rip - Math.round(rip / 9) * 9) < 1.3 && depth > 12 && depth < 48 ? 0.14 : 0;
            l = (depth < 4 ? 0.98 : depth < 11 ? 0.86 : depth < 26 ? 0.72 : 0.58) + band + grain;
          } else {
            // Cool cinnamon-amber leeward shadow slope
            const rip = y + Math.sin(x * 0.058) * 2.8;
            const band = Math.abs(rip - Math.round(rip / 11) * 11) < 1.1 && depth > 14 && depth < 48 ? -0.14 : 0;
            l = (depth < 5 ? 0.48 : depth < 31 ? 0.34 : 0.18) + band + grain;
          }
          if (y > bot - 5) l = 0.08;
          px(x, y, pick(SAND, l, x, y, 0.24));
        }
      }
      // Subtle cast shadow stretching right from cactus base along ridge
      seg(87, 74, 114, 84, SAND[0], 4.5);
    }, K, 1);

    staticBuf.set(main);
  }
  bakeStatic();

  function renderFrame(f) {
    main.set(staticBuf);

    // Sparkling sunlit sand grain drifting along dune crest
    const gl = f % 24;
    if (gl < 12) {
      const gx = 43 + Math.floor(gl * 1.9);
      const gy = Math.round(78 - Math.sin((gx - 24) * 0.045) * 7.2);
      main[gy * N + gx] = W;
      main[gy * N + gx + 1] = WISP[1];
    }

    // Animated streaming golden sand wisps blowing rightward off crest
    for (let i = 0; i < 5; i++) {
      const ph = ((f + i * 9.6) % 48) / 48;
      const wx = Math.round(67 + ph * 76);
      const wy = Math.round(62 + i * 5.2 - Math.sin(ph * Math.PI * 1.8) * 7 + ph * 14);
      if (wx > 14 && wx < N - 14 && wy > 14 && wy < N - 14 && ph > 0.06 && ph < 0.94) {
        const col = ph < 0.5 ? WISP[1] : WISP[0];
        main[wy * N + wx] = col;
        main[wy * N + wx + 1] = col;
        if (ph < 0.65 && wx + 5 < N - 12) {
          main[wy * N + wx + 4] = SAND[5];
          main[wy * N + wx + 5] = SAND[5];
        }
      }
    }

    // Bright desert sunlight glint twinkling near crest
    const g1 = f % 24;
    if (g1 < 8) {
      const r = [0, 2, 4, 3, 1, 0, 0, 0][g1];
      if (r > 0) {
        part(() => {
          seg(53 - r, 74, 53 + r, 74, SAND[6], 1);
          seg(53, 74 - r, 53, 74 + r, SAND[6], 1);
          px(53, 74, W);
        }, 0);
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return terr_desert_dune_hi;
},
function(){
const terr_magma_spring_hi = (() => {
  const N = 164;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const screen = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;

  function pack(r, g, b) { return (0xff000000 | (b << 16) | (g << 8) | r) >>> 0; }
  function hex(h) {
    const n = parseInt(h.slice(1), 16);
    return pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
  }
  function ramp(arr) { return arr.map(hex); }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function pick(rmp, v, x, y, d) {
    const b = d ? (B4[((y & 3) << 2) | (x & 3)] / 16 - 0.5) * d : 0;
    const i = Math.floor(v * rmp.length + b);
    return rmp[i < 0 ? 0 : i >= rmp.length ? rmp.length - 1 : i];
  }

  const K = hex("#140a17");
  const W = hex("#fffce8");
  const BASALT = ramp(["#17131f", "#272033", "#3b324d", "#54486b", "#75668c"]);
  const GLOW = ramp(["#6b1d22", "#b83624", "#f56b26"]);
  const LAVA = ramp(["#610d17", "#a61c1d", "#de401b", "#ff781c", "#ffbf2e", "#fff294", "#fffce0"]);

  function resetBox() { bx0 = by0 = N; bx1 = by1 = 0; }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 4 || y < 4 || x >= N - 4 || y >= N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, colOrFn, d) {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      const v = (y - cy) / ry;
      if (Math.abs(v) > 1.02) continue;
      for (let x = x0; x <= x1; x++) {
        const u = (x - cx) / rx;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof colOrFn === "number") px(x, y, colOrFn);
        else if (typeof colOrFn === "function") px(x, y, colOrFn(x, y, u, v, dd));
        else {
          const nz = Math.sqrt(1 - dd);
          const l = 0.18 + 0.8 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz);
          px(x, y, pick(colOrFn, l, x, y, d || 0.28));
        }
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const rad = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      if (rad <= 1) px(x, y, c);
      else ell(x, y, (rad - 1) * 0.55, (rad - 1) * 0.55, c);
    }
  }
  function part(fn, edge, thick) {
    cur = temp; resetBox();
    fn();
    cur = main;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const x0 = Math.max(4, bx0 - e), y0 = Math.max(4, by0 - e);
    const x1 = Math.min(N - 5, bx1 + e), y1 = Math.min(N - 5, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if (temp[i - k] || temp[i + k] || temp[i - k * N] || temp[i + k * N]) { hit = true; break; }
        }
        if (hit) main[i] = edge || K;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function rockBoulder(cx, cy, rx, ry, glowBottom) {
    part(() => {
      ell(cx, cy, rx, ry, (x, y, u, v, dd) => {
        const nz = Math.sqrt(1 - dd);
        const facet = (hash(Math.floor(x / 3), Math.floor(y / 3)) - 0.5) * 0.16;
        const l = 0.2 + 0.78 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * nz) + facet;
        return pick(BASALT, l, x, y, 0.28);
      });
      if (glowBottom) {
        // Vivid fiery orange bounce reflection rim along edge facing magma
        for (let x = Math.floor(cx - rx * 0.75); x <= Math.ceil(cx + rx * 0.75); x++) {
          const u = (x - cx) / rx;
          const gy = Math.round(cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry);
          px(x, gy, GLOW[2]);
          px(x, gy - 1, GLOW[1]);
          px(x, gy - 2, GLOW[0]);
        }
      }
    }, K, 1);
  }

  // Pre-bake rear basalt crater rim, base platform & front boulders
  const backBuf = new Uint32Array(N * N);
  const frontBuf = new Uint32Array(N * N);
  function bakeStatic() {
    main.fill(0);
    rockBoulder(41, 72, 16.5, 14.0, true);
    rockBoulder(68, 60, 19.8, 15.5, true);
    rockBoulder(96, 60, 20.8, 16.0, true);
    rockBoulder(123, 74, 17.0, 14.0, true);
    rockBoulder(31, 94, 15.0, 14.0, true);
    rockBoulder(133, 94, 14.2, 13.5, true);

    // Thick dark basalt base platform cradling molten cauldron
    part(() => {
      ell(82, 102, 60.0, 33.2, (x, y, u, v) => {
        const sp = hash(x, y);
        const l = 0.56 - v * 0.44 - u * 0.12 + (sp > 0.9 ? 0.2 : sp < 0.08 ? -0.2 : 0);
        return pick(BASALT, l, x, y, 0.28);
      });
      seg(46, 118, 51, 130, BASALT[0], 2);
      seg(87, 123, 91, 133, BASALT[0], 2);
      seg(116, 116, 118, 128, BASALT[0], 2);
    }, K, 1);
    backBuf.set(main);

    main.fill(0);
    // Front lower basalt rocks rimming magma pool with warm inner glow
    rockBoulder(51, 121, 18.2, 10.6, false);
    rockBoulder(113, 121, 17.8, 10.6, false);
    rockBoulder(82, 125, 21.2, 9.2, false);
    for (const [rx, w] of [[51, 12], [82, 14], [113, 12]]) {
      seg(rx - w, 114, rx + w, 114, GLOW[2], 2);
      seg(rx - w + 1, 116, rx + w - 1, 116, GLOW[1], 1);
    }
    frontBuf.set(main);
  }
  bakeStatic();

  function renderFrame(f) {
    main.set(backBuf);
    const t = (f / 48) * Math.PI * 2;
    const pulse = Math.sin(t * 2);

    // Swirling molten magma cauldron inside crater
    const cx = 82, cy = 94;
    for (let y = 66; y <= 122; y++) {
      const v = (y - cy) / 25.5;
      const vv = v * v;
      if (vv > 1) continue;
      for (let x = 29; x <= 135; x++) {
        const u = (x - cx) / 51.0;
        const d = u * u + vv;
        if (d > 1) continue;
        const w1 = Math.sin(x * 0.1 + t) * Math.cos(y * 0.14 - t);
        const w2 = Math.sin((x + y) * 0.08 - t * 2) * 0.52;
        const heat = (1 - d * 0.9) + (w1 + w2) * 0.27 + pulse * 0.06;
        let col;
        if (heat > 0.96) col = LAVA[6];
        else if (heat > 0.78) col = LAVA[5];
        else if (heat > 0.58) col = LAVA[4];
        else if (heat > 0.38) col = LAVA[3];
        else if (heat > 0.2) col = LAVA[2];
        else if (heat > 0.08) col = LAVA[1];
        else col = LAVA[0];
        main[y * N + x] = col;
      }
    }
    // Slowly drifting dark charred basalt crust rafts
    const cShift = Math.sin(t) * 3.6;
    ell(46 + cShift, 84, 7.2, 4.0, LAVA[0]);
    ell(118 - cShift, 98, 7.8, 4.2, LAVA[0]);

    // Stamp front rim rocks overlapping lower cauldron lip
    for (let i = 0; i < N * N; i++) if (frontBuf[i]) main[i] = frontBuf[i];

    // Three staggered swelling, popping & splashing molten lava bubbles
    const bubbles = [
      [60, 91, 0, 12.6],
      [101, 87, 16, 11.2],
      [82, 103, 32, 13.6]
    ];
    for (const [bx, by, offset, maxR] of bubbles) {
      const p = ((f + offset) % 48) / 48;
      if (p < 0.62) {
        const grow = Math.sin((p / 0.62) * (Math.PI / 2));
        const r = 3.8 + grow * (maxR - 3.8);
        part(() => {
          ell(bx, by - grow * 5.2, r, r * 0.84, (x, y, u, v, dd) => {
            const l = 0.22 + 0.78 * Math.max(0, -0.35 * u - 0.55 * v + 0.75 * Math.sqrt(1 - dd));
            return pick(LAVA, 0.35 + l * 0.65, x, y, 0.22);
          });
          px(bx - r * 0.35, by - grow * 5.2 - r * 0.38, W);
        }, LAVA[0], 1);
      } else if (p < 0.85) {
        const pop = (p - 0.62) / 0.23;
        const rr = maxR * (0.9 + pop * 0.82);
        part(() => {
          for (let a = 0; a < Math.PI * 2; a += 0.36) {
            px(bx + Math.cos(a) * rr, by + Math.sin(a) * (rr * 0.44), pop < 0.5 ? LAVA[5] : LAVA[3]);
          }
          const arc = Math.sin(pop * Math.PI) * 12;
          ell(bx - 5 - pop * 7, by - 7 - arc, 1.8, 1.8, LAVA[4]);
          ell(bx + 5 + pop * 7, by - 5 - arc * 0.8, 1.8, 1.8, LAVA[5]);
        }, 0);
      }
    }

    // Floating glowing ember sparks drifting smoothly upward
    for (let i = 0; i < 5; i++) {
      const ph = ((f + i * 9.6) % 48) / 48;
      const ex = Math.round(42 + i * 21 + Math.sin(ph * Math.PI * 2 + i) * 7);
      const ey = Math.round(84 - ph * 60);
      if (ey > 12 && ph > 0.08 && ph < 0.92) {
        const c = ph < 0.35 ? W : ph < 0.68 ? LAVA[4] : LAVA[2];
        main[ey * N + ex] = c;
        main[ey * N + ex + 1] = c;
        if (ph < 0.5) main[(ey + 1) * N + ex] = c;
      }
    }

    screen.set(main);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return terr_magma_spring_hi;
}
]);
