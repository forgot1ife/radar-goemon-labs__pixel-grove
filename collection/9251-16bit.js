window.pixelBatch("9251-16bit",[
function(){
const nat_blue_hydrangea_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#1d182e"),
    W: rgb("#ffffff"),
    G0: rgb("#12362a"), G1: rgb("#1e5938"), G2: rgb("#368a4b"), G3: rgb("#63bf5c"), G4: rgb("#a8e67e"),
    B0: rgb("#23316e"), B1: rgb("#3858ab"), B2: rgb("#598fe0"), B3: rgb("#8ec9fa"), B4: rgb("#d1f0ff"),
    V0: rgb("#32296e"), V1: rgb("#564db5"), V2: rgb("#8285e8"), V3: rgb("#babdff"), V4: rgb("#e6e8ff"),
    Y0: rgb("#f5e68e"),
    D0: rgb("#429ec4"), D1: rgb("#9ee8ff"), D2: rgb("#ebfcff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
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
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function bigLeaf(ox, oy, ang, len, wid) {
    part(() => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      poly([
        [ox, oy],
        [ox + dx * len * 0.38 + nx * wid, oy + dy * len * 0.38 + ny * wid],
        [ox + dx * len * 0.72 + nx * wid * 0.85, oy + dy * len * 0.72 + ny * wid * 0.85],
        [ox + dx * len, oy + dy * len],
        [ox + dx * len * 0.72 - nx * wid * 0.85, oy + dy * len * 0.72 - ny * wid * 0.85],
        [ox + dx * len * 0.38 - nx * wid, oy + dy * len * 0.38 - ny * wid]
      ], C.G2);
      poly([
        [ox, oy],
        [ox + dx * len * 0.5 - nx * wid, oy + dy * len * 0.5 - ny * wid],
        [ox + dx * len, oy + dy * len]
      ], C.G3);
      seg(ox, oy, ox + dx * (len - 2), oy + dy * (len - 2), C.G4, 1);
      for (const f of [0.32, 0.58, 0.78]) {
        const vx = ox + dx * len * f, vy = oy + dy * len * f;
        seg(vx, vy, vx + dx * 3 + nx * wid * 0.65, vy + dy * 3 + ny * wid * 0.65, C.G1, 1);
        seg(vx, vy, vx + dx * 3 - nx * wid * 0.65, vy + dy * 3 - ny * wid * 0.65, C.G1, 1);
      }
    }, C.K, 1);
  }

  function floret(cx, cy, pal, r, rot) {
    part(() => {
      for (let i = 0; i < 4; i++) {
        const a = rot + i * Math.PI / 2;
        const px0 = cx + Math.cos(a) * (r * 0.85);
        const py0 = cy + Math.sin(a) * (r * 0.85);
        const c = (i === 2 || i === 3) ? pal[3] : (i === 1 ? pal[2] : pal[1]);
        ell(px0, py0, r * 0.88, r * 0.88, c);
        px(px0 - 1, py0 - 1, pal[4]);
      }
      px(cx, cy, C.Y0);
    }, pal[0], 1);
  }

  function star(x, y, r) {
    if (r < 1) return;
    px(x, y, C.W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? C.D1 : C.W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  const BLUE = [C.B0, C.B1, C.B2, C.B3, C.B4];
  const VIOLET = [C.V0, C.V1, C.V2, C.V3, C.V4];

  const FLORETS = [
    [-12, -4, VIOLET, 4.2, 0.3], [12, -4, BLUE, 4.2, 0.5],
    [-10, 8, BLUE, 4.0, 0.6], [10, 8, VIOLET, 4.0, 0.2],
    [0, -13, BLUE, 4.4, 0.1], [-14, 2, BLUE, 3.8, 0.7],
    [14, 2, VIOLET, 3.8, 0.4], [0, 12, BLUE, 4.0, 0.5],
    [-7, -9, BLUE, 4.4, 0.2], [7, -9, VIOLET, 4.4, 0.7],
    [-7, 2, VIOLET, 4.6, 0.4], [7, 2, BLUE, 4.6, 0.1],
    [0, -3, BLUE, 4.8, 0.78], [-2, -7, BLUE, 3.8, 0.0]
  ];

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const sw = Math.sin(t) * 1.3;
    const cx = 34 + sw;
    const cy = 29;

    // Three broad serrated emerald leaves cradling the bloom
    bigLeaf(cx - 2, cy + 12, 2.35 + Math.sin(t + 0.3) * 0.06, 23, 10.2);
    bigLeaf(cx + 2, cy + 12, 0.75 + Math.sin(t + 0.6) * 0.06, 23, 10.2);
    bigLeaf(cx, cy + 14, 1.57 + Math.sin(t + 0.9) * 0.05, 16, 8.2);

    // Dark base foliage silhouette under florets for chunky rounded outline
    part(() => {
      ell(cx, cy, 20.5, 17.5, C.B0);
      ell(cx - 10, cy + 4, 11, 10, C.V0);
      ell(cx + 10, cy + 4, 11, 10, C.B0);
      ell(cx, cy - 9, 13, 9.5, C.B0);
    }, C.K, 1);

    // Individual 4-petal hydrangea florets layered back-to-front!
    for (let i = 0; i < FLORETS.length; i++) {
      const [ox, oy, pal, r, rot] = FLORETS[i];
      const bob = Math.sin(t + i * 0.4) * 0.4;
      floret(cx + ox, cy + oy + bob, pal, r, rot);
    }

    // Perched glossy raindrop on left lower leaf
    const lx = Math.round(cx - 13);
    const ly = 45;
    part(() => {
      ell(lx, ly, 2.4, 2.2, C.D1);
      px(lx - 1, ly - 1, C.W);
      px(lx + 1, ly + 1, C.D0);
    }, C.G0, 1);

    // Animated falling raindrop gliding down off right leaf tip
    const dr = f % 24;
    if (dr < 14) {
      const dy = 48 + Math.floor(dr * 0.9);
      const dx = Math.round(cx + 16);
      if (dy < 62) {
        part(() => {
          px(dx, dy - 1, C.D1);
          ell(dx, dy + 1, 1.4, 1.6, C.D2);
          px(dx, dy + 1, C.W);
        }, C.B0, 1);
      }
    }

    // Sparkling wet droplet glints across florets
    const g1 = f % 24;
    if (g1 < 8) star(Math.round(cx - 6), cy - 10, [0, 1, 2, 2, 1, 0, 0, 0][g1]);
    const g2 = (f + 12) % 24;
    if (g2 < 8) star(Math.round(cx + 8), cy - 2, [0, 1, 2, 1, 0, 0, 0, 0][g2]);

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_blue_hydrangea_16bit;
},
function(){
const nat_lavender_sprig_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#23152e"),
    W: rgb("#ffffff"),
    G0: rgb("#1f422e"), G1: rgb("#366b43"), G2: rgb("#5c995c"), G3: rgb("#93c981"),
    V0: rgb("#361a5c"), V1: rgb("#5c2e96"), V2: rgb("#8a4fd1"), V3: rgb("#b880f7"), V4: rgb("#e0c2ff"), V5: rgb("#f6ebff"),
    R0: rgb("#8c4f3a"), R1: rgb("#cf8763"), R2: rgb("#f2c299"), R3: rgb("#ffe8cc"),
    Y0: rgb("#ffe88a")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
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
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function sprig(bx, by, tx, ty, sway, leafDir, scale) {
    const sx = tx + sway;
    // Slender sage stem
    part(() => {
      const steps = 20;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = bx + (sx - bx) * u * u + (sx - bx) * u * 0.1;
        const y = by + (ty - by) * u;
        seg(x, y, x, y, C.G1, 2);
        px(x - 1, y, C.G3);
      }
      // Slender lanceolate sage leaf pair near stem lower half
      if (leafDir !== 0) {
        const lx = bx + (sx - bx) * 0.3;
        const ly = by + (ty - by) * 0.35;
        poly([
          [lx, ly],
          [lx + leafDir * 7, ly - 5],
          [lx + leafDir * 11, ly - 10],
          [lx + leafDir * 4, ly - 3]
        ], C.G2);
        seg(lx, ly, lx + leafDir * 9, ly - 8, C.G3, 1);
      }
    }, C.K, 1);

    // Stacked violet flower whorls along upper half of sprig!
    const headCount = 6;
    part(() => {
      for (let k = headCount - 1; k >= 0; k--) {
        const u = 0.56 + (k / (headCount - 1)) * 0.44;
        const hx = bx + (sx - bx) * (u * u * 0.9 + u * 0.1);
        const hy = by + (ty - by) * u;
        const spread = (1 - (k / headCount) * 0.52) * 4.4 * scale;
        const buds = k === headCount - 1 ? 1 : 3;
        if (buds === 1) {
          ell(hx, hy - 1.5, 2.3 * scale, 3.0 * scale, C.V2);
          px(hx - 1, hy - 2.5, C.V5);
          px(hx, hy - 1, C.V3);
        } else {
          // Left bud
          ell(hx - spread * 0.72, hy + 0.5, 2.4 * scale, 2.6 * scale, C.V2);
          px(hx - spread * 0.72 - 1, hy - 0.5, C.V4);
          // Right bud
          ell(hx + spread * 0.72, hy + 0.8, 2.4 * scale, 2.6 * scale, C.V1);
          px(hx + spread * 0.72, hy - 0.5, C.V3);
          // Center overlapping bud
          ell(hx, hy - 0.8, 2.6 * scale, 2.8 * scale, k >= 3 ? C.V3 : C.V2);
          px(hx - 1, hy - 2, C.V5);
          px(hx + 1, hy + 1, C.V0);
        }
        // Tiny green calyx base under each whorl
        px(hx - 1, hy + 2, C.G2);
        px(hx + 1, hy + 2, C.G0);
      }
    }, C.K, 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const swL = Math.sin(t) * 2.2;
    const swC = Math.sin(t + 0.7) * 1.8;
    const swR = Math.sin(t + 1.4) * 2.4;

    // Three bundled lavender sprigs fanning gracefully upward!
    sprig(37, 59, 17, 15, swL, -1, 1.0);
    sprig(31, 59, 51, 16, swR, 1, 1.0);
    sprig(34, 60, 34, 8, swC, -1, 1.12);

    // Extra delicate bottom sage leaves peeking behind tie
    part(() => {
      poly([[33, 49], [20, 46], [16, 42], [25, 43]], C.G2);
      seg(32, 48, 19, 43, C.G3, 1);
      poly([[35, 49], [48, 46], [52, 42], [43, 43]], C.G1);
      seg(36, 48, 49, 43, C.G2, 1);
    }, C.K, 1);

    // Charming warm twine ribbon bow cinching the three stems together
    part(() => {
      // Ribbon tail streamers
      poly([[33, 49], [26, 56], [28, 58], [34, 51]], C.R1);
      poly([[35, 49], [42, 56], [40, 58], [34, 51]], C.R0);
      // Left & right ribbon loops
      ell(29, 47, 4.4, 2.8, C.R2);
      ell(28, 47, 1.8, 1.2, C.R0);
      ell(39, 47, 4.4, 2.8, C.R1);
      ell(40, 47, 1.8, 1.2, C.R0);
      // Wrapped center knot
      ell(34, 48, 3.8, 2.8, C.R2);
      px(33, 47, C.R3);
      px(35, 49, C.R0);
    }, C.K, 1);

    // Drifting glowing lilac-gold aroma sparkles around blossoms
    for (let i = 0; i < 4; i++) {
      const ph = ((f + i * 12) % 48) / 48;
      const gx = Math.round(14 + ((i * 13) % 38) + Math.sin(ph * Math.PI * 2 + i) * 3);
      const gy = Math.round(42 - ph * 34);
      if (gx > 4 && gx < 63 && gy > 4 && gy < 63) {
        if (ph > 0.12 && ph < 0.88) {
          px(gx, gy, i % 2 === 0 ? C.V5 : C.Y0);
          if (ph > 0.35 && ph < 0.65) {
            px(gx - 1, gy, C.V4); px(gx + 1, gy, C.V4);
            px(gx, gy - 1, C.V4); px(gx, gy + 1, C.V4);
          }
        }
      }
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_lavender_sprig_16bit;
},
function(){
const nat_lotus_flower_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#211629"),
    W: rgb("#ffffff"),
    P0: rgb("#7d1f48"), P1: rgb("#bd366c"), P2: rgb("#eb6796"), P3: rgb("#ffa1c0"), P4: rgb("#ffd1e0"), P5: rgb("#fff0f5"),
    G0: rgb("#143b2f"), G1: rgb("#1f613f"), G2: rgb("#38914f"), G3: rgb("#6bc464"), G4: rgb("#adeb86"),
    Y0: rgb("#ad6d14"), Y1: rgb("#e6a825"), Y2: rgb("#ffd84d"), Y3: rgb("#fff5ad"),
    U0: rgb("#216e8a"), U1: rgb("#4db0cc"), U2: rgb("#9ee8f7"), U3: rgb("#ebfcff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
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
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function petal(ox, oy, ang, len, wid, cBase, cMid, cTip, edge) {
    part(() => {
      const dx = Math.cos(ang), dy = Math.sin(ang);
      const nx = -dy, ny = dx;
      const mx = ox + dx * len * 0.45, my = oy + dy * len * 0.45;
      const tx = ox + dx * len, ty = oy + dy * len;
      poly([
        [ox, oy],
        [mx + nx * wid, my + ny * wid],
        [tx, ty],
        [mx - nx * wid, my - ny * wid]
      ], cMid);
      // Soft darker base pool
      ell(ox + dx * len * 0.25, oy + dy * len * 0.25, wid * 0.72, wid * 0.65, cBase);
      // Crisp light upper tip highlight
      poly([
        [ox + dx * len * 0.55, oy + dy * len * 0.55],
        [mx - nx * wid * 0.7, my - ny * wid * 0.7],
        [tx, ty],
        [mx + nx * wid * 0.4, my + ny * wid * 0.4]
      ], cTip);
      seg(tx, ty, ox + dx * len * 0.65, oy + dy * len * 0.65, C.W, 1);
    }, edge || C.K, 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const bob = Math.sin(t) * 1.1;
    const sway = Math.sin(t) * 0.05;

    // Animated glistening concentric water ripple arcs below pad
    const rph = (f % 24) / 24;
    const rph2 = ((f + 12) % 24) / 24;
    part(() => {
      for (const ph of [rph, rph2]) {
        const rx = 22.5 + ph * 4.5;
        const ry = 9.5 + ph * 2.2;
        const col = ph < 0.45 ? C.U3 : ph < 0.78 ? C.U2 : C.U1;
        for (let a = 0; a < Math.PI * 2; a += 0.22) {
          // Skip gaps gently for sparkling pixel ripple look
          if (Math.sin(a * 3 + f * 0.2) < 0.05) continue;
          const x = 34 + Math.cos(a) * rx;
          const y = 46 + Math.sin(a) * ry;
          if (x > 6 && x < 61 && y > 32 && y < 60) px(x, y, col);
        }
      }
    }, 0);

    // Broad emerald round lotus pad with classic V-notch cutout & veins
    part(() => {
      const py = 46 + Math.round(bob * 0.4);
      // Thick underside pad lip depth
      ell(34, py + 2.5, 22.5, 9.8, C.G0);
      // Top surface emerald pad
      ell(34, py, 22.5, 9.4, C.G2);
      // Cut out iconic front-right triangular notch
      for (let y = py; y <= py + 12; y++) {
        for (let x = 34; x <= 58; x++) {
          const dx = x - 34, dy = y - py;
          if (dx > 0 && dy / dx > 0.36 && dy / dx < 0.92) temp[y * S + x] = 0;
        }
      }
      // Radial pale-lime leaf veins
      for (const a of [-2.7, -2.0, -0.9, -0.25, 2.7, 2.1, 1.4]) {
        const vx = 34 + Math.cos(a) * 18.5;
        const vy = py + Math.sin(a) * 7.6;
        if (temp[Math.round(vy) * S + Math.round(vx)]) seg(34, py, vx, vy, C.G3, 1);
      }
      // Top-left sunlit crescent rim highlight
      for (let x = 14; x <= 38; x++) {
        const u = (x - 34) / 22;
        const ry = Math.round(py - Math.sqrt(Math.max(0, 1 - u * u)) * 8.8);
        px(x, ry, C.G4);
      }
    }, C.K, 1);

    const fy = 36 + bob;
    // Back outer broad rose lotus petals
    petal(34, fy + 2, -2.65 + sway, 22, 7.6, C.P0, C.P1, C.P3, C.K);
    petal(34, fy + 2, -0.49 + sway, 22, 7.6, C.P0, C.P1, C.P3, C.K);
    petal(34, fy + 1, -2.18 + sway, 21, 7.4, C.P1, C.P2, C.P4, C.K);
    petal(34, fy + 1, -0.96 + sway, 21, 7.4, C.P1, C.P2, C.P4, C.K);
    petal(34, fy, -1.57 + sway * 0.7, 22, 7.5, C.P1, C.P2, C.P4, C.K);

    // Side sweeping horizontal lower petals
    petal(34, fy + 4, 2.98 + sway * 0.6, 20, 6.4, C.P0, C.P1, C.P3, C.K);
    petal(34, fy + 4, 0.16 + sway * 0.6, 20, 6.4, C.P0, C.P1, C.P3, C.K);

    // Golden-yellow lotus seed pod heart glowing warmly inside bloom
    part(() => {
      ell(34, fy - 2, 6.2, 4.4, C.Y1);
      ell(34, fy - 3, 4.8, 3.0, C.Y2);
      px(32, fy - 4, C.Y3); px(35, fy - 4, C.Y3); px(34, fy - 2, C.Y0);
      px(31, fy - 2, C.Y0); px(37, fy - 2, C.Y0);
    }, C.P0, 1);

    // Soft blush-white inner foreground cupped petals framing seed pod
    petal(34, fy + 5, -2.42 + sway * 0.8, 16, 6.0, C.P2, C.P3, C.P5, C.P0);
    petal(34, fy + 5, -0.72 + sway * 0.8, 16, 6.0, C.P2, C.P3, C.P5, C.P0);
    petal(34, fy + 6, -1.92 + sway * 0.5, 14, 5.4, C.P2, C.P4, C.P5, C.P0);
    petal(34, fy + 6, -1.22 + sway * 0.5, 14, 5.4, C.P2, C.P4, C.P5, C.P0);

    // Foreground central curved lotus cradle petal
    part(() => {
      ell(34, fy + 3, 8.8, 5.2, C.P3);
      ell(34, fy + 2, 6.8, 3.2, C.P4);
      seg(29, fy + 1, 34, fy, C.W, 1);
      seg(34, fy, 39, fy + 1, C.P5, 1);
      for (let x = 28; x <= 40; x++) px(x, Math.round(fy + 7), C.P1);
    }, C.K, 1);

    // Delicate sparkles twinkling over bloom & water
    const g1 = f % 24;
    if (g1 < 8) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0][g1];
      if (r > 0) {
        px(34, 15, C.W);
        for (let k = 1; k <= r; k++) {
          px(34 - k, 15, C.P4); px(34 + k, 15, C.P4); px(34, 15 - k, C.P4); px(34, 15 + k, C.P4);
        }
      }
    }
    const g2 = (f + 12) % 24;
    if (g2 < 6) {
      px(17, 50, C.W); px(16, 50, C.U2); px(18, 50, C.U2);
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_lotus_flower_16bit;
},
function(){
const nat_potted_cactus_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#24151e"),
    W: rgb("#ffffff"),
    G0: rgb("#123b26"), G1: rgb("#1f6338"), G2: rgb("#389648"), G3: rgb("#6bc95e"), G4: rgb("#b4ed8a"),
    P0: rgb("#591c18"), P1: rgb("#943222"), P2: rgb("#cc5232"), P3: rgb("#ed824e"), P4: rgb("#ffbd80"),
    S0: rgb("#241614"), S1: rgb("#402821"), S2: rgb("#634034"),
    R0: rgb("#6e142e"), R1: rgb("#bd2848"), R2: rgb("#f04d66"), R3: rgb("#ff949e"), R4: rgb("#ffd9db"),
    Y0: rgb("#d68e1c"), Y1: rgb("#ffe059"),
    N0: rgb("#e6e0c3"), N1: rgb("#fffbe6")
  };
  const GREEN = [C.G0, C.G1, C.G2, C.G3, C.G4];

  function tone(ramp, v) {
    const i = Math.floor(v * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.6 * v + 0.66 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l));
        }
      }
    }
  }
  function poly(p, r) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, r);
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
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const wiggle = Math.sin(t * 2) * 1.4;
    const bounce = Math.sin(t * 4) * 0.6;

    // Terracotta clay pot base body (cylindrical warm ceramic shading!)
    part(() => {
      poly([[19, 43], [49, 43], [44, 59], [24, 59]], C.P2);
      // Curved left highlight & right deep shade columns
      for (let y = 43; y <= 59; y++) {
        const u = (y - 43) / 16;
        const xL = Math.round(19 + u * 5);
        const xR = Math.round(49 - u * 5);
        for (let x = xL; x <= xR; x++) {
          const v = (x - xL) / Math.max(1, xR - xL);
          let col = v < 0.14 ? C.P4 : v < 0.36 ? C.P3 : v < 0.66 ? C.P2 : v < 0.85 ? C.P1 : C.P0;
          if (y === 44 || y === 45) col = v < 0.25 ? C.P1 : C.P0; // rim cast shadow!
          px(x, y, col);
        }
      }
      // Curved bottom lip highlight arc
      for (let x = 25; x <= 43; x++) px(x, 59, C.P0);
      // Cute horizontal decorative carved groove line
      for (let x = 22; x <= 46; x++) {
        px(x, 52, C.P1);
        px(x, 53, C.P3);
      }
    }, C.K, 1);

    // Wide flared terracotta pot rim + cozy dark soil top ellipse
    part(() => {
      ell(34, 42, 18.2, 4.4, C.P2);
      for (let y = 39; y <= 45; y++) {
        for (let x = 16; x <= 52; x++) {
          if (!temp[y * S + x]) continue;
          const v = (x - 16) / 36;
          if (y <= 40) px(x, y, v < 0.6 ? C.P4 : C.P3);
          else if (y >= 44) px(x, y, C.P0);
          else px(x, y, v < 0.16 ? C.P4 : v < 0.38 ? C.P3 : v < 0.72 ? C.P2 : C.P1);
        }
      }
      // Rich dark soil bed inside rim
      ell(34, 39, 15.0, 3.2, C.S1);
      px(23, 39, C.S2); px(42, 40, C.S0); px(28, 40, C.S2); px(39, 38, C.S2);
    }, C.K, 1);

    // Plump adorable round ribbed barrel cactus sitting snugly in soil
    part(() => {
      ell(34, 30, 15.0, 13.0, GREEN);
      // Cut base cleanly along soil curve
      for (let y = 38; y <= 45; y++) {
        for (let x = 18; x <= 50; x++) {
          const u = (x - 34) / 15.5;
          if (y > 39.2 + Math.sqrt(Math.max(0, 1 - u * u)) * 2.5) temp[y * S + x] = 0;
        }
      }
      // Vertical sculpted curved cactus ribs with bright ridge highlights
      for (const ribX of [-10, -5, 0, 5, 10]) {
        for (let y = 18; y <= 40; y++) {
          const v = (y - 30) / 13.0;
          if (Math.abs(v) >= 0.99) continue;
          const wAtY = Math.sqrt(1 - v * v);
          const rx = Math.round(34 + ribX * wAtY);
          // Dark valley crease
          if (temp[y * S + rx + 2]) px(rx + 2, y, ribX < 0 ? C.G1 : C.G0);
          // Sunlit rib ridge highlight
          if (temp[y * S + rx - 1] && ribX <= 5) px(rx - 1, y, ribX < 0 ? C.G4 : C.G3);
        }
      }
      // Cute tiny cream spine tufts dotted evenly along cactus ribs!
      const spineRows = [22, 27, 32, 37];
      for (const sy of spineRows) {
        const v = (sy - 30) / 13.0;
        const wAtY = Math.sqrt(Math.max(0.1, 1 - v * v));
        for (const ribX of [-10, -5, 0, 5, 10]) {
          const sx = Math.round(34 + ribX * wAtY);
          px(sx, sy, C.N0);
          px(sx - 1, sy - 1, C.N1);
          px(sx + 1, sy - 1, C.N1);
          px(sx, sy + 1, C.G0);
        }
      }
      // Top dimple shadow under flower crown
      ell(34, 18.5, 4.5, 2.0, C.G0);
      // Side silhouette needles poking outward
      for (const sy of [23, 29, 34]) {
        px(19, sy, C.N1); px(18, sy - 1, C.N0);
        px(49, sy, C.N1); px(50, sy - 1, C.N0);
      }
    }, C.K, 1);

    // Adorable bright red-pink flower crowning the cactus (springy wiggle!)
    const fx = 34 + wiggle;
    const fy = 15 + bounce;
    part(() => {
      // Back upper petals
      ell(fx - 5, fy - 2, 4.2, 3.6, C.R1);
      ell(fx + 5, fy - 2, 4.2, 3.6, C.R1);
      ell(fx, fy - 4, 4.0, 4.2, C.R2);
      // Front plump red petals
      ell(fx - 5.5, fy + 1.5, 4.2, 3.0, C.R2);
      ell(fx + 5.5, fy + 1.5, 4.2, 3.0, C.R2);
      ell(fx - 2.5, fy + 3, 3.8, 2.8, C.R3);
      ell(fx + 2.5, fy + 3, 3.8, 2.8, C.R2);
      // Crisp bright top highlights
      px(fx - 6, fy - 3, C.R4);
      px(fx - 1, fy - 6, C.W);
      px(fx - 6, fy + 1, C.R4);
      px(fx + 4, fy - 3, C.R3);
      // Warm golden stamen center
      ell(fx, fy, 2.8, 2.2, C.Y0);
      ell(fx, fy - 0.5, 2.0, 1.4, C.Y1);
      px(fx - 1, fy - 1, C.W);
    }, C.K, 1);

    // Cute sparkle glint near bobbing head flower
    const gl = f % 24;
    if (gl < 8) {
      const r = [0, 1, 2, 2, 1, 0, 0, 0][gl];
      if (r > 0) {
        const sx = Math.round(fx + 11), sy = 10;
        px(sx, sy, C.W);
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, C.Y1); px(sx + k, sy, C.Y1); px(sx, sy - k, C.Y1); px(sx, sy + k, C.Y1);
        }
      }
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_potted_cactus_16bit;
},
function(){
const nat_mossy_rock_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#1d1a26"),
    W: rgb("#fffbf0"),
    R0: rgb("#2b2e42"), R1: rgb("#444a63"), R2: rgb("#636b87"), R3: rgb("#8a94b0"), R4: rgb("#bcc6db"), R5: rgb("#e6ecf7"),
    M0: rgb("#163d28"), M1: rgb("#246636"), M2: rgb("#409c44"), M3: rgb("#78cc54"), M4: rgb("#b8ed79"), M5: rgb("#ebffa8"),
    C0: rgb("#6e1429"), C1: rgb("#bd283b"), C2: rgb("#f05151"), C3: rgb("#ff998a"),
    S0: rgb("#9e7d63"), S1: rgb("#d9be9c"), S2: rgb("#fff2db"),
    Y0: rgb("#fff099")
  };
  const ROCK = [C.R0, C.R1, C.R2, C.R3, C.R4];

  function tone(ramp, v) {
    const i = Math.floor(v * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.2 + 0.8 * Math.max(0, -0.48 * u - 0.58 * v + 0.65 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l));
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
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function mushroom(cx, cy, s) {
    part(() => {
      // Cream curved stem
      seg(cx, cy, cx, cy + 5 * s, C.S1, 3 * s);
      px(cx - 1, cy + 2 * s, C.S2);
      px(cx + 1, cy + 3 * s, C.S0);
      // Plump crimson spotted cap
      ell(cx, cy - 1 * s, 5.2 * s, 3.8 * s, C.C2);
      for (let y = Math.floor(cy + 1 * s); y <= Math.ceil(cy + 3 * s); y++) {
        for (let x = Math.floor(cx - 6 * s); x <= Math.ceil(cx + 6 * s); x++) {
          if (temp[y * S + x] === C.C2) px(x, y, C.C1);
        }
      }
      // White polka spots + crisp highlight
      ell(cx - 2 * s, cy - 2 * s, 1.3 * s, 1.0 * s, C.W);
      ell(cx + 2.2 * s, cy - 1 * s, 1.0 * s, 0.9 * s, C.S2);
      px(cx, cy - 4 * s, C.C3);
    }, C.K, 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const sunX = 34 + Math.sin(t) * 8;
    const sunY = 30 + Math.cos(t * 2) * 2;

    // Grounded soft turf shadow rim under boulder
    part(() => {
      ell(34, 54, 24.5, 5.5, C.M1);
      ell(31, 53, 18.0, 3.2, C.M2);
    }, C.K, 1);

    // Sculpted cool-slate rounded forest boulder
    part(() => {
      ell(34, 38, 22.5, 17.0, ROCK);
      ell(25, 42, 13.5, 11.8, ROCK);
      ell(44, 41, 13.0, 12.2, ROCK);
      // Flatten base softly
      for (let y = 55; y <= 60; y++) {
        for (let x = 10; x <= 58; x++) temp[y * S + x] = 0;
      }
      // Rock crevice lines & bevelled facet texture
      seg(19, 43, 28, 46, C.R0, 1);
      seg(20, 42, 27, 45, C.R3, 1);
      seg(39, 40, 46, 48, C.R0, 1);
      seg(40, 39, 47, 47, C.R2, 1);
      seg(32, 48, 36, 52, C.R0, 1);
      // Subtle pebbled speckles on boulder face
      px(17, 48, C.R1); px(22, 51, C.R1); px(31, 44, C.R3); px(49, 45, C.R0);
      // Dappled moving golden sunlight spot across gray rock surface
      for (let y = 26; y <= 50; y++) {
        for (let x = 14; x <= 54; x++) {
          const i = y * S + x;
          if (!temp[i]) continue;
          const dist = Math.hypot((x - sunX) * 0.85, (y - (sunY + 12)) * 1.4);
          if (dist < 6.5 && temp[i] === C.R2) temp[i] = C.R4;
          else if (dist < 6.5 && temp[i] === C.R3) temp[i] = C.R5;
        }
      }
    }, C.K, 1);

    // Plush thick overhanging emerald moss blanket draping top of boulder!
    part(() => {
      ell(34, 27, 19.5, 9.2, C.M2);
      ell(22, 31, 9.5, 6.2, C.M2);
      ell(45, 31, 9.5, 6.2, C.M1);
      // Soft rounded scalloped hanging moss lobes
      const lobes = [
        [15, 34, 4.2, 4.6, C.M2],
        [22, 36, 4.8, 5.2, C.M2],
        [30, 35, 5.2, 4.8, C.M2],
        [39, 36, 5.0, 5.4, C.M1],
        [47, 34, 4.4, 4.8, C.M1],
        [52, 33, 3.2, 3.8, C.M0]
      ];
      for (const [lx, ly, rx, ry, col] of lobes) ell(lx, ly, rx, ry, col);
      // Plump fuzzy grass tufts & lit top moss clusters
      ell(27, 23, 10.5, 5.2, C.M3);
      ell(39, 24, 9.5, 4.6, C.M2);
      ell(24, 21, 5.8, 2.8, C.M4);
      ell(35, 21, 5.2, 2.5, C.M4);
      // Crisp dark scalloped shadow right underneath moss overhang on rock
      for (const [lx, ly] of [[18, 37], [25, 40], [33, 39], [42, 40], [49, 37]]) {
        px(lx, ly, C.M0); px(lx + 1, ly, C.M0);
      }
      // Subtle tiny grass blades poking out of top moss cushion
      seg(29, 19, 28, 16, C.M4, 1);
      seg(31, 19, 33, 15, C.M3, 1);
      seg(43, 21, 44, 18, C.M3, 1);

      // Moving dappled golden sunbeam sliding across fluffy moss top!
      for (let y = 16; y <= 36; y++) {
        for (let x = 12; x <= 55; x++) {
          const i = y * S + x;
          if (!temp[i]) continue;
          const dist = Math.hypot((x - sunX) * 0.78, (y - sunY) * 1.45);
          if (dist < 5.5) temp[i] = C.M5;
          else if (dist < 8.8 && (temp[i] === C.M2 || temp[i] === C.M3)) temp[i] = C.M4;
        }
      }
    }, C.K, 1);

    // Pair of adorable tiny forest red toadstool mushrooms!
    mushroom(44, 21, 0.95);
    mushroom(18, 49, 0.85);

    // Cute tiny clover sprout near base right
    part(() => {
      ell(51, 51, 2.2, 1.8, C.M3);
      ell(54, 52, 2.0, 1.6, C.M2);
      px(52, 50, C.M4);
    }, C.K, 1);

    // Gentle twinkling forest sunlight motes drifting above moss
    for (let i = 0; i < 3; i++) {
      const ph = ((f + i * 16) % 48) / 48;
      const mx = Math.round(18 + i * 14 + Math.sin(ph * Math.PI * 2 + i) * 3);
      const my = Math.round(22 - ph * 11);
      if (my > 4 && ph > 0.12 && ph < 0.88) {
        px(mx, my, i === 1 ? C.W : C.Y0);
      }
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_mossy_rock_16bit;
},
function(){
const nat_starfish_coral_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#291624"),
    W: rgb("#ffffff"),
    O0: rgb("#7d1f1b"), O1: rgb("#bd3a1e"), O2: rgb("#f06c24"), O3: rgb("#ffa142"), O4: rgb("#ffd97d"),
    B0: rgb("#ffeec2"), B1: rgb("#fffbe6"),
    P0: rgb("#7d2e4e"), P1: rgb("#b85478"), P2: rgb("#e685a3"), P3: rgb("#ffbdcf"), P4: rgb("#ffebf0"),
    I0: rgb("#4f1c2e"), I1: rgb("#8c3852"),
    S0: rgb("#8c5e34"), S1: rgb("#c48f54"), S2: rgb("#e8c37c"), S3: rgb("#faeaaf"),
    U0: rgb("#429ec4"), U1: rgb("#9ee8ff"), U2: rgb("#ebfcff")
  };
  const SAND = [C.S0, C.S1, C.S2, C.S3];
  const SHELL = [C.P0, C.P1, C.P2, C.P3, C.P4];

  function tone(ramp, v) {
    const i = Math.floor(v * ramp.length);
    return ramp[i < 0 ? 0 : i >= ramp.length ? ramp.length - 1 : i];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, r) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const dd = u * u + v * v;
        if (dd > 1) continue;
        if (typeof r === "number") px(x, y, r);
        else {
          const l = 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.6 * v + 0.65 * Math.sqrt(1 - dd));
          px(x, y, tone(r, l));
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
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function starGlint(x, y, r, c) {
    if (r < 1) return;
    px(x, y, C.W);
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : C.W;
      px(x - k, y, col); px(x + k, y, col); px(x, y - k, col); px(x, y + k, col);
    }
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const shX = 10 + (f / 48) * 52;

    // Warm small sandy beach oval cradling the starfish & seashell
    part(() => {
      ell(34, 43, 27.5, 13.5, SAND);
      ell(31, 41, 21.0, 9.2, C.S3);
      // Soft wet-tide edge shadow on right & bottom
      for (let x = 10; x <= 58; x++) {
        const u = (x - 34) / 27;
        if (Math.abs(u) >= 0.99) continue;
        const yb = Math.round(43 + Math.sqrt(1 - u * u) * 12.2);
        px(x, yb, C.S0);
        if (x > 34) px(x, yb - 1, C.S1);
      }
      // Subtle twinkling sand grains & faint tide foam arc
      px(14, 49, C.S0); px(22, 52, C.S1); px(49, 51, C.S0); px(54, 46, C.S0);
      px(19, 36, C.W); px(47, 34, C.W);
      // Delicate shimmering tide-edge cyan curve underneath right side
      for (let a = 0.25; a <= 1.25; a += 0.14) {
        if (Math.sin(a * 6 - t * 2) > 0.1) {
          px(34 + Math.cos(a) * 26.5, 44 + Math.sin(a) * 13.2, C.U1);
        }
      }
    }, C.K, 1);

    // Subtle soft cast shadows directly underneath starfish & conch shell
    part(() => {
      ell(26, 40, 14.5, 11.2, C.S0);
      ell(47, 41, 11.0, 8.2, C.S0);
    }, 0);

    // Plump bright orange five-pointed starfish resting tilted left!
    const cx = 25, cy = 36;
    const armAngles = [-1.72, -0.46, 0.80, 2.06, 3.32];
    part(() => {
      // Thick underside orange bevel thickness
      for (const a of armAngles) {
        for (let i = 0; i <= 14; i++) {
          const u = i / 14;
          const r = 17.5 * u;
          const w = 6.2 * (1 - u * 0.72) + 1.0;
          ell(cx + Math.cos(a) * r, cy + 2 + Math.sin(a) * r * 0.88, w, w * 0.9, C.O0);
        }
      }
      // Sculpted rounded starfish body & 5 plump tapered arms
      for (const a of armAngles) {
        const dx = Math.cos(a), dy = Math.sin(a) * 0.88;
        for (let i = 0; i <= 15; i++) {
          const u = i / 15;
          const r = 17.2 * u;
          const w = 5.9 * (1 - u * 0.72) + 0.9;
          const col = dy < 0 ? (u < 0.6 ? C.O2 : C.O1) : (u < 0.5 ? C.O2 : C.O1);
          ell(cx + dx * r, cy + dy * r, w, w * 0.88, col);
        }
        // Bright raised ridge line running down center of each arm
        seg(cx, cy, cx + dx * 14.5, cy + dy * 14.5, C.O3, 2);
        seg(cx + dx * 2, cy + dy * 2 - 1, cx + dx * 11, cy + dy * 11 - 1, C.O4, 1);
        // Cute pale-cream tubercle bumps along each arm!
        for (const bu of [0.34, 0.58, 0.8]) {
          const bx = cx + dx * 15 * bu;
          const by = cy + dy * 15 * bu;
          px(bx, by, C.B1);
          px(bx + 1, by + 1, C.O0);
        }
      }
      // Central raised starfish disk crown + tiny cream rosette dots
      ell(cx, cy, 6.2, 5.4, C.O2);
      ell(cx - 1, cy - 1, 4.2, 3.4, C.O3);
      for (const a of armAngles) px(cx + Math.cos(a) * 2.5, cy + Math.sin(a) * 2.2, C.B0);
      px(cx, cy - 1, C.B1);

      // Passing sunlight shimmer sheen across starfish
      for (let y = 18; y <= 52; y++) {
        for (let x = 8; x <= 42; x++) {
          const i = y * S + x;
          if (!temp[i]) continue;
          const d = Math.abs((x - shX) + (y - 35) * 0.4);
          if (d < 2.2 && (temp[i] === C.O2 || temp[i] === C.O3)) temp[i] = C.O4;
          else if (d < 1.1 && temp[i] === C.O4) temp[i] = C.W;
        }
      }
    }, C.K, 1);

    // Cute pale-pink spiral conch / turban seashell nestled on right!
    part(() => {
      // Spiral tapered spire whorls pointing up-right
      ell(53, 26, 3.2, 3.0, SHELL);
      ell(51, 29, 4.8, 4.2, SHELL);
      ell(49, 33, 6.6, 5.8, SHELL);
      // Main plump rounded outer body whorl
      ell(46, 38, 9.2, 7.8, SHELL);
      // Inner curved deep-rose spiral lip opening facing front-left
      ell(41, 41, 4.2, 4.8, C.I1);
      ell(41.5, 41.5, 2.8, 3.2, C.I0);
      // Glossy rounded outer aperture rim flange
      seg(38, 37, 37, 44, C.P4, 2);
      seg(37, 44, 43, 46, C.P3, 2);
      // Distinct diagonal spiral suture seams & shell ridges
      seg(47, 29, 54, 28, C.P0, 1);
      seg(44, 33, 54, 31, C.P0, 1);
      seg(42, 37, 53, 35, C.P1, 1);
      // Pearly white diagonal highlight bands
      seg(45, 31, 49, 30, C.P4, 1);
      seg(44, 35, 50, 34, C.W, 1);
      px(52, 25, C.W);
      px(45, 39, C.P4);
      // Moving sunlight sheen across glossy pink shell
      for (let y = 22; y <= 48; y++) {
        for (let x = 35; x <= 58; x++) {
          const i = y * S + x;
          if (!temp[i]) continue;
          const d = Math.abs((x - shX) + (y - 35) * 0.4);
          if (d < 2.2 && (temp[i] === C.P2 || temp[i] === C.P3)) temp[i] = C.P4;
          else if (d < 1.0 && temp[i] === C.P4) temp[i] = C.W;
        }
      }
    }, C.K, 1);

    // Sparkling tide glints twinkling over wet starfish & shell!
    const g1 = f % 24;
    if (g1 < 8) starGlint(23, 26, [0, 1, 2, 2, 1, 0, 0, 0][g1], C.U2);
    const g2 = (f + 12) % 24;
    if (g2 < 8) starGlint(49, 32, [0, 1, 2, 1, 0, 0, 0, 0][g2], C.U1);
    const g3 = (f + 6) % 24;
    if (g3 < 6) starGlint(38, 49, [0, 1, 1, 0, 0, 0][g3], C.U2);

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return nat_starfish_coral_16bit;
},
function(){
const terr_forest_glade_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#1d1621"),
    W: rgb("#ffffff"),
    G0: rgb("#163d28"), G1: rgb("#266b38"), G2: rgb("#42a346"), G3: rgb("#7ad154"), G4: rgb("#c2f078"), G5: rgb("#edffa8"),
    E0: rgb("#381e18"), E1: rgb("#5c3422"), E2: rgb("#875132"), E3: rgb("#b87849"),
    B0: rgb("#3b2119"), B1: rgb("#633824"), B2: rgb("#8f5532"), B3: rgb("#bf7d4b"),
    T0: rgb("#a66e38"), T1: rgb("#d9a459"), T2: rgb("#f5d184"), T3: rgb("#fff0b5"),
    R0: rgb("#6e1429"), R1: rgb("#bd283b"), R2: rgb("#f05151"), R3: rgb("#ff998a"),
    S0: rgb("#a88c73"), S1: rgb("#e6cfa8"), S2: rgb("#fff7e6"),
    Y0: rgb("#f5be29"), Y1: rgb("#fff080")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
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
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function daisy(cx, cy, sw) {
    part(() => {
      seg(cx, cy + 4, cx + sw, cy, C.G1, 1);
      const fx = cx + sw, fy = cy;
      px(fx - 2, fy, C.W); px(fx + 2, fy, C.W);
      px(fx, fy - 2, C.W); px(fx, fy + 2, C.S2);
      px(fx - 1, fy - 1, C.W); px(fx + 1, fy - 1, C.S2);
      px(fx - 1, fy + 1, C.S2); px(fx + 1, fy + 1, C.S1);
      px(fx, fy, C.Y0);
    }, C.G0, 1);
  }

  function mushroom(cx, cy, s) {
    part(() => {
      seg(cx, cy + 1, cx, cy + 5 * s, C.S1, 3 * s);
      px(cx - 1, cy + 3 * s, C.S2);
      ell(cx, cy, 4.8 * s, 3.6 * s, C.R2);
      for (let y = Math.floor(cy + 1); y <= Math.ceil(cy + 3 * s); y++) {
        for (let x = Math.floor(cx - 5 * s); x <= Math.ceil(cx + 5 * s); x++) {
          if (temp[y * S + x] === C.R2) px(x, y, C.R1);
        }
      }
      ell(cx - 1.8 * s, cy - 1.0 * s, 1.1 * s, 0.9 * s, C.W);
      ell(cx + 2.0 * s, cy - 0.5 * s, 0.9 * s, 0.8 * s, C.S2);
      px(cx, cy - 2.5 * s, C.R3);
    }, C.K, 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const sunX = 34 + Math.sin(t) * 10;
    const sunY = 31 + Math.cos(t * 2) * 3;
    const sw = Math.round(Math.sin(t) * 0.8);

    // Raised RPG forest glade terrain mound (warm soil rim + lush grassy top!)
    part(() => {
      // Thick earthy soil underside rim
      ell(34, 44, 27.5, 13.8, C.E1);
      for (let y = 40; y <= 58; y++) {
        for (let x = 6; x <= 62; x++) {
          if (!temp[y * S + x]) continue;
          const v = (x - 6) / 56;
          if (y > 51) px(x, y, C.E0);
          else if ((x * 5 + y * 3) % 13 === 0) px(x, y, C.E2);
          else if (v > 0.72) px(x, y, C.E0);
        }
      }
      // Scalloped lush overhanging emerald turf blanket
      ell(34, 37, 27.5, 13.2, C.G2);
      for (const [lx, ly, r] of [[11, 41, 4.2], [19, 46, 5.2], [29, 48, 5.8], [40, 48, 5.6], [50, 45, 5.0], [57, 41, 4.0]]) {
        ell(lx, ly, r, r * 0.78, lx < 36 ? C.G2 : C.G1);
      }
      // Crisp bright meadow clearing pool in center + dappled grass texture
      ell(30, 35, 20.5, 9.2, C.G3);
      ell(25, 32, 11.5, 5.2, C.G4);
      // Darker green shadows beneath overhang & grass tufts
      for (let x = 10; x <= 58; x += 6) {
        const u = (x - 34) / 27;
        const gy = Math.round(37 + Math.sqrt(Math.max(0, 1 - u * u)) * 12.2);
        px(x, gy + 1, C.G0); px(x + 1, gy + 1, C.G0);
      }
      // Sprouting grass blades framing clearing
      for (const [gx, gy] of [[12, 34], [16, 39], [51, 35], [47, 42], [23, 27]]) {
        seg(gx, gy, gx - 1 + sw, gy - 3, C.G3, 1);
        seg(gx + 1, gy, gx + 2 + sw, gy - 3, C.G1, 1);
      }
      // Moving dappled sunlight spot warming the meadow grass!
      for (let y = 24; y <= 49; y++) {
        for (let x = 8; x <= 60; x++) {
          const i = y * S + x;
          if (!temp[i]) continue;
          const d = Math.hypot((x - sunX) * 0.72, (y - sunY) * 1.45);
          if (d < 6.5 && (temp[i] === C.G3 || temp[i] === C.G4)) temp[i] = C.G5;
          else if (d < 10.5 && temp[i] === C.G2) temp[i] = C.G3;
        }
      }
    }, C.K, 1);

    // Small background bush/shrub hedge peeking at back left
    part(() => {
      ell(16, 26, 7.2, 5.6, C.G1);
      ell(14, 24, 5.2, 4.0, C.G2);
      ell(12, 23, 3.0, 2.2, C.G3);
      px(13, 22, C.G4);
    }, C.K, 1);

    // Prominent chunky felled oak tree stump right in center of glade!
    part(() => {
      // Flaring mossy tree roots gripping meadow grass
      seg(25, 36, 19, 39, C.B1, 3);
      seg(43, 36, 49, 39, C.B0, 3);
      seg(32, 38, 30, 42, C.B2, 3);
      seg(39, 37, 42, 41, C.B1, 3);
      // Cylindrical rough bark trunk wall
      for (let y = 24; y <= 39; y++) {
        for (let x = 23; x <= 45; x++) {
          const u = (x - 34) / 11.2;
          if (Math.abs(u) > 1) continue;
          const v = (u + 1) / 2;
          let col = v < 0.2 ? C.B3 : v < 0.48 ? C.B2 : v < 0.76 ? C.B1 : C.B0;
          // Crisp vertical bark fissure ridges
          if (x === 28 || x === 34 || x === 40) col = C.B0;
          else if (x === 27 || x === 33) col = C.B3;
          px(x, y, col);
        }
      }
      // Small mossy green patch clinging to left stump root
      ell(23, 36, 3.2, 2.2, C.G3);
      px(22, 35, C.G4);
      // Cross-section oval stump top with golden concentric wood growth rings!
      ell(34, 24, 11.2, 5.8, C.B2);
      ell(34, 24, 9.8, 4.9, C.T1);
      ell(34, 24, 7.2, 3.6, C.T2);
      ell(34, 24, 4.8, 2.4, C.T1);
      ell(34, 24, 2.4, 1.2, C.T2);
      px(34, 24, C.T0);
      // Crisp sunlit lip on top-left rim + tiny wood crack
      seg(25, 22, 33, 19, C.T3, 1);
      seg(34, 24, 42, 25, C.T0, 1);
      // Dappled warm sunlight touch gliding across stump rings
      if (Math.abs(sunX - 34) < 7) {
        ell(Math.round(sunX), 23, 3.0, 1.6, C.T3);
      }
    }, C.K, 1);

    // Pair of adorable red-spotted mushrooms flanking the stump
    mushroom(46, 31, 1.0);
    mushroom(51, 37, 0.72);

    // Cute white daisy wildflowers swaying gently across the glade!
    daisy(19, 34, sw);
    daisy(25, 42, -sw);
    daisy(41, 41, sw);

    // Soft golden woodland sunlight motes twinkling upward
    for (let i = 0; i < 3; i++) {
      const ph = ((f + i * 16) % 48) / 48;
      const mx = Math.round(18 + i * 16 + Math.sin(ph * Math.PI * 2 + i) * 3);
      const my = Math.round(28 - ph * 16);
      if (my > 5 && ph > 0.12 && ph < 0.88) {
        px(mx, my, i === 1 ? C.W : C.Y1);
      }
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return terr_forest_glade_16bit;
},
function(){
const terr_stone_path_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#1d1824"),
    W: rgb("#ffffff"),
    G0: rgb("#163d28"), G1: rgb("#266b38"), G2: rgb("#42a346"), G3: rgb("#7ad154"), G4: rgb("#c2f078"),
    E0: rgb("#381f1a"), E1: rgb("#5c3624"), E2: rgb("#875436"),
    D0: rgb("#594233"), D1: rgb("#85684d"), D2: rgb("#ab8d6b"),
    S0: rgb("#3b4259"), S1: rgb("#5c6580"), S2: rgb("#828ca8"), S3: rgb("#adb7cf"), S4: rgb("#dce3f0"), S5: rgb("#f5f8fc"),
    P0: rgb("#ff9ec0"), P1: rgb("#ffd9e6"),
    Y0: rgb("#ffd43b"), Y1: rgb("#fff5ad")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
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
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function stone(cx, cy, rx, ry, shD) {
    part(() => {
      // Lower beveled stone side edge
      ell(cx, cy + 1.4, rx, ry, C.S0);
      // Main rounded flagstone top surface
      ell(cx, cy, rx, ry * 0.9, shD ? C.S4 : C.S2);
      // Soft top-left sunlit highlight face
      ell(cx - rx * 0.2, cy - ry * 0.2, rx * 0.72, ry * 0.58, shD ? C.S5 : C.S3);
      // Specular pixel lip
      px(cx - rx * 0.35, cy - ry * 0.35, shD ? C.W : C.S4);
    }, C.D0, 1);
  }

  function flower(cx, cy, col, sw) {
    part(() => {
      seg(cx, cy + 3, cx + sw, cy, C.G1, 1);
      const fx = cx + sw, fy = cy;
      px(fx - 1, fy, col); px(fx + 1, fy, col);
      px(fx, fy - 1, col); px(fx, fy + 1, col);
      px(fx, fy, col === C.Y0 ? C.W : C.Y0);
    }, C.G0, 1);
  }

  // Gently curving S-shaped cobblestone footpath layout across the mound
  const STONES = [
    [39, 17, 4.4, 2.5], [45, 20, 3.8, 2.3],
    [31, 21, 5.2, 2.9], [38, 25, 4.8, 2.8],
    [25, 26, 4.4, 2.5], [30, 31, 5.8, 3.2],
    [21, 33, 4.2, 2.5], [38, 34, 4.4, 2.6],
    [25, 38, 5.5, 3.1], [34, 40, 5.2, 3.0],
    [21, 45, 5.4, 3.1], [31, 47, 5.8, 3.2],
    [40, 46, 4.2, 2.5], [27, 52, 4.6, 2.4]
  ];

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const sw = Math.round(Math.sin(t) * 0.8);
    const sheenPos = (f / 48) * 60 - 6;

    // Raised RPG meadow terrain chunk (warm soil side + lush green turf top)
    part(() => {
      // Earth underside wall
      ell(34, 42, 27.5, 16.5, C.E1);
      for (let y = 38; y <= 59; y++) {
        for (let x = 6; x <= 62; x++) {
          if (!temp[y * S + x]) continue;
          if (y > 51) px(x, y, C.E0);
          else if ((x * 7 + y * 5) % 17 === 0) px(x, y, C.E2);
        }
      }
      // Rounded overhanging grassy meadow top
      ell(34, 34, 27.8, 18.8, C.G2);
      // Warm scalloped grass edge draping over soil cliff
      for (const [lx, ly, r] of [[10, 41, 4.5], [18, 48, 5.4], [29, 52, 5.8], [41, 51, 5.5], [51, 47, 4.8], [57, 40, 4.0]]) {
        ell(lx, ly, r, r * 0.72, lx < 36 ? C.G2 : C.G1);
      }
      // Rich sunlit meadow zones framing the path
      ell(17, 26, 10, 7, C.G3);
      ell(50, 34, 10, 8, C.G3);
      ell(15, 24, 5, 3, C.G4);
      // Winding earthy packed-dirt path bed beneath cobblestones!
      const pathPts = [[44, 18], [35, 23], [28, 30], [29, 39], [28, 48], [28, 53]];
      for (let i = 0; i < pathPts.length - 1; i++) {
        seg(pathPts[i][0], pathPts[i][1], pathPts[i + 1][0], pathPts[i + 1][1], C.D1, 16);
      }
      for (let i = 0; i < pathPts.length - 1; i++) {
        seg(pathPts[i][0], pathPts[i][1], pathPts[i + 1][0], pathPts[i + 1][1], C.D2, 11);
      }
    }, C.K, 1);

    // Individual rounded gray-blue cobblestones with sliding bright sunlight sheen!
    for (let i = 0; i < STONES.length; i++) {
      const [sx, sy, rx, ry] = STONES[i];
      const lit = Math.abs((sy - 12) - sheenPos) < 5.5;
      stone(sx, sy, rx, ry, lit);
    }

    // Lush flanking grass blade tufts along both sides of cobblestone trail
    for (const [gx, gy] of [[13, 31], [15, 42], [47, 28], [51, 39], [43, 39], [20, 21]]) {
      part(() => {
        seg(gx, gy, gx - 1 + sw, gy - 4, C.G3, 1);
        seg(gx + 1, gy, gx + 2 + sw, gy - 3, C.G4, 1);
      }, C.G0, 0);
    }

    // Cute meadow wildflowers gently swaying along both borders!
    flower(14, 28, C.P0, sw);
    flower(17, 36, C.Y0, -sw);
    flower(49, 27, C.W, sw);
    flower(46, 37, C.P1, -sw);
    flower(18, 46, C.Y0, sw);

    // Crisp sparkle star glints hopping gently across clean sunlit stones
    const g1 = f % 24;
    if (g1 < 8) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0][g1];
      if (r > 0) {
        const gx = 30, gy = 30;
        px(gx, gy, C.W);
        for (let k = 1; k <= r; k++) {
          px(gx - k, gy, C.S5); px(gx + k, gy, C.S5); px(gx, gy - k, C.S5); px(gx, gy + k, C.S5);
        }
      }
    }
    const g2 = (f + 12) % 24;
    if (g2 < 6) {
      px(25, 46, C.W); px(24, 46, C.S4); px(26, 46, C.S4);
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return terr_stone_path_16bit;
},
function(){
const terr_desert_dune_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#2b1819"),
    W: rgb("#fffbe6"),
    S0: rgb("#7d3d1e"), S1: rgb("#b86327"), S2: rgb("#de8f31"), S3: rgb("#f5bd45"), S4: rgb("#ffde73"), S5: rgb("#fff2ad"),
    G0: rgb("#143b28"), G1: rgb("#206338"), G2: rgb("#3b9649"), G3: rgb("#70cc5c"), G4: rgb("#b8ed85"),
    F0: rgb("#f04d66"), F1: rgb("#ffd447"),
    D0: rgb("#ffe899"), D1: rgb("#fff6d1")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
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
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;

    // Distant warm sand dune shoulder peeking behind right ridge
    part(() => {
      for (let x = 26; x <= 60; x++) {
        const u = (x - 43) / 18;
        const crest = 31 + u * u * 10;
        const bot = 50;
        for (let y = Math.round(crest); y <= bot; y++) {
          px(x, y, x < 43 ? C.S2 : C.S1);
        }
      }
    }, C.K, 1);

    // Classic cute green saguaro cactus standing proudly on the dune ridge!
    part(() => {
      // Main tall ribbed trunk
      seg(36, 15, 36, 33, C.G2, 6);
      ell(36, 15, 3.2, 3.2, C.G3);
      // Left raised cactus arm
      seg(34, 26, 29, 26, C.G2, 4);
      seg(29, 26, 29, 19, C.G2, 4);
      ell(29, 19, 2.2, 2.2, C.G3);
      // Right raised cactus arm
      seg(38, 24, 43, 24, C.G1, 4);
      seg(43, 24, 43, 18, C.G1, 4);
      ell(43, 18, 2.2, 2.2, C.G2);
      // Crisp sunlit left vertical ribs & right dark shade ribs
      seg(34, 15, 34, 32, C.G4, 1);
      seg(38, 16, 38, 32, C.G0, 1);
      seg(28, 19, 28, 25, C.G4, 1);
      seg(44, 19, 44, 24, C.G0, 1);
      // Tiny bright flower bud crowning cactus tip!
      px(35, 11, C.F0); px(36, 11, C.F1); px(37, 11, C.F0);
      px(36, 10, C.W);
      // Subtle cactus spine dots along silhouette
      px(32, 19, C.D1); px(40, 21, C.D0); px(26, 22, C.D1); px(46, 20, C.D0);
    }, C.K, 1);

    // Sweeping foreground golden desert dune mound with iconic S-ridge & wind ripples!
    part(() => {
      for (let x = 6; x <= 61; x++) {
        const u = (x - 34) / 28;
        if (Math.abs(u) > 1) continue;
        // Graceful curved sand crest peaking slightly near center-left x=29
        const crest = 29 + Math.sin((x - 10) * 0.11) * -3 + u * u * 16;
        // Curved rounded diorama base underneath
        const bot = 57 - u * u * 8;
        if (bot < crest) continue;

        // Sharp sculptural shadow ridge curving diagonally down the center-right face!
        const ridgeX = 28 + Math.sin((x) * 0.08) * 1;
        for (let y = Math.round(crest); y <= Math.round(bot); y++) {
          const depth = y - crest;
          const ridgeSplit = 29 + (depth * 0.45) - Math.sin(depth * 0.18) * 2.5;
          let col;
          if (x < ridgeSplit) {
            // Sunlit golden slope
            if (depth < 1.8) col = C.S5;
            else if (depth < 4.5) col = C.S4;
            else if (depth < 11) col = C.S3;
            else col = C.S2;
            // Delicate wind-ripple striations across sunlit sand!
            const rip = (y - Math.sin(x * 0.15) * 1.4);
            if (Math.abs(rip - Math.round(rip / 4) * 4) < 0.55 && depth > 5 && depth < 20) {
              col = (col === C.S3) ? C.S4 : C.S3;
            }
          } else {
            // Cool terracotta-amber leeward shadow slope
            if (depth < 2.2) col = C.S2;
            else if (depth < 13) col = C.S1;
            else col = C.S0;
            // Crisp shadow ripple texture
            const rip = (y + Math.sin(x * 0.14) * 1.2);
            if (Math.abs(rip - Math.round(rip / 5) * 5) < 0.5 && depth > 6 && depth < 20) {
              col = C.S0;
            }
          }
          // Bottom bevel depth rim
          if (y > bot - 2.2) col = C.S0;
          px(x, y, col);
        }
      }
      // Subtle cast shadow stretching right from cactus base along ridge
      seg(36, 31, 47, 35, C.S0, 2);
      // Warm sparkling sand grains along sunlit ridge crest
      const gl = (f % 24);
      if (gl < 12) px(18 + Math.floor(gl * 0.8), Math.round(33 - Math.sin((18 + gl * 0.8 - 10) * 0.11) * 3), C.W);
    }, C.K, 1);

    // Animated drifting golden sand wisps blowing rightward off dune ridge!
    for (let i = 0; i < 4; i++) {
      const ph = ((f + i * 12) % 48) / 48;
      const wx = Math.round(28 + ph * 31);
      const wy = Math.round(26 + i * 2.5 - Math.sin(ph * Math.PI * 1.8) * 3 + ph * 6);
      if (wx > 6 && wx < 63 && wy > 6 && wy < 60 && ph > 0.08 && ph < 0.92) {
        px(wx, wy, ph < 0.5 ? C.D1 : C.D0);
        if (ph < 0.65 && wx + 2 < 63) px(wx + 2, wy, C.S4);
        if (i % 2 === 0 && ph > 0.25 && ph < 0.72) px(wx - 2, wy + 1, C.S3);
      }
    }

    // Bright desert sunlight glint twinkling near crest
    const g1 = f % 24;
    if (g1 < 8) {
      const r = [0, 1, 2, 1, 0, 0, 0, 0][g1];
      if (r > 0) {
        const sx = 22, sy = 31;
        px(sx, sy, C.W);
        for (let k = 1; k <= r; k++) {
          px(sx - k, sy, C.S5); px(sx + k, sy, C.S5); px(sx, sy - k, C.S5); px(sx, sy + k, C.S5);
        }
      }
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return terr_desert_dune_16bit;
},
function(){
const terr_magma_spring_16bit = (() => {
  const S = 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const screen = new Uint32Array(img.data.buffer);
  const base = new Uint32Array(S * S);
  const temp = new Uint32Array(S * S);
  let cur = base, bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  function rgb(h) {
    const n = parseInt(h.slice(1), 16);
    return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
  }
  const C = {
    K: rgb("#170d1a"),
    W: rgb("#fffbe6"),
    B0: rgb("#1c1724"), B1: rgb("#2e2638"), B2: rgb("#453b54"), B3: rgb("#635675"),
    G0: rgb("#5c1d24"), G1: rgb("#9e2e24"), G2: rgb("#e05a28"), // bounce glow on basalt rim!
    L0: rgb("#78111c"), L1: rgb("#bd2222"), L2: rgb("#eb4d1e"), L3: rgb("#ff8a1f"), L4: rgb("#ffd138"), L5: rgb("#fff4a3")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > S - 3 || y > S - 3 || !c) return;
    cur[y * S + x] = c;
    if (x < bx0) bx0 = x;
    if (x > bx1) bx1 = x;
    if (y < by0) by0 = y;
    if (y > by1) by1 = y;
  }
  function ell(cx, cy, rx, ry, c) {
    const R = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, c);
      }
    }
  }
  function poly(p, c) {
    let lo = 999, hi = -999;
    for (const q of p) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = y + 0.01;
      const xs = [];
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, c);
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
    cur = temp; bx0 = by0 = S; bx1 = by1 = 0;
    fn();
    cur = base;
    if (bx1 < bx0) return;
    const e = edge === 0 ? 0 : (thick || 1);
    const col = edge === undefined ? C.K : edge;
    const x0 = Math.max(2, bx0 - e), y0 = Math.max(2, by0 - e);
    const x1 = Math.min(S - 3, bx1 + e), y1 = Math.min(S - 3, by1 + e);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * S + x;
        if (temp[i]) { base[i] = temp[i]; continue; }
        if (!e) continue;
        let hit = false;
        for (let k = 1; k <= e; k++) {
          if ((x - k >= 0 && temp[i - k]) || (x + k < S && temp[i + k]) ||
              (y - k >= 0 && temp[i - k * S]) || (y + k < S && temp[i + k * S])) {
            hit = true; break;
          }
        }
        if (hit) base[i] = col;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * S + bx0, y * S + bx1 + 1);
  }

  function rockBlock(cx, cy, rx, ry, glowBottom) {
    part(() => {
      ell(cx, cy, rx, ry, C.B1);
      ell(cx - rx * 0.25, cy - ry * 0.3, rx * 0.65, ry * 0.55, C.B2);
      px(cx - rx * 0.4, cy - ry * 0.45, C.B3);
      if (glowBottom) {
        for (let x = Math.floor(cx - rx * 0.7); x <= Math.ceil(cx + rx * 0.7); x++) {
          const u = (x - cx) / rx;
          const gy = Math.round(cy + Math.sqrt(Math.max(0, 1 - u * u)) * ry);
          px(x, gy, C.G2);
          px(x, gy - 1, C.G1);
        }
      }
    }, C.K, 1);
  }

  function renderFrame(f) {
    base.fill(0);
    const t = f / 48 * Math.PI * 2;
    const pulse = Math.sin(t * 2);

    // Jagged dark volcanic basalt rim crater enclosing rear side
    rockBlock(17, 30, 6.8, 5.8, true);
    rockBlock(28, 25, 8.2, 6.4, true);
    rockBlock(40, 25, 8.6, 6.6, true);
    rockBlock(51, 31, 7.0, 5.8, true);
    rockBlock(13, 39, 6.2, 5.8, true);
    rockBlock(55, 39, 5.9, 5.6, true);

    // Thick basalt base platform cradling molten spring
    part(() => {
      ell(34, 42, 25.0, 13.8, C.B1);
      for (let y = 38; y <= 57; y++) {
        for (let x = 8; x <= 60; x++) {
          if (!temp[y * S + x]) continue;
          if (y > 50) px(x, y, C.B0);
          else if ((x * 7 + y * 3) % 19 === 0) px(x, y, C.B2);
        }
      }
      // Subtle basalt vertical facet crack marks
      seg(19, 49, 21, 54, C.B0, 1);
      seg(36, 51, 38, 55, C.B0, 1);
      seg(48, 48, 49, 53, C.B0, 1);
    }, C.K, 1);

    // Glowing molten magma pool filling center cauldron!
    part(() => {
      const cx = 34, cy = 39;
      for (let y = 26; y <= 52; y++) {
        for (let x = 12; x <= 56; x++) {
          const u = (x - cx) / 21.0;
          const v = (y - cy) / 10.6;
          const d = u * u + v * v;
          if (d > 1) continue;
          // Swirling organic magma current field!
          const w1 = Math.sin(x * 0.24 + t) * Math.cos(y * 0.34 - t);
          const w2 = Math.sin((x + y) * 0.19 - t * 2) * 0.5;
          const heat = (1 - d * 0.92) + (w1 + w2) * 0.28 + pulse * 0.06;
          let col;
          if (heat > 0.95) col = C.L5;
          else if (heat > 0.72) col = C.L4;
          else if (heat > 0.48) col = C.L3;
          else if (heat > 0.24) col = C.L2;
          else if (heat > 0.08) col = C.L1;
          else col = C.L0;
          px(x, y, col);
        }
      }
      // Crisp dark crust edge chunks floating slowly along outer rim
      const cShift = Math.sin(t) * 1.5;
      ell(19 + cShift, 35, 3.0, 1.7, C.L0);
      ell(49 - cShift, 41, 3.2, 1.8, C.L0);
    }, C.K, 1);

    // Front lower volcanic rock edge framing spring (warm orange inner glow!)
    rockBlock(21, 50, 7.6, 4.4, false);
    rockBlock(47, 50, 7.4, 4.4, false);
    rockBlock(34, 52, 8.8, 3.8, false);
    // Warm orange bounce reflection rim along top inner edge of front basalt stones
    part(() => {
      for (const [rx, w] of [[21, 5], [34, 6], [47, 5]]) {
        seg(rx - w, 47, rx + w, 47, C.G2, 1);
      }
    }, 0);

    // Three staggered swelling & popping molten lava bubbles!
    const bubbles = [
      [25, 38, 0, 5.2],
      [42, 36, 16, 4.6],
      [34, 43, 32, 5.6]
    ];
    for (const [bx, by, offset, maxR] of bubbles) {
      const p = ((f + offset) % 48) / 48;
      if (p < 0.62) {
        // Bubble swells plumply rising out of magma pool
        const grow = Math.sin((p / 0.62) * (Math.PI / 2));
        const r = 1.6 + grow * (maxR - 1.6);
        part(() => {
          ell(bx, by - grow * 2.2, r, r * 0.85, C.L3);
          ell(bx - r * 0.25, by - grow * 2.2 - r * 0.25, r * 0.6, r * 0.5, C.L4);
          px(bx - r * 0.35, by - grow * 2.2 - r * 0.35, C.L5);
          px(bx - r * 0.35, by - grow * 2.2 - r * 0.35 - 0.5, C.W);
        }, C.L0, 1);
      } else if (p < 0.85) {
        // Popped expanding molten ripple ring + tiny splash sparks!
        const pop = (p - 0.62) / 0.23;
        const rr = maxR * (0.9 + pop * 0.8);
        part(() => {
          for (let a = 0; a < Math.PI * 2; a += 0.55) {
            px(bx + Math.cos(a) * rr, by + Math.sin(a) * (rr * 0.45), pop < 0.5 ? C.L5 : C.L3);
          }
          // Tiny popping molten droplets arcing upward
          const arc = Math.sin(pop * Math.PI) * 5;
          px(bx - 2 - pop * 3, by - 3 - arc, C.L4);
          px(bx + 2 + pop * 3, by - 2 - arc * 0.8, C.L5);
        }, 0);
      }
    }

    // Floating glowing fiery ember sparks drifting upward smoothly
    for (let i = 0; i < 4; i++) {
      const ph = ((f + i * 12) % 48) / 48;
      const ex = Math.round(18 + i * 10 + Math.sin(ph * Math.PI * 2 + i) * 3);
      const ey = Math.round(35 - ph * 25);
      if (ey > 5 && ph > 0.08 && ph < 0.92) {
        px(ex, ey, ph < 0.35 ? C.W : ph < 0.65 ? C.L4 : C.L2);
      }
    }

    screen.set(base);
    ctx.putImageData(img, 0, 0);
  }

  return function(frame = 0) {
    renderFrame(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return terr_magma_spring_16bit;
}
]);
