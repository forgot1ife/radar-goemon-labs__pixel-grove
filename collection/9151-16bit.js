window.pixelBatch("9151-16bit",[
function(){
const char_tennis_player_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    wh0: c32("#b8c6de"), wh1: c32("#dce6f6"), wh2: c32("#f6f9ff"),
    bl0: c32("#183c8a"), bl1: c32("#2a62c8"), bl2: c32("#5294ee"), bl3: c32("#96cbff"),
    sk0: c32("#d89078"), sk1: c32("#f4baa0"), sk2: c32("#ffdec8"),
    chk: c32("#f48fa0"),
    hr0: c32("#5a3016"), hr1: c32("#9c5826"), hr2: c32("#d48a40"), hr3: c32("#f8be6e"),
    rk0: c32("#801830"), rk1: c32("#d8304c"), rk2: c32("#ff7888"),
    st0: c32("#8b98b2"), st1: c32("#d8e4f6"),
    tb0: c32("#a8c014"), tb1: c32("#e8f43a"), tb2: c32("#ffffa0"),
    ey0: c32("#241828"), ey1: c32("#3668c4")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const hop = Math.round(Math.abs(Math.sin(ph * 2)) * -3.0);
    const swing = Math.sin(ph) * 0.42;
    const pw = Math.round(Math.sin(ph * 2 - 0.5) * 1.8);
    const blink = (f >= 30 && f <= 32);

    // Legs, sporty socks & white tennis sneakers
    part(() => {
      poly([[21, 50 + hop], [27, 50 + hop], [25, 57 + Math.round(hop * 0.4)], [19, 57 + Math.round(hop * 0.4)]], (x, y) => (y > 54 + hop * 0.4 ? COL.wh2 : COL.sk1));
      ell(22, 59 + Math.round(hop * 0.3), 4.7, 2.5, (x, y, u, v) => (v > 0.3 ? COL.bl1 : COL.wh2));
    });
    part(() => {
      poly([[31, 50 + hop], [37, 50 + hop], [39, 57 + Math.round(hop * 0.4)], [33, 57 + Math.round(hop * 0.4)]], (x, y) => (y > 54 + hop * 0.4 ? COL.wh2 : COL.sk1));
      ell(37, 59 + Math.round(hop * 0.3), 4.7, 2.5, (x, y, u, v) => (v > 0.3 ? COL.bl1 : COL.wh2));
    });

    // Crisp white tennis polo & pleated skirt with blue trim!
    part(() => {
      // Pleated skirt flare
      poly([[18, 43 + hop], [39, 43 + hop], [43, 52 + hop], [14, 52 + hop]], (x, y) => {
        if (y >= 50 + hop) return COL.bl2;
        const pl = (x % 5 === 0);
        if (pl) return COL.wh0;
        return x < 24 ? COL.wh2 : (x > 34 ? COL.wh0 : COL.wh1);
      });
      // Polo shirt torso
      poly([[20, 33 + hop], [37, 33 + hop], [39, 44 + hop], [18, 44 + hop]], (x, y) => {
        if (x < 24) return COL.wh2;
        if (x > 34) return COL.wh0;
        return COL.wh1;
      });
      // Blue collar & sporty waist stripe
      seg(24, 33 + hop, 33, 33 + hop, COL.bl2, 1);
      poly([[25, 34 + hop], [32, 34 + hop], [29, 37 + hop]], COL.bl1);
      box(18, 42 + hop, 21, 2, COL.bl1);
    });

    // Left arm balancing forward with blue wristband
    part(() => {
      poly([[20, 35 + hop], [13, 38 + hop], [15, 43 + hop], [22, 40 + hop]], (x, y) => (y < 38 + hop ? COL.sk2 : COL.sk1));
      box(14, 38 + hop, 3, 4, COL.bl2);
      ell(14, 42 + hop, 2.3, 2.1, COL.sk2);
    });

    // Bouncy sporty ponytail
    part(() => {
      poly([
        [21, 19 + hop], [14, 18 + hop + pw], [10, 24 + hop + pw],
        [15, 25 + hop + pw], [18, 28 + hop + pw], [22, 23 + hop]
      ], (x, y) => (y < 21 + hop ? COL.hr3 : (y > 25 + hop ? COL.hr0 : COL.hr2)));
    });

    // Head with sunny grin & royal blue sun visor!
    part(() => {
      ell(29, 24 + hop, 9.2, 8.6, (x, y, u, v) => (v > 0.55 ? COL.sk0 : (u > 0.2 && v < 0 ? COL.sk2 : COL.sk1)));
      box(22, 27 + hop, 3, 2, COL.chk);
      box(33, 27 + hop, 3, 2, COL.chk);
      if (blink) {
        box(25, 24 + hop, 3, 1, COL.ey0);
        box(32, 24 + hop, 3, 1, COL.ey0);
      } else {
        box(25, 22 + hop, 3, 3, COL.ey0); px(26, 24 + hop, COL.ey1); px(25, 22 + hop, COL.w);
        box(32, 22 + hop, 3, 3, COL.ey0); px(33, 24 + hop, COL.ey1); px(32, 22 + hop, COL.w);
      }
      seg(27, 28 + hop, 32, 28 + hop, COL.K);
      box(28, 29 + hop, 3, 1, COL.rk2);
      // Hair crown poking through open sun visor
      poly([
        [19, 22 + hop], [19, 14 + hop], [24, 10 + hop], [33, 10 + hop],
        [38, 15 + hop], [38, 21 + hop], [34, 18 + hop], [29, 20 + hop],
        [24, 18 + hop], [21, 21 + hop]
      ], (x, y) => (y < 14 + hop ? COL.hr3 : (x > 35 ? COL.hr0 : COL.hr2)));
      // Royal blue sun visor headband & curved peak
      box(19, 16 + hop, 19, 3, COL.bl1);
      box(19, 16 + hop, 12, 1, COL.bl3);
      poly([[22, 18 + hop], [42, 18 + hop], [40, 21 + hop], [24, 21 + hop]], (x, y) => (y === 18 + hop ? COL.bl3 : COL.bl0));
    });

    // Right arm swinging detailed string-grid tennis racket!
    const hx = 43, hy = 38 + hop;
    const ang = -0.78 + swing;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    part(() => {
      seg(36, 36 + hop, hx, hy, COL.sk1, 2.5);
      box(39, 36 + hop, 3, 4, COL.bl2);
      // White taped grip + throat fork
      seg(hx, hy, hx + ca * 8, hy + sa * 8, COL.wh2, 1.3);
      const tx = hx + ca * 13, ty = hy + sa * 13;
      const rcx = hx + ca * 20, rcy = hy + sa * 20;
      seg(hx + ca * 7, hy + sa * 7, rcx - sa * 5, rcy + ca * 5, COL.rk1, 1.1);
      seg(hx + ca * 7, hy + sa * 7, rcx + sa * 5, rcy - ca * 5, COL.rk1, 1.1);
      // Crosshatch strings inside racket oval!
      for (let i = -7; i <= 7; i += 2) {
        for (let j = -5; j <= 5; j += 2) {
          const d = (i / 8.5) * (i / 8.5) + (j / 6.3) * (j / 6.3);
          if (d < 0.85) {
            const sx = rcx + ca * i - sa * j, sy = rcy + sa * i + ca * j;
            px(sx, sy, COL.st1);
          }
        }
      }
      // Sculpted oval racket frame
      for (let k = 0; k < 44; k++) {
        const a = k * Math.PI * 2 / 44;
        const li = Math.cos(a) * 8.6, lj = Math.sin(a) * 6.3;
        const fx = rcx + ca * li - sa * lj, fy = rcy + sa * li + ca * lj;
        ell(fx, fy, 1.05, 1.05, lj < 0 ? COL.rk2 : (lj > 3 ? COL.rk0 : COL.rk1));
      }
      px(tx, ty, COL.w);
      // Hand gripping handle
      ell(hx, hy, 2.5, 2.4, (x, y, u, v) => (v < 0 ? COL.sk2 : COL.sk1));
    });

    // Bouncing neon-yellow tennis ball floating softly nearby!
    const by = Math.round(13 + Math.sin(ph * 2) * 3.8);
    const bx = 56;
    part(() => {
      ell(bx, by, 3.6, 3.6, (x, y, u, v) => (u < -0.25 && v < -0.25 ? COL.tb2 : (v > 0.35 ? COL.tb0 : COL.tb1)));
      px(bx - 1, by, COL.w); px(bx, by + 1, COL.w); px(bx + 1, by - 1, COL.w);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_tennis_player_16bit;
},
function(){
const char_painter_artist_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    br0: c32("#6e1426"), br1: c32("#b42034"), br2: c32("#e43c42"), br3: c32("#ff766a"),
    hr0: c32("#2c1814"), hr1: c32("#543022"), hr2: c32("#804b32"),
    sk0: c32("#d89278"), sk1: c32("#f4bca2"), sk2: c32("#ffdec8"),
    chk: c32("#f48fa0"),
    sm0: c32("#bfc4d4"), sm1: c32("#e4e8f2"), sm2: c32("#fcfdff"),
    sc0: c32("#183c82"), sc1: c32("#2e6ad0"), sc2: c32("#68a8f4"),
    pn0: c32("#262238"), pn1: c32("#443c5e"),
    wd0: c32("#5c3216"), wd1: c32("#985a2a"), wd2: c32("#c8884c"), wd3: c32("#eab678"),
    ptR: c32("#f03c48"), ptY: c32("#ffd438"), ptB: c32("#3888f0"), ptG: c32("#48cc64"),
    ey0: c32("#261822")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 0.9);
    const tipDX = Math.round(Math.sin(ph) * 4.2);
    const tipDY = Math.round(Math.cos(ph * 2) * 3.0);
    const blink = (f >= 32 && f <= 34);

    // Trousers & cozy artist shoes
    part(() => {
      box(25, 51, 6, 7, COL.pn1);
      ell(27, 59, 4.5, 2.7, (x, y, u, v) => (v > 0.35 ? COL.wd0 : COL.wd1));
    });
    part(() => {
      box(36, 51, 6, 7, COL.pn0);
      ell(39, 59, 4.5, 2.7, (x, y, u, v) => (v > 0.35 ? COL.wd0 : COL.wd1));
    });

    // White paint-splattered artist smock + blue bow cravat
    part(() => {
      poly([[22, 34 + bob], [44, 34 + bob], [48, 53 + bob], [19, 53 + bob]], (x, y) => {
        if (y > 50 + bob) return COL.sm0;
        if (x < 28) return COL.sm2;
        if (x > 39) return COL.sm0;
        return COL.sm1;
      });
      // Cute colorful paint splatters on smock!
      box(24, 44 + bob, 2, 2, COL.ptR);
      px(26, 46 + bob, COL.ptY);
      box(37, 46 + bob, 2, 2, COL.ptB);
      px(34, 49 + bob, COL.ptG);
      px(29, 47 + bob, COL.ptB);
      px(41, 42 + bob, COL.ptR);
      // Blue ribbon necktie
      poly([[28, 34 + bob], [38, 34 + bob], [33, 41 + bob]], COL.sc1);
      ell(30, 36 + bob, 2.2, 1.8, COL.sc2);
      ell(36, 36 + bob, 2.2, 1.8, COL.sc0);
      px(33, 36 + bob, COL.sc2);
      // Puffy shoulder sleeves
      ell(22, 39 + bob, 4.2, 4.6, COL.sm2);
      ell(45, 39 + bob, 4.2, 4.6, COL.sm0);
    });

    // Head with fluffy dark hair & jaunty tilted crimson beret!
    part(() => {
      // Fluffy hair tufts
      ell(33, 25 + bob, 11.4, 9.6, (x, y, u, v) => (v > 0.5 ? COL.hr0 : COL.hr1));
      ell(33, 26 + bob, 9.2, 8.6, (x, y, u, v) => (v > 0.55 ? COL.sk0 : (u < -0.2 && v < 0 ? COL.sk2 : COL.sk1)));
      box(26, 28 + bob, 3, 2, COL.chk);
      box(38, 28 + bob, 3, 2, COL.chk);
      if (blink) {
        box(28, 26 + bob, 3, 1, COL.ey0);
        box(36, 26 + bob, 3, 1, COL.ey0);
      } else {
        box(28, 24 + bob, 3, 4, COL.ey0); px(28, 24 + bob, COL.w);
        box(36, 24 + bob, 3, 4, COL.ey0); px(36, 24 + bob, COL.w);
      }
      seg(31, 30 + bob, 36, 30 + bob, COL.K);
      // Fluffy side curls
      ell(23, 25 + bob, 2.8, 3.6, COL.hr1);
      ell(43, 25 + bob, 2.8, 3.6, COL.hr0);
      poly([[25, 22 + bob], [29, 18 + bob], [33, 21 + bob], [38, 18 + bob], [42, 22 + bob], [40, 17 + bob], [27, 17 + bob]], COL.hr2);
      // Tilted crimson beret!
      poly([
        [19, 18 + bob], [21, 11 + bob], [30, 8 + bob], [41, 10 + bob],
        [45, 16 + bob], [42, 20 + bob], [29, 18 + bob], [20, 20 + bob]
      ], (x, y) => {
        if (y > 16 + bob) return COL.br0;
        if (y < 12 + bob && x < 34) return COL.br3;
        return x > 38 ? COL.br1 : COL.br2;
      });
      // Little beret stem nub
      seg(30, 8 + bob, 28, 5 + bob, COL.br1, 1.0);
    });

    // Left arm holding curved wooden painter's palette with rainbow blobs!
    const px0 = 18, py0 = 42 + bob;
    part(() => {
      ell(px0, py0, 9.2, 6.4, (x, y, u, v) => {
        if (v > 0.45) return COL.wd0;
        if (u < -0.25 && v < 0) return COL.wd3;
        return COL.wd2;
      });
      // Thumb hole
      ell(px0 + 4, py0 + 1, 1.9, 1.5, COL.K);
      // Glossy primary paint dabs
      ell(px0 - 5, py0 - 2, 1.8, 1.6, COL.ptR); px(px0 - 6, py0 - 3, COL.w);
      ell(px0 - 1, py0 - 3, 1.8, 1.6, COL.ptY); px(px0 - 2, py0 - 4, COL.w);
      ell(px0 + 3, py0 - 3, 1.6, 1.5, COL.ptB); px(px0 + 2, py0 - 4, COL.w);
      ell(px0 - 4, py0 + 2, 1.7, 1.5, COL.ptG); px(px0 - 5, py0 + 1, COL.w);
      ell(px0 + 0, py0 + 3, 1.4, 1.3, COL.w);
    });
    part(() => {
      ell(px0 + 4, py0 + 2, 2.2, 2.0, (x, y, u, v) => (v < 0 ? COL.sk2 : COL.sk1));
    });

    // Right arm waving long paintbrush in joyful figure-8 stroke!
    const bx = 50 + Math.round(tipDX * 0.45), by = 38 + bob + Math.round(tipDY * 0.45);
    const tx = 58 + tipDX, ty = 25 + tipDY;
    const paintCol = [COL.ptR, COL.ptY, COL.ptB, COL.ptG][Math.floor(f / 12) % 4];
    part(() => {
      seg(43, 38 + bob, bx, by, COL.sm1, 2.2);
      // Wooden brush handle
      seg(bx - 2, by + 5, tx - 2, ty + 3, COL.wd2, 1.1);
      // Metal ferrule
      seg(tx - 2, ty + 3, tx, ty, COL.sm0, 1.2);
      // Colored brush tip bristles!
      ell(tx + 1, ty - 2, 2.4, 2.4, paintCol);
      px(tx, ty - 3, COL.w);
      // Hand gripping brush
      ell(bx, by, 2.5, 2.3, (x, y, u, v) => (v < 0 ? COL.sk2 : COL.sk1));
    });

    // Sparkling floating paint droplets!
    const cols = [COL.ptR, COL.ptY, COL.ptB, COL.ptG];
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      const u = t / 48;
      const dx = Math.round(54 + tipDX * 0.5 + Math.cos(u * Math.PI * 2 + i) * 5.2);
      const dy = Math.round(18 + i * 5 - u * 6 + Math.sin(u * Math.PI * 2) * 2.5);
      if (dx >= 4 && dx <= N - 5 && dy >= 4 && dy <= N - 5) {
        part(() => {
          px(dx, dy, cols[(i + Math.floor(f / 12)) % 4]);
          px(dx, dy - 1, COL.w);
        }, COL.K);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return char_painter_artist_16bit;
},
function(){
const mon_blue_slime_drop_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    sl0: c32("#0c3a8c"), sl1: c32("#1864c8"), sl2: c32("#2a94ee"), sl3: c32("#58c6ff"), sl4: c32("#9ce8ff"),
    gl0: c32("#daf8ff"),
    chk: c32("#ff88a6"),
    ey0: c32("#18182a"),
    mo0: c32("#78183c"), mo1: c32("#e84e78")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    // Bouncy squash & stretch teardrop cycle (biyon!)
    const sCycle = Math.sin(ph * 2);
    const hop = Math.round(Math.max(0, Math.sin(ph)) * -5.2);
    const squish = sCycle * 0.14;
    const rx = 19.2 * (1 + squish);
    const ry = 16.5 * (1 - squish * 0.88);
    const cx = 35;
    const baseY = 56 + hop;
    const tipLean = Math.round(Math.sin(ph - 0.6) * 3.8);
    const happySquint = (sCycle > 0.62);

    // Translucent teardrop slime body!
    part(() => {
      for (let y = Math.floor(baseY - ry * 2.15); y <= Math.ceil(baseY); y++) {
        const t = (baseY - y) / (ry * 2.05);
        if (t < 0 || t > 1.05) continue;
        // Classic wide bulbous RPG slime bottom tapering into curvy droplet swirl tip!
        let half;
        if (t < 0.35) {
          half = rx * Math.sqrt(Math.max(0, 1 - Math.pow((0.35 - t) / 0.35, 2) * 0.85));
        } else {
          const u = (t - 0.35) / 0.7;
          half = rx * Math.pow(Math.max(0, 1 - u), 1.32) * (1 + Math.sin(u * Math.PI) * 0.25);
        }
        const ox = Math.pow(Math.max(0, t - 0.45) / 0.6, 1.8) * tipLean;
        const left = Math.round(cx + ox - half), right = Math.round(cx + ox + half);
        for (let x = left; x <= right; x++) {
          const u = (x - (cx + ox)) / (half || 1);
          const edgeDist = 1 - Math.abs(u);
          let c;
          if (t < 0.08 || (edgeDist < 0.1 && t < 0.45)) c = COL.sl0;
          else if (t < 0.16 && Math.abs(u) < 0.68) c = COL.sl3; // translucent floor bounce light!
          else if (t < 0.26) c = COL.sl1;
          else if (u > 0.45) c = COL.sl1;
          else if (u < -0.35 && t > 0.35) c = COL.sl3;
          else c = COL.sl2;
          // Deep shaded puddle rim at lower right
          if (u > 0.7 && t < 0.5) c = COL.sl0;
          px(x, y, c);
        }
      }
      // Glossy curved upper-left specular reflection highlight
      const hlX = cx - rx * 0.38, hlY = baseY - ry * 0.92;
      ell(hlX, hlY, 4.2, 2.7, COL.gl0);
      ell(hlX - 1, hlY - 1, 2.4, 1.4, COL.w);
      ell(cx - rx * 0.56, baseY - ry * 0.6, 1.7, 1.7, COL.w);
      // Tiny internal translucent air bubbles
      ell(cx + rx * 0.42, baseY - ry * 0.72, 2.1, 2.1, COL.sl4);
      px(cx + rx * 0.42 - 1, baseY - ry * 0.72 - 1, COL.w);
      ell(cx - rx * 0.45, baseY - ry * 0.34, 1.3, 1.3, COL.sl4);

      // Adorable round eyes & rosy cheeks & wide RPG slime smile!
      const faceY = Math.round(baseY - ry * 0.62);
      box(cx - 12, faceY + 2, 4, 2, COL.chk);
      box(cx + 9, faceY + 2, 4, 2, COL.chk);
      if (happySquint) {
        seg(cx - 9, faceY, cx - 7, faceY - 2, COL.ey0); seg(cx - 7, faceY - 2, cx - 5, faceY, COL.ey0);
        seg(cx + 5, faceY, cx + 7, faceY - 2, COL.ey0); seg(cx + 7, faceY - 2, cx + 9, faceY, COL.ey0);
      } else {
        ell(cx - 7, faceY, 2.8, 3.6, COL.ey0);
        px(cx - 8, faceY - 2, COL.w); px(cx - 7, faceY - 2, COL.w); px(cx - 8, faceY - 1, COL.w);
        ell(cx + 7, faceY, 2.8, 3.6, COL.ey0);
        px(cx + 6, faceY - 2, COL.w); px(cx + 7, faceY - 2, COL.w); px(cx + 6, faceY - 1, COL.w);
      }
      // Smiling open mouth
      seg(cx - 4, faceY + 3, cx + 4, faceY + 3, COL.K);
      box(cx - 3, faceY + 4, 7, 2, COL.mo0);
      box(cx - 2, faceY + 5, 5, 1, COL.mo1);
    }, COL.sl0);

    // Splashing glossy water droplets leaping off sides during bounce!
    for (let i = 0; i < 4; i++) {
      const side = i < 2 ? -1 : 1;
      const t = (f + (i % 2) * 18) % 48;
      if (t >= 26) continue;
      const u = t / 26;
      const dx = Math.round(cx + side * (15 + u * (i % 2 ? 8 : 5)));
      const dy = Math.round(45 - Math.sin(u * Math.PI) * (i % 2 ? 15 : 10) + u * 6);
      if (dx >= 7 && dx <= N - 8 && dy >= 7 && dy <= N - 8) {
        part(() => {
          const r = u < 0.65 ? 2.1 : 1.3;
          ell(dx, dy, r, r * 1.15, (x, y, pxu, pyv) => (pyv < -0.2 ? COL.gl0 : COL.sl3));
          px(dx - 1, dy - 1, COL.w);
        }, COL.sl0);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_blue_slime_drop_16bit;
},
function(){
const mon_goblin_archer_16bit = (() => {
  const N = 68;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    gr0: c32("#1e3d18"), gr1: c32("#366824"), gr2: c32("#589634"), gr3: c32("#84c24a"), gr4: c32("#b0e272"),
    lt0: c32("#361d12"), lt1: c32("#5e341c"), lt2: c32("#8a522c"), lt3: c32("#b87a46"),
    wd0: c32("#4a2614"), wd1: c32("#7c4422"), wd2: c32("#ae6a36"),
    st0: c32("#c8c0a8"), st1: c32("#f0e8d4"),
    ey0: c32("#ff9418"), ey1: c32("#ffe84c"),
    rd0: c32("#9c222a"), rd1: c32("#e44842"),
    gd0: c32("#b07c1e"), gd1: c32("#f4cf4a"),
    tip0: c32("#5c6882"), tip1: c32("#b6c6de")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const stepL = Math.round(Math.max(0, Math.sin(ph * 4)) * -2.8);
    const stepR = Math.round(Math.max(0, -Math.sin(ph * 4)) * -2.8);
    const crouch = Math.round(Math.sin(ph * 2) * 1.1);
    const draw = 0.5 + 0.5 * Math.sin(ph - 0.6);
    const pull = Math.round(draw * 5);
    const earTwitch = Math.round(Math.sin(ph * 3) * 1.2);

    // Quiver peeking behind shoulder
    part(() => {
      poly([[18, 29 + crouch], [23, 27 + crouch], [26, 42 + crouch], [20, 44 + crouch]], COL.lt1);
      seg(18, 29 + crouch, 16, 23 + crouch, COL.wd2);
      box(15, 21 + crouch, 2, 3, COL.rd1);
      seg(21, 28 + crouch, 20, 22 + crouch, COL.wd2);
      box(19, 20 + crouch, 2, 3, COL.st1);
    });

    // Sneaky stepping goblin legs & wrapped feet
    part(() => {
      poly([[22, 47 + crouch], [29, 47 + crouch], [26, 56 + stepL], [19, 56 + stepL]], (x, y) => (y > 53 + stepL ? COL.lt2 : COL.gr1));
      ell(23, 57 + stepL, 4.4, 2.3, (x, y, u, v) => (v > 0.3 ? COL.gr0 : COL.gr2));
    });
    part(() => {
      poly([[33, 47 + crouch], [39, 47 + crouch], [42, 56 + stepR], [35, 56 + stepR]], (x, y) => (y > 53 + stepR ? COL.lt2 : COL.gr2));
      ell(39, 57 + stepR, 4.4, 2.3, (x, y, u, v) => (v > 0.3 ? COL.gr0 : COL.gr2));
    });

    // Tattered leather vest & belt
    part(() => {
      poly([[22, 34 + crouch], [38, 34 + crouch], [40, 49 + crouch], [35, 51 + crouch], [30, 48 + crouch], [24, 51 + crouch], [20, 48 + crouch]], (x, y) => {
        if (y > 46 + crouch) return COL.lt0;
        return x < 28 ? COL.lt3 : (x > 34 ? COL.lt0 : COL.lt2);
      });
      box(21, 44 + crouch, 18, 3, COL.lt0);
      box(29, 43 + crouch, 4, 4, COL.gd1);
      px(30, 44 + crouch, COL.lt0);
      // Green chest peeking inside vest V
      poly([[27, 34 + crouch], [34, 34 + crouch], [31, 40 + crouch]], COL.gr2);
    });

    // Long pointed goblin ears sticking out wildly!
    part(() => {
      poly([[23, 25 + crouch], [10, 21 + crouch + earTwitch], [15, 28 + crouch + earTwitch], [22, 30 + crouch]], (x, y) => (y < 24 + crouch ? COL.gr3 : COL.gr1));
      px(17, 29 + crouch + earTwitch, COL.gd1); // tiny gold hoop earring!
    });
    part(() => {
      poly([[37, 25 + crouch], [46, 20 + crouch - earTwitch], [43, 26 + crouch - earTwitch], [38, 29 + crouch]], (x, y) => (y < 24 + crouch ? COL.gr3 : COL.gr1));
    });

    // Goblin head with hooked nose, glowing yellow eyes & cheeky grin!
    part(() => {
      ell(30, 26 + crouch, 9.6, 8.8, (x, y, u, v) => (v > 0.55 || u < -0.5 ? COL.gr0 : (u > 0.2 && v < 0 ? COL.gr4 : COL.gr2)));
      // Glowing mischievous eyes
      box(27, 23 + crouch, 4, 3, COL.K);
      box(28, 24 + crouch, 2, 2, COL.ey1); px(28, 24 + crouch, COL.w);
      box(34, 23 + crouch, 4, 3, COL.K);
      box(35, 24 + crouch, 2, 2, COL.ey1); px(35, 24 + crouch, COL.w);
      // Hooked goblin nose!
      poly([[32, 25 + crouch], [38, 27 + crouch], [33, 29 + crouch]], (x, y) => (y === 25 + crouch ? COL.gr4 : COL.gr2));
      // Cheeky toothy grin
      seg(26, 30 + crouch, 36, 30 + crouch, COL.K);
      px(28, 31 + crouch, COL.w); px(34, 31 + crouch, COL.w);
      // Patched stitched brown leather cap
      poly([
        [19, 23 + crouch], [20, 15 + crouch], [27, 10 + crouch], [37, 11 + crouch],
        [42, 18 + crouch], [41, 23 + crouch], [35, 21 + crouch], [24, 21 + crouch]
      ], (x, y) => {
        if (y < 14 + crouch) return COL.lt3;
        if (x > 37) return COL.lt0;
        return COL.lt1;
      });
      // Patch + stitches + turned brim
      box(26, 14 + crouch, 5, 4, COL.lt2);
      px(26, 14 + crouch, COL.st1); px(30, 17 + crouch, COL.st1);
      seg(19, 22 + crouch, 41, 22 + crouch, COL.lt3);
    });

    // Left arm holding crooked wooden bow forward
    const midX = 52;
    const tipX = 45 - Math.round(draw * 2);
    const strX = tipX - 5 - pull;
    part(() => {
      seg(36, 37 + crouch, midX - 2, 37 + crouch, COL.gr2, 2.3);
      ell(midX - 1, 37 + crouch, 2.3, 2.2, COL.gr3);
    });

    // Crooked goblin twig bow & taut string!
    part(() => {
      seg(tipX, 17 + crouch, strX, 37 + crouch, COL.st1);
      seg(tipX, 55 + crouch, strX, 37 + crouch, COL.st0);
      for (let i = 0; i <= 20; i++) {
        const u = i / 20;
        const y = 17 + crouch + u * 38;
        const b = Math.sin(u * Math.PI);
        const x = tipX + Math.pow(b, 0.72) * (midX - tipX) + Math.sin(u * 12) * 0.6;
        ell(x, y, 1.5, 1.3, u < 0.45 ? COL.wd2 : COL.wd1);
      }
      box(midX - 2, 35 + crouch, 3, 4, COL.lt2);
    });

    // Notched goblin arrow
    const ay = 37 + crouch;
    part(() => {
      const headX = strX + 24;
      seg(strX, ay, headX, ay, COL.wd2);
      box(strX + 1, ay - 2, 4, 1, COL.rd1);
      box(strX + 1, ay + 2, 4, 1, COL.rd1);
      poly([[headX, ay - 3], [headX + 5, ay], [headX, ay + 3]], (x, y) => (y <= ay ? COL.tip1 : COL.tip0));
      px(headX + 3, ay, COL.w);
    });

    // Right arm pulling bowstring back
    part(() => {
      seg(29, 37 + crouch, strX + 1, ay, COL.gr2, 2.1);
      ell(strX + 1, ay, 2.3, 2.2, COL.gr3);
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_goblin_archer_16bit;
},
function(){
const mon_skeleton_mage_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    rb0: c32("#201034"), rb1: c32("#3b1d62"), rb2: c32("#5b308e"), rb3: c32("#8452bd"), rb4: c32("#b07ee2"),
    vd0: c32("#10081c"),
    bn0: c32("#988874"), bn1: c32("#cec0a8"), bn2: c32("#eee4d2"), bn3: c32("#fffaf0"),
    tr0: c32("#6a4a18"), tr1: c32("#b4882e"), tr2: c32("#ebd068"),
    gm0: c32("#5c081c"), gm1: c32("#a81228"), gm2: c32("#e82c42"), gm3: c32("#ff7888"), gm4: c32("#ffdce2"),
    ey0: c32("#ff6828"), ey1: c32("#ffe068")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function spark(cx, cy, r, c1, c2) {
    if (r < 0) return;
    part(() => {
      px(cx, cy, COL.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? c2 : c1;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
    }, COL.gm0);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph) * 2.2);
    const hemWave = Math.round(Math.sin(ph * 2 - 0.7) * 2);
    const pulse = (Math.sin(ph * 3) + 1) * 0.5;
    const staffBob = Math.round(Math.sin(ph + 0.5) * 1.4);

    // Tattered royal-purple flowing robe (notched ragged bottom hem!)
    part(() => {
      const pts = [
        [24, 34 + bob], [45, 34 + bob], [50 + hemWave, 50 + bob],
        [52 + hemWave, 59], [46 + hemWave, 56], [43 + hemWave, 61],
        [37, 56], [33, 62], [28, 56], [23 - hemWave, 60],
        [20 - hemWave, 55], [17, 59], [20, 48 + bob]
      ];
      poly(pts, (x, y) => {
        if (y > 54) return COL.rb0;
        if (x < 26) return COL.rb3;
        if (x > 42) return COL.rb0;
        if (x === 31 || x === 39) return COL.rb1;
        return COL.rb2;
      });
      // Ribcage peeking inside torn robe front!
      poly([[31, 37 + bob], [39, 37 + bob], [38, 46 + bob], [32, 46 + bob]], COL.vd0);
      for (let k = 0; k < 3; k++) {
        seg(32, 39 + k * 2 + bob, 38, 39 + k * 2 + bob, COL.bn2);
      }
      seg(35, 37 + bob, 35, 45 + bob, COL.bn1);
      // Worn golden trim sash & tattered edge dots
      seg(24, 46 + bob, 47, 46 + bob, COL.tr1, 1);
      seg(24, 46 + bob, 35, 46 + bob, COL.tr2);
      px(29, 51, COL.rb0); px(42, 53, COL.rb0);
    });

    // Left ragged sleeve & bony outstretched hand
    part(() => {
      poly([[25, 35 + bob], [16, 40 + bob], [15, 49 + bob], [20, 46 + bob], [25, 44 + bob]], (x, y) => (y > 44 + bob ? COL.rb0 : COL.rb2));
      seg(15, 43 + bob, 11, 45 + bob, COL.bn2, 1.1);
      px(10, 44 + bob, COL.bn3); px(10, 47 + bob, COL.bn2);
    });

    // Pointed ragged purple hood framing dark interior depth!
    part(() => {
      poly([
        [19, 34 + bob], [18, 22 + bob], [25, 11 + bob], [36, 8 + bob],
        [44 + hemWave * 0.5, 12 + bob], [48, 20 + bob], [49, 34 + bob],
        [44, 37 + bob], [23, 37 + bob]
      ], (x, y) => {
        if (y < 14 + bob && x < 36) return COL.rb4;
        if (y < 19 + bob && x < 30) return COL.rb3;
        if (x > 42 || y > 32 + bob) return COL.rb0;
        return COL.rb2;
      });
      // Dark interior hood cavity
      ell(34, 26 + bob, 10.6, 9.8, COL.vd0);
      // Worn gold hood border
      seg(23, 34 + bob, 23, 21 + bob, COL.tr1);
      seg(23, 21 + bob, 31, 13 + bob, COL.tr2);
      seg(31, 13 + bob, 43, 18 + bob, COL.tr1);
    });

    // Expressive ivory bone skull inside hood!
    part(() => {
      ell(34, 25 + bob, 7.6, 6.8, (x, y, u, v) => (v > 0.55 || u > 0.55 ? COL.bn0 : (u < -0.25 && v < -0.1 ? COL.bn3 : COL.bn2)));
      // Sculpted grinning jaw & teeth
      box(29, 30 + bob, 10, 5, COL.bn1);
      box(30, 31 + bob, 8, 3, COL.bn3);
      for (let i = 31; i <= 37; i += 2) seg(i, 31 + bob, i, 33 + bob, COL.K);
      // Deep eye sockets + eerie glowing ember pinpoints!
      ell(31, 25 + bob, 2.3, 2.6, COL.vd0);
      ell(38, 25 + bob, 2.3, 2.6, COL.vd0);
      px(31, 25 + bob, pulse > 0.5 ? COL.ey1 : COL.ey0);
      px(38, 25 + bob, pulse > 0.5 ? COL.ey1 : COL.ey0);
      // Nasal cavity
      poly([[34, 27 + bob], [35, 29 + bob], [33, 29 + bob]], COL.vd0);
    });

    // Bleached-bone staff held in right skeletal hand!
    const sx = 53, sy = 19 + staffBob;
    part(() => {
      seg(sx, sy + 11, sx - 2, 60, COL.bn1, 1.5);
      seg(sx - 1, sy + 11, sx - 3, 60, COL.bn3, 0.8);
      // Knobby joint rings
      ell(sx - 1, sy + 20, 2.4, 1.6, COL.bn2);
      ell(sx - 2, 54, 2.3, 1.5, COL.bn0);
      // Ribbed bone claws holding the crimson ruby!
      seg(sx, sy + 11, sx - 6, sy + 5, COL.bn2, 1.2);
      seg(sx - 6, sy + 5, sx - 5, sy - 2, COL.bn3, 1.0);
      seg(sx, sy + 11, sx + 6, sy + 5, COL.bn1, 1.2);
      seg(sx + 6, sy + 5, sx + 5, sy - 2, COL.bn2, 1.0);
      box(sx - 2, sy + 9, 5, 2, COL.tr1);
    });

    // Right tattered sleeve & skeletal hand gripping staff
    part(() => {
      poly([[44, 35 + bob], [51, 37 + staffBob], [53, 44 + staffBob], [45, 44 + bob]], COL.rb1);
      ell(sx - 1, sy + 22, 2.6, 2.3, (x, y, u, v) => (v < 0 ? COL.bn3 : COL.bn0));
      px(sx - 2, sy + 21, COL.K); px(sx, sy + 22, COL.K);
    });

    // Pulsing eerie crimson ruby gem at staff tip!
    const gx = sx, gy = sy + 1;
    const gr = 4.4 + pulse * 1.1;
    part(() => {
      ell(gx, gy, gr, gr * 1.12, (x, y, u, v) => {
        const d = Math.hypot(u, v);
        if (d < 0.35 && u < 0.2) return COL.gm4;
        if (d < 0.58) return COL.gm3;
        if (d < 0.82) return COL.gm2;
        return COL.gm1;
      });
      px(gx - 2, gy - 2, COL.w);
    }, COL.gm0);

    // Eerie crimson pulse sparkles & rising dark-magic wisp motes!
    const s1 = (f + 4) % 48;
    if (s1 < 12) spark(gx + 7, gy - 5, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][s1], COL.gm3, COL.gm2);
    for (let i = 0; i < 2; i++) {
      const u = ((f + i * 24) % 48) / 48;
      const wx = Math.round(gx - 4 + i * 8 + Math.sin(u * Math.PI * 2 + i) * 2.5);
      const wy = Math.round(gy - 7 - u * 10);
      if (wy >= 4) part(() => px(wx, wy, u < 0.5 ? COL.gm3 : COL.gm2), COL.gm0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_skeleton_mage_16bit;
},
function(){
const mon_sand_golem_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    sd0: c32("#5c3a1a"), sd1: c32("#8f5e2c"), sd2: c32("#c28a44"), sd3: c32("#e6b664"), sd4: c32("#f9d98c"),
    rk0: c32("#452b18"), rk1: c32("#764c26"),
    ru0: c32("#0c5480"), ru1: c32("#1e98d8"), ru2: c32("#58d4ff"), ru3: c32("#ccf6ff"),
    sn0: c32("#e8be6c"), sn1: c32("#fce4a0")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) px(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function block(x, y, w, h) {
    part(() => {
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          let c = COL.sd2;
          if (j <= 1) c = i < w - 2 ? COL.sd4 : COL.sd3;
          else if (i <= 1) c = COL.sd3;
          else if (j >= h - 2 || i >= w - 2) c = COL.sd0;
          else if (i >= w - 4 || j >= h - 4) c = COL.sd1;
          else if ((i * 7 + j * 13) % 19 === 0) c = COL.sd3;
          else if ((i * 11 + j * 5) % 23 === 0) c = COL.sd1;
          px(x + i, y + j, c);
        }
      }
      // Ancient masonry bevel cracks
      seg(x + 3, y + 3, x + 5, y + 5, COL.rk0);
      px(x + w - 4, y + 2, COL.rk1);
    });
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const breath = Math.round(Math.sin(ph) * 1.1);
    const armL = Math.round(Math.sin(ph) * 2.5);
    const armR = Math.round(Math.sin(ph + 0.9) * 2.5);
    const glow = (Math.sin(ph * 3) + 1) * 0.5;
    const rc0 = glow > 0.5 ? COL.ru2 : COL.ru1;
    const rc1 = glow > 0.6 ? COL.ru3 : COL.ru2;

    // Sturdy sandstone pillar legs
    block(20, 49, 12, 12);
    block(38, 49, 12, 12);
    // Waist pelvis block
    part(() => {
      poly([[23, 41 + breath], [47, 41 + breath], [44, 51 + breath], [26, 51 + breath]], (x, y) => {
        if (y > 48 + breath) return COL.sd0;
        return x < 31 ? COL.sd3 : (x > 41 ? COL.sd1 : COL.sd2);
      });
      box(26, 44 + breath, 18, 2, COL.rk0);
      box(32, 43 + breath, 6, 4, COL.sd3);
      px(34, 44 + breath, rc0); px(35, 44 + breath, rc1);
    });

    // Massive carved sandstone torso block with glowing blue ancient rune emblem!
    part(() => {
      poly([
        [18, 21 + breath], [52, 21 + breath], [49, 43 + breath], [21, 43 + breath]
      ], (x, y) => {
        if (y <= 23 + breath) return COL.sd4;
        if (y >= 40 + breath) return COL.sd0;
        if (x <= 21) return COL.sd3;
        if (x >= 47) return COL.sd0;
        if (x >= 42) return COL.sd1;
        if ((x * 5 + y * 11) % 29 === 0) return COL.sd1;
        return COL.sd2;
      });
      // Ancient masonry horizontal & vertical seams
      seg(20, 29 + breath, 28, 29 + breath, COL.rk0);
      seg(42, 30 + breath, 49, 30 + breath, COL.rk0);
      seg(29, 22 + breath, 29, 26 + breath, COL.rk1);
      // Glowing recessed turquoise rune diamond emblem on chest!
      poly([[35, 25 + breath], [43, 33 + breath], [35, 40 + breath], [27, 33 + breath]], COL.ru0);
      poly([[35, 27 + breath], [41, 33 + breath], [35, 38 + breath], [29, 33 + breath]], rc0);
      box(34, 30 + breath, 3, 6, rc1);
      box(32, 32 + breath, 7, 2, rc1);
      px(35, 32 + breath, COL.w);
    });

    // Blocky carved sandstone head with glowing cyan slit visor
    part(() => {
      poly([[26, 10 + breath], [44, 10 + breath], [45, 22 + breath], [25, 22 + breath]], (x, y) => {
        if (y <= 12 + breath) return COL.sd4;
        if (y >= 20 + breath || x >= 42) return COL.sd0;
        if (x <= 28) return COL.sd3;
        return COL.sd2;
      });
      // Small crown crest blocks
      box(29, 8 + breath, 4, 3, COL.sd4);
      box(37, 8 + breath, 4, 3, COL.sd3);
      // Glowing ancient eyes inside dark visor recess
      box(28, 15 + breath, 14, 4, COL.rk0);
      box(30, 16 + breath, 3, 2, rc1);
      box(37, 16 + breath, 3, 2, rc1);
      px(30, 16 + breath, COL.w); px(37, 16 + breath, COL.w);
    });

    // Heavy left shoulder boulder & massive block fist!
    block(8, 22 + armL, 12, 11);
    block(6, 35 + armL, 13, 15);
    // Glowing rune band on left wrist
    box(8, 39 + armL, 9, 2, rc0);
    px(10, 39 + armL, rc1);

    // Heavy right shoulder boulder & massive block fist!
    block(50, 22 + armR, 12, 11);
    block(51, 35 + armR, 13, 15);
    box(53, 39 + armR, 9, 2, rc0);
    px(55, 39 + armR, rc1);

    // Falling golden sand grains trickling from shoulders & fists!
    const drops = [
      [14, 34 + armL], [12, 51 + armL], [57, 34 + armR], [58, 51 + armR],
      [25, 44 + breath], [44, 44 + breath]
    ];
    for (let i = 0; i < drops.length; i++) {
      const t = (f + i * 9) % 24;
      const u = t / 24;
      const sx = drops[i][0] + ((i % 2) ? 1 : -1) * Math.round(u * 2);
      const sy = Math.round(drops[i][1] + u * 10);
      if (sy < N - 4 && sx > 3 && sx < N - 4) {
        px(sx, sy, t % 2 ? COL.sn1 : COL.sn0);
        if (t < 14) px(sx, sy + 1, COL.sd2);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_sand_golem_16bit;
},
function(){
const mon_poison_spider_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    bd0: c32("#1b1026"), bd1: c32("#301a44"), bd2: c32("#4c286c"), bd3: c32("#7640a0"), bd4: c32("#ab74d0"),
    lg0: c32("#180e22"), lg1: c32("#382052"), lg2: c32("#623a8c"),
    ps0: c32("#448018"), ps1: c32("#7cd628"), ps2: c32("#b8ff4e"), ps3: c32("#ecffb0"),
    ey0: c32("#800818"), ey1: c32("#f02438"), ey2: c32("#ff8896"),
    vn0: c32("#661294"), vn1: c32("#b842f0"), vn2: c32("#e8a8ff")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function leg(side, sx, sy, kx, ky, fx, fy) {
    part(() => {
      seg(sx, sy, kx, ky, COL.lg1, 1.8);
      seg(sx, sy - 1, kx, ky - 1, COL.lg2, 0.9);
      seg(kx, ky, fx, fy, COL.lg0, 1.3);
      seg(kx, ky, fx - side * 1, fy - 2, COL.lg1, 0.6);
      ell(kx, ky, 2.0, 2.0, COL.lg2);
      px(kx - side * 0.5, ky - 1, COL.bd4);
    });
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph * 2) * 1.3);
    const pulse = (Math.sin(ph * 2) + 1) * 0.5;
    // Scuttling alternating leg twitch (kasa-kasa!)
    const lA = Math.round(Math.sin(ph * 3) * 2.1);
    const lB = Math.round(Math.sin(ph * 3 + Math.PI) * 2.1);

    // 4 left articulated legs (rear to front)
    leg(-1, 27, 34 + bob, 16, 21 + lA, 11, 31 + lA);
    leg(-1, 25, 37 + bob, 14, 29 + lB, 9, 41 + lB);
    leg(-1, 25, 40 + bob, 15, 39 + lA, 11, 51 + lA);
    leg(-1, 27, 43 + bob, 18, 47 + lB, 17, 57 + lB);

    // 4 right articulated legs (rear to front)
    leg(1, 43, 34 + bob, 54, 21 + lB, 59, 31 + lB);
    leg(1, 45, 37 + bob, 56, 29 + lA, 61, 41 + lA);
    leg(1, 45, 40 + bob, 55, 39 + lB, 59, 51 + lB);
    leg(1, 43, 43 + bob, 52, 47 + lA, 53, 57 + lA);

    // Plump glossy purple-black abdomen with bold acid lime-green poison markings!
    part(() => {
      ell(35, 25 + bob, 16.5, 14.0, (x, y, u, v) => {
        if (v > 0.55 || u > 0.55) return COL.bd0;
        if (u < -0.35 && v < -0.25) return COL.bd3;
        return v < 0.15 ? COL.bd2 : COL.bd1;
      });
      // Glossy top-left carapace highlight arc
      ell(27, 17 + bob, 4.4, 2.5, COL.bd4);
      px(25, 16 + bob, COL.w);
      // Acid lime-green chevron & hourglass poison spots!
      const p1 = pulse > 0.55 ? COL.ps2 : COL.ps1;
      poly([[35, 15 + bob], [42, 22 + bob], [35, 26 + bob], [28, 22 + bob]], (x, y) => (y < 21 + bob ? p1 : COL.ps0));
      poly([[35, 25 + bob], [40, 31 + bob], [35, 34 + bob], [30, 31 + bob]], (x, y) => (y < 30 + bob ? COL.ps2 : COL.ps1));
      ell(25, 27 + bob, 2.6, 2.0, p1);
      ell(45, 27 + bob, 2.6, 2.0, COL.ps0);
      px(35, 19 + bob, COL.ps3);
    });

    // Armored front head (cephalothorax)
    part(() => {
      ell(35, 42 + bob, 11.4, 8.8, (x, y, u, v) => {
        if (v > 0.5 || u > 0.5) return COL.bd0;
        return u < -0.2 && v < 0 ? COL.bd3 : COL.bd2;
      });
      // Spooky cluster of 6 glowing ruby-red spider eyes!
      ell(31, 41 + bob, 2.5, 2.6, COL.ey1);
      px(30, 40 + bob, COL.w); px(32, 42 + bob, COL.ey0);
      ell(39, 41 + bob, 2.5, 2.6, COL.ey1);
      px(38, 40 + bob, COL.w); px(40, 42 + bob, COL.ey0);
      ell(26, 42 + bob, 1.5, 1.5, COL.ey1); px(26, 41 + bob, COL.ey2);
      ell(44, 42 + bob, 1.5, 1.5, COL.ey1); px(44, 41 + bob, COL.ey2);
      px(28, 38 + bob, COL.ey1); px(42, 38 + bob, COL.ey1);
    });

    // Curved venom fangs (chelicerae) + glowing dripping purple venom drop!
    part(() => {
      poly([[29, 48 + bob], [33, 48 + bob], [34, 54 + bob], [31, 56 + bob], [28, 52 + bob]], (x, y) => (x < 31 ? COL.bd3 : COL.bd0));
      poly([[37, 48 + bob], [41, 48 + bob], [42, 52 + bob], [39, 56 + bob], [36, 54 + bob]], (x, y) => (x < 39 ? COL.bd3 : COL.bd0));
      px(31, 55 + bob, COL.vn1); px(39, 55 + bob, COL.vn1);
    });

    // Animated purple venom droplet swelling & dripping off fang!
    const dCycle = (f % 24) / 24;
    if (dCycle < 0.78) {
      const dx = 31;
      const dy = Math.round(56 + bob + (dCycle > 0.45 ? (dCycle - 0.45) * 18 : 0));
      if (dy < N - 4) {
        const r = dCycle < 0.45 ? 1.2 + dCycle * 2.2 : 1.7;
        part(() => {
          ell(dx, dy, r, r * 1.15, (x, y, u, v) => (v < -0.2 ? COL.vn2 : COL.vn1));
          px(dx - 0.5, dy - 0.5, COL.w);
        }, COL.vn0);
      }
    }
    const dCycle2 = ((f + 12) % 24) / 24;
    if (dCycle2 < 0.55) {
      part(() => {
        ell(39, 56 + bob, 1.3 + dCycle2 * 1.3, 1.5 + dCycle2 * 1.3, COL.vn1);
        px(39, 55 + bob, COL.vn2);
      }, COL.vn0);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_poison_spider_16bit;
},
function(){
const mon_frost_spirit_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    ol: c32("#1b2e5e"),
    ic0: c32("#3668a8"), ic1: c32("#5c9ce0"), ic2: c32("#8ecdf8"), ic3: c32("#c4ebff"), ic4: c32("#eefaff"),
    sk0: c32("#bdd8ee"), sk1: c32("#e0f0fc"), sk2: c32("#f8fcff"),
    chk: c32("#a8ccf4"),
    hr0: c32("#4076bc"), hr1: c32("#6fb2eb"), hr2: c32("#ace0ff"), hr3: c32("#e4f7ff"),
    cr0: c32("#2f80c8"), cr1: c32("#6cd4ff"), cr2: c32("#d8f7ff"),
    ey0: c32("#1e346a"), ey1: c32("#4894e8")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.ol) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  // Crisp hexagonal pixel snowflake!
  function snowflake(cx, cy, r, rot) {
    cx = Math.round(cx); cy = Math.round(cy);
    if (cx < 4 || cx > N - 5 || cy < 4 || cy > N - 5) return;
    part(() => {
      px(cx, cy, COL.w);
      for (let k = 0; k < 6; k++) {
        const a = rot + k * Math.PI / 3;
        const ex = cx + Math.cos(a) * r;
        const ey = cy + Math.sin(a) * r;
        seg(cx, cy, ex, ey, k % 2 ? COL.cr1 : COL.ic4);
        if (r >= 4) {
          const mx = cx + Math.cos(a) * r * 0.6, my = cy + Math.sin(a) * r * 0.6;
          px(mx + Math.cos(a + 0.9), my + Math.sin(a + 0.9), COL.w);
          px(mx + Math.cos(a - 0.9), my + Math.sin(a - 0.9), COL.w);
        }
      }
    }, COL.cr0);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(ph) * 2.8);
    const wave = Math.sin(ph * 2 - 0.6) * 2.6;
    const blink = (f >= 30 && f <= 32);

    // Back orbiting snowflakes (Z < 0)
    const flakes = [
      { a: ph, rx: 19, ry: 7, yOff: 33, r: 4 },
      { a: ph + 2.094, rx: 20, ry: 6, yOff: 23, r: 3 },
      { a: ph + 4.188, rx: 18, ry: 8, yOff: 44, r: 4 }
    ];
    for (const fl of flakes) {
      if (Math.sin(fl.a) < 0) {
        snowflake(35 + Math.cos(fl.a) * fl.rx, fl.yOff + bob + Math.sin(fl.a) * fl.ry, fl.r, ph * 1.5);
      }
    }

    // Floating translucent icy hair fanning behind
    part(() => {
      poly([
        [24, 24 + bob], [16 - wave * 0.5, 31 + bob], [18, 42 + bob],
        [26, 36 + bob], [44, 36 + bob], [52, 42 + bob],
        [54 + wave * 0.5, 31 + bob], [46, 24 + bob]
      ], (x, y) => (y > 35 + bob ? COL.hr0 : (x < 30 ? COL.hr2 : COL.hr1)));
    });

    // Flowing ice-blue ethereal gown tapering into curling mist wisps!
    part(() => {
      const pts = [
        [27, 34 + bob], [43, 34 + bob], [47, 45 + bob],
        [45 + wave, 52 + bob], [39 + wave, 59 + bob], [35 + wave, 55 + bob],
        [30 + wave, 60 + bob], [25 + wave, 53 + bob], [22, 46 + bob]
      ];
      poly(pts, (x, y) => {
        if (y > 53 + bob) return COL.ic4;
        if (y > 47 + bob) return COL.ic3;
        if (x < 29) return COL.ic3;
        if (x > 41) return COL.ic0;
        return COL.ic2;
      });
      // Translucent ice-crystal sash & scalloped bodice
      seg(26, 39 + bob, 44, 39 + bob, COL.ic4);
      poly([[35, 36 + bob], [38, 40 + bob], [35, 44 + bob], [32, 40 + bob]], COL.cr1);
      px(35, 38 + bob, COL.w);
      // Graceful floating sleeves
      poly([[27, 34 + bob], [16, 39 + bob - wave * 0.4], [19, 44 + bob], [28, 40 + bob]], (x, y) => (y > 41 + bob ? COL.ic3 : COL.ic2));
      poly([[43, 34 + bob], [54, 39 + bob + wave * 0.4], [51, 44 + bob], [42, 40 + bob]], (x, y) => (y > 41 + bob ? COL.ic3 : COL.ic1));
      ell(16, 40 + bob - wave * 0.4, 2.2, 2.1, COL.sk1);
      ell(54, 40 + bob + wave * 0.4, 2.2, 2.1, COL.sk1);
    });

    // Gentle snow-spirit face & ice-crystal hair
    part(() => {
      ell(35, 25 + bob, 9.4, 8.8, (x, y, u, v) => (v > 0.55 ? COL.sk0 : (u < -0.2 && v < 0 ? COL.sk2 : COL.sk1)));
      box(28, 28 + bob, 3, 2, COL.chk);
      box(39, 28 + bob, 3, 2, COL.chk);
      if (blink) {
        box(30, 26 + bob, 3, 1, COL.ey0);
        box(37, 26 + bob, 3, 1, COL.ey0);
      } else {
        box(30, 24 + bob, 3, 4, COL.ey0); px(31, 26 + bob, COL.ey1); px(30, 24 + bob, COL.w);
        box(37, 24 + bob, 3, 4, COL.ey0); px(38, 26 + bob, COL.ey1); px(37, 24 + bob, COL.w);
      }
      seg(33, 30 + bob, 37, 30 + bob, COL.ey0);
      // Shimmering swept bangs
      poly([
        [25, 24 + bob], [25, 16 + bob], [31, 13 + bob], [39, 13 + bob],
        [45, 16 + bob], [45, 24 + bob], [41, 20 + bob], [37, 23 + bob],
        [34, 19 + bob], [30, 23 + bob], [27, 20 + bob]
      ], (x, y) => (y < 17 + bob ? COL.hr3 : (x > 41 ? COL.hr0 : COL.hr2)));
    });

    // Intricate faceted glacial ice-crystal crown/tiara!
    part(() => {
      poly([[26, 17 + bob], [24, 10 + bob], [29, 14 + bob], [35, 6 + bob], [41, 14 + bob], [46, 10 + bob], [44, 17 + bob]], (x, y) => {
        if (y < 11 + bob) return COL.cr2;
        return x < 35 ? COL.cr1 : COL.cr0;
      });
      px(35, 8 + bob, COL.w); px(34, 13 + bob, COL.w);
      px(25, 11 + bob, COL.w); px(45, 11 + bob, COL.w);
    }, COL.ol);

    // Front orbiting hexagonal snowflakes (Z >= 0)
    for (const fl of flakes) {
      if (Math.sin(fl.a) >= 0) {
        snowflake(35 + Math.cos(fl.a) * fl.rx, fl.yOff + bob + Math.sin(fl.a) * fl.ry, fl.r, ph * 1.5);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_frost_spirit_16bit;
},
function(){
const mon_baby_dragon_blue_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    bl0: c32("#18427c"), bl1: c32("#2a6cb8"), bl2: c32("#4ea2e6"), bl3: c32("#8ed2fc"), bl4: c32("#caf0ff"),
    by0: c32("#b8d4ec"), by1: c32("#e2f2fc"), by2: c32("#fafdff"),
    wg0: c32("#5ca4e0"), wg1: c32("#9cdcff"), wg2: c32("#dcf6ff"),
    hr0: c32("#b4a890"), hr1: c32("#e6dec6"), hr2: c32("#fffaf0"),
    ey0: c32("#1c1424"), ey1: c32("#2876d8"), ey2: c32("#76d4ff"),
    pf0: c32("#b8e4fa"), pf1: c32("#e8f8ff"),
    chk: c32("#98c8f8")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c, r) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!r || r <= 1) px(x, y, c);
      else ell(x, y, r, r, c);
    }
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const flap = Math.sin(ph * 4) * 6.5;
    const bob = Math.round(Math.sin(ph * 2) * 1.1);
    const tailWag = Math.round(Math.sin(ph * 2 - 0.8) * 1.8);
    const blink = (f >= 32 && f <= 34);

    // Cute flapping back wing
    part(() => {
      poly([
        [30, 32 + bob], [16, 17 + bob + flap * 0.8], [9, 25 + bob + flap],
        [15, 31 + bob + flap * 0.6], [19, 36 + bob + flap * 0.3], [28, 39 + bob]
      ], (x, y) => (y < 26 + bob + flap ? COL.wg2 : (y > 33 + bob ? COL.wg0 : COL.wg1)));
      seg(29, 33 + bob, 16, 17 + bob + flap * 0.8, COL.bl2, 1.1);
      seg(29, 34 + bob, 12, 26 + bob + flap, COL.bl1);
      px(15, 16 + bob + flap * 0.8, COL.hr1);
    });

    // Curled icy dragon tail sweeping left!
    part(() => {
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const tx = 29 - u * 18 + Math.sin(u * Math.PI * 1.2) * 2;
        const ty = 51 + bob - Math.pow(u, 1.5) * 11 + (u > 0.6 ? tailWag : 0);
        const r = 4.6 * (1 - u * 0.68);
        ell(tx, ty, r, r * 0.9, (x, y, pxu, pyv) => {
          if (pyv > 0.4) return COL.bl0;
          if (pyv < -0.3) return COL.bl3;
          return COL.bl2;
        });
      }
      // Small ivory tail ridge spines
      poly([[15, 42 + bob + tailWag], [11, 37 + bob + tailWag], [14, 44 + bob + tailWag]], COL.bl4);
    });

    // Plump sitting dragon body + segmented white belly plates!
    part(() => {
      ell(33, 46 + bob, 11.2, 11.6, (x, y, u, v) => {
        if (v > 0.55 || u < -0.5) return COL.bl0;
        if (u > 0.1 && v < 0.2) return COL.bl2;
        return v < -0.25 ? COL.bl3 : COL.bl1;
      });
      // Segmented cream-white belly!
      ell(38, 46 + bob, 6.2, 9.2, (x, y, u, v) => {
        if (v > 0.65) return COL.by0;
        return ((y - bob) % 4 === 0) ? COL.by0 : (v < -0.1 ? COL.by2 : COL.by1);
      });
      // Cute dorsal spine fins on back
      poly([[24, 38 + bob], [20, 35 + bob], [24, 42 + bob]], COL.wg2);
      poly([[22, 43 + bob], [18, 41 + bob], [23, 47 + bob]], COL.wg1);
    });

    // Cute chubby hind leg & clawed toes!
    part(() => {
      ell(29, 55 + bob * 0.3, 5.8, 4.6, (x, y, u, v) => (v > 0.35 ? COL.bl0 : (u < -0.2 ? COL.bl3 : COL.bl2)));
      ell(34, 58, 5.2, 2.7, (x, y, u, v) => (v > 0.3 ? COL.bl0 : COL.bl2));
      px(37, 59, COL.hr2); px(39, 59, COL.hr1);
    });
    // Tiny cute front arm tucked beside belly
    part(() => {
      ell(41, 47 + bob, 3.6, 2.8, (x, y, u, v) => (v > 0.35 ? COL.bl1 : COL.bl3));
      px(44, 48 + bob, COL.hr2);
    });

    // Expressive big baby dragon head + rounded muzzle + ivory horns!
    part(() => {
      // Ivory horns behind crown
      poly([[31, 16 + bob], [24, 8 + bob], [34, 13 + bob]], (x, y) => (x < 29 ? COL.hr2 : COL.hr0));
      poly([[40, 15 + bob], [39, 8 + bob], [44, 16 + bob]], (x, y) => (x < 41 ? COL.hr2 : COL.hr0));
      // Round sculpted dragon head & snout
      ell(38, 26 + bob, 11.4, 9.8, (x, y, u, v) => {
        if (v > 0.55 || u < -0.5) return COL.bl0;
        if (u < -0.1 && v < -0.2) return COL.bl4;
        return v < 0.05 ? COL.bl3 : COL.bl2;
      });
      ell(46, 29 + bob, 6.2, 5.1, (x, y, u, v) => (v > 0.45 ? COL.bl1 : (v < -0.2 ? COL.bl3 : COL.bl2)));
      // Cute scale highlight cluster
      px(31, 21 + bob, COL.bl4); px(33, 20 + bob, COL.bl4);
      // Nostril & tiny sweet smile
      px(49, 27 + bob, COL.bl0);
      seg(45, 31 + bob, 50, 31 + bob, COL.K);
      // Sparkling dragon eye!
      if (blink) {
        box(38, 26 + bob, 5, 1, COL.ey0);
      } else {
        ell(40, 25 + bob, 3.1, 3.6, COL.ey0);
        box(40, 25 + bob, 2, 3, COL.ey1);
        px(40, 27 + bob, COL.ey2);
        px(39, 23 + bob, COL.w); px(40, 23 + bob, COL.w);
      }
      box(35, 29 + bob, 3, 2, COL.chk);
    });

    // Cute flapping front wing (overlapping side shoulder)
    part(() => {
      poly([
        [30, 38 + bob], [19, 25 + bob - flap * 0.7], [13, 33 + bob - flap],
        [18, 37 + bob - flap * 0.6], [23, 41 + bob - flap * 0.3], [31, 44 + bob]
      ], (x, y) => (y < 33 + bob - flap ? COL.wg2 : (y > 40 + bob ? COL.wg0 : COL.wg1)));
      seg(30, 38 + bob, 19, 25 + bob - flap * 0.7, COL.bl2, 1.2);
      seg(30, 39 + bob, 16, 33 + bob - flap, COL.bl1);
      px(18, 24 + bob - flap * 0.7, COL.hr2);
    });

    // Cute white cold-breath puff clouds exhaled gently from mouth!
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % 48;
      if (t >= 26) continue;
      const u = t / 26;
      const px0 = Math.round(52 + u * 10);
      const py0 = Math.round(31 + bob - u * 4 + Math.sin(u * Math.PI * 2) * 1.4);
      const r = u < 0.45 ? 1.8 + u * 3 : (1 - u) * 5;
      if (r >= 0.8 && px0 < N - 4 && py0 > 4) {
        part(() => {
          ell(px0, py0, r, r * 0.9, (x, y, pxu, pyv) => (pyv > 0.3 ? COL.pf0 : COL.pf1));
          px(px0 - 0.5, py0 - 0.5, COL.w);
        }, COL.bl1);
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_baby_dragon_blue_16bit;
},
function(){
const mon_treasure_ghost_16bit = (() => {
  const N = 70;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = N;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(N, N);
  const out = new Uint32Array(img.data.buffer);
  const buf = new Uint32Array(N * N);
  const lay = new Uint32Array(N * N);
  const cache = {};
  let dst = buf, x0 = N, y0 = N, x1 = 0, y1 = 0;

  function c32(h) {
    let v = cache[h];
    if (v !== undefined) return v;
    const n = parseInt(h.slice(1), 16);
    v = (0xff000000 | (n >> 16) | (n & 0xff00) | ((n & 255) << 16)) >>> 0;
    return (cache[h] = v);
  }
  const COL = {
    K: c32(K), w: c32("#fffefd"),
    gd0: c32("#6b3c0e"), gd1: c32("#a86416"), gd2: c32("#dc9820"), gd3: c32("#f8cc3e"), gd4: c32("#fff298"),
    gh0: c32("#8090bc"), gh1: c32("#b4c4e4"), gh2: c32("#dde8fa"), gh3: c32("#f8fbff"),
    ghO: c32("#283056"),
    ey0: c32("#201828"), ey1: c32("#ffd438"),
    gm0: c32("#88122c"), gm1: c32("#e8304c"), gm2: c32("#ff889a"),
    bl0: c32("#f094a8")
  };

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2 || !c) return;
    dst[y * N + x] = c;
    if (x < x0) x0 = x; if (x > x1) x1 = x;
    if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  function box(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, fn) {
    const a = rx + 0.3, b = ry + 0.3;
    for (let y = Math.floor(cy - b); y <= Math.ceil(cy + b); y++) {
      for (let x = Math.floor(cx - a); x <= Math.ceil(cx + a); x++) {
        const u = (x - cx) / a, v = (y - cy) / b;
        if (u * u + v * v <= 1) px(x, y, typeof fn === "function" ? fn(x, y, u, v) : fn);
      }
    }
  }
  function poly(pts, fn) {
    let lo = 999, hi = -999;
    for (const p of pts) { if (p[1] < lo) lo = p[1]; if (p[1] > hi) hi = p[1]; }
    for (let y = Math.floor(lo); y <= Math.ceil(hi); y++) {
      const sy = Math.min(hi - 0.01, Math.max(lo + 0.01, y));
      const xs = [];
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[i], b = pts[j];
        if ((a[1] <= sy) !== (b[1] <= sy)) xs.push(a[0] + (sy - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) px(x, y, typeof fn === "function" ? fn(x, y) : fn);
      }
    }
  }
  function seg(ax, ay, bx, by, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let i = 0; i <= n; i++) px(ax + (bx - ax) * i / n, ay + (by - ay) * i / n, c);
  }
  function part(fn, edge = COL.K) {
    dst = lay; x0 = y0 = N; x1 = y1 = 0;
    fn();
    dst = buf;
    if (x1 < x0) return;
    const bx0 = Math.max(2, x0), bx1 = Math.min(N - 3, x1);
    const by0 = Math.max(2, y0), by1 = Math.min(N - 3, y1);
    for (let y = by0 - 1; y <= by1 + 1; y++) {
      for (let x = bx0 - 1; x <= bx1 + 1; x++) {
        const i = y * N + x;
        if (lay[i]) { buf[i] = lay[i]; continue; }
        if (edge && (lay[i - 1] || lay[i + 1] || lay[i - N] || lay[i + N])) buf[i] = edge;
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * N + bx0, y * N + bx1 + 1);
  }
  function coin(cx, cy, rx, ry) {
    part(() => {
      ell(cx, cy + 1.5, rx, ry, COL.gd0);
      ell(cx, cy, rx, ry, (x, y, u, v) => {
        if (u * u + v * v > 0.72) return (u < 0 && v < 0) ? COL.gd4 : COL.gd1;
        return (u < -0.15 && v < -0.15) ? COL.gd3 : COL.gd2;
      });
      px(cx - 1, cy - 1, COL.gd4);
    }, COL.gd0);
  }
  function spark(cx, cy, r) {
    if (r < 0) return;
    part(() => {
      px(cx, cy, COL.w);
      for (let i = 1; i <= r; i++) {
        const c = i === r ? COL.gd3 : COL.w;
        px(cx - i, cy, c); px(cx + i, cy, c); px(cx, cy - i, c); px(cx, cy + i, c);
      }
    }, COL.gd1);
  }

  function render(f) {
    const ph = f * Math.PI * 2 / 48;
    const floatY = Math.round(Math.sin(ph) * 4.0);
    const armWave = Math.round(Math.sin(ph * 2) * 2.5);
    const tailWave = Math.round(Math.sin(ph * 2 - 0.8) * 1.5);

    // Back mound of gold coins (behind ghost)
    part(() => {
      poly([[9, 57], [17, 41], [35, 35], [53, 41], [61, 57]], (x, y) => {
        if (y > 53) return COL.gd0;
        return ((x + y) % 5 === 0) ? COL.gd3 : (y < 43 ? COL.gd2 : COL.gd1);
      });
    });

    // Translucent cheerful white ghost popping out playfully!
    const gy = 26 + floatY;
    part(() => {
      // Cute waving wispy arms
      poly([[22, gy + 3], [12, gy - 1 + armWave], [11, gy + 5 + armWave], [21, gy + 11]], (x, y) => (y > gy + 6 ? COL.gh1 : COL.gh3));
      poly([[48, gy + 3], [58, gy - 1 - armWave], [59, gy + 5 - armWave], [49, gy + 11]], (x, y) => (y > gy + 6 ? COL.gh0 : COL.gh2));
      // Plump rounded ghost head + scalloped flowing tail emerging from coins!
      poly([
        [20, gy + 19], [20, gy + 2], [23, gy - 9], [30, gy - 14],
        [40, gy - 14], [47, gy - 9], [50, gy + 2], [50, gy + 19],
        [44 + tailWave, gy + 15], [39, gy + 21], [34 + tailWave, gy + 15],
        [29, gy + 21], [24 - tailWave, gy + 15]
      ], (x, y) => {
        if (y > gy + 13) return COL.gh1;
        if (x < 28 && y < gy + 4) return COL.w;
        if (x > 44) return COL.gh0;
        if (x > 39) return COL.gh1;
        return COL.gh2;
      });
      // Glossy soft dome highlight
      ell(28, gy - 8, 3.2, 2.0, COL.w);
      // Rosy little cheeks
      box(23, gy + 2, 3, 2, COL.bl0);
      box(44, gy + 2, 3, 2, COL.bl0);
      // Mischievous bright smiling eyes & cheeky grin!
      ell(29, gy - 2, 2.8, 3.4, COL.ey0);
      px(28, gy - 4, COL.ey1); px(29, gy - 1, COL.w);
      ell(41, gy - 2, 2.8, 3.4, COL.ey0);
      px(40, gy - 4, COL.ey1); px(41, gy - 1, COL.w);
      // Playful wide crescent grin (niyari!)
      poly([
        [27, gy + 5], [35, gy + 7], [43, gy + 5],
        [42, gy + 9], [35, gy + 12], [28, gy + 9]
      ], COL.ey0);
      seg(29, gy + 6, 41, gy + 6, COL.w);
      // Tiny crooked antique gold crown on ghost's head? Actually prompt didn't mention crown—keep iconic pure white ghost!
    }, COL.ghO);

    // Rich front pile of overlapping antique gold coins!
    const coins = [
      [14, 52, 5.2, 3.2], [24, 49, 5.5, 3.4], [35, 50, 5.6, 3.4],
      [46, 49, 5.5, 3.4], [56, 52, 5.2, 3.2],
      [11, 57, 5.5, 3.3], [21, 55, 5.8, 3.5], [31, 56, 5.8, 3.5],
      [42, 55, 5.8, 3.5], [52, 56, 5.8, 3.5], [59, 58, 4.8, 3.0],
      [17, 60, 5.2, 2.9], [28, 60, 5.6, 3.0], [38, 60, 5.6, 3.0], [49, 60, 5.2, 2.9]
    ];
    for (const c of coins) coin(c[0], c[1], c[2], c[3]);

    // Tucked gleaming ruby treasure gem peeking from the coin heap!
    part(() => {
      poly([[47, 46], [52, 43], [56, 46], [52, 50]], (x, y) => (y < 46 ? COL.gm2 : COL.gm1));
      px(50, 45, COL.w);
    }, COL.gm0);

    // Glittering 4-point star sparkles around the treasure pile!
    const s1 = (f + 2) % 48;
    if (s1 < 12) spark(15, 48, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][s1]);
    const s2 = (f + 20) % 48;
    if (s2 < 12) spark(55, 44, [0, 1, 2, 3, 2, 2, 1, 1, 0, 0, 0, 0][s2]);
    const s3 = (f + 36) % 48;
    if (s3 < 10) spark(33, 55, [0, 1, 2, 2, 1, 1, 0, 0, 0, 0][s3]);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    buf.fill(0);
    render(f);
    out.set(buf);
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return mon_treasure_ghost_16bit;
}
]);
