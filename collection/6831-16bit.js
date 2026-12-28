window.pixelBatch("6831-16bit",[
function(){
const stone_herb_greenhouse_16bit = (() => {
  // ガラス屋根の小さな石造り温室 12fps・48コマ
  const N = 68;
  const P = {
    K: "#251728",
    W: "#ffffff",
    F0: "#adb8c4", F1: "#cfd8e0", F2: "#ebf1f5", F3: "#f9fcff",
    ST0: "#47434d", ST1: "#68626e", ST2: "#8a828f", ST3: "#aea5b0", ST4: "#cfc6cf",
    M0: "#36313b",
    G0: "#557d99", G1: "#8ab8d4", G2: "#bfe1f2", G3: "#e8f7ff",
    L0: "#1e4a2b", L1: "#2f7038", L2: "#4b9e44", L3: "#78c752", L4: "#b1e876",
    PT0: "#6e3222", PT1: "#ab5130", PT2: "#d67b4d",
    FL0: "#d63b4b", FL1: "#ff7a8a", FL2: "#ffe054",
    D0: "#855a30", D1: "#c79046", D2: "#ffe07d",
    GR0: "#4a7338", GR1: "#6c9e44"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const STONE = [C.ST0, C.ST1, C.ST2, C.ST3, C.ST4];
  const LEAF = [C.L0, C.L1, C.L2, C.L3, C.L4];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.35) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x, y + 1, c); }
    }
  }
  function poly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function stoneBlock(x, y, w, h, seed) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const edge = i === 0 || j === 0 || i === w - 1 || j === h - 1;
        if (edge) { px(x + i, y + j, C.M0); continue; }
        const l = 0.56 - (i / w) * 0.25 - (j / h) * 0.22 + ((seed * 17) % 5 - 2) * 0.06;
        const col = pick(STONE, l, x + i, y + j, 0.35);
        px(x + i, y + j, i === 1 && j === 1 ? C.ST4 : col);
      }
    }
  }
  function plantCluster(cx, cy, r, sway, seed) {
    oval(cx + sway * 0.5, cy, r, r * 0.85, (x, y, u, v) => {
      const l = 0.54 - u * 0.22 - v * 0.42 + Math.sin(x * 0.9 + seed) * 0.14;
      return pick(LEAF, l, x, y, 0.45);
    });
  }

  function drawScene(f) {
    const a = (f / 48) * Math.PI * 2;
    const sway = Math.sin(a) * 0.85;
    const sheen = -10 + (f / 48) * 62;

    // Tiny base footing grass tufts grounding the stone greenhouse
    part(() => {
      for (const [gx, gy] of [[10, 56], [56, 54], [48, 56], [19, 57]]) {
        px(gx, gy, C.GR0); px(gx + 1, gy - 1, C.GR1); px(gx + 2, gy, C.GR0);
      }
    }, C.K, 1);

    // Main greenhouse 3/4 geometry:
    // Front wall: x=10..38, eave y=31, stone top y=45, bottom y=56
    // Side wall: x=38..58, front bottom (38,56) -> back bottom (58,52), eave (38,31) -> (58,28)
    // Gable peak front: (24, 15), ridge back: (45, 13)

    // Back transparent interior backdrop & roof inside panes
    part(() => {
      // Side glass wall backdrop (lighter so vivid interior herbs shine clearly!)
      poly([[38, 31], [58, 28], [58, 41], [38, 45]], (x, y) => {
        const g = (y - 28) / 17;
        return g < 0.4 ? C.G2 : C.G1;
      });
      // Front glass gable + upper wall backdrop
      poly([[10, 31], [24, 15], [38, 31], [38, 45], [10, 45]], (x, y) => {
        return y < 24 ? C.G3 : y < 34 ? C.G2 : C.G1;
      });
      // Sloped right roof glass interior
      poly([[24, 15], [45, 13], [59, 28], [38, 31]], (x, y) => {
        const d = (x + y * 0.7) - (sheen + 28);
        if (Math.abs(d) < 2.2) return C.W;
        if (Math.abs(d) < 5.0) return C.G3;
        return pick([C.G1, C.G2, C.G3], 0.55 - (y - 13) * 0.02, x, y, 0.25);
      });
    }, C.K, 1);

    // Lush vivid green herbs, vines, terracotta pots visible clearly through glass!
    // Drawn behind front white mullions
    plantCluster(15, 39, 5.8, sway, 1);
    plantCluster(22, 33, 5.2, -sway * 0.8, 2);
    plantCluster(33, 38, 5.6, sway, 3);
    plantCluster(45, 36, 6.8, sway * 0.9, 4);
    plantCluster(53, 34, 5.4, -sway * 0.7, 5);
    plantCluster(26, 25, 4.4, sway * 0.6, 6);
    // Tiny terracotta pots & blossoms on interior shelf
    for (const [px0, py0] of [[15, 43], [32, 42], [44, 40], [51, 39]]) {
      poly([[px0 - 2, py0], [px0 + 2, py0], [px0 + 1, py0 + 2], [px0 - 1, py0 + 2]], (x) => x < px0 ? C.PT2 : C.PT0);
    }
    // Cute tiny blooming red/gold flowers peeking inside
    px(15 + Math.round(sway * 0.5), 35, C.FL0); px(16 + Math.round(sway * 0.5), 34, C.FL1); px(14 + Math.round(sway * 0.5), 34, C.FL1);
    px(45 + Math.round(sway * 0.5), 31, C.FL2); px(44 + Math.round(sway * 0.5), 32, C.FL0); px(46 + Math.round(sway * 0.5), 32, C.FL1);
    px(33 - Math.round(sway * 0.5), 34, C.FL2); px(34 - Math.round(sway * 0.5), 35, C.FL0);
    px(52 + Math.round(sway * 0.5), 31, C.FL1);

    // Subtle crisp glass sheen stripes sliding across front glass panels
    for (let y = 18; y < 44; y++) {
      for (let x = 11; x < 37; x++) {
        if (y < 31 && Math.abs(x - 24) > (y - 15) * 0.85) continue;
        const d = (x + y * 0.65) - (sheen + 18);
        if (d > 0 && d < 2.1 && ((x + y) & 1) === 0) px(x, y, C.G3);
      }
    }

    // White delicate glass frame mullions & roof cresting
    part(() => {
      // Front vertical mullions
      for (const mx of [10, 17, 31, 38]) seg(mx, mx === 10 || mx === 38 ? 31 : 23, mx, 45, mx === 38 ? C.F1 : C.F2, 2);
      // Center gable mullion
      seg(24, 15, 24, 31, C.F3, 2);
      // Front horizontal rails
      seg(10, 31, 38, 31, C.F3, 2);
      seg(10, 38, 38, 38, C.F2, 1);
      seg(10, 44, 38, 44, C.F1, 2);
      // Side vertical mullions
      for (const [mx, top, bot] of [[44, 30, 44], [51, 29, 42], [58, 28, 41]]) {
        seg(mx, top, mx, bot, C.F1, 2);
      }
      // Side horizontal rails
      seg(38, 31, 58, 28, C.F2, 2);
      seg(38, 38, 58, 34, C.F1, 1);
      seg(38, 44, 58, 41, C.F0, 2);
      // Roof sloped mullions
      seg(24, 15, 10, 31, C.F3, 2);
      seg(24, 15, 38, 31, C.F3, 2);
      seg(31, 14, 45, 30, C.F2, 1);
      seg(38, 13.5, 52, 29, C.F2, 1);
      seg(45, 13, 59, 28, C.F1, 2);
      // Ridge bar & decorative little iron finial spikes
      seg(24, 14, 45, 12, C.F3, 2);
      for (let rx = 25; rx <= 44; rx += 5) {
        const ry = 14 - (rx - 24) * 0.095;
        px(rx, ry - 2, C.F3); px(rx, ry - 1, C.F2);
      }
      // Corner highlight on front gable peak
      px(24, 12, C.W); px(24, 13, C.F3);
    }, C.K, 1);

    // Low sturdy cobblestone base wall wrapping front & right side
    part(() => {
      // Front stone wall slab
      poly([[9, 45], [39, 45], [39, 57], [9, 57]], () => C.M0);
      stoneBlock(9, 45, 7, 4, 1); stoneBlock(16, 45, 6, 4, 2);
      stoneBlock(28, 45, 6, 4, 3); stoneBlock(34, 45, 5, 4, 4);
      stoneBlock(9, 49, 5, 4, 5); stoneBlock(14, 49, 8, 4, 6);
      stoneBlock(28, 49, 5, 4, 7); stoneBlock(33, 49, 6, 4, 8);
      stoneBlock(9, 53, 8, 4, 9); stoneBlock(17, 53, 5, 4, 10);
      stoneBlock(28, 53, 6, 4, 11); stoneBlock(34, 53, 5, 4, 12);
      // Right side stone wall sloping slightly up to back-right
      poly([[39, 45], [58, 41], [58, 52], [39, 57]], (x, y) => {
        const row = Math.floor((y - 41) / 4);
        const col = Math.floor((x - 39 + row * 3) / 6);
        const mortar = ((y - 41 + Math.floor((x - 39) * 0.22)) % 4 === 0) || ((x - 39 + row * 3) % 6 === 0);
        if (mortar) return C.M0;
        const l = 0.42 - (x - 39) * 0.01 + ((row * 7 + col * 11) % 3 - 1) * 0.07;
        return pick(STONE, l, x, y, 0.3);
      });
      // Stone wall top ledge cap (highlights separation between stone and glass)
      seg(9, 44, 39, 44, C.ST4, 1);
      seg(39, 44, 58, 40, C.ST3, 1);
    }, C.K, 1);

    // Cute white-framed arched front glass door with brass knob & stone step
    part(() => {
      poly([[20, 32], [28, 32], [28, 56], [20, 56]], () => C.F2);
      poly([[22, 34], [26, 34], [26, 46], [22, 46]], () => C.G1);
      // Plants peeking inside lower door glass
      px(23, 43, C.L2); px(24, 42, C.L3); px(25, 44, C.L1); px(23, 40, C.L3);
      seg(22, 34, 25, 34, C.G3);
      seg(22, 40, 26, 40, C.F2);
      // Lower wooden panel of door
      poly([[22, 48], [26, 48], [26, 54], [22, 54]], (x, y) => y < 50 ? C.F1 : C.F0);
      // Brass doorknob
      px(26, 47, C.D1); px(27, 47, C.D2);
      // Stone doorstep
      poly([[19, 55], [29, 55], [30, 57], [18, 57]], (x, y) => y === 55 ? C.ST4 : C.ST2);
    }, C.K, 1);

    // Tiny sun sparkle twinkle on sunlit roof peak
    const sk = (f + 6) % 48;
    if (sk < 12) {
      const r = [0, 1, 2, 3, 2, 1, 0, 0, 1, 2, 1, 0][sk];
      if (r > 0) {
        const sx = 35, sy = 15;
        px(sx, sy, C.W);
        for (let i = 1; i <= r; i++) {
          px(sx - i, sy, i === r ? C.FL2 : C.W); px(sx + i, sy, i === r ? C.FL2 : C.W);
          px(sx, sy - i, i === r ? C.FL2 : C.W); px(sx, sy + i, i === r ? C.FL2 : C.W);
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stone_herb_greenhouse_16bit;
},
function(){
const winged_silver_buckler_16bit = (() => {
  // 銀翼模様の軽量ナイトヘルム 12fps・36コマ（右向き3/4）
  const N = 68;
  const P = {
    K: "#251728",
    W: "#ffffff",
    S0: "#39445c", S1: "#586885", S2: "#8295b5", S3: "#b2c4de", S4: "#dce9f7", S5: "#f5fbff",
    F0: "#9ca8c2", F1: "#c7d3e6", F2: "#e8effa", F3: "#f9fbff",
    G0: "#6b4319", G1: "#b07625", G2: "#e3b042", G3: "#fce07d",
    SL: "#191321",
    CY: "#aef2ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const STEEL = [C.S0, C.S1, C.S2, C.S3, C.S4, C.S5];
  const FEATH = [C.F0, C.F1, C.F2, C.F3, C.W];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.35) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) px(x, y + 1, c);
    }
  }
  function poly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, fn(x, y, u, v, d));
      }
    }
  }
  function drawFeather(x0, y0, x1, y1, w, shadeOff) {
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    const R = w + 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const rad = w * Math.sin(Math.pow(t, 0.72) * Math.PI * 0.94);
        if (ex * ex + ey * ey <= rad * rad) {
          const l = 0.56 + (1 - t) * 0.14 - ey * 0.14 + shadeOff;
          px(x, y, pick(FEATH, l, x, y, 0.25));
        }
      }
    }
  }

  function drawScene(f) {
    const a = (f / 36) * Math.PI * 2;
    const bob = Math.round(Math.sin(a) * 0.7);
    const wingWave = Math.sin(a) * 1.4;
    const gleamX = 20 + (f / 36) * 44;

    // Far side white wing tip peeking clearly behind crown
    part(() => {
      drawFeather(37, 23 + bob, 47, 10 + bob + wingWave * 0.6, 3.8, -0.18);
      drawFeather(39, 26 + bob, 50, 16 + bob + wingWave * 0.6, 3.2, -0.26);
      seg(40, 20 + bob, 47, 11 + bob + wingWave * 0.6, C.F3);
    }, C.K, 1);

    // Flared steel neck guard (nape/gorget) + dark inner cavity shadow
    part(() => {
      poly([
        [17, 45 + bob], [48, 46 + bob], [52, 54 + bob], [38, 57 + bob],
        [20, 56 + bob], [13, 52 + bob]
      ], (x, y) => {
        const u = (x - 14) / 38;
        const l = 0.62 - Math.abs(u - 0.36) * 0.9 - (y - (46 + bob)) * 0.04;
        return pick(STEEL, l, x, y, 0.32);
      });
      // Inner shadow throat cavity under chin
      oval(36, 53 + bob, 11, 3.5, () => C.SL);
      // Lower brass trim border on neck guard
      seg(15, 52 + bob, 37, 56 + bob, C.G2);
      seg(37, 56 + bob, 50, 53 + bob, C.G1);
    }, C.K, 1);

    // Main polished silver domed helmet shell (facing 3/4 right)
    part(() => {
      oval(35, 32 + bob, 17, 17.5, (x, y, u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        const l = 0.25 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.7 * z);
        const streak = Math.abs((x - gleamX) + (y - 30) * 0.55) < 2.2 ? 0.32 : 0;
        return pick(STEEL, l + streak, x, y, 0.3);
      });
      // Central raised steel crest ridge sweeping front-to-back
      poly([
        [27, 15 + bob], [36, 13 + bob], [44, 18 + bob], [49, 27 + bob],
        [46, 28 + bob], [41, 20 + bob], [34, 16 + bob], [26, 17 + bob]
      ], (x, y) => y < 19 + bob ? C.S5 : C.S3);
      // Crisp vertical reflection band on dome left
      seg(25, 22 + bob, 22, 33 + bob, C.S5, 2);
      // Gold riveted brow band accent
      for (const [rx, ry] of [[24, 30], [31, 29], [39, 29], [46, 30]]) {
        px(rx, ry + bob, C.G2); px(rx, ry - 1 + bob, C.G3);
      }
      // Curved steel plate seam line
      seg(22, 38 + bob, 32, 48 + bob, C.S0);
    }, C.K, 1);

    // Articulated pointed knight visor (right-facing beak + sharp eye slit + breather vents)
    part(() => {
      poly([
        [29, 31 + bob], [51, 30 + bob], [58, 37 + bob],
        [52, 47 + bob], [38, 51 + bob], [28, 43 + bob]
      ], (x, y) => {
        const edgeBand = Math.abs((y - (30 + bob)) - (x - 51) * 0.9) < 2.1;
        const l = 0.58 - (y - (30 + bob)) * 0.022 + (x > 46 ? 0.16 : -0.06);
        // Sweeping razor gleam racing sharply across the visor edge!
        const sweep = (f / 36) * 38;
        const onEdgeGleam = Math.abs((x - 28) + (y - (31 + bob)) * 0.55 - sweep) < 2.8 && y <= 40 + bob;
        if (onEdgeGleam) return C.W;
        if (edgeBand && x > 48) return C.S5;
        return pick(STEEL, l, x, y, 0.25);
      });
      // Lower shaded chin beak plane below ridge
      poly([[31, 41 + bob], [58, 37 + bob], [52, 47 + bob], [38, 51 + bob]], (x, y) => {
        const l = 0.34 - (y - (41 + bob)) * 0.025 + (x > 48 ? 0.14 : 0);
        return pick(STEEL, l, x, y, 0.3);
      });
      // Crisp dark visor eye slit
      poly([[36, 33 + bob], [52, 33 + bob], [54, 35 + bob], [36, 35 + bob]], () => C.SL);
      // Tiny glowing glint deep in eye slit border
      seg(36, 32 + bob, 52, 32 + bob, C.G3);
      // Sharp visor ridge highlight right across the beak
      seg(33, 39 + bob, 56, 37 + bob, C.S5);
      // Diagonal breather vent slots carved in visor cheek
      for (let i = 0; i < 4; i++) {
        const vx = 42 + i * 3, vy = 41 + i * 0.5 + bob;
        px(vx, vy, C.SL); px(vx, vy + 1, C.SL); px(vx, vy + 2, C.SL);
        px(vx + 1, vy + 1, C.S0);
      }
      // Side gold hinge rivet
      px(30, 38 + bob, C.G2); px(30, 37 + bob, C.G3);
      px(31, 38 + bob, C.G0);
    }, C.K, 1);

    // Prominent sculpted white feathered side wing ornament!
    part(() => {
      // Back lower swept feathers
      drawFeather(27, 36 + bob, 11, 34 + bob + wingWave * 0.4, 3.3, -0.14);
      drawFeather(26, 33 + bob, 9, 27 + bob + wingWave * 0.7, 3.6, -0.02);
      drawFeather(27, 30 + bob, 10, 19 + bob + wingWave, 3.9, 0.08);
      drawFeather(29, 28 + bob, 16, 12 + bob + wingWave * 1.1, 4.1, 0.16);
      // Overlapping primary ridge highlights
      seg(27, 29 + bob, 16, 14 + bob + wingWave * 1.1, C.W);
      seg(25, 32 + bob, 11, 27 + bob + wingWave * 0.7, C.F3);
      // Decorative tiny gold wing clasp medallion at root
      oval(28, 34 + bob, 3.2, 3.2, (x, y, u, v) => v < -0.2 ? C.G3 : u > 0.2 ? C.G0 : C.G2);
      px(27, 33 + bob, C.W);
      // Crisp lower dark-blue feather separation creases
      seg(21, 33 + bob, 13, 32 + bob + wingWave * 0.4, C.F0);
      seg(22, 30 + bob, 12, 26 + bob + wingWave * 0.7, C.F0);
      seg(24, 27 + bob, 14, 19 + bob + wingWave, C.F0);
    }, C.K, 1);

    // Sharp metallic glint sparkle racing cleanly down visor brow
    if (f >= 4 && f <= 20) {
      const t = (f - 4) / 16;
      const sx = Math.round(35 + t * 21);
      const sy = Math.round(32 + Math.sin(t * Math.PI) * 5 + bob);
      const r = t > 0.2 && t < 0.8 ? 3 : 2;
      px(sx, sy, C.W);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? C.CY : C.W;
        px(sx - i, sy, c); px(sx + i, sy, c); px(sx, sy - i, c); px(sx, sy + i, c);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 36) + 36) % 36);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return winged_silver_buckler_16bit;
},
function(){
const wooden_loom_shuttle_16bit = (() => {
  // 赤い糸が巻かれた機織りシャトル 12fps・36コマ
  const N = 68;
  const P = {
    K: "#251728",
    W: "#fffaf2",
    M0: "#3d1b12", M1: "#68301b", M2: "#964b25", M3: "#c26f36", M4: "#e39b56", M5: "#f7c782",
    R0: "#4f0c1d", R1: "#85152b", R2: "#bc2133", R3: "#e03e43", R4: "#f76d65", R5: "#ffa394",
    S0: "#546078", S1: "#8c9bb3", S2: "#ccd7e6", S3: "#f0f5fc",
    B0: "#7a4d19", B1: "#c98b32", B2: "#f5ca64"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const WOOD = [C.M0, C.M1, C.M2, C.M3, C.M4, C.M5];
  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4, C.R5];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.35) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) px(x, y + 1, c);
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }

  function drawScene(f) {
    const a = (f / 36) * Math.PI * 2;
    // Smooth horizontal gliding motion ±2.8px (stays well inside 78%-83% occ!) + gentle sway
    const gx = Math.round(Math.sin(a) * 2.8);
    const gy = Math.round(Math.sin(a * 2) * 0.8);
    const cx = 34 + gx, cy = 27 + gy;
    const gleam = (f / 36) * 48 - 24;

    // Graceful flowing red yarn thread emerging from brass side eyelet in a silky S-wave!
    part(() => {
      const ex = cx - 4, ey = cy + 6;
      let ox = ex, oy = ey;
      for (let i = 1; i <= 48; i++) {
        const t = i / 48;
        const tx = ex - Math.sin(t * Math.PI * 1.45) * 11 + t * 18 - gx * t * 0.9;
        const ty = ey + Math.pow(t, 0.85) * 23 + Math.sin(t * Math.PI * 2.0 - a) * (2.6 * (0.3 + t * 0.7));
        const pxT = Math.min(54, Math.max(12, tx));
        const pyT = Math.min(55, ty);
        const col = Math.sin(t * 14 - a * 2) > 0.4 ? C.R4 : (t > 0.7 ? C.R2 : C.R3);
        seg(ox, oy, pxT, pyT, col, 2);
        if (t < 0.72 && i % 4 === 0) px(pxT, pyT, C.R5);
        ox = pxT; oy = pyT;
      }
    }, C.R0, 1);

    // Subtle trailing upper silk wisp behind opposite side of shuttle
    part(() => {
      const ex = cx + 10, ey = cy - 4;
      for (let i = 0; i < 16; i++) {
        const t = i / 15;
        const wx = ex + Math.sin(t * Math.PI) * 5 + t * 6;
        const wy = ey - t * 10 + Math.sin(t * 5 - a) * 1.8;
        if (wx <= 59 && wy >= 8) {
          px(wx, wy, i % 3 === 0 ? C.R4 : C.R2);
        }
      }
    }, C.R0, 1);

    // Subtle glide speed dash lines left/right emphasizing swift weaving motion
    const vel = Math.cos(a);
    if (Math.abs(vel) > 0.35) {
      const dir = vel > 0 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        const sy = cy - 7 + i * 7;
        const lx = cx + dir * (25 + (i % 2) * 2);
        const len = 4 + ((i + Math.floor(f / 3)) % 3);
        if (lx >= 7 && lx <= 60 && lx + dir * len >= 7 && lx + dir * len <= 60) {
          seg(lx, sy, lx + dir * len, sy, i === 1 ? C.W : C.M5);
        }
      }
    }

    // Polished boat-shaped wooden shuttle hull (subtle diagonal angle for classic elegance!)
    part(() => {
      const tilt = -0.14;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      const halfL = 24, maxW = 10.5;
      for (let lx = -halfL; lx <= halfL; lx++) {
        const u = Math.abs(lx) / halfL;
        const hw = maxW * Math.pow(Math.max(0, 1 - u * u), 0.72);
        for (let ly = -Math.ceil(hw); ly <= Math.ceil(hw); ly++) {
          if (Math.abs(ly) > hw) continue;
          const v = ly / (hw || 1);
          const x = cx + lx * ct - ly * st;
          const y = cy + lx * st + ly * ct;
          // Recessed hollow cavity around central bobbin slot
          if (Math.abs(lx) < 12.6 && Math.abs(ly) < 6.0 && (lx * lx / 158 + ly * ly / 36) < 1) {
            px(x, y, C.M0);
            continue;
          }
          // Metal pointed tips at both ends of shuttle!
          if (Math.abs(lx) > halfL - 5) {
            const l = 0.65 - v * 0.4 + (lx < 0 ? 0.15 : -0.05);
            px(x, y, pick([C.S0, C.S1, C.S2, C.S3], l, x, y, 0.25));
            continue;
          }
          const grain = Math.sin(lx * 0.18 + ly * 1.15) * 0.08;
          const spec = Math.abs(lx - gleam) < 2.6 && ly < -2 ? 0.28 : 0;
          const l = 0.62 - v * 0.48 - Math.abs(lx) / halfL * 0.14 + grain + spec;
          px(x, y, pick(WOOD, l, x, y, 0.32));
        }
      }
      // Crisp bright polished upper wood rim specular
      for (let lx = -16; lx <= 16; lx++) {
        const u = Math.abs(lx) / halfL;
        const ly = -maxW * Math.pow(Math.max(0, 1 - u * u), 0.72) + 1.4;
        const x = cx + lx * ct - ly * st;
        const y = cy + lx * st + ly * ct;
        px(x, y, C.M5);
      }
      // Brass side eyelet ring where thread feeds out
      oval(cx - 5, cy + 7.5, 2.0, 2.0, (x, y, u, v) => v < 0 ? C.B2 : C.B0);
      px(cx - 5, cy + 7.5, C.K);
    }, C.K, 1);

    // Metal spindle wire inside recessed hollow
    const sp0 = [cx - 11.5, cy + 1.6], sp1 = [cx + 11.5, cy - 1.6];
    seg(sp0[0], sp0[1], sp1[0], sp1[1], C.S2, 1);

    // Plump crimson-red thread bobbin/pirn nestled tightly inside!
    part(() => {
      const tilt = -0.14;
      const ct = Math.cos(tilt), st = Math.sin(tilt);
      for (let lx = -9.5; lx <= 9.5; lx++) {
        const u = Math.abs(lx) / 9.5;
        const hw = 4.9 * (0.45 + 0.55 * Math.sqrt(Math.max(0, 1 - u * u * 0.85)));
        for (let ly = -Math.ceil(hw); ly <= Math.ceil(hw); ly++) {
          if (Math.abs(ly) > hw) continue;
          const v = ly / (hw || 1);
          const x = cx + lx * ct - ly * st;
          const y = cy + lx * st + ly * ct;
          // Crisp tightly wound thread ridges!
          const ridge = Math.sin(lx * 2.55 + ly * 0.35 + a) > 0.25 ? 0.14 : -0.1;
          const l = 0.62 - v * 0.52 + ridge - Math.abs(u) * 0.12;
          px(x, y, pick(RED, l, x, y, 0.28));
        }
      }
      // Bright glossy top reflection dots along thread windings
      for (let lx = -6; lx <= 6; lx += 3) {
        const x = cx + lx * ct + 1.8 * st;
        const y = cy + lx * st - 1.8 * ct;
        px(x, y, C.R5);
      }
      // Small pale wooden bobbin collar ends peeking
      seg(cx - 10, cy - 0.5, cx - 10, cy + 3.5, C.B1);
      seg(cx + 10, cy - 3.5, cx + 10, cy + 0.5, C.B1);
    }, C.R0, 1);

    // Little specular twinkle on metal shuttle nose tip
    const sk = (f + 3) % 36;
    if (sk < 8) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0][sk];
      const tx = cx + 22, ty = cy - 4;
      if (r > 0) {
        px(tx, ty, C.W);
        for (let i = 1; i <= r; i++) {
          px(tx - i, ty, C.S3); px(tx + i, ty, C.S3); px(tx, ty - i, C.S3); px(tx, ty + i, C.S3);
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 36) + 36) % 36);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return wooden_loom_shuttle_16bit;
},
function(){
const ink_bottle_gremlin_16bit = (() => {
  // 青いインク瓶から出る小悪魔魔物 12fps・36コマ
  const N = 68;
  const P = {
    K: "#1b1429",
    W: "#ffffff",
    I0: "#141c45", I1: "#1f306e", I2: "#2e4c9c", I3: "#4873c9", I4: "#76a6eb", I5: "#b8d9ff",
    GL0: "#39527a", GL1: "#6489b8", GL2: "#99c2e8", GL3: "#d4edff",
    C0: "#63381f", C1: "#995c2e", C2: "#cc8647", C3: "#ebb875",
    LB0: "#bfa886", LB1: "#ebdcbf", LB2: "#fff6e5",
    E0: "#ffae24", E1: "#fff06b",
    WG0: "#24245e", WG1: "#454a9e", WG2: "#7382d6",
    BR0: "#825420", BR1: "#d69c3c", BR2: "#fce07d"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const INK = [C.I0, C.I1, C.I2, C.I3, C.I4, C.I5];
  const GLASS = [C.GL0, C.GL1, C.GL2, C.GL3, C.W];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.35) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function poly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, fn(x, y, u, v, d));
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) px(x, y + 1, c);
    }
  }

  function drawScene(f) {
    const a = (f / 36) * Math.PI * 2;
    // Playful bounce out of inkwell (kept compact inside 82%-85% occ!)
    const bounce = Math.abs(Math.sin(a));
    const hop = Math.round(bounce * 2.4);
    const sx = 1 + (0.5 - bounce) * 0.14;
    const sy = 1 - (0.5 - bounce) * 0.14;
    const flap = Math.sin(a * 4) * 3.2;
    const cx = 34;

    // Popped-off tapered wooden cork resting tilted beside bottle base
    part(() => {
      poly([[50, 50], [56, 48], [58, 54], [52, 56]], (x, y) => {
        const l = 0.68 - (y - 48) * 0.07 - (x - 50) * 0.03;
        return pick([C.C0, C.C1, C.C2, C.C3], l, x, y, 0.35);
      });
      seg(51, 50, 55, 49, C.C3);
      px(52, 52, C.C0); px(55, 51, C.C0);
    }, C.K, 1);

    // Cute scalloped bat wings sprouting from gremlin's teardrop indigo body
    for (const side of [-1, 1]) {
      part(() => {
        const wx = cx + side * 8, wy = 28 - hop;
        poly([
          [wx, wy],
          [wx + side * 10.5, wy - 6.5 + flap],
          [wx + side * 13, wy - 1 + flap * 0.9],
          [wx + side * 10, wy + 2 + flap * 0.5],
          [wx + side * 9, wy + 5.5 + flap * 0.3],
          [wx + side * 5, wy + 3],
          [wx, wy + 5]
        ], (x, y) => {
          const d = Math.abs(x - wx) / 12.5;
          return y < wy - 2 + flap * 0.7 ? C.WG2 : d > 0.65 ? C.WG0 : C.WG1;
        });
        seg(wx + side * 2, wy, wx + side * 9.5, wy - 4.5 + flap, C.I4);
      }, C.K, 1);
    }

    // Teardrop indigo ink gremlin emerging & stretching smoothly from bottle neck!
    part(() => {
      const headY = 26 - hop;
      // Connecting splash neck stream going down into bottle mouth
      poly([[cx - 6, 38], [cx + 6, 38], [cx + 9 * sx, headY + 6], [cx - 9 * sx, headY + 6]],
           (x, y) => pick(INK, 0.45 - (x - cx) * 0.04, x, y, 0.35));
      // Rounded plump ink head/torso body
      oval(cx, headY, 11.2 * sx, 11.4 * sy, (x, y, u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        const l = 0.18 + 0.84 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
        return pick(INK, l, x, y, 0.32);
      });
      // Cute spiky glossy crown droplet tuft centered on top of head
      poly([[cx - 2.5, headY - 9 * sy], [cx, headY - 14.5 * sy], [cx + 3, headY - 9 * sy]],
           (x) => x < cx ? C.I4 : C.I2);
      // Two clearly separated cute mischievous curled horns flanking tuft
      poly([[cx - 9.5 * sx, headY - 5 * sy], [cx - 14 * sx, headY - 11.5 * sy], [cx - 6 * sx, headY - 8.5 * sy]],
           (x) => x < cx - 9.5 ? C.I4 : C.I1);
      poly([[cx + 9 * sx, headY - 5 * sy], [cx + 14 * sx, headY - 11.5 * sy], [cx + 5.5 * sx, headY - 8.5 * sy]],
           (x) => x < cx + 9 ? C.I3 : C.I0);
      // Liquid specular highlight crescent on upper-left cheek/forehead
      seg(cx - 7 * sx, headY - 3, cx - 5 * sx, headY - 7 * sy, C.I5, 2);
      px(cx - 6 * sx, headY + 1, C.I4);
      // Glowing mischievous amber eyes
      const blink = f === 18 || f === 19;
      if (blink) {
        seg(cx - 6, headY + 1, cx - 3, headY + 2, C.E1);
        seg(cx + 3, headY + 2, cx + 6, headY + 1, C.E1);
      } else {
        poly([[cx - 7, headY - 1], [cx - 2, headY + 1], [cx - 3, headY + 4], [cx - 7, headY + 2]], () => C.E0);
        poly([[cx + 7, headY - 1], [cx + 2, headY + 1], [cx + 3, headY + 4], [cx + 7, headY + 2]], () => C.E0);
        px(cx - 5, headY + 1, C.E1); px(cx + 4, headY + 1, C.E1);
        px(cx - 5, headY + 1, C.W); px(cx + 4, headY + 1, C.W);
      }
      // Cheeky little grin
      seg(cx - 4, headY + 6, cx + 4, headY + 6, C.I0);
      px(cx - 5, headY + 5, C.I0); px(cx + 5, headY + 5, C.I0);
      px(cx - 2, headY + 6, C.W); px(cx + 2, headY + 6, C.W);
    }, C.K, 1);

    // Round faceted glass inkwell bottle at bottom!
    part(() => {
      // Chunky round glass body
      oval(cx, 48, 17, 10.6, (x, y, u, v, d) => {
        const l = 0.72 - u * 0.36 - v * 0.25;
        return pick(GLASS, l, x, y, 0.25);
      });
      // Deep cobalt liquid ink filling lower 70% of bottle
      oval(cx, 49.5, 14.5, 8.2, (x, y, u, v) => {
        if (y < 43.5 + Math.sin(a * 2 + u * 2.5) * 0.8) {
          return pick(GLASS, 0.78 - u * 0.3, x, y, 0.25);
        }
        const wave = Math.sin(x * 0.4 - a * 2) * 0.08;
        return pick(INK, 0.42 - u * 0.35 - v * 0.35 + wave, x, y, 0.35);
      });
      // Bright glossy glass curved reflection arc on upper left
      seg(cx - 12, 43, cx - 10, 48, C.W, 2);
      px(cx - 11, 41, C.W); px(cx - 9, 49, C.GL3);
      // Right rim cool glass highlight
      seg(cx + 12, 45, cx + 11, 51, C.GL2);
      // Flat thick bottom glass refraction base
      oval(cx, 56, 11.2, 2.2, (x, y, u) => u < 0 ? C.GL2 : C.GL0);
    }, C.K, 1);

    // Tilted cream parchment label on front of ink bottle
    part(() => {
      poly([[cx - 9, 48], [cx + 4, 46], [cx + 5, 53], [cx - 8, 55]], (x, y) => {
        return pick([C.LB0, C.LB1, C.LB2], 0.72 - (y - 46) * 0.08, x, y, 0.25);
      });
      // Tiny squiggle ink emblem line on parchment label
      seg(cx - 6, 50, cx + 2, 49, C.I1);
      seg(cx - 5, 52, cx, 51.5, C.I2);
    }, C.C0, 1);

    // Bottle flared glass lip & brass collar band wrapping open mouth
    part(() => {
      poly([[cx - 9, 36], [cx + 9, 36], [cx + 10, 40], [cx - 10, 40]], (x, y) => {
        return y <= 37 ? C.BR2 : x < cx ? C.BR1 : C.BR0;
      });
      // Flared blue glass mouth lip rim
      oval(cx, 35, 10.6, 3.0, (x, y, u, v) => v < 0 ? C.GL3 : C.GL1);
      oval(cx, 35, 7.6, 1.8, () => C.I0);
      // Tiny ink overflow drip peeking over bottle lip
      poly([[cx + 4, 36], [cx + 6, 36], [cx + 6, 41 + Math.round(bounce)], [cx + 4, 40]], () => C.I2);
      px(cx + 5, 39, C.I4);
    }, C.K, 1);

    // Flying mischievous blue ink droplets arcing outward from jump!
    const drops = [
      [14, 21, -1, 0], [53, 22, 1, 12], [16, 33, -1, 24]
    ];
    for (const [bx, by, dir, delay] of drops) {
      const t = ((f - delay) % 36 + 36) % 36 / 36;
      if (t > 0.72) continue;
      const dx = bx + dir * t * 4.5;
      const dy = by - Math.sin(t / 0.72 * Math.PI) * 5.8 + t * 5.0;
      if (dx >= 5 && dx <= N - 6 && dy >= 5 && dy <= N - 6) {
        part(() => {
          oval(dx, dy, 1.9, 2.3, (x, y, u, v) => v < -0.2 ? C.I4 : u < 0 ? C.I3 : C.I1);
          px(dx - 0.5, dy - 1, C.I5);
        }, C.K, 1);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 36) + 36) % 36);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ink_bottle_gremlin_16bit;
},
function(){
const clockmaker_loupe_elder_16bit = (() => {
  // 片眼鏡の優しい老時計職人 12fps・48コマ（正面やや右向き）
  const N = 68;
  const P = {
    K: "#251728",
    W: "#fffefd",
    SK0: "#ba6d56", SK1: "#e39d7d", SK2: "#f7c4a6", SK3: "#ffe2cd",
    CH: "#f08e88",
    WH0: "#9fa8ba", WH1: "#cbd4e3", WH2: "#e8eef7", WH3: "#f9fbff",
    BR0: "#361e16", BR1: "#5e3624", BR2: "#8a5233", BR3: "#b57449",
    TE0: "#193b47", TE1: "#275e6b", TE2: "#3f8794", TE3: "#68b0ba",
    SH0: "#c9beae", SH1: "#ebe1cf", SH2: "#fcf5e8",
    G0: "#63380e", G1: "#ad6d1d", G2: "#e3a82b", G3: "#f9d64a", G4: "#fff29e",
    LE0: "#4c8cb3", LE1: "#9cdcf5", LE2: "#e6faff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const SKIN = [C.SK0, C.SK1, C.SK2, C.SK3];
  const WHITE = [C.WH0, C.WH1, C.WH2, C.WH3];
  const TEAL = [C.TE0, C.TE1, C.TE2, C.TE3];
  const APRON = [C.BR0, C.BR1, C.BR2, C.BR3];
  const GOLD = [C.G0, C.G1, C.G2, C.G3, C.G4];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.35) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, fn(x, y, u, v, d));
      }
    }
  }
  function poly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) px(x, y + 1, c);
    }
  }
  function drawGear(cx, cy, rOuter, rInner, teeth, rot) {
    part(() => {
      // Main tooth silhouette + spoked golden body
      for (let y = Math.floor(cy - rOuter - 1); y <= Math.ceil(cy + rOuter + 1); y++) {
        for (let x = Math.floor(cx - rOuter - 1); x <= Math.ceil(cx + rOuter + 1); x++) {
          const dx = x - cx, dy = y - cy;
          const dist = Math.hypot(dx, dy);
          if (dist > rOuter || dist < 1.9) continue;
          const ang = Math.atan2(dy, dx) - rot;
          const tooth = Math.cos(ang * teeth) > 0.2;
          if (dist > rInner && !tooth) continue;
          // Open cutout spokes inside ring
          if (dist < rInner - 2.3 && dist > 3.2) {
            const spoke = Math.abs(Math.sin(ang * 2)) < 0.34;
            if (!spoke) continue;
          }
          const l = 0.65 - (dx / rOuter) * 0.38 - (dy / rOuter) * 0.36;
          px(x, y, pick(GOLD, l, x, y, 0.25));
        }
      }
      px(cx - 2, cy - 3, C.G4); px(cx - 1, cy - 4, C.W);
      // Tiny brass pin hub
      px(cx, cy, C.G4);
    }, C.K, 1);
  }

  function drawScene(f) {
    const a = (f / 48) * Math.PI * 2;
    const bob = Math.round(Math.sin(a * 2) * 0.7);
    const nod = Math.round(Math.sin(a) * 0.6);
    const cx = 29;

    // Sturdy brown leather craftsman boots
    part(() => {
      oval(cx - 6, 56, 5.2, 3.0, (x, y, u, v) => v < 0 ? C.BR2 : C.BR0);
      oval(cx + 6, 56, 5.5, 3.0, (x, y, u, v) => v < 0 ? C.BR2 : C.BR0);
      px(cx - 8, 55, C.BR3); px(cx + 4, 55, C.BR3);
    }, C.K, 1);

    // Chibi clockmaker torso: rolled-sleeve cream shirt + dark teal vest + brown apron!
    part(() => {
      // Back sleeve arm holding out golden gear
      poly([[cx - 11, 39 + bob], [cx - 16, 44 + bob], [cx - 13, 49 + bob], [cx - 7, 45 + bob]],
           (x, y) => y < 44 + bob ? C.SH2 : C.SH0);
      // Vest & shoulders
      poly([[cx - 12, 38 + bob], [cx + 12, 38 + bob], [cx + 14, 54 + bob], [cx - 14, 54 + bob]],
           (x, y) => pick(TEAL, 0.62 - (x - cx) * 0.03 - (y - 38) * 0.02, x, y, 0.35));
      // Warm brown leather work apron with brass pocket-watch chain
      poly([[cx - 8, 41 + bob], [cx + 8, 41 + bob], [cx + 10, 54 + bob], [cx - 10, 54 + bob]],
           (x, y) => pick(APRON, 0.62 - (x - cx) * 0.04 - (y - 42) * 0.02, x, y, 0.35));
      // Apron pocket & brass watch chain loop
      seg(cx - 6, 48 + bob, cx + 2, 48 + bob, C.BR0);
      seg(cx - 3, 45 + bob, cx + 6, 46 + bob, C.G3);
      px(cx + 1, 47 + bob, C.G4);
      // Tiny brass vest buttons
      px(cx + 9, 43 + bob, C.G3); px(cx + 9, 47 + bob, C.G2);
    }, C.K, 1);

    // Right rolled cream sleeve reaching cheerfully toward gear
    part(() => {
      poly([[cx + 10, 40 + bob], [cx + 18, 43 + bob], [cx + 19, 47 + bob], [cx + 9, 46 + bob]],
           (x, y) => y < 43 + bob ? C.SH2 : C.SH0);
    }, C.K, 1);

    // Expressive large 16bit head (gentle warm elder facing 3/4 right!)
    part(() => {
      const hy = 25 + bob + nod;
      // Back white hair fluff wrapping snug up under cap
      oval(cx - 12, hy + 1, 5.2, 7.2, (x, y, u, v) => pick(WHITE, 0.62 - v * 0.35, x, y, 0.3));
      oval(cx + 11, hy + 2, 4.4, 5.4, (x, y, u, v) => pick(WHITE, 0.48 - v * 0.35, x, y, 0.3));
      // Warm kindly elder face sphere
      oval(cx + 1, hy + 1, 12.2, 11.4, (x, y, u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        return pick(SKIN, 0.3 + 0.72 * Math.max(0, -0.4 * u - 0.5 * v + 0.7 * z), x, y, 0.3);
      });
      // Soft rosy elder cheeks
      oval(cx - 4, hy + 4, 2.8, 1.8, () => C.CH);
      oval(cx + 9, hy + 3, 2.4, 1.6, () => C.CH);
      // Warm gentle smiling eyes looking fondly right-down at gear
      const blink = f >= 20 && f <= 23;
      if (blink) {
        seg(cx - 3, hy + 1, cx + 1, hy + 1, C.K);
        seg(cx + 6, hy + 1, cx + 10, hy + 1, C.K);
      } else {
        // Gentle arched smiling left eye + warm twinkling right eye gazing toward golden gear
        seg(cx - 3, hy + 1, cx - 1, hy - 1, C.K); seg(cx - 1, hy - 1, cx + 1, hy + 1, C.K);
        px(cx + 7, hy, C.K); px(cx + 8, hy, C.K); px(cx + 7, hy + 1, C.K); px(cx + 8, hy + 1, C.K);
        px(cx + 7, hy, C.W); px(cx + 9, hy + 1, C.SK0);
      }
      // Cute rounded nose
      oval(cx + 4.5, hy + 2.5, 2.2, 1.7, (x, y, u, v) => v < 0 ? C.SK3 : C.SK1);
      // White fluffy bushy eyebrows
      seg(cx - 5, hy - 3, cx + 1, hy - 4, C.WH3, 2);
      seg(cx + 5, hy - 4, cx + 11, hy - 3, C.WH2, 2);
    }, C.K, 1);

    // Big fluffy white mustache & full gentle white beard!
    part(() => {
      const hy = 25 + bob + nod;
      oval(cx + 3, hy + 12, 11.2, 7.2, (x, y, u, v) => {
        const l = 0.72 - v * 0.45 - Math.abs(u) * 0.25 + Math.sin(x * 1.1) * 0.08;
        return pick(WHITE, l, x, y, 0.35);
      });
      // Soft curly mustache wing tips framing smile
      oval(cx - 1, hy + 6, 5.4, 2.6, (x, y, u, v) => v < 0 ? C.WH3 : C.WH1);
      oval(cx + 8, hy + 6, 4.8, 2.4, (x, y, u, v) => v < 0 ? C.WH3 : C.WH1);
      // Warm gentle happy smile peeking beneath mustache
      seg(cx + 2, hy + 8, cx + 6, hy + 8, C.SK0);
      px(cx + 4, hy + 9, C.CH);
    }, C.K, 1);

    // Dark brown craftsman cap & brass forehead band holding jeweler's LOUPE!
    part(() => {
      const hy = 25 + bob + nod;
      poly([
        [cx - 13, hy - 6], [cx - 8, hy - 14], [cx + 5, hy - 15],
        [cx + 12, hy - 10], [cx + 14, hy - 5], [cx - 13, hy - 4]
      ], (x, y) => pick(APRON, 0.65 - (x - cx) * 0.03 - (y - (hy - 14)) * 0.04, x, y, 0.35));
      // Strap wrapping around forehead for loupe
      seg(cx - 13, hy - 6, cx + 13, hy - 6, C.BR0, 2);
      seg(cx - 12, hy - 6, cx + 12, hy - 6, C.G1, 1);
      // Prominent brass magnifying loupe tilted clearly on forehead!
      oval(cx + 7, hy - 9, 5.2, 4.8, (x, y, u, v) => {
        const d = u * u + v * v;
        if (d > 0.52) return v < -0.1 ? C.G4 : u > 0.2 ? C.G0 : C.G2;
        if (u + v < -0.25) return C.LE2;
        return pick([C.LE0, C.LE1, C.LE2], 0.55 - u * 0.3 - v * 0.3, x, y, 0.2);
      });
      px(cx + 5, hy - 11, C.W);
    }, C.K, 1);

    // Gleaming rotating golden pocket-watch gear held proudly in hand!
    const gearX = 48, gearY = 42 + bob;
    drawGear(gearX, gearY, 10.2, 7.6, 8, a * 2);

    // Cute warm elder hand cradling bottom edge of golden gear
    part(() => {
      oval(cx + 17, 45 + bob, 3.6, 3.0, (x, y, u, v) => v < 0 ? C.SK3 : C.SK1);
    }, C.K, 1);

    // Tiny golden sparkles twinkling on gear & loupe
    const sk = f % 48;
    if (sk < 9) {
      const r = [0, 1, 2, 2, 1, 1, 0, 0, 0][sk];
      if (r > 0) {
        const sx = 54, sy = 34 + bob;
        px(sx, sy, C.W);
        for (let i = 1; i <= r; i++) {
          px(sx - i, sy, C.G3); px(sx + i, sy, C.G3); px(sx, sy - i, C.G3); px(sx, sy + i, C.G3);
        }
      }
    }
    if (sk >= 24 && sk < 32) {
      px(cx + 9, 13 + bob + nod, C.W);
      px(cx + 8, 13 + bob + nod, C.LE2); px(cx + 10, 13 + bob + nod, C.LE2);
      px(cx + 9, 12 + bob + nod, C.LE2); px(cx + 9, 14 + bob + nod, C.LE2);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return clockmaker_loupe_elder_16bit;
},
function(){
const filter_funnel_sort_ui_16bit = (() => {
  // 粒を仕分ける青いフィルターUI 12fps・48コマ
  const N = 68;
  const P = {
    K: "#1d1a33",
    W: "#ffffff",
    B0: "#193066", B1: "#214b9e", B2: "#2d74cf", B3: "#48a4f0", B4: "#87d3ff", B5: "#ccf0ff",
    I0: "#111f42", I1: "#1a3369",
    RD0: "#a82442", RD1: "#f5566e", RD2: "#ffb0bd",
    YL0: "#b57414", YL1: "#ffd038", YL2: "#fff3a6",
    GN0: "#1d7a52", GN1: "#45d48a", GN2: "#b8ffda",
    PR0: "#6e2c8f", PR1: "#ba5fe0", PR2: "#ecc2ff",
    CY0: "#2499bd", CY1: "#70e9ff", CY2: "#e0fbff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const BLUE = [C.B0, C.B1, C.B2, C.B3, C.B4, C.B5];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.3) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, fn(x, y, u, v, d));
      }
    }
  }
  function orb(cx, cy, r, pal) {
    part(() => {
      oval(cx, cy, r, r, (x, y, u, v) => {
        if (u + v < -0.55) return C.W;
        if (u + v < 0.0) return pal[2];
        if (u + v > 0.72) return pal[0];
        return pal[1];
      });
    }, C.K, 1);
  }

  const beads = [
    [-12, 0, [C.RD0, C.RD1, C.RD2]],
    [-4, 12, [C.YL0, C.YL1, C.YL2]],
    [5, 24, [C.GN0, C.GN1, C.GN2]],
    [13, 36, [C.PR0, C.PR1, C.PR2]]
  ];

  function drawScene(f) {
    const cx = 34;
    const pulse = Math.pow(Math.max(0, Math.sin((f / 48) * Math.PI * 8)), 3) * 0.8;
    const bob = Math.round(pulse * 0.5);

    // Colorful little beads falling & arcing into the wide blue funnel opening!
    // Show 3 distinct colorful beads simultaneously on frame 0 so story reads immediately!
    for (const [sxOff, delay, pal] of beads) {
      const t = ((f - delay) % 48 + 48) % 48 / 48;
      if (t > 0.68) continue;
      const u = t / 0.68;
      const ease = u * u;
      const bx = cx + sxOff * (1 - ease * 0.68);
      const by = 9 + u * 16.5;
      const r = u > 0.84 ? 2.1 : 2.9;
      if (by < 25) orb(bx, by, r, pal);
    }

    // Back dark deep inside opening of funnel bowl (drawn before front rim & beads dip in)
    part(() => {
      oval(cx, 23 + bob, 20.5 + pulse * 0.5, 6.2, (x, y, u, v) => {
        return v < -0.15 ? C.I0 : C.I1;
      });
    }, C.K, 1);

    // Beads dipping inside funnel rim right before disappearing!
    for (const [sxOff, delay, pal] of beads) {
      const t = ((f - delay) % 48 + 48) % 48 / 48;
      if (t > 0.68 && t < 0.82) {
        const u = (t - 0.68) / 0.14;
        const bx = cx + sxOff * 0.32 * (1 - u);
        const by = 22.5 + u * 2.5;
        orb(bx, by, 2.2 - u * 0.8, pal);
      }
    }

    // Plump rounded cobalt-blue funnel cone body & narrow vertical bottom spout!
    part(() => {
      const topY = 23 + bob, coneEnd = 40 + bob, spoutEnd = 51 + bob;
      // Narrow vertical rounded spout
      for (let y = coneEnd - 1; y <= spoutEnd; y++) {
        const cut = (y - spoutEnd) > -1 ? -0.6 : 0;
        const hw = 4.5 + (y === spoutEnd ? -1.4 : cut) + pulse * 0.2;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / hw;
          const sheen = Math.abs(u + 0.35) < 0.28 ? 0.28 : 0;
          const l = 0.54 - u * 0.42 + sheen;
          px(x, y, pick(BLUE, l, x, y, 0.28));
        }
      }
      // Smooth curved funnel cone tapering softly into spout
      for (let y = topY; y <= coneEnd; y++) {
        const t = (y - topY) / (coneEnd - topY);
        const hw = 4.6 + (16.5 + pulse * 0.4) * Math.pow(1 - t, 1.48);
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / (hw || 1);
          const sheen = Math.exp(-Math.pow((u + 0.42) * 3.4, 2)) * 0.36;
          const rimShadow = t < 0.12 ? -0.1 : 0;
          const l = 0.56 - u * 0.45 + sheen + rimShadow - t * 0.12;
          px(x, y, pick(BLUE, l, x, y, 0.28));
        }
      }
      // Front glossy curved rounded mouth rim lip
      oval(cx, 23 + bob, 21.8 + pulse * 0.5, 7.2, (x, y, u, v, d) => {
        if (d < 0.72 && v < 0.25) return v < -0.1 ? C.I0 : C.I1;
        const l = 0.78 - u * 0.32 - v * 0.24;
        return pick(BLUE, l, x, y, 0.25);
      });
      // Re-open deep bowl hollow inside rim so rim reads as a crisp thick rounded ring
      oval(cx, 22.8 + bob, 18.2 + pulse * 0.4, 4.4, (x, y, u, v) => {
        return v < -0.1 ? C.I0 : v > 0.45 ? C.B1 : C.I1;
      });
      // Crisp bright specular curved white-aqua shine on left cone edge & lip
      for (let y = 27 + bob; y <= 37 + bob; y++) {
        const t = (y - topY) / (coneEnd - topY);
        const hw = 4.6 + (16.5 + pulse * 0.4) * Math.pow(1 - t, 1.48);
        const lx = cx - hw * 0.56;
        px(lx, y, y < 34 + bob ? C.W : C.B5);
        px(lx + 1, y, C.B4);
      }
      px(cx - 16, 26 + bob, C.W); px(cx - 15, 26 + bob, C.B5);
      px(cx - 14, 27 + bob, C.W);
      // Spout rim highlight & tiny rounded bottom tip
      for (let x = cx - 3; x <= cx + 3; x++) px(x, spoutEnd - 1, x < cx ? C.B3 : C.B0);
      px(cx - 2, spoutEnd - 6, C.W); px(cx - 2, spoutEnd - 5, C.B5);
      px(cx - 2, spoutEnd - 4, C.B4);
    }, C.K, 1);

    // One glowing sorted radiant orb emerging & dropping from bottom spout!
    // Loops twice per 48f (every 24f), starting mid-drop at frame 0 for instant clarity!
    const ot = ((f + 8) % 24) / 24;
    if (ot < 0.88) {
      const oy = 52 + bob + ot * 5.5;
      const clampedY = Math.min(56.5, oy);
      const r = ot < 0.2 ? 1.8 + ot * 8 : ot > 0.72 ? 3.2 - (ot - 0.72) * 8 : 3.2;
      part(() => {
        oval(cx, clampedY, r, r, (x, y, u, v) => {
          const d = u * u + v * v;
          if (d < 0.35) return C.W;
          if (u + v < 0.1) return C.CY2;
          return d > 0.8 ? C.CY0 : C.CY1;
        });
      }, C.B0, 1);
      // Crisp tiny star glint circling the freshly sorted luminous bead!
      if (ot > 0.18 && ot < 0.75) {
        const sr = Math.sin(((ot - 0.18) / 0.57) * Math.PI) * 2.1;
        const sx = cx + 6, sy = clampedY - 1;
        if (sr > 0.9) {
          px(sx, sy, C.W);
          px(sx - 1, sy, C.YL2); px(sx + 1, sy, C.YL2);
          px(sx, sy - 1, C.YL2); px(sx, sy + 1, C.YL2);
        }
        px(cx - 6, clampedY, C.CY2);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return filter_funnel_sort_ui_16bit;
},
function(){
const quokka_smiling_leaf_16bit = (() => {
  // 笑顔で葉っぱを持つクオッカ 12fps・36コマ（正面やや右向き）
  const N = 68;
  const P = {
    K: "#251728",
    W: "#fffefa",
    F0: "#4d2b1d", F1: "#73422c", F2: "#995c3c", F3: "#bf7d52", F4: "#dfa272",
    CR0: "#bfa286", CR1: "#dec4a6", CR2: "#f5e2c6", CR3: "#fff3de",
    PK0: "#c97478", PK1: "#f09ea0", PK2: "#ffc9ca",
    NS: "#2b1c26",
    L0: "#1e4f28", L1: "#307a34", L2: "#50ad42", L3: "#82d955", L4: "#c0f580",
    Y0: "#ffe054", Y1: "#fff6a8"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const FUR = [C.F0, C.F1, C.F2, C.F3, C.F4];
  const CREAM = [C.CR0, C.CR1, C.CR2, C.CR3];
  const LEAF = [C.L0, C.L1, C.L2, C.L3, C.L4];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.35) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        const d = u * u + v * v;
        if (d <= 1) px(x, y, fn(x, y, u, v, d));
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) px(x, y + 1, c);
    }
  }
  function poly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }

  function drawScene(f) {
    const a = (f / 36) * Math.PI * 2;
    // Happy bouncy double hop!
    const bounce = Math.abs(Math.sin(a * 2));
    const hop = Math.round(bounce * 3.0);
    const wave = Math.sin(a * 2) * 2.1;
    const earWig = Math.sin(a * 2) * 0.8;
    const cx = 34;

    // Cute tiny rounded quokka tail peeking behind left hip
    part(() => {
      poly([[cx - 10, 50 - hop], [cx - 21, 52 - hop + wave * 0.4], [cx - 20, 55 - hop + wave * 0.4], [cx - 9, 54 - hop]],
           (x, y) => y < 52 - hop ? C.F2 : C.F0);
    }, C.K, 1);

    // Chubby round little feet
    part(() => {
      oval(cx - 7, 56 - Math.round(bounce * 1.4), 5.0, 2.8, (x, y, u, v) => v < 0 ? C.F3 : C.F1);
      oval(cx + 8, 56 - Math.round(bounce * 1.4), 5.4, 2.8, (x, y, u, v) => v < 0 ? C.F3 : C.F1);
    }, C.K, 1);

    // Plump cozy pear-shaped brown body + cream tummy patch
    part(() => {
      oval(cx, 48 - hop, 13.5, 10.2, (x, y, u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        return pick(FUR, 0.22 + 0.78 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z), x, y, 0.35);
      });
      oval(cx + 1.5, 49.5 - hop, 8.2, 6.4, (x, y, u, v) => pick(CREAM, 0.72 - u * 0.2 - v * 0.35, x, y, 0.35));
    }, C.K, 1);

    // Cute raised arm stubs lifting up proudly toward the leaf overhead!
    part(() => {
      seg(cx - 12, 41 - hop, cx - 15, 29 - hop, C.F1, 2);
      seg(cx + 12, 41 - hop, cx + 15, 29 - hop, C.F1, 2);
    }, C.K, 1);

    // Round fuzzy ears on top-left & top-right of head (clear of leaf & paws!)
    part(() => {
      oval(cx - 12.2, 26 - hop + earWig * 0.5, 5.0, 5.2, (x, y, u, v) => pick(FUR, 0.56 - u * 0.2 - v * 0.35, x, y, 0.3));
      oval(cx - 12.0, 26.5 - hop + earWig * 0.5, 2.7, 2.9, (x, y, u, v) => v < 0 ? C.PK2 : C.PK1);
    }, C.K, 1);
    part(() => {
      oval(cx + 12.8, 26.5 - hop - earWig * 0.5, 4.8, 5.0, (x, y, u, v) => pick(FUR, 0.48 - u * 0.2 - v * 0.35, x, y, 0.3));
      oval(cx + 12.4, 27 - hop - earWig * 0.5, 2.5, 2.7, (x, y, u, v) => v < 0 ? C.PK1 : C.PK0);
    }, C.K, 1);

    // Signature big round chubby quokka head & happy smiling face!
    part(() => {
      const hy = 33 - hop;
      oval(cx, hy, 15.2, 12.6, (x, y, u, v, d) => {
        const z = Math.sqrt(Math.max(0, 1 - d));
        const l = 0.24 + 0.76 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z);
        return pick(FUR, l, x, y, 0.35);
      });
      // Cute fluffy forehead tuft
      px(cx - 2, hy - 12, C.F3); px(cx - 1, hy - 13, C.F4); px(cx, hy - 12, C.F3);
      // Soft cream muzzle & chubby cheek pillows
      oval(cx + 1.5, hy + 4.5, 11.4, 6.2, (x, y, u, v) => pick(CREAM, 0.75 - v * 0.35 - Math.abs(u) * 0.16, x, y, 0.3));
      // Warm rosy cheeks framing the big smile
      oval(cx - 8.5, hy + 2.5, 3.3, 2.1, () => C.PK1);
      oval(cx + 10.5, hy + 2.2, 3.0, 2.0, () => C.PK1);
      px(cx - 9, hy + 2, C.PK2); px(cx + 10, hy + 2, C.PK2);
      // Happy sparkling dark eyes (brief joyful squint blink mid-loop!)
      const blink = f >= 16 && f <= 19;
      if (blink) {
        seg(cx - 7, hy - 1, cx - 5, hy - 3, C.NS); seg(cx - 5, hy - 3, cx - 3, hy - 1, C.NS);
        seg(cx + 5, hy - 1, cx + 7, hy - 3, C.NS); seg(cx + 7, hy - 3, cx + 9, hy - 1, C.NS);
      } else {
        oval(cx - 5.2, hy - 1.5, 2.1, 2.3, () => C.NS);
        oval(cx + 7.2, hy - 1.5, 2.1, 2.3, () => C.NS);
        px(cx - 6, hy - 2.3, C.W); px(cx + 6.4, hy - 2.3, C.W);
      }
      // Big adorable dark button nose
      oval(cx + 1.5, hy + 1.6, 2.7, 1.9, (x, y, u, v) => v < -0.2 ? C.F1 : C.NS);
      px(cx + 0.5, hy + 1, C.W);
      // Iconic wide joyful UPWARD-CURVING quokka grin!
      seg(cx - 6, hy + 4, cx - 3, hy + 6.2, C.NS, 1);
      seg(cx - 3, hy + 6.2, cx + 1.5, hy + 4.2, C.NS, 1);
      seg(cx + 1.5, hy + 4.2, cx + 6, hy + 6.2, C.NS, 1);
      seg(cx + 6, hy + 6.2, cx + 9, hy + 3.8, C.NS, 1);
      // Tiny upturned dimple corners & cute rosy smile interior hint
      px(cx - 7, hy + 3, C.NS); px(cx + 9.5, hy + 3, C.NS);
      px(cx + 1.5, hy + 6.5, C.PK0); px(cx + 0.5, hy + 6, C.PK1); px(cx + 2.5, hy + 6, C.PK1);
    }, C.K, 1);

    // Vibrant emerald-green leaf lifted joyfully overhead held together by BOTH paws on the stem!
    const leafX = cx + 0.5 + wave * 0.85;
    const leafY = 14.5 - hop;
    part(() => {
      // Little wooden stem held gently right between BOTH paws!
      seg(leafX, leafY + 3, leafX - 0.5, leafY + 9.5, C.L0, 1);
      // Plump bright heart-teardrop leaf angled slightly cheerfully
      const pts = [
        [leafX, leafY + 3.5],
        [leafX - 7.8, leafY + 0.5],
        [leafX - 9.2, leafY - 4.2],
        [leafX - 4, leafY - 7.2],
        [leafX + 2.2, leafY - 6.2],
        [leafX + 8.8, leafY - 2],
        [leafX + 7.5, leafY + 2.5]
      ];
      poly(pts, (x, y) => {
        const l = 0.65 - (y - (leafY - 6)) * 0.06 - (x - leafX) * 0.03;
        return pick(LEAF, l, x, y, 0.35);
      });
      // Center leaf vein & side ribs
      seg(leafX, leafY + 2.5, leafX - 1, leafY - 5.2, C.L4, 1);
      seg(leafX - 1, leafY - 1, leafX - 5, leafY - 3, C.L1);
      seg(leafX, leafY - 1, leafX + 5, leafY - 2, C.L1);
      px(leafX - 4, leafY - 4, C.W); px(leafX - 3, leafY - 4, C.L4);
    }, C.K, 1);

    // Both cute brown paws clearly gripping the leaf stem together right above center forehead!
    part(() => {
      oval(leafX - 3.6, leafY + 6.8, 3.0, 2.7, (x, y, u, v) => v < 0 ? C.F4 : C.F2);
      oval(leafX + 3.4, leafY + 6.8, 3.0, 2.7, (x, y, u, v) => v < 0 ? C.F4 : C.F2);
    }, C.K, 1);

    // Two joyful golden happy sparkles near the raised leaf!
    const sk = f % 36;
    if (sk < 10) {
      const r = [0, 1, 2, 2, 1, 0, 1, 2, 1, 0][sk];
      if (r > 0) {
        const sx = 53, sy = 15 - hop;
        px(sx, sy, C.W);
        for (let i = 1; i <= r; i++) {
          px(sx - i, sy, i === r ? C.Y0 : C.Y1); px(sx + i, sy, i === r ? C.Y0 : C.Y1);
          px(sx, sy - i, i === r ? C.Y0 : C.Y1); px(sx, sy + i, i === r ? C.Y0 : C.Y1);
        }
      }
    }
    if (sk >= 18 && sk < 28) {
      px(14, 17 - hop, C.W);
      px(13, 17 - hop, C.Y0); px(15, 17 - hop, C.Y0); px(14, 16 - hop, C.Y0); px(14, 18 - hop, C.Y0);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 36) + 36) % 36);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return quokka_smiling_leaf_16bit;
},
function(){
const golden_churros_cup_16bit = (() => {
  // シナモン香る星型チュロスカップ 12fps・48コマ
  const N = 68;
  const P = {
    K: "#251728",
    W: "#ffffff",
    G0: "#592b0f", G1: "#8f4915", G2: "#c26c1d", G3: "#e6962a", G4: "#f7be4a", G5: "#ffe282",
    CN: "#703614",
    SG: "#fff7e3",
    R0: "#591322", R1: "#8c1a2c", R2: "#bf2a35", R3: "#e34a46", R4: "#fa7a6e",
    CR0: "#ccbeaa", CR1: "#ebe0cf", CR2: "#fcf6eb",
    S0: "#b0b8d1", S1: "#f5f7ff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const CHURRO = [C.G0, C.G1, C.G2, C.G3, C.G4, C.G5];
  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4];
  const CREAM = [C.CR0, C.CR1, C.CR2];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.35) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function drawChurro(x0, y0, x1, y1, hw, seed) {
    // x0,y0 = top exposed star end, x1,y1 = bottom tucked into cup
    const dx = x1 - x0, dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const ux = -dy / len, uy = dx / len;
    part(() => {
      for (let s = 0; s <= len; s += 0.5) {
        const cx = x0 + dx * (s / len), cy = y0 + dy * (s / len);
        for (let r = -hw; r <= hw; r += 0.5) {
          const u = r / hw;
          // Star-shaped deep longitudinal fluted ridges with serrated crispy shadows!
          const flute = Math.cos(u * Math.PI * 2.5);
          const ridgeBoost = flute * 0.34;
          const bump = Math.sin(s * 0.9 + seed * 3) * 0.06;
          const l = 0.56 - u * 0.34 + ridgeBoost + bump;
          const col = ((Math.round(s * 2 + r * 3 + seed * 7) % 13) === 0 && flute > -0.15) ? C.SG :
                      ((Math.round(s * 3 + r * 2 + seed * 5) % 15) === 0) ? C.CN :
                      pick(CHURRO, l, Math.round(cx + ux * r), Math.round(cy + uy * r), 0.25);
          px(cx + ux * r, cy + uy * r, col);
        }
      }
      // Crisp star-profile scalloped cut cross-section on top end!
      for (let dy2 = -hw - 1; dy2 <= hw + 1; dy2++) {
        for (let dx2 = -hw - 1; dx2 <= hw + 1; dx2++) {
          const dist = Math.hypot(dx2, dy2 * 1.35);
          const ang = Math.atan2(dy2 * 1.35, dx2);
          const starR = hw * (0.76 + 0.26 * Math.cos(ang * 5));
          if (dist <= starR) {
            const inner = dist < starR * 0.42;
            px(x0 + dx2, y0 + dy2, inner ? C.G5 : dist < starR * 0.72 ? C.G3 : C.G1);
          }
        }
      }
      // Tiny sugar crystal flecks sparkling right on tip
      px(x0 - 1, y0 - 1, C.W); px(x0 + 2, y0, C.SG);
    }, C.K, 1);
  }

  function steamWisp(bx, by, h, f, seed) {
    part(() => {
      for (let k = 0; k < h; k++) {
        const phase = (k - Math.floor(f / 2) + seed * 7 + 48) % 16;
        if (phase >= 9) continue;
        const sx = bx + Math.sin(k * 0.45 - f * Math.PI / 24 + seed * 2) * 2.1;
        const sy = by - k;
        if (sy >= 6 && sy <= 62) {
          px(sx, sy, C.S1);
          if (k < h - 3) px(sx + 1, sy, C.S1);
        }
      }
    }, C.S0, 1);
  }

  function drawScene(f) {
    const cx = 34;

    // Gentle sweet warm steam wisps floating above churros
    steamWisp(24, 18, 12, f, 0);
    steamWisp(34, 15, 11, f, 1);
    steamWisp(45, 18, 12, f, 2);

    // Three golden star-fluted fried churros fanned wider apart for unmistakable trio silhouette!
    drawChurro(17, 21, 27, 39, 4.4, 1);
    drawChurro(51, 21, 41, 39, 4.4, 2);
    drawChurro(34, 16, 34, 39, 4.6, 3);

    // Back inner curved rim of crimson paper cup peeking behind churros
    part(() => {
      oval(cx, 36.5, 17.2, 4.2, () => C.R0);
    }, C.K, 1);

    // Tapered cheerful crimson-and-cream striped snack paper cup!
    part(() => {
      const topY = 36, botY = 57;
      for (let y = topY; y <= botY; y++) {
        const t = (y - topY) / (botY - topY);
        const hw = 17 - t * 5.2;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / hw;
          // Crisp tapered vertical white stripes wrapping cup perspective
          const stripeBand = Math.abs(u) < 0.16 || (Math.abs(u) > 0.48 && Math.abs(u) < 0.72);
          const l = 0.65 - u * 0.42 - t * 0.18;
          const col = stripeBand ? pick(CREAM, l + 0.1, x, y, 0.25) : pick(RED, l, x, y, 0.35);
          px(x, y, col);
        }
      }
      // Subtle curved decorative cup bottom rim seam
      for (let x = cx - 11; x <= cx + 11; x++) {
        const u = (x - cx) / 11;
        const y = botY - 1 + Math.round((1 - u * u) * 0.5);
        px(x, y, u < 0 ? C.R2 : C.R0);
      }
      // Cute cream rolled paper lip rim across top front of cup
      for (let x = cx - 18; x <= cx + 18; x++) {
        const u = (x - cx) / 18;
        const y = topY + Math.round(u * u * -1.4);
        const c = u < -0.2 ? C.W : u < 0.4 ? C.CR2 : C.CR0;
        px(x, y, c); px(x, y + 1, u < 0.3 ? C.CR1 : C.CR0); px(x, y + 2, C.R0);
      }
      // Cute little golden star sticker badge on center front of cup!
      oval(cx, 46.5, 4.4, 4.0, (x, y, u, v) => v < -0.2 ? C.G5 : u > 0.2 ? C.G2 : C.G4);
      px(cx - 1, 45, C.W);
      // Curved gloss highlight on left side of paper cup
      for (let y = 39; y <= 54; y++) {
        const t = (y - topY) / (botY - topY);
        const hw = 17 - t * 5.2;
        px(cx - hw * 0.72, y, C.R4);
      }
    }, C.K, 1);

    // Sparkling sugar crystals twinkling staggered on churros!
    const sparks = [
      [18, 25, 0], [32, 21, 16], [49, 24, 32], [36, 30, 8], [24, 31, 24]
    ];
    for (const [sx, sy, delay] of sparks) {
      const age = ((f - delay) % 48 + 48) % 48;
      if (age < 8) {
        const r = [0, 1, 2, 2, 1, 1, 0, 0][age];
        if (r > 0) {
          px(sx, sy, C.W);
          for (let i = 1; i <= r; i++) {
            px(sx - i, sy, i === r ? C.G5 : C.W); px(sx + i, sy, i === r ? C.G5 : C.W);
            px(sx, sy - i, i === r ? C.G5 : C.W); px(sx, sy + i, i === r ? C.G5 : C.W);
          }
        }
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return golden_churros_cup_16bit;
},
function(){
const snapping_finger_beat_16bit = (() => {
  // リズムを刻む指パッチン手元 12fps・36コマ（左下の手首から右上へ指を鳴らす）
  const N = 68;
  const P = {
    K: "#251728",
    W: "#ffffff",
    SK0: "#9c4d42", SK1: "#c9725c", SK2: "#e89c7b", SK3: "#f7c2a3", SK4: "#ffe0ca",
    NL: "#ffefe6",
    CU0: "#1a3c59", CU1: "#2c648f", CU2: "#4d93bd", CU3: "#89c5e3",
    SH: "#dce6f2",
    Y0: "#f0a818", Y1: "#ffdc42", Y2: "#fff6a8",
    O0: "#c94c1a", O1: "#f57b25", O2: "#ffb24d"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const SKIN = [C.SK0, C.SK1, C.SK2, C.SK3, C.SK4];
  const CUFF = [C.CU0, C.CU1, C.CU2, C.CU3];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.32) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function cap(x0, y0, x1, y1, r0, r1, ramp, shade = 0) {
    const R = Math.max(r0, r1) + 1;
    const dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L));
        const ex = x - x0 - t * dx, ey = y - y0 - t * dy;
        const w = r0 + (r1 - r0) * t;
        if (ex * ex + ey * ey <= w * w) {
          const l = 0.56 - (ex / w) * 0.25 - (ey / w) * 0.45 + shade;
          px(x, y, pick(ramp, l, x, y, 0.3));
        }
      }
    }
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function seg(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
      px(x, y, c);
      if (w > 1) { px(x + 1, y, c); px(x, y + 1, c); }
    }
  }
  function poly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }

  function drawScene(f) {
    // Two brisk musical snap beats per 36f loop (18 frames each), starting right at crisp snap impact on f=0!
    const b = (f + 7) % 18;
    // 0..5 wind-up poise, 6 SNAP impact!, 7..13 recoil & radiating beat lines, 14..17 reset
    let snapT = 0; // 0 = poised, 1 = snapped down into palm heel
    let kick = 0;
    if (b >= 6 && b <= 11) {
      snapT = 1 - Math.max(0, (b - 8) / 4) * 0.25;
      kick = Math.round(Math.sin((b - 6) / 6 * Math.PI) * 1.4);
    } else if (b > 11) {
      snapT = 1 - (b - 11) / 7;
    } else {
      snapT = (b / 6) * 0.12;
    }
    const rx = Math.round(-kick * 0.6), ry = Math.round(kick * 0.6);

    // Stylish wrist cuff sleeve entering cleanly from lower-left corner!
    part(() => {
      poly([
        [10, 48 + ry], [22, 37 + ry], [31, 47 + ry], [18, 57 + ry]
      ], (x, y) => {
        const l = 0.65 - (y - 40) * 0.04 - (x - 12) * 0.015;
        return pick(CUFF, l, x, y, 0.3);
      });
      // Crisp white shirt inner cuff rim peeking
      seg(21, 38 + ry, 30, 47 + ry, C.SH, 2);
      // Button detail on cuff
      oval(19, 51 + ry, 1.5, 1.5, () => C.W);
    }, C.K, 1);

    // Wrist & plump expressive palm core!
    part(() => {
      cap(22 + rx, 44 + ry, 34 + rx, 35 + ry, 6.2, 8.6, SKIN);
      oval(35 + rx, 35 + ry, 8.4, 7.6, (x, y, u, v) => {
        return pick(SKIN, 0.56 - u * 0.25 - v * 0.42, x, y, 0.3);
      });
      // Subtle palm crease line for crisp hand readability
      seg(32 + rx, 36 + ry, 38 + rx, 38 + ry, C.SK1);
    }, C.K, 1);

    // Curled pinky & ring fingers tucked gently against palm
    part(() => {
      cap(39 + rx, 39 + ry, 44 + rx, 45 + ry, 2.8, 2.3, SKIN, -0.15);
      cap(35 + rx, 43 + ry, 39 + rx, 48 + ry, 2.5, 2.0, SKIN, -0.2);
    }, C.K, 1);

    // Extended relaxed index finger pointing gracefully upper-right
    part(() => {
      cap(35 + rx, 29 + ry, 45 + rx, 22 + ry, 3.2, 2.4, SKIN, 0.08);
      cap(45 + rx, 22 + ry, 52 + rx, 19 + ry, 2.3, 1.9, SKIN, 0.14);
      px(52 + rx, 18 + ry, C.NL);
    }, C.K, 1);

    // Middle finger sweeping swiftly downward into palm heel on snap!
    part(() => {
      const mTipX = (49 - snapT * 10) + rx;
      const mTipY = (27 + snapT * 11) + ry;
      const mMidX = (44 - snapT * 3) + rx;
      const mMidY = (29 + snapT * 4) + ry;
      cap(37 + rx, 32 + ry, mMidX, mMidY, 3.3, 2.8, SKIN, 0.02);
      cap(mMidX, mMidY, mTipX, mTipY, 2.7, 2.2, SKIN, 0.04);
      px(mTipX, mTipY - 1, C.NL);
    }, C.K, 1);

    // Opposed thumb rising cleanly forward against middle finger base!
    part(() => {
      const tx = 41 + rx + snapT * 3.5;
      const ty = 29 + ry - snapT * 1.8;
      cap(30 + rx, 33 + ry, 35 + rx, 30 + ry, 3.8, 3.1, SKIN, 0.12);
      cap(35 + rx, 30 + ry, tx, ty, 3.0, 2.5, SKIN, 0.18);
      px(tx, ty - 1, C.NL);
      px(tx - 1, ty, C.SK4);
    }, C.K, 1);

    // Crisp yellow & tangerine-orange radial rhythm lines popping out at snap!
    if (b >= 6 && b <= 15) {
      const u = (b - 6) / 9;
      const cx = 44, cy = 24;
      const angles = [-2.25, -1.52, -0.78, -0.05, 0.72, -2.95];
      part(() => {
        for (let i = 0; i < angles.length; i++) {
          const ang = angles[i];
          const r0 = 5.5 + u * 5.2;
          const r1 = r0 + (1 - u * 0.55) * (i % 2 === 0 ? 7.2 : 5.0);
          const x0 = cx + Math.cos(ang) * r0, y0 = cy + Math.sin(ang) * r0;
          const x1 = cx + Math.cos(ang) * r1, y1 = cy + Math.sin(ang) * r1;
          const col = i % 2 === 0 ? (u < 0.45 ? C.Y2 : C.Y1) : (u < 0.45 ? C.O2 : C.O1);
          seg(x0, y0, x1, y1, col, u < 0.35 && i % 2 === 0 ? 2 : 1);
        }
        // Impact flash star right at snapping fingertip on beat frame 6..9!
        if (b >= 6 && b <= 9) {
          const sr = [4, 5, 3, 1][b - 6];
          px(cx, cy, C.W);
          for (let i = 1; i <= sr; i++) {
            px(cx - i, cy, i === sr ? C.O1 : C.Y2); px(cx + i, cy, i === sr ? C.O1 : C.Y2);
            px(cx, cy - i, i === sr ? C.O1 : C.Y2); px(cx, cy + i, i === sr ? C.O1 : C.Y2);
          }
        }
      }, C.O0, 1);

      // Little crisp yellow/orange popping spark dots drifting outward
      if (b >= 7 && b <= 14) {
        const d = (b - 7) * 1.1;
        px(50 + d, 13 - d * 0.5, C.Y1);
        px(55 + d * 0.7, 25, C.O1);
        px(38 - d * 0.7, 13 - d * 0.4, C.Y2);
      }
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 36) + 36) % 36);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return snapping_finger_beat_16bit;
},
function(){
const warm_water_bottle_knit_16bit = (() => {
  // ニットカバー付きの赤い湯たんぽ 12fps・48コマ
  const N = 68;
  const P = {
    K: "#251728",
    W: "#ffffff",
    R0: "#470c1e", R1: "#7a1428", R2: "#ad1e2e", R3: "#d6363c", R4: "#f26157", R5: "#ff998a",
    CR0: "#b8a894", CR1: "#decfb8", CR2: "#f7ecda", CR3: "#fff9ee",
    ST0: "#a8b4c4", ST1: "#d2dce8", ST2: "#eef3fa",
    M0: "#ffd6cc", M1: "#fff2ed", M2: "#ffe0b0",
    GL: "#e39c90"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const scr = new Uint32Array(img.data.buffer);
  const main = new Uint32Array(N * N);
  const temp = new Uint32Array(N * N);
  let cur = main, bx0 = N, by0 = N, bx1 = 0, by1 = 0;
  const C = {};
  for (const k in P) {
    const n = parseInt(P[k].slice(1), 16);
    C[k] = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
  }
  const RED = [C.R0, C.R1, C.R2, C.R3, C.R4, C.R5];
  const CREAM = [C.CR0, C.CR1, C.CR2, C.CR3];
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 3 || y < 3 || x > N - 4 || y > N - 4 || !c) return;
    cur[y * N + x] = c;
    if (x < bx0) bx0 = x; if (x > bx1) bx1 = x;
    if (y < by0) by0 = y; if (y > by1) by1 = y;
  }
  function pick(r, l, x, y, d = 0.32) {
    const b = (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
    const i = Math.floor(l * r.length + b * d);
    return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i];
  }
  function part(fn, edge = C.K, t = 1) {
    cur = temp; bx0 = by0 = N; bx1 = by1 = 0;
    fn();
    cur = main;
    if (bx1 < bx0) return;
    for (let y = by0 - t; y <= by1 + t; y++) {
      for (let x = bx0 - t; x <= bx1 + t; x++) {
        const i = y * N + x;
        if (temp[i]) { main[i] = temp[i]; continue; }
        if (edge && (temp[i - 1] || temp[i + 1] || temp[i - N] || temp[i + N])) main[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) temp.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function oval(cx, cy, rx, ry, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const u = (x - cx) / rx, v = (y - cy) / ry;
        if (u * u + v * v <= 1) px(x, y, fn(x, y, u, v));
      }
    }
  }
  function poly(pts, fn) {
    let y0 = 999, y1 = -999;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      const s = y + 0.01, xs = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length];
        if ((a[1] <= s) !== (b[1] <= s)) xs.push(a[0] + (s - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, fn(x, y));
      }
    }
  }
  function seg(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function drawScene(f) {
    const a = (f / 48) * Math.PI * 2;
    // Gentle cozy breathing warmth pulse!
    const puff = Math.sin(a * 2) * 0.6;
    const cx = 34;

    // Tiny flanged bottom tab peeking slightly beneath red knit bottle cover
    part(() => {
      poly([[cx - 4, 55], [cx + 4, 55], [cx + 3, 57], [cx - 3, 57]], (x) => x < cx ? C.CR1 : C.CR0);
      px(cx, 56, C.K);
    }, C.K, 1);

    // Flared white-rimmed rubber funnel mouth collar peeking behind screw stopper
    part(() => {
      poly([[cx - 9, 17], [cx + 9, 17], [cx + 7, 25], [cx - 7, 25]], (x, y) => {
        const u = (x - cx) / 9;
        return pick(CREAM, 0.72 - u * 0.35 - (y - 17) * 0.04, x, y, 0.25);
      });
      oval(cx, 17.5, 9.2, 2.5, (x, y, u, v) => v < 0 ? C.CR3 : C.CR1);
    }, C.K, 1);

    // Crisp ivory-white ribbed screw stopper/plug cap!
    part(() => {
      for (let y = 11; y <= 21; y++) {
        const hw = y <= 14 ? 4.8 : 4.2;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / hw;
          const rib = (y === 12 || y === 13) && (Math.abs(x - cx) % 2 === 1) ? -0.22 : 0;
          const l = 0.78 - u * 0.38 - (y - 11) * 0.03 + rib;
          px(x, y, pick([C.ST0, C.ST1, C.ST2, C.W], l, x, y, 0.25));
        }
      }
      // Screw cap top flat face highlight
      oval(cx, 11.2, 4.6, 1.4, (x, y, u) => u < 0.2 ? C.W : C.ST1);
    }, C.K, 1);

    // Plump cozy rounded-rectangle hot water bottle wrapped in RED cable-knit sweater!
    part(() => {
      const cy = 41;
      const rx = 18.2 + puff * 0.7, ry = 16.0 - puff * 0.3;
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
        for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
          // Soft plump pillow superellipse silhouette
          const u = (x - cx) / rx, v = (y - cy) / ry;
          const d = Math.pow(Math.abs(u), 2.8) + Math.pow(Math.abs(v), 2.8);
          if (d > 1) continue;
          const z = Math.sqrt(Math.max(0, 1 - d * 0.85));
          // Authentic cozy cable-knit braid column + flanking V-rib stitches (clean, not noisy!)
          const colX = x - cx;
          const rowY = y - cy;
          let knit = 0;
          if (Math.abs(colX) < 5.5) {
            // Soft clean vertical center twist braid
            const twist = Math.sin(rowY * 0.85 + Math.abs(colX) * 0.8);
            knit = twist > 0.3 ? 0.14 : twist < -0.55 ? -0.1 : 0;
          } else {
            // Clean vertical ribbed sweater columns
            const rib = (Math.abs(colX) % 4 === 0) ? -0.09 : (Math.abs(colX) % 4 === 2 ? 0.07 : 0);
            const stitch = ((Math.abs(colX) + rowY) % 4 === 0) ? 0.04 : 0;
            knit = rib + stitch;
          }
          const l = 0.3 + 0.66 * Math.max(0, -0.45 * u - 0.55 * v + 0.65 * z) + knit;
          px(x, y, pick(RED, l, x, y, 0.25));
        }
      }
      // Subtle warm highlight reflection arc on upper-left plush curve
      seg(cx - 12, 31, cx - 15, 38, C.R5);
      px(cx - 11, 30, C.R5);
      // Ribbed bottom hem trim band
      for (let x = cx - 12; x <= cx + 12; x++) {
        const rib = x % 2 === 0 ? C.R0 : C.R2;
        px(x, 54, rib); px(x, 55, x % 2 === 0 ? C.R1 : C.R3);
      }
    }, C.K, 1);

    // Folded thick ribbed turtleneck knit collar hugging bottle neck!
    part(() => {
      for (let y = 21; y <= 27; y++) {
        const hw = 10.2 + (y - 21) * 0.45;
        for (let x = Math.ceil(cx - hw); x <= Math.floor(cx + hw); x++) {
          const u = (x - cx) / hw;
          const rib = ((x - cx) % 3 === 0) ? -0.22 : 0.08;
          const l = 0.64 - u * 0.32 - (y - 21) * 0.05 + rib;
          px(x, y, pick(RED, l, x, y, 0.25));
        }
      }
      // Cozy cream knitted ribbon drawstring bow tied neatly on front!
      seg(cx - 10, 26, cx + 10, 26, C.CR2);
      // Left bow loop
      oval(cx - 4, 27.5, 3.0, 2.0, (x, y, u, v) => v < 0 ? C.CR3 : C.CR1);
      // Right bow loop
      oval(cx + 4, 27.5, 3.0, 2.0, (x, y, u, v) => v < 0 ? C.CR3 : C.CR1);
      // Knot & dangling short cream string tails
      px(cx, 27, C.W); px(cx, 28, C.CR1);
      seg(cx - 1, 29, cx - 3, 33, C.CR2);
      seg(cx + 1, 29, cx + 3, 33, C.CR1);
    }, C.K, 1);

    // Cozy floating warm steam puffs rising softly above & around red hot water bottle!
    const puffs = [
      [14, 30, 38, 2.2],
      [54, 29, 10, 2.3],
      [17, 20, 20, 1.9],
      [51, 19, 32, 2.1],
      [34, 13, 18, 1.6]
    ];
    for (const [bx, by, delay, maxR] of puffs) {
      const t = ((f - delay) % 48 + 48) % 48 / 48;
      if (t > 0.72) continue;
      const u = t / 0.72;
      const sx = bx + Math.sin(u * Math.PI * 2 + delay) * 1.8;
      const sy = by - u * 8.5;
      const r = maxR * Math.sin(u * Math.PI);
      if (sy >= 6 && sy <= 61 && r > 0.65) {
        part(() => {
          oval(sx, sy, r, r * 0.9, (x, y, ux, vy) => vy < -0.15 ? C.W : C.M1);
        }, C.GL, 1);
      }
    }
    // Tiny warm glow dots drifting peacefully
    const dy = (f % 24) / 24;
    if (dy < 0.8) {
      px(19, 44 - dy * 10, C.M2);
      px(50, 42 - dy * 11, C.M0);
    }
  }

  return function(frame = 0) {
    main.fill(0);
    drawScene(((Math.floor(frame) % 48) + 48) % 48);
    scr.set(main);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return warm_water_bottle_knit_16bit;
}
]);
