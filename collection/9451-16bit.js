window.pixelBatch("9451-16bit",[
function(){
const char_swimmer_goggles_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.16 + 0.84 * Math.max(0, -0.46 * u - 0.54 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }

  const SUIT = ["#16386e", "#2258a8", "#3580d8", "#60b0f8"];
  const CAP = ["#1c4e8a", "#2b78c8", "#4ca8f0", "#8fd4ff"];
  const GOG = ["#24788f", "#40b8cf", "#8ef0fa", "#e8ffff"];
  const SKIN = ["#c98268", "#eab094", "#fbd0b4", "#ffe4d0"];
  const WHITE = ["#b0c2d8", "#e2edf8", "#ffffff"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 24;
    const dip = Math.round((Math.sin(ph * 2) * 0.5 + 0.5) * 1.3);
    const armL = ph + 2.3;
    const armR = ph + 0.7;
    const blink = (f === 34 || f === 35);

    // Light cool poolside contact shadow
    ell(34, 61, 12, 2.3, "#96a8c0");

    // Back arm rendering if going behind shoulder
    function drawArm(sx, sy, ang, isLeft) {
      const ex = Math.round(sx + Math.cos(ang) * 7.5 + (isLeft ? -5 : 5));
      const ey = Math.round(sy + Math.sin(ang) * 7.0 - 1);
      const hx = Math.round(sx + Math.cos(ang - 0.15) * 11.5 + (isLeft ? -7 : 7));
      const hy = Math.round(sy + Math.sin(ang - 0.15) * 10.5 - 1);
      part(() => {
        cap(sx, sy, ex, ey, 2.8, 2.3, SKIN[2]);
        cap(ex, ey, hx, hy, 2.3, 2.1, SKIN[2]);
        ell(hx, hy, 2.4, 2.2, SKIN[3]);
      });
    }

    if (Math.sin(armL) < 0) drawArm(25, 36 + dip, armL, true);
    if (Math.sin(armR) < 0) drawArm(43, 36 + dip, armR, false);

    // Sporty bare legs & feet planted in energetic ready stance
    part(() => {
      // Left leg
      cap(28, 49 + dip, 27, 57, 3.3, 2.6, SKIN[2]);
      ell(26, 59, 4.2, 2.2, SKIN[2]);
      dot(24, 58, SKIN[3]);
      // Right leg
      cap(40, 49 + dip, 41, 57, 3.3, 2.6, SKIN[1]);
      ell(42, 59, 4.2, 2.2, SKIN[1]);
      dot(41, 58, SKIN[3]);
    });

    // Royal-blue racing swimsuit with crisp white/aqua athletic side stripes
    part(() => {
      poly([
        [25, 33 + dip], [43, 33 + dip], [43, 50 + dip],
        [36, 51 + dip], [34, 48 + dip], [32, 51 + dip], [25, 50 + dip]
      ], sph(32, 41 + dip, 10, 10, SUIT));
      // Athletic shoulder straps & round sport neckline
      ell(34, 33 + dip, 5.2, 2.4, SKIN[2]);
      seg(27, 32 + dip, 27, 35 + dip, SUIT[2], 2);
      seg(41, 32 + dip, 41, 35 + dip, SUIT[1], 2);
      // Crisp white & aqua side chevrons
      seg(26, 36 + dip, 26, 48 + dip, WHITE[2], 2);
      seg(42, 36 + dip, 42, 48 + dip, WHITE[1], 2);
      seg(28, 39 + dip, 30, 43 + dip, GOG[2]);
      seg(40, 39 + dip, 38, 43 + dip, GOG[2]);
      // Small chest wave emblem
      seg(32, 39 + dip, 36, 39 + dip, WHITE[2]);
      dot(33, 38 + dip, GOG[3]); dot(35, 38 + dip, GOG[3]);
    });

    // Front arms rotating through forward arc of shoulder warm-up!
    if (Math.sin(armL) >= 0) drawArm(25, 36 + dip, armL, true);
    if (Math.sin(armR) >= 0) drawArm(43, 36 + dip, armR, false);

    // Cheerful healthy face
    part(() => {
      ell(34, 24 + dip, 9.6, 8.8, sph(32, 22 + dip, 10, 9.5, SKIN));
      ell(23, 25 + dip, 2.0, 2.6, SKIN[1]);
      ell(45, 25 + dip, 2.0, 2.6, SKIN[1]);
      box(27, 26 + dip, 3, 2, "#f4969e");
      box(39, 26 + dip, 3, 2, "#f4969e");
      if (blink) {
        seg(28, 24 + dip, 31, 24 + dip, K);
        seg(37, 24 + dip, 40, 24 + dip, K);
      } else {
        box(28, 22 + dip, 3, 4, K); dot(28, 23 + dip, "#ffffff"); dot(29, 25 + dip, "#4ea4ec");
        box(37, 22 + dip, 3, 4, K); dot(37, 23 + dip, "#ffffff"); dot(38, 25 + dip, "#4ea4ec");
      }
      // Big energetic open smile
      poly([[31, 28 + dip], [37, 28 + dip], [36, 31 + dip], [32, 31 + dip]], "#942e48");
      box(32, 28 + dip, 4, 1, "#ffffff");
      dot(33, 30 + dip, "#f4788f"); dot(35, 30 + dip, "#f4788f");
    });

    // Smooth glossy blue silicone swim cap
    part(() => {
      poly([
        [23, 21 + dip], [24, 13 + dip], [29, 9 + dip],
        [39, 9 + dip], [44, 13 + dip], [45, 21 + dip]
      ], sph(32, 14 + dip, 12, 8, CAP));
      // Smooth curved cap sheen arc & white racing stripe
      seg(27, 11 + dip, 38, 11 + dip, CAP[3]);
      box(33, 9 + dip, 3, 7, WHITE[2]);
      seg(24, 20 + dip, 44, 20 + dip, CAP[0]);
    });

    // Iconic cyan swimming goggles perched atop the swim cap forehead!
    part(() => {
      // Side strap
      seg(23, 18 + dip, 45, 18 + dip, "#1c3458", 2);
      // Left glossy lens
      ell(29, 17 + dip, 4.4, 3.3, "#1c3458");
      ell(29, 17 + dip, 3.3, 2.3, sph(28, 16 + dip, 3.5, 2.5, GOG));
      // Nose bridge
      box(33, 16 + dip, 2, 2, "#f0f4ff");
      // Right glossy lens
      ell(39, 17 + dip, 4.4, 3.3, "#1c3458");
      ell(39, 17 + dip, 3.3, 2.3, sph(38, 16 + dip, 3.5, 2.5, GOG));
      // Crisp animated lens glare
      const gShift = (f % 32 < 10) ? Math.floor((f % 32) / 4) : 0;
      dot(27 + gShift, 16 + dip, "#ffffff");
      dot(37 + gShift, 16 + dip, "#ffffff");
    });

    // Sparkling glistening water droplets flicking off rotating arms!
    const drops = [
      [14, 25, 0], [54, 24, 6], [15, 42, 12], [53, 40, 18]
    ];
    for (const [bx, by, off] of drops) {
      const t = (f + off) % 24;
      if (t < 10) {
        const dx = bx < 34 ? -Math.floor(t * 0.35) : Math.floor(t * 0.35);
        const dy = -Math.floor(t * 0.4) + Math.floor(t * t * 0.05);
        part(() => {
          dot(bx + dx, by + dy, "#80e8ff");
          dot(bx + dx, by + dy - 1, "#ffffff");
        }, c32("#24788f"));
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_swimmer_goggles_16bit;
},
function(){
const char_musician_guitar_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }
  function drawNote(nx, ny, col, isPair) {
    part(() => {
      if (isPair) {
        ell(nx, ny + 4, 2.0, 1.5, col);
        ell(nx + 5, ny + 3, 2.0, 1.5, col);
        seg(nx + 1, ny + 4, nx + 1, ny - 2, col);
        seg(nx + 6, ny + 3, nx + 6, ny - 3, col);
        seg(nx + 1, ny - 2, nx + 6, ny - 3, col, 2);
      } else {
        ell(nx, ny + 4, 2.2, 1.6, col);
        seg(nx + 1, ny + 4, nx + 1, ny - 3, col);
        seg(nx + 1, ny - 3, nx + 4, ny - 1, col);
        dot(nx + 4, ny, col);
      }
    }, c32("#4d2a18"));
  }

  const JACKET = ["#4f3a1c", "#7c5c26", "#b28638", "#e0b65c"];
  const HAT = ["#223640", "#355562", "#507c8c", "#7ba9b8"];
  const DENIM = ["#223656", "#355684", "#4e7cb0", "#7ba6d4"];
  const WOOD = ["#5e2e14", "#8c4a20", "#c27430", "#e6a44e", "#ffd480"];
  const SKIN = ["#c98268", "#eab094", "#fbd0b4", "#ffe4d0"];
  const HAIR = ["#36211d", "#5c392e", "#875642"];
  const CREAM = ["#b8ab94", "#e4dac4", "#fffaf0"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 24;
    const groove = Math.round(Math.sin(ph) * 0.85);
    const nod = Math.round(Math.sin(ph - 0.5) * 1.1);
    const footTap = (f % 12 < 4) ? 1 : 0;
    const strum = Math.round(Math.sin(f * Math.PI / 3) * 3.0);

    // Shadow
    ell(31, 61, 14, 2.5, "#928a9a");

    // Denim jeans & brown lace-up boots (right toe tapping rhythmically!)
    part(() => {
      box(22, 48 + groove, 7, 9, DENIM[1]);
      box(23, 48 + groove, 2, 8, DENIM[2]);
      box(33, 48 + groove, 7, 9, DENIM[0]);
      box(34, 48 + groove, 2, 8, DENIM[1]);
      // Left planted boot
      ell(24, 59, 4.8, 2.4, "#402620"); dot(22, 58, "#7d4f3d");
      // Right tapping boot
      ell(38, 59 - footTap, 4.8, 2.4, "#4a2c24"); dot(36, 58 - footTap, "#8c5944");
    });

    // Casual olive-ochre open jacket over cream striped tee
    part(() => {
      poly([
        [20, 34 + groove], [42, 34 + groove], [43, 50 + groove], [19, 50 + groove]
      ], sph(29, 41 + groove, 12, 10, JACKET));
      // Cream tee with horizontal stripe peeking inside open jacket
      poly([[27, 34 + groove], [35, 34 + groove], [35, 48 + groove], [27, 48 + groove]], CREAM[2]);
      seg(27, 38 + groove, 35, 38 + groove, HAT[2]);
      seg(27, 42 + groove, 35, 42 + groove, HAT[2]);
      // Jacket collar flaps & pocket button
      seg(26, 35 + groove, 26, 48 + groove, JACKET[0]);
      seg(36, 35 + groove, 36, 48 + groove, JACKET[0]);
      dot(23, 41 + groove, CREAM[2]);
    });

    // Head nodding happily to the beat + stylish casual teal fedora!
    const hy = nod + groove;
    part(() => {
      ell(30, 25 + hy, 9.6, 8.6, sph(28, 23 + hy, 10, 9, SKIN));
      box(23, 27 + hy, 3, 2, "#f498a2");
      box(35, 27 + hy, 3, 2, "#f498a2");
      // Happy smiling curved eyes enjoying the music!
      if (f % 48 < 22) {
        seg(24, 24 + hy, 26, 23 + hy, K); seg(26, 23 + hy, 28, 24 + hy, K);
        seg(33, 24 + hy, 35, 23 + hy, K); seg(35, 23 + hy, 37, 24 + hy, K);
      } else {
        box(25, 22 + hy, 3, 4, K); dot(25, 23 + hy, "#ffffff");
        box(34, 22 + hy, 3, 4, K); dot(34, 23 + hy, "#ffffff");
      }
      // Joyful humming smile
      box(29, 28 + hy, 4, 2, "#8f3246");
      dot(30, 29 + hy, "#f4788f"); dot(31, 29 + hy, "#f4788f");
      // Tousled warm brown hair under cap
      poly([
        [20, 21 + hy], [40, 20 + hy], [41, 26 + hy], [38, 24 + hy],
        [36, 21 + hy], [32, 23 + hy], [28, 20 + hy], [24, 23 + hy], [21, 27 + hy]
      ], HAIR[1]);
      dot(23, 21 + hy, HAIR[2]); dot(37, 21 + hy, HAIR[2]);
    });

    // Tilted cool casual fedora hat with cream band
    part(() => {
      // Wide tilted brim
      poly([
        [15, 20 + hy], [22, 16 + hy], [41, 15 + hy], [46, 18 + hy],
        [40, 20 + hy], [20, 22 + hy]
      ], sph(28, 17 + hy, 16, 4, HAT));
      // Crown dome
      poly([
        [20, 17 + hy], [22, 10 + hy], [30, 9 + hy], [38, 11 + hy], [40, 16 + hy]
      ], sph(29, 12 + hy, 10, 6, HAT));
      // Cream ribbon band
      seg(20, 16 + hy, 40, 15 + hy, CREAM[2], 2);
      seg(22, 10 + hy, 30, 9 + hy, HAT[3]);
      dot(36, 15 + hy, "#e8844c");
    });

    // Beautiful detailed wooden Acoustic Guitar held diagonally!
    const gBob = Math.round(Math.sin(ph) * 0.6);
    part(() => {
      // Slender neck & fretboard sweeping up-right!
      seg(31, 43 + gBob, 51, 31 + gBob, WOOD[0], 3);
      seg(31, 43 + gBob, 51, 31 + gBob, "#d8b896", 1);
      // Headstock & golden tuning pegs!
      poly([[50, 30 + gBob], [57, 26 + gBob], [59, 30 + gBob], [52, 33 + gBob]], WOOD[1]);
      dot(53, 27 + gBob, "#ffe280"); dot(56, 26 + gBob, "#ffe280");
      dot(55, 32 + gBob, "#ffe280"); dot(58, 31 + gBob, "#ffe280");
      // Classic figure-8 honey-spruce acoustic body!
      ell(21, 48 + gBob, 7.6, 6.8, sph(19, 46 + gBob, 8, 7, WOOD));
      ell(31, 43 + gBob, 5.4, 5.0, sph(29, 41 + gBob, 6, 5.5, WOOD));
      // Bridge bar
      seg(17, 46 + gBob, 21, 52 + gBob, WOOD[0], 2);
      // Soundhole with warm cream rosette ring
      ell(27, 45 + gBob, 3.3, 3.3, CREAM[1]);
      ell(27, 45 + gBob, 2.3, 2.3, "#2a1612");
      // Dark tortoise pickguard accent
      dot(29, 48 + gBob, "#4e2216"); dot(30, 47 + gBob, "#4e2216");
      // Pale taut strings vibrating lightly!
      const vib = (f % 4 < 2) ? 0 : 1;
      seg(20, 48 + gBob, 51, 31 + gBob + vib * 0.4, "#fff6df");
      seg(21, 49 + gBob, 52, 32 + gBob, "#f2e6c8");
    });

    // Left hand fretting guitar neck + right arm strumming over soundhole!
    part(() => {
      cap(41, 37 + groove, 46, 36 + gBob, 2.8, 2.4, JACKET[2]);
      ell(46, 35 + gBob, 2.4, 2.2, SKIN[2]);
      cap(21, 37 + groove, 23, 43 + strum * 0.6 + gBob, 2.9, 2.4, JACKET[3]);
      ell(25, 44 + strum + gBob, 2.4, 2.1, SKIN[2]);
      // Little cream pick
      dot(26, 44 + strum + gBob, "#fff498");
    });

    // Floating joyful musical notes rising gently upward!
    const notes = [
      [51, 24, 0, "#ffe45c", false],
      [13, 30, 12, "#80f0d8", true],
      [55, 44, 24, "#ff9cc4", false],
      [14, 22, 34, "#ffe45c", false]
    ];
    for (const [bx, by, off, col, pair] of notes) {
      const t = (f + off) % 36;
      if (t < 24) {
        const y = by - Math.floor(t * 0.30);
        const x = bx + Math.round(Math.sin(t * 0.4) * 1.4);
        if (y >= 11 && y <= 55) drawNote(x, y, col, pair);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_musician_guitar_16bit;
},
function(){
const mon_pink_slime_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function seg(ax, ay, bx, by, col) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) dot(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, col);
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function drawHeart(cx, cy, s, col, rim) {
    part(() => {
      if (s === 1) {
        dot(cx - 1, cy - 1, col); dot(cx + 1, cy - 1, col);
        dot(cx - 1, cy, col); dot(cx, cy, col); dot(cx + 1, cy, col);
        dot(cx, cy + 1, col);
        dot(cx - 1, cy - 1, "#fff2f6");
      } else {
        ell(cx - 2, cy - 1, 2.0, 2.0, col);
        ell(cx + 2, cy - 1, 2.0, 2.0, col);
        box(cx - 3, cy, 7, 2, col);
        box(cx - 2, cy + 2, 5, 1, col);
        box(cx - 1, cy + 3, 3, 1, col);
        dot(cx, cy + 4, col);
        dot(cx - 2, cy - 2, "#ffffff"); dot(cx - 1, cy - 2, "#ffd8e8");
      }
    }, rim ? c32(rim) : null);
  }

  const PINK = ["#8f305e", "#bf4a80", "#ea74a8", "#ffa4c8", "#ffd2e6", "#fff2f7"];
  const LEAF = ["#246b38", "#3ea44f", "#7ce070"];
  const GOLD = ["#b87a1a", "#f0b82e", "#fff088"];

  function drawScene(f) {
    const t = (f % 24) / 24;
    // Juicy bouncy squash-and-stretch hop curve!
    let jump = 0, sx = 1.0, sy = 1.0;
    if (t < 0.22) {
      // Anticipation squash
      const u = Math.sin(t / 0.22 * Math.PI);
      sx = 1 + u * 0.14;
      sy = 1 - u * 0.16;
    } else if (t < 0.72) {
      // Joyful elastic leap!
      const u = (t - 0.22) / 0.50;
      const arc = Math.sin(u * Math.PI);
      jump = Math.round(arc * 7);
      sx = 1 - Math.sin(u * Math.PI) * 0.08;
      sy = 1 + Math.sin(u * Math.PI) * 0.11;
    } else {
      // Soft jelly landing jiggle
      const u = (t - 0.72) / 0.28;
      const w = Math.sin(u * Math.PI * 2) * (1 - u);
      sx = 1 + w * 0.12;
      sy = 1 - w * 0.12;
    }
    const blink = (f >= 41 && f <= 43);
    const cx = 34;
    const baseBot = 57 - jump;
    const H = Math.round(33 * sy);
    const W = Math.round(44 * sx);
    const topY = baseBot - H;

    // Ground contact shadow shrinking smoothly when airborne
    ell(cx, 59, Math.round(20 - jump * 0.8), Math.max(2.0, 2.8 - jump * 0.10), "#c2a8be");

    // Plump translucent-feeling pastel-pink teardrop slime body!
    const P = PINK.map(c32);
    part(() => {
      for (let y = topY; y <= baseBot; y++) {
        const v = (y - topY) / (H || 1); // 0 top, 1 bottom
        // Classic soft plump dome widening nicely near lower cheeks & flat-ish rounded bottom
        let widthFactor;
        if (v < 0.15) {
          widthFactor = Math.pow(v / 0.15, 0.55) * 0.48;
        } else if (v < 0.72) {
          const u = (v - 0.15) / 0.57;
          widthFactor = 0.48 + Math.sin(u * Math.PI * 0.5) * 0.52;
        } else {
          const u = (v - 0.72) / 0.28;
          widthFactor = Math.sqrt(Math.max(0, 1 - u * u * 0.72));
        }
        const halfW = (W * 0.5) * widthFactor;
        const xL = Math.round(cx - halfW);
        const xR = Math.round(cx + halfW);
        for (let x = xL; x <= xR; x++) {
          const u = (x - cx) / (halfW || 1);
          const nz = Math.sqrt(Math.max(0, 1 - u * u * 0.6));
          const light = -0.45 * u - 0.55 * (v * 2 - 1) + 0.68 * nz;
          let idx;
          if (v > 0.84) idx = 0;
          else if (v > 0.74 && Math.abs(u) < 0.65) idx = 3; // translucent bounce glow inside base!
          else if (light > 0.82) idx = 4;
          else if (light > 0.52) idx = 3;
          else if (light > 0.18) idx = 2;
          else if (light > -0.15) idx = 1;
          else idx = 0;
          // Crisp cool rim bounce on very bottom row
          if (v > 0.90 && Math.abs(u) < 0.65) idx = 1;
          dot(x, y, P[idx]);
        }
      }
      // Translucent floating jelly bubbles inside body!
      const bShift = Math.round(Math.sin(f * Math.PI / 12) * 1.1);
      ell(cx - Math.round(W * 0.25), topY + Math.round(H * 0.70) + bShift, 2.0, 2.0, PINK[4]);
      dot(cx - Math.round(W * 0.25) - 1, topY + Math.round(H * 0.70) + bShift - 1, PINK[5]);
      dot(cx + Math.round(W * 0.28), topY + Math.round(H * 0.62) - bShift, PINK[4]);
      // Big juicy glossy jelly specular bean highlight on upper left!
      ell(cx - Math.round(W * 0.19), topY + Math.round(H * 0.30), 4.2, 2.5, PINK[5]);
      box(cx - Math.round(W * 0.23), topY + Math.round(H * 0.25), 3, 2, "#ffffff");
      dot(cx - Math.round(W * 0.10), topY + Math.round(H * 0.22), "#ffffff");
      dot(cx + Math.round(W * 0.18), topY + Math.round(H * 0.34), PINK[4]);

      // Cute kawaii eyes, rosy cheeks & playful smiling mouth!
      const eyeY = topY + Math.round(H * 0.56);
      const eyeOff = Math.round(W * 0.19);
      // Deeper pink blush ovals
      ell(cx - eyeOff - 4, eyeY + 4, 3.8, 2.2, "#f06896");
      ell(cx + eyeOff + 4, eyeY + 4, 3.8, 2.2, "#f06896");
      dot(cx - eyeOff - 5, eyeY + 3, "#ffb0cc");
      dot(cx + eyeOff + 3, eyeY + 3, "#ffb0cc");
      if (blink) {
        seg(cx - eyeOff - 2, eyeY + 1, cx - eyeOff + 2, eyeY + 1, K);
        seg(cx + eyeOff - 2, eyeY + 1, cx + eyeOff + 2, eyeY + 1, K);
      } else {
        ell(cx - eyeOff, eyeY, 2.6, 3.4, K);
        dot(cx - eyeOff - 1, eyeY - 1, "#ffffff");
        dot(cx - eyeOff + 1, eyeY + 2, "#ffd0e8");
        ell(cx + eyeOff, eyeY, 2.6, 3.4, K);
        dot(cx + eyeOff - 1, eyeY - 1, "#ffffff");
        dot(cx + eyeOff + 1, eyeY + 2, "#ffd0e8");
      }
      // Happy tiny curve smile!
      dot(cx - 3, eyeY + 4, "#6e1c42"); dot(cx - 2, eyeY + 5, "#6e1c42");
      dot(cx - 1, eyeY + 4, "#6e1c42"); dot(cx, eyeY + 4, "#6e1c42");
      dot(cx + 1, eyeY + 4, "#6e1c42"); dot(cx + 2, eyeY + 5, "#6e1c42");
      dot(cx + 3, eyeY + 4, "#6e1c42");
    }, c32("#4c1836"));

    // Adorable white 5-petal daisy flower sitting jauntily on head!
    const fLag = Math.round(Math.sin((f - 3) * Math.PI / 12) * 1.4);
    const fx = cx + 4 + fLag, fy = topY - 1;
    part(() => {
      // Two bright emerald little leaves
      ell(fx - 6, fy + 2, 4.2, 2.2, LEAF[1]);
      seg(fx - 9, fy + 2, fx - 4, fy + 2, LEAF[2]);
      ell(fx + 6, fy + 2, 4.2, 2.2, LEAF[0]);
      seg(fx + 4, fy + 2, fx + 8, fy + 1, LEAF[2]);
      // White daisy petals
      for (const [ox, oy] of [[0, -5], [-5, -1], [5, -1], [-3, 3], [3, 3]]) {
        ell(fx + ox, fy + oy, 3.0, 2.8, "#dce4f2");
        ell(fx + ox, fy + oy - 0.5, 2.4, 2.2, "#ffffff");
      }
      // Warm golden center pollen cushion
      ell(fx, fy, 2.8, 2.5, GOLD[1]);
      dot(fx - 1, fy - 1, GOLD[2]);
    }, c32("#364c40"));

    // Cute floating pastel hearts popping out when hopping!
    const h1 = (f + 4) % 24;
    if (h1 < 14) {
      drawHeart(14 - Math.floor(h1 * 0.15), 29 - Math.floor(h1 * 0.65), h1 > 3 && h1 < 10 ? 2 : 1, "#ff78a8", "#6e1c42");
    }
    const h2 = (f + 16) % 24;
    if (h2 < 14) {
      drawHeart(54 + Math.floor(h2 * 0.15), 27 - Math.floor(h2 * 0.6), h2 > 3 && h2 < 10 ? 2 : 1, "#ff9ec4", "#6e1c42");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_pink_slime_16bit;
},
function(){
const mon_orc_club_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }

  const ORC = ["#274c24", "#3e7634", "#62a448", "#8dcc62", "#bce68e"];
  const LTH = ["#3a2216", "#5c3622", "#885234", "#b4744c"];
  const WOOD = ["#472814", "#6e4220", "#9c6230", "#c6884c"];
  const IRON = ["#2d3242", "#505970", "#7d8aa4", "#b8c6de"];
  const CLOTH = ["#685236", "#9a7e56", "#c8ac7c"];
  const HAIR = ["#1d1924", "#342e40", "#4d465c"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 24;
    const huff = Math.round(Math.sin(ph) * 1.1);
    const tap = Math.round(Math.abs(Math.sin(ph)) * 3.5);
    const blink = (f === 38 || f === 39);

    // Shadow
    ell(31, 61, 15, 2.7, "#8d8a96");

    // Thick knobby wooden club resting & tapping rhythmically over right shoulder!
    part(() => {
      const cx0 = 42, cy0 = 46 + huff;
      const cx1 = 55, cy1 = 10 + tap;
      // Heavy tapered club shape
      poly([
        [cx0 - 2, cy0 - 1], [cx0 + 2, cy0 + 1],
        [cx1 + 6, cy1 + 4], [cx1 + 4, cy1 - 3],
        [cx1 - 2, cy1 - 2]
      ], sph(cx1 - 1, cy1 + 6, 9, 18, WOOD));
      // Bark knot texture lines
      seg(47, 34 + tap * 0.5, 51, 20 + tap, WOOD[0]);
      seg(51, 25 + tap, 54, 15 + tap, WOOD[3]);
      // Iron band rings & chunky brass spikes/studs
      seg(48, 22 + tap, 58, 25 + tap, IRON[1], 3);
      seg(51, 14 + tap, 59, 17 + tap, IRON[2], 3);
      // Stud spikes popping off club head
      dot(47, 20 + tap, IRON[3]); dot(59, 22 + tap, IRON[3]);
      dot(50, 12 + tap, IRON[3]); dot(60, 14 + tap, IRON[3]);
      dot(54, 9 + tap, IRON[3]);
      // Handle wrap
      seg(43, 41 + huff, 46, 39 + huff, LTH[0], 2);
    });

    // Chunky green orc legs, ragged loincloth & heavy strapped boots
    part(() => {
      box(19, 49 + huff, 8, 6, ORC[1]);
      box(35, 49 + huff, 8, 6, ORC[0]);
      // Heavy wrapped boots
      box(16, 54, 11, 6, LTH[1]); box(17, 55, 8, 1, LTH[3]); seg(16, 59, 26, 59, LTH[0]);
      box(34, 54, 11, 6, LTH[1]); box(35, 55, 8, 1, LTH[3]); seg(34, 59, 44, 59, LTH[0]);
      // Ragged tan loincloth sash between legs
      poly([[26, 46 + huff], [36, 46 + huff], [37, 55 + huff], [31, 57 + huff], [25, 55 + huff]], CLOTH[1]);
      seg(27, 48 + huff, 28, 54 + huff, CLOTH[0]);
      seg(34, 48 + huff, 33, 54 + huff, CLOTH[2]);
    });

    // Broad muscular torso + stitched leather vest + iron buckle belt!
    part(() => {
      poly([
        [16, 34 + huff], [44, 34 + huff], [43, 49 + huff], [18, 49 + huff]
      ], sph(28, 40 + huff, 15, 10, ORC));
      // Stitched dark brown leather vest plates
      poly([[18, 34 + huff], [27, 34 + huff], [26, 46 + huff], [18, 46 + huff]], LTH[1]);
      poly([[35, 34 + huff], [43, 34 + huff], [43, 46 + huff], [36, 46 + huff]], LTH[1]);
      // Diagonal shoulder strap & brass rivets
      seg(20, 35 + huff, 39, 45 + huff, LTH[2], 3);
      dot(23, 37 + huff, "#e8b438"); dot(38, 44 + huff, "#e8b438");
      // Pec muscle shading inside open vest
      dot(29, 39 + huff, ORC[3]); dot(33, 39 + huff, ORC[3]);
      seg(31, 36 + huff, 31, 42 + huff, ORC[0]);
      // Wide belt with big iron buckle
      box(18, 45 + huff, 25, 4, LTH[0]);
      box(28, 45 + huff, 6, 4, IRON[1]);
      box(29, 46 + huff, 4, 2, IRON[3]);
    });

    // Left muscular green arm clenched on hip
    part(() => {
      cap(17, 36 + huff, 11, 43 + huff, 4.0, 3.4, ORC[2]);
      cap(11, 43 + huff, 17, 46 + huff, 3.3, 3.0, ORC[2]);
      // Iron studded bracer
      box(10, 42 + huff, 5, 4, LTH[0]); dot(12, 43 + huff, IRON[3]);
      ell(18, 46 + huff, 3.1, 2.8, ORC[3]);
    });

    // Right arm hefting the club on shoulder!
    part(() => {
      cap(43, 36 + huff, 46, 36 + Math.round(tap * 0.5), 4.0, 3.4, ORC[1]);
      box(43, 35 + Math.round(tap * 0.5), 4, 4, LTH[0]);
      ell(46, 33 + Math.round(tap * 0.5), 3.1, 2.9, ORC[2]);
    });

    // Fierce goofy green orc head with pointed ears, snout, lower tusks & topknot!
    part(() => {
      // Pointed side ears
      poly([[19, 25 + huff], [13, 21 + huff], [16, 28 + huff], [20, 29 + huff]], ORC[1]);
      poly([[42, 25 + huff], [48, 21 + huff], [45, 28 + huff], [41, 29 + huff]], ORC[0]);
      dot(15, 23 + huff, ORC[3]); dot(46, 23 + huff, ORC[2]);
      // Blocky strong orc head
      ell(30.5, 25 + huff, 10.6, 9.6, sph(28, 23 + huff, 11, 10, ORC));
      // Heavy brow ridge & fierce amber-orange eyes
      seg(22, 20 + huff, 30, 22 + huff, ORC[0], 2);
      seg(39, 20 + huff, 31, 22 + huff, ORC[0], 2);
      if (blink) {
        seg(24, 24 + huff, 28, 24 + huff, K);
        seg(33, 24 + huff, 37, 24 + huff, K);
      } else {
        box(24, 22 + huff, 4, 3, K); dot(25, 23 + huff, "#ff8c28"); dot(24, 22 + huff, "#fff298");
        box(33, 22 + huff, 4, 3, K); dot(34, 23 + huff, "#ff8c28"); dot(33, 22 + huff, "#fff298");
      }
      // Broad upturned nose snout with nostrils
      ell(30.5, 26 + huff, 3.6, 2.3, ORC[3]);
      dot(29, 26 + huff, ORC[0]); dot(32, 26 + huff, ORC[0]);
      // Wide underbite jaw & iconic white lower TUSKS!
      box(23, 30 + huff, 15, 3, "#461820");
      seg(23, 32 + huff, 38, 32 + huff, ORC[2], 2);
      // Two big curved ivory tusks jutting up!
      poly([[24, 32 + huff], [26, 27 + huff], [28, 32 + huff]], "#fff8ea");
      poly([[33, 32 + huff], [35, 27 + huff], [37, 32 + huff]], "#fff8ea");
      dot(26, 28 + huff, "#ffffff"); dot(35, 28 + huff, "#ffffff");
      // Tiny dark hair topknot on crown!
      poly([[27, 15 + huff], [24, 9 + huff], [31, 7 + huff], [36, 11 + huff], [33, 15 + huff]], HAIR[1]);
      box(28, 13 + huff, 5, 2, "#b83834");
      seg(28, 9 + huff, 32, 9 + huff, HAIR[2]);
    });

    // Little puff of breath/huff grit when club taps shoulder!
    if (tap >= 2) {
      seg(47, 12 + tap, 45, 9 + tap, "#fff8be");
      dot(49, 10 + tap, "#ffffff");
    }
    if (huff >= 1) {
      ell(17, 29, 1.5, 1.2, "#eef6ff");
      dot(14, 28, "#d4e6f8");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_orc_club_16bit;
},
function(){
const mon_zombie_walker_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }

  const SKIN = ["#3d5c5c", "#5d8280", "#82aba4", "#aad0c6", "#d2eae2"];
  const COAT = ["#2b2d3c", "#424456", "#5e6074", "#7e8094"];
  const SHIRT = ["#7b7466", "#a8a08e", "#d2cab8"];
  const PANTS = ["#2c303a", "#434854", "#606678"];
  const HAIR = ["#1d2b30", "#30484e", "#4c6a70"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    // Jerky shambling zombie sway & alternating stiff step!
    const sway = Math.round(Math.sin(ph) * 2.2);
    const stepL = Math.max(0, Math.round(Math.sin(ph) * 3.0));
    const stepR = Math.max(0, Math.round(-Math.sin(ph) * 3.0));
    const limpBob = Math.round(Math.abs(Math.sin(ph)) * 1.4);
    const armBob1 = Math.round(Math.sin(ph * 2) * 1.8);
    const armBob2 = Math.round(Math.sin(ph * 2 + 1.4) * 1.8);
    const blink = (f === 22 || f === 23);

    // Shadow
    ell(29 + Math.round(sway * 0.3), 61, 13, 2.4, "#858f94");

    // Back outstretched shambling arm reaching forward-right!
    part(() => {
      cap(33 + sway, 37 + limpBob, 45 + sway, 35 + limpBob + armBob2, 3.0, 2.4, COAT[0]);
      // Torn sleeve fringe
      poly([[42 + sway, 33 + limpBob + armBob2], [46 + sway, 32 + limpBob + armBob2], [45 + sway, 38 + limpBob + armBob2]], COAT[0]);
      cap(45 + sway, 35 + limpBob + armBob2, 52 + sway, 35 + limpBob + armBob2, 2.2, 2.0, SKIN[1]);
      // Drooping zombie fingers
      seg(52 + sway, 35 + limpBob + armBob2, 55 + sway, 39 + limpBob + armBob2, SKIN[1]);
      seg(54 + sway, 35 + limpBob + armBob2, 56 + sway, 38 + limpBob + armBob2, SKIN[2]);
    });

    // Shambling ragged pants & mismatched dragging boots!
    part(() => {
      // Back leg
      box(22 + Math.round(sway * 0.4), 48 + limpBob - stepL, 6, 9, PANTS[1]);
      // Torn knee hole showing pale zombie skin!
      box(23 + Math.round(sway * 0.4), 52 + limpBob - stepL, 3, 2, SKIN[2]);
      ell(23 + Math.round(sway * 0.4), 59 - stepL, 4.8, 2.4, "#2a2224");
      // Front leg
      box(32 + Math.round(sway * 0.4), 48 + limpBob - stepR, 6, 9, PANTS[0]);
      // Frayed pant edge
      dot(32 + Math.round(sway * 0.4), 56 + limpBob - stepR, PANTS[2]);
      ell(35 + Math.round(sway * 0.4), 59 - stepR, 4.8, 2.4, "#342a2e");
    });

    // Tattered ragged coat/tunic over stained shirt & bandage strip!
    part(() => {
      poly([
        [20 + sway, 34 + limpBob], [38 + sway, 34 + limpBob],
        [40 + sway, 51 + limpBob], [35 + sway, 48 + limpBob],
        [31 + sway, 52 + limpBob], [26 + sway, 49 + limpBob],
        [21 + sway, 52 + limpBob], [18 + sway, 46 + limpBob]
      ], sph(27 + sway, 41 + limpBob, 11, 10, COAT));
      // Inner pale shirt/bandage peeking through torn coat front
      poly([[27 + sway, 35 + limpBob], [33 + sway, 35 + limpBob], [32 + sway, 46 + limpBob], [26 + sway, 45 + limpBob]], SHIRT[1]);
      seg(27 + sway, 38 + limpBob, 33 + sway, 39 + limpBob, SHIRT[2]);
      seg(26 + sway, 42 + limpBob, 32 + sway, 41 + limpBob, SHIRT[0]);
      // Patch stitches on jacket shoulder
      box(21 + sway, 40 + limpBob, 4, 4, "#584a3c");
      dot(22 + sway, 41 + limpBob, SHIRT[2]); dot(24 + sway, 43 + limpBob, SHIRT[2]);
      // Missing coat buttons & frayed bottom trim
      dot(34 + sway, 41 + limpBob, "#28222a");
    });

    // Tilted pale blue-green zombie head with goofy mismatched eyes & stitches!
    part(() => {
      ell(29 + sway, 24 + limpBob, 9.8, 9.2, sph(27 + sway, 22 + limpBob, 10, 9.5, SKIN));
      // Darkened cute-spooky hollow eye sockets
      ell(25 + sway, 24 + limpBob, 3.0, 2.8, "#2c3c44");
      ell(34 + sway, 25 + limpBob, 3.4, 3.0, "#2c3c44");
      if (blink) {
        seg(23 + sway, 24 + limpBob, 27 + sway, 24 + limpBob, SKIN[0]);
        seg(32 + sway, 25 + limpBob, 36 + sway, 25 + limpBob, SKIN[0]);
      } else {
        // Goofy mismatched bright pale-yellow eyes!
        ell(26 + sway, 24 + limpBob, 1.5, 1.5, "#fff49c"); dot(26 + sway, 24 + limpBob, K);
        ell(35 + sway, 25 + limpBob, 2.1, 2.1, "#fff49c"); dot(36 + sway, 25 + limpBob, K);
      }
      // Cute stitched seam on forehead & cheek!
      seg(23 + sway, 18 + limpBob, 28 + sway, 17 + limpBob, "#364446");
      dot(24 + sway, 17 + limpBob, K); dot(26 + sway, 18 + limpBob, K);
      dot(33 + sway, 29 + limpBob, "#364446"); dot(34 + sway, 30 + limpBob, "#364446");
      // Slack open groan mouth with 2 uneven teeth!
      poly([[26 + sway, 28 + limpBob], [33 + sway, 29 + limpBob], [32 + sway, 32 + limpBob], [26 + sway, 31 + limpBob]], "#322030");
      dot(28 + sway, 29 + limpBob, "#ecead8");
      dot(31 + sway, 31 + limpBob, "#ecead8");
      // Sparse messy dark-teal hair tufts
      poly([
        [19 + sway, 22 + limpBob], [18 + sway, 16 + limpBob], [23 + sway, 12 + limpBob],
        [30 + sway, 10 + limpBob], [37 + sway, 13 + limpBob], [39 + sway, 19 + limpBob],
        [35 + sway, 16 + limpBob], [32 + sway, 18 + limpBob], [28 + sway, 14 + limpBob],
        [23 + sway, 18 + limpBob]
      ], HAIR[1]);
      dot(24 + sway, 13 + limpBob, HAIR[2]); dot(33 + sway, 13 + limpBob, HAIR[2]);
    });

    // Front outstretched shambling arm!
    part(() => {
      cap(26 + sway, 38 + limpBob, 42 + sway, 39 + limpBob + armBob1, 3.2, 2.5, COAT[2]);
      // Torn hanging sleeve cuff rag
      poly([[39 + sway, 38 + limpBob + armBob1], [43 + sway, 37 + limpBob + armBob1], [41 + sway, 44 + limpBob + armBob1], [38 + sway, 42 + limpBob + armBob1]], COAT[1]);
      // Pale zombie forearm & drooping hand
      cap(43 + sway, 39 + limpBob + armBob1, 51 + sway, 40 + limpBob + armBob1, 2.4, 2.1, SKIN[2]);
      seg(51 + sway, 40 + limpBob + armBob1, 54 + sway, 44 + limpBob + armBob1, SKIN[2]);
      seg(53 + sway, 40 + limpBob + armBob1, 56 + sway, 43 + limpBob + armBob1, SKIN[3]);
    });

    // Subtle ghostly floating dust motes / tiny groan puff!
    const mt = (f + 6) % 36;
    if (mt < 22) {
      const mx = 12 + Math.round(Math.sin(ph + 1) * 2);
      const my = 32 - Math.floor(mt * 0.5);
      dot(mx, my, "#c8f0d8"); dot(mx + 1, my, "#eefcf4");
    }
    const mt2 = (f + 24) % 36;
    if (mt2 < 20) {
      ell(47 + Math.floor(mt2 * 0.25), 24 - Math.floor(mt2 * 0.4), 1.6, 1.3, "#cbe8df");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_zombie_walker_16bit;
},
function(){
const mon_mimic_chest_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.54 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }

  const WOOD = ["#4a1f16", "#7a3420", "#ac4e2c", "#d6703c"];
  const GOLD = ["#744212", "#b0701e", "#e6ab2e", "#ffd654", "#fff4a8"];
  const MAW = ["#1e0c1e", "#36122c", "#581b38"];
  const TONGUE = ["#7e1428", "#b82238", "#e83e4e", "#ff727c", "#ffb6b8"];
  const FANG = ["#b4b0c0", "#e2e0ee", "#ffffff"];

  function drawScene(f) {
    // Rhythmic chomping jaw cycle: 2 snaps per 48f (period = 24f)
    const t = (f % 24) / 24;
    let jawOpen;
    if (t < 0.25) jawOpen = 1 - Math.sin(t / 0.25 * Math.PI * 0.5) * 0.65;
    else if (t < 0.45) jawOpen = 0.35 + ((t - 0.25) / 0.2) * 0.65;
    else if (t < 0.70) jawOpen = 1.0;
    else jawOpen = 1 - Math.sin((t - 0.70) / 0.30 * Math.PI) * 0.42;

    const lidDrop = Math.round((1 - jawOpen) * 14);
    const rattle = (jawOpen < 0.48) ? ((f % 2) * 2 - 1) : 0;
    const tongueWiggle = Math.round(Math.sin(f * Math.PI / 6) * 3.2);
    const cx = 34 + rattle;

    // Ground shadow
    ell(34, 60, 21, 3.0, "#94849a");

    // Dark gaping inner mouth cavity connecting hinged lid & lower chest!
    part(() => {
      const topM = 17 + lidDrop;
      poly([
        [cx - 21, topM], [cx + 21, topM], [cx + 23, 39], [cx - 23, 39]
      ], MAW[0]);
      poly([
        [cx - 17, topM + 2], [cx + 17, topM + 2], [cx + 18, 37], [cx - 18, 37]
      ], MAW[1]);
      // Deep inner throat crimson glow
      ell(cx, 33, 12, Math.max(2, 6 - lidDrop * 0.25), MAW[2]);

      // Sneaky glowing yellow monster eyes peeking out of the dark maw!
      if (jawOpen > 0.50) {
        const ey = Math.max(26, 28 + Math.round(lidDrop * 0.35));
        ell(cx - 7, ey, 3.2, 2.3, "#ffcf2e");
        box(cx - 7, ey - 1, 2, 3, K); dot(cx - 8, ey - 1, "#fffbe0");
        ell(cx + 7, ey, 3.2, 2.3, "#ffcf2e");
        box(cx + 6, ey - 1, 2, 3, K); dot(cx + 6, ey - 1, "#fffbe0");
      }
    });

    // Hinged curved barrel-lid propped open with gold bands & plank grain!
    part(() => {
      const lt = 8 + lidDrop;
      const lb = 20 + lidDrop;
      // Curved wooden barrel top lid
      poly([
        [cx - 22, lb], [cx - 20, lt + 2], [cx - 10, lt - 1],
        [cx + 10, lt - 1], [cx + 20, lt + 2], [cx + 22, lb]
      ], sph(cx - 6, lt + 4, 24, 10, WOOD));
      // Plank grain seams
      seg(cx - 19, lt + 5, cx + 19, lt + 5, WOOD[0]);
      seg(cx - 19, lt + 9, cx + 19, lt + 9, WOOD[0]);
      // Left & right golden lid metal straps with rivets!
      box(cx - 19, lt + 1, 5, lb - lt - 1, GOLD[2]);
      seg(cx - 18, lt + 2, cx - 18, lb - 1, GOLD[4]);
      dot(cx - 17, lt + 3, GOLD[0]); dot(cx - 17, lt + 8, GOLD[0]);
      box(cx + 14, lt + 1, 5, lb - lt - 1, GOLD[1]);
      seg(cx + 15, lt + 2, cx + 15, lb - 1, GOLD[3]);
      dot(cx + 16, lt + 3, GOLD[0]); dot(cx + 16, lt + 8, GOLD[0]);
      // Lower rim gold band lining upper teeth
      box(cx - 23, lb - 2, 46, 3, GOLD[2]);
      seg(cx - 22, lb - 2, cx + 22, lb - 2, GOLD[4]);
    });

    // Jagged razor-sharp UPPER ivory fangs hanging from the open lid rim!
    part(() => {
      const ty = 20 + lidDrop;
      const xs = [cx - 18, cx - 11, cx - 4, cx + 4, cx + 11, cx + 18];
      for (let i = 0; i < xs.length; i++) {
        const fx = xs[i];
        const len = (i === 0 || i === 5 || i === 2 || i === 3) ? 8 : 6;
        poly([[fx - 3, ty], [fx + 3, ty], [fx, ty + len]], FANG[1]);
        seg(fx - 2, ty, fx, ty + len, FANG[2]);
        dot(fx, ty + len, "#ffffff");
      }
      // Small gleaming drool droplet hanging off front fang
      if (jawOpen > 0.72) {
        dot(cx - 11, ty + 8, "#d4f2ff");
        dot(cx - 11, ty + 9 + (f % 4 === 0 ? 1 : 0), "#ffffff");
      }
    }, c32("#36182c"));

    // Lower wooden treasure-chest base box with planks, gold corners & latch!
    part(() => {
      poly([
        [cx - 23, 38], [cx + 23, 38], [cx + 21, 57], [cx - 21, 57]
      ], sph(cx - 8, 46, 24, 14, WOOD));
      // Horizontal plank grooves & highlights
      seg(cx - 21, 44, cx + 21, 44, WOOD[0]);
      seg(cx - 21, 50, cx + 21, 50, WOOD[0]);
      seg(cx - 13, 40, cx + 13, 40, WOOD[3]);
      // Sturdy golden corner brackets & bottom rim
      box(cx - 22, 38, 6, 19, GOLD[2]);
      seg(cx - 21, 39, cx - 21, 56, GOLD[4]);
      dot(cx - 19, 41, GOLD[0]); dot(cx - 19, 47, GOLD[0]); dot(cx - 19, 53, GOLD[0]);
      box(cx + 16, 38, 6, 19, GOLD[1]);
      seg(cx + 17, 39, cx + 17, 56, GOLD[3]);
      dot(cx + 19, 41, GOLD[0]); dot(cx + 19, 47, GOLD[0]); dot(cx + 19, 53, GOLD[0]);
      box(cx - 21, 55, 42, 3, GOLD[1]);
      // Rim border
      box(cx - 24, 37, 48, 3, GOLD[2]);
      seg(cx - 23, 37, cx + 23, 37, GOLD[4]);
      // Front keyhole clasp plate (offset below tongue!)
      box(cx - 5, 42, 10, 9, GOLD[2]);
      box(cx - 4, 43, 8, 7, GOLD[1]);
      ell(cx, 45, 1.5, 1.5, K);
      box(cx - 1, 46, 2, 3, K);
      dot(cx - 3, 43, GOLD[4]);
    });

    // Jagged LOWER ivory fangs lining chest front rim!
    part(() => {
      const xs = [cx - 16, cx - 9, cx + 9, cx + 16];
      for (let i = 0; i < xs.length; i++) {
        const fx = xs[i];
        const len = (i === 0 || i === 3) ? 7 : 6;
        poly([[fx - 3, 38], [fx + 3, 38], [fx, 38 - len]], FANG[1]);
        seg(fx - 2, 38, fx, 38 - len, FANG[2]);
      }
    }, c32("#36182c"));

    // Long glossy curled bright CRIMSON TONGUE flopping out & wagging!
    part(() => {
      const tx = cx + tongueWiggle;
      const tLen = Math.round(jawOpen * 7);
      // Curved sweeping ribbon tongue hanging down over gold latch!
      poly([
        [cx - 6, 36], [cx + 6, 36],
        [cx + 6 + Math.round(tongueWiggle * 0.5), 44],
        [tx + 5, 51 + tLen], [tx, 54 + tLen], [tx - 5, 51 + tLen],
        [cx - 5 + Math.round(tongueWiggle * 0.5), 44]
      ], sph(cx - 1, 44, 8, 12, TONGUE));
      // Center tongue crease groove
      seg(cx, 37, tx, 50 + tLen, TONGUE[0]);
      // Glossy wet highlight sliding along tongue!
      const gl = 39 + (f % 12);
      if (gl < 51 + tLen) {
        dot(cx - 2 + Math.round(tongueWiggle * 0.3), gl, "#fff0f0");
        dot(cx - 2 + Math.round(tongueWiggle * 0.3), gl + 1, TONGUE[4]);
      }
      ell(cx - 3, 41, 1.5, 2.5, "#ffd0d4");
    }, c32("#4d0d1c"));
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_mimic_chest_16bit;
},
function(){
const mon_flame_golem_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }

  const ROCK = ["#1e1622", "#312638", "#4a3c54", "#685874", "#8a7a96"];
  const LAVA = ["#9a1816", "#e03c14", "#ff841c", "#ffdf4c", "#fffad0"];

  function flameTongue(bx, by, h, lean, f, seed) {
    part(() => {
      for (let j = 0; j < h; j++) {
        const v = j / (h || 1);
        const w = Math.max(0.8, (1 - v) * 3.6);
        const sw = Math.sin(f * Math.PI / 6 + seed + v * 3.2) * (v * 2.2) + lean * v;
        const cx = Math.round(bx + sw);
        const cy = by - j;
        const col = v > 0.72 ? LAVA[0] : v > 0.44 ? LAVA[1] : v > 0.22 ? LAVA[2] : LAVA[3];
        ell(cx, cy, w, 1.0, col);
        if (v < 0.35 && w > 1.5) dot(cx, cy, LAVA[4]);
      }
    }, c32("#5e1010"));
  }

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const rumble = Math.round(Math.sin(ph * 2) * 1.0);
    const fistL = Math.round(Math.sin(ph * 2) * 3.2);
    const fistR = Math.round(Math.sin(ph * 2 + Math.PI) * 3.2);
    const heat = Math.sin(f * Math.PI / 6);
    const coreC1 = heat > 0.2 ? LAVA[3] : LAVA[2];
    const coreC2 = heat > 0.4 ? LAVA[4] : LAVA[3];

    // Ground warm ember shadow
    ell(34, 61, 18, 2.8, "#7e5e68");

    // Crackling flames blazing off shoulders & crown!
    flameTongue(19, 25 + rumble, 9 + (heat > 0 ? 2 : 0), -2, f, 0.4);
    flameTongue(49, 25 + rumble, 9 + (heat < 0 ? 2 : 0), 2, f, 2.2);
    flameTongue(34, 16 + rumble, 6 + (heat > 0.2 ? 2 : 0), Math.round(Math.sin(ph) * 2), f, 1.3);

    // Incandescent magma core visible in gaps between heavy volcanic rock plates!
    part(() => {
      // Inner torso furnace glow connecting neck, chest, waist, shoulders
      poly([[18, 24 + rumble], [50, 24 + rumble], [45, 49 + rumble], [23, 49 + rumble]], LAVA[1]);
      ell(34, 35 + rumble, 10, 9, coreC1);
      ell(34, 34 + rumble, 5, 5, coreC2);
    }, c32("#6a1214"));

    // Heavy rock pillar legs with glowing magma knee joints!
    part(() => {
      // Left leg magma knee crack
      box(22, 48, 8, 4, LAVA[2]);
      // Left lower rock boot slab
      poly([[19, 51], [30, 51], [31, 60], [18, 60]], sph(23, 54, 7, 6, ROCK));
      seg(21, 52, 24, 57, LAVA[2]); seg(20, 53, 27, 52, ROCK[3]);
      // Right leg magma knee crack
      box(38, 48, 8, 4, LAVA[1]);
      // Right lower rock boot slab
      poly([[38, 51], [49, 51], [50, 60], [37, 60]], sph(42, 54, 7, 6, ROCK));
      seg(45, 52, 43, 57, LAVA[2]); seg(39, 52, 46, 52, ROCK[3]);
    });

    // Craggy obsidian boulder chest armor plates split by blazing magma cracks!
    part(() => {
      // Left chest boulder plate
      poly([
        [20, 25 + rumble], [32, 26 + rumble], [30, 36 + rumble],
        [33, 46 + rumble], [22, 47 + rumble], [21, 35 + rumble]
      ], sph(25, 33 + rumble, 9, 12, ROCK));
      // Right chest boulder plate
      poly([
        [36, 26 + rumble], [48, 25 + rumble], [47, 36 + rumble],
        [46, 47 + rumble], [35, 46 + rumble], [38, 36 + rumble]
      ], sph(42, 33 + rumble, 9, 12, ROCK));
      // Glowing jagged rock rim reflections
      seg(22, 27 + rumble, 30, 28 + rumble, ROCK[4]);
      seg(38, 28 + rumble, 45, 27 + rumble, ROCK[3]);
      seg(31, 30 + rumble, 30, 36 + rumble, LAVA[3]);
      seg(37, 30 + rumble, 38, 36 + rumble, LAVA[3]);
      // Central blazing magma chest furnace diamond!
      poly([[34, 30 + rumble], [39, 36 + rumble], [34, 42 + rumble], [29, 36 + rumble]], LAVA[1]);
      poly([[34, 32 + rumble], [37, 36 + rumble], [34, 40 + rumble], [31, 36 + rumble]], coreC1);
      ell(34, 36 + rumble, 2.2, 2.2, coreC2);
      // Pelvic rock plate
      poly([[24, 45 + rumble], [44, 45 + rumble], [42, 50 + rumble], [26, 50 + rumble]], ROCK[1]);
      seg(27, 46 + rumble, 41, 46 + rumble, LAVA[2]);
    });

    // Huge jagged boulder pauldrons (shoulders)
    part(() => {
      poly([[11, 25 + rumble], [22, 22 + rumble], [24, 32 + rumble], [14, 34 + rumble], [10, 29 + rumble]], sph(16, 27 + rumble, 8, 7, ROCK));
      seg(13, 25 + rumble, 20, 23 + rumble, ROCK[4]);
      seg(16, 28 + rumble, 18, 33 + rumble, LAVA[2]);
      poly([[46, 22 + rumble], [57, 25 + rumble], [58, 29 + rumble], [54, 34 + rumble], [44, 32 + rumble]], sph(51, 27 + rumble, 8, 7, ROCK));
      seg(48, 23 + rumble, 55, 25 + rumble, ROCK[3]);
      seg(51, 28 + rumble, 49, 33 + rumble, LAVA[2]);
    });

    // Massive floating/jointed forearm rock fists heaving up & down!
    part(() => {
      // Magma elbow link left
      ell(14, 36 + Math.round(fistL * 0.5), 3.2, 3.0, coreC1);
      // Left huge rock fist
      poly([
        [6, 38 + fistL], [18, 36 + fistL], [20, 48 + fistL],
        [15, 53 + fistL], [7, 52 + fistL], [5, 45 + fistL]
      ], sph(11, 43 + fistL, 9, 9, ROCK));
      seg(8, 38 + fistL, 16, 37 + fistL, ROCK[4]);
      // Glowing magma knuckle cracks!
      seg(8, 46 + fistL, 17, 45 + fistL, LAVA[2]);
      dot(12, 46 + fistL, coreC2);
      seg(11, 47 + fistL, 10, 51 + fistL, LAVA[1]);
      seg(15, 47 + fistL, 15, 51 + fistL, LAVA[1]);
    });
    part(() => {
      // Magma elbow link right
      ell(54, 36 + Math.round(fistR * 0.5), 3.2, 3.0, coreC1);
      // Right huge rock fist
      poly([
        [50, 36 + fistR], [62, 38 + fistR], [63, 45 + fistR],
        [61, 52 + fistR], [53, 53 + fistR], [48, 48 + fistR]
      ], sph(55, 43 + fistR, 9, 9, ROCK));
      seg(52, 37 + fistR, 60, 38 + fistR, ROCK[3]);
      seg(51, 45 + fistR, 60, 46 + fistR, LAVA[2]);
      dot(56, 46 + fistR, coreC2);
      seg(53, 47 + fistR, 54, 51 + fistR, LAVA[1]);
      seg(58, 47 + fistR, 57, 51 + fistR, LAVA[1]);
    });

    // Craggy boulder head with fiery crown & blazing slit-eyes!
    part(() => {
      poly([
        [25, 25 + rumble], [24, 16 + rumble], [28, 12 + rumble],
        [34, 14 + rumble], [40, 12 + rumble], [44, 16 + rumble],
        [43, 25 + rumble], [34, 28 + rumble]
      ], sph(33, 19 + rumble, 11, 8, ROCK));
      seg(26, 15 + rumble, 29, 13 + rumble, ROCK[4]);
      seg(39, 13 + rumble, 42, 16 + rumble, ROCK[3]);
      // Fiery magma crown cracks
      seg(28, 13 + rumble, 30, 17 + rumble, LAVA[2]);
      seg(39, 14 + rumble, 37, 17 + rumble, LAVA[2]);
      // Blazing fierce yellow-white slit eyes!
      poly([[26, 19 + rumble], [32, 21 + rumble], [31, 23 + rumble], [26, 22 + rumble]], coreC1);
      dot(28, 21 + rumble, "#ffffff"); dot(29, 21 + rumble, LAVA[4]);
      poly([[42, 19 + rumble], [36, 21 + rumble], [37, 23 + rumble], [42, 22 + rumble]], coreC1);
      dot(39, 21 + rumble, "#ffffff"); dot(40, 21 + rumble, LAVA[4]);
    });

    // Rising glowing ember sparks drifting from shoulder cracks!
    const embers = [
      [14, 22, 0], [21, 18, 14], [50, 21, 8], [55, 19, 22], [44, 15, 32]
    ];
    for (const [bx, by, off] of embers) {
      const t = (f + off) % 24;
      if (t < 16) {
        const ey = by - Math.floor(t * 0.55);
        const ex = bx + Math.round(Math.sin(t * 0.5 + off) * 2);
        if (ey >= 10) {
          dot(ex, ey, t < 7 ? "#fffad0" : t < 12 ? LAVA[3] : LAVA[1]);
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_flame_golem_16bit;
},
function(){
const mon_forest_sprite_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function cap(ax, ay, bx, by, r0, r1, col) {
    const R = Math.max(r0, r1) + 0.5, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(ay, by) - R); y <= Math.ceil(Math.max(ay, by) + R); y++) {
      for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.ceil(Math.max(ax, bx) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L));
        const ex = x - ax - t * dx, ey = y - ay - t * dy, w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) dot(x, y, col);
      }
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.16 + 0.84 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }
  function star(cx, cy, r, col, rim) {
    if (r < 1) return;
    part(() => {
      for (let i = -r; i <= r; i++) { dot(cx + i, cy, col); dot(cx, cy + i, col); }
      dot(cx, cy, "#ffffff");
    }, rim ? c32(rim) : null);
  }

  const WING = ["#30845c", "#58c47a", "#9cf09c", "#d8ffbe", "#f4ffe8"];
  const LEAF = ["#1f5c30", "#348a3e", "#58be50", "#96e46a", "#cef894"];
  const SKIN = ["#d49276", "#f2b89c", "#ffd8c2", "#ffece0"];
  const HAIR = ["#7e5a1e", "#c28e2c", "#e8be48", "#fff098"];
  const PINK = ["#c4567e", "#f488aa", "#ffd0de"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 48;
    const hoverY = Math.round(Math.sin(ph) * 3.0);
    const hoverX = Math.round(Math.sin(ph * 2) * 1.4);
    const flap = Math.sin(f * Math.PI / 4); // brisk fluttering leaf wings!
    const spread = Math.round(flap * 5.0);
    const blink = (f === 28 || f === 29);

    const cx = 33 + hoverX;
    const cy = 28 + hoverY;

    // Translucent soft fairy-green shadow far below
    ell(33, 61, Math.round(9 - hoverY * 0.5), 1.8, "#a8baa6");

    // Four translucent-feeling veined LEAF WINGS fanning left & right!
    part(() => {
      const tipX = 18 + Math.round(flap * 4.5);
      const liftY = -Math.round(flap * 3.0);
      // Upper left leaf wing
      poly([
        [cx - 3, cy + 7], [cx - 10, cy - 5 + liftY], [cx - tipX - 4, cy - 9 + liftY],
        [cx - tipX - 2, cy + 1], [cx - 11, cy + 10]
      ], sph(cx - 12, cy - 1 + liftY, 12, 10, WING));
      seg(cx - 4, cy + 7, cx - tipX - 1, cy - 5 + liftY, WING[0]);
      seg(cx - 10, cy + 2, cx - 15, cy + 2, WING[4]);
      // Lower left leaf wing
      poly([
        [cx - 3, cy + 10], [cx - 14 - Math.round(flap * 2.5), cy + 11],
        [cx - 17 - Math.round(flap * 2.5), cy + 20], [cx - 9, cy + 21], [cx - 2, cy + 14]
      ], sph(cx - 10, cy + 15, 9, 7, WING));
      seg(cx - 4, cy + 11, cx - 14 - Math.round(flap * 2.5), cy + 18, WING[0]);

      // Upper right leaf wing
      poly([
        [cx + 3, cy + 7], [cx + 10, cy - 5 + liftY], [cx + tipX + 4, cy - 9 + liftY],
        [cx + tipX + 2, cy + 1], [cx + 11, cy + 10]
      ], sph(cx + 12, cy - 1 + liftY, 12, 10, WING));
      seg(cx + 4, cy + 7, cx + tipX + 1, cy - 5 + liftY, WING[0]);
      seg(cx + 10, cy + 2, cx + 15, cy + 2, WING[4]);
      // Lower right leaf wing
      poly([
        [cx + 3, cy + 10], [cx + 14 + Math.round(flap * 2.5), cy + 11],
        [cx + 17 + Math.round(flap * 2.5), cy + 20], [cx + 9, cy + 21], [cx + 2, cy + 14]
      ], sph(cx + 10, cy + 15, 9, 7, WING));
      seg(cx + 4, cy + 11, cx + 14 + Math.round(flap * 2.5), cy + 18, WING[0]);

      // Crisp inner highlight veins (shimmering!)
      dot(cx - 12, cy - 2 + liftY, "#ffffff");
      dot(cx + 12, cy - 2 + liftY, "#ffffff");
    }, c32("#236044"));

    // Flowing golden wavy back hair
    part(() => {
      ell(cx, cy - 1, 11.4, 9.2, HAIR[1]);
      poly([
        [cx - 11, cy + 2], [cx - 13, cy + 11 - Math.round(spread * 0.2)], [cx - 7, cy + 9]
      ], HAIR[0]);
      poly([
        [cx + 11, cy + 2], [cx + 13, cy + 11 - Math.round(spread * 0.2)], [cx + 7, cy + 9]
      ], HAIR[0]);
    });

    // Dangling barefoot sprite legs!
    part(() => {
      cap(cx - 3, cy + 21, cx - 5, cy + 27, 2.0, 1.5, SKIN[2]);
      cap(cx + 3, cy + 21, cx + 2, cy + 28, 2.0, 1.5, SKIN[1]);
      dot(cx - 5, cy + 28, SKIN[3]); dot(cx + 2, cy + 29, SKIN[2]);
    });

    // Layered overlapping petal/leaf dress with scalloped lime tips!
    part(() => {
      // Skirt back petals
      const skSway = Math.round(Math.sin(ph - 0.8) * 1.4);
      poly([
        [cx - 6, cy + 10], [cx + 6, cy + 10], [cx + 11 + skSway, cy + 21],
        [cx + 6 + skSway, cy + 24], [cx + 2, cy + 20], [cx - 2, cy + 24],
        [cx - 7 + skSway, cy + 23], [cx - 11 + skSway, cy + 20]
      ], sph(cx - 1, cy + 16, 11, 9, LEAF));
      // Individual scalloped leaf vein highlights
      seg(cx - 4, cy + 12, cx - 7 + skSway, cy + 21, LEAF[4]);
      seg(cx + 1, cy + 12, cx + 2, cy + 20, LEAF[4]);
      seg(cx + 4, cy + 12, cx + 7 + skSway, cy + 21, LEAF[3]);
      // Petal sash collar & tiny golden dewdrop clasp
      ell(cx, cy + 10, 6.2, 2.3, LEAF[3]);
      dot(cx, cy + 10, "#fff098");
    }, c32("#1c4a28"));

    // Adorable smiling sprite face & leaf-bud flower crown!
    part(() => {
      ell(cx, cy - 2, 8.8, 8.0, sph(cx - 2, cy - 4, 9.5, 8.5, SKIN));
      box(cx - 7, cy, 3, 2, "#f89aaa");
      box(cx + 4, cy, 3, 2, "#f89aaa");
      if (blink) {
        seg(cx - 5, cy - 2, cx - 2, cy - 2, K);
        seg(cx + 2, cy - 2, cx + 5, cy - 2, K);
      } else {
        box(cx - 5, cy - 4, 3, 4, K); dot(cx - 5, cy - 3, "#ffffff"); dot(cx - 4, cy - 1, "#58e070");
        box(cx + 2, cy - 4, 3, 4, K); dot(cx + 2, cy - 3, "#ffffff"); dot(cx + 3, cy - 1, "#58e070");
      }
      // Joyful gentle smile
      seg(cx - 1, cy + 2, cx + 1, cy + 2, "#a44658");
      dot(cx - 2, cy + 1, "#c46874"); dot(cx + 2, cy + 1, "#c46874");
      // Sunny golden bangs
      poly([
        [cx - 9, cy - 6], [cx + 9, cy - 6], [cx + 8, cy - 1],
        [cx + 6, cy - 4], [cx + 2, cy - 2], [cx, cy - 6],
        [cx - 3, cy - 2], [cx - 6, cy - 4], [cx - 8, cy - 1]
      ], HAIR[2]);
      seg(cx - 6, cy - 7, cx - 2, cy - 8, HAIR[3]);
      seg(cx + 2, cy - 8, cx + 6, cy - 7, HAIR[3]);
    });

    // Cute green leaf-cap & tiny pink forest blossom crown!
    part(() => {
      // Curved twin leaf crown
      poly([[cx - 9, cy - 8], [cx - 3, cy - 15], [cx + 2, cy - 11], [cx - 4, cy - 7]], LEAF[2]);
      poly([[cx + 9, cy - 8], [cx + 4, cy - 16], [cx - 1, cy - 11], [cx + 5, cy - 7]], LEAF[3]);
      seg(cx - 6, cy - 11, cx - 1, cy - 10, LEAF[4]);
      // Cute pink flower bud on left side
      ell(cx - 6, cy - 9, 2.8, 2.4, PINK[1]);
      dot(cx - 7, cy - 10, PINK[2]); dot(cx - 6, cy - 9, "#fff098");
    }, c32("#1c4a28"));

    // Little arms & glowing forest dandelion/acorn wand!
    part(() => {
      cap(cx - 6, cy + 10, cx - 10, cy + 13, 2.0, 1.7, SKIN[2]);
      cap(cx + 6, cy + 10, cx + 11, cy + 8, 2.0, 1.7, SKIN[2]);
    });
    part(() => {
      seg(cx + 11, cy + 9, cx + 18, cy - 1, "#6c4a22", 1);
      ell(cx + 19, cy - 2, 2.6, 2.6, "#fff298");
      dot(cx + 19, cy - 2, "#ffffff");
    }, c32("#4e6a26"));

    // Drifting sparkling golden-mint fairy dust particles!
    const dust = [
      [11, 20, 0, "#fff49c"], [55, 16, 8, "#a8ffba"],
      [15, 44, 16, "#ffe680"], [52, 46, 24, "#b8ffd0"],
      [25, 50, 32, "#fff49c"], [46, 36, 40, "#fff49c"]
    ];
    for (const [bx, by, off, col] of dust) {
      const t = (f + off) % 24;
      if (t < 15) {
        const y = by + Math.floor(t * 0.4);
        const x = bx + Math.round(Math.sin(t * 0.5 + off) * 1.4);
        const r = t > 3 && t < 10 ? 2 : 1;
        star(x, y, r, col, "#3a7048");
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_forest_sprite_16bit;
},
function(){
const mon_baby_dragon_green_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.46 * u - 0.54 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }
  function windRing(cx, cy, rx, ry, col1, col2) {
    part(() => {
      const steps = Math.max(18, Math.ceil(Math.max(rx, ry) * 7));
      for (let i = 0; i < steps; i++) {
        const a = i / steps * Math.PI * 2;
        dot(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, i % 3 === 0 ? col2 : col1);
      }
    }, c32("#3b8a9c"));
  }

  const EM = ["#164e36", "#227a48", "#34b058", "#62d672", "#aef294"];
  const BELLY = ["#b87c20", "#e6b438", "#ffe064", "#fff4a8"];
  const HORN = ["#8f7454", "#c4a87e", "#ead8b8", "#fff6e0"];
  const MEMB = ["#9ec46a", "#cae688", "#eef8b4"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 24;
    const flap = Math.sin(ph);
    const liftY = Math.round(-flap * 6.5);
    const hop = Math.round(flap * 1.4);
    const tailWag = Math.round(Math.sin(ph - 0.9) * 2.5);
    const blink = (f === 36 || f === 37);

    // Shadow
    ell(29, 61, 14, 2.5, "#8da896");

    // Back far emerald wing!
    part(() => {
      poly([
        [27, 36 + hop], [17, 22 + liftY], [9, 26 + liftY],
        [15, 36 + Math.round(liftY * 0.5)], [24, 41 + hop]
      ], MEMB[0]);
      seg(27, 36 + hop, 17, 22 + liftY, EM[1], 2);
      seg(17, 22 + liftY, 9, 26 + liftY, EM[2], 1);
    });

    // Curled plump dragon tail with cute leaf/spade tip wagging behind!
    part(() => {
      poly([
        [23, 47 + hop], [14, 52 + hop], [8, 47 + hop + tailWag],
        [12, 42 + hop + tailWag], [15, 47 + hop + tailWag], [24, 55 + hop]
      ], sph(15, 50 + hop, 10, 7, EM));
      // Little yellow tail underside ridge
      seg(15, 53 + hop, 22, 54 + hop, BELLY[1]);
      // Cute spade tip
      poly([[7, 45 + hop + tailWag], [12, 40 + hop + tailWag], [12, 48 + hop + tailWag]], EM[3]);
    });

    // Plump sitting emerald body & warm ribbed yellow belly!
    part(() => {
      ell(29, 44 + hop, 11.2, 11.0, sph(26, 41 + hop, 12, 12, EM));
      // Scale arc highlights on back
      dot(22, 41 + hop, EM[4]); dot(20, 44 + hop, EM[3]); dot(23, 46 + hop, EM[1]);
      // Warm yellow ribbed belly patch
      ell(33, 46 + hop, 6.4, 8.2, sph(31, 44 + hop, 7, 9, BELLY));
      seg(28, 42 + hop, 38, 42 + hop, BELLY[0]);
      seg(27, 46 + hop, 38, 46 + hop, BELLY[0]);
      seg(29, 50 + hop, 37, 50 + hop, BELLY[0]);
    });

    // Sturdy little clawed feet & tiny arms!
    part(() => {
      // Back far leg
      ell(36, 55, 4.4, 3.2, EM[1]);
      dot(39, 56, HORN[3]); dot(40, 54, HORN[3]);
      // Front chubby thigh & clawed foot
      ell(24, 52 + Math.round(hop * 0.5), 5.6, 4.8, sph(22, 50 + Math.round(hop * 0.5), 6, 5, EM));
      ell(28, 57, 5.2, 3.2, EM[2]);
      dot(32, 58, HORN[3]); dot(33, 56, HORN[3]); dot(31, 56, HORN[2]);
      // Cute tiny front arm reaching forward
      ell(36, 42 + hop, 3.8, 2.5, EM[3]);
      dot(39, 42 + hop, HORN[3]);
    });

    // Prominent foreground flapping emerald wing!
    part(() => {
      const wy = 24 + liftY;
      poly([
        [24, 38 + hop], [12, wy - 2], [6, wy + 7], [11, wy + 13], [16, wy + 10], [22, 42 + hop]
      ], sph(14, wy + 5, 10, 9, MEMB));
      // Thick emerald wing frame & rib bones
      seg(24, 38 + hop, 12, wy - 2, EM[2], 2);
      seg(12, wy - 2, 6, wy + 7, EM[2], 2);
      seg(12, wy - 2, 11, wy + 12, EM[1], 1);
      seg(12, wy - 2, 16, wy + 9, EM[1], 1);
      dot(12, wy - 2, HORN[3]);
      dot(10, wy + 3, MEMB[2]);
    });

    // Expressive adorable Baby Dragon Head with ivory horns & snout!
    part(() => {
      // Back ivory horn
      poly([[34, 17 + hop], [39, 9 + hop], [42, 11 + hop], [38, 19 + hop]], sph(37, 13 + hop, 5, 5, HORN));
      // Front ivory horn
      poly([[27, 18 + hop], [23, 9 + hop], [28, 11 + hop], [31, 18 + hop]], sph(26, 13 + hop, 5, 5, HORN));
      dot(24, 10 + hop, HORN[3]); dot(40, 10 + hop, HORN[3]);
      // Cute emerald ridge crest spines down back of head
      poly([[23, 21 + hop], [18, 22 + hop], [22, 26 + hop]], BELLY[2]);
      poly([[21, 27 + hop], [17, 29 + hop], [22, 32 + hop]], BELLY[1]);
      // Friendly rounded head & stubby snout pointing right!
      ell(31, 26 + hop, 10.2, 8.8, sph(28, 23 + hop, 11, 9.5, EM));
      ell(40, 29 + hop, 5.8, 4.6, sph(38, 27 + hop, 6, 5, EM));
      // Nostril & cheerful tiny fang smile!
      dot(43, 27 + hop, EM[0]);
      seg(36, 31 + hop, 44, 30 + hop, EM[0]);
      dot(40, 31 + hop, "#ffffff");
      // Big warm glossy dragon eye!
      if (blink) {
        seg(30, 24 + hop, 35, 24 + hop, K, 2);
      } else {
        ell(32, 24 + hop, 3.6, 4.0, K);
        dot(31, 22 + hop, "#ffffff"); dot(32, 22 + hop, "#e8fff0");
        dot(33, 26 + hop, "#ffb83c"); dot(32, 26 + hop, "#ffe878");
      }
      // Subtle cheek highlight & scale glint
      dot(26, 20 + hop, EM[4]); dot(28, 19 + hop, EM[4]);
      ell(27, 29 + hop, 2.2, 1.5, "#60d484");
    });

    // Puffing cute swirling wind rings blowing rightward from dragon snout!
    const wt1 = (f + 4) % 24;
    if (wt1 < 18) {
      const wx = 47 + Math.floor(wt1 * 0.72);
      const wy = 28 + hop - Math.round(Math.sin(wt1 * 0.35) * 2.5);
      const rx = 2.0 + wt1 * 0.14;
      const ry = 3.0 + wt1 * 0.24;
      if (wx + rx < 64) windRing(wx, wy, rx, ry, "#9cecff", "#ffffff");
    }
    const wt2 = (f + 16) % 24;
    if (wt2 < 16) {
      const wx = 47 + Math.floor(wt2 * 0.7);
      const wy = 31 + hop + Math.round(Math.sin(wt2 * 0.35) * 2.0);
      const rx = 1.6 + wt2 * 0.11;
      const ry = 2.4 + wt2 * 0.19;
      if (wx + rx < 64) windRing(wx, wy, rx, ry, "#b4f8dc", "#ffffff");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_baby_dragon_green_16bit;
},
function(){
const mon_eye_bat_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const tmp = new Uint32Array(N * N);
  const colCache = {};
  let cur = main, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(hex) {
    let v = colCache[hex];
    if (v !== undefined) return v;
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | ((n >> 16) & 255)) >>> 0;
    colCache[hex] = v;
    return v;
  }
  const CK = c32(K);

  function dot(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x > N - 3 || y > N - 3) return;
    const v = typeof col === "number" ? col : typeof col === "string" ? c32(col) : col(x, y);
    if (!v) return;
    cur[y * N + x] = v;
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  function box(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col);
  }
  function ell(cx, cy, rx, ry, col) {
    const a = rx + 0.35, b = ry + 0.35;
    for (let y = Math.ceil(cy - b); y <= cy + b; y++) {
      const v = (y - cy) / b, s = a * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(cx - s); x <= cx + s; x++) dot(x, y, col);
    }
  }
  function poly(pts, col) {
    let lo = 999, hi = -999;
    for (const q of pts) { if (q[1] < lo) lo = q[1]; if (q[1] > hi) hi = q[1]; }
    for (let y = Math.round(lo); y <= Math.round(hi); y++) {
      const sy = y + 0.01, xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) dot(x, y, col);
      }
    }
  }
  function seg(ax, ay, bx, by, col, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (w <= 1) dot(x, y, col);
      else ell(x, y, (w - 1) * 0.5, (w - 1) * 0.5, col);
    }
  }
  function part(fn, edge = CK) {
    cur = tmp; x0 = y0 = N; x1 = y1 = 0;
    fn();
    cur = main;
    if (x1 < x0) return;
    if (edge) {
      const lx = Math.max(1, x0 - 1), rx = Math.min(N - 2, x1 + 1);
      const ly = Math.max(1, y0 - 1), ry = Math.min(N - 2, y1 + 1);
      for (let y = ly; y <= ry; y++) {
        for (let x = lx; x <= rx; x++) {
          const i = y * N + x;
          if (!tmp[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - N] || tmp[i + N])) main[i] = edge;
        }
      }
    }
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const i = y * N + x;
        if (tmp[i]) { main[i] = tmp[i]; tmp[i] = 0; }
      }
    }
  }
  function sph(cx, cy, rx, ry, ramp) {
    const cs = ramp.map(c32);
    return (x, y) => {
      const u = (x - cx) / rx, v = (y - cy) / ry;
      const z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
      const l = 0.14 + 0.86 * Math.max(0, -0.45 * u - 0.55 * v + 0.70 * z);
      return cs[Math.max(0, Math.min(cs.length - 1, Math.floor(l * cs.length)))];
    };
  }

  const FUR = ["#2a1842", "#482a6e", "#6e449e", "#9a6cd0", "#ccaaf2"];
  const WING = ["#301a4a", "#562f82", "#8450b8", "#b482e2"];
  const EYE = ["#9c5e0e", "#d6941a", "#f8c830", "#ffe86c", "#fff8b8"];
  const EAR_IN = ["#9c4c78", "#de7aa6", "#ffb8d4"];

  function drawScene(f) {
    const ph = f * Math.PI * 2 / 24;
    const flap = Math.sin(ph); // -1..1 energetic wing flap
    const hover = Math.round(-flap * 2.8);
    const tipY = Math.round(flap * -12.0);
    const span = Math.round(28 - Math.abs(flap) * 3.0);
    const cx = 34, cy = 34 + hover;

    // Playful darting eye gaze (left -> upper-right -> right -> lower-left -> center)
    const lookPts = [
      [0, 0], [-3, 0], [-3, -1], [0, -1], [3, -2], [3, 0], [2, 2], [-2, 2]
    ];
    const lp = lookPts[Math.floor(f / 6) % lookPts.length];
    const blink = (f === 44 || f === 45);

    // Subtle tiny floating ground shadow far below
    ell(34, 59, Math.round(10 + flap * 1.5), 1.8, "#a8a0be");

    // Left scalloped webbed purple bat wing!
    part(() => {
      const wx = cx - span;
      const wy = cy - 4 + tipY;
      poly([
        [cx - 10, cy - 3], [cx - 18, cy - 11 + Math.round(tipY * 0.7)],
        [wx, wy], [wx + 4, wy + 12], [cx - 18, cy + 9 + Math.round(tipY * 0.35)],
        [cx - 10, cy + 6]
      ], sph(cx - 18, cy + Math.round(tipY * 0.3), 12, 10, WING));
      // Thick top wing arm bone & scalloped finger ribs
      seg(cx - 10, cy - 3, cx - 18, cy - 11 + Math.round(tipY * 0.7), FUR[1], 2);
      seg(cx - 18, cy - 11 + Math.round(tipY * 0.7), wx, wy, FUR[2], 2);
      seg(cx - 18, cy - 11 + Math.round(tipY * 0.7), wx + 4, wy + 11, FUR[0]);
      seg(cx - 18, cy - 11 + Math.round(tipY * 0.7), cx - 18, cy + 8 + Math.round(tipY * 0.35), FUR[0]);
      // Wing claw tip & bright highlight membrane
      dot(cx - 18, cy - 12 + Math.round(tipY * 0.7), "#e6d8f8");
      dot(cx - 16, cy - 3 + Math.round(tipY * 0.4), WING[3]);
    });

    // Right scalloped webbed purple bat wing!
    part(() => {
      const wx = cx + span;
      const wy = cy - 4 + tipY;
      poly([
        [cx + 10, cy - 3], [cx + 18, cy - 11 + Math.round(tipY * 0.7)],
        [wx, wy], [wx - 4, wy + 12], [cx + 18, cy + 9 + Math.round(tipY * 0.35)],
        [cx + 10, cy + 6]
      ], sph(cx + 18, cy + Math.round(tipY * 0.3), 12, 10, WING));
      seg(cx + 10, cy - 3, cx + 18, cy - 11 + Math.round(tipY * 0.7), FUR[1], 2);
      seg(cx + 18, cy - 11 + Math.round(tipY * 0.7), wx, wy, FUR[2], 2);
      seg(cx + 18, cy - 11 + Math.round(tipY * 0.7), wx - 4, wy + 11, FUR[0]);
      seg(cx + 18, cy - 11 + Math.round(tipY * 0.7), cx + 18, cy + 8 + Math.round(tipY * 0.35), FUR[0]);
      dot(cx + 18, cy - 12 + Math.round(tipY * 0.7), "#e6d8f8");
      dot(cx + 16, cy - 3 + Math.round(tipY * 0.4), WING[3]);
    });

    // Tiny dangling bat feet peeking underneath fuzzy torso
    part(() => {
      seg(cx - 5, cy + 12, cx - 6, cy + 16, FUR[0], 2);
      dot(cx - 7, cy + 17, "#d8c6ee"); dot(cx - 5, cy + 17, "#d8c6ee");
      seg(cx + 5, cy + 12, cx + 6, cy + 16, FUR[0], 2);
      dot(cx + 5, cy + 17, "#d8c6ee"); dot(cx + 7, cy + 17, "#d8c6ee");
    });

    // Perky pointed bat ears with soft pink inner lining!
    part(() => {
      poly([[cx - 12, cy - 7], [cx - 14, cy - 20], [cx - 4, cy - 12]], sph(cx - 10, cy - 12, 5, 8, FUR));
      poly([[cx - 11, cy - 9], [cx - 12, cy - 17], [cx - 6, cy - 12]], EAR_IN[1]);
      dot(cx - 11, cy - 15, EAR_IN[2]);

      poly([[cx + 12, cy - 7], [cx + 14, cy - 20], [cx + 4, cy - 12]], sph(cx + 10, cy - 12, 5, 8, FUR));
      poly([[cx + 11, cy - 9], [cx + 12, cy - 17], [cx + 6, cy - 12]], EAR_IN[1]);
      dot(cx + 11, cy - 15, EAR_IN[2]);
    });

    // Plump fuzzy round violet bat body with tufts & cheek fur!
    part(() => {
      ell(cx, cy, 13.8, 13.2, sph(cx - 3, cy - 3, 14, 13.5, FUR));
      // Cute fluffy fur crown & bottom spikes
      poly([[cx - 3, cy - 12], [cx, cy - 17], [cx + 3, cy - 12]], FUR[3]);
      poly([[cx - 6, cy + 11], [cx - 3, cy + 15], [cx, cy + 12], [cx + 3, cy + 15], [cx + 6, cy + 11]], FUR[1]);
      dot(cx - 8, cy - 8, FUR[4]); dot(cx - 6, cy - 9, FUR[4]);
      // Tiny cheeky fang peeking below eye!
      seg(cx - 4, cy + 10, cx + 4, cy + 10, "#1c0e28");
      poly([[cx - 3, cy + 10], [cx - 1, cy + 10], [cx - 2, cy + 13]], "#ffffff");
      poly([[cx + 1, cy + 10], [cx + 3, cy + 10], [cx + 2, cy + 13]], "#ffffff");
    });

    // HUGE iconic glossy golden-yellow single EYE with rolling pupil!
    part(() => {
      if (blink) {
        ell(cx, cy, 9.6, 8.8, FUR[2]);
        seg(cx - 9, cy + 1, cx + 9, cy + 1, K, 2);
        seg(cx - 7, cy - 1, cx + 7, cy - 1, FUR[4]);
      } else {
        // Thick eyelid outer crease & huge golden-yellow sclera!
        ell(cx, cy - 1, 9.6, 9.2, sph(cx - 3, cy - 4, 10, 10, EYE));
        // Soft warm iris gradient ring inside eye
        const px = cx + lp[0], py = cy - 1 + lp[1];
        ell(px, py, 4.0, 5.2, "#4d2318");
        ell(px, py, 2.8, 4.2, K);
        // Glossy white highlight reflections!
        ell(cx - 3, cy - 5, 2.6, 2.0, "#ffffff");
        dot(px - 1, py - 2, "#ffffff");
        dot(px + 1, py + 2, "#ffe86c");
      }
    }, CK);

    // Subtle crisp flap motion lines when wings sweep down/up fast!
    if (Math.abs(flap) > 0.72) {
      const ly = flap > 0 ? cy + 8 : cy - 12;
      seg(cx - 26, ly, cx - 22, ly + (flap > 0 ? 3 : -3), "#d4c4ee");
      seg(cx + 26, ly, cx + 22, ly + (flap > 0 ? 3 : -3), "#d4c4ee");
    }
  }

  return function(frame = 0) {
    main.fill(0);
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    drawScene(f);
    out.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_eye_bat_16bit;
}
]);
